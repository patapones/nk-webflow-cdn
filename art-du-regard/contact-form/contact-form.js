/*!
 * ContactForm v1.8.0 (20/12/2026) · étiquettes qui remontent + liste « Objet » sur mesure (L'Art du Regard) · module NK Studio créa
 * Montage : ArtDuRegard/13-webflow/contact-montage.md (15/12/2026). Référence de geste : savor.it/contact.
 *
 * Ciblage : [data-form-group] = un champ (étiquette .contact-form__label + champ .contact-form__field) ;
 *           [data-form-group="select"] = le choix « Objet de votre demande » (select natif gardé pour l'envoi).
 * - 1.8.0 : téléphone obligatoire quand le champ est « required » (demande de Valérie, 19/12) : message « Indiquez votre numéro de téléphone ».
 * - 1.7.0 : messages d'erreur sur plusieurs lignes entièrement visibles (téléphone : ils étaient coupés à la 2e ligne).
 * - 1.6.0 : téléphone français uniquement (plan de numérotation ARCEP) : 10 chiffres, 01 à 05 (fixes), 06 / 07 (portables),
 *   09 (box) ; +33 / 0033 ramenés au 0. Refusés : numéros spéciaux et surtaxés en 08 (risque d'arnaque au rappel),
 *   étrangers, tranches réservées à la fiction (ARCEP : 01 99 00, 02 61 91, 06 39 98), suites évidentes (même chiffre,
 *   0123456789, 06 12 34 56 78). Liens refusés dans le message (http, www, nom de domaine, balises) : anti-spam et
 *   pas de lien cliquable piégé dans l'e-mail reçu par Valérie.
 * - 1.5.0 : téléphone (facultatif) au format français : 10 chiffres commençant par 0 (01 à 09), ou +33 / 0033 suivi de
 *   9 chiffres ; autres pays acceptés seulement avec l'indicatif + (8 à 15 chiffres). Espaces, points, tirets tolérés.
 * - 1.4.0 : plus de transition posée en ligne sur le bouton d'envoi (elle écrasait le survol « calque qui monte »
 *   réglé dans le Style panel, qui gère aussi le fondu d'opacité).
 * - 1.3.0 : bouton d'envoi atténué (classe cf-submit-wait) tant qu'un champ obligatoire manque ou est mal rempli ;
 *   il reste cliquable (un clic affiche les erreurs) et retrouve sa pleine couleur quand tout est valide.
 * - 1.2.0 : messages d'erreur sous chaque champ (en quittant le champ s'il a déjà été touché, et à l'envoi) ; bulles
 *   natives du navigateur remplacées ; aria-invalid + aria-describedby ; 1re erreur focalisée à l'envoi.
 * - 1.1.0 : message (textarea) sur une ligne au repos (rows=1) et qui grandit à la saisie (field-sizing si le navigateur
 *   le connaît, sinon hauteur recalculée ici).
 * - Champs texte : classe is-up sur le groupe quand le champ a le focus ou une valeur (l'étiquette remonte et rapetisse),
 *   is-focus pendant le focus. Les placeholders sont retirés (l'étiquette visible les remplace).
 * - Objet : le select natif est caché visuellement (toujours dans le formulaire, toujours « required ») ; un bouton
 *   (classe contact-form__field, donc mêmes styles que les autres champs) ouvre un panneau givré aux coins arrondis
 *   (rideau clip-path) ; choix en cascade ; survol = texte qui s'avance et s'assombrit, point devant le choix retenu ;
 *   le choix remonte dans le bouton en roulant. Clavier : flèches, Début / Fin, Entrée, Espace, Échap, Tab ; lettres = saut.
 *   Rôles ARIA : bouton aria-haspopup=listbox / aria-expanded ; liste role=listbox, options role=option, aria-activedescendant.
 *   Formulaire envoyé sans objet : l'alerte native est remplacée par l'ouverture du panneau.
 * CSS d'état (parent posé par le script, éléments créés par le script) injecté ici : impossible dans le Designer.
 * Sans JavaScript : select natif et étiquettes posées en haut des champs (lisibles). Aucune dépendance.
 */
