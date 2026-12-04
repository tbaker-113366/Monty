import { Link } from 'react-router-dom';
import { Monty } from '../../components/Monty';
import '../../components/ui.css';

/** First screen of the app for a parent who isn't signed in. */
export function Welcome() {
  return (
    <main className="setup center">
      <div className="hero-circle">
        <Monty expression="cheering" />
      </div>
      <h1 style={{ fontSize: 'clamp(2.1rem, 9vw, 2.8rem)' }}>Maths that talks your child through it</h1>
      <p className="lead" style={{ marginTop: 16 }}>
        Short daily games for Years 1–3, and a weekly report that shows you how to help at home.
      </p>
      <div className="setup-foot" style={{ marginTop: 'auto' }}>
        <Link to="/app/setup" className="btn btn-primary btn-block">
          Get started
        </Link>
        <Link to="/app/signin" className="link-btn">
          I already have an account
        </Link>
        <p className="fineprint">For parents and carers · takes about 5 minutes</p>
      </div>
    </main>
  );
}
