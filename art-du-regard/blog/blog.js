/*!
 * Blog v1.2.0 · cartes « Comprendre avant de choisir » (L'Art du Regard, accueil) · module NK Studio créa
 * Montage : 13-webflow/blog-montage.md · fiche : 13-webflow/demo-blog/FICHE-WEBFLOW-BLOG.md · animation validée par Kevin le 07/11/2026
 *
 * Ciblage par attributs data-blog-* uniquement (aucune classe). Au survol d'une carte (souris) ou au focus clavier :
 *  - le volet noir monte sur la photo, l'extrait apparaît ligne par ligne, la photo zoome légèrement ;
 *  - les lettres du numéro et de la catégorie roulent une à une et réécrivent le même mot ;
 *  - le numéro passe à l'encre, le titre se souligne (CSS, piloté par [data-blog-open]).
 * Toute la mise en page (grille, carte du milieu remontée, volet fermé dans le Designer) reste dans le Style panel.
 * Le numéro (01, 02, 03) est écrit par le module d'après la place de la carte dans la liste CMS (texte laissé vide).
 *
 * v1.0.0 (01/12) : version autonome du module du 07/11 (plus de stack-base.js) : démarrage seul, gsap.matchMedia
 * (mouvement réduit = pas d'animation de survol), attente des polices pour SplitText, nettoyage complet.
 * v1.1.0 (01/12, vidéo de Kevin) : survol déclenché par la photo et le titre seulement (plus la colonne numéro /
 * catégorie), avec 0,12 s de tolérance pour passer de l'un à l'autre ; animations gardées et arrêtées nommément ; sortie rapide avant la fin de l'entrée : les lignes encore en dessous redescendent
 * au lieu de traverser leur place visible ; une nouvelle entrée repart toujours du bas.
 * v1.2.0 (01/12, Kevin) : retour sur la carte pendant la disparition : l'animation repart à l'envers depuis
 * l'état en cours (lignes qui reviennent en place, sans disparaître ni attendre) ; l'entrée complète ne se joue
 * que depuis un volet entièrement refermé.
 * Dépendances : GSAP + SplitText (réglages GSAP du site).
 */
