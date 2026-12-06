import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { scoreCode, timeCode } from '../lib/content/format';
import type { Card, Interaction, Question } from '../lib/content/types';
import { BaseTen, Clock, VisualModel } from './Visuals';
import './activities.css';

type Phase = 'ask' | 'right' | 'walkthrough';
type Props = { q: Question; phase: Phase; onSubmit: (given: number) => void };

/**
 * The hands-on ways to answer: keypad, sorting, ordering, matching, clock hands and
 * shading. Each one marks itself, gives Game.tsx a number to record (a time, a count,
 * or right × 100 + total), and after a wrong try puts back only the parts that were wrong.
 * In the walkthrough it shows the answer.
 */
export function Activity(props: Props) {
  const i = props.q.interaction!;
  switch (i.kind) {
    case 'keypad':
      return <Keypad {...props} unit={i.unit} />;
    case 'sort':
      return <Sort {...props} i={i} />;
    case 'order':
      return <Order {...props} i={i} />;
    case 'match':
      return <Match {...props} i={i} />;
    case 'setClock':
      return <SetClock {...props} />;
    case 'shade':
      return <Shade {...props} i={i} />;
    case 'build':
      return <Build {...props} i={i} />;
  }
}

/** A card's face: its words, or a small picture. */
function Face({ card }: { card: Card }) {
  if (card.visual) return <div className="card-vis">{<VisualModel visual={card.visual} />}</div>;
  return <span className="card-label">{card.label}</span>;
}

/** Wrong pieces wobble for a moment before they go back. */
function useWobble() {
  const [wobble, setWobble] = useState<number[]>([]);
  const run = (ids: number[], then: () => void) => {
    setWobble(ids);
    setTimeout(() => {
      setWobble([]);
      then();
    }, 700);
  };
  return [wobble, run] as const;
}

function CheckButton({ ready, onClick, label = 'Check my answer' }: { ready: boolean; onClick: () => void; label?: string }) {
  return (
    <button className="btn btn-primary act-check" disabled={!ready} onClick={onClick}>
      {label}
    </button>
  );
}

// ───────────── Keypad ─────────────

function Keypad({ q, phase, onSubmit, unit }: Props & { unit?: string }) {
  const [text, setText] = useState('');
  const shown = phase === 'walkthrough' ? String(q.answer) : text;
  const press = (k: string) => {
    if (phase !== 'ask') return;
    if (k === 'del') return setText((t) => t.slice(0, -1));
    setText((t) => (t.length >= 4 ? t : (t + k).replace(/^0+(?=\d)/, '')));
  };
  const done = () => {
    if (!text || phase !== 'ask') return;
    const n = Number(text);
    onSubmit(n);
    if (n !== q.answer) setTimeout(() => setText(''), 700);
  };
  return (
    <div className="keypad-wrap">
      <div className={`keypad-box${phase === 'right' ? ' right' : phase === 'walkthrough' ? ' reveal' : ''}`} aria-live="polite" aria-label={`Your answer: ${shown || 'empty'}`}>
        {shown || <span className="keypad-placeholder">?</span>}
        {unit && <small>{unit}</small>}
      </div>
      <div className="keypad" role="group" aria-label="Number keys">
        {['7', '8', '9', '4', '5', '6', '1', '2', '3', 'del', '0'].map((k) => (
          <button key={k} className={k === 'del' ? 'del' : ''} onClick={() => press(k)} disabled={phase !== 'ask'} aria-label={k === 'del' ? 'Delete' : k}>
            {k === 'del' ? '⌫' : k}
          </button>
        ))}
        <button className="ok" onClick={done} disabled={phase !== 'ask' || !text} aria-label="Done">
          ✓
        </button>
      </div>
    </div>
  );
}

// ───────────── Sort into two boxes ─────────────

