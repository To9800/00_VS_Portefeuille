/* ==========================================================================
   Versus · 🎮 Jeux › Jouer : LES JEUX DU MOIS EN CASES (v24.78, Théo, 01/01/2027 : « des cases liées à un calendrier comme de l'Avent,
   et on clique dessus … dans l'ordre d'ouverture … plutôt en mode fenêtre », OK de Théo sur la maquette)
   ·  Une case par jeu du mois (le grand jeu en grand, les classiques deux par deux, le petit jeu en grand en bas : l'ordre d'ouverture, v24.92) : son jour, son image, où tu en es (« ▶ À jouer », « ✅ Joué · 2e », « 🔒 3 j »),
      et un point rouge sur celle qui attend (les mêmes règles que le point de 🎮 Jeux : mjAFaire, jxSemaineAFaire, oaItemAFaire).
   ·  Les cartes d'avant (grand jeu, petit jeu, photo, fouille, enquête, orientation) restent dans la page, cachées : toucher une case en fait
      une FENÊTRE (la vraie carte, avec ses boutons), ou ouvre tout de suite la fenêtre du jeu quand il en a une (petit jeu, photo, enquête, orientation).
      « ‹ Les jeux », ✕, toucher à côté, Échap ou le bouton retour du téléphone : on revient aux cases.
   ·  De janvier à décembre 2027. Rien de neuf n'est dit avant l'heure : une case fermée ne montre que son nom et sa date, comme les cartes d'avant.
   Test : outils-tests/tcases-jeux.js
   ========================================================================== */
"use strict";
const CJ = { ouvert: "", retour: null };
const CJ_ORDRE = ["grand", "petit", "photo", "enquete", "fouille", "ori"];
/** les cases remplacent-elles les cartes ? (🎮 Jeux › Jouer affiché, 2027) */
function cjActif() {
  if (window.__SANS_CASES && navigator.webdriver) return false;   // tests des cartes seules (outils-tests/cartes.js) ; jamais chez un joueur
  try { const j = jxJour(), v = document.querySelector("#v-trophees"); return !!v && !v.hidden && j >= 20270101 && j <= 20271231 && jxActif() && jxMode() === "jeux" && jxOnglet() === "jouer" && !!v.querySelector(".cj-zone"); } catch (e) { return false; }
}
function cjVue() { return document.querySelector("#v-trophees"); }
/** la carte (cachée) d'un jeu, et l'endroit où elle vit : « mj » (.jx-mj), « sem » (.sem-bloc posé seul) ou « zone » (.jxf-zone) */
function cjCarte(k) {
  const v = cjVue(); if (!v) return null;
  let e = v.querySelector('.jxf-zone > [data-cjc="' + k + '"]'); if (e) return { e, ou: "zone" };
  if (k === "grand") { e = v.querySelector(".jx-mj > .mj-carte"); return e ? { e, ou: "mj" } : null; }
  if (k === "petit") { e = v.querySelector(".jx-mj > .sem-bloc"); if (e) return { e, ou: "mj" }; e = v.querySelector(":scope > .sem-bloc"); return e ? { e, ou: "sem" } : null; }
  return null;
}
/** ma place dans un jeu, comme sur sa carte (js/39-par-jeu.js) : { joue, rang } */
function cjPlace(k, mois) {
  try { if (simulation() || typeof pjxDef !== "function") return null; const q = { fouille: "chasse", ori: "orientation" }[k] || k, S = pjxMois(mois), d = pjxDef(q, mois, S.ex); if (!d || S.ex) return null;
    const x = pjxLignes(d, pjxPtsDe(S.M, q), S.noms).find(y => y.nom === pjxMoi()); return x && x.joue ? { joue: true, rang: x.rang } : null; } catch (e) { return null; }
}
/** « ouvre demain », « ouvre mardi », « ouvre samedi 16 » */
function cjOuvreTxt(o, j) { const n = (o % 100) - (j % 100), d = new Date(Math.floor(o / 10000), Math.floor(o / 100) % 100 - 1, o % 100), s = d.toLocaleDateString("fr-FR", { weekday: "long" });
  return n <= 0 ? "ouvre bientôt" : n === 1 ? "ouvre demain" : n < 7 ? "ouvre " + s : "ouvre " + s + " " + (o % 100); }
