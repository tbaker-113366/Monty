import type { Visual } from '../lib/content/types';
import { CrewArt } from './Crew';

/**
 * Pictures for the crew's games: Coco's stepping stones and tenths river, the bakery tray,
 * number sentences, column sums, Ember's split lava rocks, Tilly's animal pens, Pip's icebergs
 * and the ranger hut and launch displays.
 */
type Of<K extends Visual['kind']> = Extract<Visual, { kind: K }>;

const INK = 'var(--ink)';
const ORANGE = 'var(--horn-orange)';
const YELLOW = 'var(--belly-yellow)';

/** A crew member drawn small inside a picture, standing with their feet at (x, y). */
const Mini = ({ id, x, y, h = 40 }: { id: Parameters<typeof CrewArt>[0]['id']; x: number; y: number; h?: number }) => (
  <g transform={`translate(${x - (h * 80) / 96 / 2} ${y - h}) scale(${h / 96})`}>
    <CrewArt id={id} />
  </g>
);

// ───────────── Crab Hop stepping stones ─────────────

export function Stones({ stones, crabAt, fill, hops }: Of<'stones'>) {
  const W = 92;
  const words = stones.some((s) => typeof s === 'string');
  const width = stones.length * W + 10;
  return (
    <svg className="c-svg c-stones" viewBox={`0 -64 ${width} 156`} role="img" aria-label="Stepping stones">
      <path d={`M0 70 Q${width / 4} 58 ${width / 2} 70 T${width} 70`} stroke="#7cc1f0" strokeWidth="5" fill="none" />
      <path d={`M10 86 Q${width / 4} 76 ${width / 2} 86 T${width - 10} 86`} stroke="#a9d8f5" strokeWidth="4" fill="none" />
      {stones.map((s, i) => {
        const x = 8 + i * W;
        const gap = s === null;
        const shown = gap ? (fill !== undefined ? String(fill) : '?') : String(s);
        const long = shown.length > 6;
        return (
          <g key={i}>
            <rect
              x={x}
              y={8}
              width={W - 12}
              height={52}
              rx={14}
              fill={gap ? (fill !== undefined ? '#d9f2e3' : '#fff') : '#e9e3d5'}
              stroke={INK}
              strokeWidth={3}
              strokeDasharray={gap && fill === undefined ? '7 6' : undefined}
            />
            <text x={x + (W - 12) / 2} y={long ? 40 : 45} textAnchor="middle" className={long ? 'c-word' : 'c-big'} fill={gap && fill !== undefined ? 'var(--correct-green)' : INK}>
              {long && words ? splitWord(shown).map((part, k) => <tspan key={k} x={x + (W - 12) / 2} dy={k ? 16 : -6}>{part}</tspan>) : shown}
            </text>
            {hops && i < stones.length - 1 && i === crabAt && (
              <g>
                <path d={`M${x + W / 2 - 6} 2 Q${x + W} -34 ${x + W + W / 2 - 18} 2`} stroke={ORANGE} strokeWidth={3} fill="none" markerEnd="url(#c-arrow)" />
                <text x={x + W - 6} y={-30} textAnchor="middle" className="c-small" fill={ORANGE}>
                  {hops}
                </text>
              </g>
            )}
          </g>
        );
      })}
      {crabAt !== undefined && <Mini id="coco" x={8 + crabAt * W + (W - 12) / 2} y={14} h={hops ? 34 : 46} />}
      <defs>
        <marker id="c-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill={ORANGE} />
        </marker>
      </defs>
    </svg>
  );
}

const splitWord = (w: string) => {
  const at = w.indexOf('-');
  return at > 0 ? [w.slice(0, at + 1), w.slice(at + 1)] : [w];
};

// ───────────── Bun Bakery tray ─────────────

