/* ============================================================
   VERSION ORDINATEUR (Théo, 27/11 : « une vraie interface d'ordi », la même appli)
   S'allume seulement sur un grand écran avec une souris : (min-width: 1100px) and (hover: hover) and (pointer: fine).
   Pose alors la classe « ordi » sur <html> ; tout l'habillage est dans css/versus.css (bloc « VERSION ORDINATEUR », à la fin).
   Sur téléphone et tablette : rien ne change (aucune classe, aucun écouteur actif, aucun style).
   Ce fichier ne touche à aucun calcul ni à aucun échange avec le serveur :
   - menu latéral : la barre du bas, habillée autrement (mêmes boutons, mêmes pastilles) + le logo et l'aide des raccourcis ;
   - pages en deux colonnes « sans trous » : le CSS dit quelle carte va à gauche ou à droite, ce fichier donne à chaque carte
     sa hauteur dans la grille (lignes de 2 px), recalculée quand elle change de taille ;
   - raccourcis clavier : 1 Classement · 2 Mois · 3 Moi · 4 Podium · N nouvelle saisie · Échap ferme la fenêtre ouverte.
   v21.34 · ordinateur (audit « tout est nickel sur ordinateur ») :
   - Échap ne ferme qu'UNE chose : si une fenêtre a déjà réagi (un vrai changement de la page pendant la touche), on ne ferme pas la suivante ;
   - une croix ✕ en haut à droite sur chaque plein écran ou cérémonie qui n'en a pas (guides, fêtes, bande-annonce, mode photo…) : elle fait comme Échap ;
   - pas de raccourci 1-4 / N tant qu'une fenêtre, un plein écran ou un jeu est ouvert ;
   - les mots du doigt deviennent ceux de la souris aussi dans les pleins écrans, les cérémonies et les jeux.
   ============================================================ */
