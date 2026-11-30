/*!
 * Avis v1.0.0 · avis en diapositives avec barres de progression (L'Art du Regard, accueil) · module NK Studio créa
 * Montage : 13-webflow/avis-montage.md
 *
 * Ciblage par attributs uniquement (aucune classe) :
 *   [data-avis]            racine (data-avis-duration = secondes par avis, 9 par défaut)
 *   [data-avis-list]       liste CMS des avis (empilés dans la même case par Webflow)
 *   [data-avis-item]       élément de la liste ; [data-avis-quote] = la citation (fondu ligne par ligne)
 *   [data-avis-bar]        bouton de barre, un par avis (2e liste CMS, mêmes filtre et tri)
 * Le Designer montre l'état de départ par ses propres styles (1er avis visible, 1re barre foncée).
 * Le module :
 *  - passe d'un avis à l'autre : l'ancien s'efface, le nouveau apparaît en fondu ligne par ligne, de haut en bas,
 *    puis la mention ; la barre de l'avis en cours se remplit de gauche à droite pendant la durée ;
 *  - clic sur une barre = cet avis ; glisser au doigt sur la citation = avis suivant / précédent ;
 *  - pause : souris sur la citation, clavier dans le bloc, bloc à moins de moitié à l'écran, onglet caché ;
 *  - mouvement réduit : pas de passage automatique, changements instantanés ;
 *  - accessibilité : barres = boutons nommés (« Afficher l'avis 2 sur 3 »), aria-current sur la barre en cours,
 *    avis cachés retirés de la lecture et du clavier (aria-hidden + inert), annonce seulement après une action.
 * Dépendances : GSAP (+ SplitText facultatif) des réglages du site. Pas de ScrollTrigger.
 */
