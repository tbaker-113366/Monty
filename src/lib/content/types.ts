export type Year = 1 | 2 | 3;
export type Difficulty = 1 | 2 | 3 | 4 | 5;

export type WorldId =
  | 'counting-cove'
  | 'bond-bay'
  | 'plus-peaks'
  | 'times-town'
  | 'fraction-falls'
  | 'coin-castle'
  | 'clock-island';

export interface World {
  id: WorldId;
  name: string;
  /** Short label drawn on the island. */
  badge: string;
  /** Worlds with content in this build. The rest show as locked islands. */
  available: boolean;
  unlockOrder: number;
}

export interface Skill {
  id: string;
  world: WorldId;
  year: Year;
  name: string;
  curriculumRef: string;
  unlockOrder: number;
}

/** What the question screen draws to help the child see the maths. */
export type Visual =
  | { kind: 'tenFrames'; groups: { count: number; colour: 'blue' | 'orange' }[] }
  | { kind: 'counters'; count: number }
  | { kind: 'baseTen'; hundreds: number; tens: number; ones: number }
  | { kind: 'numberLine'; from: number; to: number; step: number; marked?: number; hidden?: number }
  | { kind: 'none' };

export interface Question {
  /** Unique per generated question. */
  id: string;
  templateId: string;
  skillId: string;
  difficulty: Difficulty;
  /** Big text on the question card, e.g. "What is 8 + 5?". */
  prompt: string;
  /** What Monty says aloud: always a pre-approved line filled with numbers. */
  speech: string;
  visual: Visual;
  choices: number[];
  answer: number;
  /** Maps a wrong choice to the mistake it usually means. */
  mistakeFor: Record<number, MistakeTag>;
  /** Spoken, visual-first hint steps. The visual reveals more at each step. */
  hints: string[];
  /** Step-by-step answer, spoken after two hints. */
  walkthrough: string;
  numbersUsed: number[];
}

export type MistakeTag =
  | 'off-by-one'
  | 'reversed-digits'
  | 'counted-on-from-wrong-number'
  | 'added-instead-of-subtracted'
  | 'place-value-confusion'
  | 'bond-confusion'
  | 'guess';

export interface QuestionTemplate {
  id: string;
  skillId: string;
  difficulty: Difficulty;
  /** Name of the teacher who signed it off; null while it is a draft awaiting review. */
  approvedBy: string | null;
  generate: (rng: Rng) => Omit<Question, 'id' | 'templateId' | 'skillId' | 'difficulty'>;
}

export type Rng = () => number;
