/**
 * Prevents search engines from indexing private client invitations,
 * couple dashboards, and admin pages.
 */
export function setRobotsNoIndex(noIndex: boolean): () => void {
  if (typeof document === 'undefined') return () => undefined;
  let meta = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
  const created = !meta;
  const prevContent = meta?.getAttribute('content') || '';

  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'robots';
    document.head.appendChild(meta);
  }
  meta.setAttribute('content', noIndex ? 'noindex, nofollow' : 'index, follow');

  return () => {
    if (!meta) return;
    if (created && meta.parentNode) {
      meta.parentNode.removeChild(meta);
    } else if (prevContent) {
      meta.setAttribute('content', prevContent);
    }
  };
}
