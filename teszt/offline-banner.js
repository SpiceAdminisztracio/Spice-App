// Spice Adminisztráció – offline jelzés + Service Worker regisztráció
// Beillesztés: <script src="offline-banner.js" defer></script>
(function () {
  const BANNER_ID = 'offlineBanner';

  function getBanner() {
    let el = document.getElementById(BANNER_ID);
    if (!el) {
      el = document.createElement('div');
      el.id = BANNER_ID;
      el.setAttribute('role', 'alert');
      el.textContent = 'Nincs internetkapcsolat – a program használatához internet szükséges.';
      el.style.cssText = [
        'position:fixed', 'top:0', 'left:0', 'right:0', 'z-index:3000',
        'display:none', 'text-align:center', 'font-weight:700', 'font-size:0.85rem',
        'padding:calc(8px + env(safe-area-inset-top)) 12px 8px',
        'background:#fef3c7', 'color:#92400e', 'border-bottom:1px solid #f59e0b',
        'font-family:system-ui,-apple-system,sans-serif'
      ].join(';');
      document.body.appendChild(el);
    }
    return el;
  }

  // Offline állapotban letiltjuk a mentés/küldés gombokat; csak azokat engedjük vissza, amiket mi tiltottunk le.
  const ACTION_SELECTOR = 'button[type="submit"], .btn-primary, .btn-success';

  function setOffline(offline) {
    getBanner().style.display = offline ? 'block' : 'none';
    if (offline) {
      document.querySelectorAll(ACTION_SELECTOR).forEach((b) => {
        if (!b.disabled) { b.disabled = true; b.dataset.offlineDisabled = '1'; }
      });
    } else {
      document.querySelectorAll('[data-offline-disabled]').forEach((b) => {
        b.disabled = false; delete b.dataset.offlineDisabled;
      });
    }
  }

  function init() {
    setOffline(!navigator.onLine);
    window.addEventListener('offline', () => setOffline(true));
    window.addEventListener('online', () => setOffline(false));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch((err) => console.log('SW hiba:', err));
    });
  }
})();
