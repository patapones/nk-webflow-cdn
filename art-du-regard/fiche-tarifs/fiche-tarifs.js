/*!
 * FicheTarifs v1.0.0 (03/12/2026) · section « Tarifs, retouche et entretien » des fiches prestations (L'Art du Regard) · module NK Studio créa
 * Montage : ArtDuRegard/13-webflow/fiche-prestation-montage.md §21.
 *
 * Pourquoi un script : la collection « Tarifs des soins » refuse tout filtre dans le Designer et par le MCP
 * (« [Conflict] … component map », page Prestations, 02/12) et le filtre « contient la fiche en cours » des
 * Retouches ne se pose pas par le MCP. Les deux listes affichent donc toutes leurs lignes ; le script ne garde
 * que celles de la fiche affichée (slug = dernier segment de l'adresse /prestation/<slug>) et les range par Ordre.
 *  - [data-fiche-tarif] : ligne de « Tarifs des soins », data-fiche = slug de sa fiche, data-ordre = champ Ordre.
 *  - [data-fiche-retouche] : ligne de « Retouches et entretien » ; elle contient une liste cachée de ses fiches
 *    ([data-fiche-slug]) ; data-ordre = champ Ordre (vide : ordre de la liste).
 *  - Une liste vide est retirée ; si aucune ligne ne reste, les deux listes disparaissent (le texte et le bouton restent).
 * Sans JavaScript : toutes les lignes s'affichent (liste complète des tarifs).
 */
!function(){"use strict";function e(e){var t=parseFloat(e.getAttribute("data-ordre"));return isNaN(t)?1/0:t}function t(t,r,a){var i=r.map(function(e){return{row:e,item:e.closest(".w-dyn-item")||e}}),n=i.filter(function(e){return a(e.row)});i.forEach(function(e){-1===n.indexOf(e)&&e.item.remove()}),n.map(function(e,t){return e.i=t,e}).sort(function(t,r){return e(t.row)-e(r.row)||t.i-r.i}).forEach(function(e){e.item.parentNode.appendChild(e.item)}),!n.length&&t&&t.remove()}function r(e){if(!e.dataset.ficheTarifsReady){e.dataset.ficheTarifsReady="1";var r,a=(r=location.pathname.replace(/\/+$/,""),decodeURIComponent(r.slice(r.lastIndexOf("/")+1))),i=e.querySelector('[data-fiche-tarifs-list="soin"]'),n=e.querySelector('[data-fiche-tarifs-list="retouches"]');t(i,[].slice.call(e.querySelectorAll("[data-fiche-tarif]")),function(e){return e.getAttribute("data-fiche")===a}),t(n,[].slice.call(e.querySelectorAll("[data-fiche-retouche]")),function(e){return[].some.call((e.closest(".w-dyn-item")||e).querySelectorAll("[data-fiche-slug]"),function(e){return e.getAttribute("data-fiche-slug")===a})})}}function a(){[].forEach.call(document.querySelectorAll("[data-fiche-tarifs]"),r)}"loading"===document.readyState?document.addEventListener("DOMContentLoaded",a):a()}();