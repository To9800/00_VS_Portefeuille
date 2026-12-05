/* Versus · 🗄️ LA RÉSERVE DES ANCIENS PETITS JEUX (désactivée le 04/12/2026, Théo : « 6-7 mécaniques repeintes, c'est lassant »)
   Ce fichier n'est PLUS chargé par l'appli (ni index.html, ni sw.js) : rien n'apparaît chez personne. Il est gardé tel quel pour resservir.
   Il contient :
   · le moteur des petits jeux « mécaniques de Noël repeintes » (jeuSemaine, sorti de js/17-semaine.js) et les 3 jeux Dune de janvier
     (🏜️ la glissade, 🌪️ la tempête de sable, ✨ l'Épice qui tombe) ;
   · les 33 petits jeux de février à décembre (Théo, 04/12/2026 : « tu me les calques avec un skin de chaque univers »), chacun = une mécanique
     des jeux de Noël (js/10-avent.js, jamais modifié) + le décor d'un univers + une variante (⚡ plus rapide, 🪞 miroir, 🙃 à l'envers,
     🌙 nuit, 🌬️ vent). Anciennes semaines : SEM_PREVU[mois][2, 3 ou 4].
   Pour en ressortir un : le recharger APRÈS js/17-semaine.js (balise script), puis le placer dans SEM_JEUX (js/17-semaine.js : n°1 ou n°2)
   ET au serveur : attention, le serveur (Semaine.js) ne vérifie plus ces anciens jeux (leurs plafonds et rejeux ont été retirés le 04/12 avec
   la formule V139) : il faudrait les réécrire sur la base commune (js/23-pj.js : gestes notés, partie rejouée au serveur).
   Test : outils-tests/tpetits-jeux.js (charge ce fichier à la main, vérifie que les 33 tiennent toujours debout en aperçu). */
"use strict";
/** l'ancienne clé de semaine d'un jeu (plafond demandé sans semaine) */
function semCleDe(id) { let r = ""; [SEM_JEUX, typeof SEM_PREVU !== "undefined" ? SEM_PREVU : {}].forEach(T => Object.keys(T).forEach(m => Object.keys(T[m]).forEach(s => { if (T[m][s] === id) r = m + "-" + s; }))); return r; }
/* ---------- 🗄️ RÉSERVE (04/12/2026) · le moteur des anciens petits jeux « mécaniques de Noël repeintes » (sortis de js/17-semaine.js) ---------- */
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

const SEM_AP_CLAS = { glissade: [["Pilote A", 4180], ["Pilote B", 2950], ["Pilote C", 1210]], tempete: [["Pilote B", 162], ["Pilote A", 140], ["Pilote C", 97]], epice: [["Pilote C", 88], ["Pilote A", 71], ["Pilote B", 39]] };
/* ---------- 🖼️ les personnages et objets : un emoji dessiné une fois dans une petite toile, puis recopié (rapide à chaque image) ---------- */
const PJ_EMO = new Map();
function pjEmo(c, ch, x, y, s, rot, a) {
  if (!ch) return; const k = ch + "|" + Math.round(s); let cv = PJ_EMO.get(k);
  if (!cv) { const D = Math.ceil(s * 1.5) * 2; cv = document.createElement("canvas"); cv.width = cv.height = D; const o = cv.getContext("2d");
    o.font = Math.round(s * 2) + "px 'Noto Color Emoji','Apple Color Emoji','Segoe UI Emoji',sans-serif"; o.textAlign = "center"; o.textBaseline = "middle"; o.fillText(ch, D / 2, D / 2 + s * .12);
    PJ_EMO.set(k, cv); }
  const w = cv.width / 2; c.save(); if (a !== undefined) c.globalAlpha *= a; c.translate(x, y); if (rot) c.rotate(rot); c.drawImage(cv, -w / 2, -w / 2, w, w); c.restore();
}
const pjH = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };   // un hasard fixe (le décor est le même pour tous)
const pjChoix = (l, i) => Array.isArray(l) ? l[Math.floor(pjH(i) * l.length) % l.length] : l;

