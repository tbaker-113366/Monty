import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { Monty } from '../../components/Monty';
import { Sticker } from '../../components/Sticker';
import { VoicePicker } from '../../components/VoicePicker';
import { HomeIcon, LockIcon } from '../../components/icons';
import { store } from '../../lib/data';
import { useFamily } from '../../lib/family';
import { OUTFITS, STICKERS, type OutfitId } from '../../lib/rewards';
import { useChild } from '../../lib/useChild';
import { say } from '../../lib/voice/voice';
import '../../components/ui.css';
import './play.css';

/** The sticker book and Monty's wardrobe. Everything here is earned by playing. */
export function StickerBook() {
  const { childId } = useParams();
  const navigate = useNavigate();
  const { refresh } = useFamily();
  const { child, progress, loading } = useChild(childId);

  if (loading) return null;
  if (!child || !progress) return <Navigate to="/app/play" replace />;

  const owned = (type: 'sticker' | 'outfit', id: string) => progress.rewards.some((r) => r.type === type && r.id === id);
  const count = STICKERS.filter((s) => owned('sticker', s.id)).length;

  const wear = async (id: OutfitId) => {
    await store.setOutfit(child.id, id);
    await refresh();
    say(id === 'none' ? 'Back to my everyday look!' : 'Ooh, I love it!');
  };

  return (
    <main className="play book">
      <div className="play-top">
        <button className="icon-btn" aria-label="Back to the map" onClick={() => navigate(`/app/play/${child.id}`)}>
          <HomeIcon />
        </button>
        <h1 className="book-title">My sticker book</h1>
        <span className="spacer" />
        <span className="pill">
          {count} of {STICKERS.length}
        </span>
      </div>

      <section className="book-page">
        {STICKERS.map((s) =>
          owned('sticker', s.id) ? (
            <button key={s.id} className="book-slot has" onClick={() => say(s.name)} aria-label={s.name}>
              <Sticker id={s.id} />
            </button>
          ) : (
            <span key={s.id} className="book-slot empty" aria-label="Not found yet">
              ?
            </span>
          ),
        )}
      </section>

      <h2 className="book-sub">Monty's wardrobe</h2>
      <section className="wardrobe">
        {OUTFITS.map((o) => {
          const unlocked = o.id === 'none' || owned('outfit', o.id);
          const wearing = child.outfit === o.id;
          return (
            <button
              key={o.id}
              className={`outfit${wearing ? ' wearing' : ''}${unlocked ? '' : ' locked'}`}
              disabled={!unlocked}
              onClick={() => wear(o.id)}
              aria-pressed={wearing}
            >
              <Monty colour={child.avatar} outfit={o.id} size={110} title="" />
              <strong>{o.name}</strong>
              <span>{unlocked ? (wearing ? 'Wearing' : 'Tap to wear') : o.rule}</span>
              {!unlocked && (
                <span className="outfit-lock">
                  <LockIcon />
                </span>
              )}
            </button>
          );
        })}
      </section>

      <h2 className="book-sub">Girl or boy Monty</h2>
      <section className="book-voices">
        <VoicePicker
          value={child.voice}
          colour={child.avatar}
          nickname={child.nickname}
          onChange={async (v) => {
            await store.setChildVoice(child.id, v);
            await refresh();
          }}
        />
      </section>
    </main>
  );
}
