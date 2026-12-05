import type { ReactNode } from 'react';

/** What floats up around Monty for each celebration. */
const SPARKS: Record<string, [string, string, string]> = {
  hop: ['♪', '♫', '♪'],
  spin: ['✦', '♪', '✦'],
  wiggle: ['♫', '♪', '♫'],
  'star-jump': ['★', '★', '★'],
  moonwalk: ['♪', '✧', '♫'],
  disco: ['✦', '♫', '✦'],
  rocket: ['✧', '★', '✧'],
};

/** Wraps Monty so he can do a celebration dance (CSS in play.css: .dance-<id>). */
export function DanceFloor({ dance, on, children }: { dance: string; on: boolean; children: ReactNode }) {
  return (
    <div className={`monty-wrap${on ? ` dancing dance-${dance}` : ''}`}>
      {on && (
        <span className="notes" aria-hidden>
          {(SPARKS[dance] ?? SPARKS.hop).map((c, i) => (
            <i key={i}>{c}</i>
          ))}
        </span>
      )}
      {children}
    </div>
  );
}
