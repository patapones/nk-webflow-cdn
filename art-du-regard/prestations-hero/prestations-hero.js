/*!
 * PrestationsHero v2.1.0 (02/12/2026) · héros de la page « Prestations et tarifs » (L'Art du Regard) · module NK Studio créa
 * Montage : ArtDuRegard/13-webflow/prestations-tarifs-montage.md (choix de Kevin du 02/12 : animation EN BOUCLE,
 * piste « envol » du 07/11, réf. vidéo Flying Media Scroll ; les photos s'effacent à l'approche des bords).
 *
 * Ciblage par attributs uniquement : [data-envol] (section), [data-envol-stage], [data-envol-photo] (images),
 * [data-envol-heading], [data-envol-text], [data-envol-scroll]. Mise en page dans le Style panel : sans JavaScript
 * (canevas du Designer, mouvement réduit), les photos restent posées en mosaïque comme dans Figma.
 *
 * Flux : chaque photo naît petite, floue et transparente près du centre (au fond), avance à vitesse constante vers
 * le visiteur en s'écartant (projection en perspective calculée ici), devient nette, puis s'efface en fondu avant
 * d'atteindre le bord de l'écran ; elle repart alors du fond avec une autre photo de la réserve. Départs répartis
 * tout autour (angle d'or). Flux déjà plein à l'ouverture. Une seule vitesse, aucun arrêt ni redémarrage.
 * Arrêt quand le héros sort de l'écran ou que l'onglet est masqué (reprise au même point).
 * Textes : entrée unique à l'ouverture. Trait « Faire défiler » : même boucle que l'accueil (courbe symétrique, 3,2 s).
 * Script hébergé « PrestationsHero », HEAD de la page (ni async ni defer) : masque les textes avant le premier affichage.
 * Aucune dépendance (requestAnimationFrame + Web Animations).
 *
 * v1.1.0 (02/12, retour de Kevin : petits défauts d'affichage des photos) : photos chargées tout de suite (plus de
 * chargement différé « lazy » de Webflow) et jamais montrées avant d'être chargées ; leur format est recalculé au
 * chargement sans les déplacer.
 * v1.2.0 (02/12, Kevin) : photos dispersées sur tout l'écran jusqu'aux coins (naissance répartie par quarts d'écran,
 * centre plus aéré, vraie perspective depuis le point de fuite) ; profondeur de champ : floue au loin, nette à
 * mi-distance, de nouveau floue quand elle s'approche trop de l'œil ; les photos s'effacent en traversant la zone du
 * paragraphe (texte passé en couleur normale, sans Difference, dans le Style panel).
 * v1.2.1 (02/12) : une photo sur trois naît près du centre et grossit jusqu'au flou de près (les autres s'effaçaient
 * au bord avant d'être assez proches) ; léger flou en approchant du bord. Testé en ligne : 9 photos visibles en
 * moyenne, gros plans jusqu'à 2,4× floutés jusqu'à ~4 px, aucune photo sur le paragraphe, pire image 11 ms.
 * v1.3.0 (02/12, Kevin : trop de photos qui se chevauchent, l'œil part dans tous les sens) : moins de photos à la fois
 * (7 desktop, 6 tablette, 5 mobile), départs espacés dans le temps, et chaque départ est choisi parmi 16 essais pour
 * que sa trajectoire croise le moins possible celles des autres (simulation du voyage, 1.5rem d'écart souhaité).
 * v1.4.0 (02/12, Kevin : des photos apparaissent et disparaissent d'un coup) : l'opacité ne change jamais plus vite
 * qu'un fondu de 0,7 s ; une photo ne repart qu'une fois effacée ; fin du voyage toujours en fondu ; les départs qui
 * resteraient visibles trop peu de temps ou traverseraient la zone du paragraphe sont écartés.
 * v1.5.0 (02/12, Kevin : des photos grossissent trop vite au milieu, sur le titre) : la taille ne dépend plus du
 * temps mais de la distance au centre : petites près du titre (0,38), elles grossissent en filant vers les bords
 * (jusqu'à ~1,9) ; flou de près au-delà de 1,15 ; moins de départs près du centre (15 %, et pas au centre même).
 * v1.6.0 (02/12, Kevin : certaines apparaissent déjà trop grandes) : chaque photo naît à la petite taille (0,38) quel
 * que soit son point de départ, puis grossit selon le chemin parcouru entre sa naissance et le bord ; départs un peu
 * plus près du centre pour laisser un vrai trajet de grossissement ; la taille part du moment où la photo devient
 * visible. Effet tunnel (Kevin) : le point de fuite est le centre du titre ; les photos naissent juste autour du titre
 * (jamais derrière) et filent vers l'extérieur, l'œil est ramené au titre. Une seule vie par photo (fondu de sortie
 * verrouillé) ; « Faire défiler » gardé dégagé comme le paragraphe ; 6 / 5 / 4 photos en vol, 2.5rem d'écart souhaité.
 * Testé en ligne (desktop, 834, 600, 390) : apparition à 90-120 px (desktop), présence ≥ 3,4 s, aucune photo sur le
 * titre, le texte ni « Faire défiler », chevauchements francs ~0,1 par image, pire image 11 ms.
 * v1.7.0 (02/12, Kevin : trop de photos partent à droite, peu à gauche, en haut, en bas ; trop de chevauchements) :
 * départs équilibrés tout autour du titre (8 secteurs : on vise d'abord ceux qui sont vides, jamais deux fois de suite le
 * même), naissances à des distances plus variées, chevauchement toujours évité par simulation ; moins de photos
 * et un seul départ à la fois, espacés régulièrement (6 / 5 / 4 en vol, un départ toutes les ~0,8 s en desktop).
 * Focale (Kevin) : point de fuite au centre du héros ; 8 % des photos partent de derrière le titre, les autres juste
 * autour ; équilibre haut / bas / gauche / droite par secteurs (le moins rempli d'abord).
 * v1.8.0 (02/12, Kevin : des photos apparaissent et disparaissent d'un coup ; plus de départs derrière le titre ; toutes
 * petites au centre, elles grossissent vers l'extérieur puis s'effacent) : plus de coupure d'un bloc à l'approche d'un
 * bord ou d'une mention : l'effacement suit l'approche (jamais de retour) ; un tiers part de derrière le titre, les
 * autres au bord du titre (plus de naissance près des bords) ; naissance plus petite (0,24) et grossissement plus
 * marqué vers les bords ; voyage un peu plus lent (8,5 s), fondus d'au moins 0,9 s.
 * v1.9.0 (02/12, Kevin : des photos disparaissent avant d'avoir atteint leur taille et quitté le héros ; elles stagnent
 * près du titre) : la perspective pure est remplacée par un trajet garanti, du point de naissance jusqu'au-delà du bord :
 * départ franc (60 % de la vitesse moyenne) puis accélération douce, taille maximale en arrivant au bord, effacement
 * seulement en sortant du héros ; trajets choisis pour ne pas traverser le paragraphe ; près de lui, la photo grossit
 * un peu moins (jusqu'à 40 %) pour passer à côté, ce qui garde le coin bas-gauche servi ; « Faire défiler » reste au-dessus
 * des photos ; voyage 7,5 s. Testé : aucune photo effacée avant le bord, 8 secteurs servis, aucune sur le texte.
 * v2.0.0 (02/12, Kevin : elles doivent toutes apparaître au centre ; les grandes semblent changer de trajectoire avant
 * de disparaître) : naissance au centre (derrière le titre), départ à vide au chargement (plus de photos posées en milieu
 * de trajet), taille proportionnelle à la distance au centre (vrai zoom en ligne droite : plus de cassure au bord) ;
 * dès qu'une photo arrive à proximité du bord (2rem), elle lance sa disparition (fondu de 0,8 s en continuant sa course).
 * v2.1.0 (02/12, Kevin : éviter le chevauchement des images) : le chevauchement n'est plus seulement évité « au mieux »,
 * il est interdit. Avant chaque départ, tout le voyage visible de la nouvelle photo (de la naissance à la fin de son fondu
 * de sortie) est simulé contre celui de chaque photo en vol : au moindre contact (marge de 0.75rem, flou compris), le
 * départ est écarté. Si aucun départ n'est possible, la photo attend un instant au lieu de partir sur une autre.
 */
