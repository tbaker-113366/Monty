// Converted from components/Monty.tsx by scripts/svg-to-native.py; keep the drawing in step with it.
import { useId } from 'react';
import type { Avatar } from '@shared/data/types';
import { lookOf } from '@shared/rewards';
import { FriendArt } from './Friend';
import Svg, { Circle, ClipPath, Ellipse, G, Path, Rect, Text as SvgText } from 'react-native-svg';

export type Expression = 'happy' | 'thinking' | 'cheering' | 'encouraging' | 'sleepy';
/** Monty's look: item ids from src/lib/rewards.ts, e.g. "party-hat,stripy-jumper". */
export type Outfit = string;

const BODY_PATH = 'M100 32 C150 32 164 84 164 124 C164 172 144 196 100 196 C56 196 36 172 36 124 C36 84 50 32 100 32 Z';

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
  const look = lookOf(outfit);
  // A friend from the shop stands on Monty's right, so the picture gets wider.
  const wide = look.friend ? 284 : 200;
  const clipId = `monty-body-${useId().replace(/:/g, '')}`;
  return (
    <Svg
      viewBox={`0 0 ${wide} 220`}
      width={typeof size === 'number' ? (size * wide) / 200 : size}
      height={typeof size === 'number' ? size * 1.1 : undefined}
    >
      <Ellipse cx="100" cy="206" rx="60" ry="7" fill={ink} opacity="0.1" />
      {look.top === 'superhero' && <Path d="M62 70 L24 196 L176 196 L138 70 Z" fill="#e4536f" stroke={ink} strokeWidth="3" strokeLinejoin="round" />}
      {/* horns */}
      <Path d="M60 64 L50 18 L84 46 Z" fill="#ffa03f" />
      <Path d="M140 64 L150 18 L116 46 Z" fill="#ffa03f" />
      {/* arms */}
      {armsUp ? (
        <>
          <Path d="M44 112 C30 96 26 76 30 58" stroke={body} strokeWidth="17" strokeLinecap="round" fill="none" />
          <Path d="M156 112 C170 96 174 76 170 58" stroke={body} strokeWidth="17" strokeLinecap="round" fill="none" />
        </>
      ) : expression === 'encouraging' ? (
        <>
          <Path d="M42 118 C30 136 28 152 32 166" stroke={body} strokeWidth="17" strokeLinecap="round" fill="none" />
          <Path d="M158 116 C172 100 176 84 172 70" stroke={body} strokeWidth="17" strokeLinecap="round" fill="none" />
        </>
      ) : (
        <>
          <Path d="M42 118 C30 136 28 152 32 166" stroke={body} strokeWidth="17" strokeLinecap="round" fill="none" />
          <Path d="M158 118 C170 136 172 152 168 166" stroke={body} strokeWidth="17" strokeLinecap="round" fill="none" />
        </>
      )}
      {/* feet */}
      <Ellipse cx="76" cy="196" rx="22" ry="11" fill={body} />
      <Ellipse cx="124" cy="196" rx="22" ry="11" fill={body} />
      {/* body */}
      <Path d={BODY_PATH} fill={body} />
      {/* tuft */}
      <Path d="M88 38 C86 22 98 20 100 30 C102 20 114 22 112 38" fill="none" stroke={body} strokeWidth="7" strokeLinecap="round" />
      {/* spots */}
      <Circle cx="52" cy="140" r="7" fill={spot} opacity="0.8" />
      <Circle cx="150" cy="96" r="6" fill={spot} opacity="0.8" />
      <Circle cx="56" cy="100" r="4.5" fill={spot} opacity="0.8" />
      <Circle cx="148" cy="150" r="6" fill={spot} opacity="0.8" />
      {/* belly */}
      <Ellipse cx="100" cy="150" rx="40" ry="33" fill="#ffd66b" />
      <Path d="M100 138 V162 M88 150 H112" stroke="#f2b33d" strokeWidth="6" strokeLinecap="round" />
      {look.top && (
        <>
          <ClipPath id={clipId}>
            <Path d={BODY_PATH} />
          </ClipPath>
          <G clipPath={`url(#${clipId})`}>
            <Top id={look.top} ink={ink} />
          </G>
        </>
      )}
      {/* face */}
      <Eyes expression={expression} ink={ink} />
      <Ellipse cx="64" cy="114" rx="10" ry="5.5" fill="#d987b8" />
      <Ellipse cx="136" cy="114" rx="10" ry="5.5" fill="#d987b8" />
      <Mouth expression={expression} ink={ink} />
      <Accessory id={look.accessory} ink={ink} />
      <Hat id={look.hat} ink={ink} />
      {look.friend && (
        <G transform="translate(196 110)">
          <Ellipse cx="40" cy="96" rx="30" ry="5" fill={ink} opacity="0.1" />
          <FriendArt id={look.friend} />
        </G>
      )}
    </Svg>
  );
}

