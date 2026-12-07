// Converted from components/Islands.tsx by scripts/svg-to-native.py; keep the drawing in step with it.
import type { WorldId } from '@shared/content/types';
import Svg, { Circle, Ellipse, G, Path, Rect, Text as SvgText } from 'react-native-svg';

/**
 * The islands on the map, each a little scene: a beach cove, a harbour, snowy peaks, a
 * town, a waterfall in a forest, a castle and a clock tower. Drawn in a 200 × 140 box;
 * each has a wooden sign with the world's maths badge.
 */
const INK = '#1f2340';
const line = { stroke: INK, strokeWidth: 2.5, strokeLinejoin: 'round' as const };

function Base({ sand = '#ffd98a', grass = '#8cd18d', sea = '#bfe8f5' }: { sand?: string; grass?: string | null; sea?: string }) {
  return (
    <G>
      <Ellipse cx="100" cy="118" rx="96" ry="20" fill={sea} />
      <Ellipse cx="100" cy="112" rx="86" ry="22" fill={sand} {...line} strokeWidth={3} />
      {grass && <Ellipse cx="100" cy="106" rx="70" ry="15" fill={grass} />}
    </G>
  );
}

function Sign({ x, y, text }: { x: number; y: number; text: string }) {
  const w = Math.max(30, text.length * 11 + 12);
  return (
    <G>
      <Rect x={x - 2} y={y + 12} width="4" height="18" fill="#8a5a2f" />
      <Rect x={x - w / 2} y={y - 6} width={w} height="20" rx="4" fill="#d9a066" {...line} />
      <SvgText x={x} y={y + 9} textAnchor="middle" fontSize="15" fontWeight="900" fill={INK} fontFamily="Fredoka, 'Baloo 2', sans-serif">
        {text}
      </SvgText>
    </G>
  );
}

function Tree({ x, y, s = 1, pine = false }: { x: number; y: number; s?: number; pine?: boolean }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      <Rect x="-3" y="-6" width="6" height="12" fill="#8a5a2f" />
      {pine ? <Path d="M0 -40 L14 -16 L8 -16 L18 -4 L-18 -4 L-8 -16 L-14 -16 Z" fill="#2f9e6a" {...line} /> : <Circle cx="0" cy="-16" r="14" fill="#3bb57a" {...line} />}
    </G>
  );
}

