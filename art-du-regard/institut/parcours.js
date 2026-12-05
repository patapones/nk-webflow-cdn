/*!
 * InstitutParcours v1.2.1 (05/12/2026) · section « Mon parcours » de /l-institut (L'Art du Regard) · module NK Studio créa
 * Montage : ArtDuRegard/13-webflow/l-institut-page-montage.md
 *
 * Un seul écran (100svh) ; le cadre ne bouge jamais (fond, nom, Précédent / Suivant, Faire défiler, index) ;
 * seul le contenu du chapitre se renouvelle sur place (décision de Kevin, 05/12) :
 *  - photo : la nouvelle se dévoile par-dessus l'ancienne (de bas en haut, de haut en bas en arrière) et se pose (1.06 → 1) ;
 *  - titre / citation : lignes en masque (l'ancien monte et sort, le nouveau arrive par en dessous) ;
 *  - texte : fondu montant ; repère « Chapitre 0X » : fondu ; index : le grand numéro glisse, les traits suivent.
 * Passage automatique comme les Étapes (Kevin) : minuteur = filet du repère « Chapitre 0X » (rail gris qui se remplit de noir ; filets de l'index entiers),
 * pause au survol du texte, au focus clavier, quand la section est à moins de moitié à l'écran ou l'onglet caché.
 * Démarrage au premier passage à l'écran (dévoilement du chapitre 1). Glisser au doigt = chapitre suivant / précédent.
 * Mouvement réduit : pas de passage automatique, changements sans animation.
 *
 * v1.2.1 : « Chapitre » plus doublé pendant le passage.
 * v1.2.0 : repère « Chapitre 0X —— nom » toujours visible ; seuls le numéro et le nom changent, en roulement (Kevin).
 * v1.1.0 : minuteur = filet du repère « Chapitre 0X » en bas à gauche (rail gris rempli de noir), demande de Kevin.
 * v1.0.2 : filets de l'index toujours entiers (plus de trait-minuteur qui se vide et se redessine), demande de Kevin.
 * v1.0.1 : retour à la ligne des titres conservé (converti en <br> avant SplitText).
 *
 * Attributs : [data-parcours] racine (data-parcours-duration = secondes par chapitre, 10 par défaut)
 *  [data-parcours-chapter] ×5 (titre .parcours__title ou citation .parcours__quote, texte .parcours__text,
 *  photo .parcours__media > img, repère .parcours__marker) ; [data-parcours-prev] / [data-parcours-next] ;
 *  [data-parcours-index] > [data-parcours-num] ×5 + [data-parcours-line="before|after"].
 */
