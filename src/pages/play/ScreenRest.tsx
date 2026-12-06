import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { Monty } from '../../components/Monty';
import type { Child } from '../../lib/data';
import { useFamily } from '../../lib/family';
import { countdown, lockedUntil } from '../../lib/screenTime';
import { line } from '../../lib/voice/lines';
import { say, stop } from '../../lib/voice/voice';
import '../../components/ui.css';
import './play.css';

/** Ticks every second until a time, then stays at 0. */
function useCountdown(until: Date | null) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!until) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [until]);
  return until ? Math.max(0, until.getTime() - now) : 0;
}

/** Monty asleep, with the time left until the games unlock. */
export function RestClock({ until }: { until: Date }) {
  const left = useCountdown(until);
  return (
    <div className="rest-clock" role="timer" aria-live="off" aria-label={`Play again in ${countdown(left)}`}>
      <span className="rest-clock-label">Play again in</span>
      <span className="rest-clock-time">{countdown(left)}</span>
    </div>
  );
}

/**
 * Shown instead of a child's screens while their screen timer is resting. Monty sleeps with a
 * countdown; when it reaches zero he wakes up and the child can go back to the map.
 */
export function ScreenRest({ child, onAwake }: { child: Child; onAwake: () => void }) {
  const [until] = useState(() => lockedUntil(child));
  const left = useCountdown(until);
  const awake = !until || left === 0;

  useEffect(() => {
    say(line(awake ? 'restOver' : 'resting')).catch(() => {});
    return () => stop();
  }, [awake]);

  return (
    <main className="play screen-rest">
      <div className="finish">
        <div className="rest-scene">
          {!awake && (
            <span className="rest-zzz" aria-hidden="true">
              <span>z</span>
              <span>z</span>
              <span>Z</span>
            </span>
          )}
          <Monty className="monty" colour={child.avatar} outfit={child.outfit} expression={awake ? 'cheering' : 'sleepy'} title="" />
        </div>
        <h1>{awake ? 'Time to play!' : 'Monty is having a rest'}</h1>
        {awake ? (
          <button className="btn btn-primary" style={{ minWidth: 260 }} onClick={onAwake}>
            Let's play!
          </button>
        ) : (
          <>
            {until && <RestClock until={until} />}
            <p className="lead">{line('resting')}</p>
          </>
        )}
        <div className="rest-links">
          <Link to="/app/play" className="btn btn-outline">
            Who's playing?
          </Link>
          <Link to="/app/parent" className="btn btn-outline">
            Grown-ups
          </Link>
        </div>
      </div>
    </main>
  );
}

/**
 * Wraps a child's screens (map, games, shop, stickers): while their games rest, shows Monty's
 * countdown instead. It decides when the screen opens, so a game that runs out of time can still
 * show its stars before going back to the map.
 */
export function RestGate({ children }: { children: ReactNode }) {
  // A fresh check on every screen: the routes share this wrapper, so React would otherwise keep its state.
  const { pathname } = useLocation();
  return <Gate key={pathname}>{children}</Gate>;
}

function Gate({ children }: { children: ReactNode }) {
  const { childId } = useParams();
  const { children: kids } = useFamily();
  const child = kids.find((c) => c.id === childId);
  const [resting, setResting] = useState(() => (child ? lockedUntil(child) : null));
  if (child && resting) return <ScreenRest child={child} onAwake={() => setResting(null)} />;
  return children;
}
