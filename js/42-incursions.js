/* Versus · 🌀 les incursions de la 4e semaine (grands jeux 2027, idée validée par Théo le 16/12/2026).
   Du 22 à 0 h jusqu'à la fin du mois (heure de Paris), un univers voisin fait irruption dans le grand jeu du mois : un DÉCOR seulement.
   Jamais de collision, jamais d'effet sur le score, la difficulté, la graine, le moteur, les records ni le serveur (les records de la
   4e semaine restent comparables à ceux du reste du mois ; aucun moteur copié au serveur ne change).
   Ce fichier ne contient AUCUN contenu d'un mois (ni phrase, ni dessin) : seulement les dates, le chargement et l'écran d'accueil.
   Le contenu de chaque mois (la phrase et le dessin) est dans js/incursions/<aaaamm>.js, chargé SEULEMENT quand l'incursion est là
   (rien avant le 22 pour un joueur : ni texte, ni image, ni fichier). L'admin la voit en avance dans Réglages › Aperçus › Grands jeux
   (interrupteur « 🌀 Incursion », mode admin seulement) ou avec une date simulée.
   Chaque grand jeu appelle incursionDe(aaaamm) dans son dessin (null = rien à dessiner) et incAccueil(carte, aaaamm) sur son écran d'entrée.
   Le dessin d'un mois : INCURSIONS[aaaamm] = { phrase, dessiner(g, J, …) } ; il dessine le décor fixe une seule fois (toile hors écran)
   et ne touche jamais à l'état du jeu ni à Math.random. Test : outils-tests/tincursions.js */
"use strict";
/** les 11 grands jeux de 2027 (décembre : les Failles, pas d'incursion) */
const INC_MOIS = { 202701: "ver", 202702: "hibou", 202703: "croquet", 202704: "anneau", 202705: "montagnes", 202706: "croiseur", 202707: "coupdefeu", 202708: "fuite", 202709: "traversee", 202710: "chocolaterie", 202711: "grappin" };
const INC_JOUR = 22;   // la 4e semaine commence le 22 à 0 h (Paris)
const INC_REGLE = "🌀 Une faille s'est ouverte jusqu'à la fin du mois (décor seulement, ton score n'est pas touché).";
window.INCURSIONS = window.INCURSIONS || {};
const INC_PARIS = (() => { try { return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }); } catch (e) { return null; } })();
/** aujourd'hui à Paris (aaaammjj) ; ms = un autre instant. L'heure du serveur si elle est connue (écart du petit jeu), comme les ouvertures du mois */
function incParis(ms) {
  const t = new Date(ms === undefined ? Date.now() + (typeof SEM_DECAL === "number" ? SEM_DECAL : 0) : ms);
  try { const p = {}; INC_PARIS.formatToParts(t).forEach(x => { p[x.type] = x.value; }); const j = +p.year * 10000 + +p.month * 100 + +p.day; if (j > 0) return j; } catch (e) { /* plus bas */ }
  return t.getFullYear() * 10000 + (t.getMonth() + 1) * 100 + t.getDate();
}
/** vrai du 22 à 0 h (Paris) jusqu'à la fin du mois aaaamm, pour un des 11 grands jeux de 2027 */
function incursionActive(aaaamm, ms) { const m = Number(aaaamm); if (!INC_MOIS[m]) return false; const j = incParis(ms); return Math.floor(j / 100) === m && j % 100 >= INC_JOUR; }
/** l'interrupteur de l'admin (aperçu, mode admin allumé) : la voir en avance ; jamais chez un joueur */
function incApercu() { try { return typeof apercuAutorise === "function" && apercuAutorise() && sessionStorage.getItem("versus.incAp") === "1"; } catch (e) { return false; } }
function incBasculer() { try { if (!(typeof apercuAutorise === "function" && apercuAutorise())) return false; const on = sessionStorage.getItem("versus.incAp") !== "1"; if (on) sessionStorage.setItem("versus.incAp", "1"); else sessionStorage.removeItem("versus.incAp"); INC_VU.t = 0; return on; } catch (e) { return false; } }
/** le bouton de l'aperçu des grands jeux (admin) */
function incBoutonApercu() { if (!(typeof apercuAutorise === "function" && apercuAutorise())) return ""; const on = incApercu();
  return '<button type="button" class="btn ghost gj-inc" data-gj-inc aria-pressed="' + on + '">🌀 Incursion (du 22 à la fin du mois) : ' + (on ? "<b>montrée</b>" : "selon la date") + "</button>"; }
