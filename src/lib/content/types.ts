export type Year = 1 | 2 | 3;
export type Difficulty = 1 | 2 | 3 | 4 | 5;

export type WorldId =
  | 'counting-cove'
  | 'bond-bay'
  | 'plus-peaks'
  | 'times-town'
  | 'fraction-falls'
  | 'coin-castle'
  | 'clock-island'
  | 'minus-glacier'
  | 'measure-jungle'
  | 'tally-dunes'
  | 'pattern-reef'
  | 'share-volcano'
  | 'candy-doubles'
  | 'compass-clouds'
  | 'shape-space';

/** The map has two seas: the first seven islands, then the Far Away Worlds. */
export type SeaId = 'sunny-sea' | 'far-away';

export interface World {
  id: WorldId;
  name: string;
  /** Short label drawn on the island. */
  badge: string;
  /** What it teaches, under the name on the map. */
  topic: string;
  sea: SeaId;
  /** Worlds with content in this build. The rest show as locked islands. */
  available: boolean;
  unlockOrder: number;
  /** Opens when this world is 60% mastered. None: open from the start. */
  requires?: WorldId;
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
  | {
      /** Equal groups of counters, for times and sharing. */
      kind: 'groups';
      groups: number;
      size: number;
      /** Running totals under the first this-many groups: 5, 10, 15… */
      countOn?: number;
      /** Light up one group, e.g. "one of the 4 equal groups". */
      highlightGroup?: number;
    }
  | {
      /** A bar or circle cut into equal parts with some shaded. */
      kind: 'fractionShape';
      shape: 'bar' | 'circle';
      parts: number;
      shaded: number;
      /** Number each part 1, 2, 3… */
      countParts?: boolean;
    }
  | {
      /** Coins, in pence. Running totals under them when counting on. */
      kind: 'coins';
      coins: number[];
      /** Running totals under the first this-many coins. */
      countOn?: number;
    }
  | {
      kind: 'clock';
      hour: number;
      minute: number;
      /** Draw attention to one hand. */
      highlight?: 'hour' | 'minute';
      /** Shade the minutes swept from the 12 so far (quarter past, half past…). */
      sweep?: boolean;
      /** Show 5, 10, 15… around the outside. */
      fiveMinuteLabels?: boolean;
    }
  | {
      /** Something lying along a ruler marked in centimetres, starting at 0. */
      kind: 'ruler';
      length: number;
      item: 'pencil' | 'worm' | 'crayon' | 'ribbon';
      /** Number the centimetres along the item: 1, 2, 3… */
      countAlong?: boolean;
    }
  | {
      /** Things side by side to compare how tall they are. */
      kind: 'heights';
      bars: { icon: string; value: number }[];
      showValues?: boolean;
      highlight?: number;
    }
  | {
      /** Tally marks, gates of five. */
      kind: 'tally';
      count: number;
      /** Write 5, 10, 15… under each gate. */
      countOn?: boolean;
    }
  | {
      /** Rows of pictures; each picture stands for `per` (1 or 2). */
      kind: 'pictogram';
      icon: string;
      rows: { label: string; count: number }[];
      per?: number;
      highlight?: number[];
      /** Number the pictures in these rows: 1, 2, 3… (or 2, 4, 6…). */
      countAlong?: number[];
    }
  | {
      /** A block graph: a column of blocks per thing. */
      kind: 'blockGraph';
      columns: { label: string; value: number }[];
      highlight?: number[];
      /** Number the blocks up the side of these columns. */
      countAlong?: number[];
      /** Shade the blocks in this column above this height: "how many more". */
      extraAbove?: { column: number; from: number };
    }
  | {
      /** A row of shapes making a pattern; null is the gap to fill. */
      kind: 'pattern';
      items: (PatternPiece | null)[];
      /** Draw a ring round each repeat of this many pieces. */
      groupEvery?: number;
    }
  | {
      /** A 2D or 3D shape, with its sides, corners, faces or right angles marked. */
      kind: 'shape';
      shape: ShapeName;
      marks?: 'sides' | 'corners' | 'faces' | 'right-angles';
    }
  | {
      /** An arrow on a dial, for turns. 0 up (north), 1 right (east), 2 down (south), 3 left (west). */
      kind: 'arrow';
      dir: 0 | 1 | 2 | 3;
      /** Where it was before it turned, drawn faint, with the turn swept round. */
      from?: 0 | 1 | 2 | 3;
      clockwise?: boolean;
      /** N, E, S and W around the dial instead of a plain ring. */
      compass?: boolean;
    }
  | {
      /** Animals in a line, for left and right. */
      kind: 'line-up';
      items: string[];
      highlight?: number;
      /** An arrow from this animal pointing to its left or right. */
      pointer?: { from: number; side: 'left' | 'right' };
      /** Just the animals, without the left and right labels (for answer tiles). */
      bare?: boolean;
    }
  | { kind: 'none' }
) & {
  /** A short sum or phrase under the picture, e.g. "8 + 2 = 10". */
  caption?: string;
};

