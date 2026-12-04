/* Versus · 🎯 LE PETIT JEU DE LA SEMAINE (formule mini-jeux 2027, validée par Théo le 02/12/2026 · étape 1 : moteur + 3 petits jeux de janvier)
   Chaque mois de 2027 : un grand jeu (js/9-minijeux.js) + 3 petits jeux, un par semaine (semaines 2, 3 et 4), dans le style des jeux de Noël :
   3 vies, même parcours pour tous (graine fixe), classement en direct, essais ✋, fantômes (le sien et celui du 1er). Rejouable à l'infini,
   mais SEULEMENT pendant sa semaine.
   · Semaines (heure de Paris, tranchées par le SERVEUR, app_scripts/versus/Semaine.js) : 1-7, 8-14, 15-21, 22-fin du mois.
     Règle d'ouverture retenue (la plus claire) : le petit jeu ouvre le 1er jour de sa semaine à 0 h (le 8, le 15, le 22) et ferme le dernier
     (le 14, le 21, le dernier jour du mois) à 23 h 59 ; une partie partie avant minuit compte si elle arrive dans les 5 minutes.
     (« Le jeudi de sa semaine » donnait en janvier 2027, jeudis 14 et 21, un seul jour de jeu aux semaines 2 et 3 : écarté.)
   · Moteur : un MODULE LÉGER qui réutilise PAR RÉFÉRENCE les mécaniques des jeux de Noël (js/10-avent.js : init / maj / toucher de JEUX_AVENT,
     avPas, avPerdre, avParcours, avDessinVies, avDessinFantomes, avFantPos…) sans en changer une ligne : l'Avent en cours (jusqu'au 24/12 et la
     cérémonie du 25) ne peut pas casser. Seuls le dessin (univers du mois), la graine du parcours, le jeton de départ, l'envoi et le classement
     sont propres aux petits jeux. Ce fichier se charge APRÈS js/10-avent.js.
   · Janvier 2027 (univers Dune, rien de neuf côté mécanique) : semaine 2 🏜️ la glissade sur les dunes (la luge, 3 vies), semaine 3 🌪️ la tempête
     de sable (les flocons : dissiper les rafales avant qu'elles ne frappent le sietch), semaine 4 ✨ l'Épice qui tombe (les cadeaux du traîneau :
     le récolteur attrape l'Épice, évite les mines Harkonnen).
   · Anti-triche (le serveur tranche) : « Jouer » demande un jeton de départ (valable 2 h, une seule fois) et la partie ne part qu'une fois
     le jeton reçu (« ⏳ Départ… ») ; sans réseau, elle se joue quand même en entraînement (dit clairement, rien n'est envoyé). La partie part
     avec sa durée de jeu et son TRACÉ (obligatoire : une valeur tous les dixièmes de seconde, les 3 premières minutes), que le serveur compare
     au temps réel écoulé, au score et, pour la glissade, rejoue (plus de 3 chocs = refus) ; tempête : maximum exact ; Épice : 1,5 × le joueur
     parfait. L'appli, elle, n'envoie jamais un score hors limites, ni rien en aperçu admin, en simulation, ou hors de la semaine.
   · Chasseur de failles (v21.73) : serveur « occupé » = la partie attend et repart toute seule ; une mine d'Épice coûte une vie même pendant
     l'invincibilité ; le classement final de la semaine 4 reste visible jusqu'au petit jeu suivant (le 8 du mois d'après) ; à deux doigts,
     la glissade et l'Épice suivent le doigt qui reste posé ; une partie qui ne peut pas compter le dit toujours (jamais perdue en silence).
   · Rien n'est visible avant le 1/1/2027, sauf l'aperçu admin (🛠️ Admin › Aperçus › 🎯 Petits jeux de janvier), qui n'envoie RIEN.
   · Le classement 🎮 de la saison n'est PAS affiché (étape suivante) : le serveur calcule et garde seulement les points de chaque semaine (5/3/2/1).
   Test : outils-tests/tsemaine.js */
"use strict";
const SEM_DEBUT = 20270101, SEM_TOL_MIN = 5;
/** les petits jeux, mois par mois (les mêmes que le serveur, VS_SEM_JEUX) */
const SEM_JEUX = { 202701: { 2: "glissade", 3: "tempete", 4: "epice" } };
const SEM_MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
/* l'horloge : dès le démarrage, l'écart déjà connu avec le serveur (celui de l'Avent, gardé sur l'appareil), puis celui de chaque réponse.
   Relecture (03/12) : un téléphone dont on avance la date ne montre rien. La carte n'apparaît qu'une fois l'heure CONFIRMÉE par le serveur :
   dans cette session (SEM_HEURE), ou, hors connexion / en attendant sa réponse, si le serveur a déjà dit au moins une fois que les petits
   jeux étaient ouverts (versus.semOk, gardé sur l'appareil ; jamais en simulation). */
let SEM_DECAL = typeof AVENT_DECAL === "number" ? AVENT_DECAL : 0, SEM_HEURE = false, SEM_SRV = null, SEM_SRV_T = 0, SEM_ECHEC = false, SEM_FANT_SRV = {}, SEM_FANT_T = {};
function semHeureOk() { if (SEM_HEURE) return true; try { return stock.get("versus.semOk") === "1"; } catch (e) { return false; } }
/** aujourd'hui à Paris (aaaammjj), à l'heure du serveur s'il a répondu ; ms = un autre instant de l'horloge du serveur */
function semNum(ms) {
  const t = new Date(ms === undefined ? Date.now() + SEM_DECAL : ms);
  try { const p = {}; AV_PARIS.formatToParts(t).forEach(x => { p[x.type] = x.value; }); return +p.year * 10000 + +p.month * 100 + +p.day; }
  catch (e) { return t.getFullYear() * 10000 + (t.getMonth() + 1) * 100 + t.getDate(); }
}
/** la semaine s (1..4) du mois aaaamm : { mois, s, cle, debut, fin (aaaammjj), jeu } */
function semDe(mois, s) {
  const y = Math.floor(mois / 100), m = mois % 100, dern = new Date(y, m, 0).getDate(), d0 = [1, 8, 15, 22][s - 1], d1 = s < 4 ? d0 + 6 : dern;
  return { mois, s, cle: mois + "-" + s, debut: mois * 100 + d0, fin: mois * 100 + d1, jeu: (SEM_JEUX[mois] || {})[s] || null };
}
/** la semaine (aaaamm-s) d'un petit jeu : la plus récente qui l'a (pour un plafond demandé sans semaine) */
function semCleDe(id) { let r = ""; Object.keys(SEM_JEUX).forEach(m => Object.keys(SEM_JEUX[m]).forEach(s => { if (SEM_JEUX[m][s] === id) r = m + "-" + s; })); return r; }
function semDeCle(cle) { const [m, s] = String(cle).split("-").map(Number); return semDe(m, s); }
/** 'avenir' (avant son 1er jour), 'ouvert', 'fini' (après son dernier jour et les 5 minutes de tolérance) */
function semEtatDe(S, ms) { const now = ms === undefined ? Date.now() + SEM_DECAL : ms, j = semNum(now), jt = semNum(now - SEM_TOL_MIN * 60000); return j < S.debut ? "avenir" : jt > S.fin ? "fini" : "ouvert"; }
/** les semaines à petit jeu du mois en cours (heure de Paris) ; [] avant le 1/1/2027. Du 1er au 7, d'abord la semaine 4 du mois d'avant :
    son classement final reste visible jusqu'à l'ouverture du petit jeu suivant (le 8) ; comme le serveur (vsSemListe_) */
