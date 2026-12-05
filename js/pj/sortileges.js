/* Versus · 🪄 LES SORTILÈGES (petit jeu n°1 de février 2027, du 8 au 18 · univers « L'école des sorciers ») · base commune : js/23-pj.js
   Le geste : DESSINER UN SIGNE D'UN SEUL TRAIT, n'importe où sur l'écran. Des spectres glissent vers les remparts du château ; chacun porte
   un signe ; tracer ce signe repousse le spectre le plus proche des remparts qui le porte.
   · 5 signes seulement : ○ le cercle, ⚡ l'éclair (zigzag), V, ∿ la vague, @ la spirale. Le sens et le côté ne comptent pas (un V à
     l'envers reste un V) : c'est la FORME du trait qui compte (des pointes ? des boucles ? des ondulations ?).
   · Montée : d'abord 3 signes et un spectre à la fois, lents ; puis l'éclair (20 s), la spirale (38 s), plusieurs spectres à la fois, plus
     rapides ; dès 55 s des spectres à DEUX signes (dans l'ordre) ; dès 85 s des signes qui se mélangent (le signe change à mi-chemin).
   · Points : 1 par sort réussi (un signe effacé). 5 sorts réussis d'affilée : le gardien de lumière (un cerf) balaie tous les spectres
     de l'écran (sans points, il protège). Un spectre qui touche les remparts = une vie (3 vies).
   · Le serveur rejoue la partie avec les instants et les traits (codés en 15 directions) : app_scripts/versus/PJ_Sortileges.js, copie
     exacte du bloc MOTEUR. Le moteur reconnaît le signe lui-même (le même calcul ici et au serveur). */
"use strict";

/* <<MOTEUR-SORTILEGES · copie EXACTE dans app_scripts/versus/PJ_Sortileges.js (test : outils-tests/tpj-fevrier.js).
   Un geste = [t, v1…v5] : le trait rééchantillonné en 16 points à égale distance, soit 15 directions (16 directions possibles, de 0 à 15),
   rangées 3 par valeur (v = d0 × 256 + d1 × 16 + d2). La reconnaissance ne regarde que ces 15 directions : les virages (somme, pointes,
   changements de sens) et la forme refaite à partir d'elles (une spirale se resserre, un cercle non). Que des + − × ÷ (pas de racine :
   une racine « à la main » par divisions, pour le codage du trait seulement). */
