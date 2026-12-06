import type { ReactNode } from 'react';
import type { PatternPiece, ShapeName, Visual } from '../lib/content/types';

/**
 * Pictures for the Far Away Worlds: a ruler, heights, tally marks, pictograms, block graphs,
 * patterns, 2D and 3D shapes, a turning arrow and a line of animals.
 */
const INK = 'var(--ink)';
const BLUE = 'var(--monty-blue)';
const ORANGE = 'var(--horn-orange)';
const SOFT = 'var(--monty-blue-soft)';

type Of<K extends Visual['kind']> = Extract<Visual, { kind: K }>;

// ───────────── Ruler ─────────────

const CM = 28;
export function Ruler({ length, item, countAlong }: Of<'ruler'>) {
  const x0 = 24;
  const end = x0 + length * CM;
  return (
    <svg className="w-ruler" viewBox="0 0 470 150" role="img" aria-label={`A ${item} on a ruler`}>
      <RulerItem item={item} x0={x0} end={end} />
      <line x1={end} y1={40} x2={end} y2={92} stroke={ORANGE} strokeWidth="3" strokeDasharray="5 5" />
      <line x1={x0} y1={40} x2={x0} y2={92} stroke={ORANGE} strokeWidth="3" strokeDasharray="5 5" />
      {countAlong &&
        Array.from({ length }, (_, i) => (
          <text key={i} x={x0 + (i + 0.5) * CM} y={20} textAnchor="middle" className="w-small" style={{ animationDelay: `${i * 180}ms` }}>
            {i + 1}
          </text>
        ))}
      <rect x={6} y={92} width={458} height={52} rx="6" fill="#ffe7a3" stroke={INK} strokeWidth="3" />
      {Array.from({ length: 31 }, (_, i) => {
        const x = x0 + (i * CM) / 2;
        const whole = i % 2 === 0;
        return <line key={i} x1={x} y1={92} x2={x} y2={whole ? 110 : 102} stroke={INK} strokeWidth={whole ? 2.5 : 1.5} />;
      })}
      {Array.from({ length: 16 }, (_, i) => (
        <text key={i} x={x0 + i * CM} y={130} textAnchor="middle" className={`w-num${i === length ? ' w-lit' : ''}`}>
          {i}
        </text>
      ))}
      <text x={452} y={140} textAnchor="end" className="w-small">
        cm
      </text>
    </svg>
  );
}

function RulerItem({ item, x0, end }: { item: Of<'ruler'>['item']; x0: number; end: number }) {
  const w = end - x0;
  switch (item) {
    case 'pencil':
      return (
        <g>
          <rect x={x0} y={52} width={Math.max(4, w - 26)} height={26} fill="#ffcf3f" stroke={INK} strokeWidth="2.5" />
          <rect x={x0} y={52} width={Math.min(14, w / 3)} height={26} fill="#ff9fbf" stroke={INK} strokeWidth="2.5" />
          <path d={`M${end - 26} 52 L${end} 65 L${end - 26} 78 Z`} fill="#f2d2a9" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d={`M${end - 8} 61 L${end} 65 L${end - 8} 69 Z`} fill={INK} />
        </g>
      );
    case 'worm':
      return (
        <g>
          <rect x={x0} y={54} width={w} height={22} rx="11" fill="#ff9fbf" stroke={INK} strokeWidth="2.5" />
          {Array.from({ length: Math.max(0, Math.floor(w / 22) - 1) }, (_, i) => (
            <line key={i} x1={x0 + 18 + i * 22} y1={56} x2={x0 + 18 + i * 22} y2={74} stroke="#e4536f" strokeWidth="2" />
          ))}
          <circle cx={end - 9} cy={62} r="3" fill={INK} />
        </g>
      );
    case 'crayon':
      return (
        <g>
          <rect x={x0} y={54} width={Math.max(4, w - 18)} height={22} rx="4" fill="#4a7bd1" stroke={INK} strokeWidth="2.5" />
          <rect x={x0 + Math.max(2, (w - 18) / 3)} y={54} width={Math.max(2, (w - 18) / 3)} height={22} fill="#2f5bb0" />
          <path d={`M${end - 18} 56 L${end} 65 L${end - 18} 74 Z`} fill="#4a7bd1" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
        </g>
      );
    default:
      return <path d={`M${x0} 58 Q${x0 + w / 4} 48 ${x0 + w / 2} 62 T${end} 62 L${end} 74 Q${x0 + (3 * w) / 4} 84 ${x0 + w / 2} 74 T${x0} 70 Z`} fill="#9b7bff" stroke={INK} strokeWidth="2.5" />;
  }
}