function semSemaines() {
  const j = semNum(); if (j < SEM_DEBUT) return []; const mois = Math.floor(j / 100), l = [];
  if (j % 100 <= 7) { const pm = mois % 100 === 1 ? mois - 89 : mois - 1, P = semDe(pm, 4); if (P.jeu) l.push(P); }
  return l.concat([2, 3, 4].map(s => semDe(mois, s)).filter(S => S.jeu));
}
/** la carte et les envois : seulement pour de vrai (jamais en simulation de date / vue joueur), dès le 1/1/2027 */
function semVisible() { try { return typeof D !== "undefined" && !!D && !simulation() && semHeureOk() && semNum() >= SEM_DEBUT && semSemaines().length > 0; } catch (e) { return false; } }
/** demander l'état au serveur : en ligne, pour de vrai, et le 1/1/2027 passé d'après l'horloge connue (c'est sa réponse qui confirme l'heure) */
function semPeutCharger() { try { return SOURCE === "api" && typeof D !== "undefined" && !!D && !simulation() && semNum() >= SEM_DEBUT; } catch (e) { return false; } }
function semEnLigne() { try { return SOURCE === "api" && semVisible(); } catch (e) { return false; } }
/** une NOUVELLE partie peut partir : on est entre le 1er et le dernier jour de sa semaine (les 5 min de tolérance servent seulement aux parties déjà parties) ; le serveur revérifie tout */
function semJouable(cle) { const S = semDeCle(cle), j = semNum(); return semVisible() && !!S.jeu && j >= S.debut && j <= S.fin; }
/** « ven. 8 janv. » */
function semJourTxt(j, long) { const d = new Date(Math.floor(j / 10000), Math.floor(j / 100) % 100 - 1, j % 100); return d.toLocaleDateString("fr-FR", long ? { weekday: "long", day: "numeric", month: "long" } : { weekday: "short", day: "numeric", month: "short" }); }
function semJours(S) { return "du " + semJourTxt(S.debut) + " au " + semJourTxt(S.fin); }

/* ---------- Les dessins de janvier (univers Dune) : rien que des formes, tout dessiné par nous ---------- */
const SEM_SABLE = ["#F1D19A", "#E6B979", "#D49A57"];
/** des grains de sable portés par le vent (figés si « réduire les animations ») */
function semGrains(G, c, n, vx, col) {
  if (!G.s.gr) G.s.gr = Array.from({ length: n }, () => [Math.random() * G.W, Math.random() * G.H, .6 + Math.random() * 1.4, .5 + Math.random()]);
  c.fillStyle = col; G.s.gr.forEach(g => { if (!reduit) { g[0] += vx * g[3]; g[1] += .35 * g[3] + Math.sin(G.horloge * 2 + g[2] * 9) * .2; if (g[0] > G.W + 4) g[0] = -4; if (g[0] < -4) g[0] = G.W + 4; if (g[1] > G.H) g[1] = -4; }
    c.fillRect(g[0], g[1], g[2] * 1.6, g[2] * .8); });
}
function semRocher(c, x, y, r) {
  c.fillStyle = "rgba(90,52,20,.25)"; c.beginPath(); c.ellipse(x + 4, y + r * .45, r * 1.05, r * .55, 0, 0, 7); c.fill();
  c.fillStyle = "#8A6A4E"; c.beginPath(); c.moveTo(x - r, y + r * .2); c.lineTo(x - r * .6, y - r * .7); c.lineTo(x + r * .2, y - r * .9); c.lineTo(x + r, y - r * .2); c.lineTo(x + r * .8, y + r * .6); c.lineTo(x - r * .5, y + r * .7); c.closePath(); c.fill();
  c.fillStyle = "#B08C68"; c.beginPath(); c.moveTo(x - r * .55, y - r * .6); c.lineTo(x + r * .15, y - r * .8); c.lineTo(x + r * .5, y - r * .25); c.lineTo(x - r * .2, y - r * .1); c.closePath(); c.fill();
}
/** une bouche de Shai-Hulud qui sort du sable (anneau de dents) */
function semBouche(c, x, y, r, ph) {
  c.fillStyle = "#C99A5B"; c.beginPath(); c.ellipse(x, y, r * 1.15, r, 0, 0, 7); c.fill();
  c.fillStyle = "#2A160C"; c.beginPath(); c.arc(x, y, r * .66, 0, 7); c.fill();
  c.fillStyle = "#F3E6C8"; for (let i = 0; i < 10; i++) { const a = i * .628 + ph, ca = Math.cos(a), sa = Math.sin(a);
    c.beginPath(); c.moveTo(x + ca * r * .66, y + sa * r * .66); c.lineTo(x + Math.cos(a + .16) * r * .66, y + Math.sin(a + .16) * r * .66); c.lineTo(x + ca * r * .38, y + sa * r * .38); c.closePath(); c.fill(); }
}
/** le glisseur fremen (distille, capuche à la couleur du pilote) sur sa planche */
function semGlisseur(c, x, y, col, inc) {
  c.save(); c.translate(x, y); c.rotate(inc || 0);
  c.fillStyle = "#6B3E1E"; avRond(c, -9, -22, 18, 44, 9); c.fill(); c.fillStyle = "#E9A23B"; c.fillRect(-1.5, -20, 3, 40);
  c.fillStyle = "#5C5246"; c.beginPath(); c.ellipse(0, 2, 10, 12, 0, 0, 7); c.fill();
  c.fillStyle = col || "#4C9AFF"; c.beginPath(); c.arc(0, -3, 7.5, 0, 7); c.fill();
  c.fillStyle = "#1E1A16"; c.beginPath(); c.arc(0, -4.5, 3.6, 0, 7); c.fill(); c.fillStyle = "#6FB7FF"; c.fillRect(-2.6, -5.5, 1.6, 1.4); c.fillRect(1, -5.5, 1.6, 1.4);   // les yeux bleus de l'Épice
  c.restore();
}
/** une rafale de sable (tourbillon) ; or = une rafale d'Épice, dorée */
function semRafale(c, x, y, r, ph, or) {
  c.save(); c.translate(x, y); c.rotate(ph);
  c.fillStyle = or ? "rgba(240,138,36,.28)" : "rgba(120,72,30,.22)"; c.beginPath(); c.arc(0, 0, r * 1.05, 0, 7); c.fill();
  c.strokeStyle = or ? "#FFB347" : "#F6DDB0"; c.lineCap = "round";
  for (let k = 0; k < 3; k++) { c.lineWidth = 3 - k * .7; c.beginPath(); c.arc(0, 0, r * (1 - k * .28), k * 2.1, k * 2.1 + 3.6); c.stroke(); }
  c.fillStyle = or ? "#FFE29A" : "#FFF3DA"; c.beginPath(); c.arc(0, 0, r * .16, 0, 7); c.fill();
  c.restore();
}
/** le sietch, creusé dans la roche, en bas de l'écran */
function semSietch(G, c) {
  const y = G.H - 30; c.fillStyle = "#6E4A2E"; c.beginPath(); c.moveTo(0, y + 6); c.lineTo(40, y - 8); c.lineTo(92, y + 2); c.lineTo(150, y - 12); c.lineTo(214, y); c.lineTo(270, y - 9); c.lineTo(G.W, y + 4); c.lineTo(G.W, G.H); c.lineTo(0, G.H); c.closePath(); c.fill();
  c.fillStyle = "#4A2F1C"; avRond(c, 146, y + 2, 28, 26, 8); c.fill(); c.fillStyle = "#FFB347"; c.globalAlpha = .55; avRond(c, 151, y + 8, 18, 20, 6); c.fill(); c.globalAlpha = 1;
  c.fillStyle = "#3A2416"; [[60, y + 10], [236, y + 8]].forEach(([u, v]) => { c.fillRect(u, v, 8, 6); });
}
/** un sac d'Épice (orange, qui luit) */
function semSac(c, x, y) { c.fillStyle = "rgba(255,150,40,.3)"; c.beginPath(); c.arc(x, y, 15, 0, 7); c.fill(); c.fillStyle = "#E8791E"; avRond(c, x - 10, y - 9, 20, 18, 6); c.fill();
  c.fillStyle = "#8C3F0C"; c.fillRect(x - 10, y - 3, 20, 3); c.fillStyle = "#FFD27A"; c.beginPath(); c.arc(x - 4, y - 5, 2.2, 0, 7); c.fill(); }
/** une mine Harkonnen (sphère noire à pointes, voyant rouge) */
function semMine(c, x, y, r, t) { c.strokeStyle = "#2A1414"; c.lineWidth = 2.4; for (let i = 0; i < 8; i++) { const a = i * .785; c.beginPath(); c.moveTo(x + Math.cos(a) * r * .7, y + Math.sin(a) * r * .7); c.lineTo(x + Math.cos(a) * r * 1.35, y + Math.sin(a) * r * 1.35); c.stroke(); }
  c.fillStyle = "#3A1C1C"; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = (reduit || Math.floor(t * 4) % 2) ? "#FF3B3B" : "#7A1010"; c.beginPath(); c.arc(x, y - r * .3, r * .28, 0, 7); c.fill(); }
