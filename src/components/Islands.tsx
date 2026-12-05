import type { WorldId } from '../lib/content/types';

/**
 * The islands on the map, each a little scene: a beach cove, a harbour, snowy peaks, a
 * town, a waterfall in a forest, a castle and a clock tower. Drawn in a 200 × 140 box;
 * each has a wooden sign with the world's maths badge.
 */
const INK = '#1f2340';
const line = { stroke: INK, strokeWidth: 2.5, strokeLinejoin: 'round' as const };

function Base({ sand = '#ffd98a', grass = '#8cd18d' }: { sand?: string; grass?: string | null }) {
  return (
    <g>
      <ellipse cx="100" cy="118" rx="96" ry="20" fill="#bfe8f5" />
      <ellipse cx="100" cy="112" rx="86" ry="22" fill={sand} {...line} strokeWidth={3} />
      {grass && <ellipse cx="100" cy="106" rx="70" ry="15" fill={grass} />}
    </g>
  );
}

function Sign({ x, y, text }: { x: number; y: number; text: string }) {
  const w = Math.max(30, text.length * 11 + 12);
  return (
    <g>
      <rect x={x - 2} y={y + 12} width="4" height="18" fill="#8a5a2f" />
      <rect x={x - w / 2} y={y - 6} width={w} height="20" rx="4" fill="#d9a066" {...line} />
      <text x={x} y={y + 9} textAnchor="middle" fontSize="15" fontWeight="900" fill={INK} fontFamily="Fredoka, 'Baloo 2', sans-serif">
        {text}
      </text>
    </g>
  );
}

function Tree({ x, y, s = 1, pine = false }: { x: number; y: number; s?: number; pine?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-3" y="-6" width="6" height="12" fill="#8a5a2f" />
      {pine ? <path d="M0 -40 L14 -16 L8 -16 L18 -4 L-18 -4 L-8 -16 L-14 -16 Z" fill="#2f9e6a" {...line} /> : <circle cx="0" cy="-16" r="14" fill="#3bb57a" {...line} />}
    </g>
  );
}

