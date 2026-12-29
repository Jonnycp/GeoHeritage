/** XP necessari per iniziare un livello: 1→0, 2→130, 3→400, 4→800, 5→1330… */
export const levelStart = (level: number) => Math.round((200 * (level - 1) * level) / 3 / 10) * 10;

export function levelFromXp(xp: number) {
  let level = 1;
  while (xp >= levelStart(level + 1)) level++;
  return { level, start: levelStart(level), next: levelStart(level + 1) };
}

export const dayKey = (d = new Date()) => d.toISOString().slice(0, 10);

/** Serie attiva: giorni consecutivi di gioco fino a oggi (o ieri). */
export function streak(days: string[]) {
  const set = new Set(days);
  const d = new Date();
  if (!set.has(dayKey(d))) d.setUTCDate(d.getUTCDate() - 1);
  let n = 0;
  while (set.has(dayKey(d))) {
    n++;
    d.setUTCDate(d.getUTCDate() - 1);
  }
  return n;
}
