/*!
 * Avis v1.3.0 · avis en diapositives avec barres de progression (L'Art du Regard, accueil) · module NK Studio créa
 * Montage : 13-webflow/avis-montage.md
 *
 * Ciblage par attributs uniquement (aucune classe) :
 *   [data-avis]            racine (data-avis-duration = secondes par avis, 9 par défaut ;
 *                          data-avis-effect = « glisse » (défaut), « monte » ou « balayage » ; pour comparer sans
 *                          republier : ?avis-effet=monte dans l'adresse ; data-avis-transition = durée en s)
 *   [data-avis-list]       liste CMS des avis (empilés dans la même case par Webflow)
 *   [data-avis-item]       élément de la liste (citation + mention)
 *   [data-avis-bar]        bouton de barre, un par avis (2e liste CMS, mêmes filtre et tri)
 * Le Designer montre l'état de départ par ses propres styles (1er avis visible, 1re barre foncée).
 * Le module :
 *  - passe d'un avis à l'autre par un seul fondu enchaîné (v1.1.0, retour de Kevin : la v1.0.0, en 4 temps
 *    — effacement, blanc, lignes une à une, mention — était saccadée) : l'ancien s'efface en accélérant (sine.in),
 *    le nouveau apparaît en ralentissant (sine.out), même durée = même vitesse au point de bascule, aucun arrêt ;
 *    v1.2.0 (Kevin : le fondu enchaîné « clignote », il passe par un écran vide) : BALAYAGE = un bord adouci
 *    traverse la citation de gauche à droite, dans le sens de la barre qui se remplit ; à sa gauche le nouvel avis,
 *    à sa droite l'ancien : jamais de vide, jamais deux textes superposés. Variante GLISSE : l'ancien part de
 *    quelques % vers la gauche en s'effaçant, le nouveau arrive de la droite, en partie en même temps ;
 *    v1.3.0 (Kevin : le balayage « brille », bande plus claire entre les deux bords) : GLISSE par défaut =
 *    l'ancien glisse de 3 % vers la gauche en s'effaçant, le nouveau arrive de la droite en ralentissant et
 *    commence avant la fin de l'effacement (aucun instant vide) ; MONTE = même geste vers le haut ;
 *    la barre de l'avis en cours se remplit de gauche à droite pendant la durée ; v1.3.0 : une fois l'avis passé,
 *    son trait sort par la droite (le bord gauche rejoint le bord droit) au lieu de revenir en arrière ;
 *  - clic sur une barre = cet avis ; glisser au doigt sur la citation = avis suivant / précédent ;
 *  - pause : souris sur la citation, clavier dans le bloc, bloc à moins de moitié à l'écran, onglet caché ;
 *  - mouvement réduit : pas de passage automatique, changements instantanés ;
 *  - accessibilité : barres = boutons nommés (« Afficher l'avis 2 sur 3 »), aria-current sur la barre en cours,
 *    avis cachés retirés de la lecture et du clavier (aria-hidden + inert), annonce seulement après une action.
 * Dépendances : GSAP des réglages du site. Pas de SplitText ni de ScrollTrigger.
 */