(function () {
  'use strict';
  var W = window, D = document;
  if (W.__nkEnvol) return; W.__nkEnvol = true;
  var reduce = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;

  /* textes masqués avant l'affichage (seulement si le module tourne) */
  var css = D.createElement('style');
  css.id = 'nk-envol-css';
  css.textContent =
    'html.nk-envol-wait [data-envol-heading],html.nk-envol-wait [data-envol-text],html.nk-envol-wait [data-envol-scroll],' +
    'html.nk-envol-wait [data-envol-stage]{opacity:0}' +
    /* la scène forme un calque (z-index 0) : les photos restent sous le titre, qui garde son mode Difference */
    '[data-envol-stage].is-envol{z-index:0}' +
    '[data-envol-stage].is-envol [data-envol-photo]{left:50%!important;top:50%!important;right:auto!important;bottom:auto!important;' +
    'margin:0!important;visibility:visible!important;display:block!important;filter:none;opacity:0;will-change:transform,opacity;' +
    'backface-visibility:hidden;border-radius:.375rem!important}';
  (D.head || D.documentElement).appendChild(css);
  D.documentElement.classList.add('nk-envol-wait');
  /* filet de sécurité : jamais de textes cachés plus de 3 s */
  var safety = setTimeout(function () { D.documentElement.classList.remove('nk-envol-wait'); }, 3000);

  /* réglages */
  var LIFE = 7.5;           // durée d'un voyage, du titre jusqu'au-delà du bord (s)
  var A0 = 0.6;             // vitesse de départ (fraction de la vitesse moyenne) : pas de stagnation près du titre
  var REND = 1.4;           // fin du trajet : au-delà du bord (1 = bord du héros)
  var BLUR0 = 8;            // flou à la naissance (px)
  var NEAR = 1.15, BLURN = 7; // au-delà de cette taille, la photo redevient floue (trop près de l'œil)
  /* taille : toute petite à la naissance, elle grossit en approchant du bord, taille maximale au bord (Kevin, 02/12) */
  var G0 = 0.22;             // taille à la naissance (toutes petites)
  var RB0 = 0.11, RB1 = 0.2;  // distance de naissance au centre (0 = centre, 1 = bord) : au centre, derrière le titre
  var FADE = 0.8;           // durée d'un fondu complet (s)
  var EASE_OUT = 'cubic-bezier(.22,1,.36,1)';

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function start() {
    var root = D.querySelector('[data-envol]');
    var stage = root && root.querySelector('[data-envol-stage]');
    var all = stage ? [].slice.call(stage.querySelectorAll('[data-envol-photo]')) : [];
    if (!root || !stage || all.length < 3) { clearTimeout(safety); D.documentElement.classList.remove('nk-envol-wait'); return; }

    var birthGap = 1, edgeNear = 32, HARD = 12, tcx = 0, tcy = 0, vw, vh, base, inFlight, fadeDist, zone, fadeTxt, GAP, vpx = 0, vpy = 0, tbx = 0, tby = 0;
    var ttlEl = root.querySelector('[data-envol-heading]');
    var txtEl = root.querySelector('[data-envol-text]');
    var scrEl = root.querySelector('[data-envol-scroll]');
    var zones = [];
    function measure() {
      var r = root.getBoundingClientRect();
      vw = r.width; vh = r.height;
      var rem = parseFloat(getComputedStyle(D.documentElement).fontSize) || 16;
      var w = W.innerWidth;
      base = (w >= 992 ? 13 : w >= 480 ? 9 : 6.5) * rem;      // largeur d'une photo « à hauteur » (z = 0)
      inFlight = Math.min(w >= 992 ? 6 : w >= 480 ? 5 : 4, all.length);   // peu de photos à la fois (Kevin, 02/12)
      birthGap = LIFE * 0.7 / inFlight;                     // écart minimal entre deux départs (s)   // moins de photos à la fois (Kevin, 02/12)
      GAP = 2.5 * rem;                                      // espace souhaité entre deux photos
      HARD = 0.75 * rem;                                    // espace minimal : en dessous, le départ est refusé
      fadeDist = Math.min(vw, vh) * 0.16;
      fadeTxt = 1.5 * rem;
      edgeNear = 2 * rem;                                   // la disparition commence à cette distance du bord
      if (ttlEl) {                                           // point de fuite = centre du titre (effet tunnel)
        var hb = ttlEl.getBoundingClientRect(), m = 0.75 * rem;
        tcx = (hb.left + hb.right) / 2 - r.left - vw / 2; tcy = (hb.top + hb.bottom) / 2 - r.top - vh / 2;
        vpx = 0; vpy = 0;                                    // point de fuite : centre du héros (focale)
        tbx = hb.width / 2 + m; tby = hb.height / 2 + m;     // cadre autour du titre : les photos naissent au-delà
      }
      zones = [];                                            // zones à garder dégagées : paragraphe, « Faire défiler »
      [txtEl].forEach(function (z) {                         // « Faire défiler » reste au-dessus des photos (pas une zone : sinon la gauche serait fermée)
        if (!z) return;
        var b = z.getBoundingClientRect(), pad = 1 * rem;
        if (!b.width) return;
        zones.push({ l: b.left - r.left - vw / 2 - pad, r: b.right - r.left - vw / 2 + pad,
                     t: b.top - r.top - vh / 2 - pad, b: b.bottom - r.top - vh / 2 + pad });
      });
      zone = zones[0] || null;
    }
    measure();

    stage.classList.add('is-envol');
    /* photos chargées tout de suite ; format recalculé à l'arrivée de l'image (sans déplacement) */
    all.forEach(function (img) {
      img.loading = 'eager';
      if (!img.complete) img.addEventListener('load', function () {
        slots.forEach(function (s) { if (s.el === img) size(s); });
      });
    });
    var pool = all.slice();
    /* mélange léger pour varier l'ordre d'apparition */
    for (var i = pool.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = pool[i]; pool[i] = pool[j]; pool[j] = t; }

    /* naissance : on essaie plusieurs départs et on garde celui dont la trajectoire croisera le moins les autres photos
       (simulation sur la suite du voyage) ; jusqu'aux coins, centre aéré, une sur cinq près du centre (gros plan) */
    /* taille : chaque photo naît petite (G0) et grossit selon le chemin parcouru depuis sa naissance jusqu'au bord */
    /* trajet : du point de naissance (r0) jusqu'au-delà du bord (REND), départ franc puis accélération douce */
    function pathR(r0, t) { var e = t * (A0 + (1 - A0) * t); return r0 + (REND - r0) * e; }
    /* taille proportionnelle à la distance au centre : un vrai zoom en ligne droite, sans cassure (gk < 1 : grossit moins) */
    function gAt(r, r0, gk) { return G0 * (1 + (r / Math.max(r0, 0.05) - 1) * (gk === undefined ? 1 : gk)); }
    function proj(dx, dy, r0, w, h, t, gk) {
      var r = pathR(r0, t), x = dx * r * vw / 2, y = dy * r * vh / 2, g = gAt(r, r0, gk), hw = w * g / 2, hh = h * g / 2;
      var e = Math.min(vw / 2 - (Math.abs(x) + hw), vh / 2 - (Math.abs(y) + hh));
      return { l: x - hw, r: x + hw, t: y - hh, b: y + hh, a: 4 * hw * hh, on: r < 1.05, in: e > 0, rr: r, e: e };
    }
    /* fin de présence à l'écran : moment où elle arrive près du bord + durée du fondu de sortie */
    function tEndOf(dx, dy, r0, w, h, gk) {
      for (var t = 0; t < 1; t += 0.01) if (proj(dx, dy, r0, w, h, t, gk).e <= edgeNear) return Math.min(1.2, t + FADE / LIFE);
      return 1.2;
    }
    function crowd(s, dx, dy, r0, w, h, gk) {
      var score = 0;
      /* le trajet ne doit pas traverser le texte ni les mentions (sinon la photo s'effacerait en route) */
      for (var q = 0.1; q <= 0.91; q += 0.08) {
        var c = proj(dx, dy, r0, w, h, Math.max(q, s.t), gk);
        if (c.rr > 1.05) break;
        if (zones.some(function (zz) { return c.r > zz.l - fadeTxt && c.l < zz.r + fadeTxt && c.b > zz.t - fadeTxt && c.t < zz.b + fadeTxt; })) return Infinity;
      }
      /* chevauchement interdit : tout le voyage visible des deux photos est simulé pas à pas (Kevin, 02/12) */
      var te = tEndOf(dx, dy, r0, w, h, gk), H = 0.012;
      for (var i = 0; i < slots.length; i++) {
        var o = slots[i]; if (o === s || o.wait || o.dx === undefined || o.gone) continue;
        var oe = o.tEnd; if (o.touch) oe = Math.min(oe, o.t + (o.o || 0) * FADE / LIFE + 0.01);
        var n = Math.min(te, oe - o.t);
        for (var k = 0; k * H <= n; k++) {
          var a = proj(dx, dy, r0, w, h, k * H, gk), b = proj(o.dx, o.dy, o.r0, o.w, o.h, o.t + k * H, o.gk);
          var gap = Math.max(a.l - b.r, b.l - a.r, a.t - b.b, b.t - a.b);
          if (gap < HARD) return Infinity;
          if (gap < GAP) score += (GAP - gap) / GAP;
        }
      }
      return score;
    }
    /* secteur (8 parts autour du titre) d'une position à l'écran */
    var SECT = 8, lastSect = -1;
    function sectorOf(x, y) {
      var a = Math.atan2((y - vpy) / (vh / 2), (x - vpx) / (vw / 2));
      return Math.floor(((a + Math.PI) / (2 * Math.PI)) * SECT) % SECT;
    }
    function dress(s) {
      var img = s.el;
      var ar = (img.naturalWidth && img.naturalHeight) ? img.naturalHeight / img.naturalWidth : 1.26;
      /* équilibre : on compte les photos déjà en vol dans chaque secteur et on vise d'abord les secteurs vides
         (haut, bas, gauche, droite, diagonales), pour que les départs se répartissent tout autour */
      var count = [], order = [], i;
      for (i = 0; i < SECT; i++) { count.push(0); order.push(i); }
      slots.forEach(function (o) {
        if (o === s || o.wait || o.dx === undefined) return;
        var rr = pathR(o.r0, Math.min(o.t, 1));
        count[sectorOf(o.dx * rr * vw / 2, o.dy * rr * vh / 2)]++;
      });
      if (lastSect >= 0) count[lastSect] += 0.5;               // pas deux départs de suite au même endroit
      order.sort(function (p, q) { return (count[p] - count[q]) || (Math.random() - 0.5); });
      var best = null;
      for (var si = 0; si < SECT && !best; si++) {             // le secteur le moins rempli d'abord ; on n'en change que s'il est impossible
        var sec = order[si], cand = null;
        for (var c = 0; c < 10; c++) {
          /* naissance autour du titre (jamais derrière), à des distances variées, puis elles filent vers l'extérieur */
          var a = ((sec + 0.12 + Math.random() * 0.76) / SECT) * 2 * Math.PI - Math.PI, ca = Math.cos(a), sa = Math.sin(a);
          var f = 0.85 + Math.random() * 0.3, w = base * f, pw = w * G0 / 2, ph = pw * ar;
          /* naissance au centre du héros (derrière le titre), toutes petites : elles en sortent et filent vers les bords */
          var rr = RB0 + Math.random() * (RB1 - RB0);
          var nx = ca * rr, ny = sa * rr;
          var bx = Math.abs(vpx + nx * vw / 2) + pw, by = Math.abs(vpy + ny * vh / 2) + ph;
          if (bx > vw * 0.44 || by > vh * 0.44) continue;        // trop près du bord (très petit écran) : écarté
          var px = vpx + nx * vw / 2, py = vpy + ny * vh / 2;
          var born = zones.some(function (zz) { return px + pw > zz.l && px - pw < zz.r && py + ph > zz.t && py - ph < zz.b; });
          if (born) continue;                                 // jamais une naissance sur le texte ou « Faire défiler »
          var m = Math.max(Math.abs(nx), Math.abs(ny), 0.02);
          /* près du paragraphe, la photo grossit un peu moins pour passer à côté (le coin reste servi) */
          var gk = 1, sc = Infinity, GKS = [1, 0.75, 0.55, 0.4];
          for (var gi = 0; gi < GKS.length && sc === Infinity; gi++) { gk = GKS[gi]; sc = crowd(s, nx / m, ny / m, m, w, w * ar, gk); }
          if (sc === Infinity) continue;                      // trajet vers le texte ou contact avec une autre photo : écarté
          sc += (1 - gk) * 2;                                 // à égalité, on préfère une photo qui grossit pleinement
          if (!cand || sc < cand.sc) cand = { nx: nx, ny: ny, f: f, sc: sc, sec: sec, gk: gk };
        }
        if (cand) best = cand;
      }
      if (!best) return false;                              // aucun départ sans contact : la photo attend un instant
      lastSect = best.sec;
      var bm = Math.max(Math.abs(best.nx), Math.abs(best.ny), 0.02);
      s.dx = best.nx / bm; s.dy = best.ny / bm;  // direction (bord = 1 sur l'axe dominant)
      s.r0 = bm;                                 // distance au centre à la naissance (0 = centre, 1 = bord)
      s.gk = best.gk === undefined ? 1 : best.gk;
      s.gone = false; s.fading = false; s.peak = 0; s.cap = undefined; s.touch = false;
      s.f = best.f;
      size(s);
      s.tEnd = tEndOf(s.dx, s.dy, s.r0, s.w, s.h, s.gk);
      return true;
    }
    function size(s) {
      var img = s.el;
      var ar = (img.naturalWidth && img.naturalHeight) ? img.naturalHeight / img.naturalWidth : 1.26;
      s.w = base * s.f;
      s.h = s.w * ar;
      img.style.width = s.w + 'px';
      img.style.height = s.h + 'px';
    }

    var slots = [];
    function take() { return pool.length ? pool.shift() : null; }
    function release(el) { el.style.opacity = '0'; pool.push(el); }

    function makeSlots() {
      slots.forEach(function (s) { release(s.el); });
      slots = [];
      for (var k = 0; k < inFlight; k++) {
        var el = take(); if (!el) break;
        var s = { el: el, t: 0, wait: true };              // départ à vide : toutes naissent au centre, l'une après l'autre
        el.style.opacity = '0'; slots.push(s);
      }
    }
    makeSlots();

    function draw(s, dt) {
      var r = pathR(s.r0, Math.min(s.t, 1));
      var x = s.dx * r * vw / 2, y = s.dy * r * vh / 2;
      var g = gAt(r, s.r0, s.gk);                            // toute petite à la naissance, taille maximale au bord
      var hw = s.w * g / 2, hh = s.h * g / 2;
      var fin = clamp(s.t / 0.12, 0, 1);                     // apparition
      /* dès qu'elle touche le bord de l'écran, elle lance sa disparition (fondu pendant qu'elle continue sa course) */
      if (Math.min(vw / 2 - (Math.abs(x) + hw), vh / 2 - (Math.abs(y) + hh)) <= edgeNear) s.touch = true;   // à l'approche du bord
      var fout = s.touch ? 0 : 1;
      var el = s.el;
      var ftx = 1;
      for (var zi = 0; zi < zones.length; zi++) {           // sécurité : s'efface si elle approche du texte ou d'une mention
        var zz = zones[zi];
        var gap = Math.max(zz.l - (x + hw), (x - hw) - zz.r, zz.t - (y + hh), (y - hh) - zz.b);
        ftx = Math.min(ftx, clamp(gap / fadeTxt, 0, 1));
      }
      var target = (el.complete && el.naturalWidth) ? Math.min(fin, fout, ftx) : 0;   // jamais une image pas encore chargée
      if (fin >= 1 && s.peak > 0.3) {                        // une fois apparue, elle ne fait que s'effacer (jamais de retour)
        s.cap = Math.min(s.cap === undefined ? 1 : s.cap, target);
        target = s.cap;
        if (target < 0.98) s.fading = true;
      }
      /* l'opacité suit la cible sans jamais aller plus vite qu'un fondu de FADE s */
      if (dt === undefined || s.o === undefined) s.o = target;
      else s.o += clamp(target - s.o, -dt / FADE, dt / FADE);
      var o = s.o;
      if (o > (s.peak || 0)) s.peak = o;
      if (s.fading && o < 0.02) s.gone = true;
      el.style.transform = 'translate3d(' + (x - s.w / 2).toFixed(2) + 'px,' + (y - s.h / 2).toFixed(2) + 'px,0) scale(' + g.toFixed(4) + ')';
      el.style.opacity = o.toFixed(3);
      var far = s.t < 0.12 ? BLUR0 * (1 - s.t / 0.12) : 0;   // profondeur de champ : floue au loin…
      var near = g > NEAR ? Math.min(BLURN, (g - NEAR) * 6) : 0; // … nette à mi-chemin, floue trop près (vers les bords)
      var b = Math.max(far, near);
      if (b > 0.05) { el.style.filter = 'blur(' + b.toFixed(2) + 'px)'; s.blur = true; }
      else if (s.blur) { el.style.filter = 'none'; s.blur = false; }
      el.style.zIndex = String(Math.round(s.t * 100));
      return { o: o, out: (s.gone || s.t >= 1) && o <= 0.01 || s.t >= 1.2 };
    }

    var last = 0, running = false, raf = 0, clock = 0, lastBirth = -99, births = 0, nextTry = 0;
    function frame(now) {
      raf = 0;
      if (!running) return;
      var dt = last ? Math.min((now - last) / 1000, 0.05) : 0;   // pas de saut après une pause
      last = now;
      clock += dt;
      for (var n = 0; n < slots.length; n++) {
        var s = slots[n];
        if (s.wait) {                                        // en attente : un seul départ à la fois, régulièrement espacés
          if (clock >= nextTry && clock - lastBirth >= (births < inFlight ? 0.35 : birthGap)) {   // premiers départs rapprochés, puis réguliers
            s.t = 0; s.o = 0;
            if (dress(s)) { s.wait = false; lastBirth = clock; births++; draw(s, 0); }
            else nextTry = clock + 0.12;                       // aucun départ sans contact : nouvel essai un peu plus tard
          }
          continue;
        }
        s.t += dt / LIFE;
        var st = draw(s, dt);
        if (st.out) {                                        // sortie (une fois effacée) : la place attend son tour
          var el = take();
          if (el) { release(s.el); s.el = el; }
          s.wait = true; s.el.style.opacity = '0';
        }
      }
      raf = requestAnimationFrame(frame);
    }
    function run(on) {
      if (on === running) return;
      running = on; last = 0;
      if (on && !raf) raf = requestAnimationFrame(frame);
    }

    /* premier affichage : image 0 du flux, puis entrée */
    slots.forEach(function (s) { if (!s.wait) draw(s); });
    var visible = true, onScreen = true;
    function sync() { run(visible && onScreen); }
    if ('IntersectionObserver' in W) {
      new IntersectionObserver(function (e) { onScreen = e[0].isIntersecting; sync(); }).observe(root);
    }
    D.addEventListener('visibilitychange', function () { visible = !D.hidden; sync(); });
    var rt;
    W.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        var before = inFlight; measure();
        if (inFlight !== before) makeSlots(); else slots.forEach(function (s) { if (!s.wait) size(s); });
        slots.forEach(function (s) { if (!s.wait) draw(s); });
      }, 150);
    });
    sync();

    /* entrée des textes (une fois) */
    clearTimeout(safety);
    D.documentElement.classList.remove('nk-envol-wait');
    var head = root.querySelector('[data-envol-heading]');
    var txt = root.querySelector('[data-envol-text]');
    var scr = root.querySelector('[data-envol-scroll]');
    if (stage.animate) {
      stage.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1400, easing: 'ease-out', fill: 'backwards' });
      if (head) {
        var kids = [].slice.call(head.children);
        kids.forEach(function (c, i) {
          c.animate([{ opacity: 0, transform: 'translateY(1.25rem)' }, { opacity: getComputedStyle(c).opacity, transform: 'none' }],
            { duration: 1200, delay: 250 + i * 140, easing: EASE_OUT, fill: 'backwards' });
        });
      }
      if (txt) txt.animate([{ opacity: 0, transform: 'translateY(.75rem)' }, { opacity: getComputedStyle(txt).opacity, transform: 'none' }],
        { duration: 1100, delay: 800, easing: EASE_OUT, fill: 'backwards' });
      if (scr) scr.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, delay: 1100, easing: 'ease-out', fill: 'backwards' });
      /* trait « Faire défiler » : se remplit de haut en bas puis s'efface par le haut, en boucle (comme l'accueil) */
      var thumb = root.querySelector('[data-hero-scroll="thumb"]');
      if (thumb) thumb.animate([
        { transform: 'translateY(-100%)', easing: 'cubic-bezier(.7,0,.6,.92)' },
        { transform: 'translateY(0%)', offset: 0.4444, easing: 'cubic-bezier(.4,.08,.3,1)' },
        { transform: 'translateY(100%)', offset: 0.8889 },
        { transform: 'translateY(100%)' }
      ], { duration: 3600, iterations: Infinity });
    }
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start); else start();
})();
