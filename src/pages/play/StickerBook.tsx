import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { Monty } from '../../components/Monty';
import { Sticker } from '../../components/Sticker';
import { HomeIcon, LockIcon } from '../../components/icons';
import { store } from '../../lib/data';
import { useFamily } from '../../lib/family';
import { ITEMS, OUTFITS, STICKERS, lookOf, withItem, type Item } from '../../lib/rewards';
import { useChild } from '../../lib/useChild';
import { say } from '../../lib/voice/voice';
import '../../components/ui.css';
import './play.css';

/** The sticker book and Monty's wardrobe: outfits earned by playing and ones bought in the shop with stars. */
export function StickerBook() {
  const { childId } = useParams();
  const navigate = useNavigate();
  const { refresh } = useFamily();
  const { child, progress, loading } = useChild(childId);

  if (loading) return null;
  if (!child || !progress) return <Navigate to="/app/play" replace />;

  const owned = (type: 'sticker' | 'outfit', id: string) => progress.rewards.some((r) => r.type === type && r.id === id);
  const count = STICKERS.filter((s) => owned('sticker', s.id)).length;

  const look = lookOf(child.outfit);
  const wear = async (item: Item | null) => {
    // Tap what Monty is wearing to take it off; "Everyday Monty" takes everything off.
    const next = !item ? 'none' : look[item.slot] === item.id ? withItem(child.outfit, item.slot, null) : withItem(child.outfit, item.slot, item.id);
    await store.setOutfit(child.id, next);
    await refresh();
    say(next === 'none' ? 'Back to my everyday look!' : 'Ooh, I love it!');
  };
  // Won by playing (shown locked until won), then everything bought in the shop.
  const wardrobe = [...OUTFITS, ...ITEMS.filter((i) => i.price > 0 && i.slot !== 'celebration' && owned('outfit', i.id))];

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
        <button className={`outfit${child.outfit === 'none' ? ' wearing' : ''}`} onClick={() => wear(null)} aria-pressed={child.outfit === 'none'}>
          <Monty colour={child.avatar} size={110} title="" />
          <strong>Everyday Monty</strong>
          <span>{child.outfit === 'none' ? 'Wearing' : 'Take it all off'}</span>
        </button>
        {wardrobe.map((o) => {
          const unlocked = owned('outfit', o.id);
          const wearing = look[o.slot] === o.id;
          return (
            <button
              key={o.id}
              className={`outfit${wearing ? ' wearing' : ''}${unlocked ? '' : ' locked'}`}
              disabled={!unlocked}
              onClick={() => wear(o)}
              aria-pressed={wearing}
            >
              <Monty colour={child.avatar} outfit={o.id} size={110} title="" />
              <strong>{o.name}</strong>
              <span>{unlocked ? (wearing ? 'Wearing · tap to take off' : 'Tap to wear') : o.rule}</span>
              {!unlocked && (
                <span className="outfit-lock">
                  <LockIcon />
                </span>
              )}
            </button>
          );
        })}
      </section>
    </main>
  );
}
