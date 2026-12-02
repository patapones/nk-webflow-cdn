/*!
 * Étapes v1.8.1 · sommaire qui se déplie (L'Art du Regard, accueil et fiches prestations) · module NK Studio créa
 * Fiche : 13-webflow/demo-etapes/FICHE-WEBFLOW-ETAPES.md · montage : 13-webflow/etapes-montage.md
 *
 * Ciblage par attributs data-steps-* uniquement (aucune classe). Le module :
 *  - injecte son CSS « mécanique » (positions, masques, états) ; toute la mise en page reste dans Webflow ;
 *  - construit les chiffres à roulement et les lettres de la mention à partir du texte tapé dans Webflow ;
 *  - mesure le sommaire à chaque palier : il s'adapte à n'importe quelle mise en page ;
 *  - démarre seul (v1.0.0, sans stack-base.js) et se relance proprement aux paliers de Webflow (992 / 991 / 479)
 *    grâce à gsap.matchMedia ; mouvement réduit : pas de passage automatique, changements instantanés.
 *  - bouton Pause facultatif ([data-steps-play]) : absent de l'accueil pour le moment (décision du 30/11).
 *  - v1.1.0 : pause au survol limitée au texte (titres et paragraphe de l'étape ouverte), plus sur toute la section :
 *    le curseur se trouvait presque toujours sur la section en arrivant, et le minuteur restait en pause.
 *  - v1.2.0 (retours de Kevin) : paragraphe sans flou, lignes qui montent derrière un cache (SplitText mask) ;
 *    grand numéro de l'étape ouverte = son propre chiffre (plus de roulement depuis l'étape précédente),
 *    il monte toujours par le bas, celui qui se ferme part vers le haut ; le petit numéro vertical garde le roulement.
 *  - v1.3.0 : pause au survol de toute la zone du sommaire (titres, textes et vides entre eux) : en v1.1.0, le minuteur
 *    repartait dans les vides et l'étape changeait au moment où l'on montait vers un titre.
 *  - v1.4.0 (Kevin) : paragraphe en fondu ligne par ligne, de haut en bas (plus de cache ni de mouvement).
 *  - v1.5.0 : classes d'aperçu du Designer (is-preview, is-preview-next…) retirées au démarrage, avant toute mesure,
 *    et remises au nettoyage : le canevas montre l'état de départ, le site garde la mise en page du module.
 *  - v1.6.0 (vidéo de Kevin) : après un clic sur une étape, le trait remonte (se rétracte vers le haut) au lieu de
 *    « tomber » vers le bas ; la résorption vers le bas reste pour le passage automatique (trait arrivé en bas).
 *  - v1.7.0 : réglages par palier : data-steps-<réglage>-tablet (≤ 991 px) et -mobile (≤ 479 px) l'emportent sur
 *    data-steps-<réglage> (ex. data-steps-closed-scale-tablet="0.72", data-steps-min-height-tablet="27.4375").
 *  - v1.8.0 (fiches prestations, étapes tirées du CMS) : chaque paragraphe reçoit un id unique (et chaque titre son
 *    aria-controls) quand l'id manque ou se répète (listes CMS : même balisage pour chaque étape) ;
 *    data-steps-count-total sur la racine : le petit numéro affiche « 01 / 05 » (total = nombre d'étapes).
 *    Les grands numéros étaient déjà calculés par le module (le « 01 » tapé dans Webflow n'est qu'un repère).
 *  - v1.8.1 (vidéo de Kevin, 03/12) : une étape sans photo (champ CMS vide) garde la photo déjà affichée, immobile ;
 *    avant, l'ancienne photo remontait de 6 % sans être recouverte et laissait une bande vide en bas.
 *
 * Dépendances : GSAP + SplitText (réglages GSAP du site Webflow). Pas de ScrollTrigger, pas de Lenis.
 */
