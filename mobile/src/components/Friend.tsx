// Converted from components/Friend.tsx by scripts/svg-to-native.py; keep the drawing in step with it.
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
/**
 * Monty's friends from the shop. Each is drawn in an 80 × 96 box standing on y = 96,
 * and placed next to Monty by Monty.tsx.
 */
const INK = '#1f2340';

const eyes = (y: number, x1: number, x2: number, r = 4.5) => (
  <G>
    <Circle cx={x1} cy={y} r={r} fill={INK} />
    <Circle cx={x2} cy={y} r={r} fill={INK} />
    <Circle cx={x1 + 1.5} cy={y - 1.5} r={1.4} fill="#fff" />
    <Circle cx={x2 + 1.5} cy={y - 1.5} r={1.4} fill="#fff" />
  </G>
);
const smile = (x: number, y: number, w = 7) => <Path d={`M${x - w} ${y} Q${x} ${y + 6} ${x + w} ${y}`} stroke={INK} strokeWidth="2.5" fill="none" strokeLinecap="round" />;
const cheeks = (y: number, x1: number, x2: number) => (
  <G fill="#ff9fbf" opacity="0.7">
    <Ellipse cx={x1} cy={y} rx="4.5" ry="2.5" />
    <Ellipse cx={x2} cy={y} rx="4.5" ry="2.5" />
  </G>
);
const line = { stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' as const };

export function FriendArt({ id }: { id: string }) {
  switch (id) {
    case 'puppy':
      return (
        <G>
          <Path d="M62 70 Q78 56 72 46" stroke="#b9773f" strokeWidth="7" strokeLinecap="round" fill="none" />
          <Ellipse cx="42" cy="74" rx="26" ry="20" fill="#d49a5f" {...line} />
          <Ellipse cx="30" cy="92" rx="8" ry="5" fill="#d49a5f" {...line} />
          <Ellipse cx="54" cy="92" rx="8" ry="5" fill="#d49a5f" {...line} />
          <Circle cx="40" cy="40" r="22" fill="#d49a5f" {...line} />
          <Path d="M20 30 Q8 44 16 58 Q24 52 24 36 Z" fill="#8a5a2f" {...line} />
          <Path d="M60 30 Q72 44 64 58 Q56 52 56 36 Z" fill="#8a5a2f" {...line} />
          <Ellipse cx="40" cy="50" rx="11" ry="8" fill="#f2d2a9" />
          {eyes(38, 32, 48)}
          <Ellipse cx="40" cy="47" rx="4.5" ry="3.2" fill={INK} />
          {smile(40, 53, 5)}
        </G>
      );
    case 'kitten':
      return (
        <G>
          <Path d="M64 86 Q84 80 76 58 Q72 50 78 46" stroke="#8d93a8" strokeWidth="7" strokeLinecap="round" fill="none" />
          <Ellipse cx="40" cy="76" rx="24" ry="19" fill="#a9afc2" {...line} />
          <Path d="M20 30 L22 6 L36 22 Z M60 30 L58 6 L44 22 Z" fill="#a9afc2" {...line} />
          <Path d="M24 22 L25 12 L31 19 Z M56 22 L55 12 L49 19 Z" fill="#ff9fbf" />
          <Circle cx="40" cy="38" r="22" fill="#a9afc2" {...line} />
          {eyes(36, 31, 49, 5)}
          <Path d="M37 44 L43 44 L40 48 Z" fill="#ff7aa5" />
          {smile(40, 49, 4)}
          <Path d="M14 42 L28 44 M14 50 L28 48 M66 42 L52 44 M66 50 L52 48" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
          {cheeks(46, 26, 54)}
        </G>
      );
    case 'bunny':
      return (
        <G>
          <Ellipse cx="28" cy="20" rx="8" ry="22" fill="#fff" {...line} transform="rotate(-10 28 20)" />
          <Ellipse cx="52" cy="20" rx="8" ry="22" fill="#fff" {...line} transform="rotate(10 52 20)" />
          <Ellipse cx="28" cy="22" rx="3.5" ry="14" fill="#ffc2d6" transform="rotate(-10 28 22)" />
          <Ellipse cx="52" cy="22" rx="3.5" ry="14" fill="#ffc2d6" transform="rotate(10 52 22)" />
          <Ellipse cx="40" cy="76" rx="24" ry="20" fill="#fff" {...line} />
          <Circle cx="64" cy="82" r="8" fill="#fff" {...line} />
          <Circle cx="40" cy="46" r="20" fill="#fff" {...line} />
          {eyes(44, 32, 48)}
          <Ellipse cx="40" cy="51" rx="3.5" ry="2.5" fill="#ff7aa5" />
          {smile(40, 55, 4)}
          {cheeks(52, 27, 53)}
        </G>
      );
    case 'penguin':
      return (
        <G>
          <Ellipse cx="40" cy="60" rx="26" ry="34" fill={INK} />
          <Ellipse cx="40" cy="66" rx="17" ry="25" fill="#fff" />
          <Path d="M14 56 Q4 72 12 82" stroke={INK} strokeWidth="8" strokeLinecap="round" fill="none" />
          <Path d="M66 56 Q76 72 68 82" stroke={INK} strokeWidth="8" strokeLinecap="round" fill="none" />
          <Circle cx="32" cy="40" r="5" fill="#fff" />
          <Circle cx="48" cy="40" r="5" fill="#fff" />
          <Circle cx="33" cy="41" r="2.6" fill={INK} />
          <Circle cx="49" cy="41" r="2.6" fill={INK} />
          <Path d="M34 48 L46 48 L40 56 Z" fill="#ff9a3d" />
          <Ellipse cx="30" cy="94" rx="9" ry="4" fill="#ff9a3d" />
          <Ellipse cx="50" cy="94" rx="9" ry="4" fill="#ff9a3d" />
          {cheeks(52, 26, 54)}
        </G>
      );
    case 'owl':
      return (
        <G>
          <Path d="M16 24 L22 6 L32 20 Z M64 24 L58 6 L48 20 Z" fill="#8a5a2f" {...line} />
          <Ellipse cx="40" cy="58" rx="28" ry="36" fill="#a66d3b" {...line} />
          <Ellipse cx="40" cy="70" rx="17" ry="20" fill="#f2d2a9" />
          <Path d="M30 64 q4 4 8 0 M42 64 q4 4 8 0 M34 74 q4 4 8 0" stroke="#c59a6a" strokeWidth="2" fill="none" />
          <Circle cx="28" cy="38" r="12" fill="#fff" {...line} />
          <Circle cx="52" cy="38" r="12" fill="#fff" {...line} />
          <Circle cx="29" cy="39" r="5.5" fill={INK} />
          <Circle cx="51" cy="39" r="5.5" fill={INK} />
          <Circle cx="31" cy="37" r="1.8" fill="#fff" />
          <Circle cx="53" cy="37" r="1.8" fill="#fff" />
          <Path d="M36 48 L44 48 L40 56 Z" fill="#ff9a3d" />
          <Path d="M28 94 l4 -6 4 6 M44 94 l4 -6 4 6" stroke="#ff9a3d" strokeWidth="3" fill="none" />
        </G>
      );
    case 'robot':
      return (
        <G>
          <Path d="M40 14 V4" stroke={INK} strokeWidth="3" />
          <Circle cx="40" cy="4" r="4" fill="#e4536f" />
          <Rect x="18" y="14" width="44" height="34" rx="8" fill="#cfd5df" {...line} />
          <Rect x="24" y="20" width="32" height="20" rx="5" fill="#2b3150" />
          <Circle cx="33" cy="29" r="3.5" fill="#4fc2aa" />
          <Circle cx="47" cy="29" r="3.5" fill="#4fc2aa" />
          <Path d="M34 35 Q40 38 46 35" stroke="#4fc2aa" strokeWidth="2" fill="none" />
          <Rect x="16" y="52" width="48" height="32" rx="6" fill="#aab3c5" {...line} />
          <Circle cx="32" cy="64" r="4" fill="#ffd66b" />
          <Circle cx="46" cy="64" r="4" fill="#e4536f" />
          <Rect x="28" y="72" width="24" height="5" rx="2" fill="#2b3150" />
          <Path d="M16 60 L6 72 M64 60 L74 72" stroke="#8d93a8" strokeWidth="6" strokeLinecap="round" />
          <Rect x="22" y="84" width="12" height="11" rx="2" fill="#8d93a8" />
          <Rect x="46" y="84" width="12" height="11" rx="2" fill="#8d93a8" />
        </G>
      );
    case 'unicorn':
      return (
        <G>
          <Path d="M64 70 Q82 66 76 88" stroke="#c48bff" strokeWidth="8" strokeLinecap="round" fill="none" />
          <Ellipse cx="44" cy="74" rx="26" ry="17" fill="#fff" {...line} />
          <Rect x="24" y="80" width="9" height="15" rx="4" fill="#fff" {...line} />
          <Rect x="52" y="80" width="9" height="15" rx="4" fill="#fff" {...line} />
          <Path d="M24 70 Q16 50 24 34" stroke="#fff" strokeWidth="16" strokeLinecap="round" fill="none" />
          <Ellipse cx="26" cy="32" rx="17" ry="14" fill="#fff" {...line} />
          <Path d="M24 18 L30 -2 L34 20 Z" fill="#ffd66b" {...line} />
          <Path d="M34 22 Q50 26 44 44 Q52 48 44 60" stroke="#ff7aa5" strokeWidth="7" strokeLinecap="round" fill="none" />
          <Path d="M38 24 Q56 32 48 50" stroke="#7fd0e8" strokeWidth="5" strokeLinecap="round" fill="none" />
          <Circle cx="22" cy="30" r="3.5" fill={INK} />
          <Ellipse cx="14" cy="38" rx="2" ry="1.5" fill={INK} />
          <Ellipse cx="22" cy="40" rx="4" ry="2.2" fill="#ff9fbf" opacity="0.7" />
        </G>
      );
    case 'dragon':
      return (
        <G>
          <Path d="M20 50 L2 30 L10 56 Z M60 50 L78 30 L70 56 Z" fill="#9b7bff" {...line} />
          <Path d="M60 84 Q80 86 78 70 L72 74" stroke="#2bb673" strokeWidth="8" strokeLinecap="round" fill="none" />
          <Ellipse cx="40" cy="72" rx="24" ry="22" fill="#2bb673" {...line} />
          <Ellipse cx="40" cy="78" rx="14" ry="14" fill="#c8f0a8" />
          <Path d="M30 6 L34 18 L26 16 Z M50 6 L46 18 L54 16 Z" fill="#ffd66b" {...line} />
          <Circle cx="40" cy="34" r="21" fill="#2bb673" {...line} />
          {eyes(32, 32, 48, 5)}
          <Ellipse cx="40" cy="44" rx="11" ry="7" fill="#4fc2aa" />
          <Circle cx="36" cy="43" r="1.6" fill={INK} />
          <Circle cx="44" cy="43" r="1.6" fill={INK} />
          {smile(40, 47, 5)}
          <Ellipse cx="30" cy="93" rx="8" ry="4" fill="#2bb673" {...line} />
          <Ellipse cx="50" cy="93" rx="8" ry="4" fill="#2bb673" {...line} />
        </G>
      );
    default:
      return null;
  }
}
