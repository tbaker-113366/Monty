import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { store } from '../../lib/data';
import { isApp } from '../../lib/platform';
import { useFamily } from '../../lib/family';

export function SignIn() {
  const navigate = useNavigate();
  const { refresh } = useFamily();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [unconfirmed, setUnconfirmed] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setUnconfirmed(false);
    try {
      await store.signIn(email.trim(), password);
      await refresh();
      navigate('/app');
    } catch (err) {
      const msg = (err as Error).message;
      if (msg === 'EMAIL_NOT_CONFIRMED') setUnconfirmed(true);
      else setError(msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="setup">
      <div className="setup-head">
        <SetupHeaderBack />
      </div>
      <h1>Welcome back</h1>
      <p className="lead">Sign in to your parent account.</p>
      <form className="setup-body" onSubmit={submit}>
        <ProviderButtons onError={setError} />
        {store.mode === 'supabase' && !isApp && <div className="divider">or use email</div>}
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <Link to="/app/forgot-password" state={{ email: email.trim() }} className="link-btn" style={{ alignSelf: 'flex-start' }}>
          Forgot your password?
        </Link>
        {error && <p className="error">{error}</p>}
        {unconfirmed && <ConfirmEmailNote email={email.trim()} />}
        <div className="setup-foot" style={{ marginTop: 'auto' }}>
          <button className="btn btn-primary btn-block" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
          <Link to="/app/setup" className="link-btn">
            New here? Create an account
          </Link>
        </div>
      </form>
    </main>
  );
}

/** Shown when an account still needs its email confirmed, with a way to get the link again. */
export function ConfirmEmailNote({ email }: { email: string }) {
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | string>('idle');
  return (
    <div className="notice">
      <p>
        <strong>Please confirm your email first.</strong> We sent a link to {email || 'your inbox'}. Tap it, then come back here.
      </p>
      {state === 'sent' ? (
        <p className="muted">Sent. Check your inbox and spam folder.</p>
      ) : (
        <button
          type="button"
          className="link-btn"
          disabled={state === 'sending' || !email}
          onClick={async () => {
            setState('sending');
            try {
              await store.resendConfirmation(email);
              setState('sent');
            } catch (e) {
              setState((e as Error).message);
            }
          }}
        >
          Send the link again
        </button>
      )}
      {!['idle', 'sending', 'sent'].includes(state) && <p className="error">{state}</p>}
    </div>
  );
}

export function SetupHeaderBack({ to = '/app' }: { to?: string }) {
  // Reuses the setup header's back button without the progress bar.
  const navigate = useNavigate();
  return (
    <button className="icon-btn" aria-label="Back" onClick={() => navigate(to)}>
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M15 5 8 12l7 7" />
      </svg>
    </button>
  );
}

export function ProviderButtons({ onError }: { onError: (msg: string) => void }) {
  // Google and Apple sign-in need native set-up in the app, so the app uses email for now.
  const online = store.mode === 'supabase' && !isApp;
  const go = async (p: 'google' | 'apple') => {
    try {
      await store.signInWithProvider(p);
    } catch (err) {
      onError((err as Error).message);
    }
  };
  if (!online) return null;
  return (
    <>
      <button type="button" className="btn btn-dark btn-block" onClick={() => go('apple')}>
        Continue with Apple
      </button>
      <button type="button" className="btn btn-outline btn-block" onClick={() => go('google')}>
        Continue with Google
      </button>
    </>
  );
}