(function () {
  'use strict';

  var CSS = [
    /* :where() = priorité nulle : la mise en page faite dans Webflow l'emporte toujours (position absolue, etc.) */
    ':where([data-steps-list]){position:relative}',
    /* seul le titre reçoit les clics : la zone vide du chiffre d'une étape repliée recouvre le titre d'au-dessus */
    '[data-steps-item]{position:absolute;left:0;top:0;width:100%;pointer-events:none}',
    '[data-steps-title]{pointer-events:auto;transform-origin:0 0;cursor:pointer}',
    '[data-steps-body]{pointer-events:none}',
    /* v1.1.0 : le paragraphe de l'étape ouverte reçoit le survol (pause du minuteur pendant la lecture) */
    '[data-steps-item][data-steps-open="true"] [data-steps-body]{pointer-events:auto}',
    /* chiffres : le « 0 » reste, le chiffre d'après roule dans sa fenêtre ; un élément en ligne ignore transform → blocs */
    '[data-steps-num],[data-steps-count]{overflow:hidden}',   /* masque : le chiffre d\'une étape repliée sort du cadre */
    '.nk-z,.nk-dg{display:inline-block;vertical-align:top}',
    '.nk-dg{overflow:hidden}',
    '.nk-rl,.nk-rl>span{display:block}',
    /* trait minuteur */
    ':where([data-steps-rail]){position:relative}',
    '[data-steps-rail-fill]{position:absolute;inset:0;clip-path:inset(0 0 100% 0)}',
    /* photos empilées, la nouvelle monte en volet par-dessus */
    ':where([data-steps-photos]){position:relative}',
    '[data-steps-photos]{overflow:hidden}',
    '[data-steps-photo]{position:absolute;inset:0;overflow:hidden}',
    '[data-steps-photo] img{width:100%;height:100%;object-fit:cover;will-change:transform}',
    /* mentions empilées, découpées en lettres */
    '[data-steps-mention]{display:grid}',
    '[data-steps-mention-item]{grid-area:1/1}',
    '.nk-lt{display:inline-block;white-space:pre}',
    '.nk-vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}',
    /* bouton Pause : épaisseur et écartement au survol, chaque lettre a une place fixe (pas de tremblement) */
    '[data-steps-play-label]{font-weight:400;transition:font-weight .8s cubic-bezier(.45,.05,.35,1)}',
    '[data-steps-play]:hover [data-steps-play-label],[data-steps-play]:focus-visible [data-steps-play-label]{font-weight:600}',
    '[data-steps-play-label] .nk-lt{text-align:center;transition:transform .8s cubic-bezier(.45,.05,.35,1)}',
    '[data-steps-play]:hover [data-steps-play-label] .nk-lt,[data-steps-play]:focus-visible [data-steps-play-label] .nk-lt{transform:translateY(calc(var(--r) * -1.5px))}',
    '[data-steps-play] [data-steps-icon="play"]{display:none}',
    '[data-steps-play][data-paused="true"] [data-steps-icon="pause"]{display:none}',
    '[data-steps-play][data-paused="true"] [data-steps-icon="play"]{display:block}'
  ].join('\n');

  function injectCSS() {
    if (document.getElementById('nk-steps-css')) return;
    var s = document.createElement('style'); s.id = 'nk-steps-css'; s.textContent = CSS; document.head.appendChild(s);
  }

  var UID = 0;
  function steps(root, cond) {
    cond = cond || {};
    function q(sel, ctx) { return [].slice.call((ctx || root).querySelectorAll(sel)); }
    // v1.7.0 : la valeur du palier courant l'emporte (mobile, puis tablette, puis valeur de base)
    function opt(k, d) {
      var keys = (cond.mobile ? [k + '-mobile'] : []).concat(cond.tablet ? [k + '-tablet'] : [], [k]);
      for (var j = 0; j < keys.length; j++) { var v = parseFloat(root.getAttribute('data-steps-' + keys[j])); if (!isNaN(v)) return v; }
      return d;
    }

    var list = root.querySelector('[data-steps-list]'), IT = q('[data-steps-item]'), n = IT.length;
    if (!list || n < 2) return null;
    injectCSS();

    // v1.5.0 : classes d'aperçu du Designer retirées avant toute mesure (remises au nettoyage)
    var PREV = [];
    [root].concat([].slice.call(root.querySelectorAll('[class*="is-preview"]'))).forEach(function (el) {
      [].slice.call(el.classList).forEach(function (c) { if (c.indexOf('is-preview') === 0) { el.classList.remove(c); PREV.push([el, c]); } });
    });

    var reduce = !!cond.reduce, D = reduce ? 0 : 1, E = 'power2.inOut';
    var DUR = opt('duration', 8);              // temps de lecture d'une étape = descente du trait (s)
    var GAP = opt('gap', 1.3125);              // espace entre deux titres repliés (rem)
    // hauteur minimale du sommaire (rem) : propriété CSS --steps-min-height (réglable par palier dans le Designer),
    // sinon attribut data-steps-min-height, sinon 0 (hauteur mesurée)
    function minH() { var v = parseFloat(getComputedStyle(root).getPropertyValue('--steps-min-height')); return isNaN(v) ? opt('min-height', 0) : v; }
    var SC = opt('closed-scale', 0.8);         // taille d'un titre replié (0,8 = 24 px pour 30 px)
    var INK = root.getAttribute('data-steps-ink') || '#000000';
    var GRAY = root.getAttribute('data-steps-gray') || '#d9d9d9';

    var TT = IT.map(function (it) { return it.querySelector('[data-steps-title]'); });
    var BD = IT.map(function (it) { return it.querySelector('[data-steps-body]'); });
    var S = q('[data-steps-photo]'), MI = q('[data-steps-mention-item]');
    // v1.8.1 : photos remplies (une image CMS vide porte w-dyn-bind-empty ou n'a pas de src)
    function hasPic(s) { var im = s && s.querySelector('img'); return !!(im && im.getAttribute('src') && !im.classList.contains('w-dyn-bind-empty')); }
    var PH = IT.map(function (_, k) {
      for (var j = Math.min(k, S.length - 1); j >= 0; j--) if (hasPic(S[j])) return j;
      for (j = 0; j < S.length; j++) if (hasPic(S[j])) return j;
      return Math.min(k, S.length - 1);
    });
    var fill = root.querySelector('[data-steps-rail-fill]'), play = root.querySelector('[data-steps-play]');
    var countEl = root.querySelector('[data-steps-count]');

    var ac = new AbortController();
    function on(el, t, f) { if (el) el.addEventListener(t, f, { signal: ac.signal }); }
    var saved = [];                              // contenus d'origine, remis au nettoyage
    function keep(el) { saved.push([el, el.innerHTML]); }
    var alive = true, started = false, cur = 0, last, G = {}, splits = [], LINES = IT.map(function () { return []; });
    var touched = [list].concat(IT, TT, BD, S, S.map(function (s) { return s.querySelector('img'); }), MI, fill ? [fill] : []).filter(Boolean);

    function rem() { return parseFloat(getComputedStyle(document.documentElement).fontSize); }
    function vertical(el) { return /^vertical/.test(getComputedStyle(el).writingMode); }

    /* ---------- chiffres à roulement : « 01 » tapé dans Webflow → 0 fixe + colonne 1…n puis 1 (boucle vers l'avant) ---------- */
    function counter(el) {
      keep(el);
      var digits = ''; for (var k = 1; k <= n; k++) digits += '<span>' + k + '</span>';
      el.innerHTML = '<span class="nk-z" aria-hidden="true">0</span><span class="nk-dg" aria-hidden="true"><span class="nk-rl">' + digits + '<span>1</span></span></span>';
      var c = { el: el, z: el.querySelector('.nk-z'), dg: el.querySelector('.nk-dg'), rl: el.querySelector('.nk-rl') };
      touched.push(c.rl);
      return c;
    }
    function sizeCounter(c) {               // fenêtre = taille du « 0 » ; marche à l'horizontale comme à la verticale
      c.vert = vertical(c.el);
      var r = c.z.getBoundingClientRect(), b = (c.vert ? r.width : r.height) + 'px';
      c.dg.style.blockSize = b;
      [].forEach.call(c.rl.children, function (s) { s.style.blockSize = b; });
    }
    var NUM = IT.map(function (it) { var e = it.querySelector('[data-steps-num]'); return e ? counter(e) : null; });
    var CNT = countEl ? counter(countEl) : null;

    // v1.8.0 : total « / 05 » après le petit numéro (aria-hidden comme lui), si la racine porte data-steps-count-total
    if (CNT && root.hasAttribute('data-steps-count-total')) {
      var tot = document.createElement('span'); tot.className = 'nk-tot'; tot.setAttribute('aria-hidden', 'true');
      tot.textContent = '\u00a0/\u00a0' + (n < 10 ? '0' : '') + n;
      countEl.appendChild(tot);
    }
    // v1.8.0 : ids uniques des paragraphes (listes CMS) et aria-controls des titres
    var seen = {};
    BD.forEach(function (b, k) {
      if (!b) return;
      var id = b.id;
      if (!id || seen[id] || document.querySelectorAll('[id="' + id + '"]').length > 1) {
        id = 'steps-' + (++UID) + '-' + (k + 1); b.id = id;
      }
      seen[id] = 1;
      if (TT[k]) TT[k].setAttribute('aria-controls', id);
    });

    function roll(c, p, i, fwd, d, delay) {
      if (!c) return;
      var prop = c.vert ? 'xPercent' : 'yPercent', sign = c.vert ? 1 : -1, step = 100 / (n + 1);
      var idx = fwd && p === n - 1 && i === 0 ? n : i, v = {};
      if (!d || p === undefined) { v[prop] = sign * step * i; gsap.set(c.rl, v); return; }
      v[prop] = sign * step * p; gsap.set(c.rl, v);
      v = { duration: d, delay: delay, ease: 'power3.inOut', overwrite: true };
      v[prop] = sign * step * idx;
      if (idx === n) v.onComplete = function () { var w = {}; w[prop] = 0; gsap.set(c.rl, w); };
      gsap.to(c.rl, v);
    }

    /* ---------- lettres (mention, bouton) : lettres masquées aux lecteurs d'écran, phrase entière lue à côté ---------- */
    function letters(el, txt, srText) {
      el.textContent = '';
      var box = document.createElement('span'); box.setAttribute('aria-hidden', 'true');
      txt.split('').forEach(function (ch) { var s = document.createElement('span'); s.className = 'nk-lt'; s.textContent = ch; box.appendChild(s); });
      el.appendChild(box);
      if (srText) { var vh = document.createElement('span'); vh.className = 'nk-vh'; vh.textContent = srText; el.appendChild(vh); }
      return [].slice.call(box.children);
    }
    var ML = MI.map(function (m) { keep(m); return letters(m, m.textContent.trim(), m.textContent.trim()); });

    /* ---------- mesures du sommaire ---------- */
    function measure() {
      var r = rem();
      // d'abord la fenêtre des chiffres : tant que la colonne 1-2-3-1 est dépliée, elle fausse la position des titres
      NUM.concat(CNT).forEach(function (c) { if (c) sizeCounter(c); });
      G.tTop = TT[0].offsetTop;
      G.closedH = TT[0].offsetHeight * SC;
      G.P = G.closedH + GAP * r;
      G.ext = BD.map(function (b) { return b.offsetTop + b.offsetHeight; });
      var need = 0;
      for (var i = 0; i < n; i++) need = Math.max(need, i * G.P + G.ext[i] + 1.5 * r + (n - 1 - i) * G.P);
      G.H = Math.max(minH() * r, need);
      list.style.height = G.H + 'px';
      root.style.setProperty('--steps-h', G.H + 'px');    // utilisable dans Webflow (hauteur de colonne, etc.)
    }
    function ys(i) {
      return IT.map(function (it, k) {
        if (k === i) return i * G.P;
        return (k < i ? k * G.P : G.H - G.closedH - (n - 1 - k) * G.P) - G.tTop;
      });
    }

    /* ---------- état de l'étape i, écrit élément par élément (tout va droit vers l'étape demandée) ---------- */
    function go(i, instant, fwd) {
      var d = instant ? 0 : D, Y = ys(i), prev = last;
      function to(t, v) { v.duration = v.duration === undefined ? d : v.duration; v.ease = v.ease || E; v.overwrite = 'auto'; gsap.to(t, v); }

      IT.forEach(function (it, k) {
        var open = k === i;
        it.setAttribute('data-steps-open', open ? 'true' : 'false');
        TT[k].setAttribute('aria-expanded', open ? 'true' : 'false');
        to(it, { y: Y[k] });
        to(TT[k], { scale: open ? 1 : SC, color: open ? INK : GRAY });
        var c = NUM[k];
        if (c) {
          // v1.2.0 : chaque grand numéro garde son chiffre ; il entre toujours par le bas, l'ancien sort par le haut
          roll(c, undefined, k);
          [c.z, c.dg].forEach(function (el, j) {
            if (open) {
              if (!d) gsap.set(el, { yPercent: 0, overwrite: true });
              else gsap.fromTo(el, { yPercent: 105 }, { yPercent: 0, duration: d * 0.7, delay: d * (0.35 + 0.08 * j), ease: 'power3.out', overwrite: true });
            } else if (k === prev && d) {
              gsap.to(el, { yPercent: -105, duration: d * 0.4, delay: d * 0.04 * j, ease: 'power2.in', overwrite: true });
            } else gsap.set(el, { yPercent: 105, overwrite: true });
          });
        }
        // v1.4.0 : fondu ligne par ligne, de haut en bas (sans SplitText : le paragraphe entier en fondu)
        var L = LINES[k].length ? LINES[k] : [BD[k]];
        if (open) gsap.fromTo(L, { autoAlpha: 0 }, { autoAlpha: 1, duration: instant ? 0 : 0.7, ease: 'power1.out',
          stagger: instant ? 0 : 0.12, delay: instant ? 0 : d * 0.45, overwrite: true, immediateRender: !!instant });
        else gsap.to(L, { autoAlpha: 0, duration: instant ? 0 : 0.3, ease: 'power1.in', overwrite: true });
      });

      // v1.8.1 : photo à montrer = celle de l'étape, sinon la dernière photo remplie avant elle (ou la première remplie)
      var pi = PH[i], pp = prev === undefined ? undefined : PH[prev];
      if (pi === pp && !instant) { last = i; pi = -1; }
      S.forEach(function (s, k) {
        if (pi === -1) return;
        var img = s.querySelector('img');
        if (k === pi) {
          s.style.zIndex = 3;
          if (instant) { gsap.set(s, { clipPath: 'inset(0% 0% 0% 0%)' }); if (img) gsap.set(img, { scale: 1, yPercent: 0 }); }
          else {
            gsap.fromTo(s, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: d, ease: E, overwrite: 'auto' });
            if (img) gsap.fromTo(img, { scale: 1.18, yPercent: 6 }, { scale: 1, yPercent: 0, duration: d, ease: E, overwrite: 'auto' });
          }
        } else {
          s.style.zIndex = k === pp ? 2 : 1;
          if (k === pp && !instant && img) to(img, { scale: 1.06, yPercent: -6 });
        }
      });
      last = i;

      MI.forEach(function (m, k) {
        m.setAttribute('aria-hidden', k === i ? 'false' : 'true');
        if (k === i) gsap.fromTo(ML[k], { autoAlpha: 0, y: -6, filter: 'blur(3px)' },
          { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: instant ? 0 : 0.4, ease: 'power2.out',
            stagger: instant ? 0 : 0.035, delay: d * 0.45, overwrite: true, immediateRender: false });
        else gsap.to(ML[k], { autoAlpha: 0, y: 6, filter: 'blur(3px)', duration: instant ? 0 : 0.25, ease: 'power1.in',
          stagger: instant ? 0 : 0.015, overwrite: true });
      });
      roll(CNT, prev, i, fwd, d * 0.9, d * 0.2);
    }

    /* ---------- trait minuteur : segment [a ; b] (%) qui descend en DUR s, puis l'étape suivante s'ouvre ---------- */
    var R = { a: 0, b: 0 }, grow = null, shrink = null, visible = false, hover = false, kbd = false, paused = false;
    function paint() { if (fill) fill.style.clipPath = 'inset(' + R.a + '% 0 ' + (100 - R.b) + '% 0)'; }
    function startGrow() {
      R.a = 0; R.b = 0; paint();
      grow = gsap.to(R, { b: 100, duration: DUR, ease: 'none', onUpdate: paint, onComplete: function () { open((cur + 1) % n, true); } });
      if (!visible || hover || kbd || paused) grow.pause();
    }
    function open(i, auto) {
      if (grow) grow.kill();
      if (shrink) shrink.kill();
      if (i !== cur) { cur = i; go(i, false, auto); }
      if (reduce) return;
      // passage automatique : le trait arrivé en bas se résorbe vers le bas ; clic : il remonte, puis repart du haut
      shrink = auto
        ? gsap.to(R, { a: R.b, duration: 0.6, ease: 'power2.inOut', onUpdate: paint, onComplete: startGrow })
        : gsap.to(R, { b: R.a, duration: 0.45, ease: 'power2.inOut', onUpdate: paint, onComplete: startGrow });
    }
    function sync() { if (grow) { if (visible && !hover && !kbd && !paused) grow.resume(); else grow.pause(); } }

    /* ---------- bouton Pause / Lecture ---------- */
    var label = play && play.querySelector('[data-steps-play-label]'), PL = [], swap = null, down = false;
    var W1 = label ? label.textContent.trim() : 'Pause', W2 = play ? (play.getAttribute('data-steps-play-alt') || 'Lecture') : '';
    var SR = play ? (play.getAttribute('data-steps-play-sr') || ' du passage automatique des étapes') : '';
    function playLetters(word) {
      PL = letters(label, word, null);
      // place fixe de chaque lettre = sa taille la plus grande entre 400 et 600 (sinon tremblement au survol)
      var tr = label.style.transition; label.style.transition = 'none';
      label.style.fontWeight = '400'; var a = PL.map(function (s) { var r = s.getBoundingClientRect(); return vertical(label) ? r.height : r.width; });
      label.style.fontWeight = '600'; var b = PL.map(function (s) { var r = s.getBoundingClientRect(); return vertical(label) ? r.height : r.width; });
      label.style.fontWeight = ''; label.offsetWidth; label.style.transition = tr;
      PL.forEach(function (s, k) { s.style.inlineSize = Math.ceil(Math.max(a[k], b[k]) * 4) / 4 + 'px'; s.style.setProperty('--r', PL.length - 1 - k); });
      return PL;
    }
    var vhPlay = null;
    if (play) {
      keep(play);
      play.setAttribute('data-paused', 'false');
      if (reduce) play.hidden = true;
      vhPlay = document.createElement('span'); vhPlay.className = 'nk-vh'; vhPlay.textContent = W1 + SR; play.appendChild(vhPlay);
      if (label) label.setAttribute('aria-hidden', 'true');
    }

    /* ---------- démarrage, une fois les polices chargées (les mesures en dépendent) ---------- */
    function start() {
      if (!alive) return;
      BD.forEach(function (b, k) {
        if (!window.SplitText) return;
        var p = b.querySelector('p') || b;
        splits.push(SplitText.create(p, {
          type: 'lines', autoSplit: true,
          onSplit: function (self) { LINES[k] = self.lines; if (started) { measure(); go(cur, true); } }
        }));
      });
      if (label) playLetters(W1);
      measure(); go(0, true); started = true;
      on(window, 'resize', function () { measure(); go(cur, true); });

      TT.forEach(function (b, i) { on(b, 'click', function () { if (i !== cur) open(i); }); });
      if (reduce) return;

      if (play) {
        on(play, 'click', function () {
          paused = !paused; sync();
          var word = paused ? W2 : W1;
          vhPlay.textContent = word + SR;
          if (swap) swap.kill();
          var icons = play.querySelectorAll('[data-steps-icon]');
          swap = gsap.timeline()
            .to(PL, { autoAlpha: 0, y: -6, filter: 'blur(2px)', duration: 0.22, ease: 'power1.in', stagger: 0.04 })
            .to(icons, { autoAlpha: 0, duration: 0.2 }, 0)
            .add(function () { play.setAttribute('data-paused', paused ? 'true' : 'false'); gsap.set(playLetters(word), { autoAlpha: 0, y: 6, filter: 'blur(2px)' }); })
            .add(function () { gsap.to(PL, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.3, ease: 'power2.out', stagger: 0.045, clearProps: 'transform,filter' }); })
            .to(icons, { autoAlpha: 1, duration: 0.25 }, '+=0.1');
        });
        // enfoncement : se tasse à l'appui, revient avec un petit rebond
        gsap.set(play, { transformOrigin: '50% 50%' });
        var press = function () { if (down) return; down = true; gsap.to(play, { scale: 0.86, duration: 0.12, ease: 'power2.out', overwrite: true }); };
        var release = function () { if (!down) return; down = false; gsap.to(play, { scale: 1, duration: 0.6, ease: 'back.out(3)', overwrite: true }); };
        on(play, 'pointerdown', press);
        ['pointerup', 'pointerleave', 'pointercancel', 'blur'].forEach(function (ev) { on(play, ev, release); });
        on(play, 'keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) press(); });
        on(play, 'keyup', function (e) { if (e.key === 'Enter' || e.key === ' ') release(); });
      }

      // le minuteur ne tourne que si le sommaire est à moitié visible ; pause au survol du texte (souris) et au clavier
      io = new IntersectionObserver(function (e) { visible = e[0].isIntersecting; sync(); }, { threshold: 0.5 });
      io.observe(list);
      // v1.3.0 : survol = toute la zone du sommaire (titres, textes et vides entre eux), pas la photo ni l'en-tête
      on(list, 'pointerenter', function (e) { if (e.pointerType === 'mouse') { hover = true; sync(); } });
      on(list, 'pointerleave', function (e) { if (e.pointerType === 'mouse') { hover = false; sync(); } });
      on(root, 'focusin', function (e) { if (e.target.matches(':focus-visible')) { kbd = true; sync(); } });
      on(root, 'focusout', function (e) { if (!root.contains(e.relatedTarget)) { kbd = false; sync(); } });
      startGrow();
    }
    var io = null;
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();

    /* ---------- nettoyage complet (changement de palier, changement de page) ---------- */
    return function cleanup() {
      alive = false;
      ac.abort();
      if (io) io.disconnect();
      [grow, shrink, swap].forEach(function (t) { if (t) t.kill(); });
      gsap.killTweensOf([R, play].concat(touched, PL, [].concat.apply([], ML), [].concat.apply([], LINES)).filter(Boolean));
      splits.forEach(function (s) { s.revert(); });
      gsap.set(touched.concat(play ? [play] : []), { clearProps: 'all' });
      for (var k = saved.length - 1; k >= 0; k--) saved[k][0].innerHTML = saved[k][1];
      IT.forEach(function (it) { it.removeAttribute('data-steps-open'); });
      TT.forEach(function (t) { t.removeAttribute('aria-expanded'); });
      MI.forEach(function (m) { m.removeAttribute('aria-hidden'); });
      if (play) { play.hidden = false; play.removeAttribute('data-paused'); }
      list.style.height = ''; root.style.removeProperty('--steps-h');
      PREV.forEach(function (p) { p[0].classList.add(p[1]); });
      if (fill) fill.style.clipPath = '';
    };
  }

  window.NKSteps = steps;

  /* ---------- démarrage autonome : un gsap.matchMedia aux paliers de Webflow défait et relance le module ---------- */
  function boot() {
    var roots = [].slice.call(document.querySelectorAll('[data-steps]'));
    if (!roots.length || !window.gsap) return;
    if (window.SplitText && gsap.registerPlugin) gsap.registerPlugin(SplitText);
    gsap.matchMedia().add({
      desktop: '(min-width: 992px)', tablet: '(max-width: 991px)', mobile: '(max-width: 479px)',
      reduce: '(prefers-reduced-motion: reduce)'
    }, function (ctx) {
      var c = ctx.conditions;
      var cs = roots.map(function (root) { return steps(root, { reduce: c.reduce, tablet: c.tablet, mobile: c.mobile }); });
      return function () { cs.forEach(function (c) { if (typeof c === 'function') c(); }); };
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
