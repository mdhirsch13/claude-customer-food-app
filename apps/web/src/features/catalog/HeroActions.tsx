import { useShare } from '../../lib/hooks';
import { BackIcon, MoreIcon, ShareIcon } from '../../ui/icons';
import { IconButton } from '../../ui/IconButton';
import { MenuButton } from '../../ui/Menu';
import { useBack } from './ScreenHeader';
import styles from './HeroActions.module.css';

/**
 * Floating Back and ⋯ buttons over a hero image (Restaurant and Dish screens).
 * ⋯ opens a small menu whose one action today is Share (SPEC §1, §4).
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
        <MenuButton
          label={`More actions for ${shareTitle}`}
          variant="floating"
          icon={<MoreIcon />}
          items={[
            {
              label: 'Share',
              icon: <ShareIcon />,
              onSelect: () => void share(shareTitle),
            },
          ]}
        />
      ) : null}
      <p role="status" className={message ? styles.toast : 'visually-hidden'}>
        {message}
      </p>
    </div>
  );
}