/** les jeux du mois : le grand jeu, les classiques dans l'ordre d'ouverture, puis le petit jeu : { k, jour, ico, nom, img, ouvre (aaaammjj) } */
function cjJeux(mois) {
  const l = [], i = mois % 100 - 1, C = typeof MJ !== "undefined" && MJ && MJ.courant && MJ.courant.mois === mois ? MJ.courant : null, G = typeof AW_GROS !== "undefined" ? AW_GROS[mois] : null, A = typeof ADM_MJ !== "undefined" ? ADM_MJ[i] : null;
  const add = (k, jour, ico, nom, img) => l.push({ k, jour, ico, nom, img: img || "", ouvre: mois * 100 + jour });
  if (typeof MJ_SANS_GRAND !== "undefined" && MJ_SANS_GRAND[mois]) { if (typeof fpeVisible === "function" && fpeVisible()) add("grand", 1, "🌀", "L'Avent des Failles"); }
  else if (C || G) add("grand", 1, (C && C.contenu && C.contenu.ico) || (A && A[0]) || "🎮", (C && C.contenu && C.contenu.titre) || (G && G[1]) || "Le grand jeu", typeof awImgJeu === "function" ? awImgJeu(String(mois)) : "");
  try { const id = SEM_JEUX[mois], B = id && semDef(id); if (B) add("petit", semJour1(mois), B.ico, SEM_SURPRISE && jxJour() % 100 < semJour1(mois) ? "Petit jeu surprise" : B.nom, SEM_SURPRISE && jxJour() % 100 < semJour1(mois) ? "" : "img/pj/" + encodeURIComponent(id) + ".webp"); } catch (e) { }
  try { if (photoMoisOuvert(mois)) add("photo", PH_2027.jour, "📸", "Le concours photo"); } catch (e) { }
  if (typeof enqCarte2027 === "function") add("enquete", ENQ_JOUR, "🔎", "L'enquête");
  const F = jxFouilleDe(mois); if (F && document.querySelector('#v-trophees .jxf-zone > [data-cjc="fouille"]')) add("fouille", F.debut % 100, "🗝️", "La fouille");
  try { if (ori27Def(mois)) add("ori", ori27Jour(mois), "🧭", "La course d'orientation"); } catch (e) { }
  const r = x => x.k === "grand" ? 0 : x.k === "petit" ? 2 : 1;   // v24.92 (Théo, 01/01/2027 : la fouille et le petit jeu échangés) : le grand jeu en grand ; les classiques deux par deux (photo et fouille le 8, enquête et orientation) ; le petit jeu du 16 en grand, en bas
  return l.sort((a, b) => r(a) - r(b) || a.jour - b.jour || CJ_ORDRE.indexOf(a.k) - CJ_ORDRE.indexOf(b.k));
}
/** où en est un jeu : { t (texte de l'étiquette), c ("j" à jouer, "o" fait, "" neutre), l (petite ligne), v (barre commune 0..1), ferme, point } */
function cjEtat(g, j, mois) {
  const dern = jxDernier(mois), fin = "jusqu'au " + dern, c = cjCarte(g.k), sim = simulation(), R = { t: "▶ À jouer", c: "j", l: fin, v: null, ferme: false, point: false };
  if (j < g.ouvre || (c && c.ou === "zone" && c.e.querySelector(".jxf-avenir"))) { const n = g.ouvre % 100 - j % 100; return Object.assign(R, { ferme: true, c: "", t: n <= 0 ? "🔒 bientôt" : n === 1 ? "🔒 demain" : "🔒 " + n + " j", l: cjOuvreTxt(g.ouvre, j) }); }
  const P = cjPlace(g.k, mois), rang = P && P.rang ? " · " + (P.rang === 1 ? "1er" : P.rang + "e") : "", fait = t => { R.t = "✅ " + (t || "Joué") + rang; R.c = "o"; };
  if (g.k === "grand") {
    if (typeof MJ_SANS_GRAND !== "undefined" && MJ_SANS_GRAND[mois]) { R.t = "🌀 Ouvrir"; R.l = "une faille par jour, du 1er au 24"; R.point = typeof fpeAFaire === "function" && fpeAFaire(); return R; }
    const C = MJ && MJ.courant && MJ.courant.mois === mois ? MJ.courant : null, E = C && C.etat;
    if (!E) { if (!sim) { R.t = "⏳"; R.c = ""; } return R; }
    if (E.fait || P) fait();
    R.point = mjAFaire();
    let B = null; try { if (C.type === "ver" && typeof window.etatBaronVer === "function") B = window.etatBaronVer(); } catch (e) { }
    if (B && B.pvMax) { R.l = B.battu ? "👹 Baron vaincu ! · " + fin : "👹 Le Baron : " + B.pv + " / " + B.pvMax + " · " + fin; R.v = B.pv / B.pvMax; R.rouge = true; }
    else if (E.commun && +E.commun.objectif > 0) { const q = E.commun; R.l = q.reussi ? "🤝 Objectif commun réussi ! · " + fin : "🤝 Ensemble : " + nbMJ(+q.val || 0) + " / " + nbMJ(+q.objectif) + " · " + fin; R.v = q.reussi ? 1 : Math.min(1, (+q.val || 0) / +q.objectif); }
    return R;
  }
  if (g.k === "petit") { R.l = "le petit jeu · " + fin; try { const S = semDe(mois); if (P || typeof semRecords()[S.cle] === "number") fait(); } catch (e) { } R.point = jxSemaineAFaire(); return R; }
  R.point = typeof oaItemAFaire === "function" && oaItemAFaire(mois, g.k);
  if (g.k === "photo") { const p = sim ? null : photoConnu(), Q = p && p.mois === mois ? p : null, ph = Q ? Q.phase : j % 100 <= 15 ? "photo" : "vote";
    R.l = ph === "photo" ? "photos jusqu'au 15" : ph === "resultat" ? "le résultat est là" : "vote " + fin; R.t = ph === "photo" ? "▶ À jouer" : "🗳️ À voter";
    if (Q) { if (ph === "photo" && Q.moi) { R.t = "✅ Envoyée"; R.c = "o"; } else if (ph === "vote" && Q.aVote) { R.t = "✅ Voté"; R.c = "o"; }
      else if (ph === "finale") { const peut = Q.finale && Q.finale.peut && !Q.finale.monChoix; R.t = peut ? "⚖️ À choisir" : "⚖️ Finale"; R.c = peut ? "j" : ""; R.l = "égalité en tête"; }
      else if (ph === "resultat") { R.t = "🏆 Résultat"; R.c = "o"; } }
    return R; }
  if (g.k === "fouille") { if (c && c.e.querySelector(".jxf-fait")) fait("Trouvé"); return R; }
  if (g.k === "enquete") { const v = sim ? null : enqDe(mois); if (v && v.moi && (v.moi.fini || v.finie)) fait("Fini"); else if (v && v.moi) R.t = "⏸️ À finir"; return R; }
  if (g.k === "ori") { const v = sim ? null : ori27Vue(mois), q = sim ? null : oriCourseLue("ori" + mois); if (v && v.moi && v.moi.fini) fait("Couru"); else if ((v && v.moi && v.moi.parti) || q) R.t = q && q.fin && !q.envoye ? "📤 À envoyer" : "⏱️ En cours"; return R; }
  return R;
}
function cjHtml() {
  const j = jxJour(), mois = Math.floor(j / 100), L = cjJeux(mois); if (!L.length) return "";
  const nL = L.filter((g, i) => i === 0 || g.k === "petit").length;   // cases en pleine largeur
  const cases = L.map((g, i) => { const e = cjEtat(g, j, mois), seule = i > 0 && g.k !== "petit" && (L.length - nL) % 2 === 1 && !L.slice(i + 1).some(x => x.k !== "petit");   // un classique resté seul sur sa rangée
    return '<button type="button" class="cj-c' + (i === 0 ? " cj-1" : g.k === "petit" ? " cj-2" : "") + (seule ? " cj-s" : "") + (e.ferme ? " cj-f" : "") + '" data-cj="' + g.k + '" aria-label="' + esc("Le " + (g.jour === 1 ? "1er" : g.jour) + " : " + g.nom + ". " + e.t.replace(/^[^\wÀ-ÿ]+/, "") + ". " + e.l + (e.point ? ". À faire" : "")) + '">' +
      (g.img ? '<img class="cj-im" src="' + esc(g.img) + '" alt="" decoding="async" onerror="this.remove()">' : '<span class="cj-em" aria-hidden="true">' + g.ico + "</span>") +
      '<span class="cj-n" aria-hidden="true">' + g.jour + (e.point ? '<i class="cj-pt"></i>' : "") + '</span><span class="cj-e' + (e.c ? " cj-e-" + e.c : "") + '">' + esc(e.t) + "</span>" +
      '<span class="cj-b"><b><span aria-hidden="true">' + g.ico + "</span> " + esc(g.nom) + "</b><small>" + esc(e.l) + "</small>" + (e.v === null ? "" : '<span class="cj-v' + (e.rouge ? " cj-r" : "") + '"><i style="width:' + (Math.max(0, Math.min(1, e.v)) * 100).toFixed(1) + '%"></i></span>') + "</span></button>"; }).join("");
  return '<div class="cj-h"><b>Les jeux ' + esc(jxDuMois(mois)) + '</b><small>touche une case</small></div><div class="cj-g">' + cases + "</div>";
}
/** remet tout en accord : cases à jour, cartes cachées ou en fenêtre ; ferme la fenêtre si on a quitté 🎮 Jouer */
function cjMaj() {
  const v = cjVue(); if (!v) return; const on = cjActif();
  if (v.classList.contains("cj-on") !== on) v.classList.toggle("cj-on", on);
  if (!on) { if (CJ.ouvert) cjFermer(true); return; }
  try { const z = v.querySelector(".cj-zone"), h = cjHtml(); if (z._h !== h) { const f = document.activeElement, k = f && z.contains(f) ? f.dataset.cj : ""; z.innerHTML = h; z._h = h; if (k) { const b = z.querySelector('[data-cj="' + k + '"]'); if (b) b.focus({ preventScroll: true }); } } } catch (e) { /* jamais bloquant */ }
  cjPoser();
}
/** la carte ouverte prend sa place de fenêtre (à chaque redessin : la carte peut avoir été refaite) */
function cjPoser() {
  const v = cjVue(), c = CJ.ouvert ? cjCarte(CJ.ouvert) : null, k = CJ.ouvert || "", ou = c ? c.ou : "";
  if ((v.dataset.cjo || "") !== k) { if (k) v.dataset.cjo = k; else delete v.dataset.cjo; }
  if ((v.dataset.cjou || "") !== ou) { if (ou) v.dataset.cjou = ou; else delete v.dataset.cjou; }
  v.querySelectorAll(".cj-vue").forEach(x => { if (!c || x !== c.e) x.classList.remove("cj-vue"); }); if (c && !c.e.classList.contains("cj-vue")) c.e.classList.add("cj-vue");
  const boite = !c ? null : ou === "mj" ? v.querySelector(".jx-mj") : ou === "zone" ? v.querySelector(".jxf-zone") : c.e;
  v.querySelectorAll("[data-cj-boite]").forEach(x => { if (x !== boite) { x.removeAttribute("data-cj-boite"); x.removeAttribute("role"); x.removeAttribute("aria-modal"); x.removeAttribute("aria-label"); } });
  if (boite && !boite.hasAttribute("data-cj-boite")) { boite.setAttribute("data-cj-boite", ""); boite.setAttribute("role", "dialog"); boite.setAttribute("aria-modal", "true"); boite.setAttribute("aria-label", "Le jeu"); boite.addEventListener("scroll", cjDefile, { passive: true }); ["touchstart", "wheel", "pointerdown"].forEach(t => boite.addEventListener(t, () => { CJ.revient = 0; }, { passive: true })); cjRevenir(boite); }
  const f = document.querySelector(".cj-fond"); if (f) f.classList.toggle("cj-vide", !c);
}
/** la carte vient d'être refaite : on revient là où on lisait (son image et ses dernières lignes arrivent un peu après), sauf si le doigt a déjà bougé */
function cjRevenir(boite) {
  const y = CJ.y || 0; if (!y) return; const n = CJ.revient = Date.now() + Math.random();
  [0, 90, 400].forEach((ms, i) => { const f = () => { if (CJ.revient !== n || !boite.isConnected || !CJ.ouvert) return; boite.scrollTop = y; if (i === 2) CJ.revient = 0; }; ms ? setTimeout(f, ms) : f(); });
}
function cjDefile(e) { if (!CJ.revient && CJ.ouvert && e.currentTarget.hasAttribute("data-cj-boite")) CJ.y = e.currentTarget.scrollTop; }
/** toucher une case : la fenêtre du jeu quand il en a une à lui, sinon sa carte en fenêtre ; o.carte = toujours la carte */
function cjOuvrir(k, o) {
  if (!cjActif()) return false; const c = cjCarte(k), ferme = c && c.ou === "zone" && c.e.querySelector(".jxf-avenir");
  if (!(o && o.carte) && c && !ferme && k !== "grand" && k !== "fouille" && !(k === "petit" && typeof semNote === "function" && semNote())) {
    const b = c.e.querySelector("[data-sem-jouer], [data-jx-semap], [data-ph-mois], [data-ph-essai27], [data-jxenq], [data-jxap-enq], [data-jxori]"); if (b) { b.click(); return true; } }
  if (k === "fouille" && c) { const b = c.e.querySelector("[data-jxf-cl]"); if (b) { b.click(); return true; } }   // trésor trouvé : le classement du trésor
  const j = jxJour(), mois = Math.floor(j / 100), g = cjJeux(mois).find(x => x.k === k); if (!g) return false;
  cjFermer(true); CJ.ouvert = k; CJ.y = 0;
  const f = document.createElement("div"); f.className = "cj-fond";
  f.innerHTML = '<div class="cj-voile" data-cj-x></div><div class="cj-panneau"><div class="cj-t"><button type="button" class="cj-ret" data-cj-x>‹ Les jeux</button><span>' + g.jour + (g.jour === 1 ? "er" : "") + " → " + jxDernier(mois) + " " + esc(MOIS_L[mois % 100 - 1]) + '</span><button type="button" class="cj-x" data-cj-x aria-label="Fermer">✕</button></div><p class="cj-att" role="status">⏳ Le jeu arrive…</p></div>';
  f.addEventListener("click", e => { if (e.target.closest("[data-cj-x]")) cjFermer(); });
  document.body.appendChild(f); cjPoser(); f.querySelector(".cj-ret").focus({ preventScroll: true });
  return true;
}
function cjFermer(sansFocus) {
  const k = CJ.ouvert; CJ.ouvert = ""; CJ.y = 0; document.querySelectorAll(".cj-fond").forEach(x => x.remove()); if (!k) return false;
  if (cjVue()) cjPoser();
  if (!sansFocus) { cjMaj(); const b = document.querySelector('#v-trophees .cj-zone [data-cj="' + k + '"]'); if (b) b.focus({ preventScroll: true }); }
  return true;
}
window.fermerCaseJeu = () => cjFermer();
/** depuis ailleurs (« C'est parti ! », « Ça s'ouvre aujourd'hui », le 22) : la page est affichée, on ouvre la case ; false = pas de cases (hors 2027) */
function cjAller(k) { cjMaj(); if (!cjActif()) return false; if (k) return cjOuvrir(k); const z = document.querySelector("#v-trophees .cj-zone"); if (z) z.scrollIntoView({ block: "center", behavior: typeof reduit !== "undefined" && reduit ? "auto" : "smooth" }); return !!z; }