(function () {
  "use strict";
  const MQ = window.matchMedia ? matchMedia("(min-width: 1100px) and (hover: hover) and (pointer: fine)") : null;
  const R = document.documentElement;
  const GRILLES = "#v-classement, #v-mois, #v-moi, #v-trophees .s-corps";
  const U = 2, ECART = 22;   // une ligne de grille = 2 px ; 22 px entre deux cartes (comme sur téléphone)
  const TOUCHES = { "1": "classement", "2": "mois", "3": "moi", "4": "trophees" };
  let actif = false, ro = null, mo = null, moNav = null, moFen = null;

  /* ---------- habillage du menu (éléments cachés hors ordinateur par le CSS) ---------- */
  function habiller() {
    const nav = document.querySelector(".tabbar nav"); if (!nav || nav.querySelector(".ordi-marque")) return;
    const logo = document.querySelector(".top .logo");
    const m = document.createElement("div"); m.className = "ordi-seul ordi-marque"; m.setAttribute("aria-hidden", "true");
    if (logo) m.appendChild(logo.cloneNode(true));
    nav.insertBefore(m, nav.firstChild);
    Object.keys(TOUCHES).forEach(k => { const b = nav.querySelector('.onglet[data-vue="' + TOUCHES[k] + '"]'); if (b) { b.dataset.touche = k; b.title = (b.textContent || "").trim() + " (touche " + k + ")"; } });
    const plus = nav.querySelector(".plus"); if (plus) { plus.dataset.touche = "N"; plus.title = "Nouvelle saisie (touche N)"; }
    const aide = document.createElement("div"); aide.className = "ordi-seul ordi-aide";
    aide.innerHTML = "<b>Raccourcis</b><span><kbd>1</kbd>–<kbd>4</kbd> onglets</span><span><kbd>N</kbd> nouvelle saisie</span><span><kbd>Échap</kbd> fermer</span>";
    nav.appendChild(aide);
    const brand = document.querySelector(".top .brand");
    if (brand && !brand.querySelector(".ordi-titre")) { const t = document.createElement("b"); t.className = "ordi-seul ordi-titre"; brand.insertBefore(t, brand.firstChild);
      const r = document.createElement("button"); r.type = "button"; r.className = "ordi-seul ordi-retour"; r.hidden = true; r.addEventListener("click", retourVitrine); t.after(r); }
  }
  /* Vitrine : on retient l'onglet d'où l'on vient (« ‹ Classement » à côté du titre, Échap y ramène) */
  const NOMS_VUES = { classement: "Classement", mois: "Mois", moi: "Moi", trophees: "Podium" };
  let derniere = "classement", origine = "classement";
  function retourVitrine() {
    if (typeof FICHE_RETOUR !== "undefined" && FICHE_RETOUR && typeof retourPodiumFiche === "function") retourPodiumFiche();
    else if (typeof allerA === "function") allerA(origine);
  }
  function majTitre() {
    const t = document.querySelector(".top .ordi-titre"); if (!t) return;
    const v = document.querySelector('.view:not([hidden])'), o = document.querySelector('.onglet[aria-current="page"] span'), vue = v ? v.dataset.vue : "";
    if (vue === "fiche") { if (derniere !== "fiche") origine = derniere; } else if (vue) derniere = vue;
    t.textContent = vue === "fiche" ? "Vitrine" : o ? o.textContent : "";
    const r = document.querySelector(".top .ordi-retour");
    if (r) { const dest = typeof FICHE_RETOUR !== "undefined" && FICHE_RETOUR ? "trophees" : origine; r.hidden = vue !== "fiche"; r.textContent = "‹ " + (NOMS_VUES[dest] || "Classement"); r.title = "Revenir (Échap)"; }
  }

  /* ---------- mots de l'écran tactile → mots de la souris (seulement en version ordinateur ; remis à l'identique en sortant) ---------- */
  const MOTS = [[/\bTouche (un|une|deux|le|la|les) /g, "Clique sur $1 "], [/\bTouche l'/g, "Clique sur l'"], [/\bTouche encore\b/g, "Clique encore"],
    [/Toucher long : un marché seul/g, "Clic droit : un marché seul"], [/\bToucher pour\b/g, "Cliquer pour"],
    [/le bouton retour du téléphone revient/g, "Échap revient"], [/\bce téléphone\b/g, "cet appareil"], [/\bCe téléphone\b/g, "Cet appareil"], [/\bton téléphone\b/g, "ton appareil"],
    /* v21.34 · ordinateur : pleins écrans, cérémonies, Visite 3D et jeux */
    [/\btouche l'écran pour revenir/g, "clique pour revenir (ou Échap)"], [/\bTouche l'écran pour fermer/g, "Clique pour fermer (ou Échap)"],
    [/\bTouche l'écran pour\b/g, "Clique pour"], [/\btouche l'écran pour\b/g, "clique pour"], [/\bTape l'écran\b/g, "Clique"], [/\btape l'écran\b/g, "clique"],
    [/\bTouche pour\b/g, "Clique pour"], [/\btouche pour\b/g, "clique pour"], [/\bTouche ou glisse\b/g, "Clique ou ← →"],
    [/\bGlisse le doigt\b/g, "Glisse la souris"], [/\bglisse le doigt\b/g, "glisse la souris"],
    [/\bTouche-le\b/g, "Clique dessus"], [/\btouche-les\b/g, "clique dessus"], [/\btouche-la\b/g, "clique dessus"],
    [/\btouche (un|une|deux|le|la|les) /g, "clique sur $1 "], [/\btouche à (gauche|droite)/g, "clique à $1"],
    [/\bTouche à droite pour avancer, à gauche pour revenir/g, "Clique à droite (ou →) pour avancer, à gauche (ou ←) pour revenir"], [/\bTouche à (gauche|droite)/g, "Clique à $1"], [/\bTouche Auto\b/g, "Clique sur Auto"], [/: touche !/g, ": clique !"],
    [/glisse pour tourner, pince pour zoomer\. De près, glisse pour te déplacer, ou utilise le joystick \([^)]*\)\./g, "glisse avec la souris pour tourner, molette pour zoomer. De près, glisse pour te déplacer (clic droit + glisser pour tourner)."],
    [/glisse pour tourner, vers le haut ou le bas pour incliner, pince pour zoomer, deux doigts pour te déplacer\./g, "glisse avec la souris pour tourner et incliner, molette pour zoomer ; de près, glisse pour te déplacer et clic droit + glisser pour tourner."],
    [/\bpince pour zoomer\b/g, "molette pour zoomer"], [/Tourne-la · 🤏 zoome/g, "Glisse pour la tourner · molette pour zoomer"]];
  const ZONES_MOTS = "main, .voile, .tuto, .toast, .regles, .revel, .gp-plein, .ba, .fc-voile, .av-ov, .av-case, .wr, .m-fete, .m-folle";
  const mots0 = new Map();   // nœud de texte → texte d'origine
  function motsSouris(racine) {
    if (!actif || !racine) return;
    const w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) {
      const t = n.nodeValue; if (!/ouche|éléphone|ape l|lisse|ince|ourne-la/.test(t)) continue;
      if (!n.parentElement || !n.parentElement.closest(ZONES_MOTS)) continue;
      let u = t; MOTS.forEach(([a, b]) => { u = u.replace(a, b); });
      if (u !== t) { if (!mots0.has(n)) mots0.set(n, t); n.nodeValue = u; }
    }
  }
  function motsTactiles() { mots0.forEach((t, n) => { if (n.isConnected) n.nodeValue = t; }); mots0.clear(); }

  /* ---------- grilles en deux colonnes : hauteur de chaque carte ---------- */
  function enGrille(c) { return !!c && c.isConnected && !c.closest(".view[hidden]") && getComputedStyle(c).gridAutoRows === U + "px"; }   // une page cachée n'est pas mesurée (elle l'est en s'affichant)
  function caler(el) {
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.position === "fixed" || cs.position === "absolute") { el.style.removeProperty("--ordi-n"); return; }
    const h = el.getBoundingClientRect().height + (parseFloat(cs.marginTop) || 0) + (parseFloat(cs.marginBottom) || 0);
    const n = h > 0.5 ? Math.ceil((h + ECART) / U) : 1;
    if (el.style.getPropertyValue("--ordi-n") !== String(n)) el.style.setProperty("--ordi-n", n);
  }
  function colonnes(c) {   // une seule colonne si rien ne va à droite (ex. Moi › Artema) : la page reste centrée, sans moitié vide
    const droite = [...c.children].some(el => getComputedStyle(el).getPropertyValue("--ordi-d").trim() === "1" && el.getBoundingClientRect().height > 0);
    c.classList.toggle("ordi-1col", !droite);
  }
  const suivis = new Set();   // cartes observées (on lâche celles qui ont quitté la page : pas de fuite de mémoire)
  function grilles() {
    if (!actif) return;
    suivis.forEach(el => { if (!el.isConnected) { ro.unobserve(el); suivis.delete(el); } });
    document.querySelectorAll(GRILLES).forEach(c => {
      if (!enGrille(c)) return;
      [...c.children].forEach(el => { if (!suivis.has(el)) { suivis.add(el); ro.observe(el); } caler(el); });
      colonnes(c);
    });
  }
  function nettoyer() {
    suivis.clear();
    document.querySelectorAll(GRILLES).forEach(c => { c.classList.remove("ordi-1col"); [...c.children].forEach(el => el.style.removeProperty("--ordi-n")); });
  }

  /* ---------- clavier ---------- */
  const signature = () => document.body.childElementCount + "|" + document.querySelectorAll(".voile:not([hidden])").length + "|" + document.querySelectorAll(".sort, .fin").length
    + "|" + (typeof GP_PLEIN !== "undefined" && !!GP_PLEIN) + "|" + (typeof GP_PLEIN !== "undefined" && !!GP_PLEIN && !!GP_PLEIN.photo);
  let avant = "", veille = null, veilleT = 0;
  /* v21.34 · ordinateur : pendant la touche Échap, on note ce qui change vraiment dans la page (une fenêtre qui se ferme, le mode photo qui s'arrête…).
     Un changement = une autre fenêtre a déjà réagi : on ne ferme pas la suivante (avant : le mode photo ET le plein écran se fermaient d'un coup).
     Un attribut remis à la même valeur (ex. « hidden » reposé sur une fenêtre déjà cachée) ne compte pas. */
  function ecouterChangements() {
    if (!veille) veille = new MutationObserver(() => { });
    veille.takeRecords(); veille.disconnect();
    veille.observe(document.body, { childList: true, subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ["hidden", "class", "open"] });
    clearTimeout(veilleT); veilleT = setTimeout(() => { if (veille) { veille.takeRecords(); veille.disconnect(); } }, 0);   // filet : la touche a été arrêtée en route
  }
  function aChange() {
    if (!veille) return false; const l = veille.takeRecords(); veille.disconnect(); clearTimeout(veilleT);
    return l.some(m => m.type === "childList" ? [...m.addedNodes, ...m.removedNodes].some(n => n.nodeType === 1 && !n.classList.contains("ordi-x"))
      : m.oldValue !== m.target.getAttribute(m.attributeName));
  }
  /* tout ce qui couvre la page : fenêtres, pleins écrans, cérémonies, guides, jeux */
  const FENETRES = ".voile:not([hidden]), .regles, .revel, .tuto, .gp-plein, .av-ov, .av-case, .wr, .fc-voile, .ba, .m-fete, .m-folle, .ere-voile, .ver-ov, .vb-ov, .af3d";
  const visible = el => !el.hidden && el.getClientRects().length > 0 && getComputedStyle(el).display !== "none" && getComputedStyle(el).visibility !== "hidden";
  function fenetreOuverte() {   // quelque chose couvre la page (fenêtre, plein écran, cérémonie, mini-jeu…) ?
    if ([...document.querySelectorAll(".voile")].some(v => !v.hidden && getComputedStyle(v).display !== "none")) return true;
    if ([...document.querySelectorAll(FENETRES)].some(visible)) return true;   // v21.34 : un jeu ou un plein écran ouvert → pas de changement d'onglet derrière
    if (document.fullscreenElement || document.webkitFullscreenElement) return true;
    const menu = document.querySelector(".tabbar"), g = menu ? menu.getBoundingClientRect().right : 0;
    const x = g + (innerWidth - g) / 2, el = document.elementFromPoint(x, innerHeight / 2);
    return !!el && !el.closest(".app, .tabbar, .toast");
  }
  function saisieTexte(t) { return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)); }

  /* ---------- v21.34 · ordinateur : une croix ✕ en haut à droite là où il n'y en a pas (pas de bouton retour sur un ordinateur) ----------
     Une seule croix, posée dans la couche du dessus (elle suit donc le vrai plein écran du navigateur) ; elle fait exactement comme Échap. */
  const SANS_CROIX = ".tuto:not(.nvs), .fc-voile, .ba, .ere-voile, .m-fete, .m-folle, .revel, .gp-plein.photo";
  let croix = null, croixRaf = 0;
  function aSaCroix(o) {   // une croix (✕ / Fermer) visible en haut à droite de l'écran ?
    return [...o.querySelectorAll("button, [role=button]")].some(b => {
      if (b.classList.contains("ordi-x") || !visible(b)) return false;
      const t = (b.textContent || "") + " " + (b.getAttribute("aria-label") || "");
      if (!/✕|×|Fermer/.test(t) || /Ne plus/.test(t)) return false;   // le ✕ d'une petite astuce (« Ne plus afficher ») ne ferme pas la fenêtre
      const r = b.getBoundingClientRect(); return r.left + r.width / 2 > innerWidth * .55 && r.top + r.height / 2 < innerHeight * .45;
    });
  }
  function fermerCommeEchap() { document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true, cancelable: true })); }
  function majCroix() {
    croixRaf = 0; if (!actif) return;
    const l = [...document.querySelectorAll(SANS_CROIX)].filter(visible), o = l[l.length - 1];
    const fen = [...document.querySelectorAll(FENETRES)].filter(visible), haut = fen[fen.length - 1];
    const cachee = !!o && !!haut && haut !== o && !o.contains(haut) && (+getComputedStyle(haut).zIndex || 0) >= (+getComputedStyle(o).zIndex || 0);   // une autre fenêtre par-dessus (elle a sa croix)
    if (!o || cachee || aSaCroix(o)) { if (croix && croix.isConnected) croix.remove(); return; }
    if (!croix) {
      croix = document.createElement("button"); croix.type = "button"; croix.className = "ordi-x"; croix.textContent = "✕";
      croix.setAttribute("aria-label", "Fermer (Échap)"); croix.title = "Fermer (Échap)";
      ["pointerdown", "pointerup", "mousedown", "mouseup", "touchstart", "touchend"].forEach(t => croix.addEventListener(t, e => e.stopPropagation()));
      croix.addEventListener("click", e => { e.preventDefault(); e.stopPropagation(); fermerCommeEchap(); planifierCroix(); });
    }
    if (croix.parentNode !== o) o.appendChild(croix);
  }
  function planifierCroix() { if (actif && !croixRaf) croixRaf = requestAnimationFrame(majCroix); }

  addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    const guide = actif && [...document.querySelectorAll(".tuto")].pop();   // petit guide en diapos, posé au-dessus de tout : il part en premier (comme un clic à côté)
    if (guide) { guide.click(); if (guide.isConnected) guide.remove(); e.preventDefault(); e.stopImmediatePropagation(); planifierCroix(); return; }   // un clic sur le fond = sa propre façon de se fermer
    avant = signature(); if (actif) ecouterChangements();
  }, true);
  addEventListener("keydown", e => {
    if (!actif || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Escape") {   // une autre fenêtre a déjà réagi à Échap (elle se ferme seule) : on ne ferme pas la suivante
      const change = aChange(); planifierCroix();
      if (e.defaultPrevented || change || signature() !== avant) return;
      if (typeof fermerFenetreOuverte === "function" && fermerFenetreOuverte()) { e.preventDefault(); return; }
      const v = document.querySelector(".view:not([hidden])");
      if (v && v.dataset.vue === "fiche" && !fenetreOuverte()) { e.preventDefault(); retourVitrine(); }
      return;
    }
    if (e.defaultPrevented || e.repeat || saisieTexte(e.target) || fenetreOuverte()) return;
    const v = TOUCHES[e.key];
    if (v && typeof allerA === "function") { e.preventDefault(); allerA(v); return; }
    if (e.key === "n" || e.key === "N") { const b = document.getElementById("btn-saisie"); if (b) { e.preventDefault(); b.click(); } }
  });

  /* ---------- allumer / éteindre ---------- */
  function allumer() {
    if (actif) return; actif = true;
    habiller(); R.classList.add("ordi");
    ro = new ResizeObserver(entrees => { if (!actif) return; const vues = new Set(); entrees.forEach(en => { const el = en.target; if (el.isConnected && enGrille(el.parentElement)) { caler(el); vues.add(el.parentElement); } }); vues.forEach(colonnes); });
    mo = new MutationObserver(muts => {
      const ok = n => n.nodeType === 1 && (n.matches(GRILLES) || !!n.querySelector(".s-corps"));
      if (muts.some(m => (m.target.nodeType === 1 && m.target.matches(GRILLES)) || [...m.addedNodes].some(ok))) grilles();
      muts.forEach(m => { if (m.type === "characterData") motsSouris(m.target.parentElement); else m.addedNodes.forEach(n => motsSouris(n.nodeType === 3 ? n.parentElement : n.nodeType === 1 ? n : null)); });
      muts.forEach(m => { if (m.target === document.body && moFen) m.addedNodes.forEach(n => { if (n.nodeType === 1) moFen.observe(n, { attributes: true, attributeFilter: ["class", "hidden"] }); }); });
      planifierCroix();   // v21.34 : une fenêtre ouverte, fermée ou redessinée → la croix suit (au plus une fois par image)
    });
    mo.observe(document.body, { childList: true, subtree: true });
    moFen = new MutationObserver(planifierCroix);   // v21.34 : le mode photo du plein écran = une classe posée sur la couche
    moFen.observe(document.body, { attributes: true, attributeFilter: ["class", "hidden"], subtree: false, childList: false });
    [...document.body.children].forEach(c => moFen.observe(c, { attributes: true, attributeFilter: ["class", "hidden"] }));   // les couches posées sur la page (le plein écran est ajouté plus tard : voir mo)
    moNav = new MutationObserver(() => { majTitre(); grilles(); });
    const nav = document.querySelector(".tabbar"); if (nav) moNav.observe(nav, { attributes: true, subtree: true, attributeFilter: ["aria-current"] });
    document.querySelectorAll(".view").forEach(v => moNav.observe(v, { attributes: true, attributeFilter: ["hidden"] }));
    majTitre(); grilles(); motsSouris(document.body);
  }
  function eteindre() {
    if (!actif) return; actif = false;
    R.classList.remove("ordi");
    if (ro) ro.disconnect(); if (mo) mo.disconnect(); if (moNav) moNav.disconnect(); if (moFen) moFen.disconnect(); ro = mo = moNav = moFen = null;
    if (croix && croix.isConnected) croix.remove();
    nettoyer(); motsTactiles();
  }
  function suivre() { if (MQ && MQ.matches) allumer(); else eteindre(); }
  suivre();
  if (MQ) { if (MQ.addEventListener) MQ.addEventListener("change", suivre); else if (MQ.addListener) MQ.addListener(suivre); }
  window.Ordi = { actif: () => actif, recaler: grilles };
})();
