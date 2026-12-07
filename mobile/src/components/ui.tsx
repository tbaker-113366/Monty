import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { C, F, R } from '../theme';

type Kind = 'primary' | 'yellow' | 'soft' | 'ghost';

/** Monty's chunky button: big enough for small fingers (at least 56 high). */
export function Button({
  label,
  onPress,
  kind = 'primary',
  icon,
  disabled,
  busy,
  style,
}: {
  label: string;
  onPress: () => void;
  kind?: Kind;
  icon?: ReactNode;
  disabled?: boolean;
  busy?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const bg = { primary: C.blue, yellow: C.yellow, soft: C.white, ghost: 'transparent' }[kind];
  const fg = kind === 'primary' ? C.white : C.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled || busy}
      onPress={onPress}
      style={({ pressed }) => [s.btn, { backgroundColor: bg, opacity: disabled ? 0.5 : 1, transform: [{ translateY: pressed ? 2 : 0 }] }, kind === 'ghost' && s.ghost, style]}
    >
      {busy ? <ActivityIndicator color={fg} /> : icon}
      <Text style={[s.label, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

/** A round icon button, e.g. home or the speaker. */
export function IconButton({ label, onPress, children }: { label: string; onPress: () => void; children: ReactNode }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={8} style={({ pressed }) => [s.icon, pressed && { backgroundColor: C.blueSoft }]}>
      {children}
    </Pressable>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export const s = StyleSheet.create({
  btn: {
    minHeight: 56,
    paddingHorizontal: 24,
    borderRadius: R.pill,
    borderWidth: 3,
    borderColor: C.ink,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ghost: { borderWidth: 0 },
  label: { fontFamily: F.bodyBold, fontSize: 18 },
  icon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 3,
    borderColor: C.ink,
    backgroundColor: C.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: { backgroundColor: C.white, borderWidth: 3, borderColor: C.ink, borderRadius: R.md, padding: 18 },
});