/** v24.91 (Théo, 01/01/2027 : « comme le calendrier de l'Avent, une petite bande en haut du Classement ») : un raccourci d'une ligne vers 🎮 Jeux › Jouer.
 *  À gauche ce qui attend (ou « Les jeux de janvier »), à droite la prochaine ouverture ; point rouge = la même règle que celui de 🎮 Jeux (jxAFaire). */
function cjBande() {
  try {
    const v = document.querySelector("#v-classement"); if (!v) return; let r = v.querySelector(":scope > .cj-bande"); const j = jxJour(), mois = Math.floor(j / 100);
    if (typeof D === "undefined" || !D || !jxActif() || j < 20270101 || j > 20271231 || v.querySelector(".av-rappel") || !v.querySelector(":scope > *:not(.cj-bande):not(.vide)")) { if (r) r.remove(); return; }
    const L = cjJeux(mois), F = jxFouilleDe(mois); if (F && !L.some(g => g.k === "fouille")) L.push({ k: "fouille", ico: "🗝️", nom: "La fouille", ouvre: mois * 100 + F.debut % 100 });
    const A = L.filter(g => j >= g.ouvre && cjEtat(g, j, mois).point), S = L.filter(g => g.ouvre > j).sort((a, b) => a.ouvre - b.ouvre)[0], point = jxAFaire();
    const t = A.length === 1 ? "À jouer : " + A[0].nom : A.length ? A.length + " jeux t'attendent" : "Les jeux " + jxDuMois(mois), s = !A.length && S ? S.ico + " " + cjOuvreTxt(S.ouvre, j) : "";
    const h = '<span class="cjb-i" aria-hidden="true">🎮' + (point ? '<i class="cj-pt"></i>' : "") + "</span><b>" + esc(t) + "</b>" + (s ? "<small>" + esc(s) + "</small>" : "") + '<span class="cjb-f" aria-hidden="true">›</span>';
    if (!r) { const z = v.querySelector(":scope > .afaire"), b = '<button type="button" class="cj-bande"></button>'; if (z) z.insertAdjacentHTML("afterend", b); else v.insertAdjacentHTML("afterbegin", b); r = v.querySelector(":scope > .cj-bande");
      r.addEventListener("click", () => { jxChoisir("jeux"); jxChoisirOnglet("jouer"); allerA("trophees"); try { scrollTo(0, 0); } catch (e) { } }); }
    if (r._h !== h) { r.innerHTML = h; r._h = h; r.setAttribute("aria-label", t + (s ? ", " + s.replace(/^\S+ /, "") : "") + " : aller aux jeux"); }
  } catch (e) { /* jamais bloquant */ }
}
if (typeof window.rendreClassement === "function") { const f0 = window.rendreClassement; window.rendreClassement = function () { const r = f0.apply(this, arguments); cjBande(); return r; }; }

