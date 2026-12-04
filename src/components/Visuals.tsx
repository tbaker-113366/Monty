import type { Frame, Place, Visual } from '../lib/content/types';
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
