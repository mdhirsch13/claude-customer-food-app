import { useEffect } from 'react';

/** Sets the tab title, e.g. "Cart · Food App" (SPEC §9). */
export function useDocumentTitle(title: string | null) {
  useEffect(() => {
    document.title = title ? `${title} · Food App` : 'Food App';
  }, [title]);
}
