import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Monty } from '../../components/Monty';
import { VoicePicker } from '../../components/VoicePicker';
import { BinIcon, ChatCheckIcon, LockIcon, PersonIcon, PlayIcon, ShieldIcon, SpeakerIcon, TimerIcon } from '../../components/icons';
import { InfoItem, PinPad, SetupHeader } from '../../components/ui';
import type { Year } from '../../lib/content/types';
import { store, type Avatar, type Plan } from '../../lib/data';
import { hashPin } from '../../lib/data/util';
import { track, trackOnce } from '../../lib/analytics';
import { isApp } from '../../lib/platform';
import { useFamily } from '../../lib/family';
import { DEFAULT_VOICE, type VoiceId } from '../../lib/voice/voices';
import { ConfirmEmailNote, ProviderButtons } from './SignIn';

type Step = 1 | 2 | 3 | 4 | 5;

/**
 * Parent setup, about 5 minutes: account → privacy consent → add child →
 * free trial → parent PIN → all set. Resumes at the first unfinished step.
 */
export function Setup() {
  const { loading, setupStep } = useFamily();
  const navigate = useNavigate();
  // null = follow the first unfinished step; set when the parent goes back.
  const [chosen, setView] = useState<Step | 'done' | null>(null);

  if (loading) return null;
  const view = chosen ?? setupStep;

  const back = (from: Step) => (from === 1 ? navigate('/app') : setView((from - 1) as Step));
  const next = (from: Step) => setView(from === 5 ? 'done' : ((from + 1) as Step));

  switch (view) {
    case 1:
      return <AccountStep onBack={() => back(1)} onDone={() => next(1)} />;
    case 2:
      return <ConsentStep onBack={() => back(2)} onDone={() => next(2)} />;
    case 3:
      return <ChildStep onBack={() => back(3)} onDone={() => next(3)} />;
    case 4:
      return <TrialStep onBack={() => back(4)} onDone={() => next(4)} />;
    case 5:
      return <PinStep onBack={() => back(5)} onDone={() => next(5)} />;
    default:
      return <AllSet />;
  }
}

interface StepProps {
  onBack: () => void;
  onDone: () => void;
}

