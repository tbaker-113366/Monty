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
      /** A row's own picture (Tilly's shells, crabs…) instead of `icon`. */
      rows: { label: string; count: number; icon?: string }[];
      /** No key: each picture is just one thing (Year 1). */
      noKey?: boolean;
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
  | {
      /** Coco's stepping stones: a row of numbers (or number words); null is the missing stone. */
      kind: 'stones';
      stones: (number | string | null)[];
      /** Which stone Coco is standing on. */
      crabAt?: number;
      /** Fill the gap with this, in a hint or the walkthrough. */
      fill?: number;
      /** Small +1 or −1 jumps drawn over the stones. */
      hops?: string;
    }
  | {
      /** Buns on a bakery tray in rows: `rows` rows of `cols`. */
      kind: 'array';
      rows: number;
      cols: number;
      /** Running totals at the end of the first this-many rows: 4, 8, 12… */
      countRows?: number;
      /** Split the buns between this many plates (one row each). */
      plates?: boolean;
    }
  | {
      /** A number sentence in boxes, e.g. 7 + ? = 10. '?' is the gap (or shows `fill`). */
      kind: 'sentence';
      parts: string[];
      fill?: string;
      /** A second sentence under it, e.g. the inverse check. */
      then?: string[];
    }
  | {
      /** A column sum in H, T and O vaults. `shown` answer digits are filled in, from the ones. */
      kind: 'column';
      top: number;
      bottom: number;
      op: '+' | '-';
      shown?: number;
      /** Light up a column. */
      highlight?: Place;
      /** A note beside the sum, e.g. "10 ones → 1 ten". */
      note?: string;
    }
  | {
      /** Ember's lava rocks: a two-digit number times a one-digit number, split into tens and ones. */
      kind: 'splitBar';
      tens: number;
      ones: number;
      by: number;
      /** Write each part's product on it. */
      showParts?: boolean;
    }
  | {
      /** A river from 0 to 1 marked in equal parts, with Coco's raft on one mark. */
      kind: 'fractionLine';
      parts: number;
      at?: number;
      /** Number the marks 1/10, 2/10… up to here. */
      countTo?: number;
    }
  | {
      /** An animal pen: a rectangle with its side lengths, for perimeter. */
      kind: 'pen';
      width: number;
      height: number;
      unit: string;
      /** Light the sides walked so far (0–4) and show the running total. */
      walked?: number;
    }
  | {
      /** Two icebergs with numbers; Pip's beak opens towards the bigger one. */
      kind: 'compare';
      left: number;
      right: number | null;
      /** Show the beak's sign between them. */
      sign?: '<' | '>' | '=';
    }
  | {
      /** A sign or display: a Roman numeral, a 24-hour clock, a launch code. */
      kind: 'sign';
      text: string;
      style: 'roman' | 'digital';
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
    }
  | {
      /**
       * Build a number: Pip's igloo from ten bars and ice cubes, or Zip's launch dials (one per
       * place). The answer is the number built.
       */
      kind: 'build';
      style: 'blocks' | 'dials';
      places: Place[];
      /** Where the dials start, e.g. on 347 for "100 more than 347". Blocks start empty. */
      start?: number;
      /** The button that checks it, e.g. "Launch!". */
      done?: string;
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
  /** A task's narrower focus, e.g. [4] for just the 4 times table, so a similar question keeps to it. */
  focus?: readonly number[];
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
  | 'added-the-denominators'
  | 'forgot-to-exchange'
  | 'missed-a-side'
  | 'split-but-not-multiplied'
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
  /** The parts a task can narrow this template to (the times tables it asks), when it supports a focus. */
  focus?: readonly number[];
  /** `focus` keeps the question to some of the template's parts, e.g. only the 4 times table. */
  generate: (rng: Rng, focus?: readonly number[]) => Omit<Question, 'id' | 'templateId' | 'skillId' | 'difficulty' | 'answerFormat'>;
}

export type Rng = () => number;
