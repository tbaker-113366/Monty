import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Monty } from '../../components/Monty';
import { PinPad } from '../../components/ui';
import { SKILLS, WORLDS } from '../../lib/content/worlds';
import { store, type Child, type Progress } from '../../lib/data';
import { hashPin, localDate } from '../../lib/data/util';
import { MASTERED } from '../../lib/engine';
import { useFamily } from '../../lib/family';
import { isMuted, setMuted } from '../../lib/voice/voice';
import '../../components/ui.css';
import './parent.css';

/** Behind the parent PIN: progress so far and settings. The weekly report arrives in Phase 3. */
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

  const trialEnds = parent?.trialStartedAt ? new Date(new Date(parent.trialStartedAt).getTime() + 14 * 86400000) : null;

  return (
    <main className="parent">
      <header className="parent-head">
        <h1>Your area</h1>
        <button className="btn btn-outline" onClick={() => navigate('/app/play')}>
          Back to Monty
        </button>
      </header>

      <section>
        <h2>This week</h2>
        <p className="muted">
          Monty's full weekly report, with the mistake pattern he spotted and a 2-minute home activity, arrives every
          Sunday once reports are switched on.
        </p>
        <div className="kids">
          {children.map((c) => (
            <ChildSummary key={c.id} child={c} progress={progress[c.id]} />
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
          <Row label="Plan">
            <span>
              {parent?.plan === 'yearly' ? 'Yearly, £59' : 'Monthly, £7.99'} · free trial
              {trialEnds ? ` until ${trialEnds.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}` : ''}
            </span>
          </Row>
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
            <button
              className="btn btn-outline danger"
              onClick={async () => {
                if (!window.confirm("Delete all your children's data? This can't be undone.")) return;
                await store.deleteAllData();
                await refresh();
                navigate('/app');
              }}
            >
              Delete all data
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

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="row">
      <strong>{label}</strong>
      <div>{children}</div>
    </div>
  );
}

function ChildSummary({ child, progress }: { child: Child; progress?: Progress }) {
  const [weekStart] = useState(() => localDate(new Date(Date.now() - 6 * 86400000)));
  const daysThisWeek = progress?.daysPlayed.filter((d) => d >= weekStart).length ?? 0;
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
          <div className="stats">
            <div>
              <b>{daysThisWeek}</b>
              <span>days played this week</span>
            </div>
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
                  const pct = progress?.mastery[s.id] ?? 0;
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
        </>
      )}
    </article>
  );
}
