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
  const MOTS = [
    /* 10/12/2026 · course d'orientation : sur ordinateur, ni joystick ni flèches ▲ ▼ (cachés) ; la vue se penche avec la molette ou au clic droit + glisser */
    [/zoome \(la vue se penche toute seule\), touche les flèches ▲ ▼ à côté du joystick \(◀ ▶ pour tourner\), ou glisse deux doigts ensemble vers le haut ou le bas\./g, "zoome avec la molette (la vue se penche toute seule), ou garde le clic droit appuyé et glisse vers le haut ou le bas."],
    [/\bune touche pour\b/g, "un clic pour"], [/\b([Tt])ouche un peu\b/g, (m, t) => maj(t, "clique un peu")],   // (09/12/2026) avant les règles plus larges
    [/\bTouche (un|une|deux|le|la|les) /g, "Clique sur $1 "], [/\bTouche l'/g, "Clique sur l'"], [/\bTouche encore\b/g, "Clique encore"],
    [/Toucher long : un marché seul/g, "Clic droit : un marché seul"], [/\bToucher pour\b/g, "Cliquer pour"],
    [/le bouton retour du téléphone revient/g, "Échap revient"], [/\bce téléphone\b/g, "cet appareil"], [/\bCe téléphone\b/g, "Cet appareil"], [/\bton téléphone\b/g, "ton appareil"],
    /* v21.34 · ordinateur : pleins écrans, cérémonies, Visite 3D et jeux */
    [/\btouche l'écran pour revenir/g, "clique pour revenir (ou Échap)"], [/\bTouche l'écran pour fermer/g, "Clique pour fermer (ou Échap)"],
    [/\bTouche l'écran pour\b/g, "Clique pour"], [/\btouche l'écran pour\b/g, "clique pour"], [/\bTape l'écran\b/g, "Clique"], [/\btape l'écran\b/g, "clique"],
    [/\bTouche pour\b/g, "Clique pour"], [/\btouche pour\b/g, "clique pour"], [/\bTouche ou glisse\b/g, "Clique ou ← →"],
    [/\bGlisse le doigt\b/g, "Glisse la souris"], [/\bglisse le doigt\b/g, "glisse la souris"],
    [/\bTouche-le\b/g, "Clique dessus"], [/\btouche-les\b/g, "clique dessus"], [/\btouche-la\b/g, "clique dessus"],
    [/\btouche à (gauche|droite)/g, "clique à $1"],
    [/\bTouche à droite pour avancer, à gauche pour revenir/g, "Clique à droite (ou →) pour avancer, à gauche (ou ←) pour revenir"], [/\bTouche à (gauche|droite)/g, "Clique à $1"], [/\bTouche Auto\b/g, "Clique sur Auto"], [/: touche !/g, ": clique !"],
    [/glisse pour tourner, pince pour zoomer\. De près, glisse pour te déplacer, ou utilise le joystick \([^)]*\)\./g, "glisse avec la souris pour tourner, molette pour zoomer. De près, glisse pour te déplacer (clic droit + glisser pour tourner)."],
    [/glisse pour tourner, vers le haut ou le bas pour incliner, pince pour zoomer, deux doigts pour te déplacer ; de près, les flèches ▲ ▼ inclinent la vue, ◀ ▶ la tournent\./g, "glisse avec la souris pour tourner et incliner, molette pour zoomer ; de près, glisse pour te déplacer et clic droit + glisser pour tourner."],
    [/\bpince pour zoomer\b/g, "molette pour zoomer"], [/Tourne-la · 🤏 zoome/g, "Fais glisser à la souris pour la tourner · molette pour zoomer"],
    /* 09/12/2026 (Théo) : les formes qui restaient (« Touche-la », « Touche l’… » à l'apostrophe courbe, « Glisse pour tourner », « touche ton nom »…).
       « touche » n'est changé que s'il dit au joueur quoi faire : jamais après « qui », « il », « on », « le »… (« un cadeau qui touche le sol » reste tel quel) */
    [/\bTouche-moi\b/g, "Clique-moi"], [/\b([Tt])ouche-(le|la|les)\b/g, imp(t => maj(t, "clique dessus"))], [/\b([Tt])ouche-en un\b/g, imp(t => maj(t, "clique sur l'un d'eux"))],
    [/\b([Tt])ouche n(['’])importe où/g, (m, t, a) => maj(t, "clique n" + a + "importe où")], [/Toucher encore un jeu/g, "Cliquer encore sur un jeu"],
    [/\b([Tt])ouche (l['’]|ton |ta |tes |son |sa |ses |ce |cet |cette |ces |celui |celle |un |une |deux |le |la |les |« |▶|🗝️)/g, imp((t, x) => maj(t, "clique sur ") + x)],
    [/\b([Tt])ouche (vite|encore|tout de suite|quand|avant|au bon moment)\b/g, imp((t, x) => maj(t, "clique ") + x)], [/\b([Tt])ouche à (GAUCHE|DROITE)/g, (m, t, x) => maj(t, "clique à ") + x],
    [/\b([Tt])oucher (encore|trop tôt|pour)\b/g, (m, t, x) => maj(t, "cliquer ") + x], [/\bTapote l['’]écran\b/g, "Clique"],
    [/\b([Gg])lisse pour (la )?tourner\b/g, (m, g, la) => maj(g, "fais glisser à la souris pour ") + (la || "") + "tourner"],
    [/\bGlisse à gauche ou à droite\b/g, "Glisse la souris à gauche ou à droite (ou ← →)"], [/\bGlisse pour changer de couloir\b/g, "Glisse la souris (ou ← →) pour changer de couloir"],
    [/\bglisse toujours à gauche ou à droite/g, "glisse toujours la souris à gauche ou à droite"], [/\bGlisse pour déplacer\b/g, "Glisse la souris pour déplacer"], [/\bGlisse d(['’])un coup sec/g, "Glisse la souris d$1un coup sec"],
    [/\bgarde le doigt appuyé/g, "garde le bouton de la souris appuyé (ou Espace)"], [/\b([Tt])ape quand\b/g, (m, t) => maj(t, "clique quand")], [/\bPose ton doigt dessus et suis-la (\d+) secondes sans le lever/g, "Garde le bouton de la souris appuyé dessus et suis-la $1 secondes sans le relâcher"],
    [/\bPose ton doigt sur la poignée, sous (la lueur|l['’]étincelle) : ton rond est juste au-dessus\. Garde (?:la lueur|l['’]étincelle) dans ton rond (\d+) secondes sans lever le doigt/g, "Clique sur $1, garde le bouton de la souris appuyé et suis-la $2 secondes sans le relâcher"],   // 🌌⚡ 14/12/2026 : la poignée, au doigt seulement
    [/\(le doigt sur la poignée, juste dessous\)/g, "(bouton de la souris appuyé)"],
    /* 10/12/2026 (audit ordinateur) : les formes du doigt qui restaient dans les jeux 2027 (anneau, montagnes, croquet, fuite, traversée, marteleurs, lueur,
       bulle, enquête, orientation) ; « tu touches » seulement devant un bouton (« », le, ▶…) */
    [/\bGarde le doigt appuyé/g, "Garde le bouton de la souris appuyé"], [/\b([Gg])arde le doigt posé/g, (m, g) => maj(g, "garde le bouton de la souris appuyé")],
    [/\bRepose le doigt\b/g, "Rappuie sur la souris"], [/\b([Pp])ose (le|ton) doigt\b/g, (m, p) => maj(p, "appuie avec la souris")],
    [/\bDoigt posé/g, "Clic appuyé"], [/\bDoigt levé/g, "Clic relâché"], [/\bsuit ton doigt\b/g, "suit ta souris"],
    [/\b([Ll])ève le doigt\b/g, (m, l) => maj(l, "relâche le clic")], [/\b([Ll])ève-le\b/g, (m, l) => maj(l, "relâche")],
    [/\b([Tt])ape n(['’])importe où/g, (m, t, a) => maj(t, "clique n" + a + "importe où")], [/\btu touches (?=«|le |la |les |l['’]|▶|🗝️|🎯)/g, "tu cliques sur "]];
  function maj(t, s) { return t === t.toUpperCase() ? s[0].toUpperCase() + s.slice(1) : s; }   // « Touche » → « Clique », « touche » → « clique »
  /** remplacement seulement quand « touche » s'adresse au joueur (pas « qui touche », « il le touche », « on touche »…) */
  function imp(f) { return function (m) { const a = [].slice.call(arguments), s = a[a.length - 1], off = a[a.length - 2];
    if (/(?:^|[\s'’])(?:qui|ne|il|elle|on|le|la|les|lui|doigt|tir|n)['’\s]*$/i.test(s.slice(Math.max(0, off - 12), off)) && !/[.!?:;·]\s*$/.test(s.slice(Math.max(0, off - 3), off))) return m;
    return f.apply(null, a.slice(1, -2)); }; }
  const ZONES_MOTS = "main, .voile, .tuto, .toast, .regles, .revel, .gp-plein, .ba, .av-ov, .av-case, .wr, .m-fete, .m-folle" +
    // 09/12/2026 (tour téléphone + ordinateur) : les jeux de 2027, leurs aperçus, l'enquête, le vote de Noël et les Failles (posés à part sur la page) disaient encore « Touche… »
    ", .ver-ov, .hib-ov, .cq-ov, .an-ov, .mt-ov, .cr-ov, .cf-ov, .fu-ov, .tr-ov, .cho-ov, .grp-ov, .sem-ov, .fa-ov, .fa-case, .mj-apercu, .enq-ov, .enq-jeu, .vn-ov, .aw-ov";
  const mots0 = new Map();   // nœud de texte → texte d'origine
  function motsSouris(racine) {
    if (!actif || !racine) return;
    const w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) {
      const t = n.nodeValue; if (!/ouche|éléphone|ape [ln]|apote|lisse|ince|ourne-la|oigt/.test(t)) continue;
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

  /* ---------- Mois : le tableau « Mois par mois » triable d'un clic (Théo, 01/12 ; ordinateur seulement) ----------
     Clic sur un mois = les pilotes du meilleur au moins bon ce mois-là (re-clic = l'inverse) ; clic sur « Pilote » ou un nom = A → Z, Z → A, puis
     l'ordre d'origine ; « ↺ » ou le titre « Mois par mois » = l'ordre d'origine. L'indice (S&P 500…) reste en bas, à part.
     On ne fait que déplacer les lignes <tr> déjà dessinées (aucun calcul, cases intactes). Le choix est gardé pendant la session et
     reposé après chaque nouveau dessin de la page (MutationObserver « mo ») ; écouteurs délégués sur #v-mois, posés en allumant, retirés en éteignant. */
  const CLE_TRI = "versus.ordi.triMois";
  let tri = null, vMois = null, colSurvol = -1;
  function lireTri() { try { const t = JSON.parse(sessionStorage.getItem(CLE_TRI) || "null"); return t && typeof t.k === "string" && (t.s === 1 || t.s === -1) ? t : null; } catch (e) { return null; } }
  function garderTri() { try { if (tri) sessionStorage.setItem(CLE_TRI, JSON.stringify(tri)); else sessionStorage.removeItem(CLE_TRI); } catch (e) { /* stockage indisponible : le tri vaut pour la page */ } }
  const tableMois = () => document.querySelector("#v-mois table.grille");
  const valeurCase = td => { if (!td || td.classList.contains("vide")) return null; const v = parseFloat((td.textContent || "").replace(/[−–]/g, "-").replace(/[^\d,.+-]/g, "").replace(",", ".")); return isFinite(v) ? v : null; };
  const nomLigne = tr => ((tr.cells[0] && tr.cells[0].textContent) || "").trim();
  function preparerTable(t) {   // première rencontre de ce tableau (nouveau dessin) : ordre d'origine noté, en-têtes cliquables, commandes du coin
    if (t.dataset.ordiTri) return; t.dataset.ordiTri = "1";
    [...t.tBodies[0].rows].forEach((tr, i) => { tr.dataset.ordiI = i; if (!tr.classList.contains("indice") && tr.cells[0]) tr.cells[0].title = "Trier par pilote"; });
    const ths = [...t.tHead.rows[0].cells];
    ths.forEach((th, i) => { if (i) { th.dataset.ordiCle = th.textContent.trim(); th.tabIndex = 0; th.title = "Trier les pilotes par leur % de ce mois (re-clic : l'inverse)"; } });
    if (ths[0]) ths[0].innerHTML = '<span class="ordi-tri-coin"><button type="button" class="ordi-tri-nom" title="Trier par pilote (A → Z, Z → A, puis l\'ordre d\'origine)">Pilote</button>'
      + '<button type="button" class="ordi-tri-raz" title="Remettre l\'ordre d\'origine" aria-label="Remettre l\'ordre d\'origine">↺</button></span>';
  }
  function appliquerTri() {
    const t = tableMois(); if (!actif || !t || !t.tHead || !t.tBodies[0]) return;
    preparerTable(t);
    const corps = t.tBodies[0], lignes = [...corps.rows], ths = [...t.tHead.rows[0].cells], o = tr => +tr.dataset.ordiI;
    const col = tri && tri.k !== "@nom" ? ths.findIndex((th, i) => i > 0 && th.dataset.ordiCle === tri.k) : -1;
    const parNom = !!tri && tri.k === "@nom", trie = parNom || col > 0;   // un mois qui n'est plus affiché (autre période) : ordre d'origine, le choix reste gardé
    const pilotes = lignes.filter(tr => !tr.classList.contains("indice")), indices = lignes.filter(tr => tr.classList.contains("indice"));
    const voulu = pilotes.sort((a, b) => {
      if (parNom) return tri.s * nomLigne(a).localeCompare(nomLigne(b), "fr", { sensitivity: "base" }) || o(a) - o(b);
      if (!trie) return o(a) - o(b);
      const va = valeurCase(a.cells[col]), vb = valeurCase(b.cells[col]);
      if (va === null || vb === null) return (va === null) - (vb === null) || o(a) - o(b);   // pas de % ce mois-là : en bas des pilotes
      return tri.s * (vb - va) || o(a) - o(b);
    }).concat(indices.sort((a, b) => o(a) - o(b)));
    if (voulu.some((tr, i) => lignes[i] !== tr)) voulu.forEach(tr => corps.appendChild(tr));
    ths.forEach((th, i) => { const on = i === 0 ? parNom : trie && i === col, fl = !on ? "" : parNom ? (tri.s === 1 ? "▲" : "▼") : (tri.s === 1 ? "▼" : "▲");
      if (on) th.setAttribute("aria-sort", fl === "▲" ? "ascending" : "descending"); else th.removeAttribute("aria-sort");
      if (i === 0) { const b = th.querySelector(".ordi-tri-nom"); if (b) b.dataset.ordiFl = fl; } else th.dataset.ordiFl = fl; });
    t.classList.toggle("ordi-trie", trie);
    const h = titreMois(t); if (h) { if (trie) h.title = "Remettre l'ordre d'origine"; else h.removeAttribute("title"); h.classList.toggle("ordi-trie", trie); }
  }
  function titreMois(t) { const s = t.closest(".scroll-x"), d = s && s.previousElementSibling; return d ? d.querySelector("h2.sec") : null; }
  function defaireTable() {   // en quittant la version ordinateur : le tableau redevient exactement celui du téléphone
    const t = tableMois(); if (!t || !t.dataset.ordiTri) return;
    const corps = t.tBodies[0]; [...corps.rows].sort((a, b) => +a.dataset.ordiI - +b.dataset.ordiI).forEach(tr => { corps.appendChild(tr); delete tr.dataset.ordiI; if (tr.cells[0]) tr.cells[0].removeAttribute("title"); });
    [...t.tHead.rows[0].cells].forEach((th, i) => { th.removeAttribute("aria-sort"); if (i) { delete th.dataset.ordiCle; delete th.dataset.ordiFl; th.removeAttribute("tabindex"); th.removeAttribute("title"); } else th.innerHTML = ""; });
    t.querySelectorAll(".ordi-col").forEach(c => c.classList.remove("ordi-col"));
    t.classList.remove("ordi-trie"); delete t.dataset.ordiTri;
    const h = titreMois(t); if (h) { h.removeAttribute("title"); h.classList.remove("ordi-trie"); }
  }
  function cliquerTri(e) {
    const t = e.target.closest && e.target.closest("table.grille"), g = tableMois();
    if (e.target.closest && e.target.closest("h2.sec") && g && titreMois(g) === e.target.closest("h2.sec")) { if (tri) { tri = null; garderTri(); appliquerTri(); } return; }
    if (!t || t !== g) return;
    if (e.target.closest(".ordi-tri-raz")) tri = null;
    else if (e.target.closest(".ordi-tri-nom") || e.target.closest("tbody tr:not(.indice) > td.nom")) tri = !tri || tri.k !== "@nom" ? { k: "@nom", s: 1 } : tri.s === 1 ? { k: "@nom", s: -1 } : null;
    else { const th = e.target.closest("thead th[data-ordi-cle]"); if (!th) return; const k = th.dataset.ordiCle; tri = tri && tri.k === k ? { k, s: -tri.s } : { k, s: 1 }; }
    garderTri(); appliquerTri();
  }
  function toucheTri(e) { if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("#v-mois table.grille thead th[data-ordi-cle]")) { e.preventDefault(); cliquerTri(e); } }
  function survolTri(e) {   // la colonne survolée se surligne (la ligne : en CSS)
    const c = e.target.closest && e.target.closest("td, th"), t = c && c.closest("table.grille"), g = tableMois();
    const i = t && t === g && c.cellIndex > 0 ? c.cellIndex : -1; if (i === colSurvol && (i < 0 || (g && g.querySelector(".ordi-col")))) return;
    if (g) g.querySelectorAll(".ordi-col").forEach(x => x.classList.remove("ordi-col"));
    colSurvol = i; if (i > 0) [...g.rows].forEach(r => { if (r.cells[i]) r.cells[i].classList.add("ordi-col"); });
  }
  function quitterTri(e) { const g = tableMois(); if (g && (!e.relatedTarget || !g.contains(e.relatedTarget))) { g.querySelectorAll(".ordi-col").forEach(x => x.classList.remove("ordi-col")); colSurvol = -1; } }
  function brancherTri() {
    vMois = document.getElementById("v-mois"); if (!vMois) return;
    tri = lireTri(); colSurvol = -1;
    vMois.addEventListener("click", cliquerTri); vMois.addEventListener("keydown", toucheTri);
    vMois.addEventListener("mouseover", survolTri); vMois.addEventListener("mouseout", quitterTri);
    appliquerTri();
  }
  function debrancherTri() {
    if (vMois) { vMois.removeEventListener("click", cliquerTri); vMois.removeEventListener("keydown", toucheTri); vMois.removeEventListener("mouseover", survolTri); vMois.removeEventListener("mouseout", quitterTri); }
    defaireTable(); vMois = null;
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
  const FENETRES = ".voile:not([hidden]), .regles, .revel, .tuto, .gp-plein, .av-ov, .av-case, .wr, .ba, .m-fete, .m-folle, .ere-voile, .ver-ov, .vb-ov, .af3d";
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
  const SANS_CROIX = ".tuto:not(.nvs), .ba, .ere-voile, .m-fete, .m-folle, .revel, .gp-plein.photo";
  let croix = null, croixRaf = 0;
  function aSaCroix(o) {   // une croix (✕ / Fermer) visible en haut à droite de l'écran ?
    // 09/12/2026 · concours photo : sa petite barre « 📸 Prendre la photo · ✕ » a déjà sa croix (en bas) ; l'écran doit rester net (pas de 2e ✕ en haut)
    const ph = o.querySelector(".ph-pp-barre [data-ph-annuler]"); if (ph && visible(ph)) return true;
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
      if (vMois && muts.some(m => m.target === vMois || (m.target.nodeType === 1 && vMois.contains(m.target) && m.target.closest("table.grille")))) appliquerTri();   // Mois redessiné : le tri est reposé avant l'affichage
      planifierCroix();   // v21.34 : une fenêtre ouverte, fermée ou redessinée → la croix suit (au plus une fois par image)
    });
    mo.observe(document.body, { childList: true, subtree: true });
    moFen = new MutationObserver(planifierCroix);   // v21.34 : le mode photo du plein écran = une classe posée sur la couche
    moFen.observe(document.body, { attributes: true, attributeFilter: ["class", "hidden"], subtree: false, childList: false });
    [...document.body.children].forEach(c => moFen.observe(c, { attributes: true, attributeFilter: ["class", "hidden"] }));   // les couches posées sur la page (le plein écran est ajouté plus tard : voir mo)
    moNav = new MutationObserver(() => { majTitre(); grilles(); });
    const nav = document.querySelector(".tabbar"); if (nav) moNav.observe(nav, { attributes: true, subtree: true, attributeFilter: ["aria-current"] });
    document.querySelectorAll(".view").forEach(v => moNav.observe(v, { attributes: true, attributeFilter: ["hidden"] }));
    majTitre(); grilles(); motsSouris(document.body); brancherTri();
  }
  function eteindre() {
    if (!actif) return; actif = false;
    R.classList.remove("ordi");
    if (ro) ro.disconnect(); if (mo) mo.disconnect(); if (moNav) moNav.disconnect(); if (moFen) moFen.disconnect(); ro = mo = moNav = moFen = null;
    if (croix && croix.isConnected) croix.remove();
    nettoyer(); motsTactiles(); debrancherTri();
  }
  function suivre() { if (MQ && MQ.matches) allumer(); else eteindre(); }
  suivre();
  if (MQ) { if (MQ.addEventListener) MQ.addEventListener("change", suivre); else if (MQ.addListener) MQ.addListener(suivre); }
  /** 💻 (10/12/2026) grands jeux en colonne (ver, hibou, croquet, fuite, chaîne à bonbons, coup de feu) : la barre des compteurs se cale sur la
      colonne de jeu (x = son bord gauche, l = sa largeur, px) au lieu des bords de l'écran ; au moins 560 px de large. Hors ordinateur : rien. */
  function colonne(el, x, l) {
    if (!el) return;
    if (!actif || !(l > 0)) { el.style.removeProperty("--ordi-col-g"); el.style.removeProperty("--ordi-col-d"); return; }
    const W = el.clientWidth || innerWidth, m = Math.max(24, (560 - l) / 2);
    el.style.setProperty("--ordi-col-g", Math.max(10, Math.round(x - m)) + "px"); el.style.setProperty("--ordi-col-d", Math.max(10, Math.round(W - x - l - m)) + "px");
  }
  window.Ordi = { actif: () => actif, recaler: grilles, colonne };
})();