/* ---------- 🌄 le décor : ciel, étoiles, lune, lointain qui défile (ox), sol, particules ---------- */
function pjFond(G, c, T, ox) {
  const g = c.createLinearGradient(0, 0, 0, G.H); g.addColorStop(0, T.ciel[0]); g.addColorStop(1, T.ciel[1]); c.fillStyle = g; c.fillRect(0, 0, G.W, G.H);
  if (T.etoiles) for (let i = 0; i < 46; i++) { c.globalAlpha = .35 + .5 * Math.abs(Math.sin(G.horloge * (.6 + pjH(i + 9)) + i)); c.fillStyle = "#FFFFFF"; c.fillRect(pjH(i) * G.W, pjH(i + 50) * (T.hY || 300) * .9, 1.6, 1.6); }
  c.globalAlpha = 1;
  if (T.lune) { c.fillStyle = T.lune; c.shadowColor = T.lune; c.shadowBlur = 24; c.beginPath(); c.arc(258, 64, 22, 0, 7); c.fill(); c.shadowBlur = 0; }
  if (T.loin) pjLoin(G, c, T, ox || 0);
  if (T.sol) { c.fillStyle = T.sol; c.fillRect(0, T.solY || 372, G.W, G.H); }
}
function pjLoin(G, c, T, ox) {
  const y0 = T.hY || 300, col = T.loinC || "rgba(0,0,0,.35)", t = G.horloge; c.fillStyle = col;
  const pas = (p, f) => { const d = ((ox * .35) % p + p) % p; for (let i = -1; i < G.W / p + 2; i++) f(i * p - d, i + Math.floor(ox * .35 / p)); };
  switch (T.loin) {
    case "tours": pas(74, (x, i) => { const w = 22 + pjH(i) * 16, h = 50 + pjH(i + 3) * 90; c.fillStyle = col; c.fillRect(x, y0 - h, w, h + 400);
      c.beginPath(); c.moveTo(x - 5, y0 - h); c.lineTo(x + w / 2, y0 - h - 30 - pjH(i + 7) * 20); c.lineTo(x + w + 5, y0 - h); c.fill();
      c.fillStyle = T.fen || "#FFD36E"; for (let k = 0; k < 3; k++) if (pjH(i * 7 + k) > .45) c.fillRect(x + w / 2 - 3, y0 - h + 14 + k * 22, 6, 9); }); break;
    case "montagnes": pas(90, (x, i) => { c.beginPath(); c.moveTo(x - 60, y0 + 400); c.lineTo(x + 30, y0 - 60 - pjH(i) * 90); c.lineTo(x + 120, y0 + 400); c.fill();
      if (T.neige) { c.fillStyle = T.neige; const hy = y0 - 60 - pjH(i) * 90; c.beginPath(); c.moveTo(x + 30, hy); c.lineTo(x + 14, hy + 26); c.lineTo(x + 46, hy + 26); c.fill(); c.fillStyle = col; } }); break;
    case "collines": c.beginPath(); c.moveTo(0, G.H); for (let x = 0; x <= G.W; x += 8) c.lineTo(x, y0 - 30 * Math.sin((x + ox * .35) / 60) - 16 * Math.sin((x + ox * .35) / 23)); c.lineTo(G.W, G.H); c.fill(); break;
    case "arbres": pas(36, (x, i) => { const h = 50 + pjH(i) * 50; c.beginPath(); c.moveTo(x, y0 - h); c.lineTo(x - 16, y0 + 4); c.lineTo(x + 16, y0 + 4); c.fill(); c.fillRect(x - 3, y0, 6, 400); }); c.fillRect(0, y0 + 2, G.W, 400); break;
    case "flottantes": pas(130, (x, i) => { const y = y0 - 120 + pjH(i) * 90 + Math.sin(t * .8 + i) * 6, w = 50 + pjH(i + 2) * 40;
      c.fillStyle = col; c.beginPath(); c.ellipse(x, y, w, 16, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(x - w * .8, y); c.lineTo(x, y + 50 + pjH(i + 4) * 30); c.lineTo(x + w * .8, y); c.fill();
      c.strokeStyle = T.fen || "#5FE3C0"; c.lineWidth = 1.5; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(x + k * 12, y + 8); c.lineTo(x + k * 12 + 3, y + 30 + pjH(i + k) * 30); c.stroke(); } }); break;
    case "ville": pas(48, (x, i) => { const h = 40 + pjH(i) * 70; c.fillStyle = col; c.fillRect(x, y0 - h, 42, h + 400); c.fillStyle = T.fen || "#FFD36E";
      for (let k = 0; k < 6; k++) if (pjH(i * 11 + k) > .55) c.fillRect(x + 6 + (k % 2) * 18, y0 - h + 8 + Math.floor(k / 2) * 16, 10, 8); }); break;
    case "mur": c.fillRect(0, y0 - 150, G.W, 400); c.strokeStyle = "rgba(0,0,0,.18)"; c.lineWidth = 1;
      for (let r = 0; r < 12; r++) { const y = y0 - 150 + r * 14; c.beginPath(); c.moveTo(0, y); c.lineTo(G.W, y); c.stroke(); for (let x = (r % 2) * 20 - ((ox * .35) % 40); x < G.W; x += 40) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 14); c.stroke(); } } break;
    case "vagues": for (let k = 0; k < 4; k++) { c.fillStyle = k % 2 ? col : (T.loinC2 || col); c.globalAlpha = .55 + k * .12; c.beginPath(); c.moveTo(0, G.H);
      for (let x = 0; x <= G.W; x += 8) c.lineTo(x, y0 + k * 20 + 6 * Math.sin(x / 26 + t * (1 + k * .3) + k + ox * .02)); c.lineTo(G.W, G.H); c.fill(); } c.globalAlpha = 1; break;
    case "cuisine": for (let x = 0; x < G.W; x += 26) for (let y = 0; y < y0; y += 26) { c.fillStyle = (x / 26 + y / 26) % 2 ? col : (T.loinC2 || "rgba(255,255,255,.12)"); c.fillRect(x, y, 26, 26); }
      c.fillStyle = "#6B4423"; c.fillRect(0, y0 - 6, G.W, 8); break;
    case "nebuleuse": [[80, 120, "#7A3CFF"], [240, 200, "#FF4FA3"], [160, 300, "#2FD3FF"]].forEach(([x, y, k], i) => { const r = c.createRadialGradient(x, y, 0, x, y, 130); r.addColorStop(0, k + "66"); r.addColorStop(1, k + "00"); c.fillStyle = r; c.fillRect(0, 0, G.W, G.H); });
      c.strokeStyle = "rgba(255,255,255,.12)"; c.lineWidth = 1; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(160, 200, 40 + k * 34 + (t * 12) % 34, 0, 7); c.stroke(); } break;
    case "riviere": c.fillStyle = T.loinC2 || "#5A2E14"; c.fillRect(0, y0 - 10, G.W, 400); c.strokeStyle = "rgba(255,220,180,.25)"; c.lineWidth = 2;
      for (let k = 0; k < 4; k++) { c.beginPath(); for (let x = 0; x <= G.W; x += 10) c.lineTo(x, y0 + k * 18 + 4 * Math.sin(x / 20 + t * 2 + k)); c.stroke(); }
      pas(80, (x, i) => { c.strokeStyle = "#E9E2D0"; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y0 - 10); c.lineTo(x, y0 - 70 - pjH(i) * 40); c.stroke();
        c.fillStyle = ["#FF5C8A", "#7CE0FF", "#FFD23F"][i % 3 < 0 ? 0 : i % 3]; c.beginPath(); c.arc(x, y0 - 78 - pjH(i) * 40, 13, 0, 7); c.fill(); }); break;
    case "terrier": c.fillStyle = col; c.fillRect(0, 0, 34, G.H); c.fillRect(G.W - 34, 0, 34, G.H); c.strokeStyle = T.fen || "#5A3A1E"; c.lineWidth = 2;
      for (let k = 0; k < 9; k++) { const y = ((k * 52 - ox * .6) % 470 + 470) % 470 - 30; c.beginPath(); c.moveTo(34, y); c.quadraticCurveTo(52, y + 14, 46, y + 30); c.stroke(); c.beginPath(); c.moveTo(G.W - 34, y + 20); c.quadraticCurveTo(G.W - 54, y + 34, G.W - 46, y + 52); c.stroke(); } break;
  }
}
function pjParticules(G, c, P) {
  if (!P || reduit) return; c.fillStyle = P.col;
  for (let i = 0; i < P.n; i++) { const x = ((pjH(i) * 360 + G.horloge * (P.vx || 0) * (.6 + pjH(i + 3))) % 360 + 360) % 360 - 20, y = ((pjH(i + 40) * 440 + G.horloge * (P.vy || 0) * (.6 + pjH(i + 7))) % 440 + 440) % 440 - 20;
    if (P.emo) pjEmo(c, P.emo, x, y, P.r || 10, G.horloge + i, .7); else { c.globalAlpha = .4 + .4 * pjH(i + 2); c.beginPath(); c.arc(x, y, (P.r || 1.6) * (.6 + pjH(i + 5)), 0, 7); c.fill(); } }
  c.globalAlpha = 1;
}
/* ---------- 🌙 la nuit : tout est sombre, sauf autour de soi (et ce qui brille) ---------- */
let PJ_NUIT = null;
function pjNuit(G, c, trous, a) {
  if (!PJ_NUIT) { PJ_NUIT = document.createElement("canvas"); PJ_NUIT.width = G.W * 2; PJ_NUIT.height = G.H * 2; }
  const o = PJ_NUIT.getContext("2d"); o.setTransform(2, 0, 0, 2, 0, 0); o.globalCompositeOperation = "source-over"; o.clearRect(0, 0, G.W, G.H);
  o.fillStyle = "rgba(4,6,18," + (a || .86) + ")"; o.fillRect(0, 0, G.W, G.H); o.globalCompositeOperation = "destination-out";
  trous.forEach(h => { o.save(); o.translate(h.x, h.y); if (h.sy) o.scale(1, h.sy); const r = o.createRadialGradient(0, 0, 0, 0, 0, h.r); r.addColorStop(0, "rgba(0,0,0,1)"); r.addColorStop(.55, "rgba(0,0,0,.85)"); r.addColorStop(1, "rgba(0,0,0,0)"); o.fillStyle = r; o.beginPath(); o.arc(0, 0, h.r, 0, 7); o.fill(); o.restore(); });
  c.drawImage(PJ_NUIT, 0, 0, G.W, G.H);
}
const pjMiroir = (T, x) => T.v === "miroir" ? 320 - x : x;
function pjFantHalo(c, x, y, or) { if (!or) return; c.fillStyle = "rgba(255,210,60,.55)"; c.beginPath(); c.arc(x, y, 26, 0, 7); c.fill(); }

