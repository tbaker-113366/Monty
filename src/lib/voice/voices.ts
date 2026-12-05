/**
 * A child picks a girl or boy Monty. The ElevenLabs voice for each is set in the `voice` function
 * (Rachel and Tom; the ELEVENLABS_VOICES secret can swap them without a new release).
 * pitch and rate shape the device's own voice when ElevenLabs isn't available.
 */
export const VOICES = [
  { id: 'girl', name: 'Girl', blurb: 'Monty is a girl', pitch: 1.3, rate: 0.95 },
  { id: 'boy', name: 'Boy', blurb: 'Monty is a boy', pitch: 1.0, rate: 0.92 },
] as const;

export type VoiceId = (typeof VOICES)[number]['id'];
export const DEFAULT_VOICE: VoiceId = 'girl';
export const VOICE_IDS = VOICES.map((v) => v.id) as VoiceId[];
export const voiceById = (id: string | null | undefined) => VOICES.find((v) => v.id === id) ?? VOICES[0];

/** What Monty says when a voice is tried out. */
export const VOICE_SAMPLE = "Hi! I'm Monty. Let's count together!";
