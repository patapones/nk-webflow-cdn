/*!
 * PrestationsTarifs v1.5.1 (03/12/2026) · section tarifs de la page « Prestations et tarifs » (L'Art du Regard) · module NK Studio créa
 * Montage : ArtDuRegard/13-webflow/prestations-tarifs-montage.md (§31, §39).
 *
 * v1.2.0 (§39) : navigation entre les familles.
 * - Famille visible (scroll-spy) : la famille qui croise une ligne placée sous l'en-tête (et sous la barre des familles
 *   en desktop) devient active : classe is-active sur le lien de la barre [data-tarifs-link] et son point .tarifs__nav-dot,
 *   sur le point .tarifs__sheet-dot du volet, aria-current="true" sur les deux liens.
 * - Clic sur une famille (barre desktop ou volet) : défilement doux jusqu'au bloc ; l'arrêt sous l'en-tête et la barre
 *   vient du scroll-margin-top de .tarifs__family (Style panel), adresse mise à jour (#sourcils…).
 * - Tablette / mobile : bouton filtre fixe [data-tarifs-filter], affiché (combo is-visible) seulement quand les familles
 *   sont à l'écran ; il ouvre le volet [data-tarifs-sheet] (classes du volet Itinéraire : .msheet + is-open).
 *   Volet : page bloquée, focus gardé dans le volet, Échap / voile / « Fermer » [data-tarifs-sheet-close] ferment
 *   et rendent le focus au bouton ; choisir une famille ferme le volet puis défile jusqu'à elle.
 * - CSS injecté (impossible dans le Style panel, états de <html> posés par le module MenuMobile) : le bouton descend
 *   avec la barre du menu quand elle se cache (is-bar-idle), il disparaît quand le menu est ouvert (mnav-open).
 * Mouvement réduit : défilement immédiat, sans transition.
 * v1.5.1 : pas de contour de focus sur le bloc famille (cible tabindex -1 non interactive, focus posé pour les lecteurs d'écran).
 * v1.5.0 (Kevin, 03/12) : en tablette / mobile, la barre des familles du desktop remplace le bouton filtre (masqué dans le
 *   Style panel) : barre collante sous l'en-tête, défilement horizontal au doigt ; la famille active est recentrée dans la
 *   barre ; fondu sur le bord gauche / droit quand il reste des familles de ce côté (classes has-before / has-after) ;
 *   combo is-fitting (centrée) quand les 6 familles tiennent dans la largeur.
 * v1.4.0 (Kevin, 03/12) : bouton filtre centré, 1.5rem au-dessus de la barre du menu (Style panel) ; dans la zone des familles,
 *   il disparaît quand on descend et réapparaît quand on remonte (seuil 8 px) ; visible au chargement dans la zone,
 *   volet ouvert ou focus clavier sur le bouton. Règle « is-bar-idle » retirée (masquage de la barre coupé depuis le 27/11).
 * v1.3.0 (Kevin, 03/12) : en mobile (≤ 479 px), liste complète, sans bouton « Voir les X autres prestations ».
 * v1.2.1 : clic arrêté avant le défilement d'ancre intégré de Webflow (webflow.js, délégué sur document), qui
 *   passait après le nôtre et n'ôtait que la hauteur de l'en-tête (famille arrivée sous la barre desktop).
 *
 * « Voir les X autres prestations » (Kevin, 02/12, d'après la section Formules de la fiche Ongles dans Figma) :
 * chaque famille affiche ses 4 premières prestations ; au-delà, un bouton les déplie. Fermé : « Voir les X autres
 * prestations » (X compté ici, à jour si Valérie ajoute un soin) ; ouvert : « Voir moins de prestations ».
 * 4 prestations ou moins : le bouton reste caché (display none dans le Style panel, rien n'est ajouté).
 *
 * Ciblage par attributs : [data-tarifs-more] (bouton, placé juste après la liste des tarifs de la famille),
 * [data-tarifs-more-text] (texte du bouton). Le bouton est affiché par la classe combo « is-ready » (Style panel).
 * Sans JavaScript (ou dans le Designer) : toutes les prestations restent visibles et le bouton caché.
 *
 * Mouvement : la liste s'ouvre / se referme en hauteur (une seule courbe continue, 0,6 s), les lignes ajoutées
 * apparaissent en fondu ; à la fermeture, la page défile en même temps pour que le bouton reste sous le doigt.
 * Chevron retourné quand la liste est ouverte. Mouvement réduit : ouverture / fermeture immédiates.
 * Accessibilité : vrai <button>, aria-expanded, aria-controls. Aucune dépendance.
 *
 * v1.1.0 (02/12, Kevin) : 4 prestations visibles au lieu de 6. Aperçu dans le Designer : embed « Aperçu Designer »
 * du composant Tarifs (bouton visible et lignes au-delà de la 4e atténuées, seulement en mode Design).
 */
