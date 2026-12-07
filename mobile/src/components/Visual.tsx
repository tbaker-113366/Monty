/**
 * A question's picture, for the app. A port of src/components/Visuals.tsx, kind by kind.
 * Stage 1 draws ten frames, counters, number lines and groups; the other kinds show a note
 * until they are ported (the app isn't released until every kind is in).
 */
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Text as SvgText } from 'react-native-svg';
import type { Frame, Visual } from '@shared/content/types';
import { C, F, R } from '../theme';

const COLOURS = { blue: C.blue, orange: C.orange };

export function VisualModel({ visual }: { visual: Visual; choices?: number[] }) {
  return (
    <View style={st.vis}>
      <VisualBody visual={visual} />
      {visual.caption ? <Text style={st.caption}>{visual.caption}</Text> : null}
    </View>
  );
}

/** Which kinds the app can draw so far. */
export const PORTED = new Set<Visual['kind']>(['none', 'tenFrames', 'counters', 'numberLine', 'groups']);

function VisualBody({ visual }: { visual: Visual }) {
  switch (visual.kind) {
    case 'none':
      return null;
    case 'tenFrames':
      return (
        <View style={st.row}>
          {visual.frames.map((f, i) => (
            <TenFrame key={i} frame={f} />
          ))}
        </View>
      );
    case 'counters':
      return <Counters count={visual.count} numberedUpTo={visual.numberedUpTo} />;
    case 'numberLine':
      return <NumberLine {...visual} />;
    case 'groups':
      return <Groups {...visual} />;
    default:
      return <Text style={st.todo}>This picture isn't in the app yet.</Text>;
  }
}

function TenFrame({ frame }: { frame: Frame }) {
  const count = frame.cells.filter((c) => c.colour && !c.faded).length;
  return (
    <View style={{ alignItems: 'center' }}>
      <View style={st.frame} accessible accessibilityLabel={`Ten frame with ${count} counters`}>
        {frame.cells.map((c, i) => (
          <View key={i} style={[st.cell, i % 5 === 4 && { borderRightWidth: 0 }, i >= 5 && { borderBottomWidth: 0 }, c.pulse && { backgroundColor: C.yellow }]}>
            {c.colour ? (
              <View style={[st.counter, { backgroundColor: COLOURS[c.colour], opacity: c.faded ? 0.25 : c.ghost ? 0.55 : 1 }]}>
                {c.label ? <Text style={st.cellLabel}>{c.label}</Text> : null}
              </View>
            ) : c.label ? (
              <Text style={[st.cellLabel, { color: C.inkQuiet }]}>{c.label}</Text>
            ) : null}
          </View>
        ))}
      </View>
      {frame.label ? <Text style={st.frameLabel}>{frame.label}</Text> : null}
    </View>
  );
}

/** Counters in rows of five, the way teachers lay them out for counting. */
function Counters({ count, numberedUpTo = 0 }: { count: number; numberedUpTo?: number }) {
  return (
    <View style={[st.row, { maxWidth: 5 * 46, gap: 6 }]} accessible accessibilityLabel={`${count} counters`}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={[st.counter, { backgroundColor: i < 5 ? C.blue : C.orange }]}>
          {i < numberedUpTo ? <Text style={st.cellLabel}>{i + 1}</Text> : null}
        </View>
      ))}
    </View>
  );
}

type NumberLineProps = Extract<Visual, { kind: 'numberLine' }>;

