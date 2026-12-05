import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { Monty } from '../../components/Monty';
import { HomeIcon, StarIcon } from '../../components/icons';
import { store } from '../../lib/data';
import { useFamily } from '../../lib/family';
import { SHOP, starsToSpend, type OutfitId } from '../../lib/rewards';
import { useChild } from '../../lib/useChild';
import { line } from '../../lib/voice/lines';
import { say } from '../../lib/voice/voice';
import '../../components/ui.css';
import './play.css';

/**
 * Monty's shop: spend stars earned by playing on things for Monty to wear.
 * No real money, nothing random, and no "only today" pressure. Bought things go
 * in the wardrobe in the sticker book too.
 */
export function Shop() {
  const { childId } = useParams();
  const navigate = useNavigate();
  const { refresh } = useFamily();
  const { child, progress, loading, reload } = useChild(childId);
  const [trying, setTrying] = useState<OutfitId | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    say(line('shopHello'));
  }, []);

  if (loading) return null;
  if (!child || !progress) return <Navigate to="/app/play" replace />;

  const stars = starsToSpend(progress);
  const owned = (id: OutfitId) => progress.rewards.some((r) => r.type === 'outfit' && r.id === id);
  const item = SHOP.find((s) => s.id === trying);
  const wearing = trying ?? child.outfit;

  const pick = (id: OutfitId) => {
    setTrying(id);
    const it = SHOP.find((s) => s.id === id)!;
    if (!owned(id) && it.price > stars) say(line('shopSave'));
    else say(it.name);
  };

  const buy = async () => {
    if (!item || busy || owned(item.id) || item.price > stars) return;
    setBusy(true);
    try {
      await store.grantRewards(child.id, [{ type: 'outfit', id: item.id }]);
      await store.setOutfit(child.id, item.id);
      await Promise.all([refresh(), reload()]);
      say(line('shopBought'));
    } finally {
      setBusy(false);
    }
  };

  const wear = async (id: OutfitId) => {
    await store.setOutfit(child.id, id);
    await refresh();
    say(line('shopBought'));
  };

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

      <div className="shop-body">
        <section className="shop-mirror">
          <Monty colour={child.avatar} outfit={wearing} expression="cheering" size={220} title="Monty trying it on" />
          {item ? (
            <div className="shop-deal">
              <strong>{item.name}</strong>
              {owned(item.id) ? (
                child.outfit === item.id ? (
                  <span className="shop-note">Monty is wearing it!</span>
                ) : (
                  <button className="btn btn-primary" onClick={() => wear(item.id)}>
                    Wear it
                  </button>
                )
              ) : item.price <= stars ? (
                <button className="btn btn-green" onClick={buy} disabled={busy}>
                  Buy for <StarIcon size={20} /> {item.price}
                </button>
              ) : (
                <span className="shop-note">
                  You need {item.price - stars} more <StarIcon size={18} />. Keep playing!
                </span>
              )}
            </div>
          ) : (
            <p className="shop-note">Tap something to try it on.</p>
          )}
        </section>

        <section className="shop-shelf" aria-label="Things to buy">
          {SHOP.map((s) => (
            <button key={s.id} className={`shop-item${trying === s.id ? ' trying' : ''}${owned(s.id) ? ' owned' : ''}`} aria-pressed={trying === s.id} onClick={() => pick(s.id)}>
              <Monty colour={child.avatar} outfit={s.id} size={90} title="" />
              <strong>{s.name}</strong>
              <span className="shop-price">
                {owned(s.id) ? (
                  'Yours!'
                ) : (
                  <>
                    <StarIcon size={18} /> {s.price}
                  </>
                )}
              </span>
            </button>
          ))}
        </section>
      </div>
    </main>
  );
}