/** 🛠️ l'aperçu : « 🌀 Le message du 22 » (exemple du message d'ouverture, rien n'est noté) */
function incBoutonMessage() { if (!(typeof apercuAutorise === "function" && apercuAutorise())) return ""; return '<button type="button" class="btn ghost gj-inc" data-inc-msg>🌀 Le message du 22 (exemple)</button>'; }
/** 🛠️ (Théo, 16/12/2026 : « je peux pas voir l'incursion malgré la petite annonce ») : en simulation (date simulée, vue joueur), le grand jeu ne se lance
    pas (sa partie vient du serveur, jamais appelé en simulation). « 🌀 Voir le décor » : retour au réel, puis l'aperçu admin du mois s'ouvre seul,
    incursion montrée (rien n'est envoyé ni compté). Admin seulement (rôle donné par le serveur). */
function incVoirApercu(m) {
  m = Number(m); if (!INC_MOIS[m] || !(typeof roleAdminServeur === "function" && roleAdminServeur()) && !(typeof vraiJoueurActif === "function" && vraiJoueurActif())) return;
  try { sessionStorage.setItem("versus.incAp", "1"); sessionStorage.setItem("versus.incOuvrir", String(m)); } catch (e) { return; }
  if (typeof vraiJoueurActif === "function" && vraiJoueurActif() && typeof revenirAdmin === "function") { revenirAdmin(); return; }
  try { stock.del("versus.vueJoueur"); stock.del("versus.dateSim"); stock.set("versus.apercuSaison", "0"); sessionStorage.setItem("versus.adminOn", "1"); } catch (e) { return; }
  location.reload();
}
/** au retour (bloc admin dessiné) : l'aperçu du mois demandé, une seule fois */
function incOuvrirApres() {
  let m = 0; try { m = Number(sessionStorage.getItem("versus.incOuvrir")); if (m) sessionStorage.removeItem("versus.incOuvrir"); } catch (e) { return; }
  if (m && INC_MOIS[m] && typeof apercuMJ === "function" && typeof apercuAutorise === "function" && apercuAutorise() && !(typeof simulation === "function" && simulation())) setTimeout(() => apercuMJ(m), 300);
}
/** visible maintenant ? (gardé 2 s : le dessin le demande à chaque image) */
const INC_VU = { t: 0, v: {} };
function incursionVisible(aaaamm) {
  const m = Number(aaaamm), now = Date.now();
  if (now - INC_VU.t > 2000 || now < INC_VU.t) { INC_VU.t = now; INC_VU.v = {}; }
  if (!(m in INC_VU.v)) INC_VU.v[m] = !!INC_MOIS[m] && (incursionActive(m) || incApercu());
  return INC_VU.v[m];
}
/* le contenu du mois, chargé à la demande (une fois), seulement quand l'incursion est là */
const INC_ATTENTE = {}, INC_CHARGE = {};
function incCharger(m, apres) {
  try { if (window.INCURSIONS[m]) { if (apres) apres(window.INCURSIONS[m]); return; }
    if (!incursionVisible(m)) return;
    (INC_ATTENTE[m] = INC_ATTENTE[m] || []); if (apres) INC_ATTENTE[m].push(apres); if (INC_CHARGE[m]) return; INC_CHARGE[m] = true;
    const s = document.createElement("script"); s.src = "js/incursions/" + m + ".js?v=" + encodeURIComponent((self.VERSUS_VERSION || {}).app || "");
    s.onload = () => { (INC_ATTENTE[m] || []).splice(0).forEach(f => { try { if (window.INCURSIONS[m]) f(window.INCURSIONS[m]); } catch (e) { /* jamais bloquant */ } }); };
    s.onerror = () => { INC_CHARGE[m] = false; (INC_ATTENTE[m] || []).length = 0; };   // un décor qui ne vient pas : le jeu continue sans lui
    document.head.appendChild(s);
  } catch (e) { /* jamais bloquant */ }
}
/** pour le dessin : le décor du mois s'il est là (null sinon : rien à dessiner) */
function incursionDe(aaaamm) { const m = Number(aaaamm); if (!incursionVisible(m)) return null; const I = window.INCURSIONS[m]; if (I) return I; incCharger(m); return null; }
/** l'écran d'entrée du jeu : « 🌀 Une faille s'est ouverte : … » sous le titre (rien sinon) ; apres : redessiner l'image fixe de l'accueil une fois le décor arrivé */
function incAccueil(el, aaaamm, apres) {
  try { if (!el) return; const m = Number(aaaamm), vieux = el.querySelector(".inc-accueil");
    if (!incursionVisible(m)) { if (vieux) vieux.remove(); return; }
    incStyle();
    incCharger(m, I => { if (!el.isConnected && !el.parentNode) return; if (el.querySelector(".inc-accueil")) return;
      const d = document.createElement("div"); d.className = "inc-accueil"; d.setAttribute("role", "note");
      d.innerHTML = '<span class="inc-a-ico" aria-hidden="true">🌀</span><span><b>Une faille s\'est ouverte</b> : ' + incEsc(I.phrase || "") + '<small>Décor seulement : ton score n\'est pas touché.</small></span>';
      const titre = el.querySelector("[class$='-titre'], [class$='-k'], h2, h3") || el.querySelector("b");
      const ou = titre && titre.parentNode && el.contains(titre) ? titre : null;
      if (ou) ou.insertAdjacentElement("afterend", d); else el.insertAdjacentElement("afterbegin", d);
      if (apres) apres(); });
  } catch (e) { /* jamais bloquant */ }
}
/** la ligne des règles du mois (carte du grand jeu, « La règle du grand jeu ») : seulement à partir du 22 */
function incLigneRegle(aaaamm) { if (!incursionVisible(aaaamm)) return ""; incStyle(); return '<p class="inc-regle">' + incEsc(INC_REGLE) + "</p>"; }
function incEsc(s) { return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]); }
/** le style (posé une fois, seulement quand une incursion est là) : lisible sur toutes les cartes (claires ou sombres), sans flou ni animation */
function incStyle() {
  if (document.getElementById("inc-style")) return; const s = document.createElement("style"); s.id = "inc-style";
  s.textContent = ".inc-accueil.inc-accueil{display:flex!important;flex-direction:row!important;gap:8px;align-items:flex-start;text-align:left;margin:8px 0 4px;padding:9px 11px;border-radius:12px;" +
    "background:linear-gradient(135deg,#2A1046,#123A4A);border:1.5px solid #B58CFF;color:#F4ECFF;font:600 14px/1.35 Nunito,system-ui,sans-serif;box-shadow:0 0 0 3px rgba(181,140,255,.18)}" +
    ".inc-accueil.inc-accueil b{color:#E6D3FF!important;font:inherit;font-weight:800}.inc-accueil.inc-accueil small{display:block!important;margin:3px 0 0!important;font:600 13px/1.3 Nunito,system-ui,sans-serif!important;color:#CFE9F2!important;opacity:1!important}.inc-accueil.inc-accueil span{color:#F4ECFF!important}.inc-a-ico{font-size:20px;line-height:1}" +
    ".inc-regle{margin:6px 0;padding:7px 10px;border-radius:10px;border:1px solid rgba(150,110,230,.55);background:rgba(120,80,200,.12);font-size:13.5px;font-weight:600}" +
    ".gj-inc{display:block;margin:0 auto 8px;font-size:14px}.gj-inc[aria-pressed=true]{border-color:#B58CFF;background:rgba(150,110,230,.18)}" +
    /* 🌀 le message du 22 : en haut, au-dessus du contenu (jamais en bas : barre et bouton +) ; mêmes couleurs que la phrase de l'écran d'entrée (clair et sombre) */
    ".inc-notif{position:fixed;z-index:66;top:calc(env(safe-area-inset-top,0px) + 8px);left:50%;transform:translateX(-50%);width:min(480px,calc(100% - 20px));box-sizing:border-box;display:flex;align-items:stretch;gap:4px;" +
    "padding:4px 4px 4px 2px;border-radius:14px;background:linear-gradient(135deg,#2A1046,#123A4A);border:1.5px solid #B58CFF;color:#F4ECFF;box-shadow:0 6px 18px rgba(20,6,40,.35)}" +
    ".inc-notif .in-go{flex:1;min-width:0;min-height:44px;display:flex;align-items:center;gap:9px;border:0;background:none;color:inherit;padding:6px 4px 6px 10px;margin:0;font:inherit;text-align:left;cursor:pointer;border-radius:11px}" +
    ".inc-notif .in-ico{flex:none;font-size:24px;line-height:1}.inc-notif .in-t{display:grid;gap:3px;min-width:0}" +
    ".inc-notif .in-p{font:700 14.5px/1.32 Nunito,system-ui,sans-serif;color:#F4ECFF}.inc-notif small{font:700 12.5px/1.25 Nunito,system-ui,sans-serif;color:#CFE9F2}" +
    ".inc-notif .in-x{flex:none;align-self:flex-start;width:40px;height:40px;border:0;border-radius:50%;background:rgba(255,255,255,.12);color:#F4ECFF;font-size:14px;line-height:40px;padding:0;cursor:pointer}" +
    ".inc-notif .in-go:focus-visible,.inc-notif .in-x:focus-visible{outline:2px solid #E6D3FF;outline-offset:1px}" +
    ".inc-puce{display:inline-block;margin-left:2px;font-size:1.05em;line-height:1;vertical-align:-1px}" +
    "@media (prefers-reduced-motion:no-preference){.inc-notif{animation:incVient .38s cubic-bezier(.2,.9,.3,1.2) both}.inc-notif.in-part{animation:incPart .26s ease-in both}" +
    ".inc-puce{animation:incClin 2.4s ease-in-out infinite}}" +
    "@keyframes incVient{from{opacity:0;transform:translate(-50%,-120%)}to{opacity:1;transform:translate(-50%,0)}}@keyframes incPart{to{opacity:0;transform:translate(-50%,-120%)}}" +
    "@keyframes incClin{0%,100%{opacity:1}50%{opacity:.35}}";
  document.head.appendChild(s);
}
/* ---------- petits outils pour les dessins des mois (js/incursions/*.js) ---------- */
/** une toile hors écran dessinée une fois à l'échelle k (puis seulement recopiée) */
function incToile(w, h, k, f) { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); const x = c.getContext("2d"); x.setTransform(k, 0, 0, k, 0, 0); f(x); return c; }
/** un dessin gardé par jeu (J.incSp), refait seulement si l'échelle change vraiment (arrondie : quand le jeu baisse un peu sa définition
    pour rester fluide, le décor n'est pas redessiné) */
