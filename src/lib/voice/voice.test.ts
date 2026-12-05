import { describe, expect, it } from 'vitest';
import { voiceSentences, withoutNames, VOICE_ALLOWED, VOICE_MAX_CHARS } from '../../../supabase/functions/_shared/voiceText.ts';
import { TEMPLATES } from '../content/templates';
import { STICKERS } from '../rewards';
import { makeQuestion, mulberry32 } from '../engine';
import { LINES } from './lines';
import { speakable } from './voice';
import { VOICE_SAMPLE } from './voices';

/** Everything Monty can say, as sentences ready for ElevenLabs. */
function sentencesOf(text: string) {
  return voiceSentences(speakable(withoutNames(text, ['Sam'])));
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
    const texts = [...Object.values(LINES).flat().map((l) => l.replace('{name}', 'Sam').replace('{stars}', '3').replace('{world}', 'Clock Island')), ...STICKERS.map((s) => s.name), VOICE_SAMPLE];
    const bad = texts.flatMap(sentencesOf).filter((s) => s.length > VOICE_MAX_CHARS || !VOICE_ALLOWED.test(s));
    expect(bad).toEqual([]);
  });

  it('takes children’s names out before anything is sent', () => {
    expect(withoutNames('Hi Sam! Ready to play?', ['Sam'])).toBe('Hi! Ready to play?');
    expect(withoutNames('You earned 3 stars today! Amazing work, Sam.', ['Sam'])).toBe('You earned 3 stars today! Amazing work.');
    expect(withoutNames("Hi Zoë-Mae! I'm Monty.", ['Zoë-Mae'])).toBe("Hi! I'm Monty.");
    expect(withoutNames('Sam, have another go.', ['Sam'])).toBe('Have another go.');
  });

  it('splits into sentences so common ones are shared', () => {
    expect(voiceSentences('Yes! 7 add 5 equals 12. Well done.')).toEqual(['Yes!', '7 add 5 equals 12.', 'Well done.']);
  });
});
