import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { BackIcon } from '../../ui/icons';
import { IconButton } from '../../ui/IconButton';
import styles from './ScreenHeader.module.css';

/** Back button and title, as on the Search and Results mocks. */
export function ScreenHeader({ title }: { title: ReactNode }) {
  const goBack = useBack();
  return (
    <header className={styles.header}>
      <IconButton label="Back" onClick={goBack}>
        <BackIcon />
      </IconButton>
      <div className={styles.title}>{title}</div>
    </header>
  );
}

/** Goes back in history, or home when the screen was opened directly from a link. */
function useBack() {
  const navigate = useNavigate();
  return () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (idx > 0) navigate(-1);
    else navigate('/', { replace: true });
  };
}
