import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { DanceFloor } from '../../components/Dance';
import { Monty } from '../../components/Monty';
import { HomeIcon, StarIcon } from '../../components/icons';
import { store } from '../../lib/data';
import { useFamily } from '../../lib/family';
import { ITEMS, SLOTS, celebrationOf, lookOf, owns, starsToSpend, withItem, type Item, type Slot } from '../../lib/rewards';
import { useChild } from '../../lib/useChild';
import { line } from '../../lib/voice/lines';
import { danceTune } from '../../lib/voice/sounds';
import { say } from '../../lib/voice/voice';
import '../../components/ui.css';
import './play.css';

/**
 * Monty's shop: spend stars earned by playing on hats, tops, accessories, friends and
 * celebration dances. Monty has one of each kind at a time. No real money, nothing random, and no
 * "only today" pressure. Things won by playing (the grad cap and crown) are here too.
 */
export function Shop() {
  const { childId } = useParams();
  const navigate = useNavigate();
  const { refresh } = useFamily();
  const { child, progress, loading, reload } = useChild(childId);
  const [slot, setSlot] = useState<Slot>('hat');
  const [trying, setTrying] = useState<Item | null>(null);
  const [dancing, setDancing] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    say(line('shopHello'));
  }, []);

  if (loading) return null;
  if (!child || !progress) return <Navigate to="/app/play" replace />;

  const stars = starsToSpend(progress);
  const has = (id: string) => owns(progress.rewards, id);
  const worn = lookOf(child.outfit);
  // Monty in the mirror wears what is being tried on, with the rest of his look.
  const mirror = trying && trying.slot !== 'celebration' ? withItem(child.outfit, trying.slot, trying.id) : child.outfit;
  const dance = trying?.slot === 'celebration' ? trying.id : celebrationOf(child.outfit);

  const showDance = (id: string) => {
    setDancing(false);
    requestAnimationFrame(() => setDancing(true));
    danceTune(id);
    setTimeout(() => setDancing(false), 2600);
  };

  const pick = (item: Item) => {
    setTrying(item);
    if (item.slot === 'celebration') showDance(item.id);
    if (!has(item.id) && item.price > stars) say(item.price ? line('shopSave') : item.name);
    else say(item.name);
  };

  const put = async (outfit: string) => {
    await store.setOutfit(child.id, outfit);
    await refresh();
  };

  const buy = async () => {
    if (!trying || busy || has(trying.id) || !trying.price || trying.price > stars) return;
    setBusy(true);
    try {
      await store.grantRewards(child.id, [{ type: 'outfit', id: trying.id }]);
      await put(withItem(child.outfit, trying.slot, trying.id));
      await reload();
      say(line(trying.slot === 'friend' ? 'shopFriend' : 'shopBought'));
      if (trying.slot === 'celebration') showDance(trying.id);
    } finally {
      setBusy(false);
    }
  };

  const wearing = (item: Item) => (item.slot === 'celebration' ? celebrationOf(child.outfit) === item.id : worn[item.slot] === item.id);

  return (
    <main className="play shop">
      <div className="play-top">
        <button className="icon-btn" aria-label="Back to the map" onClick={() => navigate(`/app/play/${child.id}`)}>
          <HomeIcon />
        </button>
        <h1 className="book-title">Monty's shop</h1>
        <span className="spacer" />
        <span className="pill" aria-label={`${stars} stars to spend`}>
          <StarIcon /> {stars} to spend
        </span>
      </div>

      <div className="shop-tabs" role="tablist">
        {SLOTS.map((s) => (
          <button
            key={s.slot}
            role="tab"
            aria-selected={slot === s.slot}
            className={`shop-tab${slot === s.slot ? ' on' : ''}`}
            onClick={() => {
              setSlot(s.slot);
              setTrying(null);
            }}
          >
            {s.name}
          </button>
        ))}
      </div>

      <div className="shop-body">
        <section className="shop-mirror">
          <DanceFloor dance={dance} on={dancing}>
            <Monty className="monty" colour={child.avatar} outfit={mirror} expression="cheering" size={220} title="Monty trying it on" />
          </DanceFloor>
          {trying ? (
            <div className="shop-deal">
              <strong>{trying.name}</strong>
              {trying.slot === 'celebration' && (
                <button className="btn btn-soft" onClick={() => showDance(trying.id)}>
                  Watch again
                </button>
              )}
              {has(trying.id) ? (
                wearing(trying) ? (
                  trying.slot === 'celebration' ? (
                    <span className="shop-note">Monty does this dance for 3 right in a row!</span>
                  ) : (
                    <button className="btn btn-outline" onClick={() => put(withItem(child.outfit, trying.slot, null))}>
                      {trying.slot === 'friend' ? 'Bye for now' : 'Take it off'}
                    </button>
                  )
                ) : (
                  <button
                    className="btn btn-primary"
                    onClick={async () => {
                      await put(withItem(child.outfit, trying.slot, trying.id));
                      say(line('shopBought'));
                    }}
                  >
                    {trying.slot === 'celebration' ? 'Use this dance' : trying.slot === 'friend' ? 'Bring them along' : 'Wear it'}
                  </button>
                )
              ) : !trying.price ? (
                <span className="shop-note">Win it by playing: {trying.rule}</span>
              ) : trying.price <= stars ? (
                <button className="btn btn-green" onClick={buy} disabled={busy}>
                  Buy for <StarIcon size={20} /> {trying.price}
                </button>
              ) : (
                <span className="shop-note">
                  You need {trying.price - stars} more <StarIcon size={18} />. Keep playing!
                </span>
              )}
            </div>
          ) : (
            <p className="shop-note">{slot === 'celebration' ? 'Tap a dance to watch it.' : 'Tap something to try it on.'}</p>
          )}
        </section>

        <section className="shop-shelf" aria-label="Things in the shop">
          {ITEMS.filter((i) => i.slot === slot).map((item) => (
            <button
              key={item.id}
              className={`shop-item${trying?.id === item.id ? ' trying' : ''}${has(item.id) ? ' owned' : ''}`}
              aria-pressed={trying?.id === item.id}
              onClick={() => pick(item)}
            >
              {item.slot === 'celebration' ? (
                <span className="shop-dance-icon" aria-hidden>
                  {DANCE_ICONS[item.id] ?? '♪'}
                </span>
              ) : (
                <Monty colour={child.avatar} outfit={item.id} size={90} title="" />
              )}
              <strong>{item.name}</strong>
              <span className="shop-price">
                {wearing(item) ? (
                  item.slot === 'celebration' ? 'Using it' : item.slot === 'friend' ? 'With Monty' : 'Wearing'
                ) : has(item.id) ? (
                  'Yours!'
                ) : item.price ? (
                  <>
                    <StarIcon size={18} /> {item.price}
                  </>
                ) : (
                  item.rule
                )}
              </span>
            </button>
          ))}
        </section>
      </div>
    </main>
  );
}

const DANCE_ICONS: Record<string, string> = {
  hop: '🐸',
  spin: '🌀',
  wiggle: '〰️',
  'star-jump': '⭐',
  moonwalk: '🌙',
  disco: '🪩',
  rocket: '🚀',
};
