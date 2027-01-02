/* ==========================================================================
   🆕 « ÇA S'OUVRE AUJOURD'HUI » (Théo, 15/12/2026, 17 h : « oui vas-y » ; docs/jeu/A_FAIRE.md n° 19)
   En 2027, les jeux du mois s'ouvrent à des jours différents : 🎮 le grand jeu le 1er (il a sa fenêtre, js/26-file-du-1er.js) ;
   🗝️ la fouille et 📸 le concours photo le 8 (photo : janvier → novembre) ; 🔎 l'enquête le 12 ; 🎲 le petit jeu le 16 (février : le 14) (fouille de
   décembre 2027 : le 5) ; 🧭 la course d'orientation le 16 aussi (février : le 14). Rien ne signalait ces ouvertures.
   · Une PETITE BANNIÈRE en haut de l'appli (comme celle des titres, .titres-bd), qui ne bloque rien :
       « 🆕 Ça s'ouvre aujourd'hui · 🗝️ la fouille et 🧭 la course d'orientation de janvier » le jour même ;
       « 🆕 Ouvert depuis le 16 · … » les jours suivants, tant que la personne ne l'a ni touchée ni fermée (seule la DERNIÈRE ouverture du mois).
     Un toucher → 🎮 Jeux › Jouer ; ✕ = fermer. Une fois touchée ou fermée, elle ne revient plus (ni sur un autre appareil : mémoire 🧠,
     clé « versus.ouvreVu.<aaaamm> » = le dernier jour vu, le plus grand gagne). Elle attend la fin de la file du 1er (f1Apres) et
     qu'aucune fenêtre ne soit ouverte.
   · La PASTILLE ROUGE de 🎮 Jeux (jxAFaire, js/18-jeux.js) reste allumée tant qu'un jeu ouvert ce mois-ci (photo, fouille, enquête,
     orientation) n'a jamais été ouvert : toucher son bouton sur sa carte de 🎮 Jouer suffit (clé « versus.ouvertsVus.<aaaamm> », liste).
     Le petit jeu a déjà sa propre pastille (pas encore joué).
   · Rien avant sa date : jamais avant le 1/1/2027 (joueurs), seulement les jeux qui existent ce mois-là (pas de photo en décembre 2027,
     orientation) ; la fouille seulement si le serveur la dit ouverte (TRESORS.prochain ≠ ce mois-ci).
   · Admin : en date simulée (vue joueur) la bannière et la pastille marchent comme pour un joueur, avec une mémoire de session (rien
     n'est noté pour de vrai) ; en « Tout afficher », l'aperçu des jeux de 2027 a « 🆕 La bannière » (exemple, rien n'est noté).
   Jamais un montant. Test : outils-tests/touvre-auj.js
   ========================================================================== */
