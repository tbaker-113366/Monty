import type { Frame, Place, Visual } from '../lib/content/types';
import { Arrow, BlockGraph, Heights, LineUp, Pattern, Pictogram, Ruler, Shape, Tally } from './WorldVisuals';
import { BunTray, Column, Compare, FractionLine, Pen, Sentence, Sign, SplitBar, Stones } from './CrewVisuals';
import './visuals.css';

const COLOURS = { blue: 'var(--monty-blue)', orange: 'var(--horn-orange)' };

/**
 * Draws a question's picture. `choices` feeds the place-value chart, which
 * compares the answer tiles themselves.
 */
export function VisualModel({ visual, choices = [] }: { visual: Visual; choices?: number[] }) {
  return (
    <div className="vis">
      <VisualBody visual={visual} choices={choices} />
      {visual.caption && <p className="vis-caption">{visual.caption}</p>}
    </div>
  );
}

function VisualBody({ visual, choices }: { visual: Visual; choices: number[] }) {
  switch (visual.kind) {
    case 'tenFrames':
      return (
        <div className="vis-row">
          {visual.frames.map((f, i) => (
            <TenFrame key={i} frame={f} />
          ))}
        </div>
      );
    case 'counters':
      return <Counters count={visual.count} countAlong={visual.countAlong} numberedUpTo={visual.numberedUpTo ?? 0} />;
    case 'baseTen':
      return <BaseTen {...visual} />;
    case 'numberLine':
      return <NumberLine {...visual} />;
    case 'placeValue':
      return <PlaceValue numbers={visual.numbers.length ? visual.numbers : choices} highlight={visual.highlight} best={visual.best} />;
    case 'groups':
      return <Groups {...visual} />;
    case 'fractionShape':
      return <FractionShape {...visual} />;
    case 'coins':
      return <Coins coins={visual.coins} countOn={visual.countOn} />;
    case 'clock':
      return <Clock {...visual} />;
    case 'ruler':
      return <Ruler {...visual} />;
    case 'heights':
      return <Heights {...visual} />;
    case 'tally':
      return <Tally {...visual} />;
    case 'pictogram':
      return <Pictogram {...visual} />;
    case 'blockGraph':
      return <BlockGraph {...visual} />;
    case 'pattern':
      return <Pattern {...visual} />;
    case 'shape':
      return <Shape {...visual} />;
    case 'arrow':
      return <Arrow {...visual} />;
    case 'line-up':
      return <LineUp {...visual} />;
    case 'stones':
      return <Stones {...visual} />;
    case 'array':
      return <BunTray {...visual} />;
    case 'sentence':
      return <Sentence {...visual} />;
    case 'column':
      return <Column {...visual} />;
    case 'splitBar':
      return <SplitBar {...visual} />;
    case 'fractionLine':
      return <FractionLine {...visual} />;
    case 'pen':
      return <Pen {...visual} />;
    case 'compare':
      return <Compare {...visual} />;
    case 'sign':
      return <Sign {...visual} />;
    default:
      return null;
  }
}

/** Ten frame from a simple count, for places outside the game (marketing page). */
export function SimpleTenFrame({ count, colour }: { count: number; colour: 'blue' | 'orange' }) {
  const cells = Array.from({ length: 10 }, (_, i) => (i < count ? { colour } : {}));
  return <TenFrame frame={{ cells }} />;
}

export function TenFrame({ frame }: { frame: Frame }) {
  const count = frame.cells.filter((c) => c.colour && !c.faded).length;
  let ghostOrder = 0;
  return (
    <figure className="frame-wrap">
      <div className="ten-frame" role="img" aria-label={`Ten frame with ${count} counters`}>
        {frame.cells.map((c, i) => {
          const delay = c.ghost ? 250 + ghostOrder++ * 220 : i * 40;
          return (
            <span key={i} className={`cell${c.pulse ? ' pulse' : ''}`}>
              {c.colour && (
                <span
                  className={`counter${c.ghost ? ' ghost' : ''}${c.faded ? ' faded' : ''}`}
                  style={{ background: COLOURS[c.colour], animationDelay: `${delay}ms` }}
                >
                  {c.label && <span className="cell-label">{c.label}</span>}
                </span>
              )}
              {!c.colour && c.label && <span className="cell-label on-empty">{c.label}</span>}
            </span>
          );
        })}
      </div>
      {frame.label && <figcaption className="frame-label">{frame.label}</figcaption>}
    </figure>
  );
}

