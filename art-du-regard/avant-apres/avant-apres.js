/*!
 * Comparateur avant / après « L'Art du Regard » (v1.0.0 du 30/11/2026) · module NK Studio créa
 * Détail du montage : ArtDuRegard/13-webflow/avant-apres-montage.md.
 *
 * Balisage (posé dans le Designer, section Avant / après de l'accueil, liste CMS Réalisations) :
 *   figure[data-compare]                     cadre ; photo après en dessous
 *     [data-compare-before]                  calque de la photo avant (display none dans le Style panel)
 *     [data-compare-line]                    trait vertical
 *     [data-compare-handle][role=slider]     poignée ronde, tabindex 0
 *
 * Souris : on glisse n'importe où sur la photo. Doigt : glisser à l'horizontale (le défilement vertical reste libre).
 * Clavier sur la poignée : flèches (5 %), Pg préc. / Pg suiv. (10 %), Début, Fin.
 * Sans JS, ou sans photo avant : la photo après seule, sans calque.
 * Le CSS ci-dessous est ce que le Style panel ne sait pas faire : clip-path et position pilotés par une variable.
 */
(function () {
  'use strict';
  if (window.__nkCompare) return; window.__nkCompare = true;   // jamais deux fois

  var css = document.createElement('style');
  css.id = 'nk-compare-css';
  css.textContent =
    '[data-compare].is-ready{cursor:ew-resize;touch-action:pan-y}' +
    '[data-compare].is-ready [data-compare-before]{display:block;clip-path:inset(0 calc(100% - var(--compare-pos, 50%)) 0 0)}' +
    '[data-compare].is-ready [data-compare-line],[data-compare].is-ready [data-compare-handle]{left:var(--compare-pos, 50%)}' +
    '[data-compare-handle]:focus{outline:none}' +
    '[data-compare-handle]:focus-visible{outline:2px solid #fff;outline-offset:3px}';
  (document.head || document.documentElement).appendChild(css);

  function isEmpty(img) {
    return !img || !img.getAttribute('src') || img.classList.contains('w-dyn-bind-empty');
  }

  function init(fig) {
    if (!fig || fig.__nkCompare) return;
    var before = fig.querySelector('[data-compare-before]');
    var handle = fig.querySelector('[data-compare-handle]');
    if (!before || !handle || isEmpty(before.querySelector('img'))) return;   // pas de photo avant : photo après seule
    fig.__nkCompare = true;

    var pos = 50, dragging = false, startX = 0, startY = 0, touchMode = null;

    function set(p) {
      pos = Math.max(0, Math.min(100, p));
      fig.style.setProperty('--compare-pos', pos + '%');
      var n = Math.round(pos);
      handle.setAttribute('aria-valuenow', String(n));
      handle.setAttribute('aria-valuetext', n + ' % de la photo avant');
    }
    function fromX(clientX) {
      var r = fig.getBoundingClientRect();
      if (r.width) set((clientX - r.left) / r.width * 100);
    }

    fig.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      dragging = true; startX = e.clientX; startY = e.clientY;
      if (e.pointerType === 'mouse' || e.pointerType === 'pen') {
        touchMode = 'drag';
        fromX(e.clientX);
        e.preventDefault();                       // pas de sélection d'image
      } else {
        touchMode = null;                         // au doigt : on attend de savoir si le geste est horizontal
      }
      try { fig.setPointerCapture(e.pointerId); } catch (err) {}
    });
    fig.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      if (touchMode === null) {
        var dx = Math.abs(e.clientX - startX), dy = Math.abs(e.clientY - startY);
        if (dx < 6 && dy < 6) return;
        touchMode = dx > dy ? 'drag' : 'scroll';
      }
      if (touchMode === 'drag') fromX(e.clientX);
    });
    function stop() { dragging = false; touchMode = null; }
    fig.addEventListener('pointerup', stop);
    fig.addEventListener('pointercancel', stop);
    fig.addEventListener('lostpointercapture', stop);
    fig.addEventListener('dragstart', function (e) { e.preventDefault(); });

    handle.addEventListener('keydown', function (e) {
      var k = e.key, next = null;
      if (k === 'ArrowLeft' || k === 'ArrowDown') next = pos - 5;
      else if (k === 'ArrowRight' || k === 'ArrowUp') next = pos + 5;
      else if (k === 'PageDown') next = pos - 10;
      else if (k === 'PageUp') next = pos + 10;
      else if (k === 'Home') next = 0;
      else if (k === 'End') next = 100;
      if (next !== null) { e.preventDefault(); set(next); }
    });

    set(50);
    fig.classList.add('is-ready');
  }

  function start(root) {
    Array.prototype.forEach.call((root || document).querySelectorAll('[data-compare]'), init);
  }

  window.NKCompare = { init: start };   // à relancer après une transition de page (Barba)
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { start(); });
  else start();
})();
