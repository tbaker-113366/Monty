import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { IslandArt } from '../../components/Islands';
import { Monty } from '../../components/Monty';
import { BookIcon, LampIcon, LockIcon, ScrollIcon, ShopIcon, StarIcon } from '../../components/icons';
import { starsToSpend } from '../../lib/rewards';
import type { SeaId, WorldId } from '../../lib/content/types';
import { SEAS, WORLDS, worldById } from '../../lib/content/worlds';
import { localDate } from '../../lib/data/util';
import { isWorldUnlocked, suggestedWorld, worldStars } from '../../lib/engine';
import { CrewMember, guestFor } from '../../components/Crew';
import { useChild } from '../../lib/useChild';
import { store, type Task } from '../../lib/data';
import { tasksToShow } from '../../lib/tasks';
import { allLines, line } from '../../lib/voice/lines';
import { JOKES, LAUGHS } from '../../lib/voice/jokes';
import { danceTune } from '../../lib/voice/sounds';
import { say, stop, warm } from '../../lib/voice/voice';
import '../../components/ui.css';
import './play.css';

/** Island positions on the map, in % of the map's width and height. */
const SPOTS: Record<WorldId, [number, number]> = {
  // Sunny Sea
  'counting-cove': [11, 78],
  'bond-bay': [25, 40],
  'plus-peaks': [38, 80],
  'times-town': [52, 42],
  'coin-castle': [66, 78],
  'clock-island': [80, 40],
  'fraction-falls': [91, 78],
  // Far Away Worlds: along the top, then back along the bottom
  'minus-glacier': [11, 30],
  'measure-jungle': [36, 36],
  'tally-dunes': [61, 30],
  'pattern-reef': [86, 36],
  'share-volcano': [86, 76],
  'candy-doubles': [61, 80],
  'compass-clouds': [36, 76],
  'shape-space': [11, 80],
};

/** Phones held upright: the map turns on its side, islands zigzag down the screen. */
const TALL = '(max-width: 640px) and (orientation: portrait)';

