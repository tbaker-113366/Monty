import type { Avatar } from '../lib/data/types';

export type Expression = 'happy' | 'thinking' | 'cheering' | 'encouraging';
import type { OutfitId } from '../lib/rewards';
export type Outfit = OutfitId;

const BODY: Record<Avatar, { body: string; spot: string }> = {
  blue: { body: '#4b57e3', spot: '#7480ee' },
  green: { body: '#1fa58a', spot: '#4fc2aa' },
  pink: { body: '#e4536f', spot: '#ef8098' },
  purple: { body: '#8b4fd8', spot: '#a87ae6' },
};

interface Props {
  expression?: Expression;
  colour?: Avatar;
  outfit?: Outfit;
  size?: number | string;
  className?: string;
  title?: string;
}

/** Monty the maths monster, drawn in SVG so he stays crisp on every screen. */
export function Monty({ expression = 'happy', colour = 'blue', outfit = 'none', size = 200, className, title = 'Monty' }: Props) {
  const { body, spot } = BODY[colour];
  const armsUp = expression === 'cheering';
  const ink = '#1f2340';
  return (
    <svg
      viewBox="0 0 200 220"
      width={size}
      height={typeof size === 'number' ? size * 1.1 : undefined}
      className={className}
      role="img"
      aria-label={title}
    >
      <ellipse cx="100" cy="206" rx="60" ry="7" fill={ink} opacity="0.1" />
      {/* horns */}
      <path d="M60 64 L50 18 L84 46 Z" fill="#ffa03f" />
      <path d="M140 64 L150 18 L116 46 Z" fill="#ffa03f" />
      {/* arms */}
      {armsUp ? (
        <>
          <path d="M44 112 C30 96 26 76 30 58" stroke={body} strokeWidth="17" strokeLinecap="round" fill="none" />
          <path d="M156 112 C170 96 174 76 170 58" stroke={body} strokeWidth="17" strokeLinecap="round" fill="none" />
        </>
      ) : expression === 'encouraging' ? (
        <>
          <path d="M42 118 C30 136 28 152 32 166" stroke={body} strokeWidth="17" strokeLinecap="round" fill="none" />
          <path d="M158 116 C172 100 176 84 172 70" stroke={body} strokeWidth="17" strokeLinecap="round" fill="none" />
        </>
      ) : (
        <>
          <path d="M42 118 C30 136 28 152 32 166" stroke={body} strokeWidth="17" strokeLinecap="round" fill="none" />
          <path d="M158 118 C170 136 172 152 168 166" stroke={body} strokeWidth="17" strokeLinecap="round" fill="none" />
        </>
      )}
      {/* feet */}
      <ellipse cx="76" cy="196" rx="22" ry="11" fill={body} />
      <ellipse cx="124" cy="196" rx="22" ry="11" fill={body} />
      {/* body */}
      <path d="M100 32 C150 32 164 84 164 124 C164 172 144 196 100 196 C56 196 36 172 36 124 C36 84 50 32 100 32 Z" fill={body} />
      {/* tuft */}
      <path d="M88 38 C86 22 98 20 100 30 C102 20 114 22 112 38" fill="none" stroke={body} strokeWidth="7" strokeLinecap="round" />
      {/* spots */}
      <circle cx="52" cy="140" r="7" fill={spot} opacity="0.8" />
      <circle cx="150" cy="96" r="6" fill={spot} opacity="0.8" />
      <circle cx="56" cy="100" r="4.5" fill={spot} opacity="0.8" />
      <circle cx="148" cy="150" r="6" fill={spot} opacity="0.8" />
      {/* belly */}
      <ellipse cx="100" cy="150" rx="40" ry="33" fill="#ffd66b" />
      <path d="M100 138 V162 M88 150 H112" stroke="#f2b33d" strokeWidth="6" strokeLinecap="round" />
      {/* face */}
      <Eyes expression={expression} ink={ink} />
      <ellipse cx="64" cy="114" rx="10" ry="5.5" fill="#d987b8" />
      <ellipse cx="136" cy="114" rx="10" ry="5.5" fill="#d987b8" />
      <Mouth expression={expression} ink={ink} />
      {outfit === 'grad-cap' && (
        <g>
          <path d="M100 18 L146 34 L100 50 L54 34 Z" fill={ink} />
          <rect x="78" y="38" width="44" height="14" rx="3" fill={ink} />
          <path d="M140 36 V60" stroke="#ffd66b" strokeWidth="3" />
          <circle cx="140" cy="62" r="5" fill="#ffd66b" />
        </g>
      )}
      {outfit === 'crown' && (
        <path d="M74 44 L78 20 L90 34 L100 16 L110 34 L122 20 L126 44 Z" fill="#ffd66b" stroke="#f2b33d" strokeWidth="3" strokeLinejoin="round" />
      )}
      <ShopOutfit outfit={outfit} ink={ink} />
    </svg>
  );
}

