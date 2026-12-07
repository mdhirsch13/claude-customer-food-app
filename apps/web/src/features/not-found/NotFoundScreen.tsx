import { Link } from 'react-router';

/** Shown for any URL without a screen, instead of the router's developer error page. */
export function NotFoundScreen() {
  return (
    <div style={{ padding: 'var(--space-5) var(--gutter)' }}>
      <h1>Page not found</h1>
      <p style={{ color: 'var(--muted)' }}>
        This page doesn't exist.{' '}
        <Link to="/" style={{ color: 'var(--brand-strong)', textDecoration: 'underline' }}>
          Go to Home
        </Link>
      </p>
    </div>
  );
}