function incSprite(J, cle, k, f) { const q = Math.max(1, Math.min(4, Math.round(k || 1))), S = J.incSp || (J.incSp = {}); if (S.k !== q) { for (const c in S) delete S[c]; S.k = q; } return S[cle] || (S[cle] = f(q)); }
/* ---------- 🌀 LE MESSAGE DU 22 (Théo, 16/12/2026 : « Oui tout ») ----------
   · Le 22 (et tant que l'incursion est là), à la première ouverture : un petit message glisse en haut, avec une phrase propre à l'univers
     (INCURSIONS[m].notif, dans le fichier du mois : rien avant le 22) : « Une faille s'est ouverte … : ce qu'on y voit ! » (Théo, 17/12/2026 : clair du
     premier coup d'œil, sans nommer l'univers voisin). Un toucher → 🎮 Jeux › Jouer,
     sur le grand jeu du mois ; il part seul après ~6 s. Une fois par mois et par joueur, sur tous ses appareils : « versus.incVu » (liste des
     aaaamm, mémoire 🧠, type « vu » : deux listes se réunissent). Il passe après la file du 1er et attend qu'aucune fenêtre ne soit ouverte.
   · Un petit 🌀 qui clignote doucement sur la carte du grand jeu du mois (incPuce, js/9-minijeux.js coqueMJ et la carte simulée de js/18-jeux.js),
     jusqu'à la première partie lancée après le 22 (bouton de départ du jeu) : « versus.incJoueVus » (liste des aaaamm, mémoire 🧠).
   · Admin : en date simulée ou avec l'interrupteur « 🌀 Incursion », la même chose, avec une mémoire de session (rien n'est noté pour de vrai) ;
     l'aperçu des grands jeux a « 🌀 Le message du 22 » (exemple, rien n'est noté). Jamais un score, jamais le serveur.
   Test : outils-tests/tincursions-notif.js */
