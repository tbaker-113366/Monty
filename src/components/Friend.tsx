/**
 * Monty's friends from the shop. Each is drawn in an 80 × 96 box standing on y = 96,
 * and placed next to Monty by Monty.tsx.
 */
const INK = '#1f2340';

const eyes = (y: number, x1: number, x2: number, r = 4.5) => (
  <g>
    <circle cx={x1} cy={y} r={r} fill={INK} />
    <circle cx={x2} cy={y} r={r} fill={INK} />
    <circle cx={x1 + 1.5} cy={y - 1.5} r={1.4} fill="#fff" />
    <circle cx={x2 + 1.5} cy={y - 1.5} r={1.4} fill="#fff" />
  </g>
);
const smile = (x: number, y: number, w = 7) => <path d={`M${x - w} ${y} Q${x} ${y + 6} ${x + w} ${y}`} stroke={INK} strokeWidth="2.5" fill="none" strokeLinecap="round" />;
const cheeks = (y: number, x1: number, x2: number) => (
  <g fill="#ff9fbf" opacity="0.7">
    <ellipse cx={x1} cy={y} rx="4.5" ry="2.5" />
    <ellipse cx={x2} cy={y} rx="4.5" ry="2.5" />
  </g>
);
const line = { stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' as const };

export function FriendArt({ id }: { id: string }) {
  switch (id) {
    case 'puppy':
      return (
        <g>
          <path d="M62 70 Q78 56 72 46" stroke="#b9773f" strokeWidth="7" strokeLinecap="round" fill="none" />
          <ellipse cx="42" cy="74" rx="26" ry="20" fill="#d49a5f" {...line} />
          <ellipse cx="30" cy="92" rx="8" ry="5" fill="#d49a5f" {...line} />
          <ellipse cx="54" cy="92" rx="8" ry="5" fill="#d49a5f" {...line} />
          <circle cx="40" cy="40" r="22" fill="#d49a5f" {...line} />
          <path d="M20 30 Q8 44 16 58 Q24 52 24 36 Z" fill="#8a5a2f" {...line} />
          <path d="M60 30 Q72 44 64 58 Q56 52 56 36 Z" fill="#8a5a2f" {...line} />
          <ellipse cx="40" cy="50" rx="11" ry="8" fill="#f2d2a9" />
          {eyes(38, 32, 48)}
          <ellipse cx="40" cy="47" rx="4.5" ry="3.2" fill={INK} />
          {smile(40, 53, 5)}
        </g>
      );
    case 'kitten':
      return (
        <g>
          <path d="M64 86 Q84 80 76 58 Q72 50 78 46" stroke="#8d93a8" strokeWidth="7" strokeLinecap="round" fill="none" />
          <ellipse cx="40" cy="76" rx="24" ry="19" fill="#a9afc2" {...line} />
          <path d="M20 30 L22 6 L36 22 Z M60 30 L58 6 L44 22 Z" fill="#a9afc2" {...line} />
          <path d="M24 22 L25 12 L31 19 Z M56 22 L55 12 L49 19 Z" fill="#ff9fbf" />
          <circle cx="40" cy="38" r="22" fill="#a9afc2" {...line} />
          {eyes(36, 31, 49, 5)}
          <path d="M37 44 L43 44 L40 48 Z" fill="#ff7aa5" />
          {smile(40, 49, 4)}
          <path d="M14 42 L28 44 M14 50 L28 48 M66 42 L52 44 M66 50 L52 48" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
          {cheeks(46, 26, 54)}
        </g>
      );
    case 'bunny':
      return (
        <g>
          <ellipse cx="28" cy="20" rx="8" ry="22" fill="#fff" {...line} transform="rotate(-10 28 20)" />
          <ellipse cx="52" cy="20" rx="8" ry="22" fill="#fff" {...line} transform="rotate(10 52 20)" />
          <ellipse cx="28" cy="22" rx="3.5" ry="14" fill="#ffc2d6" transform="rotate(-10 28 22)" />
          <ellipse cx="52" cy="22" rx="3.5" ry="14" fill="#ffc2d6" transform="rotate(10 52 22)" />
          <ellipse cx="40" cy="76" rx="24" ry="20" fill="#fff" {...line} />
          <circle cx="64" cy="82" r="8" fill="#fff" {...line} />
          <circle cx="40" cy="46" r="20" fill="#fff" {...line} />
          {eyes(44, 32, 48)}
          <ellipse cx="40" cy="51" rx="3.5" ry="2.5" fill="#ff7aa5" />
          {smile(40, 55, 4)}
          {cheeks(52, 27, 53)}
        </g>
      );
    case 'penguin':
      return (
        <g>
          <ellipse cx="40" cy="60" rx="26" ry="34" fill={INK} />
          <ellipse cx="40" cy="66" rx="17" ry="25" fill="#fff" />
          <path d="M14 56 Q4 72 12 82" stroke={INK} strokeWidth="8" strokeLinecap="round" fill="none" />
          <path d="M66 56 Q76 72 68 82" stroke={INK} strokeWidth="8" strokeLinecap="round" fill="none" />
          <circle cx="32" cy="40" r="5" fill="#fff" />
          <circle cx="48" cy="40" r="5" fill="#fff" />
          <circle cx="33" cy="41" r="2.6" fill={INK} />
          <circle cx="49" cy="41" r="2.6" fill={INK} />
          <path d="M34 48 L46 48 L40 56 Z" fill="#ff9a3d" />
          <ellipse cx="30" cy="94" rx="9" ry="4" fill="#ff9a3d" />
          <ellipse cx="50" cy="94" rx="9" ry="4" fill="#ff9a3d" />
          {cheeks(52, 26, 54)}
        </g>
      );
    case 'owl':
      return (
        <g>
          <path d="M16 24 L22 6 L32 20 Z M64 24 L58 6 L48 20 Z" fill="#8a5a2f" {...line} />
          <ellipse cx="40" cy="58" rx="28" ry="36" fill="#a66d3b" {...line} />
          <ellipse cx="40" cy="70" rx="17" ry="20" fill="#f2d2a9" />
          <path d="M30 64 q4 4 8 0 M42 64 q4 4 8 0 M34 74 q4 4 8 0" stroke="#c59a6a" strokeWidth="2" fill="none" />
          <circle cx="28" cy="38" r="12" fill="#fff" {...line} />
          <circle cx="52" cy="38" r="12" fill="#fff" {...line} />
          <circle cx="29" cy="39" r="5.5" fill={INK} />
          <circle cx="51" cy="39" r="5.5" fill={INK} />
          <circle cx="31" cy="37" r="1.8" fill="#fff" />
          <circle cx="53" cy="37" r="1.8" fill="#fff" />
          <path d="M36 48 L44 48 L40 56 Z" fill="#ff9a3d" />
          <path d="M28 94 l4 -6 4 6 M44 94 l4 -6 4 6" stroke="#ff9a3d" strokeWidth="3" fill="none" />
        </g>
      );
    case 'robot':
      return (
        <g>
          <path d="M40 14 V4" stroke={INK} strokeWidth="3" />
          <circle cx="40" cy="4" r="4" fill="#e4536f" />
          <rect x="18" y="14" width="44" height="34" rx="8" fill="#cfd5df" {...line} />
          <rect x="24" y="20" width="32" height="20" rx="5" fill="#2b3150" />
          <circle cx="33" cy="29" r="3.5" fill="#4fc2aa" />
          <circle cx="47" cy="29" r="3.5" fill="#4fc2aa" />
          <path d="M34 35 Q40 38 46 35" stroke="#4fc2aa" strokeWidth="2" fill="none" />
          <rect x="16" y="52" width="48" height="32" rx="6" fill="#aab3c5" {...line} />
          <circle cx="32" cy="64" r="4" fill="#ffd66b" />
          <circle cx="46" cy="64" r="4" fill="#e4536f" />
          <rect x="28" y="72" width="24" height="5" rx="2" fill="#2b3150" />
          <path d="M16 60 L6 72 M64 60 L74 72" stroke="#8d93a8" strokeWidth="6" strokeLinecap="round" />
          <rect x="22" y="84" width="12" height="11" rx="2" fill="#8d93a8" />
          <rect x="46" y="84" width="12" height="11" rx="2" fill="#8d93a8" />
        </g>
      );
    case 'unicorn':
      return (
        <g>
          <path d="M64 70 Q82 66 76 88" stroke="#c48bff" strokeWidth="8" strokeLinecap="round" fill="none" />
          <ellipse cx="44" cy="74" rx="26" ry="17" fill="#fff" {...line} />
          <rect x="24" y="80" width="9" height="15" rx="4" fill="#fff" {...line} />
          <rect x="52" y="80" width="9" height="15" rx="4" fill="#fff" {...line} />
          <path d="M24 70 Q16 50 24 34" stroke="#fff" strokeWidth="16" strokeLinecap="round" fill="none" />
          <ellipse cx="26" cy="32" rx="17" ry="14" fill="#fff" {...line} />
          <path d="M24 18 L30 -2 L34 20 Z" fill="#ffd66b" {...line} />
          <path d="M34 22 Q50 26 44 44 Q52 48 44 60" stroke="#ff7aa5" strokeWidth="7" strokeLinecap="round" fill="none" />
          <path d="M38 24 Q56 32 48 50" stroke="#7fd0e8" strokeWidth="5" strokeLinecap="round" fill="none" />
          <circle cx="22" cy="30" r="3.5" fill={INK} />
          <ellipse cx="14" cy="38" rx="2" ry="1.5" fill={INK} />
          <ellipse cx="22" cy="40" rx="4" ry="2.2" fill="#ff9fbf" opacity="0.7" />
        </g>
      );
    case 'dragon':
      return (
        <g>
          <path d="M20 50 L2 30 L10 56 Z M60 50 L78 30 L70 56 Z" fill="#9b7bff" {...line} />
          <path d="M60 84 Q80 86 78 70 L72 74" stroke="#2bb673" strokeWidth="8" strokeLinecap="round" fill="none" />
          <ellipse cx="40" cy="72" rx="24" ry="22" fill="#2bb673" {...line} />
          <ellipse cx="40" cy="78" rx="14" ry="14" fill="#c8f0a8" />
          <path d="M30 6 L34 18 L26 16 Z M50 6 L46 18 L54 16 Z" fill="#ffd66b" {...line} />
          <circle cx="40" cy="34" r="21" fill="#2bb673" {...line} />
          {eyes(32, 32, 48, 5)}
          <ellipse cx="40" cy="44" rx="11" ry="7" fill="#4fc2aa" />
          <circle cx="36" cy="43" r="1.6" fill={INK} />
          <circle cx="44" cy="43" r="1.6" fill={INK} />
          {smile(40, 47, 5)}
          <ellipse cx="30" cy="93" rx="8" ry="4" fill="#2bb673" {...line} />
          <ellipse cx="50" cy="93" rx="8" ry="4" fill="#2bb673" {...line} />
        </g>
      );
    default:
      return null;
  }
}
