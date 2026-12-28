/* Versus · 🎄 Calendrier de l'Avent du tour de chauffe (v20.61, validé par Théo le 25/11/2026)
   Du 1er au 24 décembre 2026, une case par jour (Théo, 25/11 : crash test de participation avant les mini-jeux 2027) : une case ne s'ouvre QUE
   le jour même (heure de Paris) ; pas ouverte ce jour-là = « ❄️ Manquée » pour toujours (une case déjà ouverte reste rejouable). C'est le SERVEUR qui
   tranche (Avent.js, action aventCase) : l'appli lui envoie « case n ouverte » (en file sans réseau), il n'accepte que la case de son jour de Paris,
   et l'appli se cale sur sa réponse (son heure, ses cases ouvertes). Sans réseau : la date de l'appareil, corrigée à la reconnexion.
   🏅 Les 24 cases ouvertes, chacune le jour même (compté par le serveur) : la plaque « Hiver 2026 » dorée, le 24 (liste dores du serveur, js/3-podium.js). Dix-sept petits jeux de Noël (v20.62 : + « Les biscuits du Père Noël » en case 16) (rejouables, score pour soi seul ; 02/12 : les 7 qui étaient chronométrés se jouent en 3 vies, sans chrono, de plus en plus vite)
   et sept surprises. AUCUN point. Les cases ouvertes et les records vivent sur l'appareil (versus.avent*) ; chaque nouveau record part aussi au serveur (ci-dessous).
   Le 24 : un souvenir pour chaque pilote (plaque « Hiver 2026 » + traînée « Flocons »), gagné en ouvrant la 24e case (Théo, 16/12/2026 ; js/3-podium.js, souvenirOuvert).
   Règle du secret : aucune case ne parle de ce qui arrive (règles, circuits, nouveautés) ; le 20 dit seulement « l'annonce est arrivée ».
   Entrée : une carte en haut du Classement, en décembre 2026 seulement (pastille tant que la case du jour n'est pas ouverte).
   Aperçu admin (double sécurité apercuAutorise) : toutes les cases ouvrables, rien n'est gardé ni envoyé.
   Records de Noël partagés (serveur, app_scripts/versus/Avent.js, validé par Théo) : chaque meilleur score part au serveur (scores de jeu
   seulement), en file sur l'appareil si le réseau manque (réessai silencieux).
   🏆 Avent 26/11 (Théo, 26/11) · une case ouverte le jour même se rejoue À L'INFINI jusqu'au 24/12 à 23 h 59 (heure de Paris, celle du serveur) et chaque
   nouveau record compte jusque-là (le serveur en écrit au plus un par jeu et par minute : l'appli renvoie toute seule la minute d'après).
   CLASSEMENT EN DIRECT de chaque jeu, visible par tous dès le 1er (classements du serveur : un nom et un score de jeu, rien d'autre), dans la carte
   de la case, sous le jeu ; « ton rang » en avant. Le 25 à 0 h, tout est figé : le ROI DES JEUX DE NOËL (aux points 5·3·2·1 par jeu, à égalité ⭐ puis 2es, 3es, 4es places, puis le
   premier à avoir atteint son dernier record) gagne pour toujours la plaque « Roi de Noël 2026 », le houx d'or et la livrée « Roi de Noël »
   (js/3-podium.js, GAINS_ROI) ; chaque 1re place finale = une ⭐ étoile de Noël (vitrine). Attribués par le serveur (gagnants, dès le 25/12). */
"use strict";
const AVENT = { debut: 20261201, fin: 20261231, derniere: 24, annonce: 20 };
let AVENT_APERCU = false;
/** écart entre l'horloge du serveur et celle de l'appareil (ms), appris à chaque réponse du serveur ; 0 tant qu'il n'a pas répondu (hors réseau : la date de l'appareil) */
let AVENT_DECAL = (() => { try { const v = Number(stock.get("versus.aventDecal")); return isFinite(v) && Math.abs(v) < 4e10 ? v : 0; } catch (e) { return 0; } })();   // v20.74 : le dernier écart connu, dès le démarrage
const AV_PARIS = (() => { try { return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }); } catch (e) { return null; } })();
/** aujourd'hui à Paris (aaaammjj), à l'heure du serveur s'il a répondu */
function aventNum() {
  const t = new Date(Date.now() + AVENT_DECAL);
  try { const p = {}; AV_PARIS.formatToParts(t).forEach(x => { p[x.type] = x.value; }); return +p.year * 10000 + +p.month * 100 + +p.day; }
  catch (e) { return t.getFullYear() * 10000 + (t.getMonth() + 1) * 100 + t.getDate(); }
}
/** 📦 (Théo, 28/12/2026 : « tu peux dès maintenant les archiver ») dès le 28 : plus de calendrier ni de résultats du vote dans 🎮 Jouer ; tout est replié dans 🏆 Classement (htmlNoelRange) */
const AV_RANGE = 20261228;
function aventRange() { return !aventApercu() && aventNum() >= AV_RANGE; }
function aventPeriode() { const n = aventNum(); return n >= AVENT.debut && n <= AVENT.fin; }
/** le jour de décembre 2026 (1..31) ; 0 hors décembre 2026 */
function aventJourDec() { return aventPeriode() ? aventNum() % 100 : 0; }
/** la case du jour (1..24) ; 0 du 25 au 31 (le 24 reste la dernière) et hors décembre */
function aventJour() { const j = aventJourDec(); return j >= 1 && j <= AVENT.derniere ? j : 0; }
function aventApercu() { return AVENT_APERCU && apercuVisible("avent") && apercuAutorise(); }
/** ouvrable : la case du jour, ou une case déjà ouverte (rejouable) ; tout en aperçu admin */
function caseOuvrable(n) { return n >= 1 && n <= 24 && (aventApercu() || (aventPeriode() && (n === aventJour() || aventOuvertes().includes(n)))); }
/** ❄️ manquée : un jour passé dont la case n'a pas été ouverte ce jour-là (fermée pour toujours) */
function caseManquee(n) { return !aventApercu() && n >= 1 && n <= 24 && n < aventJourDec() && !aventOuvertes().includes(n); }
function aventOuvertes() { try { const l = JSON.parse(stock.get("versus.avent") || "[]"); return Array.isArray(l) ? l.filter(n => Number.isInteger(n) && n >= 1 && n <= 24) : []; } catch (e) { return []; } }
function marquerOuverte(n) {
  if (aventApercu() || !caseOuvrable(n)) return; const l = aventOuvertes();
  if (!l.includes(n)) { l.push(n); stock.set("versus.avent", JSON.stringify(l)); majPastillesAvent(); }
  if (n === aventJour() && aventFile() && !(AVENT_SRV && Array.isArray(AVENT_SRV.cases) && AVENT_SRV.cases.includes(n))) mettreEnFileCase(n);   // le serveur tranche
}
/** 🏅 le compte des cases ouvertes le jour même : { n (ouvertes), jd (jours écoulés, 24 au plus), perdue (1re case manquée, 0 si aucune), toutes } */
function aventCompte() {
  const l = aventOuvertes(), jd = Math.min(24, aventJourDec()), att = fileCases().filter(k => l.includes(k) && k <= jd), n = l.filter(k => k <= jd && !att.includes(k)).length;
  let perdue = 0; for (let k = 1; k <= jd && !perdue; k++) if (caseManquee(k)) perdue = k;
  return { n, jd, perdue, attente: att, toutes: n === 24 };   // une case qui attend le serveur n'est pas encore comptée
}
const AV_REGLE = "Une case par jour, le jour même, sinon perdue ❄️";
const AV_DOREE = "🏅 Ouvre les 24 cases, chacune le jour même : la plaque Hiver 2026 dorée t'attend le 24";
const AV_ROI = "🎅 Le roi de Noël gagne : plaque Roi de Noël 2026, couronne de houx d'or, livrée « Roi de Noël »";
/** 🔒 le 25/12 à 0 h (heure de Paris, celle du serveur dès qu'il a répondu) : records et classements figés */
function aventFige() { return aventNum() > 20261224; }
/** le message (toast) passe au-dessus du calendrier tant qu'il est ouvert (secours des navigateurs sans :has) */
function avToastDessus() { try { const ouvert = !!document.querySelector(".av-ov, .av-case"), t = document.getElementById("toast"); if (t) t.classList.toggle("av-dessus", ouvert);
  document.body.classList.toggle("av-page-cachee", ouvert);
  document.body.classList.toggle("av-case-ouverte", !!document.querySelector("body > .av-case, body > .fa-case")); } catch (e) { } }   // v23.53 (Clément) : une case de jeu ouverte, ce qui est derrière s'arrête (css)   // Avent 26/11 : sous le calendrier (plein écran), la page n'est plus dessinée : défilement fluide même sur le Podium
try { const go = () => new MutationObserver(avToastDessus).observe(document.body, { childList: true }); if (document.body) go(); else document.addEventListener("DOMContentLoaded", go); } catch (e) { }   // une fenêtre retirée par n'importe quel chemin : la page réapparaît
/** le message d'une case manquée (la 24 : le souvenir reste à chacun) */
function msgManquee(n) { return "❄️ Case manquée : elle ne s'ouvrait que le " + n + " décembre." + (n === 24 ? " Ton souvenir (plaque Hiver 2026 et traînée Flocons) t'attend quand même dans l'écurie." : ""); }
/** « 🏅 4/24 · encore possible », « ❄️ 4/24 · plaque dorée perdue (case du 3 manquée) », « 24/24 · plaque dorée gagnée » */
function texteCompteAvent() {
  const c = aventCompte(); if (!c.jd) return "";
  const at = c.attente.length ? " · ⏳ case du " + c.attente.join(", ") + " pas encore comptée (pas de réseau)" : "";
  if (c.perdue) return "❄️ " + c.n + "/24 · plaque dorée perdue (case du " + c.perdue + " manquée)" + at;
  if (c.toutes) return "🏅 24/24 · plaque Hiver 2026 dorée gagnée !";
  return "🏅 " + c.n + "/24 · encore possible" + at;
}
/** 02/12 (Théo) · passage aux 3 vies : les records des 7 jeux qui étaient chronométrés (et leurs envois en attente) ne se comparent plus ; oubliés UNE fois sur l'appareil */
function aventMigrerVies() {
  try { if (stock.get("versus.aventVies") === "1") return; const ids = Object.keys(JEUX_AVENT).filter(k => JEUX_AVENT[k].vies);
    const R = JSON.parse(stock.get("versus.aventRecords") || "{}") || {}, F = JSON.parse(stock.get("versus.aventFile") || "{}") || {};
    let r = false, f = false; ids.forEach(k => { if (k in R) { delete R[k]; r = true; } if (F[k] && !F[k].vies) { delete F[k]; f = true; } });
    if (r) stock.set("versus.aventRecords", JSON.stringify(R)); if (f) stock.set("versus.aventFile", JSON.stringify(F)); stock.set("versus.aventVies", "1"); } catch (e) { /* jamais bloquant */ }
}
function recordsAvent() { try { const o = JSON.parse(stock.get("versus.aventRecords") || "{}"); return o && typeof o === "object" ? o : {}; } catch (e) { return {}; } }
function sonAvent(k, i) { try { if (window.SONS && SONS.noel) SONS.noel(k, i); } catch (e) { /* rien */ } }

/* ---------- Dessins (canvas, tout à nous) ---------- */
const AV_COUL = ["#E63946", "#2A9D8F", "#F4B400", "#4C9AFF", "#B57BFF", "#FF8A3D"];
function avRond(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function avFond(G, c, sol) {
  if (!G.s.fond) { const g = c.createLinearGradient(0, 0, 0, G.H); g.addColorStop(0, "#0A1030"); g.addColorStop(.6, "#1B2C5C"); g.addColorStop(1, "#33508A"); G.s.fond = g;
    G.s.astres = Array.from({ length: 26 }, () => [Math.random() * G.W, Math.random() * G.H * .55, .5 + Math.random() * 1.1]); }
  c.fillStyle = G.s.fond; c.fillRect(0, 0, G.W, G.H);
  c.fillStyle = "rgba(255,255,255,.75)"; G.s.astres.forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); });
  if (sol !== false) { c.fillStyle = "#EAF4FF"; c.beginPath(); c.moveTo(0, G.H - 34); c.quadraticCurveTo(G.W * .3, G.H - 52, G.W * .55, G.H - 36); c.quadraticCurveTo(G.W * .8, G.H - 22, G.W, G.H - 40); c.lineTo(G.W, G.H); c.lineTo(0, G.H); c.fill(); }
}
function avNeige(G, c) {
  if (!G.s.flk) G.s.flk = Array.from({ length: 28 }, () => [Math.random() * G.W, Math.random() * G.H, .8 + Math.random() * 1.8, Math.random() * 6]);
  c.fillStyle = "rgba(255,255,255,.8)";
  G.s.flk.forEach(f => { if (!reduit) { f[1] += f[2] * .5; f[0] += Math.sin(G.horloge * 1.5 + f[3]) * .3; if (f[1] > G.H) { f[1] = -4; f[0] = Math.random() * G.W; } } c.beginPath(); c.arc(f[0], f[1], f[2], 0, 7); c.fill(); });
}
function avCadeau(c, x, y, w, h, col, ruban) {
  c.fillStyle = col; avRond(c, x - w / 2, y - h / 2, w, h, 3); c.fill();
  c.fillStyle = "rgba(0,0,0,.15)"; c.fillRect(x - w / 2, y + h / 2 - 4, w, 4);
  c.fillStyle = ruban || "#FFE596"; c.fillRect(x - w * .09, y - h / 2, w * .18, h); c.fillRect(x - w / 2, y - h * .09, w, h * .18);
  c.beginPath(); c.ellipse(x - w * .17, y - h / 2 - 3, w * .17, h * .13, -.5, 0, 7); c.ellipse(x + w * .17, y - h / 2 - 3, w * .17, h * .13, .5, 0, 7); c.fill();
}
function avCharbon(c, x, y, r) { c.fillStyle = "#2B2D33"; c.beginPath(); c.moveTo(x - r, y); c.lineTo(x - r * .4, y - r * .9); c.lineTo(x + r * .6, y - r * .8); c.lineTo(x + r, y + r * .1); c.lineTo(x + r * .3, y + r * .9); c.lineTo(x - r * .7, y + r * .7); c.fill(); c.fillStyle = "#555A66"; c.fillRect(x - r * .3, y - r * .4, r * .4, r * .3); }
function avTraineau(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = "#F7CF55"; c.lineWidth = 3; c.lineCap = "round"; c.beginPath(); c.moveTo(-30, 16); c.lineTo(26, 16); c.quadraticCurveTo(36, 16, 34, 6); c.stroke();
  c.beginPath(); c.moveTo(-18, 16); c.lineTo(-18, 9); c.moveTo(14, 16); c.lineTo(14, 9); c.stroke();
  c.fillStyle = "#C1121F"; c.beginPath(); c.moveTo(-30, -6); c.lineTo(22, -2); c.quadraticCurveTo(30, 0, 28, 10); c.lineTo(-26, 10); c.quadraticCurveTo(-34, 2, -30, -6); c.fill();
  c.fillStyle = "#F7CF55"; c.fillRect(-26, 2, 50, 2.5);
  c.fillStyle = "#8C5A2B"; c.beginPath(); c.ellipse(-14, -10, 13, 11, 0, 0, 7); c.fill();
  c.fillStyle = "#2A9D8F"; c.fillRect(2, -14, 12, 12); c.fillStyle = "#FFE596"; c.fillRect(7, -14, 2.5, 12);
  c.restore();
}
function avRenne(c, x, y, s, o) {
  o = o || {}; c.save(); c.translate(x, y); c.scale(o.sens ? -s : s, s);
  const corps = o.clair ? "#C99A6B" : "#8B5A33";
  c.strokeStyle = corps; c.lineWidth = 3; c.lineCap = "round";
  const ph = o.pas || 0; [[-9, 0], [-4, 1], [6, 0], [11, 1]].forEach(([lx, k]) => { c.beginPath(); c.moveTo(lx, 6); c.lineTo(lx + Math.sin(ph + k * 3) * 3, 17); c.stroke(); });
  c.fillStyle = corps; c.beginPath(); c.ellipse(0, 2, 15, 8, 0, 0, 7); c.fill();
  c.beginPath(); c.ellipse(15, -9, 6, 5, .3, 0, 7); c.fill(); c.fillRect(10, -8, 5, 9);
  c.fillStyle = "#F4E2C8"; c.beginPath(); c.ellipse(-14, -1, 3, 2.5, 0, 0, 7); c.fill();
  if (!o.sansBois) { c.strokeStyle = "#D9B27C"; c.lineWidth = 1.8; c.beginPath(); c.moveTo(13, -13); c.lineTo(10, -22); c.lineTo(6, -25); c.moveTo(10, -22); c.lineTo(13, -27); c.moveTo(17, -13); c.lineTo(19, -22); c.lineTo(23, -25); c.moveTo(19, -22); c.lineTo(17, -27); c.stroke(); }
  c.fillStyle = "#111"; c.beginPath(); c.arc(16, -10, 1.2, 0, 7); c.fill();
  c.fillStyle = o.nezBrun ? "#4A2C17" : "#FF2E3B"; c.beginPath(); c.arc(21, -7, 2.6, 0, 7); c.fill();
  if (!o.nezBrun) { c.fillStyle = "rgba(255,80,90,.35)"; c.beginPath(); c.arc(21, -7, 4.5, 0, 7); c.fill(); }
  c.restore();
}
function avLutin(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = "#2E8B57"; c.beginPath(); c.ellipse(0, 16, 13, 10, 0, 0, 7); c.fill();
  c.fillStyle = "#F6D3B3"; c.beginPath(); c.arc(0, 0, 11, 0, 7); c.fill();
  c.beginPath(); c.moveTo(-10, -1); c.lineTo(-16, -6); c.lineTo(-9, 3); c.moveTo(10, -1); c.lineTo(16, -6); c.lineTo(9, 3); c.fill();
  c.fillStyle = "#C1121F"; c.beginPath(); c.moveTo(-12, -5); c.quadraticCurveTo(0, -12, 12, -5); c.lineTo(4, -26); c.lineTo(-12, -5); c.fill();
  c.fillStyle = "#fff"; c.beginPath(); c.arc(4, -26, 3, 0, 7); c.fill(); c.fillRect(-12, -7, 24, 3.5);
  c.fillStyle = "#222"; c.beginPath(); c.arc(-4, 0, 1.4, 0, 7); c.arc(4, 0, 1.4, 0, 7); c.fill();
  c.strokeStyle = "#B5523B"; c.lineWidth = 1.2; c.beginPath(); c.arc(0, 3, 3.5, .3, 2.8); c.stroke();
  c.restore();
}
function avBonhomme(c, x, y, s, echarpe) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = "#F8FBFF"; c.strokeStyle = "#AFC6E0"; c.lineWidth = 1;
  c.beginPath(); c.arc(0, 10, 13, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.arc(0, -8, 9, 0, 7); c.fill(); c.stroke();
  c.fillStyle = echarpe || "#E63946"; c.fillRect(-9, -1, 18, 4); c.fillRect(4, -1, 4, 10);
  c.fillStyle = "#222"; c.fillRect(-8, -20, 16, 3); c.fillRect(-5, -30, 10, 10);
  c.beginPath(); c.arc(-3, -9, 1.2, 0, 7); c.arc(3, -9, 1.2, 0, 7); c.fill();
  c.fillStyle = "#FF8A3D"; c.beginPath(); c.moveTo(0, -7); c.lineTo(8, -5.5); c.lineTo(0, -5); c.fill();
  c.restore();
}
function avBoule(c, x, y, r, col, motif) {
  c.strokeStyle = "#C9A227"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y - r - 6); c.lineTo(x, y - r); c.stroke();
  c.fillStyle = "#C9A227"; c.fillRect(x - 4, y - r - 3, 8, 4);
  const g = c.createRadialGradient(x - r * .35, y - r * .35, r * .1, x, y, r); g.addColorStop(0, "#fff"); g.addColorStop(.25, col); g.addColorStop(1, "rgba(0,0,0,.55)");
  c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = g; c.globalAlpha = .55; c.fill(); c.globalAlpha = 1;
  c.strokeStyle = "rgba(255,255,255,.85)"; c.fillStyle = "rgba(255,255,255,.85)"; c.lineWidth = 2;
  if (motif === 1) { c.beginPath(); c.moveTo(x - r, y); c.lineTo(x + r, y); c.stroke(); }
  else if (motif === 2) for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(x + Math.cos(i * 1.26) * r * .55, y + Math.sin(i * 1.26) * r * .55, 1.8, 0, 7); c.fill(); }
  else if (motif === 3) { c.beginPath(); for (let i = 0; i < 6; i++) { c.moveTo(x - r + i * r / 3, y - r * .3); c.lineTo(x - r + i * r / 3 + r / 6, y + r * .3); } c.stroke(); }
  else if (motif === 4) avFlocon(c, x, y, r * .5, "rgba(255,255,255,.9)");
}
function avFlocon(c, x, y, r, col) {
  c.save(); c.translate(x, y); c.strokeStyle = col || "#fff"; c.lineWidth = Math.max(1, r / 6); c.lineCap = "round";
  for (let i = 0; i < 6; i++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -r); c.moveTo(0, -r * .55); c.lineTo(-r * .25, -r * .8); c.moveTo(0, -r * .55); c.lineTo(r * .25, -r * .8); c.stroke(); }
  c.restore();
}
function avChaussette(c, x, y, s, col, motif) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = "#7A5A2B"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, -30); c.lineTo(0, -24); c.stroke();
  c.fillStyle = col; c.beginPath(); c.moveTo(-9, -22); c.lineTo(9, -22); c.lineTo(9, 10); c.quadraticCurveTo(9, 22, -4, 22); c.lineTo(-16, 22); c.quadraticCurveTo(-22, 14, -12, 10); c.lineTo(-9, 8); c.closePath(); c.fill();
  c.save(); c.clip(); c.fillStyle = "rgba(255,255,255,.85)";
  if (motif === 1) for (let i = 0; i < 4; i++) c.fillRect(-25, -12 + i * 9, 40, 3.5);
  else if (motif === 2) for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-14 + (i % 3) * 9 + (i > 5 ? -4 : 0), -10 + Math.floor(i / 3) * 10, 1.8, 0, 7); c.fill(); }
  else if (motif === 3) avFlocon(c, 0, 2, 6, "rgba(255,255,255,.9)");
  else if (motif === 4) { c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(-9 + i * 6, -14); c.lineTo(-6 + i * 6, -8); c.lineTo(-9 + i * 6, -2); } c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = 1.6; c.stroke(); }
  else if (motif === 5) { c.fillRect(-25, 0, 40, 6); }
  c.restore();
  c.fillStyle = "#F8FBFF"; avRond(c, -11, -28, 22, 8, 3); c.fill();
  c.restore();
}
function avSapin(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = "#6B4423"; c.fillRect(-3, 6, 6, 8);
  c.fillStyle = "#1F7A4C"; [[-18, 8, 0, -8], [-14, -2, 0, -18], [-10, -12, 0, -28]].forEach(([a, b, d, e]) => { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.lineTo(-a, b); c.fill(); });
  c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.moveTo(-6, -20); c.lineTo(0, -28); c.lineTo(6, -20); c.fill();
  c.restore();
}
function avCheminee(c, x, haut, w, H) {
  c.fillStyle = "#9E3B2C"; c.fillRect(x - w / 2, haut, w, H - haut);
  c.strokeStyle = "rgba(0,0,0,.25)"; c.lineWidth = 1;
  for (let yy = haut + 10; yy < H; yy += 10) { c.beginPath(); c.moveTo(x - w / 2, yy); c.lineTo(x + w / 2, yy); c.stroke(); }
  c.fillStyle = "#7A2A1F"; c.fillRect(x - w / 2 - 4, haut, w + 8, 10); c.fillStyle = "#F4FAFF"; c.fillRect(x - w / 2 - 4, haut - 4, w + 8, 5);
}
function avBonnet(c, x, y, s, col) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = col || "#C1121F"; c.beginPath(); c.moveTo(-30, 10); c.quadraticCurveTo(-26, -34, 6, -40); c.quadraticCurveTo(26, -38, 34, -22); c.quadraticCurveTo(18, -26, 22, 10); c.closePath(); c.fill();
  c.fillStyle = "#fff"; avRond(c, -34, 4, 60, 14, 7); c.fill(); c.beginPath(); c.arc(35, -22, 7, 0, 7); c.fill();
  c.restore();
}
/** un biscuit de pain d'épice glacé : k = 0 bonhomme, 1 sapin ; s = échelle ; a = angle */
function avBiscuit(c, x, y, s, k, a) {
  c.save(); c.translate(x, y); c.rotate(a || 0); c.scale(s, s); c.lineJoin = "round";
  c.beginPath();
  if (k) { c.moveTo(0, -24); c.lineTo(12, -8); c.lineTo(6, -8); c.lineTo(17, 8); c.lineTo(9, 8); c.lineTo(20, 22); c.lineTo(-20, 22); c.lineTo(-9, 8); c.lineTo(-17, 8); c.lineTo(-6, -8); c.lineTo(-12, -8); c.closePath(); }
  else { c.arc(0, -14, 9, 0, Math.PI * 2); c.moveTo(-8, -6); c.lineTo(8, -6); c.lineTo(20, 0); c.lineTo(17, 6); c.lineTo(9, 3); c.lineTo(12, 22); c.lineTo(3, 22); c.lineTo(0, 13); c.lineTo(-3, 22); c.lineTo(-12, 22); c.lineTo(-9, 3); c.lineTo(-17, 6); c.lineTo(-20, 0); c.closePath(); }
  c.fillStyle = k ? "#B8783A" : "#C98A4B"; c.fill(); c.strokeStyle = "#7A4A1E"; c.lineWidth = 2; c.stroke();
  c.strokeStyle = "#FFFFFF"; c.lineWidth = 2.2; c.lineCap = "round"; c.beginPath();
  if (k) { c.moveTo(-8, -2); c.lineTo(6, -6); c.moveTo(-11, 13); c.lineTo(10, 9); }
  else { c.moveTo(-14, 2); c.lineTo(-10, 0); c.moveTo(14, 2); c.lineTo(10, 0); c.moveTo(-6, 18); c.lineTo(-3, 16); c.moveTo(6, 18); c.lineTo(3, 16); }
  c.stroke();
  if (k) { c.fillStyle = "#E63946"; [[-4, 4], [7, 15], [-9, 17]].forEach(([u, v]) => { c.beginPath(); c.arc(u, v, 2.2, 0, Math.PI * 2); c.fill(); }); c.fillStyle = "#F4B400"; c.beginPath(); c.arc(0, -22, 3, 0, Math.PI * 2); c.fill(); }
  else { c.fillStyle = "#2B1A0E"; c.beginPath(); c.arc(-3, -16, 1.4, 0, Math.PI * 2); c.arc(3, -16, 1.4, 0, Math.PI * 2); c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 1.4; c.beginPath(); c.arc(0, -13, 3.5, .2, Math.PI - .2); c.stroke();
    c.fillStyle = "#E63946"; c.beginPath(); c.arc(0, 0, 2, 0, Math.PI * 2); c.arc(0, 7, 2, 0, Math.PI * 2); c.fill(); }
  c.restore();
}
/** v20.62 · bornes des scores, les MÊMES que le serveur (app_scripts/versus/Avent.js, VS_AVENT_JEUX) : un score hors bornes n'est ni gardé ni envoyé */
const AV_BORNES = { cadeaux: [0, 1e12], renne: [0, 1e12], pile: [0, 1e12], boules: [0, 1e12], memory: [0.1, 1e12], cheminees: [0, 1e12], flocons: [0, 1e12], chaussettes: [0, 1e12],
  bonshommes: [0.1, 1e12], guirlande: [0, 1e12], livraison: [0, 1e12], biscuits: [0, 1e12], rennes: [0, 1e12], luge: [0, 1e12], gobelets: [0, 1e12], feux: [1, 1e12], enquete: [-999999, 5e6], suisaurore: [0, 100] };   // 🔎 l'enquête : bonnes × 1 000 000 − secondes (écrit par le serveur seul)
// 🔓 15/12/2026 (Théo : « c'est important de tout supprimer ») : plus aucun score ni temps maximum (1e12 = aucune limite réelle), comme le serveur ; seul le % de l'aurore
// reste sur 100. Ce qui prouve la partie reste au serveur : jeton de départ, temps réel écoulé, vitesse maximale par seconde, durées minimales, trace rejouée.
// 12/12/2026 (Théo) : plus de score minimum (le 2,4 s de Clément était refusé) ; v21.71 : bonshommes au moins 2,5 s (30 touchers, un doigt à la fois, au moins 0,06 s entre deux : ~12 par seconde, déjà hors du commun)
// 02/12 (Théo : pas de durée maximale) : pour les 9 jeux d'adresse et à vies, au moins 2 fois ce que fait l'« humain parfait » automatique en 20 min
// (outils-tests/tavent-faisable.js, MESURE=1 TMAX=1200) : une vraie longue partie n'est jamais coupée. Mêmes bornes à mettre côté serveur (versus/Avent.js).
/** Avent 26/11 · les décimales gardées par le serveur (Avent.js, dec ; les autres jeux : entiers) : le score est arrondi PAREIL avant d'être comparé, gardé et envoyé */
const AV_DEC = { memory: 1, bonshommes: 1, feux: 0, suisaurore: 1 };
// 🧭 (Théo, 05/12/2026) la course d'orientation (case 9, js/orientation.js) : un temps en secondes, au dixième ; au moins 6 balises × 2 s (serveur : Orientation.js)
AV_BORNES.orientation = [0.1, 1e12]; AV_DEC.orientation = 1;   // 🔓 15/12/2026 : plus de temps maximum
function avArrondi(id, v) { if (typeof v !== "number" || !isFinite(v)) return v; const d = AV_DEC[id]; if (d === undefined) return Math.round(v); const p = Math.pow(10, d); return Math.round(v * p) / p; }
function scoreValide(id, v) { const b = AV_BORNES[id]; return typeof v === "number" && isFinite(v) && (!b || (v >= b[0] && v <= b[1])); }
/** « 1 cadeau », « 3 cadeaux » : l'unité s'accorde (rien à faire pour s, ms, m ; les rennes ont leur propre écriture, avRenFmt) */
function avFmt(J, v) { if (J.fmt) return J.fmt(v); const n = Math.round(v), u = J.unite;
  return n + " " + (Math.abs(n) < 2 && /\p{L}{3,}s$|aux$/u.test(u) && !/ /.test(u) ? u.replace(/aux$/, "au").replace(/s$/, "") : u); }
let AV_MUET = false;   // v20.62 : avant le début de la partie (consigne affichée), les textes du jeu ne se dessinent pas sous la consigne
function avTexte(c, t, x, y, taille, col, align) { if (AV_MUET) return; c.font = "800 " + taille + "px Saira, system-ui, sans-serif"; c.textAlign = align || "center"; c.textBaseline = "middle"; c.fillStyle = col || "#fff"; c.fillText(t, x, y); }
function avEclats(G, x, y, col) { if (reduit) return; (G.s.ecl = G.s.ecl || []).push(...Array.from({ length: 10 }, (_, i) => ({ x, y, vx: Math.cos(i * .63) * (40 + Math.random() * 60), vy: Math.sin(i * .63) * (40 + Math.random() * 60) - 30, v: .6, col }))); }
function avMajEclats(G, c, dt) { const l = G.s.ecl; if (!l) return; for (let i = l.length - 1; i >= 0; i--) { const p = l[i]; p.v -= dt; if (p.v <= 0) { l.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 120 * dt; c.globalAlpha = Math.min(1, p.v * 2); c.fillStyle = p.col || "#FFE596"; c.beginPath(); c.arc(p.x, p.y, 2.4, 0, 7); c.fill(); } c.globalAlpha = 1; }
const avMelange = l => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const avBorne = (v, a, b) => Math.max(a, Math.min(b, v));
/** 👻 v21.64 · le fantôme du 1er reçu du serveur, jeu par jeu ({ nom, s, tr, moi } ou null), et l'heure de la dernière demande */
let AV_FANT_SRV = {}, AV_FANT_T = {};
/* 02/12 (Théo) · 🧭 même parcours pour tout le monde dans les 6 jeux d'ADRESSE (boules, flocons, livraison, biscuits, cheminées, luge) :
   tout ce qui décide du parcours (où, quand et quoi apparaît) vient de G.rp, un tirage à graine fixe propre au jeu (hachage du nom du jeu + « 2026 »),
   le même pour tous et à chaque partie. Il ne dépend jamais des gestes du joueur : chaque apparition tire toujours le même nombre de valeurs, à des
   instants « nominaux » (calculés depuis le début de la partie, pas depuis l'image affichée). Le décor (éclats, neige, couleur du cadeau lâché, sons)
   garde Math.random. Les jeux de mémoire et de réflexe, et les cadeaux du traîneau, gardent le hasard. */
function avParcours(id) {
  let h = 2166136261; const t = id + "·2026"; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); }
  let a = h >>> 0 || 1;
  return () => { a = (a + 0x6D2B79F5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };   // mulberry32
}

/* 02/12 (Théo, retours de Kévin et Nicolas) · ✅ TOUJOURS FAISABLE : plus aucune situation impossible ou traîtresse. Modèle d'un humain très bon :
   il voit un objet 0,25 s après son apparition (AV_REACTION) et fait au plus un geste toutes les 0,18 s (AV_GESTE). Chaque jeu applique sa règle à la
   GÉNÉRATION (au hasard ou à graine fixe) : ce qui serait infaisable pour cet humain est décalé, déplacé ou pas lancé. La difficulté monte toujours
   (vitesse, densité, temps qui raccourcit) jusqu'à la limite humaine, jamais au-delà. Test : outils-tests/tavent-faisable.js. */
// 🌪️ (15/12/2026) « let » et non « const » : la tempête des Failles 2027 (js/29-failles.js, faTempete) les resserre PENDANT un pas de ses jeux, puis
// les remet aussitôt à ces valeurs ; Noël 2026 et les petits jeux ne les voient jamais changer (mêmes règles, même difficulté)
let AV_REACTION = .25, AV_GESTE = .18;
/** 🌪️ (15/12/2026) le temps donné par grille (renne) ou par corde (chaussettes) : × 1 à Noël ; la tempête des Failles 2027 le raccourcit (js/29-failles.js) */
let AV_TEMPS_F = 1;
/** les positions (cases de « pas » px entre x0 et x1) d'où l'on peut encore tout réussir de t0 à t1, en allant à vmax px/s au plus :
    calcul à rebours (de t1 vers t0, pas de temps dt) ; bloque(t, m) efface de m les cases interdites à l'instant t */
function avViable(x0, x1, pas, vmax, t0, t1, dt, bloque) {
  const n = Math.floor((x1 - x0) / pas) + 1, k = Math.max(1, Math.floor(vmax * dt / pas)); let cur = new Uint8Array(n).fill(1); bloque(t1, cur);
  for (let t = t1 - dt; t >= t0 - 1e-9; t -= dt) { const nx = new Uint8Array(n); let somme = 0;
    for (let i = 0; i < Math.min(n, k); i++) somme += cur[i];
    for (let i = 0; i < n; i++) { if (i + k < n) somme += cur[i + k]; if (i - k - 1 >= 0) somme -= cur[i - k - 1]; nx[i] = somme > 0 ? 1 : 0; }
    bloque(t, nx); cur = nx; }
  return cur;
}
/** m garde seulement [a, b] (dans) ou perd ]a, b[ (hors) ; cases de « pas » px depuis x0 */
function avGarde(m, x0, pas, a, b) { for (let i = 0; i < m.length; i++) { const x = x0 + i * pas; if (x < a || x > b) m[i] = 0; } }
function avEfface(m, x0, pas, a, b) { for (let i = 0; i < m.length; i++) { const x = x0 + i * pas; if (x > a && x < b) m[i] = 0; } }
/** ✅ des cibles à toucher chacune dans sa fenêtre [début, fin] (s), un geste toutes les 0,18 s (+0,02 s de marge : un doigt ne tombe jamais pile).
    F = { t, q } : le « joueur de référence », qui touche à chaque geste la cible visible la plus pressée ; ses gestes jusqu'à tn sont gardés.
    Une nouvelle cible n'est acceptée (true) que si ce joueur peut encore toutes les toucher à temps. Ne dépend jamais des gestes du vrai joueur. */
function avFile(F, tn, fen) {
  const g = AV_GESTE + .02, sim = (t, q, fin) => { q = q.slice();
    while (q.length) { const T = Math.max(t, Math.min(...q.map(w => w[0]))); if (T > fin) break;
      const w = q.filter(z => z[0] <= T).reduce((x, y) => y[1] < x[1] ? y : x); if (T > w[1] + 1e-9) return null; q.splice(q.indexOf(w), 1); t = T + g; }
    return { t, q }; };
  const a = sim(F.t, F.q, tn); if (a) { F.t = a.t; F.q = a.q; }
  const w0 = [fen[0] + .02, fen[1]]; if (!sim(F.t, F.q.concat([w0]), Infinity)) return false;
  F.q.push(w0); return true;
}
/** la nouvelle situation reste jouable de partout où l'ancienne l'était (et d'au moins un endroit) */
function avContient(neuf, vieux) { let un = false; for (let i = 0; i < neuf.length; i++) { if (neuf[i]) un = true; else if (vieux[i]) return false; } return un; }

/* 🎁 cadeaux : un cadeau se rattrape quand il passe de y 336 à 372 (fenêtre a → b), la hotte à moins de 38 px ; un charbon fait perdre une vie s'il
   passe dans la même fenêtre au-dessus de la hotte. Un nouvel objet n'est lâché que si, depuis toute position d'où tout restait faisable, la hotte
   (1 100 px/s, prévenue 0,25 s après le lâcher) peut encore attraper chaque cadeau (à ±30 px) et s'écarter de chaque charbon (à ±44 px), et si un
   charbon n'arrive jamais dans la même colonne (moins de 90 px) moins de 0,15 s avant ou après un cadeau. Sinon : autre place, ou le lâcher attend. */
let AV_CAD_VMAX = 760;   // 🎁 chute de 266 px en 0,35 s au plus vite : 0,25 s pour voir, 0,1 s pour aller
let AV_BISC_VMAX = 226 / .28;   // 🍪 le biscuit met au moins 0,28 s du four au fond (0,25 s pour voir + le geste) : atteint vers 2 min ; ensuite les biscuits
// s'enchaînent de plus en plus vite, sortent de plus en plus décalés du milieu (piège : un sapin qui tombe côté bonshommes) et tournent de plus en plus vite
/* 🛝 luge : la vitesse monte de 150 à 750 px/s (vers 2 min : 0,39 s entre l'apparition en bas et la luge, soit 0,25 s pour voir et 0,14 s pour
   s'écarter, la limite) ; les obstacles se resserrent (0,32 s → 0,25 s, jamais moins), grossissent un peu dès 1 min 30 (+8 px au plus, vers 6 min) et, après 2 min,
   viennent de plus en plus souvent par deux (jusqu'à 60 % des fois, vers 4 min 30). Équilibre du 15/12/2026 (avant : vitesse maximale dès 67 s, puis plus rien
   ne durcissait avant 2-4 min) : un joueur moyen tient environ 1 min 10, un très bon 2 min, un quasi parfait 3 min 30 (robots de tavent-faisable.js).
   Les mêmes fonctions servent au 🏄 surf des Failles (déc. 2027) et à la 🏜️ glissade (réserve, js/21-petits-jeux.js, plus chargée). Un obstacle n'est posé que si,
   depuis toute position d'où l'on s'en sortait, la luge (300 px/s, prévenue 0,25 s après) passe encore ; sinon un petit obstacle au bord : jamais une piste vide. */
const AV_LUGE_T = 600 / 5;
function avLugeV(t) { return Math.min(750, 150 + t * 5); }
function avLugeD(t) { const T = AV_LUGE_T; return t <= T ? 150 * t + 2.5 * t * t : 150 * T + 2.5 * T * T + 750 * (t - T); }
function avLugeP(t) { return t < AV_LUGE_T ? Math.max(.32, .8 - t * .02) : Math.max(.25, .32 - (t - AV_LUGE_T) * .004); }
/** après 1 min 30, les sapins et rochers grossissent doucement (+8 px au plus : il reste toujours un chemin) */
function avLugeR(t) { return Math.min(8, Math.max(0, t - 90) * .03); }
function avLugeOk(liste, neuf) {
  const qui = neuf.t0 + AV_REACTION + 30 / avLugeV(neuf.t0), tous = liste.concat([neuf]), y = (o, t) => 430 - (avLugeD(t) - avLugeD(o.t0));
  let t1 = qui; while (y(neuf, t1) > 104 - neuf.r - 14) t1 += .02;
  const bloque = l => (t, m) => l.forEach(o => { const dy = y(o, t) - 104, R = o.r + 13; if (Math.abs(dy) < R) { const h = Math.sqrt(R * R - dy * dy); avEfface(m, 40, 3, o.x - h, o.x + h); } });
  // cases de 3 px : 300 px/s pour de vrai ; seulement de 40 à 280 px : tout au bord, la luge glisse trop lentement (le doigt ne peut pas aller plus loin)
  return avContient(avViable(40, 280, 3, 300, qui, t1, .02, bloque(tous)), avViable(40, 280, 3, 300, qui, t1, .02, bloque(liste)));
}
/** 🛷 vitesse des cheminées : 130 px/s, +1,2 px/s chaque seconde */
function avChemV(t) { return t < 470 / 1.2 ? 130 + t * 1.2 : Math.min(700, 600 + (t - 470 / 1.2) * .1); }   // 600 px/s vers 6 min 30, puis bien plus doucement (700 au plus, vers 23 min)
function avChemT(d) { const T = 470 / 1.2, dT = 130 * T + .6 * T * T; if (d <= dT) return (-130 + Math.sqrt(16900 + 2.4 * Math.max(0, d))) / 1.2;
  const T2 = T + 1000, dT2 = dT + 600 * (T2 - T) + .05 * (T2 - T) * (T2 - T); return d <= dT2 ? T + (-600 + Math.sqrt(360000 + .2 * (d - dT))) / .1 : T2 + (d - dT2) / 700; }
/** ✅ le passage B qui suit A (hauteur voulue cy) : écart sur la route s (201 px, jusqu'à ce que B soit encore visible 0,25 s avant la sortie de A)
    et hauteur ramenée dans ce qui est faisable en partant du milieu de A au pire moment du rebond (vers le haut : 150 px/s en touchant toutes les 0,18 s,
    moins l'élan à rattraper ; vers le bas : −255·t + 360·t², le saut qu'on vient de faire puis la chute). t = temps utile avant d'entrer dans B. */
function avChemEcart(A, cy) {
  const pB = s => A.p + s, tB = s => avChemT(pB(s) - 350), v = s => avChemV(tB(s) + 1.5), gapB = s => avChemGap(tB(s));
  const lim = s => { const V = v(s), t = Math.max(0, Math.min((s - 92) / V, 194 / V - AV_REACTION));
    const tc = Math.max(0, t - .1), chute = Math.max(0, -255 * tc + 360 * tc * tc), gb = gapB(s) / 2 - 11 - 4;   // départ : le milieu de A, au pire rebond
    return [A.cy - (Math.max(0, 150 * t - 20) + gb), A.cy + chute + gb]; };
  let s = 201, [a, b] = lim(s);
  if (cy < a || cy > b) { const s2 = Math.max(201, 286 - .25 * avChemV(tB(201) + 1.5)); [a, b] = lim(s2); s = s2; }
  return { p: pB(s), cy: avBorne(cy, Math.max(110, a), Math.min(280, b)), gap: gapB(s) };
}
/** le passage se resserre : 165 px → 118 px (23 s) → 90 px (vers 7 min), toujours plus large que le traîneau et son rebond */
function avChemGap(t) { return t < 23.5 ? 165 - 2 * t : Math.max(90, 118 - .1 * (t - 23.5)); }
/** 🎁 le traîneau se balance (phase calculée depuis le début : la même pour tous) ; attente entre deux lâchers : 0,7 s → 0,24 s (vers 61 s), puis de moins en moins
    (0,03 s vers 4 min) : au-delà, c'est la règle « faisable » qui décide de ce qui peut tomber */
function avCadPh(t) { return 1.3 * t + (t < 120 ? .005 * t * t : 72 + 1.2 * (t - 120)); }
function avCadP(k) { return k < 184 / 3 ? Math.max(.24, .7 - k * .0075) : Math.max(.03, .24 - (k - 184 / 3) * .0015); }
function avCadFen(o) { return [o.ts + 266 / o.v, o.ts + 302 / o.v]; }
function avCadOk(G, neufs, tn) {
  const S = G.s, en = S.l.filter(o => o.y < 372 && o.ts !== undefined), tous = en.concat(neufs), qui = tn + AV_REACTION;
  for (const n of neufs) { const [na, nb] = avCadFen(n);
    for (const o of tous) { if (o === n || o.ch === n.ch || Math.abs(o.x - n.x) >= 90) continue; const [oa, ob] = avCadFen(o); if (Math.max(oa - nb, na - ob) < .15) return false; } }
  // deux cadeaux de suite (même déjà rattrapé, ou pas encore lâché) : on attrape le 1er au plus tôt, puis la hotte (1 100 px/s) va au 2e, en partant au plus tôt
  // quand on voit le 2e (0,25 s après son lâcher) ; à ±30 px (la hotte attrape à 38) et 0,02 s de marge
  const recents = (S.lances || []).filter(o => !o.ch && avCadFen(o)[1] > qui - 2).concat(en.filter(o => !o.ch), neufs.filter(o => !o.ch));
  for (const n of neufs) { if (n.ch) continue; const [na, nb] = avCadFen(n);
    for (const o of recents) { if (o === n) continue; const [oa, ob] = avCadFen(o), d = (Math.abs(o.x - n.x) - 60) / 1100;
      if (oa <= na ? d > nb - Math.max(oa, qui) - .02 : d > ob - Math.max(na, o.ts + AV_REACTION) - .02) return false; } }
  const t1 = Math.max(...tous.map(o => avCadFen(o)[1])) + .05; if (t1 <= qui) return true;
  const bloque = l => (t, m) => l.forEach(o => { const [a, b] = avCadFen(o);
    if (o.ch) { if (t > a - .03 && t < b + .03) avEfface(m, 36, 4, o.x - 44, o.x + 44); }
    else if (Math.abs(t - (a + b) / 2) <= .005 + 1e-9) avGarde(m, 36, 4, o.x - 30, o.x + 30); });
  return avContient(avViable(36, 284, 4, 1100, qui, t1, .01, bloque(tous)), avViable(36, 284, 4, 1100, qui, t1, .01, bloque(en)));
}

/* ---------- Les jeux : { nom, ico, aide, vies (3 vies, sans chrono, ça accélère sans fin ; sinon jusqu'à l'erreur), unite, bas (plus petit = mieux), fmt, init, maj, dessin, toucher } ---------- */
/* AURORE-MOTEUR-DEBUT */
/** 🌌 « Suis l'aurore » (case du 18/12) : LE MOTEUR COMMUN, texte identique dans l'appli (js/10-avent.js) et le serveur (versus/Aurore.js) ; outils/tester-aurore.js
 *  vérifie qu'ils sont pareils au caractère près. Une lueur glisse le long d'une aurore qui ondule ; le doigt la suit 20 s. Toutes les 0,05 s, on note où est
 *  le doigt (ou « levé ») ; la ressemblance = la moyenne de exp(−(écart/SIG)²), en %. Le chemin est le même pour tout le monde (aucun hasard). */
var AURORE_MOTEUR = (function () {
  var HZ = 20, PREP = 2, DUREE = 20, N = HZ * DUREE, W = 320, H = 400, SIG = 14, SAUT = 80, LEVE = 4095;
  var B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  /** la hauteur du ruban de l'aurore à l'abscisse x, au temps t (s depuis le début de la partie notée) */
  function ruban(x, t) { var u = x / W; return 150 + 34 * Math.sin(6.2832 * (u * 1.15 + 0.11 * t)) + 16 * Math.sin(6.2832 * (u * 2.6 - 0.19 * t) + 1.3) + 10 * Math.sin(0.9 * t); }
  /** la lueur à suivre : [x, y] au temps t */
  function tete(t) { var x = 160 + 112 * Math.sin(0.62 * t - 1.2) + 26 * Math.sin(1.53 * t + 0.4); return [x, ruban(x, t)]; }
  /** la note d'un échantillon (0 à 1) : p = [x, y] ou null (doigt levé) */
  function note(p, k) { if (!p) return 0; var c = tete(k / HZ), dx = p[0] - c[0], dy = p[1] - c[1]; return Math.exp(-(dx * dx + dy * dy) / (SIG * SIG)); }
  /** la ressemblance (%, au dixième) d'une partie : pts = N échantillons ; un échantillon manquant compte 0 */
  function noter(pts) { var s = 0; for (var k = 0; k < N; k++) s += note(pts[k], k); return Math.round(1000 * s / N) / 10; }
  function coder(pts) { var o = ""; for (var k = 0; k < pts.length; k++) { var p = pts[k]; if (!p) { o += "____"; continue; }
    var x = Math.max(0, Math.min(W, Math.round(p[0]))), y = Math.max(0, Math.min(H, Math.round(p[1]))); o += B64[x >> 6] + B64[x & 63] + B64[y >> 6] + B64[y & 63]; } return o; }
  /** 🔓 15/12/2026 (Théo) : un relevé tel qu'il est gardé et noté, le MÊME calcul dans l'appli (à chaque relevé) et au serveur (en relisant la trace) :
   *  le doigt arrondi et ramené dans le cadre ; null si le doigt est levé, ou s'il « saute » de plus de SAUT depuis le relevé gardé d'avant (av) : ce relevé
   *  compte alors comme doigt levé (0 point), la partie n'est plus refusée ; le relevé suivant repart de zéro (comme après un doigt levé). */
  function garder(p, av) { if (!p) return null; var x = Math.max(0, Math.min(W, Math.round(p[0]))), y = Math.max(0, Math.min(H, Math.round(p[1])));
    if (av && Math.hypot(x - av[0], y - av[1]) > SAUT) return null; return [x, y]; }
  /** le tracé lu (ou null s'il est mal formé ou impossible : plus de N échantillons, hors du cadre) ; un doigt qui saute de plus de SAUT entre deux échantillons compte comme levé (garder) */
  function decoder(s) {
    if (typeof s !== "string" || s.length % 4 || s.length > 4 * N || !/^[A-Za-z0-9_-]*$/.test(s)) return null;
    var l = [], av = null;
    for (var i = 0; i < s.length; i += 4) {
      var x = B64.indexOf(s[i]) * 64 + B64.indexOf(s[i + 1]), y = B64.indexOf(s[i + 2]) * 64 + B64.indexOf(s[i + 3]);
      if (x === LEVE && y === LEVE) { l.push(null); av = null; continue; }
      if (x > W || y > H) return null;
      av = garder([x, y], av); l.push(av);
    }
    return l;
  }
  return { HZ: HZ, PREP: PREP, DUREE: DUREE, N: N, W: W, H: H, SIG: SIG, ruban: ruban, tete: tete, note: note, noter: noter, coder: coder, decoder: decoder, garder: garder };
})();
/* AURORE-MOTEUR-FIN */
const JEUX_AVENT = {
  cadeaux: { nom: "Les cadeaux du traîneau", ico: "🎁", vies: true, parcours: true, unite: "cadeaux", aide: "Glisse le doigt pour déplacer la hotte et attrape les cadeaux qui tombent du traîneau. 3 vies : un cadeau qui touche le sol ou un charbon attrapé en coûte une. Ça accélère sans fin !",
    init(G) { G.s.hx = 160; G.s.c = 160; G.s.l = []; G.s.p = .4; G.s.ph = 0; },
    // 🧭 02/12 (Théo) : même parcours pour tous (G.rp, instants nominaux tn) ; ✅ chaque lâcher est vérifié faisable (avCadOk) : sinon une autre place
    // (tirée aussi de G.rp), et en dernier recours le lâcher attend. Ça monte sans plafond : vitesse jusqu'à la limite humaine (0,35 s de chute),
    // puis lâchers plus serrés, plus de charbons (12 % → 60 %) et plus de doubles chutes (jusqu'à 95 %) ; la règle « faisable » garde le jouable.
    maj(G, dt) { const S = G.s; S.ph = (G.phS || 1) * avCadPh(G.t) + (G.ph0 || 0); S.tx = 160 + 115 * Math.sin(S.ph);   // ph0/phS : seulement les petits jeux (Noël : 0 et 1, inchangé)
      S.hx += avBorne(S.c - S.hx, -1100 * dt, 1100 * dt);   // la hotte suit le doigt, vite mais pas instantanément (1 100 px/s)
      S.p -= dt;
      while (S.p <= 0) { const tn = G.t + S.p, k = tn, txn = 160 + 115 * Math.sin((G.phS || 1) * avCadPh(tn) + (G.ph0 || 0));
        const objet = () => ({ x: 160, y: 70, ts: tn, v: Math.min(AV_CAD_VMAX, (110 + k * 4.5) * (1 + (G.rp() - .5) * Math.min(.3, k * .004))), ch: G.rp() < Math.min(.6, .12 + k * .002), col: AV_COUL[Math.floor(Math.random() * 6)] });
        const placer = (o, x) => { for (let i = 0; i < 6; i++) { o.x = avBorne(x(), 24, 296); if (avCadOk(G, [o], tn)) return true; } return false; };
        const mettre = o => { o.y = 70 + o.v * (G.t - tn); S.l.push(o); S.lances = (S.lances || []).filter(z => z.ts > tn - 4); S.lances.push(o); };
        const o1 = objet();
        if (!placer(o1, () => txn + (G.rp() - .5) * Math.min(170, k * 2))) { S.p += o1.ch ? avCadP(k) : .06; continue; }   // un charbon impossible à placer n'est pas lâché ; un cadeau attend 0,06 s
        mettre(o1);
        if (k > 25 && G.rp() < Math.min(.95, (k - 25) * .007)) { const o2 = objet(); if (placer(o2, () => txn + (G.rp() < .5 ? -1 : 1) * (70 + G.rp() * 90))) mettre(o2); }   // le traîneau en lâche parfois deux
        S.p += avCadP(k); }
      for (let i = S.l.length - 1; i >= 0; i--) { const o = S.l[i], y0 = o.y; o.y += o.v * dt;
        if (y0 <= 372 && o.y >= 336 && Math.abs(o.x - S.hx) < 38) { S.l.splice(i, 1); if (o.ch) G.perdre(); else { G.score++; G.son("pop"); avEclats(G, o.x, 350); } }
        else if (o.y > 386) { S.l.splice(i, 1); if (!o.ch) { G.perdre(true); avEclats(G, o.x, 380, "#FF5C6C"); } } } },
    dessin(G, c, dt) { const S = G.s; avFond(G, c); avNeige(G, c); avTraineau(c, S.tx || 160, 52, 1);
      S.l.forEach(o => o.ch ? avCharbon(c, o.x, o.y, 10) : avCadeau(c, o.x, o.y, 22, 20, o.col));
      avDessinFantomes(G, c);   // 👻 sous la hotte du joueur
      c.fillStyle = "#8C5A2B"; c.beginPath(); c.moveTo(S.hx - 36, 344); c.lineTo(S.hx + 36, 344); c.lineTo(S.hx + 28, 378); c.lineTo(S.hx - 28, 378); c.fill();
      c.strokeStyle = "#5E3A1A"; c.lineWidth = 2; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(S.hx + i * 13, 346); c.lineTo(S.hx + i * 11, 376); c.stroke(); }
      avMajEclats(G, c, dt); },
    toucher(G, x) { G.s.c = avBorne(x, 36, 284); },
    // 👻 v21.64 : la position notée (x de la hotte) et la silhouette du fantôme (pâle « toi », dorée pour le 1er)
    fantX: G => G.s.hx, fantY: 334, legY: 84, fantTxt: or => or ? "#FFE596" : "#E3EEFF",
    fantDessin(c, x, or) { c.fillStyle = or ? "#F2B705" : "#9FBDF5"; c.beginPath(); c.moveTo(x - 36, 344); c.lineTo(x + 36, 344); c.lineTo(x + 28, 378); c.lineTo(x - 28, 378); c.fill(); } },

  cheminees: { nom: "Le traîneau entre les cheminées", ico: "🛷", parcours: true, unite: "cheminées", aide: "Touche l'écran pour faire monter le traîneau. Passe entre les cheminées et les nuages, sans rien toucher.",
    // ✅ 02/12 : les cheminées sont posées sur la route tous les 201 px (comme avant à 130 px/s), mais la vitesse monte (130 → 600 px/s) et le passage se resserre ;
    // d'un passage A au suivant B, l'écart de hauteur reste faisable SANS rien prévoir d'avance (avChemEcart) : on part du milieu de A au pire moment
    // du rebond, avec seulement le temps entre le moment où l'on voit B (+0,25 s) ou la sortie de A, et l'entrée dans B ; l'écart peut s'allonger un peu pour ça
    init(G) { G.s.y = 170; G.s.vy = -150; G.s.o = []; G.s.d = 0; G.s.i = 0; },
    maj(G, dt) { const S = G.s, v = avChemV(G.t); S.vy += 720 * dt; S.y += S.vy * dt; S.d += v * dt;
      for (let der = S.o[S.o.length - 1]; !der || der.p - S.d < G.W + 30 + 201; der = S.o[S.o.length - 1]) {
        const i = S.i++; let cy = 110 + G.rp() * 170, p = G.W + 30 + 78, gap = avChemGap(.6);   // 🧭 hauteur du passage : G.rp
        if (der) { const e = avChemEcart(der, cy); p = e.p; cy = e.cy; gap = e.gap; }
        S.o.push({ p, x: p - S.d, gap, cy, i }); }
      S.o.forEach(o => { o.x = o.p - S.d; if (!o.ok && o.x + 28 < 62) { o.ok = true; G.score++; G.son("pop"); }
        if (o.x - 28 < 98 && o.x + 28 > 62 && (S.y + 11 > o.cy + o.gap / 2 || S.y - 11 < o.cy - o.gap / 2)) G.finir(); });
      S.o = S.o.filter(o => o.x > -50); if (S.y > G.H - 30 || S.y < -10) G.finir(); },
    dessin(G, c) { const S = G.s; avFond(G, c); avNeige(G, c);
      S.o.forEach(o => { avCheminee(c, o.x, o.cy + o.gap / 2, 48, G.H);
        c.fillStyle = "#C9D6EA"; c.beginPath(); c.ellipse(o.x, o.cy - o.gap / 2 - 30, 40, 34, 0, 0, 7); c.fill(); c.fillRect(o.x - 40, 0, 80, Math.max(0, o.cy - o.gap / 2 - 30));
        c.fillStyle = "#EAF4FF"; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(o.x + i * 12 - 4, o.cy - o.gap / 2 + 2); c.lineTo(o.x + i * 12, o.cy - o.gap / 2 + 12); c.lineTo(o.x + i * 12 + 4, o.cy - o.gap / 2 + 2); c.fill(); } });
      c.save(); c.translate(80, S.y); c.rotate(avBorne(S.vy / 900, -.4, .5)); avTraineau(c, 0, 0, .8); c.restore(); },
    toucher(G, x, y, t) { if (t === "down") { G.s.vy = -255; G.son("pop"); } } },

  renne: { nom: "Le renne pas comme les autres", ico: "🦌", vies: true, unite: "trouvés", aide: "Un renne n'est pas comme les autres (nez, bois, couleur ou sens). Touche-le avant la fin de la petite barre ! 3 vies : une erreur ou trop lent en coûte une. Le temps raccourcit sans fin.",
    init(G) { G.s.n = 3; avNouvelleGrille(G); },
    maj(G, dt) { const S = G.s; S.reste -= dt; if (S.reste <= 0) { G.perdre(true); avNouvelleGrille(G); } },
    dessin(G, c) { const S = G.s; avFond(G, c, false); avNeige(G, c); const n = S.n, z = 300 / n;
      for (let i = 0; i < n * n; i++) { const cx = 10 + (i % n + .5) * z, cy = 58 + (Math.floor(i / n) + .5) * z;
        c.fillStyle = "rgba(255,255,255,.07)"; avRond(c, cx - z / 2 + 3, cy - z / 2 + 3, z - 6, z - 6, 8); c.fill();
        avRenne(c, cx - z * .05, cy + z * .08, z / 62, i === S.d ? S.v : {}); }
      if (G.enJeu) avBarreLimite(c, S.reste, S.lim); },
    toucher(G, x, y, t) { if (t !== "down") return; const S = G.s, z = 300 / S.n, i = Math.floor((x - 10) / z), j = Math.floor((y - 58) / z);
      if (i < 0 || j < 0 || i >= S.n || j >= S.n) return;
      if (j * S.n + i === S.d) { G.score++; G.son("ok"); S.n = G.score >= 45 ? 8 : G.score >= 30 ? 7 : G.score >= 16 ? 6 : G.score >= 8 ? 5 : G.score >= 3 ? 4 : 3; avNouvelleGrille(G); }
      else G.perdre(true); } },

  pile: { nom: "La pile de cadeaux", ico: "📦", unite: "cadeaux", aide: "Touche l'écran pour lâcher le cadeau qui glisse. Ce qui dépasse tombe : empile le plus haut possible !",
    init(G) { G.s.p = [{ x: 160, w: 130, col: AV_COUL[0] }]; G.s.v = 120; G.s.cam = 0; G.s.ch = []; avPileCadeau(G, 1, 130); },
    maj(G, dt) { const S = G.s, c0 = S.c; c0.x += c0.d * c0.v * dt; if (c0.x + c0.w / 2 > 312) { c0.x = 312 - c0.w / 2; c0.d = -1; } if (c0.x - c0.w / 2 < 8) { c0.x = 8 + c0.w / 2; c0.d = 1; }
      const cible = Math.max(0, (S.p.length - 7) * 26); S.cam += (cible - S.cam) * Math.min(1, dt * 4);
      S.ch.forEach(o => { o.vy += 600 * dt; o.y += o.vy * dt; }); S.ch = S.ch.filter(o => o.y < G.H + 400); },
    dessin(G, c) { const S = G.s, base = G.H - 44 + S.cam; avFond(G, c); avNeige(G, c);
      S.p.forEach((b, i) => avCadeau(c, b.x, base - i * 26, b.w, 24, b.col));
      if (!G.fin) avCadeau(c, S.c.x, base - S.p.length * 26 - 34, S.c.w, 24, AV_COUL[S.p.length % 6]);
      S.ch.forEach(o => avCadeau(c, o.x, o.y, o.w, 24, o.col)); },
    toucher(G, x, y, t) { if (t !== "down") return; const S = G.s, h = S.p[S.p.length - 1], c0 = S.c, col = AV_COUL[S.p.length % 6], base = G.H - 44 + S.cam;
      const g = Math.max(c0.x - c0.w / 2, h.x - h.w / 2), d = Math.min(c0.x + c0.w / 2, h.x + h.w / 2);
      if (d - g < 4) { S.ch.push({ x: c0.x, y: base - S.p.length * 26, w: c0.w, vy: 0, col }); G.son("rate"); G.finir(); return; }
      if (Math.abs(c0.x - h.x) < 5) { S.p.push({ x: h.x, w: h.w, col }); G.son("ok"); avEclats(G, h.x, base - S.p.length * 26); }
      else { S.p.push({ x: (g + d) / 2, w: d - g, col }); const cote = c0.x > h.x ? 1 : -1; S.ch.push({ x: cote > 0 ? (d + c0.x + c0.w / 2) / 2 : (g + c0.x - c0.w / 2) / 2, y: base - (S.p.length - 1) * 26, w: c0.w - (d - g), vy: 0, col }); G.son("pop"); }
      G.score++; S.v = Math.min(260, S.v + 9); avPileCadeau(G, G.score % 2 ? -1 : 1, S.p[S.p.length - 1].w); } },

  boules: { nom: "Bataille de boules de neige", ico: "☃️", vies: true, parcours: true, unite: "lutins", aide: "Les lutins sortent de leurs abris de neige : touche-les pour leur lancer une boule avant qu'ils ne redescendent ! 3 vies : un lutin qui t'échappe ou un renne touché en coûte une.",
    init(G) { G.s.tr = [[60, 200], [160, 200], [260, 200], [60, 320], [160, 320], [260, 320]].map(([x, y]) => ({ x, y, h: 0, v: 0, type: "", vie: 0 })); G.s.p = .6; G.s.spl = []; G.s.pl = { t: -1e9, q: [] }; },
    maj(G, dt) { const S = G.s; S.p -= dt;
      S.tr.forEach(t => { if (!t.type) return; t.vie -= dt; t.h = avBorne(t.vie > .15 ? t.h + dt * 6 : t.h - dt * 6, 0, 1);
        if (t.vie <= 1e-6) { if (t.type === "lutin" && !t.touche) G.perdre(true); t.type = ""; } });
      // 🧭 même parcours : un abri est « réservé » jusqu'à la fin normale de son occupant (t.res), même si le joueur l'a touché avant ;
      // le choix de l'abri, lutin ou renne et l'attente suivante viennent de G.rp, aux instants nominaux tn (jamais de l'image ni des touchers)
      while (S.p <= 0) { const tn = G.t + S.p, libres = S.tr.filter(t => !t.type && !(t.res + .45 > tn + 1e-6));   // 06/12 (Théo) : un abri reste vide 0,45 s après son occupant, sinon à grande vitesse un renne surgit pile où l'on tape le lutin qui vient de partir
        // ✅ un lutin n'est lancé que si TOUS les lutins en cours restent touchables (0,25 s pour voir, un geste par 0,18 s) ; sinon c'est un renne (un piège)
        if (libres.length) { const t = libres[Math.floor(G.rp() * libres.length)], vie = Math.max(.6, 1.4 - tn * .012); let type = G.rp() < Math.min(.6, .2 + tn * .001) ? "renne" : "lutin";
          if (type === "lutin" && (tn - (S.dl ?? -9) < .4 || !avFile(S.pl, tn, [tn + .05 + AV_REACTION, tn + vie - .04]))) type = "renne";   // 06/12 (Théo) : au plus un lutin toutes les 0,4 s (avant : jusqu'à 5 par seconde, injouable vers 60 lutins)
          if (type === "lutin") S.dl = tn;
          t.type = type; t.res = tn + vie; t.vie = t.res - G.t; t.t0 = tn; t.h = 0; t.touche = false; }
        S.p += Math.max(.3, .8 - tn * .011) * (.75 + G.rp() * .5); }
      S.spl.forEach(s => s.v -= dt); S.spl = S.spl.filter(s => s.v > 0); },
    dessin(G, c) { const S = G.s; avFond(G, c, false); c.fillStyle = "#EAF4FF"; c.fillRect(0, 140, G.W, G.H - 140); avNeige(G, c);
      S.tr.forEach(t => { c.save(); c.beginPath(); c.rect(t.x - 50, t.y - 90, 100, 90); c.clip();
        if (t.type === "lutin") avLutin(c, t.x, t.y + 20 - t.h * 48, 1.3); else if (t.type === "renne") avRenne(c, t.x - 4, t.y + 30 - t.h * 46, 1.2, {});
        c.restore(); c.fillStyle = "#F8FBFF"; c.strokeStyle = "#B9D0EA"; c.lineWidth = 2; c.beginPath(); c.ellipse(t.x, t.y + 4, 48, 20, 0, Math.PI, 0); c.fill(); c.stroke(); });
      S.spl.forEach(s => { c.globalAlpha = Math.min(1, s.v * 2); c.fillStyle = "#fff"; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(s.x + Math.cos(i) * 12, s.y + Math.sin(i * 2) * 10, 5, 0, 7); c.fill(); } c.globalAlpha = 1; }); },
    toucher(G, x, y, t) { if (t !== "down") return; const S = G.s;
      const v = S.tr.find(o => o.type && !o.touche && o.h > .3 && Math.abs(x - o.x) < 40 && y < o.y + 10 && y > o.y - 80); S.spl.push({ x, y, v: .4 });
      if (!v) return; v.touche = true; if (v.type === "lutin") { G.score++; G.son("pop"); } else G.perdre(true); v.vie = Math.min(v.vie, .15); } },

  memory: { nom: "Le memory des boules de Noël", ico: "🔮", unite: "s", bas: true, chrono: true, fmt: s => s.toFixed(1).replace(".", ",") + " s", aide: "Retourne deux boules à la fois et retrouve les 6 paires, le plus vite possible.",
    init(G) { G.s.k = avMelange([0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5]).map(id => ({ id, vu: false, ok: false })); G.s.sel = []; G.s.att = 0; },
    maj(G, dt) { const S = G.s; G.score = avChrono(G); if (S.att > 0) { S.att -= dt; if (S.att <= 0) { S.sel.forEach(i => S.k[i].vu = false); S.sel = []; } } },
    dessin(G, c) { const S = G.s; avFond(G, c, false); avNeige(G, c);
      S.k.forEach((k, i) => { const x = 22 + (i % 3) * 96, y = 64 + Math.floor(i / 3) * 80;
        c.fillStyle = k.ok ? "rgba(255,255,255,.1)" : k.vu ? "#F4FAFF" : "#C1121F"; avRond(c, x, y, 84, 70, 10); c.fill();
        if (k.vu || k.ok) avBoule(c, x + 42, y + 38, 20, AV_COUL[k.id], k.id % 5);
        else { c.strokeStyle = "#F7CF55"; c.lineWidth = 2; avRond(c, x + 6, y + 6, 72, 58, 7); c.stroke(); avFlocon(c, x + 42, y + 35, 12, "rgba(255,255,255,.7)"); } }); },
    toucher(G, x, y, t) { if (t !== "down") return; const S = G.s; if (S.att > 0 || S.sel.length >= 2) return;
      const i = Math.floor((x - 22) / 96), j = Math.floor((y - 64) / 80); if (i < 0 || i > 2 || j < 0 || j > 3) return;
      const n = j * 3 + i, k = S.k[n]; if (!k || k.vu || k.ok) return; k.vu = true; S.sel.push(n); G.son("pop");
      if (S.sel.length === 2) { const [a, b] = S.sel.map(z => S.k[z]);
        if (a.id === b.id) { a.ok = b.ok = true; S.sel = []; G.son("ok"); if (S.k.every(z => z.ok)) { G.score = avChrono(G); G.finir(); } } else S.att = .7; } } },

  flocons: { nom: "Attrape les flocons", ico: "❄️", vies: true, parcours: true, unite: "flocons", aide: "Touche les flocons avant qu'ils ne fondent au sol. Les flocons dorés valent 3 ! 3 vies : chaque flocon qui fond en coûte une. Il en tombe de plus en plus.",
    init(G) { G.s.f = []; G.s.p = 0; G.s.fl = { t: -1e9, q: [] }; },
    maj(G, dt) { const S = G.s; S.p -= dt;
      // 🧭 G.rp ; ✅ un flocon ne tombe que si tous ceux en l'air restent attrapables (0,25 s pour voir, un geste par 0,18 s) ; sinon il attend un peu.
      // Il naît sous la barre du score (y 58). Vitesse jusqu'à 700 px/s (0,45 s de chute : la limite humaine, vers 5 min), et les flocons se serrent de plus en plus (sans plafond avant le jouable)
      while (S.p <= 0) { const tn = G.t + S.p, x = 30 + G.rp() * 260, f = { x, x0: x, y: 58, v: Math.min(700, 45 + G.rp() * 40 + tn * 2.2), w: G.rp() * 6, or: G.rp() < .12, r: 13 + G.rp() * 6, t0: tn };
        if (avFile(S.fl, tn, [tn + AV_REACTION, tn + 316 / f.v - .03])) { f.y = 58 + f.v * (G.t - tn); S.f.push(f); S.p += tn < 73.85 ? Math.max(.12, .6 - tn * .0065) : Math.max(.02, .12 - (tn - 73.85) * .0005); } else S.p += .04; }
      S.f.forEach(f => { f.y += f.v * dt; f.x += Math.sin(G.t * 2 + f.w) * 22 * dt; });
      for (let i = S.f.length - 1; i >= 0; i--) if (S.f[i].y >= G.H - 26) { const f = S.f[i]; S.f.splice(i, 1); G.perdre(true); avEclats(G, f.x, G.H - 30, "#9FD3FF"); } },
    dessin(G, c, dt) { avFond(G, c); G.s.f.forEach(f => avFlocon(c, f.x, f.y, f.r, f.or ? "#F7CF55" : "#fff")); avMajEclats(G, c, dt); },
    toucher(G, x, y, t) { if (t !== "down") return; const S = G.s; let m = -1, dm = 30;
      S.f.forEach((f, i) => { const d = Math.hypot(f.x - x, f.y - y); if (d < dm) { dm = d; m = i; } });
      if (m < 0) return; const f = S.f[m]; S.f.splice(m, 1); G.score += f.or ? 3 : 1; G.son(f.or ? "ok" : "pop"); avEclats(G, f.x, f.y, f.or ? "#F7CF55" : "#fff"); } },

  chaussettes: { nom: "Les chaussettes par paires", ico: "🧦", vies: true, unite: "paires", aide: "Touche deux chaussettes identiques pour faire une paire, et vide la corde avant la fin de la petite barre. 3 vies : une erreur ou trop lent en coûte une. Le temps raccourcit sans fin.",
    init(G) { G.s.cordes = 0; avNouvellesChaussettes(G); },
    maj(G, dt) { const S = G.s; if (S.sh > 0) S.sh -= dt;
      if (S.l.every(z => z.ok) && !S.nv) { S.nv = .4; }
      if (S.nv) { S.nv -= dt; if (S.nv <= 0) avNouvellesChaussettes(G); return; }
      S.reste -= dt; if (S.reste <= 0) { G.perdre(true); avNouvellesChaussettes(G); } },
    dessin(G, c) { const S = G.s; avFond(G, c); avNeige(G, c);
      [150, 290].forEach(y => { c.strokeStyle = "#D9B27C"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, y - 34); c.quadraticCurveTo(160, y - 18, 320, y - 34); c.stroke(); });
      S.l.forEach((z, i) => { if (z.ok) return; const x = 35 + (i % 6) * 50 + (S.sh > 0 && S.err && S.err.includes(i) && !reduit ? Math.sin(G.horloge * 60) * 3 : 0), y = i < 6 ? 150 : 290;
        if (S.sel === i) { c.fillStyle = "rgba(247,207,85,.35)"; avRond(c, x - 22, y - 34, 44, 62, 8); c.fill(); }
        avChaussette(c, x + 3, y, 1.15, AV_COUL[z.c], z.m); });
      if (G.enJeu) avBarreLimite(c, S.nv ? S.lim : S.reste, S.lim); },
    toucher(G, x, y, t) { if (t !== "down") return; const S = G.s, r = y > 105 && y < 185 ? 0 : y > 245 && y < 325 ? 1 : -1; if (r < 0 || S.nv) return;
      const i = r * 6 + Math.round((x - 35) / 50); if (i < r * 6 || i > r * 6 + 5 || S.l[i].ok) return;
      if (S.sel === null || S.sel === i) { S.sel = i; G.son("pop"); return; }
      const a = S.l[S.sel], b = S.l[i];
      if (a.c === b.c && a.m === b.m) { a.ok = b.ok = true; G.score++; G.son("ok"); } else { S.sh = .35; S.err = [S.sel, i]; G.perdre(true); }
      S.sel = null; } },

  bonshommes: { nom: "La course des bonshommes de neige", ico: "⛄", unite: "s", bas: true, chrono: true, fmt: s => s.toFixed(1).replace(".", ",") + " s", aide: "Tape l'écran le plus vite possible pour faire avancer ton bonhomme (en bas, à ta couleur) jusqu'au drapeau, devant les lutins. Un doigt à la fois : un seul appui compte à chaque fois.",
    unDoigt: true,   // v21.71 (chasseur de failles) : plusieurs doigts posés ensemble = un seul toucher (le moteur ignore tout doigt posé pendant qu'un autre l'est déjà)
    init(G) { G.s.b = [0, 1, 2].map(() => ({ d: 0, v: 44 + Math.random() * 14 })); G.s.d = 0; G.s.arr = 0; },
    maj(G, dt) { const S = G.s; S.b.forEach(b => { if (b.d < 250) { b.d += b.v * dt * (.8 + Math.random() * .4); if (b.d >= 250) S.arr++; } }); if (avChrono(G) > 30) { G.score = 30; G.msg = "Les lutins t'attendent encore à l'arrivée !"; G.finir(); } },
    dessin(G, c) { const S = G.s; avFond(G, c, false); c.fillStyle = "#EAF4FF"; c.fillRect(0, 100, G.W, G.H - 100); avNeige(G, c);
      for (let i = 0; i < 4; i++) { c.strokeStyle = "rgba(80,120,170,.35)"; c.setLineDash([6, 6]); c.beginPath(); c.moveTo(0, 152 + i * 62); c.lineTo(G.W, 152 + i * 62); c.stroke(); c.setLineDash([]); }
      for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#111" : "#fff"; c.fillRect(290, 100 + i * 31, 10, 31); }
      S.b.forEach((b, i) => avLutin(c, 30 + b.d, 128 + i * 62, .95));
      avBonhomme(c, 30 + S.d, 318, 1, G.couleur); },
    toucher(G, x, y, t) { if (t !== "down") return; const S = G.s, mt = performance.now();
      if (S.der && G.t - S.der.t < AV_BONS_ECART && mt - S.der.r < AV_BONS_ECART * 1000) return;   // v21.71 : au moins 0,06 s entre deux touchers comptés
      S.der = { t: G.t, r: mt }; S.d = Math.min(250, S.d + 8.5); if (S.d >= 250) { const place = S.arr + 1; G.score = avChrono(G); G.msg = place === 1 ? "🥇 Premier devant les lutins !" : place + "e sur 4 : les lutins sont rapides !"; G.son("ok"); G.finir(); } } },

  guirlande: { nom: "La guirlande magique", ico: "💡", unite: "lumières", aide: "Regarde l'ordre dans lequel les ampoules s'allument, puis touche-les dans le même ordre. Une de plus à chaque tour ! À toi de jouer : 2 secondes au plus pour chaque ampoule (la petite barre).",
    init(G) { G.s.seq = [Math.floor(Math.random() * 4)]; G.s.i = 0; G.s.ph = "montre"; G.s.tm = .7; G.s.on = -1; G.s.k = 0; },
    maj(G, dt) { const S = G.s; S.tm -= dt;
      if (S.ph === "montre" && S.tm <= 0) { const pas = Math.max(.28, .5 - S.seq.length * .02);
        if (S.on >= 0) { S.on = -1; S.tm = .15; if (S.k >= S.seq.length) { S.ph = "joue"; S.i = 0; S.reste = AV_GUIR_LIM; } }
        else { S.on = S.seq[S.k++]; G.son("ton", S.on); S.tm = pas; } }
      if (S.ph === "joue") { if (S.on >= 0 && S.tm <= 0) S.on = -1;   // v21.71 (chasseur de failles) : 2 s au plus par toucher (plus le temps de tout noter sur un papier)
        S.reste -= dt; if (S.reste <= 0) { G.msg = "⏱️ Trop lent : 2 secondes au plus pour chaque ampoule !"; G.son("rate"); G.finir(); } }
      else if (S.ph === "pause" && S.tm <= 0) { S.ph = "montre"; S.k = 0; S.tm = .3; } },
    dessin(G, c) { const S = G.s, P = [[56, 220], [128, 250], [192, 250], [264, 220]], C = ["#E63946", "#2EC46B", "#F4B400", "#4C9AFF"]; avFond(G, c); avNeige(G, c);
      c.strokeStyle = "#1F7A4C"; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 170); c.bezierCurveTo(100, 230, 220, 230, 320, 170); c.stroke();
      P.forEach(([x, y], i) => { const on = S.on === i; c.fillStyle = "#555"; c.fillRect(x - 7, y - 40, 14, 12);
        if (on) { c.fillStyle = C[i]; c.globalAlpha = .35; c.beginPath(); c.arc(x, y, 46, 0, 7); c.fill(); c.globalAlpha = 1; }
        c.fillStyle = on ? C[i] : "rgba(255,255,255,.15)"; c.strokeStyle = C[i]; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y, 24, 30, 0, 0, 7); c.fill(); c.stroke(); });
      avTexte(c, S.ph === "joue" ? "À toi ! (" + S.i + " / " + S.seq.length + ")" : "Regarde bien…", 160, 330, 17, "#fff");
      if (S.ph === "joue" && G.enJeu) avBarreLimite(c, S.reste, AV_GUIR_LIM); },
    toucher(G, x, y, t) { const S = G.s; if (t !== "down" || S.ph !== "joue") return; const P = [[56, 220], [128, 250], [192, 250], [264, 220]];
      const k = P.findIndex(([px, py]) => Math.hypot(px - x, py - y) < 38); if (k < 0) return;
      S.on = k; S.tm = .25; G.son("ton", k);
      if (k !== S.seq[S.i]) { G.son("rate"); G.finir(); return; }
      S.i++; S.reste = AV_GUIR_LIM; if (S.i >= S.seq.length) { G.score = S.seq.length; S.seq.push(Math.floor(Math.random() * 4)); S.ph = "pause"; S.tm = .8; } } },

  livraison: { nom: "Livraison par la cheminée", ico: "🏠", vies: true, parcours: true, unite: "livrés", aide: "Le traîneau survole les toits : touche l'écran pour lâcher un cadeau pile dans chaque cheminée. 3 vies : une cheminée qui passe sans son cadeau en coûte une. Ça accélère sans fin !",
    // 🧭 les maisons sont posées sur la route (m.p, position fixe) dans l'ordre et aux écarts tirés par G.rp ; S.d = chemin parcouru ; à l'écran x = p − d
    init(G) { G.s.m = []; G.s.c = []; G.s.d = 0; let x = 200; while (x < 560) { G.s.m.push(avMaison(x, G.rp)); x += 150 + G.rp() * 50; } },
    maj(G, dt) { const S = G.s, v = avLivV(G.t); S.d += v * dt; S.m.forEach(m => m.x = m.p - S.d); S.m = S.m.filter(m => m.x > -80);
      for (let der = S.m[S.m.length - 1]; !der || der.x < 400; der = S.m[S.m.length - 1]) { const te = der ? avLivTau(der) : G.t, m = avMaison((der ? der.p : 300 + S.d) + 150 + G.rp() * 50, G.rp, te); avLivEcart(S.m, m); m.x = m.p - S.d; S.m.push(m); }   // ✅ toujours au moins 80 px de vide entre deux maisons (70 px de large) : aucune cheminée cachée
      S.c.forEach(o => { o.vy += 520 * dt; o.y += o.vy * dt;
        S.m.forEach(m => { const cx = m.x + m.cx, top = G.H - 40 - m.h - 26; if (!o.fin && !m.servie && o.y >= top && o.y - o.vy * dt < top && Math.abs(o.x - cx) < 13) { o.fin = 1; m.servie = true; G.score++; G.son("ok"); avEclats(G, cx, top); } });
        if (!o.fin) { const m = S.m.find(z => o.x > z.x - 2 && o.x < z.x + 72); const sol = m ? G.H - 40 - m.h - 6 : G.H - 40; if (o.y >= sol) { o.fin = 2; G.son("pop"); } } });
      S.c = S.c.filter(o => !o.fin);
      S.m.forEach(m => { if (!m.servie && !m.ratee && m.x + m.cx < 80 - 14) { m.ratee = true; G.perdre(true); } }); },   // la cheminée est passée : plus aucun cadeau ne peut l'atteindre
    dessin(G, c, dt) { const S = G.s; avFond(G, c); avNeige(G, c);
      S.m.forEach(m => { const y = G.H - 40 - m.h;
        c.fillStyle = m.col; c.fillRect(m.x, y, 70, m.h + 10); c.fillStyle = "#5A2E1F"; c.beginPath(); c.moveTo(m.x - 6, y + 2); c.lineTo(m.x + 35, y - 20); c.lineTo(m.x + 76, y + 2); c.fill();
        c.fillStyle = "#F4FAFF"; c.beginPath(); c.moveTo(m.x - 6, y + 2); c.lineTo(m.x + 35, y - 20); c.lineTo(m.x + 76, y + 2); c.lineTo(m.x + 70, y + 2); c.lineTo(m.x + 35, y - 15); c.lineTo(m.x, y + 2); c.fill();
        c.fillStyle = m.servie ? "#FFD36E" : m.ratee ? "#3A3F4A" : "#C9A24A"; c.fillRect(m.x + 12, y + 18, 14, 14); c.fillRect(m.x + 44, y + 18, 14, 14); });   // fenêtres : allumées une fois livrée, éteintes si ratée
      S.m.forEach(m => { const y = G.H - 40 - m.h; avCheminee(c, m.x + m.cx, y - 26, 22, y + 2); });   // ✅ les cheminées par-dessus tout (jamais cachées)
      S.c.forEach(o => avCadeau(c, o.x, o.y, 16, 14, o.col));
      avTraineau(c, 80, 70 + (reduit ? 0 : Math.sin(G.horloge * 3) * 4), .9); avMajEclats(G, c, dt); },
    toucher(G, x, y, t) { if (t !== "down" || G.s.c.length >= 2) return; G.s.c.push({ x: 80, y: 84, vy: 0, col: AV_COUL[Math.floor(Math.random() * 6)] }); G.son("pop"); } },

  rennes: { nom: "Compte les rennes", ico: "🔢", unite: "manches", vies: true, manches: true, neuf: "❤️ Nouveau : sans fin, avec 3 vies",
    fmt: v => avRenFmt(v), court: v => avRenCourt(v), clas: v => avRenClas(v), axe: v => jxNombre(Math.round(v / AV_REN_K * 10) / 10), hud: G => avRenHud(G), reste: (s, but) => avRenReste(s, but),   // 🔢 axe : la courbe d'un record, en manches
    aide: "Un troupeau passe à toute vitesse. Compte seulement les rennes (avec leurs bois) : pas les lutins, ni les biches (sans bois). Puis touche le bon nombre. Chaque manche est plus dure, sans fin. 3 vies : une erreur en coûte une. À égalité de manches, le plus rapide à répondre passe devant.",
    init(G) { avRenInit(G); }, maj(G, dt) { avRenMaj(G, dt); }, toucher(G, x, y, t) { avRenToucher(G, x, y, t); },
    dessin(G, c) { const S = G.s; avFond(G, c); avNeige(G, c);
      if (S.ph === "defile") S.l.forEach(o => { const x = -40 + (S.tm - o.d) * o.v; if (x > -40 && x < G.W + 40) { if (o.lutin) avLutin(c, x, o.y, .9); else avRenne(c, x, o.y, 1.05, o.sosie ? { pas: S.tm * 14, sansBois: true, nezBrun: true, clair: true } : { pas: S.tm * 14 }); } });
      else avRenChoix(G, c, "renne", "rennes", "#F7CF55");
      avRenManche(G, c); } },

  aurore: { nom: "Dessine ton aurore boréale", ico: "🌌", libre: true, aide: "Glisse le doigt dans le ciel : tu peins une aurore boréale qui ondule au-dessus des sapins. Pas de score, juste pour le plaisir.",
    init(G) { G.s.tr = []; G.s.h = 120; },
    maj() { },
    dessin(G, c) { const S = G.s; avFond(G, c); c.globalCompositeOperation = "lighter";
      S.tr.forEach(tr => { for (let i = 1; i < tr.length; i++) { const a = tr[i - 1], b = tr[i], o = reduit ? 0 : Math.sin(G.horloge * 1.6 + i * .25) * 3;
        c.strokeStyle = "hsla(" + b[2] + ",90%,60%,.16)"; c.lineWidth = 30; c.lineCap = "round"; c.beginPath(); c.moveTo(a[0], a[1] + o); c.lineTo(b[0], b[1] + o); c.stroke();
        c.strokeStyle = "hsla(" + b[2] + ",95%,70%,.5)"; c.lineWidth = 7; c.beginPath(); c.moveTo(a[0], a[1] + o); c.lineTo(b[0], b[1] + o); c.stroke(); } });
      c.globalCompositeOperation = "source-over";
      [[40, 352, 1.4], [92, 360, 1.1], [236, 356, 1.3], [290, 362, 1]].forEach(([x, y, s]) => avSapin(c, x, y, s)); avNeige(G, c); },
    toucher(G, x, y, t) { const S = G.s; if (t === "down") { S.tr.push([]); }
      if (t === "up" || !S.tr.length) return; S.h = (S.h + 2.2) % 360; S.tr[S.tr.length - 1].push([x, y, S.h]);
      let n = S.tr.reduce((a, z) => a + z.length, 0); while (n > 1400 && S.tr.length) { n -= S.tr[0].length; S.tr.shift(); } } },

  /* 🌌 (Théo, 05/12/2026) « Suis l'aurore », à la place du dessin libre (case du 18) : l'admin seul tant que VS_AVENT_NOUVEAU_18 ≠ « oui » (les joueurs gardent
     « Dessine ton aurore boréale »). Score = % de ressemblance (AURORE_MOTEUR, rejoué par le serveur). v24.13 (Théo, 18/12) : 5·3·2·1 comme les autres jeux (avant : +2 au 1er seul). */
  suisaurore: { nom: "Suis l'aurore", ico: "🌌", unite: "%", pasLisse: true,   // 🌌 (14/12) pasLisse : la lueur ne saute plus (avPasLisse)
    fmt: v => (Math.round(v * 10) / 10).toFixed(1).replace(".", ",") + " %",
    aide: "Une lueur glisse le long de l'aurore boréale. Pose ton doigt sur la poignée, sous la lueur : ton rond est juste au-dessus. Garde la lueur dans ton rond 20 secondes sans lever le doigt : plus tu colles à elle, plus ton % de ressemblance monte. Très dur ! Comme les autres jeux : 5, 3, 2, 1 points dans la course au roi de Noël.",
    preuveTrace(G) { return AURORE_MOTEUR.coder(G.s.pts); },
    init(G) { const S = G.s; S.pts = []; S.doigt = null; S.main = null; S.som = 0; S.trail = []; },
    maj(G, dt) { const S = G.s, M = AURORE_MOTEUR, tj = G.t - M.PREP;
      while (tj >= 0 && S.pts.length < M.N && tj >= S.pts.length / M.HZ) { const p = M.garder(S.doigt, S.pts.length ? S.pts[S.pts.length - 1] : null); S.som += M.note(p, S.pts.length); S.pts.push(p);   // 🔓 15/12 : un doigt qui « saute » compte comme levé (0 point), comme au serveur (garder)
        if (p) { S.trail.push(p); if (S.trail.length > 16) S.trail.shift(); } else S.trail.length = 0; }
      G.score = S.pts.length ? Math.round(1000 * S.som / S.pts.length) / 10 : 0;
      if (S.pts.length >= M.N) { G.score = M.noter(S.pts); G.msg = "🌌 Ta trace ressemble à " + avFmt(G.J, G.score) + " à l'aurore."; G.finir(); } },
    dessin(G, c) { const S = G.s, M = AURORE_MOTEUR, tj = Math.max(0, G.t - M.PREP), ht = G.enJeu || G.fin ? tj : G.horloge * .5; avFond(G, c);   // 🌌 (14/12) à la fin, l'aurore s'arrête avec la lueur (avant : elle repartait seule et la lueur n'était plus dessus)
      c.globalCompositeOperation = "lighter";   // le voile de l'aurore : des rayons verticaux qui suivent le ruban, puis le ruban lui-même
      for (let x = -6; x <= G.W + 6; x += reduit ? 16 : 8) { const y = M.ruban(x, ht), g = c.createLinearGradient(0, y - 70, 0, y + 14), a = .10 + .06 * Math.sin(x * .07 + G.horloge * 1.3);
        g.addColorStop(0, "rgba(140,90,255,0)"); g.addColorStop(.55, "rgba(90,255,180," + a.toFixed(3) + ")"); g.addColorStop(1, "rgba(60,255,160,0)"); c.fillStyle = g; c.fillRect(x - 5, y - 70, 10, 84); }
      [[26, "rgba(60,255,170,.10)"], [12, "rgba(110,255,200,.28)"], [3, "rgba(220,255,240,.75)"]].forEach(([l, col]) => { c.strokeStyle = col; c.lineWidth = l; c.lineCap = "round"; c.beginPath();
        for (let x = 0; x <= G.W; x += 6) { const y = M.ruban(x, ht); if (x) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); });
      c.globalCompositeOperation = "source-over";
      [[40, 352, 1.4], [92, 360, 1.1], [236, 356, 1.3], [290, 362, 1]].forEach(([x, y, s]) => avSapin(c, x, y, s)); avNeige(G, c);
      if (!G.enJeu && !G.fin) return;
      const L = M.tete(tj), pr = G.enJeu && G.t < M.PREP, pul = 1 + .18 * Math.sin(G.horloge * 7);   // la lueur : un halo doré, un anneau plus grand que le doigt
      const h = c.createRadialGradient(L[0], L[1], 0, L[0], L[1], 30); h.addColorStop(0, "rgba(255,250,210,.95)"); h.addColorStop(.35, "rgba(255,226,120,.55)"); h.addColorStop(1, "rgba(255,200,80,0)");
      c.fillStyle = h; c.beginPath(); c.arc(L[0], L[1], 30, 0, 7); c.fill();
      c.strokeStyle = "rgba(255,240,180,.9)"; c.lineWidth = 2; c.beginPath(); c.arc(L[0], L[1], 24 * (pr ? pul : 1), 0, 7); c.stroke();
      S.vu = L; S.vuPoignee = null;   // ce qui est dessiné (lu par les tests)
      if (S.trail.length > 1 || (S.trail.length && S.doigt)) { c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 3; c.beginPath(); S.trail.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); if (S.doigt) c.lineTo(S.doigt[0], S.doigt[1]); c.stroke(); }   // 🌌 (14/12) le sillage finit au rond (avant : il avançait par bonds de 0,05 s)
      if (S.doigt) { const d = Math.hypot(S.doigt[0] - L[0], S.doigt[1] - L[1]), ok = d < M.SIG, moy = d < 2.2 * M.SIG, col = pr ? "rgba(255,255,255,.85)" : ok ? "#5BFFB0" : moy ? "#FFD25A" : "#FF6B7A";   // le retour : vert collé, jaune proche, rouge loin (blanc au compte à rebours)
        c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.arc(S.doigt[0], S.doigt[1], 32, 0, 7); c.stroke();
        if (S.main) avPoignee(c, S.doigt[0], S.doigt[1], 32, S.main[0], S.main[1], col); }   // 🌌 la poignée tenue : le doigt dessous, le rond au-dessus
      else if (G.enJeu && !document.documentElement.classList.contains("ordi")) { S.vuPoignee = [L[0], L[1] + AV_POIGNEE]; avPoignee(c, L[0], L[1], 24, L[0], L[1] + AV_POIGNEE, "rgba(255,240,180,.95)", true, G.horloge); }   // 🌌 doigt levé : la poignée pend sous la lueur, on la reprend là
      if (pr) { avTexte(c, document.documentElement.classList.contains("ordi") ? "Clique sur la lueur et garde le bouton appuyé" : "Pose ton doigt sur la poignée", 160, 290, 17); avTexte(c, String(Math.ceil(M.PREP - G.t)), 160, 324, 30, "#FFE58A"); }
      else if (G.enJeu) { const r = Math.max(0, M.DUREE - tj); c.fillStyle = "rgba(0,0,0,.45)"; avRond(c, 232, 8, 80, 28, 14); c.fill(); avTexte(c, "⏱ " + Math.ceil(r) + " s", 272, 22, 15); } },
    toucher(G, x, y, t, type) { const S = G.s; if (t === "up") { S.doigt = S.main = null; return; } const r = avRondPoignee(x, y, type); S.doigt = r.rond; S.main = r.main; } },   // 🌌 (14/12) au doigt, le rond est AV_POIGNEE au-dessus (la poignée)

  luge: { nom: "La descente en luge", ico: "🛝", parcours: true, unite: "m", aide: "Glisse le doigt à gauche et à droite pour éviter les sapins et les rochers. Va le plus loin possible !",
    init(G) { G.s.x = 160; G.s.c = 160; G.s.o = []; G.s.p = .6; G.s.d = 0; G.s.tr = []; },
    maj(G, dt) { const S = G.s, v = avLugeV(G.t); S.d += v * dt; G.score = Math.floor(S.d / 10); S.x += (S.c - S.x) * Math.min(1, dt * 9); S.p -= dt;
      while (S.p <= 0) { const tn = G.t + S.p; let o = null;   // 🧭 sapins et rochers : G.rp ; ✅ un obstacle n'est posé que s'il laisse toujours un chemin
        for (let i = 0; i < 6 && !o; i++) { const c = { x: 20 + G.rp() * 280, y: G.H + 30, r: 16 + G.rp() * 6 + avLugeR(tn), roc: G.rp() < .3, t0: tn }; if (avLugeOk(S.o, c)) o = c; }
        if (!o) { const bord = G.rp() < .5; for (const x of bord ? [16, 304] : [304, 16]) { const c = { x, y: G.H + 30, r: 14, roc: true, t0: tn }; if (!o && avLugeOk(S.o, c)) o = c; } }   // ✅ sinon un petit rocher au bord
        if (o) { S.o.push(o); S.p += avLugeP(tn);
          if (G.rp() < Math.min(.6, Math.max(0, tn - 120) * .004)) for (let i = 0; i < 3; i++) {   // ✅ après 2 min, de plus en plus souvent deux obstacles côte à côte (si ça passe toujours)
            const c = { x: 20 + G.rp() * 280, y: G.H + 30, r: 16 + G.rp() * 6 + avLugeR(tn), roc: G.rp() < .3, t0: tn }; if (avLugeOk(S.o, c)) { S.o.push(c); break; } } }
        else S.p += .05; }
      S.o.forEach(o => o.y = G.H + 30 - (avLugeD(G.t) - avLugeD(o.t0))); S.o = S.o.filter(o => o.y > -40);   // la position vient du temps (pas de l'image affichée)
      S.tr.unshift([S.x, 100]); S.tr.forEach(p => p[1] -= v * dt); S.tr = S.tr.slice(0, 40);
      if (S.o.some(o => Math.hypot(o.x - S.x, o.y - 104) < o.r + 10)) { G.son("rate"); G.finir(); } },
    dessin(G, c) { const S = G.s; c.fillStyle = "#EEF6FF"; c.fillRect(0, 0, G.W, G.H);
      c.strokeStyle = "rgba(120,160,210,.45)"; c.lineWidth = 2; [-6, 6].forEach(dx => { c.beginPath(); S.tr.forEach((p, i) => i ? c.lineTo(p[0] + dx, p[1]) : c.moveTo(p[0] + dx, p[1])); c.stroke(); });
      S.o.forEach(o => { if (o.roc) { c.fillStyle = "#7D8794"; c.beginPath(); c.ellipse(o.x, o.y, o.r, o.r * .75, 0, 0, 7); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.ellipse(o.x - 3, o.y - o.r * .5, o.r * .7, o.r * .3, 0, 0, 7); c.fill(); } else avSapin(c, o.x, o.y + 10, o.r / 16); });
      avDessinFantomes(G, c);   // 👻 sous la luge du joueur
      c.save(); c.translate(S.x, 104); c.rotate(avBorne((S.c - S.x) / 120, -.5, .5));
      c.fillStyle = "#C1121F"; avRond(c, -12, -16, 24, 34, 6); c.fill(); c.strokeStyle = "#F7CF55"; c.lineWidth = 3; c.beginPath(); c.moveTo(-10, 20); c.lineTo(-10, -18); c.moveTo(10, 20); c.lineTo(10, -18); c.stroke();
      c.fillStyle = G.couleur || "#4C9AFF"; c.beginPath(); c.arc(0, 2, 8, 0, 7); c.fill(); c.restore(); avNeige(G, c); },
    toucher(G, x) { G.s.c = avBorne(x, 16, 304); },
    // 👻 v21.64 : la position notée (x de la luge) et la silhouette du fantôme (pâle « toi », dorée pour le 1er), sur la neige claire
    fantX: G => G.s.x, fantY: 76, legY: 44, fantTxt: or => or ? "#9A6B00" : "#33508A",
    fantDessin(c, x, or) { c.fillStyle = or ? "#E0A800" : "#5C77B0"; avRond(c, x - 12, 88, 24, 34, 6); c.fill(); c.beginPath(); c.arc(x, 106, 8, 0, 7); c.fillStyle = or ? "#FFF1B8" : "#DCE6FA"; c.fill(); } },

  gobelets: { nom: "Où est le cadeau ?", ico: "🎅", unite: "manches", manches: true,
    // ⏱️ 15/12/2026 (équilibre) : à égalité de manches, le plus rapide à répondre passe devant (plus jamais « le premier arrivé ») : même score que
    // « Compte les rennes » (manches × 100 000 + (99 999 − dixièmes de réponse), plancher 0,2 s par manche, avRenScore), même écriture « 9 · 12,4 s »
    fmt: v => avRenFmt(v), court: v => avRenCourt(v), clas: v => avRenClas(v), axe: v => jxNombre(Math.round(v / AV_REN_K * 10) / 10), hud: G => avGobHud(G), reste: (s, but) => avRenReste(s, but),
    aide: "Le cadeau se cache sous un bonnet, puis les bonnets se mélangent. Suis-le des yeux et touche le bon bonnet ! Puis de plus en plus de bonnets, de plus en plus vite. À égalité de manches, le plus rapide à répondre passe devant.",
    // 👁️ 06/12/2026 (contrôle « suivi à l'œil » image par image, comme le chat sous les tasses de mars) : un à-coup du téléphone ralentit le jeu
    // un instant au lieu de faire sauter les bonnets (pasMax) ; l'échange des deux bonnets des bouts prend 1,4 × le temps (jamais plus vite
    // qu'un échange entre voisins) ; les bonnets qui bougent passent nettement au-dessus / au-dessous de celui du milieu (± 44 px)
    // 🔥 08/12/2026 (Théo : « j'arrive pas à perdre… c'est toujours la même chose ») : les 5 premières manches n'ont pas changé ; puis un 4e bonnet
    // (6e manche), un 5e (13e), deux échanges à la fois de temps en temps (dès la 10e, de plus en plus souvent), des échanges un peu plus vifs
    // (0,2 s → 0,15 s de la 7e à la 20e ; version douce choisie par Théo le 08/12) et toujours 2 échanges de plus par manche. Toujours suivi à l'œil : aucun bonnet ne file à plus de
    // 650 px/s (le plus vif d'avant), deux échanges à la fois ne se croisent jamais (outils-tests/tavent-gobelets.js, image par image)
    pasMax: .034,
    init(G) { G.s.r = 0; G.s.trep = 0; avNouveauMelange(G); },
    maj(G, dt) { const S = G.s; S.tm += dt;
      if (S.ph === "montre" && S.tm > 1.1) { S.ph = "melange"; S.tm = 0; S.k = 0; }
      else if (S.ph === "melange") { if (S.tm >= avDureeEchange(S, S.k)) { S.tm = 0; for (const [a, b] of S.sw[S.k]) { const ia = S.pos.indexOf(a), ib = S.pos.indexOf(b); S.pos[ia] = b; S.pos[ib] = a; } S.k++; if (S.k >= S.sw.length) { S.ph = "choix"; S.tc = S.tm; S.tr = avRenMaintenant(); } } }   // ⏱️ le temps de réponse part d'ici
      else if (S.ph === "rep" && S.tm > 1.1) { if (S.bon) { S.r++; avNouveauMelange(G); } else G.finir(); } },
    dessin(G, c) { const S = G.s, P = avGobPlaces(S.N); avFond(G, c); avNeige(G, c);
      c.fillStyle = "#6B4423"; c.fillRect(20, 268, 280, 12);
      avGobEtat(S).forEach(({ i, x, y }) => { let lev = 0;
        if ((S.ph === "montre") || (S.ph === "rep" && (i === S.cad || i === S.choix))) lev = 46;
        if (i === S.cad && lev) avCadeau(c, x, 254, 30, 26, "#2A9D8F");
        avBonnet(c, x, y - lev, P.s, "#C1121F"); });   // v21.71 (chasseur de failles) : tous les bonnets de la même couleur (la couleur ne trahit plus la réponse)
      const neuf = S.r === 5 || S.r === 12 ? "Un bonnet de plus ! Regarde bien…" : "Regarde bien…", double = S.r === AV_GOB_DOUBLE && S.ph === "melange" && S.sw.some(p => p.length > 1);
      avTexte(c, S.ph === "choix" ? "Où est le cadeau ?" : S.ph === "rep" ? (S.bon ? "Trouvé !" : "Raté…") : S.ph === "montre" ? neuf : double ? "👀 Deux échanges à la fois !" : "", 160, 120, S.ph === "montre" && neuf.length > 15 ? 17 : 20);
      avTexte(c, "Manche " + (S.r + 1) + (S.N > 3 ? " · " + S.N + " bonnets" : ""), 160, 56, 13, "rgba(255,255,255,.85)"); },
    toucher(G, x, y, t) { const S = G.s; if (t !== "down" || S.ph !== "choix") return; const P = avGobPlaces(S.N), slot = P.x.findIndex(px => Math.abs(px - x) < P.g / 2 - (S.N === 3 ? 1 : 0)); if (slot < 0 || y < 170 || y > 300) return;
      S.choix = S.pos.indexOf(slot); S.bon = S.choix === S.cad;
      if (S.bon) { S.trep += Math.max(0, S.tm - (S.tc || 0), S.tr ? avRenMaintenant() - S.tr : 0); G.score = avRenScore(S.r + 1, S.trep); G.son("ok"); } else G.son("rate"); S.ph = "rep"; S.tm = 0; } },   // ⏱️ le plus long des deux : temps de jeu ou temps réel (comme les rennes)

  // v20.62 (Théo, 25/11) · 17e jeu, à la place de « Devine qui… » : trier les biscuits qui sortent du four (bonshommes à gauche, sapins à droite)
  biscuits: { nom: "Les biscuits du Père Noël", ico: "🍪", vies: true, parcours: true, unite: "biscuits", aide: "Un biscuit sort du four : touche à gauche pour un bonhomme, à droite pour un sapin. 3 vies : un biscuit mal trié ou qui brûle au fond en coûte une. Ils tombent de plus en plus vite !",
    init(G) { G.s.b = null; G.s.p = .4; G.s.ok = [0, 0]; G.s.brule = null; },
    maj(G, dt) { const S = G.s; if (S.brule) { S.brule.v -= dt; if (S.brule.v <= 0) S.brule = null; }
      if (!S.b) { S.p -= dt; if (S.p <= 0) { S.n = (S.n || 0) + 1; S.b = { x: 160, y: 92, k: G.rp() < .5 ? 0 : 1, c: null, a: (G.rp() - .5) * .5, i: S.n }; S.b.x += (G.rp() - .5) * 2 * Math.min(60, Math.max(0, G.t - 119.5) * .2); } return; }   // 🧭 le n-ième biscuit est le même pour tous (G.rp) ; il sort quand le précédent est trié
      const b = S.b;
      if (b.c !== null) { b.x += ((b.c ? 250 : 70) - b.x) * Math.min(1, dt * 9); b.y += Math.min(900, 420 + 2 * Math.max(0, G.t - 119.5)) * dt; b.a += dt * (b.c ? 4 : -4);
        if (b.y >= 318) { if (b.k === b.c) { G.score++; S.ok[b.c]++; G.son("pop"); avEclats(G, b.x, 322, b.k ? "#2E8B57" : "#D9A066"); } else G.perdre(true); S.b = null; S.p = Math.max(.02, .12 - .0005 * Math.max(0, G.t - 119.5)); } }
      else { b.y += Math.min(AV_BISC_VMAX, 90 + G.t * 6) * dt; b.a += dt * (.6 + .01 * Math.max(0, G.t - 119.5)); if (b.y >= 318) { S.brule = { x: b.x, y: 318, k: b.k, a: b.a, v: .5 }; G.perdre(true); S.b = null; S.p = .2; } } },
    dessin(G, c, dt) { const S = G.s; avFond(G, c);
      // le four : briques, porte vitrée qui rougeoie
      c.fillStyle = "#7A3B2A"; avRond(c, 100, 40, 120, 62, 10); c.fill(); c.fillStyle = "#5A2A1C"; for (let i = 0; i < 4; i++) c.fillRect(104, 48 + i * 13, 112, 2);
      c.fillStyle = "#FF9A3A"; avRond(c, 124, 60, 72, 34, 6); c.fill(); c.fillStyle = "rgba(255,230,160,.6)"; avRond(c, 130, 64, 60, 12, 5); c.fill();
      // les deux assiettes, et ce qu'on y pose
      [[70, 0], [250, 1]].forEach(([x, k]) => { c.fillStyle = "rgba(255,255,255,.92)"; c.beginPath(); c.ellipse(x, 340, 58, 16, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = "#C9D6E6"; c.lineWidth = 2; c.beginPath(); c.ellipse(x, 340, 46, 11, 0, 0, Math.PI * 2); c.stroke();
        avBiscuit(c, x - (k ? 26 : 40), 378, .5, k, 0); avTexte(c, k ? "sapins" : "bonshommes", x - (k ? 14 : 28), 380, 12, "#7A3B2A", "left"); for (let i = 0; i < Math.min(5, S.ok[k]); i++) avBiscuit(c, x - 24 + i * 12, 334 - i * 2, .45, k, (i - 2) * .2); });
      c.setLineDash([5, 7]); c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 2; c.beginPath(); c.moveTo(160, 120); c.lineTo(160, 390); c.stroke(); c.setLineDash([]);
      if (S.brule) { c.globalAlpha = Math.min(1, S.brule.v * 2.5); avBiscuit(c, S.brule.x, S.brule.y, 1, S.brule.k, S.brule.a); c.fillStyle = "rgba(30,15,5,.75)"; c.beginPath(); c.arc(S.brule.x, S.brule.y, 24, 0, 7); c.fill(); c.globalAlpha = 1; }   // le biscuit brûlé, qui s'efface
      if (S.b) avBiscuit(c, S.b.x, S.b.y, 1, S.b.k, S.b.a);
      avMajEclats(G, c, dt); },
    toucher(G, x, y, t) { if (t !== "down") return; const b = G.s.b; if (!b || b.c !== null) return; b.c = x < 160 ? 0 : 1; } },
  feux: { nom: "Le départ du traîneau", ico: "🚦", unite: "ms", bas: true, fmt: s => Math.round(s) + " ms", aide: "Cinq boules s'allument une à une. Dès qu'elles s'éteignent : touche ! Trois essais, ton meilleur temps compte. Un faux départ (toucher trop tôt) te coûte l'essai, et deux faux départs terminent la partie, comme en F1.",
    init(G) { G.s.es = []; G.s.fx = 0; avNouveauDepart(G); },
    // v21.71 (chasseur de failles) : un faux départ compte comme un essai raté, deux faux départs terminent la partie (comme en F1) ;
    // boules à cadence un peu variable et attente avant l'extinction plus longue et moins prévisible (0,2 à 3,2 s) : on ne peut plus toucher « au rythme »
    maj(G, dt) { const S = G.s; S.tm += dt;
      if (S.ph === "feux") { let n = 0; while (n < 5 && S.tm >= S.lum[n]) n++; if (n > S.n) { S.n = n; G.son("feu"); } if (S.tm >= S.lum[4] + S.att) { S.ph = "go"; S.t0 = performance.now(); } }
      else if (S.ph === "pause" && S.tm > 1.2) { if (S.es.length + S.fx >= 3 || S.fx >= 2) { avFinFeux(G); } else avNouveauDepart(G); } },
    dessin(G, c) { const S = G.s; avFond(G, c); avNeige(G, c); c.fillStyle = "#1B1E25"; avRond(c, 20, 120, 280, 70, 14); c.fill();
      for (let i = 0; i < 5; i++) avBoule(c, 48 + i * 56, 158, 20, S.ph === "feux" && i < S.n ? "#FF2E3B" : "#3A3F4A", 0);
      avTexte(c, S.txt || "", 160, 250, 20); avTexte(c, "Essai " + Math.min(3, S.es.length + S.fx + (S.ph === "pause" ? 0 : 1)) + " / 3", 160, 290, 14, "rgba(255,255,255,.8)");
      const l = S.es.map(v => Math.round(v) + " ms").concat(Array(S.fx).fill("faux départ")); if (l.length) avTexte(c, l.join(" · "), 160, 320, 14, "#FFE596"); },
    toucher(G, x, y, t) { const S = G.s; if (t !== "down") return;
      if (S.ph === "feux") { avFauxDepart(G, "Faux départ !"); }
      else if (S.ph === "go") { const rt = performance.now() - S.t0;
        if (rt < 100) { avFauxDepart(G, "Faux départ ! (trop tôt pour être humain)"); return; }   // v20.62 : sous 100 ms = faux départ, comme au serveur
        S.es.push(rt); S.txt = Math.round(rt) + " ms !"; G.son("go"); S.ph = "pause"; S.tm = 0; } } }
};
/* 🧭 (Théo, 05/12/2026) · la course d'orientation : pas un jeu 2D, une course sur la carte 3D (js/orientation.js) ; « carte » = sa case l'ouvre elle-même */
JEUX_AVENT.orientation = { nom: "La course d'orientation", ico: "🧭", unite: "s", bas: true, chrono: true, carte: true, une: true, fmt: s => (typeof oriTempsCourt === "function" ? oriTempsCourt(s) : s.toFixed(1).replace(".", ",") + " s"),
  aide: "Six balises numérotées sur la carte 3D de l'Atelier : trouve-les dans l'ordre, le plus vite possible. Bloqué ? Au bout d'1 minute, une zone s'allume sur la carte, puis une plus petite au bout de 2 minutes." };
aventMigrerVies();   // 02/12 : une fois par appareil (records des jeux passés aux 3 vies)
avGobMigrer();   // 🎅 (15/12/2026) une fois par appareil : les records des gobelets passent à « manches + temps »
avRenOublierAncien();   // 🔢 (14/12/2026) une fois par appareil : les records « sur 5 » de l'ancienne règle
function avNouvelleGrille(G) { const S = G.s, n = S.n; S.lim = AV_TEMPS_F * Math.max(1.5, .53 + .03 * n * n, Math.max(.6 + .04 * n * n - .005 * Math.max(0, G.score - 45), 5 - G.score * .06 - G.t * .01)); S.reste = S.lim; S.d = Math.floor(Math.random() * n * n); S.v = [{ nezBrun: true }, { sansBois: true }, { clair: true }, { sens: true }][Math.floor(Math.random() * 4)]; }   // ✅ plancher du temps par grille selon la taille (3×3 → 8×8 : de 1,5 s à 3,2 s) pour voir, chercher et toucher ; après 45, il baisse doucement jusqu'à la limite humaine (0,25 s + 0,03 s par renne + le geste)
function avNouvellesChaussettes(G) { const S = G.s, c = S.cordes || 0, nc = c < 15 ? 0 : Math.max(2, 6 - Math.floor((c - 15) / 5)), coul = avMelange([0, 1, 2, 3, 4, 5]).slice(0, nc);
  // ✅ dès la 16e corde : des pièges, de moins en moins de couleurs (6 → 2), donc des chaussettes de même couleur et de motifs différents
  const d = nc ? avMelange(coul.flatMap(k => [0, 1, 2, 3, 4, 5].map(m => [k, m]))).slice(0, 6) : avMelange([[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 1], [0, 2], [2, 4], [1, 5], [3, 3]]).slice(0, 6);
  S.l = avMelange(d.concat(d).map(([c, m]) => ({ c, m, ok: false }))); S.sel = null; S.nv = 0; S.sh = 0;
  S.lim = AV_TEMPS_F * Math.max(3.7, 10 - c * .4, 4 - .01 * Math.max(0, c - 35)); S.reste = S.lim; S.cordes = (S.cordes || 0) + 1; }   // 02/12 : chaque corde a son temps, de plus en plus court (10 s, −0,4 s par corde jusqu'à 4 s, puis des pièges, puis −0,01 s par corde jusqu'à 3,7 s : ✅ 12 touches à 0,18 s + 0,25 s pour voir + chercher les paires)
/* ✅ 🏠 livraison : au plus 2 cadeaux en l'air. Une maison est repoussée sur la route tant qu'il faudrait lâcher son cadeau moins de 0,18 s après celui
   de la maison d'avant, ou avant que le cadeau de l'avant-dernière soit arrivé (+0,1 s). tau = instant où la cheminée passe sous le traîneau (x 80). */
/** vitesse : 80 px/s, +2,2 px/s chaque seconde jusqu'à 200 px/s (vers 55 s) : au-delà, la cheminée n'apparaîtrait plus assez tôt pour lâcher à temps.
    Ensuite ça continue de monter autrement : hauteurs de plus en plus variées (rythme irrégulier, cadeaux qui tombent plus ou moins longtemps). */
function avLivV(t) { return Math.min(200, 80 + 2.2 * t); }
function avLivTau(m) { const q = Math.max(0, m.p + m.cx - 80), T = 600 / 11, dT = 80 * T + 1.1 * T * T; return q <= dT ? (-80 + Math.sqrt(6400 + 4.4 * q)) / 2.2 : T + (q - dT) / 200; }
function avLivChute(m) { return Math.sqrt(2 * (250 - m.h) / 520); }
function avLivEcart(l, m) { const a = l[l.length - 1], b = l[l.length - 2], lache = z => avLivTau(z) - avLivChute(z);
  for (let i = 0; i < 400 && ((a && lache(m) - lache(a) < AV_GESTE + .02) || (b && lache(m) < avLivTau(b) + .1)); i++) m.p += 4; }
function avMaison(p, rnd, te) { const u = Math.max(0, (te || 0) - 600 / 11), lo = Math.max(30, 50 - .1 * u), hi = Math.min(140, 110 + .15 * u); return { p, x: p, h: lo + rnd() * (hi - lo), cx: 14 + rnd() * 40, col: ["#3557A8", "#2A9D8F", "#8C5A2B", "#B5523B"][Math.floor(rnd() * 4)] }; }   // 🧭 rnd = G.rp (parcours)
/* 🔢 « Compte les rennes » SANS FIN (Théo, 12/12/2026 : « il faut pas que ça soit 5 manches ») · le même moteur sert à « Compte les héros » des Failles
   (js/29-failles.js, case du 9/12/2027). On enchaîne les manches tant qu'il reste des vies (3) ; une mauvaise réponse en coûte une, et la manche suivante
   arrive quand même (toujours plus dure). La montée (avRenRegle, m = la manche, 1 = la 1re), sur le modèle des cadeaux du 2/12 (« ça accélère sans fin ») :
   · plus de bêtes à compter : environ 4 + 0,5 par manche (3-5 à la 1re, 7-12 à la 10e, 10-17 à la 20e, 15-22 à la 30e…, sans plafond) ;
   · plus vite : 180 px/s, +17 par manche, 500 au plus (dès la 20e manche) : chaque bête reste au moins 0,7 s à l'écran ;
   · plus serré : une entrée toutes les 0,6 s environ à la 1re, puis 0,018 s de moins par manche, 0,16 s au plus serré (26e) ; jamais deux à moins de 0,12 s ;
   · ⏱️ défilé court (Théo, 15/12/2026 : parties trop longues) : les entrées tiennent en 3,6 s au plus (AV_REN_ENTREES), le défilé dure donc environ 5 s
     même aux manches chargées (les écarts sont resserrés d'autant, jamais sous 0,12 s) ;
   · plus de pièges : des lutins (0-1, puis de plus en plus), et dès la 6e manche des biches (sans bois, nez brun) qui ressemblent aux rennes ;
   · des réponses plus proches : 3 choix espacés de 2 (manches 1-2), puis 3 nombres qui se suivent, 4 dès la 10e ; la bonne à une place tirée au hasard.
   Jamais impossible : 5 couloirs ; dans un couloir, tout le monde va à la même vitesse et entre seulement quand la bête d'avant a avancé de 64 px
   (aucune ne cache l'autre). Pas de hasard commun (chaque partie est neuve : on ne peut pas apprendre les réponses).
   SCORE = les manches réussies, puis le temps total passé à répondre (du « Combien ? » au toucher, toutes les manches, au dixième) :
   m × 100 000 + (99 999 − dixièmes), 0 sans manche réussie. Un entier, plus grand = mieux : à égalité de manches, le plus rapide passe devant (jamais
   « le premier arrivé »). Le serveur (versus/Avent.js et Failles.js, vsAventRenLire_ / vsAventRenDureeMin_) relit ce score de la même façon.
   Robots, captures et contrôles : outils-tests/tavent-rennes.js. */
const AV_REN_K = 100000, AV_REN_Y = [112, 162, 212, 262, 312], AV_REN_ENTREES = 3.6;   // ⏱️ 15/12/2026 : toutes les entrées d'une manche en 3,6 s au plus (serveur : VS_AVENT_REN_ENTREES)
function avRenRegle(m) { const k = m - 1, c = 4 + .5 * k, e = 1 + Math.floor(k / 6);
  return { nMin: Math.max(2, Math.round(c - e)), nMax: Math.round(c + e), lMin: Math.floor(k / 6), lMax: 1 + Math.floor(k / 4),
    sMin: m < 6 ? 0 : Math.floor((m - 6) / 6), sMax: m < 6 ? 0 : 1 + Math.floor((m - 6) / 4),
    v: Math.min(500, 180 + 17 * k), g: Math.max(.16, .6 - .018 * k), ecart: m <= 2 ? 2 : 1, nb: m >= 10 ? 4 : 3 }; }
/** 🔢 plancher (arbitre, 14/12/2026) : au moins 0,2 s de réponse par manche réussie ; un temps plus court est remonté (jamais refusé), ici comme au serveur
 *  (vsAventRenLire_ / vsAventRenNorme_) : « 12 manches · 0,0 s » s'écrit partout « 12 manches · 2,4 s » */
const avRenPlancher = m => Math.round(2 * m) / 10;
function avRenScore(ok, t) { return ok > 0 ? ok * AV_REN_K + AV_REN_K - 1 - Math.min(AV_REN_K - 1, Math.round(Math.max(t, avRenPlancher(ok)) * 10)) : 0; }
/** le score relu : { m (manches réussies), t (secondes de réponse, au moins le plancher ; null s'il n'y en a pas : un palier) } */
function avRenLire(v) { v = Math.max(0, Math.round(+v || 0)); const m = Math.floor(v / AV_REN_K), r = v % AV_REN_K; return { m, t: m && r ? Math.max((AV_REN_K - 1 - r) / 10, avRenPlancher(m)) : null }; }
const avRenS = t => t.toFixed(1).replace(".", ",") + " s";
/** « 12 manches · 41,3 s » ; un palier (sans temps) : « 10 manches » */
function avRenFmt(v) { const o = avRenLire(v); return o.m + " manche" + (o.m > 1 ? "s" : "") + (o.t !== null ? " · " + avRenS(o.t) : ""); }
/** dans le classement en direct (sa légende dit « manches réussies · temps de réponse ») : « 12 · 41,3 s » */
function avRenClas(v) { const o = avRenLire(v); return o.m + (o.t !== null ? " · " + avRenS(o.t) : ""); }
/** en court (mini-podiums) : « 12 · 41 s » */
function avRenCourt(v) { const o = avRenLire(v); return o.m + (o.t !== null ? " · " + Math.round(o.t) + " s" : ""); }
/** ce qu'il manque pour un palier : « 3 manches » */
function avRenReste(s, but) { const n = Math.max(1, avRenLire(but).m - avRenLire(s).m); return n + " manche" + (n > 1 ? "s" : ""); }
/** 🎅 le tableau de bord des gobelets (et de la gemme des Failles) : les manches réussies, sans le temps */
function avGobHud(G) { const n = avRenLire(G.score).m; return "✓ " + n + " réussie" + (n > 1 ? "s" : ""); }
function avRenHud(G) { const n = G.s.ok || 0; return "✓ " + n + " réussie" + (n > 1 ? "s" : ""); }
function avRenInit(G) { const S = G.s; S.m = 0; S.ok = 0; S.trep = 0; S.fini = false; avNouvelleManche(G); }
/** les cercles des réponses : 3 (x 60, 160, 260) ou 4 (x 46, 122, 198, 274), à y = 230 ; on touche le cercle dessiné (+ 6 px) */
function avRenPos(nb) { return nb === 4 ? { x: [46, 122, 198, 274], r: 33, f: 27 } : { x: [60, 160, 260], r: 38, f: 30 }; }
/** « Combien de rennes ? », puis « Bravo ! 7 rennes » / « Raté : 7 rennes » (la bonne en vert, la mienne en rouge) */
function avRenChoix(G, c, un, plusieurs, trait) { const S = G.s, P = avRenPos(S.ch.length);
  avTexte(c, S.ph === "rep" ? (S.bon ? "Bravo ! " : "Raté : ") + S.n + " " + (S.n > 1 ? plusieurs : un) : "Combien de " + plusieurs + " ?", 160, 120, 20);
  S.ch.forEach((v, i) => { const x = P.x[i], y = 230, bon = S.ph === "rep" && v === S.n, faux = S.ph === "rep" && !S.bon && i === S.pris;
    c.fillStyle = bon ? "#2EC46B" : faux ? "#E63946" : "rgba(255,255,255,.14)"; c.beginPath(); c.arc(x, y, P.r, 0, 7); c.fill();
    c.strokeStyle = trait; c.lineWidth = 2.5; c.stroke(); avTexte(c, String(v), x, y + 1, P.f); }); }
function avRenManche(G, c) { if (G.s.m) avTexte(c, "Manche " + G.s.m, 160, 56, 14, "rgba(255,255,255,.92)"); }
function avRenMaj(G, dt) { const S = G.s; S.tm += dt;
  if (S.ph === "defile") { if (S.tm > S.dur) { S.ph = "choix"; S.tc = S.tm; S.tr = avRenMaintenant(); } }
  else if (S.ph === "rep" && S.tm > 1.1 && !S.fini) avNouvelleManche(G); }
/** ⏱️ l'heure réelle (s) : le temps de réponse se compte en temps réel (arbitre, 14/12/2026) : cacher l'appli pendant une question ne fait rien gagner */
const avRenMaintenant = () => (typeof performance !== "undefined" && performance.now ? performance.now() : Date.now()) / 1000;
function avRenToucher(G, x, y, t) { const S = G.s; if (t !== "down" || S.ph !== "choix") return; const P = avRenPos(S.ch.length);
  const i = S.ch.findIndex((v, k) => Math.hypot(P.x[k] - x, 230 - y) < P.r + 6); if (i < 0) return;
  S.trep += Math.max(0, S.tm - S.tc, S.tr ? avRenMaintenant() - S.tr : 0); S.bon = S.ch[i] === S.n; S.pris = i; S.ph = "rep"; S.tm = 0;   // le plus long des deux : temps de jeu ou temps réel
  if (S.bon) S.ok++;
  G.score = avRenScore(S.ok, S.trep);
  if (S.bon) G.son("ok");
  else if (G.vies > 1) G.perdre(true);
  else {   // la dernière vie : la partie se termine et part TOUT DE SUITE (comme les autres jeux à vies) ; la bonne réponse reste affichée 1,1 s sous l'écran de fin (G.finApres)
    S.fini = true; const o = avRenLire(G.score);
    G.msg = "💔 Plus de vies ! " + S.ok + " manche" + (S.ok > 1 ? "s réussies" : " réussie") + " sur " + S.m + (o.t !== null ? ", " + avRenS(o.t) + " pour répondre en tout." : ".");
    G.finApres = 1.1; G.perdre(true); } }
function avNouvelleManche(G) { const S = G.s; S.m++; const R = avRenRegle(S.m), rnd = Math.random;
  const n = R.nMin + Math.floor(rnd() * (R.nMax - R.nMin + 1)), lut = R.lMin + Math.floor(rnd() * (R.lMax - R.lMin + 1)), sos = R.sMin + Math.floor(rnd() * (R.sMax - R.sMin + 1));
  const vl = AV_REN_Y.map(() => R.v * (.85 + rnd() * .3)), libre = AV_REN_Y.map(() => -9);   // la vitesse de chaque couloir, et quand il est de nouveau libre
  let t = .3, fin = 0;
  const q0 = avMelange(Array(n).fill(0).concat(Array(lut).fill(1), Array(sos).fill(2))), ec = q0.map((q, i) => i ? R.g * (.75 + rnd() * .5) : 0), tot = ec.reduce((a, b) => a + b, 0);
  if (tot > AV_REN_ENTREES) for (let i = 1; i < ec.length; i++) ec[i] = Math.max(.12, ec[i] * AV_REN_ENTREES / tot);   // ⏱️ défilé court : écarts resserrés, jamais sous 0,12 s
  S.l = q0.map((q, i) => { t += ec[i];
    let ok = []; for (;;) { ok = libre.map((l, k) => l <= t ? k : -1).filter(k => k >= 0); if (ok.length) break; t += .02; }
    const k = ok[Math.floor(rnd() * ok.length)]; libre[k] = t + 64 / vl[k]; fin = Math.max(fin, t + (G.W + 80) / vl[k]);
    return { lutin: q === 1, sosie: q === 2, d: t, v: vl[k], y: AV_REN_Y[k] }; });
  S.dur = fin + .1; S.n = n; S.ph = "defile"; S.tm = 0; S.bon = false; S.pris = -1;
  // les réponses : la bonne à une place tirée au hasard, parmi celles où la série ne commence pas sous 1 (toutes dès la 3e manche : au moins 4 rennes)
  const places = Array.from({ length: R.nb }, (_, i) => i).filter(i => n - R.ecart * i >= 1), d0 = n - R.ecart * places[Math.floor(rnd() * places.length)];
  S.ch = Array.from({ length: R.nb }, (_, i) => d0 + i * R.ecart); }
/** une fois par appareil : un record « sur 5 » de l'ancienne règle (1 à 5) ne se compare plus aux manches sans fin */
function avRenOublierAncien() {   // (appelée au chargement, avant la ligne AV_REN_K : 100 000 écrit en clair)
  try { if (stock.get("versus.renSansFin") === "1") return; const vieux = v => typeof v === "number" && v > 0 && v < 100000;
    [["versus.aventRecords", "rennes"], ["versus.aventFile", "rennes"], ["versus.aventGardes", "rennes"], ["versus.faRecords", "compte"], ["versus.faFile", "compte"]].forEach(([cle, id]) => {
      const o = JSON.parse(stock.get(cle) || "{}") || {}, x = o[id], v = x && typeof x === "object" ? (x.s !== undefined ? x.s : x.score) : x;
      if (id in o && vieux(v)) { delete o[id]; stock.set(cle, JSON.stringify(o)); } });
    stock.set("versus.renSansFin", "1"); } catch (e) { /* jamais bloquant */ }
}
/** 🎅 une fois par appareil (15/12/2026) : un record des gobelets de l'ancienne écriture (le nombre de manches, 1 à 99 999) passe à la nouvelle
 *  (manches × 100 000, sans temps : « 5 manches ») : toujours lisible, jamais perdu ; un score avec temps, au même nombre de manches, passe devant */
function avGobMigrer() {   // (appelée au chargement, avant la ligne AV_REN_K : 100 000 écrit en clair)
  try { if (stock.get("versus.gobManches") === "1") return; const vieux = v => typeof v === "number" && v > 0 && v < 100000;
    [["versus.aventRecords", "gobelets"], ["versus.aventFile", "gobelets"], ["versus.aventGardes", "gobelets"], ["versus.faRecords", "gemme"], ["versus.faFile", "gemme"]].forEach(([cle, id]) => {
      const o = JSON.parse(stock.get(cle) || "{}") || {}, x = o[id];
      if (!(id in o)) return;
      if (x && typeof x === "object") { const k = x.s !== undefined ? "s" : "score"; if (!vieux(x[k])) return; x[k] = x[k] * 100000; }
      else if (vieux(x)) o[id] = x * 100000; else return;
      stock.set(cle, JSON.stringify(o)); });
    stock.set("versus.gobManches", "1"); } catch (e) { /* jamais bloquant */ }
}
/** 🎅 « Où est le cadeau ? » · la montée (08/12/2026, Théo : « j'arrive pas à perdre ») : r = la manche (0 = la 1re). 3 bonnets (manches 1-5),
 *  4 (6-12), 5 dès la 13e ; 4 + 2r échanges ; le plus court (deux voisins) : 0,5 s → 0,2 s (7e manche), puis 4 ms de moins par manche, 0,15 s au plus
 *  court (20e) ; deux échanges à la fois de temps en temps dès la 10e (15 %, puis +3 % par manche, 45 % au plus, 20e) — version douce (Théo, 08/12) */
const AV_GOB_DOUBLE = 9, AV_GOB_VMAX = 650;
function avGobN(r) { return r < 5 ? 3 : r < 12 ? 4 : 5; }
function avGobDuree(r) { return r < 7 ? Math.max(.2, .5 - r * .05) : Math.max(.15, .2 - .004 * (r - 6)); }
function avGobDoubles(r) { return r < AV_GOB_DOUBLE ? 0 : Math.min(.45, .15 + .03 * (r - AV_GOB_DOUBLE)); }
/** les places (x) des N bonnets, leur écart g et leur taille s (3 bonnets : 70, 160, 250 comme avant) */
function avGobPlaces(N) { const g = N === 3 ? 90 : N === 4 ? 72 : 60, x = []; for (let i = 0; i < N; i++) x.push(160 + (i - (N - 1) / 2) * g); return { x, g, s: N === 3 ? .9 : N === 4 ? .8 : .7 }; }
/** 🎅 la durée (s) du pas n° k : celle de son plus long échange ; un échange de d places dure (1 + 0,4 (d − 1)) × le plus court (celui des deux
 *  bonnets des bouts, à 3 bonnets : 1,4 ×), et jamais un bonnet ne file à plus de AV_GOB_VMAX px/s (l'œil le suit toujours) */
function avDureeEchange(S, k) { const g = avGobPlaces(S.N || 3).g; let d = 0; for (const [a, b] of S.sw[k]) { const n = Math.abs(a - b); d = Math.max(d, S.dur * (1 + .4 * (n - 1)), n * g / AV_GOB_VMAX); } return d; }
/** un pas : un échange de deux places (a, b), parfois un 2e, tout entier d'un côté du 1er (jamais ils ne se croisent) */
function avGobPas(N, dbl) { const a = Math.floor(Math.random() * N), b = (a + 1 + Math.floor(Math.random() * (N - 1))) % N, l = [[a, b]];
  if (dbl && Math.random() < dbl) { const lo = Math.min(a, b), hi = Math.max(a, b), z = []; if (lo >= 2) z.push([0, lo - 1]); if (N - 1 - hi >= 2) z.push([hi + 1, N - 1]);
    if (z.length) { const [u, v] = z[Math.floor(Math.random() * z.length)], n = v - u + 1, c = u + Math.floor(Math.random() * n), e = u + (c - u + 1 + Math.floor(Math.random() * (n - 1))) % n; l.push([c, e]); } }
  return l; }
/** où est chaque bonnet à cet instant : [{ i, x, y }] (le 1er de chaque échange passe au-dessus, l'autre au-dessous) — le dessin ET le test « suivi à l'œil » */
function avGobEtat(S) { const P = avGobPlaces(S.N || 3), pas = S.ph === "melange" && S.k < S.sw.length ? S.sw[S.k] : null, f = pas ? avBorne(S.tm / avDureeEchange(S, S.k), 0, 1) : 0;
  return S.pos.map((p, i) => { let x = P.x[p], y = 250;
    if (pas) for (const [a, b] of pas) if (p === a || p === b) { const vers = p === a ? b : a; x = P.x[p] + (P.x[vers] - P.x[p]) * f; y = 250 + Math.sin(f * Math.PI) * (p === a ? -44 : 44); }
    return { i, x, y }; }); }
function avNouveauMelange(G) { const S = G.s, N = avGobN(S.r); S.N = N; S.pos = []; for (let i = 0; i < N; i++) S.pos.push(i); S.cad = Math.floor(Math.random() * N); S.ph = "montre"; S.tm = 0; S.dur = avGobDuree(S.r);
  const dbl = avGobDoubles(S.r); S.sw = Array.from({ length: 4 + S.r * 2 }, () => avGobPas(N, dbl)); }
/** 📦 v21.71 (chasseur de failles) · le cadeau suivant de la pile : point de départ et vitesse à ±10 % au hasard (on ne gagne plus « au rythme », sans regarder).
 *  La pile n'a pas de parcours commun (pas de G.rp) : Math.random convient. d = sens (1 : part de la gauche). */
function avPileCadeau(G, d, w) { const S = G.s, bord = d > 0 ? 20 + w / 2 : 300 - w / 2, amp = .1 * Math.max(0, 292 - w);
  const x = avBorne(bord + (Math.random() * 2 - 1) * amp, 8 + w / 2, 312 - w / 2); S.c = { x, w, d, v: S.v * (.9 + Math.random() * .2) }; }
function avNouveauDepart(G) { const S = G.s; S.ph = "feux"; S.tm = 0; S.n = 0; S.att = .2 + Math.random() * 3; S.txt = "Attention…";
  S.lum = []; let t = 0; for (let i = 0; i < 5; i++) { t += .55 + Math.random() * .35; S.lum.push(t); } }   // v21.71 : une boule toutes les 0,55 à 0,9 s (au hasard), puis 0,2 à 3,2 s d'attente
/** v21.71 · 🚦 un faux départ : l'essai est perdu ; au 2e, la partie s'arrête (comme en F1) */
function avFauxDepart(G, txt) { const S = G.s; S.fx++; G.son("rate"); S.ph = "pause"; S.tm = 0;
  S.txt = S.fx >= 2 ? "2e faux départ : partie terminée !" : txt + " Essai perdu."; }
/** fin de la partie des feux : le meilleur temps ; sans aucun temps valable (deux faux départs), la partie n'est pas classée */
function avFinFeux(G) { const S = G.s;
  if (S.es.length) { G.score = Math.min(...S.es); if (S.fx >= 2) G.msg = "🚩 Deux faux départs : la partie s'arrête là. Ton meilleur temps compte quand même."; }
  else { G.nonClasse = true; G.score = 0; G.msg = "🚩 Deux faux départs : disqualifié, comme en F1 ! Cette partie ne compte pas."; }
  G.finir(); }

/* ---------- 02/12 (Théo) · les 7 jeux qui étaient chronométrés passent en 3 VIES, sans limite de temps, et ça accélère sans fin ----------
   Plus de plafond ni d'égalité entre joueurs parfaits. Une vie perdue : flash rouge court (cadre fixe si « réduire les animations »), son « rate »,
   petite vibration (seulement si le son est actif), 1 s d'invincibilité ; à 0 vie, la partie s'arrête. Le score part au serveur avec « vies: 1 ». */
const AV_VIES = 3, AV_INVINCIBLE = 1;
const AV_GUIR_LIM = 2;   // 💡 v21.71 : la guirlande, 2 s au plus par toucher pendant « À toi »
const AV_BONS_ECART = .06;   // ⛄ v21.71 : au moins 0,06 s entre deux touchers comptés de la course des bonshommes
/** ⏱️ v21.71 (chasseur de failles) · le chrono des jeux chronométrés (memory, bonshommes) : le TEMPS RÉEL depuis le départ (performance.now), moins le temps
 *  où l'onglet était caché ; jamais moins que le temps du jeu (G.t). Un appareil qui rame (images de plus de 0,5 s, comptées pour 0 dans G.t) ne fait plus baisser le chrono. */
function avChrono(G) { if (!G || !(G.t0 > 0)) return G ? G.t : 0; const now = performance.now(), cache = (G.cache || 0) + (G.cacheDe ? now - G.cacheDe : 0);
  return Math.max(G.t, (now - G.t0 - cache) / 1000); }
/** une vie de moins (rien pendant l'invincibilité) ; true si une vie a vraiment été perdue */
/** rate = un objet raté (cadeau, flocon, lutin, cheminée qui passe, biscuit brûlé, temps écoulé) ou une erreur volontaire (mauvaise case, mauvaise paire,
 *  mauvais tri, renne touché) : 02/12 (Devlin, puis chasseur de failles) · plus jamais gratuit pendant l'invincibilité d'1 s
 *  (on laissait filer des cadeaux sans perdre de vie juste après un choc) ; seuls deux ratés dans le même instant (0,15 s, une double chute) n'en coûtent qu'une */
function avPerdre(G, rate) {
  if (!G || !G.enJeu || G.fin || !G.vies) return false;
  if (rate) { if (G.t - (G.tRate === undefined ? -9 : G.tRate) < .15) return false; G.tRate = G.t; }
  else if (G.inv > 0) return false;
  G.vies--; G.inv = AV_INVINCIBLE; G.rouge = .3; G.son("rate");
  try { if (window.SONS && SONS.actif && SONS.actif() && SONS.vibrer) SONS.vibrer(60); } catch (e) { /* sans vibreur */ }
  if (G.vies <= 0) G.finir();
  return true;
}
/** un pas de jeu (dt en s) : le temps, l'invincibilité, puis le jeu ; aussi utilisé tel quel par les tests (pilotes automatiques) */
function avPas(J, G, dt) { G.t += dt; if (G.inv > 0) G.inv = Math.max(0, G.inv - dt); if (G.rouge > 0) G.rouge = Math.max(0, G.rouge - dt); J.maj(G, dt); if (G.trace && J.fantX) avTracer(J, G); }
/** 🌌⚡ (14/12/2026, Théo : « la boule saute de temps en temps ») LE PAS DE TEMPS LISSÉ des jeux où l'on suit une boule au doigt (J.pasLisse : Suis l'aurore,
    Suis la faille). Avant, une image en retard (à-coup du téléphone, ramasse-miettes, Firefox qui répartit mal ses images) faisait avancer la boule d'un coup
    jusqu'à 0,05 s, 3 fois plus loin qu'une image normale : elle « sautait ». Désormais une image n'avance le jeu que de 1,35 × la cadence habituelle
    de l'appareil (au plus 0,05 s) ; le retard est rattrapé en douceur sur les images suivantes, et au-delà de 0,25 s il est oublié (pause, comme un
    onglet caché). Le jeu ne va jamais plus vite que le vrai temps. H = { moy, dette } propre à la partie ; brut = le temps depuis l'image d'avant (s). */
function avPasLisse(H, brut) {
  if (!(brut > 0) || brut > .5) { H.dette = 0; return 0; }   // 1re image, ou pause (onglet caché, gros blocage) : rien à rattraper
  H.moy += (Math.min(brut, 2 * H.moy) - H.moy) * .1;   // la cadence habituelle (un à-coup isolé la bouge à peine ; un téléphone à 30 i/s s'y règle en 1 s)
  const plafond = Math.min(.05, Math.max(.022, 1.35 * H.moy)),   // v23.53 : au moins 0,022 s, sinon des images par paquets (2, 2, 2 puis 60 ms) faisaient tourner le jeu au ralenti (jusqu'à ×0,24)
    d = H.dette + brut, pas = Math.min(d, plafond);
  H.dette = Math.min(.25, d - pas); return pas;
}
/** 🌌⚡ (14/12/2026, idée de Théo : « on ne voit rien sous le doigt ») la POIGNÉE : au doigt (pas à la souris), le rond qui compte est AV_POIGNEE points
    au-dessus du doigt ; le doigt tient une poignée, la boule reste visible au-dessus. Ce décalage ne touche que le geste : la trace envoyée (le rond)
    et le calcul du % sont les mêmes qu'avant. */
const AV_POIGNEE = 54;
/** le doigt (x, y, type de pointeur) → { rond, main } en points de jeu (320 × 400) ; le rond reste toujours dans le cadre */
function avRondPoignee(x, y, type) { const D = type === "mouse" || document.documentElement.classList.contains("ordi") ? 0 : AV_POIGNEE,   // affichage ordinateur (même tactile) : consigne « clique sur la lueur », pas de décalage
   mx = avBorne(x, 0, 320), my = avBorne(y, -40, 440);
  return { rond: [mx, avBorne(my - D, 0, 400)], main: D ? [mx, my] : null }; }
/** la poignée dessinée : une tige fine depuis le bas du rond (vx, vy, rayon r) jusqu'à la prise (gx, gy), sous le doigt. col = sa couleur ; invite = elle
    pend sous la boule en attendant le doigt (elle respire doucement) */
function avPoignee(c, vx, vy, r, gx, gy, col, invite, h) {
  const R = 13 * (invite && !reduit ? 1 + .1 * Math.sin((h || 0) * 5) : 1), y0 = vy + r + 2, y1 = gy - R - 1;
  c.save(); c.lineCap = "round";
  if (y1 > y0) { c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = 5; c.beginPath(); c.moveTo(gx, y0); c.lineTo(gx, y1); c.stroke();
    c.strokeStyle = col; c.lineWidth = 2; c.globalAlpha = invite ? .8 : .9; c.beginPath(); c.moveTo(gx, y0); c.lineTo(gx, y1); c.stroke(); c.globalAlpha = 1; }
  c.fillStyle = "rgba(8,12,30,.55)"; c.beginPath(); c.arc(gx, gy, R, 0, 7); c.fill();
  c.strokeStyle = col; c.lineWidth = 2.5; c.beginPath(); c.arc(gx, gy, R, 0, 7); c.stroke();
  c.lineWidth = 1.6; c.globalAlpha = .75; c.beginPath(); c.moveTo(gx - 5, gy - 3); c.lineTo(gx + 5, gy - 3); c.moveTo(gx - 5, gy + 1); c.lineTo(gx + 5, gy + 1); c.moveTo(gx - 3, gy + 5); c.lineTo(gx + 3, gy + 5); c.stroke();   // les stries de la prise
  c.restore();
}

/* ---------- 👻 v21.64 (Théo, 02/12) · FANTÔMES de la luge et des cadeaux du traîneau (serveur V124) ----------
   Pendant une partie, la position de la luge ou de la hotte (x, arrondi au pixel, de 0 à 320) est notée 10 fois par seconde, les 3 PREMIÈRES MINUTES
   seulement (1 800 nombres au plus, 2 caractères chacun). Comme le parcours est le même pour tous (graine fixe, G.rp), un tracé se rejoue tel quel :
   · 👻 « toi » : le tracé de MON record, gardé sur l'appareil (versus.aventFantomes) à chaque nouveau record, rejoué en silhouette pâle à la partie suivante ;
   · 👑 le 1er du classement de ce jeu : le serveur garde le tracé du meilleur score de chaque pilote (envoyé avec le record) et renvoie celui du 1er
     (op « fantome »), dessiné en doré avec son prénom. Si c'est moi le 1er : un seul fantôme, le mien.
   Rien en aperçu admin ni en simulation (rien n'est noté, rien n'est envoyé ni montré). Tout est oublié à la remise à zéro (oublierAvantRepart, V121).
   Léger : un tableau de nombres, une interpolation et deux petites formes par image. Les autres jeux de l'Avent ne changent pas. Test : outils-tests/tavent-fantomes.js */
const AV_FANT_HZ = 10, AV_FANT_MAX = 1800, AV_FANT_XMAX = 320, AV_B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
/** fantômes permis : jamais en aperçu admin ni en simulation de date / vue joueur */
function avFantPermis() { try { return !aventApercu() && !simulation(); } catch (e) { return false; } }
/** une position de plus tous les dixièmes de seconde (temps du jeu), jusqu'à 3 minutes */
function avTracer(J, G) { const T = G.trace; while (T.length < AV_FANT_MAX && G.t >= T.length / AV_FANT_HZ) T.push(avBorne(Math.round(J.fantX(G)), 0, AV_FANT_XMAX)); }
function avTraceCoder(l) { let o = ""; for (const v0 of l) { const v = avBorne(Math.round(v0) || 0, 0, AV_FANT_XMAX); o += AV_B64[v >> 6] + AV_B64[v & 63]; } return o; }
/** le tracé lu (Int16Array) ou null s'il est mal formé */
function avTraceLire(t) {
  if (typeof t !== "string" || !t.length || t.length % 2 || t.length > AV_FANT_MAX * 2 || !/^[A-Za-z0-9_-]+$/.test(t)) return null;
  const o = new Int16Array(t.length / 2); for (let i = 0; i < o.length; i++) { const v = AV_B64.indexOf(t[2 * i]) * 64 + AV_B64.indexOf(t[2 * i + 1]); if (v > AV_FANT_XMAX) return null; o[i] = v; }
  return o;
}
function avFantomesStock() { try { const o = JSON.parse(stock.get("versus.aventFantomes") || "{}"); return o && typeof o === "object" && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } }
function avGarderFantome(id, s, t) { try { if (!avFantPermis() || !JEUX_AVENT[id] || !JEUX_AVENT[id].fantX || !avTraceLire(t)) return; const o = avFantomesStock(); o[id] = { s, t }; stock.set("versus.aventFantomes", JSON.stringify(o)); } catch (e) { /* jamais bloquant */ } }
/** mon fantôme : le tracé de mon record actuel (sur l'appareil ; sinon celui du serveur quand c'est moi le 1er) */
function avMonFantome(id) {
  if (!avFantPermis()) return null;
  const x = avFantomesStock()[id], r = recordsAvent()[id];
  if (x && typeof x.t === "string" && x.s === r) { const tr = avTraceLire(x.t); if (tr) return tr; }
  const S = AV_FANT_SRV[id]; return S && S.moi && S.tr && (r === undefined || S.s === r) ? S.tr : null;
}
/** les fantômes de la partie qui commence : [{ tr, moi } , { tr, nom, or }] (au plus deux) */
function avFantomesPartie(id) {
  const J = JEUX_AVENT[id]; if (!J || !J.fantX || !avFantPermis()) return [];
  const l = [], m = avMonFantome(id), S = AV_FANT_SRV[id]; let moi = ""; try { moi = moiVrai() || ""; } catch (e) { }
  if (m) l.push({ tr: m, moi: true });
  if (S && S.tr && !S.moi && S.nom && S.nom !== moi) l.push({ tr: S.tr, nom: S.nom, or: true });
  return l;
}
/** 👻 03/12 (Théo) : chacun choisit ses fantômes (réglage de l'appareil, pour tous les petits jeux), sur le voile avant de jouer :
    « 2 » = les deux (par défaut), « or » = seulement le 1er, « moi » = seulement mon record, « off » = aucun. Mon tracé est toujours noté. */
const AV_FANT_MODES = [["2", "Les 2"], ["or", "👑 Le 1er"], ["moi", "👻 Mon record"], ["off", "Aucun"]];
function avFantMode() { try { const m = stock.get("versus.fantMode"); return AV_FANT_MODES.some(x => x[0] === m) ? m : "2"; } catch (e) { return "2"; } }
function avFantFiltre(l) { const m = avFantMode(); return m === "off" ? [] : m === "or" ? l.filter(f => !f.moi) : m === "moi" ? l.filter(f => f.moi) : l; }
function avFantChoix(z, l, maj) {
  if (!z) return; z.hidden = !l.length; if (!l.length) return; const m = avFantMode(), vus = avFantFiltre(l);
  z.innerHTML = '<span class="avj-fant-t">👻 Fantômes</span><span class="avj-fant-l" role="radiogroup" aria-label="Fantômes à afficher">' +
    AV_FANT_MODES.map(x => '<button type="button" role="radio" aria-checked="' + (x[0] === m) + '" data-fant="' + x[0] + '">' + x[1] + "</button>").join("") + "</span>" +
    '<span class="avj-fant-q">' + esc(vus.length ? avLegendeFantomes(vus) : m === "off" ? "aucun fantôme" : m === "moi" ? "pas encore de record à rejouer" : "c'est toi le 1er : rien d'autre à montrer") + "</span>";
  z.querySelectorAll("[data-fant]").forEach(b => b.addEventListener("click", ev => { ev.stopPropagation(); try { stock.set("versus.fantMode", b.dataset.fant); } catch (e) { } maj(); }));
}
function avLegendeFantomes(l) { return l.map(f => f.moi ? "👻 ton record" : "👑 " + f.nom + " (1er)").join(" · "); }
/** 👻 04/12 (Théo) : le même choix pour les grands mini-jeux du mois (🦉 hibou, 🦩 croquet, 💍 Anneau, 🪨 montagnes) : mien = mon record (ou null),
    autres = les fantômes des autres pilotes, sc(f) = leur score (plus grand = mieux). Au plus deux fantômes : mon record (moi) et le 1er du mois
    (or), seulement s'il me devance ; filtrés par le choix de l'appareil (versus.fantMode), sauf tous = vrai (pour savoir s'il faut proposer le choix). */
function mjFantomes(mien, autres, sc, tous) {
  let un = null; for (const f of autres || []) if (f && (!un || sc(f) > sc(un) || (sc(f) === sc(un) && String(f.nom) < String(un.nom)))) un = f;
  const l = []; if (mien) l.push(Object.assign(mien, { moi: true, or: false, lab: "👻 toi" }));
  if (un && !(mien && sc(mien) >= sc(un))) l.push(Object.assign(un, { moi: false, or: true, lab: "👑 " + un.nom }));
  return tous ? l : avFantFiltre(l);
}
const MJ_FANT_COUL = { moi: "#DCE3FF", or: "#F7CF55" };   // mon record : argenté pâle ; le 1er : doré (comme les petits jeux de Noël et le ver)
/** le fantôme du 1er de ce jeu, demandé au serveur (au plus une fois par minute et par jeu ; jamais en aperçu ni en simulation : aventEnLigne) */
async function chargerFantomeAvent(id, apres) {
  try { if (!JEUX_AVENT[id] || !JEUX_AVENT[id].fantX || !aventEnLigne() || Date.now() - (AV_FANT_T[id] || 0) < 60000) return; AV_FANT_T[id] = Date.now();
    const rep = await posterAdmin({ action: "avent", op: "fantome", jeu: id }, 15000);
    if (!rep || !rep.ok || rep.jeu !== id) { if (!rep || !rep.ok) AV_FANT_T[id] = Date.now() - 45000; return; }   // réseau : on redemande 15 s plus tard
    if (rep.repart) oublierAvantRepart(rep.repart);
    const f = rep.fantome, tr = f && typeof f.nom === "string" ? avTraceLire(f.t) : null;
    AV_FANT_SRV[id] = tr ? { nom: f.nom, s: Number(f.score), tr, moi: rep.moi === true } : null;
    if (apres) apres();
  } catch (e) { /* sans fantôme du 1er */ }
}
/** le fantôme à l'instant t : x (interpolé) et son opacité (il s'efface en 0,5 s à la fin de son tracé) ; null une fois effacé */
function avFantPos(tr, t) {
  const i = t * AV_FANT_HZ, n = tr.length; if (!n) return null;
  if (i >= n - 1) { const a = 1 - (i - (n - 1)) / (AV_FANT_HZ * .5); return a > 0 ? { x: tr[n - 1], a } : null; }
  const k = Math.floor(i), f = i - k; return { x: tr[k] + (tr[k + 1] - tr[k]) * f, a: 1 };
}
/** les fantômes, sous le joueur (appelé par le dessin de la luge et des cadeaux) ; leurs étiquettes les 6 premières secondes (l'une au-dessus de l'autre :
    au départ, tout le monde part du milieu) ; la légende, en haut, les 4 premières secondes */
function avDessinFantomes(G, c) {
  const l = G.fants; if (!l || !l.length || !G.enJeu) return; const J = G.J;
  for (const f of l) { const p = avFantPos(f.tr, G.t); if (!p) continue;
    c.save(); c.globalAlpha = (f.or ? .55 : .42) * p.a; J.fantDessin(c, p.x, f.or); c.restore();
    if (G.t < 6) { c.globalAlpha = p.a * Math.min(1, (6 - G.t) / 1.5); avTexte(c, f.or ? "👑 " + f.nom : "👻 toi", p.x, J.fantY - (f.or && l.length > 1 ? 13 : 0), 11, J.fantTxt(f.or)); c.globalAlpha = 1; } }
  if (G.t < 4) { const txt = avLegendeFantomes(l); c.globalAlpha = Math.min(1, (4 - G.t) / .8); c.font = "800 12px Saira, system-ui, sans-serif"; const w = Math.min(G.W - 16, c.measureText(txt).width + 22);
    c.fillStyle = "rgba(0,0,0,.55)"; avRond(c, (G.W - w) / 2, J.legY, w, 22, 11); c.fill(); avTexte(c, txt, G.W / 2, J.legY + 11, 12, "#fff"); c.globalAlpha = 1; }
}
/** « 48 s », « 1 min 05 s » */
function avDuree(t) { const s = Math.floor(t); return s < 60 ? s + " s" : Math.floor(s / 60) + " min " + String(s % 60).padStart(2, "0") + " s"; }
function avCoeur(c, x, y, r, plein) {
  c.beginPath(); c.moveTo(x, y + r * .9); c.bezierCurveTo(x - r * 1.5, y - r * .1, x - r * .7, y - r * 1.2, x, y - r * .4); c.bezierCurveTo(x + r * .7, y - r * 1.2, x + r * 1.5, y - r * .1, x, y + r * .9); c.closePath();
  if (plein) { c.fillStyle = "#FF3B4E"; c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 1.4; c.stroke(); } else { c.fillStyle = "rgba(0,0,0,.35)"; c.fill(); c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 1.4; c.stroke(); }
}
/** ❤️❤️❤️ en haut à droite (à la place de l'ancienne barre de temps) et le flash rouge d'une vie perdue */
function avDessinVies(G, c) {
  if (G.rouge > 0) { if (reduit) { c.strokeStyle = "rgba(230,57,70,.9)"; c.lineWidth = 8; c.strokeRect(4, 4, G.W - 8, G.H - 8); } else { c.fillStyle = "rgba(230,57,70," + (G.rouge * 1.3).toFixed(2) + ")"; c.fillRect(0, 0, G.W, G.H); } }
  c.fillStyle = "rgba(0,0,0,.45)"; avRond(c, 214, 8, 98, 28, 14); c.fill();
  for (let i = 0; i < AV_VIES; i++) { const plein = i < G.vies, clignote = !plein && i === G.vies && G.inv > 0 && !reduit && Math.floor(G.inv * 10) % 2 === 0;
    if (clignote) { c.globalAlpha = .45; avCoeur(c, 238 + i * 25, 22, 8, true); c.globalAlpha = 1; } else avCoeur(c, 238 + i * 25, 22, 8, plein); }   // le cœur qu'on vient de perdre clignote, pâle
}
/** la petite barre du temps qui reste pour la grille (renne) ou la corde (chaussettes) */
function avBarreLimite(c, reste, total) { const f = avBorne(reste / total, 0, 1); c.fillStyle = "rgba(255,255,255,.22)"; avRond(c, 10, 42, 300, 6, 3); c.fill(); c.fillStyle = f < .3 ? "#FF5C6C" : "#F7CF55"; avRond(c, 10, 42, Math.max(6, 300 * f), 6, 3); c.fill(); }

/* ---------- Le moteur : un canvas, une boucle, un score pour soi seul ---------- */
function jeuAvent(zone, id) {
  if (JEUX_AVENT[id] && JEUX_AVENT[id].enquete) return typeof enqPanneau === "function" ? enqPanneau(zone, aventApercu() || !aventNouveauOuvert(22) ? (enqExemple0(), "exemple") : ENQ_NOEL) : { stop() { } };   // 🔎 pas de canvas
  const J = JEUX_AVENT[id], W = 320, H = 400, dpr = Math.min(2, window.devicePixelRatio || 1);
  zone.innerHTML = '<div class="avj"><canvas class="avj-c" width="' + W * dpr + '" height="' + H * dpr + '" aria-label="' + esc(J.nom) + '"></canvas>' +
    '<div class="avj-voile"><span class="avj-ico" aria-hidden="true">' + J.ico + "</span>" + (J.vies ? '<p class="avj-neuf">' + (J.neuf || "❤️ Nouveau : 3 vies, plus de chrono") + "</p>" : "") + (J.parcours ? '<p class="avj-parcours">🧭 Même parcours pour tout le monde</p>' : "") + "<p>" + esc(J.aide) + '</p><p class="avj-rec"></p>' + (J.fantX ? '<div class="avj-fant" hidden></div>' : "") + '<button class="btn acc" type="button" data-avj="go">▶ ' + (J.libre ? "Dessiner" : "Jouer") + "</button></div></div>" +
    (J.libre ? '<button class="btn ghost avj-eff" type="button" data-avj="eff">🧽 Tout effacer</button>' : "");
  const cv = zone.querySelector("canvas"), ctx = cv.getContext("2d"), voile = zone.querySelector(".avj-voile");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  let G = null, raf = 0, last = 0, vivant = true, appui = false;
  const lisse = { moy: 1 / 60, dette: 0 };   // 🌌 le pas lissé (J.pasLisse)
  const doigts = new Set();   // ⛄ v21.71 : les doigts posés (jeux « un doigt à la fois »)
  const fmt = v => avFmt(J, v);
  const majRecord = () => { const r = recordsAvent()[id]; voile.querySelector(".avj-rec").textContent = (!J.libre && r !== undefined ? "🏅 Ton record : " + fmt(r) : "") + avGardeTexte(id, r, fmt); };
  function nouveau(enJeu) {
    G = { W, H, t: 0, horloge: G ? G.horloge : 0, score: 0, fin: false, enJeu, s: {}, msg: "", couleur: (() => { try { return couleur(moiVrai()); } catch (e) { return "#4C9AFF"; } })(),
      son: (k, i) => { if (G && G.enJeu) sonAvent(k, i); }, finir: () => terminer(), vies: J.vies ? AV_VIES : 0, inv: 0, rouge: 0,
      rp: J.parcours ? avParcours(id) : null };   // 🧭 le tirage du parcours (graine fixe, repart du début à chaque partie)
    G.perdre = rate => avPerdre(G, rate); G.J = J;
    doigts.clear();
    if (enJeu) { G.t0 = performance.now(); G.cache = 0; G.cacheDe = document.hidden ? G.t0 : 0; G.pid = avPid(); G.tj = Date.now(); }   // 🔁 v21.81 : tj = l'heure du toucher de « Jouer » (horloge du téléphone), pour un jeton demandé en retard   // ⏱️ v21.71 : départ en temps réel (chrono), n° de partie (jeton)
    if (enJeu && J.fantX && avFantPermis()) { G.trace = []; G.fants = avFantFiltre(avFantomesPartie(id)); }   // 👻 v21.64 : on note ma position ; les fantômes de cette partie
    J.init(G);
  }
  function terminer() {
    if (!G || G.fin) return; G.fin = true; G.enJeu = false;
    const R = recordsAvent(), av = R[id], sc = J.libre ? G.score : avArrondi(id, G.score), valide = !G.nonClasse && (J.libre || scoreValide(id, sc)), fige = aventFige() && !aventApercu();   // Avent 26/11 : arrondi comme le serveur
    const mieux = !fige && valide && (av === undefined || (J.bas ? sc < av : sc > av));
    if (J.vies && !G.msg) G.msg = "💔 Plus de vies ! Tu as tenu " + avDuree(G.t) + ".";
    if (!valide && !G.nonClasse) G.msg = "Score hors des limites du jeu : il ne compte pas.";
    const preuve = { pid: G.pid, j: G.jeton, d: Math.round(G.t * 100) / 100, tj: G.tj, ej: avJetonRates(G.pid), jt: G.jt, jsr: G.jsr };   // 🔁 v21.81 : + heure de « Jouer », essais de jeton ratés, jeton tardif d'un serveur d'avant (jt, jsr)   // 🔑 v21.71 : la durée de la partie et le jeton de départ partent avec le score (le serveur vérifie)
    if (valide && !J.libre && !fige) compterEssaiAvent(id, sc, preuve);   // ✋ (Théo, 02/12) chaque partie finie = un essai, record ou pas (jamais en aperçu ni en simulation : aventFile)
    G.alerte = mieux && !aventApercu() && !J.libre && aventEnLigne(); G.voile = voile; voile.dataset.pid = G.pid || "";   // 🔁 v21.81 (relecture) : le bandeau peut aussi venir après la fin (jeton refusé plus tard)
    const sansJeton = G.alerte && G.jeton === "";   // 🔁 v21.81 (Théo, 03/12) : aucun jeton obtenu à la fin de la partie (réessais en cours) : on prévient
    const tr = !mieux ? "" : J.preuveTrace ? J.preuveTrace(G) : G.trace && G.trace.length ? avTraceCoder(G.trace) : "";   // 🌌 « Suis l'aurore » : la trace du doigt, rejouée par le serveur   // 👻 le tracé de ce record (3 premières minutes)
    if (mieux && !aventApercu()) { R[id] = sc; stock.set("versus.aventRecords", JSON.stringify(R)); if (tr && J.fantX) avGarderFantome(id, sc, tr); mettreEnFileAvent(id, R[id], tr, preuve); majClassementsAvent(); }
    else if (valide && !J.libre && !fige) majClassementsAvent();
    sonAvent("fin");
    voile.innerHTML = '<span class="avj-ico" aria-hidden="true">' + (mieux ? "🏅" : J.ico) + "</span><b>" + esc(G.nonClasse ? "Non classée" : fmt(G.score)) + "</b>" + (G.msg ? "<p>" + esc(G.msg) + "</p>" : "") +
      '<p class="avj-rec">' + (fige ? "🔒 Classement figé le 24 décembre à 23 h 59 : ce score est pour le plaisir." + (av !== undefined ? " Ton record : " + esc(fmt(av)) : "") : mieux ? (av === undefined ? "Premier score : c'est ton record !" : "Nouveau record !" + (sansJeton ? "" : " Il compte au classement.")) : av !== undefined ? "🏅 Ton record : " + esc(fmt(av)) : "") + esc(avGardeTexte(id, mieux ? sc : av, fmt)) + '</p>' + (J.fantX ? '<div class="avj-fant" hidden></div>' : "") + '<button class="btn acc" type="button" data-avj="go">🔁 Rejouer</button>';
    if (typeof sigLien === "function" && !J.libre) voile.insertAdjacentHTML("beforeend", sigLien("avent · " + id, (J.ico || "🎄") + " " + (J.nom || id) + " (Avent)", G.pid || id + "|" + G.tj));   // 🐞 10/12 (Théo) : « Un souci ? », discret, sous le résultat (js/signaler.js)
    const montrer = () => { voile.classList.add("fin"); voile.hidden = false; };   // 🔢 G.finApres (s) : la partie est finie et envoyée, l'écran de fin vient un peu après (rennes : la bonne réponse reste 1,1 s)
    if (G.finApres > 0) { const g = G; setTimeout(() => { if (G === g && voile.isConnected) montrer(); }, G.finApres * 1000); } else montrer();
    brancherGo(); majLegende(); chargerFantomeAvent(id, majLegende); if (sansJeton) avAjouterBandeau(G);   // 🔁 v21.81 : sous le cadre du jeu (relecture jeu-joueur : dans le cadre, il chevauchait à 360 px)
  }
  /* 🐢 15/12/2026 (Nicolas, bonshommes : « ⏳ Connexion au serveur… réessaie », le jeu semblait figé) · RÉESSAI AUTOMATIQUE VISIBLE quand l'état des jeux de Noël
     n'est pas encore arrivé au toucher de « Jouer » : une seule lecture à la fois (jamais deux questions en même temps), jusqu'à 4 essais
     (attente de chaque essai 8, 10, 12, 15 s, puis nouvel essai dans 3, 6, 12 s, compte à rebours affiché), « 🔁 Réessayer » toujours touchable,
     et la partie part TOUTE SEULE dès que le serveur répond (par le même chemin que le bouton : jeton, jamais deux départs). Après le 4e essai
     raté, plus de départ automatique : « Réessayer » relance une série. Rien n'est perdu (records et parties en attente restent sur l'appareil). */
  let att = null;   // l'attente en cours : { n: essais faits, en: essai en cours, minu: compte à rebours, auto: départ tout seul permis }
  const AV_ATT_ESSAI = [8, 10, 12, 15], AV_ATT_PAUSE = [3, 6, 12], AV_ATT_AUTO = 20000;
  /** le message d'attente : construit UNE fois (texte, compte à rebours à part, bouton « Réessayer ») ; ensuite seuls les textes changent
      (relecture 15/12 : un bouton recréé chaque seconde perdait l'appui à cheval sur deux secondes, et le lecteur d'écran relisait tout) */
  function direPause(b, t, reessai, compte) {
    let m = voile.querySelector(".avj-pause"); if (!m) { m = document.createElement("p"); m.className = "avj-pause"; (b && b.isConnected ? b : voile.lastElementChild).before(m); }
    let tx = m.querySelector(".avj-pause-t"), cp = m.querySelector(".avj-pause-n"), r = m.querySelector(".avj-reessai");
    if (!tx) { m.textContent = ""; tx = document.createElement("span"); tx.className = "avj-pause-t"; tx.setAttribute("aria-live", "polite"); cp = document.createElement("span"); cp.className = "avj-pause-n"; m.append(tx, cp); }
    if (tx.textContent !== t) tx.textContent = t;
    const c = compte ? " " + compte : ""; if (cp.textContent !== c) cp.textContent = c;
    if (reessai && !r) { r = document.createElement("button"); r.type = "button"; r.className = "btn ghost avj-reessai"; r.textContent = "🔁 Réessayer"; r.addEventListener("click", ev => { ev.stopPropagation(); attendreServeur(true); }); m.appendChild(r); }
    else if (!reessai && r) r.remove();
  }
  function finAttente() { if (att) { clearInterval(att.minu); att = null; } }
  function attendreServeur(main) {
    if (!vivant) return;
    if (att && (att.en || !main)) { if (att.en) direPause(goBtn(), "⏳ Toujours en attente du serveur…", true); return; }   // un essai est déjà en route : jamais une 2e question
    if (att) clearInterval(att.minu); else att = { n: 0 };
    if (main) { att.n = 0; att.t0 = Date.now(); } att.auto = true; essayer();   // t0 : le toucher (départ tout seul seulement dans les 20 s qui suivent)
  }
  function goBtn() { return voile.querySelector('[data-avj="go"]'); }
  function essayer() {
    const A = att; if (!A || !vivant) return; clearInterval(A.minu); A.en = true; A.n++;
    direPause(goBtn(), A.n === 1 ? "⏳ Connexion au serveur…" : "⏳ Nouvel essai (" + A.n + " sur " + AV_ATT_ESSAI.length + ")…", true);
    Promise.race([essaiAvent().catch(() => null), new Promise(r => setTimeout(r, AV_ATT_ESSAI[Math.min(A.n, AV_ATT_ESSAI.length) - 1] * 1000))]).then(() => {
      if (att !== A) return; A.en = false; if (verifier(A)) return;
      const d = AV_ATT_PAUSE[A.n - 1];
      if (d === undefined) { A.auto = false; direPause(goBtn(), "📶 Le serveur ne répond pas pour l'instant. Touche « Réessayer » dans un moment : rien n'est perdu.", true); return; }
      let r = d; const dire = () => direPause(goBtn(), "🐢 Le serveur met du temps…", true, "nouvel essai dans " + r + " s"); dire();
      A.minu = setInterval(() => { if (att !== A) return clearInterval(A.minu); if (verifier(A)) return; if (--r <= 0) essayer(); else dire(); }, 1000);
    });
  }
  /** le serveur a-t-il répondu ? oui : la partie part (ou le vrai message de pause s'affiche) et l'attente s'arrête */
  function verifier(A) {
    if (!vivant || !voile.isConnected || voile.hidden || (G && G.enJeu)) { finAttente(); return true; }
    const pz = pauseAvent(); if (pz && !AVENT_SRV && aventEnLigne()) return false;   // toujours rien du serveur
    const auto = A.auto && Date.now() - (A.t0 || 0) <= AV_ATT_AUTO; finAttente();   // relecture 15/12 : au-delà de 20 s après le toucher, le joueur relance lui-même
    if (pz) { direPause(goBtn(), pz); return true; }   // il a répondu : jeux en pause (remise à zéro)
    const b = goBtn();
    if (auto && b && !document.hidden) jouer(b); else direPause(b, "✅ Le serveur a répondu : touche « Jouer » !");
    return true;
  }
  function brancherGo() { const b = voile.querySelector('[data-avj="go"]'); if (b) b.addEventListener("click", ev => { ev.stopPropagation(); jouer(b); }); }
  function jouer(b) {
    const pz = J.libre ? "" : pauseAvent(); if (pz) { if (!AVENT_SRV && aventEnLigne()) attendreServeur(true); else direPause(b, pz); return; }   // 02/12 (Théo) : en pause tant que le serveur n'a pas remis les scores à zéro
    finAttente(); { const m = voile.querySelector(".avj-pause"); if (m) m.remove(); }
    // 🔑 v21.86 (Théo, 03/12 : « le jeton avant ») : la demande de jeton part AU TOUCHER, et la partie attend sa réponse jusqu'à 3 s (« ⏳ Connexion… »).
    // Réponse à temps : la partie démarre avec son jeton. Pas de réponse en 3 s (réseau faible ou absent) : elle démarre quand même, la même demande
    // continue et le rattrapage silencieux (v21.81, 2 h) prend le relais. Jamais d'attente hors ligne, en simulation, en aperçu ni pour un jeu libre.
    const lancer = (tj, deja) => { avRetirerBandeau(voile); nouveau(true); if (tj) G.tj = tj; voile.hidden = true; last = 0; if (J.fantX) chargerFantomeAvent(id); demanderJetonAvent(id, G, deja); };
    if (J.libre || !aventEnLigne() || b.dataset.avjAttente) { if (!b.dataset.avjAttente) lancer(); return; }
    const tj = Date.now(), deja = posterAdmin({ action: "avent", op: "debut", jeu: id }, 25000).catch(() => null);
    b.dataset.avjAttente = "1"; b.setAttribute("aria-busy", "true"); const txt = b.innerHTML; b.textContent = "⏳ Connexion…";
    let parti = false; const go = () => { if (parti) return; parti = true; try { b.innerHTML = txt; b.removeAttribute("aria-busy"); delete b.dataset.avjAttente; } catch (e) { } if (vivant && voile.isConnected) lancer(tj, deja); };
    deja.then(go); setTimeout(go, 3000); }
  function boucle(ts) {
    if (!vivant || !cv.isConnected) { vivant = false; return; }   // Avent 26/11 : la case a été retirée, la boucle s'arrête (jamais de jeu fantôme)
    raf = requestAnimationFrame(boucle);
    if (document.hidden) { last = 0; return; }
    // chasseur de failles 02/12 : un appareil qui rame ne fait plus jouer au ralenti : une grande image est découpée en pas de 0,05 s
    // qui rattrapent le temps réel jusqu'à 0,5 s (au-delà : pause, comme un changement d'onglet, pour ne jamais perdre de vie sur un blocage)
    // J.pasMax (s, un jeu à suivre des yeux : 🎅 Où est le cadeau ?) : une image en retard n'avance le jeu que de pasMax (ralenti d'un instant, jamais de saut)
    const brut = last ? (ts - last) / 1000 : 0, dt = J.pasLisse ? avPasLisse(lisse, brut) : brut > .5 ? 0 : J.pasMax ? Math.min(brut, J.pasMax) : brut; last = ts;   // 🌌 J.pasLisse : avPasLisse (la boule ne saute plus)
    try {
      G.horloge += dt;
      if (G.enJeu && !G.fin) { let r = dt; while (r > 1e-9 && G.enJeu && !G.fin) { const p = Math.min(.05, r); avPas(J, G, p); r -= p; } }
      ctx.clearRect(0, 0, W, H); AV_MUET = !G.enJeu; try { J.dessin(G, ctx, dt); } finally { AV_MUET = false; }
      if (G.enJeu && !J.libre) {   // le tableau de bord : score (ou chrono) à gauche ; ❤️❤️❤️ à droite pour les jeux à vies (Théo, 02/12 : plus de barre de temps)
        ctx.fillStyle = "rgba(0,0,0,.45)"; avRond(ctx, 8, 8, 128, 28, 14); ctx.fill();
        avTexte(ctx, J.hud ? J.hud(G) : J.chrono ? fmt(avChrono(G)) : fmt(G.score), 20, 22, 15, "#fff", "left");   // 🔢 J.hud : ce que montre le tableau de bord (rennes : les manches réussies)
        if (J.vies) avDessinVies(G, ctx);
      }
    } catch (e) { vivant = false; console.error(e); }
  }
  const pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
  const envoyer = (e, t) => { if (!G || !G.enJeu || G.fin || !J.toucher) return; const p = pos(e); try { J.toucher(G, p.x, p.y, t, e.pointerType); } catch (er) { console.error(er); } };   // 🌌 + le type de pointeur (la poignée : au doigt seulement)
  cv.addEventListener("pointerdown", e => { e.preventDefault();
    if (J.unDoigt) { const autre = doigts.size > 0; doigts.add(e.pointerId); if (autre) { try { cv.setPointerCapture(e.pointerId); } catch (er) { } return; } }   // ⛄ v21.71 : un autre doigt est déjà posé : ce doigt-ci ne compte pas
    appui = true; try { cv.setPointerCapture(e.pointerId); } catch (er) { /* rien */ } envoyer(e, "down"); });
  cv.addEventListener("pointermove", e => { if (appui) envoyer(e, "move"); });   // v21.35 (Théo, équité) : à la souris aussi, il faut appuyer pour jouer (avant : la hotte suivait le pointeur sans clic, avantage ordinateur)
  const lacher = e => { doigts.delete(e.pointerId); if (!appui) return; if (J.unDoigt && doigts.size) return; appui = false; envoyer(e, "up"); };
  /* ⏱️ v21.71 : le temps où l'onglet est caché ne compte pas au chrono réel */
  const vis = () => { if (!vivant || !cv.isConnected) { document.removeEventListener("visibilitychange", vis); return; } if (!G || !G.t0) return; const now = performance.now();
    if (document.hidden) { if (!G.cacheDe) G.cacheDe = now; } else if (G.cacheDe) { G.cache += now - G.cacheDe; G.cacheDe = 0; } };
  document.addEventListener("visibilitychange", vis);
  cv.addEventListener("pointerup", lacher); cv.addEventListener("pointercancel", lacher);
  const eff = zone.querySelector('[data-avj="eff"]'); if (eff) eff.addEventListener("click", () => { if (G) { G.s.tr = []; } });
  /** 👻 la petite légende des fantômes de la prochaine partie, sur le voile (luge et cadeaux seulement) */
  function majLegende() { try { avFantChoix(voile.querySelector(".avj-fant"), avFantomesPartie(id), majLegende); } catch (e) { } }
  nouveau(false); majRecord(); brancherGo(); majLegende(); if (J.fantX) chargerFantomeAvent(id, majLegende); raf = requestAnimationFrame(boucle);
  return { stop() { vivant = false; finAttente(); cancelAnimationFrame(raf); document.removeEventListener("visibilitychange", vis); }, demarrer() { nouveau(true); voile.hidden = true; }, etat: () => G };
}

/* ---------- Les 24 cases ---------- */
/* surprises : texte seul, ou une petite scène animée (traîneau). Aucun mot sur ce qui arrive, aucun chiffre sur les joueurs. */
// 🔎 05/12/2026 (Théo) : l'enquête de la carte 3D de Noël (case 22) ; pas de canvas : ses questions, son chrono et sa vérification sont au serveur (js/24-enquete.js)
JEUX_AVENT.enquete = { nom: "L'enquête de l'Atelier", ico: "🔎", enquete: true, unite: "", aide: "5 questions sur des détails de la carte 3D de Noël, 5 choix, une seule bonne réponse. Le plus de bonnes réponses, puis le plus rapide.", fmt: v => typeof enqFmt === "function" ? enqFmt(v) : String(v) };
const CASES_AVENT = {
  1: { type: "scene", ico: "🛷", titre: "Bienvenue dans le calendrier !", texte: "Le traîneau vient de décoller de l'Atelier du Père Noël. Chaque jour jusqu'au 24, une case s'ouvre : des petits jeux de Noël, des surprises… et un cadeau le 24 pour chaque pilote.\n\nUne case par jour : à ouvrir le jour même, sinon elle est perdue ❄️\n\n🏅 Ouvre les 24 cases, chacune le jour même : la plaque Hiver 2026 dorée t'attend le 24. Rien ne compte au championnat, tout est pour le plaisir.\n\n🏆 Chaque jeu a son classement en direct : une fois sa case ouverte (le jour même), rejoue autant que tu veux jusqu'au 24 décembre à 23 h 59. 🎅 Le roi des jeux de Noël (aux points : 5 · 3 · 2 · 1 par jeu, à égalité le plus de ⭐, puis de 2es, de 3es, de 4es places) gagne pour toujours : la plaque Roi de Noël 2026, le houx d'or et la livrée « Roi de Noël »." },
  2: { type: "jeu", jeu: "cadeaux" }, 3: { type: "jeu", jeu: "renne" }, 4: { type: "jeu", jeu: "pile" },
  5: { type: "texte", ico: "😄", titre: "La blague du paddock", texte: "Pourquoi le traîneau du Père Noël ne prend-il jamais de pénalité ?\n\n… Parce qu'il ne dépasse personne : il survole tout le monde !" },
  6: { type: "jeu", jeu: "boules" }, 7: { type: "jeu", jeu: "memory" }, 8: { type: "jeu", jeu: "cheminees" },
  9: { type: "orientation", jeu: "orientation", ico: "🧭", titre: "La course d'orientation",
    ancien: { type: "texte", ico: "🔧", titre: "Les potins de l'Atelier", texte: "À l'Atelier du Père Noël, les lutins mécaniciens ont un secret de fabrication : ils changent les quatre roues d'un traîneau en moins de temps qu'il n'en faut pour emballer une chaussette.\n\nOn raconte même qu'un renne a déjà tenté de doubler par l'intérieur dans le dernier virage. Il a fini dans un tas de rubans." } },   // 🧭 05/12/2026 (Théo) : la course d'orientation (js/orientation.js, serveur versus/Orientation.js) à la place des « potins de l'Atelier » ; bascule VS_AVENT_NOUVEAU_9
  10: { type: "jeu", jeu: "flocons" }, 11: { type: "jeu", jeu: "chaussettes" }, 12: { type: "jeu", jeu: "bonshommes" },
  13: { type: "photo", ico: "📸", titre: "Le concours photo de Noël",
    ancien: { type: "compte", ico: "⏳", titre: "Le compte à rebours", texte: "Le 20 décembre, une annonce t'attend dans l'appli. Les lutins gardent l'enveloppe sous clé d'ici là : pas la peine de les chatouiller." } },   // 📸 05/12/2026 (Théo) : à la place du « compte à rebours » vers l'annonce du 20 ; js/photo.js, serveur versus/Photo.js
  14: { type: "jeu", jeu: "guirlande" }, 15: { type: "jeu", jeu: "livraison" },
  16: { type: "jeu", jeu: "biscuits" },   // v20.62 (Théo) : un 17e vrai jeu à la place de « Devine qui… »
  17: { type: "jeu", jeu: "rennes" }, 18: { type: "jeu", jeu: "suisaurore", ancien: { type: "jeu", jeu: "aurore" } },   // 🌌 05/12/2026 (Théo) : « Suis l'aurore » (score en %, +2 au meilleur) à la place du dessin libre ; admin seul tant que VS_AVENT_NOUVEAU_18 ≠ « oui »
  19: { type: "jeu", jeu: "luge" },
  20: { type: "annonce", ico: "📣", titre: "L'annonce est arrivée !", texte: "C'est le grand jour ! Touche « Voir l'annonce » pour la découvrir, quand tu veux." },   // 19/12 (Théo) : l'annonce ne s'ouvre PLUS toute seule, seulement avec ce bouton
  21: { type: "jeu", jeu: "gobelets" },
  22: { type: "jeu", jeu: "enquete",
    ancien: { type: "texte", ico: "🦌", titre: "La blague des rennes", texte: "Que dit un renne qui a fini dernier de la course de Noël ?\n\n… « L'an prochain, je mets le nez rouge devant ! »" } },   // 🔎 05/12/2026 (Théo) : l'enquête de l'Atelier, à la place de « La blague des rennes » (la case bonus sans jeu la plus proche du 20) ; js/24-enquete.js
  23: { type: "jeu", jeu: "feux" },
  24: { type: "cadeau", ico: "🎁", titre: "Joyeux Noël !", texte: "Un souvenir pour chaque pilote du tour de chauffe : la plaque « Hiver 2026 » et la traînée « Flocons ». Ils sont à toi dès aujourd'hui, à poser sur ta voiture. Merci d'avoir roulé ce premier mois ensemble !" }
};
/* l'ordre des portes sur le calendrier (mélangé, comme un vrai calendrier) */
const ORDRE_AVENT = [7, 15, 1, 20, 11, 4, 18, 23, 9, 2, 13, 22, 5, 17, 10, 24, 3, 14, 8, 19, 12, 6, 21, 16];
/** 🆕 (05/12/2026) LA BASCULE DES NOUVELLES CASES, commune : une case qui a un « ancien » contenu ne montre la nouveauté qu'à l'admin, tant que le serveur
    ne l'a pas ouverte à tous (propriété VS_AVENT_NOUVEAU_<jour> = « oui », état de l'Avent : nouveaux). Les joueurs gardent l'ancienne case. */
/** 09/12/2026 (Théo : « pourquoi les potins aujourd'hui ? ») : tant que le serveur n'a pas répondu (ou copie trop vieille), on suit la liste par défaut du serveur
 *  (VS_AVENT_NOUVEAUX_DEFAUT de versus/Avent.js : cases 9, 13, 18, 22 ouvertes à tous), pas l'ancien contenu ; dès que le serveur répond, c'est lui qui décide */
const AV_NOUVEAUX_DEFAUT = [9, 13, 18, 22];
function avNouveauxListe() { const S = aventVu(); return S && Array.isArray(S.nouveaux) ? S.nouveaux : AV_NOUVEAUX_DEFAUT; }
function aventNouveauVu(n) { try { if (estAdmin()) return true; } catch (e) { } return avNouveauxListe().indexOf(+n) >= 0; }
/** le serveur a-t-il ouvert cette nouvelle case à tous ? (sans l'exception de l'admin) */
function aventNouveauOuvert(n) { return avNouveauxListe().indexOf(+n) >= 0; }
/** les jeux classés pour le roi : une nouvelle case pas encore ouverte à tous ne compte pas (même nombre que le serveur) */
function avJeuxClasses() { return AV_JEUX_CLASSES.filter(jeu => { const n = +Object.keys(CASES_AVENT).find(k => CASES_AVENT[k].jeu === jeu); return !(CASES_AVENT[n] && CASES_AVENT[n].ancien) || aventNouveauOuvert(n); }); }
function caseAvent(n) { const c = CASES_AVENT[n]; return c && c.ancien && !aventNouveauVu(n) ? c.ancien : c; }
function icoCase(n) { const c = caseAvent(n); return c.type === "jeu" ? JEUX_AVENT[c.jeu].ico : c.ico; }
function titreCase(n) { const c = caseAvent(n); return c.type === "jeu" ? JEUX_AVENT[c.jeu].nom : c.titre; }

/* ---------- v20.80 · Habillage (maquette du directeur artistique validée par Théo le 26/11) : des CSS et des SVG fixes, aucune image à charger ----------
   Chaque case est un vrai paquet cadeau (papier à motif, ruban doré, nœud, étiquette) ; la carte d'une case a un en-tête illustré et un sceau doré. */
const AV_PAPIERS = ["rouge", "vert", "bleu", "rouge", "violet", "vert", "bleu", "rouge", "vert", "violet", "bleu", "rouge"];
const AV_NOEUD = '<svg class="av-noeud" viewBox="0 0 38 22" aria-hidden="true"><path d="M19 12 C8 -2 0 6 6 12 C10 16 16 13 19 12Z M19 12 C30 -2 38 6 32 12 C28 16 22 13 19 12Z" fill="#FFD86B" stroke="#A87818"/><path d="M17 13 l-6 9 M21 13 l6 9" stroke="#D9A93A" stroke-width="3"/><circle cx="19" cy="12" r="4" fill="#E9B43C" stroke="#A87818"/></svg>';
const AV_GUIRLANDE = '<svg class="av-guirlande" viewBox="0 0 340 34" preserveAspectRatio="none" aria-hidden="true"><path d="M0 6 Q42 30 85 8 T170 8 T255 8 T340 6" fill="none" stroke="#1E5A36" stroke-width="3"/>' +
  [[20, 16, "#FF5A6E"], [48, 22, "#FFE596"], [76, 12, "#5BC8FF"], [106, 16, "#3DDC97"], [134, 22, "#FF5A6E"], [160, 11, "#FFE596"], [190, 16, "#5BC8FF"], [218, 22, "#3DDC97"], [246, 11, "#FF5A6E"], [276, 16, "#FFE596"], [304, 22, "#5BC8FF"], [330, 11, "#3DDC97"]]
    .map(([x, y, c]) => '<circle cx="' + x + '" cy="' + y + '" r="8" fill="' + c + '" opacity=".22"/><circle cx="' + x + '" cy="' + y + '" r="4.5" fill="' + c + '"/>').join("") + "</svg>";
const AV_PAYSAGE = '<svg class="av-paysage" viewBox="0 0 390 190" preserveAspectRatio="none" aria-hidden="true"><path d="M0 120 Q90 80 190 115 T390 100 V190 H0Z" fill="#14244D" opacity=".9"/>' +
  '<g fill="#0C1836"><path d="M30 118 l12 -34 l12 34z"/><path d="M60 122 l9 -26 l9 26z"/><path d="M318 108 l13 -38 l13 38z"/><path d="M350 112 l9 -24 l9 24z"/></g>' +
  '<path d="M0 150 Q110 118 220 148 T390 140 V190 H0Z" fill="#DCE8FF"/><path d="M0 150 Q110 118 220 148 T390 140" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/>' +
  '<circle cx="267" cy="136" r="18" fill="#FFC85A" opacity=".16"/><rect x="250" y="128" width="34" height="22" fill="#3A2416"/><path d="M246 130 l21 -16 l21 16z" fill="#F2F6FF"/><rect x="258" y="134" width="8" height="8" fill="#FFC85A"/><rect x="270" y="134" width="8" height="8" fill="#FFC85A"/></svg>';
const AV_LEGENDE = '<div class="av-legende" aria-hidden="true"><span><i class="lg-jour"></i>aujourd\'hui</span><span><i class="lg-vue"></i>ouverte</span><span><i class="lg-man"></i>manquée</span><span><i class="lg-ferme"></i>pas encore</span></div>';
/** l'intérieur d'une case : paquet fermé (ruban, nœud, étiquette), ou boîte ouverte (couvercle de travers, icône qui brille) */
function htmlPaquet(n, cls) {
  const tag = '<span class="av-tag">' + n + "</span>";
  if (cls === "vue") return '<i class="av-couv"></i><i class="av-lueur"></i><span class="av-ico" aria-hidden="true">' + icoCase(n) + "</span>" + tag;
  return '<i class="av-rv"></i><i class="av-rh"></i>' + AV_NOEUD + tag + (cls === "jour" ? '<span class="av-lum" aria-hidden="true"><i>✦</i><i>✦</i><i>✦</i></span><span class="av-auj">Aujourd\'hui</span>' : "") +
    (cls === "manquee" ? '<span class="av-man">❄️ Manquée</span>' : "");
}
/** l'icône de l'entrée du Classement : un paquet rouge et or, le jour sur l'étiquette, le nœud qui frétille tant que la case du jour attend */
function svgPaquetEntree(jd) {
  return '<svg viewBox="0 0 36 36"><rect x="4" y="12" width="28" height="21" rx="4" fill="#C1121F"/><rect x="4" y="12" width="28" height="21" rx="4" fill="url(#av-ent-r)" opacity=".5"/><rect x="16" y="12" width="4.5" height="21" fill="#F7CF55"/><rect x="4" y="19" width="28" height="4" fill="#F7CF55"/>' +
    '<defs><pattern id="av-ent-r" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2" height="6" fill="#FF6B7A"/></pattern></defs>' +
    '<g class="av-ent-noeud"><path d="M18.2 12 C10 2 3 7 8 11.5 C11 14 16 12.6 18.2 12Z M18.2 12 C26 2 33 7 28.4 11.5 C25.4 14 20.4 12.6 18.2 12Z" fill="#FFD86B" stroke="#A87818" stroke-width=".8"/><circle cx="18.2" cy="12" r="2.8" fill="#E9B43C" stroke="#A87818" stroke-width=".8"/></g>' +
    '<g transform="rotate(-8 10 28)"><rect x="5" y="24" width="12" height="8.5" rx="2" fill="#FFFDF5"/><text x="11" y="30.7" text-anchor="middle" font-size="7.4" font-weight="800" fill="#6B1420">' + jd + "</text></g></svg>";
}
/** la petite ligne au-dessus du titre de la carte */
function kickerCase(c) { return c.type === "jeu" && JEUX_AVENT[c.jeu].enquete ? "🔎 Enquête de Noël" : c.type === "jeu" || c.type === "orientation" ? "🎮 Jeu de Noël" : c.type === "cadeau" ? "🎄 Le cadeau de Noël" : c.type === "photo" ? "📸 Concours photo" : c.type === "annonce" ? "📣 Grand jour" : c.type === "scene" ? "🛷 Premier jour" : "🎁 Surprise"; }
/** l'en-tête illustré de la carte (ciel, aurore, lune, traîneau, sapins, guirlande) et son sceau doré « 5 DÉC. » ; le 24 : grand sceau et rayons dorés */
function htmlEnteteCase(n) {
  return '<div class="av-entete"><svg viewBox="0 0 360 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="av-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B1640"/><stop offset="1" stop-color="#2B4A8F"/></linearGradient>' +
    '<radialGradient id="av-lune"><stop offset="0" stop-color="#FFF8DC"/><stop offset="1" stop-color="#FFF8DC" stop-opacity="0"/></radialGradient></defs><rect width="360" height="150" fill="url(#av-ciel)"/>' +
    '<path d="M0 40 Q120 10 240 50 T360 30 V70 Q240 40 120 70 T0 60Z" fill="#3DDC97" opacity=".14"/><circle cx="296" cy="40" r="30" fill="url(#av-lune)" opacity=".5"/><circle cx="296" cy="40" r="13" fill="#FFF3C4"/>' +
    '<g fill="#fff"><circle cx="30" cy="26" r="1.2"/><circle cx="80" cy="44" r="1"/><circle cx="140" cy="22" r="1.4"/><circle cx="200" cy="34" r="1"/><circle cx="250" cy="20" r="1.2"/><circle cx="340" cy="64" r="1"/></g>' +
    '<g transform="translate(70 58) rotate(-8)"><path d="M0 10 h34 q8 0 8 -8" fill="none" stroke="#F7CF55" stroke-width="2"/><path d="M4 0 h24 l-4 9 h-18z" fill="#E23A4E"/><path d="M-60 6 q20 -4 56 0" stroke="#FFE596" stroke-width="1.5" stroke-dasharray="1 5" stroke-linecap="round" fill="none"/></g>' +
    '<path d="M0 110 Q90 86 180 108 T360 100 V150 H0Z" fill="#1B3570"/><g fill="#10224D"><path d="M24 112 l14 -40 l14 40z"/><path d="M56 116 l10 -28 l10 28z"/><path d="M300 106 l15 -44 l15 44z"/><path d="M332 110 l10 -26 l10 26z"/></g>' +
    '<path d="M0 130 Q100 112 200 130 T360 124 V150 H0Z" fill="#E6EFFF"/><path d="M0 4 Q45 22 90 6 T180 6 T270 6 T360 4" fill="none" stroke="#1E5A36" stroke-width="2.5"/>' +
    [[22, "#FF5A6E"], [66, "#FFE596"], [112, "#5BC8FF"], [156, "#3DDC97"], [204, "#FF5A6E"], [246, "#FFE596"], [292, "#5BC8FF"], [336, "#3DDC97"]].map(([x, c]) => '<circle cx="' + x + '" cy="12.5" r="3.5" fill="' + c + '"/>').join("") +
    "</svg>" + (n === 24 ? '<span class="av-r24" aria-hidden="true"><span class="cbo-rayons"></span></span>' : "") + '<button class="av-x" type="button" aria-label="Fermer">✕</button>' +
    '<span class="av-sceau" aria-hidden="true"><b>' + n + "</b><small>DÉC.</small></span></div>";
}
/** 24 points : les cases ouvertes (or), manquées (givre), celle-ci (entourée) */
function htmlSerieAvent(n) {
  if (aventApercu()) return "";
  const l = aventOuvertes();
  const t = l.length + (l.length > 1 ? " cases ouvertes" : " case ouverte") + " sur 24";
  return '<div class="av-serie" aria-hidden="true">' + Array.from({ length: 24 }, (_, i) => '<i class="' + [l.includes(i + 1) ? "v" : caseManquee(i + 1) ? "m" : "", i + 1 === n ? "c" : ""].join(" ").trim() + '"></i>').join("") + '</div><small class="av-serie-t">' + t + "</small>";
}

/* ---------- L'entrée (haut du Podium, décembre 2026 seulement) ---------- */
/** Avent 26/11 (Théo, 26/11) · l'entrée du calendrier et la course au roi vivent dans l'onglet PODIUM ; le Classement garde une petite ligne de rappel qui y renvoie.
 *  Avent compact (Théo, 26/11) : UNE seule carte fine au lieu de deux grandes (la piste remonte presque en haut) :
 *   - case du jour à ouvrir : 2 lignes, « 🎄 Case du jour : à ouvrir › » (ouvre le calendrier) et « 🎅 Course au roi : tu es 2e ▾ » (déplie le classement du roi) ;
 *   - case du jour ouverte (ou manquée, ou après le 24) : une fine barre « ✅ Case du 3 ouverte · 🏅 3/24 | 🎅 roi : 2e ▾ | ? » ;
 *   - les règles (une case par jour, plaque dorée, roi, gains) ne s'affichent plus tous les jours : derrière le « ? » (réglage des aides respecté) et dans le classement déplié.
 *  Rien ne change aux règles ni au serveur : seulement l'affichage. */
let AV_ROI_OUVERT = false, AV_AIDE_OUVERTE = false;
/** le compteur en petit : « 🏅 3/24 » (« ❄️ » si la plaque dorée est perdue, « ⏳ » si une case attend le réseau) */
function texteCompteCourt() {
  const c = aventCompte(); if (!c.jd) return "";
  return (c.perdue ? "❄️ " : "🏅 ") + c.n + "/24" + (c.attente.length ? " ⏳" : "");
}
/** ma place dans la course au roi, en long (carte à 2 lignes) et en court (fine barre) */
function rangRoiAvent() {
  if (avRoiPoints()) return rangRoiPoints();
  const l = courseRoiAvent(); let moi = ""; try { moi = moiVrai() || ""; } catch (e) { }
  const i = l.findIndex(x => x.nom === moi), rg = k => k ? k + 1 + "e" : "1er";
  if (aventFige()) { const roi = aventRoiNoel() || (l[0] && l[0].pts ? l[0].nom : null);
    if (roi && roi === moi) return { long: "🎅 Roi de Noël : <b>c'est toi !</b>", court: "🎅 <b>toi !</b>", aria: "Tu es le roi des jeux de Noël 2026" };
    if (roi) return { long: "🎅 Roi de Noël : <b>" + esc(roi) + "</b>", court: "🎅 <b>" + esc(roi) + "</b>", aria: "Roi des jeux de Noël 2026 : " + roi };
    return { long: "🎅 Course au roi : résultat final", court: "🎅 roi", aria: "Course au roi de Noël : résultat final" }; }
  if (i >= 0 && l[i].jeux) return { long: "🎅 Course au roi : tu es <b>" + rg(i) + "</b>", court: "🎅 roi : <b>" + rg(i) + "</b>", aria: "Course au roi de Noël : tu es " + rg(i) + " sur " + l.length };
  if (i >= 0) return { long: "🎅 Roi de Noël : à toi de jouer", court: "🎅 roi", voir: "classement", aria: "Course au roi de Noël : joue à un jeu d'une case ouverte pour entrer dans la course" };
  const t = l[0] && l[0].jeux ? esc(l[0].nom) + " mène" : "personne encore";
  return { long: "🎅 Course au roi : " + t, court: "🎅 roi", aria: "Course au roi de Noël : " + t.replace(/<[^>]+>/g, "") };
}
/** 👑 (admin) la même ligne, pour le roi aux points : « 👑 Roi de Noël : tu es 3e · voir » (mène au classement des stats Jeux) */
function rangRoiPoints() {
  const l = courseRoiAvent(true); let moi = ""; try { moi = moiVrai() || ""; } catch (e) { }
  const i = l.findIndex(x => x.nom === moi), rg = k => k ? k + 1 + "e" : "1er";
  if (aventFige()) { const roi = aventRoiNoel() || (l[0] && l[0].pts ? l[0].nom : null);
    if (roi && roi === moi) return { long: "🎅 Roi de Noël : <b>c'est toi !</b>", court: "🎅 <b>toi !</b>", aria: "Tu es le roi des jeux de Noël 2026" };
    if (roi) return { long: "🎅 Roi de Noël : <b>" + esc(roi) + "</b>", court: "🎅 <b>" + esc(roi) + "</b>", aria: "Roi des jeux de Noël 2026 : " + roi };
    return { long: "🎅 Roi de Noël : résultat final", court: "🎅 roi", aria: "Roi des jeux de Noël : résultat final" }; }
  if (i >= 0 && l[i].jeux) return { long: "🎅 Roi de Noël : tu es <b>" + rg(i) + "</b>", court: "🎅 roi : <b>" + rg(i) + "</b>", aria: "Roi des jeux de Noël, aux points : tu es " + rg(i) + " sur " + l.length + ", " + l[i].pts + " points" };
  if (i >= 0) return { long: "🎅 Roi de Noël : à toi de jouer", court: "🎅 roi", aria: "Roi des jeux de Noël : joue à un jeu d'une case ouverte pour entrer au classement" };
  const t = l[0] && l[0].jeux ? esc(l[0].nom) + " mène" : "personne encore";
  return { long: "🎅 Roi de Noël : " + t, court: "🎅 roi", aria: "Roi des jeux de Noël : " + t.replace(/<[^>]+>/g, "") };
}
/** les règles du calendrier et du roi, derrière le « ? » de la carte */
function htmlAideAvent() {
  const j = aventJour(), c = aventCompte(), cpt = texteCompteAvent(), fige = aventFige(), L = [];
  if (j) L.push(esc(AV_REGLE));
  if (j && !c.perdue && !c.toutes) L.push(esc(AV_DOREE));
  if (cpt) L.push("<b>" + esc(cpt) + "</b>");
  if (avRoiPoints()) L.push(fige ? "🎅 Le roi de Noël : résultat final, figé le 24 décembre à 23 h 59" : "🎅 " + esc(regleRoiPts()) + " · tout se fige le 24 décembre à 23 h 59");
  else L.push(fige ? "🎅 Course au roi : résultat final, figé le 24 décembre à 23 h 59" : "🎅 " + esc(regleRoiPts()) + " · tout se fige le 24 décembre à 23 h 59");
  L.push(esc(AV_ROI)); L.push(esc(avPourTous()));
  if (!fige) L.push("📶 Lance tes parties avec du réseau : sans réseau au départ, l'appli réessaie 2 h, sinon le record reste sur ton téléphone (pas compté).");   // 🔁 v21.81 (relecture jeu-joueur)
  L.push("Tour de chauffe · rien ne compte, tout pour le plaisir");
  return '<b class="ava-h">🎄 Les règles du calendrier</b><ul>' + L.map(x => "<li>" + x + "</li>").join("") + "</ul>";
}
function poserAventEntree() {
  poserRappelAvent();
  try {
    const v = document.querySelector("#v-trophees"); if (!v) return;
    let el = v.querySelector(":scope > .av-bloc");
    chargerDoresAvent();   // 🏅 la plaque dorée, pour toujours : la liste du serveur (dès le 24/12/2026)
    if (typeof annoncerRoiNoel === "function") annoncerRoiNoel();   // 👑 roi déjà connu (réponse d'avant, autre onglet) : la cérémonie si elle n'a pas été vue
    if (!aventPeriode() || aventRange() || typeof D === "undefined" || !D) { if (el) el.remove(); if (aventPeriode() && SOURCE === "api") chargerAvent(30000); return; }   // rangé : les scores continuent d'arriver (classement, file d'attente)
    const j = aventJour(), jd = aventJourDec(), vues = aventOuvertes(), fait = !j || vues.includes(j), man = !!j && !fait && !caseOuvrable(j) && caseManquee(j);
    const souv = !j && !vues.includes(24);   // après le 24, case 24 pas ouverte : le souvenir (offert à tous) attend quand même dans l'écurie
    const fine = fait || man, court = souv ? "" : texteCompteCourt(), R = rangRoiAvent(), cpt = texteCompteAvent();
    const gauche = souv ? "🎁 Ton souvenir" : !j ? "🎄 Joyeux Noël" : man ? "❄️ Case du " + j + " manquée" : fait ? "✅ Case du " + j + " ouverte" : "🎄 Case du jour : <b>à ouvrir</b>";
    const ariaG = souv ? "Calendrier de l'Avent : joyeux Noël ! ton souvenir t'attend dans l'écurie" : !j ? "Calendrier de l'Avent : joyeux Noël" : man ? "Calendrier de l'Avent : la case du " + j + " est manquée" : fait ? "Calendrier de l'Avent : case du " + j + " ouverte, reviens demain" : "Calendrier de l'Avent : la case du " + j + " décembre t'attend, à ouvrir aujourd'hui sinon elle est perdue";
    const entree = '<button type="button" class="av-entree' + (fine ? "" : " a-ouvrir") + '" aria-label="' + esc(ariaG + (cpt ? ". " + cpt : "")) + '">' +
      (fine ? "" : '<span class="av-cal" aria-hidden="true">' + svgPaquetEntree(jd) + '<i class="av-pas"></i></span>') +
      '<span class="av-l1">' + gauche + "" + "</span>" +
      (!fine && court ? '<small class="av-cpt' + (aventCompte().perdue ? " perdue" : "") + '">' + esc(court) + "</small>" : "") + '<span class="rp-f" aria-hidden="true">›</span></button>';
    const pts = avRoiPoints(); if (pts) AV_ROI_OUVERT = false;   // 👑 admin : plus de bloc vert « course au roi » ici, la ligne mène au classement unique (stats Jeux)
    const roi = pts ? '<button type="button" class="av-roiligne av-roipts" aria-label="' + esc(R.aria) + ' : voir le classement du roi">' +
      '<span class="av-l1">' + (fine ? R.court : R.long) + '<span class="av-sep"> · </span><span class="av-voir">voir</span></span><span class="rp-f" aria-hidden="true">›</span></button>'
      : '<button type="button" class="av-roiligne" aria-expanded="' + AV_ROI_OUVERT + '" aria-label="' + esc(R.aria) + (AV_ROI_OUVERT ? " : replier le classement" : " : voir le classement") + '">' +
      '<span class="av-l1">' + (fine ? R.court : R.long) + '<span class="av-sep"> · </span><span class="av-voir">' + (AV_ROI_OUVERT ? "replier" : fine ? "classement" : R.voir || "voir le classement") + "</span>" +   // v21.12 (Théo) : on voit que la ligne déplie le classement
      '</span><span class="rp-f" aria-hidden="true">' + (AV_ROI_OUVERT ? "▴" : "▾") + "</span></button>";
    const q = '<button type="button" class="qr av-q" aria-expanded="' + AV_AIDE_OUVERTE + '" aria-label="Aide : les règles du calendrier de l\'Avent">?</button>';
    const html = entree + roi + q + (AV_AIDE_OUVERTE ? '<div class="av-aide">' + htmlAideAvent() + "</div>" : "") +
      (AV_ROI_OUVERT ? '<div class="av-roicarte' + (aventFige() ? " fige" : "") + '">' + htmlCourseRoi() + "</div>" : "");
    if (!el) { v.insertAdjacentHTML("afterbegin", '<div class="av-bloc"></div>'); el = v.querySelector(":scope > .av-bloc");
      el.addEventListener("click", e => { const t = e.target.closest && e.target.closest("button"); if (!t || !el.contains(t)) return;
        if (t.classList.contains("av-entree")) ouvrirAvent();
        else if (t.classList.contains("av-roipts")) { if (typeof jxAllerRoi === "function") jxAllerRoi(); }
        else if (t.classList.contains("av-roiligne")) { AV_ROI_OUVERT = !AV_ROI_OUVERT; poserAventEntree(); if (AV_ROI_OUVERT) chargerAvent(15000); }
        else if (t.classList.contains("av-q")) { AV_AIDE_OUVERTE = !AV_AIDE_OUVERTE; poserAventEntree(); }
        else if (t.classList.contains("avr-voir")) ouvrirDetailRoi(); }); }
    if (!AVENT_SRV_T && SOURCE === "api") setTimeout(() => chargerAvent(), 2500);   // au démarrage : la file d'attente des records repart, en silence
    else if (SOURCE === "api") chargerAvent(30000);   // Avent 26/11 : à chaque retour sur le Podium, la course au roi se relit (au plus toutes les 30 s)
    majPastillesAvent();
    if (el._h !== html) { el.innerHTML = html; el._h = html; }   // redessinée seulement si quelque chose change (le nœud du paquet ne recommence pas son animation)
    el.classList.toggle("fine", fine); el.classList.toggle("a-ouvrir", !fine); el.classList.toggle("deplie", AV_ROI_OUVERT || AV_AIDE_OUVERTE);
  } catch (e) { /* jamais bloquant */ }
}
/** la ligne de rappel du Classement (une seule ligne) : ce qui attend, et où */
function poserRappelAvent() {
  try { const v = document.querySelector("#v-classement"); if (!v) return; let r = v.querySelector(":scope .afaire > .av-rappel");
    if (!aventPeriode() || aventRange() || typeof D === "undefined" || !D) { if (r) r.remove(); if (typeof majZoneAFaire === "function") majZoneAFaire(v); return; }
    const ou = typeof jxActif === "function" && jxActif() ? "🎮 Jeux" : "le Podium";   // 08/12 (Théo) : le calendrier vit dans 🎮 Jeux (Podium) quand l'onglet existe ; court, sur une ligne à 390 px
    const j = aventJour(), t = aventCaseAttend() ? "🎁 La case du " + j + " t'attend dans " + ou : "🎄 Calendrier de l'Avent et " + (avRoiPoints() ? "roi de Noël" : "course au roi") + " : dans " + ou;
    if (!r) { zoneAFaire(v, true).querySelector(":scope > .af-t").insertAdjacentHTML("afterend", '<button type="button" class="av-rappel"></button>'); r = v.querySelector(":scope .afaire > .av-rappel"); r.addEventListener("click", () => { try { if (typeof jxActif === "function" && jxActif()) { jxChoisir("jeux"); jxChoisirOnglet("jouer"); } allerA("trophees"); } catch (e) { } }); }   // v22.03 (Théo, 04/12) : tout droit sur 🎮 Jeux › Jouer (là où est le calendrier),
    const h = esc(t) + ' <span aria-hidden="true">›</span>'; if (r.innerHTML !== h) r.innerHTML = h; r.setAttribute("aria-label", t + " : aller au Podium");
    majZoneAFaire(v);
  } catch (e) { /* jamais bloquant */ }
}
/* ---------- Avent 26/11 (Théo, 26/11) · du 1er au 24/12 : le calendrier s'ouvre tout seul une fois par jour, et une pastille 🎁 tant que la case du jour attend ---------- */
/** la case du jour attend-elle (période, pas d'aperçu admin, pas de date simulée) ? */
function aventCaseAttend() { try { const j = aventJour(); return !!j && aventPeriode() && !aventApercu() && !simulation() && !aventOuvertes().includes(j); } catch (e) { return false; } }
/** la pastille 🎁 sur l'onglet Podium (où vit le calendrier) tant que la case du jour attend */
function majPastillesAvent() {
  try { const a = aventCaseAttend();
    ["trophees"].forEach(v => { const b = document.querySelector('.tabbar .onglet[data-vue="' + v + '"]'); if (!b) return; const p = b.querySelector(".pastille-av");
      if (a && !p) b.insertAdjacentHTML("beforeend", '<i class="pastille-av" aria-hidden="true">🎁</i>'); else if (!a && p) p.remove(); });
  } catch (e) { /* jamais bloquant */ }
}
/** une fois par jour (date de Paris, celle du serveur dès qu'il a répondu), à la première vue de l'appli, quel que soit l'onglet : le calendrier sur le paquet du jour.
 *  Rien hors connexion, en aperçu admin ou en date simulée ; rien avant le 1/12 ni après le 24/12. Les robots de test (navigator.webdriver) ne l'ont que s'ils le demandent
 *  (versus.aventAutoTest), pour ne pas gêner les autres tests. */
let AV_AUTO = false;
function aventAutoOuvrir() {
  try {
    if (typeof f1Apres === "function" && f1Apres(aventAutoOuvrir)) return;   // 📬 après la file du 1er
    if (typeof D === "undefined" || !D || SOURCE !== "api" || !aventCaseAttend() || document.querySelector(".av-ov, .av-case")) return;
    if (navigator.webdriver && stock.get("versus.aventAutoTest") !== "1") return;
    const auj = String(aventNum()); if (stock.get("versus.aventAuto") === auj) return;
    stock.set("versus.aventAuto", auj); AV_AUTO = true;
    ouvrirAvent();   // si une annonce est ouverte, le calendrier attend sa fermeture (ouvrirAvent), puis se place sur le paquet du jour
  } catch (e) { /* jamais bloquant */ }
}
/* v21.28 · un prototype réservé à l'admin (mode admin allumé, hors « vue joueur ») : son fichier ne se charge QUE chez lui, jamais chez un joueur */
/* v21.42 : … et pour TOUT LE MONDE le mois où le ver est le mini-jeu (verPourTous dans js/9-minijeux.js) */
const VER_ATTENTE = [];
function chargerJeuVer(apres) { try { if (window.ouvrirVer) { if (apres) apres(); return; } if (apres) VER_ATTENTE.push(apres); if (window.__protoCharge) return; window.__protoCharge = true;
  const s = document.createElement("script"); s.src = "js/12-ver.js?v=" + encodeURIComponent((self.VERSUS_VERSION || {}).app || "");
  s.onload = () => { try { if (window.poserEntreeVer) poserEntreeVer(); } catch (e) { } VER_ATTENTE.splice(0).forEach(f => { try { f(); } catch (e) { } }); };
  s.onerror = () => { window.__protoCharge = false; VER_ATTENTE.length = 0; try { toast("Le ver ne répond pas : vérifie ta connexion et réessaie."); } catch (e) { } };
  document.head.appendChild(s); } catch (e) { /* jamais bloquant */ } }
/* 01/12/2026 · 🦉 le hibou postal (mini-jeu de février 2027) : son fichier se charge à la demande, quand on touche « Prendre mon envol »
   (pour tous le mois où le serveur en fait le mini-jeu ; pour l'admin dans l'aperçu des mini-jeux) ; jamais avant, jamais chez un joueur hors du mois */
const HIBOU_ATTENTE = [];
function chargerJeuHibou(apres) { try { if (window.ouvrirHibou) { if (apres) apres(); return; } if (apres) HIBOU_ATTENTE.push(apres); if (window.__hibouCharge) return; window.__hibouCharge = true;
  const s = document.createElement("script"); s.src = "js/13-hibou.js?v=" + encodeURIComponent((self.VERSUS_VERSION || {}).app || "");
  s.onload = () => { HIBOU_ATTENTE.splice(0).forEach(f => { try { f(); } catch (e) { } }); };
  s.onerror = () => { window.__hibouCharge = false; HIBOU_ATTENTE.length = 0; try { toast("Le hibou ne répond pas : vérifie ta connexion et réessaie."); } catch (e) { } };
  document.head.appendChild(s); } catch (e) { /* jamais bloquant */ } }
/* 02/12/2026 · 🦩 le croquet de la Reine (mini-jeu de mars 2027) : même chargement à la demande que le hibou (au toucher de « Entrer dans le jardin ») */
const CROQUET_ATTENTE = [];
function chargerJeuCroquet(apres) { try { if (window.ouvrirCroquet) { if (apres) apres(); return; } if (apres) CROQUET_ATTENTE.push(apres); if (window.__croquetCharge) return; window.__croquetCharge = true;
  const s = document.createElement("script"); s.src = "js/14-croquet.js?v=" + encodeURIComponent((self.VERSUS_VERSION || {}).app || "");
  s.onload = () => { CROQUET_ATTENTE.splice(0).forEach(f => { try { f(); } catch (e) { } }); };
  s.onerror = () => { window.__croquetCharge = false; CROQUET_ATTENTE.length = 0; try { toast("Le jardin de la Reine ne répond pas : vérifie ta connexion et réessaie."); } catch (e) { } };
  document.head.appendChild(s); } catch (e) { /* jamais bloquant */ } }
/* 02/12/2026 · 💍 l'Anneau invisible (mini-jeu d'avril 2027) : même chargement à la demande que le croquet (au toucher de « Partir avec l'Anneau ») */
const ANNEAU_ATTENTE = [];
function chargerJeuAnneau(apres) { try { if (window.ouvrirAnneau) { if (apres) apres(); return; } if (apres) ANNEAU_ATTENTE.push(apres); if (window.__anneauCharge) return; window.__anneauCharge = true;
  const s = document.createElement("script"); s.src = "js/15-anneau.js?v=" + encodeURIComponent((self.VERSUS_VERSION || {}).app || "");
  s.onload = () => { ANNEAU_ATTENTE.splice(0).forEach(f => { try { f(); } catch (e) { } }); };
  s.onerror = () => { window.__anneauCharge = false; ANNEAU_ATTENTE.length = 0; try { toast("La terre de cendres ne répond pas : vérifie ta connexion et réessaie."); } catch (e) { } };
  document.head.appendChild(s); } catch (e) { /* jamais bloquant */ } }
/* 08/12/2026 · 🚀 l'assaut du croiseur (grand jeu de juin 2027) : même chargement à la demande que les montagnes (au toucher de « Attaquer le croiseur ») */
const CROISEUR_ATTENTE = [];
function chargerJeuCroiseur(apres) { try { if (window.ouvrirCroiseur) { if (apres) apres(); return; } if (apres) CROISEUR_ATTENTE.push(apres); if (window.__croiseurCharge) return; window.__croiseurCharge = true;
  const s = document.createElement("script"); s.src = "js/26-croiseur.js?v=" + encodeURIComponent((self.VERSUS_VERSION || {}).app || "");
  s.onload = () => { CROISEUR_ATTENTE.splice(0).forEach(f => { try { f(); } catch (e) { } }); };
  s.onerror = () => { window.__croiseurCharge = false; CROISEUR_ATTENTE.length = 0; try { toast("Le croiseur ne répond pas : vérifie ta connexion et réessaie."); } catch (e) { } };
  document.head.appendChild(s); } catch (e) { /* jamais bloquant */ } }
/* 08/12/2026 · 🍳 le coup de feu (grand jeu de juillet 2027) : même chargement à la demande que le croiseur (au toucher de « Entrer en cuisine ») */
const COUPDEFEU_ATTENTE = [];
function chargerJeuCoupDeFeu(apres) { try { if (window.ouvrirCoupDeFeu) { if (apres) apres(); return; } if (apres) COUPDEFEU_ATTENTE.push(apres); if (window.__coupdefeuCharge) return; window.__coupdefeuCharge = true;
  const s = document.createElement("script"); s.src = "js/27-coup-de-feu.js?v=" + encodeURIComponent((self.VERSUS_VERSION || {}).app || "");
  s.onload = () => { COUPDEFEU_ATTENTE.splice(0).forEach(f => { try { f(); } catch (e) { } }); };
  s.onerror = () => { window.__coupdefeuCharge = false; COUPDEFEU_ATTENTE.length = 0; try { toast("La cuisine ne répond pas : vérifie ta connexion et réessaie."); } catch (e) { } };
  document.head.appendChild(s); } catch (e) { /* jamais bloquant */ } }
/* 08/12/2026 · 🍬 la chaîne de la chocolaterie (grand jeu d'octobre 2027) : même chargement à la demande que la fuite (au toucher de « Lancer la chaîne ») */
const CHOCOLATERIE_ATTENTE = [];
function chargerJeuChocolaterie(apres) { try { if (window.ouvrirChocolaterie) { if (apres) apres(); return; } if (apres) CHOCOLATERIE_ATTENTE.push(apres); if (window.__chocolaterieCharge) return; window.__chocolaterieCharge = true;
  const s = document.createElement("script"); s.src = "js/29-chocolaterie.js?v=" + encodeURIComponent((self.VERSUS_VERSION || {}).app || "");
  s.onload = () => { CHOCOLATERIE_ATTENTE.splice(0).forEach(f => { try { f(); } catch (e) { } }); };
  s.onerror = () => { window.__chocolaterieCharge = false; CHOCOLATERIE_ATTENTE.length = 0; try { toast("L'atelier ne répond pas : vérifie ta connexion et réessaie."); } catch (e) { } };
  document.head.appendChild(s); } catch (e) { /* jamais bloquant */ } }
/* 08/12/2026 · 🔦 la fuite (grand jeu d'août 2027) : même chargement à la demande que le coup de feu (au toucher de « Prendre la fuite ») */
const FUITE_ATTENTE = [];
function chargerJeuFuite(apres) { try { if (window.ouvrirFuite) { if (apres) apres(); return; } if (apres) FUITE_ATTENTE.push(apres); if (window.__fuiteCharge) return; window.__fuiteCharge = true;
  const s = document.createElement("script"); s.src = "js/28-fuite.js?v=" + encodeURIComponent((self.VERSUS_VERSION || {}).app || "");
  s.onload = () => { FUITE_ATTENTE.splice(0).forEach(f => { try { f(); } catch (e) { } }); };
  s.onerror = () => { window.__fuiteCharge = false; FUITE_ATTENTE.length = 0; try { toast("La rue ne répond pas : vérifie ta connexion et réessaie."); } catch (e) { } };
  document.head.appendChild(s); } catch (e) { /* jamais bloquant */ } }
/* 08/12/2026 · ⛵ la traversée (grand jeu de septembre 2027) : même chargement à la demande que le coup de feu (au toucher de « Prendre la mer ») */
const TRAVERSEE_ATTENTE = [];
function chargerJeuTraversee(apres) { try { if (window.ouvrirTraversee) { if (apres) apres(); return; } if (apres) TRAVERSEE_ATTENTE.push(apres); if (window.__traverseeCharge) return; window.__traverseeCharge = true;
  const s = document.createElement("script"); s.src = "js/29-traversee.js?v=" + encodeURIComponent((self.VERSUS_VERSION || {}).app || "");
  s.onload = () => { TRAVERSEE_ATTENTE.splice(0).forEach(f => { try { f(); } catch (e) { } }); };
  s.onerror = () => { window.__traverseeCharge = false; TRAVERSEE_ATTENTE.length = 0; try { toast("La mer ne répond pas : vérifie ta connexion et réessaie."); } catch (e) { } };
  document.head.appendChild(s); } catch (e) { /* jamais bloquant */ } }
/* 08/12/2026 · 🪝 le grappin (grand jeu de novembre 2027) : même chargement à la demande que la fuite (au toucher de « Lancer le grappin ») */
const GRAPPIN_ATTENTE = [];
function chargerJeuGrappin(apres) { try { if (window.ouvrirGrappin) { if (apres) apres(); return; } if (apres) GRAPPIN_ATTENTE.push(apres); if (window.__grappinCharge) return; window.__grappinCharge = true;
  const s = document.createElement("script"); s.src = "js/31-grappin.js?v=" + encodeURIComponent((self.VERSUS_VERSION || {}).app || "");
  s.onload = () => { GRAPPIN_ATTENTE.splice(0).forEach(f => { try { f(); } catch (e) { } }); };
  s.onerror = () => { window.__grappinCharge = false; GRAPPIN_ATTENTE.length = 0; try { toast("Les toits ne répondent pas : vérifie ta connexion et réessaie."); } catch (e) { } };
  document.head.appendChild(s); } catch (e) { /* jamais bloquant */ } }
/* 02/12/2026 · 🪨 les montagnes flottantes (mini-jeu de mai 2027) : même chargement à la demande que le croquet (au toucher de « Sauter de rocher en rocher ») */
const MONTAGNES_ATTENTE = [];
function chargerJeuMontagnes(apres) { try { if (window.ouvrirMontagnes) { if (apres) apres(); return; } if (apres) MONTAGNES_ATTENTE.push(apres); if (window.__montagnesCharge) return; window.__montagnesCharge = true;
  const s = document.createElement("script"); s.src = "js/16-montagnes.js?v=" + encodeURIComponent((self.VERSUS_VERSION || {}).app || "");
  s.onload = () => { MONTAGNES_ATTENTE.splice(0).forEach(f => { try { f(); } catch (e) { } }); };
  s.onerror = () => { window.__montagnesCharge = false; MONTAGNES_ATTENTE.length = 0; try { toast("Les montagnes flottantes ne répondent pas : vérifie ta connexion et réessaie."); } catch (e) { } };
  document.head.appendChild(s); } catch (e) { /* jamais bloquant */ } }
/* v21.64 : le ver (2D) n'a plus de prototype réservé à l'admin sur le Podium : il ne se charge tout seul que le mois où il est le mini-jeu (pour tous) ;
   avant, l'admin le voit dans l'aperçu des mini-jeux (chargé au toucher, rien n'est envoyé) */
function chargerVerDuMois() { try { if (window.__protoCharge || !(typeof verPourTous === "function" && verPourTous())) return; chargerJeuVer(); } catch (e) { /* jamais bloquant */ } }
if (typeof window.rendreTrophees === "function") { const f0 = window.rendreTrophees; window.rendreTrophees = function () { const r = f0.apply(this, arguments); poserAventEntree(); chargerVerDuMois(); return r; }; }
if (typeof window.rendreVue === "function") { const f0 = window.rendreVue; window.rendreVue = function () { const r = f0.apply(this, arguments); majPastillesAvent(); setTimeout(aventAutoOuvrir, 0); return r; }; }
if (typeof window.rendreClassement === "function") { const f0 = window.rendreClassement; window.rendreClassement = function () { const r = f0.apply(this, arguments); poserAventEntree(); return r; }; }

/* ---------- 🎄 Avent 26/11 (Théo, 26/11) · la COURSE AU ROI DE NOËL : le classement général des jeux, en direct, en haut du Classement en décembre 2026 ----------
   Les pilotes classés AUX POINTS (5·3·2·1 par jeu), puis ⭐, 2es, 3es, 4es places, puis l'ordre du serveur (le premier à avoir atteint son dernier record). Seulement des places
   et des nombres de jeux, jamais un score d'argent. Un toucher : qui mène chaque jeu. Le 25 : le résultat final et le roi. */
const AV_JEUX_CLASSES = Object.keys(AV_BORNES).filter(j => !(JEUX_AVENT[j] && JEUX_AVENT[j].bonus));   // les 17 jeux à score, enquête comprise (5·3·2·1) ; 🌌 « Suis l'aurore » a un classement mais seulement un bonus (+2 au meilleur)
/** 🌌 (Théo, 05/12/2026) les jeux « bonus » : pas de 5·3·2·1, seul le 1er (score > 0) gagne J.bonus points au roi ; seulement une fois la case ouverte à tous (comme le serveur) : { nom: pts } */
function avBonusJeux() { const o = {}; try { Object.keys(JEUX_AVENT).filter(j => JEUX_AVENT[j].bonus).forEach(jeu => { const n = +Object.keys(CASES_AVENT).find(k => CASES_AVENT[k].jeu === jeu);
  if (CASES_AVENT[n] && CASES_AVENT[n].ancien && !aventNouveauOuvert(n)) return; const c = classementJeuAvent(jeu)[0]; if (c && c.score > 0) o[c.nom] = (o[c.nom] || 0) + JEUX_AVENT[jeu].bonus; }); } catch (e) { } return o; }
/** ce que gagne tout le monde ; avant le 24, le cadeau du 24 reste une surprise (relecture jeu-joueur) */
function avPourTous() { return "Pour tous : " + (aventNum() < 20261224 ? "un cadeau le 24" : "le souvenir du 24 (plaque Hiver 2026 + traînée Flocons)") + ", la plaque dorée si 24/24, une ⭐ par jeu gagné"; }
/* 👑 03/12/2026 (Théo) · LE roi de Noël AUX POINTS : 5·3·2·1 par jeu (1er à 4e), à égalité le plus de ⭐ (1res places), puis de 2es, de 3es, de 4es places.
   POUR TOUT LE MONDE (03/12, serveur V134 aux points). avRoiPoints() = jxActif() ne dit plus que « la ligne du calendrier mène à 🏆 Classement (onglet Jeux) » :
   sinon (joueur, avant l'ouverture de 🎮 Jeux à tous le 4/12/2026) elle déplie la course au roi sous le calendrier, aux points elle aussi.
   Mêmes jeux comptés que la course au roi (classementJeuAvent : seuls les jeux des cases ouvertes le jour même, comme le serveur).
   Le serveur (app_scripts/versus/Avent.js, vsAventRoi_) attribue le roi aux points depuis V134 (03/12). */
const AV_POINTS_ROI = [5, 3, 2, 1];
function avRoiPoints() { try { return typeof jxActif === "function" && jxActif(); } catch (e) { return false; } }
const REGLE_ROI_BASE = "Le roi : aux points, par jeu 1er 5 · 2e 3 · 3e 2 · 4e 1 · à égalité le plus de ⭐ (1res places), puis de 2es, de 3es, de 4es places, puis le premier arrivé · seuls les jeux des cases ouvertes le jour même comptent";
/** 07/12 : la règle du roi n'annonce les +2 d'une case qu'une fois sa case arrivée (rien de secret avant son jour) */
function regleRoiPts() { const j = aventFige() ? 24 : aventJourDec(), b = [];
  if (j >= 13 && aventNouveauOuvert(13)) b.push("au gagnant du concours photo");
  return b.length ? REGLE_ROI_BASE.replace(" · seuls les jeux", " · + 2 pts " + b.join(" et ") + " · seuls les jeux") : REGLE_ROI_BASE; }
/** la course au roi, AUX POINTS pour tout le monde (03/12, serveur V134) ; l'argument d'avant (auxPoints) n'a plus d'effet */
function courseRoiAvent() {
  const auxPoints = true;
  let noms = []; try { noms = D.personnes.map(p => p.nom); } catch (e) { }
  const S = aventVu(), ordre = S && Array.isArray(S.roi) ? S.roi.map(x => x && x.nom) : [], t = {};
  const ligne = n => t[n] = t[n] || { nom: n, or: 0, argent: 0, bronze: 0, quatre: 0, jeux: 0, essais: 0, pts: 0 };
  noms.forEach(ligne);
  (typeof avJeuxClasses === "function" ? avJeuxClasses() : AV_JEUX_CLASSES).forEach(jeu => classementJeuAvent(jeu).forEach((x, k) => { const o = ligne(x.nom); o.jeux++; o.essais += x.essais || 0; o.pts += AV_POINTS_ROI[k] || 0; if (k === 0) o.or++; else if (k === 1) o.argent++; else if (k === 2) o.bronze++; else if (k === 3) o.quatre++; }));   // ✋ essais : la somme des jeux classés
  const B = S && S.photoBonus || {}; Object.keys(B).forEach(n => { if (t[n] || noms.indexOf(n) >= 0) { const o = ligne(n); o.pts += B[n]; o.photo = B[n]; o.jeux = Math.max(o.jeux, 1); } });   // 📸 +2 au gagnant du concours photo (serveur : vsPhotoBonusAvent_)
  const BA = typeof avBonusJeux === "function" ? avBonusJeux() : {}; Object.keys(BA).forEach(n => { if (t[n] || noms.indexOf(n) >= 0) { const o = ligne(n); o.pts += BA[n]; o.aur = BA[n]; o.jeux = Math.max(o.jeux, 1); } });   // 🌌 +2 au meilleur % de « Suis l'aurore » (serveur : vsAventRoi_)
  const rg = n => { const i = ordre.indexOf(n); return i < 0 ? 99 : i; };
  return Object.values(t).sort((a, b) => (auxPoints ? b.pts - a.pts : 0) || b.or - a.or || b.argent - a.argent || (auxPoints ? b.bronze - a.bronze || b.quatre - a.quatre : 0) || (b.jeux ? 1 : 0) - (a.jeux ? 1 : 0) || rg(a.nom) - rg(b.nom) || noms.indexOf(a.nom) - noms.indexOf(b.nom));
}
function REGLE_ROI_H() { return '<small class="avr-regle">' + esc(regleRoiPts()) + "</small>"; }
function htmlCourseRoi() {
  const l = courseRoiAvent(), fige = aventFige(), MED = ["🥇", "🥈", "🥉"]; let moi = ""; try { moi = moiVrai() || ""; } catch (e) { }
  const roi = fige ? aventRoiNoel() || (l[0] && l[0].pts ? l[0].nom : null) : null, i = l.findIndex(x => x.nom === moi), n = avJeuxClasses().length;
  const tete = fige ? '<span class="avr-h"><b>🎅 Roi des jeux de Noël 2026' + (roi ? " : " + esc(roi) : "") + "</b><small>résultat final · figé le 24 décembre à 23 h 59</small></span>" + REGLE_ROI_H()
    : '<span class="avr-h"><b>🎄 Course au roi de Noël</b><small>en direct · ' + n + " jeux classés · tout se fige le 24 décembre à 23 h 59</small></span>" + REGLE_ROI_H();
  const L = '<ol class="avr-l">' + l.map((x, k) => '<li class="' + (x.nom === moi ? "moi" : "") + (x.jeux ? "" : " zero") + '"><span class="avr-p">' + (x.jeux ? MED[k] || k + 1 + "e" : "–") + '</span><span class="avr-n">' + esc(x.nom) + (x.nom === moi ? '<span class="sr"> (toi)</span>' : "") + (fige && x.nom === roi ? " 🎅" : "") + (x.photo ? ' <small class="avr-ph" title="Gagnant du concours photo">📸 +' + x.photo + "</small>" : "") + (x.aur ? ' <small class="avr-ph" title="Meilleur % de Suis l’aurore">🌌 +' + x.aur + "</small>" : "") + '</span><span class="avr-s"><b>' + x.pts + " pt" + (x.pts > 1 ? "s" : "") + "</b>" + (x.or ? " · ⭐ " + x.or : "") + '</span><small class="avr-j">' + x.jeux + "/" + n + " jeux" + (x.essais ? '<i class="av-ess">' + esc(texteEssaisAv(x.essais)) + "</i>" : "") + "</small></li>").join("") + "</ol>";   // ✂️ Théo, 16/12/2026 : plus de ligne « ✋ essais = … » (📖 Règles › Ce mois-ci)
  const rang = i >= 0 && l[i].jeux ? '<span class="avr-rang">' + (fige ? "Ton rang final" : "Ton rang") + " : <b>" + (i ? i + 1 + "e" : "1er") + "</b> sur " + l.length + " · " + l[i].jeux + " jeu" + (l[i].jeux > 1 ? "x" : "") + " sur " + n + " joué" + (l[i].jeux > 1 ? "s" : "") + "</span>"
    : i >= 0 && !fige ? '<span class="avr-rang">Joue à un jeu d\'une case que tu as ouverte pour entrer dans la course</span>' : "";
  const gain = '<small class="avr-gain">' + esc(fige ? (roi ? "🎅 " + roi + " gagne pour toujours : plaque Roi de Noël 2026, houx d'or, la livrée « Roi de Noël ». " : "") + avPourTous() : AV_ROI + " · " + avPourTous()) + "</small>";
  return tete + L + gain + '<button type="button" class="avr-voir">Qui mène chaque jeu ›</button>';
}
/** le détail : pour chaque jeu, qui mène (et ta place) */
function ouvrirDetailRoi() {
  document.querySelectorAll(".av-roid").forEach(x => x.remove());
  let moi = ""; try { moi = moiVrai() || ""; } catch (e) { }
  const o = document.createElement("div"); o.className = "av-case av-roid"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Course au roi de Noël, jeu par jeu");
  const jd = aventFige() ? 24 : aventJourDec(), caseDe = jeu => +Object.keys(CASES_AVENT).find(n => CASES_AVENT[n].jeu === jeu);
  const vus = avJeuxClasses().filter(jeu => caseDe(jeu) <= jd), caches = avJeuxClasses().length - vus.length;   // secret : un jeu dont la case n'est pas encore arrivée reste caché
  const pts = true, ptsDe = k => " · " + (AV_POINTS_ROI[k] || 0) + " pt" + ((AV_POINTS_ROI[k] || 0) > 1 ? "s" : "");   // 👑 admin : les points de chaque jeu
  const L = vus.map(jeu => { const J = JEUX_AVENT[jeu], c = classementJeuAvent(jeu), k = c.findIndex(x => x.nom === moi), cj = caseDe(jeu);
    return '<li><span class="avd-j">' + J.ico + " " + esc(J.nom) + "<small>case du " + cj + (caseManquee(cj) ? " · ❄️ case manquée" : "") + "</small></span><b>" + (c.length ? "🥇 " + esc(c[0].nom) + " · " + esc(avFmt(J, c[0].score)) + (pts ? " · 5 pts" : "") : "personne") + "</b>" +
      (pts ? "<small>toi : " + (k >= 0 ? (k ? k + 1 + "e" : "1er") + ptsDe(k) : "0 pt") + "</small>" : k > 0 ? "<small>toi : " + (k + 1) + "e</small>" : "") + "</li>"; }).join("") +
    Object.keys(JEUX_AVENT).filter(jeu => JEUX_AVENT[jeu].bonus && caseDe(jeu) <= jd && (!CASES_AVENT[caseDe(jeu)].ancien || aventNouveauOuvert(caseDe(jeu)))).map(jeu => {   // 🌌 les jeux bonus : seul le 1er gagne +2
      const J = JEUX_AVENT[jeu], c = classementJeuAvent(jeu).filter(x => x.score > 0), k = c.findIndex(x => x.nom === moi), cj = caseDe(jeu);
      return '<li><span class="avd-j">' + J.ico + " " + esc(J.nom) + "<small>case du " + cj + " · seul le 1er gagne +" + J.bonus + " pts</small></span><b>" + (c.length ? "🥇 " + esc(c[0].nom) + " · " + esc(avFmt(J, c[0].score)) + " · +" + J.bonus + " pts" : "personne") + "</b>" +
        "<small>toi : " + (k >= 0 ? (k ? k + 1 + "e · 0 pt" : "1er · +" + J.bonus + " pts") : "0 pt") + "</small></li>"; }).join("") +
    (caches ? '<li class="avd-cache"><span class="avd-j">🎁 ' + caches + " jeu" + (caches > 1 ? "x" : "") + " encore caché" + (caches > 1 ? "s" : "") + "<small>ils arrivent dans les prochaines cases</small></span><b></b></li>" : "");
  o.innerHTML = neigeAvent(18) + '<div class="av-carte"><div class="av-corps avd"><button class="av-x" type="button" aria-label="Fermer">✕</button><span class="av-k">' + (aventFige() ? "🎅 Résultat final" : "🎄 En direct") + "</span><h3>Qui mène chaque jeu</h3>" + (pts ? '<p class="av-roi-r">' + esc(regleRoiPts()) + "</p>" : "") +
    '<ul class="avd-l">' + L + '</ul><p class="av-roi-r">' + esc(AV_ROI) + "</p>" + htmlRoiFlou() + '<div class="btn-row"><button class="btn ghost" type="button" data-av-fermer>Fermer</button></div></div></div>';
  document.body.appendChild(o); avToastDessus();
  const fermer = () => { o.remove(); avToastDessus(); };
  o.addEventListener("click", e => { if (e.target === o) fermer(); }); o.querySelector(".av-x").addEventListener("click", fermer); o.querySelector("[data-av-fermer]").addEventListener("click", fermer);
  chargerAvent(15000);
}

/* ---------- Le calendrier ---------- */
function neigeAvent(n) { if (reduit) return ""; let h = 7; const r = () => { h = (h * 9301 + 49297) % 233280; return h / 233280; };
  return '<div class="av-neige" aria-hidden="true">' + Array.from({ length: n }, () => '<i style="--x:' + (r() * 100).toFixed(1) + "%;--d:" + (r() * 8).toFixed(2) + "s;--t:" + (6 + r() * 6).toFixed(2) + "s;--s:" + (2 + r() * 4).toFixed(1) + 'px"></i>').join("") + "</div>"; }
let AV_PAUSE_GP = false;   // Avent 26/11 : la course du Podium mise en pause par le calendrier (et par lui seul)
function ouvrirAvent() {
  if (!aventPeriode() && !aventApercu()) return;
  { const autre = () => document.querySelector(".tuto");   // une seule fenêtre à la fois : une annonce déjà ouverte passe d'abord, le calendrier s'ouvre à sa fermeture
    if (autre()) { const mo = new MutationObserver(() => { if (!autre()) { mo.disconnect(); ouvrirAvent(); } }); mo.observe(document.body, { childList: true }); return; } }
  document.querySelectorAll(".av-ov").forEach(x => x.remove());
  const o = document.createElement("div"); o.className = "av-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Calendrier de l'Avent");
  const dessiner = () => {
    const vues = aventOuvertes(), j = aventJour(), cpt = texteCompteAvent();
    const aOuvrir = !aventApercu() && j && caseOuvrable(j) && !vues.includes(j) ? j : 0;
    o.innerHTML = neigeAvent(36) + '<div class="av-boite"><button class="av-x" type="button" aria-label="Fermer">✕</button><div class="av-h"><b>🎄 Le calendrier de l\'Avent</b>' +
      (aOuvrir ? '<button type="button" class="av-jour" data-av-jour="' + aOuvrir + '">✨ Case du ' + aOuvrir + " à ouvrir</button>" : "") + (typeof htmlVnAvent === "function" && !aventApercu() ? htmlVnAvent() : "") + "<small>" +   // 🗳️ du 25 au 31 : le vote de Noël (js/25-vote-noel.js)
      (aventApercu() ? "Aperçu admin : toutes les cases s'ouvrent, rien n'est gardé." : esc(AV_REGLE) + "</small>" + (!aventCompte().perdue && !aventCompte().toutes ? "<small>" + esc(AV_DOREE) + "</small>" : "") + (cpt ? '<small class="av-cpt' + (aventCompte().perdue ? " perdue" : "") + '">' + esc(cpt) + "</small>" : "") + htmlRoiEntete() + "<small>Tour de chauffe · rien ne compte au championnat, tout pour le plaisir") + '</small></div><div class="av-grille">' + AV_GUIRLANDE +
      ORDRE_AVENT.map((n, i) => { const ok = caseOuvrable(n), vu = vues.includes(n), man = !ok && caseManquee(n), cls = man ? "manquee" : !ok ? "ferme" : vu ? "vue" : n === j ? "jour" : "libre";
        return '<button type="button" class="av-c ' + cls + " pap-" + AV_PAPIERS[(i * 5 + n) % AV_PAPIERS.length] + '" data-av="' + n + '" aria-label="' + (man ? "Case du " + n + " décembre, manquée : elle ne s'ouvrait que ce jour-là" : ok ? "Case du " + n + " décembre" + (vu ? ", déjà ouverte : " + esc(titreCase(n)) : ", à ouvrir aujourd'hui") : "Case du " + n + " décembre, fermée jusqu'au " + n) + '">' +
          htmlPaquet(n, cls) + "</button>"; }).join("") + "</div>" + AV_LEGENDE + "</div>" + AV_PAYSAGE;
    if (o.auto) { const c = o.querySelector(".av-c.jour"); if (c) c.classList.add("av-auto"); }   // redessiné (réponse du serveur) : le paquet du jour reste mis en avant
    o.querySelector(".av-x").addEventListener("click", fermer);
    o.querySelectorAll("[data-av]").forEach(b => b.addEventListener("click", () => toucherCase(b, +b.dataset.av)));
    const pj = o.querySelector("[data-av-jour]"); if (pj) pj.addEventListener("click", () => { const b = o.querySelector('.av-c[data-av="' + pj.dataset.avJour + '"]'); if (!b) return;
      try { b.scrollIntoView({ block: "center" }); } catch (e) { } toucherCase(b, +pj.dataset.avJour); });   // la pastille ouvre la case du jour (même animation)
  };
  // Avent 26/11 : le calendrier vit dans le Podium : la course qui s'y joue se met en pause sous lui (fluide au téléphone), et reprend à sa fermeture
  try { if (!AV_PAUSE_GP && typeof basculerPauseGP === "function" && GP_INST && GP_INST.api && GP_INST.api.enCours() && !enPauseGP()) { basculerPauseGP(true); AV_PAUSE_GP = enPauseGP(); } } catch (e) { }
  const fermer = () => { o.remove(); AVENT_APERCU = false; poserAventEntree(); avToastDessus(); if (AV_PAUSE_GP && !document.querySelector(".av-ov")) { AV_PAUSE_GP = false; try { if (enPauseGP()) basculerPauseGP(false); } catch (e) { } } };
  o.redessiner = dessiner; o.fermer = fermer;   // le serveur a répondu (cases ouvertes, heure) : on redessine
  const toucherCase = (b, n) => {
    if (!caseOuvrable(n)) { try { toast(caseManquee(n) ? msgManquee(n) : "Patience : cette case s'ouvre le " + n + " décembre."); } catch (e) { } return; }
    if (o.querySelector(".av-c.ouvre")) return;   // une case est déjà en train de s'ouvrir (double toucher, ou deux paquets coup sur coup) : Avent 26/11
    const deja = b.classList.contains("vue"); marquerOuverte(n);
    if (deja || reduit) return ouvrirCaseAvent(n, dessiner);
    // v20.80 · l'ouverture en 4 temps (~0,9 s, transform et opacity seulement) : le paquet s'écrase, le nœud saute, le couvercle s'envole (rayons dorés), la carte grandit depuis la case
    b.insertAdjacentHTML("beforeend", '<i class="av-int"></i><i class="av-ray"></i><i class="av-couv av-vole"></i><i class="av-lueur"></i><span class="av-ico">' + icoCase(n) + "</span>");
    b.classList.add("ouvre"); sonAvent("porte");
    setTimeout(() => { if (!o.isConnected) return; const r = b.getBoundingClientRect(); ouvrirCaseAvent(n, dessiner, r); setTimeout(() => { const ry = b.querySelector(".av-ray"); if (ry) ry.remove(); }, 320); }, 650);   // les rayons s'éteignent sous la carte (la grille est redessinée à sa fermeture)
  };
  o.addEventListener("click", e => { if (e.target === o) fermer(); });
  dessiner(); document.body.appendChild(o); avToastDessus(); poserAventEntree(); chargerAvent(15000);
  if (AV_AUTO) { AV_AUTO = false; o.auto = true; const c = o.querySelector(".av-c.jour"); if (c) { c.classList.add("av-auto"); try { c.scrollIntoView({ block: "center", behavior: reduit ? "auto" : "smooth" }); } catch (e) { } } }   // Avent 26/11 : ouverture automatique, sur le paquet du jour   // Avent 26/11 : au retour sur le calendrier, les classements se relisent (au plus toutes les 15 s)
}
/** une case ouverte : jeu ou surprise, dans sa fenêtre (un toucher en dehors, ✕ ou Fermer pour revenir au calendrier) */
function ouvrirCaseAvent(n, apres, depuis) {
  if (!caseOuvrable(n)) return;
  document.querySelectorAll(".av-case").forEach(x => { if (x.jeu) x.jeu.stop(); x.remove(); });   // Avent 26/11 : l'ancienne partie s'arrête avec sa case
  const c = caseAvent(n), o = document.createElement("div"); o.className = "av-case"; o.dataset.n = n; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true");
  let corps = "", inst = null;
  if (c.type === "jeu" && JEUX_AVENT[c.jeu].enquete) corps = '<div class="av-jeu"></div>';   // 🔎 l'enquête pose elle-même sa correction et son classement (bonnes réponses puis temps)
  else if (c.type === "jeu") corps = '<div class="av-jeu"></div>' + (aventApercu() ? "" : '<div class="av-clas" data-jeu="' + c.jeu + '">' + htmlClassementAvent(c.jeu) + "</div>");   // 🏆 Avent 26/11 : le classement en direct, sous le jeu
  else if (c.type === "scene") corps = '<div class="av-jeu av-scene"></div><p class="av-t">' + esc(c.texte) + "</p>";
  else if (c.type === "compte") { const r = joursAvantAnnonce(); corps = '<div class="av-rebours"><span>' + (r > 0 ? "J-" + r : "🎉") + "</span><small>" + (r > 1 ? "avant l'annonce du 20 décembre" : r === 1 ? "demain, l'annonce !" : "l'annonce est arrivée") + '</small></div><p class="av-t">' + esc(c.texte) + "</p>"; }
  else if (c.type === "photo") corps = '<div class="ph-zone" aria-live="polite"></div>';   // 📸 le concours photo des cartes 3D (js/photo.js)
  else if (c.type === "orientation") corps = htmlCaseOrientation(c);   // 🧭 la course se joue sur la carte 3D (js/orientation.js)
  else if (c.type === "cadeau") corps = htmlCadeauAvent() + '<p class="av-t">' + esc(c.texte) + '</p><div class="av-records">' + htmlRecordsAvent() + "</div>";
  else corps = '<p class="av-t">' + esc(c.texte) + "</p>";
  const bouton = c.type === "cadeau" ? '<button class="btn acc" type="button" data-av-ecurie>🏎️ Équiper maintenant</button>' : c.type === "annonce" ? '<button class="btn acc" type="button" data-av-podium>📣 Voir l\'annonce</button>' : "";   // v20.80 : dans la rangée du bas, sous les 24 points
  o.setAttribute("aria-label", "Case du " + n + " décembre");
  const demain = n === aventJour() && n < 24 && !aventApercu() && c.type !== "jeu" && c.type !== "orientation" && c.type !== "annonce";   // la surprise du jour : « À demain ! » ferme aussi
  o.innerHTML = neigeAvent(24) + '<div class="av-carte' + (n === 24 ? " av-24" : "") + '">' + htmlEnteteCase(n) + '<div class="av-corps"><span class="av-k">' + kickerCase(c) + "</span><h3>" + (c.type === "jeu" ? "" : '<span aria-hidden="true">' + c.ico + "</span> ") + esc(titreCase(n)) + "</h3>" + corps +
    htmlSerieAvent(n) + '<div class="btn-row"><button class="btn ' + (demain ? "acc" : "ghost") + '" type="button" data-av-fermer>' + (demain ? "🎄 À demain !" : "Fermer") + "</button>" + bouton + "</div></div></div>";
  document.body.appendChild(o); avToastDessus();
  if (depuis && !reduit) { try { const k = o.querySelector(".av-carte"), r = k.getBoundingClientRect();   // la carte grandit depuis la case touchée
    k.style.transformOrigin = Math.round(depuis.left + depuis.width / 2 - r.left) + "px " + Math.round(depuis.top + depuis.height / 2 - r.top) + "px"; k.classList.add("nait"); } catch (e) { } }
  if (c.type === "jeu") { inst = jeuAvent(o.querySelector(".av-jeu"), c.jeu); chargerAvent(8000); }
  else if (c.type === "scene") inst = sceneTraineau(o.querySelector(".av-scene"));
  else if (c.type === "photo") { inst = typeof photoMonter === "function" ? photoMonter(o.querySelector(".ph-zone")) : null; sonAvent("grelots"); }
  else if (c.type === "orientation") { brancherCaseOrientation(o, c); chargerAvent(8000); }
  else if (c.type === "cadeau") { chargerAvent(true); try { if (typeof confettis === "function") confettis("confettis"); else sonAvent("fin"); } catch (e) { } }
  else sonAvent("grelots");
  o.jeu = inst;   // v20.62 : l'état de la partie, lisible par les tests
  const fermer = () => { if (inst) inst.stop(); o.remove(); if (apres) apres(); poserAventEntree(); avToastDessus(); };
  o.addEventListener("click", e => { if (e.target === o) fermer(); });
  o.querySelector(".av-x").addEventListener("click", fermer); o.querySelector("[data-av-fermer]").addEventListener("click", fermer);
  const pd = o.querySelector("[data-av-podium]"); if (pd) pd.addEventListener("click", () => { fermer(); document.querySelectorAll(".av-ov").forEach(x => x.fermer ? x.fermer() : x.remove()); AVENT_APERCU = false;   // v20.62 : rouvre l'annonce du 20 elle-même
    try { const l = etapesJeu().filter(e => annonceEtape(e) === 20261220 && regleVisible(e.id)); if (l.length) ouvrirNouveautes(l); else allerA("trophees"); } catch (e) { } });
  const ec = o.querySelector("[data-av-ecurie]"); if (ec) ec.addEventListener("click", () => { fermer(); document.querySelectorAll(".av-ov").forEach(x => x.fermer ? x.fermer() : x.remove()); AVENT_APERCU = false;
    try { if (typeof equiperMaintenant === "function") equiperMaintenant("plaque", typeof aventDore === "function" && aventDore(moiVrai()) ? "hiverdore" : "hiver26"); else { jxChoisir("bourse"); ETAT.podium = "ecurie"; ECU_SLOT = "plaque"; garder(); allerA("trophees"); rendreTrophees(); } } catch (e) { } });   // v20.70 · la plaque Hiver 2026 déjà essayée
  return o;
}
function joursAvantAnnonce() { if (!aventPeriode()) return aventApercu() ? AVENT.annonce - 13 : 0; return Math.max(0, AVENT.annonce - aventJourDec()); }
/** la scène du 1er : le traîneau et ses rennes traversent le ciel, en boucle (immobile si « réduire les animations ») */
function sceneTraineau(zone) {
  const W = 320, H = 200, dpr = Math.min(2, window.devicePixelRatio || 1);
  zone.innerHTML = '<canvas class="avj-c" width="' + W * dpr + '" height="' + H * dpr + '" aria-hidden="true"></canvas>';
  const ctx = zone.querySelector("canvas").getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const G = { W, H, s: {}, horloge: 0 }; let raf = 0, vivant = true, last = 0; sonAvent("grelots");
  const img = ts => { if (!vivant) return; const dt = last ? Math.min(.05, (ts - last) / 1000) : 0; last = ts; G.horloge += dt;
    try { avFond(G, ctx); const x = reduit ? 170 : ((G.horloge * 70) % (W + 260)) - 130, y = 80 + Math.sin(G.horloge * 2) * 10;
      if (!reduit) for (let i = 0; i < 14; i++) { ctx.fillStyle = "rgba(255,229,150," + (.6 - i * .04) + ")"; ctx.beginPath(); ctx.arc(x - 40 - i * 9, y + 16 + Math.sin(G.horloge * 3 + i) * 3, 2.4 - i * .12, 0, 7); ctx.fill(); }
      avTraineau(ctx, x, y, .9); ctx.strokeStyle = "#D9B27C"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + 28, y); ctx.lineTo(x + 112, y - 4); ctx.stroke();
      [0, 1, 2].forEach(i => avRenne(ctx, x + 52 + i * 30, y - 4 + Math.sin(G.horloge * 6 + i) * 2, .75, { pas: G.horloge * 12 + i, nezBrun: i < 2 }));
      [[30, 182, 1.2], [80, 188, 1], [250, 184, 1.3], [298, 190, .9]].forEach(([a, b, s]) => avSapin(ctx, a, b, s)); avNeige(G, ctx); } catch (e) { vivant = false; }
    if (!reduit) raf = requestAnimationFrame(img); };
  raf = requestAnimationFrame(img);
  return { stop() { vivant = false; cancelAnimationFrame(raf); } };
}
/** la case 24 : la plaque et la traînée, dessinées comme dans l'écurie */
function htmlCadeauAvent() {
  let nom = "Théo"; try { nom = moiVrai() || (D.personnes[0] || {}).nom || nom; } catch (e) { }
  let plaque = "", trainee = "";
  try { plaque = (typeof plaqueEmail === "function" && plaqueEmail("hiver26")) || '<span class="plaque grande pl-hiver26">' + iconePlaque("hiver26") + esc(ITEMS.plaque.hiver26) + "</span>"; } catch (e) { }
  try { trainee = vignetteItem("trainee", "flocons", nom, {}); } catch (e) { }
  let doree = ""; try { if (!aventApercu() && aventDores().includes(nom)) doree = '<div class="av-obj av-doree"><small>🏅 24 cases sur 24, chacune le jour même : la plaque dorée</small>' + ((typeof plaqueEmail === "function" && plaqueEmail("hiverdore")) || '<span class="plaque grande pl-hiverdore">' + iconePlaque("hiverdore") + esc(ITEMS.plaque.hiverdore) + "</span>") + "</div>"; } catch (e) { }
  return '<div class="av-cadeau">' + doree + '<div class="av-obj"><small>Plaque</small>' + plaque + '</div><div class="av-obj"><small>Traînée « Flocons »</small>' + trainee + "</div></div>";
}
/* ---------- Records de Noël partagés (serveur Versus · Avent.js) : jamais bloquant, jamais en simulation ni en aperçu ---------- */
let AVENT_SRV = null, AVENT_SRV_T = 0, AVENT_ENVOI = false;
/* ⚡ v22.14 (Théo, 04/12 : « ça s'affiche au bout d'une seconde ») : la dernière copie des CLASSEMENTS de Noël (scores de la bande, roi, records),
   gardée sur le téléphone, s'affiche tout de suite à l'ouverture, le temps que le serveur réponde. Seulement pour l'affichage :
   la pause, la file d'attente des records, les cases et mes records suivent toujours la vraie réponse du serveur (AVENT_SRV). */
const AVENT_COPIE_CLE = "versus.aventCopie";
let AVENT_COPIE = null;
try { const c = JSON.parse(stock.get(AVENT_COPIE_CLE) || "null"); if (c && c.classements && typeof c.classements === "object") AVENT_COPIE = c; } catch (e) { /* illisible : ignorée */ }
/** ce qui s'AFFICHE : la réponse du serveur, sinon la dernière copie */
function aventVu() {   // relecture jeu-code-donnees : jamais une copie d'avant le gel après le 24/12 (faux roi), jamais si l'Avent a échoué, jamais plus vieille que 12 h
  if (AVENT_SRV) return AVENT_SRV; const c = AVENT_COPIE;
  try { return c && !AVENT_ECHEC && Date.now() - (Number(c.t) || 0) < 12 * 3600e3 && (!aventFige() || c.fige) ? c : null; } catch (e) { return null; }
}
function garderCopieAvent(rep) {
  try { if (simulation() || aventApercu()) return; AVENT_COPIE = { classements: rep.classements || {}, roi: rep.roi, records: rep.records, photoBonus: rep.photoBonus || {}, nouveaux: rep.nouveaux || [], fige: rep.fige === true || aventFige(), t: Date.now() };
    stock.set(AVENT_COPIE_CLE, JSON.stringify(AVENT_COPIE)); } catch (e) { /* plein : tant pis */ }
}
/** v20.62 · un record se met en file pendant le calendrier, sauf en simulation de date ou en aperçu admin (même hors connexion) */
function aventFile() { try { return !simulation() && !aventApercu() && aventPeriode(); } catch (e) { return false; } }
/** 02/12 (Théo) · « sans le serveur, ça sert à rien de jouer » : les jeux de Noël sont en pause jusqu'à la remise à zéro du serveur (V121, réponse « repart »).
 *  Renvoie le message de pause, ou "" si on peut jouer. Jamais en aperçu admin ni en simulation (aventEnLigne faux). Reprend tout seul dès que le serveur est à jour. */
function pauseAvent() {
  try { if (!aventEnLigne() || aventFige()) return "";
    if (AVENT_SRV && AVENT_SRV.repart) return "";
    if (!AVENT_SRV) return "⏳ Connexion au serveur…";   // 🐢 15/12 : le jeu relit lui-même l'état, avec un réessai automatique visible (jeuAvent, attendreServeur)
    return "⏸️ Jeux de Noël en pause : ce soir, tous les scores repartent à zéro, avec le même parcours pour tout le monde. Reviens au signal de Théo !"; } catch (e) { return ""; }
}
/** 🔁 v21.85 : un jeton peut être demandé (même si les données affichées viennent encore de la mémoire du téléphone) */
function avJetonPossible() { try { return !simulation() && !aventApercu() && aventPeriode(); } catch (e) { return false; } }
function aventEnLigne() { try { return SOURCE === "api" && !simulation() && !aventApercu() && aventPeriode(); } catch (e) { return false; } }
function fileAvent() { try { const o = JSON.parse(stock.get("versus.aventFile") || "{}"); return o && typeof o === "object" && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } }
function jourAvNum() { return aventNum(); }
/** les cases ouvertes pas encore confirmées par le serveur (en file sur l'appareil si le réseau manque) */
function fileCases() { try { const l = JSON.parse(stock.get("versus.aventCases") || "[]"); return Array.isArray(l) ? l.filter(n => Number.isInteger(n) && n >= 1 && n <= 24) : []; } catch (e) { return []; } }
function mettreEnFileCase(n) { const l = fileCases(); if (!l.includes(n)) { l.push(n); stock.set("versus.aventCases", JSON.stringify(l)); } envoyerFileAvent(); }
/** « case n ouverte » part au serveur ; il accepte (case du jour) ou refuse (manquée : on l'enlève de l'appareil) ; sans réseau : on garde pour plus tard */
async function envoyerCasesAvent() {
  let n;
  while ((n = fileCases()[0]) !== undefined) {   // la file est relue à chaque tour : une case ouverte pendant l'envoi part aussi
    const rep = await posterAdmin({ action: "aventCase", jour: n });
    if (!rep || !rep.ok || typeof rep.accepte !== "boolean") return false;   // pas de réseau, serveur occupé ou pas encore à jour : plus tard
    stock.set("versus.aventCases", JSON.stringify(fileCases().filter(k => k !== n)));
    if (!rep.accepte) { stock.set("versus.avent", JSON.stringify(aventOuvertes().filter(k => k !== n)));
      const c = document.querySelector('.av-case[data-n="' + n + '"]'); if (c) { if (c.jeu) c.jeu.stop(); c.remove(); }
      try { toast(rep.raison === "manquee" || !rep.message ? msgManquee(n) : rep.message); } catch (e) { } }
    recevoirAvent(rep);
  }
  return true;
}
/* 🔑 v21.71 (chasseur de failles, serveur V127) · JETON DE DÉPART : au toucher de « Jouer », l'appli demande un jeton au serveur (avent op « debut », identifié,
   valable 48 h après la fin de la partie, utilisable une seule fois). Le record part avec ce jeton et la durée de la partie (G.t) : le serveur refuse un score
   impossible pour cette durée et pour le temps réel écoulé depuis le jeton (plafonds de vitesse larges, Avent.js). Sans réseau au départ : pas de jeton,
   le score refusé reste affiché sur l'appareil (« 📱 gardé sur ton téléphone », versus.aventGardes), plus renvoyé, et le record de l'appareil
   repart de celui du serveur : la partie suivante qui bat le serveur part comme record (relecture v21.71). Le serveur sait que l'appli connaît
   les jetons (« jetons: 1 ») : une appli plus ancienne reçoit « pasMieux » au lieu de ce refus. Jamais en aperçu admin ni en simulation (aventEnLigne). */
const AV_DEBUTS = {};   // n° de partie → la demande de jeton en cours (une promesse)
function avPid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
/** la réponse d'une demande de jeton : le jeton, null (serveur qui ne vérifie pas les jetons : rien à joindre) ou undefined (échec) */
function avJetonDe(rep) { return rep && rep.ok ? (typeof rep.jeton === "string" && rep.jeton ? rep.jeton : null) : undefined; }
/** refus pour de bon d'une demande de jeton (inutile de redemander) */
const AV_JETON_NON = ["jeton", "tot", "fini", "saisie", "simulation", "cle", "acces"];
function demanderJetonAvent(id, G, deja) {   // deja = 🔑 v21.86 : la demande déjà partie au toucher de « Jouer » (avant la partie)
  try { if (!G || !G.pid || !JEUX_AVENT[id] || JEUX_AVENT[id].libre) return;
    // 🔁 v21.85 (03/12, Devlin sur iPhone : « départ sans jeton (0 essai raté) ») : « Jouer » touché pendant que l'appli affichait encore ses données
    // en mémoire (ouverture en cours, ou réseau perdu un instant : SOURCE « cache ») : AUCUNE demande n'était faite, ni sur le moment ni après.
    // Désormais, hors simulation et aperçu, c'est traité comme un départ sans réseau : on redemande le jeton en silence, avec le retard (2 h au plus).
    if (!aventEnLigne()) { if (!avJetonPossible()) return; const pid = G.pid, e = avJx(pid, id, G.tj || Date.now()); e.G = G;
      if (G.jeton === undefined) G.jeton = ""; avPatcherJeton(id, pid, ""); avPlanifierJeton(pid); return; }
    const pid = G.pid, e = avJx(pid, id, G.tj || Date.now()); e.G = G;
    const demander = encore => posterAdmin(Object.assign({ action: "avent", op: "debut", jeu: id }, encore ? { retard: Math.round(Math.max(0, Date.now() - e.tj) / 100) / 10 } : {}), 25000);   // 🔑 v21.71 (relecture) : 25 s (le verrou du serveur peut attendre 20 s)
    AV_DEBUTS[pid] = (deja || demander()).then(rep => rep && !rep.ok && rep.erreur === "occupe" ? demander(true) : rep).catch(() => null).then(rep => {   // serveur occupé : un seul réessai
      const j = avJetonDe(rep);   // null = serveur d'avant les jetons (il répond par l'état) : le record part sans
      if (j !== undefined) { if (G.pid === pid && G.jeton === undefined) G.jeton = j; e.ok = true; avPatcherJeton(id, pid, j); return j; }   // partie déjà finie (très courte) : le jeton rejoint son record et ses essais en file
      // 🔁 v21.81 (03/12, Devlin) : la demande a échoué (réseau faible, serveur occupé 2 fois, 25 s dépassées) : on la refait en silence, avec le retard
      if (G.pid === pid && G.jeton === undefined) G.jeton = "";
      avPatcherJeton(id, pid, "");   // 🔁 v21.81 (relecture jeu-code-donnees) : partie très courte déjà finie : son record en file passe « sans jeton » (demande tardive avant l'envoi)
      if (G.fin && G.alerte && G.pid === pid) avAjouterBandeau(G);   // échec arrivé après la fin : bandeau sur l'écran de fin encore affiché
      if (rep && AV_JETON_NON.includes(rep.erreur)) avJetonFini(pid); else { e.ej++; avPlanifierJeton(pid); }
      return ""; }).finally(() => { setTimeout(() => { delete AV_DEBUTS[pid]; }, 0); });
  } catch (e) { /* jamais bloquant */ }
}
/* 🔁 v21.81 (Théo, 03/12 : Devlin a perdu un record de 200 cadeaux faute de réseau au toucher de « Jouer ») · JETON REDEMANDÉ EN SILENCE.
   Si la demande de départ échoue, l'appli la refait pendant la partie et après (5 s, 5 s, 5 s, 10 s… puis chaque minute ; après 15 min toutes les 5 min, tant que l'appli est ouverte ; rouverte, au premier envoi),
   et encore juste avant d'envoyer le record. La demande tardive porte « retard » = secondes écoulées (horloge du téléphone) depuis le toucher de
   « Jouer » : le serveur (V130) note le jeton à son heure d'arrivée − retard, la vérification « temps réel ≥ durée de la partie » reste juste.
   Au-delà de 2 h (comme le serveur, Théo 03/12), plus de demande : le record part sans jeton et sera refusé (gardé sur le téléphone, noté dans 🩺 Santé).
   Un serveur d'avant V130 ignore « retard » (il ne le renvoie pas) : le record attend alors que le temps réel depuis l'arrivée du jeton couvre
   la partie avant de partir (pas de refus « trop rapide »). Jamais en aperçu admin ni en simulation (aventEnLigne). */
const AV_JETON_MAX_S = 2 * 3600, AV_JETON_PAS = [5, 5, 5, 10, 10, 15, 20, 30, 30, 60];   // Théo (03/12) : 2 h de rattrapage ; chaque minute jusqu'à 15 min, puis toutes les 5 min (sobre)
const AV_JETON_ALERTE = "📶 Pas de réseau au départ : on réessaie tout seul pendant 2 h. Sans réseau d'ici là, ce record ne comptera pas.";
const AV_JX = {};   // n° de partie → { id, tj (heure de « Jouer »), ej (essais ratés), ok, fini, p (demande en cours), minu, k, G }
/** le bandeau « pas de réseau au départ », posé juste SOUS le cadre du jeu (jamais dedans : l'écran de fin est déjà plein avec fantômes, vies, gardé) */
function avAjouterBandeau(G) {
  try { const v = G.voile, cadre = v && v.parentElement; if (!v || !v.isConnected || v.hidden || v.dataset.pid !== G.pid || !cadre) return;
    const deja = cadre.nextElementSibling; if (deja && deja.classList.contains("avj-jeton")) { if (deja.dataset.pid === G.pid) return; deja.remove(); }
    const rec = v.querySelector(".avj-rec"); if (rec) rec.textContent = rec.textContent.replace(" Il compte au classement.", "");
    cadre.insertAdjacentHTML("afterend", '<p class="avj-jeton" role="status" data-pid="' + esc(G.pid || "") + '">' + AV_JETON_ALERTE + "</p>"); } catch (e) { }
}
function avRetirerBandeau(v) { try { const b = v && v.parentElement && v.parentElement.nextElementSibling; if (b && b.classList.contains("avj-jeton")) b.remove(); } catch (e) { } }
function avJx(pid, id, tj) { return AV_JX[pid] || (AV_JX[pid] = { id: id, tj: tj, ej: 0, k: 0 }); }
function avJetonRates(pid) { return pid && AV_JX[pid] ? AV_JX[pid].ej : 0; }
/** la partie a encore besoin de son jeton : elle se joue, ou son record attend en file sans jeton */
function avJetonUtile(pid) {
  const e = AV_JX[pid]; if (!e || e.ok || e.fini) return false;
  if (e.G && e.G.pid === pid && !e.G.fin) return true;
  return Object.values(fileAvent()).some(x => x && x.pid === pid && !x.jfin && (x.j === undefined || x.j === ""));
}
function avPlanifierJeton(pid) {
  const e = AV_JX[pid]; if (!e || e.ok || e.fini) return; clearTimeout(e.minu);
  const pas = (Date.now() - e.tj > 15 * 60000 ? 300 : AV_JETON_PAS[Math.min(e.k++, AV_JETON_PAS.length - 1)]) * 1000;
  e.minu = setTimeout(() => { try { if (!avJetonUtile(pid)) return; avJetonTardif(e.id, pid, e.tj).then(r => { if (r === "reseau") avPlanifierJeton(pid); }); } catch (x) { } }, pas);
}
/** une demande tardive (avec « retard ») : "ok", "reseau" (à refaire plus tard) ou "fini" (plus la peine) ; une seule à la fois par partie */
function avJetonTardif(id, pid, tj) {
  const e = avJx(pid, id, tj); if (e.ok) return Promise.resolve("ok"); if (e.fini) return Promise.resolve("fini"); if (e.p) return e.p;
  const age = (Date.now() - e.tj) / 1000;
  if (!(age >= 0) || age > AV_JETON_MAX_S) { avJetonFini(pid); return Promise.resolve("fini"); }
  e.p = posterAdmin({ action: "avent", op: "debut", jeu: id, retard: Math.round(age * 10) / 10 }, 25000).catch(() => null).then(rep => {
    const j = avJetonDe(rep);
    if (j === undefined) { if (rep && AV_JETON_NON.includes(rep.erreur)) { avJetonFini(pid); return "fini"; } e.ej++; avNoterRates(pid, e.ej); return "reseau"; }
    avJetonRecu(id, pid, j, j && rep.retard === undefined ? { jt: Date.now(), jsr: 1 } : null); return "ok";
  }).finally(() => { e.p = null; });
  return e.p;
}
/** le jeton est enfin là : il rejoint la partie (si elle se joue encore) et son record en file, qui part aussitôt ; le bandeau de fin se rassure */
function avJetonRecu(id, pid, j, plus) {
  const e = AV_JX[pid]; if (e) { e.ok = true; clearTimeout(e.minu); if (e.G && e.G.pid === pid && !e.G.jeton) { e.G.jeton = j; if (plus) Object.assign(e.G, plus); } }
  avPatcherJeton(id, pid, j, plus);
  try { document.querySelectorAll(".avj-jeton").forEach(b => { if (b.dataset.pid === pid) { b.textContent = "✅ Réseau retrouvé : ton record est envoyé."; b.classList.add("ok"); } }); } catch (x) { }
  if (Object.values(fileAvent()).some(x => x && x.pid === pid)) setTimeout(envoyerFileAvent, 0);
}
/** plus de demande possible (plus de 2 h, ou refus du serveur) : le record en file partira sans jeton */
function avJetonFini(pid) {
  const e = AV_JX[pid]; if (e) { e.fini = true; clearTimeout(e.minu); }
  try { const f = fileAvent(); let m = false; Object.values(f).forEach(x => { if (x && x.pid === pid && !x.jfin && !(typeof x.j === "string" && x.j)) { x.jfin = 1; m = true; } }); if (m) stock.set("versus.aventFile", JSON.stringify(f)); } catch (x) { }
}
function avNoterRates(pid, n) {
  try { const f = fileAvent(); let m = false; Object.values(f).forEach(x => { if (x && x.pid === pid) { x.ej = n; m = true; } }); if (m) stock.set("versus.aventFile", JSON.stringify(f)); } catch (x) { }
}
function avPatcherJeton(id, pid, j, plus) {   // 🔁 v21.81 : aussi une entrée partie sans jeton ("") ; plus = { jt, jsr } (jeton tardif d'un serveur d'avant V130)
  const sans = x => x && x.pid === pid && (x.j === undefined || x.j === "");
  try { const f = fileAvent(); if (sans(f[id])) { f[id].j = j; delete f[id].jfin; if (plus) Object.assign(f[id], plus); stock.set("versus.aventFile", JSON.stringify(f)); }
    const e = fileEssaisAvent(); if (sans(e[id])) { e[id].j = j; stock.set("versus.aventEssais", JSON.stringify(e)); } } catch (er) { }
}
/** 🔁 v21.81 (Théo, 03/12) · un score refusé pour de bon : noté dans 🩺 Santé de l'appli (mouchard, type « refus ») avec le jeu, le score de jeu,
 *  la durée de la partie, le code et le message du serveur, et s'il manquait le jeton, combien d'essais de jeton ont échoué. Jamais un montant. */
function avSignalerRefus(jeu, x, rep) {
  try { if (!window.Mouchard || !x || !rep) return;
    const sans = !(typeof x.j === "string" && x.j) && x.j !== null, ej = Math.max(Math.floor(+x.ej) || 0, avJetonRates(x.pid));
    const d = jeu + " · score " + x.s + (typeof x.d === "number" ? " · partie " + Math.round(x.d) + " s" : "") + " · refus « " + rep.erreur + " » : " + String(rep.message || "").slice(0, 200) +
      (sans ? " · départ sans jeton (" + (x.pid ? ej + " essai" + (ej > 1 ? "s" : "") + " raté" + (ej > 1 ? "s" : "") : "score sans partie") + (x.jfin ? ", plus de 2 h" : "") + ")" : "");
    Mouchard.signaler("refus", d, "avent · " + jeu, "refus|" + jeu + "|" + x.s + "|" + rep.erreur);
  } catch (e) { /* jamais bloquant */ }
}
/** les champs « preuve » d'une entrée de file, pour l'envoi : jeton (s'il y en a un) et durée */
function avPreuveEnvoi(env, x) { if (typeof x.j === "string" && x.j) env.jeton = x.j; if (typeof x.d === "number" && isFinite(x.d)) env.duree = x.d; return env; }
/** une entrée de file dont le jeton est encore demandé (partie toute courte) : on attend la réponse (25 s au plus, 50 s avec le réessai) */
async function avAttendreJeton(x) { const pr = x && x.pid && x.j === undefined ? AV_DEBUTS[x.pid] : null; if (pr) try { await pr; } catch (e) { } }
/** 📱 v21.71 (relecture) · les scores que le serveur a refusés pour de bon (sans jeton, trop rapide, hors limites, case manquée) : jamais effacés sans
 *  rester affichés. Le meilleur par jeu est gardé (versus.aventGardes), montré « gardé sur ton téléphone, pas compté » tant qu'il bat le record ;
 *  le record de l'appareil repart de celui du serveur, pour que la partie suivante qui bat le serveur parte comme record. */
function aventGardes() { try { const o = JSON.parse(stock.get("versus.aventGardes") || "{}"); return o && typeof o === "object" && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } }
function avRefusGarde(jeu, s) {
  try { const J = JEUX_AVENT[jeu]; if (!J || typeof s !== "number" || !isFinite(s)) return;
    const G = aventGardes(); if (G[jeu] === undefined || (J.bas ? s < G[jeu] : s > G[jeu])) { G[jeu] = s; stock.set("versus.aventGardes", JSON.stringify(G)); }
    const R = recordsAvent(); if (R[jeu] !== s) return;
    const v = AVENT_SRV && AVENT_SRV.mes ? Number(AVENT_SRV.mes[jeu]) : NaN;
    if (AVENT_SRV && AVENT_SRV.mes && AVENT_SRV.mes[jeu] !== undefined && isFinite(v)) R[jeu] = v; else delete R[jeu];   // le record du serveur (ou aucun) : la prochaine vraie partie qui le bat part
    stock.set("versus.aventRecords", JSON.stringify(R)); } catch (e) { /* jamais bloquant */ }
}
/** « · 📱 Gardé sur ton téléphone (pas compté) : X », si ce score refusé bat le record affiché */
function avGardeTexte(jeu, rec, fmt) {
  const J = JEUX_AVENT[jeu], g = aventGardes()[jeu]; if (!J || J.libre || g === undefined) return "";
  if (rec !== undefined && !(J.bas ? g < rec : g > rec)) return "";
  return (rec !== undefined ? " · " : "") + "📱 Gardé sur ton téléphone (pas compté) : " + fmt(g);
}
/** un record à envoyer : gardé en file (le meilleur seulement), puis envoyé dès que possible */
function mettreEnFileAvent(id, score, tr, preuve) {   // 👻 tr : le tracé du record (luge, cadeaux), envoyé avec lui   // 🔑 v21.71 preuve : { pid, j (jeton), d (durée) }
  const J = JEUX_AVENT[id]; if (!J || J.libre || !scoreValide(id, score) || !aventFile() || aventFige()) return;   // Avent 26/11 : plus rien ne part après le 24/12 à 23 h 59   // v20.62 : en file même hors connexion ; la connexion se teste à l'envoi
  const f = fileAvent(), d = f[id], ancien = d && J.vies && !d.vies; if (d && !ancien && !(J.bas ? score < d.s : score > d.s)) return;   // 02/12 : un record de l'ancienne version (chronométrée) en file ne bloque pas un score à vies
  f[id] = { s: score, apres: d && !ancien ? d.apres || 0 : 0, app: appareilJeu() }; if (J.vies) f[id].vies = 1; if ((J.fantX || J.preuveTrace) && typeof tr === "string" && tr) f[id].tr = tr;
  if (preuve && typeof preuve === "object") { if (preuve.pid) f[id].pid = preuve.pid; if (preuve.j !== undefined) f[id].j = preuve.j; if (typeof preuve.d === "number") f[id].d = preuve.d;
    for (const k of ["tj", "ej", "jt", "jsr"]) if (typeof preuve[k] === "number" && preuve[k]) f[id][k] = preuve[k]; }   // 🔁 v21.81
  stock.set("versus.aventFile", JSON.stringify(f)); envoyerFileAvent();
}
/** ✋ (Théo, 02/12) les parties pas encore comptées par le serveur, jeu par jeu : { jeu: { n: nombre de parties, s: score de la dernière } }.
 *  Même file d'attente que les records (hors connexion compris) : elles partent avec le record du jeu s'il y en a un en file, sinon seules
 *  (op « score » avec le score de la dernière partie : le serveur répond « pasMieux », n'écrit rien dans la feuille et compte seulement les essais).
 *  Jamais en aperçu admin ni en simulation de date (aventFile) ; jamais après le 24/12 à 23 h 59. Un essai ne bloque jamais un record.
 *  ⏱️ v21.82 (Théo, 03/12) · tps = les secondes de jeu de ces parties (G.t : temps de partie, pauses exclues), au dixième, et nt = combien de ces
 *  n parties sont chronométrées (une file d'avant v21.82 n'en a pas : ses parties partent sans temps, le serveur les estime) : elles partent avec
 *  les essais (champ « temps », serveur V131) et sont retirées avec eux (envoyées et comptées, ou refusées pour de bon) : jamais deux fois, jamais perdues. */
function fileEssaisAvent() { try { const o = JSON.parse(stock.get("versus.aventEssais") || "{}"); return o && typeof o === "object" && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } }
function compterEssaiAvent(id, score, preuve) {
  try { if (!aventFile() || aventFige() || !JEUX_AVENT[id] || JEUX_AVENT[id].libre || !scoreValide(id, score)) return;
    const f = fileEssaisAvent(), x = f[id] && typeof f[id] === "object" ? f[id] : { n: 0 }; x.n = Math.min(9999, (Math.floor(+x.n) || 0) + 1); x.s = score; f[id] = x;
    { const d = preuve && typeof preuve.d === "number" && isFinite(preuve.d) && preuve.d > 0 ? Math.min(preuve.d, AV_TEMPS_PARTIE_S) : 0; x.tps = Math.round(((+x.tps > 0 ? +x.tps : 0) + d) * 10) / 10; if (d > 0) x.nt = Math.min(x.n, (Math.floor(+x.nt) || 0) + 1); }   // relecture : une partie de 0 s n'est pas chronométrée   // ⏱️ v21.82 : la durée de cette partie
    delete x.pid; delete x.j; delete x.d; if (preuve && typeof preuve === "object") { if (preuve.pid) x.pid = preuve.pid; if (preuve.j !== undefined) x.j = preuve.j; if (typeof preuve.d === "number") x.d = preuve.d; }   // 🔑 v21.71 : la preuve de la dernière partie
    stock.set("versus.aventEssais", JSON.stringify(f)); setTimeout(envoyerFileAvent, 0); } catch (e) { /* jamais bloquant */ }
}
/** n parties envoyées et comptées : on les retire de la file (celles jouées pendant l'envoi restent) */
function retirerEssaisAvent(id, n, t) { try { const f = fileEssaisAvent(); if (!f[id]) return; f[id].n = (Math.floor(+f[id].n) || 0) - n;
  if (t && typeof t === "object") { if (+f[id].tps > 0) f[id].tps = Math.max(0, Math.round((+f[id].tps - (+t.t > 0 ? +t.t : 0)) * 10) / 10); if (+f[id].nt > 0) f[id].nt = Math.max(0, Math.floor(+f[id].nt) - (Math.floor(+t.nt) || 0)); }   // ⏱️ v21.82 : le temps envoyé part avec ses essais (celui des parties jouées pendant l'envoi reste)
  if (f[id].n <= 0) delete f[id]; stock.set("versus.aventEssais", JSON.stringify(f)); } catch (e) { } }
/** ⏱️ v21.82 · une partie compte au plus 15 min de jeu (comme le serveur V131) */
const AV_TEMPS_PARTIE_S = 900;
/** les secondes de jeu qui attendent d'être envoyées pour ce jeu */
function avTempsFile(jeu) { const x = fileEssaisAvent()[jeu], t = x ? +x.tps : 0, nt = x ? Math.min(Math.floor(+x.nt) || 0, Math.floor(+x.n) || 0) : 0;
  return nt > 0 ? { t: t > 0 && isFinite(t) ? Math.round(t * 10) / 10 : 0, nt } : null; }
/** l'envoi porte « temps » et « essaisT » (parties chronométrées), seulement s'il y en a */
function avTempsEnvoi(env, tp) { if (tp) { env.temps = tp.t; env.essaisT = Math.min(tp.nt, env.essais || 1); } return env; }
/** ⏱️ v21.82 (Théo, 03/12) · le temps de jeu de l'Avent, pour les tuiles de stats (calcul pur, rien d'affiché ici). En secondes, au dixième.
 *  Total = MESURÉ (AVENT_SRV.temps, + mes parties qui attendent le réseau) + ESTIMÉ (AVENT_SRV.tempsEstime : parties jouées avant la mesure ou depuis
 *  une appli d'avant, × durée moyenne du jeu ; serveur V131), pour que tout le monde parte sur la même base ; « estime » = la part estimée (« ≈ », « dont ~… »).
 *  { moi: { total, estime, parJeu: { jeu: total }, parJeuEstime: { jeu: estimé } }, bande: total de tous, bandeEstime,
 *    acharne: { nom, total, estime } | null (le plus de temps ; à égalité, l'ordre alphabétique), depuis: ms du début de la mesure | null (pour info) } */
function tempsJeuAvent(srv, file, moi) {
  const S = srv !== undefined ? srv : AVENT_SRV, F = file || fileEssaisAvent(), obj = o => o && typeof o === "object" && !Array.isArray(o) ? o : {};
  if (moi === undefined) { moi = ""; try { moi = moiVrai() || ""; } catch (e) { } }
  const tot = {}, est = {}, parJeu = {}, parJeuEstime = {}, jeux = {}, r1 = v => Math.round(v * 10) / 10, ok = v => { v = Number(v); return isFinite(v) && v > 0 ? v : 0; };
  const ajouter = (jeu, nom, v, estime) => { if (!v) return; tot[nom] = (tot[nom] || 0) + v; if (estime) est[nom] = (est[nom] || 0) + v; const o = jeux[jeu] = jeux[jeu] || {}; o[nom] = (o[nom] || 0) + v;
    if (nom === moi) { parJeu[jeu] = (parJeu[jeu] || 0) + v; if (estime) parJeuEstime[jeu] = (parJeuEstime[jeu] || 0) + v; } };
  [[obj(S && S.temps), false], [obj(S && S.tempsEstime), true]].forEach(([T, e]) => Object.keys(T).forEach(jeu => { if (!JEUX_AVENT[jeu]) return; const J = obj(T[jeu]); Object.keys(J).forEach(nom => ajouter(jeu, nom, ok(J[nom]), e)); }));
  if (moi) Object.keys(F).forEach(jeu => { if (JEUX_AVENT[jeu] && F[jeu]) ajouter(jeu, moi, ok(F[jeu].tps), false); });
  [parJeu, parJeuEstime].forEach(o => Object.keys(o).forEach(j => { o[j] = r1(o[j]); }));
  let acharne = null; Object.keys(tot).sort().forEach(n => { if (!acharne || r1(tot[n]) > acharne.total) acharne = { nom: n, total: r1(tot[n]), estime: r1(est[n] || 0) }; });
  const somme = o => r1(Object.keys(o).reduce((t, n) => t + o[n], 0)), d = S && Number(S.tempsDepuis);
  const tous = {}; Object.keys(tot).forEach(n => { tous[n] = r1(tot[n]); }); Object.keys(jeux).forEach(j => Object.keys(jeux[j]).forEach(n => { jeux[j][n] = r1(jeux[j][n]); }));
  return { moi: { total: r1(moi ? tot[moi] || 0 : 0), estime: r1(moi ? est[moi] || 0 : 0), parJeu, parJeuEstime }, bande: somme(tot), bandeEstime: somme(est), acharne, depuis: d > 0 ? d : null,
    tous, jeux };   // 🔁⏱️ (Théo, 06/12) le temps de chacun (tous : { nom: s }) et jeu par jeu (jeux : { jeu: { nom: s } }), pour le classement des jeux
}
/** mes essais d'un jeu : ceux du serveur + ceux qui attendent sur l'appareil */
function mesEssaisAvent(jeu) { const S = AVENT_SRV, s = S && S.mesEssais && Number(S.mesEssais[jeu]) || 0, f = fileEssaisAvent()[jeu]; return s + (f ? Math.floor(+f.n) || 0 : 0); }
/** la file part au serveur ; « deja » (un record vient d'être écrit pour ce jeu, moins d'une minute avant) = on réessaie la minute d'après ; sans réseau = plus tard, en silence */
let AVENT_RELANCE = false, AVENT_MINUTE = 0;
function relancerAventDans(ms) { if (AVENT_MINUTE) return; AVENT_MINUTE = setTimeout(() => { AVENT_MINUTE = 0; envoyerFileAvent(); }, ms); }
async function envoyerFileAvent() {
  if (!aventEnLigne()) return;
  if (AVENT_ENVOI) { AVENT_RELANCE = true; return; }   // un envoi tourne déjà : on repartira juste après lui (rien ne se perd)
  AVENT_ENVOI = true; AVENT_RELANCE = false;
  try {
    await envoyerCasesAvent();
    const attente = fileCases();
    for (const jeu of Object.keys(fileAvent())) {
      const x = fileAvent()[jeu]; if (!x) continue;
      if (x.apres && Date.now() < x.apres) { relancerAventDans(x.apres - Date.now() + 200); continue; }   // le serveur a demandé d'attendre la minute d'après
      { const cj = Object.keys(CASES_AVENT).find(k => CASES_AVENT[k].jeu === jeu); if (cj && attente.includes(+cj)) continue; }   // sa case attend encore le serveur
      if (x.pid && x.j === undefined && AV_DEBUTS[x.pid]) { await avAttendreJeton(x); AVENT_RELANCE = true; continue; }   // 🔑 son jeton est en route : on le reprend juste après (AVENT_RELANCE)
      if (x.pid && x.j === undefined && x.tj && !x.jfin) { x.j = ""; avPatcherJeton(jeu, x.pid, ""); }   // 🔁 v21.85 : partie lancée sans aucune demande de jeton (appli encore sur sa mémoire au départ) : on la redemande aussi
      if (x.pid && x.j === "" && x.tj && !x.jfin) { const r = await avJetonTardif(jeu, x.pid, x.tj); if (r === "reseau") { avPlanifierJeton(x.pid); break; } AVENT_RELANCE = true; continue; }   // 🔁 v21.81 : pas de jeton au départ : on le redemande (avec le retard) avant d'envoyer ; pas de réseau = plus tard
      if (x.jsr && x.jt) { const J = JEUX_AVENT[jeu], t = x.jt + Math.max(+x.d || 0, J && J.bas ? +x.s || 0 : 0) * 1000 + 3000; if (Date.now() < t) { relancerAventDans(t - Date.now() + 200); continue; } }   // 🔁 v21.81 : jeton tardif d'un serveur d'avant V130 (retard ignoré) : on attend que le temps réel couvre la partie
      const env = avPreuveEnvoi({ action: "avent", op: "score", jeu, score: x.s, app: x.app || appareilJeu(), repart: aventRepart(), jetons: 1 }, x); if (x.vies) env.vies = 1;
      if (typeof x.tr === "string" && x.tr && JEUX_AVENT[jeu] && (JEUX_AVENT[jeu].fantX || JEUX_AVENT[jeu].preuveTrace)) env.trace = x.tr;   // 👻 V124 : le tracé part avec le record
      const ess = Math.floor(+((fileEssaisAvent()[jeu] || {}).n)) || 0, tps = ess > 0 ? avTempsFile(jeu) : null; if (ess > 0) env.essais = ess; avTempsEnvoi(env, tps);   // ⏱️ v21.82 : et leur temps de jeu   // ✋ les parties de ce jeu partent avec son record   // 02/12 : « vies: 1 » = score fait avec les 3 vies (le serveur refuse les scores chronométrés d'une ancienne version)
      const rep = await posterAdmin(env);
      const f = fileAvent(), y = f[jeu];
      if (rep && rep.ok) { if (y && y.s === x.s) delete f[jeu]; if (ess) retirerEssaisAvent(jeu, ess, tps); recevoirAvent(rep); }
      else if (rep && rep.erreur === "saisie" && /impossible/i.test(rep.message || "")) { if (y) y.apres = Date.now() + 20 * 60000; relancerAventDans(20 * 60000 + 500); }   // 02/12 (Théo) : un serveur pas encore à jour refuse un vrai score à 3 vies (ancien plafond) : il reste en file, chez soi, et repart toutes les 20 min jusqu'à la mise à jour du serveur
      else if (rep && rep.erreur === "saisie" && /pour le temps écoulé/.test(rep.message || "") && y && y.s === x.s && (y.te || 0) < 4) {   // ⏱️ v24.31 (Nicolas, 23/12) : la demande de départ est arrivée tard au serveur : le départ n'est pas perdu, on renvoie un peu plus tard (30 s, 4 fois au plus) au lieu d'abandonner un vrai record
        y.te = (y.te || 0) + 1; y.apres = Date.now() + 30000; relancerAventDans(30500); }
      else if (rep && ["saisie", "fini", "tot", "refus", "manquee"].includes(rep.erreur)) { if (y && y.s === x.s) delete f[jeu]; avSignalerRefus(jeu, x, rep);   // 🔁 v21.81 : noté dans 🩺 Santé
        if (rep.erreur === "saisie" || rep.erreur === "manquee") {   // Avent 26/11 : un record d'une case que le serveur n'a pas comptée ne reste pas affiché chez soi
        avRefusGarde(jeu, x.s);   // v21.71 (relecture) : jamais effacé sans rester affiché (« gardé sur ton téléphone »)
        if (rep.erreur === "manquee") { const cj = +Object.keys(CASES_AVENT).find(k => CASES_AVENT[k].jeu === jeu); if (cj && aventOuvertes().includes(cj)) { stock.set("versus.avent", JSON.stringify(aventOuvertes().filter(k => k !== cj))); majVuesAvent(); } } } }   // Avent 26/11 : le serveur n'a pas compté sa case : elle se referme aussitôt   // v20.62 : un score refusé ne reste pas comme record (il bloquerait les suivants)
      else if (rep && rep.erreur === "repart") { relireRepartAvent(); break; }   // V121 : remise à zéro pas encore connue ici : l'état du serveur la donne (et vide la file d'avant)
      else if (rep && rep.erreur === "jeton") { if (y && y.s === x.s) delete f[jeu]; avRefusGarde(jeu, x.s); avSignalerRefus(jeu, x, rep); }   // 🔑 V127 : jeton absent, périmé ou déjà servi : il ne passera jamais. Gardé affiché sur l'appareil, plus renvoyé ; le record de l'appareil repart de celui du serveur (il ne bloque pas les suivants)
      else if (rep && rep.erreur === "deja") { if (y) y.apres = Date.now() + 61000; relancerAventDans(61500); }
      else break;   // pas de réseau ou serveur occupé : on garde tout pour plus tard
      stock.set("versus.aventFile", JSON.stringify(f));
    }
    await envoyerEssaisAvent(attente);
    majClassementsAvent();
  } catch (e) { /* jamais bloquant */ } finally { AVENT_ENVOI = false; if (AVENT_RELANCE) { AVENT_RELANCE = false; setTimeout(envoyerFileAvent, 0); } }
}
/** ✋ les parties sans record : envoyées seules, après les records (un jeu dont le record attend encore ne part pas : ses parties partiront avec lui) */
async function envoyerEssaisAvent(attente) {
  for (const jeu of Object.keys(fileEssaisAvent())) {
    const x = fileEssaisAvent()[jeu], J = JEUX_AVENT[jeu]; if (!x) continue;
    const n = Math.floor(+x.n) || 0; if (!J || n <= 0 || !scoreValide(jeu, x.s)) { retirerEssaisAvent(jeu, 1e9); continue; }
    if (fileAvent()[jeu]) continue;   // son record attend encore (« deja » ou réseau) : les essais partiront avec lui
    { const cj = Object.keys(CASES_AVENT).find(k => CASES_AVENT[k].jeu === jeu); if (cj && (attente || []).includes(+cj)) continue; }   // sa case attend encore le serveur
    const env = avPreuveEnvoi({ action: "avent", op: "score", jeu, score: x.s, essais: n, essaisSeuls: 1, app: appareilJeu(), repart: aventRepart(), jetons: 1 }, x); if (J.vies) env.vies = 1;
    const tps = avTempsFile(jeu); avTempsEnvoi(env, tps);   // ⏱️ v21.82 : le temps de jeu de ces parties   // 🔑 V127 : essaisSeuls = jamais un record, seulement le compteur
    const rep = await posterAdmin(env);
    if (rep && rep.ok) { retirerEssaisAvent(jeu, n, tps); recevoirAvent(rep); }
    else if (rep && rep.erreur === "repart") { relireRepartAvent(); break; }   // V121
    else if (rep && ["saisie", "fini", "tot", "refus", "manquee", "jeton"].includes(rep.erreur)) retirerEssaisAvent(jeu, 1e9);   // refusé pour de bon : on n'insiste pas
    else break;   // pas de réseau : plus tard
  }
}
/* à la reprise de l'appli (retour au premier plan, réseau revenu) : la file repart, l'état du serveur est relu */
try { document.addEventListener("visibilitychange", () => { if (!document.hidden) { chargerAvent(); envoyerFileAvent(); } });
  window.addEventListener("online", () => { chargerAvent(true); envoyerFileAvent(); }); } catch (e) { /* rien */ }
/** l'état du serveur : mes records (fusionnés avec ceux de l'appareil) et, dès le 24/12, ceux de la bande */
/** V121 (Théo, 02/12) · « tous les scores à 0, on repart sur de bonnes bases » : le serveur envoie l'heure de sa remise à zéro (« repart ») ;
 *  à la première réception d'une nouvelle valeur, l'appli oublie ses records, sa file d'envoi et ses essais d'avant (les cases ouvertes restent). */
function aventRepart() { return Number(stock.get("versus.aventRepart")) || 0; }
let AVENT_REPART_T = 0, AVENT_ECHEC = false;   // AVENT_ECHEC : la dernière lecture de l'état du serveur a échoué (réseau)
/** un score refusé « repart » : l'état du serveur est relu tout de suite (au plus une fois toutes les 30 s), il donne la remise à zéro et vide la file d'avant */
try { if (aventRepart() > 0) distribuerLutin(aventRepart()); } catch (e) { /* 🧝 v21.61 : remise à zéro déjà reçue avant cette version = Lutin déjà gagné */ }
function relireRepartAvent() {
  if (Date.now() - AVENT_REPART_T < 30000) return; AVENT_REPART_T = Date.now();
  setTimeout(async () => { try { const avant = aventRepart(); recevoirAvent(await posterAdmin({ action: "avent", op: "etat" })); if (aventRepart() !== avant) envoyerFileAvent(); } catch (e) { /* plus tard */ } }, 0);
}
function oublierAvantRepart(rp) {
  try { rp = Number(rp); if (!(rp > 0) || rp === aventRepart()) return;
    stock.set("versus.aventRecords", "{}"); stock.set("versus.aventFile", "{}"); stock.set("versus.aventEssais", "{}"); stock.set("versus.aventGardes", "{}"); stock.set("versus.aventRepart", String(rp));
    stock.set("versus.aventFantomes", "{}"); AV_FANT_SRV = {}; AV_FANT_T = {};   // 👻 v21.64 : les fantômes d'avant aussi
    if (AVENT_SRV) AVENT_SRV.mesEssais = {}; } catch (e) { /* jamais bloquant */ }
}
function recevoirAvent(rep) {
  if (!rep || !rep.ok) return;
  if (rep.repart && typeof distribuerLutin === "function") distribuerLutin(rep.repart);   // 🧝 v21.61 : le badge offert à tous (une fois pour toutes)
  if (rep.repart) oublierAvantRepart(rep.repart);   // V121 : avant tout le reste (les records reçus ensuite sont ceux d'après la remise à zéro)
  try { if (typeof rep.maintenant === "number" && isFinite(rep.maintenant) && !simulation()) { AVENT_DECAL = rep.maintenant - Date.now(); stock.set("versus.aventDecal", String(Math.round(AVENT_DECAL))); } } catch (e) { }   // l'heure du serveur fait foi
  if (Array.isArray(rep.dores)) garderDoresAvent(rep.dores, rep.doresFinal);
  if (rep.gagnants && typeof rep.gagnants === "object") garderRoiAvent(rep.gagnants);   // 🎅 le roi des jeux de Noël et les ⭐, attribués par le serveur le 25/12 à 0 h
  if (rep.gagnants && typeof annoncerRoiNoel === "function") setTimeout(annoncerRoiNoel, 700);   // 👑 (Théo, 16/12/2026) la cérémonie du Roi de Noël, une fois (js/43-roi-noel.js)
  if (!rep.ouvert) { majVuesAvent(); return; }
  AVENT_SRV = rep; AVENT_SRV_T = Date.now(); garderCopieAvent(rep);
  if (Array.isArray(rep.cases)) {   // les cases ouvertes : celles du serveur (+ celles qui attendent de lui être envoyées), jamais deux vérités
    const l = [...new Set(rep.cases.filter(n => Number.isInteger(n) && n >= 1 && n <= 24).concat(fileCases()))].sort((a, b) => a - b);
    if (l.join() !== aventOuvertes().slice().sort((a, b) => a - b).join()) stock.set("versus.avent", JSON.stringify(l));
  }
  try { const R = recordsAvent(); let ch = false;
    Object.keys(rep.mes || {}).forEach(jeu => { const J = JEUX_AVENT[jeu], v = Number(rep.mes[jeu]); if (!J || !isFinite(v)) return; if (R[jeu] === undefined || (J.bas ? v < R[jeu] : v > R[jeu])) { R[jeu] = v; ch = true; }
      // v24.19 (Théo, 21/12/2026 : score de la guirlande corrigé à la main dans le Sheet) : le serveur fait foi. Si mon téléphone garde un record différent (plus haut) et que rien n'attend l'envoi, il s'aligne ;
      // pas pour les jeux de manches ni l'enquête (leur score est recalculé à la lecture), pas en aperçu
      else if (v !== R[jeu] && !J.manches && jeu !== "enquete" && !fileAvent()[jeu] && !aventApercu()) { R[jeu] = v; ch = true; } });
    if (ch) stock.set("versus.aventRecords", JSON.stringify(R)); } catch (e) { }
  const z = document.querySelector(".av-case .av-records"); if (z) z.innerHTML = htmlRecordsAvent();
  majClassementsAvent();
  const cd = document.querySelector(".av-case .av-cadeau"); if (cd) cd.outerHTML = htmlCadeauAvent();   // 🏅 la plaque dorée dès que le serveur a compté la 24e case
  majVuesAvent();
}
/** après une réponse du serveur : le calendrier (s'il est ouvert) et l'entrée du Classement se redessinent ; une case devenue interdite se ferme */
function majVuesAvent() {
  try { document.querySelectorAll(".av-case[data-n]").forEach(c => { if (!caseOuvrable(+c.dataset.n)) { if (c.jeu) c.jeu.stop(); c.remove(); } });
    const o = document.querySelector(".av-ov"); if (o && o.redessiner && !o.querySelector(".av-c.ouvre")) o.redessiner(); poserAventEntree(); } catch (e) { }
}
/* ---------- 🏅 plaque « Hiver 2026 » dorée : la liste du serveur (les pilotes à 24/24), gardée sur l'appareil pour toujours une fois définitive ---------- */
let AVENT_DORES_T = 0;
function aventDores() {
  if (aventNum() < 20261224) return [];   // rien avant le 24/12 (heure du serveur dès qu'il a répondu)
  const S = AVENT_SRV && Array.isArray(AVENT_SRV.dores) ? AVENT_SRV.dores : null; if (S) return S.filter(x => typeof x === "string");
  try { const o = JSON.parse(stock.get("versus.aventDores") || "null"); return o && Array.isArray(o.l) ? o.l.filter(x => typeof x === "string") : []; } catch (e) { return []; }
}
function garderDoresAvent(l, fin) {
  if (simulation() || aventApercu()) return; const a = stock.get("versus.aventDores"), n = JSON.stringify({ l: l.filter(x => typeof x === "string"), fin: !!fin });
  if (a !== n) { stock.set("versus.aventDores", n); try { if (typeof MEMO_SAISON !== "undefined") MEMO_SAISON = { d: null, m: {} }; } catch (e) { } }
}
/** une fois par ouverture de l'appli, à partir du 24/12/2026 et tant que la liste n'est pas définitive */
async function chargerDoresAvent() {
  try { if (AVENT_DORES_T || SOURCE !== "api" || simulation() || aventApercu() || aventPeriode() || aventNum() < 20261224) return;
    const o = JSON.parse(stock.get("versus.aventDores") || "null"), g = JSON.parse(stock.get("versus.aventRoi") || "null"); if (o && o.fin && g) return;   // Avent 26/11 : et le roi de Noël
    AVENT_DORES_T = Date.now(); recevoirAvent(await depuisDemarrage("avent", () => posterAdmin({ action: "avent", op: "etat" }))); } catch (e) { }
}
/** 🐢 15/12 · une lecture de l'état pour un jeu qui attend le serveur : celle déjà en route s'il y en a une (jamais deux questions en même temps) */
let AVENT_LECTURE = null;
function essaiAvent() { return AVENT_LECTURE || chargerAvent(true); }
function chargerAvent(force) {   // force : true = tout de suite ; un nombre = pas plus souvent que ce délai (ms) ; rien = une fois par minute
  const min = force === true ? 0 : typeof force === "number" ? force : 60000;
  if (!aventEnLigne() || Date.now() - AVENT_SRV_T < min) return Promise.resolve();
  AVENT_SRV_T = Date.now();
  const l = lireAvent(); AVENT_LECTURE = l; const fin = () => { if (AVENT_LECTURE === l) AVENT_LECTURE = null; }; l.then(fin, fin); return l;
}
async function lireAvent() {
  try { const rep = await depuisDemarrage("avent", () => posterAdmin({ action: "avent", op: "etat" })); AVENT_ECHEC = !(rep && rep.ok); recevoirAvent(rep); } catch (e) { AVENT_ECHEC = true; /* hors ligne : les jeux marchent quand même */ }
  majClassementsAvent(); envoyerFileAvent();
}
/** case 24 : « 🎁 Les cadeaux du traîneau : Clément 42 » pour chaque jeu, et le roi des jeux de Noël (pour rire, aucun point) */
function htmlRecordsAvent() {
  const S = aventVu(); if (!S || !Array.isArray(S.records) || !S.records.length) return "";
  const L = S.records.filter(r => JEUX_AVENT[r.jeu]).map(r => { const J = JEUX_AVENT[r.jeu], f = avFmt(J, Number(r.score));
    return "<li><span>" + J.ico + " " + esc(J.nom) + "</span><b>" + esc([r.nom].concat(r.ex || []).join(" et ")) + " · " + esc(f) + "</b></li>"; }).join("");
  const fige = aventFige() || S.fige === true, pts = true, R0 = courseRoiAvent().filter(x => x.jeux), R = R0.length ? R0 : Array.isArray(S.roi) ? S.roi.filter(x => x && typeof x.nom === "string") : [], or = x => (typeof x.pts === "number" ? " · " + x.pts + " pts" : "") + (Number(x.or) > 0 ? " · ⭐ " + Number(x.or) : "");
  if (pts && fige && aventRoiNoel()) { const k = R.findIndex(x => x.nom === aventRoiNoel()); if (k > 0) R.unshift(R.splice(k, 1)[0]); }   // le 25 : le roi donné par le serveur
  const roi = R.length ? '<p class="av-roi">🎅 ' + (fige ? "Le roi des jeux de Noël 2026" : "Le roi des jeux de Noël, pour l'instant") + " : <b>" + esc(R[0].nom) + "</b>" + esc(or(R[0])) +
    (R.length > 1 ? "<small>puis " + R.slice(1, 5).map(x => esc(x.nom) + esc(or(x))).join(", ") + "</small>" : "") +
    '<small class="av-roi-g">' + (fige ? "Il gagne pour toujours : la plaque Roi de Noël 2026, le houx d'or et la livrée « Roi de Noël »." : "Tout se fige ce soir à 23 h 59 : rejoue tes jeux pour grimper ! " + esc(AV_ROI.replace(/^🎅 /, ""))) + "</small>" +
    '<small class="av-roi-r">' + (pts ? "Le roi des jeux de Noël, c'est celui qui a le plus de points, tous jeux confondus : par jeu 1er 5 · 2e 3 · 3e 2 · 4e 1 (à égalité : le plus de ⭐, puis de 2es, de 3es, de 4es places). Seuls les jeux des cases ouvertes le jour même comptent. Chaque 1re place = une ⭐. Aucun point au championnat."
      : "Le roi des jeux de Noël, c'est celui qui a le plus de 1res places, tous jeux confondus (à égalité : le plus de 2es places, puis le premier à avoir atteint son record). Chaque 1re place = une ⭐. Aucun point au championnat.") + "</small></p>" : "";
  return '<h4>🏆 Les records de Noël de la bande</h4><ul>' + L + "</ul>" + roi;
}
/* ---------- 🏆 Avent 26/11 · le classement en direct d'un jeu (dans la carte de la case, sous le jeu) ---------- */
/** la liste du serveur [{ nom, score }] (meilleur d'abord), avec MON record de l'appareil tout de suite (avant même la réponse du serveur) */
function classementJeuAvent(jeu) {
  const S = aventVu(), J = JEUX_AVENT[jeu]; if (!J) return [];
  const l = (S && S.classements && Array.isArray(S.classements[jeu]) ? S.classements[jeu] : []).filter(x => x && typeof x.nom === "string" && isFinite(Number(x.score))).map(x => ({ nom: x.nom, score: Number(x.score), app: x.app === "o" || x.app === "t" ? x.app : "", essais: Math.floor(Number(x.essais)) || 0 }));
  let moi = ""; try { moi = moiVrai() || ""; } catch (e) { }
  { const m = l.find(x => x.nom === moi); if (m) m.essais = Math.max(m.essais, mesEssaisAvent(jeu), 1); }   // ✋ les miens tout de suite (ceux qui attendent le réseau compris)
  const r = recordsAvent()[jeu], mieux = (a, b) => J.bas ? a < b : a > b;
  // 👑 (roi aux points) : mon record d'une case pas ouverte le jour même ne compte pas, comme au serveur (refus « manquee »)
  if (moi && typeof r === "number" && !aventFige() && !(caseManquee(+Object.keys(CASES_AVENT).find(n => CASES_AVENT[n].jeu === jeu)))) {
    const i = l.findIndex(x => x.nom === moi);
    if (i < 0 || mieux(r, l[i].score)) { if (i >= 0) l.splice(i, 1); const f = fileAvent()[jeu], k = l.findIndex(x => mieux(r, x.score)), x = { nom: moi, score: r, attente: !!(f && f.s === r), app: appareilJeu(), essais: Math.max(1, mesEssaisAvent(jeu)) };
      if (k < 0) l.push(x); else l.splice(k, 0, x); }
  }
  return l;
}
/** ✋ « 23 essais » (texteEssais vit dans js/9-minijeux.js ; secours ici si ce fichier manque) */
function texteEssaisAv(n) { if (typeof texteEssais === "function") return texteEssais(n); n = Math.floor(Number(n)); return n > 0 ? n + " essai" + (n > 1 ? "s" : "") : ""; }
/** v21.36 (Théo) · l'appareil du record, affiché à côté du score (équité) : o = ordinateur (souris), t = téléphone ou tablette (doigt) */
function appareilJeu() { try { return matchMedia("(hover: hover) and (pointer: fine)").matches ? "o" : "t"; } catch (e) { return "t"; } }
/** 🎮 2027 (Théo, 05/12/2026, par équité) · l'appareil du record des jeux de 2027 (petits jeux, grands jeux, fouille), à côté du score :
    💻 ordinateur, à la souris (« o ») · 📱 téléphone ou tablette, au doigt (« t ») ; rien pour un ancien record sans appareil (serveur : Appareil.js) */
function htmlAppareil(app) {
  if (app !== "o" && app !== "t") return "";
  const t = app === "o" ? "record fait sur ordinateur, à la souris" : "record fait sur téléphone ou tablette, au doigt";
  return '<i class="av-app" title="' + t + '" aria-label="' + t + '">' + (app === "o" ? "💻" : "📱") + "</i> ";
}
function htmlClassementAvent(jeu) {
  const J = JEUX_AVENT[jeu]; if (!J) return "";
  const l = classementJeuAvent(jeu), fige = aventFige(); let moi = ""; try { moi = moiVrai() || ""; } catch (e) { }
  const i = l.findIndex(x => x.nom === moi), MED = ["🥇", "🥈", "🥉"];
  if (!AVENT_SRV && !fige && moi && aventEnLigne()) {   // 02/12 (Théo) : avant la réponse du serveur, jamais un faux « 1er sur 1 » avec soi seul
    const att = AVENT_ECHEC ? "📶 Classement des autres indisponible pour l'instant (réseau ?) : il revient tout seul." : "⏳ Le classement des autres arrive…";
    return '<div class="av-clas-h"><b>🏆 Classement en direct</b><small>' + (J.une ? "une seule course chacun, jusqu\'au 24 décembre, 23 h 59" : "rejoue autant que tu veux jusqu\'au 24 décembre, 23 h 59") + '</small></div><p class="av-rang">' + att + "</p>" +
      (i >= 0 ? '<ol class="av-clas-l"><li class="moi"><span class="av-pl">·</span><span class="av-nm">' + esc(moi) + '<span class="sr"> (toi)</span></span><b class="av-sc">' + esc(avFmt(J, l[i].score)) + (l[i].attente ? ' <small title="en route vers le serveur">⏳</small>' : "") + "</b></li></ol>" : "");
  }
  const rang = i >= 0 ? '<p class="av-rang">' + (fige ? "Ton rang final" : "Ton rang") + " : <b>" + (i ? i + 1 + "e" : "1er") + "</b> sur " + l.length + (i === 0 ? " 👑" : "") + "</p>"
    : '<p class="av-rang">' + (fige ? "Tu n'as pas de score sur ce jeu." : J.une ? "Pas encore classé : fais ta course pour entrer au classement !" : "Pas encore classé : joue une partie pour entrer au classement !") + "</p>";
  const L = l.length ? '<ol class="av-clas-l">' + l.map((x, k) => '<li class="' + (x.nom === moi ? "moi" : "") + (k < 3 ? " m" + (k + 1) : "") + '"><span class="av-pl">' + (MED[k] || k + 1 + "e") + '</span><span class="av-nm">' + esc(x.nom) + (x.nom === moi ? '<span class="sr"> (toi)</span>' : "") + '</span><b class="av-sc">' + (x.app ? '<i class="av-app" title="' + (x.app === "o" ? "record fait sur ordinateur" : "record fait sur téléphone") + '">' + (x.app === "o" ? "💻" : "📱") + "</i> " : "") + esc(J.clas ? J.clas(x.score) : avFmt(J, x.score)) + (x.attente ? ' <small title="en route vers le serveur">⏳</small>' : "") + "</b>" + (x.essais && !J.une ? '<small class="av-ess" title="' + esc(texteEssaisAv(x.essais)) + ' ce mois-ci">· ' + esc(texteEssaisAv(x.essais)) + "</small>" : "") + "</li>").join("") + "</ol>"
    : '<p class="av-vide">Personne n\'a encore de score : sois le premier !</p>';
  return '<div class="av-clas-h"><b>🏆 Classement ' + (fige ? "final" : "en direct") + "</b><small>" + (fige ? "figé le 24 décembre à 23 h 59" : J.une ? "une seule course chacun, jusqu'au 24 décembre, 23 h 59" : "rejoue autant que tu veux jusqu'au 24 décembre, 23 h 59") + (J.manches ? " · manches réussies · temps de réponse ; à égalité de manches, le plus rapide passe devant" : " · à égalité, le premier arrivé passe devant") + "</small></div>" + L;
}
/** après une réponse du serveur ou un nouveau record : les classements ouverts se redessinent (rien d'autre ne bouge, la partie continue) */
function majClassementsAvent() { try { document.querySelectorAll(".av-case .av-clas[data-jeu]").forEach(z => { const h = htmlClassementAvent(z.dataset.jeu); if (z.innerHTML !== h) z.innerHTML = h; }); } catch (e) { } }
/* ---------- 🎅 le roi des jeux de Noël et les ⭐ étoiles de Noël : attribués par le serveur le 25/12 à 0 h, gardés sur l'appareil pour toujours ---------- */
function garderRoiAvent(g) {
  if (simulation() || aventApercu()) return;
  const et = {}; if (g.etoiles && typeof g.etoiles === "object") Object.keys(g.etoiles).forEach(n => { const v = Number(g.etoiles[n]); if (Number.isInteger(v) && v > 0 && v <= 24) et[n] = v; });
  const n = JSON.stringify({ roi: typeof g.roi === "string" ? g.roi : null, etoiles: et });
  if (stock.get("versus.aventRoi") !== n) { stock.set("versus.aventRoi", n); try { if (typeof MEMO_SAISON !== "undefined") MEMO_SAISON = { d: null, m: {} }; } catch (e) { } }
}
function aventGagnants() {
  if (aventNum() < 20261225) return null;   // rien avant le 25/12 à 0 h (heure du serveur dès qu'il a répondu)
  try { const o = JSON.parse(stock.get("versus.aventRoi") || "null"); return o && typeof o === "object" ? o : null; } catch (e) { return null; }
}
/** le nom du roi des jeux de Noël 2026 (null avant le 25/12, ou si personne n'a joué) */
function aventRoiNoel() { const g = aventGagnants(); return g && typeof g.roi === "string" ? g.roi : null; }
/** ⭐ le nombre de 1res places finales d'un pilote */
function aventEtoiles(nom) { const g = aventGagnants(); return g && g.etoiles && Number.isInteger(g.etoiles[nom]) ? g.etoiles[nom] : 0; }
/** 🎅 (Théo, 05/12/2026) l'aperçu FLOU de ce que gagnera le roi de Noël (couronne de houx d'or, livrée, plaque), dessiné sur TON pilote :
   pour faire envie sans tout dévoiler. Avant le 25 seulement. Admin d'abord : AV_ROI_FLOU_POUR_TOUS passe à true après l'OK de Théo sur captures. */
var AV_ROI_FLOU_POUR_TOUS = true;   // ✅ Théo, 06/12 : ouvert à tous
function avRoiFlouVisible() { try { return !aventFige() && (AV_ROI_FLOU_POUR_TOUS === true || (adminActif() && !vueJoueur())); } catch (e) { return false; } }
function htmlRoiFlou() {
  if (!avRoiFlouVisible()) return "";
  let h = "";
  try { const noms = (D.personnes || []).map(p => p.nom), m = typeof moiVrai === "function" ? moiVrai() : null, nom = m && noms.includes(m) ? m : noms[0];
    if (!nom) return "";
    const eq = Object.assign({}, equipDe(nom), { finition: "houx", livree: "roinoel", plaque: "roinoel26", trainee: "", vignette: true });
    const bout = (x, lib, k) => '<span class="av-rf-o' + (k ? " " + k : "") + '"><span class="av-rf-i" aria-hidden="true">' + x + "</span><small>" + lib + "</small></span>";
    h = bout(avatar(nom, eq), "la couronne de houx d'or") + bout(svgVoiture({ nom, e: eq }), "la livrée", "av-rf-v") + bout(plaqueEmail("roinoel26", { deux: true, max: 8 }) || '<span class="plaque grande">🎅</span>', "la plaque"); }
  catch (e) { return ""; }
  return '<div class="av-roi-flou" role="img" aria-label="Aperçu flou de ce que gagnera le roi de Noël : une couronne, une livrée et une plaque"><b>🎅 Ce que gagnera le roi de Noël</b><div class="av-rf-l">' + h + "</div></div>";
}
/** l'en-tête du calendrier : ce que gagne le roi (avant le 25), puis qui l'est */
function htmlRoiEntete() {
  if (aventApercu()) return '<small class="av-roi-gain">' + esc(AV_ROI) + "</small>" + htmlRoiFlou();
  const r = aventRoiNoel();
  return aventFige() ? (r ? '<small class="av-roi-gain">🎅 Roi des jeux de Noël 2026 : <b>' + esc(r) + "</b>, pour toujours : plaque, houx d'or et la livrée « Roi de Noël »</small>" : "") : '<small class="av-roi-gain">' + esc(AV_ROI) + "</small>" + htmlRoiFlou();
}
/** 🎄 aperçu admin (double sécurité) : toutes les cases ouvrables, rien n'est gardé */
function apercuAvent() { if (!apercuAutorise() || !apercuVisible("avent")) return; AVENT_APERCU = true; ouvrirAvent(); }
