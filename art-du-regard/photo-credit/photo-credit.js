/*!
 * PhotoCredit v1.3.0 (14/12/2026) · crédit « Photographe : Adeline Este » sur les photos de son reportage (L'Art du Regard)
 * module NK Studio créa · montage : ArtDuRegard/13-webflow/credits-photo-montage.md
 *
 * Kevin (06/12) : sur toutes les photos d'Adeline Este, en tout petit, directement sur la photo, avec un lien vers son site.
 * Choix de Kevin : texte vertical le long du bord droit, en bas (esprit crédits du magazine Silhouette) ; seulement sur les
 * photos assez grandes pour qu'il soit lisible (les petites sont couvertes par la ligne des mentions légales).
 *
 * - Liste des photos d'Adeline (nom du fichier, sans identifiant Webflow ni variante -p-500) : ADELINE ci-dessous.
 *   Ne pas y mettre : regards de l'intro et photo du héros de l'accueil (IA), réalisations provisoires (démo),
 *   images des articles Conseils. Une nouvelle photo d'Adeline = ajouter son nom ici (nouvelle version du module).
 * - Le crédit est un <a class="photo-credit"> (classe stylée dans le Designer) posé dans le parent direct de l'image,
 *   lien vers adelineeste.com dans un nouvel onglet. Si la photo est déjà dans un lien ou un bouton (cartes, vignettes),
 *   c'est un <span class="photo-credit"> sans lien, caché aux lecteurs d'écran (pas de lien dans un lien).
 * - Affiché si la photo mesure au moins MIN_W × MIN_H px à l'écran (recalculé quand elle change de taille).
 * - Jamais dans un texte (pastilles de la phrase « Pour qui »), ni dans les menus ([data-megamenu], [data-mnav-root] :
 *   vignettes couvertes par les mentions légales, choix de Kevin), ni sur [data-no-credit].
 * - Jamais dans l'en-tête d'une page (section section--…hero : accueil, fiches, L'institut, Prestations, pages
 *   locales, Contact…) : Kevin, 06/12 : « inutile sur les photos de hero header, pour ne pas dénaturer le visuel ».
 * - Calé sur le bord réel de la photo, pas sur celui du parent : si le parent est plus grand (colonne avec gouttière,
 *   vignettes posées en absolu dans une scène), right / bottom sont recalculés en px (géométrie de mise en page, hors
 *   transformations) ; une photo qui déborde de son cadre (zoom, parallaxe) garde le crédit au bord du cadre.
 * - Images ajoutées plus tard (listes CMS déplacées, filtres) : nouvelle passe après chaque ajout au DOM.
 * v1.0.1 : Webflow ne publie pas une classe qu'aucun élément ne porte : la classe photo-credit est publiée grâce au
 *   modèle caché du Footer (span.photo-credit.photo-credit--modele). Sécurité : si la classe manque quand même dans le
 *   CSS (crédit non positionné en absolu), aucun crédit n'est affiché, plutôt qu'un texte brut au milieu des blocs.
 * v1.1.0 (Kevin, 06/12 : « un peu bizarre » sur les photos) : plus aucun texte sur les photos (VISIBLE = false ;
 *   le crédit visible reste écrit dans le Footer et l'article 5 des mentions légales). À la place, crédit invisible
 *   dans le code de la page : un bloc JSON-LD (schema.org ImageObject) par photo d'Adeline présente sur la page
 *   (menus exclus), avec creator = Adeline Este, creditText, copyrightNotice, license / acquireLicensePage = mentions
 *   légales (métadonnées de licence lues par Google Images). Remis à jour après chaque changement du DOM.
 *   Pour revenir au crédit visible : VISIBLE = true (classe photo-credit publiée grâce au modèle caché du Footer).
 * v1.2.0 (14/12) : 42 photos des étapes « La séance » des fiches ajoutées à la liste (pas le tatouage « soleil et vague »,
 *   photo de l'ancien site). Crédit toujours invisible.
 * v1.3.0 (14/12) : 7 photos des tarifs des fiches et le gros plan de sourcil (Powderbrows, « Vos envies »).
 * Aucune dépendance.
 */
