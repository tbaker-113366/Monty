/** The number keypad for typed answers: a port of the website's Keypad (src/components/Activities.tsx). */
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Question } from '@shared/content/types';
import { C, F, R } from '../theme';

type Phase = 'ask' | 'right' | 'walkthrough';

export function Keypad({ q, phase, onSubmit, unit }: { q: Question; phase: Phase; onSubmit: (n: number) => void; unit?: string }) {
  const [text, setText] = useState('');
  const shown = phase === 'walkthrough' ? String(q.answer) : text;
  const press = (k: string) => {
    if (phase !== 'ask') return;
    if (k === 'del') return setText((t) => t.slice(0, -1));
    setText((t) => (t.length >= 4 ? t : (t + k).replace(/^0+(?=\d)/, '')));
  };
  const done = () => {
    if (!text || phase !== 'ask') return;
    const n = Number(text);
    onSubmit(n);
    if (n !== q.answer) setTimeout(() => setText(''), 700);
  };
  const boxColour = phase === 'right' ? C.greenSoft : phase === 'walkthrough' ? C.yellow : C.white;
  return (
    <View style={k.wrap}>
      <View style={[k.box, { backgroundColor: boxColour }]} accessibilityLiveRegion="polite" accessibilityLabel={`Your answer: ${shown || 'empty'}`}>
        <Text style={[k.boxText, !shown && { color: C.line }]}>{shown || '?'}</Text>
        {unit ? <Text style={k.unit}>{unit}</Text> : null}
      </View>
      <View style={k.keys} accessibilityLabel="Number keys">
        {['7', '8', '9', '4', '5', '6', '1', '2', '3', 'del', '0', 'ok'].map((key) => {
          const isOk = key === 'ok';
          const off = phase !== 'ask' || (isOk && !text);
          return (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityLabel={key === 'del' ? 'Delete' : isOk ? 'Done' : key}
              disabled={off}
              onPress={() => (isOk ? done() : press(key))}
              style={({ pressed }) => [k.key, isOk && { backgroundColor: C.green }, key === 'del' && { backgroundColor: C.sand }, off && { opacity: 0.45 }, pressed && { transform: [{ translateY: 2 }] }]}
            >
              <Text style={[k.keyText, isOk && { color: C.white }]}>{key === 'del' ? '⌫' : isOk ? '✓' : key}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const k = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 12 },
  box: { minWidth: 160, height: 72, borderWidth: 3, borderColor: C.ink, borderRadius: R.md, flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', paddingHorizontal: 18, paddingTop: 6 },
  boxText: { fontFamily: F.displayBold, fontSize: 44, color: C.ink },
  unit: { fontFamily: F.display, fontSize: 24, color: C.inkSoft, marginLeft: 4 },
  keys: { flexDirection: 'row', flexWrap: 'wrap', width: 3 * 76 + 2 * 10, gap: 10 },
  key: { width: 76, height: 64, borderRadius: R.sm, borderWidth: 3, borderColor: C.ink, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  keyText: { fontFamily: F.displayBold, fontSize: 30, color: C.ink },
});
