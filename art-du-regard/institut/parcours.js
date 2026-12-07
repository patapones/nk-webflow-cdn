/*!
 * InstitutParcours v1.12.2 (07/12/2026) · section « Mon parcours » de /l-institut (L'Art du Regard) · module NK Studio créa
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
 * v1.12.2 (Kevin, 07/12, Honor Pad 8 en portrait) : démarrage après la fin de la transition de page (sa mise en place
 *   faisait varier d'1 px la hauteur de l'écran sur Android : transition abandonnée par Chrome).
 * v1.12.1 (Kevin, 06/12, Honor en paysage : « en remontant violemment, la barre du navigateur réapparaît et le bas de la
 *   section est coupé ») : tant que la section est épinglée, un changement de hauteur de l'écran (barre qui finit de
 *   revenir) la réajuste en douceur ; contrôles à 0,35 s et 0,8 s après l'arrivée (+ visualViewport). Téléphone inchangé.
 * v1.12.0 (Kevin, 06/12, Honor Pad 8) : tablette, Mobile L et desktop tactile (téléphone ≤ 479 px inchangé) : à l'arrivée
 *   sur la section, elle prend la hauteur réelle de l'écran (barre du navigateur affichée ou repliée) et le contenu glisse
 *   à sa place en 0,4 s ; pendant la section rien ne bouge (défilement verrouillé) ; plus de vide en bas, barre repliée.
 *   Desktop tactile : un changement de hauteur seule (barre du navigateur) ne recalcule plus la page (remontée vers
 *   « Ma philosophie » en paysage).
 * v1.11.2 (Kevin, 06/12, Honor Pad 8 en paysage = desktop) : texte trop long (05) sur un écran bas : zone limitée au-dessus
 *   du repère « Chapitre 0X », fondu, texte qui suit le doigt (molette : par pages) — tous formats, téléphone inchangé ;
 *   sécurités : un verrou du défilement laissé hors de la section se lève au premier contact, un passage bloqué > 3 s
 *   se débloque (Kevin : « remonté violemment, la moitié de la section affichée, bloqué »).
 * v1.11.1 (Kevin, 06/12, Honor Pad 8 : « barre du navigateur repliée : trou sous la section ») : tablette en hauteur dvh
 *   (le verrou au doigt empêche la barre de bouger pendant l'épinglage) ; à l'arrivée sur la section (480–991 px),
 *   mise en page recalée une fois sur la hauteur réelle (positions, zone de texte, index). Téléphone inchangé.
 * v1.11.0 (Kevin, 06/12) : tablette et Mobile L (< 992 px) comme le téléphone : section plein écran (svh) épinglée en haut,
 *   marges de 4rem sous l'en-tête et la barre du menu ; l'en-tête devient le haut de la section (logo → nom) ; texte qui
 *   suit le doigt s'il dépasse ; barre du navigateur ignorée ; sortie vers le haut franche. Desktop inchangé.
 * v1.10.3 (Kevin, 06/12 : « un gros swipe vers le haut depuis les sections du dessous : gros tremblement des textes et de
 *   la photo en arrivant sur le parcours ») : au doigt, un lancer ne fait plus défiler les chapitres un par un (chaque
 *   palier franchi lançait un passage aussitôt interrompu) ; en entrant avec de l'élan, la page se pose net au bord de la
 *   section (05 en remontant, 01 en descendant), sans défilement animé qui se battait avec l'élan ; un saut par-dessus la
 *   section (ancre, retour en haut) ne s'y pose plus.
 * v1.10.2 (Kevin, 06/12 : « pas assez réactif, on dirait que ça lance une animation ; il faut se sentir libre de monter et
 *   descendre le texte ») : au doigt, le texte qui dépasse suit le doigt en continu, avec un élan au lâcher ; le chapitre
 *   change seulement par un glissement commencé quand le texte est en butée. Même écart (1,5rem) sous l'en-tête et
 *   au-dessus de la barre du menu.
 * v1.10.1 (Kevin, 06/12) : téléphone, la section reprend tout l'écran (100svh) avec 4rem de marge en haut et en bas,
 *   que recouvrent l'en-tête et la barre du menu une fois épinglée (épinglage en haut de l'écran) ; citation du 03 centrée
 *   en hauteur dans son bloc ; sortie vers le haut depuis le 01 plus franche (85 % d'écran au lieu de 50 %) ;
 *   paragraphes d'origine rétablis (jonction 1.10.0 désactivée, JOIN = false), le texte défile au geste s'il dépasse.
 * v1.10.0 (Kevin, 06/12) : téléphone (≤ 479 px) : en-tête et barre du menu restent affichés (fin de l'immersion) ; la section
 *   commence sous l'en-tête, qui en devient le haut : en entrant, il prend la couleur de la bande et le logo roule vers le
 *   nom « Valérie Ducousso-Gruss » (Playfair), les deux points apparaissent dessus / dessous ; retour au logo en sortant.
 *   Texte du chapitre en un seul paragraphe (paragraphes joints) ; s'il dépasse, il est fondu en bas et un glissement le
 *   fait remonter pour dévoiler la suite (le chapitre suivant vient au geste d'après ; idem en remontant). Photo gardée
 *   partout, sans remontée ; version sans photo (is-compact) seulement si la section fait moins de 470 px de haut.
 * v1.9.3 (Kevin, 06/12, S24 : « obligé de swiper plusieurs fois pour passer un chapitre, et parfois ça en saute ») :
 *   téléphone comme tablette, un glissement vers le haut / le bas = un chapitre (le pas 1.8.7 était coupé sous 480 px) ;
 *   sur écran tactile, défilement natif verrouillé (overflow: hidden sur html) tant que la section est épinglée : l'élan
 *   d'un glissement commencé au-dessus ne traverse plus les chapitres ; glisser horizontal = chapitre suivant / précédent.
 * v1.9.2 (Kevin, 06/12, maquette « Parcours · chapitre 05 · mobile » 390 × 600) : téléphones bas (écran visible < 600 px,
 *   mesuré en svh) : version sans photo — classe combo is-compact posée sur bande, photo, index, titre, citation, texte et repère
 *   (styles dans le Designer, palier Mobile) ; l'index prend la hauteur de sa propre boîte au lieu de celle de la photo.
 *   Téléphone : hauteur de la section revenue en svh (fixe) et changements de hauteur seule (barre du navigateur) ignorés.
 * v1.9.1 (Kevin, 06/12) : retour au mobile d'avant (chapitres empilés, comme la 1.8.8) ; la bande horizontale n'est active
 *   que si la racine porte data-parcours-mobile="horizontal" (version d'essai gardée) ; hauteur en dvh suivie conservée.
 * v1.9.0 (Kevin, 06/12) : mobile = bande horizontale photo + récit (10 écrans) qui suit le défilement et se cale sur
 *   l'écran le plus proche ; filet de progression ; hauteur en dvh suivie (barre du navigateur repliée, tablette et mobile).
 * v1.8.8 (Kevin, 06/12) : desktop, texte toujours 4,5rem sous son titre (même écart à chaque chapitre, comme le 05) ;
 *   découpage en lignes après chargement des polices (plus de lignes cassées au rechargement).
 * v1.8.7 (Kevin, 06/12) : tablette au doigt : un glissement vertical = un chapitre (mêmes règles qu'à la molette), glisser
 *   horizontal avec le même verrou, élan natif coupé à l'entrée.
 * v1.8.6 (Kevin, 06/12) : redimensionnement fluide (bloc épinglé et enveloppe remis en % / rem à chaque image, index recentré).
 * v1.8.5 (Kevin, 06/12) : sortie de la section en un seul geste, en haut comme en bas (défilement d'une demi-hauteur d'écran
 *   dans la section voisine ; un geste mémorisé au 01 vers le haut fait sortir au lieu de ramener au 01).
 * v1.8.4 (Kevin, 06/12) : moins de latence à la souris : geste fait pendant un passage mémorisé et joué aussitôt après,
 *   passage 30 % plus rapide (même chorégraphie), filet du repère rempli pendant le passage.
 * v1.8.3 (Kevin, 06/12) : plus de tremblement à l'entrée / sortie de la section (anticipatePin retiré, élan plafonné au lieu d'être recadré).
 * v1.8.2 (Kevin, 06/12) : un filet par intervalle entre deux chiffres : le filet 01-02 reste visible au passage 01 → 02 et suit les chiffres ;
 *   les intervalles qui s'ouvrent / se referment font grandir / raccourcir leur filet ; ni tracé ni fondu.
 * v1.8.1 (Kevin, 06/12) : filets de l'index sans animation propre (plus de rétraction / tracé) : ils glissent avec les chiffres.
 * v1.8.0 (Kevin, 06/12) : desktop / tablette, retour à l'index de la 1.5 (numéro en cours qui grossit, l'ancien qui rapetisse),
 *   colonne recentrée sur le milieu de la photo à chaque chapitre ; un geste de molette / trackpad / clavier = un chapitre
 *   (gestes avalés pendant le passage, fin d'inertie ignorée, élan coupé à l'entrée) ; filet du repère dessiné à l'arrivée ;
 *   photo sans micro-saut en fin de passage (couche de rendu permanente, plus de clearProps). Mobile inchangé.
 * v1.7.0 : apparition dès l'entrée de la section à l'écran (et au rechargement) ; mobile, index étalé sur toute la hauteur de la
 *   photo à chaque chapitre (premier numéro en haut, dernier en bas, filets = place restante) (Kevin).
 * v1.6.2 : mobile, Précédent / Suivant retirés (Kevin), chiffres de l'index à leur taille (plus de réduction),
 *   écarts resserrés et filets ajustés à la photo.
 * v1.6.1 : mobile, écrans bas : bande et photo raccourcies juste ce qu'il faut (choix de Kevin), texte inchangé.
 * v1.6.0 : index « compteur » (grand numéro fixe, seul le chiffre roule ; filets fixes ; petits numéros qui glissent
 *   dans leur zone sans toucher les filets), validé par Kevin.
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
    var MOBILE = matchMedia('(max-width: 479px)'), DESK = matchMedia('(min-width: 992px)');
    var DUR = parseFloat(root.getAttribute('data-parcours-duration')) || 10;
    var EASE = 'power3.inOut', SPEED = 1.3;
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
    // 1.10.1 (Kevin) : paragraphes d'origine rétablis (le texte défile au geste, la place n'est plus un problème) ;
    // jonction gardée en option (JOIN = true)
    var JOIN = false;
    function applyJoin(pt) {
      if (!pt.joined) return;
      var on = JOIN && MOBILE.matches && !hzOn();
      pt.joined.style.display = on ? '' : 'none';
      pt.orig.forEach(function (p) { p.style.display = on ? 'none' : ''; });
      pt.paras = on ? [pt.joined] : pt.orig;
    }
    var parts = chapters.map(function (c) {
      var head = q(c, '.parcours__title') || q(c, '.parcours__quote');
      // retour à la ligne saisi dans Webflow (« \n ») → vrai saut de ligne, sinon SplitText le perd
      if (head && head.textContent.indexOf('\n') > -1 && !head.querySelector('br')) {
        var t = head.textContent.split('\n'); head.textContent = '';
        t.forEach(function (s, k) { if (k) head.appendChild(document.createElement('br')); head.appendChild(document.createTextNode(s)); });
      }
      var pt = { el: c, head: head, text: q(c, '.parcours__text'), paras: [].slice.call(c.querySelectorAll('.parcours__para')),
        media: q(c, '.parcours__media'), img: q(c, '.parcours__media img'), marker: q(c, '.parcours__marker'), off: 0, tmax: 0 };
      // 1.10.0 (Kevin) : en téléphone, le texte du chapitre devient un seul paragraphe (copie jointe ; originaux masqués)
      pt.orig = pt.paras; pt.joined = null;
      if (JOIN && pt.orig.length > 1) {
        var jp = document.createElement('p'); jp.className = pt.orig[0].className + ' is-joined';
        jp.textContent = pt.orig.map(function (p) { return p.textContent.replace(/\s+/g, ' ').trim(); }).join(' ');
        pt.orig[pt.orig.length - 1].parentNode.insertBefore(jp, pt.orig[pt.orig.length - 1].nextSibling);
        pt.joined = jp;
      }
      applyJoin(pt); splitPart(pt); return pt;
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
    /* ---------- 1.9.0 (Kevin, 06/12) : mobile = bande horizontale de 10 écrans (photo 01, récit 01, photo 02…) qui suit le
       défilement en continu et se cale sur l'écran le plus proche au relâchement ; plus de problème de hauteur ---------- */
    var chaptersEl = root.querySelector('.parcours__chapters'), P = N * 2, trackTo = null, hzState = null;
    var HZ = root.getAttribute('data-parcours-mobile') === 'horizontal'; // 1.9.1 : bande horizontale sur option
    function hzOn() { return HZ && MOBILE.matches && !!chaptersEl && !!window.ScrollTrigger; }
    var progEl = document.createElement('div'), progFill = document.createElement('div');
    progEl.className = 'parcours__progress'; progFill.className = 'parcours__progress-fill';
    progEl.setAttribute('aria-hidden', 'true'); progEl.appendChild(progFill); if (HZ) root.appendChild(progEl);
    gsap.set(progFill, { scaleX: 0 });
    // 1.9.2 (Kevin, 06/12) : téléphones bas → version sans photo (is-compact) ; écran mesuré en svh (barre du navigateur
    // affichée), donc la bascule ne change pas quand la barre se replie pendant le défilement
    var compact = false, svhProbe = null;
    var CMP = root.querySelectorAll('.parcours__media, .parcours__bg, .parcours__index, .parcours__title, .parcours__quote, .parcours__text, .parcours__marker');
    function svh() {
      if (!svhProbe) {
        svhProbe = document.createElement('div'); svhProbe.setAttribute('aria-hidden', 'true');
        svhProbe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:100svh;visibility:hidden;pointer-events:none';
        document.body.appendChild(svhProbe);
      }
      return svhProbe.getBoundingClientRect().height || innerHeight;
    }
    function setCompact() {
      var on = MOBILE.matches && !hzOn() && root.offsetHeight - 8 * rem() < 470; // 1.10.1 : hauteur utile (svh, stable) hors marges de l'en-tête et du menu
      if (on === compact) return false;
      compact = on; root.classList.toggle('is-compact', on); CMP.forEach(function (el) { el.classList.toggle('is-compact', on); }); // racine : fond blanc (Kevin)
      return true;
    }
    function fit() {
      var cmpChanged = setCompact();
      parts.forEach(textClear); // 1.10.0 : zone de texte rendue à sa hauteur avant toute mesure
      // la bascule change la largeur du texte : lignes redécoupées à la nouvelle largeur (sinon lignes cassées)
      if (cmpChanged) parts.forEach(function (pt, i) { if (pt.splits && pt.splits.length) { splitPart(pt); if (i !== cur) gsap.set(pt.lines.concat(pt.tlines), { yPercent: 0 }); } });
      root.style.setProperty('--parcours-lift', '0px');
      parts.forEach(function (pt) { if (pt.text) pt.text.style.top = ''; if (pt.head && pt.head.classList.contains('parcours__quote')) pt.head.style.top = ''; });
      // 1.8.8 (Kevin, 06/12) : desktop, même écart titre → texte à tous les chapitres (celui du 05 : 4,5rem), quelle que soit
      // la hauteur de l'écran ou le nombre de lignes du titre ; le 03 (citation) n'a pas de titre et ne bouge pas
      if (DESK.matches) {
        var rt0 = root.getBoundingClientRect().top;
        parts.forEach(function (pt) {
          if (pt.text && pt.head && pt.head.classList.contains('parcours__title'))
            pt.text.style.top = Math.round(pt.head.getBoundingClientRect().bottom - rt0 + 4.5 * rem()) + 'px';
        });
        parts.forEach(textFit); // 1.11.2 : écran bas, texte limité au-dessus du repère
        return;
      }
      if (!MOBILE.matches) { parts.forEach(textFit); return; } // 1.11.0 : tablette, texte qui défile s'il dépasse
      if (hzOn()) { // 1.9.0 : mobile horizontal, un écran pour le récit : texte 1,5rem sous son titre, sans remontée
        var rt1 = root.getBoundingClientRect().top;
        parts.forEach(function (pt) {
          if (pt.text && pt.head && pt.head.classList.contains('parcours__title'))
            pt.text.style.top = Math.round(pt.head.getBoundingClientRect().bottom - rt1 + 1.5 * rem()) + 'px';
        });
        return;
      }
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
      // écrans bas : la bande et la photo raccourcissent juste ce qu'il faut pour que le chapitre le plus long
      // ne touche pas Précédent / Suivant (choix de Kevin : « photo un peu plus courte ») ; texte à sa taille
      // 1.10.0 : photo à hauteur fixe (plus de remontée) ; le texte trop long défile au geste (textFit)
      pass(); parts.forEach(textFit);
      // 1.10.1 (Kevin) : citation seule (03) centrée en hauteur dans son bloc : sous la bande (ou la marge du haut sans
      // photo) jusqu'à la marge du bas (ou le repère sans photo)
      var rq = root.getBoundingClientRect(), bgEl = root.querySelector('.parcours__bg');
      parts.forEach(function (pt) {
        if (!pt.head || pt.text || !pt.head.classList.contains('parcours__quote')) return;
        var zt = compact || !bgEl ? 4 * rem() : bgEl.getBoundingClientRect().bottom - rq.top;
        var zb = compact && pt.marker ? pt.marker.getBoundingClientRect().top - rq.top - 1.25 * rem() : rq.height - 4 * rem();
        var qh = pt.head.getBoundingClientRect().height;
        pt.head.style.top = Math.round(zt + Math.max(0, (zb - zt - qh) / 2)) + 'px';
      });
      if (cmpChanged && started) layout(cur, false);
    }
    /* ---------- 1.10.0 (Kevin, 06/12) : texte qui dépasse → zone limitée, fondu en bas, défilement au geste ---------- */
    function textClear(pt) {
      if (!pt.text) return;
      pt.text.style.height = ''; pt.text.style.overflow = ''; pt.text.style.webkitMaskImage = pt.text.style.maskImage = '';
      if (pt.paras.length) gsap.set(pt.paras, { y: 0 }); pt.off = 0; pt.tmax = 0;
    }
    function textMask(pt) {
      var fade = 2.5 * rem(), top = pt.off > 1, bot = pt.off < pt.tmax - 1;
      var m = 'linear-gradient(to bottom, ' + (top ? 'transparent 0, #000 ' + (fade * 0.6) + 'px' : '#000 0') + ', ' + (bot ? '#000 calc(100% - ' + fade + 'px), transparent 100%' : '#000 100%') + ')';
      pt.text.style.webkitMaskImage = pt.text.style.maskImage = m;
    }
    function textFit(pt) {
      if (!pt.text || hzOn()) return; // 1.11.2 : tous formats
      var rt = root.getBoundingClientRect(), tr = pt.text.getBoundingClientRect(), top = tr.top - rt.top;
      var lim = rt.height - (DESK.matches ? 0 : 4 * rem()) - 1.5 * rem(); // 1.10.2 : 1,5rem au-dessus de la barre du menu (desktop : du bas)
      if (compact && pt.marker) lim = pt.marker.getBoundingClientRect().top - rt.top - 1.25 * rem();
      else if (pt.marker) { // 1.11.2 : repère « Chapitre 0X » sous le texte, dans la même colonne (desktop) : le texte s'arrête au-dessus
        var mr = pt.marker.getBoundingClientRect();
        if (mr.left < tr.right && mr.right > tr.left && mr.top - rt.top > top) lim = Math.min(lim, mr.top - rt.top - 1.5 * rem());
      }
      var zone = Math.floor(lim - top);
      if (tr.height <= zone || zone < 60) return;
      pt.text.style.height = zone + 'px'; pt.text.style.overflow = 'hidden';
      pt.tmax = Math.ceil(tr.height - zone); pt.zone = zone; pt.off = 0; textMask(pt);
    }
    function textTo(pt, off, now) {
      pt.off = Math.max(0, Math.min(pt.tmax, off));
      gsap.to(pt.paras, { y: -pt.off, duration: now || reduce ? 0 : 0.7, ease: 'power3.out', overwrite: 'auto' });
      textMask(pt);
    }
    // un geste fait d'abord défiler le texte du chapitre s'il en reste ; renvoie true si le geste est consommé
    function textStep(dir) {
      var pt = parts[cur]; if (!pt || !pt.tmax || hzOn()) return false;
      if (dir > 0 && pt.off >= pt.tmax - 1) return false;
      if (dir < 0 && pt.off <= 1) return false;
      var lh = parseFloat(getComputedStyle(pt.paras[0] || pt.text).lineHeight) || 20;
      textTo(pt, pt.off + dir * Math.max(lh * 2, pt.zone - lh * 2));
      stepLock = true; stepT0 = performance.now();
      setTimeout(function () { stepLock = false; if (pending) { var pd = pending; pending = 0; if (inSection()) stepDir(pd); } }, 550);
      return true;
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
    // 1.8.2 : un filet par intervalle entre deux chiffres (desktop / tablette), copies du filet de l'index
    var gapLines = [];
    if (idx && (lineA || lineB) && N > 1) {
      for (var gi = 0; gi < N - 1; gi++) {
        var gl = (lineA || lineB).cloneNode(false); gl.removeAttribute('data-parcours-line'); gl.setAttribute('data-parcours-gap', String(gi + 1));
        gl.setAttribute('aria-hidden', 'true'); idx.appendChild(gl); gapLines.push(gl);
      }
      gsap.set(gapLines, { autoAlpha: 0, height: 0 });
    }
    var C_ON = parts[0].head ? getComputedStyle(parts[0].head).color : '#323232';
    var C_OFF = nums[1] ? getComputedStyle(nums[1]).color : '#6e6e6e';
    /* ---------- index « compteur » (Kevin, 05/12) : grand numéro fixe dont seul le chiffre roule, filets fixes au-dessus /
       au-dessous, petits numéros qui glissent d'un cran dans leur zone sans jamais toucher un filet ---------- */
    var bigEl = null, bigMask = null, bigDigit = null, shownI = -1, idxTl = null;
    if (idx && nums.length) {
      bigEl = document.createElement('span'); bigEl.className = nums[0].className; bigEl.setAttribute('aria-hidden', 'true'); bigEl.style.whiteSpace = 'nowrap'; // jamais « 0 » / « 3 » sur deux lignes
      bigEl.appendChild(document.createTextNode('0'));
      bigMask = document.createElement('span');
      bigMask.style.cssText = 'display:inline-block;position:relative;overflow:hidden;vertical-align:bottom;padding-top:.12em;margin-top:-.12em;padding-bottom:.12em;margin-bottom:-.12em';
      bigDigit = document.createElement('span'); bigDigit.style.display = 'inline-block'; bigDigit.textContent = '1';
      bigMask.appendChild(bigDigit); bigEl.appendChild(bigMask); idx.appendChild(bigEl);
    }
    function digit(i) { return String((nums[i] && nums[i].textContent.replace(/\D/g, '').slice(-1)) || (i + 1)); }
    function geo(i) {
      var k = metrics(), m = MOBILE.matches, L = m ? k.lineShort : k.lineLong, base = 0;
      var gb = k.gapB, gs = k.gapS, sm = k.small, pi = k.pitch, bh = k.bigH;
      var g = { s: 1, k: k, nums: [] };
      if (m && parts[i].media) {
        // mobile : l'index occupe toute la hauteur de la photo (Kevin) — premier numéro en haut, dernier en bas ;
        // les filets prennent la place restante, le grand numéro se place entre eux ; chiffres jamais réduits
        var r = rem() / 16, h = (compact ? idx : parts[i].media).getBoundingClientRect().height, a = i, b = N - 1 - i; // 1.9.2 : sans photo, hauteur de l'index
        var gap = 8 * r; pi = 20 * r;
        function blk(n) { return n ? sm + (n - 1) * pi : 0; }
        var lines = (a > 0 ? 1 : 0) + (b > 0 ? 1 : 0);
        var fixed = blk(a) + blk(b) + bh + lines * 2 * gap;
        if (h - fixed < lines * 12 * r) { pi = Math.max(12 * r, pi - ((lines * 12 * r) - (h - fixed)) / Math.max(1, N - 2)); fixed = blk(a) + blk(b) + bh + lines * 2 * gap; }
        L = Math.max(12 * r, (h - fixed) / Math.max(1, lines));
        var y = 0;
        for (var j = 0; j < a; j++) { g.nums[j] = y + sm / 2; y += (j < a - 1) ? pi : sm; }
        if (a > 0) { y += gap; g.lb = y; y += L + gap; } else g.lb = -L;
        g.big = y + bh / 2; g.nums[i] = null; y += bh;
        if (b > 0) { y += gap; g.la = y; y += L + gap; } else g.la = y;
        for (var q = i + 1; q < N; q++) { g.nums[q] = y + sm / 2; y += pi; }
        g.L = L; return g;
      }
      g.big = 0; g.L = L;
      g.lb = -bh / 2 - gb - L; g.la = bh / 2 + gb;
      for (var j2 = 0; j2 < N; j2++) {
        if (j2 < i) g.nums[j2] = g.lb - gs - sm / 2 - (i - 1 - j2) * pi;
        else if (j2 > i) g.nums[j2] = g.la + L + gs + sm / 2 + (j2 - i - 1) * pi;
        else g.nums[j2] = null;
      }
      return g;
    }
    /* ---------- desktop / tablette (Kevin, 06/12) : retour à l'index de la 1.5 — le numéro en cours grossit, l'ancien
       rapetisse, passés au-dessus, à venir dessous, filets autour du grand numéro ; toute la colonne est recentrée sur le
       milieu de la photo à chaque chapitre (elle ne « descend » plus au 01 pour finir en haut au 05). ---------- */
    function layoutGrow(i, animate) {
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
      // centre de la colonne = milieu de la photo du chapitre (l'index n'a pas de hauteur : son haut = origine des numéros)
      var mid = 0, med = parts[i].media || parts[0].media;
      if (med) { var mr = med.getBoundingClientRect(), ir = idx.getBoundingClientRect(); mid = (mr.top + mr.height / 2) - ir.top; }
      var off = mid - y / 2, anim = animate && !reduce && shownI > -1;
      gsap.set(idx, { scale: 1 });
      if (bigEl) gsap.set(bigEl, { autoAlpha: 0 });
      if (idxTl) idxTl.progress(1);
      function place(j, d) { return { autoAlpha: 1, y: off + pos[j].c - k.big / 2, scale: pos[j].s, color: j === i ? C_ON : C_OFF, duration: d, ease: EASE }; }
      // 1.8.2 (Kevin, 06/12) : un filet par intervalle entre deux chiffres (et non plus « au-dessus / au-dessous du numéro
      // en cours »). Le filet entre 01 et 02 reste visible de 01 à 02 et suit seulement les chiffres ; celui d'un intervalle
      // qui s'ouvre (02-03) grandit avec l'espace, celui qui se referme se resserre avec lui. Rien ne se trace, rien ne
      // s'efface : longueur et position suivent les chiffres dans le même mouvement, donc un filet ne traverse jamais un chiffre.
      function gapGeo(g) {
        if (g === i - 1) { var t1 = pos[g].c + k.small / 2 + k.gapS, b1 = pos[i].c - k.bigH / 2 - k.gapB; return { y: off + t1, height: Math.max(0, b1 - t1) }; }
        if (g === i) { var t2 = pos[i].c + k.bigH / 2 + k.gapB, b2 = pos[g + 1].c - k.small / 2 - k.gapS; return { y: off + t2, height: Math.max(0, b2 - t2) }; }
        return { y: off + (pos[g].c + pos[g + 1].c) / 2, height: 0 }; // intervalle entre deux petits chiffres : filet fermé, au milieu
      }
      nums.forEach(function (n, j) { n.classList.toggle('is-current', j === i); });
      shownI = i;
      gapLines.forEach(function (gl) { gsap.set(gl, { autoAlpha: 1, scaleY: 1 }); });
      if (lineB) gsap.set(lineB, { autoAlpha: 0 }); if (lineA) gsap.set(lineA, { autoAlpha: 0 });
      if (!anim) {
        nums.forEach(function (n, j) { gsap.set(n, place(j, 0)); });
        gapLines.forEach(function (gl, g) { gsap.set(gl, gapGeo(g)); });
        gsap.set(idx, { autoAlpha: 1 }); return;
      }
      var tl = idxTl = gsap.timeline({ onComplete: function () { idxTl = null; } });
      nums.forEach(function (n, j) { tl.to(n, place(j, 0.85), 0); });
      gapLines.forEach(function (gl, g) { tl.to(gl, Object.assign(gapGeo(g), { duration: 0.85, ease: EASE }), 0); });
    }
    function layout(i, animate, dir) {
      if (!idx) return;
      if (!MOBILE.matches) { layoutGrow(i, animate); return; }
      if (hzOn()) { gsap.set(idx, { autoAlpha: 0 }); return; }
      if (bigEl) gsap.set(bigEl, { autoAlpha: 1 });
      if (gapLines.length) gsap.set(gapLines, { autoAlpha: 0 });
      var g = geo(i), k = g.k, anim = animate && !reduce && shownI > -1, old = shownI; dir = dir || 1;
      if (idxTl) idxTl.progress(1);
      function smallY(c) { return c - k.big / 2; }
      if (!anim) {
        nums.forEach(function (n, j) {
          if (g.nums[j] === null) gsap.set(n, { autoAlpha: 0 });
          else gsap.set(n, { autoAlpha: 1, y: smallY(g.nums[j]), scale: k.scale * g.s, color: C_OFF });
        });
        if (bigEl) { gsap.set(bigEl, { y: g.big - k.big / 2, scale: g.s, color: C_ON }); bigDigit.textContent = digit(i); }
        if (lineB) gsap.set(lineB, { y: g.lb, height: g.L, scaleY: 1, autoAlpha: i > 0 ? 1 : 0 });
        if (lineA) gsap.set(lineA, { y: g.la, height: g.L, scaleY: 1, autoAlpha: i < N - 1 ? 1 : 0 });
        gsap.set(idx, { autoAlpha: 1 }); shownI = i; return;
      }
      var tl = idxTl = gsap.timeline({ onComplete: function () { idxTl = null; } }), nudge = (MOBILE.matches ? 5 : k.gapS * 0.6);
      // grand numéro : seul le chiffre roule
      if (bigDigit) {
        var nd = document.createElement('span'); nd.style.cssText = 'display:inline-block;position:absolute;left:0;top:.12em'; nd.textContent = digit(i);
        bigMask.appendChild(nd);
        var od = bigDigit; bigDigit = nd;
        tl.fromTo(nd, { yPercent: 110 * dir }, { yPercent: 0, duration: 0.75, ease: 'power3.inOut' }, 0.05)
          .to(od, { yPercent: -110 * dir, duration: 0.75, ease: 'power3.inOut', onComplete: function () { od.remove(); nd.style.position = ''; nd.style.top = ''; } }, 0.05);
      }
      if (bigEl) tl.to(bigEl, { y: g.big - k.big / 2, duration: 0.8, ease: EASE }, 0.1);
      // petits numéros
      nums.forEach(function (n, j) {
        if (j === i) tl.to(n, { autoAlpha: 0, y: MOBILE.matches ? '+=0' : '-=' + nudge * dir, duration: MOBILE.matches ? 0.2 : 0.35, ease: 'power2.in' }, 0); // devient le grand : s'efface sans toucher le filet
        else if (j === old) tl.fromTo(n, { autoAlpha: 0, y: smallY(g.nums[j]) + nudge * dir, scale: k.scale * g.s, color: C_OFF }, { autoAlpha: 1, y: smallY(g.nums[j]), duration: 0.6, ease: 'power3.out' }, 0.4); // l'ancien grand apparaît contre le filet
        else tl.to(n, { y: smallY(g.nums[j]), scale: k.scale * g.s, duration: 0.8, ease: EASE }, 0.1); // les autres glissent d'un cran
      });
      // filets fixes : n'apparaissent / ne disparaissent qu'aux extrémités (01 et 05)
      if (lineB) { var vb = i > 0, wb = old > 0;
        if (vb && !wb) tl.set(lineB, { y: g.lb, height: g.L, autoAlpha: 1, scaleY: 0, transformOrigin: '50% 100%' }, 0).to(lineB, { scaleY: 1, duration: 0.6, ease: 'power3.out' }, 0.35);
        else if (!vb && wb) tl.to(lineB, { scaleY: 0, transformOrigin: '50% 100%', duration: 0.4, ease: 'power2.in' }, 0).set(lineB, { autoAlpha: 0 });
        else tl.to(lineB, { y: g.lb, height: g.L, duration: 0.8, ease: EASE }, 0.1); }
      if (lineA) { var va = i < N - 1, wa = old < N - 1;
        if (va && !wa) tl.set(lineA, { y: g.la, height: g.L, autoAlpha: 1, scaleY: 0, transformOrigin: '50% 0%' }, 0).to(lineA, { scaleY: 1, duration: 0.6, ease: 'power3.out' }, 0.35);
        else if (!va && wa) tl.to(lineA, { scaleY: 0, transformOrigin: '50% 0%', duration: 0.4, ease: 'power2.in' }, 0).set(lineA, { autoAlpha: 0 });
        else tl.to(lineA, { y: g.la, height: g.L, duration: 0.8, ease: EASE }, 0.1); }
      shownI = i;
    }

    /* ---------- minuteur (trait sous le numéro en cours qui se dessine) ---------- */
    var timer = null, paused = { hover: false, focus: false, view: true, tab: false };
    function isPaused() { return paused.hover || paused.focus || paused.view || paused.tab; }
    function rail(i) { return parts[i] && parts[i].marker ? parts[i].marker.querySelector('.parcours__marker-line') : null; }
    function startTimer() {
      if (timer) timer.kill(); timer = null;
      var r = rail(cur);
      if (st) { var r1 = rail(cur); if (r1 && !gsap.isTweening(r1) && parseFloat(gsap.getProperty(r1, 'backgroundSize')) < 1) drawRail(cur); return; } // filet du 01 au premier passage
      if (reduce || !started) { if (r) gsap.set(r, { backgroundSize: '0% 100%' }); return; }
      // minuteur = filet du repère « Chapitre 0X » : rail gris qui se remplit de noir (Kevin, 05/12) ; filets de l'index entiers
      timer = gsap.timeline({ paused: isPaused(), onComplete: function () { go(cur + 1, 1, true); } });
      if (r) timer.fromTo(r, { backgroundSize: '0% 100%' }, { backgroundSize: '100% 100%', duration: DUR, ease: 'none' });
      else timer.to({}, { duration: DUR });
    }
    function drawRail(i, d) {
      parts.forEach(function (pt, j) { var rr = rail(j); if (rr && j !== i) { gsap.killTweensOf(rr); gsap.set(rr, { backgroundSize: '0% 100%' }); } });
      var r0 = rail(i); if (!r0) return;
      if (reduce) { gsap.set(r0, { backgroundSize: '100% 100%' }); return; }
      gsap.fromTo(r0, { backgroundSize: '0% 100%' }, { backgroundSize: '100% 100%', duration: d || 0.9, ease: d ? 'power1.inOut' : 'power2.inOut', overwrite: true });
    }
    function syncTimer() { if (timer) { if (isPaused()) timer.pause(); else timer.resume(); } }

    /* ---------- passage d'un chapitre à l'autre ---------- */
    function go(n, dir, auto) {
      n = (n + N) % N; if (n === cur) return;
      if (busy) busy.progress(1);
      var a = parts[cur], b = parts[n]; dir = dir || (n > cur ? 1 : -1);
      if (b.tmax) textTo(b, 0, true); // 1.10.0 : le chapitre qui arrive montre le début de son texte
      cur = n;
      b.el.removeAttribute('inert'); b.el.setAttribute('aria-hidden', 'false');
      a.el.setAttribute('inert', ''); a.el.setAttribute('aria-hidden', 'true');
      layout(n, true, dir);
      if (reduce) {
        gsap.set(a.el, { autoAlpha: 0, zIndex: 1 }); gsap.set(b.el, { autoAlpha: 1, zIndex: 2 });
        startTimer(); return;
      }
      if (timer) timer.kill(); timer = null;
      var from = dir > 0 ? 'inset(100% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)';
      var tl = busy = gsap.timeline({ defaults: { overwrite: 'auto' }, onComplete: function () {
        gsap.set(a.el, { autoAlpha: 0, zIndex: 1 });
        gsap.set(a.lines.concat(a.tlines), { yPercent: 0 }); if (a.img) gsap.set(a.img, { scale: 1, force3D: true }); if (a.media) gsap.set(a.media, { clipPath: 'inset(0% 0% 0% 0%)' }); if (a.text) gsap.set(a.text, { clearProps: 'opacity,visibility' }); gsap.set(a.rolls, { yPercent: 0 }); gsap.set(b.fixed, { autoAlpha: 1 });
        // 1.8.0 : plus de clearProps sur la photo (le retour au rendu 2D la recalait au pixel : micro-saut à droite, Kevin 06/12)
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
      if (b.img) tl.fromTo(b.img, { scale: 1.06, force3D: true }, { scale: 1, force3D: true, duration: 1.6, ease: 'power2.out' }, 0.1);
      if (a.img) tl.to(a.img, { scale: 1.03, force3D: true, duration: 1.15, ease: EASE }, 0.1);
      // entrée
      tl.to(b.lines, { yPercent: 0, duration: 0.85, ease: 'power3.out', stagger: 0.08 }, 0.5);
      if (b.tlines.length) tl.to(b.tlines, { yPercent: 0, duration: 0.8, ease: 'power3.out', stagger: 0.045 }, 0.7);
      else if (b.text) tl.to(b.text, { autoAlpha: 1, duration: 0.85 }, 0.65);
      tl.to(b.rolls, { yPercent: 0, duration: 0.7, ease: 'power3.out', stagger: 0.06 }, 0.45);
      // 1.8.4 (Kevin, 06/12 : « temps de latence à la souris ») : même chorégraphie, 30 % plus rapide ; le filet du repère
      // se remplit pendant le passage (et non plus après), au même rythme
      tl.timeScale(SPEED);
      if (st) drawRail(n, tl.duration() / SPEED);
    }

    /* ---------- premier passage à l'écran : dévoilement du chapitre 1, puis minuteur ---------- */
    // 1.8.0 : chaque photo garde sa couche de rendu (transform 3D permanent) : aucun changement de mode en fin de passage
    parts.forEach(function (pt) { if (pt.img) { pt.img.style.willChange = 'transform'; gsap.set(pt.img, { scale: 1, force3D: true }); } });
    var p0 = parts[0];
    if (!reduce) { gsap.set(p0.lines.concat(p0.tlines), { yPercent: 135 }); gsap.set(p0.rolls, { yPercent: 100 }); if (p0.text && !p0.tlines.length) gsap.set(p0.text, { autoAlpha: 0 }); if (p0.media) gsap.set(p0.media, { clipPath: 'inset(100% 0% 0% 0%)' }); }
    gsap.set(idx, { autoAlpha: 0 });
    function firstReveal() {
      if (started) return; started = true;
      if (hzOn()) { setMode(); applyHz(st ? st.progress : 0, true); return; }
      layout(0, false);
      // 1.8.5 : page arrivée directement au milieu de la section (rechargement, lien, saut) : on se cale sur le chapitre du
      // défilement au lieu de rester au 01 (sinon le geste suivant ramenait en arrière)
      var n0 = st && st.isActive ? Math.min(N - 1, Math.floor(st.progress * N)) : 0;
      if (n0 > 0) { if (reduce) { go(n0, 1); return; } if (p0.media) gsap.set(p0.media, { clipPath: 'inset(0% 0% 0% 0%)' }); go(n0, 1); return; }
      if (reduce) { startTimer(); return; }
      var tl = gsap.timeline({ onComplete: startTimer });
      if (p0.media) tl.to(p0.media, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: EASE }, 0);
      if (p0.img) tl.fromTo(p0.img, { scale: 1.06, force3D: true }, { scale: 1, force3D: true, duration: 1.6, ease: 'power2.out' }, 0);
      tl.to(p0.lines, { yPercent: 0, duration: 0.85, ease: 'power3.out', stagger: 0.08 }, 0.35);
      if (p0.tlines.length) tl.to(p0.tlines, { yPercent: 0, duration: 0.8, ease: 'power3.out', stagger: 0.045 }, 0.55);
      else if (p0.text) tl.to(p0.text, { autoAlpha: 1, duration: 0.85 }, 0.5);
      tl.to(p0.rolls, { yPercent: 0, duration: 0.7, ease: 'power3.out', stagger: 0.06 }, 0.45);
      tl.eventCallback('onComplete', startTimer);
    }
    /* ---------- défilement : section épinglée, chaque chapitre = une portion du défilement (Kevin, 05/12) ----------
       Le défilement déclenche le passage (animation jouée en entier) ; le filet du repère « Chapitre 0X » montre l'avancée
       dans le chapitre ; après le chapitre 05, la section se libère et la page continue. Sans ScrollTrigger : minuteur. */
    function applyHz(p, now) {
      var w = root.getBoundingClientRect().width, pos = p * (P - 1);
      if (!trackTo) trackTo = gsap.quickTo(chaptersEl, 'x', { duration: 0.35, ease: 'power3.out' });
      if (now) gsap.set(chaptersEl, { x: -pos * w }); else trackTo(-pos * w);
      gsap.set(progFill, { scaleX: p });
      // léger décalage de la photo dans son cadre (profondeur) : elle glisse moins vite que la bande
      parts.forEach(function (pt, i) { if (pt.img) gsap.set(pt.img, { xPercent: Math.max(-1, Math.min(1, pos - 2 * i)) * 8 }); });
      cur = Math.min(N - 1, Math.max(0, Math.floor((pos + 0.5) / 2)));
    }
    function setMode() {
      var on = hzOn();
      if (hzState === on) return; hzState = on;
      if (on) {
        chapters.forEach(function (c) { gsap.set(c, { autoAlpha: 1, zIndex: 1 }); c.removeAttribute('inert'); c.setAttribute('aria-hidden', 'false'); });
        parts.forEach(function (pt) {
          gsap.set(pt.lines.concat(pt.tlines), { yPercent: 0 }); if (pt.text) gsap.set(pt.text, { autoAlpha: 1 });
          gsap.set(pt.rolls, { yPercent: 0 }); gsap.set(pt.fixed, { autoAlpha: 1 });
          if (pt.media) gsap.set(pt.media, { clipPath: 'inset(0% 0% 0% 0%)' }); if (pt.img) gsap.set(pt.img, { scale: 1.12 });
          var r = rail(parts.indexOf(pt)); if (r) gsap.set(r, { backgroundSize: '100% 100%' });
        });
        if (idx) gsap.set(idx, { autoAlpha: 0 });
      } else {
        gsap.set(chaptersEl, { x: 0 });
        chapters.forEach(function (c, i) { gsap.set(c, { autoAlpha: i === cur ? 1 : 0, zIndex: i === cur ? 2 : 1 }); c.setAttribute('aria-hidden', i === cur ? 'false' : 'true'); if (i !== cur) c.setAttribute('inert', ''); else c.removeAttribute('inert'); });
        parts.forEach(function (pt) { if (pt.img) gsap.set(pt.img, { scale: 1, xPercent: 0 }); });
        if (idx) gsap.set(idx, { autoAlpha: 1 }); if (started) layout(cur, false);
      }
      fit();
    }
    var ST = window.ScrollTrigger, st = null, TABLET = matchMedia('(max-width: 991px)');
    var FINE = matchMedia('(pointer: fine)');
    function snapOk(self) { return !reduce && FINE.matches && !MOBILE.matches && Math.abs(self.getVelocity()) > 50; }
    // 1.10.3 : lancer au doigt (vitesse forte) : pas de passage de chapitre à chaque palier franchi
    function flinging(self) { return !FINE.matches && Math.abs(self.getVelocity()) > 900; }
    // pose immédiate (sans animation) : un défilement animé se battait avec l'élan natif → tremblement
    function landAt(y) {
      if (window.NK && NK.lenis) NK.lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y);
    }
    function touchSnapOk(self) { return !reduce && !FINE.matches && !hzOn() && Math.abs(self.getVelocity()) > 50; }
    // 1.9.3 : écran tactile, section épinglée → défilement natif verrouillé (coupe l'élan, plus de chapitres sautés) ;
    // les pas (stepTo) défilent par le script, ce que overflow: hidden n'empêche pas
    var touchLock = false;
    function setTouchLock(on) {
      on = !!on && !FINE.matches && !reduce && !hzOn();
      if (on === touchLock) return; touchLock = on;
      document.documentElement.style.overflow = on ? 'hidden' : '';
    }
    function capMomentum(dir) {
      var L = window.NK && NK.lenis; if (!L || !st) return;
      var t = L.targetScroll, cur0 = L.animatedScroll != null ? L.animatedScroll : scrollY;
      if (dir > 0) { var lim = st.start + seg() * 0.45; if (t > lim) L.scrollTo(Math.max(lim, cur0)); }
      else { var lim2 = st.end - seg() * 0.45; if (t < lim2) L.scrollTo(Math.min(lim2, cur0)); }
    }
    function headH() { return DESK.matches ? 5.5 * rem() : 0; } // 1.10.1 / 1.11.0 : téléphone et tablette, en haut de l'écran (marges de 4rem sous les barres)
    function seg() { return Math.max(innerHeight * 0.85, 400); }
    if (ST) {
      if (gsap.registerPlugin) gsap.registerPlugin(ST);
      st = ST.create({
        trigger: root, pin: true, pinSpacing: true, invalidateOnRefresh: true, // 1.8.3 : plus d'anticipatePin (épinglage en avance puis décroché : tremblement à l'entrée avec Lenis)
        start: function () { return 'top top+=' + headH(); },
        end: function () { return '+=' + (hzOn() ? (P - 1) * Math.max(innerHeight * 0.6, 360) : seg() * N); },
        // 1.8.0 : en entrant avec de l'élan (molette / trackpad), on cale sur le 01 (ou le 05 en remontant) : l'élan ne traverse plus les chapitres
        // 1.8.3 : l'élan n'est plus recadré en arrière (secousse) : il est seulement plafonné pour finir en douceur dans le 01
        // (ou le 05 en remontant), sans jamais faire reculer la page
        onEnter: function (self) { firstReveal(); if (snapOk(self)) capMomentum(1); else if (touchSnapOk(self) && self.isActive) { setTouchLock(true); landAt(st.start + 2); if (cur !== 0 && !stepLock) go(0, -1); } },
        onEnterBack: function (self) { firstReveal(); if (snapOk(self)) capMomentum(-1); else if (touchSnapOk(self) && self.isActive) { setTouchLock(true); landAt(st.end - 4); if (cur !== N - 1 && !stepLock) go(N - 1, 1); } },
        onToggle: function (self) { immersive(self.isActive); headerName(self.isActive); setTouchLock(self.isActive); requestAnimationFrame(function () { liveResize(); if (self.isActive) { adaptHeight(); setTimeout(adaptCheck, 350); setTimeout(adaptCheck, 800); } }); }, // 1.12.0 : hauteur réelle à l'arrivée (tablette, Mobile L, desktop tactile) // 1.11.1 : tablette et Mobile L seulement (téléphone inchangé) : recalage sur la hauteur réelle à l'arrivée // 1.9.0 : hauteur en dvh rendue après chaque (dé)épinglage
        onRefresh: function () { var sp = spacer(); spMarginRem = sp ? (parseFloat(sp.style.marginTop) || 0) / rem() : 0; },
        onUpdate: function (self) {
          if (!started) return;
          if (hzOn()) { applyHz(self.progress); return; }
          var f = self.progress * N, n = Math.min(N - 1, Math.floor(f));
          if (n !== cur && !stepScrolling && !flinging(self)) go(n, n > cur ? 1 : -1); // pendant un pas, le chapitre est déjà lancé ; 1.10.3 : rien pendant un lancer au doigt
        }
      });
      paused.view = true; // pas de minuteur : c'est le défilement qui fait avancer
      // 1.9.0 : mobile, calage sur l'écran le plus proche quand le défilement s'arrête (desktop / tablette : rien)
      ST.addEventListener('scrollEnd', function () {
        if (!hzOn() || !st || !st.isActive || !started) return;
        var k = Math.round(st.progress * (P - 1)), ty = st.start + (k / (P - 1)) * (st.end - st.start);
        if (Math.abs(ty - scrollY) < 2) return;
        if (window.NK && NK.lenis) NK.lenis.scrollTo(ty, { duration: 0.5 }); else scrollTo({ top: ty, behavior: 'smooth' });
      });
      // apparition dès que la section entre à l'écran (sinon bande vide en arrivant), ou tout de suite au rechargement
      ST.create({ trigger: root, start: 'top 75%', onEnter: firstReveal, onEnterBack: firstReveal });
      if (root.getBoundingClientRect().top < innerHeight * 0.75) firstReveal();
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
      if (!MOBILE.matches || !hzOn()) on = false; // 1.10.0 : barres effacées seulement pour la bande horizontale (option)
      // barre du haut poussée vers le haut, barre du bas poussée vers le bas (Kevin, 05/12)
      bars.forEach(function (b) {
        var up = b.matches('header.header');
        gsap.to(b, { yPercent: on ? (up ? -101 : 101) : 0, duration: reduce ? 0 : 0.55, ease: on ? 'power3.in' : 'power3.out', overwrite: 'auto' });
      });
    }
    /* ---------- 1.10.0 (Kevin, 06/12) : téléphone, l'en-tête devient le haut de la section : couleur de la bande, et le logo
       roule vers le nom de Valérie (Playfair, comme le logo), deux points qui apparaissent dessus / dessous ---------- */
    var hdr = document.querySelector('header.header'), hLogo = hdr && hdr.querySelector('.header__logo'), hName = null, hOn = false, hTl = null;
    var srcName = root.querySelector('.parcours__name');
    if (hdr && hLogo && srcName) {
      var nf = root.querySelector('.parcours__name-first'), nl = root.querySelector('.parcours__name-last');
      var label = ((nf ? nf.textContent : '') + ' ' + (nl ? nl.textContent : '')).replace(/\s+/g, ' ').trim() || srcName.textContent.replace(/\s+/g, ' ').trim();
      hName = document.createElement('div'); hName.className = 'header__name'; hName.setAttribute('aria-hidden', 'true');
      var d1 = document.createElement('span'), d2 = document.createElement('span'), nt = document.createElement('span'), ntIn = document.createElement('span');
      d1.className = d2.className = 'header__name-dot'; nt.className = 'header__name-mask'; ntIn.className = 'header__name-text'; ntIn.textContent = label;
      nt.appendChild(ntIn); hName.appendChild(d1); hName.appendChild(nt); hName.appendChild(d2); hdr.appendChild(hName);
      gsap.set(ntIn, { yPercent: 110 }); gsap.set([d1, d2], { scale: 0, autoAlpha: 0 });
    }
    var hBg0 = null;
    function headerName(on) {
      if (!hName) return;
      on = !!on && !DESK.matches && !hzOn() && !!hName; // 1.11.0 : tablette comprise
      if (on === hOn) return; hOn = on;
      if (hTl) hTl.kill();
      var txt = hName.querySelector('.header__name-text'), dots = hName.querySelectorAll('.header__name-dot');
      if (hBg0 === null) hBg0 = getComputedStyle(hdr).backgroundColor;
      var bgEl = root.querySelector('.parcours__bg'), band = compact ? getComputedStyle(bgEl).backgroundColor : (bgEl ? getComputedStyle(bgEl).backgroundColor : hBg0);
      var d = reduce ? 0 : 1;
      hTl = gsap.timeline();
      if (on) {
        hTl.to(hdr, { backgroundColor: band, duration: 0.5 * d, ease: 'power2.out' }, 0)
          .to(hLogo, { yPercent: -110, autoAlpha: 0, duration: 0.45 * d, ease: 'power2.in' }, 0)
          .fromTo(txt, { yPercent: 110 }, { yPercent: 0, duration: 0.65 * d, ease: 'power3.out' }, 0.25 * d)
          .to(dots, { scale: 1, autoAlpha: 1, duration: 0.4 * d, ease: 'back.out(2)', stagger: 0.06 }, 0.6 * d);
      } else {
        hTl.to(dots, { scale: 0, autoAlpha: 0, duration: 0.25 * d, ease: 'power2.in' }, 0)
          .to(txt, { yPercent: -110, duration: 0.45 * d, ease: 'power2.in' }, 0.1 * d)
          .fromTo(hLogo, { yPercent: 110, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.65 * d, ease: 'power3.out' }, 0.35 * d)
          .to(hdr, { backgroundColor: hBg0, duration: 0.5 * d, ease: 'power2.out', onComplete: function () { gsap.set(hdr, { clearProps: 'backgroundColor' }); } }, 0.2 * d)
          .set(txt, { yPercent: 110 });
      }
    }
    DESK.addEventListener && DESK.addEventListener('change', function () { headerName(st && st.isActive); });
    MOBILE.addEventListener && MOBILE.addEventListener('change', function () { headerName(st && st.isActive); immersive(st && st.isActive); if (started) { setMode(); if (st) { ST.refresh(); if (hzOn()) applyHz(st.progress, true); } } });
    function goScroll(n, fromEnd, done) { // Précédent / Suivant, glisser : défile jusqu'au chapitre (le défilement déclenche le passage)
      if (!st) { go((n + N) % N); if (done) done(); return; }
      n = Math.max(-1, Math.min(N, n));
      // 1.8.5 (Kevin, 06/12 : « il faut deux coups de molette pour sortir ») : la sortie va franchement dans la section
      // voisine (une demi-hauteur d'écran), au lieu de s'arrêter au bord exact de la zone épinglée où rien ne bouge
      var out = innerHeight * (n < 0 && !DESK.matches ? 0.85 : 0.5); // 1.10.1 : téléphone, sortie vers le haut franche (Kevin)
      var y = n >= N ? st.end + out : (n < 0 ? Math.max(0, st.start - out) : (fromEnd ? st.end - 4 : st.start + (n + 0.02) * seg()));
      var fired = false; function end() { if (!fired) { fired = true; if (done) done(); } }
      if (window.NK && NK.lenis) NK.lenis.scrollTo(y, { duration: 0.9, onComplete: end }); else scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
      setTimeout(end, 1500); // filet de sécurité (défilement interrompu)
    }

    /* ---------- 1.8.0 (Kevin, 06/12 : « à la souris, les chapitres passent trop vite, on peut en sauter un ») ----------
       Dans la section, un geste de molette / trackpad (ou une touche) = un chapitre. Pendant le passage, les gestes sont
       avalés (jamais rendus au navigateur) ; la fin d'inertie du trackpad et une molette qui tourne encore sont ignorées
       jusqu'à une pause (220 ms) ou un nouvel élan. Avant le 01 : la page remonte ; après le 05 : section suivante. */
    var stepLock = false, stepScrolling = false, lastWheel = 0, lastAbs = 0, acc = 0, pending = 0, stepT0 = 0;
    function stepTo(n, fromEnd) {
      stepLock = true; acc = 0; stepT0 = performance.now();
      // le chapitre part tout de suite (pas d'attente du défilement) ; le défilement suit en arrière-plan
      if (n >= 0 && n < N && n !== cur && started) go(n, n > cur ? 1 : -1);
      stepScrolling = true; goScroll(n, fromEnd, function () { stepScrolling = false; });
      var t0 = performance.now();
      // verrou levé quand le passage est fini (≈ 1,6 s après le geste) et le défilement arrivé
      (function wait() {
        if (busy || stepScrolling || performance.now() - t0 < 700) { setTimeout(wait, 50); return; }
        stepLock = false;
        if (pending) { var pd = pending; pending = 0; if (inSection()) stepDir(pd); } // geste fait pendant le passage : joué tout de suite
      })();
    }
    function stepDir(dir) {
      if (textStep(dir)) return; // 1.10.0 : téléphone, le texte qui dépasse défile avant de changer de chapitre
      if (dir > 0 && cur >= N - 1) { stepTo(N); return; }  // après le 05 : section suivante, d'un seul geste
      if (dir < 0 && cur <= 0) { stepTo(-1); return; }      // avant le 01 : haut de la page, d'un seul geste
      stepTo(cur + dir);
    }
    function inSection() { return !!(st && st.isActive && started && !reduce && !hzOn()); }
    addEventListener('wheel', function (e) {
      if (!inSection() || e.ctrlKey) return;
      var dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      if (Math.abs(dy) < Math.abs(e.deltaX)) return;
      var now = performance.now(), abs = Math.abs(dy), tail = now - lastWheel < 220 && !(abs > lastAbs * 1.6 && abs > 20); // même geste, sauf nouvel élan franc (trackpad)
      lastWheel = now; lastAbs = abs;
      var dir = dy > 0 ? 1 : -1;
      e.preventDefault(); e.stopImmediatePropagation(); // Lenis ne reçoit pas le geste
      if (tail) return;
      if (stepLock) { if (now - stepT0 > 250) pending = dir; return; } // 1.8.4 : mémorisé, plus jamais perdu (pas le geste qui vient de lancer le pas)
      acc += dy; if (Math.abs(acc) < 12) return;
      stepDir(dir);
    }, { capture: true, passive: false });
    addEventListener('keydown', function (e) {
      if (!inSection() || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      var t = e.target, k = e.key;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (k === ' ' && t && t.closest && t.closest('button, a')) return;
      var dir = (k === 'ArrowDown' || k === 'PageDown' || (k === ' ' && !e.shiftKey)) ? 1 : (k === 'ArrowUp' || k === 'PageUp' || (k === ' ' && e.shiftKey)) ? -1 : 0;
      if (!dir) return;
      e.preventDefault();
      if (!stepLock) stepDir(dir); else pending = dir;
    }, true);

    /* ---------- 1.8.7 (Kevin, 06/12) : tablette (et Mobile L), au doigt : un glissement = un chapitre, mêmes règles qu'à la
       molette (défilement natif bloqué dans la section, geste fait pendant un passage mémorisé, sortie d'un seul geste
       aux deux bouts). Mobile (≤ 479 px) inchangé : il sera repris à part. ---------- */
    var ty0 = null, tx0 = 0, tt0 = 0, tG = 0, tOff0 = 0, tLy = 0, tLt = 0, tV = 0; // 1.10.2 : tG 1 = le geste fait défiler le texte, 2 = chapitre
    function touchOn() { return inSection(); } // 1.9.3 : téléphone compris
    addEventListener('touchstart', function (e) {
      if (touchLock && !inSection()) setTouchLock(false); // 1.11.2 : sécurité, jamais de défilement bloqué hors de la section
      if (stepLock && performance.now() - stepT0 > 3000) stepLock = false; // 1.11.2 : passage resté bloqué
      if (!touchOn() || e.touches.length !== 1) { ty0 = null; return; }
      ty0 = e.touches[0].clientY; tx0 = e.touches[0].clientX; tt0 = performance.now();
      var pt0 = parts[cur]; tG = 0; tOff0 = pt0 ? pt0.off : 0; tLy = ty0; tLt = tt0; tV = 0;
      if (pt0 && pt0.tmax) gsap.killTweensOf(pt0.paras); // on rattrape le texte en plein élan
      setTouchLock(true); // entrée par un saut (Précédent, ancre) : verrou posé au premier contact
    }, { passive: true });
    addEventListener('touchmove', function (e) {
      if (ty0 === null || !touchOn()) return;
      if (e.cancelable) e.preventDefault(); // pas de défilement libre (ni élan) dans la section
      // 1.10.2 : le texte qui dépasse suit le doigt (sauf s'il est déjà en butée dans ce sens : geste de chapitre)
      var y = e.touches[0].clientY, dy = ty0 - y, pt = parts[cur], now = performance.now();
      if (!tG && Math.abs(dy) > 6) {
        var canText = pt && pt.tmax && !hzOn() && !stepLock && ((dy > 0 && tOff0 < pt.tmax - 1) || (dy < 0 && tOff0 > 1));
        tG = canText ? 1 : 2;
      }
      if (tG === 1) {
        var dt = Math.max(1, now - tLt); tV = 0.8 * ((tLy - y) / dt) + 0.2 * tV; tLy = y; tLt = now;
        pt.off = Math.max(0, Math.min(pt.tmax, tOff0 + dy)); gsap.set(pt.paras, { y: -pt.off }); textMask(pt);
      }
    }, { passive: false });
    addEventListener('touchend', function (e) {
      if (ty0 === null) return;
      var t = e.changedTouches[0], dy = ty0 - t.clientY, dx = tx0 - t.clientX; ty0 = null;
      if (tG === 1) { // 1.10.2 : élan au lâcher (vitesse du doigt × 300 ms), jamais de changement de chapitre
        var ptE = parts[cur], v = performance.now() - tLt > 90 ? 0 : tV;
        if (ptE && ptE.tmax) { ptE.off = Math.max(0, Math.min(ptE.tmax, ptE.off + v * 300)); gsap.to(ptE.paras, { y: -ptE.off, duration: 0.6, ease: 'power3.out', overwrite: true }); textMask(ptE); }
        tG = 0; return;
      }
      tG = 0;
      // 1.9.3 : glissement franc (≥ 40 px) ou petit coup de doigt rapide (≥ 20 px en moins de 250 ms)
      var quick = performance.now() - tt0 < 250 && Math.abs(dy) >= 20;
      if (!touchOn() || (Math.abs(dy) < 40 && !quick) || Math.abs(dy) < Math.abs(dx) * 1.2) return;
      var dir = dy > 0 ? 1 : -1;
      if (stepLock) { if (performance.now() - stepT0 > 250) pending = dir; return; }
      stepDir(dir);
    }, { passive: true });
    addEventListener('touchcancel', function () { ty0 = null; }, { passive: true });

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
    if (btnPrev) btnPrev.addEventListener('click', function () { if (st && cur === 0) return; if (st) { if (!stepLock) stepTo(cur - 1); } else goScroll(cur - 1); });
    if (btnNext) btnNext.addEventListener('click', function () { if (st) { if (!stepLock) stepDir(1); } else goScroll(cur + 1); });
    var sx = null, sy = 0;
    root.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse') return; sx = e.clientX; sy = e.clientY; }, { passive: true });
    root.addEventListener('pointerup', function (e) {
      if (sx === null) return; var dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3 && st && hzOn()) {
        var k = Math.max(0, Math.min(P - 1, Math.round(st.progress * (P - 1)) + (dx < 0 ? 1 : -1)));
        var ty = st.start + (k / (P - 1)) * (st.end - st.start);
        if (window.NK && NK.lenis) NK.lenis.scrollTo(ty, { duration: 0.7 }); else scrollTo({ top: ty, behavior: 'smooth' });
        return;
      }
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) { var hd = dx < 0 ? 1 : -1; if (st && !hzOn()) { if (!stepLock && cur + hd >= 0 && cur + hd < N) stepTo(cur + hd); } else goScroll(cur + hd); }
    }, { passive: true });
    root.addEventListener('pointercancel', function () { sx = null; });
    root.style.touchAction = 'pan-y';

    /* ---------- 1.8.6 (Kevin, 06/12 : « au redimensionnement on perd la fluidité de Tambien ») ----------
       L'épinglage de GSAP fige le bloc et son enveloppe en pixels (largeur, hauteur, marge) jusqu'à son recalcul, après le
       redimensionnement : le bloc restait à 1425 px pendant que la page suivait Fluent, puis sautait. Pendant le
       redimensionnement, à chaque image : largeurs en %, hauteur rendue au style Webflow (100svh − menu), marge en rem,
       index recentré ; GSAP recalcule ensuite comme d'habitude. */
    var spMarginRem = 0, rzRaf = 0;
    /* ---------- 1.12.0 (Kevin, 06/12) : hauteur réelle à l'arrivée (tablette, Mobile L, desktop tactile) ---------- */
    var adaptH = 0, adaptTw = null;
    function adaptOn() { return !MOBILE.matches && !FINE.matches && !hzOn(); }
    function adaptHeight() {
      if (!adaptOn() || !st || !st.isActive) return;
      var target = Math.round(innerHeight - headH()), h0 = root.getBoundingClientRect().height;
      adaptH = target;
      if (Math.abs(target - h0) < 3) return;
      if (adaptTw) adaptTw.kill();
      var o = { h: h0 };
      adaptTw = gsap.to(o, { h: target, duration: reduce ? 0 : 0.4, ease: 'power2.out',
        onUpdate: function () { root.style.height = o.h + 'px'; fit(); if (started && !busy) layout(cur, false); },
        onComplete: function () { adaptTw = null; liveResize(); fit(); } });
    }
    function adaptCheck() { if (adaptOn() && st && st.isActive && started) adaptHeight(); } // 1.12.1
    if (window.visualViewport) visualViewport.addEventListener('resize', function () { requestAnimationFrame(adaptCheck); });
    function spacer() { var p = root.parentElement; return p && p.classList.contains('pin-spacer') ? p : null; }
    function liveResize() {
      if (!st) return;
      var sp = spacer();
      root.style.width = '100%'; root.style.maxWidth = '100%';
      root.style.height = adaptH && adaptOn() ? adaptH + 'px' : ''; root.style.maxHeight = ''; // 1.12.0 : hauteur réelle gardée
      if (getComputedStyle(root).position === 'fixed') root.style.top = headH() + 'px';
      if (sp) { sp.style.width = '100%'; if (spMarginRem) sp.style.marginTop = spMarginRem + 'rem';
        // 1.9.0 : hauteur en dvh (barre du navigateur repliée) → l'enveloppe suit, la section suivante n'est pas recouverte
        sp.style.height = (root.getBoundingClientRect().height + (parseFloat(sp.style.paddingBottom) || 0)) + 'px'; }
      if (hzOn() && started) applyHz(st.progress, true);
      if (DESK.matches) fit();
      if (started && !busy) layout(cur, false);
    }
    // 1.9.2 (Kevin, S24 : « la barre du navigateur qui disparaît / réapparaît, c'est très désagréable ») : sur téléphone
    // tactile, un changement de hauteur seule (barre du navigateur) ne recalcule rien ; la section est en svh, fixe
    var rzW = innerWidth;
    function barOnly() { var same = innerWidth === rzW; rzW = innerWidth; return same && !FINE.matches; } // 1.12.0 : desktop tactile compris
    addEventListener('resize', function () { if (barOnly()) { requestAnimationFrame(adaptCheck); return; } if (!rzRaf) rzRaf = requestAnimationFrame(function () { rzRaf = 0; liveResize(); }); });
    /* ---------- recalage de l'index au changement de taille ---------- */
    var rz, lastW = innerWidth, textW = 0;
    function resync(force) {
      if (busy) busy.progress(1);
      var tw = parts[0] && parts[0].text ? parts[0].text.getBoundingClientRect().width : 0;
      if (innerWidth !== lastW) adaptH = 0; // 1.12.0 : largeur changée → hauteur réelle recalculée à la prochaine arrivée
      if (force || innerWidth !== lastW || Math.abs(tw - textW) > 0.5) { lastW = innerWidth; textW = tw; parts.forEach(function (pt, i) { applyJoin(pt); splitPart(pt); if (i !== cur) gsap.set(pt.lines.concat(pt.tlines), { yPercent: 0 }); }); }
      fit(); if (st) ST.refresh(); if (started) layout(cur, false);
    }
    addEventListener('resize', function () { if (!FINE.matches && innerWidth === lastW) return; clearTimeout(rz); rz = setTimeout(resync, 150); });
    // 1.8.8 : la largeur du texte peut changer sans que la fenêtre change (barre de défilement, police arrivée tard) :
    // les lignes découpées se recoupaient (mot seul sur sa ligne) → on redécoupe dès que la largeur réelle du texte change
    if (window.ResizeObserver && parts[0] && parts[0].text) {
      textW = parts[0].text.getBoundingClientRect().width;
      new ResizeObserver(function () {
        var tw = parts[0].text.getBoundingClientRect().width;
        if (Math.abs(tw - textW) > 0.5) { clearTimeout(rz); rz = setTimeout(resync, 150); }
      }).observe(parts[0].text);
    }
    if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', function () { clearTimeout(rz); rz = setTimeout(function () { resync(true); }, 150); });

    window.InstitutParcours = { version: '1.12.2', chapters: N, go: function (n) { go(n - 1); } };
  }
  // 1.8.8 (Kevin, 06/12 : « au rechargement, texte bizarre, lignes cassées ») : le découpage en lignes attend les polices
  // du titre et du texte ; découpées avec la police de secours, les lignes se recoupaient une fois Inter / Playfair arrivées
  function start() {
    var root = document.querySelector('[data-parcours]'), done = false;
    function go() { if (!done) { done = true; boot(); } }
    if (!root || !document.fonts || !document.fonts.load) { go(); return; }
    var els = [root.querySelector('.parcours__title'), root.querySelector('.parcours__para'), root.querySelector('.parcours__quote')].filter(Boolean);
    var loads = els.map(function (el) { var cs = getComputedStyle(el); return document.fonts.load(cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily, 'Aé'); });
    Promise.all(loads).then(function () { return document.fonts.ready; }).then(go, go);
    setTimeout(go, 3000); // filet de sécurité
  }
  // 1.12.2 (Kevin, 07/12, Honor Pad 8 en portrait : transition vers L'institut interrompue) : la mise en place de la section
  // (épinglage, hauteur de la page 7239 → 11586 px) faisait varier d'1 px la hauteur de l'écran sur Android pendant la
  // transition de page, et Chrome l'abandonnait (ouverture sautée). La section démarre après la fin de la transition
  // (PageTransition.finished ; tout de suite en arrivée directe). Mesuré sur la tablette : transition complète.
  function whenReady() {
    var PT = window.PageTransition, done = PT && PT.finished && PT.finished.then ? PT.finished : Promise.resolve();
    done.then(start, start);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', whenReady); else whenReady();
})();