(function () {
  'use strict';

  var CSS = [
    /* la barre suit une propriété animée par le module ; :where() = priorité nulle, Webflow garde la main */
    ':where([data-avis-bar]){--avis-progress:0;--avis-start:0}',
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
    var URLFX = null;
    try { URLFX = new URLSearchParams(location.search).get('avis-effet'); } catch (e) {}
    var EFFECT = (URLFX || root.getAttribute('data-avis-effect') || 'glisse').toLowerCase();
    var W = parseFloat(root.getAttribute('data-avis-transition')) || (EFFECT === 'balayage' ? 1.4 : 1.2);
    var FEATHER = 0.18;                                    // largeur du bord adouci du balayage (part de la largeur)
    var pending = null;                                    // termine proprement un changement interrompu
    function mask(el, css) { el.style.webkitMaskImage = css; el.style.maskImage = css; }
    function unmask(el) { el.style.webkitMaskImage = ''; el.style.maskImage = ''; }
    var reduce = !!cond.reduce;
    var ac = new AbortController();
    function on(el, ev, fn, o) { el.addEventListener(ev, fn, Object.assign({ signal: ac.signal }, o || {})); }

    var cur = 0, timer = null, swap = null, alive = true;
    var hover = false, kbd = false, visible = false, hidden = document.hidden;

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

    function fillTo(k, v, dur, ease) {
      var b = BT[k]; if (!b) return null;
      if (!dur) { gsap.set(b, { '--avis-progress': v }); return null; }
      return gsap.to(b, { '--avis-progress': v, duration: dur, ease: ease || 'none', overwrite: true });
    }

    // v1.3.0 : le trait de l'avis quitté sort par la droite : son bord gauche (--avis-start) rejoint le bord droit
    function leave(k) {
      var b = BT[k]; if (!b) return;
      gsap.killTweensOf(b);
      gsap.timeline()
        .to(b, { '--avis-progress': 1, duration: 0.5, ease: 'power1.in' }, 0)
        .to(b, { '--avis-start': 1, duration: 0.9, ease: 'power2.inOut' }, 0)
        .set(b, { '--avis-progress': 0, '--avis-start': 0 });
    }

    function startTimer() {
      if (timer) timer.kill();
      timer = null;
      if (reduce || n < 2) { fillTo(cur, 1, 0); return; }
      gsap.killTweensOf(BT[cur]);
      gsap.set(BT[cur], { '--avis-progress': 0, '--avis-start': 0 });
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
      if (swap) { swap.kill(); swap = null; }
      if (pending) pending();
      if (reduce) {
        gsap.set(IT[prev], { autoAlpha: 0 }); gsap.set(IT[i], { autoAlpha: 1 });
        fillTo(prev, 0, 0); fillTo(i, 1, 0);
        return;
      }
      leave(prev);
      var a = IT[prev], b = IT[i];
      pending = function () {
        unmask(a); unmask(b);
        gsap.set(a, { autoAlpha: 0, xPercent: 0, yPercent: 0 }); gsap.set(b, { autoAlpha: 1, xPercent: 0, yPercent: 0 });
        pending = null;
      };
      var done = function () { swap = null; if (pending) pending(); };
      if (EFFECT === 'glisse' || EFFECT === 'monte') {
        // l'ancien s'efface en partant (power2.in), le nouveau arrive en ralentissant (power3.out) et commence
        // quand l'ancien est encore à moitié visible : pas d'instant vide, le mouvement ne s'arrête jamais
        var k = EFFECT === 'monte' ? 'yPercent' : 'xPercent', d = EFFECT === 'monte' ? 6 : 3;
        var out = {}, from = {}, to = {};
        out[k] = -d; from[k] = d; to[k] = 0;
        swap = gsap.timeline({ onComplete: done })
          .to(a, Object.assign({ autoAlpha: 0, duration: W * 0.55, ease: 'power2.in' }, out), 0)
          .fromTo(b, Object.assign({ autoAlpha: 0 }, from), Object.assign({ autoAlpha: 1, duration: W * 0.8, ease: 'power3.out', immediateRender: false }, to), W * 0.35);
      } else {
        // balayage : deux bords adoucis qui se suivent de gauche à droite, sans se chevaucher : l'ancien avis
        // s'efface sur [e − F, e], le nouveau apparaît juste derrière sur [e − 2F, e − F] (jamais deux textes l'un sur l'autre)
        var o = { p: 0 }, F = FEATHER * 100;
        var draw = function () {
          var e = o.p * (100 + 2 * F);
          mask(a, 'linear-gradient(90deg, transparent ' + (e - F) + '%, #000 ' + e + '%)');
          mask(b, 'linear-gradient(90deg, #000 ' + (e - 2 * F) + '%, transparent ' + (e - F) + '%)');
        };
        draw(); gsap.set(b, { autoAlpha: 1 });
        swap = gsap.to(o, { p: 1, duration: W, ease: 'power2.inOut', onUpdate: draw, onComplete: done });
      }
      startTimer();
    }

    /* ---------- démarrage ---------- */
    function start() {
      if (!alive) return;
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
    start();

    /* ---------- nettoyage complet (changement de réglage de mouvement, changement de page) ---------- */
    return function cleanup() {
      alive = false;
      ac.abort();
      if (io) io.disconnect();
      [timer, swap].forEach(function (t) { if (t) t.kill(); });
      gsap.killTweensOf(IT.concat(BT));
      IT.forEach(unmask);
      gsap.set(IT, { clearProps: 'all' });
      IT.forEach(function (it) { it.removeAttribute('aria-hidden'); it.inert = false; });
      BT.forEach(function (b) { b.removeAttribute('aria-current'); b.style.removeProperty('--avis-progress'); b.style.removeProperty('--avis-start'); });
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
    gsap.matchMedia().add({ reduce: '(prefers-reduced-motion: reduce)', all: '(min-width: 0px)' }, function (ctx) {
      var cs = roots.map(function (root) { return avis(root, { reduce: ctx.conditions.reduce }); });
      return function () { cs.forEach(function (c) { if (typeof c === 'function') c(); }); };
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
