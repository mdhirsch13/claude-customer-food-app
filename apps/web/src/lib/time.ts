const clock = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' });

/** "1:48 PM", in the device's time zone. */
export function formatTime(iso: string): string {
  return clock.format(new Date(iso));
}