function AccountStep({ onBack, onDone }: StepProps) {
  const { parent, refresh } = useFamily();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 8) return setError('Use at least 8 characters for your password.');
    setBusy(true);
    setError(null);
    try {
      const result = await store.signUp(email.trim(), password);
      track('signup_completed'); // still the anonymous visit id, so it joins up with the website pageviews
      if (result === 'confirm-email') return setConfirming(true);
      await refresh();
      onDone();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (confirming) {
    return (
      <main className="setup">
        <SetupHeader step={1} onBack={() => setConfirming(false)} />
        <h1>Check your email</h1>
        <p className="lead">
          We've sent a link to <strong>{email.trim()}</strong>. Tap it to confirm your account and you'll come straight back here to carry on.
        </p>
        <ConfirmEmailNote email={email.trim()} />
        <div className="setup-foot" style={{ marginTop: 'auto' }}>
          <Link to="/app/signin" className="btn btn-outline btn-block">
            I've confirmed: sign in
          </Link>
        </div>
      </main>
    );
  }

  if (parent) {
    return (
      <main className="setup">
        <SetupHeader step={1} onBack={onBack} />
        <h1>Your parent account</h1>
        <p className="lead">You're signed in as {parent.email}.</p>
        <div className="setup-foot" style={{ marginTop: 'auto' }}>
          <button className="btn btn-primary btn-block" onClick={onDone}>
            Continue
          </button>
          <button className="link-btn" onClick={() => store.signOut()}>
            Sign out
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="setup">
      <SetupHeader step={1} onBack={onBack} />
      <h1>Create your parent account</h1>
      <p className="lead">Only grown-ups have accounts. Your child just taps their picture to play.</p>
      <form className="setup-body" onSubmit={submit}>
        <ProviderButtons onError={setError} />
        {store.mode === 'supabase' && !isApp && <div className="divider">or use email</div>}
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="email" required placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete="new-password" required placeholder="At least 8 characters" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {store.mode === 'device' && (
          <p className="fineprint" style={{ textAlign: 'left' }}>
            Demo mode: this account is saved on this device only.
          </p>
        )}
        {error && <p className="error">{error}</p>}
        <div className="setup-foot" style={{ marginTop: 'auto' }}>
          <button className="btn btn-primary btn-block" disabled={busy}>
            Create account
          </button>
          <p className="fineprint">
            By continuing you confirm you're 18 or over and agree to the <Link to="/terms">Terms</Link> and{' '}
            <Link to="/privacy">Privacy policy</Link>.
          </p>
        </div>
      </form>
    </main>
  );
}

function ConsentStep({ onBack, onDone }: StepProps) {
  const { parent, refresh } = useFamily();
  const [agreed, setAgreed] = useState(Boolean(parent?.consentGivenAt));
  const go = async () => {
    if (!parent?.consentGivenAt) {
      await store.updateParent({ consentGivenAt: new Date().toISOString() });
      track('consent_given');
    }
    await refresh();
    onDone();
  };
  return (
    <main className="setup">
      <SetupHeader step={2} onBack={onBack} />
      <h1>Your child's privacy</h1>
      <p className="lead">Children under 13 need a parent's consent. Here's what that means, in plain English.</p>
      <div className="setup-body">
        <div className="card info-list">
          <InfoItem icon={<PersonIcon />} title="We keep very little.">
            A nickname, school year and your child's answers. No surname, school, photo, location or voice.
          </InfoItem>
          <InfoItem icon={<ChatCheckIcon />} title="Monty never chats freely.">
            Every word he says is written and checked by a person first.
          </InfoItem>
          <InfoItem icon={<ShieldIcon />} title="No ads, no chat, no purchases for children.">
            Children can't contact other players.
          </InfoItem>
          <InfoItem icon={<BinIcon />} title="You're in control.">
            Download or delete your child's data any time in settings.
          </InfoItem>
        </div>
        <Link to="/privacy" target="_blank">
          Read the full privacy policy
        </Link>
      </div>
      <div className="setup-foot" style={{ alignItems: 'stretch' }}>
        <label className="checkbox">
          <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
          <span>I'm this child's parent or carer, and I give consent for them to use Monty.</span>
        </label>
        <button className="btn btn-primary btn-block" disabled={!agreed} onClick={go}>
          {agreed ? 'Continue' : 'Tick the box to continue'}
        </button>
      </div>
    </main>
  );
}

const AVATARS: Avatar[] = ['blue', 'green', 'pink', 'purple'];


function ChildStep({ onBack, onDone }: StepProps) {
  const { children, refresh } = useFamily();
  const [nickname, setNickname] = useState('');
  const [year, setYear] = useState<Year>(1);
  const [avatar, setAvatar] = useState<Avatar>(() => AVATARS.find((a) => !children.some((c) => c.avatar === a)) ?? 'blue');
  const [voice, setVoice] = useState<VoiceId>(DEFAULT_VOICE);
  const [error, setError] = useState<string | null>(null);
  const full = children.length >= 3;

  const save = async () => {
    const name = nickname.trim();
    if (!name) {
      if (children.length) return true; // nothing new to add
      setError('Add a first name or nickname.');
      return false;
    }
    if (full) return true;
    await store.addChild({ nickname: name.slice(0, 20), schoolYear: year, avatar, voice });
    track('child_added', { school_year: year, children: children.length + 1 });
    await refresh();
    setNickname('');
    setError(null);
    setAvatar(AVATARS.find((a) => a !== avatar && !children.some((c) => c.avatar === a)) ?? 'blue');
    return true;
  };

  return (
    <main className="setup">
      <SetupHeader step={3} onBack={onBack} />
      <h1>Add your child</h1>
      <p className="lead">Monty will use this to say hello and pick the right questions.</p>
      <div className="setup-body">
        {children.length > 0 && (
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {children.map((c) => (
              <span key={c.id} className="pill" style={{ minHeight: 44, paddingLeft: 8 }}>
                <Monty colour={c.avatar} size={30} title="" /> {c.nickname} · Year {c.schoolYear}
              </span>
            ))}
          </div>
        )}
        {!full && (
          <>
            <div className="field">
              <label htmlFor="nickname">First name or nickname</label>
              <input id="nickname" autoComplete="off" maxLength={20} placeholder="e.g. Sam" value={nickname} onChange={(e) => setNickname(e.target.value)} />
              <p className="help">No surname needed. Monty says this out loud.</p>
            </div>
            <div>
              <span className="field-label">School year</span>
              <div className="segmented">
                {([1, 2, 3] as Year[]).map((y) => (
                  <button key={y} type="button" aria-pressed={year === y} onClick={() => setYear(y)}>
                    Year {y}
                  </button>
                ))}
              </div>
              <p className="fineprint" style={{ textAlign: 'left', marginTop: 6 }}>
                The year they're in now. You can change it in September.
              </p>
            </div>
            <div>
              <span className="field-label">Pick their Monty</span>
              <div className="avatar-pick">
                {AVATARS.map((a) => (
                  <button key={a} type="button" aria-pressed={avatar === a} aria-label={`${a} Monty`} onClick={() => setAvatar(a)}>
                    <Monty colour={a} title="" />
                  </button>
                ))}
              </div>
              <p className="fineprint" style={{ textAlign: 'left', marginTop: 6 }}>
                This is how they'll find their game on a shared device.
              </p>
            </div>
            <div>
              <span className="field-label">Is their Monty a girl or a boy?</span>
              <VoicePicker value={voice} onChange={setVoice} colour={avatar} nickname={nickname} />
              <p className="fineprint" style={{ textAlign: 'left', marginTop: 6 }}>
                Tap one to hear it. They can change it later in their sticker book.
              </p>
            </div>
          </>
        )}
        {error && <p className="error">{error}</p>}
      </div>
      <div className="setup-foot">
        <button className="btn btn-primary btn-block" onClick={async () => (await save()) && onDone()}>
          Continue
        </button>
        {!full && children.length < 2 && (
          <button className="link-btn" onClick={() => save()}>
            + Add another child (up to 3)
          </button>
        )}
      </div>
    </main>
  );
}

function TrialStep({ onBack, onDone }: StepProps) {
  const { parent, refresh } = useFamily();
  const [plan, setPlan] = useState<Plan>(parent?.plan ?? 'yearly');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const returned = new URLSearchParams(window.location.search).get('checkout');

  // Back from Stripe Checkout: the webhook records the trial a moment later, so wait for it.
  useEffect(() => {
    if (returned !== 'done') return;
    let tries = 0;
    const timer = window.setInterval(async () => {
      tries += 1;
      const p = await store.currentParent();
      if (p?.plan) {
        window.clearInterval(timer);
        trackOnce('trial_started', { plan: p.plan });
        window.history.replaceState(null, '', '/app/setup');
        await refresh();
        onDone();
      } else if (tries > 20) {
        window.clearInterval(timer);
        setError("We're still waiting to hear from Stripe. Refresh this page in a minute.");
      }
    }, 1500);
    return () => window.clearInterval(timer);
  }, [returned, refresh, onDone]);

  const go = async () => {
    setBusy(true);
    setError(null);
    try {
      // Online: Stripe Checkout takes card details for the 14-day trial and sends us back here.
      // Demo mode: the trial is simply recorded on this device.
      track('checkout_started', { plan });
      if ((await store.startCheckout(plan)) === 'demo') {
        await refresh();
        onDone();
      }
    } catch (e) {
      console.error(e);
      setError("Couldn't open the payment page. Please try again.");
      setBusy(false);
    }
  };

  // The app can't sell subscriptions through Stripe (store rules), so it takes pilot codes.
  if (isApp) {
    return (
      <main className="setup">
        <SetupHeader step={4} onBack={onBack} />
        <h1>Enter your pilot code</h1>
        <p className="lead">Monty is free for families in the pilot. Enter the code we gave you to unlock every world for up to 3 children.</p>
        <div className="setup-foot" style={{ marginTop: 'auto' }}>
          <PilotCode onJoined={onDone} startOpen />
        </div>
      </main>
    );
  }

  if (returned === 'done') {
    return (
      <main className="setup">
        <SetupHeader step={4} onBack={onBack} />
        <h1>Starting your trial…</h1>
        <p className="lead">{error ?? 'Just checking with Stripe. This takes a few seconds.'}</p>
      </main>
    );
  }
  return (
    <main className="setup">
      <SetupHeader step={4} onBack={onBack} />
      <h1>Try Monty free for 14 days</h1>
      <p className="lead">Every world, weekly reports and home activities, for up to 3 children.</p>
      <div className="setup-body" role="radiogroup" aria-label="Plan">
        <button className="plan" role="radio" aria-checked={plan === 'yearly'} onClick={() => setPlan('yearly')}>
          <span className="badge">Best value</span>
          <span className="radio" />
          <span>
            <span className="name">Yearly</span>
            <br />
            <span className="sub">£4.92 a month · save about 40%</span>
          </span>
          <span className="price">£59</span>
        </button>
        <button className="plan" role="radio" aria-checked={plan === 'monthly'} onClick={() => setPlan('monthly')}>
          <span className="radio" />
          <span>
            <span className="name">Monthly</span>
            <br />
            <span className="sub">Billed every month</span>
          </span>
          <span className="price">£7.99</span>
        </button>
        <ul className="card timeline" style={{ listStyle: 'none', margin: '8px 0 0' }}>
          <li>
            <span className="dot" style={{ background: 'var(--correct-green)' }} />
            <span>
              <strong>Today</strong> · full access starts, nothing to pay
            </span>
          </li>
          <li>
            <span className="dot" style={{ background: 'var(--horn-orange)' }} />
            <span>
              <strong>Day 11</strong> · we email to remind you the trial is ending
            </span>
          </li>
          <li>
            <span className="dot" style={{ background: 'var(--monty-blue)' }} />
            <span>
              <strong>Day 14</strong> · your plan starts at {plan === 'yearly' ? '£59 for the year' : '£7.99 a month'}
            </span>
          </li>
        </ul>
      </div>
      <div className="setup-foot">
        {error && <p className="error">{error}</p>}
        <button className="btn btn-primary btn-block" onClick={go} disabled={busy}>
          {busy ? 'Opening…' : 'Start free trial'}
        </button>
        <p className="fineprint">Cancel any time before day 14 and you won't be charged.</p>
        <PilotCode onJoined={onDone} />
      </div>
    </main>
  );
}

/** Families in the pilot get Monty free with a code instead of starting a trial. */
function PilotCode({ onJoined, startOpen = false }: { onJoined: () => void; startOpen?: boolean }) {
  const { refresh } = useFamily();
  const [open, setOpen] = useState(startOpen);
  const [code, setCode] = useState('');
  const [state, setState] = useState<'idle' | 'checking' | 'wrong'>('idle');
  if (!open) {
    return (
      <button className="link-btn pilot-link" onClick={() => setOpen(true)}>
        I have a pilot code
      </button>
    );
  }
  return (
    <form
      className="pilot-form"
      onSubmit={async (e) => {
        e.preventDefault();
        setState('checking');
        if (await store.joinPilot(code)) {
          track('pilot_joined');
          await refresh();
          onJoined();
        } else {
          track('pilot_code_rejected');
          setState('wrong');
        }
      }}
    >
      <div className="field">
        <label htmlFor="pilot-code">Pilot code</label>
        <input id="pilot-code" autoComplete="off" autoCapitalize="characters" value={code} onChange={(e) => setCode(e.target.value)} />
      </div>
      {state === 'wrong' && <p className="error">That code didn't work. Check it and try again.</p>}
      <button className="btn btn-outline btn-block" disabled={!code.trim() || state === 'checking'}>
        {state === 'checking' ? 'Checking…' : 'Join the pilot'}
      </button>
    </form>
  );
}

function PinStep({ onBack, onDone }: StepProps) {
  const { parent, refresh } = useFamily();
  const [first, setFirst] = useState<string | null>(null);
  const [mismatch, setMismatch] = useState(false);

  const complete = async (pin: string) => {
    if (!first) {
      setFirst(pin);
      setMismatch(false);
      return;
    }
    if (pin !== first) {
      setFirst(null);
      setMismatch(true);
      return;
    }
    await store.updateParent({ pinHash: await hashPin(parent!.id, pin) });
    track('setup_completed', { pilot: Boolean(parent?.pilot), plan: parent?.plan ?? null });
    await refresh();
    onDone();
  };

  return (
    <main className="setup">
      <SetupHeader step={5} onBack={onBack} />
      <h1>{first ? 'Enter it again' : 'Set a parent PIN'}</h1>
      <p className="lead">
        {mismatch
          ? "Those didn't match. Let's try again."
          : "You'll need it to see reports, change settings and manage your subscription. Keep it secret from little ones."}
      </p>
      <div className="setup-body">
        <PinPad key={first ?? 'first'} onComplete={complete} error={mismatch} />
      </div>
      <div className="setup-foot">
        <button className="btn btn-block" disabled>
          {first ? 'Enter the same 4 numbers' : 'Enter 4 numbers'}
        </button>
      </div>
    </main>
  );
}

function AllSet() {
  const navigate = useNavigate();
  const { children } = useFamily();
  return (
    <main className="setup center">
      <div className="hero-circle" style={{ width: 'min(64vw, 320px)', margin: '12px auto 24px' }}>
        <Monty expression="cheering" outfit="grad-cap" />
      </div>
      <h1>All set!</h1>
      <p className="lead" style={{ marginTop: 12 }}>
        Hand the device to your child. Monty will say hello and play a quick warm-up game to find the right level.
      </p>
      <div className="card info-list" style={{ textAlign: 'left' }}>
        <InfoItem icon={<SpeakerIcon />} title="Turn the sound up.">
          Monty reads every question out loud.
        </InfoItem>
        <InfoItem icon={<TimerIcon />} title="About 6 minutes a day.">
          Monty suggests a break after 10.
        </InfoItem>
        <InfoItem icon={<LockIcon />} title="Your area is behind the lock.">
          Tap it and enter your PIN for reports and settings. First report: Sunday.
        </InfoItem>
      </div>
      <div className="setup-foot" style={{ marginTop: 'auto' }}>
        <button
          className="btn btn-green btn-block"
          onClick={() => navigate(children.length === 1 ? `/app/play/${children[0].id}` : '/app/play')}
        >
          <PlayIcon /> Start the first game
        </button>
      </div>
    </main>
  );
}