/** l'aile porteuse (ornithoptère) qui lâche l'Épice */
function semAile(c, x, y, t) {
  const b = reduit ? 0 : Math.sin(t * 28) * 5; c.fillStyle = "#4E4A52";
  c.beginPath(); c.moveTo(x - 6, y - 4); c.lineTo(x - 46, y - 10 - b); c.lineTo(x - 44, y - 3 - b); c.closePath(); c.fill(); c.beginPath(); c.moveTo(x + 6, y - 4); c.lineTo(x + 46, y - 10 - b); c.lineTo(x + 44, y - 3 - b); c.closePath(); c.fill();
  c.fillStyle = "#77707E"; c.beginPath(); c.ellipse(x, y, 26, 9, 0, 0, 7); c.fill(); c.fillStyle = "#9FD3FF"; c.beginPath(); c.ellipse(x + 15, y - 2, 7, 4.5, 0, 0, 7); c.fill();
  c.strokeStyle = "#2B2830"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x - 8, y + 8); c.lineTo(x - 12, y + 16); c.moveTo(x + 8, y + 8); c.lineTo(x + 12, y + 16); c.stroke();
}
/** le récolteur d'Épice (chenilles, trémie en haut) ; même zone de prise que la hotte du traîneau (y 344 → 378, ±36 px) */
function semRecolteur(c, x, fant, or) {
  c.fillStyle = fant ? (or ? "#F2B705" : "#B08C68") : "#2E2A26"; avRond(c, x - 34, 366, 68, 12, 6); c.fill();
  c.fillStyle = fant ? (or ? "#F2B705" : "#C9A57E") : "#C8892E"; c.beginPath(); c.moveTo(x - 36, 344); c.lineTo(x + 36, 344); c.lineTo(x + 30, 368); c.lineTo(x - 30, 368); c.closePath(); c.fill();
  if (fant) return;
  c.fillStyle = "#6B4318"; c.fillRect(x - 30, 346, 60, 5); c.fillStyle = "#1E1A16"; for (let i = -2; i <= 2; i++) { c.beginPath(); c.arc(x + i * 13, 372, 3.2, 0, 7); c.fill(); }
  c.fillStyle = "#9FD3FF"; avRond(c, x + 14, 354, 12, 8, 3); c.fill();
}
/** le fond du désert au crépuscule (Épice) */
function semCrepuscule(G, c) {
  if (!G.s.fondE) { const g = c.createLinearGradient(0, 0, 0, G.H); g.addColorStop(0, "#1E1433"); g.addColorStop(.45, "#6B3A4F"); g.addColorStop(.8, "#D9894A"); g.addColorStop(1, "#E6B979"); G.s.fondE = g; }
  c.fillStyle = G.s.fondE; c.fillRect(0, 0, G.W, G.H);
  c.fillStyle = "#FFE7B0"; c.globalAlpha = .9; c.beginPath(); c.arc(258, 120, 16, 0, 7); c.fill(); c.globalAlpha = .55; c.beginPath(); c.arc(286, 98, 7, 0, 7); c.fill(); c.globalAlpha = 1;   // les deux lunes d'Arrakis
  c.fillStyle = "#C98A4E"; c.beginPath(); c.moveTo(0, 330); c.quadraticCurveTo(80, 300, 170, 328); c.quadraticCurveTo(250, 352, G.W, 318); c.lineTo(G.W, G.H); c.lineTo(0, G.H); c.fill();
  c.fillStyle = "#E2B06D"; c.beginPath(); c.moveTo(0, 362); c.quadraticCurveTo(110, 340, 200, 360); c.quadraticCurveTo(270, 374, G.W, 356); c.lineTo(G.W, G.H); c.lineTo(0, G.H); c.fill();
}
/** le ciel de la tempête (ocre, voilé) */
function semOrage(G, c) {
  if (!G.s.fondT) { const g = c.createLinearGradient(0, 0, 0, G.H); g.addColorStop(0, "#4A2C17"); g.addColorStop(.5, "#9A5F2E"); g.addColorStop(1, "#D8A15D"); G.s.fondT = g; }
  c.fillStyle = G.s.fondT; c.fillRect(0, 0, G.W, G.H);
  c.strokeStyle = "rgba(255,230,190,.16)"; c.lineWidth = 2; const d = reduit ? 0 : (G.horloge * 140) % 360;
  for (let k = 0; k < 7; k++) { const y = 60 + k * 46; c.beginPath(); c.moveTo(((k * 97 + d) % 360) - 40, y); c.quadraticCurveTo(((k * 97 + d) % 360) + 20, y - 8, ((k * 97 + d) % 360) + 80, y); c.stroke(); }
}

/** les petits jeux : { nom, ico, base (le jeu de Noël dont on reprend la mécanique), unite, aide, max (= serveur), plafond(d) (= serveur), fantX, dessin… } */
const SEM_DEFS = {
  glissade: { nom: "La glissade sur les dunes", ico: "🏜️", base: "luge", unite: "m", max: 200000, plafond: d => Math.floor(avLugeD(d + 1) / 10) + 10, chocVie: true, suitX: true,
    aide: "Glisse le doigt à gauche et à droite pour éviter les rochers et les bouches de Shai-Hulud. 3 vies : chaque choc en coûte une. Ça accélère sans fin !",
    fantX: G => G.s.x, fantY: 76, legY: 44, fantTxt: or => or ? "#6B3E00" : "#4A2C17",
    fantDessin(c, x, or) { c.fillStyle = or ? "#E0A800" : "#7A5A3A"; avRond(c, x - 9, 82, 18, 44, 9); c.fill(); c.beginPath(); c.arc(x, 101, 8, 0, 7); c.fillStyle = or ? "#FFF1B8" : "#F1D19A"; c.fill(); },
    dessin(G, c) { const S = G.s; c.fillStyle = SEM_SABLE[0]; c.fillRect(0, 0, G.W, G.H);
      c.strokeStyle = "rgba(180,120,60,.35)"; c.lineWidth = 2; const dd = S.d % 44;   // les rides du sable défilent avec la distance
      for (let k = -1; k < 11; k++) { const y = k * 44 - dd + 30; c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= G.W; x += 40) c.quadraticCurveTo(x + 20, y + (k % 2 ? 7 : -7), x + 40, y); c.stroke(); }
      c.strokeStyle = "rgba(120,70,30,.4)"; c.lineWidth = 3; [-5, 5].forEach(dx => { c.beginPath(); S.tr.forEach((p, i) => i ? c.lineTo(p[0] + dx, p[1]) : c.moveTo(p[0] + dx, p[1])); c.stroke(); });
      S.o.forEach(o => { if (o.roc) semRocher(c, o.x, o.y, o.r); else semBouche(c, o.x, o.y, o.r, G.horloge * .6); });
      avDessinFantomes(G, c);
      semGlisseur(c, S.x, 104, G.couleur, avBorne((S.c - S.x) / 120, -.5, .5));
      semGrains(G, c, 30, 1.6, "rgba(150,95,40,.55)"); } },
  tempete: { nom: "La tempête de sable", ico: "🌪️", base: "flocons", unite: "rafales", max: 20000, plafond: (d, cle) => semTempeteMax(cle || semCleDe("tempete"), d + .01), fantScore: true,
    aide: "Des rafales de sable s'abattent sur le sietch : touche-les pour les dissiper avant qu'elles ne le frappent. Les rafales d'Épice (dorées) valent 3 ! 3 vies : chaque rafale qui frappe le sietch en coûte une.",
    fantX: G => G.score,
    dessin(G, c, dt) { semOrage(G, c); semGrains(G, c, 40, 3.2, "rgba(255,235,200,.5)");
      G.s.f.forEach(f => semRafale(c, f.x, f.y, f.r, G.horloge * 5 + f.w, f.or)); semSietch(G, c); avMajEclats(G, c, dt); semFantomesScore(G, c); } },
  epice: { nom: "L'Épice qui tombe", ico: "✨", base: "cadeaux", unite: "sacs", max: 10000, plafond: d => Math.ceil(20 + Math.min(5.5 * d, 2 * d + .03 * d * d)), mineVie: true, suitX: true,
    aide: "Glisse le doigt pour déplacer le récolteur et attrape les sacs d'Épice lâchés par l'aile porteuse. 3 vies : un sac qui tombe dans le sable ou une mine Harkonnen attrapée en coûte une. Ça accélère sans fin !",
    fantX: G => G.s.hx, fantY: 334, legY: 84, fantTxt: or => or ? "#FFE596" : "#FFF3DA",
    fantDessin(c, x, or) { semRecolteur(c, x, true, or); },
    dessin(G, c, dt) { const S = G.s; semCrepuscule(G, c); semAile(c, S.tx || 160, 52, G.horloge);
      S.l.forEach(o => o.ch ? semMine(c, o.x, o.y, 9, G.horloge) : semSac(c, o.x, o.y));
      avDessinFantomes(G, c); semRecolteur(c, S.hx, false); avMajEclats(G, c, dt); semGrains(G, c, 18, 1.2, "rgba(255,225,170,.45)"); } }
};
/** 👻 la tempête : le fantôme suit le SCORE (pas une position) ; une petite bulle « 👑 Kévin 23 · 👻 toi 19 » au même instant de la partie */
function semFantomesScore(G, c) {
  const l = G.fants; if (!l || !l.length || !G.enJeu) return;
  const t = l.map(f => { const p = avFantPos(f.tr, G.t), v = p ? Math.floor(p.x) : f.tr[f.tr.length - 1]; return (f.or ? "👑 " + f.nom : "👻 toi") + " " + v; }).join("  ·  ");
  c.font = "800 12px Saira, system-ui, sans-serif"; const w = Math.min(G.W - 16, c.measureText(t).width + 22);
  c.fillStyle = "rgba(0,0,0,.5)"; avRond(c, (G.W - w) / 2, 42, w, 22, 11); c.fill(); avTexte(c, t, G.W / 2, 53, 12, "#FFE7B0");
}
function semScoreValide(id, sc, d, cle) { const B = SEM_DEFS[id]; return !!B && Number.isInteger(sc) && sc >= 0 && sc <= B.max && typeof d === "number" && d > 0 && sc <= B.plafond(d, cle); }
/** 🌪️ le score maximum EXACT de la tempête en d s (toutes les rafales apparues, touchées dès leur arrivée) : le parcours des flocons ne dépend
    jamais des gestes (graine fixe, instants nominaux) ; le même calcul que le serveur (vsSemTempeteMax_) */
