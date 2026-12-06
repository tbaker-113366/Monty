import type { Mastery } from '../engine';
import type { OutfitId, Reward } from '../rewards';
import type { AttemptRecord, AttemptRow, Child, DataStore, Feedback, NewChild, NewTask, Parent, Plan, Progress, ScreenTimer, SessionRecord, Task, TaskResult, WeekActivity } from './types';
import { localDate, minutesByDay, sha256, uid } from './util';

/**
 * Demo back end: everything stays in this browser's storage. Good for trying
 * Monty at home before Supabase is set up. One parent account per device.
 */
interface DeviceDb {
  account: { parent: Parent; passwordHash: string } | null;
  signedIn: boolean;
  children: Child[];
  mastery: Record<string, Mastery>;
  sessions: SessionRecord[];
  attempts: (AttemptRecord & { createdAt: string })[];
  rewards: Record<string, Reward[]>;
  feedback?: Feedback[];
  /** One entry per child a task is set to. */
  tasks?: Task[];
}

const KEY = 'monty.device-db.v1';
const empty = (): DeviceDb => ({ account: null, signedIn: false, children: [], mastery: {}, sessions: [], attempts: [], rewards: {} });

function load(): DeviceDb {
  try {
    return { ...empty(), ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return empty();
  }
}

export class DeviceStore implements DataStore {
  readonly mode = 'device' as const;
  private listeners = new Set<() => void>();

  private read() {
    return load();
  }

  private write(mutate: (db: DeviceDb) => void) {
    const db = load();
    mutate(db);
    localStorage.setItem(KEY, JSON.stringify(db));
  }

  private emit() {
    this.listeners.forEach((cb) => cb());
  }

  async currentParent() {
    const db = this.read();
    return db.signedIn && db.account ? { ...db.account.parent, reportEmails: db.account.parent.reportEmails ?? true, pilot: db.account.parent.pilot ?? false } : null;
  }

  onAuthChange(cb: () => void) {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  async signUp(email: string, password: string) {
    const db = this.read();
    if (db.account && db.account.parent.email !== email.toLowerCase()) {
      throw new Error('This device already has a parent account. Sign in, or delete it in settings.');
    }
    const parent: Parent = {
      id: uid(),
      email: email.toLowerCase(),
      consentGivenAt: null,
      pinHash: null,
      plan: null,
      trialStartedAt: null,
      subscriptionStatus: 'none',
      reportEmails: true,
      pilot: false,
    };
    const passwordHash = await sha256(`${parent.email}:${password}`);
    this.write((d) => {
      d.account = { parent, passwordHash };
      d.signedIn = true;
    });
    this.emit();
    return 'signed-in' as const;
  }

  async requestPasswordReset(): Promise<void> {
    throw new Error("Demo mode can't send emails. To start again, use \"Delete all data\" in the grown-ups area, or clear this browser's site data.");
  }

  async openResetLink() {
    return false;
  }

  async setNewPassword(password: string) {
    const db = this.read();
    if (!db.account || !db.signedIn) throw new Error('Not signed in');
    const passwordHash = await sha256(`${db.account.parent.email}:${password}`);
    this.write((d) => {
      if (d.account) d.account.passwordHash = passwordHash;
    });
  }

  async resendConfirmation(): Promise<void> {}

  async signIn(email: string, password: string) {
    const db = this.read();
    const hash = await sha256(`${email.toLowerCase()}:${password}`);
    if (!db.account || db.account.parent.email !== email.toLowerCase() || db.account.passwordHash !== hash) {
      throw new Error("That email and password don't match.");
    }
    this.write((d) => {
      d.signedIn = true;
    });
    this.emit();
  }

  async signInWithProvider(): Promise<void> {
    throw new Error('Google and Apple sign-in need the online account service. Use email for now.');
  }

  async signOut() {
    this.write((d) => {
      d.signedIn = false;
    });
    this.emit();
  }

  async updateParent(patch: Partial<Parent>) {
    this.write((d) => {
      if (d.account) d.account.parent = { ...d.account.parent, ...patch };
    });
    this.emit();
  }

  async listChildren() {
    const db = this.read();
    return db.account ? db.children.filter((c) => c.parentId === db.account!.parent.id).map((c) => ({
          ...c,
          outfit: c.outfit ?? 'none',
          // Profiles saved before the screen timer have no timer.
          screenLimitMinutes: c.screenLimitMinutes ?? null,
          screenRestMinutes: c.screenRestMinutes ?? 0,
          screenLockedUntil: c.screenLockedUntil ?? null,
          screenWindowStart: c.screenWindowStart ?? null,
        })) : [];
  }

  async addChild(input: NewChild) {
    const db = this.read();
    if (!db.account) throw new Error('Not signed in');
    const child: Child = {
      id: uid(),
      parentId: db.account.parent.id,
      nickname: input.nickname,
      schoolYear: input.schoolYear,
      avatar: input.avatar,
      outfit: 'none',
      placedAt: null,
      createdAt: new Date().toISOString(),
      screenLimitMinutes: null,
      screenRestMinutes: 0,
      screenLockedUntil: null,
      screenWindowStart: null,
    };
    this.write((d) => {
      d.children.push(child);
    });
    return child;
  }

  async getProgress(childId: string): Promise<Progress> {
    const db = this.read();
    const sessions = db.sessions.filter((s) => s.childId === childId && s.endedAt);
    return {
      mastery: db.mastery[childId] ?? {},
      totalStars: sessions.reduce((n, s) => n + s.starsEarned, 0),
      daysPlayed: [...new Set(sessions.map((s) => localDate(new Date(s.endedAt!))))],
      sessionsFinished: sessions.length,
      rewards: db.rewards[childId] ?? [],
      minutesByDay: minutesByDay(sessions),
    };
  }

  async savePlacement(childId: string, mastery: Mastery) {
    this.write((d) => {
      d.mastery[childId] = { ...(d.mastery[childId] ?? {}), ...mastery };
      const c = d.children.find((x) => x.id === childId);
      if (c) c.placedAt = new Date().toISOString();
    });
  }

  async setMastery(childId: string, skillId: string, pct: number) {
    this.write((d) => {
      d.mastery[childId] = { ...(d.mastery[childId] ?? {}), [skillId]: pct };
    });
  }

  async startSession(childId: string, taskId?: string) {
    const s: SessionRecord & { taskId?: string } = { id: uid(), childId, startedAt: new Date().toISOString(), endedAt: null, starsEarned: 0, questionsAnswered: 0, ...(taskId ? { taskId } : {}) };
    this.write((d) => {
      d.sessions.push(s);
    });
    return s;
  }

  async recordAttempt(a: AttemptRecord) {
    this.write((d) => {
      d.attempts.push({ ...a, createdAt: new Date().toISOString() });
    });
  }

  async endSession(sessionId: string, _childId: string, stars: number, answered: number) {
    this.write((d) => {
      const s = d.sessions.find((x) => x.id === sessionId);
      if (s) Object.assign(s, { endedAt: new Date().toISOString(), starsEarned: stars, questionsAnswered: answered });
    });
  }

  async recentAttempts(childId: string, limit: number): Promise<AttemptRow[]> {
    return this.read()
      .attempts.filter((a) => a.childId === childId)
      .slice(-limit)
      .reverse();
  }

  async grantRewards(childId: string, rewards: Reward[]) {
    this.write((d) => {
      d.rewards[childId] = [...(d.rewards[childId] ?? []), ...rewards];
    });
  }

  async setOutfit(childId: string, outfit: OutfitId) {
    this.write((d) => {
      const c = d.children.find((x) => x.id === childId);
      if (c) c.outfit = outfit;
    });
    this.emit();
  }

  async tasksFor(childId: string) {
    return (this.read().tasks ?? []).filter((t) => t.childId === childId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async setTask(t: NewTask) {
    const id = uid();
    const createdAt = new Date().toISOString();
    this.write((d) => {
      d.tasks = [
        ...(d.tasks ?? []),
        ...t.childIds.map((childId): Task => ({
          id,
          childId,
          setter: 'parent',
          skillId: t.skillId,
          focus: t.focus,
          questionCount: t.questionCount,
          times: t.times,
          dueOn: t.dueOn,
          createdAt,
          closedAt: null,
          playsDone: 0,
          finishedAt: null,
          results: [],
        })),
      ];
    });
  }

  async closeTask(taskId: string) {
    const at = new Date().toISOString();
    this.write((d) => {
      for (const t of d.tasks ?? []) if (t.id === taskId && !t.closedAt) t.closedAt = at;
    });
  }

  async finishTaskPlay(taskId: string, childId: string, result: TaskResult) {
    this.write((d) => {
      const t = (d.tasks ?? []).find((x) => x.id === taskId && x.childId === childId);
      if (!t || t.closedAt) return;
      t.playsDone += 1;
      t.results = [...t.results, result].slice(-20);
      if (t.playsDone >= t.times) t.finishedAt ??= result.at;
    });
  }

  async setScreenTimer(childId: string, t: ScreenTimer) {
    this.write((d) => {
      const c = d.children.find((x) => x.id === childId);
      if (c) Object.assign(c, { screenLimitMinutes: t.limitMinutes, screenRestMinutes: t.restMinutes });
    });
    this.emit();
  }

  async setScreenLock(childId: string, lockedUntil: string | null) {
    this.write((d) => {
      const c = d.children.find((x) => x.id === childId);
      if (c) Object.assign(c, { screenLockedUntil: lockedUntil, screenWindowStart: lockedUntil ?? new Date().toISOString() });
    });
    this.emit();
  }

  async tickSession(sessionId: string, secondsPlayed: number) {
    this.write((d) => {
      const s = d.sessions.find((x) => x.id === sessionId);
      if (s) s.secondsPlayed = Math.round(secondsPlayed);
    });
  }

  async playedSeconds(childId: string, sinceIso: string) {
    return this.read()
      .sessions.filter((s) => s.childId === childId && s.startedAt >= sinceIso)
      .reduce((n, s) => n + (s.secondsPlayed ?? 0), 0);
  }

  async voiceClip(): Promise<string | null> {
    throw new Error("this site isn't connected to Supabase (demo mode)");
  }

  async weekActivity(childId: string, sinceIso: string): Promise<WeekActivity> {
    const db = this.read();
    return {
      sessions: db.sessions.filter((s) => s.childId === childId && s.startedAt >= sinceIso),
      attempts: db.attempts.filter((a) => a.childId === childId && a.createdAt >= sinceIso),
    };
  }

  async latestReport() {
    return null;
  }

  async startCheckout(plan: Plan) {
    await this.updateParent({ plan, trialStartedAt: new Date().toISOString(), subscriptionStatus: 'trialing' });
    return 'demo' as const;
  }

  async billingPortalUrl() {
    return null;
  }

  /** Demo mode has no server to check the code, so any code is accepted. */
  async sendWelcome() {}

  async joinPilot(code: string) {
    if (!code.trim()) return false;
    await this.updateParent({ pilot: true, plan: 'monthly', trialStartedAt: new Date().toISOString(), subscriptionStatus: 'active' });
    return true;
  }

  async feedbackFor(weekStart: string) {
    return this.read().feedback?.find((f) => f.weekStart === weekStart) ?? null;
  }

  async saveFeedback(f: Feedback) {
    this.write((d) => {
      d.feedback = [...(d.feedback ?? []).filter((x) => x.weekStart !== f.weekStart), f];
    });
  }

  async exportAllData() {
    const { account, children, mastery, sessions, attempts, rewards, feedback, tasks } = this.read();
    const ids = new Set(children.map((c) => c.id));
    return {
      parent: account?.parent ?? null,
      children,
      mastery: Object.fromEntries(Object.entries(mastery).filter(([id]) => ids.has(id))),
      sessions: sessions.filter((s) => ids.has(s.childId)),
      answers: attempts.filter((a) => ids.has(a.childId)),
      rewards: Object.fromEntries(Object.entries(rewards).filter(([id]) => ids.has(id))),
      checkIns: feedback ?? [],
      tasks: (tasks ?? []).filter((t) => ids.has(t.childId)),
    };
  }

  async deleteAccount() {
    localStorage.removeItem(KEY);
    this.emit();
  }

  async deleteAllData() {
    localStorage.removeItem(KEY);
    this.emit();
  }
}
