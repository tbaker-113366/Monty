import type { Mastery } from '../engine';
import type { MistakeTag, Year } from '../content/types';
import type { OutfitId, Reward } from '../rewards';
import type { ReportFacts } from '../../../supabase/functions/_shared/report.ts';

export type Avatar = 'blue' | 'green' | 'pink' | 'purple';
export type Plan = 'yearly' | 'monthly';

export interface Parent {
  id: string;
  email: string;
  consentGivenAt: string | null;
  pinHash: string | null;
  plan: Plan | null;
  trialStartedAt: string | null;
  subscriptionStatus: 'none' | 'trialing' | 'active' | 'cancelled';
  /** Send the Sunday report by email as well as showing it here. */
  reportEmails: boolean;
  /** A pilot family: free access through a pilot code, no payment. */
  pilot: boolean;
}

/** The parent's weekly check-in during the pilot. */
export interface Feedback {
  weekStart: string;
  rating: number | null;
  wouldPay: 'yes' | 'maybe' | 'no' | null;
  comment: string;
}

export interface Child {
  id: string;
  parentId: string;
  nickname: string;
  schoolYear: Year;
  avatar: Avatar;
  outfit: OutfitId;
  placedAt: string | null;
  createdAt: string;
  /** Screen timer: minutes of play before a rest, or null for no timer. */
  screenLimitMinutes: number | null;
  /** How long the rest lasts; 0 means until tomorrow. */
  screenRestMinutes: number;
  /** While this is in the future the games rest and Monty shows a countdown. */
  screenLockedUntil: string | null;
  /** Play time counts from here (and never from before today). */
  screenWindowStart: string | null;
}

export interface ScreenTimer {
  limitMinutes: number | null;
  restMinutes: number;
}

export interface Progress {
  mastery: Mastery;
  totalStars: number;
  /** Local dates (YYYY-MM-DD) with a finished session: today's lamp. */
  daysPlayed: string[];
  sessionsFinished: number;
  rewards: Reward[];
  /** Total minutes in finished games, by local date. */
  minutesByDay: Record<string, number>;
}

export interface AttemptRecord {
  childId: string;
  sessionId: string;
  templateId: string;
  numbersUsed: number[];
  answerGiven: number;
  isCorrect: boolean;
  hintsUsed: number;
  mistakeTag: MistakeTag | null;
}

export interface AttemptRow extends AttemptRecord {
  createdAt: string;
}

export interface SessionRecord {
  id: string;
  childId: string;
  startedAt: string;
  endedAt: string | null;
  starsEarned: number;
  questionsAnswered: number;
  /** Time spent in the game so far (kept up to date while it is played). */
  secondsPlayed?: number;
}

/** A Sunday report as saved by the weekly-report function. */
export interface SavedReport {
  weekStart: string;
  summary: string;
  facts: ReportFacts;
  createdAt: string;
}

export interface WeekActivity {
  sessions: { startedAt: string; endedAt: string | null }[];
  attempts: AttemptRow[];
}

/** Who set a task. Monty never says their name, only "your teacher" or "a grown-up". */
export type TaskSetter = 'parent' | 'teacher';

/** How one finished play of a task went, for the grown-up who set it. */
export interface TaskResult {
  at: string;
  questions: number;
  rightFirstTime: number;
  hints: number;
  /** The mistakes Monty spotted, most frequent first. */
  mistakes: MistakeTag[];
  masteryBefore: number;
  masteryAfter: number;
}

/** A task as one child has it: what was set, and how far they have got. */
export interface Task {
  id: string;
  childId: string;
  setter: TaskSetter;
  skillId: string;
  /** Part of the skill, e.g. [4] for just the 4 times table; null for all of it. */
  focus: number[] | null;
  questionCount: number;
  /** How many times to play it. */
  times: number;
  /** For grown-ups only: the child never sees a due date. */
  dueOn: string | null;
  createdAt: string;
  /** Closed early by the grown-up. */
  closedAt: string | null;
  playsDone: number;
  finishedAt: string | null;
  results: TaskResult[];
}

export interface NewTask {
  childIds: string[];
  skillId: string;
  focus: number[] | null;
  questionCount: number;
  times: number;
  dueOn: string | null;
}

export interface NewChild {
  nickname: string;
  schoolYear: Year;
  avatar: Avatar;
}

