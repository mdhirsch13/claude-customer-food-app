import { useShare } from '../../lib/hooks';
import { BackIcon, MoreIcon } from '../../ui/icons';
import { IconButton } from '../../ui/IconButton';
import { useBack } from './ScreenHeader';
import styles from './HeroActions.module.css';

/**
 * Floating back and share buttons over a hero image (Restaurant and Dish screens).
 * Without a shareTitle (e.g. on an error page) only Back shows.
 */
export function HeroActions({ shareTitle }: { shareTitle?: string }) {
  const goBack = useBack();
  const { share, message } = useShare();
  return (
    <div className={styles.actions}>
      <IconButton label="Back" variant="floating" onClick={goBack}>
        <BackIcon />
      </IconButton>
      {shareTitle ? (
        <IconButton
          label={`Share ${shareTitle}`}
          variant="floating"
          onClick={() => share(shareTitle)}
        >
          <MoreIcon />
        </IconButton>
      ) : null}
      <p role="status" className={message ? styles.toast : 'visually-hidden'}>
        {message}
      </p>
    </div>
  );
}