const INC_GO = { 202701: "ver", 202702: "hib", 202703: "cq", 202704: "an", 202705: "mt", 202706: "cr", 202707: "cf", 202708: "fu", 202709: "tr", 202710: "cho", 202711: "grp" };
const INC_OV = Object.values(INC_GO).map(x => "." + x + "-ov").join(", "), INC_GO_SEL = Object.values(INC_GO).map(x => "." + x + "-go").join(", ");
const INC_N = { sim: {}, essais: 0, minu: 0, fait: {}, fin: 0 };
/** noté pour de vrai seulement quand l'incursion est vraiment là pour ce joueur (pas en simulation, pas l'aperçu de l'admin avant l'heure) */
function incPourDeVrai(m) { try { return incursionActive(m) && !(typeof simulation === "function" && simulation()); } catch (e) { return false; } }
function incListe(k, m) { let v = null; try { v = incPourDeVrai(m) ? stock.get(k) : INC_N.sim[k]; } catch (e) { v = null; }
  try { const l = JSON.parse(v || "[]"); return Array.isArray(l) ? l.map(Number) : []; } catch (e) { return []; } }
function incNoter(k, m) { const l = incListe(k, m); if (l.includes(m)) return; const v = JSON.stringify(l.concat(m).slice(-24));
  try { if (incPourDeVrai(m)) stock.set(k, v); else INC_N.sim[k] = v; } catch (e) { /* jamais bloquant */ } }
