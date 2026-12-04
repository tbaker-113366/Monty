import type { Mastery } from '../engine';
import type { MistakeTag, Year } from '../content/types';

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
}

export interface Child {
  id: string;
  parentId: string;
  nickname: string;
  schoolYear: Year;
  avatar: Avatar;
  placedAt: string | null;
  createdAt: string;
}

export interface Progress {
  mastery: Mastery;
  totalStars: number;
  /** Local dates (YYYY-MM-DD) with a finished session: today's lamp. */
  daysPlayed: string[];
  sessionsFinished: number;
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
  signUp(email: string, password: string): Promise<void>;
  signIn(email: string, password: string): Promise<void>;
  signInWithProvider(provider: 'google' | 'apple'): Promise<void>;
  signOut(): Promise<void>;
  updateParent(patch: Partial<Pick<Parent, 'consentGivenAt' | 'pinHash' | 'plan' | 'trialStartedAt' | 'subscriptionStatus'>>): Promise<void>;

  listChildren(): Promise<Child[]>;
  addChild(child: NewChild): Promise<Child>;

  getProgress(childId: string): Promise<Progress>;
  savePlacement(childId: string, mastery: Mastery): Promise<void>;
  setMastery(childId: string, skillId: string, pct: number): Promise<void>;

  startSession(childId: string): Promise<SessionRecord>;
  recordAttempt(a: AttemptRecord): Promise<void>;
  endSession(sessionId: string, childId: string, stars: number, answered: number): Promise<void>;
  /** Newest first. */
  recentAttempts(childId: string, limit: number): Promise<AttemptRow[]>;

  deleteAllData(): Promise<void>;
}