function Eyes({ expression, ink }: { expression: Expression; ink: string }) {
  if (expression === 'sleepy')
    return (
      <G>
        {[78, 122].map((cx) => (
          <Path key={cx} d={`M${cx - 12} 88 Q${cx} 98 ${cx + 12} 88`} stroke={ink} strokeWidth="4.5" strokeLinecap="round" fill="none" />
        ))}
        <Path d="M64 68 Q76 64 88 68 M112 68 Q124 64 136 68" stroke={ink} strokeWidth="4.5" strokeLinecap="round" fill="none" />
      </G>
    );
  const look = expression === 'thinking' ? { x: 3, y: -4 } : { x: 2, y: 1 };
  const brows =
    expression === 'thinking'
      ? ['M62 64 Q76 56 90 62', 'M110 68 Q124 66 138 70']
      : expression === 'encouraging'
        ? ['M62 66 Q76 62 90 68', 'M110 68 Q124 62 138 66']
        : ['M62 64 Q76 56 90 62', 'M110 62 Q124 56 138 64'];
  return (
    <G>
      {[78, 122].map((cx) => (
        <G key={cx}>
          <Circle cx={cx} cy="88" r="16" fill="#fff" />
          <Circle cx={cx + look.x} cy={88 + look.y} r="7.5" fill={ink} />
          <Circle cx={cx + look.x + 2.5} cy={88 + look.y - 3} r="2.4" fill="#fff" />
        </G>
      ))}
      {brows.map((d) => (
        <Path key={d} d={d} stroke={ink} strokeWidth="4.5" strokeLinecap="round" fill="none" />
      ))}
    </G>
  );
}

function Mouth({ expression, ink }: { expression: Expression; ink: string }) {
  switch (expression) {
    case 'cheering':
      return <Path d="M80 112 Q100 112 120 112 Q116 138 100 138 Q84 138 80 112 Z" fill={ink} />;
    case 'thinking':
      return <Path d="M88 122 Q100 116 112 121" stroke={ink} strokeWidth="4.5" strokeLinecap="round" fill="none" />;
    case 'encouraging':
      return <Path d="M88 116 Q100 126 112 116" stroke={ink} strokeWidth="4.5" strokeLinecap="round" fill="none" />;
    case 'sleepy':
      return <Ellipse cx="100" cy="120" rx="6" ry="7" fill={ink} />;
    default:
      return (
        <G>
          <Path d="M82 112 Q100 130 118 112" stroke={ink} strokeWidth="4.5" strokeLinecap="round" fill="none" />
          <Path d="M108 119 L112 128 L115 117 Z" fill="#fff" />
        </G>
      );
  }
}

