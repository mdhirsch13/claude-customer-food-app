import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { BackIcon } from '../../ui/icons';
import { IconButton } from '../../ui/IconButton';
import styles from './ScreenHeader.module.css';

/** Back button, title and optional actions, as on the Search and Results mocks. */
export function ScreenHeader({ title, actions }: { title: ReactNode; actions?: ReactNode }) {
  const goBack = useBack();
  return (
    <header className={styles.header}>
      <IconButton label="Back" onClick={goBack}>
        <BackIcon />
      </IconButton>
      <div className={styles.title}>{title}</div>
      {actions ? <div className={styles.actions}>{actions}</div> : null}
    </header>
  );
}

/** Goes back in history, or home when the screen was opened directly from a link. */
export function useBack() {
  const navigate = useNavigate();
  return () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (idx > 0) navigate(-1);
    else navigate('/', { replace: true });
  };
}
