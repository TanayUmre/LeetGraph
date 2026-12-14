const day = 86400;
export function range(now: Date) {
  const end = Math.floor(now.getTime() / 86400000) * day;
  return Array.from({ length: 365 }, (_, i) => new Date((end - (364 - i) * day) * 1000));
}
export function activity(dates: Date[], raw: unknown[]) {
  const counts = new Map<number, number>();
  for (const json of raw) {
    if (typeof json !== "string") return null;
    let entries: unknown;
    try {
      entries = JSON.parse(json);
    } catch {
      return null;
    }
    if (!entries || typeof entries !== "object" || Array.isArray(entries)) return null;
    for (const [key, n] of Object.entries(entries)) {
      if (
        !/^\d{10}$/.test(key) ||
        +key % day ||
        typeof n !== "number" ||
        !Number.isSafeInteger(n) ||
        n < 0 ||
        n > 1000000
      )
        return null;
      counts.set(+key, n);
    }
  }
  let active = 0,
    current = 0,
    best = 0,
    total = 0;
  const days = dates.map((date) => {
    const n = counts.get(date.getTime() / 1000) ?? 0;
    total += n;
    if (n) {
      active++;
      current++;
      best = Math.max(best, current);
    } else current = 0;
    return { date, n };
  });
  return { active, current, best, total, days };
}