/** Hats, from Monty's shop or won by playing. */
function Hat({ id, ink }: { id?: string; ink: string }) {
  switch (id) {
    case 'grad-cap':
      return (
        <G>
          <Path d="M100 18 L146 34 L100 50 L54 34 Z" fill={ink} />
          <Rect x="78" y="38" width="44" height="14" rx="3" fill={ink} />
          <Path d="M140 36 V60" stroke="#ffd66b" strokeWidth="3" />
          <Circle cx="140" cy="62" r="5" fill="#ffd66b" />
        </G>
      );
    case 'crown':
      return <Path d="M74 44 L78 20 L90 34 L100 16 L110 34 L122 20 L126 44 Z" fill="#ffd66b" stroke="#f2b33d" strokeWidth="3" strokeLinejoin="round" />;
    case 'party-hat':
      return (
        <G>
          <Path d="M80 42 L100 0 L120 42 Z" fill="#ff6fa3" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
          <Path d="M90 22 L110 22 M85 32 L115 32" stroke="#ffd66b" strokeWidth="5" />
          <Circle cx="100" cy="2" r="7" fill="#ffd66b" stroke={ink} strokeWidth="2" />
        </G>
      );
    case 'cap':
      return (
        <G stroke={ink} strokeWidth="3" strokeLinejoin="round">
          <Path d="M64 46 C64 14 136 14 136 46 Z" fill="#e4536f" />
          <Path d="M120 44 Q156 40 166 50 Q140 54 118 50 Z" fill="#e4536f" />
          <Circle cx="100" cy="18" r="4" fill="#fff" />
        </G>
      );
    case 'beanie':
      return (
        <G stroke={ink} strokeWidth="3">
          <Path d="M60 50 C60 10 140 10 140 50 Z" fill="#2bb673" />
          <Rect x="58" y="42" width="84" height="14" rx="7" fill="#ffd66b" />
          <Circle cx="100" cy="10" r="10" fill="#ffd66b" />
        </G>
      );
    case 'flower-crown':
      return (
        <G>
          <Path d="M64 46 Q100 30 136 46" stroke="#2bb673" strokeWidth="5" fill="none" />
          {(
            [
              [68, 44, '#ff6fa3'],
              [86, 36, '#ffd66b'],
              [104, 34, '#9b7bff'],
              [122, 38, '#ff8a3d'],
              [136, 46, '#ff6fa3'],
            ] as const
          ).map(([x, y, c]) => (
            <G key={x}>
              <Circle cx={x} cy={y} r="8" fill={c} />
              <Circle cx={x} cy={y} r="3" fill="#fff6c2" />
            </G>
          ))}
        </G>
      );
    case 'chef-hat':
      return (
        <G stroke={ink} strokeWidth="3" fill="#fff">
          <Path d="M72 46 V30 C56 26 60 4 78 8 C82 -6 118 -6 122 8 C140 4 144 26 128 30 V46 Z" />
          <Path d="M72 38 H128" />
        </G>
      );
    case 'pirate-hat':
      return (
        <G>
          <Path d="M46 46 Q100 -6 154 46 Q100 34 46 46 Z" fill={ink} />
          <Circle cx="100" cy="24" r="7" fill="#fff" />
          <Path d="M94 32 L106 38 M106 32 L94 38" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        </G>
      );
    case 'wizard-hat':
      return (
        <G>
          <Path d="M70 44 L106 -4 L130 44 Z" fill="#5b3fb0" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
          <Ellipse cx="100" cy="44" rx="40" ry="8" fill="#5b3fb0" stroke={ink} strokeWidth="3" />
          <Path d="M100 20 l2.5 5 5.5.8-4 3.9 1 5.5-5-2.6-5 2.6 1-5.5-4-3.9 5.5-.8z" fill="#ffd66b" />
        </G>
      );
    case 'top-hat':
      return (
        <G>
          <Ellipse cx="100" cy="44" rx="36" ry="7" fill={ink} />
          <Rect x="78" y="4" width="44" height="40" rx="4" fill={ink} />
          <Rect x="78" y="30" width="44" height="7" fill="#e4536f" />
        </G>
      );
    default:
      return null;
  }
}

