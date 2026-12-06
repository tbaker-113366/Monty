import { Link } from 'react-router-dom';
import { Monty } from '../../components/Monty';
import { BinIcon, ChatCheckIcon, PersonIcon, ShieldIcon, SpeakerIcon } from '../../components/icons';
import { SimpleTenFrame } from '../../components/Visuals';
import { WORLDS } from '../../lib/content/worlds';
import { MarketingLayout } from './MarketingLayout';
import { SponsorStrip } from './Sponsors';

export function Home() {
  return (
    <MarketingLayout>
      <section className="mk-hero">
        <div className="mk-hero-copy">
          <p className="mk-eyebrow">For Years 1–3 · ages 5–8</p>
          <h1>Maths that talks your child through it</h1>
          <p className="mk-lead">
            Monty is a friendly maths monster. He reads every question aloud, shows the answer with counters and number
            lines, and tells you how to help at home.
          </p>
          <div className="mk-cta-row">
            <Link to="/app/setup" className="btn btn-primary">
              Get started, it's free
            </Link>
            <a href="#how" className="link-btn">
              See how it works
            </a>
          </div>
          <p className="mk-note">Free for every family · Follows the National Curriculum · No ads, ever</p>
        </div>
        <div className="mk-hero-art">
          <div className="mk-hero-circle">
            <Monty expression="cheering" />
          </div>
        </div>
      </section>

      <section id="how" className="mk-section">
        <h2>A tutor, not a drill app</h2>
        <p className="mk-sub">Points and practice are easy to find. Monty explains, spots why your child is stuck, and tells you what to do.</p>
        <div className="mk-steps">
          <article className="mk-card">
            <span className="mk-num">1</span>
            <h3>He explains out loud</h3>
            <p>Monty speaks every question, hint and cheer, so early readers can play on their own.</p>
          </article>
          <article className="mk-card">
            <span className="mk-num">2</span>
            <h3>He shows, then tells</h3>
            <p>Wrong answers get a visual hint first: ten frames, counters and number lines. Then a step-by-step walkthrough.</p>
          </article>
          <article className="mk-card">
            <span className="mk-num">3</span>
            <h3>He tells you how to help</h3>
            <p>Every Sunday you get Monty's report: what they mastered, the mistake he spotted, and a 2-minute activity.</p>
          </article>
        </div>
      </section>

      <section className="mk-section mk-demo">
        <div className="mk-demo-card">
          <div className="mk-demo-q">
            What is 8 + 5?
            <span className="speak-btn" aria-hidden>
              <SpeakerIcon />
            </span>
          </div>
          <div className="vis-row">
            <SimpleTenFrame count={8} colour="blue" />
            <SimpleTenFrame count={5} colour="orange" />
          </div>
        </div>
        <div className="mk-demo-talk">
          <h2>How Monty talks</h2>
          <div className="mk-quotes">
            <blockquote>
              <span className="tag orange">Wrong answer</span>“Nearly! Let's count them together.”
            </blockquote>
            <blockquote>
              <span className="tag green">Correct</span>“Yes! 8 and 2 make 10, then 3 more makes 13.”
            </blockquote>
            <blockquote>
              <span className="tag blue">Break time</span>“My brain's full of numbers! Let's stop for today.”
            </blockquote>
          </div>
          <p className="mk-sub">Every word Monty says is written and checked by a person. He never chats freely with your child.</p>
        </div>
      </section>

      <section className="mk-section">
        <h2>Seven worlds to explore</h2>
        <p className="mk-sub">Each island is a skill area from the National Curriculum. Mastery opens the next one, not time spent.</p>
        <div className="mk-worlds">
          {WORLDS.map((w) => (
            <div key={w.id} className="mk-world">
              <span className="mk-world-disc">
                <span>{w.badge}</span>
              </span>
              {w.name}
            </div>
          ))}
        </div>
      </section>

      <section className="mk-section mk-report">
        <div>
          <h2>Your Sunday report</h2>
          <p className="mk-sub" style={{ textAlign: 'left' }}>
            Plain English, two minutes to read. You'll know exactly where your child is, and one easy thing to do this week.
          </p>
        </div>
        <article className="mk-card mk-report-card">
          <p className="mk-eyebrow">Monty's report · Sam</p>
          <ul>
            <li>
              <b>4 days</b> played · 26 minutes
            </li>
            <li>
              <b>Mastered:</b> bonds to 10
            </li>
            <li>
              <b>Watch:</b> adding through 10. Sam counts on from the wrong number, so 8 + 5 becomes 12.
            </li>
          </ul>
          <div className="mk-activity">
            <b>This week's 2-minute activity</b>
            <p>Lay out 8 pasta pieces, then add 5 more. Ask Sam to make a 10 first, then count what's left.</p>
          </div>
        </article>
      </section>

      <section className="mk-section">
        <h2>Built for children, private by design</h2>
        <div className="mk-privacy">
          <div className="info-item">
            <span className="info-icon">
              <PersonIcon />
            </span>
            <p>
              <strong>We keep very little.</strong> A nickname, school year and answers. No surname, school, photo, location or voice.
            </p>
          </div>
          <div className="info-item">
            <span className="info-icon">
              <ChatCheckIcon />
            </span>
            <p>
              <strong>No open AI chat.</strong> Children only hear lines written and checked in advance.
            </p>
          </div>
          <div className="info-item">
            <span className="info-icon">
              <ShieldIcon />
            </span>
            <p>
              <strong>No ads, chat or purchases for children.</strong> Children can't contact other players.
            </p>
          </div>
          <div className="info-item">
            <span className="info-icon">
              <BinIcon />
            </span>
            <p>
              <strong>You're in control.</strong> Download or delete your child's data any time.
            </p>
          </div>
        </div>
      </section>

      <section id="free" className="mk-section">
        <h2>Free for every child</h2>
        <p className="mk-sub">
          No trial, no subscription, no card. Every world, weekly reports and home activities for up to 3 children, paid for by people and companies who want every child to love maths.
        </p>
        <div className="mk-steps mk-free">
          <article className="mk-card">
            <h3>Families</h3>
            <p>Set up in four minutes and play straight away. Everything is included.</p>
            <Link to="/app/setup" className="btn btn-primary">
              Get started
            </Link>
          </article>
          <article className="mk-card">
            <h3>Schools</h3>
            <p>Use Monty with your Year 1 to 3 classes, at school and at home, free.</p>
            <Link to="/schools" className="btn btn-outline">
              Monty for schools
            </Link>
          </article>
          <article className="mk-card">
            <h3>Supporters</h3>
            <p>Gifts keep Monty free. Companies can be thanked on our sponsors page.</p>
            <Link to="/donate" className="btn btn-outline">
              Support Monty
            </Link>
          </article>
        </div>
        <SponsorStrip />
      </section>

      <section className="mk-final">
        <Monty expression="happy" size={150} />
        <div>
          <h2>Monty is a maths buddy who talks your child through it, and tells you how to help.</h2>
          <Link to="/app/setup" className="btn btn-primary" style={{ marginTop: 20 }}>
            Get started
          </Link>
        </div>
      </section>
    </MarketingLayout>
  );
}