document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("#v-trophees .cj-zone [data-cj]"); if (b) { cjOuvrir(b.dataset.cj); return; }
  if (CJ.ouvert && e.target.closest && e.target.closest("[data-jxf-piste], [data-jx-incap]")) cjFermer(true); }, true);   // on part sur la carte 3D : la fenêtre se ferme d'abord
document.addEventListener("keydown", e => { if (e.key !== "Escape" || !CJ.ouvert) return;
  if (document.querySelector("[role=dialog]:not([data-cj-boite]), .regles, .av-case, .revel, .vb-ov") && [...document.querySelectorAll("[role=dialog]:not([data-cj-boite]), .regles, .av-case, .revel, .vb-ov")].some(x => x.offsetWidth)) return;   // une fenêtre au-dessus : elle d'abord
  e.stopPropagation(); cjFermer(); }, true);
if (typeof window.jxRanger === "function") { const f0 = window.jxRanger; window.jxRanger = function () { const r = f0.apply(this, arguments); cjMaj(); return r; }; }
if (typeof window.jxMajPastille === "function") { const f0 = window.jxMajPastille; window.jxMajPastille = function () { const r = f0.apply(this, arguments); cjMaj(); cjBande(); return r; }; }
if (typeof window.montrerVue === "function") { const f0 = window.montrerVue; window.montrerVue = function () { const r = f0.apply(this, arguments); if (CJ.ouvert) cjMaj(); cjBande(); return r; }; }
/* les cartes se redessinent seules (réponses du serveur) : les cases suivent, avant l'affichage */
(function () { const v = cjVue(); if (!v || typeof MutationObserver === "undefined") return;
  new MutationObserver(l => { if (!v.querySelector(".cj-zone") && !CJ.ouvert) return; if (l.every(m => m.target.closest && m.target.closest(".cj-zone, .jx-stats"))) return; cjMaj(); }).observe(v, { childList: true, subtree: true }); })();
cjMaj();
cjBande();
