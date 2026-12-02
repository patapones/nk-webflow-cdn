/*!
 * FicheRealisations v1.2.0 (02/12/2026) · section « Réalisations » des fiches prestations (L'Art du Regard) · module NK Studio créa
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
 * v1.2.0 (02/12) : vignettes centrées en hauteur sur le comparateur (top 50 % + translate -50 %, en ligne), sur tous les
 *   paliers, comme dans le Figma de la fiche (desktop, tablette 834, mobile 390). Les classes de l'accueil restent intactes.
 * Sans JavaScript : la liste reste telle quelle. Aucune dépendance.
 */
!function(){"use strict";var e=document;function t(e){if(!e)return!1;var t=e.getAttribute("src")||"";return!!t&&!e.classList.contains("w-dyn-bind-empty")&&!/placeholder/i.test(t)}function a(a){if(!a.dataset.realisationsReady){a.dataset.realisationsReady="1";var r=Array.prototype.slice.call(a.querySelectorAll("[data-realisation]")),n=location.pathname.replace(/\/+$/,""),s=decodeURIComponent(n.slice(n.lastIndexOf("/")+1)),i=r.filter(function(e){var t=e.getAttribute("data-soin");return null===t||t===s});r.forEach(function(e){-1===i.indexOf(e)&&(e.closest(".w-dyn-item")||e).remove()});var o=null,l=[];if(i.forEach(function(e){var a=e.querySelector("[data-realisation-avant]"),r=e.querySelector("[data-realisation-apres]");!o&&t(a)&&t(r)?o=e:t(r)&&l.push(e)}),o){var c=a.querySelector(".avant-apres__stage")||o.parentNode;["left","right"].forEach(function(t,a){var r=l[a]&&l[a].querySelector("[data-realisation-apres]");if(r){var n=e.createElement("img");n.className="avant-apres__thumb avant-apres__thumb--"+t,n.src=r.currentSrc||r.src,r.srcset&&(n.srcset=r.srcset),r.sizes&&(n.sizes=r.sizes),n.alt=r.getAttribute("alt")||"",n.loading="lazy",n.decoding="async",n.style.top="50%",n.style.translate="0 -50%",c.appendChild(n)}}),i.forEach(function(e){e!==o&&(e.closest(".w-dyn-item")||e).remove()})}else a.remove()}}function r(){Array.prototype.forEach.call(e.querySelectorAll("[data-realisations]"),a)}"loading"===e.readyState?e.addEventListener("DOMContentLoaded",r):r()}();