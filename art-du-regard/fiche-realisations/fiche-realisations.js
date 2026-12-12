/*!
 * FicheRealisations v1.7.0 (12/12/2026) · section « Réalisations » des fiches prestations (L'Art du Regard) · module NK Studio créa
 * Montage : ArtDuRegard/13-webflow/fiche-prestation-montage.md §15-16.
 *
 * Ciblage par attributs : [data-realisations] (section), [data-realisation] (figure avant / après de chaque réalisation de la
 * liste CMS, filtrée sur le soin de la fiche), [data-realisation-avant] / [data-realisation-apres] (photos reliées au CMS).
 *
 * - Comparateur : la 1re réalisation qui a une Photo avant reste (comparateur de l'accueil, module AvantApres).
 * - Vignettes (Kevin, 02/12 : « autres réalisations du soin ») : la Photo après des 2 réalisations suivantes devient les
 *   vignettes en bord perdu à gauche puis à droite (classes de l'accueil avant-apres__thumb--left / --right). Moins de
 *   3 réalisations : la ou les vignettes manquantes ne s'affichent pas.
 * - Les autres réalisations de la liste sont retirées.
 * - Aucune réalisation avec Photo avant : toute la section est retirée (Valérie n'a rien à cocher).
 * v1.1.0 (02/12) : tri par soin fait ici. Le filtre Webflow « Soin = fiche en cours » est refusé (« [Conflict] … component
 *   map », par le MCP et dans le Designer) : la liste montre toutes les réalisations (limite 100) et chaque figure porte
 *   data-soin = slug de sa fiche (relié au CMS) ; seules celles dont le slug est celui de la page (/prestation/<slug>) comptent.
 *   Si le filtre Webflow est posé un jour, le tri reste sans effet (toutes concordent).
 * (1.2.0, vignettes centrées, CDN v0.9.104 : essayée puis abandonnée le 02/12, Kevin veut les positions exactes de l'accueil.)
 * v1.3.0 (03/12) : le tri par soin est retiré. La liste est désormais créée à la main dans le Designer, avec le filtre
 *   Webflow « Soin = fiche en cours » (le « Conflict » venait des listes créées par le MCP) : elle ne contient plus que
 *   les réalisations du soin. Le module ne fait plus que la mise en place (comparateur + vignettes).
 * v1.4.0 (03/12, Kevin) : fiche Aréole (version Accompagnement) : un bloc [data-realisations-discretion] (texte + bouton,
 *   visible par condition Webflow) remplace les photos. S'il est présent, la section est gardée même sans réalisation.
 * v1.6.0 (11/12, Kevin) : les vignettes reçoivent les attributs d'apparition de SectionReveal, comme sur l'accueil
 *   (gauche bas → haut, droite haut → bas, départ à 75 % de l'écran, glissé de 8 % en bureau).
 * v1.5.0 (03/12, Kevin : fiche Ongles) : mode galerie. Aucune réalisation avec Photo avant mais au moins une Photo après :
 *   la 1re s'affiche seule en grand (sans curseur avant / après : partie « avant », trait, poignée et légende retirés,
 *   attribut data-compare ôté, classe is-galerie), les 2 suivantes en vignettes comme d'habitude.
 * v1.7.0 (12/12, Kevin) : la page Réalisations ne montre plus les ongles ni les petits tatouages : le lien « Toutes les
 *   réalisations » est retiré de ces deux fiches. Réglage dans le Designer : attribut [data-realisations-lien-sauf] du bloc
 *   du lien = adresses des fiches sans lien, séparées par une espace (« ongles elegant-tattoo »).
 * Sans JavaScript : la liste reste telle quelle. Aucune dépendance.
 */
!function(){"use strict";var e=document;function t(e){if(!e)return!1;var t=e.getAttribute("src")||"";return!!t&&!e.classList.contains("w-dyn-bind-empty")&&!/placeholder/i.test(t)}function a(a){if(!a.dataset.realisationsReady){a.dataset.realisationsReady="1";var r=Array.prototype.slice.call(a.querySelectorAll("[data-realisation]")),i=null,s=[];if(r.forEach(function(e){var a=e.querySelector("[data-realisation-avant]"),r=e.querySelector("[data-realisation-apres]");!i&&t(a)&&t(r)?i=e:t(r)&&s.push(e)}),!i&&s.length&&(i=s.shift(),["[data-compare-before]","[data-compare-line]","[data-compare-handle]","figcaption"].forEach(function(e){var t=i.querySelector(e);t&&t.remove()}),i.removeAttribute("data-compare"),i.classList.add("is-galerie")),i){var o=a.querySelector(".avant-apres__stage")||i.parentNode;["left","right"].forEach(function(t,a){var r=s[a]&&s[a].querySelector("[data-realisation-apres]");if(r){var i=e.createElement("img");i.className="avant-apres__thumb avant-apres__thumb--"+t,i.setAttribute("data-reveal-photo","left"===t?"up":"down"),i.setAttribute("data-reveal-start","75"),i.setAttribute("data-reveal-float","8"),i.src=r.currentSrc||r.src,r.srcset&&(i.srcset=r.srcset),r.sizes&&(i.sizes=r.sizes),i.alt=r.getAttribute("alt")||"",i.loading="lazy",i.decoding="async",o.appendChild(i)}}),r.forEach(function(e){e!==i&&(e.closest(".w-dyn-item")||e).remove()})}else a.querySelector("[data-realisations-discretion]")||a.remove()}}function r(){var t;t=location.pathname.replace(/\/+$/,"").split("/").pop(),Array.prototype.forEach.call(e.querySelectorAll("[data-realisations-lien-sauf]"),function(e){e.getAttribute("data-realisations-lien-sauf").split(/\s+/).indexOf(t)>-1&&e.remove()}),Array.prototype.forEach.call(e.querySelectorAll("[data-realisations]"),a)}"loading"===e.readyState?e.addEventListener("DOMContentLoaded",r):r()}();