function Sort({ phase, onSubmit, i }: Props & { i: Extract<Interaction, { kind: 'sort' }> }) {
  const [placed, setPlaced] = useState<(0 | 1 | null)[]>(() => i.items.map(() => null));
  const [picked, setPicked] = useState<number | null>(null);
  const [wobble, runWobble] = useWobble();
  const where = phase === 'walkthrough' ? i.items.map((it) => it.bin) : placed;
  const live = phase === 'ask' && wobble.length === 0;

  const put = (bin: 0 | 1) => {
    if (!live || picked === null) return;
    setPlaced((p) => p.map((b, k) => (k === picked ? bin : b)));
    setPicked(null);
  };
  const check = () => {
    const wrong = i.items.map((it, k) => (placed[k] === it.bin ? -1 : k)).filter((k) => k >= 0);
    onSubmit(scoreCode(i.items.length - wrong.length, i.items.length));
    if (wrong.length) runWobble(wrong, () => setPlaced((p) => p.map((b, k) => (wrong.includes(k) ? null : b))));
  };
  const card = (k: number) => (
    <button
      key={k}
      className={`act-card${picked === k ? ' picked' : ''}${wobble.includes(k) ? ' wobble' : ''}${phase === 'right' || (phase === 'walkthrough' && where[k] !== null) ? ' good' : ''}`}
      disabled={!live}
      aria-pressed={picked === k}
      onClick={() => setPicked(picked === k ? null : k)}
    >
      <Face card={i.items[k]} />
    </button>
  );
  return (
    <div className="act">
      <div className="act-pool" aria-label="Cards to sort">
        {i.items.map((_, k) => (where[k] === null ? card(k) : <span key={k} className="act-gap" />))}
      </div>
      <div className="sort-bins">
        {i.bins.map((name, b) => (
          <div key={name} className={`sort-bin${picked !== null ? ' ready' : ''}`} role="button" tabIndex={0} aria-label={`Put it in ${name}`} onClick={() => put(b as 0 | 1)} onKeyDown={(e) => e.key === 'Enter' && put(b as 0 | 1)}>
            <h3>{name}</h3>
            <div className="sort-bin-cards">{i.items.map((_, k) => (where[k] === b ? card(k) : null))}</div>
          </div>
        ))}
      </div>
      {phase === 'ask' && <CheckButton ready={placed.every((b) => b !== null) && live} onClick={check} />}
    </div>
  );
}

// ───────────── Put in order ─────────────

function Order({ phase, onSubmit, i }: Props & { i: Extract<Interaction, { kind: 'order' }> }) {
  const sorted = i.items.map((_, k) => k).sort((a, b) => (i.largestFirst ? i.items[b].value - i.items[a].value : i.items[a].value - i.items[b].value));
  const [seq, setSeq] = useState<number[]>([]);
  const [wobble, runWobble] = useWobble();
  const shown = phase === 'walkthrough' ? sorted : seq;
  const live = phase === 'ask' && wobble.length === 0;
  const check = () => {
    const right = seq.filter((k, pos) => i.items[k].value === i.items[sorted[pos]].value).length;
    onSubmit(scoreCode(right, i.items.length));
    const firstWrong = seq.findIndex((k, pos) => i.items[k].value !== i.items[sorted[pos]].value);
    if (firstWrong >= 0) runWobble(seq.slice(firstWrong), () => setSeq((s) => s.slice(0, firstWrong)));
  };
  return (
    <div className="act">
      <div className="act-pool" aria-label="Cards to put in order">
        {i.items.map((it, k) =>
          shown.includes(k) ? (
            <span key={k} className="act-gap" />
          ) : (
            <button key={k} className="act-card" disabled={!live} onClick={() => setSeq((s) => [...s, k])}>
              <Face card={it} />
            </button>
          ),
        )}
      </div>
      <div className="order-slots">
        <span className="order-end">{i.largestFirst ? 'largest' : 'smallest'}</span>
        {i.items.map((_, pos) => {
          const k = shown[pos];
          return k === undefined ? (
            <span key={pos} className="order-slot">
              {pos + 1}
            </span>
          ) : (
            <button
              key={pos}
              className={`act-card${wobble.includes(k) ? ' wobble' : ''}${phase !== 'ask' ? ' good' : ''}`}
              disabled={!live}
              aria-label={`Take back ${i.items[k].label ?? 'card'}`}
              onClick={() => setSeq((s) => s.filter((x) => x !== k))}
            >
              <Face card={i.items[k]} />
            </button>
          );
        })}
        <span className="order-end">{i.largestFirst ? 'smallest' : 'largest'}</span>
      </div>
      {phase === 'ask' && <CheckButton ready={seq.length === i.items.length && live} onClick={check} />}
    </div>
  );
}

// ───────────── Match pairs ─────────────

const PAIR_COLOURS = ['#4b57e3', '#f28c28', '#2bb673', '#d6457a'];

