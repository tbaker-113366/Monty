import { siteUrl } from '../platform';
import { createClient, type SupabaseClient, type SupabaseClientOptions } from '@supabase/supabase-js';
import type { Mastery } from '../engine';
import type { OutfitId, Reward } from '../rewards';
import type { Year } from '../content/types';
import type { AttemptRecord, AttemptRow, Avatar, Child, DataStore, NewChild, NewTask, Parent, Plan, Progress, SavedReport, ScreenTimer, SessionRecord, Task, TaskResult, TaskSetter, WeekActivity, Feedback } from './types';
import { localDate, minutesByDay } from './util';

/** Online back end. Tables and row-level security live in supabase/migrations. */
export class SupabaseStore implements DataStore {
  readonly mode = 'supabase' as const;
  private db: SupabaseClient;

  /** `auth` lets the phone app keep the sign-in in its own storage. */
  constructor(url: string, anonKey: string, auth?: SupabaseClientOptions<'public'>['auth']) {
    this.db = createClient(url, anonKey, auth ? { auth } : undefined);
  }

  private async userId() {
    const { data } = await this.db.auth.getUser();
    return data.user?.id ?? null;
  }

  async currentParent(): Promise<Parent | null> {
    const { data: auth } = await this.db.auth.getUser();
    if (!auth.user) return null;
    const { data, error } = await this.db.from('parents').select('*').eq('id', auth.user.id).maybeSingle();
    if (error) throw error;
    if (!data) {
      // First sign-in through Google or Apple: create the parent row.
      const row = { id: auth.user.id, email: auth.user.email ?? '' };
      const { error: insertError } = await this.db.from('parents').insert(row);
      if (insertError) throw insertError;
      return { ...row, consentGivenAt: null, pinHash: null, plan: null, trialStartedAt: null, subscriptionStatus: 'none', reportEmails: true, pilot: false };
    }
    return {
      id: data.id,
      email: data.email,
      consentGivenAt: data.consent_given_at,
      pinHash: data.pin_hash,
      plan: data.plan as Plan | null,
      trialStartedAt: data.trial_started_at,
      subscriptionStatus: data.subscription_status,
      reportEmails: data.report_emails ?? true,
      pilot: data.pilot ?? false,
    };
  }

  onAuthChange(cb: () => void) {
    const { data } = this.db.auth.onAuthStateChange(() => cb());
    return () => data.subscription.unsubscribe();
  }