function semTempeteMax(cle, d) {
  const rp = avParcours("sem·tempete·" + cle), F = { t: -1e9, q: [] }; let tn = 0, tot = 0;
  while (tn <= d) { rp(); const v = Math.min(700, 45 + rp() * 40 + tn * 2.2); rp(); const or = rp() < .12; rp();   // x, v, w, or, r : dans l'ordre de JEUX_AVENT.flocons
    if (avFile(F, tn, [tn + AV_REACTION, tn + 316 / v - .03])) { tot += or ? 3 : 1; tn += tn < 73.85 ? Math.max(.12, .6 - tn * .0065) : Math.max(.02, .12 - (tn - 73.85) * .0005); } else tn += .04; }
  return tot;
}

/* ---------- Mémoire sur l'appareil (jamais en simulation ni en aperçu) : mes records, mon fantôme, la file des envois ---------- */
function semLire(k) { try { const o = JSON.parse(stock.get(k) || "{}"); return o && typeof o === "object" && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } }
function semRecords() { return semLire("versus.semRecords"); }
const SEM_FANT_HZ = 10, SEM_FANT_MAX = 1800, SEM_VMAX = 4095;
function semTraceCoder(l) { let o = ""; for (const v0 of l) { const v = avBorne(Math.round(v0) || 0, 0, SEM_VMAX); o += AV_B64[v >> 6] + AV_B64[v & 63]; } return o; }
function semTraceLire(t) {
  if (typeof t !== "string" || !t.length || t.length % 2 || t.length > SEM_FANT_MAX * 2 || !/^[A-Za-z0-9_-]+$/.test(t)) return null;
  const o = new Int16Array(t.length / 2); for (let i = 0; i < o.length; i++) o[i] = AV_B64.indexOf(t[2 * i]) * 64 + AV_B64.indexOf(t[2 * i + 1]); return o;
}
/** une valeur de plus tous les dixièmes de seconde (temps du jeu), les 3 premières minutes ; une position (glissade, Épice) est prise à l'instant
    exact (entre le pas d'avant, tp / vp, et celui-ci) : le serveur rejoue la glissade avec ce tracé */
function semTracer(B, G, tp, vp) { const T = G.semTrace, v = B.fantX(G);
  while (T.length < SEM_FANT_MAX && G.t >= T.length / SEM_FANT_HZ) { const tk = T.length / SEM_FANT_HZ, f = B.suitX && G.t > tp ? avBorne((tk - tp) / (G.t - tp), 0, 1) : 1;
    T.push(avBorne(Math.round(vp + (v - vp) * f), 0, SEM_VMAX)); } }
/** les fantômes de la partie qui commence : le mien (mon record) et celui du 1er (serveur) ; en aperçu, un 1er INVENTÉ (« Pilote A ») */
function semFantomesPartie(id, cle, apercu) {
  if (apercu) return [{ tr: semFantomeInvente(id), nom: "Pilote A", or: true }];
  if (!semVisible()) return [];
  const l = [], x = semLire("versus.semFantomes")[cle], r = semRecords()[cle]; let moi = ""; try { moi = moiVrai() || ""; } catch (e) { }
  if (x && typeof x.t === "string" && x.s === r) { const tr = semTraceLire(x.t); if (tr) l.push({ tr, moi: true }); }
  const F = SEM_FANT_SRV[cle]; if (F && F.tr && F.nom && F.nom !== moi) l.push({ tr: F.tr, nom: F.nom, or: true });
  return l;
}
function semFantomeInvente(id) { return Int16Array.from({ length: 1800 }, (_, i) => (id === "tempete" || (SEM_DEFS[id] && SEM_DEFS[id].fantScore)) ? Math.floor(i / 6) : Math.round(160 + 100 * Math.sin(i / 14))); }
async function chargerFantomeSemaine(cle, apres) {
  try { if (!semEnLigne() || Date.now() - (SEM_FANT_T[cle] || 0) < 60000) return; SEM_FANT_T[cle] = Date.now();
    const rep = await posterAdmin({ action: "semaine", op: "etat", fantome: cle }, 15000);
    if (!rep || !rep.ok) { SEM_FANT_T[cle] = Date.now() - 45000; return; }
    recevoirSemaine(rep);
    const f = rep.fantome, tr = f && typeof f.nom === "string" ? semTraceLire(f.t) : null;
    SEM_FANT_SRV[cle] = tr ? { nom: f.nom, s: Number(f.score), tr } : null;
    if (apres) apres();
  } catch (e) { /* sans fantôme du 1er */ }
}
/** la file des parties pas encore arrivées au serveur (réseau coupé ou serveur occupé à l'arrivée) : renvoyées toutes seules, 2 h au plus
    (durée du jeton) ; une partie qui ne peut plus compter laisse un mot sur la carte (jamais perdue en silence) */
