import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { Monty } from '../../components/Monty';
import { BookIcon, LampIcon, LockIcon, PlayIcon, ShopIcon, StarIcon } from '../../components/icons';
import { starsToSpend } from '../../lib/rewards';
import type { WorldId } from '../../lib/content/types';
import { WORLDS, worldById } from '../../lib/content/worlds';
import { localDate } from '../../lib/data/util';
import { isWorldUnlocked, suggestedWorld, worldStars } from '../../lib/engine';
import { useChild } from '../../lib/useChild';
import { line } from '../../lib/voice/lines';
import { say } from '../../lib/voice/voice';
import '../../components/ui.css';
import './play.css';

/** Island positions on the map, in % of the map's width and height. */
const SPOTS: Record<WorldId, [number, number]> = {
  'counting-cove': [11, 80],
  'bond-bay': [27, 52],
  'plus-peaks': [44, 76],
  'times-town': [58, 54],
  'fraction-falls': [71, 78],
  'coin-castle': [83, 44],
  'clock-island': [91, 71],
};

export function WorldMap() {
  const { childId } = useParams();
  const navigate = useNavigate();
  const { child, progress, loading } = useChild(childId);
  const [selected, setSelected] = useState<WorldId | null>(null);
  const greeted = useRef(false);

  const mastery = progress?.mastery ?? {};
  const year = child?.schoolYear ?? 1;
  const placed = Boolean(child?.placedAt);
  const target = selected ?? suggestedWorld(year, mastery);
  const lampLit = progress?.daysPlayed.includes(localDate()) ?? false;

  const bubbleText = !placed
    ? line('firstWorld')
    : lampLit && !selected
      ? line('mapDone')
      : line('mapSuggest', { world: worldById(target).name });

  useEffect(() => {
    if (!child || !progress || greeted.current) return;
    greeted.current = true;
    const hello = placed ? line('greet', { name: child.nickname }) : line('hello', { name: child.nickname });
    say(`${hello} ${bubbleText}`);
  }, [child, progress, placed, bubbleText]);

  if (loading) return null;
  if (!child) return <Navigate to="/app/play" replace />;

  const play = () => navigate(placed ? `/app/play/${child.id}/world/${target}` : `/app/play/${child.id}/warm-up`);

  const tapIsland = (id: WorldId) => {
    if (!placed) return say(line('firstWorld'));
    if (!isWorldUnlocked(id, year, mastery)) return say(line('locked'));
    setSelected(id);
    say(line('mapSuggest', { world: worldById(id).name }));
  };

  const ordered = [...WORLDS].sort((a, b) => a.unlockOrder - b.unlockOrder);
  const [mx, my] = SPOTS[placed ? target : 'counting-cove'];

  return (
    <main className="play map-page">
      <div className="play-top">
        <div className="hello">
          <span className="face">
            <Monty colour={child.avatar} size={56} title="" />
          </span>
          Hi {child.nickname}!
        </div>
        <span className="spacer" />
        <span className="pill">
          <LampIcon lit={lampLit} /> {lampLit ? "Today's lamp is lit!" : "Today's lamp: not lit yet"}
        </span>
        <span className="pill" aria-label={`${progress ? starsToSpend(progress) : 0} stars to spend`}>
          <StarIcon /> {progress ? starsToSpend(progress) : 0}
        </span>
        <Link to={`/app/play/${child.id}/shop`} className="icon-btn" aria-label="Monty's shop">
          <ShopIcon />
        </Link>
        <Link to={`/app/play/${child.id}/stickers`} className="icon-btn" aria-label="My sticker book">
          <BookIcon />
        </Link>
        <Link to="/app/parent" className="icon-btn" aria-label="Grown-ups: enter your PIN">
          <LockIcon />
        </Link>
      </div>

      <div className="map-scroll">
        <div className="map">
          <svg className="map-paths" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            {ordered.slice(1).map((w, i) => {
              const prev = ordered[i];
              const [x1, y1] = SPOTS[prev.id];
              const [x2, y2] = SPOTS[w.id];
              const open = isWorldUnlocked(w.id, year, mastery) && placed;
              return (
                <line
                  key={w.id}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="white"
                  strokeWidth={open ? 7 : 5}
                  strokeLinecap="round"
                  strokeDasharray={open ? undefined : '0.1 14'}
                  vectorEffect="non-scaling-stroke"
                />
              );
            })}
          </svg>

          {[
            [8, 30],
            [70, 26],
            [50, 92],
            [88, 90],
          ].map(([x, y]) => (
            <svg key={`${x}-${y}`} className="wave" style={{ left: `${x}%`, top: `${y}%` }} viewBox="0 0 56 14" aria-hidden>
              <path d="M2 10 Q15 0 28 7 T54 5" stroke="white" strokeWidth="4" fill="none" strokeLinecap="round" />
            </svg>
          ))}

          {ordered.map((w) => {
            const open = placed ? isWorldUnlocked(w.id, year, mastery) : w.unlockOrder === 1;
            const stars = worldStars(w.id, year, mastery);
            const [x, y] = SPOTS[w.id];
            return (
              <button
                key={w.id}
                className={`island${open ? '' : ' locked'}${placed && target === w.id ? ' selected' : ''}`}
                style={{ left: `${x}%`, top: `${y}%` }}
                onClick={() => tapIsland(w.id)}
                aria-label={`${w.name}${open ? '' : ', locked'}`}
              >
                <span className="island-disc">
                  {open && stars > 0 && (
                    <span className="island-stars">
                      {[0, 1, 2].map((i) => (
                        <StarIcon key={i} size={26} filled={i < stars} />
                      ))}
                    </span>
                  )}
                  <span className="inner">{w.badge}</span>
                  {!open && (
                    <span className="island-lock">
                      <LockIcon />
                    </span>
                  )}
                </span>
                <span className="island-name">{w.name}</span>
              </button>
            );
          })}

          <div className="map-monty" style={{ left: `${mx > 20 ? mx - 12 : mx + 12}%`, top: `${my - 2}%` }}>
            <Monty colour={child.avatar} outfit={child.outfit} expression="happy" size={130} title="" />
          </div>

          <div className="bubble" style={{ left: '33%', top: '2%' }}>
            <span>{bubbleText}</span>
            <button className="btn btn-primary" onClick={play}>
              <PlayIcon /> {placed ? 'Play' : "Let's go"}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
