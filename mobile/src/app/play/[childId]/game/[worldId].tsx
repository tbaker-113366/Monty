/**
 * One round, for the app: the warm-up (worldId "warm-up"), a daily round on one island, or a
 * grown-up's task (?task=<id>). A port of the website's Game (src/pages/play/Game.tsx): the same
 * rules for hints, walkthroughs, stars, mastery, tasks and the screen timer, from the same shared
 * code. Still to come in the app: the dance, the joke celebration and the screen-rest clock.
 */
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Pressable, StyleSheet, Text, View } from 'react-native';
import type { MistakeTag, Question, WorldId } from '@shared/content/types';
import { skillById, worldById } from '@shared/content/worlds';
import { formatAnswer } from '@shared/content/format';
import { store, type Task } from '@shared/data';
import { BREAK_AFTER_MS, Warmup, masteryOf, planSession, planTask, similarQuestion, starsFor, updateMastery, type Mastery } from '@shared/engine';
import { useFamily } from '@shared/family';
import { OUTFITS, STICKERS, newRewards, type OutfitId, type Reward, type StickerId } from '@shared/rewards';
import { GRACE_MS, limitSeconds, restEnd, windowStart } from '@shared/screenTime';
import { isOpen, taskHeading, topMistakes } from '@shared/tasks';
import { useChild } from '@shared/useChild';
import { line } from '@shared/voice/lines';
import { chime } from '@shared/voice/sounds';
import { say, stop, warm } from '@shared/voice/voice';
import { CrewMember, guestFor } from '../../../../components/Crew';
import { BulbIcon, HomeIcon, SpeakerIcon, StarIcon } from '../../../../components/icons';
import { Keypad } from '../../../../components/Keypad';
import { Monty, type Expression } from '../../../../components/Monty';
import { Screen } from '../../../../components/Screen';
import { Sticker } from '../../../../components/Sticker';
import { VisualModel } from '../../../../components/Visual';
import { Button, Card, IconButton } from '../../../../components/ui';
import { C, F, R } from '../../../../theme';

type Phase = 'ask' | 'right' | 'walkthrough';
type Finish = null | 'done' | 'break' | 'limit';

/** The last sentence of a walkthrough is Monty's short "because". */
const because = (q: Question) => {
  const parts = q.walkthrough.split(/(?<=[.!])\s+/);
  return parts[parts.length - 1];
};

