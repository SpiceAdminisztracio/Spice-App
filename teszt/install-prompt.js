// Spice Adminisztráció – telepítési ajánló
// Beillesztés: <script src="install-prompt.js" defer></script>
// - Android / asztali Chrome, Edge: saját "Telepítés" gomb (a böngésző telepítő ablakát nyitja meg)
// - iPhone / iPad: lépésenkénti útmutató (iOS-en nincs telepítő gomb, csak a Megosztás menü)
// - Ha már telepítve van, vagy a felhasználó a "Később" gombot nyomta (14 napig), nem jelenik meg.
(function () {
  const DISMISS_KEY = 'spiceInstallDismissedUntil';
  const DISMISS_DAYS = 14;
  const SHEET_ID = 'installSheet';

  const isStandalone = () =>
    window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  let deferredPrompt = null;

  function isDismissed() {
    try { return Number(localStorage.getItem(DISMISS_KEY) || 0) > Date.now(); } catch (e) { return false; }
  }

  function dismiss() {
    try { localStorage.setItem(DISMISS_KEY, String(Date.now() + DISMISS_DAYS * 86400000)); } catch (e) {}
    hide();
  }

  function hide() {
    const el = document.getElementById(SHEET_ID);
    if (el) el.remove();
  }

  function show(mode) {
    if (isStandalone() || isDismissed() || document.getElementById(SHEET_ID)) return;

    const sheet = document.createElement('div');
    sheet.id = SHEET_ID;
    sheet.style.cssText = [
      'position:fixed', 'left:12px', 'right:12px', 'z-index:2500',
      'bottom:calc(12px + env(safe-area-inset-bottom))',
      'max-width:460px', 'margin:0 auto',
      'background:#ffffff', 'border:1px solid #e2e8f0', 'border-radius:20px',
      'box-shadow:0 20px 40px -10px rgba(15,23,42,0.25)',
      'padding:18px 18px 16px', 'font-family:inherit', 'color:#0f172a'
    ].join(';');

    const iosSteps = `
      <ol style="margin:10px 0 14px 18px;padding:0;font-size:0.85rem;color:#334155;line-height:1.7;">
        <li>Koppints a <b>Megosztás</b> ikonra <i class="fas fa-arrow-up-from-bracket" style="color:#2563eb"></i>
            (Safariban alul, Chrome-ban a címsor mellett).</li>
        <li>Válaszd a <b>Hozzáadás a főképernyőhöz</b> <i class="far fa-square-plus"></i> pontot.</li>
        <li>Koppints a <b>Hozzáadás</b> gombra.</li>
      </ol>`;

    sheet.innerHTML = `
      <div style="display:flex;align-items:center;gap:12px;">
        <img src="${document.querySelector('link[rel="apple-touch-icon"]')?.getAttribute('href') || 'icon-192.png'}"
             alt="" style="width:44px;height:44px;border-radius:12px;">
        <div style="flex:1;min-width:0;">
          <div style="font-weight:700;font-size:0.95rem;">Telepítsd az appot</div>
          <div style="font-size:0.78rem;color:#64748b;">Saját ikon a kezdőképernyőn, teljes képernyős megjelenés.</div>
        </div>
      </div>
      ${mode === 'ios' ? iosSteps : '<div style="height:14px"></div>'}
      <div style="display:flex;gap:8px;justify-content:flex-end;">
        <button type="button" data-act="later"
          style="background:#f1f5f9;color:#475569;border:none;border-radius:12px;padding:10px 16px;font-weight:600;font-size:0.85rem;cursor:pointer;">
          Később</button>
        ${mode === 'prompt' ? `<button type="button" data-act="install"
          style="background:#0f172a;color:#fff;border:none;border-radius:12px;padding:10px 18px;font-weight:700;font-size:0.85rem;cursor:pointer;">
          Telepítés</button>` : ''}
      </div>`;

    sheet.addEventListener('click', async (e) => {
      const act = e.target.closest('[data-act]')?.dataset.act;
      if (act === 'later') dismiss();
      if (act === 'install' && deferredPrompt) {
        deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        deferredPrompt = null;
        if (choice.outcome === 'accepted') hide(); else dismiss();
      }
    });

    document.body.appendChild(sheet);
  }

  // Android / asztali Chrome, Edge: a böngésző jelzi, ha telepíthető
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    setTimeout(() => show('prompt'), 1200);
  });

  window.addEventListener('appinstalled', () => { deferredPrompt = null; hide(); });

  // iPhone / iPad: nincs beforeinstallprompt, útmutatót mutatunk
  if (isIOS && !isStandalone()) {
    const start = () => setTimeout(() => show('ios'), 1500);
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
  }
})();
