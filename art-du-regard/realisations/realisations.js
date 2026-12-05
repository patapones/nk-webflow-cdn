/*!
 * RealisationsPage v1.4.0 (05/12/2026) · page /realisations (L'Art du Regard) · module NK Studio créa
 * D'après la démo validée par Kevin (/demo-realisations, CDN v0.6.1 : realisations-proto.js, realisations-courbure.js,
 * realisations-vol.js, survol de realisations-donnees-survol.js). Montage : ArtDuRegard/13-webflow/realisations-page-montage.md.
 *
 * Le contenu vient du CMS (liste Réalisations montée dans le Designer) ; le module ne fait que l'animer :
 *  [data-rl-band]      bande du carrousel ; elle contient la liste CMS : [data-rl-item] (data-rl-soin = nom court du soin,
 *                      data-rl-slug = slug de la fiche) › button[data-rl-card] › [data-rl-inner] › [data-rl-media] › img[data-rl-apres]
 *                      + [data-rl-name] (2 lignes = roulement au survol) ; img[data-rl-before] = photo avant (facultative).
 *  [data-rl-filters]   barre de filtres : button[data-rl-filter] modèle (« Tout ») cloné pour chaque soin présent, [data-rl-dot] point.
 *  [data-rl-modal]     calque (combo is-open) : [data-rl-backdrop], [data-rl-stage] › [data-rl-close], [data-rl-caption]
 *                      › [data-rl-name] [data-rl-hint] [data-rl-actions] (1er lien = « Découvrir le soin », reçoit l'adresse de la fiche).
 *  [data-rl-compare]   gabarit caché du comparateur : [data-rl-avant], [data-rl-handle], [data-rl-label] ×2, cloné à l'ouverture.
 *
 * Footer sous la galerie (Kevin, 05/12) : l'écran [data-rl-screen] (en-tête + bande + filtres, 100svh comme la démo) est épinglé
 * (ScrollTrigger + Lenis du site) ; pendant l'épinglage, la molette / le doigt font tourner le carrousel comme dans la démo,
 * puis la page descend au footer. Glisser (souris, doigt), trackpad horizontal et flèches du clavier en plus.
 * v1.4.0 (05/12, Kevin sur mobile : « photos trop petites ») : en mobile (≤ 479), photos calées sur la largeur (70 % de l'écran,
 * data-rl-mobile pour régler) et bande à leur hauteur ; l'écran n'est plus limité à 100svh (styles du palier Mobile).
 * v1.3.1 (05/12) : molette sur les photos pendant l'animation d'un filtre ou d'une fermeture : avalée (elle faisait descendre
 * la page, et le carrousel ne répondait plus tant qu'on n'était pas remonté tout en haut).
 * v1.3.0 (05/12) : hauteur des photos plafonnée (data-rl-max sur la bande, en rem, 30 par défaut) ; sur un écran très haut,
 * les photos restent collées aux filtres (l'espace libre passe au-dessus).
 * v1.2.0 (05/12, 2e vidéo de Kevin) : plus d'épinglage ; molette sur les photos = carrousel tant que la page est tout en haut,
 * sinon la page défile (accès au footer) ; comparateur : plus de sélection de la photo (overlay gris au glisser).
 * v1.1.0 (05/12, vidéo de Kevin) : écran épinglé (molette = carrousel) ; photo « après » visible à l'ouverture (le WebGL de la bande
 * la cachait) ; plans WebGL remesurés quand la bande bouge dans la page ; barre de filtres sans barre de défilement.
 * Sans photo avant : la photo s'agrandit sans comparateur (aide « Glissez pour comparer » masquée).
 * WebGL (courbure au défilement + tourné de page au vol) : curtains.js 8.1.6 chargé avant ce module ; sinon, effets HTML seuls.
 */