function semFileBrute() { try { const l = JSON.parse(stock.get("versus.semFile") || "[]"); return Array.isArray(l) ? l.filter(x => x && x.jeton) : []; } catch (e) { return []; } }
function semFile() { return semFileBrute().filter(x => Date.now() - x.t < 2 * 3600e3); }
function semMettreEnFile(p) { if (!semVisible()) return; const l = semFileBrute().filter(x => x.jeton !== p.jeton); l.push(p); stock.set("versus.semFile", JSON.stringify(l.slice(-5))); }
/** le mot laissé sur la carte quand une partie gardée n'a pas pu compter (effacé à l'ouverture d'un petit jeu) */
function semNoter(t) { try { if (semVisible()) stock.set("versus.semNote", JSON.stringify({ t: Date.now(), txt: t })); } catch (e) { } }
function semNote() { try { const n = JSON.parse(stock.get("versus.semNote") || "null"); return n && typeof n.txt === "string" && Date.now() - n.t < 3 * 864e5 ? n.txt : ""; } catch (e) { return ""; } }
/** un record gardé sur l'appareil que le serveur n'a pas pris : il s'efface (le serveur fait foi) */
function semOublierRecord(cle, sc) {
  const R = semRecords(); if (R[cle] !== sc) return; let moi = ""; try { moi = moiVrai() || ""; } catch (e) { }
  const w = semSrv(cle), x = w && (w.classement || []).find(y => y.nom === moi); if (x) R[cle] = x.score; else delete R[cle];
  if (semVisible()) stock.set("versus.semRecords", JSON.stringify(R)); majVuesSemaine();
}
/** réponses qui laissent la partie dans la file : pas de réseau, ou le serveur occupé (verrou) */
const semAttendre = rep => !rep || (!rep.ok && (!rep.erreur || rep.erreur === "reseau" || rep.erreur === "occupe"));
let SEM_ENVOI = false, SEM_RELANCE = 0;
function semRelancer(ms) { clearTimeout(SEM_RELANCE); SEM_RELANCE = setTimeout(() => envoyerFileSemaine(), ms); }
async function envoyerFileSemaine() {
  if (SEM_ENVOI || !semEnLigne()) return;
  const vieux = semFileBrute().filter(x => Date.now() - x.t >= 2 * 3600e3);
  if (vieux.length) { stock.set("versus.semFile", JSON.stringify(semFile())); vieux.forEach(p => semOublierRecord(p.cle, p.score));
    semNoter("📴 Une partie gardée sans réseau n'a pas pu partir à temps (plus de 2 h) : elle ne compte pas."); poserSemaine(); }
  const l = semFile(); if (!l.length) { stock.del("versus.semFile"); return; }
  SEM_ENVOI = true;
  try { for (const p of l) { const rep = await posterAdmin({ action: "semaine", op: "partie", jeu: p.jeu, jeton: p.jeton, score: p.score, duree: p.duree, trace: p.trace }, 20000);
      if (semAttendre(rep)) { if (rep && rep.erreur === "occupe") semRelancer(8000); break; }
      stock.set("versus.semFile", JSON.stringify(semFileBrute().filter(x => x.jeton !== p.jeton)));
      if (rep.ok) recevoirSemaine(rep);
      else { semOublierRecord(p.cle, p.score); semNoter("⚠️ Une partie envoyée plus tard n'a pas compté : " + (rep.message || "refusée par le serveur.")); poserSemaine(); } } }
  finally { SEM_ENVOI = false; }
}

/* ---------- Le serveur : l'état du mois (semaines, classements en direct), au plus une fois toutes les 30 s ---------- */
async function chargerSemaine(force) {
  if (!semPeutCharger()) return; const att = typeof force === "number" ? force : force ? 0 : 30000;
  if (Date.now() - SEM_SRV_T < att) return; SEM_SRV_T = Date.now();
  // relecture (03/12) : à l'ouverture, la partie « semaine » de la grande question (js/1-base.js, serveur V129), sinon l'appel seul
  const rep = await (typeof depuisDemarrage === "function" ? depuisDemarrage : (n, f) => f())("semaine", () => posterAdmin({ action: "semaine", op: "etat" }, 15000));
  if (!rep || !rep.ok) { SEM_ECHEC = true; SEM_SRV_T = Date.now() - 20000; majVuesSemaine(); return; }
  SEM_ECHEC = false; recevoirSemaine(rep); envoyerFileSemaine();
}
function recevoirSemaine(rep) {
  if (!rep || !rep.ok) return;
  if (typeof rep.maintenant === "number" && isFinite(rep.maintenant) && !simulation()) { SEM_DECAL = rep.maintenant - Date.now(); SEM_HEURE = true;
    try { if (rep.ouvert === true) stock.set("versus.semOk", "1"); else if (rep.ouvert === false) stock.del("versus.semOk"); } catch (e) { } }
  if (Array.isArray(rep.semaines)) { SEM_SRV = rep; SEM_SRV_T = Date.now();
    let moi = ""; try { moi = moiVrai() || ""; } catch (e) { }
    const R = semRecords(); let ch = false;   // le serveur fait foi : un record perdu sur l'appareil revient
    rep.semaines.forEach(w => { const x = (w.classement || []).find(y => y.nom === moi); if (x && !(R[w.cle] >= x.score)) { R[w.cle] = x.score; ch = true; } });
    if (ch && semVisible()) stock.set("versus.semRecords", JSON.stringify(R)); }
  majVuesSemaine();
}
/** la semaine vue par le serveur (classement, essais, état) ; null s'il n'a pas répondu */
function semSrv(cle) { return SEM_SRV && Array.isArray(SEM_SRV.semaines) ? SEM_SRV.semaines.find(w => w.cle === cle) || null : null; }
/** le classement d'une semaine : celui du serveur, avec MON record de l'appareil s'il est meilleur (pas encore arrivé) */
function semClassement(cle) {
  const w = semSrv(cle), l = w && Array.isArray(w.classement) ? w.classement.map(x => Object.assign({}, x)) : []; let moi = ""; try { moi = moiVrai() || ""; } catch (e) { }
  const r = semRecords()[cle]; if (moi && typeof r === "number") { const x = l.find(y => y.nom === moi); if (!x) l.push({ nom: moi, score: r, attente: true }); else if (r > x.score) { x.score = r; x.attente = true; } }
  return l.sort((a, b) => b.score - a.score);
}

