import { describe, expect, it } from 'vitest';
import { hasName, voiceSentences, VOICE_ALLOWED, VOICE_MAX_CHARS } from '../../../supabase/functions/_shared/voiceText.ts';
import { TEMPLATES } from '../content/templates';
import { STICKERS } from '../rewards';
import { makeQuestion, mulberry32 } from '../engine';
import { LINES } from './lines';
import { speakable } from './voice';
import { VOICES, voiceSample } from './voices';

/** Everything Monty can say, as sentences ready for ElevenLabs. */
function sentencesOf(text: string) {
  return voiceSentences(speakable(text));
}

describe('ElevenLabs lines', () => {
  it('every question, hint and walkthrough passes the voice function rules', () => {
    const bad = new Set<string>();
    for (const t of TEMPLATES) {
      for (let seed = 1; seed <= 300; seed++) {
        const q = makeQuestion(t, mulberry32(seed));
        for (const text of [q.speech, ...q.hints, q.walkthrough]) {
          for (const s of sentencesOf(text)) if (s.length > VOICE_MAX_CHARS || !VOICE_ALLOWED.test(s)) bad.add(`${t.id}: ${s}`);
        }
      }
    }
    expect([...bad].slice(0, 10)).toEqual([]);
  });

  it('every fixed line, sticker name and the voice sample pass too', () => {
    const texts = [...Object.values(LINES).flat().map((l) => l.replace('{name}', 'Sam').replace('{stars}', '3').replace('{world}', 'Clock Island')), ...STICKERS.map((s) => s.name), ...VOICES.map((v) => voiceSample(v.id, 'Zoë-Mae')), ...VOICES.map((v) => voiceSample(v.id, ''))];
    const bad = texts.flatMap(sentencesOf).filter((s) => s.length > VOICE_MAX_CHARS || !VOICE_ALLOWED.test(s));
    expect(bad).toEqual([]);
  });

  it('marks only sentences with a nickname as private', () => {
    const [hi, rest] = voiceSentences("Hey Boris! I'm Monty. Let's get counting!").reduce<[string[], string[]]>(
      ([n, o], x) => (hasName(x, ['Boris']) ? [[...n, x], o] : [n, [...o, x]]),
      [[], []],
    );
    expect(hi).toEqual(['Hey Boris!']);
    expect(rest).toEqual(["I'm Monty.", "Let's get counting!"]);
  });

  it('previews say the nickname, or a friendly word before one is typed', () => {
    expect(voiceSample('boy', 'Boris')).toBe("Hey Boris! I'm Monty. Let's get counting!");
    expect(voiceSample('girl', ' Ava ')).toBe("Hey Ava! It's lovely to meet you. I'm Monty and I love maths!");
    expect(voiceSample('boy', '')).toBe("Hey dude! I'm Monty. Let's get counting!");
  });

  it('splits into sentences so common ones are shared', () => {
    expect(voiceSentences('Yes! 7 add 5 equals 12. Well done.')).toEqual(['Yes!', '7 add 5 equals 12.', 'Well done.']);
  });
});