/* ---------- 🎨 un dessin par mécanique ; T = le thème du jeu ---------- */
const PJ_DESSIN = {
  cadeaux(G, c, dt, T) { const S = G.s, m = x => pjMiroir(T, x); pjFond(G, c, T, G.horloge * 20); pjParticules(G, c, T.part);
    pjEmo(c, T.e.lanceur, m(S.tx || 160), 52 + Math.sin(G.horloge * 3) * 3, 40, Math.sin(G.horloge * 2) * .12);
    S.l.forEach(o => o.ch ? pjEmo(c, T.e.mauvais, m(o.x), o.y, 26, Math.sin(o.y / 30) * .4) : pjEmo(c, pjChoix(T.e.bon, Math.round(o.ts * 100)), m(o.x), o.y, 28, Math.sin(o.y / 40) * .2));
    avDessinFantomes(G, c);
    c.fillStyle = "rgba(0,0,0,.25)"; c.beginPath(); c.ellipse(m(S.hx), 382, 34, 7, 0, 0, 7); c.fill();
    pjEmo(c, T.e.joueur, m(S.hx), 354, 50);
    c.save(); if (T.v === "miroir") { c.translate(320, 0); c.scale(-1, 1); } avMajEclats(G, c, dt); c.restore(); },
  cheminees(G, c, dt, T) { const S = G.s; c.save(); if (T.v === "envers") { c.translate(0, G.H); c.scale(1, -1); }
    pjFond(G, c, T, S.d); pjParticules(G, c, T.part);
    S.o.forEach(o => { const h = o.cy - o.gap / 2, b = o.cy + o.gap / 2;
      [[0, h], [b, G.H]].forEach(([y1, y2], k) => { c.fillStyle = T.col; c.fillRect(o.x - 26, y1, 52, y2 - y1); c.fillStyle = "rgba(0,0,0,.22)"; c.fillRect(o.x + 14, y1, 12, y2 - y1);
        c.strokeStyle = "rgba(0,0,0,.18)"; c.lineWidth = 1; for (let y = y1 + 12; y < y2; y += 16) { c.beginPath(); c.moveTo(o.x - 26, y); c.lineTo(o.x + 26, y); c.stroke(); }
        const cy = k ? y1 : y2; c.fillStyle = T.colCap || T.col; avRond(c, o.x - 32, k ? cy : cy - 14, 64, 14, 4); c.fill();
        if (T.e.cap) pjEmo(c, T.e.cap, o.x, k ? cy - 12 : cy + 12, 22, k ? 0 : Math.PI); }); });
    c.save(); c.translate(80, S.y); c.rotate(avBorne(S.vy / 900, -.4, .5)); pjEmo(c, T.e.joueur, 0, 0, 34, 0, G.inv > 0 && G.inv < AV_INVINCIBLE ? .5 + .5 * Math.sin(G.horloge * 30) : 1); c.restore();
    c.restore(); semFantomesScore(G, c); },
  boules(G, c, dt, T) { const S = G.s; pjFond(G, c, T, G.horloge * 6); c.fillStyle = T.terre; c.fillRect(0, 150, G.W, G.H - 150); pjParticules(G, c, T.part);
    S.tr.forEach(t => { c.save(); c.beginPath(); c.rect(t.x - 50, t.y - 92, 100, 92); c.clip();
      if (t.type) pjEmo(c, t.type === "lutin" ? pjChoix(T.e.cible, Math.round(t.t0 * 10)) : T.e.piege, t.x, t.y + 6 - t.h * 46, 46);
      c.restore(); c.fillStyle = T.cache; c.beginPath(); c.ellipse(t.x, t.y + 4, 48, 20, 0, Math.PI, 0); c.fill(); c.fillStyle = "rgba(0,0,0,.2)"; c.beginPath(); c.ellipse(t.x, t.y + 6, 48, 8, 0, 0, Math.PI); c.fill();
      if (T.e.cacheDeco) pjEmo(c, T.e.cacheDeco, t.x + 30, t.y - 6, 16); });
    S.spl.forEach(s => pjEmo(c, T.e.coup || "💥", s.x, s.y, 30 * (1.2 - s.v), 0, Math.min(1, s.v * 2.5))); semFantomesScore(G, c); },
  flocons(G, c, dt, T) { const S = G.s; pjFond(G, c, T, G.horloge * 8); pjParticules(G, c, T.part);
    if (T.v === "vent" && S.vent) { c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 1.5; for (let i = 0; i < 9; i++) { const y = 70 + pjH(i) * 280, x = ((pjH(i + 3) * 400 + G.horloge * S.vent * 4) % 400 + 400) % 400 - 40; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sign(S.vent) * 34, y); c.stroke(); } }
    c.fillStyle = T.base || "rgba(0,0,0,.3)"; c.fillRect(0, G.H - 26, G.W, 26); if (T.e.base) for (let x = 14; x < G.W; x += 34) pjEmo(c, T.e.base, x, G.H - 20, 18);
    S.f.forEach(f => pjEmo(c, f.or ? T.e.or : pjChoix(T.e.bon, Math.round(f.t0 * 100)), f.x, f.y, f.r * 2.1, Math.sin(G.horloge * 2 + f.w) * .3));
    if (T.v === "nuit") pjNuit(G, c, S.f.map(f => ({ x: f.x, y: f.y, r: f.or ? 64 : 52 })).concat([{ x: 160, y: G.H, r: 70, sy: .5 }]), .9);
    avMajEclats(G, c, dt); semFantomesScore(G, c); },
  livraison(G, c, dt, T) { const S = G.s; pjFond(G, c, T, S.d); pjParticules(G, c, T.part); c.fillStyle = T.sol2 || "#2A2A2A"; c.fillRect(0, G.H - 40, G.W, 40);
    S.m.forEach((m, k) => { const y = G.H - 40 - m.h, i = Math.round(m.p);
      c.fillStyle = pjChoix(T.bat, i); c.fillRect(m.x, y, 70, m.h + 10); c.fillStyle = "rgba(0,0,0,.18)"; c.fillRect(m.x + 56, y, 14, m.h + 10);
      c.fillStyle = T.toit; if (T.toitForme === "plat") c.fillRect(m.x - 4, y - 6, 78, 8); else { c.beginPath(); c.moveTo(m.x - 6, y + 2); c.lineTo(m.x + 35, y - 20); c.lineTo(m.x + 76, y + 2); c.fill(); }
      c.fillStyle = m.servie ? (T.fen || "#FFD36E") : m.ratee ? "#2A2F3A" : "rgba(0,0,0,.35)"; c.fillRect(m.x + 12, y + 18, 14, 14); c.fillRect(m.x + 44, y + 18, 14, 14); });
    S.m.forEach(m => { const y = G.H - 40 - m.h, x = m.x + m.cx; c.fillStyle = T.chem; c.fillRect(x - 11, y - 26, 22, 28); c.fillStyle = "rgba(0,0,0,.25)"; c.fillRect(x - 13, y - 28, 26, 5);
      pjEmo(c, m.servie ? T.e.servi : T.e.cible, x, y - 36, 20); });
    S.c.forEach(o => pjEmo(c, T.e.colis, o.x, o.y, 18, o.vy / 400));
    pjEmo(c, T.e.joueur, 80, 70 + (reduit ? 0 : Math.sin(G.horloge * 3) * 4), 40); avMajEclats(G, c, dt); semFantomesScore(G, c); },
  luge(G, c, dt, T) { const S = G.s; c.fillStyle = T.plan; c.fillRect(0, 0, G.W, G.H);
    c.strokeStyle = T.rides || "rgba(0,0,0,.08)"; c.lineWidth = 2; const dd = S.d % 44;
    for (let k = -1; k < 11; k++) { const y = k * 44 - dd + 30; c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= G.W; x += 40) c.quadraticCurveTo(x + 20, y + (k % 2 ? 7 : -7), x + 40, y); c.stroke(); }
    if (T.loin === "terrier") pjLoin(G, c, T, S.d);
    if (T.e.bord) for (let k = 0; k < 6; k++) { const y = ((k * 90 - S.d) % 540 + 540) % 540 - 60; pjEmo(c, pjChoix(T.e.bord, k), 10, y, 22); pjEmo(c, pjChoix(T.e.bord, k + 3), 310, y + 45, 22); }
    c.strokeStyle = T.trace || "rgba(0,0,0,.25)"; c.lineWidth = 3; [-6, 6].forEach(dx => { c.beginPath(); S.tr.forEach((p, i) => i ? c.lineTo(p[0] + dx, p[1]) : c.moveTo(p[0] + dx, p[1])); c.stroke(); });
    S.o.forEach(o => pjEmo(c, o.roc ? T.e.obst[1] : T.e.obst[0], o.x, o.y, o.r * 2.2, Math.sin(o.t0 * 7) * .3));
    avDessinFantomes(G, c);
    pjEmo(c, T.e.joueur, S.x, 104, 34, avBorne((S.c - S.x) / 120, -.5, .5), G.inv > 0 && G.inv < AV_INVINCIBLE ? .5 + .5 * Math.sin(G.horloge * 30) : 1);
    pjParticules(G, c, T.part);
    if (T.v === "nuit") pjNuit(G, c, [{ x: S.x, y: 104, r: 46 }, { x: S.x, y: 250, r: 150, sy: 1.25 }], .88); },
  biscuits(G, c, dt, T) { const S = G.s; pjFond(G, c, T, G.horloge * 10); pjParticules(G, c, T.part);
    pjEmo(c, T.e.source, 160, 66, 54, Math.sin(G.horloge * 2) * .08);
    [[70, 0], [250, 1]].forEach(([x, k]) => { c.fillStyle = T.bac; c.beginPath(); c.ellipse(x, 340, 58, 16, 0, 0, 7); c.fill(); c.strokeStyle = "rgba(0,0,0,.2)"; c.lineWidth = 2; c.beginPath(); c.ellipse(x, 340, 46, 11, 0, 0, 7); c.stroke();
      pjEmo(c, T.e.tri[k][0], x - 36, 378, 16); avTexte(c, T.tri[k], x - 24, 380, 12, T.triTxt || "#fff", "left");
      for (let i = 0; i < Math.min(5, S.ok[k]); i++) pjEmo(c, T.e.tri[k][i % T.e.tri[k].length], x - 24 + i * 12, 332 - i * 2, 16); });
    c.setLineDash([5, 7]); c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 2; c.beginPath(); c.moveTo(160, 120); c.lineTo(160, 390); c.stroke(); c.setLineDash([]);
    if (S.brule) { pjEmo(c, T.e.rate || "💨", S.brule.x, S.brule.y, 40, 0, Math.min(1, S.brule.v * 2.5)); }
    if (S.b) pjEmo(c, pjChoix(T.e.tri[S.b.k], S.b.i * 7), S.b.x, S.b.y, 46, S.b.a);
    avMajEclats(G, c, dt); semFantomesScore(G, c); }
};
/* ---------- 🎛️ les plafonds (une partie au-dessus est refusée, comme pour janvier ; le serveur devra avoir les mêmes) ---------- */
function pjFloconsMax(id, cle, d) {   // le maximum EXACT, comme semTempeteMax, avec la graine de CE jeu
  const rp = avParcours("sem·" + id + "·" + cle), F = { t: -1e9, q: [] }; let tn = 0, tot = 0;
  while (tn <= d) { rp(); const v = Math.min(700, 45 + rp() * 40 + tn * 2.2); rp(); const or = rp() < .12; rp();
    if (avFile(F, tn, [tn + AV_REACTION, tn + 316 / v - .03])) { tot += or ? 3 : 1; tn += tn < 73.85 ? Math.max(.12, .6 - tn * .0065) : Math.max(.02, .12 - (tn - 73.85) * .0005); } else tn += .04; }
  return tot;
}
const PJ_PLAFOND = {
  cadeaux: () => d => Math.ceil(20 + Math.min(5.5 * d, 2 * d + .03 * d * d)), luge: () => d => Math.floor(avLugeD(d + 1) / 10) + 10,
  flocons: id => (d, cle) => pjFloconsMax(id, cle || semCleDe(id), d + .01), cheminees: () => d => Math.ceil(d * 3) + 3,
  boules: () => d => Math.ceil(d * 40) + 10, livraison: () => d => Math.ceil(d * 5) + 5, biscuits: () => d => Math.ceil(d * 10) + 5
};
const PJ_VAR = { vite: "⚡ Plus rapide", miroir: "🪞 Miroir : gauche et droite inversées", envers: "🙃 Tout est à l'envers", nuit: "🌙 De nuit : on n'y voit que de près", vent: "🌬️ Le vent fait dériver" };