function Match({ phase, onSubmit, i }: Props & { i: Extract<Interaction, { kind: 'match' }> }) {
  const n = i.pairs.length;
  // links[top] = bottom card it is joined to (bottom cards are numbered by their pair).
  const [links, setLinks] = useState<(number | null)[]>(() => i.pairs.map(() => null));
  const [top, setTop] = useState<number | null>(null);
  const [bottom, setBottom] = useState<number | null>(null);
  const [wobble, runWobble] = useWobble();
  const shown = phase === 'walkthrough' ? i.pairs.map((_, k) => k) : links;
  const live = phase === 'ask' && wobble.length === 0;

  const join = (t: number, b: number) => {
    setLinks((l) => l.map((x, k) => (k === t ? b : x === b ? null : x)));
    setTop(null);
    setBottom(null);
  };
  const tapTop = (t: number) => (bottom !== null ? join(t, bottom) : setTop(top === t ? null : t));
  const tapBottom = (b: number) => (top !== null ? join(top, b) : setBottom(bottom === b ? null : b));
  const check = () => {
    const wrong = links.map((b, t) => (b === t ? -1 : t)).filter((t) => t >= 0);
    onSubmit(scoreCode(n - wrong.length, n));
    if (wrong.length) runWobble(wrong, () => setLinks((l) => l.map((b, t) => (wrong.includes(t) ? null : b))));
  };
  const colourOfTop = (t: number) => (shown[t] !== null ? PAIR_COLOURS[t % PAIR_COLOURS.length] : undefined);
  const topOfBottom = (b: number) => shown.findIndex((x) => x === b);
  return (
    <div className="act">
      <div className="match-row">
        {i.pairs.map(([card], t) => (
          <button
            key={t}
            className={`act-card match-card${top === t ? ' picked' : ''}${wobble.includes(t) ? ' wobble' : ''}`}
            style={colourOfTop(t) ? { borderColor: colourOfTop(t), boxShadow: `0 6px 0 ${colourOfTop(t)}` } : undefined}
            disabled={!live}
            aria-pressed={top === t}
            onClick={() => tapTop(t)}
          >
            <Face card={card} />
            {shown[t] !== null && <span className="match-dot" style={{ background: colourOfTop(t) }} />}
          </button>
        ))}
      </div>
      <div className="match-row">
        {i.bottomOrder.map((b) => {
          const t = topOfBottom(b);
          const colour = t >= 0 ? PAIR_COLOURS[t % PAIR_COLOURS.length] : undefined;
          return (
            <button
              key={b}
              className={`act-card match-card${bottom === b ? ' picked' : ''}${t >= 0 && wobble.includes(t) ? ' wobble' : ''}`}
              style={colour ? { borderColor: colour, boxShadow: `0 6px 0 ${colour}` } : undefined}
              disabled={!live}
              aria-pressed={bottom === b}
              onClick={() => tapBottom(b)}
            >
              {t >= 0 && <span className="match-dot top" style={{ background: colour }} />}
              <Face card={i.pairs[b][1]} />
            </button>
          );
        })}
      </div>
      {phase === 'ask' && <CheckButton ready={links.every((b) => b !== null) && live} onClick={check} />}
    </div>
  );
}

// ───────────── Clock hands ─────────────