function pjMoteurSortileges_() {
  const VIES = 3, Y0 = 74, YF = 318, LANES = [52, 106, 160, 214, 268], POOL = [0, 2, 3, 1, 4], GARDIEN = 5, PAUSE = 120;
  const NOMS = ['cercle', 'éclair', 'V', 'vague', 'spirale'];
  /** les vecteurs des 16 directions (× 100 ; 0 = vers la droite, 4 = vers le bas) : des entiers, le même calcul partout */
  const CO = [100, 92, 71, 38, 0, -38, -71, -92, -100, -92, -71, -38, 0, 38, 71, 92];
  const SI = k => CO[(k + 12) % 16];
  const intervalle = t => 450 + Math.floor(53750000 / (t + 25000));   // ms entre deux spectres : 2,6 s au départ, 1,5 s à 25 s, 1 s à 70 s, 0,8 s à 2 min
  const descente = t => Math.max(3000, 8000 - Math.floor(t * 34 / 1000));       // ms pour glisser jusqu'aux remparts : 8 s → 3 s (vers 2 min 27)
  const nbSignes = t => t < 20000 ? 3 : t < 38000 ? 4 : 5;
  /** une racine carrée par divisions (Héron) : seulement pour mesurer le trait au codage */
  function racine(v) { if (!(v > 0)) return 0; let r = v > 1 ? v / 2 : 1; for (let i = 0; i < 40; i++) r = (r + v / r) / 2; return r; }
  /** la direction (0 à 15) d'un petit déplacement, par comparaisons (tan 11,25° ≈ 0,19891 ; 33,75° ≈ 0,66818 ; 56,25° ≈ 1,49661 ; 78,75° ≈ 5,02734) */
  function dir16(dx, dy) {
    const ax = dx < 0 ? -dx : dx, ay = dy < 0 ? -dy : dy;
    const q = ay <= ax * 0.19891 ? 0 : ay <= ax * 0.66818 ? 1 : ay <= ax * 1.49661 ? 2 : ay <= ax * 5.02734 ? 3 : 4;
    return dx >= 0 ? (dy >= 0 ? q : (16 - q) % 16) : (dy >= 0 ? 8 - q : 8 + q);
  }
  /** le trait (points [x, y] du doigt) codé en 5 entiers ; null s'il est trop court (un simple toucher) */
  function coder(pts) {
    const p = []; for (const q of pts) { const x = q[0], y = q[1]; if (!p.length || x !== p[p.length - 1][0] || y !== p[p.length - 1][1]) p.push([x, y]); }
    if (p.length < 2) return null;
    const L = [0]; for (let i = 1; i < p.length; i++) { const dx = p[i][0] - p[i - 1][0], dy = p[i][1] - p[i - 1][1]; L.push(L[i - 1] + racine(dx * dx + dy * dy)); }
    const tot = L[L.length - 1]; if (tot < 36) return null;
    const r = [p[0]]; let j = 1;
    for (let k = 1; k < 16; k++) { const s = tot * k / 15; while (j < p.length - 1 && L[j] < s) j++;
      const a = L[j - 1], b = L[j], u = b > a ? (s - a) / (b - a) : 0; r.push([p[j - 1][0] + (p[j][0] - p[j - 1][0]) * u, p[j - 1][1] + (p[j][1] - p[j - 1][1]) * u]); }
    const d = []; for (let k = 0; k < 15; k++) d.push(dir16(r[k + 1][0] - r[k][0], r[k + 1][1] - r[k][1]));
    return [d[0] * 256 + d[1] * 16 + d[2], d[3] * 256 + d[4] * 16 + d[5], d[6] * 256 + d[7] * 16 + d[8], d[9] * 256 + d[10] * 16 + d[11], d[12] * 256 + d[13] * 16 + d[14]];
  }
  /** les 15 directions d'un geste (null si une valeur sort des bornes) */
  function lire(g) {
    if (g.length < 6) return null; const d = [];
    for (let i = 1; i <= 5; i++) { const v = g[i]; if (!(v >= 0 && v < 4096)) return null; d.push(Math.floor(v / 256), Math.floor(v / 16) % 16, v % 16); }
    return d;
  }
  /** 🔮 le signe d'un trait : 0 cercle, 1 éclair, 2 V, 3 vague, 4 spirale ; -1 = pas reconnu */
  function reconnaitre(d) {
    const a = []; for (let i = 0; i < 14; i++) a.push((d[i + 1] - d[i] + 24) % 16 - 8);   // les virages, en seizièmes de tour (de −8 à +7)
    let T = 0, A = 0; for (const v of a) { T += v; A += v < 0 ? -v : v; }
    const aT = T < 0 ? -T : T;
    // la forme refaite (16 points) : écart au centre du point le plus proche et du plus loin
    const X = [0], Y = [0]; for (let i = 0; i < 15; i++) { X.push(X[i] + CO[d[i]]); Y.push(Y[i] + SI(d[i])); }
    let sx = 0, sy = 0; for (let i = 0; i < 16; i++) { sx += X[i]; sy += Y[i]; }
    let mn = -1, mx = 0; for (let i = 0; i < 16; i++) { const ex = 16 * X[i] - sx, ey = 16 * Y[i] - sy, r = ex * ex + ey * ey; if (mn < 0 || r < mn) mn = r; if (r > mx) mx = r; }
    // 1. une boucle (presque tous les virages du même côté) : cercle, ou spirale (plus d'un tour et demi, ou qui se resserre)
    if (aT >= 10 && A - aT <= 7) return aT >= 25 || (aT >= 15 && 9 * mn < mx) ? 4 : 0;
    // 2. les bouts droits : sur combien de fenêtres de 3 pas le trait va presque tout droit (une ligne brisée en a beaucoup, une vague peu)
    let droits = 0; for (let i = 0; i + 3 <= 15; i++) { const dx = X[i + 3] - X[i], dy = Y[i + 3] - Y[i]; if (dx * dx + dy * dy >= 81225) droits++; }
    // les courbes : des virages du même côté à la suite (un zéro isolé entre deux virages du même côté ne coupe pas la courbe)
    const C = []; let sens = 0, cumul = 0;
    for (let i = 0; i < 14; i++) { const v = a[i]; if (!v) { if (sens && i < 13 && a[i + 1] * sens > 0) continue; if (cumul) C.push(cumul); sens = 0; cumul = 0; continue; }
      const s = v > 0 ? 1 : -1; if (s !== sens && cumul) C.push(cumul); if (s !== sens) { sens = s; cumul = 0; } cumul += v * s; }
    if (cumul) C.push(cumul);
    // 3. une ligne brisée : ses pointes (un virage d'au moins un quart de tour) ; une pointe = V, deux ou plus = éclair
    if (droits >= 7) { let p = 0; for (const c of C) if (c >= 4) p++; return p >= 2 ? 1 : p === 1 ? 2 : -1; }
    // 4. une vague : au moins deux courbes (de sens contraires, puisqu'elles se suivent)
    let b = 0; for (const c of C) if (c >= 2) b++;
    if (b >= 2) return 3;
    return -1;
  }
  function nouvelle(graine) {
    return { graine: graine, rp: pjAlea_(graine), t: 0, vies: VIES, score: 0, serie: 0, serieMax: 0, gardiens: 0, rates: 0, sorts: [0, 0, 0, 0, 0],
      fini: false, fin: 0, spectres: [], prochain: 1500, lane: 2, dernierSigne: -1, dernier: -1e9, n: 0, ev: [] };
  }
  /** le prochain spectre (à ts ms) : un couloir, un signe (deux plus tard), parfois un signe qui changera à mi-chemin */
  function lancer(E, ts) {
    const rp = E.rp, n = nbSignes(ts);
    let l = Math.floor(rp() * 4); if (l >= E.lane) l++; E.lane = l;
    let g1 = POOL[Math.floor(rp() * n)]; if (g1 === E.dernierSigne) g1 = POOL[Math.floor(rp() * n)];
    const s = { id: E.n++, x: LANES[l], t0: ts, d: descente(ts), g: [g1], i: 0, m: null, mort: -1, fin: 0 };
    if (ts >= 55000 && rp() < Math.min(0.45, (ts - 55000) / 180000)) { let g2 = POOL[Math.floor(rp() * n)]; if (g2 === g1) g2 = POOL[(POOL.indexOf(g1) + 1 + Math.floor(rp() * (n - 1))) % n]; s.g.push(g2); s.d = Math.floor(s.d * 5 / 4); }
    else if (ts >= 85000 && rp() < Math.min(0.4, (ts - 85000) / 180000)) { let mg = POOL[Math.floor(rp() * n)]; if (mg === g1) mg = POOL[(POOL.indexOf(g1) + 1) % n]; s.m = { t: ts + Math.floor(s.d / 2), g: mg }; }
    E.dernierSigne = s.g[s.g.length - 1]; E.spectres.push(s); E.prochain = ts + intervalle(ts);
    return s;
  }
  /** le signe qu'il faut tracer pour ce spectre à l'instant t */
  function signe(s, t) { return s.m && s.i === 0 && t >= s.m.t ? s.m.g : s.g[s.i]; }
  function y(s, t) { return Y0 + (YF - Y0) * (t - s.t0) / s.d; }
  function avancer(E, t) {
    while (!E.fini) {
      let b = E.prochain, s0 = null;
      for (const s of E.spectres) if (s.mort < 0 && s.t0 + s.d <= b) { b = s.t0 + s.d; s0 = s; }
      if (b > t) break;
      if (s0) { s0.mort = b; s0.fin = 2; E.vies--; E.serie = 0; if (E.ev) E.ev.push({ k: 'remparts', t: b, s: s0, vies: E.vies }); if (E.vies <= 0) { E.fini = true; E.fin = b; } }
      else lancer(E, b);
    }
    if (!E.fini && t > E.t) E.t = t;
    for (let i = E.spectres.length - 1; i >= 0; i--) if (E.spectres[i].mort >= 0 && E.t - E.spectres[i].mort > 1500) E.spectres.splice(i, 1);   // les vieux s'en vont
  }
  /** un trait : g = [t, v1…v5] ; repousse le spectre le plus proche des remparts qui porte ce signe */
  function geste(E, g) {
    if (E.fini) return false; avancer(E, g[0]); if (E.fini) return false;
    const d = lire(g); if (!d || g[0] - E.dernier < PAUSE) return false;   // illisible, ou deux traits en moins de 0,12 s : ignoré (pas noté)
    E.dernier = g[0]; const t = E.t, k = reconnaitre(d);
    let cible = null; if (k >= 0) for (const s of E.spectres) if (s.mort < 0 && signe(s, t) === k && (!cible || s.t0 + s.d < cible.t0 + cible.d)) cible = s;
    if (!cible) { E.serie = 0; E.rates++; if (E.ev) E.ev.push({ k: 'rate', t: t, signe: k }); return true; }
    if (cible.i === 0 && cible.m && t >= cible.m.t) cible.g[0] = cible.m.g;
    cible.i++; E.score++; E.serie++; E.sorts[k]++; if (E.serie > E.serieMax) E.serieMax = E.serie;
    const fini = cible.i >= cible.g.length; if (fini) { cible.mort = t; cible.fin = 1; }
    if (E.ev) E.ev.push({ k: 'sort', t: t, signe: k, s: cible, repousse: fini, serie: E.serie });
    if (E.serie % GARDIEN === 0) { E.gardiens++; let n = 0; for (const s of E.spectres) if (s.mort < 0 && 2 * (t - s.t0) >= s.d) { s.mort = t; s.fin = 3; n++; } if (E.ev) E.ev.push({ k: 'gardien', t: t, n: n }); }
    return true;
  }
  /** le meilleur score possible à t ms : chaque signe de chaque spectre parti d'ici là (le gardien ne donne pas de point) */
  function max(graine, t) { const E = nouvelle(graine); let n = 0; while (E.prochain <= t) n += lancer(E, E.prochain).g.length; return n; }
  return { nouvelle: nouvelle, avancer: avancer, geste: geste, max: max, coder: coder, lire: lire, reconnaitre: reconnaitre, signe: signe, y: y,
    intervalle: intervalle, descente: descente, NOMS: NOMS, Y0: Y0, YF: YF, GARDIEN: GARDIEN };
}
/* MOTEUR-SORTILEGES>> */