/* ---------- 📜 les 33 jeux : mécanique de Noël + univers + variante ---------- */
const PJ = [
  // ——— février · le château des sorciers (hiboux, balais, lumière de bougies)
  [202702, 2, "hiboux", "flocons", { nom: "Le courrier des hiboux", ico: "🦉", unite: "lettres", v: "vent",
    aide: "Les lettres pleuvent sur la grande salle : touche-les avant qu'elles ne touchent le sol. Les lettres au sceau d'or valent 3 ! Le vent les fait dériver. 3 vies.",
    ciel: ["#141A3A", "#3E3F73"], etoiles: true, lune: "#FFF3C4", loin: "tours", loinC: "#0E1230", fen: "#FFC94A", hY: 330, base: "#2A1E14", part: { n: 14, col: "#FFE9A8", vy: -12, r: 1.4 },
    e: { bon: ["✉️", "📜"], or: "🪶", base: "🕯️" } }],
  [202702, 3, "balai", "cheminees", { nom: "Le vol au-dessus des tours", ico: "🧹", unite: "tours",
    aide: "Touche l'écran pour remonter sur ton balai : passe entre les tours du château sans les toucher. 3 vies : chaque choc en coûte une.",
    ciel: ["#0B1030", "#33336A"], etoiles: true, lune: "#FFF3C4", loin: "montagnes", loinC: "#121637", hY: 360, col: "#5B5470", colCap: "#7A6F90", part: { n: 10, col: "#FFE9A8", vx: -18, r: 1.2 },
    e: { joueur: "🧙", cap: "🕯️" } }],
  [202702, 4, "choixpeau", "biscuits", { nom: "Le choixpeau répartit", ico: "🎩", unite: "élèves", v: "vite", k: 1.12,
    aide: "Le choixpeau envoie chaque élève dans sa maison : touche à gauche pour le lion, à droite pour le serpent. 3 vies : une erreur ou un élève oublié en coûte une. Un peu plus rapide que Noël !",
    ciel: ["#2A1E3A", "#4A3048"], loin: "tours", loinC: "rgba(0,0,0,.35)", fen: "#FFC94A", hY: 250, bac: "#E9DCC0", triTxt: "#FFE9C2", tri: ["lion", "serpent"], part: { n: 12, col: "#FFE9A8", vy: -10 },
    e: { source: "🎩", tri: [["🦁", "🟥"], ["🐍", "🟩"]], rate: "💨" } }],
  // ——— mars · de l'autre côté du miroir (cartes, chat qui sourit, terrier)
  [202703, 2, "cartes", "cadeaux", { nom: "La pluie de cartes", ico: "🃏", unite: "cartes", v: "miroir",
    aide: "Les cartes de la Reine tombent : glisse le chapeau pour attraper les cœurs, évite les piques ! De l'autre côté du miroir, gauche et droite sont inversées. 3 vies.",
    ciel: ["#FFD6E8", "#B9E6FF"], loin: "collines", loinC: "#7BC67B", hY: 330, sol: "#5FA85F", solY: 380, part: { n: 10, emo: "🌹", vx: 8, vy: 20, r: 8 },
    e: { lanceur: "👸", bon: ["♥️", "🃏"], mauvais: "♠️", joueur: "🎩" } }],
  [202703, 3, "chat", "boules", { nom: "Le chat qui sourit", ico: "😺", unite: "chats",
    aide: "Le chat sourit dans les rosiers puis disparaît : touche-le avant qu'il ne s'efface ! Pas le flamant de la Reine. 3 vies : un chat échappé ou un flamant touché en coûte une.",
    ciel: ["#F7C6E0", "#C9F0D8"], loin: "collines", loinC: "#9AD39A", hY: 160, terre: "#78B86C", cache: "#3E8E41", coup: "✨",
    e: { cible: ["😺", "😸"], piege: "🦩", cacheDeco: "🌹" } }],
  [202703, 4, "terrier", "luge", { nom: "La chute dans le terrier", ico: "🐇", unite: "m", v: "vite", k: 1.1,
    aide: "Tu tombes dans le terrier : glisse le doigt pour éviter les horloges et les théières qui remontent. 3 vies. Ça tombe de plus en plus vite !",
    plan: "#6B4A2E", rides: "rgba(0,0,0,.12)", loin: "terrier", loinC: "#4A311C", fen: "#2E1E10", trace: "rgba(255,230,200,.25)",
    e: { joueur: "👧", obst: ["⏰", "🫖"], bord: ["🍄", "🗝️", "🃏"] } }],
  // ——— avril · la terre du milieu (anneau, feux d'alerte, forêts)
  [202704, 2, "gue", "luge", { nom: "La fuite vers le gué", ico: "🐎", unite: "m",
    aide: "Galope vers le gué : glisse le doigt pour éviter les arbres et les rochers. 3 vies : chaque choc en coûte une. Ça accélère sans fin !",
    plan: "#5E7A3A", rides: "rgba(0,0,0,.1)", trace: "rgba(60,40,20,.35)",
    e: { joueur: "🐎", obst: ["🌲", "🪨"], bord: ["🌿", "🍂"] } }],
  [202704, 3, "feux", "livraison", { nom: "Les feux d'alerte", ico: "🔥", unite: "feux", v: "vite", k: 1.08,
    aide: "L'aigle survole les sommets : touche pour lâcher une flamme pile dans chaque brasier. 3 vies : un brasier qui passe sans s'allumer en coûte une.",
    ciel: ["#2B2A4A", "#C97A4A"], loin: "montagnes", loinC: "#3A3248", neige: "#E9E6F0", hY: 300, sol2: "#4A4038", bat: ["#7A6F66", "#8A7E70", "#6A6058"], toit: "#5A5048", toitForme: "plat", chem: "#5A4A40", fen: "#FFB347",
    e: { joueur: "🦅", colis: "🔥", cible: "🪵", servi: "🔥" } }],
  [202704, 4, "anneau", "flocons", { nom: "Les flèches dans la nuit", ico: "🏹", unite: "flèches", v: "nuit",
    aide: "Les flèches pleuvent sur la forteresse, dans la nuit : touche-les avant qu'elles ne tombent ! L'anneau d'or vaut 3. On ne voit que ce qui brille. 3 vies.",
    ciel: ["#0C1018", "#2A2E3A"], etoiles: true, loin: "montagnes", loinC: "#161A24", hY: 320, base: "#3A3A40", part: { n: 8, col: "#FFAA55", vy: -20 },
    e: { bon: ["🏹", "🗡️"], or: "💍", base: "🛡️" } }],
  // ——— mai · la planète bleue (montagnes flottantes, graines lumineuses)
  [202705, 2, "ikran", "cheminees", { nom: "Le vol entre les montagnes flottantes", ico: "🐉", unite: "passages", v: "vite", k: 1.05,
    aide: "Touche l'écran pour remonter : vole entre les montagnes flottantes sans les toucher. 3 vies : chaque choc en coûte une.",
    ciel: ["#0E3A5A", "#4FB3C9"], loin: "flottantes", loinC: "rgba(20,60,60,.6)", fen: "#5FE3C0", hY: 330, col: "#3E6A4A", colCap: "#5FA070", part: { n: 16, col: "#B8FFF0", vx: -10, vy: -6, r: 1.6 },
    e: { joueur: "🐉", cap: "🌿" } }],
  [202705, 3, "semences", "flocons", { nom: "Les semences de l'Arbre", ico: "🌱", unite: "semences", v: "vent",
    aide: "Les graines sacrées descendent de l'Arbre : touche-les avant qu'elles ne touchent le sol. Les dorées valent 3 ! Le vent les fait dériver. 3 vies.",
    ciel: ["#071A2E", "#123E4A"], etoiles: true, loin: "arbres", loinC: "#0A2A2A", hY: 340, base: "#0E3A2A", part: { n: 22, col: "#7CF7FF", vy: -8, vx: 4, r: 1.8 },
    e: { bon: ["🪼", "🌱"], or: "🌟", base: "🍄" } }],
  [202705, 4, "fruits", "cadeaux", { nom: "La cueillette de la forêt", ico: "🍇", unite: "fruits",
    aide: "Le grand oiseau lâche des fruits : glisse le panier pour les attraper, évite les scorpions. 3 vies : un fruit perdu ou un scorpion attrapé en coûte une.",
    ciel: ["#0A2A3A", "#1E6A5A"], loin: "arbres", loinC: "#0A3A30", hY: 330, sol: "#0E4A3A", solY: 378, part: { n: 18, col: "#7CF7FF", vy: -10, r: 1.6 },
    e: { lanceur: "🦜", bon: ["🍇", "🫐", "🍈"], mauvais: "🦂", joueur: "🧺" } }],
  // ——— juin · la galaxie lointaine (vaisseaux, droïdes, cristaux)
  [202706, 2, "asteroides", "luge", { nom: "Le champ d'astéroïdes", ico: "☄️", unite: "km", v: "vite", k: 1.12,
    aide: "Pilote ton vaisseau dans le champ d'astéroïdes : glisse le doigt pour les éviter. 3 vies. Plus rapide que d'habitude !",
    plan: "#0A0E1E", rides: "rgba(120,160,255,.06)", trace: "rgba(120,200,255,.5)", part: { n: 40, col: "#FFFFFF", vy: -120, r: 1 },
    e: { joueur: "🚀", obst: ["🪨", "☄️"], bord: ["🛰️", "🪐", "✨"] } }],
  [202706, 3, "droides", "boules", { nom: "Les droïdes en embuscade", ico: "🤖", unite: "droïdes",
    aide: "Les droïdes surgissent derrière les caisses : touche-les avant qu'ils ne se cachent ! Pas l'astronaute, c'est un allié. 3 vies.",
    ciel: ["#1A1E2A", "#3A4258"], loin: "ville", loinC: "#22283A", fen: "#7FD3FF", hY: 160, terre: "#4A5060", cache: "#6A7080", coup: "⚡",
    e: { cible: ["🤖", "👾"], piege: "🧑‍🚀", cacheDeco: "🔩" } }],
  [202706, 4, "cristaux", "biscuits", { nom: "Le tri des cristaux", ico: "💎", unite: "cristaux", v: "vite", k: 1.15,
    aide: "La mine livre des cristaux : touche à gauche pour les bleus, à droite pour les rouges. 3 vies : une erreur ou un cristal oublié en coûte une. Plus rapide !",
    ciel: ["#0A0E1E", "#2A3050"], etoiles: true, loin: "nebuleuse", hY: 300, bac: "#3A4060", triTxt: "#CFE6FF", tri: ["bleus", "rouges"],
    e: { source: "🛸", tri: [["💎", "🔷", "🔵"], ["🔴", "♦️", "🟥"]], rate: "💥" } }],
  // ——— juillet · la cuisine du grand chef (ingrédients, service)
  [202707, 2, "ingredients", "cadeaux", { nom: "Les ingrédients qui volent", ico: "🍅", unite: "ingrédients",
    aide: "Le petit chef lance les ingrédients du haut de l'étagère : glisse la casserole pour les attraper, évite les balais. 3 vies.",
    ciel: ["#FFF3E0", "#FFD9B0"], loin: "cuisine", loinC: "#F2E6D0", loinC2: "#E0D0B0", hY: 360, sol: "#B5651D", solY: 380,
    e: { lanceur: "🐀", bon: ["🍅", "🧀", "🍄", "🧄"], mauvais: "🧹", joueur: "🍲" } }],
  [202707, 3, "service", "biscuits", { nom: "Sucré ou salé ?", ico: "🧀", unite: "plats", v: "vite", k: 1.1,
    aide: "Les plats sortent du four : touche à gauche pour le salé, à droite pour le sucré. 3 vies : une erreur ou un plat oublié en coûte une.",
    ciel: ["#FFF3E0", "#F2D0A0"], loin: "cuisine", loinC: "#F7EEDD", loinC2: "#E8D8B8", hY: 250, bac: "#FFFFFF", triTxt: "#7A3B2A", tri: ["salé", "sucré"],
    e: { source: "🧑‍🍳", tri: [["🧀", "🥖", "🍅", "🍄"], ["🍰", "🍓", "🍫", "🍮"]], rate: "💨" } }],
  [202707, 4, "tables", "livraison", { nom: "Le grand service", ico: "🍽️", unite: "tables",
    aide: "Du lustre, le petit chef lâche un plat pile sur chaque table qui passe. 3 vies : une table servie trop tard en coûte une. Ça accélère sans fin !",
    ciel: ["#3A1E14", "#7A4A2A"], loin: "cuisine", loinC: "#5A3420", loinC2: "#4A2A18", hY: 220, sol2: "#3A2418", bat: ["#F7EEDD", "#EFE2C8"], toit: "#B5651D", toitForme: "plat", chem: "#E8E0D0", fen: "#FFD36E",
    e: { joueur: "🐀", colis: "🍲", cible: "🍽️", servi: "⭐" } }],
  // ——— août · la petite ville et l'autre monde (vélos, guirlandes, envers)
  [202708, 2, "lumieres", "flocons", { nom: "Les lumières qui parlent", ico: "💡", unite: "lumières", v: "nuit",
    aide: "Dans le noir, les ampoules tombent de la guirlande : touche-les avant qu'elles ne s'écrasent. Les rouges valent 3 ! On ne voit que ce qui brille. 3 vies.",
    ciel: ["#120A14", "#2A1420"], loin: "ville", loinC: "#1A0E16", fen: "#FFB347", hY: 340, base: "#2A1A14",
    e: { bon: ["💡"], or: "🔴", base: "🪴" } }],
  [202708, 3, "velos", "luge", { nom: "La fuite à vélo", ico: "🚲", unite: "m", v: "nuit",
    aide: "Fonce à vélo dans la forêt, de nuit : glisse le doigt pour éviter les arbres et les barrières. Seul ton phare éclaire. 3 vies.",
    plan: "#1E2A1A", rides: "rgba(255,255,255,.05)", trace: "rgba(200,200,160,.3)",
    e: { joueur: "🚲", obst: ["🌲", "🚧"], bord: ["🌲", "🍂"] } }],
  [202708, 4, "envers", "cheminees", { nom: "L'Envers", ico: "🙃", unite: "passages", v: "envers",
    aide: "Tout est à l'envers ! Touche l'écran pour te propulser et passe entre les lianes de l'autre monde. 3 vies : chaque choc en coûte une.",
    ciel: ["#0A0E1A", "#2A1A2E"], loin: "ville", loinC: "#160E1E", fen: "#5A2A4A", hY: 340, col: "#3A2A3A", colCap: "#5A3A4A", part: { n: 26, col: "#C9B8D8", vy: 14, vx: 6, r: 1.4 },
    e: { joueur: "🧒", cap: "🕸️" } }],
  // ——— septembre · l'odyssée (mer, cyclope, dieux)
  [202709, 2, "ecueils", "luge", { nom: "Entre les écueils", ico: "⛵", unite: "milles", v: "vite", k: 1.08,
    aide: "Dirige le navire entre les rochers et les tourbillons : glisse le doigt. 3 vies : chaque choc en coûte une. Ça accélère sans fin !",
    plan: "#1F6FA8", rides: "rgba(255,255,255,.18)", trace: "rgba(255,255,255,.55)",
    e: { joueur: "⛵", obst: ["🌀", "🪨"], bord: ["🐬", "🐚"] } }],
  [202709, 3, "moutons", "boules", { nom: "Les moutons du cyclope", ico: "🐑", unite: "moutons",
    aide: "Les moutons sortent de derrière les rochers : touche-les pour t'y accrocher et fuir la grotte ! Pas l'œil du cyclope. 3 vies.",
    ciel: ["#3A2E22", "#7A6040"], loin: "montagnes", loinC: "#4A3A2A", hY: 160, terre: "#8A7050", cache: "#6A5A48", coup: "💨",
    e: { cible: ["🐑", "🐏"], piege: "👁️", cacheDeco: "🪨" } }],
  [202709, 4, "outres", "cadeaux", { nom: "Le cadeau des vents", ico: "🏺", unite: "amphores",
    aide: "Le dieu des vents lâche des amphores : glisse le navire pour les attraper, évite les éclairs. 3 vies.",
    ciel: ["#6FB8E8", "#D8F0FF"], loin: "vagues", loinC: "#2E7DB8", loinC2: "#1F5F98", hY: 340, part: { n: 6, emo: "☁️", vx: 14, r: 14 },
    e: { lanceur: "🌬️", bon: ["🏺", "🍇", "🫒"], mauvais: "⚡", joueur: "⛵" } }],
  // ——— octobre · la chocolaterie (rivière de chocolat, bonbons, ticket d'or)
  [202710, 2, "chocolat", "cadeaux", { nom: "Les tablettes en cascade", ico: "🍫", unite: "tablettes", v: "vite", k: 1.1,
    aide: "La machine lâche des tablettes : glisse le chariot pour les attraper, évite les vers ! 3 vies. Plus rapide que d'habitude.",
    ciel: ["#FFE8F0", "#FFD0E0"], loin: "riviere", loinC2: "#6A3418", hY: 330, sol: "#5A2E14", solY: 380,
    e: { lanceur: "🏭", bon: ["🍫", "🍬", "🍭"], mauvais: "🐛", joueur: "🛒" } }],
  [202710, 3, "bonbons", "biscuits", { nom: "Le tri des bonbons", ico: "🍭", unite: "bonbons", v: "vite", k: 1.15,
    aide: "La machine sort des sucreries : touche à gauche pour les sucettes, à droite pour le chocolat. 3 vies : une erreur ou un bonbon oublié en coûte une.",
    ciel: ["#FFF0F6", "#FFD6EA"], loin: "riviere", loinC2: "#7A3C1C", hY: 300, bac: "#FFFFFF", triTxt: "#7A3B2A", tri: ["sucettes", "chocolat"],
    e: { source: "🏭", tri: [["🍭", "🍬"], ["🍫", "🍩"]], rate: "💨" } }],
  [202710, 4, "ticket", "flocons", { nom: "La pluie de bonbons", ico: "🎟️", unite: "bonbons", v: "vent",
    aide: "Il pleut des bonbons : touche-les avant qu'ils ne tombent dans la rivière ! Le ticket d'or vaut 3. Le vent les fait dériver. 3 vies.",
    ciel: ["#FFE0EE", "#FFC4DE"], loin: "riviere", loinC2: "#6A3418", hY: 320, base: "#5A2E14",
    e: { bon: ["🍬", "🍭", "🧁"], or: "🎟️", base: "🍫" } }],
  // ——— novembre · les titans (mur, cape verte, grappins)
  [202711, 2, "grappin", "cheminees", { nom: "Le vol au grappin", ico: "🪝", unite: "passages", v: "vite", k: 1.1,
    aide: "Touche l'écran pour lancer ton grappin et remonter : passe entre les toits sans les toucher. 3 vies : chaque choc en coûte une.",
    ciel: ["#6A8AA8", "#D8C8A8"], loin: "mur", loinC: "#B8A890", hY: 330, col: "#8A6A4A", colCap: "#A88A6A", part: { n: 8, col: "#FFFFFF", vx: -40, r: 1.2 },
    e: { joueur: "🦸", cap: "🧱" } }],
  [202711, 3, "titans", "boules", { nom: "Les titans derrière le mur", ico: "👹", unite: "titans",
    aide: "Les titans surgissent derrière le mur : touche-les avant qu'ils ne redescendent ! Pas les soldats. 3 vies.",
    ciel: ["#8AA0B8", "#E0D0B0"], loin: "mur", loinC: "#A89880", hY: 170, terre: "#9A8A70", cache: "#7A6A58", coup: "💥",
    e: { cible: ["👹", "🧌"], piege: "💂", cacheDeco: "🧱" } }],
  [202711, 4, "charge", "luge", { nom: "La charge à cheval", ico: "🐎", unite: "m", v: "miroir",
    aide: "Le bataillon charge hors du mur : glisse le doigt pour éviter les rochers et les pieds de titans. Attention, gauche et droite sont inversées ! 3 vies.",
    plan: "#8A9A5A", rides: "rgba(0,0,0,.08)", trace: "rgba(60,40,20,.35)",
    e: { joueur: "🐎", obst: ["🦶", "🪨"], bord: ["🌾", "🌿"] } }],
  // ——— décembre · le multivers (portails, araignées, fragments)
  [202712, 2, "portails", "boules", { nom: "Les portails", ico: "🌀", unite: "intrus",
    aide: "Des intrus d'autres mondes sortent des portails : touche-les avant qu'ils ne repartent ! Pas le chat. 3 vies.",
    ciel: ["#1A0A2E", "#3A1A5A"], loin: "nebuleuse", hY: 150, terre: "#2A1A4A", cache: "#5A2A8A", coup: "💫",
    e: { cible: ["👾", "🕷️", "👽"], piege: "🐈", cacheDeco: "🌀" } }],
  [202712, 3, "fragments", "flocons", { nom: "Les fragments du multivers", ico: "💠", unite: "fragments", v: "nuit",
    aide: "Le multivers se brise : touche les fragments avant qu'ils ne disparaissent au sol. Les étoiles valent 3 ! Dans le noir, seuls les fragments brillent. 3 vies.",
    ciel: ["#0A0A1E", "#2A0A3A"], etoiles: true, loin: "nebuleuse", hY: 300, base: "#1A0A2E",
    e: { bon: ["💠", "🔷", "🔶"], or: "⭐", base: "🌀" } }],
  [202712, 4, "toile", "cadeaux", { nom: "La toile entre les mondes", ico: "🕸️", unite: "fragments", v: "miroir",
    aide: "Les mondes se mélangent : glisse la toile pour attraper les fragments, évite les bombes. En miroir : gauche et droite sont inversées ! 3 vies.",
    ciel: ["#2A0A3A", "#FF4FA3"], loin: "ville", loinC: "#1A0A2A", fen: "#2FD3FF", hY: 340, part: { n: 14, col: "#FFFFFF", vy: 30, r: 1.2 },
    e: { lanceur: "🌀", bon: ["💠", "⭐", "🔷"], mauvais: "💣", joueur: "🕸️" } }]
];

