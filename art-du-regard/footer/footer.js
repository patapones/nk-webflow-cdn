/*!
 * Footer « L'Art du Regard » v1.1.0 (11/12/2026) · module NK Studio créa
 * Année du copyright mise à jour toute seule : dans tout élément [data-year], la première année écrite (ex. 2026)
 * est remplacée par l'année en cours. Le texte reste modifiable dans Webflow ; sans script, l'année écrite s'affiche.
 * v1.1.0 (Kevin) : « Retour en haut » ([data-scroll-top], lien du footer) : remonte en haut de la page en douceur par le
 * défilement fluide du site (Lenis, 1,8 s), instantanément en mouvement réduit ; au clavier, le focus revient au début
 * de la page (premier lien de l'en-tête). Avant : le lien « # » n'était suivi ni par Lenis ni par la transition de page.
 * Script hébergé « Footer », pied de page du site (toutes les pages).
 */
!function(){function e(){var e=String((new Date).getFullYear());document.querySelectorAll("[data-year]").forEach(function(t){for(var o,a=document.createTreeWalker(t,NodeFilter.SHOW_TEXT);o=a.nextNode();)if(/(19|20)\d{2}/.test(o.nodeValue)){o.nodeValue=o.nodeValue.replace(/(19|20)\d{2}/,e);break}})}"loading"===document.readyState?document.addEventListener("DOMContentLoaded",e):e(),window.addEventListener("click",function(e){if(e.target&&e.target.closest?e.target.closest("[data-scroll-top]"):null){e.preventDefault(),e.stopPropagation();var t=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches,o=window.NK&&window.NK.lenis;if(o&&o.scrollTo?o.scrollTo(0,{duration:t?0:1.8,immediate:t,force:!0,easing:function(e){return 1-Math.pow(1-e,4)}}):window.scrollTo({top:0,behavior:t?"auto":"smooth"}),0===e.detail){var a=document.querySelector("header a[href], header button, a[href]");if(a)try{a.focus({preventScroll:!0})}catch(e){a.focus()}}}},!0)}();