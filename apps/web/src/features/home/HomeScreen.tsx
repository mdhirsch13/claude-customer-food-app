import { useEffect, useState } from 'react';

type ApiStatus = 'checking' | 'up' | 'down';

/** Placeholder until the catalog lands: proves the shell, fonts, tokens and API proxy work. */
export function HomeScreen() {
  const [status, setStatus] = useState<ApiStatus>('checking');

  useEffect(() => {
    fetch('/api/health')
      .then((res) => setStatus(res.ok ? 'up' : 'down'))
      .catch(() => setStatus('down'));
  }, []);

  return (
    <div style={{ padding: 'var(--space-5) var(--gutter)' }}>
      <h1>Food App</h1>
      <p style={{ color: 'var(--muted)' }}>
        API: {status === 'checking' ? 'checking…' : status === 'up' ? 'connected' : 'not reachable'}
      </p>
    </div>
  );
}
