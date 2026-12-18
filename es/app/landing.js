/*
  Tracking compartido de las landings "Descarga nuestra app" (Web Experiment `landing-descarga-app`).
  Lo cargan las DOS versiones, justo después de los scripts de Amplitude en el <head>:
    · Versión A (control)   → /es/app/
    · Versión B (version-b) → /es/app/b/   (Amplitude redirige ahí a la mitad de los usuarios)
  Así las dos mandan exactamente los mismos eventos con las mismas propiedades:
    · Page Viewed  { page_name: 'app-download', is_back_navigation: false, page_path }
    · CTA Clicked  { cta_name: 'app_download_ios' | 'app_download_android' }
  Los botones sólo necesitan data-app-store="ios" | "android".
  La versión que vio cada usuario la registra el Web Experiment (exposure / user property).
*/
var _ampReady = false;

// 1) Init — script síncrono inmediatamente después del Unified Script, para que el loader
//    no se auto-inicialice con la config default.
(function () {
  try {
    if (window.sessionReplay && window.sessionReplay.plugin) {
      window.amplitude.add(window.sessionReplay.plugin({ sampleRate: 1 }));
    }
  } catch (e) { console.warn('[app-landing] Session Replay:', e.message); }
  try {
    if (window.engagement && window.engagement.plugin) {
      window.amplitude.add(window.engagement.plugin({ locale: 'es' }));
    }
  } catch (e) { console.warn('[app-landing] G&S:', e.message); }
  try {
    window.amplitude.init('458dd9d688f8cf55b1df31bd22217671', {
      fetchRemoteConfig: true,
      autocapture: {
        attribution: true, fileDownloads: true, formInteractions: true, pageViews: true,
        sessions: true, elementInteractions: true, networkTracking: true, webVitals: true,
        frustrationInteractions: true
      }
    });
    _ampReady = true;
  } catch (e) { console.error('[app-landing] Amplitude init FAILED:', e); }
})();

// 2) Eventos
(function () {
  var APP_STORE_URL = 'https://www.google.com';

  function track(eventName, props) {
    try {
      if (window.amplitude && _ampReady) {
        console.log('[track]', eventName, props || {});
        return window.amplitude.track(eventName, props || {});
      }
    } catch (e) { console.warn('[track] error:', e.message); }
    return null;
  }

  track('Page Viewed', { page_name: 'app-download', is_back_navigation: false, page_path: location.pathname });

  document.addEventListener('click', function (ev) {
    var btn = ev.target.closest && ev.target.closest('[data-app-store]');
    if (!btn) return;
    ev.preventDefault();
    var store = btn.getAttribute('data-app-store'); // 'ios' | 'android'
    var res = track('CTA Clicked', { cta_name: 'app_download_' + store });
    // Esperamos a que el evento salga antes de redirigir (máx. 1 s)
    var done = false;
    var go = function () { if (!done) { done = true; window.location.href = APP_STORE_URL; } };
    setTimeout(go, 1000);
    if (res && res.promise) { res.promise.then(go, go); } else { go(); }
  });
})();