(function () {
  'use strict';
  function boot() {
    var root = document.querySelector('[data-parcours]');
    if (!root || !window.gsap || root.__parcours) return;
    root.__parcours = true;
    var gsap = window.gsap;
    var chapters = [].slice.call(root.querySelectorAll('[data-parcours-chapter]'));
    var N = chapters.length; if (N < 2) return;
    var idx = root.querySelector('[data-parcours-index]');
    var nums = idx ? [].slice.call(idx.querySelectorAll('[data-parcours-num]')) : [];
    var lineB = idx && idx.querySelector('[data-parcours-line="before"]');
    var lineA = idx && idx.querySelector('[data-parcours-line="after"]');
    var btnPrev = root.querySelector('[data-parcours-prev]'), btnNext = root.querySelector('[data-parcours-next]');
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var MOBILE = matchMedia('(max-width: 479px)');
    var DUR = parseFloat(root.getAttribute('data-parcours-duration')) || 10;
    var EASE = 'power3.inOut';
    var cur = 0, busy = null, started = false;

    function q(c, s) { return c.querySelector(s); }
    function rem() { return parseFloat(getComputedStyle(document.documentElement).fontSize) || 16; }
    var parts = chapters.map(function (c) {
      var head = q(c, '.parcours__title') || q(c, '.parcours__quote');
      var split = null;
      // retour à la ligne saisi dans Webflow (« \n ») → vrai saut de ligne, sinon SplitText le perd
      if (head && head.textContent.indexOf('\n') > -1 && !head.querySelector('br')) {
        var t = head.textContent.split('\n'); head.textContent = '';
        t.forEach(function (s, k) { if (k) head.appendChild(document.createElement('br')); head.appendChild(document.createTextNode(s)); });
      }
      if (head && window.SplitText && !reduce) {
        try { split = new window.SplitText(head, { type: 'lines', mask: 'lines', linesClass: 'parcours__line' }); } catch (e) { split = null; }
      }
      return { el: c, head: head, lines: split ? split.lines : (head ? [head] : []), text: q(c, '.parcours__text'),
        media: q(c, '.parcours__media'), img: q(c, '.parcours__media img'), marker: q(c, '.parcours__marker') };
    });

    /* ---------- repère « Chapitre 0X —— nom » : « Chapitre » et filet fixes, numéro et nom en roulement (Kevin, 05/12) ---------- */
    function roll(txt) {
      var m = document.createElement('span'), i = document.createElement('span');
      m.style.cssText = 'display:inline-block;overflow:hidden;vertical-align:bottom;padding-top:.15em;margin-top:-.15em';
      i.style.cssText = 'display:inline-block'; i.textContent = txt; m.appendChild(i); return { mask: m, inner: i };
    }
    parts.forEach(function (pt) {
      pt.rolls = []; pt.fixed = [];
      if (!pt.marker) return;
      [].slice.call(pt.marker.querySelectorAll('.parcours__marker-text')).forEach(function (t) {
        var txt = t.textContent, mm = txt.match(/^(\D*?)(\d+)\s*$/), r;
        t.textContent = '';
        if (mm) { if (mm[1]) { var f = document.createElement('span'); f.textContent = mm[1]; f.style.whiteSpace = 'pre'; t.appendChild(f); pt.fixed.push(f); } r = roll(mm[2]); }
        else r = roll(txt);
        t.appendChild(r.mask); pt.rolls.push(r.inner);
      });
    });

    /* ---------- état de départ ---------- */
    chapters.forEach(function (c, i) {
      c.classList.remove('is-preview');
      gsap.set(c, { autoAlpha: i === 0 ? 1 : 0, zIndex: i === 0 ? 2 : 1 });
      c.setAttribute('aria-hidden', i === 0 ? 'false' : 'true');
      if (i) c.setAttribute('inert', ''); else c.removeAttribute('inert');
    });
    if (btnPrev) btnPrev.setAttribute('type', 'button');
    if (btnNext) btnNext.setAttribute('type', 'button');

    /* ---------- index : grand numéro en cours, passés au-dessus, à venir dessous, traits autour ---------- */
    function metrics() {
      var r = rem() / 16, m = MOBILE.matches;
      var big = nums[0] ? parseFloat(getComputedStyle(nums[0]).fontSize) : 40 * r;
      return { pitch: (m ? 22 : 36) * r, small: 8 * r, gapS: (m ? 12 : 28) * r, gapB: (m ? 12 : 29) * r, bigH: big * 0.65,
        big: big, scale: (12 * r) / big, lineLong: 98 * r, lineShort: (m ? 50 : 98) * r };
    }
    var C_ON = parts[0].head ? getComputedStyle(parts[0].head).color : '#323232';
    var C_OFF = nums[1] ? getComputedStyle(nums[1]).color : '#6e6e6e';
    function layout(i, animate) {
      if (!idx) return;
      var k = metrics(), y = 0, pos = [], lb = null, la = null;
      var both = i > 0 && i < N - 1, L = both ? k.lineShort : k.lineLong;
      for (var j = 0; j < N; j++) {
        if (j < i) { pos[j] = { c: y + k.small / 2, s: k.scale }; y += (j === i - 1) ? k.small + k.gapS : k.pitch; }
        if (j === i) {
          if (i > 0) { lb = y; y += L + k.gapB; }
          pos[j] = { c: y + k.bigH / 2, s: 1 }; y += k.bigH + k.gapB;
          if (i < N - 1) { la = y; y += L + k.gapS; }
        }
        if (j > i) { pos[j] = { c: y + k.small / 2, s: k.scale }; y += (j < N - 1) ? k.pitch : k.small; }
      }
      var off = -y / 2, d = animate && !reduce ? 0.9 : 0;
      nums.forEach(function (n, j) {
        gsap.to(n, { y: off + pos[j].c - k.big / 2, scale: pos[j].s, color: j === i ? C_ON : C_OFF, duration: d, ease: EASE, overwrite: 'auto' });
        n.classList.toggle('is-current', j === i);
      });
      if (lineB) gsap.to(lineB, { y: off + (lb === null ? 0 : lb), height: L, autoAlpha: lb === null ? 0 : 1, duration: d, ease: EASE, overwrite: 'auto' });
      if (lineA) gsap.to(lineA, { y: off + (la === null ? 0 : la), height: L, autoAlpha: la === null ? 0 : 1, duration: d, ease: EASE, overwrite: 'auto' });
      gsap.to(idx, { autoAlpha: 1, duration: d ? 0.4 : 0 });
    }

    /* ---------- minuteur (trait sous le numéro en cours qui se dessine) ---------- */
    var timer = null, paused = { hover: false, focus: false, view: true, tab: false };
    function isPaused() { return paused.hover || paused.focus || paused.view || paused.tab; }
    function rail(i) { return parts[i] && parts[i].marker ? parts[i].marker.querySelector('.parcours__marker-line') : null; }
    function startTimer() {
      if (timer) timer.kill(); timer = null;
      var r = rail(cur);
      if (reduce || !started) { if (r) gsap.set(r, { backgroundSize: '0% 100%' }); return; }
      // minuteur = filet du repère « Chapitre 0X » : rail gris qui se remplit de noir (Kevin, 05/12) ; filets de l'index entiers
      timer = gsap.timeline({ paused: isPaused(), onComplete: function () { go(cur + 1, 1, true); } });
      if (r) timer.fromTo(r, { backgroundSize: '0% 100%' }, { backgroundSize: '100% 100%', duration: DUR, ease: 'none' });
      else timer.to({}, { duration: DUR });
    }
    function syncTimer() { if (timer) { if (isPaused()) timer.pause(); else timer.resume(); } }

    /* ---------- passage d'un chapitre à l'autre ---------- */
    function go(n, dir, auto) {
      n = (n + N) % N; if (n === cur) return;
      if (busy) busy.progress(1);
      var a = parts[cur], b = parts[n]; dir = dir || (n > cur ? 1 : -1);
      cur = n;
      b.el.removeAttribute('inert'); b.el.setAttribute('aria-hidden', 'false');
      a.el.setAttribute('inert', ''); a.el.setAttribute('aria-hidden', 'true');
      layout(n, true);
      if (reduce) {
        gsap.set(a.el, { autoAlpha: 0, zIndex: 1 }); gsap.set(b.el, { autoAlpha: 1, zIndex: 2 });
        startTimer(); return;
      }
      if (timer) timer.kill(); timer = null;
      var from = dir > 0 ? 'inset(100% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)';
      var tl = busy = gsap.timeline({ defaults: { overwrite: 'auto' }, onComplete: function () {
        gsap.set(a.el, { autoAlpha: 0, zIndex: 1 });
        gsap.set([a.lines, a.text, a.media, a.img].filter(Boolean), { clearProps: 'all' }); gsap.set(a.rolls, { yPercent: 0 }); gsap.set(b.fixed, { autoAlpha: 1 });
        gsap.set([b.media, b.img].filter(Boolean), { clearProps: 'clipPath,transform,scale' });
        busy = null; startTimer();
      } });
      gsap.set(a.el, { zIndex: 1 }); gsap.set(b.el, { autoAlpha: 1, zIndex: 2 });
      // le texte du chapitre suivant reste caché jusqu'à son entrée ; la photo le recouvre par le masque
      gsap.set(b.lines, { yPercent: 100 * dir }); if (b.text) gsap.set(b.text, { autoAlpha: 0 }); gsap.set(b.rolls, { yPercent: 100 * dir }); gsap.set(b.fixed, { autoAlpha: 0 });
      // sortie
      tl.to(a.lines, { yPercent: -100 * dir, duration: 0.55, ease: 'power2.in', stagger: 0.05 }, 0);
      if (a.text) tl.to(a.text, { autoAlpha: 0, y: -0.5 * rem() * dir, duration: 0.45, ease: 'power2.in' }, 0.05);
      tl.to(a.rolls, { yPercent: -100 * dir, duration: 0.6, ease: 'power2.inOut', stagger: 0.06 }, 0.2);
      // photo
      if (b.media) tl.fromTo(b.media, { clipPath: from }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.15, ease: EASE }, 0.1);
      if (b.img) tl.fromTo(b.img, { scale: 1.06 }, { scale: 1, duration: 1.6, ease: 'power2.out' }, 0.1);
      if (a.img) tl.to(a.img, { scale: 1.03, duration: 1.15, ease: EASE }, 0.1);
      // entrée
      tl.to(b.lines, { yPercent: 0, duration: 0.85, ease: 'power3.out', stagger: 0.08 }, 0.5);
      if (b.text) tl.fromTo(b.text, { autoAlpha: 0, y: rem() * dir }, { autoAlpha: 1, y: 0, duration: 0.85, ease: 'power3.out' }, 0.65);
      tl.to(b.rolls, { yPercent: 0, duration: 0.7, ease: 'power3.out', stagger: 0.06 }, 0.45);
    }

    /* ---------- premier passage à l'écran : dévoilement du chapitre 1, puis minuteur ---------- */
    var p0 = parts[0];
    if (!reduce) { gsap.set(p0.lines, { yPercent: 100 }); gsap.set(p0.rolls, { yPercent: 100 }); if (p0.text) gsap.set(p0.text, { autoAlpha: 0 }); if (p0.media) gsap.set(p0.media, { clipPath: 'inset(100% 0% 0% 0%)' }); }
    gsap.set(idx, { autoAlpha: 0 });
    function firstReveal() {
      if (started) return; started = true; layout(0, false);
      if (reduce) { startTimer(); return; }
      var tl = gsap.timeline({ onComplete: startTimer });
      if (p0.media) tl.to(p0.media, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: EASE }, 0);
      if (p0.img) tl.fromTo(p0.img, { scale: 1.06 }, { scale: 1, duration: 1.6, ease: 'power2.out' }, 0);
      tl.to(p0.lines, { yPercent: 0, duration: 0.85, ease: 'power3.out', stagger: 0.08 }, 0.35);
      if (p0.text) tl.fromTo(p0.text, { y: rem() }, { autoAlpha: 1, y: 0, duration: 0.85, ease: 'power3.out' }, 0.5);
      tl.to(p0.rolls, { yPercent: 0, duration: 0.7, ease: 'power3.out', stagger: 0.06 }, 0.45);
      tl.eventCallback('onComplete', function () { gsap.set([p0.media, p0.img].filter(Boolean), { clearProps: 'clipPath,transform,scale' }); startTimer(); });
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          paused.view = e.intersectionRatio < 0.5;
          if (!paused.view) firstReveal();
          syncTimer();
        });
      }, { threshold: [0, 0.5, 1] }).observe(root);
    } else { paused.view = false; firstReveal(); }
    document.addEventListener('visibilitychange', function () { paused.tab = document.hidden; syncTimer(); });

    /* ---------- pauses : survol du texte, focus clavier ---------- */
    root.addEventListener('pointerover', function (e) {
      if (e.pointerType !== 'mouse') return;
      var on = !!(e.target.closest && e.target.closest('.parcours__title, .parcours__quote, .parcours__text'));
      if (on !== paused.hover) { paused.hover = on; syncTimer(); }
    });
    root.addEventListener('pointerleave', function () { if (paused.hover) { paused.hover = false; syncTimer(); } });
    root.addEventListener('focusin', function (e) { if (e.target.matches && e.target.matches(':focus-visible')) { paused.focus = true; syncTimer(); } });
    root.addEventListener('focusout', function () { paused.focus = false; syncTimer(); });

    /* ---------- Précédent / Suivant, glisser au doigt ---------- */
    if (btnPrev) btnPrev.addEventListener('click', function () { go(cur - 1, -1); });
    if (btnNext) btnNext.addEventListener('click', function () { go(cur + 1, 1); });
    var sx = null, sy = 0;
    root.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse') return; sx = e.clientX; sy = e.clientY; }, { passive: true });
    root.addEventListener('pointerup', function (e) {
      if (sx === null) return; var dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) go(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    }, { passive: true });
    root.addEventListener('pointercancel', function () { sx = null; });
    root.style.touchAction = 'pan-y';

    /* ---------- recalage de l'index au changement de taille ---------- */
    var rz; addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { if (started) layout(cur, false); }, 150); });

    window.InstitutParcours = { version: '1.2.1', chapters: N, go: function (n) { go(n - 1); } };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
