import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Monty } from '../../components/Monty';
import { LockIcon } from '../../components/icons';
import { useFamily } from '../../lib/family';
import { line } from '../../lib/voice/lines';
import { say } from '../../lib/voice/voice';
import '../../components/ui.css';
import './play.css';

export function WhoIsPlaying() {
  const { children } = useFamily();
  const navigate = useNavigate();

  useEffect(() => {
    if (children.length === 1) navigate(`/app/play/${children[0].id}`, { replace: true });
  }, [children, navigate]);

  return (
    <main className="play">
      <div className="play-top">
        <span className="spacer" />
        <Link to="/app/parent" className="icon-btn" aria-label="Grown-ups: enter your PIN">
          <LockIcon />
        </Link>
      </div>
      <div className="who">
        <h1>Who's playing?</h1>
        <div className="who-tiles">
          {children.map((c) => (
            <button
              key={c.id}
              className="who-tile"
              onClick={() => {
                say(line('greet', { name: c.nickname }));
                navigate(`/app/play/${c.id}`);
              }}
            >
              <Monty colour={c.avatar} outfit={c.outfit} title="" />
              {c.nickname}
            </button>
          ))}
        </div>
        <button className="btn btn-soft" onClick={() => say(line('whoIsPlaying'))}>
          Hear Monty
        </button>
      </div>
    </main>
  );
}
