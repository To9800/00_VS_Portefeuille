/* Versus · 🥁 LES MARTELEURS (petit jeu de janvier 2027, du 16 à la fin du mois · univers Dune) · base commune : js/23-pj.js
   Le geste : TAPER EN CADENCE. Les marteleurs descendent vers le tambour ; on tape quand ils l'atteignent. Chaque coup juste repousse
   Shai-Hulud, chaque erreur (un marteleur manqué, ou un coup à contretemps) le rapproche : 3 erreurs, il surgit (3 vies).
   · Le battement se VOIT (le tambour pulse à chaque temps, des traits défilent sur la piste) : le son n'est qu'un plus (beaucoup jouent sans,
     et le haut-parleur retarde sur certains téléphones). La vibration (quand le ver est tout près) n'est que de l'ambiance.
   · Rythme (Théo, 05/12/2026 : « au début il ne se passe rien ») : 10 s de prise en main (84 battements par minute), puis le tempo monte
     (168 vers 1 min 10, 240 au plus) et la fenêtre se resserre ; les nouveautés arrivent tôt : silences (ne pas taper) à 14 s, contretemps
     (losanges bleus, entre deux battements) à 26 s, doubles à 40 s, tempo de fou à 70 s (bulle annoncée à chaque fois).
   · Points : coup juste 1, « parfait » (à 55 ms près du centre) 2 ; une série de coups justes multiplie (×2 après 8, ×3 après 16, ×4 après 24).
   · Le moteur se cale tout seul sur le retard de CHAQUE joueur (écran, doigt) : il apprend l'écart moyen de ses coups justes (de −40 à +140 ms).
   · Chaque mesure est tirée de la graine du mois ET de l'instant du dernier coup (Théo, 05/12/2026) : une partie différente à chaque fois,
     même rythme et même difficulté.
   · Le serveur rejoue la partie avec les instants des coups (app_scripts/versus/PJ_Marteleurs.js, copie exacte du bloc MOTEUR). */
"use strict";