function Eyes({ expression, ink }: { expression: Expression; ink: string }) {
  const look = expression === 'thinking' ? { x: 3, y: -4 } : { x: 2, y: 1 };
  const brows =
    expression === 'thinking'
      ? ['M62 64 Q76 56 90 62', 'M110 68 Q124 66 138 70']
      : expression === 'encouraging'
        ? ['M62 66 Q76 62 90 68', 'M110 68 Q124 62 138 66']
        : ['M62 64 Q76 56 90 62', 'M110 62 Q124 56 138 64'];
  return (
    <g>
      {[78, 122].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="88" r="16" fill="#fff" />
          <circle cx={cx + look.x} cy={88 + look.y} r="7.5" fill={ink} />
          <circle cx={cx + look.x + 2.5} cy={88 + look.y - 3} r="2.4" fill="#fff" />
        </g>
      ))}
      {brows.map((d) => (
        <path key={d} d={d} stroke={ink} strokeWidth="4.5" strokeLinecap="round" fill="none" />
      ))}
    </g>
  );
}

function Mouth({ expression, ink }: { expression: Expression; ink: string }) {
  switch (expression) {
    case 'cheering':
      return <path d="M80 112 Q100 112 120 112 Q116 138 100 138 Q84 138 80 112 Z" fill={ink} />;
    case 'thinking':
      return <path d="M88 122 Q100 116 112 121" stroke={ink} strokeWidth="4.5" strokeLinecap="round" fill="none" />;
    case 'encouraging':
      return <path d="M88 116 Q100 126 112 116" stroke={ink} strokeWidth="4.5" strokeLinecap="round" fill="none" />;
    default:
      return (
        <g>
          <path d="M82 112 Q100 130 118 112" stroke={ink} strokeWidth="4.5" strokeLinecap="round" fill="none" />
          <path d="M108 119 L112 128 L115 117 Z" fill="#fff" />
        </g>
      );
  }
}

/** Things from Monty's shop (src/lib/rewards.ts). */
function ShopOutfit({ outfit, ink }: { outfit: Outfit; ink: string }) {
  switch (outfit) {
    case 'party-hat':
      return (
        <g>
          <path d="M80 42 L100 0 L120 42 Z" fill="#ff6fa3" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
          <path d="M90 22 L110 22 M85 32 L115 32" stroke="#ffd66b" strokeWidth="5" />
          <circle cx="100" cy="2" r="7" fill="#ffd66b" stroke={ink} strokeWidth="2" />
        </g>
      );
    case 'sunglasses':
      return (
        <g>
          <path d="M58 84 H142" stroke={ink} strokeWidth="5" />
          <rect x="58" y="76" width="38" height="24" rx="10" fill={ink} />
          <rect x="104" y="76" width="38" height="24" rx="10" fill={ink} />
          <path d="M66 82 L76 82" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
          <path d="M112 82 L122 82" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
        </g>
      );
    case 'bow-tie':
      return (
        <g stroke={ink} strokeWidth="3" strokeLinejoin="round">
          <path d="M100 130 L74 118 L74 144 Z" fill="#e4536f" />
          <path d="M100 130 L126 118 L126 144 Z" fill="#e4536f" />
          <circle cx="100" cy="130" r="7" fill="#ff8aa5" />
        </g>
      );
    case 'flower-crown':
      return (
        <g>
          <path d="M64 46 Q100 30 136 46" stroke="#2bb673" strokeWidth="5" fill="none" />
          {[
            [68, 44, '#ff6fa3'],
            [86, 36, '#ffd66b'],
            [104, 34, '#9b7bff'],
            [122, 38, '#ff8a3d'],
            [136, 46, '#ff6fa3'],
          ].map(([x, y, c]) => (
            <g key={String(x)}>
              <circle cx={Number(x)} cy={Number(y)} r="8" fill={String(c)} />
              <circle cx={Number(x)} cy={Number(y)} r="3" fill="#fff6c2" />
            </g>
          ))}
        </g>
      );
    case 'pirate-hat':
      return (
        <g>
          <path d="M46 46 Q100 -6 154 46 Q100 34 46 46 Z" fill={ink} />
          <circle cx="100" cy="24" r="7" fill="#fff" />
          <path d="M94 32 L106 38 M106 32 L94 38" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case 'headphones':
      return (
        <g>
          <path d="M44 92 C44 26 156 26 156 92" stroke={ink} strokeWidth="8" fill="none" />
          <rect x="34" y="80" width="20" height="34" rx="9" fill="#4fc2aa" stroke={ink} strokeWidth="3" />
          <rect x="146" y="80" width="20" height="34" rx="9" fill="#4fc2aa" stroke={ink} strokeWidth="3" />
        </g>
      );
    case 'wizard-hat':
      return (
        <g>
          <path d="M70 44 L106 -4 L130 44 Z" fill="#5b3fb0" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
          <ellipse cx="100" cy="44" rx="40" ry="8" fill="#5b3fb0" stroke={ink} strokeWidth="3" />
          <path d="M100 20 l2.5 5 5.5.8-4 3.9 1 5.5-5-2.6-5 2.6 1-5.5-4-3.9 5.5-.8z" fill="#ffd66b" />
        </g>
      );
    case 'top-hat':
      return (
        <g>
          <ellipse cx="100" cy="44" rx="36" ry="7" fill={ink} />
          <rect x="78" y="4" width="44" height="40" rx="4" fill={ink} />
          <rect x="78" y="30" width="44" height="7" fill="#e4536f" />
        </g>
      );
    default:
      return null;
  }
}