/* ---------- Le moteur d'un petit jeu (un canvas, une boucle) : les mécaniques de Noël par référence ---------- */
/** o = { cle, apercu } */
function jeuSemaine(zone, id, o) {
  const B = SEM_DEFS[id], base = JEUX_AVENT[B.base], W = 320, H = 400, dpr = Math.min(2, window.devicePixelRatio || 1);
  const J = { nom: B.nom, ico: B.ico, aide: B.aide, unite: B.unite, vies: true, init: base.init, maj: B.maj || base.maj, toucher: B.toucher || base.toucher, dessin: B.dessin,
    fantDessin: B.fantDessin, fantY: B.fantY, legY: B.legY, fantTxt: B.fantTxt };   // pas de fantX ici : la trace est notée par ce moteur (semTracer), jamais par avPas
  zone.innerHTML = '<div class="avj sem-j"><canvas class="avj-c" width="' + W * dpr + '" height="' + H * dpr + '" aria-label="' + esc(J.nom) + '"></canvas>' +
    '<div class="avj-voile"><span class="avj-ico" aria-hidden="true">' + J.ico + '</span><p class="avj-parcours">🧭 Même parcours pour tout le monde</p><p>' + esc(J.aide) + '</p><p class="avj-rec"></p><div class="avj-fant" hidden></div>' +
    '<button class="btn acc" type="button" data-semj="go">▶ Jouer</button></div></div>';
  const cv = zone.querySelector("canvas"), ctx = cv.getContext("2d"), voile = zone.querySelector(".avj-voile");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  let G = null, raf = 0, last = 0, vivant = true, appui = false;
  const fmt = v => avFmt(J, v);
  const majRecord = () => { const r = o.apercu ? undefined : semRecords()[o.cle]; const z = voile.querySelector(".avj-rec"); if (z) z.textContent = r !== undefined ? "🏅 Ton record de la semaine : " + fmt(r) : ""; };
  function nouveau(enJeu) {
    G = { W, H, t: 0, horloge: G ? G.horloge : 0, score: 0, fin: false, enJeu, s: {}, msg: "", vies: AV_VIES, inv: 0, rouge: 0,
      couleur: (() => { try { return couleur(moiVrai()); } catch (e) { return "#4C9AFF"; } })(),
      rp: avParcours("sem·" + id + "·" + o.cle) };   // 🧭 la graine du parcours : la même pour tous, propre à ce petit jeu et à sa semaine
    // 🧭 03/12 (contrôle des parcours) : l'aile de l'Épice part d'un point, dans un sens et à une vitesse tirés de la graine de la semaine (avec le même
    // balancement, l'Épice ressemblait trop d'une semaine à l'autre et aux cadeaux de Noël) ; Noël n'en a pas : inchangé
    { const q = avParcours("sem·aile·" + id + "·" + o.cle); G.ph0 = q() * 6.283; G.phS = (q() < .5 ? -1 : 1) * (.85 + q() * .15); }   // sens et vitesse du balancement (85 à 100 %)
    // un « rate » ne sonne qu'une fois par choc (la luge le redemande à chaque image tant qu'elle touche l'obstacle)
    G.son = (k, i) => { if (!G || !G.enJeu) return; if (k === "rate") { if ((G.inv > 0 && G.inv < AV_INVINCIBLE) || G._rate === G.t) return; G._rate = G.t; } sonAvent(k, i); };
    // v21.66 (Avent) : un objet RATÉ (rafale qui frappe le sietch, sac tombé dans le sable) appelle G.perdre(true) : une vie même pendant l'invincibilité,
    // une seule pour deux ratés dans le même instant (0,15 s). v21.73 (chasseur de failles) · ✨ Épice : une mine Harkonnen attrapée (G.perdre() sans
    // « raté ») coûte AUSSI une vie pendant l'invincibilité (variante propre aux petits jeux : js/10-avent.js et les cadeaux de Noël ne changent pas)
    G.perdre = rate => { if (!rate && B.mineVie && G.enJeu && !G.fin) G.inv = 0; return avPerdre(G, rate); };
    // la luge finit la partie au premier choc : ici, un choc coûte une vie (3 vies, comme les autres) ; à 0 vie, fin de partie
    G.finir = () => { if (!G || G.fin) return; if (B.chocVie && G.enJeu && G.vies > 0) { avPerdre(G); return; } terminer(); };
    G.J = J;
    if (enJeu) { G.semTrace = []; G.fants = avFantFiltre(semFantomesPartie(id, o.cle, o.apercu)); }
    J.init(G);
  }
  function terminer() {
    if (!G || G.fin) return; G.fin = true; G.enJeu = false;
    const sc = Math.round(G.score), duree = Math.round(G.t * 100) / 100, valide = semScoreValide(id, sc, duree, o.cle), Rr = semRecords(), av = o.apercu ? undefined : Rr[o.cle];
    const dep = G.depart, compte = !o.apercu && valide && !!dep && dep.ok;   // sans jeton (pas de réseau au départ) : un entraînement, rien n'est envoyé
    const mieux = compte && (av === undefined || sc > av), tr = G.semTrace && G.semTrace.length ? semTraceCoder(G.semTrace) : "";
    G.msg = valide ? "💔 Plus de vies ! Tu as tenu " + avDuree(G.t) + "." : "Score hors des limites du jeu : il ne compte pas.";
    if (mieux && semVisible()) { Rr[o.cle] = sc; stock.set("versus.semRecords", JSON.stringify(Rr)); if (tr) { const F = semLire("versus.semFantomes"); F[o.cle] = { s: sc, t: tr }; stock.set("versus.semFantomes", JSON.stringify(F)); } }
    sonAvent("fin");
    const etat = o.apercu ? "👁️ Aperçu : rien n'est envoyé ni gardé." : !valide ? "" : compte ? "⏳ Envoi au serveur…" : "📴 Pas de réseau au départ : c'était un entraînement, cette partie ne compte pas au classement.";
    voile.innerHTML = '<span class="avj-ico" aria-hidden="true">' + (mieux ? "🏅" : J.ico) + "</span><b>" + esc(fmt(sc)) + "</b><p>" + esc(G.msg) + '</p><p class="avj-rec">' +
      (mieux ? (av === undefined ? "Premier score de la semaine : c'est ton record !" : "Nouveau record de la semaine !") : av !== undefined ? "🏅 Ton record : " + esc(fmt(av)) : "") + '</p><p class="sem-envoi" aria-live="polite">' + esc(etat) + '</p><div class="avj-fant" hidden></div><button class="btn acc" type="button" data-semj="go">🔁 Rejouer</button>';
    voile.hidden = false; brancherGo(); majLegende();
    if (compte) envoyerPartie(dep, { jeu: id, score: sc, duree, trace: tr });
    if (typeof o.apres === "function") try { o.apres(); } catch (e) { }
  }
  async function envoyerPartie(d, p) {
    const dire = t => { const z = voile.querySelector(".sem-envoi"); if (z && z.isConnected) z.textContent = t; };
    const corps = Object.assign({ action: "semaine", op: "partie", jeton: d.jeton }, p);
    let rep = null; try { rep = await posterAdmin(corps, 20000); } catch (e) { rep = null; }
    if (rep && rep.ok) { recevoirSemaine(rep); dire("✅ " + (rep.message || "Partie enregistrée.")); chargerFantomeSemaine(o.cle, majLegende); return; }
    if (semAttendre(rep)) { semMettreEnFile(Object.assign({ t: Date.now(), cle: o.cle }, p, { jeton: d.jeton }));   // pas de réseau, ou serveur occupé : elle attend et repart toute seule
      if (rep && rep.erreur === "occupe") { semRelancer(5000); dire("⏳ Le serveur est occupé : ta partie repart toute seule dans un instant."); }
      else dire("📴 Envoi en attente : il repartira tout seul quand le réseau revient."); return; }
    semOublierRecord(o.cle, p.score); dire("⚠️ " + (rep.message || "Partie refusée par le serveur."));
  }
  let enDepart = false;
  const direVoile = (b, t) => { let m = voile.querySelector(".avj-pause"); if (!m) { m = document.createElement("p"); m.className = "avj-pause"; m.setAttribute("aria-live", "polite"); b.before(m); } m.textContent = t; };
  /** v21.73 (chasseur de failles) : le jeton de départ D'ABORD, la partie ensuite (le serveur note l'heure avant le 1er dixième de seconde de jeu).
      Serveur occupé : un 2e essai 1,5 s après. Pas de réseau (ou pas de réponse) : la partie se joue quand même, en entraînement, et le dit.
      Refus du serveur (semaine finie…) : pas de partie, le message s'affiche. */
  async function demanderJeton() {
    for (let i = 0; i < 2; i++) {
      let r = null; try { r = await posterAdmin({ action: "semaine", op: "debut", jeu: id }, 8000); } catch (e) { r = null; }
      if (r && r.ok && r.jeton) return { ok: true, jeton: r.jeton };
      if (r && r.erreur === "occupe" && !i) { await new Promise(z => setTimeout(z, 1500)); continue; }
      if (r && r.erreur && r.erreur !== "reseau" && r.erreur !== "simulation" && r.erreur !== "occupe") return { ok: false, refus: true, message: r.message || "Départ refusé par le serveur." };
      return { ok: false };
    }
    return { ok: false };
  }
  function lancer(dep) { nouveau(true); G.depart = dep; voile.hidden = true; last = 0; }
  function brancherGo() { const b = voile.querySelector('[data-semj="go"]'); if (b) b.addEventListener("click", async ev => { ev.stopPropagation(); if (enDepart) return;
    if (!o.apercu && !semJouable(o.cle)) { const S = semDeCle(o.cle); direVoile(b, semNum() < S.debut ? "🔒 Ce petit jeu ouvre le " + semJourTxt(S.debut, true) + "." : "🔒 La semaine de ce petit jeu est finie : il ne se joue plus."); return; }
    if (o.apercu) { lancer(null); return; }
    enDepart = true; b.disabled = true; direVoile(b, "⏳ Départ…"); chargerFantomeSemaine(o.cle);
    let dep = null; try { dep = await demanderJeton(); } finally { enDepart = false; b.disabled = false; }
    if (!vivant || !cv.isConnected) return;
    if (dep.refus) { direVoile(b, "⚠️ " + dep.message); return; }
    const m = voile.querySelector(".avj-pause"); if (m) m.remove();
    lancer(dep); }); }
  function boucle(ts) {
    if (!vivant || !cv.isConnected) { vivant = false; return; }
    raf = requestAnimationFrame(boucle);
    if (document.hidden) { last = 0; return; }
    // comme les jeux de Noël (v21.67, chasseur de failles) : un appareil qui rame ne fait pas jouer au ralenti ; une grande image est découpée
    // en pas de 0,05 s qui rattrapent le temps réel jusqu'à 0,5 s ; au-delà, pause (jamais une vie perdue sur un blocage)
    const brut = last ? (ts - last) / 1000 : 0, dt = brut > .5 ? 0 : brut; last = ts;
    try {
      G.horloge += dt;
      if (G.enJeu && !G.fin) { let r = dt; while (r > 1e-9 && G.enJeu && !G.fin) { const q = Math.min(.05, r), tp = G.t, vp = G.semTrace ? B.fantX(G) : 0; avPas(J, G, q); if (G.semTrace && !G.fin) semTracer(B, G, tp, vp); r -= q; } }
      ctx.clearRect(0, 0, W, H); AV_MUET = !G.enJeu; try { J.dessin(G, ctx, dt); } finally { AV_MUET = false; }
      if (G.enJeu) { ctx.fillStyle = "rgba(0,0,0,.45)"; avRond(ctx, 8, 8, 128, 28, 14); ctx.fill(); avTexte(ctx, fmt(G.score), 20, 22, 15, "#fff", "left"); avDessinVies(G, ctx);
        if (G.depart && !G.depart.ok) { ctx.fillStyle = "rgba(0,0,0,.55)"; avRond(ctx, 60, H - 30, 200, 22, 11); ctx.fill(); avTexte(ctx, "📴 Entraînement : ne compte pas", W / 2, H - 19, 11, "#FFE7B0"); } }
    } catch (e) { vivant = false; console.error(e); }
  }
  const pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
  const envoyer = (e, t) => { if (!G || !G.enJeu || G.fin || !J.toucher) return; const p = pos(e); try { J.toucher(G, p.x, p.y, t); } catch (er) { console.error(er); } };
  // v21.73 (chasseur de failles) · plusieurs doigts : chacun est suivi ; le jeu écoute le dernier posé et, quand il se lève alors qu'un autre reste
  // posé, la glissade et l'Épice repartent vers le doigt qui reste (avant : plus rien ne bougeait jusqu'au prochain appui)
  const doigts = new Map(); let actif = null;
  const point = e => ({ clientX: e.clientX, clientY: e.clientY });
  cv.addEventListener("pointerdown", e => { e.preventDefault(); doigts.set(e.pointerId, point(e)); actif = e.pointerId; appui = true; try { cv.setPointerCapture(e.pointerId); } catch (er) { } envoyer(e, "down"); });
  cv.addEventListener("pointermove", e => { if (!doigts.has(e.pointerId)) return; doigts.set(e.pointerId, point(e)); if (e.pointerId === actif) envoyer(e, "move"); });
  const lacher = e => { if (!doigts.has(e.pointerId)) return; doigts.delete(e.pointerId); if (e.pointerId !== actif) return;
    const reste = [...doigts.keys()].pop();
    if (reste !== undefined) { actif = reste; if (B.suitX) envoyer(doigts.get(reste), "move"); return; }
    actif = null; appui = false; envoyer(e, "up"); };
  cv.addEventListener("pointerup", lacher); cv.addEventListener("pointercancel", lacher);
  function majLegende() { try { avFantChoix(voile.querySelector(".avj-fant"), semFantomesPartie(id, o.cle, o.apercu), majLegende); } catch (e) { } }
  nouveau(false); majRecord(); brancherGo(); majLegende(); if (!o.apercu) chargerFantomeSemaine(o.cle, majLegende); raf = requestAnimationFrame(boucle);
  return { stop() { vivant = false; cancelAnimationFrame(raf); }, demarrer() { nouveau(true); voile.hidden = true; }, etat: () => G, J, B, majLegende, majRecord };
}

