/*!
 * Faq v1.0.0 (03/12/2026) · accordéon des questions fréquentes (L'Art du Regard) · module NK Studio créa
 * Montage : ArtDuRegard/13-webflow/fiche-prestation-montage.md §26 (repris de PrestationsTarifs 1.6.0, sans changement).
 *
 * Ciblage par attributs : [data-faq-item] (une question), [data-faq-toggle] (vrai <button> dans un titre
 * role=heading niveau 3), [data-faq-panel] (réponse), [data-faq-turn] (trait vertical de l'icône).
 * - La 1re question de chaque liste est ouverte au chargement, les autres fermées ; chaque question s'ouvre / se ferme seule.
 * - Fermé = classe is-closed sur le bouton, la réponse et le trait (Style panel : réponse en grille 1fr → 0fr,
 *   trait tourné de 90° = « + », bas du bouton qui s'agrandit).
 * - Ids, aria-controls, aria-expanded, role=region et inert (réponse fermée hors du parcours clavier) posés ici.
 * - Garde : une question déjà prise en charge (data-faq-ready) est ignorée ; le module peut donc cohabiter avec
 *   PrestationsTarifs 1.6.0 (page Prestations), qui garde pour l'instant sa propre copie de l'accordéon.
 * Sans JavaScript (ou dans le Designer) : toutes les réponses restent ouvertes. Aucune dépendance.
 */
!function(){"use strict";var t=document;function e(){var e=Array.prototype.slice.call(t.querySelectorAll("[data-faq-item]:not([data-faq-ready])"));if(e.length){if(!t.getElementById("nk-faq-css")){var a=t.createElement("style");a.id="nk-faq-css",a.textContent="@media (prefers-reduced-motion: reduce) { .faq__answer, .faq__question, .faq__icon-bar { transition-duration: 0.01s !important; } }",t.head.appendChild(a)}var r=[];e.forEach(function(t,e){var a=t.querySelector("[data-faq-toggle]"),i=t.querySelector("[data-faq-panel]");if(a&&i){t.setAttribute("data-faq-ready","");var n=t.querySelector("[data-faq-turn]");a.id=a.id||"faq-question-"+(e+1),i.id=i.id||"faq-answer-"+(e+1),a.setAttribute("aria-controls",i.id),i.setAttribute("role","region"),i.setAttribute("aria-labelledby",a.id);var d=t.closest(".w-dyn-items, .faq__list")||t.parentNode,o=-1===r.indexOf(d);o&&r.push(d),s(o),a.addEventListener("click",function(){s("true"!==a.getAttribute("aria-expanded"))})}function s(t){a.setAttribute("aria-expanded",t?"true":"false"),[a,i,n].forEach(function(e){e&&e.classList.toggle("is-closed",!t)}),t?i.removeAttribute("inert"):i.setAttribute("inert","")}})}}"loading"===t.readyState?t.addEventListener("DOMContentLoaded",e):e()}();