  async signUp(email: string, password: string) {
    const { data, error } = await this.db.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${siteUrl()}/app/setup` },
    });
    if (error) throw new Error(friendlyAuthError(error));
    return data.session ? ('signed-in' as const) : ('confirm-email' as const);
  }

  async signIn(email: string, password: string) {
    const { error } = await this.db.auth.signInWithPassword({ email, password });
    if (error) throw new Error(friendlyAuthError(error));
  }

  async requestPasswordReset(email: string) {
    const { error } = await this.db.auth.resetPasswordForEmail(email, { redirectTo: `${siteUrl()}/app/reset-password` });
    if (error) throw new Error(friendlyAuthError(error));
  }

  async openResetLink(tokenHash: string) {
    const { error } = await this.db.auth.verifyOtp({ token_hash: tokenHash, type: 'recovery' });
    return !error;
  }

  async setNewPassword(password: string) {
    const { error } = await this.db.auth.updateUser({ password });
    if (error) throw new Error(friendlyAuthError(error));
  }

  async resendConfirmation(email: string) {
    const { error } = await this.db.auth.resend({ type: 'signup', email, options: { emailRedirectTo: `${siteUrl()}/app/setup` } });
    if (error) throw new Error(friendlyAuthError(error));
  }

  async signInWithProvider(provider: 'google' | 'apple') {
    const { error } = await this.db.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${siteUrl()}/app/setup` },
    });
    if (error) throw error;
  }

  async signOut() {
    await this.db.auth.signOut();
  }

  async updateParent(patch: Partial<Parent>) {
    const id = await this.userId();
    const row: Record<string, unknown> = {};
    if ('consentGivenAt' in patch) row.consent_given_at = patch.consentGivenAt;
    if ('pinHash' in patch) row.pin_hash = patch.pinHash;
    if ('plan' in patch) row.plan = patch.plan;
    if ('trialStartedAt' in patch) row.trial_started_at = patch.trialStartedAt;
    // Plan, trial and subscription status are written by the Stripe webhook, not the browser.
    if ('reportEmails' in patch) row.report_emails = patch.reportEmails;
    const { error } = await this.db.from('parents').update(row).eq('id', id);
    if (error) throw error;
  }

  async listChildren(): Promise<Child[]> {
    const { data, error } = await this.db.from('children').select('*').order('created_at');
    if (error) throw error;
    return (data ?? []).map(toChild);
  }

  async addChild(c: NewChild) {
    const parentId = await this.userId();
    const { data, error } = await this.db
      .from('children')
      .insert({ parent_id: parentId, nickname: c.nickname, school_year: c.schoolYear, avatar: c.avatar })
      .select()
      .single();
    if (error) throw error;
    return toChild(data);
  }

  async getProgress(childId: string): Promise<Progress> {
    const [m, s, r] = await Promise.all([
      this.db.from('skill_mastery').select('skill_id, mastery_pct').eq('child_id', childId),
      this.db.from('sessions').select('started_at, ended_at, stars_earned').eq('child_id', childId).not('ended_at', 'is', null),
      this.db.from('rewards').select('reward_type, reward_id').eq('child_id', childId).order('unlocked_at'),
    ]);
    if (m.error) throw m.error;
    if (s.error) throw s.error;
    if (r.error) throw r.error;
    const mastery: Mastery = {};
    for (const row of m.data ?? []) mastery[row.skill_id] = row.mastery_pct;
    const sessions = s.data ?? [];
    return {
      mastery,
      totalStars: sessions.reduce((n, x) => n + x.stars_earned, 0),
      daysPlayed: [...new Set(sessions.map((x) => localDate(new Date(x.ended_at))))],
      sessionsFinished: sessions.length,
      rewards: (r.data ?? []).map((x) => ({ type: x.reward_type, id: x.reward_id })),
      minutesByDay: minutesByDay(sessions.map((x) => ({ startedAt: x.started_at, endedAt: x.ended_at }))),
    };
  }

  async savePlacement(childId: string, mastery: Mastery) {
    const rows = Object.entries(mastery).map(([skill_id, mastery_pct]) => ({ child_id: childId, skill_id, mastery_pct }));
    if (rows.length) {
      const { error } = await this.db.from('skill_mastery').upsert(rows);
      if (error) throw error;
    }
    const { error } = await this.db.from('children').update({ placed_at: new Date().toISOString() }).eq('id', childId);
    if (error) throw error;
  }

  async setMastery(childId: string, skillId: string, pct: number) {
    const { error } = await this.db.from('skill_mastery').upsert({ child_id: childId, skill_id: skillId, mastery_pct: pct, updated_at: new Date().toISOString() });
    if (error) throw error;
  }

  async startSession(childId: string, taskId?: string): Promise<SessionRecord> {
    const { data, error } = await this.db.from('sessions').insert({ child_id: childId, ...(taskId ? { task_id: taskId } : {}) }).select().single();
    if (error) throw error;
    return { id: data.id, childId, startedAt: data.started_at, endedAt: null, starsEarned: 0, questionsAnswered: 0 };
  }

  async recordAttempt(a: AttemptRecord) {
    const { error } = await this.db.from('attempts').insert({
      child_id: a.childId,
      session_id: a.sessionId,
      template_id: a.templateId,
      numbers_used: a.numbersUsed,
      answer_given: a.answerGiven,
      is_correct: a.isCorrect,
      hints_used: a.hintsUsed,
      mistake_tag: a.mistakeTag,
    });
    if (error) throw error;
  }

  async endSession(sessionId: string, _childId: string, stars: number, answered: number) {
    const { error } = await this.db
      .from('sessions')
      .update({ ended_at: new Date().toISOString(), stars_earned: stars, questions_answered: answered })
      .eq('id', sessionId);
    if (error) throw error;
  }

  async recentAttempts(childId: string, limit: number): Promise<AttemptRow[]> {
    const { data, error } = await this.db
      .from('attempts')
      .select('*')
      .eq('child_id', childId)
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return (data ?? []).map(toAttempt);
  }

  async tasksFor(childId: string): Promise<Task[]> {
    const { data, error } = await this.db.from('task_targets').select('*, tasks(*)').eq('child_id', childId);
    if (error) throw error;
    return (data ?? [])
      .filter((r) => r.tasks)
      .map(toTask)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async setTask(t: NewTask) {
    const uid = await this.userId();
    if (!uid) throw new Error('Not signed in');
    const { data, error } = await this.db
      .from('tasks')
      .insert({ set_by: uid, setter_role: 'parent', skill_id: t.skillId, focus: t.focus, question_count: t.questionCount, times: t.times, due_on: t.dueOn })
      .select('id')
      .single();
    if (error) throw error;
    const { error: targetError } = await this.db.from('task_targets').insert(t.childIds.map((child_id) => ({ task_id: data.id, child_id })));
    if (targetError) {
      await this.db.from('tasks').delete().eq('id', data.id);
      throw targetError;
    }
  }

  async closeTask(taskId: string) {
    const { error } = await this.db.from('tasks').update({ closed_at: new Date().toISOString() }).eq('id', taskId);
    if (error) throw error;
  }

  async finishTaskPlay(taskId: string, childId: string, result: TaskResult) {
    const { error } = await this.db.rpc('finish_task_play', { p_task: taskId, p_child: childId, p_result: result });
    if (error) throw error;
  }

  async setScreenTimer(childId: string, t: ScreenTimer) {
    const { error } = await this.db
      .from('children')
      .update({ screen_limit_minutes: t.limitMinutes, screen_rest_minutes: t.restMinutes })
      .eq('id', childId);
    if (error) throw error;
  }

  async setScreenLock(childId: string, lockedUntil: string | null) {
    const { error } = await this.db
      .from('children')
      .update({ screen_locked_until: lockedUntil, screen_window_start: lockedUntil ?? new Date().toISOString() })
      .eq('id', childId);
    if (error) throw error;
  }

  async tickSession(sessionId: string, secondsPlayed: number) {
    const { error } = await this.db.from('sessions').update({ seconds_played: Math.round(secondsPlayed) }).eq('id', sessionId);
    if (error) throw error;
  }

  async playedSeconds(childId: string, sinceIso: string) {
    const { data, error } = await this.db.from('sessions').select('seconds_played').eq('child_id', childId).gte('started_at', sinceIso);
    if (error) throw error;
    return (data ?? []).reduce((n, x) => n + (x.seconds_played ?? 0), 0);
  }

  async weekActivity(childId: string, sinceIso: string): Promise<WeekActivity> {
    const [s, a] = await Promise.all([
      this.db.from('sessions').select('started_at, ended_at').eq('child_id', childId).gte('started_at', sinceIso),
      this.db.from('attempts').select('*').eq('child_id', childId).gte('created_at', sinceIso).limit(2000),
    ]);
    if (s.error) throw s.error;
    if (a.error) throw a.error;
    return {
      sessions: (s.data ?? []).map((x) => ({ startedAt: x.started_at, endedAt: x.ended_at })),
      attempts: (a.data ?? []).map(toAttempt),
    };
  }

  async latestReport(childId: string): Promise<SavedReport | null> {
    const { data, error } = await this.db
      .from('reports')
      .select('week_start, summary, facts, created_at')
      .eq('child_id', childId)
      .order('week_start', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    return data ? { weekStart: data.week_start, summary: data.summary, facts: data.facts, createdAt: data.created_at } : null;
  }

  async startCheckout(plan: Plan, restart = false) {
    const { data, error } = await this.db.functions.invoke('create-checkout', {
      body: { plan, origin: window.location.origin, restart },
    });
    if (error) throw error;
    window.location.assign(data.url);
    return 'redirected' as const;
  }

  async joinPilot(code: string) {
    const { data, error } = await this.db.functions.invoke('join-pilot', { body: { code: code.trim() } });
    if (error) return false;
    return Boolean(data?.ok);
  }

  async sendWelcome() {
    await this.db.functions.invoke('welcome-email', { body: {} }).catch(() => {});
  }

  async feedbackFor(weekStart: string): Promise<Feedback | null> {
    const { data, error } = await this.db.from('feedback').select('*').eq('week_start', weekStart).maybeSingle();
    if (error) throw error;
    return data ? { weekStart: data.week_start, rating: data.rating, wouldPay: data.would_pay, comment: data.comment ?? '' } : null;
  }

  async saveFeedback(f: Feedback) {
    const id = await this.userId();
    const { error } = await this.db.from('feedback').upsert(
      { parent_id: id, week_start: f.weekStart, rating: f.rating, would_pay: f.wouldPay, comment: f.comment.slice(0, 2000) || null },
      { onConflict: 'parent_id,week_start' },
    );
    if (error) throw error;
  }

  async billingPortalUrl() {
    const { data, error } = await this.db.functions.invoke('billing-portal', { body: { origin: window.location.origin } });
    if (error) throw error;
    return data.url as string;
  }

  async grantRewards(childId: string, rewards: Reward[]) {
    if (!rewards.length) return;
    const { error } = await this.db
      .from('rewards')
      .upsert(rewards.map((x) => ({ child_id: childId, reward_type: x.type, reward_id: x.id })), { ignoreDuplicates: true });
    if (error) throw error;
  }

  async setOutfit(childId: string, outfit: OutfitId) {
    const { error } = await this.db.from('children').update({ outfit }).eq('id', childId);
    if (error) throw error;
  }

  /** A saved ElevenLabs clip for one sentence (made on first use by the `voice` function). */
  async voiceClip(sentence: string, named = false): Promise<string | null> {
    const { data, error } = await this.db.functions.invoke('voice', { body: { text: sentence, named } });
    if (error) {
      // Say why in the browser console, to help set ElevenLabs up.
      const body = await (error as { context?: Response }).context?.json?.().catch(() => null);
      const why: string = body?.reason ?? body?.error ?? voiceSetupHint(error.message);
      console.warn('Monty voice: using the device voice because', why);
      throw new Error(why);
    }
    return (data as { url: string | null }).url;
  }

  async exportAllData() {
    const id = await this.userId();
    if (!id) throw new Error('Not signed in');
    const all = async (table: string, column: string, value: string | string[]) => {
      const q = this.db.from(table).select('*');
      const { data, error } = await (Array.isArray(value) ? q.in(column, value) : q.eq(column, value));
      if (error) throw error;
      return data ?? [];
    };
    const children = await all('children', 'parent_id', id);
    const ids = children.map((c) => c.id as string);
    const [parent, mastery, sessions, answers, rewards, reports, checkIns, tasks, taskResults] = await Promise.all([
      all('parents', 'id', id),
      all('skill_mastery', 'child_id', ids),
      all('sessions', 'child_id', ids),
      all('attempts', 'child_id', ids),
      all('rewards', 'child_id', ids),
      all('reports', 'child_id', ids),
      all('feedback', 'parent_id', id),
      all('tasks', 'set_by', id),
      all('task_targets', 'child_id', ids),
    ]);
    return { parent: parent[0] ?? null, children, mastery, sessions, answers, rewards, reports, checkIns, tasks, taskResults };
  }

  async deleteAccount() {
    const { data, error } = await this.db.functions.invoke('delete-account', { body: { confirm: 'DELETE' } });
    if (error || !(data as { ok?: boolean })?.ok) throw new Error("Couldn't delete the account. Please try again.");
    await this.db.auth.signOut({ scope: 'local' });
  }

  async deleteAllData() {
    // Children cascade to mastery, sessions, attempts and rewards.
    const id = await this.userId();
    const { error } = await this.db.from('children').delete().eq('parent_id', id);
    if (error) throw error;
    // Tasks this parent set (their results went with the children).
    const { error: taskError } = await this.db.from('tasks').delete().eq('set_by', id);
    if (taskError) throw taskError;
    // And the clips of Monty saying the children's names.
    await this.db.functions.invoke('voice', { body: { forget: true } }).catch(() => {});
  }
}

/** Supabase's sign-in errors, in plain English. */
function friendlyAuthError(e: { message: string; code?: string; status?: number }): string {
  const code = e.code ?? '';
  const msg = e.message.toLowerCase();
  if (code === 'invalid_credentials' || msg.includes('invalid login')) return "That email and password don't match.";
  if (code === 'email_not_confirmed' || msg.includes('not confirmed')) return 'EMAIL_NOT_CONFIRMED';
  if (code === 'user_already_exists' || msg.includes('already registered')) return 'There is already an account with this email. Sign in instead.';
  if (code === 'weak_password' || msg.includes('password should')) return 'Choose a longer password: at least 8 characters.';
  if (code === 'same_password') return "That's your current password. Choose a new one.";
  if (code === 'over_email_send_rate_limit' || e.status === 429) return 'Too many emails just now. Please wait a few minutes and try again.';
  return e.message;
}

function toChild(row: Record<string, unknown>): Child {
  return {
    id: row.id as string,
    parentId: row.parent_id as string,
    nickname: row.nickname as string,
    schoolYear: row.school_year as Year,
    avatar: row.avatar as Avatar,
    outfit: ((row.outfit as string) ?? 'none') as OutfitId,
    placedAt: (row.placed_at as string) ?? null,
    createdAt: row.created_at as string,
    screenLimitMinutes: (row.screen_limit_minutes as number) ?? null,
    screenRestMinutes: (row.screen_rest_minutes as number) ?? 0,
    screenLockedUntil: (row.screen_locked_until as string) ?? null,
    screenWindowStart: (row.screen_window_start as string) ?? null,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toTask(r: any): Task {
  const t = r.tasks;
  return {
    id: t.id,
    childId: r.child_id,
    setter: t.setter_role as TaskSetter,
    skillId: t.skill_id,
    focus: t.focus ?? null,
    questionCount: t.question_count,
    times: t.times,
    dueOn: t.due_on ?? null,
    createdAt: t.created_at,
    closedAt: t.closed_at ?? null,
    playsDone: r.plays_done,
    finishedAt: r.finished_at ?? null,
    results: (r.results ?? []) as TaskResult[],
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toAttempt(r: any): AttemptRow {
  return {
    childId: r.child_id,
    sessionId: r.session_id,
    templateId: r.template_id,
    numbersUsed: r.numbers_used,
    answerGiven: r.answer_given,
    isCorrect: r.is_correct,
    hintsUsed: r.hints_used,
    mistakeTag: r.mistake_tag,
    createdAt: r.created_at,
  };
}

/** Supabase's own messages when the function call never reached ElevenLabs, in plain English. */
function voiceSetupHint(message: string) {
  if (/Failed to send|fetch|404|not found/i.test(message))
    return `the "voice" function isn't deployed to Supabase yet (${message})`;
  return message;
}