function SetClock({ q, phase, onSubmit }: Props) {
  const [time, setTime] = useState({ hour: 12, minute: 0 });
  const drag = useRef<'hour' | 'minute' | null>(null);
  const shown = phase === 'walkthrough' ? { hour: Math.floor(q.answer / 100), minute: q.answer % 100 } : time;
  const live = phase === 'ask';

  const angleAt = (e: ReactPointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - (box.left + box.width / 2);
    const y = e.clientY - (box.top + box.height / 2);
    return { deg: ((Math.atan2(x, -y) * 180) / Math.PI + 360) % 360, r: Math.hypot(x, y) / (box.width / 2) };
  };
  const moveTo = (hand: 'hour' | 'minute', deg: number) =>
    setTime((t) => {
      if (hand === 'minute') return { ...t, minute: (Math.round(deg / 30) * 5) % 60 };
      const h = Math.round(deg / 30 - t.minute / 60) % 12;
      return { ...t, hour: h <= 0 ? h + 12 : h };
    });
  const nudge = (hand: 'hour' | 'minute', by: number) =>
    setTime((t) => (hand === 'minute' ? { ...t, minute: (t.minute + by * 5 + 60) % 60 } : { ...t, hour: ((t.hour - 1 + by + 12) % 12) + 1 }));

  return (
    <div className="act">
      <div
        className={`clock-setter${live ? ' live' : ''}${phase === 'right' ? ' good' : ''}`}
        onPointerDown={(e) => {
          if (!live) return;
          const { deg, r } = angleAt(e);
          // Near the rim moves the long hand; nearer the middle moves the short hand.
          drag.current = r > 0.5 ? 'minute' : 'hour';
          e.currentTarget.setPointerCapture(e.pointerId);
          moveTo(drag.current, deg);
        }}
        onPointerMove={(e) => drag.current && moveTo(drag.current, angleAt(e).deg)}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
      >
        <Clock hour={shown.hour} minute={shown.minute} />
      </div>
      <div className="clock-nudges">
        <div>
          <span className="nudge-label hour">Short hand</span>
          <button className="btn btn-soft" disabled={!live} aria-label="Short hand back" onClick={() => nudge('hour', -1)}>
            ◀
          </button>
          <button className="btn btn-soft" disabled={!live} aria-label="Short hand on" onClick={() => nudge('hour', 1)}>
            ▶
          </button>
        </div>
        <div>
          <span className="nudge-label minute">Long hand</span>
          <button className="btn btn-soft" disabled={!live} aria-label="Long hand back" onClick={() => nudge('minute', -1)}>
            ◀
          </button>
          <button className="btn btn-soft" disabled={!live} aria-label="Long hand on" onClick={() => nudge('minute', 1)}>
            ▶
          </button>
        </div>
      </div>
      {phase === 'ask' && <CheckButton ready onClick={() => onSubmit(timeCode(time.hour, time.minute))} />}
    </div>
  );
}

// ───────────── Shade a shape ─────────────

function Shade({ q, phase, onSubmit, i }: Props & { i: Extract<Interaction, { kind: 'shade' }> }) {
  const [on, setOn] = useState<boolean[]>(() => Array.from({ length: i.parts }, () => false));
  const shown = phase === 'walkthrough' ? on.map((_, k) => k < q.answer) : on;
  const live = phase === 'ask';
  const toggle = (k: number) => live && setOn((o) => o.map((x, j) => (j === k ? !x : x)));
  const fill = (k: number) => (shown[k] ? 'var(--monty-blue)' : 'var(--white)');
  const part = (k: number, el: React.ReactNode) => (
    <g
      key={k}
      role="button"
      tabIndex={live ? 0 : -1}
      aria-pressed={shown[k]}
      aria-label={`Part ${k + 1}`}
      className="shade-part"
      onClick={() => toggle(k)}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && toggle(k)}
    >
      {el}
    </g>
  );
  let svg: React.ReactNode;
  if (i.shape === 'bar') {
    const w = 480 / i.parts;
    svg = (
      <svg className="fraction-shape shade" viewBox="0 0 500 140">
        {on.map((_, k) => part(k, <rect x={10 + k * w} y={10} width={w} height={120} fill={fill(k)} stroke="var(--ink)" strokeWidth="4" />))}
      </svg>
    );
  } else {
    const r = 100;
    const c = 110;
    const pt = (a: number) => [c + r * Math.sin(a), c - r * Math.cos(a)];
    svg = (
      <svg className="fraction-shape circle shade" viewBox="0 0 220 220">
        {on.map((_, k) => {
          const a0 = (k / i.parts) * 2 * Math.PI;
          const a1 = ((k + 1) / i.parts) * 2 * Math.PI;
          const [x0, y0] = pt(a0);
          const [x1, y1] = pt(a1);
          return part(k, <path d={`M ${c} ${c} L ${x0} ${y0} A ${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1} ${y1} Z`} fill={fill(k)} stroke="var(--ink)" strokeWidth="4" strokeLinejoin="round" />);
        })}
      </svg>
    );
  }
  const count = on.filter(Boolean).length;
  return (
    <div className="act">
      <div className={`shade-wrap${phase === 'right' ? ' good' : ''}`}>{svg}</div>
      <p className="shade-count">
        {shown.filter(Boolean).length} of {i.parts} shaded
      </p>
      {phase === 'ask' && <CheckButton ready={count > 0} onClick={() => onSubmit(count)} />}
    </div>
  );
}