/** Counters in rows of five, the way teachers lay them out for counting. */
export function Counters({ count, countAlong, numberedUpTo = 0 }: { count: number; countAlong?: boolean; numberedUpTo?: number }) {
  return (
    <div className="counters" role="img" aria-label={`${count} counters`}>
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className={`counter${countAlong ? ' count-along' : ''}`}
          style={{
            background: i < 5 ? 'var(--monty-blue)' : 'var(--horn-orange)',
            animationDelay: countAlong ? `${300 + i * 600}ms` : `${i * 50}ms`,
          }}
        >
          {i < numberedUpTo && (
            <span className="cell-label" style={{ animationDelay: `${i * 450}ms` }}>
              {i + 1}
            </span>
          )}
        </span>
      ))}
    </div>
  );
}

type BaseTenProps = {
  hundreds: number;
  tens: number;
  ones: number;
  highlight?: Place;
  countOn?: Place[];
  change?: { place: 'hundreds' | 'tens'; by: 1 | -1 };
};

export function BaseTen({ hundreds, tens, ones, highlight, countOn = [], change }: BaseTenProps) {
  const groups: { place: Place; count: number; size: number }[] = [
    { place: 'hundreds', count: hundreds, size: 100 },
    { place: 'tens', count: tens, size: 10 },
    { place: 'ones', count: ones, size: 1 },
  ];
  let running = 0;
  let labelOrder = 0;
  return (
    <div className="base-ten" role="img" aria-label="Base ten blocks">
      {groups.map(({ place, count, size }) => {
        const adding = change?.place === place && change.by === 1;
        const removing = change?.place === place && change.by === -1;
        if (count === 0 && !adding) return null;
        const dim = highlight && highlight !== place;
        const counted = countOn.includes(place);
        const pieces = Array.from({ length: count }, (_, i) => {
          const isRemoved = removing && i === count - 1;
          if (counted) running += size;
          const label = counted ? running : null;
          const delay = counted ? labelOrder++ * 350 : 0;
          return (
            <span key={i} className="bt-piece">
              <span className={`bt-${place}${isRemoved ? ' bt-removed' : ''}`} />
              {label !== null && (
                <span className="bt-label" style={{ animationDelay: `${delay}ms` }}>
                  {label}
                </span>
              )}
            </span>
          );
        });
        if (!counted) running += count * size;
        return (
          <div key={place} className={`bt-group bt-group-${place}${dim ? ' dim' : ''}${highlight === place ? ' lit' : ''}`}>
            {pieces}
            {adding && (
              <span className="bt-piece">
                <span className={`bt-${place} bt-added`} />
                <span className="bt-label bt-plus">+1</span>
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

type NumberLineProps = {
  from: number;
  to: number;
  step: number;
  marked?: number;
  hidden?: number;
  jumps?: { from: number; to: number; label?: string }[];
  landing?: number;
};

export function NumberLine({ from, to, step, marked, hidden, jumps = [], landing }: NumberLineProps) {
  const ticks: number[] = [];
  for (let n = from; n <= to; n += step) ticks.push(n);
  const width = 640;
  const pad = 32;
  const y = 110;
  const x = (n: number) => pad + ((n - from) / (to - from)) * (width - pad * 2);
  return (
    <svg className="number-line" viewBox={`0 0 ${width} 170`} role="img" aria-label={`Number line from ${from} to ${to}`}>
      <defs>
        <marker id="nl-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="var(--monty-blue)" />
        </marker>
      </defs>
      <line x1={pad - 14} y1={y} x2={width - pad + 14} y2={y} stroke="var(--ink)" strokeWidth="4" strokeLinecap="round" />
      {ticks.map((n) => (
        <g key={n}>
          <line x1={x(n)} y1={y - 12} x2={x(n)} y2={y + 12} stroke="var(--ink)" strokeWidth="3.5" strokeLinecap="round" />
          {n !== hidden && (
            <text x={x(n)} y={y + 46} textAnchor="middle" fontFamily="var(--font-display)" fontWeight="600" fontSize={ticks.length > 9 ? 20 : 24} fill="var(--ink)">
              {n}
            </text>
          )}
        </g>
      ))}
      {jumps.map((j, i) => {
        const x1 = x(j.from);
        const x2 = x(j.to);
        const h = Math.min(70, 26 + Math.abs(x2 - x1) * 0.35);
        const mid = (x1 + x2) / 2;
        return (
          <g key={i} className="nl-jump" style={{ animationDelay: `${i * 600}ms` }}>
            <path
              d={`M ${x1} ${y - 6} Q ${mid} ${y - 6 - h * 2} ${x2} ${y - 6}`}
              fill="none"
              stroke="var(--monty-blue)"
              strokeWidth="4"
              strokeLinecap="round"
              markerEnd="url(#nl-arrow)"
              pathLength={1}
              className="nl-arc"
              style={{ animationDelay: `${i * 600}ms` }}
            />
            {j.label && (
              <text x={mid} y={y - 14 - h} textAnchor="middle" fontFamily="var(--font-display)" fontWeight="700" fontSize="20" fill="var(--monty-blue-dark)">
                {j.label}
              </text>
            )}
          </g>
        );
      })}
      {marked !== undefined && marked >= from && marked <= to && (
        <circle cx={x(marked)} cy={y} r="13" fill="var(--horn-orange)" stroke="var(--ink)" strokeWidth="3" />
      )}
      {landing !== undefined && (
        <circle className="nl-landing" cx={x(landing)} cy={y} r="14" fill="var(--correct-green)" stroke="var(--ink)" strokeWidth="3" style={{ animationDelay: `${jumps.length * 600}ms` }} />
      )}
    </svg>
  );
}

/** Each number split into a tens card and a ones card, to compare tens first. */
export function PlaceValue({ numbers, highlight, best }: { numbers: number[]; highlight: 'tens' | 'both'; best?: number }) {
  return (
    <div className="pv">
      <div className="pv-head">
        <span className="pv-t">Tens</span>
        <span className="pv-o">Ones</span>
      </div>
      {numbers.map((n) => (
        <div key={n} className={`pv-row${best === n ? ' best' : ''}`}>
          <span className="pv-t">{Math.floor(n / 10)}</span>
          <span className={`pv-o${highlight === 'tens' ? ' dim' : ''}`}>{n % 10}</span>
        </div>
      ))}
    </div>
  );
}

/** Equal groups in circles, with running totals when counting in steps. */
export function Groups({ groups, size, countOn = 0, highlightGroup }: { groups: number; size: number; countOn?: number; highlightGroup?: number }) {
  return (
    <div className="groups" role="img" aria-label={`${groups} groups of ${size}`}>
      {Array.from({ length: groups }, (_, g) => (
        <div key={g} className={`group${highlightGroup === undefined ? '' : highlightGroup === g ? ' lit' : ' dim'}`}>
          <div className={`group-dots${size > 6 ? ' many' : ''}`}>
            {Array.from({ length: size }, (_, i) => (
              <span key={i} className="dot" style={{ animationDelay: `${g * 120 + i * 30}ms` }} />
            ))}
          </div>
          <span className={`group-total${g < countOn ? '' : ' blank'}`} style={{ animationDelay: `${300 + g * 500}ms` }}>
            {g < countOn ? (g + 1) * size : ''}
          </span>
        </div>
      ))}
    </div>
  );
}

/** A bar or circle cut into equal parts, some shaded. */
export function FractionShape({ shape, parts, shaded, countParts }: { shape: 'bar' | 'circle'; parts: number; shaded: number; countParts?: boolean }) {
  const label = `${shape === 'bar' ? 'Bar' : 'Circle'} in ${parts} equal parts, ${shaded} shaded`;
  const fill = (i: number) => (i < shaded ? 'var(--monty-blue)' : 'var(--white)');
  const text = (i: number, x: number, y: number) =>
    countParts && (
      <text key={`t${i}`} x={x} y={y} textAnchor="middle" dominantBaseline="central" className="frac-num" style={{ animationDelay: `${i * 400}ms` }} fill={i < shaded ? '#fff' : 'var(--ink)'}>
        {i + 1}
      </text>
    );
  if (shape === 'bar') {
    const w = 480 / parts;
    return (
      <svg className="fraction-shape" viewBox="0 0 500 120" role="img" aria-label={label}>
        {Array.from({ length: parts }, (_, i) => (
          <g key={i}>
            <rect x={10 + i * w} y={10} width={w} height={100} fill={fill(i)} stroke="var(--ink)" strokeWidth="4" />
            {text(i, 10 + i * w + w / 2, 60)}
          </g>
        ))}
      </svg>
    );
  }
  const r = 100;
  const c = 110;
  const pt = (a: number, rr = r) => [c + rr * Math.sin(a), c - rr * Math.cos(a)];
  return (
    <svg className="fraction-shape circle" viewBox="0 0 220 220" role="img" aria-label={label}>
      {Array.from({ length: parts }, (_, i) => {
        const a0 = (i / parts) * 2 * Math.PI;
        const a1 = ((i + 1) / parts) * 2 * Math.PI;
        const [x0, y0] = pt(a0);
        const [x1, y1] = pt(a1);
        const [tx, ty] = pt((a0 + a1) / 2, r * 0.55);
        const d = parts === 1 ? '' : `M ${c} ${c} L ${x0} ${y0} A ${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1} ${y1} Z`;
        return (
          <g key={i}>
            {parts === 1 ? <circle cx={c} cy={c} r={r} fill={fill(i)} stroke="var(--ink)" strokeWidth="4" /> : <path d={d} fill={fill(i)} stroke="var(--ink)" strokeWidth="4" strokeLinejoin="round" />}
            {text(i, tx, ty)}
          </g>
        );
      })}
    </svg>
  );
}

const COIN_STYLE: Record<number, { r: number; fill: string; label: string }> = {
  1: { r: 26, fill: '#d98c4a', label: '1p' },
  2: { r: 32, fill: '#d98c4a', label: '2p' },
  5: { r: 24, fill: '#cfd5df', label: '5p' },
  10: { r: 33, fill: '#cfd5df', label: '10p' },
  20: { r: 30, fill: '#cfd5df', label: '20p' },
  50: { r: 36, fill: '#cfd5df', label: '50p' },
  100: { r: 33, fill: '#f2c94c', label: '£1' },
  200: { r: 38, fill: '#f2c94c', label: '£2' },
};

/** Coins drawn to size, with running totals when counting on. */
export function Coins({ coins, countOn = 0 }: { coins: number[]; countOn?: number }) {
  const totals = coins.map((_, i) => coins.slice(0, i + 1).reduce((a, b) => a + b, 0));
  return (
    <div className="coins" role="img" aria-label={`Coins: ${coins.map((c) => COIN_STYLE[c]?.label ?? `${c}p`).join(', ')}`}>
      {coins.map((c, i) => {
        const running = totals[i];
        const st = COIN_STYLE[c] ?? { r: 30, fill: '#cfd5df', label: `${c}p` };
        // 20p and 50p are seven-sided.
        const heptagon = c === 20 || c === 50;
        const points = Array.from({ length: 7 }, (_, k) => {
          const a = (k / 7) * 2 * Math.PI;
          return `${40 + st.r * Math.sin(a)},${40 - st.r * Math.cos(a)}`;
        }).join(' ');
        return (
          <div key={i} className="coin-wrap" style={{ animationDelay: `${i * 80}ms` }}>
            <svg viewBox="0 0 80 80" className="coin">
              {heptagon ? (
                <polygon points={points} fill={st.fill} stroke="var(--ink)" strokeWidth="3" strokeLinejoin="round" />
              ) : (
                <circle cx="40" cy="40" r={st.r} fill={st.fill} stroke="var(--ink)" strokeWidth="3" />
              )}
              <text x="40" y="41" textAnchor="middle" dominantBaseline="central" className="coin-label" fontSize={st.r > 28 ? 20 : 16}>
                {st.label}
              </text>
            </svg>
            {countOn > 0 && (
              <span className={`group-total${i < countOn ? '' : ' blank'}`} style={{ animationDelay: `${300 + i * 500}ms` }}>
                {i < countOn ? (running < 100 ? `${running}p` : `£${(running / 100).toFixed(2)}`) : ''}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

type ClockProps = { hour: number; minute: number; highlight?: 'hour' | 'minute'; sweep?: boolean; fiveMinuteLabels?: boolean };

/** An analogue clock face. The minute hand is long and blue, the hour hand short and orange. */
export function Clock({ hour, minute, highlight, sweep, fiveMinuteLabels }: ClockProps) {
  const c = 130;
  const at = (deg: number, r: number) => [c + r * Math.sin((deg * Math.PI) / 180), c - r * Math.cos((deg * Math.PI) / 180)];
  const minDeg = minute * 6;
  const hourDeg = ((hour % 12) + minute / 60) * 30;
  const [mx, my] = at(minDeg, 92);
  const [hx, hy] = at(hourDeg, 58);
  const [sx, sy] = at(minDeg, 104);
  return (
    <svg className="clock" viewBox="0 0 260 260" role="img" aria-label="Clock">
      <circle cx={c} cy={c} r="112" fill="var(--white)" stroke="var(--ink)" strokeWidth="6" />
      {sweep && minute > 0 && (
        <path
          className="clock-sweep"
          d={minute === 60 ? '' : `M ${c} ${c} L ${c} ${c - 104} A 104 104 0 ${minDeg > 180 ? 1 : 0} 1 ${sx} ${sy} Z`}
          fill="var(--monty-blue-soft)"
        />
      )}
      {Array.from({ length: 60 }, (_, i) => {
        const [x1, y1] = at(i * 6, i % 5 ? 104 : 98);
        const [x2, y2] = at(i * 6, 108);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--ink)" strokeWidth={i % 5 ? 1.5 : 3} />;
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const n = i + 1;
        const [x, y] = at(n * 30, 80);
        return (
          <text key={n} x={x} y={y} textAnchor="middle" dominantBaseline="central" className="clock-num">
            {n}
          </text>
        );
      })}
      {fiveMinuteLabels &&
        Array.from({ length: 12 }, (_, i) => {
          const [x, y] = at(i * 30, 124);
          return (
            <text key={i} x={x} y={y} textAnchor="middle" dominantBaseline="central" className="clock-five" style={{ animationDelay: `${i * 250}ms` }}>
              {i * 5}
            </text>
          );
        })}
      <line x1={c} y1={c} x2={hx} y2={hy} stroke="var(--horn-orange)" strokeWidth="11" strokeLinecap="round" className={highlight === 'minute' ? 'hand dim' : highlight === 'hour' ? 'hand lit' : 'hand'} />
      <line x1={c} y1={c} x2={mx} y2={my} stroke="var(--monty-blue)" strokeWidth="7" strokeLinecap="round" className={highlight === 'hour' ? 'hand dim' : highlight === 'minute' ? 'hand lit' : 'hand'} />
      <circle cx={c} cy={c} r="9" fill="var(--ink)" />
    </svg>
  );
}
