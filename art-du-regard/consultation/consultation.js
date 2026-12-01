/*!
 * Fenêtre « Consultation offerte » « L'Art du Regard » v1.1.0 (02/12/2026) ; v1.0.0 validée par Kevin ; v1.1.0 : tablette et mobile = volet identique au volet Itinéraire · module NK Studio créa
 * Pose le CSS de la fenêtre (composant Webflow « Fenêtre consultation », Modal natif = <dialog class="consultation">) :
 * fond identique au voile du méga menu (aller et retour), apparition en zoom doux (petite et floue → taille réelle, nette),
 * volet qui monte par le bas en mobile, délai --consultation-delay posé par MenuDesktop / MenuMobile (le menu se replie
 * d'abord), page bloquée derrière, mouvement réduit. Remplace l'embed provisoire du composant : Webflow reste propre.
 * Source lisible : consultation.css (même dossier) ; détail : ArtDuRegard/13-webflow/consultation-montage.md.
 * Script hébergé « Consultation », HEAD du site (ni async ni defer) : le CSS est posé avant tout affichage.
 * Sans fenêtre dans la page : rien ne change (les règles ne visent que .consultation).
 */
(function () {
  'use strict';
  if (document.getElementById('nk-consultation-css')) return;
  var css = document.createElement('style');
  css.id = 'nk-consultation-css';
  css.textContent = ".consultation::backdrop{background:transparent}.consultation{transition:display .8s allow-discrete,overlay .8s allow-discrete}.consultation__overlay{transition:opacity .8s cubic-bezier(.45,0,.55,1),backdrop-filter .8s cubic-bezier(.45,0,.55,1),-webkit-backdrop-filter .8s cubic-bezier(.45,0,.55,1)}.consultation:not([open]) .consultation__overlay{opacity:0;backdrop-filter:blur(0);-webkit-backdrop-filter:blur(0)}@starting-style{.consultation[open] .consultation__overlay{opacity:0;backdrop-filter:blur(0);-webkit-backdrop-filter:blur(0)}}.consultation__window{transform-origin:50% 50%;transition:opacity .35s cubic-bezier(.4,0,.2,1),transform .4s cubic-bezier(.4,0,.2,1),filter .4s cubic-bezier(.4,0,.2,1)}.consultation:not([open]) .consultation__window{opacity:0;transform:scale(.94);filter:blur(6px)}.consultation[open] .consultation__window{transition-duration:.7s,1s,.8s;transition-timing-function:cubic-bezier(.22,1,.36,1);transition-delay:var(--consultation-delay,.1s)}@starting-style{.consultation[open] .consultation__window{opacity:0;transform:scale(.9);filter:blur(12px)}}@media (max-width:991px){.consultation{transition:display .45s allow-discrete,overlay .45s allow-discrete}.consultation__overlay{transition:opacity .4s ease}.consultation__window{transition:transform .45s cubic-bezier(.22,1,.36,1)}.consultation:not([open]) .consultation__window{opacity:1;transform:translateY(100%);filter:none}.consultation[open] .consultation__window{transition-duration:.45s;transition-timing-function:cubic-bezier(.22,1,.36,1);transition-delay:var(--consultation-delay,0s)}@starting-style{.consultation[open] .consultation__window{opacity:1;transform:translateY(100%);filter:none}}}html:has(.consultation[open]){overflow:hidden}@media (prefers-reduced-motion:reduce){.consultation:not([open]) .consultation__window{transform:none;filter:none}@starting-style{.consultation[open] .consultation__window{transform:none;filter:none}}.consultation,.consultation *{transition-duration:.01s !important;transition-delay:0s !important}}";
  (document.head || document.documentElement).appendChild(css);
})();
