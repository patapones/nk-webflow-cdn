/*!
 * Blog v1.12.0 · cartes « Comprendre avant de choisir » (L'Art du Regard, accueil) · module NK Studio créa
 * Montage : 13-webflow/blog-montage.md · fiche : 13-webflow/demo-blog/FICHE-WEBFLOW-BLOG.md · animation validée par Kevin le 07/11/2026
 *
 * Ciblage par attributs data-blog-* uniquement (aucune classe). Au survol d'une carte (souris) ou au focus clavier :
 *  - le volet monte sur la photo, l'extrait apparaît en fondu ligne par ligne, la photo zoome légèrement ;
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
 * v1.3.0 (01/12, Kevin) : l'extrait apparaît en FONDU ligne par ligne (plus de montée derrière un cache) ;
 * le volet est à 50 % d'opacité (Style panel).
 * v1.4.0 (01/12, Kevin : « trop saccadé, trop mécanique ») : une seule respiration : volet qui monte en ralentissant
 * (expo.out, plus d'accélération puis freinage), lignes en fondu + léger glissement (0,35 em) qui démarrent pendant
 * la montée du volet et se chevauchent (sine.out, 0,95 s, 0,07 s d'écart), « Poursuivre la lecture » dans la même
 * cascade ; sortie plus douce.
 * v1.5.0 (01/12, Kevin : « le texte tremble ») : lignes en fondu pur (le glissement de 0,35 em faisait vibrer le
 * texte au sous-pixel) ; « Poursuivre la lecture » apparaît lettre par lettre en roulant dans sa fenêtre, comme la
 * catégorie verticale ; volet à 70 % (Style panel).
 * v1.6.0 (01/12, Kevin) : « Poursuivre la lecture » revient au fondu d'avant (plus de roulement) ; les lignes de
 * l'extrait arrivent en fondu une par une, tranquillement (1,1 s chacune, 0,22 s d'écart).
 * v1.7.0 (01/12, Kevin, réf. Codrops « ThumbHoverSVGFilter », sans la déformation de l'image) : le volet est un
 * bloc qui GLISSE depuis le bas de la carte (translate 100 % → 0, 0,7 s, power2.out) avec son contenu ; à la sortie
 * il redescend par le même chemin (0,7 s, power2.in = la même courbe jouée à l'envers). Plus de découpe (clip-path).
 * v1.8.0 (01/12, Kevin : « pas le même timing ») : copie fidèle de la timeline de la démo Codrops (mesurée image par
 * image) : une seule timeline (défauts 0,7 s, power2.out) jouée à l'entrée et rejouée à l'envers à la sortie :
 * volet 100 % → 0 ; à 0 s l'extrait monte de 100 px en fondu, à 0,1 s le lien fait de même ; photo 1 → 1,06.
 * L'extrait bouge d'un bloc (plus de découpage en lignes). Retour pendant la sortie : la timeline repart en avant.
 * v1.9.0 (01/12, Kevin) : « Poursuivre la lecture » part 0,3 s après l'extrait ; une fois le volet entièrement monté,
 * la photo se floute doucement derrière lui (4 px, 0,9 s) ; le flou s'efface dès la sortie, pendant que le volet redescend.
 * v1.10.0 (01/12, Kevin : « trop tard ») : le flou démarre avec le volet et progresse en douceur pendant toute la
 * montée, puis continue un peu une fois le volet en place (0 → 2,5 px en 1,4 s, sine.inOut ; 4 px jugé trop fort).
 * v1.11.0 (01/12, Kevin : sortie « plus rapide ») : sortie directe : volet et textes redescendent ensemble tout de suite
 * (0,5 s, power2.in ; textes 0,35 s), le flou s'efface en 0,3 s, délai avant la sortie ramené à 0,08 s ; une nouvelle
 * entrée repart de la position atteinte (timeline recalculée), sans saut.
 * v1.12.0 (01/12, Kevin : numéros visibles dans le Designer pour Valérie) : le numéro est affiché par un compteur CSS
 * (::before de [data-blog-roll="num"], réglé dans le Style panel) ; une fois le module lancé, il écrit le vrai texte
 * (pour le roulement des lettres) et masque ce ::before, sans doublon.
 * Dépendances : GSAP (SplitText n'est plus nécessaire pour ce module).
 */
