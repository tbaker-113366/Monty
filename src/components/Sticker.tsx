import type { StickerId } from '../lib/rewards';

const INK = '#1f2340';
const Y = '#ffd66b';
const O = '#ffa03f';
const B = '#4b57e3';
const G = '#1fa58a';
const P = '#e4536f';
const L = '#e6e8ff';

const ART: Record<StickerId, React.ReactNode> = {
  star: <path d="M50 18l9.4 19 21 3-15.2 14.8 3.6 20.9L50 65.8 31.2 75.7l3.6-20.9L19.6 40l21-3z" fill={Y} stroke={INK} strokeWidth="4" strokeLinejoin="round" />,
  rocket: (
    <g stroke={INK} strokeWidth="4" strokeLinejoin="round">
      <path d="M50 16c12 8 16 24 14 42H36c-2-18 2-34 14-42z" fill="#fff" />
      <circle cx="50" cy="38" r="7" fill={B} />
      <path d="M36 50l-10 14h12M64 50l10 14H62" fill={P} />
      <path d="M42 58l8 18 8-18z" fill={O} />
    </g>
  ),
  rainbow: (
    <g fill="none" strokeWidth="7" strokeLinecap="round">
      <path d="M20 68a30 30 0 0 1 60 0" stroke={P} />
      <path d="M28 68a22 22 0 0 1 44 0" stroke={Y} />
      <path d="M36 68a14 14 0 0 1 28 0" stroke={B} />
    </g>
  ),
  sun: (
    <g stroke={INK} strokeWidth="4" strokeLinecap="round">
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI) / 4;
        return <line key={i} x1={50 + Math.cos(a) * 24} y1={50 + Math.sin(a) * 24} x2={50 + Math.cos(a) * 33} y2={50 + Math.sin(a) * 33} />;
      })}
      <circle cx="50" cy="50" r="17" fill={Y} />
      <path d="M43 52q7 6 14 0" fill="none" />
    </g>
  ),
  heart: <path d="M50 76S22 58 22 40c0-9 7-15 14-15 6 0 11 4 14 9 3-5 8-9 14-9 7 0 14 6 14 15 0 18-28 36-28 36z" fill={P} stroke={INK} strokeWidth="4" strokeLinejoin="round" />,
  moon: <path d="M62 22a28 28 0 1 0 14 46A24 24 0 0 1 62 22z" fill={Y} stroke={INK} strokeWidth="4" strokeLinejoin="round" />,
  balloon: (
    <g stroke={INK} strokeWidth="4" strokeLinejoin="round">
      <ellipse cx="50" cy="40" rx="18" ry="22" fill={O} />
      <path d="M46 62h8l-4 6z" fill={O} />
      <path d="M50 68q-6 8 2 14" fill="none" strokeLinecap="round" />
    </g>
  ),
  flower: (
    <g stroke={INK} strokeWidth="4">
      {[0, 72, 144, 216, 288].map((d) => (
        <circle key={d} cx={50 + Math.cos((d * Math.PI) / 180) * 15} cy={46 + Math.sin((d * Math.PI) / 180) * 15} r="10" fill={P} />
      ))}
      <circle cx="50" cy="46" r="9" fill={Y} />
      <path d="M50 64v16" strokeLinecap="round" />
    </g>
  ),
  fish: (
    <g stroke={INK} strokeWidth="4" strokeLinejoin="round">
      <path d="M22 50c10-14 32-16 44 0-12 16-34 14-44 0z" fill={B} />
      <path d="M66 50l14-10v20z" fill={B} />
      <circle cx="34" cy="47" r="3" fill={INK} stroke="none" />
    </g>
  ),
  cake: (
    <g stroke={INK} strokeWidth="4" strokeLinejoin="round">
      <rect x="26" y="46" width="48" height="28" rx="5" fill="#fff" />
      <path d="M26 56q6 6 12 0t12 0 12 0 12 0" fill="none" stroke={P} />
      <rect x="47" y="30" width="6" height="16" fill={Y} />
      <path d="M50 20q5 5 0 9q-5-4 0-9z" fill={O} />
    </g>
  ),
  planet: (
    <g stroke={INK} strokeWidth="4">
      <circle cx="50" cy="50" r="18" fill={G} />
      <ellipse cx="50" cy="52" rx="32" ry="9" fill="none" transform="rotate(-15 50 52)" />
    </g>
  ),
  shell: (
    <g stroke={INK} strokeWidth="4" strokeLinejoin="round">
      <path d="M50 24L24 60q26 16 52 0z" fill={O} />
      <path d="M50 24v44M50 24L37 64M50 24l13 40" fill="none" />
    </g>
  ),
};

/** A round sticker with a picture. */
export function Sticker({ id, size = 96 }: { id: StickerId; size?: number }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={`${id} sticker`}>
      <circle cx="50" cy="50" r="46" fill={L} stroke="#fff" strokeWidth="5" />
      {ART[id]}
    </svg>
  );
}