(function () {
  'use strict';
  var W = window, D = document;
  if (W.__nkTarifs) return; W.__nkTarifs = true;

  var LIMIT = 4;
  var DUR = 600;
  var mobile = W.matchMedia ? W.matchMedia('(max-width: 479px)') : null; /* palier tiny de Webflow */
  var reduce = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }; /* easeInOutCubic */

  function label(n) {
    return n === 1 ? 'Voir 1 autre prestation' : 'Voir les ' + n + ' autres prestations';
  }

  function setup(btn, index) {
    var wrap = btn.previousElementSibling;
    if (!wrap) return;
    var items = Array.prototype.slice.call(wrap.querySelectorAll('.w-dyn-item'));
    if (items.length <= LIMIT) return;

    var extra = items.slice(LIMIT);
    var list = wrap.querySelector('.w-dyn-items') || wrap;
    if (!list.id) list.id = 'tarifs-liste-' + (index + 1);

    var text = btn.querySelector('[data-tarifs-more-text]') || btn;
    var icon = btn.querySelector('.tarifs__more-icon');
    var open = false, busy = false;

    btn.setAttribute('aria-controls', list.id);

    /* v1.3.0 : en mobile (≤ 479 px, liste pleine largeur), toutes les prestations restent visibles et le bouton est caché ;
       au-delà (Mobile L, tablette, desktop), 4 prestations + bouton. Suivi du passage d'un palier à l'autre. */
    function applyMode() {
      if (busy) { finish(); }
      if (mobile && mobile.matches) {
        open = false;
        extra.forEach(function (el) { el.hidden = false; });
        btn.classList.remove('is-ready');
        btn.setAttribute('aria-expanded', 'true');
        if (icon) icon.style.transform = '';
      } else {
        open = false;
        extra.forEach(function (el) { el.hidden = true; });
        btn.setAttribute('aria-expanded', 'false');
        text.textContent = label(extra.length);
        if (icon) icon.style.transform = '';
        btn.classList.add('is-ready');
      }
    }
    applyMode();
    if (mobile) {
      if (mobile.addEventListener) mobile.addEventListener('change', applyMode);
      else if (mobile.addListener) mobile.addListener(applyMode);
    }

    function finish() {
      wrap.style.height = '';
      wrap.style.overflow = '';
      busy = false;
    }

    function animate(from, to, keepButton, done) {
      if (reduce) { done(); finish(); return; }
      busy = true;
      wrap.style.overflow = 'hidden';
      wrap.style.height = from + 'px';
      var start = null;
      var lastTop = btn.getBoundingClientRect().top;
      function frame(now) {
        if (start === null) start = now;
        var t = Math.min(1, (now - start) / DUR);
        wrap.style.height = (from + (to - from) * ease(t)) + 'px';
        if (keepButton) {
          /* fermeture : la page suit, le bouton ne bouge pas à l'écran */
          var top = btn.getBoundingClientRect().top;
          if (top !== lastTop) W.scrollBy(0, top - lastTop);
          lastTop = btn.getBoundingClientRect().top;
        }
        if (t < 1) { W.requestAnimationFrame(frame); }
        else { done(); finish(); }
      }
      W.requestAnimationFrame(frame);
    }

    btn.addEventListener('click', function () {
      if (busy) return;
      var from = wrap.offsetHeight;
      if (!open) {
        open = true;
        extra.forEach(function (el) {
          el.hidden = false;
          if (!reduce && el.animate) {
            el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: DUR, easing: 'ease-out', fill: 'none' });
          }
        });
        var to = wrap.offsetHeight;
        btn.setAttribute('aria-expanded', 'true');
        text.textContent = 'Voir moins de prestations';
        if (icon) icon.style.transform = 'rotate(180deg)';
        animate(from, to, false, function () {});
      } else {
        open = false;
        extra.forEach(function (el) { el.hidden = true; });
        var toC = wrap.offsetHeight;
        extra.forEach(function (el) { el.hidden = false; });
        btn.setAttribute('aria-expanded', 'false');
        text.textContent = label(extra.length);
        if (icon) icon.style.transform = '';
        animate(from, toC, true, function () {
          extra.forEach(function (el) { el.hidden = true; });
        });
      }
    });
  }

  /* ---------- v1.2.0 : familles (scroll-spy, barre desktop, bouton filtre et volet) ---------- */

  function injectCss() {
    if (D.getElementById('nk-tarifs-css')) return;
    var css = D.createElement('style');
    css.id = 'nk-tarifs-css';
    css.textContent =
      '@media (max-width: 991px) {' +
      'html.mnav-open .tarifs__filter { opacity: 0; visibility: hidden; }' +
      '.tarifs__nav-list { scrollbar-width: none; }' +
      '.tarifs__nav-list::-webkit-scrollbar { display: none; }' +
      '.tarifs__nav-list.has-after { -webkit-mask-image: linear-gradient(to right, #000 calc(100% - 3rem), transparent); mask-image: linear-gradient(to right, #000 calc(100% - 3rem), transparent); }' +
      '.tarifs__nav-list.has-before { -webkit-mask-image: linear-gradient(to right, transparent, #000 3rem); mask-image: linear-gradient(to right, transparent, #000 3rem); }' +
      '.tarifs__nav-list.has-before.has-after { -webkit-mask-image: linear-gradient(to right, transparent, #000 3rem, #000 calc(100% - 3rem), transparent); mask-image: linear-gradient(to right, transparent, #000 3rem, #000 calc(100% - 3rem), transparent); }' +
      '}' +
      '[data-tarifs-family]:focus { outline: none; }' +
      '@media (prefers-reduced-motion: reduce) { .tarifs__filter, .tarifs__sheet-dot, .tarifs__nav-link, .tarifs__nav-dot { transition-duration: 0.01s !important; transition-delay: 0s !important; } }';
    D.head.appendChild(css);
  }

  function families() {
    var root = D.querySelector('[data-tarifs]');
    if (!root) return;
    var fams = Array.prototype.slice.call(root.querySelectorAll('[data-tarifs-family]'));
    if (!fams.length) return;
    injectCss();

    var navLinks = Array.prototype.slice.call(root.querySelectorAll('[data-tarifs-link]'));
    var sheetLinks = Array.prototype.slice.call(root.querySelectorAll('[data-tarifs-sheet-link]'));
    var toggle = root.querySelector('[data-tarifs-filter]');
    var sheet = root.querySelector('[data-tarifs-sheet]');
    var current = null, lockUntil = 0;
    var navList = root.querySelector('.tarifs__nav-list');

    /* barre trop large pour l'écran : défilement horizontal, fondus des bords ; sinon centrée (is-fitting) */
    function edges() {
      if (!navList) return;
      var over = navList.scrollWidth > navList.clientWidth + 1;
      navList.classList.toggle('is-fitting', !over);
      navList.classList.toggle('has-before', over && navList.scrollLeft > 2);
      navList.classList.toggle('has-after', over && navList.scrollLeft + navList.clientWidth < navList.scrollWidth - 2);
    }
    function centerLink(a) {
      if (!navList || !a || navList.scrollWidth <= navList.clientWidth + 1) return;
      var lr = navList.getBoundingClientRect(), ar = a.getBoundingClientRect();
      var left = navList.scrollLeft + (ar.left - lr.left) - (navList.clientWidth - ar.width) / 2;
      navList.scrollTo({ left: Math.max(0, left), behavior: reduce ? 'auto' : 'smooth' });
    }
    if (navList) {
      navList.addEventListener('scroll', edges, { passive: true });
      W.addEventListener('resize', edges);
      edges();
    }
    var lastY = W.scrollY, goingUp = true; /* sens du défilement ; visible au chargement */

    function byId(slug) { return D.getElementById(slug); }

    function setActive(slug) {
      if (slug === current) return;
      current = slug;
      navLinks.forEach(function (a) {
        var on = a.getAttribute('data-tarifs-link') === slug;
        a.classList.toggle('is-active', on);
        var dot = a.querySelector('.tarifs__nav-dot');
        if (dot) dot.classList.toggle('is-active', on);
        if (on) { a.setAttribute('aria-current', 'true'); centerLink(a); } else a.removeAttribute('aria-current');
      });
      sheetLinks.forEach(function (a) {
        var on = a.getAttribute('data-tarifs-sheet-link') === slug;
        var dot = a.querySelector('.tarifs__sheet-dot');
        if (dot) dot.classList.toggle('is-active', on);
        if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    }

    /* Ligne de lecture : sous l'en-tête (+ barre en desktop) = scroll-margin-top du bloc, plus 30 % de la hauteur restante. */
    function spy() {
      var vh = W.innerHeight;
      var offset = parseFloat(W.getComputedStyle(fams[0]).scrollMarginTop) || 0;
      var line = offset + (vh - offset) * 0.3;
      var found = null;
      for (var i = 0; i < fams.length; i++) {
        var r = fams[i].getBoundingClientRect();
        if (r.top <= line && r.bottom > line) { found = fams[i].getAttribute('data-tarifs-family'); break; }
      }
      if (Date.now() >= lockUntil) setActive(found);
      if (toggle) {
        var first = fams[0].getBoundingClientRect(), last = fams[fams.length - 1].getBoundingClientRect();
        var y = W.scrollY, dy = y - lastY;
        if (Math.abs(dy) >= 8) { goingUp = dy < 0; lastY = y; }
        var inZone = first.top < vh * 0.6 && last.bottom > vh * 0.4;
        var show = (inZone && goingUp) || toggle.getAttribute('aria-expanded') === 'true' || D.activeElement === toggle;
        toggle.classList.toggle('is-visible', show);
      }
    }

    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      W.requestAnimationFrame(function () { ticking = false; spy(); });
    }
    W.addEventListener('scroll', onScroll, { passive: true });
    W.addEventListener('resize', onScroll);
    spy();

    function goTo(slug) {
      var target = byId(slug);
      if (!target) return;
      setActive(slug);
      lockUntil = Date.now() + (reduce ? 0 : 1200);
      target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      if (W.history && W.history.replaceState) W.history.replaceState(null, '', '#' + slug);
      /* focus déplacé sur le bloc (lecteurs d'écran, clavier), sans second défilement */
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }

    navLinks.forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        goTo(a.getAttribute('data-tarifs-link'));
      });
    });

    if (!toggle || !sheet) return;

    var open = false;
    function focusables() {
      return Array.prototype.slice.call(sheet.querySelectorAll('a[href], button')).filter(function (el) { return el.offsetParent !== null; });
    }
    function openSheet() {
      if (open) return;
      open = true;
      sheet.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
      D.documentElement.style.overflow = 'hidden';
      var first = sheet.querySelector('[aria-current="true"]') || focusables()[0];
      if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 50);
    }
    function closeSheet(silent) {
      if (!open) return;
      open = false;
      sheet.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      D.documentElement.style.overflow = '';
      if (!silent) toggle.focus({ preventScroll: true });
    }

    toggle.addEventListener('click', function () { if (open) closeSheet(); else openSheet(); });
    Array.prototype.forEach.call(sheet.querySelectorAll('[data-tarifs-sheet-close]'), function (el) {
      el.addEventListener('click', function (e) { e.preventDefault(); closeSheet(); });
    });
    sheetLinks.forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        closeSheet(true);
        goTo(a.getAttribute('data-tarifs-sheet-link'));
      });
    });
    D.addEventListener('keydown', function (e) {
      if (!open) return;
      if (e.key === 'Escape') { e.preventDefault(); closeSheet(); return; }
      if (e.key === 'Tab') {
        var list = focusables();
        if (!list.length) return;
        var firstEl = list[0], lastEl = list[list.length - 1];
        if (e.shiftKey && D.activeElement === firstEl) { e.preventDefault(); lastEl.focus(); }
        else if (!e.shiftKey && D.activeElement === lastEl) { e.preventDefault(); firstEl.focus(); }
        else if (!sheet.contains(D.activeElement)) { e.preventDefault(); firstEl.focus(); }
      }
    });
    /* retour en desktop volet ouvert : on le referme sans bruit */
    if (W.matchMedia) {
      var mq = W.matchMedia('(min-width: 992px)');
      var onMq = function () { if (mq.matches) closeSheet(true); };
      if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq);
    }
  }

  function init() {
    var btns = D.querySelectorAll('[data-tarifs-more]');
    for (var i = 0; i < btns.length; i++) setup(btns[i], i);
    families();
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init);
  else init();
})();
