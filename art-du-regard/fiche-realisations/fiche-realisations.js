/*!
 * FicheRealisations v1.0.0 (02/12/2026) · section « Réalisations » des fiches prestations (L'Art du Regard) · module NK Studio créa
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
 * Sans JavaScript : la liste reste telle quelle. Aucune dépendance.
 */
!function(){"use strict";var e=document;function a(e){if(!e)return!1;var a=e.getAttribute("src")||"";return!!a&&!e.classList.contains("w-dyn-bind-empty")&&!/placeholder/i.test(a)}function t(t){if(!t.dataset.realisationsReady){t.dataset.realisationsReady="1";var r=Array.prototype.slice.call(t.querySelectorAll("[data-realisation]")),s=null,n=[];if(r.forEach(function(e){var t=e.querySelector("[data-realisation-avant]"),r=e.querySelector("[data-realisation-apres]");!s&&a(t)&&a(r)?s=e:a(r)&&n.push(e)}),s){var i=t.querySelector(".avant-apres__stage")||s.parentNode;["left","right"].forEach(function(a,t){var r=n[t]&&n[t].querySelector("[data-realisation-apres]");if(r){var s=e.createElement("img");s.className="avant-apres__thumb avant-apres__thumb--"+a,s.src=r.currentSrc||r.src,r.srcset&&(s.srcset=r.srcset),r.sizes&&(s.sizes=r.sizes),s.alt=r.getAttribute("alt")||"",s.loading="lazy",s.decoding="async",i.appendChild(s)}}),r.forEach(function(e){e!==s&&(e.closest(".w-dyn-item")||e).remove()})}else t.remove()}}function r(){Array.prototype.forEach.call(e.querySelectorAll("[data-realisations]"),t)}"loading"===e.readyState?e.addEventListener("DOMContentLoaded",r):r()}();