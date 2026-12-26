(() => {
  'use strict';
  const measurementId = 'G-L2CH9VRM2L';
  const production = ['tomgalle.com', 'www.tomgalle.com'].includes(location.hostname);
  const optedOut = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
  window.PORTFOLIO_ANALYTICS = {measurementId, enabled: production && !optedOut};
  // Preview and archive experiments never enter the public site's traffic reports.
  if (!production || optedOut) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  function cleanURL(value) {
    try { const url = new URL(value); return url.origin + url.pathname + url.hash; }
    catch { return ''; }
  }
  window.gtag('js', new Date());
  window.gtag('config', measurementId, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    page_location: cleanURL(location.href)
  });
  const tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
  document.head.append(tag);
  let lastRoute = null, previous = cleanURL(document.referrer);
  function routeView() {
    const route = location.hash.slice(1) || (document.body.classList.contains('v2-index') ? 'index' : 'weather');
    if (route === 'main' || route === lastRoute) return;
    const valid = ['index', 'weather', 'feed', 'bio', 'press', 'drop-image'].includes(route) ||
      window.PORTFOLIO?.categories.some(c => route === c.id || c.projects.some(p => route === c.id + '/' + p.id));
    if (!valid) return;
    const url = cleanURL(location.href);
    // Distinct from Google's automatic page_view, avoiding a second manual page_view.
    window.gtag('event', 'portfolio_view', {
      send_to: measurementId,
      portfolio_route: route,
      page_title: document.title,
      page_location: url,
      page_referrer: previous,
      display_mode: window.V2_MODE || window.PORTFOLIO_DISPLAY_MODE || 'weather'
    });
    previous = url;
    lastRoute = route;
  }
  window.addEventListener('hashchange', routeView);
  routeView();
})();
