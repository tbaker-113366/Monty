import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Mastery } from '../engine';
import type { Year } from '../content/types';
import type { AttemptRecord, AttemptRow, Avatar, Child, DataStore, NewChild, Parent, Plan, Progress, SessionRecord } from './types';
import { localDate } from './util';

/** Online back end. Tables and row-level security live in supabase/migrations. */
export class SupabaseStore implements DataStore {
  readonly mode = 'supabase' as const;
  private db: SupabaseClient;

  constructor(url: string, anonKey: string) {
    this.db = createClient(url, anonKey);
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
      return { ...row, consentGivenAt: null, pinHash: null, plan: null, trialStartedAt: null, subscriptionStatus: 'none' };
    }
    return {
      id: data.id,
      email: data.email,
      consentGivenAt: data.consent_given_at,
      pinHash: data.pin_hash,
      plan: data.plan as Plan | null,
      trialStartedAt: data.trial_started_at,
      subscriptionStatus: data.subscription_status,
    };
  }

  onAuthChange(cb: () => void) {
    const { data } = this.db.auth.onAuthStateChange(() => cb());
    return () => data.subscription.unsubscribe();
  }

  async signUp(email: string, password: string) {
    const { data, error } = await this.db.auth.signUp({ email, password });
    if (error) throw error;
    if (!data.session) throw new Error('Check your email to confirm your account, then sign in.');
  }

  async signIn(email: string, password: string) {
    const { error } = await this.db.auth.signInWithPassword({ email, password });
    if (error) throw error;
  }

  async signInWithProvider(provider: 'google' | 'apple') {
    const { error } = await this.db.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/app/setup` },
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
    if ('subscriptionStatus' in patch) row.subscription_status = patch.subscriptionStatus;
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
    const [m, s] = await Promise.all([
      this.db.from('skill_mastery').select('skill_id, mastery_pct').eq('child_id', childId),
      this.db.from('sessions').select('ended_at, stars_earned').eq('child_id', childId).not('ended_at', 'is', null),
    ]);
    if (m.error) throw m.error;
    if (s.error) throw s.error;
    const mastery: Mastery = {};
    for (const row of m.data ?? []) mastery[row.skill_id] = row.mastery_pct;
    const sessions = s.data ?? [];
    return {
      mastery,
      totalStars: sessions.reduce((n, x) => n + x.stars_earned, 0),
      daysPlayed: [...new Set(sessions.map((x) => localDate(new Date(x.ended_at))))],
      sessionsFinished: sessions.length,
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

  async startSession(childId: string): Promise<SessionRecord> {
    const { data, error } = await this.db.from('sessions').insert({ child_id: childId }).select().single();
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
    return (data ?? []).map((r) => ({
      childId: r.child_id,
      sessionId: r.session_id,
      templateId: r.template_id,
      numbersUsed: r.numbers_used,
      answerGiven: r.answer_given,
      isCorrect: r.is_correct,
      hintsUsed: r.hints_used,
      mistakeTag: r.mistake_tag,
      createdAt: r.created_at,
    }));
  }

  async deleteAllData() {
    // Children cascade to mastery, sessions, attempts and rewards.
    const id = await this.userId();
    const { error } = await this.db.from('children').delete().eq('parent_id', id);
    if (error) throw error;
  }
}

function toChild(row: Record<string, unknown>): Child {
  return {
    id: row.id as string,
    parentId: row.parent_id as string,
    nickname: row.nickname as string,
    schoolYear: row.school_year as Year,
    avatar: row.avatar as Avatar,
    placedAt: (row.placed_at as string) ?? null,
    createdAt: row.created_at as string,
  };
}
