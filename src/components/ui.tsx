import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { store } from '../lib/data';
import { useFamily } from '../lib/family';
import { BackIcon, DeleteKeyIcon } from './icons';
import './ui.css';

export function SetupHeader({ step, total = 4, onBack }: { step: number; total?: number; onBack?: () => void }) {
  const navigate = useNavigate();
  return (
    <div className="setup-head">
      <button className="icon-btn" aria-label="Back" onClick={onBack ?? (() => navigate(-1))}>
        <BackIcon />
      </button>
      <div className="setup-progress" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={step}>
        <span style={{ width: `${(step / total) * 100}%` }} />
      </div>
      <span className="setup-count">
        {step} of {total}
      </span>
      {step > 1 && <SignedInAs />}
    </div>
  );
}

/** So a parent part-way through setup can always sign out or switch account. */
function SignedInAs() {
  const { parent } = useFamily();
  const navigate = useNavigate();
  if (!parent) return null;
  return (
    <p className="signed-in-as">
      Signed in as {parent.email} ·{' '}
      <button className="link-btn" onClick={() => store.signOut().then(() => navigate('/app'))}>
        Sign out
      </button>
    </p>
  );
}

export function InfoItem({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="info-item">
      <span className="info-icon">{icon}</span>
      <p>
        <strong>{title}</strong> {children}
      </p>
    </div>
  );
}

/** Four-digit PIN entry. Calls onComplete with the PIN once four numbers are in. */
export function PinPad({ onComplete, error }: { onComplete: (pin: string) => void | Promise<void>; error?: boolean }) {
  const [pin, setPin] = useState('');
  const press = async (d: string) => {
    if (pin.length >= 4) return;
    const next = pin + d;
    setPin(next);
    if (next.length === 4) {
      await onComplete(next);
      setPin('');
    }
  };
  return (
    <div>
      <div className={`pin-dots${error ? ' shake' : ''}`} aria-label={`${pin.length} of 4 numbers entered`}>
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={i < pin.length ? 'filled' : ''} />
        ))}
      </div>
      <div className="pin-pad">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
          <button key={d} onClick={() => press(d)}>
            {d}
          </button>
        ))}
        <button className="blank" tabIndex={-1} aria-hidden />
        <button onClick={() => press('0')}>0</button>
        <button className="del" aria-label="Delete" onClick={() => setPin((p) => p.slice(0, -1))}>
          <DeleteKeyIcon />
        </button>
      </div>
    </div>
  );
}