/* ---------- La fenêtre du petit jeu (plein écran ; ✕, « Fermer », toucher à côté ou bouton retour du téléphone pour revenir) ---------- */
let SEM_OV = null;
const SEM_AP_CLAS = { glissade: [["Pilote A", 4180], ["Pilote B", 2950], ["Pilote C", 1210]], tempete: [["Pilote B", 162], ["Pilote A", 140], ["Pilote C", 97]], epice: [["Pilote C", 88], ["Pilote A", 71], ["Pilote B", 39]] };
function htmlClassementSemaine(cle, id, apercu) {
  const J = { unite: SEM_DEFS[id].unite }, MED = ["🥇", "🥈", "🥉"], S = semDeCle(cle), w = apercu ? null : semSrv(cle);
  let moi = ""; try { moi = moiVrai() || ""; } catch (e) { }
  const l = apercu ? SEM_AP_CLAS[id].map(([nom, score], k) => ({ nom, score, essais: 3 + k * 5 })) : semClassement(cle), fini = !apercu && semEtatDe(S) === "fini";
  const tete = '<div class="sem-clas-h"><b>🏆 Classement de la semaine' + (fini ? " · final" : " · en direct") + "</b><small>" + (apercu ? "exemple inventé" : fini ? "figé le " + semJourTxt(S.fin) + " à 23 h 59" : "rejoue autant que tu veux jusqu'au " + semJourTxt(S.fin) + ", 23 h 59") + " · à égalité, le premier arrivé passe devant</small></div>";
  if (!apercu && !w && semEnLigne()) return tete + '<p class="sem-rang">' + (SEM_ECHEC ? "📶 Classement indisponible pour l'instant (réseau ?) : il revient tout seul." : "⏳ Le classement arrive…") + "</p>";
  const i = l.findIndex(x => x.nom === moi);
  const rang = apercu ? "" : '<p class="sem-rang">' + (i >= 0 ? "Ton rang : <b>" + (i ? i + 1 + "e" : "1er") + "</b> sur " + l.length + (i === 0 ? " 👑" : "") : fini ? "Tu n'as pas joué cette semaine." : "Pas encore classé : joue une partie pour entrer au classement !") + "</p>";
  const L = l.length ? '<ol class="sem-clas-l">' + l.map((x, k) => '<li class="' + (x.nom === moi ? "moi" : "") + '"><span class="pl">' + (MED[k] || k + 1 + "e") + '</span><span class="nm">' + esc(x.nom) + (x.nom === moi ? " <small>(toi)</small>" : "") + '</span><b class="sc">' + esc(avFmt(J, x.score)) + (x.attente ? ' <small title="en route vers le serveur">⏳</small>' : "") + "</b>" +
    (x.essais ? '<small class="ess">· ' + esc(texteEssaisAv(x.essais)) + "</small>" : "") + "</li>").join("") + "</ol>" + (l.some(x => x.essais) ? '<p class="sem-ess-aide">✋ essais = parties jouées pendant la semaine du jeu</p>' : "")
    : '<p class="sem-vide">Personne n\'a encore de score : sois le premier !</p>';
  return tete + rang + L;
}
/** ouvre le petit jeu de la semaine cle ; o.apercu = l'aperçu admin (les 3 jeux de janvier, rien n'est envoyé) */
function ouvrirSemaine(cle, o) {
  o = o || {}; fermerSemaine();
  const S = semDeCle(cle), id = S.jeu || (o.apercu && typeof semJeuApercu === "function" ? semJeuApercu(S.mois, S.s) : null); if (!id || !SEM_DEFS[id]) return null;
  if (!o.apercu && !semVisible()) return null;
  if (!o.apercu) try { stock.del("versus.semNote"); } catch (e) { }
  const B = SEM_DEFS[id], ov = document.createElement("div"); ov.className = "sem-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", B.nom); ov.dataset.cle = cle;
  const jeuAp = (m, s) => typeof semJeuApercu === "function" ? semJeuApercu(m, s) : semDe(m, s).jeu;   // 🎯 v22.14 : l'aperçu montre les 12 mois (js/21-petits-jeux.js)
  const onglets = o.apercu ? '<div class="sem-mois" role="group" aria-label="Mois">' + SEM_MOIS.map((n, i) => { const m = 202701 + i; return jeuAp(m, 2) ? '<button type="button" data-sem-tab="' + m + '-2" aria-pressed="' + (m === S.mois) + '">' + n.slice(0, 4) + (n.length > 4 ? "." : "") + "</button>" : ""; }).join("") + "</div>" +
    '<div class="sem-tabs" role="group" aria-label="Les 3 petits jeux du mois">' + [2, 3, 4].map(s => { const T = semDe(S.mois, s), j = jeuAp(S.mois, s); return j ? '<button type="button" data-sem-tab="' + T.cle + '" aria-pressed="' + (T.cle === cle) + '">' + SEM_DEFS[j].ico + " S" + s + "</button>" : ""; }).join("") + "</div>" : "";
  const etat = o.apercu ? "" : semEtatDe(S);
  ov.innerHTML = '<div class="sem-carte"><div class="sem-h"><span class="sem-k">🎯 Petit jeu de la semaine' + (o.apercu ? " · aperçu" : "") + "</span><small>" + esc(semJours(S)) + (etat === "fini" ? " · fini" : "") + '</small><button type="button" class="sem-x" aria-label="Fermer">✕</button></div>' + onglets +
    '<h3><span aria-hidden="true">' + B.ico + "</span> " + esc(B.nom) + "</h3>" + (B.variante ? '<p class="sem-var">' + esc(B.variante) + "</p>" : "") + '<div class="sem-jeu"></div><div class="sem-clas">' + htmlClassementSemaine(cle, id, o.apercu) + "</div>" +
    '<div class="btn-row"><button class="btn ghost" type="button" data-sem-fermer>Fermer</button></div></div>';
  document.body.appendChild(ov);
  const inst = jeuSemaine(ov.querySelector(".sem-jeu"), id, { cle, apercu: !!o.apercu, apres: () => { const z = ov.querySelector(".sem-clas"); if (z) z.innerHTML = htmlClassementSemaine(cle, id, o.apercu); } });
  ov.jeu = inst; ov.apercu = !!o.apercu; SEM_OV = ov;
  ov.addEventListener("click", e => { if (e.target === ov) fermerSemaine(); const t = e.target.closest && e.target.closest("button"); if (!t) return;
    if (t.classList.contains("sem-x") || t.hasAttribute("data-sem-fermer")) fermerSemaine();
    else if (t.dataset.semTab && o.apercu && apercuAutorise()) ouvrirSemaine(t.dataset.semTab, { apercu: true }); });
  if (!o.apercu) chargerSemaine(8000);
  return ov;
}
function fermerSemaine() { document.querySelectorAll(".sem-ov").forEach(x => { if (x.jeu) x.jeu.stop(); x.remove(); }); SEM_OV = null; poserSemaine(); }
window.fermerSemaine = fermerSemaine;
/** 🛠️ l'aperçu admin des 3 petits jeux de janvier (double sécurité + date : js/admin.js admLancer) : rien n'est envoyé ni gardé */
function apercuSemaine() { if (!apercuAutorise() || !apercuVisible("sem1")) return; ouvrirSemaine("202701-2", { apercu: true }); }
function majVuesSemaine() {
  poserSemaine();
  document.querySelectorAll(".sem-ov").forEach(ov => { if (ov.apercu) return; const z = ov.querySelector(".sem-clas"), S = semDeCle(ov.dataset.cle); if (z && S.jeu) z.innerHTML = htmlClassementSemaine(S.cle, S.jeu, false); });
}

