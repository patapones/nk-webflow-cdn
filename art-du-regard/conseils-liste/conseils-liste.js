/*!
 * ConseilsListe v1.0.0 (03/12/2026) · page Conseils de L'Art du Regard : filtres par thème, « Charger plus », compteur · module NK Studio créa
 * Montage : ArtDuRegard/13-webflow/conseils-montage.md
 *
 * Ciblage par attributs :
 *   [data-conseils]                section de la liste
 *   [data-conseils-filter="Thème"] vrais <button> de la barre (valeur = option « Catégorie » du CMS ; « Tous » = tout)
 *   [data-conseils-featured]       liste CMS « À la une » (1 article)
 *   [data-conseils-grid]           liste CMS de la grille ; ses éléments [data-conseils-item]
 *   [data-conseils-cat]            texte de la catégorie dans chaque carte (relié au CMS)
 *   [data-conseils-count]          compteur vertical (« 15 articles »), aria-live
 *   [data-conseils-more]           bouton « Charger plus d'articles » ; [data-conseils-more-wrap] son bloc (bouton + trait)
 * Comportement :
 * - « Tous » : la carte À la une + la grille. Un thème : la carte À la une reste si elle est de ce thème, sinon elle se cache ;
 *   la grille ne montre que ce thème.
 * - 9 cartes de grille au départ, puis 9 de plus à chaque clic ; le bouton disparaît quand tout est affiché.
 * - Place de chaque carte dans le motif en quinconce : data-slot 1 → 6 (cycle), data-first sur la première visible ;
 *   le CSS de placement (embed de la page) lit ces attributs. Sans JS (et dans le Designer) : nth-child.
 * - Changement de thème : fondu de la liste (0,25 s sortie, 0,45 s entrée) ; mouvement réduit = immédiat.
 * - Après « Charger plus », le focus va sur la première carte ajoutée (clavier, lecteur d'écran).
 * Aucune dépendance.
 */
!function(){"use strict";var t=document,e=window,i=e.matchMedia&&e.matchMedia("(prefers-reduced-motion: reduce)").matches;function r(e,i){return Array.prototype.slice.call((i||t).querySelectorAll(e))}function n(t){return(t||"").replace(/\s+/g," ").trim().toLowerCase()}function a(t){var e=t&&t.querySelector("[data-conseils-cat]");return e?n(e.textContent):""}function o(t){if(!t.dataset.conseilsReady){t.dataset.conseilsReady="1";var o=r("[data-conseils-filter]"),c=t.querySelector("[data-conseils-featured]"),s=c?c.querySelector(".w-dyn-item"):null,u=t.querySelector("[data-conseils-grid]"),l=u?r("[data-conseils-item]",u):[],f=t.querySelector("[data-conseils-count]"),d=t.querySelector("[data-conseils-more]"),y=t.querySelector("[data-conseils-more-wrap]")||d,m=[c,u,y].filter(Boolean),v="tous",h=9,b=!1;u&&u.setAttribute("data-ready",""),o.forEach(function(t){t.addEventListener("click",function(){var r=n(t.getAttribute("data-conseils-filter"));if(!b&&r!==v){if(function(t){o.forEach(function(e){var i=e===t;e.classList.toggle("is-active",i),e.setAttribute("aria-pressed",i?"true":"false");var r=e.querySelector(".conseils-filter__dot");r&&r.classList.toggle("is-active",i)})}(t),i)return v=r,h=9,void p();b=!0,q(m,"0",250),e.setTimeout(function(){v=r,h=9,p(),e.requestAnimationFrame(function(){q(m,"1",450),e.setTimeout(function(){m.forEach(function(t){t.style.transition="",t.style.opacity=""}),b=!1},450)})},250)}})}),d&&d.addEventListener("click",function(){var t=h;h+=9;var r=p(t);i||r.slice(t).forEach(function(t,i){t.style.opacity="0",t.style.transform="translateY(1.5rem)",e.requestAnimationFrame(function(){e.requestAnimationFrame(function(){t.style.transition="opacity .6s cubic-bezier(.4,0,.2,1) "+.08*i+"s, transform .8s cubic-bezier(.16,1,.3,1) "+.08*i+"s",t.style.opacity="",t.style.transform="",e.setTimeout(function(){t.style.transition=""},900+80*i)})})})}),p()}function p(t){var e=l.filter(function(t){return"tous"===v||a(t)===v}),i=!!s&&("tous"===v||a(s)===v);c&&(c.hidden=!i);var r=e.slice(0,h);if(l.forEach(function(t){t.hidden=!0,t.removeAttribute("data-slot"),t.removeAttribute("data-first")}),r.forEach(function(t,e){t.hidden=!1,t.setAttribute("data-slot",String(e%6+1)),0===e&&t.setAttribute("data-first","")}),y&&(y.hidden=e.length<=h),f){var n=e.length+(i?1:0);f.textContent=n+(n>1?" articles":" article")}if("number"==typeof t&&r[t]){var o=r[t].querySelector("a");o&&o.focus({preventScroll:!0})}return r}function q(t,e,i){t.forEach(function(t){t.style.transition="opacity "+i+"ms cubic-bezier(.4,0,.2,1)",t.style.opacity=e})}}function c(){r("[data-conseils]").forEach(o)}"loading"===t.readyState?t.addEventListener("DOMContentLoaded",c):c()}();