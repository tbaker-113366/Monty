import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Monty } from '../../components/Monty';
import { CrewMember } from '../../components/Crew';
import { confirmGift, givingOnline, pounds, startGift, type Frequency, type GiftResult } from '../../lib/giving';
import { MarketingLayout } from './MarketingLayout';
import './giving.css';

const AMOUNTS: Record<Frequency, number[]> = {
  once: [25, 50, 100, 250, 500, 1000],
  monthly: [10, 25, 50, 100, 250, 500],
};
const DEFAULT: Record<Frequency, number> = { once: 100, monthly: 25 };

/** Reads a picked logo as a data URL, after checking it's a small PNG, JPG or WebP. */
function readLogo(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) return reject(new Error('Please choose a PNG, JPG or WebP picture.'));
    if (file.size > 400_000) return reject(new Error('Please choose a logo under 400 KB.'));
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = () => reject(new Error("Couldn't read that picture."));
    r.readAsDataURL(file);
  });
}

/** Companies and people give a one-off or monthly gift through Stripe. Companies can be thanked on the sponsors page. */
export function Donate() {
  const [params] = useSearchParams();
  const [frequency, setFrequency] = useState<Frequency>('once');
  const [preset, setPreset] = useState<number | null>(DEFAULT.once);
  const [other, setOther] = useState('');
  const [donorType, setDonorType] = useState<'company' | 'person'>('company');
  const [companyName, setCompanyName] = useState('');
  const [website, setWebsite] = useState('');
  const [showPublicly, setShowPublicly] = useState(true);
  const [logo, setLogo] = useState<string | null>(null);
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(params.get('cancelled') ? 'No payment was taken. You can try again whenever you like.' : null);
  const [busy, setBusy] = useState(false);

  const otherPence = Math.round(parseFloat(other.replace(/[£,\s]/g, '')) * 100);
  const amountPence = preset !== null ? preset * 100 : Number.isFinite(otherPence) ? otherPence : 0;
  const label = amountPence >= 100 ? `${pounds(amountPence)}${frequency === 'monthly' ? ' a month' : ''}` : '';

  const pickFrequency = (f: Frequency) => {
    setFrequency(f);
    setPreset(DEFAULT[f]);
    setOther('');
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (amountPence < 500) return setError('The smallest gift is £5.');
    if (amountPence > 2_500_000) return setError('For gifts over £25,000, please get in touch with us.');
    setBusy(true);
    try {
      const { url } = await startGift({
        frequency,
        amountPence,
        donorType,
        contactName,
        contactEmail,
        companyName: donorType === 'company' ? companyName : undefined,
        website: donorType === 'company' ? website : undefined,
        showPublicly: donorType === 'company' && showPublicly,
        logo: donorType === 'company' && showPublicly ? (logo ?? undefined) : undefined,
        message,
      });
      window.location.assign(url);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <MarketingLayout title="Support Monty">
      <section className="give">
        <div className="give-story">
          <p className="mk-eyebrow">Support Monty</p>
          <h1>Keep maths free for every child</h1>
          <p className="mk-lead">
            Monty is free for every family and every school: no trial, no subscription, no ads. Gifts from companies and people like you pay for his voice, the servers and new games.
          </p>
          <ul className="give-points">
            <li>
              <b>Every child gets all of Monty.</b> Every world, every game and a weekly report for their grown-ups, whatever their family can afford.
            </li>
            <li>
              <b>Schools use him free.</b> Teachers can use Monty with whole classes, at school and at home.
            </li>
            <li>
              <b>Nothing is sold to children.</b> Gifts never buy a place in the games. Sponsors are thanked here, on the website, never in the app.
            </li>
          </ul>
          <div className="give-art" aria-hidden>
            <CrewMember id="coco" size={74} />
            <Monty expression="cheering" size={170} title="" />
            <CrewMember id="pip" size={74} />
          </div>
        </div>

        <form className="give-card" onSubmit={submit}>
          <div className="give-toggle" role="radiogroup" aria-label="How often">
            {(['once', 'monthly'] as const).map((f) => (
              <button type="button" key={f} role="radio" aria-checked={frequency === f} onClick={() => pickFrequency(f)}>
                {f === 'once' ? 'One-off' : 'Monthly'}
              </button>
            ))}
          </div>

          <fieldset className="give-amounts">
            <legend>Choose an amount</legend>
            {AMOUNTS[frequency].map((a) => (
              <button
                type="button"
                key={a}
                className="give-amount"
                aria-pressed={preset === a}
                onClick={() => {
                  setPreset(a);
                  setOther('');
                }}
              >
                £{a.toLocaleString('en-GB')}
                {frequency === 'monthly' && <small>/month</small>}
              </button>
            ))}
            <label className={`give-other ${preset === null ? 'on' : ''}`}>
              <span>Other</span>
              <span className="give-other-input">
                £
                <input
                  inputMode="decimal"
                  placeholder="Amount"
                  value={other}
                  onFocus={() => setPreset(null)}
                  onChange={(e) => {
                    setPreset(null);
                    setOther(e.target.value);
                  }}
                  aria-label="Other amount in pounds"
                />
              </span>
            </label>
          </fieldset>

          <fieldset className="give-who">
            <legend>I'm giving as</legend>
            <div className="give-toggle small" role="radiogroup" aria-label="Giving as">
              <button type="button" role="radio" aria-checked={donorType === 'company'} onClick={() => setDonorType('company')}>
                A company
              </button>
              <button type="button" role="radio" aria-checked={donorType === 'person'} onClick={() => setDonorType('person')}>
                Myself
              </button>
            </div>
          </fieldset>

          {donorType === 'company' && (
            <>
              <div className="field">
                <label htmlFor="g-company">Company name</label>
                <input id="g-company" required maxLength={120} value={companyName} onChange={(e) => setCompanyName(e.target.value)} autoComplete="organization" />
              </div>
              <div className="field">
                <label htmlFor="g-site">Website (optional)</label>
                <input id="g-site" maxLength={200} value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="example.co.uk" autoComplete="url" />
              </div>
              <fieldset className="give-public">
                <legend>Our sponsors page</legend>
                <label className={`give-choice ${showPublicly ? 'on' : ''}`}>
                  <input type="radio" name="public" checked={showPublicly} onChange={() => setShowPublicly(true)} />
                  <span>
                    <b>Thank us publicly</b>
                    <small>Your name, logo and website on our sponsors page, once we've checked them.</small>
                  </span>
                </label>
                <label className={`give-choice ${!showPublicly ? 'on' : ''}`}>
                  <input type="radio" name="public" checked={!showPublicly} onChange={() => setShowPublicly(false)} />
                  <span>
                    <b>Keep it anonymous</b>
                    <small>We won't show your company anywhere.</small>
                  </span>
                </label>
              </fieldset>
              {showPublicly && (
                <div className="field give-logo">
                  <span className="field-label">Logo (optional)</span>
                  <div className="give-logo-row">
                    {logo ? <img src={logo} alt="Your logo" /> : <span className="give-logo-empty">No logo yet</span>}
                    <label className="btn btn-outline">
                      {logo ? 'Change' : 'Choose a file'}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        hidden
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          try {
                            setLogo(await readLogo(f));
                            setError(null);
                          } catch (err) {
                            setError((err as Error).message);
                          }
                        }}
                      />
                    </label>
                    {logo && (
                      <button type="button" className="link-btn" onClick={() => setLogo(null)}>
                        Remove
                      </button>
                    )}
                  </div>
                  <p className="help">PNG, JPG or WebP, under 400 KB. A wide logo on a white or clear background looks best.</p>
                </div>
              )}
            </>
          )}

          <div className="field">
            <label htmlFor="g-name">{donorType === 'company' ? 'Your name' : 'Name'}</label>
            <input id="g-name" required maxLength={120} value={contactName} onChange={(e) => setContactName(e.target.value)} autoComplete="name" />
          </div>
          <div className="field">
            <label htmlFor="g-email">Email</label>
            <input id="g-email" type="email" required maxLength={254} value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} autoComplete="email" />
            <p className="help">For your thank-you and receipt. We never share it{donorType === 'company' ? ' or show it' : ''}.</p>
          </div>
          <div className="field">
            <label htmlFor="g-msg">A message for the Monty team (optional)</label>
            <textarea id="g-msg" maxLength={1000} rows={3} value={message} onChange={(e) => setMessage(e.target.value)} />
          </div>

          {error && <p className="error">{error}</p>}
          <button className="btn btn-primary btn-block" disabled={busy || !givingOnline}>
            {busy ? 'Opening secure payment…' : label ? `Give ${label}` : 'Give'}
          </button>
          {!givingOnline && <p className="error">Giving isn't set up on this copy of Monty.</p>}
          <p className="fineprint">
            Payments are made securely through Stripe; we never see your card.{frequency === 'monthly' ? ' Stop a monthly gift any time by replying to your receipt.' : ''} Monty isn't a
            registered charity yet, so gifts aren't eligible for Gift Aid.
          </p>
        </form>
      </section>

      <section className="mk-section give-faq">
        <h2>Questions</h2>
        <div className="give-faq-grid">
          <article className="mk-card">
            <h3>Where does the money go?</h3>
            <p>Into running and improving Monty: his voice, hosting, checking every question with teachers, and new worlds and games. Families and schools never pay.</p>
          </article>
          <article className="mk-card">
            <h3>Is Monty a charity?</h3>
            <p>Not yet; we're working towards it. Until then gifts can't have Gift Aid added, and we'll say so clearly if anything changes.</p>
          </article>
          <article className="mk-card">
            <h3>Will my company appear in the app?</h3>
            <p>No. Children never see sponsors or ads. Companies that choose to be thanked appear on our <Link to="/sponsors">sponsors page</Link> for grown-ups.</p>
          </article>
          <article className="mk-card">
            <h3>Can I change or stop a monthly gift?</h3>
            <p>Yes, any time. Reply to your thank-you email and we'll change or stop it straight away.</p>
          </article>
        </div>
      </section>
    </MarketingLayout>
  );
}

