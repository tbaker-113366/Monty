import { useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { Monty, type Expression } from '../../components/Monty';
import { BulbIcon, HomeIcon, SpeakerIcon, StarIcon } from '../../components/icons';
import { VisualModel } from '../../components/Visuals';
import { Activity } from '../../components/Activities';
import type { MistakeTag, Question, WorldId } from '../../lib/content/types';
import { skillById, worldById } from '../../lib/content/worlds';
import { store, type Task } from '../../lib/data';
import { isOpen, taskHeading, topMistakes } from '../../lib/tasks';
import {
  BREAK_AFTER_MS,
  Warmup,
  masteryOf,
  planSession,
  planTask,
  similarQuestion,
  starsFor,
  updateMastery,
  type Mastery,
} from '../../lib/engine';
import { useFamily } from '../../lib/family';
import { DanceFloor } from '../../components/Dance';
import { CrewMember, guestFor } from '../../components/Crew';
import { OUTFITS, STICKERS, celebrationOf, newRewards, type OutfitId, type Reward, type StickerId } from '../../lib/rewards';
import { Sticker } from '../../components/Sticker';
import { formatAnswer } from '../../lib/content/format';
import { useChild } from '../../lib/useChild';
import { GRACE_MS, limitSeconds, restEnd, windowStart } from '../../lib/screenTime';
import { RestClock } from './ScreenRest';
import { jokeLine, nextJoke } from '../../lib/voice/jokes';
import { line } from '../../lib/voice/lines';
import { chime, danceTune } from '../../lib/voice/sounds';
import { say, stop, warm } from '../../lib/voice/voice';
import '../../components/ui.css';
import './play.css';

type Phase = 'ask' | 'right' | 'walkthrough';
type Finish = null | 'done' | 'break' | 'limit';

/** The last sentence of a walkthrough is Monty's short "because". */
const because = (q: Question) => {
  const parts = q.walkthrough.split(/(?<=[.!])\s+/);
  return parts[parts.length - 1];
};

/**
 * One play session: either the first-time warm-up that finds the child's level,
 * or a daily session on one world. Questions, marking and every word Monty says
 * run in code from pre-written lines.
 */
export function Game({ warmup = false }: { warmup?: boolean }) {
  const { childId, worldId, taskId } = useParams();
  const navigate = useNavigate();
  const { child, progress, loading } = useChild(childId);
  const { refresh } = useFamily();
  /** A task's round: the task, once loaded (undefined while loading, null for an island's round). */
  const [task, setTask] = useState<Task | null | undefined>(taskId ? undefined : null);

  // Mutable game state lives in a ref so async speech callbacks never read stale values.
  const g = useRef({
    started: false,
    sessionId: '',
    startedAt: 0,
    queue: [] as Question[],
    index: 0,
    warm: null as Warmup | null,
    mastery: {} as Mastery,
    followUps: new Set<string>(),
    stars: 0,
    answered: 0,
    /** Right first time in a row; Monty celebrates at 3, 6, 9… */
    streak: 0,
    /** Celebrations so far this round: a dance, then a joke, then a dance… */
    celebrations: 0,
    alive: true,
    /** Screen timer: seconds allowed, seconds used before this game, seconds played in it. */
    limit: null as number | null,
    usedBefore: 0,
    played: 0,
    lastTick: 0,
    savedPlayed: 0,
    onScreen: true,
    ended: false,
    /** For the grown-up who set a task: right first time, hints and mistakes in this round. */
    task: null as Task | null,
    firstTry: 0,
    hints: 0,
    mistakes: [] as (MistakeTag | null)[],
    masteryBefore: 0,
  });

  // A task's round: find the task, and go back to the map if it has gone (closed, or already done).
  useEffect(() => {
    if (!taskId || !childId) return;
    let live = true;
    store
      .tasksFor(childId)
      .then((all) => {
        if (!live) return;
        const t = all.find((x) => x.id === taskId && isOpen(x)) ?? null;
        if (!t) navigate(`/app/play/${childId}`, { replace: true });
        setTask(t);
      })
      .catch(() => live && navigate(`/app/play/${childId}`, { replace: true }));
    return () => {
      live = false;
    };
  }, [taskId, childId, navigate]);
  const [restUntil, setRestUntil] = useState<Date | null>(null);

  const [q, setQ] = useState<Question | null>(null);
  const [phase, setPhase] = useState<Phase>('ask');
  const [hintsUsed, setHintsUsed] = useState(0);
  const [tried, setTried] = useState<number[]>([]);
  const [chosen, setChosen] = useState<number | null>(null);
  const [text, setText] = useState('');
  const [face, setFace] = useState<Expression>('thinking');
  const [earned, setEarned] = useState(0);
  const [stars, setStars] = useState(0);
  const [finish, setFinish] = useState<Finish>(null);
  const [pos, setPos] = useState({ index: 0, total: 0 });
  const [isFollowUp, setIsFollowUp] = useState(false);
  const [won, setWon] = useState<Reward[]>([]);
  const [dancing, setDancing] = useState(false);
  /** The island friend's reaction: a hop for a right answer, a little splash for a wrong one. */
  const [guestMood, setGuestMood] = useState<'cheer' | 'oops' | null>(null);

  const speak = useCallback((t: string) => {
    setText(t);
    return say(t);
  }, []);

  const present = useCallback(
    (next: Question) => {
      const s = g.current;
      const followUp = s.followUps.has(next.id);
      setQ(next);
      setIsFollowUp(followUp);
      setPos({ index: s.index, total: s.warm ? s.warm.length : s.queue.length });
      setPhase('ask');
      setHintsUsed(0);
      setTried([]);
      setChosen(null);
      setEarned(0);
      setGuestMood(null);
      setFace('thinking');
      speak(followUp ? `${line('similar')} ${next.speech}` : next.speech);
    },
    [speak],
  );

  /** Adds the time since the last tick, while the game is on screen (a hidden tab doesn't count). */
  const tick = useCallback(() => {
    const s = g.current;
    const now = Date.now();
    // Only time since the last tick that was spent on screen; a long gap (a sleeping tablet) counts a little at most.
    if (s.lastTick && s.onScreen) s.played += Math.min(now - s.lastTick, 15_000) / 1000;
    s.lastTick = now;
    s.onScreen = document.visibilityState === 'visible';
  }, []);

  const overLimit = (graceMs = 0) => {
    const s = g.current;
    return s.limit !== null && s.usedBefore + s.played >= s.limit + graceMs / 1000;
  };

  const end = useCallback(
    async (wanted: 'done' | 'break' | 'limit') => {
      const s = g.current;
      if (s.ended) return;
      s.ended = true;
      tick();
      // Out of play time: the games rest until the grown-up's chosen time, whatever ended the round.
      const kind = overLimit() ? 'limit' : wanted;
      stop();
      setFinish(kind);
      setFace(kind === 'done' ? 'cheering' : 'happy');
      let rewards: Reward[] = [];
      if (kind === 'limit') {
        const until = restEnd(child!);
        setRestUntil(until);
        store.setScreenLock(childId!, until.toISOString()).catch(console.error);
      }
      // Only a finished round counts towards a task; one stopped by a break or the timer stays on the map.
      let taskLine = '';
      if (kind === 'done' && s.task) {
        const t = s.task;
        try {
          await store.finishTaskPlay(t.id, childId!, {
            at: new Date().toISOString(),
            questions: t.questionCount,
            rightFirstTime: s.firstTry,
            hints: s.hints,
            mistakes: topMistakes(s.mistakes).slice(0, 5),
            masteryBefore: s.masteryBefore,
            masteryAfter: masteryOf(t.skillId, child!.schoolYear, s.mastery),
          });
          taskLine = line(t.playsDone + 1 >= t.times ? 'taskDone' : 'taskAgain');
        } catch (e) {
          console.error(e);
        }
      }
      try {
        if (s.sessionId) await store.tickSession(s.sessionId, s.played);
        if (s.warm) await store.savePlacement(childId!, s.warm.result());
        await store.endSession(s.sessionId, childId!, s.stars, s.answered);
        const p = await store.getProgress(childId!);
        // Outfits are for worlds finished by playing, so the warm-up's placement doesn't count.
        rewards = newRewards({ sessionsFinished: p.sessionsFinished, mastery: s.warm ? {} : p.mastery, year: child!.schoolYear, owned: p.rewards });
        await store.grantRewards(childId!, rewards);
        if (s.warm) await refresh();
      } catch (e) {
        console.error(e);
      }
      if (!s.alive) return;
      setWon(rewards);
      const extra = [
        taskLine,
        rewards.some((r) => r.type === 'sticker') ? line('sticker') : '',
        rewards.some((r) => r.type === 'outfit') ? line('outfit') : '',
      ].join(' ');
      if (kind === 'limit') speak(`${line('timeUp')} ${extra}`.trim());
      else if (kind === 'break') speak(`${line('breakTime')} ${extra}`.trim());
      else if (s.warm) speak(`${line('warmupDone')} ${line('sessionEnd', { stars: s.stars, name: child?.nickname ?? '' })} ${extra}`.trim());
      else speak(`${line('sessionEnd', { stars: s.stars, name: child?.nickname ?? '' })} ${extra}`.trim());
    },
    [childId, child, speak, refresh, tick],
  );

  const advance = useCallback(() => {
    const s = g.current;
    if (!s.alive) return;
    s.index += 1;
    tick();
    // Out of screen time: the question in hand is finished, so stop here (the warm-up always finishes).
    if (!s.warm && overLimit()) return void end('limit');
    if (Date.now() - s.startedAt > BREAK_AFTER_MS) return void end('break');
    if (s.warm) {
      if (s.warm.done) return void end('done');
      return present(s.warm.next());
    }
    if (s.index >= s.queue.length) return void end('done');
    present(s.queue[s.index]);
  }, [end, present, tick]);

  // Start once the child and their progress have loaded.
  useEffect(() => {
    const s = g.current;
    if (!child || !progress || s.started || task === undefined) return;
    s.started = true;
    s.mastery = { ...progress.mastery };
    s.task = task;
    if (task) s.masteryBefore = masteryOf(task.skillId, child.schoolYear, s.mastery);
    s.startedAt = Date.now();
    s.lastTick = s.startedAt;
    s.limit = limitSeconds(child);
    if (s.limit !== null) {
      // Time already used today counts too. If it's all gone, the map shows Monty resting.
      store
        .playedSeconds(child.id, windowStart(child).toISOString())
        .then((used) => {
          s.usedBefore = used;
          if (!s.alive || s.warm || !overLimit()) return;
          s.alive = false;
          stop();
          store
            .setScreenLock(child.id, restEnd(child).toISOString())
            .then(refresh)
            .catch(console.error)
            .finally(() => navigate(`/app/play/${child.id}`, { replace: true }));
        })
        .catch(console.error);
    }
    store
      .startSession(child.id, task?.id)
      .then((rec) => (s.sessionId = rec.id))
      .catch(console.error);
    if (warmup) {
      s.warm = new Warmup(child.schoolYear);
      const first = s.warm.next();
      setQ(first);
      setPos({ index: 0, total: s.warm.length });
      setFace('happy');
      speak(line('warmupStart')).then(() => s.alive && present(first));
    } else {
      // Recent answers show where the child keeps slipping, so the round can come at it a new way.
      store
        .recentAttempts(child.id, 60)
        .catch(() => [])
        .then((history) => {
          if (!s.alive) return;
          s.queue = task
            ? planTask({ skillId: task.skillId, focus: task.focus, length: task.questionCount }, child.schoolYear, s.mastery, Math.random, history)
            : planSession(worldId as WorldId, child.schoolYear, s.mastery, Math.random, undefined, history);
          // The whole round is known now: have each question ready in Monty's voice before it comes up.
          warm([line('similar'), ...s.queue.map((x) => x.speech)], true);
          present(s.queue[0]);
        });
    }
  }, [child, progress, task, warmup, worldId, present, speak]);

  useEffect(() => {
    const s = g.current;
    s.alive = true;
    return () => {
      s.alive = false;
      stop();
      // Leaving mid-game (the home button, closing the app) still counts the time played.
      if (!s.ended && s.sessionId) {
        if (s.lastTick && s.onScreen) s.played += Math.min(Date.now() - s.lastTick, 15_000) / 1000;
        store.tickSession(s.sessionId, s.played).catch(console.error);
      }
    };
  }, []);

  // The screen timer's heartbeat: count play time, save it now and then, and stop a game that runs
  // well past the limit (normally it stops at the end of the question in hand).
  useEffect(() => {
    const s = g.current;
    const beat = setInterval(() => {
      if (!s.alive || s.ended || !s.startedAt) return;
      tick();
      if (s.sessionId && s.played - s.savedPlayed >= 30) {
        s.savedPlayed = s.played;
        store.tickSession(s.sessionId, s.played).catch(console.error);
      }
      if (!s.warm && overLimit(GRACE_MS)) end('limit');
    }, 5000);
    const seen = () => tick();
    document.addEventListener('visibilitychange', seen);
    return () => {
      clearInterval(beat);
      document.removeEventListener('visibilitychange', seen);
    };
  }, [tick, end]);

  if (loading || task === undefined) return null;
  if (!child) return <Navigate to="/app/play" replace />;
  if (!warmup && !child.placedAt) return <Navigate to={`/app/play/${child.id}/warm-up`} replace />;

  const sawWalkthrough = isFollowUp;

  const saveMastery = (question: Question, outcome: { correct: boolean; hintsUsed: number; sawWalkthrough: boolean }) => {
    const s = g.current;
    if (s.warm) return;
    const pct = updateMastery(masteryOf(question.skillId, child.schoolYear, s.mastery), outcome);
    s.mastery[question.skillId] = pct;
    store.setMastery(child.id, question.skillId, pct).catch(console.error);
  };

  const walkthrough = async (question: Question) => {
    setPhase('walkthrough');
    setFace('encouraging');
    const s = g.current;
    saveMastery(question, { correct: false, hintsUsed: 2, sawWalkthrough });
    // A similar question follows, so the child finishes on a success.
    const follow = similarQuestion(question, Math.random, s.queue);
    s.followUps.add(follow.id);
    s.queue.splice(s.index + 1, 0, follow);
    setPos({ index: s.index, total: s.queue.length });
    await speak(`${line('walkthroughIntro')} ${question.walkthrough}`);
  };

  const giveHint = async (question: Question, afterWrong: boolean) => {
    const n = hintsUsed;
    if (n >= 2) return walkthrough(question);
    setHintsUsed(n + 1);
    g.current.hints += 1;
    setFace('encouraging');
    const lead = afterWrong ? (n === 0 ? line('wrong') : line('tryAgain')) : '';
    await speak(`${lead} ${question.hints[n]}`.trim());
  };

  const answer = async (n: number) => {
    if (!q || phase !== 'ask' || finish) return;
    // A tile can only be tried once; the hands-on kinds can be checked again after fixing.
    if (!q.interaction && tried.includes(n)) return;
    const s = g.current;
    const correct = n === q.answer;
    setChosen(n);
    s.answered += 1;
    store
      .recordAttempt({
        childId: child.id,
        sessionId: s.sessionId,
        templateId: q.templateId,
        numbersUsed: q.numbersUsed,
        answerGiven: n,
        isCorrect: correct,
        hintsUsed,
        mistakeTag: correct ? null : (q.mistakeFor[n] ?? 'guess'),
      })
      .catch(console.error);

    if (correct) {
      const outcome = { correct: true, hintsUsed, sawWalkthrough };
      const got = starsFor(outcome);
      s.stars += got;
      setStars(s.stars);
      setEarned(got);
      setPhase('right');
      setGuestMood('cheer');
      setFace('cheering');
      s.warm?.record(q, hintsUsed === 0);
      if (hintsUsed === 0 && tried.length === 0 && !isFollowUp) s.firstTry += 1;
      saveMastery(q, outcome);
      // Three right first time in a row: Monty dances and sings, or next time tells a joke (not in the warm-up).
      s.streak = hintsUsed === 0 && tried.length === 0 ? s.streak + 1 : 0;
      if (!s.warm && s.streak > 0 && s.streak % 3 === 0 && s.celebrations++ % 2 === 1) {
        chime();
        await speak(`${line('correct')} ${because(q)} ${line('jokeTime')} ${jokeLine(nextJoke())}`);
      } else if (!s.warm && s.streak > 0 && s.streak % 3 === 0) {
        setDancing(true);
        danceTune(celebrationOf(child.outfit));
        await Promise.all([speak(`${line('dance')} ${because(q)}`), new Promise((r) => setTimeout(r, 2600))]);
        setDancing(false);
      } else {
        chime();
        await speak(`${line('correct')} ${because(q)}`);
      }
      setTimeout(advance, 500);
      return;
    }
    s.streak = 0;
    s.mistakes.push(q.mistakeFor[n] ?? null);

    if (s.warm) {
      // The warm-up never drills: show the answer kindly and move on.
      s.warm.record(q, false);
      setPhase('walkthrough');
      setFace('encouraging');
      await speak(`${line('warmupWrong')} ${because(q)}`);
      setTimeout(advance, 700);
      return;
    }

    setTried((t) => [...t, n]);
    setGuestMood('oops');
    setTimeout(() => g.current.alive && setGuestMood((m) => (m === 'oops' ? null : m)), 900);
    await giveHint(q, true);
  };

  if (finish) {
    return (
      <main className="play">
        <div className="finish">
          <Monty className="monty" colour={child.avatar} outfit={child.outfit} expression={face} title="" />
          <h1>{finish === 'limit' ? 'Time for a rest!' : finish === 'break' ? 'Time for a break!' : warmup ? 'You did it!' : 'Brilliant playing!'}</h1>
          <div className="big-stars">
            <StarIcon size={52} /> {stars}
          </div>
          <p className="lead">{text}</p>
          {won.map((r) =>
            r.type === 'sticker' ? (
              <div key={r.id} className="reveal">
                <Sticker id={r.id as StickerId} size={84} /> New sticker: {STICKERS.find((x) => x.id === r.id)?.name}
              </div>
            ) : (
              <div key={r.id} className="reveal">
                <Monty colour={child.avatar} outfit={r.id as OutfitId} size={84} title="" /> New outfit for Monty:{' '}
                {OUTFITS.find((x) => x.id === r.id)?.name}
              </div>
            ),
          )}
          {finish === 'limit' && restUntil && <RestClock until={restUntil} />}
          <button
            className="btn btn-primary"
            style={{ minWidth: 260 }}
            onClick={async () => {
              if (finish === 'limit') await refresh().catch(() => {});
              navigate(`/app/play/${child.id}`);
            }}
          >
            Back to the map
          </button>
        </div>
      </main>
    );
  }

  const { index, total } = pos;
  // 0 = the question's picture, 1–2 = after each hint, 3 = the walkthrough.
  const visualStep = phase === 'walkthrough' && !warmup ? 3 : phase === 'right' ? Math.min(hintsUsed, 2) : hintsUsed;
  const visual = q ? (visualStep === 0 ? q.visual : q.hintVisuals[visualStep - 1]) : null;
  const taskWorld = task ? skillById(task.skillId)?.world : undefined;
  const title = warmup ? 'Warm-up game' : task ? taskHeading(task.skillId, task.focus) : worldById(worldId as WorldId).name;
  const guest = warmup ? null : guestFor((taskWorld ?? worldId) as WorldId, child.schoolYear);

  return (
    <main className="play">
      <div className="game-top">
        <button
          className="icon-btn"
          aria-label="Back to the map"
          onClick={() => {
            stop();
            navigate(`/app/play/${child.id}`);
          }}
        >
          <HomeIcon />
        </button>
        <div>
          <div className="game-title">
            {title} · question {Math.min(index + 1, total)} of {total}
          </div>
          <div className="dots" aria-hidden>
            {Array.from({ length: total }, (_, i) => (
              <span key={i} className={i < index || (i === index && phase === 'right') ? 'done' : i === index ? 'now' : ''} />
            ))}
          </div>
        </div>
        <span className="pill" aria-label={`${stars} stars`}>
          <StarIcon /> {stars}
        </span>
      </div>

      {q && (
        <div className="game">
          <div className="game-side">
            <div className="say-box" aria-live="polite">
              <span>{text}</span>
              <button className="btn btn-soft" onClick={() => say(text)}>
                <SpeakerIcon size={22} /> Hear Monty again
              </button>
            </div>
            <div className="game-friends">
              <DanceFloor dance={celebrationOf(child.outfit)} on={dancing}>
                <Monty className="monty" colour={child.avatar} outfit={child.outfit} expression={dancing ? 'cheering' : face} title="" />
              </DanceFloor>
              {guest && <CrewMember id={guest} size={96} mood={dancing ? 'cheer' : guestMood} className="game-guest" />}
            </div>
          </div>

          <section className="q-card">
            <div className="q-prompt">
              <h1>{q.prompt}</h1>
              <button className="speak-btn" aria-label="Read it to me" onClick={() => speak(q.speech)}>
                <SpeakerIcon />
              </button>
            </div>
            {visual && (visual.kind !== 'none' || visual.caption) && (
              <div className="q-visual">
                <VisualModel key={`${q.id}-${visualStep}`} visual={visual} choices={q.choices} />
              </div>
            )}
            {q.interaction ? (
              <Activity key={q.id} q={q} phase={phase} onSubmit={answer} />
            ) : (
            <div className="answers">
              {q.choices.map((c) => {
                const cls =
                  phase === 'right' && c === q.answer
                    ? 'right'
                    : phase === 'walkthrough' && c === q.answer
                      ? 'reveal'
                      : tried.includes(c) || (phase === 'walkthrough' && c === chosen)
                        ? 'tried'
                        : '';
                return (
                  <button
                    key={c}
                    className={`answer ${cls}${q.answerFormat === 'time' || q.answerFormat === 'label' ? ' wordy' : ''}`}
                    data-value={c}
                    disabled={phase !== 'ask' || tried.includes(c)}
                    onClick={() => answer(c)}
                  >
                    {q.tileVisuals?.[c] && (
                      <span className="answer-pic">
                        <VisualModel visual={q.tileVisuals[c]} />
                      </span>
                    )}
                    {formatAnswer(c, q.answerFormat, q.labels)}
                  </button>
                );
              })}
            </div>
            )}
            <div className="q-actions">
              {phase === 'right' && earned > 0 && (
                <div className="star-burst" aria-label={`${earned} stars`}>
                  {Array.from({ length: earned }, (_, i) => (
                    <span key={i} style={{ animationDelay: `${i * 120}ms` }}>
                      <StarIcon size={44} />
                    </span>
                  ))}
                </div>
              )}
              {phase === 'ask' && !warmup && (
                <button className="btn btn-yellow" onClick={() => giveHint(q, false)}>
                  <BulbIcon /> Show me how
                </button>
              )}
              {phase === 'walkthrough' && !warmup && (
                <button
                  className="btn btn-primary"
                  onClick={advance}
                >
                  Next
                </button>
              )}
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