(function () {
  'use strict';

  var CSS = [
    /* la barre suit une propriété animée par le module ; :where() = priorité nulle, Webflow garde la main */
    ':where([data-avis-bar]){--avis-progress:0}',
    '[data-avis-list]{touch-action:pan-y}'
  ].join('\n');

  function injectCSS() {
    if (document.getElementById('nk-avis-css')) return;
    var s = document.createElement('style'); s.id = 'nk-avis-css'; s.textContent = CSS; document.head.appendChild(s);
  }

  function avis(root, cond) {
    cond = cond || {};
    function q(sel, ctx) { return [].slice.call((ctx || root).querySelectorAll(sel)); }
    var list = root.querySelector('[data-avis-list]');
    var IT = q('[data-avis-item]');
    var BT = q('[data-avis-bar]');
    var BI = BT.map(function (b) { return b.parentElement; });   // élément de liste CMS de chaque barre
    var n = IT.length;
    if (!list || !n) return null;

    var D = parseFloat(root.getAttribute('data-avis-duration')) || 9;
    var reduce = !!cond.reduce;
    var ac = new AbortController();
    function on(el, ev, fn, o) { el.addEventListener(ev, fn, Object.assign({ signal: ac.signal }, o || {})); }

    var cur = 0, timer = null, swap = null, alive = true;
    var hover = false, kbd = false, visible = false, hidden = document.hidden;
    var splits = [], LINES = [];
    var QT = IT.map(function (it) { return it.querySelector('[data-avis-quote]'); });
    var CAP = IT.map(function (it) { return it.querySelector('figcaption'); });

    // couleur « barre au repos » = celle d'un élément qui n'est pas le premier (Webflow : 20 % de la couleur titre)
    var rest = BI.length > 1 ? getComputedStyle(BI[1]).color : 'rgba(50, 50, 50, 0.2)';

    /* ---------- état ---------- */
    function aria(i) {
      IT.forEach(function (it, k) {
        var off = k !== i;
        if (off) { it.setAttribute('aria-hidden', 'true'); it.inert = true; }
        else { it.removeAttribute('aria-hidden'); it.inert = false; }
      });
      BT.forEach(function (b, k) {
        if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
      });
    }

    function lines(k) { return (LINES[k] && LINES[k].length) ? LINES[k] : [QT[k]].filter(Boolean); }

    function fillTo(k, v, dur, ease) {
      var b = BT[k]; if (!b) return null;
      if (!dur) { gsap.set(b, { '--avis-progress': v }); return null; }
      return gsap.to(b, { '--avis-progress': v, duration: dur, ease: ease || 'none', overwrite: true });
    }

    function startTimer() {
      if (timer) timer.kill();
      timer = null;
      if (reduce || n < 2) { fillTo(cur, 1, 0); return; }
      gsap.set(BT[cur], { '--avis-progress': 0 });
      timer = gsap.to(BT[cur], {
        '--avis-progress': 1, duration: D, ease: 'none', paused: true,
        onComplete: function () { go((cur + 1) % n, false); }
      });
      sync();
    }

    function sync() {
      if (!timer) return;
      if (hover || kbd || !visible || hidden) timer.pause(); else timer.play();
    }

    function go(i, user) {
      if (!alive || i === cur || i < 0 || i >= n) return;
      var prev = cur; cur = i;
      list.setAttribute('aria-live', user ? 'polite' : 'off');
      aria(i);
      if (timer) { timer.kill(); timer = null; }
      if (swap) swap.progress(1).kill();
      if (reduce) {
        gsap.set(IT[prev], { autoAlpha: 0 }); gsap.set(IT[i], { autoAlpha: 1 });
        fillTo(prev, 0, 0); fillTo(i, 1, 0);
        return;
      }
      fillTo(prev, 0, 0.5, 'power2.inOut');               // la barre quittée se rétracte vers la gauche
      var L = lines(i);
      swap = gsap.timeline({ onComplete: function () { swap = null; } })
        .to(IT[prev], { autoAlpha: 0, duration: 0.35, ease: 'power1.in' })
        .set(L, { opacity: 0 })
        .set(CAP[i], { opacity: 0 })
        .set(IT[i], { autoAlpha: 1 })
        .to(L, { opacity: 1, duration: 0.7, ease: 'power1.out', stagger: 0.12 }, '+=0.1')
        .to(CAP[i], { opacity: 1, duration: 0.6, ease: 'power1.out' }, '-=0.35');
      startTimer();
    }

    /* ---------- démarrage, une fois les polices chargées (découpe en lignes) ---------- */
    function start() {
      if (!alive) return;
      QT.forEach(function (el, k) {
        if (!el || !window.SplitText) return;
        splits.push(SplitText.create(el, {
          type: 'lines', autoSplit: true,
          onSplit: function (self) { LINES[k] = self.lines; }
        }));
      });
      // état de départ (remplace les styles d'aperçu du Designer)
      IT.forEach(function (it, k) { gsap.set(it, { autoAlpha: k === 0 ? 1 : 0 }); });
      BI.forEach(function (li) { li.style.color = rest; });
      BT.forEach(function (b, k) {
        if (b.tagName === 'BUTTON') b.type = 'button';
        b.setAttribute('aria-label', 'Afficher l’avis ' + (k + 1) + ' sur ' + n);
        gsap.set(b, { '--avis-progress': 0 });
        on(b, 'click', function () { go(k, true); });
      });
      list.setAttribute('aria-live', 'off');
      aria(0);

      // glisser au doigt sur la citation : suivant / précédent
      var x0 = null, y0 = null;
      on(list, 'pointerdown', function (e) { if (e.pointerType !== 'mouse') { x0 = e.clientX; y0 = e.clientY; } });
      on(list, 'pointerup', function (e) {
        if (x0 === null) return;
        var dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) go((cur + (dx < 0 ? 1 : n - 1)) % n, true);
      });
      on(list, 'pointercancel', function () { x0 = null; });

      if (!reduce) {
        io = new IntersectionObserver(function (e) { visible = e[0].isIntersecting; sync(); }, { threshold: 0.5 });
        io.observe(root);
        on(list, 'pointerenter', function (e) { if (e.pointerType === 'mouse') { hover = true; sync(); } });
        on(list, 'pointerleave', function (e) { if (e.pointerType === 'mouse') { hover = false; sync(); } });
        on(root, 'focusin', function (e) { if (e.target.matches(':focus-visible')) { kbd = true; sync(); } });
        on(root, 'focusout', function (e) { if (!root.contains(e.relatedTarget)) { kbd = false; sync(); } });
        on(document, 'visibilitychange', function () { hidden = document.hidden; sync(); });
      }
      startTimer();
    }
    var io = null;
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();

    /* ---------- nettoyage complet (changement de réglage de mouvement, changement de page) ---------- */
    return function cleanup() {
      alive = false;
      ac.abort();
      if (io) io.disconnect();
      [timer, swap].forEach(function (t) { if (t) t.kill(); });
      var all = [].concat.apply([], LINES).concat(IT, CAP, BT).filter(Boolean);
      gsap.killTweensOf(all);
      splits.forEach(function (s) { s.revert(); });
      gsap.set(IT.concat(CAP).filter(Boolean), { clearProps: 'all' });
      IT.forEach(function (it) { it.removeAttribute('aria-hidden'); it.inert = false; });
      BT.forEach(function (b) { b.removeAttribute('aria-current'); b.style.removeProperty('--avis-progress'); });
      BI.forEach(function (li) { li.style.color = ''; });
      list.removeAttribute('aria-live');
    };
  }

  window.NKAvis = avis;

  /* ---------- démarrage autonome ; relance si le réglage « mouvement réduit » change ---------- */
  function boot() {
    var roots = [].slice.call(document.querySelectorAll('[data-avis]'));
    if (!roots.length || !window.gsap) return;
    injectCSS();
    if (window.SplitText && gsap.registerPlugin) gsap.registerPlugin(SplitText);
    gsap.matchMedia().add({ reduce: '(prefers-reduced-motion: reduce)', all: '(min-width: 0px)' }, function (ctx) {
      var cs = roots.map(function (root) { return avis(root, { reduce: ctx.conditions.reduce }); });
      return function () { cs.forEach(function (c) { if (typeof c === 'function') c(); }); };
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
