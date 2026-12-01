/*!
 * PrestationsTarifs v1.1.0 (02/12/2026) · section tarifs de la page « Prestations et tarifs » (L'Art du Regard) · module NK Studio créa
 * Montage : ArtDuRegard/13-webflow/prestations-tarifs-montage.md (§31).
 *
 * « Voir les X autres prestations » (Kevin, 02/12, d'après la section Formules de la fiche Ongles dans Figma) :
 * chaque famille affiche ses 4 premières prestations ; au-delà, un bouton les déplie. Fermé : « Voir les X autres
 * prestations » (X compté ici, à jour si Valérie ajoute un soin) ; ouvert : « Voir moins de prestations ».
 * 4 prestations ou moins : le bouton reste caché (display none dans le Style panel, rien n'est ajouté).
 *
 * Ciblage par attributs : [data-tarifs-more] (bouton, placé juste après la liste des tarifs de la famille),
 * [data-tarifs-more-text] (texte du bouton). Le bouton est affiché par la classe combo « is-ready » (Style panel).
 * Sans JavaScript (ou dans le Designer) : toutes les prestations restent visibles et le bouton caché.
 *
 * Mouvement : la liste s'ouvre / se referme en hauteur (une seule courbe continue, 0,6 s), les lignes ajoutées
 * apparaissent en fondu ; à la fermeture, la page défile en même temps pour que le bouton reste sous le doigt.
 * Chevron retourné quand la liste est ouverte. Mouvement réduit : ouverture / fermeture immédiates.
 * Accessibilité : vrai <button>, aria-expanded, aria-controls. Aucune dépendance.
 *
 * v1.1.0 (02/12, Kevin) : 4 prestations visibles au lieu de 6. Aperçu dans le Designer : embed « Aperçu Designer »
 * du composant Tarifs (bouton visible et lignes au-delà de la 4e atténuées, seulement en mode Design).
 */
(function () {
  'use strict';
  var W = window, D = document;
  if (W.__nkTarifs) return; W.__nkTarifs = true;

  var LIMIT = 4;
  var DUR = 600;
  var reduce = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }; /* easeInOutCubic */

  function label(n) {
    return n === 1 ? 'Voir 1 autre prestation' : 'Voir les ' + n + ' autres prestations';
  }

  function setup(btn, index) {
    var wrap = btn.previousElementSibling;
    if (!wrap) return;
    var items = Array.prototype.slice.call(wrap.querySelectorAll('.w-dyn-item'));
    if (items.length <= LIMIT) return;

    var extra = items.slice(LIMIT);
    var list = wrap.querySelector('.w-dyn-items') || wrap;
    if (!list.id) list.id = 'tarifs-liste-' + (index + 1);

    var text = btn.querySelector('[data-tarifs-more-text]') || btn;
    var icon = btn.querySelector('.tarifs__more-icon');
    var open = false, busy = false;

    extra.forEach(function (el) { el.hidden = true; });
    btn.setAttribute('aria-controls', list.id);
    btn.setAttribute('aria-expanded', 'false');
    text.textContent = label(extra.length);
    btn.classList.add('is-ready');

    function finish() {
      wrap.style.height = '';
      wrap.style.overflow = '';
      busy = false;
    }

    function animate(from, to, keepButton, done) {
      if (reduce) { done(); finish(); return; }
      busy = true;
      wrap.style.overflow = 'hidden';
      wrap.style.height = from + 'px';
      var start = null;
      var lastTop = btn.getBoundingClientRect().top;
      function frame(now) {
        if (start === null) start = now;
        var t = Math.min(1, (now - start) / DUR);
        wrap.style.height = (from + (to - from) * ease(t)) + 'px';
        if (keepButton) {
          /* fermeture : la page suit, le bouton ne bouge pas à l'écran */
          var top = btn.getBoundingClientRect().top;
          if (top !== lastTop) W.scrollBy(0, top - lastTop);
          lastTop = btn.getBoundingClientRect().top;
        }
        if (t < 1) { W.requestAnimationFrame(frame); }
        else { done(); finish(); }
      }
      W.requestAnimationFrame(frame);
    }

    btn.addEventListener('click', function () {
      if (busy) return;
      var from = wrap.offsetHeight;
      if (!open) {
        open = true;
        extra.forEach(function (el) {
          el.hidden = false;
          if (!reduce && el.animate) {
            el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: DUR, easing: 'ease-out', fill: 'none' });
          }
        });
        var to = wrap.offsetHeight;
        btn.setAttribute('aria-expanded', 'true');
        text.textContent = 'Voir moins de prestations';
        if (icon) icon.style.transform = 'rotate(180deg)';
        animate(from, to, false, function () {});
      } else {
        open = false;
        extra.forEach(function (el) { el.hidden = true; });
        var toC = wrap.offsetHeight;
        extra.forEach(function (el) { el.hidden = false; });
        btn.setAttribute('aria-expanded', 'false');
        text.textContent = label(extra.length);
        if (icon) icon.style.transform = '';
        animate(from, toC, true, function () {
          extra.forEach(function (el) { el.hidden = true; });
        });
      }
    });
  }

  function init() {
    var btns = D.querySelectorAll('[data-tarifs-more]');
    for (var i = 0; i < btns.length; i++) setup(btns[i], i);
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init);
  else init();
})();
