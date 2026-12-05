/*!
 * InstitutParcours v1.5.2 (05/12/2026) · section « Mon parcours » de /l-institut (L'Art du Regard) · module NK Studio créa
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
 * v1.5.2 : mobile, barres poussées hors de l'écran (haut vers le haut, bas vers le bas) au lieu d'un fondu.
 * v1.5.1 : mobile, index calé en haut de la photo pour tous les chapitres (maquette).
 * v1.5.0 : mobile plein écran immersif (option 2 de Kevin) : écran 100svh épinglé tout en haut, menu du haut et barre du bas
 *   effacés pendant la section, mise en page de la maquette (plus de remontée forcée) ; texte toujours sous son titre.
 * v1.4.3 : mobile, texte toujours sous son titre, index réduit à la hauteur de la photo (petits téléphones).
 * v1.4.2 : mobile, le bloc remonte (--parcours-lift) si le chapitre le plus long touche Précédent / Suivant.
 * v1.4.1 : lignes qui sortent / entrent à 135 % (plus de restes du titre précédent dans les masques agrandis).
 * v1.4.0 : chapitres pilotés par le défilement (section épinglée, une portion de 85 % d'écran par chapitre),
 *   filet du repère = avancée dans le chapitre ; après le 05, la page continue (Kevin). Précédent / Suivant défilent.
 * v1.3.0 (retours de Kevin) : repère = seul le chiffre après le 0 roule ; masques des lignes agrandis (g, p, y, É jamais coupés) ;
 *   filets de l'index qui se rétractent puis se redessinent (ne traversent plus les chiffres) ; texte révélé ligne par ligne
 *   derrière son cache (plus de fondu) ; lignes re-découpées au redimensionnement.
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
    // masques agrandis : jambages (g, p, y) et accents (É) jamais coupés (leçon SplitText 04/12)
    function padMasks(sp) {
      var ms = (sp && sp.masks && sp.masks.length) ? sp.masks : (sp ? sp.lines.map(function (l) { return l.parentNode; }) : []);
      ms.forEach(function (m) { if (!m || !m.style) return; m.style.paddingTop = '.14em'; m.style.paddingBottom = '.18em'; m.style.marginTop = '-.14em'; m.style.marginBottom = '-.18em'; });
    }
    function splitPart(pt) {
      (pt.splits || []).forEach(function (sp) { try { sp.revert(); } catch (e) {} });
      pt.splits = []; pt.lines = pt.head ? [pt.head] : []; pt.tlines = [];
      if (!window.SplitText || reduce) return;
      try {
        if (pt.head) { var sh = new window.SplitText(pt.head, { type: 'lines', mask: 'lines', linesClass: 'parcours__line' }); padMasks(sh); pt.splits.push(sh); pt.lines = sh.lines; }
        pt.paras.forEach(function (para) { var sp = new window.SplitText(para, { type: 'lines', mask: 'lines', linesClass: 'parcours__line' }); padMasks(sp); pt.splits.push(sp); pt.tlines = pt.tlines.concat(sp.lines); });
      } catch (e) {}
    }
    var parts = chapters.map(function (c) {
      var head = q(c, '.parcours__title') || q(c, '.parcours__quote');
      // retour à la ligne saisi dans Webflow (« \n ») → vrai saut de ligne, sinon SplitText le perd
      if (head && head.textContent.indexOf('\n') > -1 && !head.querySelector('br')) {
        var t = head.textContent.split('\n'); head.textContent = '';
        t.forEach(function (s, k) { if (k) head.appendChild(document.createElement('br')); head.appendChild(document.createTextNode(s)); });
      }
      var pt = { el: c, head: head, text: q(c, '.parcours__text'), paras: [].slice.call(c.querySelectorAll('.parcours__para')),
        media: q(c, '.parcours__media'), img: q(c, '.parcours__media img'), marker: q(c, '.parcours__marker') };
      splitPart(pt); return pt;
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
        var txt = t.textContent, mm = txt.match(/^(\D*?0*)(\d+)\s*$/), r;
        t.textContent = '';
        if (mm) { if (mm[1]) { var f = document.createElement('span'); f.textContent = mm[1]; f.style.whiteSpace = 'pre'; t.appendChild(f); pt.fixed.push(f); } r = roll(mm[2]); }
        else r = roll(txt);
        t.appendChild(r.mask); pt.rolls.push(r.inner);
      });
    });

    /* ---------- mobile : si le chapitre le plus long dépasse sur Précédent / Suivant, tout le bloc remonte d'autant
       (bande, photo, repère, titre, texte), la photo raccourcit ; réglé par --parcours-lift (styles du palier Mobile) ---------- */
    function fit() {
      root.style.setProperty('--parcours-lift', '0px');
      parts.forEach(function (pt) { if (pt.text) pt.text.style.top = ''; });
      if (!MOBILE.matches || !btnPrev) return;
      var gap = 1.25 * rem();
      function pass() { // texte toujours sous son titre (titres sur 1 ou 2 lignes), puis hauteur nécessaire
        var top = root.getBoundingClientRect().top, need = 0;
        parts.forEach(function (pt) {
          if (pt.text && pt.head) {
            pt.text.style.top = '';
            var hb = pt.head.getBoundingClientRect().bottom - top, tt = pt.text.getBoundingClientRect().top - top;
            if (tt < hb + gap) pt.text.style.top = Math.ceil(hb + gap) + 'px';
          }
          var t = pt.text || pt.head; if (t) need = Math.max(need, t.getBoundingClientRect().bottom - top);
        });
        return need;
      }
      pass(); // option 2 de Kevin (plein écran immersif) : plus de remontée forcée du bloc
    }
    fit();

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
    var idxTl = null;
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
      var off = MOBILE.matches ? 0 : -y / 2, anim = animate && !reduce; // mobile : index calé en haut de la photo (maquette)
      var room = MOBILE.matches && parts[i].media ? parts[i].media.getBoundingClientRect().height : 0;
      gsap.set(idx, { scale: room && y > room ? room / y : 1, transformOrigin: '50% 0%' });
      if (idxTl) idxTl.progress(1);
      function place(n, j, d) { return { y: off + pos[j].c - k.big / 2, scale: pos[j].s, color: j === i ? C_ON : C_OFF, duration: d, ease: EASE }; }
      function lineTo(l, at) { return { y: off + (at === null ? 0 : at), height: L, autoAlpha: at === null ? 0 : 1 }; }
      nums.forEach(function (n, j) { n.classList.toggle('is-current', j === i); });
      if (!anim) {
        nums.forEach(function (n, j) { gsap.set(n, place(n, j, 0)); });
        if (lineB) gsap.set(lineB, Object.assign(lineTo(lineB, lb), { scaleY: 1 }));
        if (lineA) gsap.set(lineA, Object.assign(lineTo(lineA, la), { scaleY: 1 }));
        gsap.set(idx, { autoAlpha: 1 }); return;
      }
      // les filets ne traversent jamais les chiffres (Kevin, 05/12) : ils se rétractent vers le grand numéro,
      // les chiffres glissent, puis ils se redessinent depuis le nouveau grand numéro
      var tl = idxTl = gsap.timeline({ onComplete: function () { idxTl = null; } });
      if (lineB) tl.to(lineB, { scaleY: 0, transformOrigin: '50% 100%', duration: 0.3, ease: 'power2.in' }, 0);
      if (lineA) tl.to(lineA, { scaleY: 0, transformOrigin: '50% 0%', duration: 0.3, ease: 'power2.in' }, 0);
      nums.forEach(function (n, j) { tl.to(n, place(n, j, 0.85), 0.25); });
      if (lineB) tl.set(lineB, lineTo(lineB, lb), 0.31).to(lineB, { scaleY: 1, transformOrigin: '50% 100%', duration: 0.6, ease: 'power3.out' }, 0.95);
      if (lineA) tl.set(lineA, lineTo(lineA, la), 0.31).to(lineA, { scaleY: 1, transformOrigin: '50% 0%', duration: 0.6, ease: 'power3.out' }, 0.95);
    }

    /* ---------- minuteur (trait sous le numéro en cours qui se dessine) ---------- */
    var timer = null, paused = { hover: false, focus: false, view: true, tab: false };
    function isPaused() { return paused.hover || paused.focus || paused.view || paused.tab; }
    function rail(i) { return parts[i] && parts[i].marker ? parts[i].marker.querySelector('.parcours__marker-line') : null; }
    function startTimer() {
      if (timer) timer.kill(); timer = null;
      var r = rail(cur);
      if (st) return;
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
        gsap.set(a.lines.concat(a.tlines), { yPercent: 0 }); gsap.set([a.media, a.img].filter(Boolean), { clearProps: 'all' }); if (a.text) gsap.set(a.text, { clearProps: 'opacity,visibility' }); gsap.set(a.rolls, { yPercent: 0 }); gsap.set(b.fixed, { autoAlpha: 1 });
        gsap.set([b.media, b.img].filter(Boolean), { clearProps: 'clipPath,transform,scale' });
        busy = null; startTimer();
      } });
      gsap.set(a.el, { zIndex: 1 }); gsap.set(b.el, { autoAlpha: 1, zIndex: 2 });
      // le texte du chapitre suivant reste caché jusqu'à son entrée ; la photo le recouvre par le masque
      gsap.set(b.lines.concat(b.tlines), { yPercent: 135 * dir }); if (b.text && !b.tlines.length) gsap.set(b.text, { autoAlpha: 0 }); gsap.set(b.rolls, { yPercent: 100 * dir }); gsap.set(b.fixed, { autoAlpha: 0 });
      // sortie
      tl.to(a.lines, { yPercent: -135 * dir, duration: 0.55, ease: 'power2.in', stagger: 0.05 }, 0);
      if (a.tlines.length) tl.to(a.tlines, { yPercent: -135 * dir, duration: 0.45, ease: 'power2.in', stagger: 0.025 }, 0.05);
      else if (a.text) tl.to(a.text, { autoAlpha: 0, duration: 0.45 }, 0.05);
      tl.to(a.rolls, { yPercent: -100 * dir, duration: 0.6, ease: 'power2.inOut', stagger: 0.06 }, 0.2);
      // photo
      if (b.media) tl.fromTo(b.media, { clipPath: from }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.15, ease: EASE }, 0.1);
      if (b.img) tl.fromTo(b.img, { scale: 1.06 }, { scale: 1, duration: 1.6, ease: 'power2.out' }, 0.1);
      if (a.img) tl.to(a.img, { scale: 1.03, duration: 1.15, ease: EASE }, 0.1);
      // entrée
      tl.to(b.lines, { yPercent: 0, duration: 0.85, ease: 'power3.out', stagger: 0.08 }, 0.5);
      if (b.tlines.length) tl.to(b.tlines, { yPercent: 0, duration: 0.8, ease: 'power3.out', stagger: 0.045 }, 0.7);
      else if (b.text) tl.to(b.text, { autoAlpha: 1, duration: 0.85 }, 0.65);
      tl.to(b.rolls, { yPercent: 0, duration: 0.7, ease: 'power3.out', stagger: 0.06 }, 0.45);
    }

    /* ---------- premier passage à l'écran : dévoilement du chapitre 1, puis minuteur ---------- */
    var p0 = parts[0];
    if (!reduce) { gsap.set(p0.lines.concat(p0.tlines), { yPercent: 135 }); gsap.set(p0.rolls, { yPercent: 100 }); if (p0.text && !p0.tlines.length) gsap.set(p0.text, { autoAlpha: 0 }); if (p0.media) gsap.set(p0.media, { clipPath: 'inset(100% 0% 0% 0%)' }); }
    gsap.set(idx, { autoAlpha: 0 });
    function firstReveal() {
      if (started) return; started = true; layout(0, false);
      if (reduce) { startTimer(); return; }
      var tl = gsap.timeline({ onComplete: startTimer });
      if (p0.media) tl.to(p0.media, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: EASE }, 0);
      if (p0.img) tl.fromTo(p0.img, { scale: 1.06 }, { scale: 1, duration: 1.6, ease: 'power2.out' }, 0);
      tl.to(p0.lines, { yPercent: 0, duration: 0.85, ease: 'power3.out', stagger: 0.08 }, 0.35);
      if (p0.tlines.length) tl.to(p0.tlines, { yPercent: 0, duration: 0.8, ease: 'power3.out', stagger: 0.045 }, 0.55);
      else if (p0.text) tl.to(p0.text, { autoAlpha: 1, duration: 0.85 }, 0.5);
      tl.to(p0.rolls, { yPercent: 0, duration: 0.7, ease: 'power3.out', stagger: 0.06 }, 0.45);
      tl.eventCallback('onComplete', function () { gsap.set([p0.media, p0.img].filter(Boolean), { clearProps: 'clipPath,transform,scale' }); startTimer(); });
    }
    /* ---------- défilement : section épinglée, chaque chapitre = une portion du défilement (Kevin, 05/12) ----------
       Le défilement déclenche le passage (animation jouée en entier) ; le filet du repère « Chapitre 0X » montre l'avancée
       dans le chapitre ; après le chapitre 05, la section se libère et la page continue. Sans ScrollTrigger : minuteur. */
    var ST = window.ScrollTrigger, st = null, TABLET = matchMedia('(max-width: 991px)');
    function headH() { return MOBILE.matches ? 0 : (TABLET.matches ? 4 : 5.5) * rem(); }
    function seg() { return Math.max(innerHeight * 0.85, 400); }
    if (ST) {
      if (gsap.registerPlugin) gsap.registerPlugin(ST);
      st = ST.create({
        trigger: root, pin: true, pinSpacing: true, anticipatePin: 1, invalidateOnRefresh: true,
        start: function () { return 'top top+=' + headH(); },
        end: function () { return '+=' + seg() * N; },
        onEnter: firstReveal, onEnterBack: firstReveal,
        onToggle: function (self) { immersive(self.isActive); },
        onUpdate: function (self) {
          if (!started) return;
          var f = self.progress * N, n = Math.min(N - 1, Math.floor(f));
          if (n !== cur) go(n, n > cur ? 1 : -1);
          var r = rail(cur); if (r) gsap.set(r, { backgroundSize: Math.max(0, Math.min(1, f - cur)) * 100 + '% 100%' });
        }
      });
      paused.view = true; // pas de minuteur : c'est le défilement qui fait avancer
    } else if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { paused.view = e.intersectionRatio < 0.5; if (!paused.view) firstReveal(); syncTimer(); });
      }, { threshold: [0, 0.5, 1] }).observe(root);
    } else { paused.view = false; firstReveal(); }
    document.addEventListener('visibilitychange', function () { paused.tab = document.hidden; syncTimer(); });
    // mobile : pendant la section, le menu du haut et la barre du bas s'effacent (plein écran immersif, option 2 de Kevin)
    var bars = [].slice.call(document.querySelectorAll('header.header, .mbar'));
    function immersive(on) {
      if (!bars || !bars.length) return;
      if (!MOBILE.matches) on = false;
      // barre du haut poussée vers le haut, barre du bas poussée vers le bas (Kevin, 05/12)
      bars.forEach(function (b) {
        var up = b.matches('header.header');
        gsap.to(b, { yPercent: on ? (up ? -101 : 101) : 0, duration: reduce ? 0 : 0.55, ease: on ? 'power3.in' : 'power3.out', overwrite: 'auto' });
      });
    }
    MOBILE.addEventListener && MOBILE.addEventListener('change', function () { immersive(st && st.isActive); });
    function goScroll(n) { // Précédent / Suivant, glisser : défile jusqu'au chapitre (le défilement déclenche le passage)
      if (!st) { go((n + N) % N); return; }
      n = Math.max(0, Math.min(N, n));
      var y = n >= N ? st.end + 2 : st.start + (n + 0.02) * seg(); // après le 05 : section suivante
      if (window.NK && NK.lenis) NK.lenis.scrollTo(y, { duration: 1.1 }); else scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    }

    /* ---------- pauses (minuteur de secours seulement) : survol du texte, focus clavier ---------- */
    root.addEventListener('pointerover', function (e) {
      if (st || e.pointerType !== 'mouse') return;
      var on = !!(e.target.closest && e.target.closest('.parcours__title, .parcours__quote, .parcours__text'));
      if (on !== paused.hover) { paused.hover = on; syncTimer(); }
    });
    root.addEventListener('pointerleave', function () { if (paused.hover) { paused.hover = false; syncTimer(); } });
    root.addEventListener('focusin', function (e) { if (e.target.matches && e.target.matches(':focus-visible')) { paused.focus = true; syncTimer(); } });
    root.addEventListener('focusout', function () { paused.focus = false; syncTimer(); });

    /* ---------- Précédent / Suivant, glisser au doigt ---------- */
    if (btnPrev) btnPrev.addEventListener('click', function () { if (st && cur === 0) return; goScroll(cur - 1); });
    if (btnNext) btnNext.addEventListener('click', function () { if (st && cur === N - 1) { goScroll(N); return; } goScroll(cur + 1); });
    var sx = null, sy = 0;
    root.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse') return; sx = e.clientX; sy = e.clientY; }, { passive: true });
    root.addEventListener('pointerup', function (e) {
      if (sx === null) return; var dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) goScroll(cur + (dx < 0 ? 1 : -1));
    }, { passive: true });
    root.addEventListener('pointercancel', function () { sx = null; });
    root.style.touchAction = 'pan-y';

    /* ---------- recalage de l'index au changement de taille ---------- */
    var rz, lastW = innerWidth; addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () {
      if (busy) busy.progress(1);
      if (innerWidth !== lastW) { lastW = innerWidth; parts.forEach(function (pt, i) { splitPart(pt); if (i !== cur) gsap.set(pt.lines.concat(pt.tlines), { yPercent: 0 }); }); }
      fit(); if (st) ST.refresh(); if (started) layout(cur, false);
    }, 150); });

    window.InstitutParcours = { version: '1.5.2', chapters: N, go: function (n) { go(n - 1); } };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