!function () {
  "use strict";
  var doc = document;
  var EASE_OUT = "cubic-bezier(.22, 1, .36, 1)";
  var EASE_IO = "cubic-bezier(.65, 0, .35, 1)";
  var CSS = [
    ".contact-form__group.is-up .contact-form__label{transform:translateY(-1.2rem) scale(.75);color:var(--color--caption,#767676)}",
    ".contact-form__group.is-focus .contact-form__field{border-bottom-color:var(--color--title,#323232)}",
    ".cf-native{position:absolute!important;left:0;bottom:0;width:1px!important;height:1px!important;padding:0!important;margin:0!important;opacity:0;pointer-events:none;border:0!important}",
    ".cf-button{position:relative;text-align:left;cursor:pointer;min-height:calc(1.3em + 2rem);padding-right:2rem!important;-webkit-appearance:none;appearance:none}",
    ".cf-button:focus-visible{outline:none;border-bottom-color:var(--color--title,#323232)}",
    ".cf-roll{display:block;position:relative;overflow:hidden;color:var(--color--title,#323232)}",
    ".cf-roll__cur,.cf-roll__next{display:block;transition:transform .5s " + EASE_OUT + ",opacity .5s " + EASE_OUT + "}",
    ".cf-roll__next{position:absolute;left:0;top:0;transform:translateY(110%);opacity:0}",
    ".cf-roll.is-rolling .cf-roll__cur{transform:translateY(-110%);opacity:0}.cf-roll.is-rolling .cf-roll__next{transform:none;opacity:1}",
    ".cf-chevron{position:absolute;right:0;bottom:.85rem;width:.75rem;height:.75rem;color:var(--color--title,#323232);transition:transform .5s " + EASE_OUT + "}",
    ".is-open .cf-chevron{transform:rotate(180deg)}",
    ".cf-panel{position:absolute;left:0;right:0;top:calc(100% + .5rem);z-index:20;margin:0;padding:.4rem 0;list-style:none;border:1px solid var(--color--border,#d9d9d9);border-radius:.375rem;background:rgba(255,255,255,.72);-webkit-backdrop-filter:blur(14px) saturate(1.2);backdrop-filter:blur(14px) saturate(1.2);box-shadow:0 .75rem 2rem rgba(38,38,38,.08);clip-path:inset(0 0 100% 0 round .375rem);visibility:hidden;transition:clip-path .6s " + EASE_OUT + ",visibility 0s .6s}",
    ".is-open .cf-panel{clip-path:inset(0 0 0 0 round .375rem);visibility:visible;transition:clip-path .6s " + EASE_OUT + "}",
    ".cf-panel:focus{outline:none}",
    ".cf-option{display:flex;align-items:center;padding:.85rem 1.1rem;font-size:1rem;line-height:1.3;color:var(--color--muted,#6e6e6e);cursor:pointer;opacity:0;transform:translateY(.6rem);transition:opacity .45s " + EASE_OUT + ",transform .45s " + EASE_OUT + ",color .4s " + EASE_IO + "}",
    ".is-open .cf-option{opacity:1;transform:none}",
    ".cf-option:hover,.cf-option.is-active,.cf-option[aria-selected=true]{color:var(--color--title,#323232)}",
    ".cf-option__text{display:inline-block;transition:transform .5s " + EASE_OUT + "}",
    ".cf-option:hover .cf-option__text,.cf-option.is-active .cf-option__text{transform:translateX(.35rem)}",
    ".cf-option__dot{flex:none;width:.3rem;height:.3rem;margin-right:.6rem;border-radius:50%;background:var(--color--title,#323232);transform:scale(0);transition:transform .4s " + EASE_OUT + "}",
    ".cf-option[aria-selected=true] .cf-option__dot{transform:none}",
    ".cf-error{display:block;margin:0;overflow:hidden;max-height:0;opacity:0;font-size:.75rem;line-height:1.5;color:var(--color--error,#a8463a);transition:max-height .4s " + EASE_OUT + ",opacity .4s " + EASE_OUT + ",padding .4s " + EASE_OUT + "}",
    ".cf-error.is-shown{max-height:8em;opacity:1;padding-top:.4rem}",
    ".contact-form__group.is-invalid .contact-form__field{border-bottom-color:var(--color--error,#a8463a)}",
    ".contact-form__consent.is-invalid .contact-form__checkbox{border-color:var(--color--error,#a8463a)}",
    ".cf-submit-wait,.cf-submit-wait:hover{opacity:.4!important}",
    "@media (prefers-reduced-motion: reduce){.contact-form__label,.cf-roll__cur,.cf-roll__next,.cf-chevron,.cf-panel,.cf-option,.cf-option__text,.cf-option__dot,.cf-error{transition-duration:.01s!important}}"
  ].join("\n");

  function injectCss() {
    if (doc.getElementById("nk-contact-form-css")) return;
    var style = doc.createElement("style");
    style.id = "nk-contact-form-css";
    style.textContent = CSS;
    doc.head.appendChild(style);
  }

  function initTextGroup(group) {
    var field = group.querySelector("input, textarea");
    if (!field) return;
    field.removeAttribute("placeholder");
    if (field.tagName === "TEXTAREA") {
      field.rows = 1;
      var sizesItself = window.CSS && CSS.supports && CSS.supports("field-sizing", "content");
      if (!sizesItself) {
        var grow = function () {
          field.style.height = "auto";
          field.style.height = (field.scrollHeight + field.offsetHeight - field.clientHeight) + "px";
        };
        field.addEventListener("input", grow);
        grow();
      }
    }
    function refresh() {
      var focused = doc.activeElement === field;
      group.classList.toggle("is-focus", focused);
      group.classList.toggle("is-up", focused || field.value !== "");
    }
    field.addEventListener("focus", refresh);
    field.addEventListener("blur", refresh);
    field.addEventListener("input", refresh);
    field.addEventListener("change", refresh);
    refresh();
    // valeurs remplies par le navigateur (saisie automatique) après le chargement
    setTimeout(refresh, 600);
  }

  function initSelectGroup(group, index) {
    var select = group.querySelector("select");
    var label = group.querySelector(".contact-form__label");
    if (!select || !label) return;
    var options = Array.prototype.slice.call(select.options).filter(function (opt) { return opt.value !== ""; });
    if (!options.length) return;
    var base = "cf-objet-" + (index + 1);
    label.id = label.id || base + "-label";

    var button = doc.createElement("button");
    button.type = "button";
    button.className = "contact-form__field cf-button";
    button.id = base + "-button";
    button.setAttribute("aria-haspopup", "listbox");
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-labelledby", label.id + " " + base + "-value");
    button.innerHTML = '<span class="cf-roll" id="' + base + '-value"><span class="cf-roll__cur">&#8203;</span><span class="cf-roll__next" aria-hidden="true"></span></span>' +
      '<svg class="cf-chevron" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true" focusable="false"><path d="M2 4.5l4 4 4-4"/></svg>';

    var panel = doc.createElement("ul");
    panel.className = "cf-panel";
    panel.id = base + "-list";
    panel.setAttribute("role", "listbox");
    panel.setAttribute("aria-labelledby", label.id);
    panel.tabIndex = -1;
    button.setAttribute("aria-controls", panel.id);

    var items = options.map(function (opt, i) {
      var li = doc.createElement("li");
      li.className = "cf-option";
      li.id = base + "-option-" + (i + 1);
      li.setAttribute("role", "option");
      li.setAttribute("aria-selected", "false");
      li.style.transitionDelay = (60 + i * 55) + "ms, " + (60 + i * 55) + "ms, 0ms";
      li.innerHTML = '<span class="cf-option__dot" aria-hidden="true"></span><span class="cf-option__text"></span>';
      li.querySelector(".cf-option__text").textContent = opt.text;
      li.addEventListener("click", function () { choose(i); });
      li.addEventListener("mousemove", function () { if (activeIndex !== i) setActive(i); });
      panel.appendChild(li);
      return li;
    });

    select.classList.add("cf-native");
    select.tabIndex = -1;
    select.setAttribute("aria-hidden", "true");
    label.removeAttribute("for");
    label.setAttribute("for", button.id);
    group.appendChild(button);
    group.appendChild(panel);

    var roll = button.querySelector(".cf-roll");
    var rollCur = roll.querySelector(".cf-roll__cur");
    var rollNext = roll.querySelector(".cf-roll__next");
    var activeIndex = -1;
    var selectedIndex = options.indexOf(select.options[select.selectedIndex]);
    var rollTimer = null;

    function isOpen() { return group.classList.contains("is-open"); }

    function setActive(i) {
      activeIndex = i;
      items.forEach(function (li, j) { li.classList.toggle("is-active", j === i); });
      if (i >= 0) panel.setAttribute("aria-activedescendant", items[i].id);
      else panel.removeAttribute("aria-activedescendant");
    }

    function open() {
      if (isOpen()) return;
      group.classList.add("is-open", "is-up", "is-focus");
      button.setAttribute("aria-expanded", "true");
      setActive(selectedIndex >= 0 ? selectedIndex : 0);
      panel.focus({ preventScroll: true });
    }

    function close(returnFocus) {
      if (!isOpen()) return;
      group.classList.remove("is-open", "is-focus");
      if (selectedIndex < 0) group.classList.remove("is-up");
      button.setAttribute("aria-expanded", "false");
      setActive(-1);
      if (returnFocus) button.focus({ preventScroll: true });
    }

    function showValue(text, animate) {
      clearTimeout(rollTimer);
      if (!animate) { rollCur.textContent = text; return; }
      rollNext.textContent = text;
      roll.classList.add("is-rolling");
      rollTimer = setTimeout(function () {
        rollCur.textContent = text;
        [rollCur, rollNext].forEach(function (el) { el.style.transition = "none"; });
        roll.classList.remove("is-rolling");
        requestAnimationFrame(function () { [rollCur, rollNext].forEach(function (el) { el.style.transition = ""; }); });
      }, 520);
    }

    function choose(i) {
      selectedIndex = i;
      items.forEach(function (li, j) { li.setAttribute("aria-selected", j === i ? "true" : "false"); });
      select.value = options[i].value;
      select.dispatchEvent(new Event("change", { bubbles: true }));
      group.classList.add("is-up");
      showValue(options[i].text, true);
      close(true);
    }

    button.addEventListener("click", function () { if (isOpen()) close(true); else open(); });
    button.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); }
    });
    button.addEventListener("focus", function () { group.classList.add("is-focus"); });
    button.addEventListener("blur", function () { if (!isOpen()) group.classList.remove("is-focus"); });

    panel.addEventListener("keydown", function (e) {
      var last = items.length - 1;
      if (e.key === "ArrowDown") { e.preventDefault(); setActive(Math.min(last, activeIndex + 1)); }
      else if (e.key === "ArrowUp") { e.preventDefault(); setActive(Math.max(0, activeIndex - 1)); }
      else if (e.key === "Home") { e.preventDefault(); setActive(0); }
      else if (e.key === "End") { e.preventDefault(); setActive(last); }
      else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (activeIndex >= 0) choose(activeIndex); }
      else if (e.key === "Escape") { e.preventDefault(); close(true); }
      else if (e.key === "Tab") { close(false); }
      else if (e.key.length === 1) {
        var letter = e.key.toLowerCase();
        for (var k = 1; k <= items.length; k++) {
          var j = (activeIndex + k) % items.length;
          if (options[j].text.trim().toLowerCase().charAt(0) === letter) { setActive(j); break; }
        }
      }
    });

    doc.addEventListener("click", function (e) { if (!group.contains(e.target)) close(false); });

    // formulaire envoyé sans objet : pas d'alerte native (le select est caché), on ouvre la liste
    select.addEventListener("invalid", function (e) {
      e.preventDefault();
      button.focus({ preventScroll: true });
      open();
    });

    if (selectedIndex >= 0) {
      items[selectedIndex].setAttribute("aria-selected", "true");
      group.classList.add("is-up");
      showValue(options[selectedIndex].text, false);
    }
  }


  var MESSAGES = {
    objet: "Choisissez l\u2019objet de votre demande.",
    nom: "Indiquez votre pr\u00e9nom et votre nom.",
    nomFormat: "Votre pr\u00e9nom et votre nom ne peuvent contenir que des lettres.",
    email: "Indiquez votre adresse e-mail.",
    emailFormat: "V\u00e9rifiez votre adresse e-mail (par exemple : prenom@exemple.fr).",
    tel: "Indiquez un num\u00e9ro fran\u00e7ais \u00e0 10 chiffres (par exemple : 06 xx xx xx xx).",
    telSpecial: "Les num\u00e9ros sp\u00e9ciaux en 08 ne sont pas accept\u00e9s : indiquez votre portable ou votre fixe.",
    telFaux: "Ce num\u00e9ro ne semble pas valide : v\u00e9rifiez-le.",
    telVide: "Indiquez votre num\u00e9ro de t\u00e9l\u00e9phone.",
    message: "\u00c9crivez votre message.",
    lien: "Les liens ne sont pas accept\u00e9s dans le message : d\u00e9crivez votre demande en quelques mots.",
    consent: "Cochez la case pour que Val\u00e9rie puisse vous r\u00e9pondre."
  };
  var LINK_RE = /(https?:\/\/|www\.|<\s*a\s|href\s*=|\[url|\b[a-z0-9-]{2,}\.(com|fr|net|org|io|co|info|biz|ru|cn|xyz|top|site|online|shop|store|app|link|ly|me|eu|de|be|ch|uk|us|tk|ml|ga|gq|cf|click|live|club|pro|bit)\b)/i;
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function errorFor(field) {
    var v = (field.value || "").trim();
    if (field.type === "checkbox") return field.required && !field.checked ? MESSAGES.consent : "";
    if (field.tagName === "SELECT") return field.required && !field.value ? MESSAGES.objet : "";
    if (field.type === "email") { if (!v) return field.required ? MESSAGES.email : ""; return EMAIL_RE.test(v) ? "" : MESSAGES.emailFormat; }
    if (field.type === "tel") {
      if (!v) return field.required ? MESSAGES.telVide : "";
      if (!/^[+\d\s.()-]+$/.test(v)) return MESSAGES.tel;
      var n = v.replace(/[\s.()-]/g, "").replace(/^(\+33|0033)/, "0");
      if (!/^0\d{9}$/.test(n)) return MESSAGES.tel;
      if (n.charAt(1) === "8") return MESSAGES.telSpecial;
      if (!/^0[1-79]/.test(n)) return MESSAGES.tel;
      // tranches r\u00e9serv\u00e9es aux \u0153uvres de fiction (ARCEP) et suites \u00e9videntes
      if (/^0(19900|26191|63998)/.test(n)) return MESSAGES.telFaux;
      if (/^0\d(\d)\1{7}$/.test(n) || n === "0123456789" || n === "0612345678" || n === "0712345678" || /^0\d(00){4}$/.test(n)) return MESSAGES.telFaux;
      return "";
    }
    if (field.tagName === "TEXTAREA") {
      if (!v) return field.required ? MESSAGES.message : "";
      return LINK_RE.test(v) ? MESSAGES.lien : "";
    }
    if (!v) return field.required ? MESSAGES.nom : "";
    return /^[A-Za-z\u00C0-\u024F' \u2019.-]+$/.test(v) && /[A-Za-z\u00C0-\u024F]{2}/.test(v) ? "" : MESSAGES.nomFormat;
  }

  function initValidation(form) {
    if (form.getAttribute("data-cf-validation")) return;
    form.setAttribute("data-cf-validation", "");
    form.setAttribute("novalidate", "");
    var entries = [];
    Array.prototype.slice.call(form.querySelectorAll("[data-form-group], .contact-form__consent")).forEach(function (box, i) {
      var field = box.querySelector("select, input, textarea");
      if (!field) return;
      var msg = doc.createElement("p");
      msg.className = "cf-error";
      msg.id = "cf-error-" + (i + 1);
      msg.setAttribute("aria-live", "polite");
      box.parentNode.insertBefore(msg, box.nextSibling);
      var target = box.querySelector(".cf-button") || field;
      var described = (target.getAttribute("aria-describedby") || "").split(" ").filter(Boolean);
      described.push(msg.id);
      target.setAttribute("aria-describedby", described.join(" "));
      var entry = { box: box, field: field, target: target, msg: msg, touched: false };
      entries.push(entry);
      function check() { return show(entry, errorFor(field)); }
      var leave = field.tagName === "SELECT" || field.type === "checkbox" ? "change" : "blur";
      field.addEventListener(leave, function () { entry.touched = true; check(); });
      field.addEventListener("input", function () { if (entry.touched || entry.box.classList.contains("is-invalid")) check(); });
      if (field.type === "checkbox") field.addEventListener("change", check);
    });
    function show(entry, text) {
      var bad = !!text;
      entry.box.classList.toggle("is-invalid", bad);
      if (bad) { entry.msg.textContent = text; entry.target.setAttribute("aria-invalid", "true"); }
      else entry.target.removeAttribute("aria-invalid");
      entry.msg.classList.toggle("is-shown", bad);
      return !bad;
    }
    var submit = form.querySelector("[type=submit]");
    function updateSubmit() {
      if (!submit) return;
      var ready = entries.every(function (entry) { return !errorFor(entry.field); });
      submit.classList.toggle("cf-submit-wait", !ready);
    }
    if (submit) {
      form.addEventListener("input", updateSubmit);
      form.addEventListener("change", updateSubmit);
      updateSubmit();
      setTimeout(updateSubmit, 600);
    }
    form.addEventListener("submit", function (e) {
      var first = null;
      entries.forEach(function (entry) { entry.touched = true; if (!show(entry, errorFor(entry.field)) && !first) first = entry; });
      if (first) {
        e.preventDefault();
        e.stopImmediatePropagation();
        first.target.focus({ preventScroll: true });
        first.box.scrollIntoView({ block: "center", behavior: "smooth" });
      }
    }, true);
  }

  function init() {
    var groups = Array.prototype.slice.call(doc.querySelectorAll("[data-form-group]:not([data-form-ready])"));
    if (!groups.length) return;
    injectCss();
    var selectCount = 0;
    groups.forEach(function (group) {
      group.setAttribute("data-form-ready", "");
      if (group.getAttribute("data-form-group") === "select") initSelectGroup(group, selectCount++);
      else initTextGroup(group);
    });
    var forms = [];
    groups.forEach(function (group) { var f = group.closest("form"); if (f && forms.indexOf(f) < 0) forms.push(f); });
    forms.forEach(initValidation);
  }

  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", init);
  else init();
}();
