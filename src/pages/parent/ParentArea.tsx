import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Monty } from '../../components/Monty';
import { PinPad } from '../../components/ui';
import { formatAnswer } from '../../lib/content/format';
import { MISTAKE_TEXT } from '../../lib/content/mistakes';
import { SKILLS, WORLDS, skillById } from '../../lib/content/worlds';
import { store, type AttemptRow, type Child, type Feedback, type Progress, type SavedReport, type Task } from '../../lib/data';
import { hashPin, mondayOf } from '../../lib/data/util';
import { buildReport, templateSummary, type ReportFacts } from '../../../supabase/functions/_shared/report.ts';
import { MASTERED, masteryOf, templateById } from '../../lib/engine';
import { isApp } from '../../lib/platform';
import { track, trackOnce } from '../../lib/analytics';
import { useFamily } from '../../lib/family';
import { isMuted, setMuted } from '../../lib/voice/voice';
import { TASK_FOCUS, TASK_LENGTHS, TASK_TIMES, aboveYear, isOpen, skillsByIsland, taskHeading } from '../../lib/tasks';
import { LIMIT_CHOICES, REST_CHOICES, lockedUntil, minutesText, restText, unlockText, windowStart } from '../../lib/screenTime';
import '../../components/ui.css';
import './parent.css';

/** Behind the parent PIN: this week's report, progress so far and settings. */
export function ParentArea() {
  const { parent } = useFamily();
  const [unlocked, setUnlocked] = useState(false);
  const [wrong, setWrong] = useState(false);
  const navigate = useNavigate();

  if (!parent) return null;

  if (!unlocked) {
    return (
      <main className="setup">
        <div className="setup-head">
          <button className="icon-btn" aria-label="Back" onClick={() => navigate(-1)}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M15 5 8 12l7 7" />
            </svg>
          </button>
        </div>
        <h1>Grown-ups only</h1>
        <p className="lead">{wrong ? "That PIN didn't match. Try again." : 'Enter your parent PIN.'}</p>
        <PinPad
          error={wrong}
          onComplete={async (pin) => {
            const ok = (await hashPin(parent.id, pin)) === parent.pinHash;
            setWrong(!ok);
            if (ok) setUnlocked(true);
          }}
        />
      </main>
    );
  }
  return <Dashboard />;
}

