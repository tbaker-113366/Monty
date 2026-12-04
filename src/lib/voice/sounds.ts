import { isMuted } from './voice';

let ctx: AudioContext | null = null;

/**
 * A short, soft rising chime for a correct answer, made in the browser so there
 * is no audio file to load. There is deliberately no sound for a wrong answer.
 */
export function chime() {
  if (isMuted() || typeof window === 'undefined' || !('AudioContext' in window)) return;
  ctx ??= new AudioContext();
  const start = ctx.currentTime + 0.01;
  [523.25, 659.25, 783.99].forEach((freq, i) => {
    const osc = ctx!.createOscillator();
    const gain = ctx!.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const t = start + i * 0.09;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.16, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
    osc.connect(gain).connect(ctx!.destination);
    osc.start(t);
    osc.stop(t + 0.5);
  });
}
