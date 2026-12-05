// Shared by the app and the `voice` function: what a line sent to ElevenLabs may contain.

/** Monty's lines once maths symbols are words: letters, digits and everyday punctuation. */
export const VOICE_ALLOWED = /^[A-Za-z0-9 .,!?'’:;£-]+$/;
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

/** Takes children's names out of a line before it leaves the device ("Hi Sam! Ready?" → "Hi! Ready?"). */
export function withoutNames(text: string, names: string[]): string {
  let out = text;
  for (const name of names) {
    if (!name.trim()) continue;
    const esc = name.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    out = out.replace(new RegExp(`,?\\s*${esc}(?=[\\s.,!?]|$)`, 'g'), '');
  }
  out = out.replace(/\s+([.,!?])/g, '$1').replace(/\s+/g, ' ').replace(/^[\s,]+/, '').trim();
  return out.charAt(0).toUpperCase() + out.slice(1);
}
