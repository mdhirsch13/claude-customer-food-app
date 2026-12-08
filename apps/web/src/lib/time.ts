const clock = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' });

/** "1:48 PM", in the device's time zone. */
export function formatTime(iso: string): string {
  return clock.format(new Date(iso));
}

const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });

const dayStart = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** "Today, 6:21 PM", "Yesterday, 9:05 AM" or "Dec 5, 12:30 PM". */
export function formatWhen(iso: string, now = new Date()): string {
  const date = new Date(iso);
  const days = Math.round((dayStart(now) - dayStart(date)) / 86_400_000);
  const day = days === 0 ? 'Today' : days === 1 ? 'Yesterday' : shortDate.format(date);
  return `${day}, ${formatTime(iso)}`;
}
