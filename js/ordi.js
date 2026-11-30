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
   ============================================================ */
(function () {
  "use strict";
  const MQ = window.matchMedia ? matchMedia("(min-width: 1100px) and (hover: hover) and (pointer: fine)") : null;
  const R = document.documentElement;
  const GRILLES = "#v-classement, #v-mois, #v-moi, #v-trophees .s-corps";
  const U = 2, ECART = 22;   // une ligne de grille = 2 px ; 22 px entre deux cartes (comme sur téléphone)
  const TOUCHES = { "1": "classement", "2": "mois", "3": "moi", "4": "trophees" };
  let actif = false, ro = null, mo = null, moNav = null;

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
    if (brand && !brand.querySelector(".ordi-titre")) { const t = document.createElement("b"); t.className = "ordi-seul ordi-titre"; brand.insertBefore(t, brand.firstChild); }
  }
  function majTitre() {
    const t = document.querySelector(".top .ordi-titre"); if (!t) return;
    const v = document.querySelector('.view:not([hidden])'), o = document.querySelector('.onglet[aria-current="page"] span');
    t.textContent = v && v.dataset.vue === "fiche" ? "Vitrine" : o ? o.textContent : "";
  }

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
    + "|" + (typeof GP_PLEIN !== "undefined" && !!GP_PLEIN);
  let avant = "";
  function fenetreOuverte() {   // quelque chose couvre la page (fenêtre, plein écran, cérémonie, mini-jeu…) ?
    if ([...document.querySelectorAll(".voile")].some(v => !v.hidden && getComputedStyle(v).display !== "none")) return true;
    const menu = document.querySelector(".tabbar"), g = menu ? menu.getBoundingClientRect().right : 0;
    const x = g + (innerWidth - g) / 2, el = document.elementFromPoint(x, innerHeight / 2);
    return !!el && !el.closest(".app, .tabbar, .toast");
  }
  function saisieTexte(t) { return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)); }
  addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    const guide = actif && [...document.querySelectorAll(".tuto")].pop();   // petit guide en diapos, posé au-dessus de tout : il part en premier (comme un clic à côté)
    if (guide) { guide.click(); if (guide.isConnected) guide.remove(); e.preventDefault(); e.stopImmediatePropagation(); return; }   // un clic sur le fond = sa propre façon de se fermer
    avant = signature();
  }, true);
  addEventListener("keydown", e => {
    if (!actif || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Escape") {   // une autre fenêtre a déjà réagi à Échap (elle se ferme seule) : on ne ferme pas la suivante
      if (e.defaultPrevented || signature() !== avant) return;
      if (typeof fermerFenetreOuverte === "function" && fermerFenetreOuverte()) e.preventDefault();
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
    });
    const main = document.querySelector("main"); if (main) mo.observe(main, { childList: true, subtree: true });
    moNav = new MutationObserver(() => { majTitre(); grilles(); });
    const nav = document.querySelector(".tabbar"); if (nav) moNav.observe(nav, { attributes: true, subtree: true, attributeFilter: ["aria-current"] });
    document.querySelectorAll(".view").forEach(v => moNav.observe(v, { attributes: true, attributeFilter: ["hidden"] }));
    majTitre(); grilles();
  }
  function eteindre() {
    if (!actif) return; actif = false;
    R.classList.remove("ordi");
    if (ro) ro.disconnect(); if (mo) mo.disconnect(); if (moNav) moNav.disconnect(); ro = mo = moNav = null;
    nettoyer();
  }
  function suivre() { if (MQ && MQ.matches) allumer(); else eteindre(); }
  suivre();
  if (MQ) { if (MQ.addEventListener) MQ.addEventListener("change", suivre); else if (MQ.addListener) MQ.addListener(suivre); }
  window.Ordi = { actif: () => actif, recaler: grilles };
})();