/** Back from Stripe: checks the gift went through and says thank you. */
export function DonateThanks() {
  const [params] = useSearchParams();
  const sessionId = params.get('session_id') ?? '';
  const [result, setResult] = useState<GiftResult | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let tries = 0;
    let stop = false;
    const check = async () => {
      try {
        const r = await confirmGift(sessionId);
        if (stop) return;
        if (r.paid || tries >= 5) setResult(r);
        else {
          tries += 1;
          setTimeout(check, 2000);
        }
      } catch {
        if (!stop) setFailed(true);
      }
    };
    if (sessionId) check();
    else setFailed(true);
    return () => {
      stop = true;
    };
  }, [sessionId]);

  const paid = result?.paid;
  return (
    <MarketingLayout title="Thank you">
      <section className="mk-section give-thanks">
        <div className="give-art" aria-hidden>
          <CrewMember id="ember" size={80} mood={paid ? 'cheer' : null} />
          <Monty expression={paid ? 'cheering' : 'thinking'} size={190} title="" />
          <CrewMember id="tilly" size={80} mood={paid ? 'cheer' : null} />
        </div>
        {paid ? (
          <>
            <h1>Thank you{result?.name ? `, ${result.name}` : ''}!</h1>
            <p className="mk-lead">
              Your gift of {pounds(result!.amountPence!)}
              {result?.frequency === 'monthly' ? ' a month' : ''} helps keep Monty free for every child. We've emailed you a thank-you, and Stripe will send your receipt.
            </p>
            {result?.showPublicly && <p className="mk-lead">We'll add you to our sponsors page once we've had a quick look, usually within a few days.</p>}
          </>
        ) : failed || result ? (
          <>
            <h1>We're still checking</h1>
            <p className="mk-lead">
              We haven't heard back from Stripe about this payment yet. If you were charged, your thank-you email will arrive shortly. If not, no money was taken and you can try again.
            </p>
          </>
        ) : (
          <>
            <h1>Just a moment…</h1>
            <p className="mk-lead">Checking your gift with Stripe.</p>
          </>
        )}
        <div className="mk-cta-row" style={{ justifyContent: 'center' }}>
          <Link to="/sponsors" className="btn btn-outline">
            See our sponsors
          </Link>
          <Link to="/" className="btn btn-primary">
            Back to Monty
          </Link>
        </div>
      </section>
    </MarketingLayout>
  );
}
