const clock = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' });

/** "1:48 PM", in the device's time zone. */
export function formatTime(iso: string): string {
  return clock.format(new Date(iso));
}

const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });

const dayStart = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** Whole calendar days from `iso` to `now`, in the device's time zone. */
const daysAgo = (iso: string, now: Date) =>
  Math.round((dayStart(now) - dayStart(new Date(iso))) / 86_400_000);

/** "Today, 6:21 PM", "Yesterday, 9:05 AM" or "Dec 5, 12:30 PM". */
export function formatWhen(iso: string, now = new Date()): string {
  const days = daysAgo(iso, now);
  const day = days === 0 ? 'Today' : days === 1 ? 'Yesterday' : shortDate.format(new Date(iso));
  return `${day}, ${formatTime(iso)}`;
}

/** For a sentence: "at 6:21 PM", "yesterday at 9:05 AM" or "on Dec 5 at 12:30 PM". */
export function formatAt(iso: string, now = new Date()): string {
  const days = daysAgo(iso, now);
  const time = `at ${formatTime(iso)}`;
  if (days === 0) return time;
  if (days === 1) return `yesterday ${time}`;
  return `on ${shortDate.format(new Date(iso))} ${time}`;
}
