import { beforeAll, describe, expect, it, vi } from 'vitest';

// A pretend browser: an Audio element that "plays" instantly, and device speech we can watch.
const played: string[] = [];
const spoken: string[] = [];
class FakeAudio {
  src = '';
  onended: (() => void) | null = null;
  onerror: (() => void) | null = null;
  play() {
    if (!this.src.startsWith('data:')) played.push(this.src);
    setTimeout(() => this.onended?.(), 1);
    return Promise.resolve();
  }
  pause() {}
}
class FakeUtterance {
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;
  voice = null;
  lang = '';
  rate = 1;
  pitch = 1;
  text: string;
  constructor(text: string) {
    this.text = text;
  }
}

let voice: typeof import('./voice');
beforeAll(async () => {
  vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {} });
  vi.stubGlobal('Audio', FakeAudio);
  vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance);
  vi.stubGlobal('window', {
    addEventListener: () => {},
    speechSynthesis: {
      getVoices: () => [],
      addEventListener: () => {},
      cancel: () => {},
      speak: (u: FakeUtterance) => {
        spoken.push(u.text);
        setTimeout(() => u.onend?.(), 1);
      },
    },
  });
  voice = await import('./voice');
});

describe('Monty’s ElevenLabs voice', () => {
  it('plays one clip per sentence, in order, in the chosen voice; named sentences are private', async () => {
    const asked: string[] = [];
    voice.setClipSource(async (s, v, named) => {
      asked.push(`${v}${named ? ' (private)' : ''}: ${s}`);
      return `https://clips/${v}/${encodeURIComponent(s)}`;
    });
    voice.setPrivateWords(['Sam']);
    voice.setVoice('boy');
    played.length = spoken.length = 0;
    await voice.say('Hi Sam! Ready to play?');
    expect(asked).toEqual(['boy (private): Hi Sam!', 'boy: Ready to play?']);
    expect(played).toEqual(['https://clips/boy/Hi%20Sam!', 'https://clips/boy/Ready%20to%20play%3F']);
    expect(spoken).toEqual([]);
  });

  it('treats a nickname that is still being typed as private too', async () => {
    const asked: string[] = [];
    voice.setClipSource(async (s, _v, named) => {
      asked.push(`${named ? 'private' : 'shared'}: ${s}`);
      return 'https://clips/x';
    });
    await voice.say("Hey Boris! I'm Monty.", { voice: 'boy', names: ['Boris'] });
    expect(asked).toEqual(['private: Hey Boris!', "shared: I'm Monty."]);
  });

  it('reuses clips it already has', async () => {
    let calls = 0;
    voice.setClipSource(async (s, v) => {
      calls += 1;
      return `https://clips/${v}/${s}`;
    });
    await voice.say('Brilliant!', { voice: 'girl' });
    await voice.say('Brilliant!', { voice: 'girl' });
    expect(calls).toBe(1);
  });

  it('turns maths into words before asking for a clip', async () => {
    const asked: string[] = [];
    voice.setClipSource(async (s) => {
      asked.push(s);
      return 'https://clips/x';
    });
    await voice.say('What is 8 + 5?', { voice: 'girl' });
    expect(asked).toEqual(['What is 8 add 5?']);
  });

  it('uses the device voice, name and all, when clips fail', async () => {
    voice.setClipSource(async () => {
      throw new Error('offline');
    });
    spoken.length = 0;
    await voice.say('Amazing work, Sam.', { voice: 'girl' });
    expect(spoken).toEqual(['Amazing work, Sam.']);
  });
});
