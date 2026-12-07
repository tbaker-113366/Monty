/**
 * The island map, for the app. The same rules as the website's map (src/pages/play/WorldMap.tsx):
 * which islands are open, the one Monty suggests and the stars. Laid out the way the website's map
 * is on a phone held upright: islands down the screen, one sea at a time.
 */
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { SeaId, WorldId } from '@shared/content/types';
import { SEAS, WORLDS, worldById } from '@shared/content/worlds';
import { localDate } from '@shared/data/util';
import { isWorldUnlocked, suggestedWorld, worldStars } from '@shared/engine';
import { useChild } from '@shared/useChild';
import { allLines, line } from '@shared/voice/lines';
import { say, stop, warm } from '@shared/voice/voice';
import { IslandArt } from '../../../components/Islands';
import { LockIcon, StarIcon } from '../../../components/icons';
import { Monty } from '../../../components/Monty';
import { Screen } from '../../../components/Screen';
import { Button, IconButton } from '../../../components/ui';
import { C, F, R } from '../../../theme';

export default function WorldMap() {
  const { childId } = useLocalSearchParams<{ childId: string }>();
  const { child, progress, loading } = useChild(childId);
  const [chosenSea, setSea] = useState<SeaId | null>(null);
  const [talk, setTalk] = useState<string | null>(null);
  const greeted = useRef(false);

  const mastery = progress?.mastery ?? {};
  const year = child?.schoolYear ?? 1;
  const placed = Boolean(child?.placedAt);
  const target = suggestedWorld(year, mastery);
  const lampLit = progress?.daysPlayed.includes(localDate()) ?? false;
  const sea = chosenSea ?? (placed ? worldById(target).sea : 'sunny-sea');
  const bubble = talk ?? (!placed ? line('firstWorld') : lampLit ? line('mapDone') : line('mapSuggest', { world: worldById(target).name }));

  useEffect(() => {
    warm(allLines(WORLDS.map((w) => w.name)));
  }, []);

  useEffect(() => {
    if (!child || !progress || greeted.current) return;
    greeted.current = true;
    say(`${placed ? line('greet', { name: child.nickname }) : line('hello', { name: child.nickname })} ${bubble}`);
  }, [child, progress, placed, bubble]);

  if (loading) return null;
  if (!child) return <Redirect href="/" />;

  const tell = (text: string) => {
    setTalk(text);
    say(text);
  };

  const tapIsland = (id: WorldId) => {
    const first = worldById(id).unlockOrder === 1;
    if (!placed && !first) return tell(line('firstWorld'));
    if (placed && !isWorldUnlocked(id, year, mastery)) {
      const before = worldById(id).requires;
      return tell(before ? line('lockedAfter', { world: worldById(before).name }) : line('locked'));
    }
    stop();
    router.push({ pathname: '/play/[childId]/game/[worldId]', params: { childId: child.id, worldId: placed ? id : 'warm-up' } });
  };

  const islands = WORLDS.filter((w) => w.sea === sea).sort((a, b) => a.unlockOrder - b.unlockOrder);
  const seaInfo = SEAS.find((x) => x.id === sea)!;
  const otherSea = SEAS.find((x) => x.id !== sea)!;

  return (
    <Screen scroll>
      <View style={st.top}>
        <View style={st.hello}>
          <Monty colour={child.avatar} size={48} title="" />
          <Text style={st.helloText}>Hi {child.nickname}!</Text>
        </View>
        <IconButton label="Who's playing?" onPress={() => router.replace('/')}>
          <LockIcon size={24} />
        </IconButton>
      </View>

      <Pressable accessibilityRole="button" accessibilityLabel="Hear Monty" onPress={() => say(bubble)} style={st.bubbleRow}>
        <Monty colour={child.avatar} outfit={child.outfit} size={84} expression="happy" title="" />
        <View style={st.bubble}>
          <Text style={st.bubbleText}>{bubble}</Text>
        </View>
      </Pressable>

      <Text style={st.sea}>{seaInfo.name}</Text>
      <View style={st.islands}>
        {islands.map((w, i) => {
          const open = placed ? isWorldUnlocked(w.id, year, mastery) : w.unlockOrder === 1;
          const stars = placed ? worldStars(w.id, year, mastery) : 0;
          const here = placed && w.id === target;
          return (
            <Pressable
              key={w.id}
              accessibilityRole="button"
              accessibilityLabel={`${w.name}${open ? `, ${stars} of 3 stars` : ', locked'}`}
              onPress={() => tapIsland(w.id)}
              style={({ pressed }) => [st.island, { alignSelf: i % 2 ? 'flex-end' : 'flex-start' }, here && st.here, pressed && { transform: [{ scale: 0.97 }] }]}
            >
              <View style={{ opacity: open ? 1 : 0.45 }}>
                <IslandArt id={w.id} width={150} />
              </View>
              <Text style={st.islandName}>{w.name}</Text>
              {open ? (
                <View style={st.stars}>
                  {[0, 1, 2].map((n) => (
                    <StarIcon key={n} size={22} filled={n < stars} />
                  ))}
                </View>
              ) : (
                <LockIcon size={22} />
              )}
            </Pressable>
          );
        })}
      </View>
      {placed && (
        <Button
          label={`Sail to ${otherSea.name}`}
          kind="soft"
          onPress={() => {
            setSea(otherSea.id);
            setTalk(null);
          }}
        />
      )}
    </Screen>
  );
}

const st = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  hello: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  helloText: { fontFamily: F.displayBold, fontSize: 24, color: C.ink },
  bubbleRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  bubble: { flex: 1, backgroundColor: C.white, borderWidth: 3, borderColor: C.ink, borderRadius: R.md, padding: 14 },
  bubbleText: { fontFamily: F.bodyBold, fontSize: 18, color: C.ink, lineHeight: 24 },
  sea: { fontFamily: F.displayBold, fontSize: 22, color: C.blueDark, textAlign: 'center' },
  islands: { backgroundColor: C.sea, borderRadius: R.lg, borderWidth: 3, borderColor: C.ink, padding: 14, gap: 6 },
  island: { width: '62%', alignItems: 'center', padding: 8, borderRadius: R.md },
  here: { backgroundColor: 'rgba(255,255,255,0.65)', borderWidth: 3, borderColor: C.yellowDark },
  islandName: { fontFamily: F.displayBold, fontSize: 19, color: C.ink, textAlign: 'center' },
  stars: { flexDirection: 'row', gap: 2 },
});