// ───────────── Build a number: Pip's igloo blocks, Zip's launch dials ─────────────

const PLACE_SIZE = { hundreds: 100, tens: 10, ones: 1 } as const;
const PLACE_HEAD = { hundreds: 'H', tens: 'T', ones: 'O' } as const;

function Build({ q, phase, onSubmit, i }: Props & { i: Extract<Interaction, { kind: 'build' }> }) {
  const split = (n: number) => i.places.map((p) => Math.floor(n / PLACE_SIZE[p]) % 10);
  const [digits, setDigits] = useState<number[]>(() => split(i.start ?? 0));
  const [wobble, run] = useWobble();
  const shown = phase === 'walkthrough' ? split(q.answer) : digits;
  const value = shown.reduce((sum, d, k) => sum + d * PLACE_SIZE[i.places[k]], 0);
  const turn = (k: number, by: 1 | -1) => {
    if (phase !== 'ask') return;
    setDigits((ds) => ds.map((d, j) => (j === k ? (i.style === 'dials' ? (d + by + 10) % 10 : Math.max(0, Math.min(9, d + by))) : d)));
  };
  const check = () => {
    if (phase !== 'ask') return;
    onSubmit(value);
    if (value !== q.answer) run(digits.map((d, k) => (d === split(q.answer)[k] ? -1 : k)).filter((k) => k >= 0), () => {});
  };
  const at = (p: 'hundreds' | 'tens' | 'ones') => {
    const k = i.places.indexOf(p);
    return k < 0 ? 0 : shown[k];
  };

  if (i.style === 'dials') {
    return (
      <div className="build build-dials">
        <div className="dials" role="group" aria-label="Launch code dials">
          {i.places.map((p, k) => (
            <div key={p} className={`dial${wobble.includes(k) ? ' wobble' : ''}`}>
              <span className="dial-head">{PLACE_HEAD[p]}</span>
              <button aria-label={`${p} up`} onClick={() => turn(k, 1)} disabled={phase !== 'ask'}>
                ▲
              </button>
              <span className={`dial-digit${phase === 'right' ? ' right' : phase === 'walkthrough' ? ' reveal' : ''}`} aria-label={`${p}: ${shown[k]}`}>
                {shown[k]}
              </span>
              <button aria-label={`${p} down`} onClick={() => turn(k, -1)} disabled={phase !== 'ask'}>
                ▼
              </button>
            </div>
          ))}
        </div>
        <CheckButton ready={phase === 'ask'} onClick={check} label={i.done ?? 'Check my answer'} />
      </div>
    );
  }

  return (
    <div className="build build-blocks">
      <div className="build-area">
        <div className="build-blocks-pic">
          {value === 0 ? <span className="build-empty">Tap the buttons to build</span> : <BaseTen hundreds={at('hundreds')} tens={at('tens')} ones={at('ones')} />}
        </div>
        <table className={`build-chart${phase === 'right' ? ' right' : phase === 'walkthrough' ? ' reveal' : ''}`} aria-label={`You have built ${value}`}>
          <thead>
            <tr>
              {i.places.map((p) => (
                <th key={p}>{p === 'tens' ? 'Tens' : p === 'ones' ? 'Ones' : 'Hundreds'}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              {i.places.map((p, k) => (
                <td key={p} className={wobble.includes(k) ? 'wobble' : ''}>
                  {shown[k]}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <div className="build-buttons">
        {i.places.map((p, k) => (
          <span key={p} className="build-pair">
            <button className="btn btn-soft" onClick={() => turn(k, 1)} disabled={phase !== 'ask' || digits[k] >= 9}>
              + {p === 'tens' ? 'ten bar' : p === 'ones' ? 'one cube' : 'hundred'}
            </button>
            <button className="btn btn-soft build-minus" aria-label={`Take away a ${p === 'tens' ? 'ten bar' : p === 'ones' ? 'cube' : 'hundred'}`} onClick={() => turn(k, -1)} disabled={phase !== 'ask' || digits[k] <= 0}>
              −
            </button>
          </span>
        ))}
      </div>
      <CheckButton ready={phase === 'ask' && value > 0} onClick={check} label={i.done ?? 'Done'} />
    </div>
  );
}
