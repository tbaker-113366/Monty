import { Link } from 'react-router-dom';
import { Monty } from '../../components/Monty';
import { isApp } from '../../lib/platform';
import '../../components/ui.css';
import './play.css';

/** Shown when the family's subscription has ended. Progress is kept. */
export function Resting() {
  return (
    <main className="play">
      <div className="finish">
        <Monty expression="happy" size={220} title="" />
        <h1>Monty is having a rest</h1>
        <p className="lead">
          Your plan has ended, so the games are paused. All the stars and progress are saved.
          {isApp ? '' : ' A grown-up can restart the plan any time.'}
        </p>
        <Link to="/app/parent" className="btn btn-primary">
          {isApp ? 'Grown-ups' : 'Grown-ups: restart the plan'}
        </Link>
      </div>
    </main>
  );
}
