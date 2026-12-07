// Converted from components/Crew.tsx by scripts/svg-to-native.py; keep the drawing in step with it.
import type { WorldId, Year } from '@shared/content/types';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

/**
 * Monty's island friends, who star in the games: Coco the crab, Pip the penguin, Fin the fish,
 * Ember the dragon, Tilly the toucan and Zip the robot. Each is drawn in an 80 × 96 box
 * standing on y = 96, like the shop friends. They never speak: Monty does the talking.
 */
export type CrewId = 'coco' | 'pip' | 'fin' | 'ember' | 'tilly' | 'zip';

export const CREW: Record<CrewId, { name: string; home: string; about: string }> = {
  coco: { name: 'Coco the crab', home: 'Counting Cove', about: 'Hops along number lines and paddles the tenths raft.' },
  pip: { name: 'Pip the penguin', home: 'Minus Glacier', about: 'Builds with tens and ones. Her beak always gobbles the bigger number.' },
  fin: { name: 'Fin the fish', home: 'Pattern Reef', about: 'Swims in shoals of 2s, 5s and 10s, and knows every odd and even number.' },
  ember: { name: 'Ember the dragon', home: 'Share Volcano', about: 'Shares everything fairly and splits big sums into easy pieces.' },
  tilly: { name: 'Tilly the toucan', home: 'Measure Jungle', about: 'Measures, weighs and keeps the tally charts on every adventure.' },
  zip: { name: 'Zip the robot', home: 'Shape Space', about: 'Guards the rocket launch codes and loves a 3D shape.' },
};

/**
 * Who joins Monty on each island. A few friends visit other islands for their games: Pip builds
 * igloos with tens and ones on Counting Cove, Ember shares the picnic at Fraction Falls (and Coco
 * paddles the tenths raft there in Year 3), Tilly runs the weather station on Tally Dunes and
 * Zip guards the launch codes in Year 3.
 */
export function guestFor(world: WorldId, year: Year): CrewId | null {
  switch (world) {
    case 'counting-cove':
      return year === 1 ? 'coco' : year === 2 ? 'pip' : 'zip';
    case 'minus-glacier':
      return 'pip';
    case 'pattern-reef':
      return 'fin';
    case 'share-volcano':
      return 'ember';
    case 'fraction-falls':
      return year === 3 ? 'coco' : 'ember';
    case 'measure-jungle':
    case 'tally-dunes':
      return 'tilly';
    case 'shape-space':
      return 'zip';
    default:
      return null;
  }
}