function Dashboard() {
  const { parent, children, refresh } = useFamily();
  const navigate = useNavigate();
  const [progress, setProgress] = useState<Record<string, Progress>>({});
  const [muted, setMutedState] = useState(isMuted());

  useEffect(() => {
    Promise.all(children.map(async (c) => [c.id, await store.getProgress(c.id)] as const)).then((rows) =>
      setProgress(Object.fromEntries(rows)),
    );
  }, [children]);

  return (
    <main className="parent">
      <header className="parent-head">
        <h1>Your area</h1>
        <button className="btn btn-outline" onClick={() => navigate('/app/play')}>
          Back to Monty
        </button>
      </header>

      {parent?.pilot && <CheckIn />}

      <section>
        <h2>This week</h2>
        <p className="muted">
          The last 7 days, worked out from how each game went.
          {store.mode === 'supabase' && parent?.reportEmails ? ' A copy comes by email every Sunday morning.' : ''}
        </p>
        <div className="kids">
          {children.map((c) => (
            <ChildSummary key={c.id} child={c} progress={progress[c.id]} />
          ))}
        </div>
      </section>

      <section id="tasks">
        <h2>Tasks</h2>
        <p className="muted">
          Set a short game on one thing, like the 4 times table. It waits on your child's map behind a scroll until they play it.
          Islands stay open, and your child never sees a due date.
        </p>
        <div className="kids">
          {children.map((c) => (
            <TasksCard key={c.id} child={c} progress={progress[c.id]} />
          ))}
        </div>
      </section>

      <section id="screen-time">
        <h2>Screen time</h2>
        <p className="muted">
          Choose how long each child can play. When the time is up, Monty finishes the question, has a rest and shows a countdown
          to when the games open again. Time counts while a game is on screen.
        </p>
        <div className="kids">
          {children.map((c) => (
            <ScreenTimerCard key={c.id} child={c} />
          ))}
        </div>
      </section>

      <section>
        <h2>Settings</h2>
        <div className="card settings">
          <Row label="Monty's voice">
            <button
              className="btn btn-outline"
              onClick={() => {
                setMuted(!muted);
                setMutedState(!muted);
              }}
            >
              {muted ? 'Turn sound on' : 'Turn sound off'}
            </button>
          </Row>
          <Row label="Test Monty's voice">
            <VoiceTest />
          </Row>
          <Row label="Plan">
            <span>Free for every family, paid for by donations.</span>
            {!isApp && (
              <Link to="/donate" className="btn btn-outline">
                Support Monty
              </Link>
            )}
          </Row>
          {store.mode === 'supabase' && (
            <Row label="Sunday email">
              <button
                className="btn btn-outline"
                onClick={async () => {
                  await store.updateParent({ reportEmails: !parent?.reportEmails });
                  await refresh();
                }}
              >
                {parent?.reportEmails ? 'Turn off' : 'Turn on'}
              </button>
            </Row>
          )}
          <Row label="Account">
            <span>{parent?.email}</span>
          </Row>
          <Row label="Data">
            <span className="muted">{store.mode === 'device' ? 'Saved on this device only (demo mode).' : 'Saved to your Monty account.'}</span>
          </Row>
          <div className="settings-actions">
            <button className="btn btn-outline" onClick={() => store.signOut().then(() => navigate('/app'))}>
              Sign out
            </button>
            {!isApp && (
            <button
              className="btn btn-outline"
              onClick={async () => {
                const data = await store.exportAllData();
                const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), ...data }, null, 2)], { type: 'application/json' });
                const a = document.createElement('a');
                a.href = URL.createObjectURL(blob);
                a.download = `monty-data-${new Date().toISOString().slice(0, 10)}.json`;
                a.click();
                URL.revokeObjectURL(a.href);
              }}
            >
              Download all data
            </button>
            )}
            <button
              className="btn btn-outline danger"
              onClick={async () => {
                if (!window.confirm("Delete all your children's data? Their profiles, progress and stickers go. Your account stays. This can't be undone.")) return;
                await store.deleteAllData();
                await refresh();
                navigate('/app');
              }}
            >
              Delete children's data
            </button>
            <button
              className="btn btn-outline danger"
              onClick={async () => {
                if (!window.confirm('Delete your Monty account? This deletes your account, your children\'s profiles and progress. This can\'t be undone.')) return;
                if (!window.confirm('Are you sure? Everything will be deleted now.')) return;
                try {
                  await store.deleteAccount();
                  await refresh();
                  navigate('/app');
                } catch (e) {
                  window.alert((e as Error).message);
                }
              }}
            >
              Delete account
            </button>
          </div>
        </div>
        <p className="muted" style={{ marginTop: 16 }}>
          <Link to="/privacy">Privacy policy</Link>
        </p>
      </section>
    </main>
  );
}

const FACES = ['😟', '🙁', '😐', '🙂', '😄'];