function useTallMap() {
  const [tall, setTall] = useState(() => window.matchMedia(TALL).matches);
  useEffect(() => {
    const m = window.matchMedia(TALL);
    const on = () => setTall(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return tall;
}

/** A spot on the wide map, turned for the tall one: across becomes down, and the two rows become two columns. */
const turn = ([x, y]: [number, number]): [number, number] => [18 + ((y - 30) / 50) * 64, 6 + ((x - 8) / 86) * 88];

export function WorldMap() {
  const { childId } = useParams();
  const navigate = useNavigate();
  const { child, progress, loading } = useChild(childId);
  const [selected, setSelected] = useState<WorldId | null>(null);
  const [fresh, setFresh] = useState<WorldId | null>(null);
  const [chosenSea, setSea] = useState<SeaId | null>(null);
  /** What Monty last said about a tap (a locked island), shown in his bubble. */
  const [talk, setTalk] = useState<string | null>(null);
  const [taps, setTaps] = useState(0);
  const greeted = useRef(false);
  const tall = useTallMap();
  const scroller = useRef<HTMLDivElement>(null);
  const spot = (id: WorldId) => (tall ? turn(SPOTS[id]) : SPOTS[id]);
  /** Tasks a grown-up has set, waiting on the map (null until loaded). */
  const [tasks, setTasks] = useState<Task[] | null>(null);

  useEffect(() => {
    if (!childId) return;
    let live = true;
    store
      .tasksFor(childId)
      .then((all) => live && setTasks(tasksToShow(all)))
      .catch(() => live && setTasks([]));
    return () => {
      live = false;
    };
  }, [childId]);

  const mastery = progress?.mastery ?? {};
  const year = child?.schoolYear ?? 1;
  const placed = Boolean(child?.placedAt);
  const target = selected ?? suggestedWorld(year, mastery);
  const lampLit = progress?.daysPlayed.includes(localDate()) ?? false;
  const sea = chosenSea ?? (placed ? worldById(target).sea : 'sunny-sea');

  // On the tall map, keep the chosen island in view.
  useEffect(() => {
    if (!tall || !child) return;
    const el = scroller.current?.querySelector<HTMLElement>('.island.selected') ?? scroller.current?.querySelector<HTMLElement>('.island');
    el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [tall, target, sea, child]);

  const waiting = placed && tasks?.length ? line(tasks.some((t) => t.setter === 'teacher') ? 'taskWaitingTeacher' : 'taskWaitingGrownUp') : null;
  const bubbleText = !placed
    ? line('firstWorld')
    : waiting && !selected
      ? waiting
      : lampLit && !selected
      ? line('mapDone')
      : line('mapSuggest', { world: worldById(target).name });

  // Get Monty's everyday lines and jokes (his reward for right answers) ready in his voice while the child looks at the map.
  useEffect(() => {
    warm([...allLines(WORLDS.map((w) => w.name)), ...JOKES.flatMap((j) => [j.q, j.a]), ...LAUGHS]);
  }, []);

  useEffect(() => {
    // Wait for the tasks too, so Monty mentions one if it's waiting.
    if (!child || !progress || !tasks || greeted.current) return;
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
  }, [child, progress, tasks, placed, bubbleText]);

  if (loading) return null;
  if (!child) return <Navigate to="/app/play" replace />;

  const tell = (text: string) => {
    setTalk(text);
    setTaps((n) => n + 1); // the same words again still show again
    say(text);
  };

  /** Tapping an open island starts a game there; Monty hops over first. */
  const tapIsland = (id: WorldId) => {
    const first = worldById(id).unlockOrder === 1;
    if (!placed && !first) return tell(line('firstWorld'));
    if (placed && !isWorldUnlocked(id, year, mastery)) {
      const before = worldById(id).requires;
      return tell(before ? line('lockedAfter', { world: worldById(before).name }) : line('locked'));
    }
    setSelected(id);
    setSea(worldById(id).sea);
    setTalk(null);
    stop();
    window.setTimeout(() => navigate(placed ? `/app/play/${child.id}/world/${id}` : `/app/play/${child.id}/warm-up`), 450);
  };

  const ordered = WORLDS.filter((w) => w.sea === sea).sort((a, b) => a.unlockOrder - b.unlockOrder);
  const here = placed && worldById(target).sea === sea ? target : ordered[0].id;
  const [mx, my] = spot(here);
  const seaInfo = SEAS.find((x) => x.id === sea)!;
  const otherSea = SEAS.find((x) => x.id !== sea)!;
  const firstOther = WORLDS.filter((w) => w.sea === otherSea.id).sort((a, b) => a.unlockOrder - b.unlockOrder)[0];
  const otherOpen = placed && isWorldUnlocked(firstOther.id, year, mastery);
  // Looking at a sea that hasn't opened yet: say which island opens it.
  const seaGate = ordered[0].requires && !(placed && isWorldUnlocked(ordered[0].id, year, mastery)) ? worldById(ordered[0].requires).name : null;

  const switchSea = () => {
    setSea(otherSea.id);
    setTalk(null);
    const open = WORLDS.filter((w) => w.sea === otherSea.id && placed && isWorldUnlocked(w.id, year, mastery));
    if (open.length) {
      const next = open[open.length - 1].id;
      setSelected(next);
      say(line('mapSuggest', { world: worldById(next).name }));
    } else if (firstOther.requires) {
      say(line('seaLocked', { world: worldById(firstOther.requires).name }));
    }
  };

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
        <span className="pill lamp-pill">
          <LampIcon lit={lampLit} /> <span className="pill-words">{lampLit ? "Today's lamp is lit!" : "Today's lamp: not lit yet"}</span>
        </span>
        <span className="pill" aria-label={`${progress ? starsToSpend(progress) : 0} stars to spend`}>
          <StarIcon /> {progress ? starsToSpend(progress) : 0}
        </span>
        {placed && !!tasks?.length && (
          <Link
            to={`/app/play/${child.id}/tasks`}
            className="icon-btn task-btn"
            aria-label={tasks.length === 1 ? 'A game a grown-up set for you' : `${tasks.length} games grown-ups set for you`}
          >
            <ScrollIcon />
            {tasks.length > 1 && <span className="task-count">{tasks.length}</span>}
          </Link>
        )}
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

      <div className="sea-bar">
        <div className="sea-title">
          <strong>{seaInfo.name}</strong>
          <span>
            World {seaInfo.number} · {ordered.length} islands
          </span>
        </div>
        <button className={`btn ${otherOpen ? 'btn-primary' : 'btn-outline'} sea-switch`} onClick={switchSea}>
          {sea === 'sunny-sea' ? (
            <>
              {!otherOpen && <LockIcon />} {otherSea.name} ›
            </>
          ) : (
            <>‹ {otherSea.name}</>
          )}
        </button>
      </div>

      <div className="map-scroll" ref={scroller}>
        <div className={tall ? 'map tall' : 'map'}>
          <svg className="map-paths" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            {ordered.slice(1).map((w, i) => {
              const prev = ordered[i];
              const [x1, y1] = spot(prev.id);
              const [x2, y2] = spot(w.id);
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
          ].map(([wx, wy]) => {
            const [x, y] = tall ? turn([wx, wy]) : [wx, wy];
            return (
            <svg key={`${x}-${y}`} className="wave" style={{ left: `${x}%`, top: `${y}%` }} viewBox="0 0 56 14" aria-hidden>
              <path d="M2 10 Q15 0 28 7 T54 5" stroke="white" strokeWidth="4" fill="none" strokeLinecap="round" />
            </svg>
            );
          })}

          {ordered.map((w) => {
            const open = placed ? isWorldUnlocked(w.id, year, mastery) : w.unlockOrder === 1;
            const stars = worldStars(w.id, year, mastery);
            const [x, y] = spot(w.id);
            return (
              <button
                key={w.id}
                className={`island${open ? '' : ' locked'}${placed && target === w.id ? ' selected' : ''}${fresh === w.id ? ' fresh' : ''}`}
                style={{ left: `${x}%`, top: `${y}%` }}
                onClick={() => tapIsland(w.id)}
                aria-label={open ? `Play ${w.name}` : `${w.name}, locked`}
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
                  {open && guestFor(w.id, year) && <CrewMember id={guestFor(w.id, year)!} size={46} className="island-guest" />}
                  {!open && (
                    <span className="island-lock">
                      <LockIcon />
                    </span>
                  )}
                </span>
                <span className="island-name">
                  {w.name}
                  <small className="island-topic">{w.topic}</small>
                </span>
                {fresh === w.id && <span className="island-new">New!</span>}
              </button>
            );
          })}

          <div className="map-monty" style={tall ? { left: `${mx < 50 ? 74 : 26}%`, top: `${my + 6}%` } : { left: `${mx > 20 ? mx - 11 : mx + 11}%`, top: `${my + 8}%` }}>
            <MapBubble
              key={taps}
              text={
                talk ??
                (seaGate
                  ? line('seaLocked', { world: seaGate })
                  : fresh && target === fresh
                    ? line('unlocked', { world: worldById(fresh).name }, () => 0)
                    : bubbleText)
              }
            />
            <Monty colour={child.avatar} outfit={child.outfit} expression="happy" size={tall ? 100 : 130} title="" />
          </div>
        </div>
      </div>
    </main>
  );
}

/** Monty's words on the map: shown when he says something, then they fade so the islands stay clear. */
function MapBubble({ text }: { text: string }) {
  const [shown, setShown] = useState(text);
  const [hidden, setHidden] = useState(false);
  if (shown !== text) {
    setShown(text);
    setHidden(false);
  }
  useEffect(() => {
    const t = window.setTimeout(() => setHidden(true), 7000);
    return () => window.clearTimeout(t);
  }, [shown]);
  return (
    <p className={`map-bubble${hidden ? ' faded' : ''}`} aria-live="polite">
      {shown}
    </p>
  );
}
