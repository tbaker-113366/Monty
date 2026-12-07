// Converted from components/icons.tsx by scripts/svg-to-native.py; keep the drawing in step with it.
import Svg, { Circle, Path, Rect } from 'react-native-svg';
/** Simple line icons, drawn to match the design's 2.5px rounded strokes. */
type P = { size?: number };
const base = (size = 26) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.3,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  color: '#1f2340',
});

export const BackIcon = ({ size }: P) => (
  <Svg {...base(size)}>
    <Path d="M15 5 8 12l7 7" />
  </Svg>
);
export const HomeIcon = ({ size }: P) => (
  <Svg {...base(size)}>
    <Path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" />
  </Svg>
);
export const SpeakerIcon = ({ size }: P) => (
  <Svg {...base(size)}>
    <Path d="M4 9.5v5h3.5L12 18V6L7.5 9.5z" />
    <Path d="M15.5 9a4 4 0 0 1 0 6M18 7a7 7 0 0 1 0 10" />
  </Svg>
);
export const MuteIcon = ({ size }: P) => (
  <Svg {...base(size)}>
    <Path d="M4 9.5v5h3.5L12 18V6L7.5 9.5z" />
    <Path d="m16 10 4 4m0-4-4 4" />
  </Svg>
);
export const StarIcon = ({ size = 24, filled = true }: P & { filled?: boolean }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"
      fill={filled ? '#ffd66b' : 'none'}
      stroke="#1f2340"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
  </Svg>
);
export const BulbIcon = ({ size }: P) => (
  <Svg {...base(size)}>
    <Path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" />
  </Svg>
);
export const LockIcon = ({ size }: P) => (
  <Svg {...base(size)}>
    <Rect x="5" y="11" width="14" height="10" rx="2.5" />
    <Path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </Svg>
);
export const PersonIcon = ({ size }: P) => (
  <Svg {...base(size)}>
    <Circle cx="12" cy="8" r="4" />
    <Path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
  </Svg>
);
export const ChatCheckIcon = ({ size }: P) => (
  <Svg {...base(size)}>
    <Path d="M4 12a8 8 0 1 1 3.3 6.5L3 20l1.4-4.1A8 8 0 0 1 4 12z" />
    <Path d="m8.5 12 2.5 2.5 4.5-5" />
  </Svg>
);
export const ShieldIcon = ({ size }: P) => (
  <Svg {...base(size)}>
    <Path d="M12 3 5 6v6c0 4.5 3 7.7 7 9 4-1.3 7-4.5 7-9V6z" />
  </Svg>
);
export const BinIcon = ({ size }: P) => (
  <Svg {...base(size)}>
    <Path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" />
  </Svg>
);
export const TimerIcon = ({ size }: P) => (
  <Svg {...base(size)}>
    <Circle cx="12" cy="13" r="8" />
    <Path d="M12 9v4l2.5 2M9 2h6" />
  </Svg>
);
export const PlayIcon = ({ size = 20 }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M7 4.5v15l12-7.5z" fill="currentColor" />
  </Svg>
);
export const DeleteKeyIcon = ({ size = 36 }: P) => (
  <Svg {...base(size)}>
    <Path d="M9 5h11v14H9l-6-7z" />
    <Path d="m12 9.5 5 5m0-5-5 5" />
  </Svg>
);
export const BookIcon = ({ size }: P) => (
  <Svg {...base(size)}>
    <Path d="M6 3h11a1 1 0 0 1 1 1v17l-6-3-6 3V4a1 1 0 0 1 1-1z" />
    <Path d="m12 7 1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.3-2.4 1.3.5-2.6-1.9-1.8 2.6-.4z" />
  </Svg>
);
export const ShopIcon = ({ size }: P) => (
  <Svg {...base(size)}>
    <Path d="M4 10v10h16V10" />
    <Path d="M3 10 5 4h14l2 6c0 1.4-1.3 2-2.3 2S16.5 11.4 16.5 10c0 1.4-1.2 2-2.2 2S12 11.4 12 10c0 1.4-1.2 2-2.2 2S7.5 11.4 7.5 10c0 1.4-1.3 2-2.3 2S3 11.4 3 10z" />
    <Path d="M10 20v-5h4v5" />
  </Svg>
);
export const LampIcon = ({ size, lit }: P & { lit?: boolean }) => (
  <Svg {...base(size)}>
    <Path d="M9 3h6l1 4H8z" fill={lit ? '#ffd66b' : 'none'} />
    <Rect x="9" y="7" width="6" height="11" rx="2" fill={lit ? '#ffd66b' : 'none'} />
    <Path d="M8 21h8M12 18v3" />
  </Svg>
);
/** A rolled scroll: a task a grown-up has set. */
export const ScrollIcon = ({ size }: P) => (
  <Svg {...base(size)}>
    <Path d="M7 4h11a2 2 0 0 1 2 2v1h-4" />
    <Path d="M16 6v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-1h10" />
    <Path d="M7 4a2 2 0 0 0-2 2v11" />
    <Path d="M9 9h4M9 12.5h4" />
  </Svg>
);
