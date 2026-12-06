import { formatAnswer } from '../lib/content/format';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { VisualModel } from '../components/Visuals';
import { Activity } from '../components/Activities';
import type { Question } from '../lib/content/types';
import { TEMPLATES } from '../lib/content/templates';
import { skillById, WORLDS } from '../lib/content/worlds';
import { makeQuestion, mulberry32 } from '../lib/engine';
import '../components/ui.css';
import './contentReview.css';

/**
 * Every question template with one example: the picture at each hint step and
 * every word Monty says. For the teacher who signs off the content, and for
 * checking hint pictures. Not linked from the app.
 */
export function ContentReview() {
  const [seed, setSeed] = useState(1);
  return (
    <main className="review">
      <header>
        <h1>Content review</h1>
        <p>
          {TEMPLATES.length} question templates. Each shows one example. New numbers are drawn every time a child plays.
        </p>
        <div className="review-actions">
          <button className="btn btn-primary" onClick={() => setSeed((s) => s + 1)}>
            New example numbers
          </button>
          <Link to="/" className="btn btn-outline">
            Home
          </Link>
        </div>
      </header>
      {WORLDS.filter((w) => w.available).map((w) => (
        <section key={w.id}>
          <h2>{w.name}</h2>
          {TEMPLATES.filter((t) => skillById(t.skillId)?.world === w.id).map((t) => {
            const q = makeQuestion(t, mulberry32(seed * 7919 + t.id.length * 31 + t.id.charCodeAt(3)));
            const skill = skillById(t.skillId)!;
            const steps = [
              { title: 'Question', say: q.speech, visual: q.visual },
              { title: 'Hint 1', say: q.hints[0], visual: q.hintVisuals[0] },
              { title: 'Hint 2', say: q.hints[1], visual: q.hintVisuals[1] },
              { title: 'Walkthrough', say: q.walkthrough, visual: q.hintVisuals[2] },
            ];
            return (
              <article key={t.id} className="review-card">
                <div className="review-meta">
                  <h3>{q.prompt}</h3>
                  <p>
                    <b>{skill.name}</b> · Year {skill.year} · difficulty {t.difficulty} · <code>{t.id}</code>
                  </p>
                  <p className="ref">{skill.curriculumRef}</p>
                  {q.interaction && q.interaction.kind !== 'keypad' && (
                    <p>
                      How they answer: <b>{INTERACTION_NAMES[q.interaction.kind]}</b> · answer {formatAnswer(q.answer, q.answerFormat, q.labels)}
                    </p>
                  )}
                  {(!q.interaction || q.interaction.kind === 'keypad') && <p>
                    {q.interaction ? 'Keypad. Likely answers: ' : 'Answer tiles: '}
                    {q.choices.map((c) => (
                      <span key={c} className={`tile${c === q.answer ? ' right' : ''}`}>
                        {formatAnswer(c, q.answerFormat, q.labels)}
                        {c !== q.answer && <small>{q.mistakeFor[c]}</small>}
                      </span>
                    ))}
                  </p>}
                  <p className={t.approvedBy ? 'ok' : 'draft'}>{t.approvedBy ? `Approved by ${t.approvedBy}` : 'Draft: needs teacher sign-off'}</p>
                </div>
                {q.interaction && <TryIt key={q.id} q={q} />}
                <div className="review-steps">
                  {steps.map((s) => (
                    <div key={s.title} className="review-step">
                      <h4>{s.title}</h4>
                      <p className="say">“{s.say}”</p>
                      <div className="pic">
                        <VisualModel visual={s.visual} choices={q.choices} />
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            );
          })}
        </section>
      ))}
    </main>
  );
}

/** Play the question for real, as a child would. */
function TryIt({ q }: { q: Question }) {
  const [result, setResult] = useState<string | null>(null);
  const [phase, setPhase] = useState<'ask' | 'right' | 'walkthrough'>('ask');
  return (
    <div className="review-try">
      <h4>Try it</h4>
      <Activity
        q={q}
        phase={phase}
        onSubmit={(n) => {
          setResult(n === q.answer ? 'Right!' : `Not yet: ${formatAnswer(n, q.answerFormat, q.labels)}`);
          if (n === q.answer) setPhase('right');
        }}
      />
      {result && <p role="status">{result}</p>}
      <button className="btn btn-soft" onClick={() => setPhase(phase === 'walkthrough' ? 'ask' : 'walkthrough')}>
        {phase === 'walkthrough' ? 'Hide the answer' : 'Show the answer'}
      </button>
    </div>
  );
}

const INTERACTION_NAMES = {
  keypad: 'type it on a keypad',
  sort: 'sort the cards into two boxes',
  order: 'put the cards in order',
  match: 'match the pairs',
  setClock: 'move the clock hands',
  shade: 'shade parts of the shape',
  build: 'build the number (blocks or dials)',
};
