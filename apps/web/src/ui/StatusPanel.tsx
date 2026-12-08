import type { ReactNode } from 'react';
import { ApiRequestError } from '../api/client';
import { Button } from './Button';
import { AlertIcon, OfflineIcon } from './icons';
import styles from './StatusPanel.module.css';

interface StatusPanelProps {
  icon?: ReactNode;
  title: string;
  children?: ReactNode;
  actions?: ReactNode;
  tone?: 'neutral' | 'error';
  compact?: boolean;
  /** 3 when the panel sits inside a section with its own h2. */
  headingLevel?: 2 | 3;
}

/** Shared layout for empty and error states (SPEC §8). */
export function StatusPanel({
  icon,
  title,
  children,
  actions,
  tone = 'neutral',
  compact,
  headingLevel = 2,
}: StatusPanelProps) {
  const Heading = headingLevel === 3 ? 'h3' : 'h2';
  return (
    <div
      className={[styles.panel, styles[tone], compact && styles.compact].filter(Boolean).join(' ')}
      role={tone === 'error' ? 'alert' : undefined}
    >
      {icon ? <div className={styles.icon}>{icon}</div> : null}
      <Heading className={styles.title}>{title}</Heading>
      {children ? <div className={styles.body}>{children}</div> : null}
      {actions ? <div className={styles.actions}>{actions}</div> : null}
    </div>
  );
}

/** Picks copy for network, not-found and server errors, with a retry button. */
export function ErrorState({
  error,
  onRetry,
  what = 'this',
  compact,
  headingLevel,
  extraAction,
}: {
  error: unknown;
  onRetry?: () => void;
  what?: string;
  compact?: boolean;
  headingLevel?: 2 | 3;
  /** A second way out, e.g. a link home when the thing isn't found. */
  extraAction?: ReactNode;
}) {
  const isNetwork = error instanceof ApiRequestError && error.code === 'NETWORK';
  const isNotFound = error instanceof ApiRequestError && error.isNotFound;
  const title = isNotFound
    ? `We couldn't find ${what}`
    : isNetwork
      ? "You're offline"
      : `We couldn't load ${what}`;
  const message = isNotFound
    ? 'It may have been removed, or the link is wrong.'
    : isNetwork
      ? 'Check your connection and try again.'
      : 'Something went wrong on our side. Trying again usually fixes it.';
  return (
    <StatusPanel
      tone="error"
      compact={compact}
      headingLevel={headingLevel}
      icon={isNetwork ? <OfflineIcon size={28} /> : <AlertIcon size={28} />}
      title={title}
      actions={
        <>
          {onRetry && !isNotFound ? (
            <Button variant="secondary" onClick={onRetry}>
              Try again
            </Button>
          ) : null}
          {extraAction}
        </>
      }
    >
      {message}
    </StatusPanel>
  );
}