(function () {
  'use strict';

  var URL = 'https://www.adelineeste.com/';
  var TEXT = 'Photographe\u00a0: Adeline Este'; // Kevin, 06/12 : « Photographe » plutôt que « Crédit photo »
  var MIN_W = 240, MIN_H = 160;
  var VISIBLE = false; // v1.1.0 : crédit seulement dans le code (JSON-LD), plus de texte sur les photos
  var LD_ID = 'nk-photo-credits';

  // Noms terminés par « -biscarrosse » (suffixe retiré ici), puis les autres.
  var B = (
    'bureau-consultation-institut deux-femmes-joue-contre-joue-carte-cadeau echange-conseil-valerie-cliente ' +
    'entree-institut-plante-decor-dore fiche-levres-poudrees-dermographe-levre ' +
    'fiche-levres-poudrees-pastille-contour-crayon fiche-levres-poudrees-pastille-levres-colorees ' +
    'fiche-microblading-pastille-compas-crayon-sourcil fiche-microblading-pastille-sourcil-trace-crayon ' +
    'fiche-microblading-stylet-sourcil fiche-microblading-trace-stylet-sourcil-cliente-allongee ' +
    'fiche-ongles-main-gantee-coussin-vue-dessus fiche-ongles-mains-posees-vernis-nude ' +
    'fiche-ongles-pastille-mains-levees fiche-ongles-pastille-repousse-cuticules fiche-poudrees-dermographe-sourcil ' +
    'fiche-poudrees-pastille-compas-sourcil fiche-poudrees-pastille-dermographe-sourcil ' +
    'fiche-ras-de-cils-dermographe-paupiere fiche-ras-de-cils-pastille-dermographe-paupiere ' +
    'fiche-ras-de-cils-pastille-dermographe-ras-des-cils fiche-rehaussement-cils-pastille-applicateur-cils ' +
    'fiche-rehaussement-cils-pastille-pose-patchs fiche-rehaussement-cils-patch-silicone ' +
    'fiche-sourcils-mesure-compas fiche-sourcils-pastille-mesure-compas-vue-dessus ' +
    'fiche-sourcils-pastille-mesure-compas-yeux-ouverts fiche-taches-de-rousseur-dermographe-nez ' +
    'fiche-taches-de-rousseur-pastille-aiguille-peau fiche-taches-de-rousseur-pastille-dermographe-pommette ' +
    'fiche-tatouage-fin-dermographe-avant-bras fiche-tatouage-fin-pastille-motif-poignet ' +
    'fiche-tatouage-fin-pastille-motif-poignet-plan-large institut-entree institut-salle-de-soin ' +
    'manucure-main-cliente-coussin manucure-pose-ongles microblading-mesure-compas-crayon-sourcil ' +
    'microblading-mesure-compas-sourcils-vue-dessus microblading-sourcils-seance microblading-sourcils-trace-stylet ' +
    'microblading-trace-stylet-sourcil-mains-gantees ongles-main-gantee-coussin-manucure ' +
    'ongles-main-lampe-uv-sechage ongles-mains-levees-vernis-nude portrait-femme-chignon-regard ' +
    'portrait-modele-mains-visage-tatouages preparation-trace-sourcils-vue-dessus ras-de-cils-dermographe-paupiere ' +
    'regard-protection-silicone-oeil-soin rehaussement-cils-patch-silicone ' +
    'retouche-sourcils-dermographe-cliente-allongee salle-de-soin-plan-de-travail salle-de-soin-table-lampe ' +
    'sourcils-dessin-crayon sourcils-mesure-compas sourcils-mesure-compas-proportions spray-tan-visage-aerographe ' +
    'table-onglerie-institut taches-de-rousseur-dermographe-pommette taches-de-rousseur-dermographe-pommette-menu ' +
    'tatouage-fin-avant-bras tatouage-fin-avant-bras-dermographe tatouage-fin-soleil-poignet ' +
    'valerie-consultation-bureau-institut valerie-ducousso-gruss-portrait valerie-entree-institut-l-art-du-regard ' +
    'valerie-fondatrice-institut valerie-portrait-decor-dore-institut valerie-portrait-miroir-dore-institut ' +
    'fiche-tarifs-poudrees-sourcils-dessines-main-gantee fiche-tarifs-rattrapage-sourcils-mesure-compas ' +
    'fiche-tarifs-ras-de-cils-cils-gros-plan-oeil-ferme fiche-tarifs-levres-poudrees-bouche-gros-plan ' +
    'fiche-tarifs-taches-de-rousseur-nez-pommettes-gros-plan fiche-tarifs-areole-salle-de-soin ' +
    'fiche-tarifs-rehaussement-cils-gabarit-gros-plan seance-poudrees-sourcils-gros-plan ' +
    'valerie-trace-sourcils-crayon-cliente '
  ).trim().split(' ');
  var O = (
    'prestations-cliente-allongee-protection-oeil prestations-dermographe-pigment-godet ' +
    'prestations-eye-liner-ras-de-cils prestations-levres-dermographe prestations-levres-poudrees-gros-plan ' +
    'prestations-mains-ongles-naturels prestations-manucure-vernis-pinceau prestations-microblading-trace-sourcils ' +
    'prestations-portrait-mains-visage prestations-seance-sourcils-vue-dessus prestations-sourcils-mesure-compas ' +
    'prestations-spray-tan-visage valerie-portrait-miroir-dore-institut-biscarrosse-hd '
  ).trim().split(' ');
  // v1.2.0 : photos des étapes « La séance » des fiches (« seance-…-biscarrosse »).
  var S = (
    'areole-bureau-consultation areole-outils-mesure-dessin areole-table-de-soin-serviette ' +
    'areole-valerie-echange-cliente areole-valerie-portrait eye-liner-dermographe-ras-des-cils ' +
    'eye-liner-dermographes-dore-argente eye-liner-dessin-crayon-cliente-yeux-ouverts ' +
    'eye-liner-regard-gros-plan-oeil eye-liner-valerie-entree-institut levres-poudrees-contour-levres-pinceau ' +
    'levres-poudrees-dermographe-levres-gros-plan levres-poudrees-pigments-levres-flacons ' +
    'levres-poudrees-preparation-pigment-plateau levres-poudrees-valerie-portrait ' +
    'ongles-nuancier-couleurs-vernis ongles-pose-gel-main-coussin ongles-valerie-manucure-lampe ' +
    'poudrees-dermographe-sourcil-cliente-allongee poudrees-pigments-sourcils-flacons ' +
    'poudrees-trace-sourcils-crayon poudrees-valerie-echange-cliente poudrees-valerie-portrait-institut ' +
    'rattrapage-examen-sourcils-cliente-yeux-ouverts rattrapage-mesure-compas-sourcils ' +
    'rattrapage-preparation-materiel-mains-gantees rattrapage-produits-apres-soin ' +
    'rattrapage-salle-de-soin-table-lampe rehaussement-cils-applicateur-cils-gros-plan ' +
    'rehaussement-cils-cils-gabarit-silicone rehaussement-cils-patchs-paupieres-cliente-allongee ' +
    'rehaussement-cils-pose-patchs-silicone rehaussement-cils-regard-gros-plan ' +
    'taches-de-rousseur-dermographe-pommette taches-de-rousseur-pigment-godet-dermographe ' +
    'taches-de-rousseur-reperage-visage-cliente taches-de-rousseur-valerie-conseil-cliente ' +
    'taches-de-rousseur-valerie-portrait-sourire tatouage-fin-bureau-institut ' +
    'tatouage-fin-dermographe-motif-poignet tatouage-fin-valerie-cliente-bureau tatouage-fin-valerie-institut '
  ).trim().split(' ');
  var ADELINE = {};
  B.forEach(function (n) { ADELINE[n + '-biscarrosse'] = 1; });
  O.forEach(function (n) { ADELINE[n] = 1; });
  S.forEach(function (n) { ADELINE['seance-' + n + '-biscarrosse'] = 1; });

  function baseName(src) {
    if (!src) return '';
    var n = src.split('?')[0].split('#')[0].split('/').pop();
    try { n = decodeURIComponent(n); } catch (e) {}
    n = n.replace(/^([0-9a-f]{24}_)+/i, '').replace(/^[0-9a-f]{32}_/i, '');
    n = n.replace(/\.(webp|jpe?g|png|avif)$/i, '').replace(/-p-\d+$/, '');
    return n.toLowerCase();
  }

  function isAdeline(img) {
    return ADELINE[baseName(img.getAttribute('src'))] || ADELINE[baseName(img.currentSrc)];
  }

  var TEXTY = /^(P|SPAN|H[1-6]|LI|BLOCKQUOTE|LABEL|STRONG|EM)$/;
  var ro = 'ResizeObserver' in window ? new ResizeObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.target._nkCreditImgs) e.target._nkCreditImgs.forEach(toggle); else toggle(e.target);
    });
  }) : null;

  var HERO = /(^|\s)section--[\w-]*hero(\s|$)/;
  function inHero(img) {
    var sec = img.closest('section');
    return !!(sec && (HERO.test(sec.className) || sec.hasAttribute('data-hero')));
  }

  function toggle(img) {
    var c = img._nkCredit;
    if (!c) return;
    var r = img.getBoundingClientRect();
    var ok = r.width >= MIN_W && r.height >= MIN_H;
    if (c.hidden === ok) c.hidden = !ok;
    if (ok) place(img, c);
  }

  // Écart entre le bord droit / bas de la photo et celui de son parent (mise en page seule : offsetLeft & co. ignorent
  // les transformations), ajouté aux marges de la classe (0.5rem / 0.75rem, lues une fois sur la classe).
  function place(img, c) {
    var p = c.parentElement;
    if (c._inset === undefined) {
      c.style.right = ''; c.style.bottom = '';
      var cs = getComputedStyle(c);
      c._inset = [parseFloat(cs.right) || 0, parseFloat(cs.bottom) || 0];
    }
    var gr, gb;
    if (img.offsetParent === p) {
      gr = p.clientWidth - (img.offsetLeft + img.offsetWidth);
      gb = p.clientHeight - (img.offsetTop + img.offsetHeight);
    } else {
      var pr = p.getBoundingClientRect(), ir = img.getBoundingClientRect();
      gr = pr.right - ir.right; gb = pr.bottom - ir.bottom;
    }
    gr = Math.max(0, gr); gb = Math.max(0, gb); // photo plus grande que son cadre : bord du cadre
    var R = Math.round(gr + c._inset[0]) + 'px', Bo = Math.round(gb + c._inset[1]) + 'px';
    if (gr < 1 && gb < 1) { if (c.style.right) { c.style.right = ''; c.style.bottom = ''; } return; }
    if (c.style.right !== R) c.style.right = R;
    if (c.style.bottom !== Bo) c.style.bottom = Bo;
  }

  function setup(img) {
    if (img._nkCredit || img.dataset.nkCredit === 'non') return;
    var parent = img.parentElement;
    if (!parent || img.closest('[data-no-credit], [data-pour-qui-phrase], [data-megamenu], [data-mnav-root]') || img.hasAttribute('data-pour-qui-pill') ||
        TEXTY.test(parent.tagName) || inHero(img)) { img.dataset.nkCredit = 'non'; return; }
    if (!isAdeline(img)) return; // pas (encore) reconnue : on réessaiera si sa source change
    var inLink = !!img.closest('a, button, label');
    var c = document.createElement(inLink ? 'span' : 'a');
    c.className = 'photo-credit';
    c.textContent = TEXT;
    if (inLink) {
      c.setAttribute('aria-hidden', 'true');
    } else {
      c.href = URL;
      c.target = '_blank';
      c.rel = 'noopener';
    }
    c.hidden = true;
    if (getComputedStyle(parent).position === 'static') parent.style.position = 'relative';
    parent.appendChild(c);
    img._nkCredit = c;
    img.dataset.nkCredit = 'oui';
    if (ro) {
      ro.observe(img);
      if (!parent._nkCreditImgs) { parent._nkCreditImgs = []; ro.observe(parent); }
      parent._nkCreditImgs.push(img);
    } else toggle(img);
    if (!img.complete) img.addEventListener('load', function () { toggle(img); }, { once: true });
    toggle(img);
  }

  // La classe est-elle publiée ? (sinon le crédit serait un texte brut au milieu de la mise en page)
  var styled = null;
  function classReady() {
    if (styled !== null) return styled;
    var t = document.createElement('span');
    t.className = 'photo-credit';
    t.style.visibility = 'hidden';
    document.body.appendChild(t);
    styled = getComputedStyle(t).position === 'absolute';
    t.remove();
    return styled;
  }

  // Crédit invisible : métadonnées schema.org des photos d'Adeline présentes sur la page.
  var lastLd = '';
  function updateLd() {
    var seen = {}, graph = [];
    var legal = location.origin + '/mentions-legales';
    document.querySelectorAll('img').forEach(function (img) {
      if (img.closest('[data-no-credit], [data-megamenu], [data-mnav-root]') || !isAdeline(img)) return;
      var src = img.getAttribute('src');
      if (!src) return;
      var url;
      try { url = new window.URL(src, location.href).href; } catch (e) { return; }
      if (seen[url]) return;
      seen[url] = 1;
      var o = {
        '@type': 'ImageObject',
        contentUrl: url,
        creator: { '@type': 'Person', name: 'Adeline Este', url: URL },
        creditText: TEXT,
        copyrightNotice: '\u00a9 Adeline Este',
        license: legal,
        acquireLicensePage: legal
      };
      var alt = img.getAttribute('alt');
      if (alt) o.description = alt;
      graph.push(o);
    });
    var json = graph.length ? JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }) : '';
    if (json === lastLd) return;
    lastLd = json;
    var el = document.getElementById(LD_ID);
    if (!json) { if (el) el.remove(); return; }
    if (!el) {
      el = document.createElement('script');
      el.type = 'application/ld+json';
      el.id = LD_ID;
      document.head.appendChild(el);
    }
    el.textContent = json;
  }

  function scan() {
    updateLd();
    if (!VISIBLE || !classReady()) return;
    document.querySelectorAll('img').forEach(setup);
  }

  var t = 0;
  function later() { clearTimeout(t); t = setTimeout(scan, 300); }

  function init() {
    scan();
    if (!ro) window.addEventListener('resize', function () {
      document.querySelectorAll('img[data-nk-credit="oui"]').forEach(toggle);
    });
    if ('MutationObserver' in window) {
      new MutationObserver(function (list) {
        for (var i = 0; i < list.length; i++) {
          var m = list[i];
          if (m.type === 'attributes' || m.addedNodes.length) { later(); return; }
        }
      }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
    }
  }

  // Après les autres modules (pastilles, listes déplacées) : au chargement complet de la page.
  if (document.readyState === 'complete') init();
  else window.addEventListener('load', init);
})();
