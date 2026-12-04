export const localDate = (d: Date = new Date()) => {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

/** The Monday that starts this week, as a local date. Weeks run Monday to Sunday. */
export const mondayOf = (d: Date = new Date()) => {
  const m = new Date(d);
  m.setDate(m.getDate() - ((m.getDay() + 6) % 7));
  return localDate(m);
};

export const uid = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}`;

/** Minutes of finished games per local date, capped at 30 per game so a game left open doesn't count for hours. */
export function minutesByDay(sessions: { startedAt: string; endedAt: string | null }[]) {
  const out: Record<string, number> = {};
  for (const s of sessions) {
    if (!s.endedAt) continue;
    const mins = Math.min(30, Math.max(0, (new Date(s.endedAt).getTime() - new Date(s.startedAt).getTime()) / 60000));
    const day = localDate(new Date(s.endedAt));
    out[day] = Math.round(((out[day] ?? 0) + mins) * 10) / 10;
  }
  return out;
}

export async function sha256(text: string) {
  const bytes = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** The parent PIN is a soft lock against little fingers, salted with the parent id. */
export const hashPin = (parentId: string, pin: string) => sha256(`monty-pin:${parentId}:${pin}`);
