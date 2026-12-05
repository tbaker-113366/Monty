// Shared by the app and the `voice` function: what a line sent to ElevenLabs may contain.

/** Monty's lines once maths symbols are words: letters (any language, for names), digits, everyday punctuation. */
export const VOICE_ALLOWED = /^[\p{L}\p{M}0-9 .,!?'’:;£-]+$/u;
export const VOICE_MAX_CHARS = 200;

/** One clip per sentence, so common sentences ("Brilliant!") are made once and reused everywhere. */
export function voiceSentences(text: string): string[] {
  return text
    .replace(/\s+/g, ' ')
    .trim()
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** A sentence with a child's name in it is stored privately for that family, not in the shared cache. */
export const hasName = (sentence: string, names: string[]) => names.some((n) => n.trim() && sentence.includes(n.trim()));