function NumberLine({ from, to, step, marked, hidden, jumps = [], landing }: NumberLineProps) {
  const ticks: number[] = [];
  for (let n = from; n <= to; n += step) ticks.push(n);
  const width = 640;
  const pad = 32;
  const y = 110;
  const x = (n: number) => pad + ((n - from) / (to - from)) * (width - pad * 2);
  return (
    <Svg viewBox={`0 0 ${width} 170`} width="100%" height={undefined} style={{ aspectRatio: width / 170, maxWidth: 560, width: '100%' }} accessibilityLabel={`Number line from ${from} to ${to}`}>
      <Line x1={pad - 14} y1={y} x2={width - pad + 14} y2={y} stroke={C.ink} strokeWidth="4" strokeLinecap="round" />
      {ticks.map((n) => (
        <G key={n}>
          <Line x1={x(n)} y1={y - 12} x2={x(n)} y2={y + 12} stroke={C.ink} strokeWidth="3.5" strokeLinecap="round" />
          {n !== hidden && (
            <SvgText x={x(n)} y={y + 46} textAnchor="middle" fontFamily={F.display} fontSize={ticks.length > 9 ? 20 : 24} fill={C.ink}>
              {String(n)}
            </SvgText>
          )}
        </G>
      ))}
      {jumps.map((j, i) => {
        const x1 = x(j.from);
        const x2 = x(j.to);
        const h = Math.min(70, 26 + Math.abs(x2 - x1) * 0.35);
        const mid = (x1 + x2) / 2;
        // An arrowhead at the end of the hop, pointing along it.
        const dir = Math.sign(x2 - x1) || 1;
        return (
          <G key={i}>
            <Path d={`M ${x1} ${y - 6} Q ${mid} ${y - 6 - h * 2} ${x2} ${y - 6}`} fill="none" stroke={C.blue} strokeWidth="4" strokeLinecap="round" />
            <Path d={`M ${x2} ${y - 6} l ${-dir * 12} -8 M ${x2} ${y - 6} l ${-dir * 2} -14`} stroke={C.blue} strokeWidth="4" strokeLinecap="round" />
            {j.label ? (
              <SvgText x={mid} y={y - 14 - h} textAnchor="middle" fontFamily={F.displayBold} fontSize="20" fill={C.blueDark}>
                {j.label}
              </SvgText>
            ) : null}
          </G>
        );
      })}
      {marked !== undefined && marked >= from && marked <= to && <Circle cx={x(marked)} cy={y} r="13" fill={C.orange} stroke={C.ink} strokeWidth="3" />}
      {landing !== undefined && <Circle cx={x(landing)} cy={y} r="14" fill={C.green} stroke={C.ink} strokeWidth="3" />}
    </Svg>
  );
}

function Groups({ groups, size, countOn = 0, highlightGroup }: { groups: number; size: number; countOn?: number; highlightGroup?: number }) {
  return (
    <View style={[st.row, { gap: 10 }]} accessible accessibilityLabel={`${groups} groups of ${size}`}>
      {Array.from({ length: groups }, (_, g) => (
        <View key={g} style={{ alignItems: 'center', opacity: highlightGroup === undefined || highlightGroup === g ? 1 : 0.35 }}>
          <View style={[st.group, highlightGroup === g && { borderColor: C.orange }, { maxWidth: size > 6 ? 96 : 76 }]}>
            {Array.from({ length: size }, (_, i) => (
              <View key={i} style={st.dot} />
            ))}
          </View>
          <Text style={st.groupTotal}>{g < countOn ? (g + 1) * size : ' '}</Text>
        </View>
      ))}
    </View>
  );
}

const st = StyleSheet.create({
  vis: { alignItems: 'center', gap: 10, width: '100%' },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 14 },
  caption: { fontFamily: F.bodyBold, fontSize: 17, color: C.inkSoft, textAlign: 'center' },
  todo: { fontFamily: F.body, fontSize: 15, color: C.inkQuiet, padding: 12 },
  frame: { flexDirection: 'row', flexWrap: 'wrap', width: 5 * 44 + 6, borderWidth: 3, borderColor: C.ink, borderRadius: 10, backgroundColor: C.white, overflow: 'hidden' },
  cell: { width: 44, height: 44, borderRightWidth: 2, borderBottomWidth: 2, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  counter: { width: 34, height: 34, borderRadius: 17, borderWidth: 2, borderColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  cellLabel: { fontFamily: F.displayBold, fontSize: 15, color: C.white },
  frameLabel: { fontFamily: F.displayBold, fontSize: 22, color: C.ink, marginTop: 4 },
  group: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, padding: 8, borderWidth: 3, borderColor: C.ink, borderRadius: R.sm, backgroundColor: C.white, justifyContent: 'center' },
  dot: { width: 16, height: 16, borderRadius: 8, backgroundColor: C.blue },
  groupTotal: { fontFamily: F.displayBold, fontSize: 20, color: C.ink, minHeight: 26 },
});