/* ---------- La carte « 🎯 Le petit jeu de la semaine » (Podium › Course, juste sous la carte du mini-jeu du mois) ---------- */
function htmlCarteSemaine() {
  const L = semSemaines(), moisTxt = [...new Set(L.map(S => SEM_MOIS[(S.mois % 100) - 1]))].join(" · "), note = semNote(); let moi = ""; try { moi = moiVrai() || ""; } catch (e) { }
  const lignes = L.map(S => {
    const B = SEM_DEFS[S.jeu], et = semEtatDe(S), w = semSrv(S.cle), l = semClassement(S.cle), i = l.findIndex(x => x.nom === moi), rec = semRecords()[S.cle];
    let det = "", act = "";
    if (et === "avenir") det = "🔒 ouvre le " + esc(semJourTxt(S.debut, true)) + ", 0 h";
    else if (et === "ouvert") { det = (i >= 0 ? "🏅 Ton record : <b>" + esc(avFmt(B, l[i].score)) + "</b> · <b>" + (i ? i + 1 + "e" : "1er") + "</b> sur " + l.length : typeof rec === "number" ? "🏅 Ton record : <b>" + esc(avFmt(B, rec)) + "</b>" : "Pas encore joué : à toi !") +
        (w && w.mesEssais ? " · " + esc(texteEssaisAv(w.mesEssais)) : "");
      if (semJouable(S.cle)) act = '<button type="button" class="btn acc sem-jouer" data-sem-jouer="' + S.cle + '">▶ Jouer</button>'; }
    else { const p = l[0]; det = p ? "🏁 Fini · 🥇 " + esc(p.nom) + (i > 0 ? " · toi " + (i + 1) + "e sur " + l.length : i === 0 ? " (toi !)" : " · tu n'as pas joué") : "🏁 Fini · personne n'a joué"; }
    return '<li class="sem-' + et + '"><span class="sem-i" aria-hidden="true">' + B.ico + '</span><span class="sem-t"><b>' + esc(B.nom) + "</b><small>Semaine " + S.s + " · " + esc(semJours(S)) + "</small><small class=\"sem-d\">" + det + "</small></span>" + act + "</li>";
  }).join("");
  return '<div class="sem-bh"><b>🎯 Le petit jeu de la semaine</b><small>' + moisTxt + " · un petit jeu par semaine, rejouable à l'infini pendant sa semaine</small></div>" +
    (note ? '<p class="sem-note" role="status">' + esc(note) + "</p>" : "") + "<ul class=\"sem-l\">" + lignes + "</ul>";
}
/** à l'ouverture (js/1-base.js, distribuerDemarrage) : la partie « semaine » de la grande question, prise une fois ; elle confirme l'heure même
    si l'horloge du téléphone retarde (aucune requête de plus : sans partie reçue et avant le 1/1 sur ce téléphone, rien n'est demandé) */
function semDemarrage() {
  if (semPeutCharger()) return chargerSemaine(SEM_SRV_T ? 30000 : 0);
  const r = typeof DEM_PARTS !== "undefined" && DEM_PARTS && DEM_PARTS.semaine;
  if (r && r.ok === true && !simulation() && !DEM_PRIS.semaine && Date.now() - DEM_T < DEM_VIE) { DEM_PRIS.semaine = true; SEM_SRV_T = Date.now(); recevoirSemaine(r); }
}
function poserSemaine() {
  try {
    const v = document.querySelector("#v-trophees"); let el = document.querySelector(".sem-bloc");
    if (!v || !semVisible()) { if (el) el.remove(); if (v && !SEM_HEURE && semPeutCharger()) chargerSemaine(SEM_SRV_T ? 30000 : 0); return; }   // l'heure pas encore confirmée : on la demande (sans rien montrer)
    const mj = document.querySelector(".mj-carte:not(.mj-ap)"), ancre = mj && v.contains(mj) ? mj : null;
    if (!el) { el = document.createElement("div"); el.className = "sem-bloc";
      el.addEventListener("click", e => { const t = e.target.closest && e.target.closest("[data-sem-jouer]"); if (t) ouvrirSemaine(t.dataset.semJouer); }); }
    if (ancre) { if (ancre.nextElementSibling !== el) ancre.after(el); } else if (el.parentNode !== v) v.prepend(el);   // sans carte du mini-jeu du mois à l'écran : en haut du Podium
    const h = htmlCarteSemaine(); if (el._h !== h) { el.innerHTML = h; el._h = h; }
    if (SOURCE === "api") chargerSemaine(SEM_SRV_T ? 30000 : 0);
  } catch (e) { /* jamais bloquant */ }
}
if (typeof window.rendreTrophees === "function") { const f0 = window.rendreTrophees; window.rendreTrophees = function () { const r = f0.apply(this, arguments); poserSemaine(); return r; }; }
if (typeof window.poserMJDOM === "function") { const f0 = window.poserMJDOM; window.poserMJDOM = function () { const r = f0.apply(this, arguments); poserSemaine(); return r; }; }
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && semEnLigne()) { chargerSemaine(60000); envoyerFileSemaine(); } });
window.addEventListener("online", () => { if (semEnLigne()) envoyerFileSemaine(); });