/* <<MOTEUR-MARTELEURS · copie EXACTE dans app_scripts/versus/PJ_Marteleurs.js (test : outils-tests/tpj-janvier.js). Que des entiers (ms). */
function pjMoteurMarteleurs_() {
  const VIES = 3, CAL0 = 40, CAL_MIN = -40, CAL_MAX = 140, PARFAIT = 55, DOUBLON = 250, SERIE = 8, MULT_MAX = 4, AVANCE = 4000, RENDRE = 16;
  /** les mesures possibles (8 demi-temps : 1 = un marteleur), par niveau */
  const MOTIFS = [
    ['10101010'],
    ['10101010', '10101000', '10001010', '10100010', '10101010', '10101000'],
    ['10101010', '10101000', '10001010', '10101110', '10111010', '10100110', '11101010', '10011010', '00101010'],
    ['10101110', '10111010', '10100110', '11101010', '10011010', '11101110', '10110110', '01101010', '11011010', '10111011', '10001010', '00101011']
  ];
  /** le rythme (Théo, 05/12/2026 : « au début il ne se passe rien ») : 10 s de prise en main (84 battements par minute, grande fenêtre,
      des ronds sur chaque temps), puis tout monte vite et ne s'arrête jamais */
  const CALME = 10000, PALIERS = [14000, 26000, 40000, 70000];   // 🤫 silences, 🔷 contretemps, ⚡ doubles, 🔥 tempo de fou
  /** le demi-temps (ms) d'une mesure qui commence à t : 84 battements par minute pendant 10 s, 168 vers 1 min 10, 240 au plus (vers 1 min 46) */
  const croche = t => Math.round(30000 / Math.min(240, 84 + Math.floor(Math.max(0, t - CALME) * 7 / 5000) + Math.floor(Math.max(0, t - 70000) * 3 / 5000)));
  /** la fenêtre d'un coup juste (± ms) : 160 au départ (débutants), 90 vers 43 s, puis elle se resserre sans fin (20 vers 4 min 10 : même un joueur parfait finit par perdre) ; jamais plus de la moitié de l'écart avec le marteleur voisin */
  const fenetre = t => Math.max(20, 160 - Math.min(70, Math.floor(Math.max(0, t - CALME) / 470)) - Math.floor(Math.max(0, t - 40000) / 3000));
  const niveau = t => t < PALIERS[0] ? 0 : t < PALIERS[1] ? 1 : t < PALIERS[2] ? 2 : 3;
  function generer(E, jusqua) {
    while (E.mt <= jusqua) {
      const e = croche(E.mt), L = MOTIFS[niveau(E.mt)];
      const m = E.nm === 0 ? '00000000' : E.nm === 1 ? '10101010' : L[Math.floor(pjAlea_(E.graine + '·mesure·' + E.nm + '·' + E.dernier)() * L.length)];   // tirée de la graine ET de l'instant du dernier coup (une partie différente à chaque fois)
      E.mes.push([E.mt, e, m]);
      for (let i = 0; i < 8; i++) if (m[i] === '1') {
        const t = E.mt + i * e, p = E.notes.length ? E.notes[E.notes.length - 1] : null, n = { t: t, w: fenetre(t), r: 0, et: i % 2 };
        if (p) { const h = Math.floor((t - p.t) / 2) - 1; if (h < p.w) p.w = h; if (h < n.w) n.w = h; }
        E.notes.push(n);
      }
      E.mt += 8 * e; E.nm++;
    }
  }
  function nouvelle(graine) {
    const E = { graine: graine, dernier: 0, t: 0, mt: 0, nm: 0, mes: [], notes: [], i: 0, cal: CAL0, score: 0, serie: 0, serieMax: 0, parfaits: 0, justes: 0,
      vies: VIES, derr: -1e9, fini: false, fin: 0, ev: [] };
    generer(E, AVANCE); return E;
  }
  /** une erreur (n = le marteleur manqué, ou null : un coup à contretemps) ; deux erreurs à moins de 250 ms ne coûtent qu'une vie */
  function erreur(E, t, n) {
    if (E.ev) E.ev.push({ k: n ? 'manque' : 'contretemps', t: t, n: n });
    E.serie = 0;
    if (t - E.derr < DOUBLON) return;
    E.derr = t; E.vies--; if (E.ev) E.ev.push({ k: 'vie', t: t, vies: E.vies });
    if (E.vies <= 0) { E.fini = true; E.fin = t; }
  }
  function avancer(E, t) {
    if (E.fini || t <= E.t) return;
    generer(E, t + AVANCE);
    while (!E.fini && E.i < E.notes.length) {
      const n = E.notes[E.i]; if (n.r) { E.i++; continue; }
      const lim = n.t + E.cal + n.w; if (lim >= t) break;
      n.r = 3; E.i++; erreur(E, lim, n);
    }
    E.t = E.fini ? Math.max(E.t, E.fin) : t;
  }
  /** un coup ; renvoie false s'il est ignoré (pas noté : avant le 1er marteleur, pendant le décompte, un coup ne coûte rien ; après la fin non plus) */
  function geste(E, g) {
    const t = g[0]; if (E.fini) return false;
    if (E.notes.length && t < E.notes[0].t + E.cal - E.notes[0].w) return false;
    avancer(E, t); if (E.fini) return false; if (t > E.t) E.t = t;
    let best = null;
    for (let k = E.i; k < E.notes.length && k < E.i + 4; k++) {
      const n = E.notes[k]; if (n.r) continue; const d = t - n.t - E.cal; if (d < -n.w) break;
      if (d <= n.w && (!best || Math.abs(d) < Math.abs(best.d))) best = { n: n, d: d };
    }
    E.dernier = t;
    if (!best) { erreur(E, t, null); return; }
    const n = best.n, parfait = Math.abs(best.d) <= PARFAIT, mult = Math.min(MULT_MAX, 1 + Math.floor(E.serie / SERIE)), pts = (parfait ? 2 : 1) * mult;
    n.r = parfait ? 2 : 1; E.serie++; if (E.serie > E.serieMax) E.serieMax = E.serie; E.score += pts; E.justes++; if (parfait) E.parfaits++;
    E.cal = Math.max(CAL_MIN, Math.min(CAL_MAX, E.cal + Math.round(best.d / 6)));
    if (E.ev) E.ev.push({ k: parfait ? 'parfait' : 'juste', t: t, n: n, pts: pts, mult: mult, d: best.d });
    if (E.serie % RENDRE === 0 && E.vies < VIES) { E.vies++; if (E.ev) E.ev.push({ k: 'coeur', t: t, vies: E.vies }); }   // 16 coups justes d'affilée : un cœur revient
  }
  /** le meilleur score possible à t ms : tous les marteleurs atteignables d'ici là, « parfaits », sans casser la série. Les mesures dépendent
      des coups : on compte, pour chaque mesure, le plus de marteleurs qu'une mesure de son niveau peut avoir (sans dépasser les demi-temps
      déjà passés) */
  const PLEIN = MOTIFS.map(L => Math.max.apply(null, L.map(m => m.split('1').length - 1)));
  function max(graine, t) {
    const lim = t - CAL_MIN + 200; let mt = 0, nm = 0, s = 0, k = 0;
    while (mt <= lim) {
      const e = croche(mt), plein = nm === 0 ? 0 : nm === 1 ? 4 : PLEIN[niveau(mt)];
      let n = 0; for (let i = 0; i < 8; i++) if (mt + i * e <= lim) n++;
      for (let j = Math.min(n, plein); j > 0; j--) { s += 2 * Math.min(MULT_MAX, 1 + Math.floor(k / SERIE)); k++; }
      mt += 8 * e; nm++;
    }
    return s;
  }
  return { nouvelle: nouvelle, avancer: avancer, geste: geste, max: max, croche: croche, fenetre: fenetre, niveau: niveau, PARFAIT: PARFAIT, CALME: CALME, PALIERS: PALIERS };
}
/* MOTEUR-MARTELEURS>> */

