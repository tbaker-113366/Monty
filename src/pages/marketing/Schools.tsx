import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Monty } from '../../components/Monty';
import { CrewMember } from '../../components/Crew';
import { BinIcon, ChatCheckIcon, PersonIcon, ShieldIcon, SpeakerIcon, StarIcon } from '../../components/icons';
import { givingOnline, sendSchoolEnquiry, type SchoolEnquiry } from '../../lib/giving';
import { MarketingLayout } from './MarketingLayout';
import './giving.css';

const YEARS = ['Reception', 'Year 1', 'Year 2', 'Year 3', 'Year 4'];

const EMPTY: SchoolEnquiry = { schoolName: '', town: '', contactName: '', role: '', email: '', pupils: '', yearGroups: [], message: '', company: '' };

/** For teachers and school leaders: what Monty offers a school, free, and a form to ask for it. */
export function Schools() {
  const [form, setForm] = useState<SchoolEnquiry>(EMPTY);
  const [state, setState] = useState<'idle' | 'busy' | 'sent'>('idle');
  const [error, setError] = useState<string | null>(null);
  const set = (k: keyof SchoolEnquiry) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setState('busy');
    try {
      await sendSchoolEnquiry(form);
      setState('sent');
    } catch (err) {
      setError((err as Error).message);
      setState('idle');
    }
  };

  return (
    <MarketingLayout title="Monty for schools">
      <section className="mk-hero">
        <div className="mk-hero-copy">
          <p className="mk-eyebrow">For schools · Years 1–3</p>
          <h1>Monty is free for schools</h1>
          <p className="mk-lead">
            A friendly maths tutor for your Key Stage 1 and Year 3 pupils. Monty reads every question aloud, shows the maths with counters and number lines, and explains every mistake step by step.
            Free for your school, and free for families at home.
          </p>
          <div className="mk-cta-row">
            <a href="#enquire" className="btn btn-primary">
              Ask about Monty for your school
            </a>
          </div>
          <p className="mk-note">Follows the National Curriculum for England · No ads · Every word checked by a person</p>
        </div>
        <div className="mk-hero-art">
          <div className="mk-hero-circle schools-circle">
            <Monty expression="happy" outfit="grad-cap" />
          </div>
        </div>
      </section>

      <section className="mk-section">
        <h2>Why schools use Monty</h2>
        <div className="mk-privacy schools-why">
          <div className="info-item">
            <span className="info-icon">
              <SpeakerIcon />
            </span>
            <p>
              <strong>Early readers can play alone.</strong> Monty speaks every question, hint and walkthrough, so maths isn't held back by reading.
            </p>
          </div>
          <div className="info-item">
            <span className="info-icon">
              <StarIcon />
            </span>
            <p>
              <strong>Pitched at the right level.</strong> A quick warm-up finds each child's level, then questions fit their year and come at weak spots in new ways.
            </p>
          </div>
          <div className="info-item">
            <span className="info-icon">
              <ChatCheckIcon />
            </span>
            <p>
              <strong>Mistakes are explained.</strong> Monty spots why a child is stuck, such as counting on from the wrong number, and shows them how to fix it.
            </p>
          </div>
          <div className="info-item">
            <span className="info-icon">
              <PersonIcon />
            </span>
            <p>
              <strong>Families can join in.</strong> Parents get a short weekly report with one 2-minute activity to try at home.
            </p>
          </div>
          <div className="info-item">
            <span className="info-icon">
              <ShieldIcon />
            </span>
            <p>
              <strong>Safe by design.</strong> Built to the ICO Children's Code: no ads, no chat, no purchases, and only a nickname and school year about each child.
            </p>
          </div>
          <div className="info-item">
            <span className="info-icon">
              <BinIcon />
            </span>
            <p>
              <strong>You stay in control.</strong> Data can be downloaded or deleted at any time. We're happy to share our data protection details with your DPO.
            </p>
          </div>
        </div>
      </section>

      <section className="mk-section">
        <h2>How it works</h2>
        <div className="mk-steps">
          <article className="mk-card">
            <span className="mk-num">1</span>
            <h3>Tell us about your school</h3>
            <p>Fill in the short form below. It takes a minute.</p>
          </article>
          <article className="mk-card">
            <span className="mk-num">2</span>
            <h3>We set it up together</h3>
            <p>We'll get in touch to talk about your classes and devices, and get Monty ready for your pupils.</p>
          </article>
          <article className="mk-card">
            <span className="mk-num">3</span>
            <h3>Pupils start playing</h3>
            <p>On tablets, laptops or the whiteboard at school, and on any device at home. Free, for as long as you use it.</p>
          </article>
        </div>
      </section>

      <section id="enquire" className="mk-section schools-enquire">
        <div className="schools-enquire-side">
          <h2>Ask about Monty for your school</h2>
          <p className="mk-lead">We'll reply by email. There's no cost and no commitment.</p>
          <div className="give-art" aria-hidden>
            <CrewMember id="fin" size={70} />
            <CrewMember id="zip" size={70} />
            <CrewMember id="tilly" size={70} />
          </div>
          <p className="muted">
            Not a school? Families can <Link to="/app/setup">start playing straight away</Link>.
          </p>
        </div>
        {state === 'sent' ? (
          <div className="give-card schools-sent">
            <Monty expression="cheering" size={130} title="" />
            <h3>Thank you!</h3>
            <p>We've got your enquiry and sent a confirmation to {form.email}. We'll be in touch soon.</p>
          </div>
        ) : (
          <form className="give-card" onSubmit={submit}>
            <div className="field">
              <label htmlFor="s-school">School name</label>
              <input id="s-school" required maxLength={160} value={form.schoolName} onChange={set('schoolName')} autoComplete="organization" />
            </div>
            <div className="field">
              <label htmlFor="s-town">Town or postcode</label>
              <input id="s-town" maxLength={120} value={form.town} onChange={set('town')} />
            </div>
            <div className="field-pair">
              <div className="field">
                <label htmlFor="s-name">Your name</label>
                <input id="s-name" required maxLength={120} value={form.contactName} onChange={set('contactName')} autoComplete="name" />
              </div>
              <div className="field">
                <label htmlFor="s-role">Your role</label>
                <input id="s-role" maxLength={80} value={form.role} onChange={set('role')} placeholder="e.g. Maths lead" />
              </div>
            </div>
            <div className="field">
              <label htmlFor="s-email">School email</label>
              <input id="s-email" type="email" required maxLength={254} value={form.email} onChange={set('email')} autoComplete="email" />
            </div>
            <fieldset className="field schools-years">
              <legend className="field-label">Year groups</legend>
              <div className="schools-year-chips">
                {YEARS.map((y) => {
                  const on = form.yearGroups.includes(y);
                  return (
                    <button
                      type="button"
                      key={y}
                      aria-pressed={on}
                      onClick={() => setForm((f) => ({ ...f, yearGroups: on ? f.yearGroups.filter((x) => x !== y) : [...f.yearGroups, y] }))}
                    >
                      {y}
                    </button>
                  );
                })}
              </div>
            </fieldset>
            <div className="field">
              <label htmlFor="s-pupils">Roughly how many pupils?</label>
              <input id="s-pupils" inputMode="numeric" maxLength={5} value={form.pupils} onChange={set('pupils')} placeholder="e.g. 90" />
            </div>
            <div className="field">
              <label htmlFor="s-msg">Anything else? (optional)</label>
              <textarea id="s-msg" rows={3} maxLength={2000} value={form.message} onChange={set('message')} placeholder="Devices you use, when you'd like to start…" />
            </div>
            {/* Hidden from people: only bots fill this in. */}
            <div className="hp" aria-hidden>
              <label htmlFor="s-company">Company</label>
              <input id="s-company" tabIndex={-1} autoComplete="off" value={form.company} onChange={set('company')} />
            </div>
            {error && <p className="error">{error}</p>}
            <button className="btn btn-primary btn-block" disabled={state === 'busy' || !givingOnline}>
              {state === 'busy' ? 'Sending…' : 'Send enquiry'}
            </button>
            {!givingOnline && <p className="error">Enquiries aren't set up on this copy of Monty.</p>}
            <p className="fineprint">
              We only use these details to reply and set Monty up. See our <Link to="/privacy">privacy policy</Link>.
            </p>
          </form>
        )}
      </section>
    </MarketingLayout>
  );
}
