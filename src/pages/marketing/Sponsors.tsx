import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Monty } from '../../components/Monty';
import { decideSponsor, givingOnline, listSponsors, logoUrl, type Sponsor } from '../../lib/giving';
import { MarketingLayout } from './MarketingLayout';
import './giving.css';

const TIERS: { id: Sponsor['tier']; name: string; about: string }[] = [
  { id: 'champion', name: 'Champions', about: '£1,000 or more a year' },
  { id: 'partner', name: 'Partners', about: '£250 or more a year' },
  { id: 'friend', name: 'Friends', about: 'Every gift helps' },
];

function useSponsors() {
  const [sponsors, setSponsors] = useState<Sponsor[] | null>(null);
  useEffect(() => {
    listSponsors()
      .then(setSponsors)
      .catch(() => setSponsors([]));
  }, []);
  return sponsors;
}

/** A sponsor's logo, or their initials on a coloured disc when there isn't one. */
function SponsorMark({ s }: { s: Sponsor }) {
  if (s.logo_path) return <img className="sponsor-logo" src={logoUrl(s.logo_path)} alt="" loading="lazy" />;
  const initials = s.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('');
  return (
    <span className="sponsor-initials" aria-hidden>
      {initials}
    </span>
  );
}

function SponsorCard({ s }: { s: Sponsor }) {
  const body = (
    <>
      <SponsorMark s={s} />
      <span className="sponsor-name">{s.name}</span>
      <span className="sponsor-meta">
        {s.monthly ? 'Monthly supporter · ' : ''}since {new Date(s.since).getFullYear()}
      </span>
    </>
  );
  return s.website ? (
    <a className={`sponsor-card ${s.tier}`} href={s.website} target="_blank" rel="sponsored noopener noreferrer">
      {body}
    </a>
  ) : (
    <div className={`sponsor-card ${s.tier}`}>{body}</div>
  );
}

/** The public thank-you wall: companies that support Monty and chose to be shown. */
export function Sponsors() {
  const sponsors = useSponsors();
  return (
    <MarketingLayout title="Our sponsors">
      <section className="mk-section sponsors-hero">
        <Monty expression="cheering" size={150} title="" />
        <h1>Our sponsors</h1>
        <p className="mk-sub">
          Monty is free for every child because these companies support him. Thank you! Sponsors are thanked here, on the website for grown-ups, and never appear in the children's games.
        </p>
      </section>

      <section className="mk-section sponsors-list">
        {sponsors === null ? (
          <p className="mk-sub">Loading…</p>
        ) : sponsors.length === 0 ? (
          <div className="mk-card sponsors-empty">
            <h2>Be our first sponsor</h2>
            <p>Help keep Monty free for every child, and see your company thanked here.</p>
            <Link to="/donate" className="btn btn-primary">
              Become a sponsor
            </Link>
          </div>
        ) : (
          TIERS.map((t) => {
            const here = sponsors.filter((s) => s.tier === t.id);
            if (!here.length) return null;
            return (
              <div key={t.id} className="sponsor-tier">
                <h2>
                  {t.name} <small>{t.about}</small>
                </h2>
                <div className={`sponsor-grid ${t.id}`}>
                  {here.map((s) => (
                    <SponsorCard key={s.name} s={s} />
                  ))}
                </div>
              </div>
            );
          })
        )}
      </section>

      {sponsors !== null && sponsors.length > 0 && (
        <section className="mk-final">
          <Monty expression="happy" size={130} title="" />
          <div>
            <h2>Would your company like to help?</h2>
            <p className="mk-lead">A one-off or monthly gift keeps Monty free for families and schools.</p>
            <Link to="/donate" className="btn btn-primary" style={{ marginTop: 16 }}>
              Become a sponsor
            </Link>
          </div>
        </section>
      )}
    </MarketingLayout>
  );
}

/** A small "thanks to our sponsors" row for the home page. Shows nothing until there are sponsors. */
export function SponsorStrip() {
  const sponsors = useSponsors();
  if (!givingOnline || !sponsors?.length) return null;
  return (
    <div className="sponsor-strip">
      <p className="mk-eyebrow">Monty is free thanks to</p>
      <div className="sponsor-strip-row">
        {sponsors.slice(0, 8).map((s) => (
          <span key={s.name} className="sponsor-strip-item" title={s.name}>
            {s.logo_path ? <img src={logoUrl(s.logo_path)} alt={s.name} loading="lazy" /> : <b>{s.name}</b>}
          </span>
        ))}
      </div>
      <Link to="/sponsors" className="link-btn">
        See all our sponsors
      </Link>
    </div>
  );
}

/** Opened from the link in a new-gift email: shows (or hides) a company on the sponsors page. */
export function SponsorApprove() {
  const [params] = useSearchParams();
  const id = params.get('id') ?? '';
  const sig = params.get('sig') ?? '';
  const decision = params.get('action') === 'decline' ? 'decline' : 'approve';
  const [state, setState] = useState<'ask' | 'busy' | 'done' | 'error'>('ask');
  const [message, setMessage] = useState('');

  const go = async () => {
    setState('busy');
    try {
      const r = await decideSponsor(id, decision, sig);
      setMessage(decision === 'approve' ? `${r.name} is now on the sponsors page.` : `${r.name} won't be shown on the sponsors page.`);
      setState('done');
    } catch (e) {
      setMessage((e as Error).message);
      setState('error');
    }
  };

  return (
    <MarketingLayout title="Sponsor check">
      <section className="mk-section give-thanks">
        <Monty expression={state === 'done' ? 'cheering' : 'thinking'} size={160} title="" />
        <h1>{decision === 'approve' ? 'Show this sponsor?' : "Don't show this sponsor?"}</h1>
        {state === 'done' || state === 'error' ? (
          <p className={state === 'error' ? 'error' : 'mk-lead'}>{message}</p>
        ) : (
          <>
            <p className="mk-lead">
              {decision === 'approve'
                ? "Their name, website and logo will appear on the public sponsors page. You can hide them later with the other link in the email."
                : 'They stay a supporter, but are not shown on the sponsors page. You can show them later with the other link in the email.'}
            </p>
            <button className="btn btn-primary" onClick={go} disabled={state === 'busy'}>
              {state === 'busy' ? 'Saving…' : decision === 'approve' ? 'Yes, show them' : "Yes, don't show them"}
            </button>
          </>
        )}
        {state === 'done' && (
          <Link to="/sponsors" className="btn btn-outline">
            Open the sponsors page
          </Link>
        )}
      </section>
    </MarketingLayout>
  );
}
