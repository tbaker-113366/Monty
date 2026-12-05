/**
 * Monty has one voice everywhere: Tom from ElevenLabs (set in the `voice` function; the
 * ELEVENLABS_VOICE_ID secret can swap it without a new release).
 * pitch and rate shape the device's own voice when ElevenLabs isn't available.
 */
export const MONTY_VOICE = { pitch: 1.0, rate: 0.92 } as const;