/* ---------- 🎨 le dessin (toile 320 × 400) : la piste à gauche, le désert et le ver à droite ---------- */
const MRT = { X: 34, L: 92, HIT: 334, HAUT: 58, VUE: 1600 };   // piste : x de 34 à 126 ; le tambour à y 334 ; un marteleur se voit 1,6 s avant
MRT.CX = MRT.X + MRT.L / 2;
function mrtFond(G, c) {
  if (!G.V.fond) { const g = c.createLinearGradient(0, 0, 0, G.H); g.addColorStop(0, "#22152F"); g.addColorStop(.28, "#7A3F45"); g.addColorStop(.42, "#D7864A"); g.addColorStop(.43, "#E9B776"); g.addColorStop(1, "#C98B4E"); G.V.fond = g; }
  c.fillStyle = G.V.fond; c.fillRect(0, 0, G.W, G.H);
  c.fillStyle = "#FFE7B0"; c.globalAlpha = .85; c.beginPath(); c.arc(262, 84, 13, 0, 7); c.fill(); c.globalAlpha = .5; c.beginPath(); c.arc(290, 66, 6, 0, 7); c.fill(); c.globalAlpha = 1;   // les deux lunes
  c.fillStyle = "#B9733F"; c.beginPath(); c.moveTo(0, 176); c.quadraticCurveTo(90, 150, 180, 170); c.quadraticCurveTo(260, 186, 320, 160); c.lineTo(320, 400); c.lineTo(0, 400); c.fill();
  c.fillStyle = "#D9A160"; c.beginPath(); c.moveTo(0, 250); c.quadraticCurveTo(120, 222, 210, 246); c.quadraticCurveTo(280, 262, 320, 240); c.lineTo(320, 400); c.lineTo(0, 400); c.fill();
  c.strokeStyle = "rgba(120,66,26,.22)"; c.lineWidth = 2;
  for (let k = 0; k < 6; k++) { const y = 268 + k * 22; c.beginPath(); c.moveTo(140, y); c.quadraticCurveTo(220, y - 8, 320, y + 2); c.stroke(); }
}
/** le chemin du ver : de l'horizon (p = 0) jusqu'au pied du Fremen (p = 1) */
function mrtChemin(p) { const u = Math.max(0, Math.min(1, p)); return { x: 296 - 70 * u + 22 * u * (1 - u) * 4, y: 172 + 178 * u, s: .35 + .9 * u }; }
function mrtVer(G, c) {
  const V = G.V, p = V.p, h = G.horloge;
  for (let k = 6; k >= 0; k--) {   // les bosses de sable, de la queue (loin) à la tête
    const q = p - k * .07; if (q < -.05) continue; const P = mrtChemin(q), ond = reduit ? 0 : Math.sin(h * 5 - k * .9) * 2.5 * P.s;
    c.fillStyle = "rgba(90,46,16,.28)"; c.beginPath(); c.ellipse(P.x + 3, P.y + 4 * P.s, 22 * P.s, 7 * P.s, 0, 0, 7); c.fill();
    c.fillStyle = k ? "#C88A4C" : "#B8763A"; c.beginPath(); c.ellipse(P.x, P.y - ond, 20 * P.s, (k ? 8 : 11) * P.s, 0, Math.PI, 0); c.fill();
    c.strokeStyle = "rgba(255,230,180,.45)"; c.lineWidth = 1.5; c.beginPath(); c.ellipse(P.x, P.y - ond, 16 * P.s, (k ? 5 : 8) * P.s, 0, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
  }
  if (p > .55 && !reduit) { const P = mrtChemin(p); c.fillStyle = "rgba(240,200,140,.7)"; for (let i = 0; i < 6; i++) { const a = h * 9 + i; c.fillRect(P.x + Math.sin(a) * 18 * P.s, P.y - 10 * P.s - Math.abs(Math.cos(a * 1.3)) * 14 * P.s, 2.4, 2.4); } }
  if (V.surgit > 0) { const P = mrtChemin(1), k = Math.min(1, V.surgit * 1.6), r = 46 * k;   // la fin : Shai-Hulud surgit
    c.fillStyle = "#C99A5B"; c.beginPath(); c.ellipse(P.x - 8, P.y - 30 * k, r * 1.1, r, 0, 0, 7); c.fill();
    c.fillStyle = "#2A160C"; c.beginPath(); c.arc(P.x - 8, P.y - 30 * k, r * .68, 0, 7); c.fill();
    c.fillStyle = "#F3E6C8"; for (let i = 0; i < 14; i++) { const a = i * .449 + h; c.beginPath(); c.moveTo(P.x - 8 + Math.cos(a) * r * .68, P.y - 30 * k + Math.sin(a) * r * .68); c.lineTo(P.x - 8 + Math.cos(a + .14) * r * .68, P.y - 30 * k + Math.sin(a + .14) * r * .68); c.lineTo(P.x - 8 + Math.cos(a + .07) * r * .4, P.y - 30 * k + Math.sin(a + .07) * r * .4); c.fill(); } }
}
/** le Fremen (distille, capuche à la couleur du pilote) qui plante le marteleur */
function mrtFremen(G, c) {
  const x = 262, y = 352, k = G.V.coup > 0 ? G.V.coup / .14 : 0;
  c.fillStyle = "rgba(80,40,14,.3)"; c.beginPath(); c.ellipse(x, y + 22, 22, 6, 0, 0, 7); c.fill();
  c.fillStyle = "#5C5246"; avRond(c, x - 9, y - 6, 18, 28, 7); c.fill();
  c.fillStyle = G.couleur; c.beginPath(); c.arc(x, y - 12, 9, 0, 7); c.fill(); c.fillStyle = "#1E1A16"; c.beginPath(); c.arc(x, y - 13, 4.6, 0, 7); c.fill();
  c.fillStyle = "#6FB7FF"; c.fillRect(x - 3.2, y - 14.4, 2, 1.6); c.fillRect(x + 1.2, y - 14.4, 2, 1.6);   // les yeux bleus de l'Épice
  const a = -1.1 + k * 1.3; c.save(); c.translate(x + 8, y - 2); c.rotate(a); c.fillStyle = "#3A2A1C"; c.fillRect(0, -2, 22, 4); c.fillStyle = "#8A8F98"; c.fillRect(18, -6, 8, 12); c.restore();   // le marteau
  c.fillStyle = "#6B4A2E"; c.fillRect(x + 24, y - 2, 5, 24); c.fillStyle = "#A9762F"; c.fillRect(x + 22, y - 6, 9, 6);   // le marteleur planté
}
/** un marteleur sur la piste : rond doré sur le temps, losange bleu (« et ») à contretemps — la FORME suffit à les distinguer */
function mrtNote(c, x, y, et, etat, a) {
  c.globalAlpha = a;
  if (etat === 3) { c.fillStyle = "rgba(60,40,30,.55)"; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); c.strokeStyle = "#FFB27A"; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x - 5, y - 5); c.lineTo(x + 5, y + 5); c.moveTo(x + 5, y - 5); c.lineTo(x - 5, y + 5); c.stroke(); c.globalAlpha = 1; return; }
  if (et) { c.fillStyle = "#1E4E7A"; c.beginPath(); c.moveTo(x, y - 13); c.lineTo(x + 13, y); c.lineTo(x, y + 13); c.lineTo(x - 13, y); c.closePath(); c.fill();
    c.fillStyle = "#8FD3FF"; c.beginPath(); c.moveTo(x, y - 9); c.lineTo(x + 9, y); c.lineTo(x, y + 9); c.lineTo(x - 9, y); c.closePath(); c.fill(); }
  else { c.fillStyle = "#6B3E12"; c.beginPath(); c.arc(x, y, 15, 0, 7); c.fill(); c.fillStyle = "#F2B33D"; c.beginPath(); c.arc(x, y, 11.5, 0, 7); c.fill(); c.fillStyle = "#FFE7A3"; c.beginPath(); c.arc(x - 3, y - 4, 3.4, 0, 7); c.fill(); }
  c.fillStyle = et ? "#0F2A44" : "#5A3410"; c.fillRect(x - 1.5, y - 6, 3, 12);   // le pieu du marteleur
  c.globalAlpha = 1;
}
function mrtPiste(G, c) {
  const E = G.E, t = G.enJeu || G.fin ? G.t * 1000 : 0, X = MRT.X, L = MRT.L, HIT = MRT.HIT, hautY = MRT.HAUT,
    VUE = MRT.VUE * Math.min(1, (G.Mc || (G.Mc = pjMoteurMarteleurs_())).croche(t) * 168 / 30000), pxms = (HIT - hautY) / VUE;   // au-delà de 168 battements par minute, la piste défile plus vite : deux marteleurs collés ne se recouvrent jamais (≥ 30 px)
  c.fillStyle = "rgba(40,22,10,.55)"; avRond(c, X, hautY - 26, L, HIT - hautY + 64, 14); c.fill();
  c.save(); c.beginPath(); c.rect(X, hautY - 26, L, HIT - hautY + 64); c.clip();
  // les traits des battements (épais au début de chaque mesure) : le rythme se voit même sans le son
  for (const m of E.mes) { if (m[0] > t + VUE) break; if (m[0] + 8 * m[1] < t - 300) continue;
    for (let k = 0; k < 4; k++) { const bt = m[0] + 2 * k * m[1], y = HIT - (bt - t) * pxms; if (y < hautY - 30 || y > HIT + 40) continue;
      c.fillStyle = k ? "rgba(255,231,176,.18)" : "rgba(255,231,176,.42)"; c.fillRect(X + 6, y - (k ? 1 : 1.5), L - 12, k ? 2 : 3); } }
  // les marteleurs qui arrivent
  for (let i = Math.max(0, E.i - 6); i < E.notes.length; i++) { const n = E.notes[i]; if (n.t > t + VUE) break;
    if (n.r === 1 || n.r === 2) continue;   // planté : il disparaît dans le tambour (éclats)
    const y = HIT - (n.t - t) * pxms; if (y > HIT + 60) continue;
    mrtNote(c, MRT.CX, y, n.et, n.r, n.r === 3 ? Math.max(0, 1 - (y - HIT) / 60) : y < hautY ? Math.max(0, 1 - (hautY - y) / 26) : 1); }
  c.restore();
  // le tambour : il PULSE à chaque battement
  let pulse = 0; for (const m of E.mes) { if (m[0] > t) break; for (let k = 0; k < 4; k++) { const bt = m[0] + 2 * k * m[1]; if (bt <= t) pulse = Math.max(pulse, 1 - (t - bt) / 200); } }
  if (!(G.enJeu || G.fin)) pulse = .5 + .5 * Math.sin(G.horloge * 4);
  const R = 25 + (reduit ? 0 : pulse * 5);
  c.fillStyle = "rgba(255,200,100," + (.15 + pulse * .45).toFixed(2) + ")"; c.beginPath(); c.arc(MRT.CX, HIT, R + 9, 0, 7); c.fill();
  c.fillStyle = "#4A2A12"; c.beginPath(); c.arc(MRT.CX, HIT, R, 0, 7); c.fill();
  c.fillStyle = "#D9A15A"; c.beginPath(); c.arc(MRT.CX, HIT, R - 5, 0, 7); c.fill();
  c.strokeStyle = "#6B3E12"; c.lineWidth = 2; c.beginPath(); c.arc(MRT.CX, HIT, R - 11, 0, 7); c.stroke();
  c.strokeStyle = "rgba(255,240,200," + (.35 + pulse * .65).toFixed(2) + ")"; c.lineWidth = 3; c.beginPath(); c.arc(MRT.CX, HIT, R + 2, 0, 7); c.stroke();
  // la série et son multiplicateur
  const mult = Math.min(4, 1 + Math.floor(E.serie / 8));
  if (G.enJeu && E.serie >= 4) { c.fillStyle = "rgba(0,0,0,.5)"; avRond(c, X + 4, HIT + 34, L - 8, 20, 10); c.fill(); avTexte(c, "série " + E.serie + (mult > 1 ? " · ×" + mult : ""), MRT.CX, HIT + 44, 11, mult > 1 ? "#FFD36E" : "#FFF3DA"); }
}
const MRT_MSG = { parfait: ["★ PARFAIT", "#FFD36E"], juste: ["✓ BIEN", "#9FDCFF"], manque: ["✗ MANQUÉ", "#FFB27A"], contretemps: ["✗ CONTRETEMPS", "#FFB27A"], coeur: ["❤️ UN CŒUR REVIENT", "#FFD36E"] };
function mrtDessin(G, c, dt) {
  const V = G.V, E = G.E;
  if (V.p === undefined) { V.p = .12; V.coup = 0; V.secousse = 0; V.surgit = 0; V.msg = null; V.ecl = []; }
  // le ver : sa distance suit les vies (3 : loin, 1 : tout près) ; chaque série de coups justes le repousse un peu
  const cible = (G.enJeu || G.fin) ? [1, .78, .5, .16][Math.max(0, Math.min(3, E.vies))] - Math.min(.1, E.serie * .006) : .12;
  V.p += (cible - V.p) * Math.min(1, dt * 2.2);
  if (V.coup > 0) V.coup = Math.max(0, V.coup - dt); if (V.secousse > 0) V.secousse = Math.max(0, V.secousse - dt); if (G.fin) V.surgit += dt;
  c.save(); if (V.secousse > 0 && !reduit) c.translate(Math.sin(G.horloge * 70) * 4 * V.secousse / .4, 0);
  mrtFond(G, c); mrtVer(G, c); mrtFremen(G, c); mrtPiste(G, c);
  for (let i = V.ecl.length - 1; i >= 0; i--) { const p = V.ecl[i]; p.v -= dt; if (p.v <= 0) { V.ecl.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; c.globalAlpha = Math.min(1, p.v * 2.5); c.fillStyle = p.col; c.fillRect(p.x, p.y, 3, 3); }
  c.globalAlpha = 1; c.restore();
  if (V.msg && G.horloge - V.msg.h < .55) { const a = 1 - (G.horloge - V.msg.h) / .55; c.globalAlpha = a; c.fillStyle = "rgba(0,0,0,.55)"; avRond(c, 150, MRT.HIT - 52, 152, 24, 12); c.fill(); avTexte(c, V.msg.txt, 226, MRT.HIT - 40, 12, V.msg.col); c.globalAlpha = 1; }   // à droite de la piste : jamais sur le marteleur qui arrive
  // le décompte de la première mesure (4 · 3 · 2 · 1), puis les nouveautés annoncées
  if (G.enJeu && E.mes.length) { const t = G.t * 1000, m0 = E.mes[0];
    if (t < m0[0] + 8 * m0[1]) { const k = Math.floor(t / (2 * m0[1])), ph = (t % (2 * m0[1])) / (2 * m0[1]);
      c.globalAlpha = 1 - ph * .6; avTexte(c, String(4 - k), 210, 120, 54, "#FFF3DA"); c.globalAlpha = 1;
      c.fillStyle = "rgba(0,0,0,.55)"; avRond(c, 126, 160, 190, 44, 12); c.fill(); avTexte(c, "Attends le 1er rond doré", 221, 175, 12, "#FFD36E"); avTexte(c, pjOrdi() ? "puis clique au contact du tambour" : "puis tape quand il touche le tambour", 221, 191, 11, "#FFF3DA"); }   // 💻 (10/12/2026) mot de la souris sur ordinateur
    const A = MRT_ANNONCES.find(a => t >= a[0] && t < a[0] + 3200); if (A) { c.fillStyle = "rgba(0,0,0,.6)"; avRond(c, 140, 96, 172, 44, 12); c.fill(); avTexte(c, A[1], 226, 111, 12, "#FFD36E"); avTexte(c, A[2], 226, 127, 11, "#FFF3DA"); } }
}
/** les nouveautés annoncées AU MOMENT où elles arrivent (les paliers du moteur : 14 s, 26 s, 40 s, 70 s) */
const MRT_ANNONCES = (P => [[P[0], "🤫 Les silences", "un trou : ne tape pas !"], [P[1], "🔷 Les contretemps", "losange : entre deux temps"], [P[2], "⚡ Les doubles", "deux marteleurs collés"], [P[3], "🔥 Tempo de fou", "tiens bon, Fremen !"]])(pjMoteurMarteleurs_().PALIERS);
function mrtEclats(G, col, n) { if (reduit) return; for (let i = 0; i < n; i++) G.V.ecl.push({ x: MRT.CX, y: MRT.HIT, vx: (Math.random() - .5) * 220, vy: -60 - Math.random() * 160, v: .5 + Math.random() * .3, col }); }
pjEnregistrer("marteleurs", {
  moteur: pjMoteurMarteleurs_,
  regles: ["🥁 Tape n'importe où quand un rond doré (un marteleur) arrive sur le tambour, en bas à gauche.",
    "🟡 Rond : sur le temps. 🔷 Losange bleu : entre deux temps. Un trou : ne tape pas.",
    "★ Pile à l'heure : « parfait », 2 points. Une série de coups justes multiplie tout (×4 au plus).",
    "🐛 Un marteleur manqué ou un coup de trop : le ver approche. 3 fois, il surgit ! 16 coups justes d'affilée le repoussent : un cœur revient."],
  dessin: mrtDessin,
  debut(G) { G.V.sched = -1; },
  /** le battement au son, prévu un peu à l'avance et décalé du retard du haut-parleur (rien si le son est coupé) */
  image(G) {
    const t = G.t * 1000, ret = pjRetardSon() * 1000;
    for (const m of G.E.mes) { if (m[0] > t + 250) break; for (let k = 0; k < 4; k++) { const bt = m[0] + 2 * k * m[1]; if (bt > G.V.sched && bt <= t + 200) { G.V.sched = bt; pjSon(k ? "battement" : "mesure", (bt - t - ret) / 1000); } } }
  },
  toucher(G) { G.V.coup = .14; pjSon("tambour"); },
  evenement(G, ev) {
    const V = G.V;
    if (ev.k === "parfait" || ev.k === "juste") { V.msg = { txt: MRT_MSG[ev.k][0] + (ev.mult > 1 ? " ×" + ev.mult : ""), col: MRT_MSG[ev.k][1], h: G.horloge }; mrtEclats(G, ev.k === "parfait" ? "#FFD36E" : "#BFE6FF", ev.k === "parfait" ? 14 : 8); if (ev.k === "parfait") pjSon("parfait", .01); }
    else if (ev.k === "manque" || ev.k === "contretemps") { V.msg = { txt: MRT_MSG[ev.k][0], col: MRT_MSG[ev.k][1], h: G.horloge }; pjSon("rate"); }
    else if (ev.k === "coeur") { V.msg = { txt: MRT_MSG.coeur[0], col: MRT_MSG.coeur[1], h: G.horloge }; pjSon("parfait", .02); }
    else if (ev.k === "vie") { V.flash = .35; V.secousse = .4; pjSon("ver"); if (ev.vies === 1) pjVibrer([60, 40, 140]); else pjVibrer(40); }
  },
  bilan(G) { const E = G.E; return "★ " + E.parfaits + " parfait" + (E.parfaits > 1 ? "s" : "") + " · ✓ " + E.justes + " coup" + (E.justes > 1 ? "s" : "") + " juste" + (E.justes > 1 ? "s" : "") + " · meilleure série " + E.serieMax; }
});