/** The pilot's weekly check-in: three quick questions, editable until the week ends. */
function CheckIn() {
  const [weekStart] = useState(() => mondayOf());
  const [f, setF] = useState<Feedback | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    store
      .feedbackFor(weekStart)
      .then((x) => {
        setF(x ?? { weekStart, rating: null, wouldPay: null, comment: '' });
        setSaved(Boolean(x));
      })
      .catch(() => setF({ weekStart, rating: null, wouldPay: null, comment: '' }));
  }, [weekStart]);

  useEffect(() => {
    if (f && window.location.hash === '#check-in') document.getElementById('check-in')?.scrollIntoView({ behavior: 'smooth' });
  }, [f]);

  if (!f) return null;
  const set = (patch: Partial<Feedback>) => {
    setF({ ...f, ...patch });
    setSaved(false);
  };

  return (
    <section id="check-in">
      <h2>This week's check-in</h2>
      <form
        className="card check-in"
        onSubmit={async (e) => {
          e.preventDefault();
          await store.saveFeedback(f);
          track('check_in_sent', { rating: f.rating, would_pay: f.wouldPay });
          setSaved(true);
        }}
      >
        <fieldset>
          <legend>How did Monty go this week?</legend>
          <div className="faces" role="radiogroup">
            {FACES.map((face, i) => (
              <button
                type="button"
                key={face}
                role="radio"
                aria-checked={f.rating === i + 1}
                aria-label={`${i + 1} out of 5`}
                className={f.rating === i + 1 ? 'on' : ''}
                onClick={() => set({ rating: i + 1 })}
              >
                {face}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>Would you recommend Monty to another family?</legend>
          <div className="choices" role="radiogroup">
            {(['yes', 'maybe', 'no'] as const).map((v) => (
              <button type="button" key={v} role="radio" aria-checked={f.wouldPay === v} className={f.wouldPay === v ? 'on' : ''} onClick={() => set({ wouldPay: v })}>
                {v === 'yes' ? 'Yes' : v === 'maybe' ? 'Maybe' : 'No'}
              </button>
            ))}
          </div>
        </fieldset>
        <label className="field">
          <span>Anything we should know? (optional)</span>
          <textarea rows={3} maxLength={2000} value={f.comment} onChange={(e) => set({ comment: e.target.value })} placeholder="What your child liked, what got in the way, any bugs…" />
        </label>
        <div className="check-in-foot">
          <button className="btn btn-primary" disabled={!f.rating || !f.wouldPay}>
            {saved ? 'Saved, thank you' : 'Send'}
          </button>
          <span className="muted">One check-in a week. You can change it until Sunday.</span>
        </div>
      </form>
    </section>
  );
}


/** Asks the `voice` function for a clip and plays it, so a grown-up can see whether ElevenLabs is working, and why not. */
function VoiceTest() {
  const [state, setState] = useState<{ busy?: boolean; ok?: boolean; text?: string }>({});
  const run = async () => {
    setState({ busy: true, text: 'Asking ElevenLabs… (a new line can take a few seconds)' });
    try {
      const url = await store.voiceClip("Hello! I'm Monty. Let's get counting!");
      if (!url) throw new Error('no clip came back');
      await new Audio(url).play();
      setState({ ok: true, text: "ElevenLabs is working: that's Monty's voice." });
    } catch (e) {
      setState({ ok: false, text: `Not working: ${(e as Error).message}. Monty uses the device's own voice until this is fixed.` });
    }
  };
  return (
    <>
      <button className="btn btn-outline" onClick={run} disabled={state.busy}>
        Play a test line
      </button>
      {state.text && (
        <p className={state.ok === false ? 'error' : 'fineprint'} role="status" style={{ textAlign: 'left', marginTop: 6 }}>
          {state.text}
        </p>
      )}
    </>
  );
}

/** One child's screen timer: how long they can play, how long the rest lasts, and an early unlock. */
function ScreenTimerCard({ child }: { child: Child }) {
  const { refresh } = useFamily();
  const [used, setUsed] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const resting = lockedUntil(child);

  useEffect(() => {
    let live = true;
    store
      .playedSeconds(child.id, windowStart(child).toISOString())
      .then((n) => live && setUsed(Math.floor(n / 60)))
      .catch(() => live && setUsed(null));
    return () => {
      live = false;
    };
  }, [child]);

  const save = async (job: () => Promise<void>) => {
    setBusy(true);
    setError('');
    try {
      await job();
      await refresh();
    } catch (e) {
      console.error(e);
      setError("Couldn't save that just now. Please try again.");
    } finally {
      setBusy(false);
    }
  };
  const setTimer = (limitMinutes: number | null, restMinutes: number) =>
    save(() => store.setScreenTimer(child.id, { limitMinutes, restMinutes }));

  return (
    <article className="card kid screen-timer">
      <div className="kid-head">
        <Monty colour={child.avatar} size={48} title="" expression={resting ? 'sleepy' : 'happy'} />
        <h3>{child.nickname}</h3>
      </div>
      <label className="timer-field">
        <span>Play time</span>
        <select
          value={child.screenLimitMinutes ?? ''}
          disabled={busy}
          onChange={(e) => setTimer(e.target.value ? Number(e.target.value) : null, child.screenRestMinutes)}
        >
          <option value="">No limit</option>
          {LIMIT_CHOICES.map((m) => (
            <option key={m} value={m}>
              {minutesText(m)}
            </option>
          ))}
        </select>
      </label>
      {child.screenLimitMinutes !== null && (
        <label className="timer-field">
          <span>Then rest</span>
          <select value={child.screenRestMinutes} disabled={busy} onChange={(e) => setTimer(child.screenLimitMinutes, Number(e.target.value))}>
            {REST_CHOICES.map((m) => (
              <option key={m} value={m}>
                {restText(m)}
              </option>
            ))}
          </select>
        </label>
      )}
      {resting ? (
        <div className="timer-status resting">
          <span>
            Resting. Games open again <b>{unlockText(resting)}</b>.
          </span>
          <button className="btn btn-outline" disabled={busy} onClick={() => save(() => store.setScreenLock(child.id, null))}>
            Unlock now
          </button>
        </div>
      ) : (
        child.screenLimitMinutes !== null &&
        used !== null && (
          <p className="timer-status muted">
            {used >= child.screenLimitMinutes
              ? 'Play time is used up. Monty rests at the end of the next question.'
              : `${minutesText(Math.max(1, child.screenLimitMinutes - used))} of play left${child.screenRestMinutes === 0 ? ' today' : ''}.`}
          </p>
        )
      )}
      {error && <p className="error">{error}</p>}
    </article>
  );
}

/** The skill a child is shakiest on in their own year: where a task is most likely to help. */
function shakiestSkill(child: Child, progress?: Progress) {
  const mine = SKILLS.filter((s) => s.year === child.schoolYear);
  const played = mine.filter((s) => progress?.mastery[s.id] !== undefined && progress.mastery[s.id] < MASTERED);
  const pool = played.length ? played : mine;
  return [...pool].sort((a, b) => masteryOf(a.id, child.schoolYear, progress?.mastery ?? {}) - masteryOf(b.id, child.schoolYear, progress?.mastery ?? {}))[0]?.id ?? SKILLS[0].id;
}

const shortDate = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

function TasksCard({ child, progress }: { child: Child; progress?: Progress }) {
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [setting, setSetting] = useState(false);
  const [error, setError] = useState('');

  const load = () =>
    store
      .tasksFor(child.id)
      .then(setTasks)
      .catch(() => setTasks([]));
  useEffect(() => {
    load();
  }, [child.id]);

  const open = (tasks ?? []).filter(isOpen);
  const done = (tasks ?? []).filter((t) => !isOpen(t) && t.results.length).slice(0, 3);

  const close = async (t: Task) => {
    setError('');
    try {
      await store.closeTask(t.id);
      await load();
    } catch {
      setError("Couldn't take that off the map just now. Please try again.");
    }
  };

  return (
    <article className="card kid tasks-card">
      <div className="kid-head">
        <Monty colour={child.avatar} size={48} title="" />
        <h3>{child.nickname}</h3>
      </div>
      {tasks === null ? (
        <p className="muted">Loading…</p>
      ) : (
        <>
          {open.length === 0 && done.length === 0 && !setting && <p className="muted">No tasks yet.</p>}
          {open.map((t) => (
            <div key={t.id} className="task-row">
              <div>
                <strong>{taskHeading(t.skillId, t.focus)}</strong>
                <span className="muted">
                  {t.questionCount} questions · {t.times > 1 ? `played ${t.playsDone} of ${t.times}` : 'not played yet'}
                  {t.dueOn ? ` · by ${shortDate(t.dueOn)}` : ''}
                  {t.setter === 'teacher' ? ' · set by school' : ''}
                </span>
                {t.results.length > 0 && <TaskResultLine task={t} />}
              </div>
              {t.setter === 'parent' && (
                <button className="btn btn-outline btn-small" onClick={() => close(t)}>
                  Take off map
                </button>
              )}
            </div>
          ))}
          {done.map((t) => (
            <div key={t.id} className="task-row done">
              <div>
                <strong>{taskHeading(t.skillId, t.focus)}</strong>
                <span className="muted">{t.finishedAt ? `Done ${shortDate(t.finishedAt)}` : 'Taken off the map'}</span>
                <TaskResultLine task={t} />
              </div>
            </div>
          ))}
          {setting ? (
            <SetTaskForm
              child={child}
              progress={progress}
              onCancel={() => setSetting(false)}
              onSaved={async () => {
                setSetting(false);
                await load();
              }}
            />
          ) : (
            <button className="btn btn-primary" onClick={() => setSetting(true)} disabled={open.length >= 3}>
              Set a task
            </button>
          )}
          {open.length >= 3 && !setting && <p className="muted small">Three tasks are waiting. Take one off the map to set another.</p>}
        </>
      )}
      {error && <p className="error">{error}</p>}
    </article>
  );
}

/** How the last play went: "8 of 10 right first time, 2 hints. Spotted: …". */
function TaskResultLine({ task }: { task: Task }) {
  const r = task.results[task.results.length - 1];
  if (!r) return null;
  const change = r.masteryAfter - r.masteryBefore;
  return (
    <span className="task-result">
      {task.results.length > 1 ? 'Last time: ' : ''}
      {r.rightFirstTime} of {r.questions} right first time, {r.hints} {r.hints === 1 ? 'hint' : 'hints'}
      {change !== 0 ? `; ${taskHeading(task.skillId, null).toLowerCase()} went from ${r.masteryBefore}% to ${r.masteryAfter}%` : ''}.
      {r.mistakes[0] ? ` Monty spotted: ${MISTAKE_TEXT[r.mistakes[0]]}` : ''}
    </span>
  );
}

function SetTaskForm({ child, progress, onCancel, onSaved }: { child: Child; progress?: Progress; onCancel: () => void; onSaved: () => void }) {
  const [skillId, setSkillId] = useState(() => shakiestSkill(child, progress));
  const [focus, setFocus] = useState<number[]>([]);
  const [length, setLength] = useState<number>(10);
  const [times, setTimes] = useState<number>(1);
  const [dueOn, setDueOn] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const parts = TASK_FOCUS[skillId];
  const above = aboveYear(skillId, child.schoolYear);
  const id = `task-${child.id}`;

  const save = async () => {
    setBusy(true);
    setError('');
    try {
      // Every part ticked is the same as the whole skill.
      const chosen = parts && focus.length && focus.length < parts.length ? [...focus].sort((a, b) => a - b) : null;
      await store.setTask({ childIds: [child.id], skillId, focus: chosen, questionCount: length, times, dueOn: dueOn || null });
      track('task_set', { skill: skillId, length, times });
      onSaved();
    } catch (e) {
      console.error(e);
      setError("Couldn't set that task just now. Please try again.");
      setBusy(false);
    }
  };

  return (
    <form
      className="task-form"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <label className="task-field">
        <span>What to practise</span>
        <select
          value={skillId}
          onChange={(e) => {
            setSkillId(e.target.value);
            setFocus([]);
          }}
        >
          {skillsByIsland().map((w) => (
            <optgroup key={w.world} label={w.name}>
              {w.skills.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} (Year {s.year})
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
      {parts && (
        <fieldset className="task-field">
          <legend>Which times tables?</legend>
          <div className="task-chips">
            {parts.map((p) => (
              <label key={p} className={`chip${focus.includes(p) ? ' on' : ''}`}>
                <input
                  type="checkbox"
                  checked={focus.includes(p)}
                  onChange={(e) => setFocus((f) => (e.target.checked ? [...f, p] : f.filter((x) => x !== p)))}
                />
                {p} times table
              </label>
            ))}
          </div>
          <span className="muted small">Tick none for all of them.</span>
        </fieldset>
      )}
      {above && (
        <p className="task-warn" role="note">
          This is Year {above} work; {child.nickname} is in Year {child.schoolYear}. You can still set it.
        </p>
      )}
      <fieldset className="task-field">
        <legend>Questions</legend>
        <div className="task-chips">
          {TASK_LENGTHS.map((n) => (
            <label key={n} className={`chip${length === n ? ' on' : ''}`}>
              <input type="radio" name={`${id}-length`} checked={length === n} onChange={() => setLength(n)} />
              {n}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="task-field">
        <span>Times to play</span>
        <select value={times} onChange={(e) => setTimes(Number(e.target.value))}>
          {TASK_TIMES.map((n) => (
            <option key={n} value={n}>
              {n === 1 ? 'Once' : `${n} times`}
            </option>
          ))}
        </select>
      </label>
      <label className="task-field">
        <span>Due (optional, only you see it)</span>
        <input type="date" value={dueOn} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setDueOn(e.target.value)} />
      </label>
      <div className="task-form-actions">
        <button type="submit" className="btn btn-primary" disabled={busy}>
          Set task
        </button>
        <button type="button" className="btn btn-outline" onClick={onCancel} disabled={busy}>
          Cancel
        </button>
      </div>
      {error && <p className="error">{error}</p>}
    </form>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="row">
      <strong>{label}</strong>
      <div>{children}</div>
    </div>
  );
}

function ChildSummary({ child, progress }: { child: Child; progress?: Progress }) {
  const worlds = WORLDS.filter((w) => w.available);
  return (
    <article className="card kid">
      <div className="kid-head">
        <Monty colour={child.avatar} size={64} title="" />
        <div>
          <h3>{child.nickname}</h3>
          <span className="muted">Year {child.schoolYear}</span>
        </div>
      </div>
      {!child.placedAt ? (
        <p className="muted">Hasn't played the warm-up game yet.</p>
      ) : (
        <>
          {progress && <WeekReport child={child} progress={progress} />}
          <div className="stats">
            <div>
              <b>{progress?.totalStars ?? 0}</b>
              <span>stars</span>
            </div>
            <div>
              <b>{progress?.sessionsFinished ?? 0}</b>
              <span>games finished</span>
            </div>
          </div>
          {worlds.map((w) => (
            <div key={w.id} className="skills">
              <h4>{w.name}</h4>
              <ul>
                {SKILLS.filter((s) => s.world === w.id && s.year <= child.schoolYear).map((s) => {
                  const pct = masteryOf(s.id, child.schoolYear, progress?.mastery ?? {});
                  return (
                    <li key={s.id}>
                      <span>{s.name}</span>
                      <span className="bar" aria-label={`${pct}%`}>
                        <span style={{ width: `${pct}%` }} className={pct >= MASTERED ? 'done' : ''} />
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          <RecentAnswers childId={child.id} />
        </>
      )}
    </article>
  );
}

/** The weekly report: live from this week's play, with Sunday's AI-written summary when there is one. */
function WeekReport({ child, progress }: { child: Child; progress: Progress }) {
  const [state, setState] = useState<{ facts: ReportFacts; saved: SavedReport | null } | null>(null);

  useEffect(() => {
    let live = true;
    const now = new Date();
    const since = new Date(now.getTime() - 8 * 86400000).toISOString();
    Promise.all([store.weekActivity(child.id, since), store.latestReport(child.id).catch(() => null)]).then(([week, saved]) => {
      if (!live) return;
      trackOnce('report_viewed', { has_saved_report: Boolean(saved) });
      const facts = buildReport({
        now,
        schoolYear: child.schoolYear,
        skills: SKILLS.filter((s) => WORLDS.find((w) => w.id === s.world)?.available).map((s) => ({ id: s.id, name: s.name, year: s.year })),
        mastery: progress.mastery,
        previouslyMastered: saved?.facts.masteredNow ?? null,
        sessions: week.sessions,
        attempts: week.attempts,
      });
      setState({ facts, saved });
    });
    return () => {
      live = false;
    };
  }, [child, progress]);

  if (!state) return null;
  const { facts: f, saved } = state;
  const fmt = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

  return (
    <div className="report">
      <div className="stats">
        <div>
          <b>{f.daysPlayed}</b>
          <span>{f.daysPlayed === 1 ? 'day played' : 'days played'}</span>
        </div>
        <div>
          <b>{f.minutes}</b>
          <span>minutes</span>
        </div>
        <div>
          <b>{f.questions}</b>
          <span>questions</span>
        </div>
      </div>
      <p className="report-summary">{templateSummary(f, child.nickname)}</p>
      <dl className="report-facts">
        {f.skillsMastered.length > 0 && (
          <>
            <dt>{f.firstReport ? 'Secure so far' : 'Mastered this week'}</dt>
            <dd>{f.skillsMastered.join(', ')}</dd>
          </>
        )}
        <dt>Skill to watch</dt>
        <dd>{f.skillToWatch ?? 'Nothing tricky this week'}</dd>
        {f.mistakePattern && (
          <>
            <dt>Mistake pattern</dt>
            <dd>
              {f.mistakePattern.text} <span className="muted">· {f.mistakePattern.count}×</span>
            </dd>
          </>
        )}
        {f.homeActivity && (
          <>
            <dt>2-minute home activity</dt>
            <dd>
              {f.homeActivity.text} <span className="muted">({f.homeActivity.skill})</span>
            </dd>
          </>
        )}
      </dl>
      {f.readyForNextYear && (
        <p className="report-ready">
          {child.nickname} has mastered every Year {child.schoolYear} skill so far: a sign they're ready for Year{' '}
          {child.schoolYear + 1} maths.
        </p>
      )}
      {saved && (
        <div className="report-saved">
          <h4>Sunday's report, week from {fmt(saved.weekStart)}</h4>
          <p>{saved.summary}</p>
        </div>
      )}
      <p className="muted small">
        {fmt(f.from)} to {fmt(f.to)}
      </p>
    </div>
  );
}

/** The last answers, so a parent watching can see where their child gets stuck. */
function RecentAnswers({ childId }: { childId: string }) {
  const [rows, setRows] = useState<AttemptRow[] | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    store.recentAttempts(childId, 60).then(setRows).catch(() => setRows([]));
  }, [childId]);

  if (!rows || rows.length === 0) return null;

  const tags = new Map<string, number>();
  for (const r of rows) if (r.mistakeTag && r.mistakeTag !== 'guess') tags.set(r.mistakeTag, (tags.get(r.mistakeTag) ?? 0) + 1);
  const patterns = [...tags.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
  const shown = open ? rows : rows.slice(0, 8);

  return (
    <div className="recent">
      <h4>Mistakes Monty noticed</h4>
      {patterns.length ? (
        <ul className="patterns">
          {patterns.map(([tag, n]) => (
            <li key={tag}>
              {MISTAKE_TEXT[tag as keyof typeof MISTAKE_TEXT]} <span className="muted">· {n}×</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">No repeated mistakes yet.</p>
      )}
      <h4>Recent answers</h4>
      <table className="answers-log">
        <thead>
          <tr>
            <th>Skill</th>
            <th>Numbers</th>
            <th>Answered</th>
            <th>How it went</th>
          </tr>
        </thead>
        <tbody>
          {shown.map((r, i) => {
            const skill = skillById(templateById(r.templateId)?.skillId ?? '');
            return (
              <tr key={`${r.createdAt}-${i}`}>
                <td>{skill?.name ?? r.templateId}</td>
                <td>{r.numbersUsed.join(', ')}</td>
                <td>{formatAnswer(r.answerGiven, templateById(r.templateId)?.answerFormat, templateById(r.templateId)?.labels)}</td>
                <td className={r.isCorrect ? 'good' : 'miss'}>
                  {r.isCorrect
                    ? r.hintsUsed === 0
                      ? 'Right first time'
                      : `Right after ${r.hintsUsed} hint${r.hintsUsed > 1 ? 's' : ''}`
                    : MISTAKE_TEXT[r.mistakeTag ?? 'guess']}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {rows.length > 8 && (
        <button className="link-btn" onClick={() => setOpen(!open)}>
          {open ? 'Show fewer' : `Show all ${rows.length}`}
        </button>
      )}
    </div>
  );
}
