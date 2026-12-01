/*!
 * Avis v1.9.0 · avis en diapositives avec barres de progression (L'Art du Regard, accueil) · module NK Studio créa
 * Montage : 13-webflow/avis-montage.md
 *
 * Ciblage par attributs uniquement (aucune classe) :
 *   [data-avis]            racine (data-avis-duration = secondes par avis, 9 par défaut)
 *   [data-avis-list]       liste CMS des avis (empilés dans la même case par Webflow)
 *   [data-avis-item]       élément de la liste ; [data-avis-quote] = citation, figcaption = mention
 *   [data-avis-bar]        bouton de barre, un par avis (2e liste CMS, mêmes filtre et tri)
 * Le Designer montre l'état de départ par ses propres styles (1er avis visible, 1re barre foncée).
 *
 * Historique (retours de Kevin du 30/11) :
 *  - v1.0.0 fondu ligne par ligne en 4 temps (saccadé) → v1.1.0 fondu enchaîné (clignote) → v1.2.0 balayage (brille)
 *    → v1.3.0 glisse.
 *  - v1.4.0 : TEXTE = chaque ligne derrière son cache (SplitText mask « lines ») ; les lignes de l'ancien avis
 *    montent et sortent par le haut, de haut en bas (stagger), celles du nouveau montent du bas, de haut en bas,
 *    en commençant avant la fin de la sortie (aucun vide) ; la mention suit comme une ligne de plus.
 *    BARRES façon « stories » : barres des avis précédents pleines, barre en cours qui se remplit de 0 à 100 %,
 *    barres suivantes vides ; un trait qu'on vide sort toujours par la droite (son bord gauche rejoint le droit),
 *    un trait qu'on remplit part toujours de la gauche ; retour au 1er avis = les traits pleins sortent à droite.
 *  - v1.5.0 (Kevin) : les lignes apparaissent et disparaissent aussi en fondu, pendant leur montée derrière le cache.
 *  - v1.6.0 (vidéo de Kevin) : fin des barres « stories ». Seule la barre de l'avis affiché est active. Au clic
 *    sur un autre avis, la barre en cours finit de se remplir (vite) jusqu'à 100 %, puis son trait sort par la droite ;
 *    seulement alors la barre choisie part de 0. En passage automatique, le trait plein sort à droite pendant que
 *    la suivante démarre. Les autres barres restent grises.
 *  - v1.7.0 (essai demandé par Kevin) : texte LETTRE PAR LETTRE, toujours derrière le cache de chaque ligne et en
 *    fondu : les lettres d'une ligne partent l'une après l'autre (de gauche à droite), chaque ligne commence un peu
 *    après celle du dessus ; le nouvel avis arrive de la même façon. Ancienne animation par lignes : ?avis-texte=lignes
 *    dans l'adresse (comparaison) ou data-avis-text="lignes" sur la racine.
 *  - v1.8.0 (Kevin : « trop lent ») : lettre par lettre resserré, ≈ 1,2 s au lieu de 1,8 ; réglage de vitesse
 *    data-avis-speed sur la racine ou ?avis-vitesse=1.3 dans l'adresse (1 = normal, plus grand = plus rapide).
 *  - 01/12 : Kevin choisit ligne par ligne (data-avis-text="lignes" sur la racine).
 *  - v1.9.0 (Kevin) : glisser aussi à la souris (curseur main) et balayage à deux doigts au pavé tactile.
 *
 * Le module : clic sur une barre = cet avis ; glisser (doigt, souris, pavé tactile) = suivant / précédent ; pause : souris sur la
 * citation, clavier dans le bloc, bloc à moins de moitié à l'écran, onglet caché ; mouvement réduit : pas de
 * passage automatique, changements instantanés ; accessibilité : barres = boutons nommés (« Afficher l'avis 2 sur 3 »),
 * aria-current sur la barre en cours, avis cachés aria-hidden + inert, annonce seulement après une action.
 * Dépendances : GSAP + SplitText (réglages GSAP du site). Sans SplitText : fondu simple.
 */
