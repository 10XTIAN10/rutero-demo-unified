// Web Experiment `landing-descarga-app` — VERSIÓN B (variante `version-b`)
// Reemplaza por completo la landing de /es/app/ (versión A = control, en el HTML).
// Sin eventos propios: los botones llevan data-app-store="ios|android" y la página
// ya trackea Page Viewed + CTA Clicked por delegación, igual que en la versión A.
(function () {
  if (location.pathname.indexOf('/es/app') === -1) return;

  var CSS = [
    '#app-landing:not([data-landing="b"]){visibility:hidden}',
    'body.landing-b{background:#14121F}',
    '.lb{min-height:100vh;color:#fff;background:radial-gradient(circle at 80% 10%,#FF7A45 0,rgba(255,122,69,0) 45%),radial-gradient(circle at 10% 90%,#F2C230 0,rgba(242,194,48,0) 40%),#14121F;display:flex;flex-direction:column;font-family:Georgia,"Times New Roman",serif}',
    '.lb-top{display:flex;justify-content:center;padding:28px 20px 0}',
    '.lb-logo{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;font-weight:900;letter-spacing:6px;text-transform:uppercase;font-size:14px;color:#fff;text-decoration:none;border:2px solid #fff;padding:8px 16px;border-radius:4px}',
    '.lb-main{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:48px 20px 64px}',
    '.lb-badge{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;font-size:13px;font-weight:700;color:#14121F;background:#F2C230;padding:6px 14px;border-radius:4px;transform:rotate(-3deg);margin-bottom:26px}',
    '.lb h1{font-size:clamp(44px,9vw,96px);line-height:.95;font-style:italic;font-weight:700;letter-spacing:-2px;max-width:900px;margin-bottom:22px}',
    '.lb-sub{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;font-size:17px;opacity:.8;max-width:520px;line-height:1.5;margin-bottom:40px}',
    '.lb-feats{display:flex;gap:28px;justify-content:center;flex-wrap:wrap;margin-bottom:44px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}',
    '.lb-feat{font-size:14px;opacity:.9}.lb-feat b{display:block;font-size:28px;margin-bottom:4px}',
    '.lb-stores{display:flex;flex-direction:column;gap:14px;width:100%;max-width:360px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}',
    '.lb-store{display:flex;justify-content:space-between;align-items:center;padding:18px 24px;border-radius:999px;text-decoration:none;font-weight:800;font-size:17px;transition:transform .12s ease}',
    '.lb-store:hover{transform:scale(1.03)}',
    '.lb-store.ios{background:#fff;color:#14121F}',
    '.lb-store.android{background:transparent;color:#fff;border:2px solid #FF7A45}',
    '.lb-store span{font-size:22px}'
  ].join('\n');

  var HTML =
    '<div class="lb">' +
      '<div class="lb-top"><a class="lb-logo" href="../">Rutero</a></div>' +
      '<div class="lb-main">' +
        '<div class="lb-badge">Nuevo · Gratis</div>' +
        '<h1>Descarga nuestra app</h1>' +
        '<p class="lb-sub">Tu próximo viaje entra en el bolsillo. Elige tu teléfono y empieza a explorar.</p>' +
        '<div class="lb-feats">' +
          '<div class="lb-feat"><b>⚡</b>Reservas en 1 minuto</div>' +
          '<div class="lb-feat"><b>🎟️</b>Entradas sin conexión</div>' +
          '<div class="lb-feat"><b>🔔</b>Avisos de tu tour</div>' +
        '</div>' +
        '<div class="lb-stores">' +
          '<a class="lb-store ios" href="https://www.google.com" data-app-store="ios">Tengo iPhone <span>→</span></a>' +
          '<a class="lb-store android" href="https://www.google.com" data-app-store="android">Tengo Android <span>→</span></a>' +
        '</div>' +
      '</div>' +
    '</div>';

  // 1) CSS ya mismo: oculta la versión A para que no "parpadee"
  if (!document.getElementById('landing-b-style')) {
    var st = document.createElement('style');
    st.id = 'landing-b-style';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  // 2) Reemplaza la landing en cuanto existe #app-landing
  function apply() {
    var root = document.getElementById('app-landing');
    if (!root || !document.body) return false;
    if (root.getAttribute('data-landing') !== 'b') {
      root.innerHTML = HTML;
      root.setAttribute('data-landing', 'b');
    }
    document.body.classList.add('landing-b');
    document.title = 'Rutero — Descarga nuestra app';
    return true;
  }
  if (!apply()) {
    var tries = 0;
    var iv = setInterval(function () { if (apply() || ++tries > 100) clearInterval(iv); }, 30);
    document.addEventListener('DOMContentLoaded', apply);
  }
})();
