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

export type Colour = 'blue' | 'orange';
export type Place = 'hundreds' | 'tens' | 'ones';

/** One space in a ten frame. Empty unless it has a colour. */
export interface FrameCell {
  colour?: Colour;
  /** A counter that has just moved here in a hint: drawn with a dashed ring and popped in. */
  ghost?: boolean;
  /** A counter that has moved away: drawn faint. */
  faded?: boolean;
  /** An empty space Monty wants the child to look at. */
  pulse?: boolean;
  /** A small number in the space, for counting along. */
  label?: string;
}

export interface Frame {
  cells: FrameCell[];
  /** Big label under the frame, e.g. "10". */
  label?: string;
}

/**
 * What the question screen draws to help the child see the maths. Each
 * question has one for the question and one per hint step, so the picture
 * changes as Monty explains.
 */
export type Visual = (
  | { kind: 'tenFrames'; frames: Frame[] }
  | { kind: 'counters'; count: number; countAlong?: boolean; numberedUpTo?: number }
  | {
      kind: 'baseTen';
      hundreds: number;
      tens: number;
      ones: number;
      highlight?: Place;
      /** Show a running total under each piece of these groups, counting on across them. */
      countOn?: Place[];
      /** A block being added (+1) or taken away (-1), for "10 more" and "100 less". */
      change?: { place: Exclude<Place, 'ones'>; by: 1 | -1 };
    }
  | {
      kind: 'numberLine';
      from: number;
      to: number;
      step: number;
      marked?: number;
      hidden?: number;
      jumps?: { from: number; to: number; label?: string }[];
      landing?: number;
    }
  | { kind: 'placeValue'; numbers: number[]; highlight: 'tens' | 'both'; best?: number }
  | { kind: 'none' }
) & {
  /** A short sum or phrase under the picture, e.g. "8 + 2 = 10". */
  caption?: string;
};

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
  /** The picture for hint 1, hint 2 and the walkthrough. */
  hintVisuals: [Visual, Visual, Visual];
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