function Scene({ id }: { id: WorldId }) {
  switch (id) {
    case 'counting-cove':
      return (
        <g>
          <Base grass={null} />
          {/* palm tree */}
          <path d="M70 108 Q62 80 74 50" stroke="#a0683a" strokeWidth="8" fill="none" strokeLinecap="round" />
          <path d="M74 50 Q54 36 38 46 M74 50 Q70 28 54 22 M74 50 Q92 30 108 36 M74 50 Q98 48 104 62" stroke="#2f9e6a" strokeWidth="9" fill="none" strokeLinecap="round" />
          <circle cx="76" cy="54" r="4.5" fill="#8a5a2f" />
          <circle cx="70" cy="56" r="4.5" fill="#8a5a2f" />
          {/* shells and a starfish */}
          <path d="M108 112 a6 6 0 0 1 12 0 Z" fill="#ff9fbf" {...line} strokeWidth={1.5} />
          <path d="M44 110 l3 6 6 .5 -4.5 4 1.5 6 -6 -3 -6 3 1.5 -6 -4.5 -4 6 -.5z" fill="#ff8a3d" />
          {/* little boat */}
          <path d="M8 118 H34 L30 126 H12 Z" fill="#e4536f" {...line} />
          <path d="M21 118 V98 L32 114 Z" fill="#fff" {...line} />
          <Sign x={142} y={84} text="123" />
        </g>
      );
    case 'bond-bay':
      return (
        <g>
          <Base />
          {/* pier */}
          <path d="M150 108 H196" stroke="#a0683a" strokeWidth="6" />
          <path d="M160 108 V122 M176 108 V122 M192 108 V122" stroke="#8a5a2f" strokeWidth="3" />
          {/* lighthouse */}
          <path d="M60 104 L66 40 H86 L92 104 Z" fill="#fff" {...line} />
          <path d="M63 86 H89 L90 96 H62 Z M64 62 H88 L87 72 H65 Z" fill="#e4536f" />
          <rect x="64" y="28" width="24" height="14" fill="#ffd66b" {...line} />
          <path d="M60 28 L76 14 L92 28 Z" fill="#e4536f" {...line} />
          <path d="M88 34 L118 24 M88 36 L118 44" stroke="#ffd66b" strokeWidth="3" opacity="0.8" />
          <Tree x={112} y={104} s={0.9} />
          <Sign x={134} y={80} text="10" />
        </g>
      );
    case 'plus-peaks':
      return (
        <g>
          <Base />
          <path d="M28 106 L70 28 L112 106 Z" fill="#9aa3bf" {...line} />
          <path d="M70 28 L82 50 L74 46 L68 52 L60 46 L58 50 Z" fill="#fff" />
          <path d="M84 106 L124 44 L164 106 Z" fill="#7d86a6" {...line} />
          <path d="M124 44 L134 60 L126 56 L120 62 L114 58 Z" fill="#fff" />
          <path d="M70 28 V8" stroke={INK} strokeWidth="2.5" />
          <rect x="70" y="8" width="20" height="14" fill="#e4536f" {...line} strokeWidth={2} />
          <path d="M80 11 V19 M76 15 H84" stroke="#fff" strokeWidth="2.5" />
          <Tree x={36} y={108} s={0.6} pine />
          <Tree x={170} y={108} s={0.7} pine />
          <Sign x={150} y={62} text="+" />
        </g>
      );
    case 'times-town':
      return (
        <g>
          <Base />
          {(
            [
              [36, 70, 30, '#ff8a3d'],
              [70, 50, 32, '#4a7bd1'],
              [106, 64, 28, '#e4536f'],
              [138, 74, 26, '#9b7bff'],
            ] as const
          ).map(([x, top, w, roof]) => (
            <g key={x}>
              <rect x={x} y={top} width={w} height={104 - top} fill="#fff6e0" {...line} />
              <path d={`M${x - 4} ${top} L${x + w / 2} ${top - 16} L${x + w + 4} ${top} Z`} fill={roof} {...line} />
              <rect x={x + w / 2 - 5} y={92} width="10" height="12" fill="#8a5a2f" />
              {Array.from({ length: Math.floor((92 - top) / 14) }, (_, r) => (
                <g key={r}>
                  <rect x={x + 5} y={top + 6 + r * 14} width="7" height="7" fill="#7fd0e8" />
                  <rect x={x + w - 12} y={top + 6 + r * 14} width="7" height="7" fill="#7fd0e8" />
                </g>
              ))}
            </g>
          ))}
          <Tree x={176} y={108} s={0.7} />
          <Sign x={24} y={88} text="×" />
        </g>
      );
    case 'fraction-falls':
      return (
        <g>
          <Base />
          {/* cliff and waterfall */}
          <path d="M58 104 L62 30 Q90 18 120 30 L126 104 Z" fill="#8d93a8" {...line} />
          <path d="M78 26 H102 V100 H78 Z" fill="#7fd0e8" />
          <path d="M84 30 V96 M92 30 V96 M98 34 V92" stroke="#fff" strokeWidth="2.5" strokeDasharray="8 6" />
          <ellipse cx="90" cy="104" rx="22" ry="6" fill="#7fd0e8" stroke="#fff" strokeWidth="2" />
          {/* forest */}
          <Tree x={36} y={106} s={0.9} pine />
          <Tree x={50} y={112} s={0.7} pine />
          <Tree x={140} y={106} s={0.95} pine />
          <Tree x={156} y={112} s={0.7} pine />
          <Tree x={128} y={114} s={0.6} />
          <Sign x={174} y={84} text="½" />
        </g>
      );
    case 'coin-castle':
      return (
        <g>
          <Base />
          <rect x="54" y="50" width="88" height="54" fill="#d7d2c4" {...line} />
          <rect x="40" y="34" width="24" height="70" fill="#c9c3b2" {...line} />
          <rect x="132" y="34" width="24" height="70" fill="#c9c3b2" {...line} />
          {[40, 132].map((x) => (
            <g key={x}>
              <path d={`M${x} 34 v-8 h6 v8 M${x + 9} 34 v-8 h6 v8 M${x + 18} 34 v-8 h6 v8`} fill="#c9c3b2" {...line} />
              <path d={`M${x + 12} 26 V8`} stroke={INK} strokeWidth="2" />
              <path d={`M${x + 12} 8 L${x + 26} 13 L${x + 12} 18 Z`} fill="#e4536f" />
            </g>
          ))}
          <path d="M84 104 V86 a14 14 0 0 1 28 0 V104 Z" fill="#8a5a2f" {...line} />
          <rect x="72" y="62" width="10" height="12" rx="5" fill="#2b3150" />
          <rect x="114" y="62" width="10" height="12" rx="5" fill="#2b3150" />
          {/* gold coins */}
          {[
            [160, 112],
            [170, 108],
            [178, 114],
            [168, 116],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="6" fill="#ffd66b" stroke="#f2b33d" strokeWidth="2" />
          ))}
          <Sign x={24} y={86} text="£" />
        </g>
      );
    case 'clock-island':
      return (
        <g>
          <Base />
          <rect x="80" y="30" width="40" height="74" fill="#e8c9a0" {...line} />
          <path d="M74 30 L100 6 L126 30 Z" fill="#4a7bd1" {...line} />
          <circle cx="100" cy="50" r="15" fill="#fff" {...line} />
          <path d="M100 50 V40 M100 50 L108 54" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M92 104 V84 a8 8 0 0 1 16 0 V104 Z" fill="#8a5a2f" />
          <Tree x={52} y={106} s={1} />
          <Tree x={148} y={106} s={0.9} />
          <Tree x={164} y={112} s={0.6} />
          <Sign x={36} y={80} text="3:00" />
        </g>
      );
  }
}

export function IslandArt({ id }: { id: WorldId }) {
  return (
    <svg className="island-art" viewBox="0 0 200 140" aria-hidden>
      <Scene id={id} />
    </svg>
  );
}