(function () {
  'use strict';
  function boot() {
    var G = document.querySelector('[data-rl-band]'), F = document.querySelector('[data-rl-filters]');
    var O = document.querySelector('[data-rl-modal]'), TPL = document.querySelector('[data-rl-compare]');
    if (!G || !F || !O || !window.gsap) return;
    if (window.Observer) gsap.registerPlugin(Observer);
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
    function rem() { return parseFloat(getComputedStyle(document.documentElement).fontSize) || 16; }
    function lab(s) { return String(s || '').replace(/\s*&\s*/g, ' et ').trim(); } // jamais de « & » en Playfair (règle de Kevin)

    /* ---------- Données lues dans le CMS ---------- */
    var ITEMS = [];
    [].forEach.call(G.querySelectorAll('[data-rl-item]'), function (it) {
      var card = it.querySelector('[data-rl-card]'), ap = it.querySelector('[data-rl-apres]'), bf = it.querySelector('[data-rl-before]');
      if (!card || !ap || !ap.getAttribute('src')) return;
      var bsrc = bf && !bf.classList.contains('w-dyn-bind-empty') && bf.getAttribute('src');
      var cat = it.getAttribute('data-rl-soin') || '', slug = it.getAttribute('data-rl-slug') || '';
      card.setAttribute('type', 'button');
      ITEMS.push({ cat: cat, label: lab(cat), href: slug ? '/prestation/' + slug : '/prestations', tpl: card,
        src: ap.currentSrc || ap.src, alt: ap.getAttribute('alt') || '', before: bsrc || '', beforeAlt: (bf && bf.getAttribute('alt')) || '' });
    });
    var coll = G.firstElementChild; if (coll) coll.style.display = 'none'; // la liste CMS ne sert plus que de modèle
    if (!ITEMS.length) return;
    G.style.touchAction = 'pan-y'; G.style.userSelect = 'none'; G.style.webkitUserSelect = 'none';

    /* ---------- Filtres : un bouton par soin présent (jamais de filtre vide), dans l'ordre d'apparition ---------- */
    var tplBtn = F.querySelector('[data-rl-filter]'), DOT = F.querySelector('[data-rl-dot]');
    tplBtn.setAttribute('type', 'button');
    var cats = []; ITEMS.forEach(function (it) { if (cats.indexOf(it.label) < 0) cats.push(it.label); });
    cats.forEach(function (n) {
      var b = tplBtn.cloneNode(true); b.classList.remove('is-active'); b.setAttribute('aria-pressed', 'false');
      b.setAttribute('data-rl-filter', n); (b.querySelector('span') || b).textContent = n; F.insertBefore(b, DOT);
    });
    var BTNS = [].slice.call(F.querySelectorAll('[data-rl-filter]'));
    BTNS.forEach(function (b) { // largeur réservée en graisse 600 : le bouton ne bouge pas quand il devient actif
      b.style.fontWeight = '600'; var w = b.getBoundingClientRect().width; b.style.fontWeight = ''; b.style.minWidth = Math.ceil(w) + 'px';
      b.addEventListener('click', function () { filter(b.getAttribute('data-rl-filter'), b); });
    });

    /* ---------- Point du filtre (démo 28/10, version validée : rond qui s'étire un peu avec la vitesse, sans rebond ni traîne) ---------- */
    var dotBtn = BTNS[0];
    var DOT_EASE = window.CustomEase ? (gsap.registerPlugin(CustomEase), CustomEase.create('rlDot', '.38,0,.12,1')) : 'power3.inOut';
    function dotXY(b) { return { x: b.offsetLeft + b.offsetWidth / 2, y: b.offsetTop + b.offsetHeight + 7 }; }
    function dotTo(b, anim) {
      dotBtn = b; var p = dotXY(b); gsap.killTweensOf(DOT);
      if (!anim || reduce) return gsap.set(DOT, { x: p.x, y: p.y, scaleX: 1, scaleY: 1 });
      var from = gsap.getProperty(DOT, 'x'), last = from; gsap.set(DOT, { y: p.y });
      gsap.to(DOT, { x: p.x, duration: gsap.utils.clamp(.55, 1.05, .5 + Math.abs(p.x - from) / 1500), ease: DOT_EASE,
        onUpdate: function () { var x = gsap.getProperty(DOT, 'x'), v = Math.abs(x - last) / Math.max(.25, gsap.ticker.deltaRatio()); last = x;
          var s = 1 + 2.4 * (1 - Math.exp(-v / 22)); gsap.set(DOT, { scaleX: s, scaleY: 1 / Math.sqrt(s) }); },
        onComplete: function () { gsap.set(DOT, { scaleX: 1, scaleY: 1 }); } });
    }
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () { dotTo(dotBtn, false); });

    // photo WebGL prête : la photo HTML de la carte se cache (et réapparaît quand la carte quitte la bande)
    function glShow(el, on) { var m = el.querySelector('[data-rl-media]'), im = m && m.querySelector('img'); if (!m) return;
      el.__gl = on; m.style.backgroundColor = on ? 'transparent' : ''; if (im) im.style.opacity = on ? '0' : ''; }

    /* ---------- Courbure WebGL des photos selon la vitesse (realisations-courbure.js 0.1.5) ---------- */
    var gl = (function () {
      if (!window.Curtains || !window.Plane || reduce) return null;
      var box = document.createElement('div'); box.style.cssText = 'position:absolute;inset:0;pointer-events:none'; G.prepend(box);
      var cur, failed = false;
      try { cur = new Curtains({ container: box, pixelRatio: Math.min(1.5, devicePixelRatio), watchScroll: false, autoRender: false, depth: false, premultipliedAlpha: true }); }
      catch (e) { box.remove(); return null; }
      cur.renderer.cache.getTextureFromSource = function () { return undefined; };
      cur.onError(function () { failed = true; });
      var VS = 'attribute vec3 aVertexPosition;attribute vec2 aTextureCoord;uniform mat4 uMVMatrix;uniform mat4 uPMatrix;uniform mat4 uTexMatrix;uniform float uD;varying vec2 vT;' +
        'void main(){vec3 p=aVertexPosition;p.x+=sin((p.y+1.)*1.5708)*uD/190.;gl_Position=uPMatrix*uMVMatrix*vec4(p,1.);' +
        'vT=(uTexMatrix*vec4(aTextureCoord,0.,1.)).xy;vT=(vT-.5)/1.06+.5;}';
      var FS = 'precision mediump float;varying vec2 vT;uniform sampler2D uTex;uniform float uO;void main(){vec4 c=texture2D(uTex,vT);float a=c.a*uO;gl_FragColor=vec4(c.rgb*a,a);}';
      var planes = [], d = 0, sz;
      var show = glShow;
      function build(els) {
        planes.forEach(function (p) { try { p.textures.forEach(function (t) { t._dispose(true); }); p.remove(); } catch (e) {} }); planes = [];
        if (failed) return;
        els.forEach(function (el) {
          var m = el.querySelector('[data-rl-media]'), img = m && m.querySelector('img'); if (!img) return;
          img.setAttribute('data-sampler', 'uTex');
          var p = new Plane(cur, m, { vertexShader: VS, fragmentShader: FS, widthSegments: 2, heightSegments: 24,
            drawCheckMargins: { top: 0, right: 200, bottom: 0, left: 200 },
            uniforms: { d: { name: 'uD', type: '1f', value: 0 }, o: { name: 'uO', type: '1f', value: 0 } } });
          p.__el = el; p.__m = m;
          p.onReady(function () { el.__glReady = true; if (G.contains(m)) show(el, true); sz = 0; });
          planes.push(p);
        });
      }
      function frame(v) {
        if (failed) return;
        // taille OU position de la bande changée (page qui défile, épinglage) : curtains remesure sa toile et ses plans,
        // sinon les photos WebGL restent à l'ancienne place et les cartes paraissent vides (bug vu dans la vidéo de Kevin, 05/12)
        var br = box.getBoundingClientRect(), z = box.clientWidth + 'x' + box.clientHeight + '@' + Math.round(br.left) + ',' + Math.round(br.top);
        if (z !== sz) { // mesure sans les animations en cours (sinon le plan garde la taille réduite)
          sz = z; var ms = [].slice.call(G.querySelectorAll('[data-rl-media]')), keep = ms.map(function (m) { return m.style.transform; });
          ms.forEach(function (m) { m.style.transform = 'none'; }); cur.resize(); ms.forEach(function (m, i) { m.style.transform = keep[i]; });
        }
        var t = Math.max(-34, Math.min(34, v || 0)); d += (t - d) * .1; if (Math.abs(d) < .01) d = 0;
        for (var i = 0; i < planes.length; i++) {
          var p = planes[i], inG = G.contains(p.__m); p.visible = inG; if (!inG) continue;
          p.updatePosition(); p.uniforms.d.value = d; p.uniforms.o.value = p.__el.__gl ? +gsap.getProperty(p.__m, 'opacity') : 0;
        }
        cur.render();
      }
      return { build: build, frame: frame };
    })();

    /* ---------- Carrousel infini (démo 28/10 → 03/11) ---------- */
    var quiet = false, cards = [], W = 0, H = 0, STEP = 0, SPAN = 0, L = 0, R = 0, Z = 0, B = 1, locked = false, dragged = false, open = null, VEL = 0, lastSize = 0, ROOM = 0;
    function vw() { return G.clientWidth; }
    var MOBILE = matchMedia('(max-width: 479px)'); // palier Mobile de Webflow (≤ 479)
    function measure() {
      var r = rem(), nm = cards[0] && cards[0].el.querySelector('[data-rl-name]');
      ROOM = Math.ceil((nm ? nm.offsetHeight + parseFloat(getComputedStyle(nm).marginBottom) : 1.375 * r) + .75 * r) + 4; // titre + place du survol
      var mx = parseFloat(G.getAttribute('data-rl-max')) || 30, top;
      if (MOBILE.matches) { // mobile : photos calées sur la largeur (une grande au centre, les voisines qui dépassent), la bande prend leur hauteur
        W = Math.round(vw() * (parseFloat(G.getAttribute('data-rl-mobile')) || .7)); H = Math.round(W * 449 / 333);
        G.style.height = (H + ROOM) + 'px'; top = ROOM;
      } else {
        if (G.style.height) G.style.height = '';
        H = Math.min(G.clientHeight - ROOM, Math.round(mx * r)); W = Math.round(H * 333 / 449);
        top = G.clientHeight - H; // collé aux filtres : l'espace libre (écran très haut) passe au-dessus
      }
      STEP = W + Math.round(1.25 * r);
      cards.forEach(function (c) { var s = c.el.style; s.position = 'absolute'; s.left = '0px'; s.top = top + 'px'; s.width = W + 'px'; s.height = H + 'px'; s.willChange = 'transform'; });
      SPAN = cards.length * STEP;
    }
    function build(list) {
      cards.forEach(function (c) { c.el.remove(); }); cards = [];
      var reps = 1;
      list.forEach(function (it) { addCard(it, 0); }); measure(); // première série, puis mesure réelle (hauteur du titre)
      while (list.length * reps * STEP < vw() + 2 * STEP) reps++;
      for (var r = 1; r < reps; r++) list.forEach(function (it) { addCard(it, r); });
      measure(); gl && gl.build(cards.map(function (c) { return c.el; }));
    }
    function addCard(it, r) {
      var b = it.tpl.cloneNode(true); b.setAttribute('type', 'button'); b.tabIndex = r ? -1 : 0; if (r) b.setAttribute('aria-hidden', 'true');
      b.setAttribute('aria-label', (it.before ? 'Voir l’avant / après : ' : 'Agrandir la réalisation : ') + it.cat);
      var img = b.querySelector('img'); if (img) { img.draggable = false; img.loading = 'eager'; img.removeAttribute('srcset'); img.removeAttribute('sizes');
        if (gl) { img.crossOrigin = 'anonymous'; img.src = it.src + (it.src.indexOf('?') < 0 ? '?gl=1' : '&gl=1'); } }
      var c = { el: b, it: it, x: 0 }; b.addEventListener('click', function () { if (!dragged) openCard(c); });
      b.addEventListener('focus', function () { if (quiet || !b.matches(':focus-visible')) return; if (c.x < 0 || c.x + W > vw()) L += c.x - (vw() - W) / 2; });
      G.appendChild(b); cards.push(c);
    }
    function place() {
      var off = (vw() - W) / 2;
      cards.forEach(function (c, i) { var x = gsap.utils.wrap(-STEP, SPAN - STEP, i * STEP - R + off); c.x = x; c.el.style.transform = 'translate3d(' + x + 'px,0,0) scale(' + B + ')'; });
    }
    gsap.ticker.add(function (t, dt) {
      var size = G.clientWidth + G.clientHeight * 1e4;
      if (!open && size !== lastSize) { measure(); place(); lastSize = G.clientWidth + G.clientHeight * 1e4; }
      if (open || !STEP) return;
      var r = Math.min(4, Math.max(.25, (dt || 16.7) / 16.7)), d = L - R;
      R = Math.abs(d) < .01 ? L : R + d * (1 - Math.pow(1 - .055, r));
      var v = (R - Z) / r, target = reduce || gl ? 1 : 1 - Math.min(70, Math.abs(v)) * .0033; VEL = v;
      B += (target - B) * (1 - Math.pow(1 - .06, r)); if (Math.abs(B - 1) < 1e-4 && target === 1) B = 1;
      Z = R; place();
    });
    gsap.ticker.add(function () { if (gl) { gl.frame(open ? 0 : VEL); if (open) VEL = 0; } });
    if (window.Observer) Observer.create({ target: G, type: 'touch,pointer', dragMinimum: 3, lockAxis: true,
      onPress: function () { dragged = false; },
      onDrag: function (e) { if (locked || e.axis === 'y') return; dragged = true; G.classList.add('is-drag'); L -= e.deltaX; R -= e.deltaX; },
      onDragEnd: function (e) { G.classList.remove('is-drag'); if (!locked && e.axis !== 'y') L -= e.velocityX * .3; setTimeout(function () { dragged = false; }); } });
    // Molette = carrousel, comme la démo : l'écran (en-tête + bande + filtres) est épinglé et le défilement vertical
    // de la page (Lenis) fait tourner le carrousel ; après PIN écrans, l'épinglage se relâche et la page descend au footer.
    // Molette (Kevin, 05/12) : page tout en haut + souris sur les photos = le carrousel tourne (comme la démo) ;
    // ailleurs (en-tête, filtres) ou dès que la page est descendue = la page défile jusqu'au footer. Trackpad horizontal = carrousel.
    var SPEED = 2;
    function pageY() { return window.NK && NK.lenis ? NK.lenis.scroll : scrollY; }
    G.addEventListener('wheel', function (e) {
      if (open) return;
      var horiz = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      if (!horiz && pageY() > 4) return; // page déjà descendue : on la laisse défiler
      e.preventDefault(); e.stopPropagation(); // en haut de page, la molette sur les photos ne fait jamais descendre la page
      if (!locked) L += (horiz ? e.deltaX : e.deltaY) * SPEED; // (pendant un filtre ou une fermeture : avalée, sinon la page partait)
    }, { passive: false });
    F.style.scrollbarWidth = 'none'; // barre de filtres défilante sans barre grise (tablette / mobile)
    G.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { L += STEP; e.preventDefault(); } if (e.key === 'ArrowLeft') { L -= STEP; e.preventDefault(); } });
    addEventListener('resize', function () { dotTo(dotBtn, false); if (!open) { measure(); place(); } });

    /* ---------- Survol d'une vignette (souris seulement) ---------- */
    if (fine && !reduce) {
      var hov = function (card, on) {
        var inner = card.querySelector('[data-rl-inner]'); if (!inner || inner.parentNode !== card) return;
        var r = rem(); gsap.to(inner, { y: on ? -.5 * r : 0, duration: .6, ease: 'power2.out', overwrite: 'auto', force3D: false });
        gsap.to(inner.querySelector('img'), { y: on ? .25 * r : 0, duration: .6, ease: 'power2.out', overwrite: 'auto' });
        var s = inner.querySelectorAll('[data-rl-name] > *');
        if (on && s.length && !gsap.isTweening(s[0])) gsap.fromTo(s, { yPercent: 0 }, { yPercent: -100, duration: .4, ease: 'power2.out', force3D: false });
      };
      var cardOf = function (e) { return e.target.closest && e.target.closest('[data-rl-band] [data-rl-card]'); };
      document.addEventListener('mouseover', function (e) { var c = cardOf(e); if (!c || c.contains(e.relatedTarget) || open || G.classList.contains('is-drag')) return; hov(c, 1); });
      document.addEventListener('mouseout', function (e) { var c = cardOf(e); if (c && !c.contains(e.relatedTarget) && !open) hov(c, 0); });
    }

    /* ---------- Filtre : sortie en cascade + flou, puis entrée ---------- */
    var current = 'Tout';
    function photos(l) { return l.map(function (c) { return c.el.querySelector('[data-rl-media]'); }); }
    function titles(l) { return [].concat.apply([], l.map(function (c) { return [].slice.call(c.el.querySelectorAll('[data-rl-name] > *')); })); }
    function visible() { return cards.filter(function (c) { return c.x + W > 0 && c.x < vw(); }).sort(function (a, b) { return a.x - b.x; }); }
    function filter(name, btn) {
      if (name === current || locked || open) return; locked = true; current = name;
      BTNS.forEach(function (b) { var on = b === btn; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.classList.toggle('is-active', on); });
      dotTo(btn, true);
      var out = photos(visible()), k = reduce ? .3 : 1, tl = gsap.timeline({ onComplete: swap });
      tl.to(out, { opacity: 0, scale: .96, yPercent: -2.5, duration: .28 * k, ease: 'power2.in', stagger: .09 * k }, .04)
        .to(titles(cards), { yPercent: 100, duration: .4, ease: 'power2.out', force3D: false }, 0);
      var w = Math.max(.29, .04 + (out.length - 1) * .09 + .28) * k;
      if (!reduce) tl.to(G, { filter: 'blur(10px)', opacity: .88, duration: .22, ease: 'power2.in' }, Math.max(w - .12, 0));
      function swap() {
        build(name === 'Tout' ? ITEMS : ITEMS.filter(function (it) { return it.label === name; }));
        L = R = Z = 0; B = 1; place();
        var inn = photos(visible()); gsap.set(photos(cards), { opacity: 0 }); gsap.set(titles(cards), { yPercent: 100 });
        gsap.timeline({ onComplete: function () { locked = false; } })
          .to(G, { filter: 'blur(0px)', opacity: 1, duration: .48 * k, ease: 'power2.out', clearProps: 'filter' }, 0)
          .fromTo(inn, { opacity: 0, scale: .88, yPercent: 3.5 }, { opacity: 1, scale: 1, yPercent: 0, duration: .52 * k, ease: 'power3.out', stagger: .055 * k }, 0)
          .to(titles(cards), { yPercent: 0, duration: .4, ease: 'power2.out', force3D: false }, 0)
          .set(photos(cards), { opacity: 1 });
      }
    }

    /* ---------- Ouverture : la photo vole au centre (tourné de page WebGL), fond flouté, comparateur ---------- */
    document.body.appendChild(O); // calque fixe au-dessus de tout (en-tête compris)
    var BD = O.querySelector('[data-rl-backdrop]'), S = O.querySelector('[data-rl-stage]'), X = O.querySelector('[data-rl-close]'), CAP = O.querySelector('[data-rl-caption]');
    var NAME = CAP.querySelector('[data-rl-name]'), HINT = CAP.querySelector('[data-rl-hint]'), ACT = CAP.querySelector('[data-rl-actions]');
    var GO = ACT && ACT.querySelector('a');
    X.setAttribute('type', 'button');
    var vol = (function () { // realisations-vol.js 0.4.0 (tourné de page validé par Kevin le 03/11)
      if (!window.Curtains || !window.Plane || reduce) return null;
      var box = document.createElement('div'); box.style.cssText = 'position:absolute;inset:0;z-index:4;pointer-events:none'; O.appendChild(box);
      var cur; try { cur = new Curtains({ container: box, pixelRatio: Math.min(2, devicePixelRatio), watchScroll: false, autoRender: false, depth: false, premultipliedAlpha: true }); }
      catch (e) { box.remove(); return null; }
      cur.renderer.cache.getTextureFromSource = function () { return undefined; };
      var failed = false; cur.onError(function () { failed = true; });
      var VS = 'attribute vec3 aVertexPosition;attribute vec2 aTextureCoord;uniform mat4 uMVMatrix;uniform mat4 uPMatrix;uniform mat4 uTexMatrix;' +
        'uniform vec2 uH;uniform vec2 uC;uniform float uF;uniform float uD;uniform float uP;uniform float uS;uniform float uB;varying vec2 vT;' +
        'vec3 rot(vec3 v,vec3 a,float t){a=normalize(a);return v*cos(t)+cross(a,v)*sin(t)+a*dot(a,v)*(1.-cos(t));}' +
        'void main(){vec3 p=aVertexPosition;float u=p.x*.5+.5;float f=smoothstep(u*uS,.8+u*.2,uF);' +
        'vec3 q=rot(vec3(p.xy*.5,0.),vec3(uB*(1.-f),1.,0.),3.14159265*f);vec2 Q=q.xy*uH*2.;float z=q.z*2.*uH.x*uP;' +
        'float k=uD/(uD-z);Q=(uC+Q)*k-uC;p.xy=Q/uH;p.z=0.;gl_Position=uPMatrix*uMVMatrix*vec4(p,1.);' +
        'vT=(uTexMatrix*vec4(aTextureCoord,0.,1.)).xy;vT=(vT-.5)/1.06+.5;}';
      var FS = 'precision mediump float;varying vec2 vT;uniform sampler2D uTex;uniform float uO;void main(){vec2 t=gl_FrontFacing?vT:vec2(1.-vT.x,vT.y);vec4 c=texture2D(uTex,t);float a=c.a*uO;gl_FragColor=vec4(c.rgb*a,a);}';
      var plane = null, ready = false, m0 = null, tw = null, on = false;
      function drop() { if (plane) { try { plane.textures.forEach(function (t) { t._dispose(true); }); plane.remove(); } catch (e) {} } plane = null; ready = false; m0 = null; }
      function prep(m) {
        if (failed || m === m0) return; drop();
        var im = m && m.querySelector('img'); if (!im) return; m0 = m; im.setAttribute('data-sampler', 'uTex');
        var p = plane = new Plane(cur, m, { vertexShader: VS, fragmentShader: FS, widthSegments: 60, heightSegments: 30, cullFace: 'none',
          drawCheckMargins: { top: 900, right: 900, bottom: 900, left: 900 },
          uniforms: { h: { name: 'uH', type: '2f', value: [1, 1] }, c: { name: 'uC', type: '2f', value: [0, 0] }, f: { name: 'uF', type: '1f', value: 0 },
            d: { name: 'uD', type: '1f', value: 1000 }, p: { name: 'uP', type: '1f', value: .35 }, s: { name: 'uS', type: '1f', value: .3 },
            b: { name: 'uB', type: '1f', value: .5 }, o: { name: 'uO', type: '1f', value: 0 } } });
        p.onReady(function () { if (p === plane) ready = true; });
        var n = 0; (function warm() { if (p !== plane || ready || on || failed || n++ > 180) return; cur.render(); requestAnimationFrame(warm); })();
      }
      function apply(r, f, o) {
        plane.resize(); var u = plane.uniforms, Wb = box.clientWidth, Hb = box.clientHeight;
        u.h.value = [r.width / 2, r.height / 2]; u.c.value = [r.left + r.width / 2 - Wb / 2, Hb / 2 - (r.top + r.height / 2)];
        u.d.value = 1.2 * Hb; u.f.value = f; u.o.value = o; cur.render();
      }
      function start(m, t) { if (failed || !ready || m !== m0) return; tw = t; on = true; apply(m0.getBoundingClientRect(), 0, 1); m0.style.visibility = 'hidden'; }
      function stop() { if (!on) return; on = false; tw = null; m0.style.visibility = ''; plane.uniforms.o.value = 0; cur.render(); }
      gsap.ticker.add(function () { if (!on) return; var p = tw ? tw.progress() : 1; apply(m0.getBoundingClientRect(), (1 - Math.cos(Math.PI * p)) / 2, 1); });
      return { prep: prep, start: start, stop: stop };
    })();
    var EASE = 'expo.inOut', DUR = reduce ? .01 : 1.1, extra = [], reveal, labels = [], others = [], pos = { v: 0 };
    function othersOf(c) {
      return visible().filter(function (o) { return o !== c; }).sort(function (a, b) { return Math.abs(a.x - c.x) - Math.abs(b.x - c.x); })
        .map(function (o) { return o.el.querySelector('[data-rl-media]'); });
    }
    function stageSize() {
      var small = innerWidth < 768, h = Math.min(innerHeight * (small ? .58 : .74), (innerWidth - (small ? 40 : 140)) * 449 / 333), w = h * 333 / 449;
      h = Math.round(h / 2) * 2; w = Math.round(w / 2) * 2; S.style.width = w + 'px'; S.style.height = h + 'px';
    }
    function fly(inner, from, to, dest, done) {
      O.appendChild(inner); var im = inner.querySelector('img'); gsap.killTweensOf([inner, im], 'y'); gsap.set(im, { y: 0 });
      gsap.set(inner, { position: 'absolute', zIndex: 3, y: 0, left: from.left, top: from.top, width: from.width, height: from.height });
      var tw = gsap.to(inner, { left: to.left, top: to.top, width: to.width, height: to.height, duration: DUR, ease: EASE,
        onComplete: function () { vol && vol.stop(); gsap.set(inner, { clearProps: 'position,zIndex,left,top,width,height' }); dest.prepend(inner); done && done(); } });
      vol && vol.start(inner.querySelector('[data-rl-media]'), tw);
    }
    function compare(inner, it) { // clone du gabarit du Designer
      var av = TPL.querySelector('[data-rl-avant]').cloneNode(true), hd = TPL.querySelector('[data-rl-handle]').cloneNode(true);
      var lbs = [].map.call(TPL.querySelectorAll('[data-rl-label]'), function (l) { return l.cloneNode(true); });
      var img = document.createElement('img'); img.className = 'realisations-compare__img'; img.src = it.before; img.alt = it.beforeAlt; img.draggable = false; av.appendChild(img);
      var set = function (v) { pos.v = Math.max(0, Math.min(100, v)); av.style.clipPath = 'inset(0 ' + (100 - pos.v) + '% 0 0)'; hd.style.left = pos.v + '%'; hd.setAttribute('aria-valuenow', Math.round(pos.v)); };
      hd.style.touchAction = 'none'; av.style.clipPath = 'inset(0 100% 0 0)';
      inner.append.apply(inner, [av, hd].concat(lbs));
      var drag = function (e) { var r = inner.getBoundingClientRect(); gsap.killTweensOf(pos); set((e.clientX - r.left) / r.width * 100); };
      // pas de sélection : glisser sélectionnait la photo et Chrome l'assombrissait (overlay gris, vidéo de Kevin 05/12)
      inner.style.userSelect = inner.style.webkitUserSelect = 'none'; inner.style.touchAction = 'none';
      inner.onpointerdown = function (e) { e.preventDefault(); drag(e); inner.setPointerCapture(e.pointerId); inner.onpointermove = drag; };
      inner.onpointerup = function () { inner.onpointermove = null; };
      hd.onkeydown = function (e) { if (e.key === 'ArrowLeft') { set(pos.v - 5); e.preventDefault(); } if (e.key === 'ArrowRight') { set(pos.v + 5); e.preventDefault(); } };
      return { els: [av, hd].concat(lbs), fade: [hd].concat(lbs), set: set };
    }
    function openCard(c) {
      if (open || locked) return; open = c; locked = true; B = 1; place();
      window.NK && NK.stopScroll && NK.stopScroll('realisations');
      var inner = c.el.querySelector('[data-rl-inner]'); stageSize(); vol && vol.prep(inner.querySelector('[data-rl-media]'));
      glShow(c.el, false); // hors de la bande, c'est la photo HTML qui s'affiche (la courbure WebGL ne la suit pas)
      NAME.textContent = c.it.cat; HINT.style.display = c.it.before ? '' : 'none';
      if (GO) { GO.setAttribute('href', c.it.href); GO.setAttribute('aria-label', 'Découvrir le soin ' + c.it.cat); }
      O.classList.add('is-open'); O.setAttribute('aria-label', (c.it.before ? 'Avant / après : ' : 'Réalisation : ') + c.it.cat);
      others = othersOf(c); var pre = !reduce && others.length ? .42 : 0;
      labels = [].slice.call(G.querySelectorAll('[data-rl-name] > *')); gsap.killTweensOf(labels);
      labels.forEach(function (s) { if (gsap.getProperty(s, 'yPercent') < -50) gsap.set(s, { yPercent: 0 }); });
      gsap.to(labels, { yPercent: 100, duration: .4, ease: 'power2.out', force3D: false });
      if (pre) gsap.to(others, { scale: .9, duration: .65, ease: 'power3.out', stagger: .035 });
      gsap.delayedCall(pre, function () {
        gsap.to(BD, { opacity: 1, duration: DUR * .8, ease: 'power2.out' });
        fly(inner, inner.getBoundingClientRect(), S.getBoundingClientRect(), S, function () {
          var cmp = c.it.before ? compare(inner, c.it) : null; extra = cmp ? cmp.els : []; locked = false;
          reveal = gsap.timeline().to((cmp ? cmp.fade : []).concat([CAP, X]), { opacity: 1, duration: .5, ease: 'power2.out', stagger: .05 }, 0);
          if (cmp) { cmp.set(0); reveal.to(pos, { v: 50, duration: reduce ? .01 : 1.2, ease: 'power3.inOut', onUpdate: function () { cmp.set(pos.v); } }, 0); }
          X.focus({ preventScroll: true });
        });
      });
    }
    function close() {
      if (!open || locked) return; locked = true; var c = open, inner = S.querySelector('[data-rl-inner]'); reveal && reveal.kill();
      gsap.to(extra.concat([CAP, X]), { opacity: 0, duration: .3, ease: 'power2.in', onComplete: function () {
        extra.forEach(function (e) { e.remove(); }); extra = []; inner.onpointerdown = inner.onpointermove = inner.onpointerup = null; inner.style.touchAction = '';
        measure(); place();
        fly(inner, inner.getBoundingClientRect(), c.el.getBoundingClientRect(), c.el, function () {
          if (c.el.__glReady) glShow(c.el, true); // de retour dans la bande : la photo WebGL reprend la main
          open = null; locked = false; O.classList.remove('is-open'); quiet = true; c.el.focus({ preventScroll: true }); quiet = false;
          window.NK && NK.startScroll && NK.startScroll('realisations');
          gsap.fromTo(labels, { yPercent: 100 }, { yPercent: 0, duration: .4, ease: 'power2.out', force3D: false });
        });
        gsap.to(BD, { opacity: 0, duration: DUR * .8, ease: 'power2.inOut', delay: DUR * .2 });
        if (others.length) gsap.to(others, { scale: 1, duration: .7, ease: 'power3.out', stagger: .035, delay: DUR * .6,
          onComplete: function () { gsap.set(this.targets(), { clearProps: 'scale' }); } });
      } });
    }
    X.addEventListener('click', close); BD.addEventListener('click', close);
    addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

    /* ---------- Démarrage ---------- */
    build(ITEMS); place();
    gsap.from(photos(visible()), { opacity: 0, scale: .88, yPercent: 3.5, duration: .9, ease: 'power3.out', stagger: .07, delay: .1 });
    gsap.fromTo(titles(cards), { yPercent: 100 }, { yPercent: 0, duration: .4, ease: 'power2.out', delay: .1, force3D: false });
    window.RealisationsPage = { version: '1.4.0', items: ITEMS.length, webgl: !!gl, vol: !!vol };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
