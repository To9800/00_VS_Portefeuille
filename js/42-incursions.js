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
const INC_REGLE = "🌀 Cette semaine, un autre monde fait irruption (décor seulement, ton score n'est pas touché).";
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
    ".gj-inc{display:block;margin:0 auto 8px;font-size:14px}.gj-inc[aria-pressed=true]{border-color:#B58CFF;background:rgba(150,110,230,.18)}";
  document.head.appendChild(s);
}
/* ---------- petits outils pour les dessins des mois (js/incursions/*.js) ---------- */
/** une toile hors écran dessinée une fois à l'échelle k (puis seulement recopiée) */
function incToile(w, h, k, f) { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); const x = c.getContext("2d"); x.setTransform(k, 0, 0, k, 0, 0); f(x); return c; }
/** un dessin gardé par jeu (J.incSp), refait seulement si l'échelle change vraiment (arrondie : quand le jeu baisse un peu sa définition
    pour rester fluide, le décor n'est pas redessiné) */
function incSprite(J, cle, k, f) { const q = Math.max(1, Math.min(4, Math.round(k || 1))), S = J.incSp || (J.incSp = {}); if (S.k !== q) { for (const c in S) delete S[c]; S.k = q; } return S[cle] || (S[cle] = f(q)); }