export function BunTray({ rows, cols, countRows = 0, plates }: Of<'array'>) {
  const S = 44;
  const width = cols * S + 24 + (countRows || plates ? 56 : 0);
  const height = rows * (S + (plates ? 14 : 0)) + 24;
  return (
    <svg className="c-svg c-tray" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${rows} rows of ${cols} buns`} style={{ maxWidth: Math.min(460, width * 1.3) }}>
      {!plates && <rect x={2} y={2} width={cols * S + 20} height={height - 4} rx={14} fill="#e8a25a" stroke={INK} strokeWidth={3} />}
      {Array.from({ length: rows }, (_, r) => {
        const y = 12 + r * (S + (plates ? 14 : 0));
        return (
          <g key={r} className={r < countRows ? 'c-row-lit' : ''}>
            {plates && <ellipse cx={12 + (cols * S) / 2} cy={y + S / 2 + 4} rx={(cols * S) / 2 + 10} ry={S / 2 + 4} fill="#fff" stroke={INK} strokeWidth={2.5} />}
            {Array.from({ length: cols }, (_, c) => (
              <g key={c}>
                <circle cx={12 + c * S + S / 2} cy={y + S / 2} r={S / 2 - 5} fill="#f7c27a" stroke={INK} strokeWidth={2.5} />
                <path d={`M${12 + c * S + S / 2 - 8} ${y + S / 2 - 4} Q${12 + c * S + S / 2} ${y + S / 2 - 12} ${12 + c * S + S / 2 + 8} ${y + S / 2 - 4}`} stroke="#b9773f" strokeWidth="2.5" fill="none" strokeLinecap="round" />
              </g>
            ))}
            {r < countRows && (
              <text x={cols * S + 30} y={y + S / 2 + 8} className="c-big c-count" style={{ animationDelay: `${r * 350}ms` }}>
                {(r + 1) * cols}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

// ───────────── Number sentences ─────────────

export function Sentence({ parts, fill, then }: Of<'sentence'>) {
  const row = (ps: string[], key: string, small = false) => (
    <div key={key} className={`c-sentence${small ? ' small' : ''}`}>
      {ps.map((p, i) => {
        const sign = ['+', '−', '-', '=', '×', '÷'].includes(p);
        const gap = p === '?';
        return (
          <span key={i} className={`c-box${sign ? ' sign' : ''}${gap ? (fill ? ' filled' : ' gap') : ''}`}>
            {gap && fill ? fill : p}
          </span>
        );
      })}
    </div>
  );
  return (
    <div className="c-sentences" role="img" aria-label={parts.join(' ')}>
      {row(parts, 'a')}
      {then && row(then, 'b', true)}
    </div>
  );
}

// ───────────── Castle Treasury column sums ─────────────

export function Column({ top, bottom, op, shown = 0, highlight, note }: Of<'column'>) {
  const result = op === '+' ? top + bottom : top - bottom;
  const digits = (n: number) => String(n).padStart(3, ' ').split('');
  const places = ['hundreds', 'tens', 'ones'] as const;
  const rDigits = digits(result);
  return (
    <div className="c-column-wrap">
      <table className="c-column" aria-label={`${top} ${op === '+' ? 'add' : 'take away'} ${bottom}`}>
        <thead>
          <tr>
            <th />
            {['H', 'T', 'O'].map((h, i) => (
              <th key={h} className={highlight === places[i] ? 'lit' : ''}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <td />
            {digits(top).map((d, i) => (
              <td key={i} className={highlight === places[i] ? 'lit' : ''}>
                {d}
              </td>
            ))}
          </tr>
          <tr>
            <td className="op">{op === '+' ? '+' : '−'}</td>
            {digits(bottom).map((d, i) => (
              <td key={i} className={highlight === places[i] ? 'lit' : ''}>
                {d}
              </td>
            ))}
          </tr>
          <tr className="answer-row">
            <td />
            {rDigits.map((d, i) => (
              <td key={i} className={`${i >= 3 - shown ? 'done' : 'gap'}${highlight === places[i] ? ' lit' : ''}`}>
                {i >= 3 - shown ? d : '?'}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      {note && <span className="c-note">{note}</span>}
    </div>
  );
}

// ───────────── Ember's split lava rocks ─────────────

export function SplitBar({ tens, ones, by, showParts }: Of<'splitBar'>) {
  const U = 9; // width of one unit
  const H = Math.min(22, Math.floor(110 / by)); // height of one row: big tables stay a sensible size
  const tw = tens * 10 * U;
  const ow = ones * U;
  const h = by * H;
  const width = tw + ow + 36;
  return (
    <svg className="c-svg c-split" viewBox={`-30 -30 ${width + 60} ${h + (showParts ? 112 : 50)}`} role="img" aria-label={`${tens * 10 + ones} times ${by}, split into tens and ones`}>
      <text x={tw / 2} y={-10} textAnchor="middle" className="c-small">
        {tens * 10}
      </text>
      <text x={tw + 18 + ow / 2} y={-10} textAnchor="middle" className="c-small">
        {ones}
      </text>
      <text x={-12} y={h / 2 + 7} textAnchor="middle" className="c-small">
        {by}
      </text>
      <rect x={0} y={0} width={tw} height={h} rx={6} fill="#ff8a4c" stroke={INK} strokeWidth={3} />
      {Array.from({ length: tens * 10 - 1 }, (_, i) => (
        <line key={i} x1={(i + 1) * U} y1={0} x2={(i + 1) * U} y2={h} stroke={INK} strokeOpacity={(i + 1) % 10 === 0 ? 0.7 : 0.18} strokeWidth={(i + 1) % 10 === 0 ? 2.5 : 1} />
      ))}
      <rect x={tw + 18} y={0} width={ow} height={h} rx={5} fill={YELLOW} stroke={INK} strokeWidth={3} />
      {Array.from({ length: ones - 1 }, (_, i) => (
        <line key={i} x1={tw + 18 + (i + 1) * U} y1={0} x2={tw + 18 + (i + 1) * U} y2={h} stroke={INK} strokeOpacity={0.2} />
      ))}
      {Array.from({ length: by - 1 }, (_, i) => (
        <g key={i} stroke={INK} strokeOpacity={0.25}>
          <line x1={0} y1={(i + 1) * H} x2={tw} y2={(i + 1) * H} />
          <line x1={tw + 18} y1={(i + 1) * H} x2={tw + 18 + ow} y2={(i + 1) * H} />
        </g>
      ))}
      {showParts && (
        <g>
          <rect x={tw / 2 - 56} y={h + 8} width={112} height={30} rx={15} fill="#fff" stroke={INK} strokeWidth={2.5} />
          <text x={tw / 2} y={h + 29} textAnchor="middle" className="c-small">
            {tens * 10} × {by} = {tens * 10 * by}
          </text>
          {/* The ones label sits lower when the bars are narrow, so the two never overlap. */}
          <rect x={tw + 18 + ow / 2 - 48} y={h + (tw < 200 ? 46 : 8)} width={96} height={30} rx={15} fill="#fff" stroke={INK} strokeWidth={2.5} />
          <text x={tw + 18 + ow / 2} y={h + (tw < 200 ? 67 : 29)} textAnchor="middle" className="c-small">
            {ones} × {by} = {ones * by}
          </text>
        </g>
      )}
    </svg>
  );
}

// ───────────── River of Tenths ─────────────

export function FractionLine({ parts, at, countTo = 0 }: Of<'fractionLine'>) {
  const W = 480;
  const step = W / parts;
  return (
    <svg className="c-svg c-river" viewBox="-24 -60 528 130" role="img" aria-label={`A line from 0 to 1 in ${parts} equal parts`}>
      <rect x={-14} y={-6} width={W + 28} height={14} rx={7} fill="#cde9f3" />
      <line x1={0} y1={0} x2={W} y2={0} stroke={INK} strokeWidth={3} />
      {Array.from({ length: parts + 1 }, (_, i) => (
        <g key={i}>
          <line x1={i * step} y1={-10} x2={i * step} y2={i === 0 || i === parts ? 14 : 10} stroke={INK} strokeWidth={i === 0 || i === parts ? 3 : 2} />
          {(i === 0 || i === parts) && (
            <text x={i * step} y={40} textAnchor="middle" className="c-big">
              {i === 0 ? 0 : 1}
            </text>
          )}
          {i > 0 && i < parts && i <= countTo && (
            <text x={i * step} y={36} textAnchor="middle" className="c-tiny c-count" style={{ animationDelay: `${i * 160}ms` }}>
              {i}/{parts}
            </text>
          )}
        </g>
      ))}
      {at !== undefined && (
        <g transform={`translate(${at * step} -4)`}>
          <rect x={-18} y={-12} width={36} height={12} rx={4} fill="#b9773f" stroke={INK} strokeWidth={2.5} />
          <line x1={0} y1={-12} x2={0} y2={-46} stroke={INK} strokeWidth={2.5} />
          <path d="M1 -46 L22 -38 L1 -30 Z" fill="#ef5b4c" stroke={INK} strokeWidth={2} />
        </g>
      )}
    </svg>
  );
}

// ───────────── Jungle Builder pens ─────────────

export function Pen({ width, height, unit, walked = 0 }: Of<'pen'>) {
  const scale = Math.min(300 / width, 170 / height, 32);
  const w = width * scale;
  const h = height * scale;
  const sides: [number, number, number, number][] = [
    [0, 0, w, 0],
    [w, 0, w, h],
    [w, h, 0, h],
    [0, h, 0, 0],
  ];
  const lens = [width, height, width, height];
  const running = lens.slice(0, walked).reduce((s, x) => s + x, 0);
  return (
    <svg className="c-svg c-pen" viewBox={`-60 -40 ${w + 120} ${h + 80}`} role="img" aria-label={`A pen ${width} ${unit} by ${height} ${unit}`}>
      <rect x={0} y={0} width={w} height={h} fill="#c9ecb4" />
      {sides.map(([x1, y1, x2, y2], i) => (
        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={i < walked ? ORANGE : INK} strokeWidth={i < walked ? 6 : 4} strokeDasharray={i < walked ? undefined : '10 7'} />
      ))}
      <text x={w / 2} y={-12} textAnchor="middle" className="c-small">{`${width} ${unit}`}</text>
      <text x={w / 2} y={h + 28} textAnchor="middle" className="c-small">{`${width} ${unit}`}</text>
      <text x={-10} y={h / 2 + 6} textAnchor="end" className="c-small">{`${height} ${unit}`}</text>
      <text x={w + 10} y={h / 2 + 6} className="c-small">{`${height} ${unit}`}</text>
      {walked > 0 && (
        <text x={w / 2} y={h / 2 + 8} textAnchor="middle" className="c-big" fill={ORANGE}>
          {running} {unit}
        </text>
      )}
    </svg>
  );
}

// ───────────── Pip's icebergs ─────────────

export function Compare({ left, right, sign }: Of<'compare'>) {
  const berg = (x: number, n: number | null) => (
    <g transform={`translate(${x} 0)`}>
      <path d="M0 96 L18 36 L40 20 L66 30 L86 60 L100 96 Z" fill="#e8f6ff" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <text x={50} y={78} textAnchor="middle" className="c-big" fill={n === null ? 'var(--ink-quiet)' : INK}>
        {n === null ? '?' : n}
      </text>
    </g>
  );
  return (
    <svg className="c-svg c-compare" viewBox="-10 -10 340 130" role="img" aria-label={`${left} ${sign ?? 'and'} ${right ?? 'a missing number'}`}>
      <rect x={-10} y={92} width={340} height={20} fill="#cde9f3" />
      {berg(0, left)}
      {berg(220, right)}
      {sign && (
        <g>
          <circle cx={160} cy={60} r={28} fill={YELLOW} stroke={INK} strokeWidth={3} />
          <text x={160} y={72} textAnchor="middle" className="c-sign">
            {sign}
          </text>
        </g>
      )}
      <Mini id="pip" x={160} y={30} h={38} />
    </svg>
  );
}

// ───────────── Signs and displays ─────────────

export function Sign({ text, style }: Of<'sign'>) {
  return (
    <div className={`c-display ${style}${text.length > 8 ? ' long' : ''}`} role="img" aria-label={text}>
      {text}
    </div>
  );
}
