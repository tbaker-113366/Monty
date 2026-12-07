/** Maths symbols read badly aloud; say them the way a teacher would. */
export function speakable(text: string) {
  return text
    .replace(/(\d)\s*\+\s*(\d)/g, '$1 add $2')
    .replace(/(\d)\s*[-−]\s*(\d)/g, '$1 take away $2')
    .replace(/(\d)\s*×\s*(\d)/g, '$1 times $2')
    .replace(/(\d)\s*÷\s*(\d)/g, '$1 shared by $2')
    .replace(/\b1p\b/g, '1 penny')
    .replace(/(\d+)p\b/g, '$1 pence')
    .replace(/£1\b(?!\.)/g, 'one pound')
    .replace(/\s*=\s*/g, ' equals ')
    .replace(/\?$/, '?');
}
