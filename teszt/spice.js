// Spice stílus – csak megjelenítés (köszöntő sáv, nagy számok, napléptető). Adatot nem olvas és nem ír az adatbázisba.
(function () {
  const $ = (id) => document.getElementById(id);
  const setText = (el, t) => { if (el && el.textContent !== t) el.textContent = t; };
  const watch = (el, fn) => { if (!el) return; new MutationObserver(fn).observe(el, { childList: true, characterData: true, subtree: true }); fn(); };

  // Keresztnév: magyar névsorrend, a név utolsó tagja
  window.spGiven = (name) => {
    const n = String(name || '').trim();
    if (!n || n === '-' || n.includes('@')) return '';
    return n.split(/\s+/).pop();
  };
  // Melyik fül látszik: ettől függ a színes sáv
  window.spSetView = (v) => { document.body.dataset.view = v; };

  document.addEventListener('DOMContentLoaded', () => {
    // --- Távollét Kezelő ---
    const greet = $('spGreet');
    if (greet) {
      const upd = () => {
        const nev = $('uiNev')?.textContent.trim();
        if (!nev || nev === '-') return;
        const g = window.spGiven(nev);
        setText(greet, g ? `Szia, ${g}!` : 'Szia!');
        const poz = $('uiPozicio')?.textContent.trim(), cs = $('uiCsoport')?.textContent.trim();
        const csTxt = cs && cs !== 'Munkatárs' && cs !== '-' ? (/csoport|csapat/i.test(cs) ? cs : `${cs} csoport`) : '';
        setText($('spGreetSub'), [poz !== '-' ? poz : '', csTxt].filter(Boolean).join(', '));
        document.body.classList.add('sp-ready');
        fit();
      };
      // Hosszú névnél kisebb betű: egy sorban marad, és nem ér rá a sárga körre
      const fit = () => {
        greet.style.fontSize = '';
        const box = greet.closest('.sp-hero');
        if (!box || !box.offsetWidth) return;
        const c = getComputedStyle(box, '::before');
        const max = box.clientWidth - parseFloat(c.right) - parseFloat(c.width) - greet.getBoundingClientRect().left - 8;
        const r = document.createRange(); r.selectNodeContents(greet);
        const w = r.getBoundingClientRect().width;
        if (w > max) greet.style.fontSize = Math.max(26, Math.floor(parseFloat(getComputedStyle(greet).fontSize) * max / w)) + 'px';
      };
      window.addEventListener('resize', fit);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
      const baseSetView = window.spSetView;
      window.spSetView = (v) => { baseSetView(v); if (v === 'dashboard') fit(); };
      ['uiNev', 'uiPozicio', 'uiCsoport'].forEach(id => watch($(id), upd));
      watch($('approvalCount'), () => {
        const n = parseInt($('approvalCount').textContent, 10) || 0;
        setText($('spTeamSub'), n ? `${n} kérelem vár a döntésedre` : 'Nincs elbírálásra váró kérelem');
      });
      // „12 nap” -> nagy szám, kis mértékegység
      ['uiEvesKeret', 'uiTavalyiFennmarado', 'uiCsusztathato', 'uiHoMaradek'].forEach(id => watch($(id), () => {
        const el = $(id);
        if (el.querySelector('small')) return;
        const m = el.textContent.trim().match(/^(-?[\d.,]+)\s+(.+)$/);
        if (!m) return;
        el.textContent = m[1] + ' ';
        const s = document.createElement('small'); s.textContent = m[2]; el.appendChild(s);
      }));
      watch($('uiHoTileTitle'), () => { const t = $('uiHoTileTitle').textContent.replace(/^🎯\s*/, ''); setText($('uiHoTileTitle'), t); });
    }

    // --- Projektnyilvántartás ---
    const dp = $('datePicker');
    if (dp && $('pnDayTitle')) {
      const title = () => {
        const m = String(dp.value).match(/^(\d{4})-(\d{2})-(\d{2})/);
        if (!m) return;
        const d = new Date(+m[1], +m[2] - 1, +m[3], 12);
        const mob = window.innerWidth <= 768;
        const t = d.toLocaleDateString('hu-HU', { month: mob ? 'short' : 'long', day: 'numeric', weekday: 'long' });
        setText($('pnDayTitle'), t.charAt(0).toUpperCase() + t.slice(1));
      };
      const hours = () => {
        title();
        const h = parseFloat($('dayHours').textContent);
        let lim = 8;
        try { lim = Number(getDailyLimitFor(currentUserProfile, dp.value)) || 8; } catch (e) { /* a profil még tölt */ }
        setText($('pnLimit'), `/ ${String(lim).replace('.', ',')} óra`);
        if (!isNaN(h)) $('pnBar').style.width = Math.min(100, h / lim * 100) + '%';
      };
      window.pnStepDay = (n) => {
        const m = String(dp.value).match(/^(\d{4})-(\d{2})-(\d{2})/);
        const d = m ? new Date(+m[1], +m[2] - 1, +m[3] + n, 12) : new Date();
        dp.value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        dp.dispatchEvent(new Event('change'));
        title();
      };
      watch($('dayHours'), hours);
      dp.addEventListener('change', title);
      window.addEventListener('resize', title);
      document.body.classList.add('sp-ready');
    }

    // Alsó menü: 5-nél több pontnál ikon + apró felirat, különben csak felirat
    const nav = document.querySelector('.app-bottom-nav');
    if (nav) {
      const dens = () => {
        const c = [...nav.children].filter(x => !x.classList.contains('hidden') && x.style.display !== 'none').length;
        const want = c > 4;
        if (nav.classList.contains('is-dense') !== want) nav.classList.toggle('is-dense', want);
      };
      new MutationObserver(dens).observe(nav, { subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
      dens();
    }
  });
})();