/** Everything the app reads and writes. Two back ends: Supabase, or this device only. */
export interface DataStore {
  readonly mode: 'supabase' | 'device';
  currentParent(): Promise<Parent | null>;
  onAuthChange(cb: () => void): () => void;
  /** 'confirm-email' when the account needs its email confirmed before signing in. */
  signUp(email: string, password: string): Promise<'signed-in' | 'confirm-email'>;
  signIn(email: string, password: string): Promise<void>;
  /** Emails a link to choose a new password. */
  requestPasswordReset(email: string): Promise<void>;
  /** Sets a new password for the signed-in parent (after following the reset link). */
  setNewPassword(password: string): Promise<void>;
  /** Signs in with the one-time code from a password reset email. Resolves false if it has expired or been used. */
  openResetLink(tokenHash: string): Promise<boolean>;
  resendConfirmation(email: string): Promise<void>;
  signInWithProvider(provider: 'google' | 'apple'): Promise<void>;
  signOut(): Promise<void>;
  updateParent(patch: Partial<Pick<Parent, 'consentGivenAt' | 'pinHash' | 'plan' | 'trialStartedAt' | 'subscriptionStatus' | 'reportEmails'>>): Promise<void>;

  listChildren(): Promise<Child[]>;
  addChild(child: NewChild): Promise<Child>;

  getProgress(childId: string): Promise<Progress>;
  savePlacement(childId: string, mastery: Mastery): Promise<void>;
  setMastery(childId: string, skillId: string, pct: number): Promise<void>;

  /** `taskId` when the round is a task's. */
  startSession(childId: string, taskId?: string): Promise<SessionRecord>;
  recordAttempt(a: AttemptRecord): Promise<void>;
  endSession(sessionId: string, childId: string, stars: number, answered: number): Promise<void>;
  /** Newest first. */
  recentAttempts(childId: string, limit: number): Promise<AttemptRow[]>;
  grantRewards(childId: string, rewards: Reward[]): Promise<void>;
  setOutfit(childId: string, outfit: OutfitId): Promise<void>;
  /** A grown-up sets or turns off the child's screen timer. */
  setScreenTimer(childId: string, timer: ScreenTimer): Promise<void>;
  /** Rests the games until a time, or (null) unlocks them now and starts the play time afresh. */
  setScreenLock(childId: string, lockedUntil: string | null): Promise<void>;
  /** Saves how long a game has been played so far. */
  tickSession(sessionId: string, secondsPlayed: number): Promise<void>;
  /** Seconds spent in games that started since a time. */
  playedSeconds(childId: string, sinceIso: string): Promise<number>;
  /** Every task set to a child, open and done, newest first. */
  tasksFor(childId: string): Promise<Task[]>;
  /** A parent sets a task to one or more of their children. */
  setTask(task: NewTask): Promise<void>;
  /** Takes a task off the child's map before it is done. */
  closeTask(taskId: string): Promise<void>;
  /** A finished round of a task: counts the play and keeps how it went. */
  finishTaskPlay(taskId: string, childId: string, result: TaskResult): Promise<void>;
  /** A saved ElevenLabs clip of one of Monty's lines. Throws with a plain reason when there isn't one. */
  voiceClip(sentence: string, named?: boolean): Promise<string | null>;
  /** Finished games and answers since a time, for the weekly report. */
  weekActivity(childId: string, sinceIso: string): Promise<WeekActivity>;
  /** The last Sunday report, if one has been made (online only). */
  latestReport(childId: string): Promise<SavedReport | null>;

  /** Start the free trial through Stripe Checkout. 'demo' means there is no payment step. */
  startCheckout(plan: Plan, restart?: boolean): Promise<'redirected' | 'demo'>;
  /** Stripe's billing page, to change card or cancel. Null in demo mode. */
  billingPortalUrl(): Promise<string | null>;
  /** Join the pilot with a code instead of paying. Resolves false if the code is wrong. */
  joinPilot(code: string): Promise<boolean>;
  /** Emails the parent a welcome, once, after setup. Never throws. */
  sendWelcome(): Promise<void>;

  feedbackFor(weekStart: string): Promise<Feedback | null>;
  saveFeedback(f: Feedback): Promise<void>;

  /** Everything we hold about this family, for the parent to download (UK GDPR access and portability). */
  exportAllData(): Promise<Record<string, unknown>>;
  deleteAllData(): Promise<void>;
  /** Deletes the parent's account and everything in it, and signs out. */
  deleteAccount(): Promise<void>;
}
