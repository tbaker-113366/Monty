import type { Visual } from '../lib/content/types';
import './visuals.css';

const COLOURS = { blue: 'var(--monty-blue)', orange: 'var(--horn-orange)' };

export function VisualModel({ visual }: { visual: Visual }) {
  switch (visual.kind) {
    case 'tenFrames':
      return (
        <div className="vis-row">
          {visual.groups.map((g, i) => (
            <TenFrame key={i} count={g.count} colour={COLOURS[g.colour]} />
          ))}
        </div>
      );
    case 'counters':
      return <Counters count={visual.count} />;
    case 'baseTen':
      return <BaseTen hundreds={visual.hundreds} tens={visual.tens} ones={visual.ones} />;
    case 'numberLine':
      return <NumberLine {...visual} />;
    default:
      return null;
  }
}

export function TenFrame({ count, colour }: { count: number; colour: string }) {
  return (
    <div className="ten-frame" role="img" aria-label={`Ten frame with ${count} counters`}>
      {Array.from({ length: 10 }, (_, i) => (
        <span key={i} className="cell">
          {i < count && <span className="counter" style={{ background: colour, animationDelay: `${i * 40}ms` }} />}
        </span>
      ))}
    </div>
  );
}

/** Counters in rows of five, the way teachers lay them out for counting. */
export function Counters({ count }: { count: number }) {
  return (
    <div className="counters" role="img" aria-label={`${count} counters`}>
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="counter" style={{ background: i < 5 ? 'var(--monty-blue)' : 'var(--horn-orange)', animationDelay: `${i * 50}ms` }} />
      ))}
    </div>
  );
}

export function BaseTen({ hundreds, tens, ones }: { hundreds: number; tens: number; ones: number }) {
  return (
    <div className="base-ten" role="img" aria-label="Base ten blocks">
      {hundreds > 0 && (
        <div className="bt-group">
          {Array.from({ length: hundreds }, (_, i) => (
            <span key={i} className="bt-hundred" />
          ))}
        </div>
      )}
      {tens > 0 && (
        <div className="bt-group">
          {Array.from({ length: tens }, (_, i) => (
            <span key={i} className="bt-ten" />
          ))}
        </div>
      )}
      {ones > 0 && (
        <div className="bt-group bt-ones">
          {Array.from({ length: ones }, (_, i) => (
            <span key={i} className="bt-one" />
          ))}
        </div>
      )}
    </div>
  );
}

export function NumberLine({ from, to, step, marked, hidden }: { from: number; to: number; step: number; marked?: number; hidden?: number }) {
  const ticks: number[] = [];
  for (let n = from; n <= to; n += step) ticks.push(n);
  const width = 600;
  const pad = 30;
  const x = (n: number) => pad + ((n - from) / (to - from)) * (width - pad * 2);
  return (
    <svg className="number-line" viewBox={`0 0 ${width} 110`} role="img" aria-label={`Number line from ${from} to ${to}`}>
      <line x1={pad - 14} y1="50" x2={width - pad + 14} y2="50" stroke="var(--ink)" strokeWidth="4" strokeLinecap="round" />
      {ticks.map((n) => (
        <g key={n}>
          <line x1={x(n)} y1="38" x2={x(n)} y2="62" stroke="var(--ink)" strokeWidth="3.5" strokeLinecap="round" />
          {n !== hidden && (
            <text x={x(n)} y="96" textAnchor="middle" fontFamily="var(--font-display)" fontWeight="600" fontSize={ticks.length > 9 ? 20 : 24} fill="var(--ink)">
              {n}
            </text>
          )}
        </g>
      ))}
      {marked !== undefined && marked >= from && marked <= to && (
        <circle cx={x(marked)} cy="50" r="13" fill="var(--horn-orange)" stroke="var(--ink)" strokeWidth="3" />
      )}
    </svg>
  );
}
