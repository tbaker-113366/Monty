import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { IslandArt } from '../../components/Islands';
import { Monty } from '../../components/Monty';
import { BookIcon, LampIcon, LockIcon, PlayIcon, ShopIcon, StarIcon } from '../../components/icons';
import { starsToSpend } from '../../lib/rewards';
import type { WorldId } from '../../lib/content/types';
import { WORLDS, worldById } from '../../lib/content/worlds';
import { localDate } from '../../lib/data/util';
import { isWorldUnlocked, suggestedWorld, worldStars } from '../../lib/engine';
import { useChild } from '../../lib/useChild';
import { allLines, line } from '../../lib/voice/lines';
import { JOKES, LAUGHS, useJoke } from '../../lib/voice/jokes';
import { danceTune } from '../../lib/voice/sounds';
import { say, warm } from '../../lib/voice/voice';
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
  const [fresh, setFresh] = useState<WorldId | null>(null);
  const joke = useJoke();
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

  // Get Monty's everyday lines and jokes ready in his voice while the child looks at the map.
  useEffect(() => {
    warm([...allLines(WORLDS.map((w) => w.name)), ...JOKES.flatMap((j) => [j.q, j.a]), ...LAUGHS]);
  }, []);

  useEffect(() => {
    if (!child || !progress || greeted.current) return;
    greeted.current = true;
    const hello = placed ? line('greet', { name: child.nickname }) : line('hello', { name: child.nickname });
    // An island that has opened since the last visit gets a celebration. Which islands
    // this device has already shown is kept on the device (it is only for the fanfare).
    const opened = placed ? WORLDS.filter((w) => isWorldUnlocked(w.id, child.schoolYear, progress.mastery)).map((w) => w.id) : [];
    const key = `monty.opened.${child.id}`;
    let seen: WorldId[] | null = null;
    try {
      seen = JSON.parse(localStorage.getItem(key) ?? 'null');
    } catch {
      seen = null;
    }
    if (placed) localStorage.setItem(key, JSON.stringify(opened));
    // If several opened at once, celebrate the furthest one along.
    const newOne = seen ? opened.filter((id) => !seen!.includes(id)).pop() : undefined;
    if (newOne) {
      setFresh(newOne);
      setSelected(newOne);
      danceTune('star-jump');
      say(`${hello} ${line('unlocked', { world: worldById(newOne).name })}`);
      return;
    }
    say(`${hello} ${bubbleText}`);
  }, [child, progress, placed, bubbleText]);

  if (loading) return null;
  if (!child) return <Navigate to="/app/play" replace />;

  const play = () => navigate(placed ? `/app/play/${child.id}/world/${target}` : `/app/play/${child.id}/warm-up`);

  const tapIsland = (id: WorldId) => {
    if (!placed) return say(line('firstWorld'));
    if (!isWorldUnlocked(id, year, mastery)) {
      const before = worldById(id).requires;
      return say(before ? line('lockedAfter', { world: worldById(before).name }) : line('locked'));
    }
    setSelected(id);
    joke.clear();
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

      <div className="map-talk">
        <div className="map-talk-text" aria-live="polite">
          {joke.text ? (
            <span className="joke">
              {joke.text.q}
              {joke.text.a && <strong>{joke.text.a}</strong>}
            </span>
          ) : (
            <span>{fresh && target === fresh ? line('unlocked', { world: worldById(fresh).name }, () => 0) : bubbleText}</span>
          )}
        </div>
        <button className="btn btn-primary" onClick={play}>
          <PlayIcon /> {placed ? 'Play' : "Let's go"}
        </button>
        <button className="btn btn-soft joke-btn" onClick={joke.tell}>
          😂 Tell me a joke
        </button>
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
                className={`island${open ? '' : ' locked'}${placed && target === w.id ? ' selected' : ''}${fresh === w.id ? ' fresh' : ''}`}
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
                  <IslandArt id={w.id} />
                  {!open && (
                    <span className="island-lock">
                      <LockIcon />
                    </span>
                  )}
                </span>
                <span className="island-name">{w.name}</span>
                {fresh === w.id && <span className="island-new">New!</span>}
              </button>
            );
          })}

          <div className="map-monty" style={{ left: `${mx > 20 ? mx - 12 : mx + 12}%`, top: `${my - 2}%` }}>
            <button className="monty-tap" aria-label="Tell me a joke" onClick={joke.tell}>
              <Monty colour={child.avatar} outfit={child.outfit} expression={joke.laughing ? 'cheering' : 'happy'} size={130} title="" />
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
