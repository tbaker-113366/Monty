import { describe, expect, it } from 'vitest';
import { hasName, voiceSentences, VOICE_ALLOWED, VOICE_MAX_CHARS } from '../../../supabase/functions/_shared/voiceText.ts';
import { TEMPLATES } from '../content/templates';
import { STICKERS } from '../rewards';
import { makeQuestion, mulberry32 } from '../engine';
import { LINES, allLines } from './lines';
import { JOKES } from './jokes';
import { speakable } from './voice';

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

  it('every fixed line, sticker name and the voice test line pass too', () => {
    const texts = [...Object.values(LINES).flat().map((l) => l.replace('{name}', 'Sam').replace('{stars}', '3').replace('{world}', 'Clock Island').replace('{task}', 'the 4 times table')), ...STICKERS.map((s) => s.name), "Hello! I'm Monty. Let's get counting!", ...JOKES.flatMap((j) => [j.q, `${j.a} Ha ha ha!`])];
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

  it('splits into sentences so common ones are shared', () => {
    expect(voiceSentences('Yes! 7 add 5 equals 12. Well done.')).toEqual(['Yes!', '7 add 5 equals 12.', 'Well done.']);
  });
});

describe('lines made ahead of time', () => {
  it('fills in each island and leaves out names and star counts', () => {
    const all = allLines(['Counting Cove', 'Bond Bay']);
    expect(all).toContain("Tap Bond Bay to light today's lamp!");
    expect(all.some((t) => t.includes('{'))).toBe(false);
    expect(all.length).toBeLessThan(200); // well under the daily new-clip limit
  });
});