/* ---------- 🎨 le dessin (toile 320 × 400) : la nuit sur le château, les spectres qui descendent, le jeune sorcier sur les remparts ---------- */
const SRT = {
  COUL: ["#2F6FDB", "#E07B00", "#8A4FD8", "#0E8C8C", "#B8860B"],                           // cercle bleu, éclair orange, V violet, vague bleu-vert, spirale or
  NOM: ["Cercle", "Éclair", "V", "Vague", "Spirale"], ICO: ["○", "⚡", "V", "∿", "@"]
};
/** le décor fixe, dessiné une fois dans une toile à part (rien de lourd à chaque image) */
function srtFond(G) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), o = document.createElement("canvas"); o.width = G.W * dpr; o.height = G.H * dpr;
  const c = o.getContext("2d"); c.scale(dpr, dpr);
  const g = c.createLinearGradient(0, 0, 0, G.H); g.addColorStop(0, "#0E1330"); g.addColorStop(.55, "#2B2E5E"); g.addColorStop(.8, "#463F6E"); g.addColorStop(1, "#2A2438"); c.fillStyle = g; c.fillRect(0, 0, G.W, G.H);
  const r = pjAlea_("étoiles·sortilèges"); c.fillStyle = "#FFF6D8"; for (let i = 0; i < 60; i++) { c.globalAlpha = .25 + r() * .6; c.fillRect(r() * G.W, r() * 230, 1.3, 1.3); } c.globalAlpha = 1;
  c.fillStyle = "#FFF3C4"; c.globalAlpha = .9; c.beginPath(); c.arc(258, 92, 20, 0, 7); c.fill(); c.globalAlpha = 1; c.fillStyle = "#2B2E5E"; c.beginPath(); c.arc(266, 86, 17, 0, 7); c.fill();   // le croissant
  // le château au loin : des tours aux toits pointus, des fenêtres dorées
  c.fillStyle = "#151938";
  const tours = [[18, 196, 22], [52, 160, 26], [92, 182, 20], [128, 128, 30], [170, 150, 24], [206, 118, 28], [246, 170, 22], [286, 146, 26]];
  tours.forEach(([x, y, w]) => { c.fillRect(x - w / 2, y, w, 300 - y); c.beginPath(); c.moveTo(x - w / 2 - 4, y); c.lineTo(x, y - w * 1.5); c.lineTo(x + w / 2 + 4, y); c.fill(); });
  c.fillRect(0, 214, G.W, 90);
  c.fillStyle = "#FFC94A"; tours.forEach(([x, y, w], i) => { for (let k = 0; k < 3; k++) if ((i + k) % 2 === 0) { c.globalAlpha = .55 + .1 * k; avRond(c, x - 3, y + 14 + k * 22, 6, 9, 3); c.fill(); } }); c.globalAlpha = 1;
  // les remparts (devant) : pierres et créneaux
  c.fillStyle = "#3A3552"; c.fillRect(0, 330, G.W, 70);
  for (let x = 0; x < G.W; x += 32) c.fillRect(x, 318, 20, 14);
  c.strokeStyle = "rgba(20,16,32,.45)"; c.lineWidth = 1;
  for (let y = 342; y < 400; y += 14) { c.beginPath(); c.moveTo(0, y); c.lineTo(G.W, y); c.stroke(); for (let x = (y / 14) % 2 ? 0 : 18; x < G.W; x += 36) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 14); c.stroke(); } }
  c.fillStyle = "rgba(255,233,168,.08)"; c.fillRect(0, 330, G.W, 3);
  return o;
}
/** un signe dessiné (dans une pastille de rayon r) : sa FORME suffit à le reconnaître, la couleur n'est qu'un plus */
function srtSigne(c, k, x, y, r, col, lw) {
  c.strokeStyle = col; c.lineWidth = lw || 3; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath();
  const s = r * .62;
  if (k === 0) c.arc(x, y, s, 0, 7);
  else if (k === 1) { c.moveTo(x + s * .35, y - s); c.lineTo(x - s * .55, y + s * .08); c.lineTo(x + s * .55, y - s * .08); c.lineTo(x - s * .35, y + s); }
  else if (k === 2) { c.moveTo(x - s * .75, y - s * .7); c.lineTo(x, y + s * .75); c.lineTo(x + s * .75, y - s * .7); }
  else if (k === 3) { c.moveTo(x - s, y); for (let i = 1; i <= 24; i++) { const u = i / 24; c.lineTo(x - s + 2 * s * u, y + Math.sin(u * 12.566) * s * .38); } }
  else { for (let i = 0; i <= 40; i++) { const u = i / 40, a = u * 12.566, rr = s * (1 - .8 * u); if (i) c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); else c.moveTo(x + rr, y); } }
  c.stroke();
}
function srtPastille(c, k, x, y, r, actif, h) {
  c.globalAlpha = actif ? 1 : .55;
  c.fillStyle = "#F7EBCF"; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.strokeStyle = actif ? "#FFE9A8" : "rgba(247,235,207,.4)"; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r + 1.5, 0, 7); c.stroke();
  if (k === -1) avTexte(c, "?", x, y + 1, r, "#5A4A7A"); else srtSigne(c, k, x, y, r, SRT.COUL[k], r > 14 ? 3.2 : 2.6);
  c.globalAlpha = 1;
}
/** un spectre : une cape sombre et déchirée qui flotte, deux yeux pâles ; ses signes au-dessus de la tête */
function srtSpectre(G, c, s, t, M) {
  const h = G.horloge, morte = s.mort >= 0, age = morte ? (t - s.mort) / 1000 : 0;
  let y = M.y(s, morte ? s.mort : t), x = s.x + (reduit ? 0 : Math.sin(h * 1.7 + s.id) * 5), a = 1;
  if (morte) { if (s.fin === 2) { a = Math.max(0, 1 - age * 2.5); } else { a = Math.max(0, 1 - age * 1.6); y -= age * age * 220; } }
  if (a <= 0) return;
  c.globalAlpha = a * .9;
  c.fillStyle = "#1C1A2E"; c.beginPath(); c.moveTo(x, y - 30);
  c.quadraticCurveTo(x + 22, y - 26, x + 20, y + 10);
  for (let i = 0; i < 5; i++) { const xx = x + 20 - i * 10, yy = y + 18 + (reduit ? 0 : Math.sin(h * 6 + i + s.id) * 4) + (i % 2 ? -6 : 0); c.lineTo(xx, yy); }
  c.quadraticCurveTo(x - 22, y - 26, x, y - 30); c.fill();
  c.fillStyle = "#0B0A16"; c.beginPath(); c.ellipse(x, y - 14, 9, 11, 0, 0, 7); c.fill();   // le capuchon
  c.fillStyle = "#BFD4FF"; c.fillRect(x - 5, y - 15, 3, 2); c.fillRect(x + 2, y - 15, 3, 2);
  c.globalAlpha = 1;
  if (morte) return;
  // ses signes : un seul, ou deux à tracer dans l'ordre (le premier en grand) ; un signe qui va changer tremble avant
  const k = M.signe(s, t), py = y - 50;
  if (s.g.length > 1) { const k2 = s.g[1]; if (s.i === 0) { srtPastille(c, k, x - 11, py, 15, true, h); srtPastille(c, k2, x + 17, py + 4, 10, false, h); } else srtPastille(c, k2, x, py, 15, true, h); }
  else { const bientot = s.m && s.i === 0 && t < s.m.t && t > s.m.t - 700, jx = bientot && !reduit ? Math.sin(h * 40) * 2.5 : 0;
    srtPastille(c, k, x + jx, py, 15, true, h); if (bientot) avTexte(c, "↻", x + 18, py - 13, 13, "#FFE9A8"); }
}
/** 🦌 le gardien de lumière : un cerf lumineux qui traverse le bas de l'écran */
function srtGardien(G, c) {
  const V = G.V, k = (G.horloge - V.gardien) / .9; if (k < 0 || k > 1) return;
  const x = -60 + k * 440, y = 270, s = 1.25;
  c.globalAlpha = Math.min(1, (1 - k) * 3); c.fillStyle = "rgba(190,225,255,.22)"; c.fillRect(0, 190, G.W, 140);
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = "#E6F3FF"; c.strokeStyle = "#E6F3FF"; c.lineWidth = 2.5; c.lineCap = "round";
  c.beginPath(); c.ellipse(0, 0, 26, 12, 0, 0, 7); c.fill();                       // le corps
  c.beginPath(); c.moveTo(18, -6); c.lineTo(30, -26); c.lineTo(38, -24); c.lineTo(26, -2); c.fill();   // le cou
  c.beginPath(); c.ellipse(36, -27, 9, 5, -.3, 0, 7); c.fill();                     // la tête
  c.beginPath(); c.moveTo(32, -31); c.lineTo(26, -46); c.moveTo(29, -40); c.lineTo(20, -44); c.moveTo(36, -32); c.lineTo(40, -48); c.moveTo(39, -42); c.lineTo(47, -46); c.stroke();   // les bois
  const p = reduit ? 0 : Math.sin(G.horloge * 22) * 7;
  c.beginPath(); c.moveTo(-18, 6); c.lineTo(-24 - p, 26); c.moveTo(-10, 8); c.lineTo(-6 + p, 26); c.moveTo(12, 8); c.lineTo(6 - p, 26); c.moveTo(20, 6); c.lineTo(26 + p, 26); c.stroke();
  c.restore(); c.globalAlpha = 1;
}
function srtDessin(G, c, dt) {
  const V = G.V, E = G.E, M = G.M || (G.M = PJ_JEUX.sortileges.moteur()), t = E.t;
  if (!V.fond) { V.fond = srtFond(G); V.ecl = []; V.msg = null; V.gardien = -9; V.trait = null; V.vieux = null; }
  c.drawImage(V.fond, 0, 0, G.W, G.H);
  // la ligne des remparts : une lueur qui faiblit quand les vies baissent
  c.strokeStyle = "rgba(255,233,168," + (.15 + .12 * E.vies).toFixed(2) + ")"; c.lineWidth = 2; c.setLineDash([6, 6]); c.beginPath(); c.moveTo(0, M.YF + 8); c.lineTo(G.W, M.YF + 8); c.stroke(); c.setLineDash([]);
  for (const s of E.spectres) srtSpectre(G, c, s, t, M);
  // le jeune sorcier sur les remparts (cape à la couleur du pilote), baguette levée
  { const x = 160, y = 360; c.fillStyle = "#1E1A2C"; c.beginPath(); c.moveTo(x - 14, y + 26); c.lineTo(x, y - 14); c.lineTo(x + 14, y + 26); c.fill();
    c.fillStyle = G.couleur; c.beginPath(); c.moveTo(x - 11, y + 26); c.lineTo(x - 2, y - 4); c.lineTo(x - 2, y + 26); c.fill();
    c.fillStyle = "#E9C9A0"; c.beginPath(); c.arc(x, y - 16, 6, 0, 7); c.fill(); c.fillStyle = "#2A1E14"; c.beginPath(); c.arc(x, y - 19, 6, Math.PI, 0); c.fill();
    c.strokeStyle = "#6B4A2E"; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x + 8, y); c.lineTo(x + 22, y - 18); c.stroke();
    c.fillStyle = "#FFE9A8"; c.globalAlpha = .6 + (reduit ? 0 : .4 * Math.sin(G.horloge * 5)); c.beginPath(); c.arc(x + 23, y - 19, 2.6, 0, 7); c.fill(); c.globalAlpha = 1; }
  srtGardien(G, c);
  // le trait en cours (lumière dorée), puis le dernier trait qui s'efface (couleur du signe reconnu, ou gris s'il n'a servi à rien)
  const ligne = (pts, col, w) => { if (!pts || pts.length < 2) return; c.strokeStyle = col; c.lineWidth = w; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.stroke(); };
  if (V.vieux) { const a = 1 - (G.horloge - V.vieux.h) / .5; if (a <= 0) V.vieux = null; else { c.globalAlpha = a; ligne(V.vieux.pts, V.vieux.col, 5); c.globalAlpha = 1; } }
  if (V.trait) { ligne(V.trait, "rgba(255,233,168,.35)", 11); ligne(V.trait, "#FFE9A8", 4); }
  for (let i = V.ecl.length - 1; i >= 0; i--) { const p = V.ecl[i]; p.v -= dt; if (p.v <= 0) { V.ecl.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; c.globalAlpha = Math.min(1, p.v * 2.5); c.fillStyle = p.col; c.fillRect(p.x, p.y, 3, 3); }
  c.globalAlpha = 1;
  if (V.msg && G.horloge - V.msg.h < .9) { const a = Math.min(1, (1 - (G.horloge - V.msg.h) / .9) * 2), l = V.msg.txt.length * 7.2 + 22;
    c.globalAlpha = a; c.fillStyle = "rgba(0,0,0,.55)"; avRond(c, 160 - l / 2, 284, l, 24, 12); c.fill(); avTexte(c, V.msg.txt, 160, 296, 13, V.msg.col); c.globalAlpha = 1; }
  // les 5 étoiles de la série (en haut à gauche, sous le score) : pleines = sorts réussis d'affilée ; 5 = le gardien
  if (G.enJeu || G.fin) { const n = E.serie % M.GARDIEN; c.fillStyle = "rgba(0,0,0,.45)"; avRond(c, 8, 40, 112, 22, 11); c.fill();
    for (let i = 0; i < M.GARDIEN; i++) avTexte(c, i < n ? "★" : "☆", 22 + i * 15, 51, 13, i < n ? "#FFE9A8" : "rgba(255,243,218,.55)");
    avTexte(c, "🦌", 106, 51, 11, "#fff"); }
  // les bulles d'aide (sur les remparts, jamais sur le ciel)
  const bulle = (l1, l2) => { c.fillStyle = "rgba(0,0,0,.62)"; avRond(c, 12, 334, 296, 44, 12); c.fill(); avTexte(c, l1, 160, 349, 12, "#FFE9A8"); avTexte(c, l2, 160, 365, 11, "#FFF3DA"); };
  if (G.enJeu) {
    if (t < 7000) bulle("Trace le signe du spectre, d'un seul trait,", "n'importe où sur l'écran : il s'enfuit");
    else if (t >= 20000 && t < 24500) bulle("⚡ Nouveau signe : l'éclair", "un zigzag avec deux pointes");
    else if (t >= 38000 && t < 42500) bulle("@ Nouveau signe : la spirale", "tourne au moins deux fois en serrant");
    else if (t >= 55000 && t < 59500) bulle("Deux signes sur un spectre :", "trace le grand d'abord, puis le petit");
    else if (t >= 85000 && t < 89500) bulle("↻ Certains signes changent en chemin :", "regarde bien avant de tracer");
  }
}
function srtEclats(G, x, y, col, n) { if (reduit) return; for (let i = 0; i < n; i++) G.V.ecl.push({ x, y, vx: (Math.random() - .5) * 200, vy: -30 - Math.random() * 140, v: .45 + Math.random() * .4, col }); }
pjEnregistrer("sortileges", {
  moteur: pjMoteurSortileges_,
  regles: ["🪄 Des spectres descendent vers le château. Trace d'un seul trait, n'importe où, le signe qu'ils portent : ils s'enfuient.",
    "○ cercle · V · ∿ vague, puis ⚡ éclair (zigzag) et @ spirale (2 tours). Le sens ne compte pas.",
    "🦌 5 sorts réussis d'affilée : le gardien de lumière chasse les spectres proches du château.",
    "💔 Un spectre sur les remparts coûte une vie (3 vies). Plus tard : deux signes, et des signes qui changent."],
  dessin: srtDessin,
  debut(G) { G.M = PJ_JEUX.sortileges.moteur(); },
  poser(G, x, y) { G.V.trait = [[x, y]]; },
  glisser(G, x, y) { const l = G.V.trait; if (!l) return; const p = l[l.length - 1], dx = x - p[0], dy = y - p[1]; if (dx * dx + dy * dy >= 4 && l.length < 600) l.push([x, y]); },
  lever(G, x, y, stamp) {
    const l = G.V.trait; G.V.trait = null; if (!l) return; l.push([x, y]);
    const code = G.M.coder(l.map(p => [Math.round(p[0]), Math.round(p[1])]));
    if (!code) return;   // un simple toucher : rien
    G.V.vieux = { pts: l, col: "rgba(200,200,220,.8)", h: G.horloge };
    G.noter(code, stamp);
  },
  evenement(G, ev) {
    const V = G.V;
    if (ev.k === "sort") { const col = SRT.COUL[ev.signe]; if (V.vieux) V.vieux.col = col;
      V.msg = { txt: "✓ " + SRT.NOM[ev.signe] + (ev.repousse ? "" : " · encore un"), col: "#FFE9A8", h: G.horloge };
      srtEclats(G, ev.s.x, G.M.y(ev.s, ev.t) - 20, "#FFE9A8", ev.repousse ? 16 : 8); pjSon("touche"); }
    else if (ev.k === "rate") { V.msg = { txt: ev.signe < 0 ? "✗ Signe pas reconnu" : "✗ " + SRT.NOM[ev.signe] + " : aucun spectre ne le porte", col: "#FFB27A", h: G.horloge }; pjSon("rate"); }
    else if (ev.k === "gardien") { V.gardien = G.horloge; V.msg = { txt: "🦌 Le gardien de lumière !", col: "#CFE8FF", h: G.horloge + .3 }; pjSon("ralenti"); }
    else if (ev.k === "remparts") { V.flash = .35; V.msg = { txt: "💔 Un spectre a touché les remparts", col: "#FFB27A", h: G.horloge }; pjSon("boum"); pjVibrer(ev.vies === 1 ? [60, 40, 120] : 40); }
  },
  bilan(G) { const E = G.E; return "🪄 " + E.score + " sort" + (E.score > 1 ? "s" : "") + " réussi" + (E.score > 1 ? "s" : "") + " · meilleure série " + E.serieMax + " · 🦌 " + E.gardiens + " gardien" + (E.gardiens > 1 ? "s" : ""); }
});