// ───────────── Heights ─────────────

export function Heights({ bars, showValues, highlight }: Of<'heights'>) {
  return (
    <div className="w-heights" role="img" aria-label="Animals of different heights">
      {bars.map((b, i) => (
        <div key={i} className={`w-height${highlight === i ? ' lit' : ''}`}>
          <span className="w-height-icon" style={{ fontSize: `${22 + b.value * 11}px` }}>
            {b.icon}
          </span>
          {showValues && <span className="w-height-value">{b.value}</span>}
        </div>
      ))}
    </div>
  );
}

// ───────────── Tally marks ─────────────

export function Tally({ count, countOn }: Of<'tally'>) {
  const gates = Math.floor(count / 5);
  const rest = count % 5;
  const W = 70;
  const width = gates * W + rest * 14 + 20;
  return (
    <svg className="w-tally" viewBox={`0 0 ${Math.max(width, 120)} 120`} role="img" aria-label={`${count} tally marks`}>
      {Array.from({ length: gates }, (_, g) => {
        const x = 12 + g * W;
        return (
          <g key={g}>
            {[0, 1, 2, 3].map((k) => (
              <line key={k} x1={x + k * 13} y1={14} x2={x + k * 13} y2={84} stroke={INK} strokeWidth="5" strokeLinecap="round" />
            ))}
            <line x1={x - 6} y1={72} x2={x + 46} y2={26} stroke={INK} strokeWidth="5" strokeLinecap="round" />
            {countOn && (
              <text x={x + 20} y={112} textAnchor="middle" className="w-num w-pop" style={{ animationDelay: `${g * 300}ms` }}>
                {(g + 1) * 5}
              </text>
            )}
          </g>
        );
      })}
      {Array.from({ length: rest }, (_, k) => {
        const x = 12 + gates * W + k * 14;
        return (
          <g key={k}>
            <line x1={x} y1={14} x2={x} y2={84} stroke={INK} strokeWidth="5" strokeLinecap="round" />
            {countOn && (
              <text x={x} y={112} textAnchor="middle" className="w-small w-pop" style={{ animationDelay: `${(gates + k) * 300}ms` }}>
                {gates * 5 + k + 1}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

// ───────────── Pictogram ─────────────

export function Pictogram({ icon, rows, per = 1, highlight = [], countAlong = [], noKey }: Of<'pictogram'>) {
  return (
    <div className="w-picto" role="img" aria-label="Pictogram">
      {rows.map((r, i) => (
        <div key={i} className={`w-picto-row${highlight.includes(i) ? ' lit' : ''}`}>
          <span className="w-picto-label">{r.label}</span>
          <span className="w-picto-icons">
            {Array.from({ length: r.count / per }, (_, k) => (
              <span key={k} className="w-picto-icon">
                {r.icon ?? icon}
                {countAlong.includes(i) && (
                  <span className="w-picto-count" style={{ animationDelay: `${k * 200}ms` }}>
                    {(k + 1) * per}
                  </span>
                )}
              </span>
            ))}
          </span>
        </div>
      ))}
      {!noKey && (
        <div className="w-picto-key">
          Key: {icon} = {per} {per === 1 ? 'child' : 'children'}
        </div>
      )}
    </div>
  );
}

// ───────────── Block graph ─────────────

export function BlockGraph({ columns, highlight = [], countAlong = [], extraAbove }: Of<'blockGraph'>) {
  const S = 24;
  const top = Math.max(10, ...columns.map((c) => c.value));
  const colW = 84;
  const left = 34;
  const base = 20 + top * S;
  const width = left + columns.length * colW + 10;
  return (
    <svg className="w-graph" viewBox={`0 0 ${width} ${base + 36}`} role="img" aria-label="Block graph">
      {Array.from({ length: top + 1 }, (_, n) =>
        n % 2 === 0 ? (
          <text key={n} x={left - 10} y={base - n * S + 5} textAnchor="end" className="w-small">
            {n}
          </text>
        ) : null,
      )}
      <line x1={left} y1={base} x2={width - 6} y2={base} stroke={INK} strokeWidth="3" />
      <line x1={left} y1={base} x2={left} y2={14} stroke={INK} strokeWidth="3" />
      {extraAbove && (
        <line
          x1={left}
          y1={base - extraAbove.from * S}
          x2={width - 6}
          y2={base - extraAbove.from * S}
          stroke={ORANGE}
          strokeWidth="3"
          strokeDasharray="7 6"
        />
      )}
      {columns.map((c, i) => {
        const x = left + 14 + i * colW;
        const dim = highlight.length > 0 && !highlight.includes(i);
        return (
          <g key={i} opacity={dim ? 0.35 : 1}>
            {Array.from({ length: c.value }, (_, k) => {
              const extra = extraAbove?.column === i && k >= extraAbove.from;
              return (
                <g key={k}>
                  <rect x={x} y={base - (k + 1) * S} width={56} height={S} fill={extra ? ORANGE : i % 2 ? '#4fc2aa' : BLUE} stroke={INK} strokeWidth="2" />
                  {countAlong.includes(i) && (
                    <text x={x + 28} y={base - k * S - 7} textAnchor="middle" className="w-block-num w-pop" style={{ animationDelay: `${k * 120}ms` }}>
                      {k + 1}
                    </text>
                  )}
                </g>
              );
            })}
            <text x={x + 28} y={base + 26} textAnchor="middle" className="w-label">
              {c.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// ───────────── Patterns ─────────────

const PIECE_FILL = { red: '#e4536f', blue: '#4a7bd1', yellow: '#ffcf3f', green: '#3bb57a' };

export function Piece({ piece, x, y, s = 44 }: { piece: PatternPiece; x: number; y: number; s?: number }) {
  const fill = PIECE_FILL[piece.colour];
  const h = s / 2;
  const common = { fill, stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' as const };
  switch (piece.shape) {
    case 'circle':
      return <circle cx={x} cy={y} r={h} {...common} />;
    case 'square':
      return <rect x={x - h + 2} y={y - h + 2} width={s - 4} height={s - 4} rx="4" {...common} />;
    case 'triangle':
      return <path d={`M${x} ${y - h} L${x + h} ${y + h - 2} L${x - h} ${y + h - 2} Z`} {...common} />;
    default: {
      const pts = Array.from({ length: 10 }, (_, i) => {
        const r = i % 2 ? h * 0.45 : h;
        const a = (Math.PI / 5) * i - Math.PI / 2;
        return `${x + r * Math.cos(a)},${y + r * Math.sin(a)}`;
      });
      return <polygon points={pts.join(' ')} {...common} />;
    }
  }
}

export function Pattern({ items, groupEvery }: Of<'pattern'>) {
  const W = 62;
  const width = items.length * W + 8;
  return (
    <svg className={`w-pattern${items.length === 1 ? ' one' : ''}`} viewBox={`0 0 ${width} 80`} role="img" aria-label="Pattern">
      {groupEvery &&
        Array.from({ length: Math.ceil(items.length / groupEvery) }, (_, g) => {
          const n = Math.min(groupEvery, items.length - g * groupEvery);
          return <rect key={g} x={6 + g * groupEvery * W} y={6} width={n * W - 4} height={68} rx="16" fill={SOFT} stroke={BLUE} strokeWidth="2" strokeDasharray="6 5" />;
        })}
      {items.map((p, i) =>
        p ? (
          <Piece key={i} piece={p} x={4 + i * W + W / 2} y={40} />
        ) : (
          <g key={i}>
            <rect x={4 + i * W + 7} y={15} width={W - 14} height={50} rx="10" fill="white" stroke={ORANGE} strokeWidth="3" strokeDasharray="6 5" />
            <text x={4 + i * W + W / 2} y={52} textAnchor="middle" className="w-num">
              ?
            </text>
          </g>
        ),
      )}
    </svg>
  );
}

// ───────────── Shapes ─────────────

type Pt = [number, number];
const ring = (n: number, r = 66, cx = 100, cy = 86, turn = -Math.PI / 2): Pt[] =>
  Array.from({ length: n }, (_, i) => [cx + r * Math.cos(turn + (2 * Math.PI * i) / n), cy + r * Math.sin(turn + (2 * Math.PI * i) / n)]);

/** 2D shapes as corner lists, and which corners are right angles. */
const FLAT: Partial<Record<ShapeName, { pts: Pt[]; right: number[] }>> = {
  triangle: { pts: [[100, 18], [178, 150], [22, 150]], right: [] },
  'right-triangle': { pts: [[40, 18], [40, 150], [176, 150]], right: [1] },
  square: { pts: [[34, 20], [166, 20], [166, 152], [34, 152]], right: [0, 1, 2, 3] },
  rectangle: { pts: [[12, 40], [188, 40], [188, 134], [12, 134]], right: [0, 1, 2, 3] },
  pentagon: { pts: ring(5), right: [] },
  hexagon: { pts: ring(6, 70, 100, 86, 0), right: [] },
  octagon: { pts: ring(8, 70, 100, 86, Math.PI / 8), right: [] },
  house: { pts: [[30, 150], [30, 74], [100, 18], [170, 74], [170, 150]], right: [0, 4] },
};

/** 3D shapes: faces to draw (front to back), the corners to mark, and a point on each visible face. */
const SOLID: Partial<Record<ShapeName, { faces: { pts: Pt[]; fill: string }[]; hidden?: Pt[][]; corners: Pt[]; faceAt: Pt[] }>> = {
  cube: {
    faces: [
      { pts: [[40, 62], [72, 30], [156, 30], [124, 62]], fill: '#bcd0f5' },
      { pts: [[124, 62], [156, 30], [156, 114], [124, 146]], fill: '#8fb0ec' },
      { pts: [[40, 62], [124, 62], [124, 146], [40, 146]], fill: '#d9e5fb' },
    ],
    hidden: [[[40, 146], [72, 114], [156, 114]], [[72, 114], [72, 30]]],
    corners: [[40, 62], [72, 30], [156, 30], [124, 62], [124, 146], [40, 146], [156, 114]],
    faceAt: [[98, 46], [140, 88], [82, 104]],
  },
  cuboid: {
    faces: [
      { pts: [[14, 72], [50, 36], [186, 36], [150, 72]], fill: '#bcd0f5' },
      { pts: [[150, 72], [186, 36], [186, 106], [150, 142]], fill: '#8fb0ec' },
      { pts: [[14, 72], [150, 72], [150, 142], [14, 142]], fill: '#d9e5fb' },
    ],
    hidden: [[[14, 142], [50, 106], [186, 106]], [[50, 106], [50, 36]]],
    corners: [[14, 72], [50, 36], [186, 36], [150, 72], [150, 142], [14, 142], [186, 106]],
    faceAt: [[100, 54], [168, 90], [82, 108]],
  },
  pyramid: {
    faces: [
      { pts: [[26, 132], [124, 150], [100, 22]], fill: '#ffe2a8' },
      { pts: [[124, 150], [176, 118], [100, 22]], fill: '#ffcf6b' },
    ],
    hidden: [[[26, 132], [80, 104], [176, 118]], [[80, 104], [100, 22]]],
    corners: [[100, 22], [26, 132], [124, 150], [176, 118]],
    faceAt: [[86, 112], [134, 106]],
  },
  prism: {
    faces: [
      { pts: [[74, 78], [134, 40], [184, 112], [126, 150]], fill: '#bde9d9' },
      { pts: [[16, 150], [126, 150], [74, 78]], fill: '#dff5ec' },
    ],
    hidden: [[[16, 150], [76, 112], [184, 112]], [[76, 112], [134, 40]]],
    corners: [[16, 150], [126, 150], [74, 78], [134, 40], [184, 112]],
    faceAt: [[128, 96], [74, 128]],
  },
};

const path = (pts: Pt[]) => `M${pts.map(([x, y]) => `${x} ${y}`).join(' L')} Z`;

export function Shape({ shape, marks }: Of<'shape'>) {
  return (
    <svg className="w-shape" viewBox="0 0 200 172" role="img" aria-label={shape}>
      <ShapeBody shape={shape} marks={marks} />
    </svg>
  );
}

function ShapeBody({ shape, marks }: { shape: ShapeName; marks?: Of<'shape'>['marks'] }) {
  const line = { stroke: INK, strokeWidth: 4, strokeLinejoin: 'round' as const };
  const dot = (p: Pt, i: number, label?: string | number) => (
    <g key={`d${i}`} className="w-pop" style={{ animationDelay: `${i * 250}ms` }}>
      <circle cx={p[0]} cy={p[1]} r="11" fill={ORANGE} stroke="white" strokeWidth="2" />
      {label !== undefined && (
        <text x={p[0]} y={p[1] + 5} textAnchor="middle" className="w-dot-num">
          {label}
        </text>
      )}
    </g>
  );
  const flat = FLAT[shape];
  if (flat) {
    const { pts, right } = flat;
    return (
      <g>
        <path d={path(pts)} fill="#bcd0f5" {...line} />
        {marks === 'sides' &&
          pts.map((p, i) => {
            const q = pts[(i + 1) % pts.length];
            return dot([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], i, i + 1);
          })}
        {marks === 'corners' && pts.map((p, i) => dot(p, i, i + 1))}
        {marks === 'right-angles' &&
          right.map((i) => {
            const p = pts[i];
            const a = pts[(i + pts.length - 1) % pts.length];
            const b = pts[(i + 1) % pts.length];
            const u = (q: Pt): Pt => {
              const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
              return [((q[0] - p[0]) / len) * 18, ((q[1] - p[1]) / len) * 18];
            };
            const [ax, ay] = u(a);
            const [bx, by] = u(b);
            return (
              <path
                key={i}
                className="w-pop"
                d={`M${p[0] + ax} ${p[1] + ay} L${p[0] + ax + bx} ${p[1] + ay + by} L${p[0] + bx} ${p[1] + by}`}
                fill="none"
                stroke={ORANGE}
                strokeWidth="4"
              />
            );
          })}
      </g>
    );
  }
  const solid = SOLID[shape];
  if (solid) {
    return (
      <g>
        {solid.faces.map((f, i) => (
          <path key={i} d={path(f.pts)} fill={f.fill} {...line} />
        ))}
        {/* Edges round the back, dashed, as in a maths book. */}
        {solid.hidden?.map((pts, i) => (
          <path key={`h${i}`} d={`M${pts.map(([x, y]) => `${x} ${y}`).join(' L')}`} fill="none" stroke={INK} strokeWidth="2" strokeDasharray="6 6" opacity="0.6" />
        ))}
        {marks === 'faces' && solid.faceAt.map((p, i) => dot(p, i, i + 1))}
        {marks === 'corners' && solid.corners.map((p, i) => dot(p, i))}
      </g>
    );
  }
  switch (shape) {
    case 'circle':
      return <circle cx="100" cy="86" r="70" fill="#bcd0f5" {...line} />;
    case 'sphere':
      return (
        <g>
          <circle cx="100" cy="86" r="70" fill="#ffd0dd" {...line} />
          <path d="M30 86 A70 22 0 0 0 170 86" fill="none" stroke={INK} strokeWidth="2.5" />
          <path d="M30 86 A70 22 0 0 1 170 86" fill="none" stroke={INK} strokeWidth="2" strokeDasharray="6 6" />
          <ellipse cx="74" cy="56" rx="14" ry="9" fill="white" opacity="0.7" />
        </g>
      );
    case 'cylinder':
      return (
        <g>
          <path d="M40 36 V136 A60 18 0 0 0 160 136 V36" fill="#c8f0a8" {...line} />
          <path d="M40 136 A60 18 0 0 1 160 136" fill="none" stroke={INK} strokeWidth="2" strokeDasharray="6 6" />
          <ellipse cx="100" cy="36" rx="60" ry="18" fill="#e3f8d2" {...line} />
        </g>
      );
    case 'cone':
      return (
        <g>
          <path d="M100 16 L40 134 A60 18 0 0 0 160 134 Z" fill="#ffe2a8" {...line} />
          <path d="M40 134 A60 18 0 0 1 160 134" fill="none" stroke={INK} strokeWidth="2" strokeDasharray="6 6" />
        </g>
      );
    default:
      return null;
  }
}

// ───────────── Turning arrow ─────────────

const WAY_ANGLE = [0, 90, 180, 270];

export function Arrow({ dir, from, clockwise = true, compass }: Of<'arrow'>) {
  const c = 110;
  const arrow = (d: number, cls: string) => (
    <g className={cls} transform={`rotate(${WAY_ANGLE[d]} ${c} ${c})`}>
      <line x1={c} y1={c + 18} x2={c} y2={c - 62} stroke={cls === 'w-arrow-old' ? 'var(--line)' : BLUE} strokeWidth="12" strokeLinecap="round" />
      <path d={`M${c - 24} ${c - 52} L${c} ${c - 84} L${c + 24} ${c - 52} Z`} fill={cls === 'w-arrow-old' ? 'var(--line)' : BLUE} strokeLinejoin="round" />
    </g>
  );
  let sweep: ReactNode = null;
  if (from !== undefined && from !== dir) {
    const steps = clockwise ? (dir - from + 4) % 4 : (from - dir + 4) % 4;
    const a0 = (WAY_ANGLE[from] - 90) * (Math.PI / 180);
    const a1 = a0 + (clockwise ? 1 : -1) * steps * (Math.PI / 2);
    const r = 92;
    const p0 = [c + r * Math.cos(a0), c + r * Math.sin(a0)];
    const p1 = [c + r * Math.cos(a1), c + r * Math.sin(a1)];
    sweep = (
      <path
        d={`M${p0[0]} ${p0[1]} A${r} ${r} 0 ${steps > 2 ? 1 : 0} ${clockwise ? 1 : 0} ${p1[0]} ${p1[1]}`}
        fill="none"
        stroke={ORANGE}
        strokeWidth="6"
        strokeLinecap="round"
        markerEnd="url(#w-turn-head)"
        className="w-sweep"
      />
    );
  }
  return (
    <svg className="w-arrow" viewBox="0 0 220 220" role="img" aria-label="Arrow">
      <defs>
        <marker id="w-turn-head" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill={ORANGE} />
        </marker>
      </defs>
      <circle cx={c} cy={c} r="104" fill="white" stroke={INK} strokeWidth="4" />
      {compass &&
        ['N', 'E', 'S', 'W'].map((l, i) => {
          const a = (WAY_ANGLE[i] - 90) * (Math.PI / 180);
          return (
            <text key={l} x={c + 88 * Math.cos(a)} y={c + 88 * Math.sin(a) + 8} textAnchor="middle" className="w-compass">
              {l}
            </text>
          );
        })}
      {sweep}
      {from !== undefined && from !== dir && arrow(from, 'w-arrow-old')}
      {arrow(dir, 'w-arrow-now')}
      <circle cx={c} cy={c} r="9" fill={INK} />
    </svg>
  );
}

// ───────────── A line of animals ─────────────

export function LineUp({ items, highlight, pointer, bare }: Of<'line-up'>) {
  return (
    <div className="w-lineup" role="img" aria-label="Animals in a line">
      <div className="w-lineup-row">
        {items.map((a, i) => (
          <span key={i} className={`w-lineup-item${highlight === i ? ' lit' : ''}`}>
            {a}
            {pointer?.from === i && <span className={`w-lineup-point ${pointer.side}`}>{pointer.side === 'left' ? '⬅' : '➡'}</span>}
          </span>
        ))}
      </div>
      {!bare && (
        <div className="w-lineup-sides">
          <span>⬅ left</span>
          <span>right ➡</span>
        </div>
      )}
    </div>
  );
}