export default function Game() {
  const { childId, worldId, task: taskId } = useLocalSearchParams<{ childId: string; worldId: string; task?: string }>();
  const warmup = worldId === 'warm-up';
  const { child, progress, loading } = useChild(childId);
  const { refresh } = useFamily();
  const [task, setTask] = useState<Task | null | undefined>(taskId ? undefined : null);
  const toMap = useCallback(() => router.replace({ pathname: '/play/[childId]', params: { childId: childId! } }), [childId]);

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
    alive: true,
    limit: null as number | null,
    usedBefore: 0,
    played: 0,
    lastTick: 0,
    savedPlayed: 0,
    onScreen: true,
    ended: false,
    task: null as Task | null,
    firstTry: 0,
    hints: 0,
    mistakes: [] as (MistakeTag | null)[],
    masteryBefore: 0,
  });

  useEffect(() => {
    if (!taskId || !childId) return;
    let live = true;
    store
      .tasksFor(childId)
      .then((all) => {
        if (!live) return;
        const t = all.find((x) => x.id === taskId && isOpen(x)) ?? null;
        if (!t) toMap();
        setTask(t);
      })
      .catch(() => live && toMap());
    return () => {
      live = false;
    };
  }, [taskId, childId, toMap]);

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
      setFace('thinking');
      speak(followUp ? `${line('similar')} ${next.speech}` : next.speech);
    },
    [speak],
  );

  /** Adds the time since the last tick, while the app is on screen. */
  const tick = useCallback(() => {
    const s = g.current;
    const now = Date.now();
    if (s.lastTick && s.onScreen) s.played += Math.min(now - s.lastTick, 15_000) / 1000;
    s.lastTick = now;
    s.onScreen = AppState.currentState === 'active';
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
      const kind = overLimit() ? 'limit' : wanted;
      stop();
      setFinish(kind);
      setFace(kind === 'done' ? 'cheering' : 'happy');
      let rewards: Reward[] = [];
      if (kind === 'limit') store.setScreenLock(childId!, restEnd(child!).toISOString()).catch(console.error);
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
        rewards = newRewards({ sessionsFinished: p.sessionsFinished, mastery: s.warm ? {} : p.mastery, year: child!.schoolYear, owned: p.rewards });
        await store.grantRewards(childId!, rewards);
        if (s.warm) await refresh();
      } catch (e) {
        console.error(e);
      }
      if (!s.alive) return;
      setWon(rewards);
      const extra = [taskLine, rewards.some((r) => r.type === 'sticker') ? line('sticker') : '', rewards.some((r) => r.type === 'outfit') ? line('outfit') : ''].join(' ');
      if (kind === 'limit') speak(`${line('timeUp')} ${extra}`.trim());
      else if (kind === 'break') speak(`${line('breakTime')} ${extra}`.trim());
      else if (s.warm) speak(`${line('warmupDone')} ${line('sessionEnd', { stars: s.stars, name: child?.nickname ?? '' })} ${extra}`.trim());
      else speak(`${line('sessionEnd', { stars: s.stars, name: child?.nickname ?? '' })} ${extra}`.trim());
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [childId, child, speak, refresh, tick],
  );

  const advance = useCallback(() => {
    const s = g.current;
    if (!s.alive) return;
    s.index += 1;
    tick();
    if (!s.warm && overLimit()) return void end('limit');
    if (Date.now() - s.startedAt > BREAK_AFTER_MS) return void end('break');
    if (s.warm) {
      if (s.warm.done) return void end('done');
      return present(s.warm.next());
    }
    if (s.index >= s.queue.length) return void end('done');
    present(s.queue[s.index]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [end, present, tick]);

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
      store
        .playedSeconds(child.id, windowStart(child).toISOString())
        .then((used) => {
          s.usedBefore = used;
          if (!s.alive || s.warm || !overLimit()) return;
          s.alive = false;
          stop();
          store.setScreenLock(child.id, restEnd(child).toISOString()).then(refresh).catch(console.error).finally(toMap);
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
      store
        .recentAttempts(child.id, 60)
        .catch(() => [])
        .then((history) => {
          if (!s.alive) return;
          s.queue = task
            ? planTask({ skillId: task.skillId, focus: task.focus, length: task.questionCount }, child.schoolYear, s.mastery, Math.random, history)
            : planSession(worldId as WorldId, child.schoolYear, s.mastery, Math.random, undefined, history);
          warm([line('similar'), ...s.queue.map((x) => x.speech)], true);
          present(s.queue[0]);
        });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [child, progress, task, warmup, worldId, present, speak]);

  useEffect(() => {
    const s = g.current;
    s.alive = true;
    return () => {
      s.alive = false;
      stop();
      if (!s.ended && s.sessionId) {
        if (s.lastTick && s.onScreen) s.played += Math.min(Date.now() - s.lastTick, 15_000) / 1000;
        store.tickSession(s.sessionId, s.played).catch(console.error);
      }
    };
  }, []);

  // The screen timer's heartbeat, and time away from the app (another app, the phone locked) not counting.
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
    const sub = AppState.addEventListener('change', () => tick());
    return () => {
      clearInterval(beat);
      sub.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick, end]);

  if (loading || task === undefined) return null;
  if (!child) return <Redirect href="/" />;
  if (!warmup && !child.placedAt) return <Redirect href={{ pathname: '/play/[childId]/game/[worldId]', params: { childId: child.id, worldId: 'warm-up' } }} />;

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
      setFace('cheering');
      s.warm?.record(q, hintsUsed === 0);
      if (hintsUsed === 0 && tried.length === 0 && !isFollowUp) s.firstTry += 1;
      saveMastery(q, outcome);
      chime();
      await speak(`${line('correct')} ${because(q)}`);
      setTimeout(advance, 500);
      return;
    }
    s.mistakes.push(q.mistakeFor[n] ?? null);

    if (s.warm) {
      s.warm.record(q, false);
      setPhase('walkthrough');
      setFace('encouraging');
      await speak(`${line('warmupWrong')} ${because(q)}`);
      setTimeout(advance, 700);
      return;
    }

    setTried((t) => [...t, n]);
    await giveHint(q, true);
  };

  if (finish) {
    return (
      <Screen scroll style={st.finish}>
        <Monty colour={child.avatar} outfit={child.outfit} expression={face} size={160} title="" />
        <Text style={st.h1}>{finish === 'limit' ? 'Time for a rest!' : finish === 'break' ? 'Time for a break!' : warmup ? 'You did it!' : 'Brilliant playing!'}</Text>
        <View style={st.bigStars}>
          <StarIcon size={52} />
          <Text style={st.bigStarsText}>{stars}</Text>
        </View>
        <Text style={st.lead}>{text}</Text>
        {won.map((r) => (
          <Card key={r.id} style={st.reveal}>
            {r.type === 'sticker' ? <Sticker id={r.id as StickerId} size={72} /> : <Monty colour={child.avatar} outfit={r.id as OutfitId} size={72} title="" />}
            <Text style={st.revealText}>
              {r.type === 'sticker' ? `New sticker: ${STICKERS.find((x) => x.id === r.id)?.name}` : `New outfit for Monty: ${OUTFITS.find((x) => x.id === r.id)?.name}`}
            </Text>
          </Card>
        ))}
        <Button
          label="Back to the map"
          onPress={async () => {
            if (finish === 'limit') await refresh().catch(() => {});
            toMap();
          }}
        />
      </Screen>
    );
  }

  const { index, total } = pos;
  const visualStep = phase === 'walkthrough' && !warmup ? 3 : phase === 'right' ? Math.min(hintsUsed, 2) : hintsUsed;
  const visual = q ? (visualStep === 0 ? q.visual : q.hintVisuals[visualStep - 1]) : null;
  const taskWorld = task ? skillById(task.skillId)?.world : undefined;
  const title = warmup ? 'Warm-up game' : task ? taskHeading(task.skillId, task.focus) : worldById(worldId as WorldId).name;
  const guest = warmup ? null : guestFor((taskWorld ?? worldId) as WorldId, child.schoolYear);

  return (
    <Screen scroll>
      <View style={st.top}>
        <IconButton
          label="Back to the map"
          onPress={() => {
            stop();
            toMap();
          }}
        >
          <HomeIcon size={24} />
        </IconButton>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={st.gameTitle} numberOfLines={1}>
            {title} · question {Math.min(index + 1, total)} of {total}
          </Text>
          <View style={st.dots}>
            {Array.from({ length: total }, (_, i) => (
              <View key={i} style={[st.dot, (i < index || (i === index && phase === 'right')) && { backgroundColor: C.green }, i === index && phase !== 'right' && { backgroundColor: C.yellow }]} />
            ))}
          </View>
        </View>
        <View style={st.pill} accessibilityLabel={`${stars} stars`}>
          <StarIcon size={22} />
          <Text style={st.pillText}>{stars}</Text>
        </View>
      </View>

      <View style={st.sayRow}>
        <Monty colour={child.avatar} outfit={child.outfit} expression={face} size={90} title="" />
        {guest && <CrewMember id={guest} size={62} />}
        <Pressable accessibilityRole="button" accessibilityLabel="Hear Monty again" onPress={() => say(text)} style={st.sayBox}>
          <Text style={st.sayText} accessibilityLiveRegion="polite">
            {text}
          </Text>
          <SpeakerIcon size={22} />
        </Pressable>
      </View>

      {q && (
        <Card style={st.qCard}>
          <View style={st.prompt}>
            <Text style={st.promptText}>{q.prompt}</Text>
            <IconButton label="Read it to me" onPress={() => speak(q.speech)}>
              <SpeakerIcon size={22} />
            </IconButton>
          </View>
          {visual && (visual.kind !== 'none' || visual.caption) ? <VisualModel key={`${q.id}-${visualStep}`} visual={visual} choices={q.choices} /> : null}

          {q.interaction?.kind === 'keypad' ? (
            <Keypad key={q.id} q={q} phase={phase} onSubmit={answer} unit={q.interaction.unit} />
          ) : q.interaction ? (
            <Text style={st.todo}>This kind of game isn't in the app yet.</Text>
          ) : (
            <View style={st.answers}>
              {q.choices.map((c) => {
                const right = phase === 'right' && c === q.answer;
                const reveal = phase === 'walkthrough' && c === q.answer;
                const off = tried.includes(c) || (phase === 'walkthrough' && c === chosen);
                const wordy = q.answerFormat === 'time' || q.answerFormat === 'label';
                return (
                  <Pressable
                    key={c}
                    accessibilityRole="button"
                    accessibilityLabel={formatAnswer(c, q.answerFormat, q.labels)}
                    disabled={phase !== 'ask' || tried.includes(c)}
                    onPress={() => answer(c)}
                    style={({ pressed }) => [
                      st.answer,
                      wordy && st.wordy,
                      right && { backgroundColor: C.greenSoft, borderColor: C.green },
                      reveal && { backgroundColor: C.yellow },
                      off && { opacity: 0.35 },
                      pressed && { transform: [{ translateY: 2 }] },
                    ]}
                  >
                    {q.tileVisuals?.[c] ? <VisualModel visual={q.tileVisuals[c]} /> : null}
                    <Text style={[st.answerText, wordy && { fontSize: 22 }]}>{formatAnswer(c, q.answerFormat, q.labels)}</Text>
                  </Pressable>
                );
              })}
            </View>
          )}

          <View style={st.actions}>
            {phase === 'right' && earned > 0 && (
              <View style={st.burst} accessibilityLabel={`${earned} stars`}>
                {Array.from({ length: earned }, (_, i) => (
                  <StarIcon key={i} size={44} />
                ))}
              </View>
            )}
            {phase === 'ask' && !warmup && <Button label="Show me how" kind="yellow" icon={<BulbIcon size={22} />} onPress={() => giveHint(q, false)} />}
            {phase === 'walkthrough' && !warmup && <Button label="Next" onPress={advance} />}
          </View>
        </Card>
      )}
    </Screen>
  );
}