(function () {
  'use strict';

  var CSS = [
    /* traits des barres : deux propriétés animées par le module ; :where() = priorité nulle */
    ':where([data-avis-bar]){--avis-progress:0;--avis-start:0}',
    '[data-avis-list]{touch-action:pan-y;cursor:grab}',
    '[data-avis-list][data-avis-dragging]{cursor:grabbing;user-select:none}'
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

    var cur = 0, timer = null, swap = null, pending = null, alive = true;
    var hover = false, kbd = false, visible = false, hidden = document.hidden;
    var splits = [], LINES = [], CHARS = [];
    var URLTX = null;
    try { URLTX = new URLSearchParams(location.search).get('avis-texte'); } catch (e) {}
    var MODE = (URLTX || root.getAttribute('data-avis-text') || 'lettres').toLowerCase();
    var URLSP = null;
    try { URLSP = parseFloat(new URLSearchParams(location.search).get('avis-vitesse')); } catch (e) {}
    var SPEED = URLSP > 0 ? URLSP : (parseFloat(root.getAttribute('data-avis-speed')) || 1);
    var TX = IT.map(function (it) {                     // citation + mention de chaque avis
      return [it.querySelector('[data-avis-quote]'), it.querySelector('figcaption')].filter(Boolean);
    });

    // couleur « barre au repos » = celle d'un élément qui n'est pas le premier (Webflow : 20 % de la couleur titre)
    var rest = BI.length > 1 ? getComputedStyle(BI[1]).color : 'rgba(50, 50, 50, 0.2)';

    /* ---------- état ---------- */
    function aria(i) {
      IT.forEach(function (it, k) {
        if (k !== i) { it.setAttribute('aria-hidden', 'true'); it.inert = true; }
        else { it.removeAttribute('aria-hidden'); it.inert = false; }
      });
      BT.forEach(function (b, k) {
        if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
      });
    }

    function lines(k) { return (LINES[k] && LINES[k].length) ? LINES[k] : TX[k]; }

    /* ---------- barres : une seule active, celle de l'avis affiché ---------- */
    var FINISH = 0.6;                                      // fin de remplissage rapide après un clic (s, pour une barre vide)
    function val(b, p) { return parseFloat(gsap.getProperty(b, p)) || 0; }

    // la barre quittée finit de se remplir jusqu'à 100 %, puis son trait sort par la droite
    // (son bord gauche rejoint le bord droit) ; renvoie le temps qu'il lui faut pour arriver à 100 %
    function leave(k) {
      var b = BT[k]; if (!b) return 0;
      gsap.killTweensOf(b);
      var left = 1 - val(b, '--avis-progress'), t = left > 0.001 ? Math.max(0.25, FINISH * left) : 0;
      gsap.timeline()
        .to(b, { '--avis-progress': 1, duration: t, ease: 'power1.in' }, 0)
        .to(b, { '--avis-start': 1, duration: 0.6, ease: 'power2.inOut' }, t)
        .set(b, { '--avis-progress': 0, '--avis-start': 0 });
      return t;
    }

    // barre de l'avis affiché : 0 → 100 % pendant la durée, après le délai éventuel (fin de la barre quittée)
    function startTimer(delay) {
      if (timer) timer.kill();
      timer = null;
      var b = BT[cur]; if (!b) return;
      gsap.killTweensOf(b);
      gsap.set(b, { '--avis-start': 0, '--avis-progress': 0 });
      if (reduce || n < 2) { gsap.set(b, { '--avis-progress': 1 }); return; }
      timer = gsap.timeline({ paused: true, onComplete: function () { go((cur + 1) % n, false); } })
        .to(b, { '--avis-progress': 1, duration: D, ease: 'none' }, delay || 0);
      sync();
    }

    function sync() {
      if (!timer) return;
      if (hover || kbd || !visible || hidden) timer.pause(); else timer.play();
    }

    /* ---------- changement d'avis : lignes derrière leur cache, de haut en bas ---------- */
    function go(i, user) {
      if (!alive || i === cur || i < 0 || i >= n) return;
      var prev = cur; cur = i;
      list.setAttribute('aria-live', user ? 'polite' : 'off');
      aria(i);
      if (timer) { timer.kill(); timer = null; }
      if (swap) { swap.kill(); swap = null; }
      if (pending) pending();
      var a = IT[prev], b = IT[i];
      if (reduce) {
        gsap.set(a, { autoAlpha: 0 }); gsap.set(b, { autoAlpha: 1 });
        BT.forEach(function (bb, k) { gsap.killTweensOf(bb); gsap.set(bb, { '--avis-start': 0, '--avis-progress': k === i ? 1 : 0 }); });
        return;
      }
      var wait = leave(prev);
      var LA = lines(prev), LB = lines(i), split = !!(LINES[prev] && LINES[i]);
      pending = function () {
        gsap.set(a, { autoAlpha: 0 }); gsap.set(b, { autoAlpha: 1 });
        gsap.set(LA.concat(LB), { yPercent: 0, opacity: 1 });
        if (CHARS[prev]) gsap.set([].concat.apply([], CHARS[prev]), { yPercent: 0, opacity: 1 });
        if (CHARS[i]) gsap.set([].concat.apply([], CHARS[i]), { yPercent: 0, opacity: 1 });
        pending = null;
      };
      var done = function () { swap = null; if (pending) pending(); };
      if (split && MODE !== 'lignes' && CHARS[prev] && CHARS[i]) {
        // lettre par lettre : dans chaque ligne, les lettres partent / arrivent de gauche à droite (étalées sur une
        // durée fixe, quelle que soit la longueur de la ligne) ; chaque ligne démarre 0,07 s après celle du dessus ;
        // le nouvel avis commence pendant la sortie : ses premières lettres arrivent là où les anciennes sont parties
        swap = gsap.timeline({ onComplete: done });
        CHARS[prev].forEach(function (cs, j) {
          swap.to(cs, { yPercent: -100, opacity: 0, duration: 0.35, ease: 'power2.in', stagger: { amount: 0.3 } }, j * 0.07);
        });
        var CB = [].concat.apply([], CHARS[i]);
        swap.set(CB, { yPercent: 100, opacity: 0 }, 0).set(b, { autoAlpha: 1 }, 0);
        CHARS[i].forEach(function (cs, j) {
          swap.to(cs, { yPercent: 0, opacity: 1, duration: 0.5, ease: 'power3.out', stagger: { amount: 0.35 } }, 0.32 + j * 0.07);
        });
        swap.timeScale(SPEED);
      } else if (split) {
        // sortie : power3.in (part doucement, finit vite) ; entrée : power3.out (arrive vite, se pose doucement) ;
        // l'entrée commence avant la fin de la sortie : la vitesse se transmet d'une ligne à l'autre, sans arrêt
        swap = gsap.timeline({ onComplete: done })
          .to(LA, { yPercent: -105, opacity: 0, duration: 0.65, ease: 'power3.in', stagger: 0.06 }, 0)
          .set(LB, { yPercent: 105, opacity: 0 }, 0)
          .set(b, { autoAlpha: 1 }, 0)
          .to(LB, { yPercent: 0, duration: 1, ease: 'power3.out', stagger: 0.08 }, 0.5)
          .to(LB, { opacity: 1, duration: 0.9, ease: 'power1.out', stagger: 0.08 }, 0.5);
      } else {
        swap = gsap.timeline({ onComplete: done })
          .to(a, { autoAlpha: 0, duration: 0.5, ease: 'power2.in' }, 0)
          .fromTo(b, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8, ease: 'power2.out', immediateRender: false }, 0.3);
      }
      startTimer(wait);
    }

    /* ---------- démarrage, une fois les polices chargées (découpe en lignes) ---------- */
    function start() {
      if (!alive) return;
      if (window.SplitText) {
        TX.forEach(function (els, k) {
          var parts = [];
          els.forEach(function (el, j) {
            splits.push(SplitText.create(el, {
              type: MODE === 'lignes' ? 'lines' : 'lines,words,chars', mask: 'lines', autoSplit: true,
              onSplit: function (self) {
                parts[j] = self.lines;
                LINES[k] = [].concat.apply([], parts.filter(Boolean));
                // lettres rangées par ligne (citation puis mention)
                CHARS[k] = MODE === 'lignes' ? null : LINES[k].map(function (ln) {
                  return [].slice.call(ln.querySelectorAll('.nk-ch'));
                });
              },
              charsClass: 'nk-ch'
            }));
          });
        });
      }
      // état de départ (remplace les styles d'aperçu du Designer)
      IT.forEach(function (it, k) { gsap.set(it, { autoAlpha: k === 0 ? 1 : 0 }); });
      BI.forEach(function (li) { li.style.color = rest; });
      BT.forEach(function (b, k) {
        if (b.tagName === 'BUTTON') b.type = 'button';
        b.setAttribute('aria-label', 'Afficher l’avis ' + (k + 1) + ' sur ' + n);
        gsap.set(b, { '--avis-progress': 0, '--avis-start': 0 });
        on(b, 'click', function () { go(k, true); });
      });
      list.setAttribute('aria-live', 'off');
      aria(0);

      // glisser sur la citation (doigt ou souris) : suivant / précédent
      var x0 = null, y0 = null, pid = null;
      function swipe(dx, dy) {
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) go((cur + (dx < 0 ? 1 : n - 1)) % n, true);
      }
      on(list, 'pointerdown', function (e) {
        if (e.pointerType === 'mouse') {
          if (e.button !== 0) return;
          e.preventDefault();                        // pas de sélection de texte ni de glisser d'image
          list.setAttribute('data-avis-dragging', '');
          try { list.setPointerCapture(e.pointerId); } catch (err) {}
        }
        x0 = e.clientX; y0 = e.clientY; pid = e.pointerId;
      });
      on(list, 'pointerup', function (e) {
        if (x0 === null || e.pointerId !== pid) return;
        var dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
        list.removeAttribute('data-avis-dragging');
        swipe(dx, dy);
      });
      on(list, 'pointercancel', function () { x0 = null; list.removeAttribute('data-avis-dragging'); });
      on(list, 'dragstart', function (e) { e.preventDefault(); });

      // pavé tactile : balayage horizontal à deux doigts (un seul changement par geste, inertie comprise)
      var wx = 0, wlock = false, wend = null;
      on(list, 'wheel', function (e) {
        if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;   // défilement vertical : on laisse la page
        e.preventDefault();                                     // pas de « page précédente » du navigateur
        clearTimeout(wend);
        wend = setTimeout(function () { wx = 0; wlock = false; }, 220);
        if (wlock) return;
        wx += e.deltaX;
        if (Math.abs(wx) > 60) { wlock = true; go((cur + (wx > 0 ? 1 : n - 1)) % n, true); }
      }, { passive: false });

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

    /* ---------- nettoyage complet (changement du réglage de mouvement, changement de page) ---------- */
    return function cleanup() {
      alive = false;
      ac.abort();
      if (io) io.disconnect();
      [timer, swap].forEach(function (t) { if (t) t.kill(); });
      gsap.killTweensOf(IT.concat(BT, [].concat.apply([], LINES), [].concat.apply([], CHARS.map(function (c) { return c ? [].concat.apply([], c) : []; }))));
      splits.forEach(function (s) { s.revert(); });
      gsap.set(IT, { clearProps: 'all' });
      IT.forEach(function (it) { it.removeAttribute('aria-hidden'); it.inert = false; });
      BT.forEach(function (b) {
        b.removeAttribute('aria-current');
        b.style.removeProperty('--avis-progress'); b.style.removeProperty('--avis-start');
      });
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