export type ShapeName =
  | 'circle'
  | 'triangle'
  | 'square'
  | 'rectangle'
  | 'pentagon'
  | 'hexagon'
  | 'octagon'
  | 'right-triangle'
  | 'house'
  | 'cube'
  | 'cuboid'
  | 'sphere'
  | 'cylinder'
  | 'cone'
  | 'pyramid'
  | 'prism';

export interface PatternPiece {
  shape: 'circle' | 'square' | 'triangle' | 'star';
  colour: 'red' | 'blue' | 'yellow' | 'green';
}

/** A small card a child can move or tap: a word or number, or a little picture. */
export interface Card {
  label?: string;
  visual?: Visual;
}

/**
 * How the child answers. Without one, they tap one of four answer tiles.
 * The sorting, ordering and matching kinds are marked as a score:
 * answer = total × 100 + total, and what the child gave = right × 100 + total.
 */
export type Interaction =
  | {
      /** Type the number on a keypad. The four `choices` still name likely mistakes. */
      kind: 'keypad';
      /** Shown after the box, e.g. "p". */
      unit?: string;
    }
  | {
      /** Put each card in one of two boxes, e.g. odd and even. */
      kind: 'sort';
      bins: [string, string];
      items: (Card & { bin: 0 | 1 })[];
      mistake: MistakeTag;
    }
  | {
      /** Put the cards in order, smallest first (or largest first). */
      kind: 'order';
      items: (Card & { value: number })[];
      largestFirst?: boolean;
      mistake: MistakeTag;
    }
  | {
      /** Join each top card to its partner underneath. bottomOrder is how the bottom row is shuffled. */
      kind: 'match';
      pairs: [Card, Card][];
      bottomOrder: number[];
      mistake: MistakeTag;
    }
  | {
      /** Move the hands to show a time. The answer is a time code. */
      kind: 'setClock';
    }
  | {
      /** Tap parts of a shape to shade them. The answer is how many to shade. */
      kind: 'shade';
      shape: 'bar' | 'circle';
      parts: number;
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
  /** How the child answers; four answer tiles when absent. */
  interaction?: Interaction;
  /** Answer tiles. Empty for sorting, ordering, matching, clocks and shading. */
  choices: number[];
  answer: number;
  /** How to show the tiles when they aren't plain numbers: pence, a time, a fraction. */
  answerFormat?: AnswerFormat;
  /** For answerFormat 'label': the words the tiles stand for, by number. */
  labels?: readonly string[];
  /** A little picture on some answer tiles, by choice, e.g. the shape in a pattern. */
  tileVisuals?: Record<number, Visual>;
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
  | 'added-instead-of-multiplied'
  | 'wrong-times-table-fact'
  | 'divided-by-wrong-number'
  | 'bigger-denominator-bigger-part'
  | 'shaded-over-unshaded'
  | 'unshaded-part'
  | 'gave-the-whole-amount'
  | 'counted-coins-not-value'
  | 'hour-and-minute-hands-swapped'
  | 'read-the-wrong-hour'
  | 'past-and-to-mixed-up'
  | 'read-number-not-minutes'
  | 'counted-back-wrong'
  | 'measured-from-one'
  | 'taller-and-shorter-mixed-up'
  | 'misread-the-chart'
  | 'missed-the-key'
  | 'wrong-step'
  | 'odd-and-even-mixed-up'
  | 'shared-unequally'
  | 'doubled-instead-of-halved'
  | 'left-and-right-mixed-up'
  | 'turned-the-wrong-way'
  | 'shape-names-mixed-up'
  | 'counted-wrong-feature'
  | 'guess';

/**
 * Tile formats. Times are stored as hour × 100 + minutes (345 is quarter to 4),
 * fractions as numerator × 100 + denominator (304 is three quarters), scores as
 * right × 100 + total (305 is 3 of 5 right). Labels are words by number: the template's
 * `labels` list says which.
 */
export type AnswerFormat = 'pence' | 'time' | 'fraction' | 'score' | 'label';

export interface QuestionTemplate {
  id: string;
  skillId: string;
  difficulty: Difficulty;
  /** Name of the teacher who signed it off; null while it is a draft awaiting review. */
  approvedBy: string | null;
  /** How the answer tiles are shown, when they aren't plain numbers. */
  answerFormat?: AnswerFormat;
  /** For answerFormat 'label': the words the answer numbers stand for. */
  labels?: readonly string[];
  generate: (rng: Rng) => Omit<Question, 'id' | 'templateId' | 'skillId' | 'difficulty' | 'answerFormat'>;
}

export type Rng = () => number;