(function () {
  'use strict';

  var EASE = 'power3.inOut', SOFT = 'power2.out';

  var CSS = [
    ':where([data-blog-card]){position:relative;display:block;overflow:hidden}',
    '[data-blog-img]{transform-origin:50% 50%}',
    /* numéro du Designer (compteur CSS) remplacé par le texte écrit par le module */
    '[data-blog-ready] [data-blog-roll="num"]::before{content:none!important}',
    /* volet fermé par défaut ; il n'existe que sur un écran avec souris */
    '[data-blog-panel]{position:absolute;inset:0;transform:translate3d(0,100%,0)}',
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

      // timeline unique, copie de la démo Codrops « ThumbHoverSVGFilter » (sans le filtre de l'image) :
      // jouée à l'entrée, rejouée à l'envers à la sortie ; un retour pendant la sortie la fait simplement repartir en avant
      var open = false, tLeave = null;
      gsap.set(panel, { y: 0, yPercent: 100, clipPath: 'none' });
      var texts = [ex, go].filter(Boolean);
      gsap.set(texts, { y: 100, opacity: 0 });
      // flou progressif de la photo, du début de la montée jusqu'un peu après (hors timeline : il ne retarde pas la sortie)
      var blur = null, outs = [];
      if (img) gsap.set(img, { filter: 'blur(0px)' });
      function blurIn() { if (!open || !img) return; if (blur) blur.kill(); blur = gsap.to(img, { filter: 'blur(2.5px)', duration: 1.4, ease: 'sine.inOut' }); }
      function blurOut() { if (!img) return; if (blur) blur.kill(); blur = gsap.to(img, { filter: 'blur(0px)', duration: .3, ease: 'power1.out' }); }
      var tl = gsap.timeline({ paused: true, defaults: { duration: .7, ease: 'power2' } })
        .to(panel, { yPercent: 0 }, 0);
      if (ex) tl.to(ex, { y: 0, opacity: 1 }, 0);
      if (go) tl.to(go, { y: 0, opacity: 1 }, .3);   // le lien part en décalage net avec l'extrait
      if (img) tl.to(img, { scale: 1.06 }, 0);
      var all = [panel, img].concat(texts).filter(Boolean);

      function enter() {
        if (tLeave) { clearTimeout(tLeave); tLeave = null; }
        if (open) return; open = true; it.setAttribute('data-blog-open', '');
        if (!roll.isActive()) roll.restart();
        blurIn();   // le flou part avec le volet et le dépasse un peu
        outs.forEach(function (t) { t.kill(); }); outs = [];
        tl.invalidate().restart();   // repart de la position atteinte (départs recalculés), sans saut
      }
      function leave() {
        if (!open) return; open = false; it.removeAttribute('data-blog-open');
        blurOut();
        // sortie directe et rapide : tout redescend ensemble, tout de suite
        tl.pause();
        outs = [gsap.to(panel, { yPercent: 100, duration: .5, ease: 'power2.in' })];
        if (texts.length) outs.push(gsap.to(texts, { y: 100, opacity: 0, duration: .35, ease: 'power2.in' }));
        if (img) outs.push(gsap.to(img, { scale: 1, duration: .5, ease: 'power2.inOut' }));
      }
      // sortie différée de 0,08 s : passer de la photo au titre (ou l'inverse) ne referme pas le volet
      function leaveSoon() { if (tLeave) clearTimeout(tLeave); tLeave = setTimeout(function () { tLeave = null; leave(); }, 80); }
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
        if (tLeave) clearTimeout(tLeave); tl.kill(); if (blur) blur.kill(); outs.forEach(function (t) { t.kill(); });
        link.removeEventListener('focus', fi); link.removeEventListener('blur', leave);
        roll.kill(); gsap.killTweensOf(all); gsap.killTweensOf(A); gsap.killTweensOf(B);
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