const st = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  gameTitle: { fontFamily: F.bodyBold, fontSize: 15, color: C.inkSoft },
  dots: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 4, justifyContent: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5, borderWidth: 2, borderColor: C.ink, backgroundColor: C.white },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, height: 44, borderRadius: R.pill, borderWidth: 3, borderColor: C.ink, backgroundColor: C.white },
  pillText: { fontFamily: F.displayBold, fontSize: 20, color: C.ink },
  sayRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  sayBox: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.white, borderWidth: 3, borderColor: C.ink, borderRadius: R.md, padding: 12 },
  sayText: { flex: 1, fontFamily: F.bodyBold, fontSize: 17, color: C.ink, lineHeight: 23 },
  qCard: { gap: 16, alignItems: 'center' },
  prompt: { flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'stretch', justifyContent: 'center' },
  promptText: { flexShrink: 1, fontFamily: F.displayBold, fontSize: 32, color: C.ink, textAlign: 'center' },
  answers: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center' },
  answer: { minWidth: 130, minHeight: 84, paddingHorizontal: 14, borderRadius: R.md, borderWidth: 3, borderColor: C.ink, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  wordy: { minWidth: 160 },
  answerText: { fontFamily: F.displayBold, fontSize: 36, color: C.ink },
  actions: { alignItems: 'center', gap: 10, minHeight: 56 },
  burst: { flexDirection: 'row', gap: 6 },
  todo: { fontFamily: F.body, fontSize: 16, color: C.inkQuiet, textAlign: 'center' },
  finish: { alignItems: 'center', paddingTop: 32 },
  h1: { fontFamily: F.displayBold, fontSize: 32, color: C.ink, textAlign: 'center' },
  bigStars: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bigStarsText: { fontFamily: F.displayBold, fontSize: 44, color: C.ink },
  lead: { fontFamily: F.body, fontSize: 18, color: C.inkSoft, textAlign: 'center', maxWidth: 480, lineHeight: 26 },
  reveal: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  revealText: { fontFamily: F.bodyBold, fontSize: 17, color: C.ink, flexShrink: 1 },
});