/** Tops, drawn inside the shape of Monty's body. */
function Top({ id, ink }: { id: string; ink: string }) {
  const shirt = (fill: string) => <Rect x="0" y="122" width="200" height="80" fill={fill} />;
  const hem = <Path d="M30 124 H170" stroke={ink} strokeWidth="3" opacity="0.35" />;
  switch (id) {
    case 'stripy-jumper':
      return (
        <G>
          {shirt('#e4536f')}
          {[134, 154, 174, 194].map((y) => (
            <Rect key={y} x="0" y={y} width="200" height="10" fill="#fff" />
          ))}
          {hem}
        </G>
      );
    case 'football-shirt':
      return (
        <G>
          {shirt('#2bb673')}
          <Path d="M86 122 L100 136 L114 122" stroke="#fff" strokeWidth="5" fill="none" />
          <SvgText x="100" y="172" textAnchor="middle" fontSize="30" fontWeight="900" fill="#fff" fontFamily="sans-serif">
            10
          </SvgText>
          {hem}
        </G>
      );
    case 'dungarees':
      return (
        <G>
          {shirt('#ffd66b')}
          <Rect x="62" y="140" width="76" height="70" rx="8" fill="#4a7bd1" />
          <Rect x="0" y="168" width="200" height="40" fill="#4a7bd1" />
          <Path d="M68 140 L60 122 M132 140 L140 122" stroke="#4a7bd1" strokeWidth="9" />
          <Circle cx="72" cy="146" r="4" fill="#ffd66b" />
          <Circle cx="128" cy="146" r="4" fill="#ffd66b" />
          <Rect x="86" y="152" width="28" height="16" rx="3" fill="#3a63b0" />
        </G>
      );
    case 'rainbow-top':
      return (
        <G>
          {['#e4536f', '#ff8a3d', '#ffd66b', '#2bb673', '#4a7bd1', '#8b4fd8'].map((c, i) => (
            <Rect key={c} x="0" y={122 + i * 13} width="200" height="14" fill={c} />
          ))}
        </G>
      );
    case 'space-suit':
      return (
        <G>
          {shirt('#f4f6ff')}
          <Rect x="78" y="140" width="44" height="30" rx="6" fill="#cfd5df" stroke={ink} strokeWidth="2" />
          <Circle cx="90" cy="155" r="4" fill="#e4536f" />
          <Circle cx="104" cy="155" r="4" fill="#2bb673" />
          <Rect x="112" y="151" width="6" height="8" fill="#4a7bd1" />
          <Path d="M40 180 H160" stroke="#ff8a3d" strokeWidth="6" />
          {hem}
        </G>
      );
    case 'superhero':
      return (
        <G>
          {shirt('#4a7bd1')}
          <Path d="M100 136 l7 14 15 2-11 10 3 15-14-7-14 7 3-15-11-10 15-2z" fill="#ffd66b" stroke={ink} strokeWidth="2" />
          <Rect x="0" y="182" width="200" height="8" fill="#e4536f" />
        </G>
      );
    default:
      return null;
  }
}

/** Glasses, bow ties and the rest. */
function Accessory({ id, ink }: { id?: string; ink: string }) {
  switch (id) {
    case 'sunglasses':
      return (
        <G>
          <Path d="M58 84 H142" stroke={ink} strokeWidth="5" />
          <Rect x="58" y="76" width="38" height="24" rx="10" fill={ink} />
          <Rect x="104" y="76" width="38" height="24" rx="10" fill={ink} />
          <Path d="M66 82 L76 82 M112 82 L122 82" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
        </G>
      );
    case 'heart-glasses':
      return (
        <G fill="#ff6fa3" stroke={ink} strokeWidth="3" strokeLinejoin="round">
          <Path d="M96 84 H104" fill="none" />
          {[78, 122].map((x) => (
            <Path key={x} d={`M${x} 102 L${x - 18} 84 C${x - 24} 70 ${x - 4} 66 ${x} 78 C${x + 4} 66 ${x + 24} 70 ${x + 18} 84 Z`} />
          ))}
        </G>
      );
    case 'bow-tie':
      return (
        <G stroke={ink} strokeWidth="3" strokeLinejoin="round">
          <Path d="M100 148 L76 136 L76 160 Z" fill="#e4536f" />
          <Path d="M100 148 L124 136 L124 160 Z" fill="#e4536f" />
          <Circle cx="100" cy="148" r="7" fill="#ff8aa5" />
        </G>
      );
    case 'scarf':
      return (
        <G stroke={ink} strokeWidth="3" strokeLinejoin="round">
          <Path d="M44 138 Q100 156 156 138 L158 152 Q100 172 42 152 Z" fill="#e4536f" />
          <Path d="M120 156 L126 190 L142 186 L136 150 Z" fill="#e4536f" />
          <Path d="M124 176 L140 172" stroke="#fff" />
        </G>
      );
    case 'medal':
      return (
        <G>
          <Path d="M76 132 L96 160 M124 132 L104 160" stroke="#4a7bd1" strokeWidth="8" />
          <Circle cx="100" cy="166" r="13" fill="#ffd66b" stroke="#f2b33d" strokeWidth="4" />
          <SvgText x="100" y="171" textAnchor="middle" fontSize="14" fontWeight="900" fill="#b07a12" fontFamily="sans-serif">
            1
          </SvgText>
        </G>
      );
    case 'headphones':
      return (
        <G>
          <Path d="M44 92 C44 26 156 26 156 92" stroke={ink} strokeWidth="8" fill="none" />
          <Rect x="34" y="80" width="20" height="34" rx="9" fill="#4fc2aa" stroke={ink} strokeWidth="3" />
          <Rect x="146" y="80" width="20" height="34" rx="9" fill="#4fc2aa" stroke={ink} strokeWidth="3" />
        </G>
      );
    default:
      return null;
  }
}
