import { useDocumentTitle } from '../../lib/hooks';
import { ButtonLink } from '../../ui/ButtonLink';
import { StatusPanel } from '../../ui/StatusPanel';

export function NotFoundScreen() {
  useDocumentTitle('Page not found');
  return (
    <div style={{ paddingTop: 64 }}>
      <h1 className="visually-hidden">Page not found</h1>
      <StatusPanel
        title="We couldn't find that page"
        actions={<ButtonLink to="/">Go home</ButtonLink>}
      >
        The link may be broken, or the page may have moved.
      </StatusPanel>
    </div>
  );
}
