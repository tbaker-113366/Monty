import { Redirect, router } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFamily } from '@shared/family';
import { store } from '@shared/data';
import { line } from '@shared/voice/lines';
import { say } from '@shared/voice/voice';
import { siteUrl } from '@shared/platform';
import { Monty } from '../components/Monty';
import { Screen } from '../components/Screen';
import { Button } from '../components/ui';
import { C, F, R } from '../theme';

/** Start: sign in, finish setting up, or pick who's playing. */
export default function Start() {
  const { loading, parent, children, setupStep } = useFamily();

  useEffect(() => {
    if (!loading && setupStep === 'done' && children.length > 1) say(line('whoIsPlaying'));
  }, [loading, setupStep, children.length]);

  if (loading)
    return (
      <View style={st.center}>
        <ActivityIndicator size="large" color={C.blue} />
      </View>
    );
  if (!parent) return <Redirect href="/sign-in" />;
  if (setupStep !== 'done')
    return (
      <Screen style={st.middle}>
        <Monty size={140} expression="happy" />
        <Text style={st.h1}>Nearly ready!</Text>
        <Text style={st.lead}>
          Finish setting up your family on {siteUrl().replace(/^https?:\/\//, '')}: add your child and choose a parent PIN. Then come back here to play.
        </Text>
        <Button label="Sign out" kind="soft" onPress={() => store.signOut()} />
      </Screen>
    );
  if (children.length === 1) return <Redirect href={{ pathname: '/play/[childId]', params: { childId: children[0].id } }} />;

  return (
    <Screen style={st.middle}>
      <Text style={st.h1}>Who's playing?</Text>
      <View style={st.tiles}>
        {children.map((c) => (
          <Pressable
            key={c.id}
            accessibilityRole="button"
            accessibilityLabel={c.nickname}
            style={({ pressed }) => [st.tile, pressed && { transform: [{ translateY: 2 }] }]}
            onPress={() => {
              say(line('greet', { name: c.nickname }));
              router.push({ pathname: '/play/[childId]', params: { childId: c.id } });
            }}
          >
            <Monty colour={c.avatar} outfit={c.outfit} size={110} title="" />
            <Text style={st.name}>{c.nickname}</Text>
          </Pressable>
        ))}
      </View>
      <Button label="Hear Monty" kind="soft" onPress={() => say(line('whoIsPlaying'))} />
    </Screen>
  );
}

const st = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.cream },
  middle: { alignItems: 'center', justifyContent: 'center' },
  h1: { fontFamily: F.displayBold, fontSize: 34, color: C.ink, textAlign: 'center' },
  lead: { fontFamily: F.body, fontSize: 18, color: C.inkSoft, textAlign: 'center', maxWidth: 460, lineHeight: 26 },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, justifyContent: 'center' },
  tile: { width: 160, alignItems: 'center', padding: 14, gap: 6, backgroundColor: C.white, borderWidth: 3, borderColor: C.ink, borderRadius: R.lg },
  name: { fontFamily: F.displayBold, fontSize: 24, color: C.ink },
});