function Scene({ id }: { id: WorldId }) {
  switch (id) {
    case 'counting-cove':
      return (
        <G>
          <Base grass={null} />
          {/* palm tree */}
          <Path d="M70 108 Q62 80 74 50" stroke="#a0683a" strokeWidth="8" fill="none" strokeLinecap="round" />
          <Path d="M74 50 Q54 36 38 46 M74 50 Q70 28 54 22 M74 50 Q92 30 108 36 M74 50 Q98 48 104 62" stroke="#2f9e6a" strokeWidth="9" fill="none" strokeLinecap="round" />
          <Circle cx="76" cy="54" r="4.5" fill="#8a5a2f" />
          <Circle cx="70" cy="56" r="4.5" fill="#8a5a2f" />
          {/* shells and a starfish */}
          <Path d="M108 112 a6 6 0 0 1 12 0 Z" fill="#ff9fbf" {...line} strokeWidth={1.5} />
          <Path d="M44 110 l3 6 6 .5 -4.5 4 1.5 6 -6 -3 -6 3 1.5 -6 -4.5 -4 6 -.5z" fill="#ff8a3d" />
          {/* little boat */}
          <Path d="M8 118 H34 L30 126 H12 Z" fill="#e4536f" {...line} />
          <Path d="M21 118 V98 L32 114 Z" fill="#fff" {...line} />
          <Sign x={142} y={84} text="123" />
        </G>
      );
    case 'bond-bay':
      return (
        <G>
          <Base />
          {/* pier */}
          <Path d="M150 108 H196" stroke="#a0683a" strokeWidth="6" />
          <Path d="M160 108 V122 M176 108 V122 M192 108 V122" stroke="#8a5a2f" strokeWidth="3" />
          {/* lighthouse */}
          <Path d="M60 104 L66 40 H86 L92 104 Z" fill="#fff" {...line} />
          <Path d="M63 86 H89 L90 96 H62 Z M64 62 H88 L87 72 H65 Z" fill="#e4536f" />
          <Rect x="64" y="28" width="24" height="14" fill="#ffd66b" {...line} />
          <Path d="M60 28 L76 14 L92 28 Z" fill="#e4536f" {...line} />
          <Path d="M88 34 L118 24 M88 36 L118 44" stroke="#ffd66b" strokeWidth="3" opacity="0.8" />
          <Tree x={112} y={104} s={0.9} />
          <Sign x={134} y={80} text="10" />
        </G>
      );
    case 'plus-peaks':
      return (
        <G>
          <Base />
          <Path d="M28 106 L70 28 L112 106 Z" fill="#9aa3bf" {...line} />
          <Path d="M70 28 L82 50 L74 46 L68 52 L60 46 L58 50 Z" fill="#fff" />
          <Path d="M84 106 L124 44 L164 106 Z" fill="#7d86a6" {...line} />
          <Path d="M124 44 L134 60 L126 56 L120 62 L114 58 Z" fill="#fff" />
          <Path d="M70 28 V8" stroke={INK} strokeWidth="2.5" />
          <Rect x="70" y="8" width="20" height="14" fill="#e4536f" {...line} strokeWidth={2} />
          <Path d="M80 11 V19 M76 15 H84" stroke="#fff" strokeWidth="2.5" />
          <Tree x={36} y={108} s={0.6} pine />
          <Tree x={170} y={108} s={0.7} pine />
          <Sign x={150} y={62} text="+" />
        </G>
      );
    case 'times-town':
      return (
        <G>
          <Base />
          {(
            [
              [36, 70, 30, '#ff8a3d'],
              [70, 50, 32, '#4a7bd1'],
              [106, 64, 28, '#e4536f'],
              [138, 74, 26, '#9b7bff'],
            ] as const
          ).map(([x, top, w, roof]) => (
            <G key={x}>
              <Rect x={x} y={top} width={w} height={104 - top} fill="#fff6e0" {...line} />
              <Path d={`M${x - 4} ${top} L${x + w / 2} ${top - 16} L${x + w + 4} ${top} Z`} fill={roof} {...line} />
              <Rect x={x + w / 2 - 5} y={92} width="10" height="12" fill="#8a5a2f" />
              {Array.from({ length: Math.floor((92 - top) / 14) }, (_, r) => (
                <G key={r}>
                  <Rect x={x + 5} y={top + 6 + r * 14} width="7" height="7" fill="#7fd0e8" />
                  <Rect x={x + w - 12} y={top + 6 + r * 14} width="7" height="7" fill="#7fd0e8" />
                </G>
              ))}
            </G>
          ))}
          <Tree x={176} y={108} s={0.7} />
          <Sign x={24} y={88} text="×" />
        </G>
      );
    case 'fraction-falls':
      return (
        <G>
          <Base />
          {/* cliff and waterfall */}
          <Path d="M58 104 L62 30 Q90 18 120 30 L126 104 Z" fill="#8d93a8" {...line} />
          <Path d="M78 26 H102 V100 H78 Z" fill="#7fd0e8" />
          <Path d="M84 30 V96 M92 30 V96 M98 34 V92" stroke="#fff" strokeWidth="2.5" strokeDasharray="8 6" />
          <Ellipse cx="90" cy="104" rx="22" ry="6" fill="#7fd0e8" stroke="#fff" strokeWidth="2" />
          {/* forest */}
          <Tree x={36} y={106} s={0.9} pine />
          <Tree x={50} y={112} s={0.7} pine />
          <Tree x={140} y={106} s={0.95} pine />
          <Tree x={156} y={112} s={0.7} pine />
          <Tree x={128} y={114} s={0.6} />
          <Sign x={174} y={84} text="½" />
        </G>
      );
    case 'coin-castle':
      return (
        <G>
          <Base />
          <Rect x="54" y="50" width="88" height="54" fill="#d7d2c4" {...line} />
          <Rect x="40" y="34" width="24" height="70" fill="#c9c3b2" {...line} />
          <Rect x="132" y="34" width="24" height="70" fill="#c9c3b2" {...line} />
          {[40, 132].map((x) => (
            <G key={x}>
              <Path d={`M${x} 34 v-8 h6 v8 M${x + 9} 34 v-8 h6 v8 M${x + 18} 34 v-8 h6 v8`} fill="#c9c3b2" {...line} />
              <Path d={`M${x + 12} 26 V8`} stroke={INK} strokeWidth="2" />
              <Path d={`M${x + 12} 8 L${x + 26} 13 L${x + 12} 18 Z`} fill="#e4536f" />
            </G>
          ))}
          <Path d="M84 104 V86 a14 14 0 0 1 28 0 V104 Z" fill="#8a5a2f" {...line} />
          <Rect x="72" y="62" width="10" height="12" rx="5" fill="#2b3150" />
          <Rect x="114" y="62" width="10" height="12" rx="5" fill="#2b3150" />
          {/* gold coins */}
          {[
            [160, 112],
            [170, 108],
            [178, 114],
            [168, 116],
          ].map(([x, y]) => (
            <Circle key={`${x}-${y}`} cx={x} cy={y} r="6" fill="#ffd66b" stroke="#f2b33d" strokeWidth="2" />
          ))}
          <Sign x={24} y={86} text="£" />
        </G>
      );
    case 'clock-island':
      return (
        <G>
          <Base />
          <Rect x="80" y="30" width="40" height="74" fill="#e8c9a0" {...line} />
          <Path d="M74 30 L100 6 L126 30 Z" fill="#4a7bd1" {...line} />
          <Circle cx="100" cy="50" r="15" fill="#fff" {...line} />
          <Path d="M100 50 V40 M100 50 L108 54" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
          <Path d="M92 104 V84 a8 8 0 0 1 16 0 V104 Z" fill="#8a5a2f" />
          <Tree x={52} y={106} s={1} />
          <Tree x={148} y={106} s={0.9} />
          <Tree x={164} y={112} s={0.6} />
          <Sign x={36} y={80} text="3:00" />
        </G>
      );
    case 'minus-glacier':
      return (
        <G>
          <Base sand="#eaf6fd" grass={null} sea="#d7f0fb" />
          <Path d="M40 124 l6 -10 6 10 M150 126 l6 -10 6 10" stroke="#9fd3ee" strokeWidth="2.5" fill="none" />
          {/* igloo */}
          <Path d="M66 106 a28 26 0 0 1 56 0 Z" fill="#fff" {...line} />
          <Path d="M72 94 H116 M80 82 H108 M94 80 V94 M80 94 V106 M108 94 V106" stroke="#b5d8ea" strokeWidth="2" />
          <Path d="M86 106 a8 9 0 0 1 16 0 Z" fill="#2b3150" />
          {/* snowman */}
          <Circle cx="140" cy="98" r="10" fill="#fff" {...line} />
          <Circle cx="140" cy="80" r="7.5" fill="#fff" {...line} />
          <Path d="M132 86 H148" stroke="#e4536f" strokeWidth="4" strokeLinecap="round" />
          <Circle cx="137.5" cy="78" r="1.3" fill={INK} />
          <Circle cx="142.5" cy="78" r="1.3" fill={INK} />
          <Path d="M140 81 l5 1.5 -5 1 z" fill="#ff9a3d" />
          {/* penguin */}
          <Ellipse cx="164" cy="104" rx="7" ry="10" fill={INK} />
          <Ellipse cx="164" cy="106" rx="4.5" ry="7" fill="#fff" />
          <Path d="M162 98 l4 0 -2 3 z" fill="#ff9a3d" />
          {/* snowflakes */}
          <Path d="M60 30 v10 M55 35 h10 M100 18 v10 M95 23 h10 M140 34 v10 M135 39 h10" stroke="#7fc6ea" strokeWidth="2.5" strokeLinecap="round" />
          <Sign x={36} y={84} text="−" />
        </G>
      );
    case 'measure-jungle':
      return (
        <G>
          <Base sand="#d9a066" grass="#3bb57a" />
          <Tree x={46} y={104} s={1.5} />
          <Tree x={64} y={108} s={1.1} />
          <Tree x={128} y={106} s={1.05} />
          {/* giant ruler */}
          <Rect x="88" y="26" width="18" height="78" rx="2" fill="#ffd66b" {...line} />
          {[34, 44, 54, 64, 74, 84, 94].map((y) => (
            <Path key={y} d={`M88 ${y} h${y % 20 === 14 ? 9 : 5}`} stroke={INK} strokeWidth="2" />
          ))}
          {/* toucan on top */}
          <Ellipse cx="97" cy="20" rx="8" ry="7" fill={INK} />
          <Path d="M103 16 q14 0 14 6 q-8 2 -14 0 z" fill="#ff9a3d" {...line} strokeWidth={1.5} />
          <Circle cx="99" cy="17" r="1.5" fill="#fff" />
          {/* vine */}
          <Path d="M60 72 q20 -10 28 4" stroke="#2f9e6a" strokeWidth="3" fill="none" />
          <Sign x={160} y={80} text="cm" />
        </G>
      );
    case 'tally-dunes':
      return (
        <G>
          <Base sand="#f4c46e" grass={null} />
          <Circle cx="150" cy="22" r="10" fill="#ffd66b" />
          {/* pyramids */}
          <Path d="M34 106 L66 54 L98 106 Z" fill="#e9a94f" {...line} />
          <Path d="M66 54 L98 106 L80 106 Z" fill="#d18e33" />
          <Path d="M84 106 L104 76 L124 106 Z" fill="#e9a94f" {...line} />
          {/* cactus */}
          <Path d="M138 106 V70 a5 5 0 0 1 10 0 V106" fill="#3bb57a" {...line} />
          <Path d="M138 88 h-6 v-10" fill="none" stroke="#3bb57a" strokeWidth="6" strokeLinecap="round" />
          <Path d="M148 84 h6 v-8" fill="none" stroke="#3bb57a" strokeWidth="6" strokeLinecap="round" />
          {/* tally sign */}
          <Rect x="160" y="60" width="4" height="40" fill="#8a5a2f" />
          <Rect x="146" y="44" width="34" height="22" rx="4" fill="#d9a066" {...line} />
          <Path d="M152 48 v14 M157 48 v14 M162 48 v14 M167 48 v14 M149 60 L172 50" stroke={INK} strokeWidth="2" />
        </G>
      );
    case 'pattern-reef':
      return (
        <G>
          <Base sand="#ffd98a" grass={null} />
          {/* glass dome */}
          <Path d="M22 108 a78 90 0 0 1 156 0" fill="#bfe8f5" opacity="0.65" stroke="#fff" strokeWidth="3" />
          {/* coral */}
          <Path d="M44 106 V84 M44 92 l-8 -10 M44 88 l8 -12" stroke="#ff7aa5" strokeWidth="6" strokeLinecap="round" fill="none" />
          <Path d="M150 106 V82 M150 90 l-8 -8 M150 86 l9 -10" stroke="#ffb03b" strokeWidth="6" strokeLinecap="round" fill="none" />
          <Path d="M64 106 q-6 -14 2 -26 q6 12 -2 26" fill="#3bb57a" />
          {/* fish */}
          {[
            [56, 50, '#e4536f'],
            [92, 38, '#4a7bd1'],
            [124, 52, '#e4536f'],
          ].map(([x, y, c]) => (
            <G key={x as number}>
              <Ellipse cx={x as number} cy={y as number} rx="10" ry="6" fill={c as string} {...line} strokeWidth={1.5} />
              <Path d={`M${(x as number) - 10} ${y} l-6 -5 v10 z`} fill={c as string} />
            </G>
          ))}
          {/* pattern sign */}
          <Rect x="98" y="88" width="4" height="18" fill="#8a5a2f" />
          <Rect x="80" y="72" width="40" height="18" rx="4" fill="#d9a066" {...line} />
          <Circle cx="89" cy="81" r="4" fill="#e4536f" />
          <Path d="M100 76 l5 9 h-10 z" fill="#4a7bd1" />
          <Rect x="108" y="77" width="7" height="7" fill="#e4536f" />
          <Path d="M60 116 h0 M80 118 h0 M120 118 h0 M140 116 h0" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
        </G>
      );
    case 'share-volcano':
      return (
        <G>
          <Base sand="#6e5a5a" grass={null} sea="#f2d6cf" />
          <Path d="M42 106 L84 34 H116 L158 106 Z" fill="#8a6a55" {...line} />
          <Path d="M84 34 Q100 26 116 34 L110 46 Q104 40 100 50 Q94 40 90 46 Z" fill="#ff6a3d" {...line} strokeWidth={2} />
          <Path d="M96 48 q-4 14 -12 20 M106 46 q6 12 12 16" stroke="#ff6a3d" strokeWidth="4" fill="none" strokeLinecap="round" />
          <Circle cx="94" cy="20" r="7" fill="#d9d4e8" {...line} strokeWidth={1.5} />
          <Circle cx="106" cy="10" r="9" fill="#e8e4f2" {...line} strokeWidth={1.5} />
          <Circle cx="122" cy="6" r="6" fill="#f2f0f8" {...line} strokeWidth={1.5} />
          {[50, 74, 126, 150].map((x) => (
            <Circle key={x} cx={x} cy={114} r="4" fill="#ffb03b" stroke={INK} strokeWidth="1.5" />
          ))}
          <Sign x={168} y={80} text="÷" />
        </G>
      );
    case 'candy-doubles':
      return (
        <G>
          <Base sand="#c98a5a" grass="#ffb3cf" sea="#ffe1ec" />
          {[60, 80, 120, 142].map((x, i) => (
            <Rect key={x} x={x} y={104 + (i % 2) * 4} width="8" height="4" rx="2" fill={['#4a7bd1', '#ffd66b', '#3bb57a', '#9b7bff'][i]} />
          ))}
          {/* lollipops */}
          <Path d="M58 104 V60 M144 104 V56" stroke="#fff" strokeWidth="4" />
          <Circle cx="58" cy="50" r="14" fill="#ff7aa5" {...line} />
          <Path d="M58 50 m-7 0 a7 7 0 1 0 7 -7" stroke="#fff" strokeWidth="3" fill="none" />
          <Circle cx="144" cy="46" r="14" fill="#7fd0e8" {...line} />
          <Path d="M144 46 m-7 0 a7 7 0 1 0 7 -7" stroke="#fff" strokeWidth="3" fill="none" />
          {/* cupcake */}
          <Path d="M84 100 L88 80 H112 L116 100 Z" fill="#7fd0e8" {...line} />
          <Path d="M84 82 q-2 -16 16 -18 q18 2 16 18 Z" fill="#ffe6f0" {...line} />
          <Circle cx="100" cy="60" r="5" fill="#e4536f" {...line} strokeWidth={1.5} />
          <Sign x={30} y={84} text="×2" />
        </G>
      );
    case 'compass-clouds':
      return (
        <G>
          {/* cloud underneath */}
          {[40, 66, 92, 118, 144, 166].map((x, i) => (
            <Circle key={x} cx={x} cy={116 + (i % 2) * 4} r="14" fill="#fff" {...line} strokeWidth={2} />
          ))}
          <Ellipse cx="100" cy="106" rx="84" ry="20" fill="#bde9a0" {...line} strokeWidth={3} />
          {/* compass on the ground */}
          <Ellipse cx="96" cy="106" rx="20" ry="8" fill="#fff" {...line} strokeWidth={2} />
          <Path d="M96 99 L99 106 L96 113 L93 106 Z" fill={INK} />
          {/* hot air balloon */}
          <Path d="M40 14 a18 20 0 0 1 36 0 q0 14 -12 22 h-12 q-12 -8 -12 -22 z" fill="#ff9a3d" {...line} />
          <Path d="M58 -6 q-8 20 0 42 q8 -22 0 -42" fill="#ffd66b" />
          <Rect x="52" y="42" width="12" height="9" rx="2" fill="#8a5a2f" {...line} strokeWidth={1.5} />
          <Path d="M52 36 l0 6 M64 36 l0 6" stroke={INK} strokeWidth="1.5" />
          {/* signpost */}
          <Rect x="132" y="50" width="4" height="54" fill="#8a5a2f" />
          <Path d="M136 52 h26 l6 7 -6 7 h-26 z" fill="#d9a066" {...line} strokeWidth={2} />
          <Path d="M132 72 h-26 l-6 7 6 7 h26 z" fill="#7fb3e8" {...line} strokeWidth={2} />
          <SvgText x="150" y="64" textAnchor="middle" fontSize="11" fontWeight="900" fill={INK} fontFamily="Fredoka, sans-serif">E</SvgText>
          <SvgText x="117" y="84" textAnchor="middle" fontSize="11" fontWeight="900" fill={INK} fontFamily="Fredoka, sans-serif">W</SvgText>
        </G>
      );
    case 'shape-space':
      return (
        <G>
          <Circle cx="100" cy="70" r="66" fill="#2b2f6b" />
          {[
            [56, 26],
            [150, 34],
            [140, 82],
            [44, 70],
          ].map(([x, y]) => (
            <Path key={x} d={`M${x} ${y - 4} v8 M${x - 4} ${y} h8`} stroke="#fff" strokeWidth="1.5" />
          ))}
          <Ellipse cx="100" cy="112" rx="86" ry="20" fill="#b49cf0" {...line} strokeWidth={3} />
          {/* planet with a ring */}
          <Circle cx="58" cy="44" r="12" fill="#ff9a3d" {...line} strokeWidth={2} />
          <Ellipse cx="58" cy="44" rx="22" ry="5" fill="none" stroke="#ffd66b" strokeWidth="3" transform="rotate(-18 58 44)" />
          {/* rocket */}
          <Path d="M100 20 q10 14 10 40 v26 h-20 v-26 q0 -26 10 -40 z" fill="#fff" {...line} />
          <Circle cx="100" cy="52" r="5" fill="#7fd0e8" {...line} strokeWidth={1.5} />
          <Path d="M90 74 l-8 14 h8 z M110 74 l8 14 h-8 z" fill="#e4536f" {...line} strokeWidth={1.5} />
          <Path d="M95 88 q5 12 10 0 z" fill="#ffb03b" />
          {/* cube, sphere and triangle */}
          <Path d="M126 96 l6 -6 h14 v14 l-6 6 h-14 z M126 96 h14 v14 M140 96 l6 -6" fill="#7fd0e8" {...line} strokeWidth={2} />
          <Circle cx="66" cy="100" r="8" fill="#ff7aa5" {...line} strokeWidth={2} />
          <Path d="M152 108 l9 -16 9 16 z" fill="#ffd66b" {...line} strokeWidth={2} />
          <Sign x={36} y={84} text="△□" />
        </G>
      );
  }
}

export function IslandArt({ id, width = 150 }: { id: WorldId; width?: number }) {
  return (
    <Svg viewBox="0 0 200 140" width={width} height={(width * 140) / 200}>
      <Scene id={id} />
    </Svg>
  );
}
