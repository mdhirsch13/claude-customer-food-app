import { useEffect } from 'react';
import { useRouteError } from 'react-router';
import { useDocumentTitle } from '../lib/hooks';
import { Button } from '../ui/Button';
import { AlertIcon, OfflineIcon } from '../ui/icons';
import { StatusPanel } from '../ui/StatusPanel';

/**
 * Shown inside the app shell when a screen can't be shown, most often because
 * its code chunk failed to download: the phone is offline, or the tab is older
 * than the last deploy and asks for chunk names that no longer exist. A full
 * reload fixes both, because it also fetches the current index.html.
 */
export function RouteError() {
  const error = useRouteError();
  const offline = typeof navigator !== 'undefined' && !navigator.onLine;
  useDocumentTitle("Couldn't load this page");

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div style={{ paddingTop: 64 }}>
      {/* AppShell moves focus to the new screen's h1. */}
      <h1 className="visually-hidden">Couldn't load this page</h1>
      <StatusPanel
        tone="error"
        icon={offline ? <OfflineIcon size={28} /> : <AlertIcon size={28} />}
        title={offline ? "You're offline" : "We couldn't load this page"}
        actions={
          <Button variant="secondary" onClick={() => window.location.reload()}>
            Reload
          </Button>
        }
      >
        {offline
          ? 'Check your connection, then reload.'
          : 'The app may have just been updated. Reloading usually fixes it.'}
      </StatusPanel>
    </div>
  );
}