/** SEM_PREVU[mois][semaine] = id (aperçu admin seulement) ; janvier reste dans SEM_JEUX (js/17-semaine.js) */
const SEM_PREVU = {};
PJ.forEach(([mois, s, id, mec, T]) => {
  (SEM_PREVU[mois] = SEM_PREVU[mois] || {})[s] = id;
  const base = JEUX_AVENT[mec], k = T.v === "vite" ? (T.k || 1.1) : 1, pos = mec === "cadeaux" || mec === "luge";
  const B = { nom: T.nom, ico: T.ico, base: mec, unite: T.unite, max: 200000, variante: T.v ? PJ_VAR[T.v] : "", aide: T.aide + (T.v ? " " + PJ_VAR[T.v].split(" ")[0] : ""),
    plafond: PJ_PLAFOND[mec](id), chocVie: mec === "luge" || mec === "cheminees", mineVie: mec === "cadeaux", suitX: pos,
    dessin(G, c, dt) { PJ_DESSIN[mec](G, c, dt, T); } };
  if (k !== 1 || T.v === "vent" || mec === "cheminees") B.maj = (G, dt) => {
    if (k !== 1) G.t += dt * (k - 1);   // ⚡ le temps du jeu file plus vite : tout (chutes, vitesse, cadence) suit, et reste le même pour tous
    const v0 = G.vies; base.maj(G, dt * k);
    if (T.v === "vent") { const S = G.s; S.vent = 46 * Math.sin(G.t * .32 + 1.3) + 18 * Math.sin(G.t * .9); S.f.forEach(f => f.x = avBorne(f.x + S.vent * dt * k, 22, 298)); }
    if (mec === "cheminees" && G.vies < v0) { const S = G.s; if (S.y > G.H - 40 || S.y < 0) { S.y = 200; S.vy = -180; } } };   // 🪶 après un choc au bord, on repart du milieu
  if (T.v === "miroir") B.toucher = (G, x, y, t) => base.toucher(G, 320 - x, y, t);
  if (pos) { const jY = mec === "cadeaux" ? 354 : 104, jS = mec === "cadeaux" ? 50 : 34;
    Object.assign(B, { fantX: mec === "cadeaux" ? G => pjMiroir(T, G.s.hx) : G => G.s.x, fantY: mec === "cadeaux" ? 318 : 76, legY: mec === "cadeaux" ? 84 : 44,
      fantTxt: or => or ? "#FFE596" : "#FFFFFF", fantDessin(c, x, or) { pjFantHalo(c, x, jY, or); pjEmo(c, T.e.joueur, x, jY, jS); } }); }
  else Object.assign(B, { fantScore: true, fantX: G => G.score });
  SEM_DEFS[id] = B;
  SEM_AP_CLAS[id] = [["Pilote A", 0], ["Pilote B", 0], ["Pilote C", 0]].map(([n], i) => [n, Math.round((60 - i * 17) * (mec === "luge" ? 30 : 1))]);
});
/** les mois de l'aperçu admin : janvier (SEM_JEUX) puis février → décembre (SEM_PREVU) */
function semJeuApercu(mois, s) { return ((SEM_JEUX[mois] || {})[s]) || ((SEM_PREVU[mois] || {})[s]) || null; }
