import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { Monty } from '../../components/Monty';
import { CrewMember, guestFor } from '../../components/Crew';
import { HomeIcon, SpeakerIcon } from '../../components/icons';
import { skillById } from '../../lib/content/worlds';
import { store, type Task } from '../../lib/data';
import { taskHeading, taskLine, tasksToShow } from '../../lib/tasks';
import { useChild } from '../../lib/useChild';
import { say, stop, warm } from '../../lib/voice/voice';
import '../../components/ui.css';
import './play.css';

/**
 * The games grown-ups have set, opened from the scroll on the map. An invitation, never a gate:
 * no due dates, no "overdue", and the map is one tap away.
 */
export function Tasks() {
  const { childId } = useParams();
  const navigate = useNavigate();
  const { child, loading } = useChild(childId);
  const [tasks, setTasks] = useState<Task[] | null>(null);

  useEffect(() => {
    if (!childId) return;
    let live = true;
    store
      .tasksFor(childId)
      .then((all) => live && setTasks(tasksToShow(all)))
      .catch(() => live && setTasks([]));
    return () => {
      live = false;
    };
  }, [childId]);

  useEffect(() => {
    if (!tasks?.length) return;
    warm(tasks.map(taskLine), true);
    say(taskLine(tasks[0]));
    return () => stop();
  }, [tasks]);

  if (loading || !tasks) return null;
  if (!child) return <Navigate to="/app/play" replace />;
  if (!tasks.length) return <Navigate to={`/app/play/${child.id}`} replace />;

  const [first, ...rest] = tasks;
  const from = (t: Task) => (t.setter === 'teacher' ? 'From your teacher' : 'From a grown-up');
  const playHref = (t: Task) => `/app/play/${child.id}/task/${t.id}`;
  const friend = (t: Task) => {
    const s = skillById(t.skillId);
    return s ? guestFor(s.world, child.schoolYear) : null;
  };
  const played = (t: Task) =>
    t.times > 1 && (
      <div className="task-played">
        <span>Played</span>
        <span className="task-dots" aria-label={`${t.playsDone} of ${t.times} played`}>
          {Array.from({ length: t.times }, (_, i) => (
            <span key={i} className={i < t.playsDone ? 'done' : ''} />
          ))}
        </span>
      </div>
    );

  return (
    <main className="play tasks-page">
      <div className="play-top">
        <button className="icon-btn" aria-label="Back to the map" onClick={() => navigate(`/app/play/${child.id}`)}>
          <HomeIcon />
        </button>
        <h1 className="book-title">My games to do</h1>
      </div>

      <div className="task-hello">
        <span className="task-monty">
          <Monty colour={child.avatar} outfit={child.outfit} expression="happy" size={110} title="" />
        </span>
        <p className="task-say" aria-live="polite">
          <span>{taskLine(first)}</span>
          <button className="speak-btn" aria-label="Hear Monty again" onClick={() => say(taskLine(first))}>
            <SpeakerIcon />
          </button>
        </p>
      </div>

      <article className="card task-card main">
        <div className="task-card-top">
          <span className="task-from">{from(first)}</span>
          {friend(first) && <CrewMember id={friend(first)!} size={64} className="task-friend" />}
        </div>
        <h2>{taskHeading(first.skillId, first.focus)}</h2>
        {played(first)}
        <p className="task-meta">{first.questionCount} questions</p>
        <Link className="btn btn-yellow task-go" to={playHref(first)} onClick={() => stop()}>
          Let's play!
        </Link>
      </article>

      {rest.map((t) => (
        <Link key={t.id} className="card task-card small" to={playHref(t)} onClick={() => stop()}>
          <span>
            <span className="task-from">{from(t)}</span>
            <span className="task-small-title">{taskHeading(t.skillId, t.focus)}</span>
          </span>
          <span className="task-small-go">Play</span>
        </Link>
      ))}

      <Link className="task-later" to={`/app/play/${child.id}`} onClick={() => stop()}>
        Not now, back to my map
      </Link>
    </main>
  );
}
