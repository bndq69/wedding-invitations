import { trackPageView } from '../services/api';

/**
 * Fires at most one lightweight visit beacon per page per browser tab session
 * so page refreshes do not inflate visit counts.
 */
export function recordSessionVisit(pageKey: string): void {
  if (typeof window === 'undefined') return;
  const storageKey = `far7ty_visited_${pageKey}`;
  try {
    if (sessionStorage.getItem(storageKey) === '1') return;
    sessionStorage.setItem(storageKey, '1');
  } catch {
    // Proceed gracefully if sessionStorage is blocked
  }
  void trackPageView(pageKey);
}
