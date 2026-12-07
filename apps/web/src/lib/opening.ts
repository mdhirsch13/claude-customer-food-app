/** Minutes after midnight for a display time like "5:00 PM", or null if it doesn't parse. */
function minutesOf(time: string): number | null {
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(time.trim());
  if (!match) return null;
  const hour = Number(match[1]) % 12;
  const pm = match[3]!.toUpperCase() === 'PM';
  return (hour + (pm ? 12 : 0)) * 60 + Number(match[2]);
}

/** The earliest of the restaurants' opening times, as given, or null when none is known. */
export function earliestOpening(times: (string | null)[]): string | null {
  let best: { time: string; minutes: number } | null = null;
  for (const time of times) {
    const minutes = time === null ? null : minutesOf(time);
    if (time !== null && minutes !== null && (best === null || minutes < best.minutes)) {
      best = { time, minutes };
    }
  }
  return best?.time ?? null;
}
