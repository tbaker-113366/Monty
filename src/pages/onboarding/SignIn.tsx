import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { store } from '../../lib/data';
import { useFamily } from '../../lib/family';

export function SignIn() {
  const navigate = useNavigate();
  const { refresh } = useFamily();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await store.signIn(email.trim(), password);
      await refresh();
      navigate('/app');
    } catch (err) {
      setError((err as Error).message);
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
        <div className="divider">or use email</div>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {error && <p className="error">{error}</p>}
        <div className="setup-foot" style={{ marginTop: 'auto' }}>
          <button className="btn btn-primary btn-block" disabled={busy}>
            Sign in
          </button>
        </div>
      </form>
    </main>
  );
}

function SetupHeaderBack() {
  // Reuses the setup header's back button without the progress bar.
  const navigate = useNavigate();
  return (
    <button className="icon-btn" aria-label="Back" onClick={() => navigate('/app')}>
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M15 5 8 12l7 7" />
      </svg>
    </button>
  );
}

export function ProviderButtons({ onError }: { onError: (msg: string) => void }) {
  const online = store.mode === 'supabase';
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