function incJoue(m) { return incListe("versus.incJoueVus", Number(m)).includes(Number(m)); }
/** le 🌀 de la carte du grand jeu : tant qu'aucune partie n'a été lancée depuis le 22 */
function incPuce(aaaamm) {
  const m = Number(aaaamm); if (!INC_GO[m] || !incursionVisible(m) || incJoue(m)) return "";
  incStyle(); return ' <span class="inc-puce" data-inc-puce="' + m + '" role="img" aria-label="(du nouveau cette semaine)">🌀</span>';
}
/** une partie lancée (bouton de départ du grand jeu) pendant l'incursion : le 🌀 s'éteint */
document.addEventListener("click", e => {
  try { const b = e.target.closest && e.target.closest(INC_GO_SEL); if (!b) return;
    const c = [...b.classList].find(x => /-go$/.test(x)), m = +Object.keys(INC_GO).find(k => INC_GO[k] + "-go" === c);
    if (!m || !incursionVisible(m) || incJoue(m)) return;
    incNoter("versus.incJoueVus", m); document.querySelectorAll('.inc-puce[data-inc-puce="' + m + '"]').forEach(x => x.remove());
  } catch (x) { /* jamais bloquant */ }
}, true);
/** le mois dont le message est à montrer (0 = rien) */
function incAVoir() {
  const m = Math.floor(incParis() / 100);
  if (!INC_GO[m] || !incursionVisible(m) || INC_N.fait[m] || incListe("versus.incVu", m).includes(m)) return 0;
  return m;
}
function incOccupe() {
  try { return document.visibilityState === "hidden" || (typeof f1Occupe === "function" && f1Occupe()) || (typeof f1Fenetres === "function" && f1Fenetres().length > 0) ||
    (typeof ereEnCours === "function" && ereEnCours()) || !!document.querySelector(INC_OV + ", .regles, .gp-plein"); } catch (e) { return false; }
}
/** à l'ouverture de l'appli (après les données, après les autres annonces) et au retour dans l'appli */
function incAnnoncer() {
  clearTimeout(INC_N.minu); INC_N.minu = 0;
  try {
    if (typeof D === "undefined" || !D || (typeof jxActif === "function" && !jxActif())) return;
    const m = incAVoir(); if (!m || document.querySelector(".inc-notif")) return;
    if (typeof f1Apres === "function" && f1Apres(incAnnoncer)) return;   // 📬 après la file du 1er
    if (incOccupe()) { if (INC_N.essais++ < 90) INC_N.minu = setTimeout(incAnnoncer, 2000); return; }
    incCharger(m, I => {
      if (!I || !I.notif || INC_N.fait[m] || document.querySelector(".inc-notif") || incListe("versus.incVu", m).includes(m)) return;
      if (incOccupe()) { INC_N.minu = setTimeout(incAnnoncer, 2000); return; }
      INC_N.fait[m] = true; incNoter("versus.incVu", m); incMessage(m, I.notif);
    });
  } catch (e) { /* jamais bloquant */ }
}
/** le message (vrai, ou o.apercu : l'exemple de l'admin, rien n'est noté) */
function incMessage(m, phrase, o) {
  o = o || {}; incStyle();
  document.querySelectorAll(".inc-notif").forEach(x => x.remove()); clearTimeout(INC_N.fin);
  const du = typeof jxDuMois === "function" ? jxDuMois(m) : "du mois";
  const n = document.createElement("div"); n.className = "inc-notif"; n.setAttribute("role", "status"); n.setAttribute("aria-live", "polite");
  n.innerHTML = '<button type="button" class="in-go" aria-label="' + incEsc(phrase + " Aller au grand jeu " + du) + '"><span class="in-ico" aria-hidden="true">🌀</span>' +
    '<span class="in-t"><span class="in-p">' + incEsc(phrase) + "</span><small>" + (o.apercu ? "👁️ Aperçu admin · rien n'est noté" : "🎮 Va voir le grand jeu ›") + "</small></span></button>" +
    '<button type="button" class="in-x" aria-label="Fermer">✕</button>';
  document.body.appendChild(n);
  const fermer = () => { clearTimeout(INC_N.fin); n.classList.add("in-part"); setTimeout(() => n.remove(), typeof reduit !== "undefined" && reduit ? 0 : 260); };
  n.querySelector(".in-x").addEventListener("click", e => { e.stopPropagation(); fermer(); });
  n.querySelector(".in-go").addEventListener("click", () => { fermer(); if (!o.apercu) incAllerJouer(m); });
  INC_N.fin = setTimeout(fermer, 6500);
  return n;
}
/** 🎮 Jeux › Jouer, sur la carte du grand jeu du mois */
function incAllerJouer(m) {
  try { if (typeof jxChoisir === "function") jxChoisir("jeux"); if (typeof jxChoisirOnglet === "function") jxChoisirOnglet("jouer");
    if (typeof vueActive === "function" && vueActive() !== "trophees") allerA("trophees"); else if (typeof rendreTrophees === "function") rendreTrophees(); } catch (e) { /* jamais bloquant */ }
  setTimeout(() => { try { if (typeof cjAller === "function" && cjAller("grand")) return; const e = document.querySelector('#v-trophees .jx-mj .mj-carte, #v-trophees .jxf-grand') || document.querySelector("#v-trophees .jx-tabs");
    if (e) e.scrollIntoView({ block: "start", behavior: typeof reduit !== "undefined" && reduit ? "auto" : "smooth" }); } catch (e) { /* rien */ } }, 300);
}
/** 🛠️ l'aperçu des grands jeux : « 🌀 Le message du 22 » (le mois ouvert, sinon les 11 à la suite ; rien n'est noté) */
let INC_AP_N = 0;
function incApercuMessage(mois) {
  if (!(typeof apercuAutorise === "function" && apercuAutorise())) return;
  const L = Object.keys(INC_GO).map(Number), m = INC_GO[+mois] ? +mois : L[INC_AP_N++ % L.length];
  const montrer = I => { if (I && I.notif) incMessage(m, I.notif, { apercu: true }); };
  if (window.INCURSIONS[m]) { montrer(window.INCURSIONS[m]); return; }
  const s = document.createElement("script"); s.src = "js/incursions/" + m + ".js?v=" + encodeURIComponent((self.VERSUS_VERSION || {}).app || ""); s.onload = () => montrer(window.INCURSIONS[m]); document.head.appendChild(s);
}
document.addEventListener("click", e => { try { const b = e.target.closest && e.target.closest("[data-inc-msg]"); if (!b) return; const ov = b.closest(".mj-apercu");
  incApercuMessage(ov && ov.dataset.gjMois); } catch (x) { /* rien */ } });
/* au retour dans l'appli (laissée ouverte la veille) : le message, s'il n'a pas encore été vu */
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") { INC_N.essais = 0; setTimeout(incAnnoncer, 1500); } });
