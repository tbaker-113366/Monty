import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { store } from '../../lib/data';
import { useFamily } from '../../lib/family';
import { SetupHeaderBack } from './SignIn';
import '../../components/ui.css';

/** Step 1 of a forgotten password: email a link to choose a new one. */
export function ForgotPassword() {
  const typed = (useLocation().state as { email?: string } | null)?.email ?? '';
  const [email, setEmail] = useState(typed);
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setState('sending');
    setError(null);
    try {
      await store.requestPasswordReset(email.trim());
      setState('sent');
    } catch (err) {
      setError((err as Error).message);
      setState('idle');
    }
  };

  return (
    <main className="setup">
      <div className="setup-head">
        <SetupHeaderBack to="/app/signin" />
      </div>
      <h1>Forgot your password?</h1>
      {state === 'sent' ? (
        <>
          <p className="lead">
            If there's an account for <strong>{email.trim()}</strong>, we've sent it a link to choose a new password. It can take a minute, so check your spam folder too.
          </p>
          <div className="setup-foot" style={{ marginTop: 'auto' }}>
            <Link to="/app/signin" className="btn btn-primary btn-block">
              Back to sign in
            </Link>
            <button className="link-btn" onClick={() => setState('idle')}>
              Use a different email
            </button>
          </div>
        </>
      ) : (
        <form className="setup-body" onSubmit={submit}>
          <p className="lead">Enter your email and we'll send you a link to choose a new one.</p>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </div>
          {error && <p className="error">{error}</p>}
          <div className="setup-foot" style={{ marginTop: 'auto' }}>
            <button className="btn btn-primary btn-block" disabled={state === 'sending'}>
              {state === 'sending' ? 'Sending…' : 'Send the link'}
            </button>
          </div>
        </form>
      )}
    </main>
  );
}

/** One check per code, shared, so a second render can't use up the code a first one is checking. */
const resetChecks = new Map<string, Promise<boolean>>();

/**
 * Step 2: the link from the email lands here to set the new password. The email links straight
 * here with a one-time code (?token_hash=…), which signs the parent in. Older links arrive
 * already signed in instead.
 */
export function ResetPassword() {
  const { loading, parent, refresh } = useFamily();
  const navigate = useNavigate();
  const tokenHash = new URLSearchParams(useLocation().search).get('token_hash');
  const [checking, setChecking] = useState(Boolean(tokenHash));
  const [password, setPassword] = useState('');
  const [again, setAgain] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!tokenHash) return;
    let live = true;
    const check = resetChecks.get(tokenHash) ?? store.openResetLink(tokenHash);
    resetChecks.set(tokenHash, check);
    void check.then(async () => {
      await refresh();
      if (!live) return;
      setChecking(false);
      navigate('/app/reset-password', { replace: true }); // the code is used up: take it out of the address
    });
    return () => {
      live = false;
    };
  }, [tokenHash, refresh, navigate]);

  if (loading || checking) return null;

  if (!parent) {
    return (
      <main className="setup">
        <h1>This link has expired</h1>
        <p className="lead">Password links only work once, for an hour. Ask for a new one and use the newest email.</p>
        <div className="setup-foot" style={{ marginTop: 'auto' }}>
          <Link to="/app/forgot-password" className="btn btn-primary btn-block">
            Send a new link
          </Link>
          <Link to="/app/signin" className="link-btn">
            Back to sign in
          </Link>
        </div>
      </main>
    );
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 8) return setError('Use at least 8 characters.');
    if (password !== again) return setError("Those passwords don't match.");
    setBusy(true);
    setError(null);
    try {
      await store.setNewPassword(password);
      await refresh();
      navigate('/app', { replace: true });
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <main className="setup">
      <h1>Choose a new password</h1>
      <p className="lead">For {parent.email}.</p>
      <form className="setup-body" onSubmit={submit}>
        <div className="field">
          <label htmlFor="new-password">New password</label>
          <input id="new-password" type="password" autoComplete="new-password" required placeholder="At least 8 characters" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="new-password-again">Type it again</label>
          <input id="new-password-again" type="password" autoComplete="new-password" required value={again} onChange={(e) => setAgain(e.target.value)} />
        </div>
        {error && <p className="error">{error}</p>}
        <div className="setup-foot" style={{ marginTop: 'auto' }}>
          <button className="btn btn-primary btn-block" disabled={busy}>
            {busy ? 'Saving…' : 'Save and continue'}
          </button>
        </div>
      </form>
    </main>
  );
}
