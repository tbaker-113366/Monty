/**
 * A child picks a girl or boy Monty. The ElevenLabs voice for each is set in the `voice` function
 * (Rachel and Tom; the ELEVENLABS_VOICES secret can swap them without a new release).
 * pitch and rate shape the device's own voice when ElevenLabs isn't available.
 */
export const VOICES = [
  {
    id: 'girl',
    name: 'Girl',
    blurb: 'Monty is a girl',
    pitch: 1.3,
    rate: 0.95,
    sample: "Hey {name}! It's lovely to meet you. I'm Monty and I love maths!",
  },
  { id: 'boy', name: 'Boy', blurb: 'Monty is a boy', pitch: 1.0, rate: 0.92, sample: "Hey {name}! I'm Monty. Let's get counting!" },
] as const;

export type VoiceId = (typeof VOICES)[number]['id'];
export const DEFAULT_VOICE: VoiceId = 'girl';
export const VOICE_IDS = VOICES.map((v) => v.id) as VoiceId[];
/** The hello Monty says when a voice is tried, with the child's nickname if there is one yet. */
export const voiceSample = (voice: VoiceId, nickname: string) =>
  voiceById(voice).sample.replace('{name}', nickname.trim() || (voice === 'boy' ? 'dude' : 'there'));

export const voiceById = (id: string | null | undefined) => VOICES.find((v) => v.id === id) ?? VOICES[0];