const INK = '#1f2340';
const line = { stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

const eye = (x: number, y: number, r = 6) => (
  <G>
    <Circle cx={x} cy={y} r={r} fill="#fff" {...line} strokeWidth={2.5} />
    <Circle cx={x + 0.8} cy={y + 0.6} r={r * 0.5} fill={INK} />
    <Circle cx={x + 1.8} cy={y - 0.8} r={r * 0.18} fill="#fff" />
  </G>
);
const smile = (x: number, y: number, w = 7) => <Path d={`M${x - w} ${y} Q${x} ${y + 6} ${x + w} ${y}`} stroke={INK} strokeWidth="2.5" fill="none" strokeLinecap="round" />;
const cheeks = (y: number, x1: number, x2: number) => (
  <G fill="#ff9fbf" opacity="0.75">
    <Ellipse cx={x1} cy={y} rx="4" ry="2.4" />
    <Ellipse cx={x2} cy={y} rx="4" ry="2.4" />
  </G>
);

export function CrewArt({ id }: { id: CrewId }) {
  switch (id) {
    case 'coco':
      return (
        <G>
          {/* legs */}
          <Path d="M18 74 L8 84 M20 80 L12 92 M62 74 L72 84 M60 80 L68 92" {...line} fill="none" />
          {/* claws */}
          <Path d="M18 62 L10 46" {...line} fill="none" />
          <Path d="M62 62 L70 46" {...line} fill="none" />
          <Path d="M4 40 Q2 28 12 26 Q20 28 16 36 L11 37 Q14 43 10 46 Q4 46 4 40 Z" fill="#ef5b4c" {...line} />
          <Path d="M76 40 Q78 28 68 26 Q60 28 64 36 L69 37 Q66 43 70 46 Q76 46 76 40 Z" fill="#ef5b4c" {...line} />
          {/* eye stalks */}
          <Path d="M31 52 L28 34 M49 52 L52 34" {...line} fill="none" />
          {eye(28, 30, 7)}
          {eye(52, 30, 7)}
          {/* body */}
          <Ellipse cx="40" cy="68" rx="28" ry="18" fill="#ef5b4c" {...line} />
          {smile(40, 70, 8)}
          {cheeks(72, 26, 54)}
        </G>
      );
    case 'pip':
      return (
        <G>
          <Ellipse cx="30" cy="92" rx="9" ry="4" fill="#ff9a3c" {...line} />
          <Ellipse cx="50" cy="92" rx="9" ry="4" fill="#ff9a3c" {...line} />
          <Path d="M14 58 Q4 70 10 80 Q16 74 18 64 Z" fill="#26294d" {...line} />
          <Path d="M66 58 Q76 70 70 80 Q64 74 62 64 Z" fill="#26294d" {...line} />
          <Ellipse cx="40" cy="60" rx="27" ry="32" fill="#26294d" {...line} />
          <Ellipse cx="40" cy="68" rx="18" ry="22" fill="#fff" />
          {/* beanie */}
          <Path d="M15 40 Q16 18 40 16 Q64 18 65 40 Z" fill="#4ba3e3" {...line} />
          <Rect x="13" y="36" width="54" height="9" rx="4.5" fill="#7cc1f0" {...line} />
          <Circle cx="40" cy="13" r="5.5" fill="#fff" {...line} />
          {eye(32, 52, 5)}
          {eye(48, 52, 5)}
          <Path d="M35 59 L45 59 L40 66 Z" fill="#ff9a3c" {...line} strokeWidth={2.5} />
          {cheeks(61, 25, 55)}
        </G>
      );
    case 'fin':
      return (
        <G>
          <Circle cx="66" cy="22" r="3.5" fill="none" stroke={INK} strokeWidth="2.2" />
          <Circle cx="72" cy="12" r="2.5" fill="none" stroke={INK} strokeWidth="2.2" />
          <Path d="M14 62 L2 48 L2 76 Z" fill="#ff9a3c" {...line} />
          <Path d="M36 42 Q44 32 54 40" fill="#ff9a3c" {...line} />
          <Ellipse cx="40" cy="62" rx="28" ry="20" fill="#ff9a3c" {...line} />
          <Path d="M30 43 Q26 62 30 81" stroke="#fff" strokeWidth="6" fill="none" />
          <Path d="M46 42.5 Q42 62 46 81.5" stroke="#fff" strokeWidth="6" fill="none" />
          <Path d="M30 43 Q26 62 30 81 M46 42.5 Q42 62 46 81.5" stroke={INK} strokeWidth="1.2" fill="none" opacity="0.25" />
          <Path d="M38 70 Q32 74 38 78 Z" fill="#ffb86b" {...line} strokeWidth={2} />
          {eye(56, 56, 6)}
          {smile(58, 68, 5)}
        </G>
      );
    case 'ember':
      return (
        <G>
          <Path d="M58 82 Q76 84 74 70 Q72 64 78 62" stroke="#3fb57a" strokeWidth="7" strokeLinecap="round" fill="none" />
          <Path d="M58 82 Q76 84 74 70 Q72 64 78 62" stroke={INK} strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.3" />
          {/* wings */}
          <Path d="M18 52 L2 34 L6 64 Z" fill="#9b7be8" {...line} />
          <Path d="M62 52 L78 34 L74 64 Z" fill="#9b7be8" {...line} />
          <Ellipse cx="40" cy="72" rx="22" ry="22" fill="#3fb57a" {...line} />
          <Ellipse cx="40" cy="76" rx="14" ry="15" fill="#c7efcf" />
          <Ellipse cx="29" cy="93" rx="7" ry="4" fill="#3fb57a" {...line} />
          <Ellipse cx="51" cy="93" rx="7" ry="4" fill="#3fb57a" {...line} />
          {/* horns */}
          <Path d="M24 22 L22 8 L32 18 Z M56 22 L58 8 L48 18 Z" fill="#ffd66b" {...line} />
          <Circle cx="40" cy="36" r="20" fill="#3fb57a" {...line} />
          {eye(32, 32, 5.5)}
          {eye(48, 32, 5.5)}
          <Ellipse cx="40" cy="45" rx="9" ry="6" fill="#7fd59f" {...line} strokeWidth={2.2} />
          <Circle cx="37" cy="45" r="1.4" fill={INK} />
          <Circle cx="43" cy="45" r="1.4" fill={INK} />
        </G>
      );
    case 'tilly':
      return (
        <G>
          <Path d="M34 80 L26 96 L38 88 Z" fill="#26294d" {...line} />
          <Path d="M40 88 L40 96 M48 88 L48 96" {...line} fill="none" />
          <Ellipse cx="40" cy="62" rx="20" ry="28" fill="#26294d" {...line} />
          <Ellipse cx="44" cy="66" rx="10" ry="18" fill="#fff" />
          <Path d="M28 54 Q22 72 30 84 Q38 74 36 58 Z" fill="#3b3f6b" {...line} />
          <Circle cx="40" cy="28" r="16" fill="#26294d" {...line} />
          <Circle cx="44" cy="30" r="8" fill="#fff" />
          {eye(44, 28, 5)}
          {/* the big beak */}
          <Path d="M52 24 Q78 18 80 30 Q72 40 52 36 Z" fill="#ffb02e" {...line} />
          <Path d="M53 30 Q68 30 79 31" stroke={INK} strokeWidth="2" fill="none" />
          <Path d="M70 21 Q80 22 80 30" fill="#ff7a2e" stroke="none" />
        </G>
      );
    case 'zip':
      return (
        <G>
          <Path d="M40 18 L40 8" {...line} fill="none" />
          <Circle cx="40" cy="7" r="4.5" fill="#ef5b4c" {...line} />
          <Rect x="9" y="26" width="7" height="12" rx="3" fill="#9aa3b8" {...line} />
          <Rect x="64" y="26" width="7" height="12" rx="3" fill="#9aa3b8" {...line} />
          <Rect x="16" y="18" width="48" height="32" rx="9" fill="#c4cbdb" {...line} />
          <Rect x="22" y="23" width="36" height="22" rx="6" fill="#26294d" />
          <Circle cx="32" cy="32" r="3" fill="#6ed3ff" />
          <Circle cx="48" cy="32" r="3" fill="#6ed3ff" />
          <Path d="M33 38 Q40 43 47 38" stroke="#6ed3ff" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <Rect x="34" y="50" width="12" height="6" fill="#9aa3b8" {...line} />
          <Path d="M22 64 L8 74 M58 64 L72 74" {...line} fill="none" />
          <Circle cx="7" cy="75" r="4.5" fill="#c4cbdb" {...line} />
          <Circle cx="73" cy="75" r="4.5" fill="#c4cbdb" {...line} />
          <Rect x="22" y="56" width="36" height="30" rx="8" fill="#8fd0f5" {...line} />
          <Circle cx="40" cy="70" r="7" fill="#ffd66b" {...line} />
          <Path d="M40 70 L44 66" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
          <Rect x="27" y="86" width="9" height="9" rx="3" fill="#9aa3b8" {...line} />
          <Rect x="44" y="86" width="9" height="9" rx="3" fill="#9aa3b8" {...line} />
        </G>
      );
  }
}

/** A crew member on their own, e.g. beside Monty on the game screen. `mood` makes them hop or wobble. */
export function CrewMember({ id, size = 80 }: { id: CrewId; size?: number; mood?: 'cheer' | 'oops' | null }) {
  return (
    <Svg
      viewBox="-4 -4 88 104"
      width={size}
      height={(size * 104) / 88}
    >
      <CrewArt id={id} />
    </Svg>
  );
}