(function () {
  'use strict';

  var EASE = 'power3.inOut', SOFT = 'power2.out';

  var CSS = [
    ':where([data-blog-card]){position:relative;display:block;overflow:hidden}',
    '[data-blog-img]{transform-origin:50% 50%}',
    /* volet fermé par défaut ; il n'existe que sur un écran avec souris */
    '[data-blog-panel]{position:absolute;inset:0;clip-path:inset(100% 0 0 0)}',
    '@media (hover:none),(pointer:coarse){[data-blog-panel]{display:none}}',
    /* lettres en double pour le roulement */
    '.nk-bw{display:inline-block;position:relative;overflow:hidden;vertical-align:top}',
    '.nk-bw>span{display:inline-block}',
    '.nk-bw>.nk-b{position:absolute;inset:0}',
    '.nk-vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}',
    /* états au survol (couleurs réglables par variables) */
    '[data-blog-roll="num"]{transition:color .6s}',
    '[data-blog-open] [data-blog-roll="num"]{color:var(--blog-num-on,#1c1c1c)}',
    '[data-blog-link]{background:linear-gradient(currentColor,currentColor) 0 100%/0 1px no-repeat;transition:background-size .7s cubic-bezier(.45,.05,.35,1)}',
    '[data-blog-open] [data-blog-link]{background-size:100% 1px}'
  ].join('\n');

  function injectCSS() {
    if (document.getElementById('nk-blog-css')) return;
    var s = document.createElement('style'); s.id = 'nk-blog-css'; s.textContent = CSS; document.head.appendChild(s);
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function blog(scope, cond) {
    cond = cond || {};
    scope = scope || document;
    // une carte déjà prise en charge (module lancé deux fois) est ignorée
    var items = [].slice.call(scope.querySelectorAll('[data-blog-item]:not([data-blog-ready])'));
    if (!items.length) return null;
    injectCSS();

    var saved = [], offs = [];
    // le survol est préparé partout (sauf mouvement réduit) et ne se déclenche qu'à la souris (pointerType) :
    // ne pas décider sur (hover:hover) au lancement, la largeur et le type d'écran ne basculent pas au même instant
    var canHover = !cond.reduce;

    items.forEach(function (it, idx) {
      it.setAttribute('data-blog-ready', '');
      var card = it.querySelector('[data-blog-card]'),
          panel = it.querySelector('[data-blog-panel]'),
          img = it.querySelector('[data-blog-img]'),
          ex = it.querySelector('[data-blog-excerpt]'),
          go = it.querySelector('[data-blog-go]'),
          link = it.querySelector('[data-blog-link]') || card;

      // numéro d'après la place dans la liste (01, 02, 03), sauf si un texte est déjà tapé
      var num = it.querySelector('[data-blog-roll="num"]');
      if (num && !num.textContent.trim()) { saved.push([num, '']); num.textContent = pad(idx + 1); }

      // lettres doublées : A visible, B cachée juste avant (côté « bas » des lettres)
      var rolls = [].slice.call(it.querySelectorAll('[data-blog-roll]'));
      rolls.forEach(function (el) {
        saved.push([el, el.innerHTML]);
        var t = el.textContent.trim(); el.textContent = '';
        var sr = document.createElement('span'); sr.className = 'nk-vh'; sr.textContent = t; el.appendChild(sr);   // lu par les lecteurs d'écran
        t.split('').forEach(function (c) {
          var w = document.createElement('span'); w.className = 'nk-bw'; w.setAttribute('aria-hidden', 'true');
          var a = document.createElement('span'); a.className = 'nk-a'; a.textContent = c;
          var b = document.createElement('span'); b.className = 'nk-b'; b.textContent = c;
          w.appendChild(a); w.appendChild(b); el.appendChild(w);
        });
      });

      if (!canHover || !panel) return;

      var A = it.querySelectorAll('[data-blog-roll] .nk-a'), B = it.querySelectorAll('[data-blog-roll] .nk-b');
      var vert = rolls[0] && getComputedStyle(rolls[0]).writingMode.indexOf('vertical') === 0;
      var P = vert ? 'xPercent' : 'yPercent', DIR = vert ? 100 : -100;   // vertical : le haut des lettres regarde à droite
      gsap.set(B, (function () { var o = {}; o[P] = -DIR; return o; })());
      var roll = gsap.timeline({ paused: true, onComplete: function () {
        var a = {}, b = {}; a[P] = 0; b[P] = -DIR; gsap.set(A, a); gsap.set(B, b);
      } });
      for (var k = 0; k < A.length; k++) {
        var v = { duration: .65, ease: EASE }; v[P] = (DIR > 0 ? '+=' : '-=') + Math.abs(DIR);
        roll.to([A[k], B[k]], v, k * .04);
      }

      // autoSplit : les lignes sont recalculées si la carte change de largeur ou si la police arrive après coup
      var open = false, lines = [];
      var split = ex ? SplitText.create(ex, { type: 'lines', mask: 'lines', autoSplit: true,
        onSplit: function (self) { gsap.killTweensOf(lines); lines = self.lines; gsap.set(lines, { yPercent: open ? 0 : 105 }); } }) : null;
      if (go) gsap.set(go, { autoAlpha: 0, y: 8 });
      var all = [panel, img, go].filter(Boolean);

      // chaque animation est gardée et arrêtée nommément : killTweensOf ne coupait pas une entrée encore en attente
      // (délai de 0,3 s), qui finissait de monter après une sortie rapide (vidéo de Kevin, 01/12)
      var tw = [], tLeave = null, closed = true;   // closed : volet entièrement refermé (fin de la sortie)
      function stopAll() { tw.forEach(function (t) { t.kill(); }); tw = []; }
      function enter() {
        if (tLeave) { clearTimeout(tLeave); tLeave = null; }
        if (open) return; open = true; it.setAttribute('data-blog-open', '');
        if (!roll.isActive()) roll.restart();
        stopAll();
        if (!closed) {
          // retour pendant la disparition : on repart à l'envers depuis l'état en cours, sans attente
          tw.push(gsap.to(panel, { clipPath: 'inset(0% 0 0% 0)', duration: .5, ease: SOFT }));
          if (img) tw.push(gsap.to(img, { scale: 1.06, duration: 1, ease: SOFT }));
          if (lines.length) tw.push(gsap.to(lines, { yPercent: 0, duration: .5, ease: SOFT, stagger: .04 }));
          if (go) tw.push(gsap.to(go, { autoAlpha: 1, y: 0, duration: .4, ease: SOFT }));
          return;
        }
        closed = false;
        // entrée complète depuis un volet fermé : les lignes partent toujours d'en bas
        lines.forEach(function (l) { gsap.set(l, { yPercent: 105 }); });
        tw.push(gsap.to(panel, { clipPath: 'inset(0% 0 0% 0)', duration: .75, ease: EASE }));
        if (img) tw.push(gsap.to(img, { scale: 1.06, duration: 1.2, ease: SOFT }));
        if (lines.length) tw.push(gsap.to(lines, { yPercent: 0, duration: .7, ease: SOFT, stagger: .06, delay: .3 }));
        if (go) { gsap.set(go, { autoAlpha: 0, y: 8 }); tw.push(gsap.to(go, { autoAlpha: 1, y: 0, duration: .5, ease: SOFT, delay: .55 })); }
      }
      function leave() {
        if (!open) return; open = false; it.removeAttribute('data-blog-open');
        stopAll();
        // lignes déjà montées : elles sortent par le haut ; lignes encore en dessous (sortie rapide) : elles redescendent
        var up = lines.filter(function (l) { return gsap.getProperty(l, 'yPercent') < 50; }),
            down = lines.filter(function (l) { return gsap.getProperty(l, 'yPercent') >= 50; });
        if (down.length) tw.push(gsap.to(down, { yPercent: 105, duration: .25, ease: 'power2.in' }));
        if (up.length) tw.push(gsap.to(up, { yPercent: -105, duration: .35, ease: 'power2.in', stagger: .03,
          onComplete: function () { if (!open) gsap.set(up, { yPercent: 105 }); } }));
        if (go) tw.push(gsap.to(go, { autoAlpha: 0, y: -6, duration: .3, ease: 'power2.in' }));
        // le volet repart vers le haut : son bas remonte
        tw.push(gsap.to(panel, { clipPath: 'inset(0% 0 100% 0)', duration: .7, ease: EASE, delay: .15,
          onComplete: function () { if (!open) { gsap.set(panel, { clipPath: 'inset(100% 0 0% 0)' }); closed = true; } } }));
        if (img) tw.push(gsap.to(img, { scale: 1, duration: 1.2, ease: SOFT }));
      }
      // sortie différée de 0,12 s : passer de la photo au titre (ou l'inverse) ne referme pas le volet
      function leaveSoon() { if (tLeave) clearTimeout(tLeave); tLeave = setTimeout(function () { tLeave = null; leave(); }, 120); }
      function pe(e) { if (e.pointerType === 'mouse') enter(); }
      function pl(e) { if (e.pointerType === 'mouse') leaveSoon(); }
      function fi() { if (link.matches(':focus-visible')) enter(); }
      // zones de survol : la photo et le titre de l'article (Kevin, 01/12), pas la colonne numéro / catégorie
      var zones = [card, link].filter(function (z, i, arr) { return z && arr.indexOf(z) === i; });
      zones.forEach(function (z) { z.addEventListener('pointerenter', pe); z.addEventListener('pointerleave', pl); });
      link.addEventListener('focus', fi);
      link.addEventListener('blur', leave);

      offs.push(function () {
        zones.forEach(function (z) { z.removeEventListener('pointerenter', pe); z.removeEventListener('pointerleave', pl); });
        if (tLeave) clearTimeout(tLeave); stopAll();
        link.removeEventListener('focus', fi); link.removeEventListener('blur', leave);
        roll.kill(); gsap.killTweensOf(all); gsap.killTweensOf(lines); gsap.killTweensOf(A); gsap.killTweensOf(B);
        if (split) split.revert();
        gsap.set(all, { clearProps: 'all' });
        it.removeAttribute('data-blog-open');
      });
    });

    return function cleanup() {
      offs.forEach(function (f) { f(); });
      for (var k = saved.length - 1; k >= 0; k--) saved[k][0].innerHTML = saved[k][1];
      items.forEach(function (it) { it.removeAttribute('data-blog-ready'); });
    };
  }

  window.NKBlog = blog;

  /* ---------- démarrage autonome ; relance si le réglage « mouvement réduit » change ---------- */
  function boot() {
    if (!document.querySelector('[data-blog-item]') || !window.gsap) return;
    if (window.SplitText && gsap.registerPlugin) gsap.registerPlugin(SplitText);
    var go = function () {
      gsap.matchMedia().add({ reduce: '(prefers-reduced-motion: reduce)', all: '(min-width: 0px)' }, function (ctx) {
        var c = blog(document, { reduce: ctx.conditions.reduce });
        return function () { if (typeof c === 'function') c(); };
      });
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(go); else go();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
