/**
 * First-party, cookieless conversion analytics.
 * Sends page views and `data-track` clicks to /api/event via sendBeacon.
 * No personal data, no third-party scripts. Disabled when DNT/GPC is set.
 */
type EventPayload = { name: string; path: string; ref?: string; props?: Record<string, string | number | boolean> };

const ENDPOINT = '/api/event';

function optedOut(): boolean {
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean; doNotTrack?: string };
  return nav.globalPrivacyControl === true || nav.doNotTrack === '1';
}

export function track(name: string, props?: EventPayload['props']): void {
  if (typeof window === 'undefined' || optedOut()) return;
  const payload: EventPayload = { name, path: location.pathname, props };
  if (name === 'page_view' && document.referrer) {
    try { payload.ref = new URL(document.referrer).hostname; } catch { /* ignore */ }
  }
  const body = JSON.stringify(payload);
  if (navigator.sendBeacon) navigator.sendBeacon(ENDPOINT, new Blob([body], { type: 'application/json' }));
  else void fetch(ENDPOINT, { method: 'POST', body, keepalive: true, headers: { 'content-type': 'application/json' } }).catch(() => {});
}

export function initAnalytics(): void {
  track('page_view');
  document.addEventListener('click', (e) => {
    const el = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-track]');
    if (el?.dataset.track) track(el.dataset.track);
  });
}
