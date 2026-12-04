import type { Colour, Frame, FrameCell, Visual } from './types';

/** A ten frame holding `count` counters of one colour, then optional extra cells. */
export function frame(fill: { colour: Colour; count: number }[], opts: { label?: string; emptyPulse?: boolean } = {}): Frame {
  const cells: FrameCell[] = [];
  for (const { colour, count } of fill) for (let i = 0; i < count; i++) cells.push({ colour });
  while (cells.length < 10) cells.push(opts.emptyPulse ? { pulse: true } : {});
  return { cells: cells.slice(0, 10), label: opts.label };
}

/** Fills a frame's empty spaces with ghost counters, numbered 1, 2, 3… when asked. */
export function fillEmpties(f: Frame, colour: Colour, count = 10, numbered = false, start = 1): Frame {
  let n = 0;
  return {
    ...f,
    cells: f.cells.map((c) => {
      if (c.colour || n >= count) return c;
      n += 1;
      return { colour, ghost: true, label: numbered ? String(start + n - 1) : undefined };
    }),
  };
}

/** Labels the counters of one colour 1, 2, 3… (or from `start`). */
export function numberCounters(f: Frame, colour: Colour, start: number, upTo = Infinity): Frame {
  let n = start;
  return {
    ...f,
    cells: f.cells.map((c) => (c.colour === colour && !c.faded && n < start + upTo ? { ...c, label: String(n++) } : c)),
  };
}

/** Fades the first `count` counters of a colour, as if they moved away. */
export function fadeFirst(f: Frame, colour: Colour, count: number): Frame {
  let n = 0;
  return { ...f, cells: f.cells.map((c) => (c.colour === colour && n++ < count ? { ...c, faded: true } : c)) };
}

/** Marks the first empty space and numbers it 1, to start a count. */
export function startCountingEmpties(f: Frame): Frame {
  let done = false;
  return {
    ...f,
    cells: f.cells.map((c) => {
      if (c.colour) return c;
      if (!done) {
        done = true;
        return { pulse: true, label: '1' };
      }
      return { pulse: true };
    }),
  };
}

export const frames = (fs: Frame[], caption?: string): Visual => ({ kind: 'tenFrames', frames: fs, caption });