"use strict";
const OA_DEBUT = 20270101;
const OA = { sim: {}, essais: 0, attente: 0, minu: 0 };
/** la mémoire : pour de vrai (stock, voyage par la mémoire 🧠), ou de session en simulation (rien n'est noté) */
function oaGet(k) { try { return typeof simulation === "function" && simulation() ? (k in OA.sim ? OA.sim[k] : null) : stock.get(k); } catch (e) { return null; } }
function oaSet(k, v) { try { if (typeof simulation === "function" && simulation()) OA.sim[k] = String(v); else stock.set(k, v); } catch (e) { /* jamais bloquant */ } }
function oaVuJour(m) { return +oaGet("versus.ouvreVu." + m) || 0; }
function oaOuverts(m) { try { const l = JSON.parse(oaGet("versus.ouvertsVus." + m) || "[]"); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
/** un jeu du mois a été ouvert une fois (bouton de sa carte) : la pastille s'éteint pour lui */
function oaNoterOuvert(m, id) {
  if (!m || !id) return; const l = oaOuverts(m); if (l.includes(id)) return;
  oaSet("versus.ouvertsVus." + m, JSON.stringify(l.concat(id)));
  try { if (typeof jxMajPastille === "function") jxMajPastille(); } catch (e) { }
}
/** la bannière est-elle permise ? (2027, 🎮 Jeux ouvert ; pas pendant « Tout afficher » : l'aperçu a son bouton) */
function oaActif() {
  try { if (typeof D === "undefined" || !D || typeof jxActif !== "function" || !jxActif()) return false;
    if (typeof apercuSaison === "function" && apercuSaison()) return false;
    return jxJour() >= OA_DEBUT; } catch (e) { return false; }
}
/** les ouvertures du mois m (aaaamm), par jour : [{ jour, items: [{ id, ico, lib, fin }] }] ; fin = dernier jour (aaaammjj) où il est ouvert */
function oaOuvertures(m) {
  if (!(m >= 202701 && m <= 202712)) return [];
  const J = {}, dern = m * 100 + jxDernier(m), add = (j, id, ico, lib) => (J[j] = J[j] || []).push({ id, ico, lib, fin: dern });
  try { if (typeof SEM_JEUX !== "undefined" && SEM_JEUX[m] && typeof semDef === "function" && semDef(SEM_JEUX[m])) add(semJour1(m), "petit", "🎲", "le petit jeu"); } catch (e) { }
  try { if (typeof photoMoisOuvert === "function" && photoMoisOuvert(m)) add(PH_2027.jour, "photo", "📸", "le concours photo"); } catch (e) { }
  const F = jxFouilleDe(m); if (F) add(F.debut % 100, "fouille", "🗝️", "la fouille");
  if (typeof enqCarte2027 === "function") add(ENQ_JOUR, "enquete", "🔎", "l'enquête");
  try { if (typeof ori27Def === "function" && ori27Def(m)) add(ori27Jour(m), "ori", "🧭", "la course d'orientation"); } catch (e) { }
  return Object.keys(J).map(Number).sort((a, b) => a - b).map(j => ({ jour: j, items: J[j] }));
}
/** la fouille du mois m est-elle ouverte selon le serveur ? true / false / null (pas encore de réponse) */
function oaFouilleServeur(m) {
  try {
    if (simulation()) return true;   // vue joueur simulée : le calendrier seul (comme la carte de 🎮 Jouer)
    if (typeof tresorsOuverts !== "function" || !tresorsOuverts()) return false;
    if (typeof TRESORS === "undefined" || !TRESORS) return typeof chargerTresors === "function" && chargerTresors.essai ? false : null;
    const p = TRESORS.prochain; return !(p && Number(p.saison) * 100 + Number(p.mois) === m);
  } catch (e) { return false; }
}
/** déjà fait selon le serveur (alors la pastille ne réclame rien) */
function oaDejaFait(m, id) {
  try {
    if (simulation()) return false;
    if (id === "enquete") { const v = typeof enqDe === "function" ? enqDe(m) : null; return !!(v && v.moi); }
    if (id === "ori") { const v = typeof ori27Vue === "function" ? ori27Vue(m) : null; return !!(v && v.moi && (v.moi.parti || v.moi.fini)); }
    if (id === "photo") { const P = typeof photoConnu === "function" ? photoConnu() : null; return !!(P && P.mois === m && (P.moi || P.aVote)); }
    if (id === "fouille") { const t = TRESORS && Array.isArray(TRESORS.l) ? TRESORS.l.find(x => Number(x.saison) * 100 + Number(x.mois) === m) : null; return !!(t && (TRESORS.trouves || []).includes(t.circuit)); }
  } catch (e) { }
  return false;
}
/** ce qui est ouvert aujourd'hui (jour j) dans le mois : les items, fouille filtrée par le serveur ; null si on attend encore le serveur */
function oaItemsDe(o, m) {
  const l = [];
  for (const it of o.items) {
    if (it.id === "fouille") { const s = oaFouilleServeur(m); if (s === null) return null; if (!s) continue; }
    l.push(it);
  }
  return l;
}
/** la bannière à montrer : { m, jour, items, auj } ; null = rien ; "attendre" = la réponse du serveur sur la fouille n'est pas encore là */
function oaAVoir() {
  if (!oaActif()) return null;
  const j = jxJour(), m = Math.floor(j / 100), d = j % 100;
  const L = oaOuvertures(m).filter(o => o.jour <= d); if (!L.length) return null;
  const o = L[L.length - 1]; if (o.jour <= oaVuJour(m) || d - o.jour > 2) return null;   // v24.03 (check-up 17/12/2026) : « Ouvert depuis le … » 3 jours au plus
  const items = oaItemsDe(o, m); if (items === null) return "attendre";
  if (!items.some(x => x.id !== "petit")) return null;   // rien de neuf à part le petit jeu (il a sa carte et sa pastille)
  const ouv = oaOuverts(m); if (items.every(x => x.id === "petit" || ouv.includes(x.id) || oaDejaFait(m, x.id))) return null;   // déjà tout ouvert ailleurs
  return { m, jour: o.jour, items, auj: o.jour === d };
}
/** « 🗝️ la fouille et 🔎 l'enquête de janvier » */
function oaPhrase(items, m) {
  const l = items.map(x => x.ico + " " + x.lib), t = l.length < 2 ? l[0] : l.slice(0, -1).join(", ") + " et " + l[l.length - 1];
  return t + " " + jxDuMois(m);
}
/** un jeu du mois (photo, fouille, enquete, ori) attend-il le joueur ? (ouvert, jamais touché, pas déjà fait) : aussi le point rouge de sa case (js/47-cases-jeux.js) */
function oaItemAFaire(m, id) {
  try { if (!oaActif() || oaOuverts(m).includes(id)) return false; const j = jxJour(), o = oaOuvertures(m).find(x => x.jour <= j % 100 && x.items.some(y => y.id === id)); if (!o || j > o.items[0].fin) return false;
    return !(id === "fouille" && oaFouilleServeur(m) !== true) && !oaDejaFait(m, id); } catch (e) { return false; }
}
/** pastille rouge : un jeu ouvert ce mois-ci, jamais ouvert (et pas déjà fait) */
function oaAFaire() {
  try {
    if (!oaActif()) return false;
    const j = jxJour(), m = Math.floor(j / 100), d = j % 100, ouv = oaOuverts(m);
    for (const o of oaOuvertures(m)) { if (o.jour > d) continue;
      for (const it of o.items) { if (it.id === "petit" || j > it.fin || ouv.includes(it.id)) continue;
        if (it.id === "fouille" && oaFouilleServeur(m) !== true) continue;
        if (!oaDejaFait(m, it.id)) return true; } }
  } catch (e) { }
  return false;
}
/** la bannière (vraie, ou o.apercu : exemple de l'admin, rien n'est noté) */
function oaOuvrir(c, o) {
  o = o || {};
  document.querySelectorAll(".ouvre-bd").forEach(x => x.remove());
  const tete = c.auj ? "Ça s'ouvre aujourd'hui" : "Ouvert depuis le " + (c.jour === 1 ? "1er" : c.jour), phr = oaPhrase(c.items, c.m);
  const bd = document.createElement("div"); bd.className = "ouvre-bd"; bd.setAttribute("role", "status");
  bd.innerHTML = (o.apercu ? '<small class="ob-ap">👁️ Aperçu admin · rien n\'est noté</small>' : "") +
    '<button type="button" class="ob-go" aria-label="' + esc(tete + " : " + phr.replace(/ /g, " ") + ". Aller à 🎮 Jeux, Jouer") + '"><span class="ob-ico" aria-hidden="true">🆕</span>' +
    '<span class="ob-t"><b>' + esc(tete) + "</b><small>" + esc(phr) + '</small></span><span class="ob-fl" aria-hidden="true">›</span></button>' +
    '<button class="ob-x" type="button" aria-label="Fermer">✕</button>';
  const main = document.querySelector("main"); if (main && main.parentNode) main.parentNode.insertBefore(bd, main); else document.body.appendChild(bd);
  const vu = () => { if (!o.apercu && c.jour > oaVuJour(c.m)) oaSet("versus.ouvreVu." + c.m, String(c.jour)); bd.remove(); };
  bd.querySelector(".ob-x").addEventListener("click", e => { e.stopPropagation(); vu(); });
  bd.querySelector(".ob-go").addEventListener("click", () => { vu(); oaAllerJouer(c); });
  return bd;
}
/** 🎮 Jeux › Jouer, la carte du premier jeu annoncé à l'écran */
function oaAllerJouer(c) {
  try { if (typeof jxChoisir === "function") jxChoisir("jeux"); if (typeof jxChoisirOnglet === "function") jxChoisirOnglet("jouer");
    if (typeof vueActive === "function" && vueActive() !== "trophees") allerA("trophees"); else rendreTrophees(); } catch (e) { }
  const sel = { photo: ".ph-jxf", fouille: ".jxf-zone .jxf:not(.ph-jxf):not(.ori27-c):not(.jxf-grand)", enquete: ".jxf-zone .jxf", ori: ".ori27-c" };
  setTimeout(() => { try { if (typeof cjAller === "function") { const n = c ? c.items.filter(x => x.id !== "petit") : []; if (cjAller(c && c.items.length === 1 && n.length ? n[0].id : "")) return; }   // v24.78 : un seul jeu annoncé → sa case s'ouvre ; plusieurs → les cases
    const it = c && c.items.find(x => sel[x.id]); let e = null;
    if (it && it.id === "enquete") e = [...document.querySelectorAll("#v-trophees .jxf-zone .jxf")].find(x => /L'enquête/.test(x.getAttribute("aria-label") || ""));
    else if (it) e = document.querySelector("#v-trophees " + sel[it.id]);
    if (!e) e = document.querySelector("#v-trophees .jx-tabs");
    if (e) e.scrollIntoView({ block: "center", behavior: typeof reduit !== "undefined" && reduit ? "auto" : "smooth" }); } catch (e) { } }, 250);
}
/** à l'ouverture de l'appli (après les données) : la bannière, une fois, quand la voie est libre */
function oaAnnoncer() {
  clearTimeout(OA.minu); OA.minu = 0;
  try {
    if (typeof f1Apres === "function" && f1Apres(oaAnnoncer)) return;   // 📬 après la file du 1er
    if (document.querySelector(".ouvre-bd")) return;
    const c = oaAVoir(); if (!c) return;
    if (c === "attendre") { if (OA.attente++ < 8) OA.minu = setTimeout(oaAnnoncer, 1500); else { OA.attente = 0; } return; }
    const occupe = (typeof f1Occupe === "function" && f1Occupe()) || (typeof f1Fenetres === "function" && f1Fenetres().length) || (typeof ereEnCours === "function" && ereEnCours());
    if (occupe) { if (OA.essais++ < 60) OA.minu = setTimeout(oaAnnoncer, 2000); return; }
    oaOuvrir(c);
    try { if (typeof jxMajPastille === "function") jxMajPastille(); } catch (e) { }
  } catch (e) { /* jamais bloquant */ }
}
/** 🛠️ « Tout afficher » : l'exemple de la bannière du mois, ouverture par ouverture (rien n'est noté) */
let OA_APERCU = 0;
function oaApercu(m) {
  if (typeof apercuAutorise === "function" && !apercuAutorise()) return null;
  const L = oaOuvertures(m).filter(o => o.items.some(x => x.id !== "petit")); if (!L.length) return null;
  const o = L[OA_APERCU++ % L.length];
  return oaOuvrir({ m, jour: o.jour, items: o.items, auj: true }, { apercu: true });
}
/* un jeu du mois ouvert depuis sa carte de 🎮 Jouer : noté (avant que la carte ne réagisse) */
document.addEventListener("click", e => {
  try {
    const b = e.target.closest && e.target.closest("#v-trophees [data-ph-mois], #v-trophees [data-ph-apercu27], #v-trophees [data-jxenq], #v-trophees [data-jxori], #v-trophees [data-jxf-piste]"); if (!b) return;
    if (b.closest(".jxf-ap") || (typeof apercuSaison === "function" && apercuSaison())) return;   // l'aperçu « Tout afficher » : rien n'est noté
    const m = Math.floor(jxJour() / 100), d = b.dataset;
    const id = d.phMois !== undefined || d.phApercu27 !== undefined ? "photo" : d.jxenq !== undefined ? "enquete" : d.jxori !== undefined ? "ori" : "fouille";
    if ((d.jxenq !== undefined && +d.jxenq !== m) || (d.jxori !== undefined && +d.jxori !== m)) return;
    oaNoterOuvert(m, id);
  } catch (x) { /* jamais bloquant */ }
}, true);
