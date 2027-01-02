/* Versus · 🪄 LES SORTILÈGES (petit jeu de février 2027, du 16 à la fin du mois · univers « L'école des sorciers ») · base commune : js/23-pj.js
   Le geste : DESSINER UN SIGNE D'UN SEUL TRAIT, n'importe où sur l'écran. Des spectres glissent vers les remparts du château ; chacun porte
   un signe ; tracer ce signe repousse le spectre le plus proche des remparts qui le porte.
   · 5 signes seulement : ○ le cercle, ⚡ l'éclair (un Z, en pointes : 2 pointes ou plus), V (une pointe), ∿ la vague (des bosses rondes,
     une ou plus), @ la spirale (au moins 1 tour et demi). Le sens et le côté ne comptent pas (un V à l'envers reste un V) : c'est la
     FORME du trait qui compte (une boucle ? des pointes nettes ? des bosses rondes ?).
   · Montée (Théo, 05/12/2026 : plus vite) : 10 s avec 3 signes et un spectre à la fois, lents ; puis l'éclair (14 s), la spirale (22 s),
     plusieurs spectres à la fois, plus rapides ; dès 32 s des spectres à DEUX signes (dans l'ordre) ; dès 46 s des signes qui se mélangent
     (le signe change à mi-chemin).
   · Points : 1 par sort réussi (un signe effacé). 5 sorts réussis d'affilée : le gardien de lumière (un cerf) balaie tous les spectres
     de l'écran (sans points, il protège). Un spectre qui touche les remparts = une vie (3 vies).
   · Un sort raté (pas reconnu, ou aucun spectre ne porte ce signe) : 💨 pschitt, la baguette se tait 0,8 s, et 3 ratés d'affilée = une vie
     (tracer les 5 signes en boucle sans viser ne paie pas).
   · Chaque spectre (couloir, signes) est tiré de la graine du mois ET de l'instant du dernier trait (Théo, 05/12/2026) : une partie
     différente à chaque fois, même difficulté.
   · Le serveur rejoue la partie avec les instants et les traits (codés en 15 directions) : app_scripts/versus/PJ_Sortileges.js, copie
     exacte du bloc MOTEUR. Le moteur reconnaît le signe lui-même (le même calcul ici et au serveur). */
"use strict";

/* <<MOTEUR-SORTILEGES · copie EXACTE dans app_scripts/versus/PJ_Sortileges.js (test : outils-tests/tpj-fevrier.js).
   Un geste = [t, v1…v12] : le trait rééchantillonné finement, lissé (le tremblement s'efface, les pointes restent), puis repris en
   25 points à égale distance, soit 24 directions (32 directions possibles, de 0 à 31), rangées 2 par valeur (v = d0 × 32 + d1).
   La reconnaissance ne regarde que ces 24 directions, c.-à-d. les virages (en 32es de tour) : une boucle (cercle, spirale) tourne
   toujours du même côté ; sinon on cherche les COUDES (des virages du même côté à la suite) et leur NETTETÉ : la part du coude prise en
   deux pas. Une pointe tourne d'un coup (nette), une bosse tourne peu à peu (ronde). Que des + − × ÷ (pas de racine : une racine
   « à la main » par divisions, pour le codage du trait seulement). */
function pjMoteurSortileges_() {
  const VIES = 3, Y0 = 120, YF = 318, LANES = [52, 106, 160, 214, 268], POOL = [0, 2, 3, 1, 4], GARDIEN = 5, PAUSE = 120, PSCHITT = 800, RATES_VIE = 3;
  const NOMS = ['cercle', 'éclair', 'V', 'vague', 'spirale'], NP = 24;
  /** le rythme (Théo, 05/12/2026 : « au début il ne se passe rien ») : 10 s de prise en main (3 signes, un spectre lent à la fois), puis les
      spectres arrivent vite de plus en plus serrés ; les nouveautés arrivent tôt (PALIERS : bulle annoncée à chaque fois) */
  const CALME = 10000, PALIERS = [14000, 22000, 32000, 46000];   // ⚡ l'éclair, @ la spirale, deux signes sur un spectre, signes qui changent
  const intervalle = t => 700 + Math.floor(7600000 / (Math.max(0, t - CALME) + 4000));   // ms entre deux spectres : 2,6 s pendant 10 s, 1,2 s à 22 s, 0,9 s à 45 s, 0,8 s à 1 min 30
  const descente = t => Math.max(3600, 5500 - Math.floor(Math.max(0, t - CALME) * 15 / 1000));   // ms pour glisser jusqu'aux remparts : 5,5 s → 3,6 s (vers 2 min 17), jamais moins (le signe se lit)
  const nbSignes = t => t < PALIERS[0] ? 3 : t < PALIERS[1] ? 4 : 5;
  /** une racine carrée par divisions (Héron) : seulement pour mesurer le trait au codage */
  function racine(v) { if (!(v > 0)) return 0; let r = v > 1 ? v / 2 : 1; for (let i = 0; i < 40; i++) r = (r + v / r) / 2; return r; }
  /** la direction (0 à 31 ; 0 = vers la droite, 8 = vers le bas) d'un petit déplacement, par comparaisons aux tangentes des bords des secteurs */
  const TG = [0.098491, 0.303347, 0.534511, 0.820679, 1.218504, 1.870868, 3.296558, 10.15317];
  function dir32(dx, dy) {
    const ax = dx < 0 ? -dx : dx, ay = dy < 0 ? -dy : dy; let q = 0; while (q < 8 && ay > ax * TG[q]) q++;
    return dx >= 0 ? (dy >= 0 ? q : (32 - q) % 32) : (dy >= 0 ? 16 - q : 16 + q);
  }
  /** le trait (points [x, y] du doigt) codé en 12 entiers ; null s'il est trop court (un simple toucher) */
  function coder(pts) {
    const p = []; for (const q of pts) { const x = q[0], y = q[1]; if (!p.length || x !== p[p.length - 1][0] || y !== p[p.length - 1][1]) p.push([x, y]); }
    if (p.length < 2) return null;
    const L = [0]; for (let i = 1; i < p.length; i++) { const dx = p[i][0] - p[i - 1][0], dy = p[i][1] - p[i - 1][1]; L.push(L[i - 1] + racine(dx * dx + dy * dy)); }
    const tot = L[L.length - 1]; if (tot < 36) return null;
    const m = NP * 4, q = [p[0]]; let j = 1;   // 97 points à égale distance…
    for (let k = 1; k <= m; k++) { const s = tot * k / m; while (j < p.length - 1 && L[j] < s) j++;
      const a = L[j - 1], b = L[j], u = b > a ? (s - a) / (b - a) : 0; q.push([p[j - 1][0] + (p[j][0] - p[j - 1][0]) * u, p[j - 1][1] + (p[j][1] - p[j - 1][1]) * u]); }
    let z = q; for (let n = 0; n < 8; n++) { const w = z.map(x => x.slice()); for (let k = 1; k < m; k++) { w[k][0] = (z[k - 1][0] + 2 * z[k][0] + z[k + 1][0]) / 4; w[k][1] = (z[k - 1][1] + 2 * z[k][1] + z[k + 1][1]) / 4; } z = w; }   // …lissés…
    const d = []; for (let k = 0; k < NP; k++) d.push(dir32(z[4 * k + 4][0] - z[4 * k][0], z[4 * k + 4][1] - z[4 * k][1]));   // …puis 24 directions
    const v = []; for (let k = 0; k < NP; k += 2) v.push(d[k] * 32 + d[k + 1]);
    return v;
  }
  /** les 24 directions d'un geste (null si une valeur sort des bornes) */
  function lire(g) {
    if (g.length < 1 + NP / 2) return null; const d = [];
    for (let i = 1; i <= NP / 2; i++) { const v = g[i]; if (!(v >= 0 && v < 1024)) return null; d.push(Math.floor(v / 32), v % 32); }
    return d;
  }
  /** 🔮 le signe d'un trait : 0 cercle, 1 éclair, 2 V, 3 vague, 4 spirale ; -1 = pas reconnu */
  function reconnaitre(d) {
    const n = NP - 1, a = []; for (let i = 0; i < n; i++) a.push((d[i + 1] - d[i] + 48) % 32 - 16);   // les virages, en 32es de tour (de −16 à +15)
    let T = 0, A = 0; for (const v of a) { T += v; A += v < 0 ? -v : v; }
    const aT = T < 0 ? -T : T;
    // 1. une boucle (presque tous les virages du même côté, plus de 2/3 de tour) : cercle, ou spirale à partir d'environ 1 tour 1/3 (42/32)
    if (aT >= 20 && A - aT <= 10) return aT >= 42 ? 4 : 0;
    // 2. les coudes : des virages du même côté à la suite (les zéros, et un petit virage contraire au milieu d'un coude qui continue, ne le coupent pas)
    const B = []; let c = null;
    for (let i = 0; i < n; i++) { const v = a[i]; if (!v) continue; const s = v > 0 ? 1 : -1;
      if (c && s !== c.s && v * v <= 1) { let j = i + 1; while (j < n && !a[j]) j++; if (j < n && a[j] * c.s > 0) { c.t -= 1; continue; } }
      if (c && s === c.s) { c.t += v * s; c.f = i; continue; }
      if (c) B.push(c); c = { s: s, d: i, f: i, t: v * s }; }
    if (c) B.push(c);
    // 3. la netteté : pour chaque grand coude (au moins 4/32 de tour), le plus grand virage fait en deux pas, rapporté au coude entier
    let net = 0, tout = 0, nb = 0;
    for (const b of B) { if (b.t < 4) continue; let p2 = 0; for (let i = b.d; i <= b.f; i++) { const w = (a[i] + (i < b.f ? a[i + 1] : 0)) * b.s; if (w > p2) p2 = w; } net += p2; tout += b.t; nb++; }
    if (!nb) return -1;   // presque droit : aucun signe
    // des pointes (nettes) : une = V, deux ou plus = éclair ; des bosses (rondes), une ou plus = vague. Pour plusieurs coudes, les bouts
    // tout droits (virage nul) comptent aussi pour les pointes : un zigzag a des traits droits entre ses pointes, une vague ondule sans arrêt
    let droits = 0; for (const v of a) if (!v) droits++;
    if (nb >= 2) return 100 * net + 2 * droits * tout >= 88 * tout ? 1 : 3;
    return 100 * net >= 55 * tout ? 2 : 3;
  }
  function nouvelle(graine) {
    return { graine: graine, t: 0, vies: VIES, score: 0, serie: 0, serieMax: 0, gardiens: 0, rates: 0, sorts: [0, 0, 0, 0, 0],
      fini: false, fin: 0, spectres: [], prochain: 1500, lane: 2, dernierSigne: -1, dernier: -1e9, bloque: 0, ratesSuite: 0, n: 0, ev: [] };
  }
  /** le prochain spectre (à ts ms) : un couloir, un signe (deux plus tard), parfois un signe qui changera à mi-chemin ; tirés de la graine ET
      de l'instant du dernier trait (Théo, 05/12/2026 : une partie différente à chaque fois) */
  function lancer(E, ts) {
    const rp = pjAlea_(E.graine + '·spectre·' + E.n + '·' + E.dernier), n = nbSignes(ts);
    let l = Math.floor(rp() * 4); if (l >= E.lane) l++; E.lane = l;
    let g1 = POOL[Math.floor(rp() * n)]; if (g1 === E.dernierSigne) g1 = POOL[Math.floor(rp() * n)];
    const s = { id: E.n++, x: LANES[l], t0: ts, d: descente(ts), g: [g1], i: 0, m: null, mort: -1, fin: 0 };
    if (ts >= PALIERS[2] && rp() < Math.min(0.45, (ts - PALIERS[2]) / 100000)) { let g2 = POOL[Math.floor(rp() * n)]; if (g2 === g1) g2 = POOL[(POOL.indexOf(g1) + 1 + Math.floor(rp() * (n - 1))) % n]; s.g.push(g2); s.d = Math.floor(s.d * 5 / 4); }
    else if (ts >= PALIERS[3] && rp() < Math.min(0.4, (ts - PALIERS[3]) / 100000)) { let mg = POOL[Math.floor(rp() * n)]; if (mg === g1) mg = POOL[(POOL.indexOf(g1) + 1) % n]; s.m = { t: ts + Math.floor(s.d / 2), g: mg }; }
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
    const d = lire(g); if (!d || g[0] - E.dernier < PAUSE || g[0] < E.bloque) return false;   // illisible, deux traits en moins de 0,12 s, ou baguette au repos (pschitt) : ignoré (pas noté)
    E.dernier = g[0]; const t = E.t, k = reconnaitre(d);
    let cible = null; if (k >= 0) for (const s of E.spectres) if (s.mort < 0 && signe(s, t) === k && (!cible || s.t0 + s.d < cible.t0 + cible.d)) cible = s;
    if (!cible) {   // 💨 un sort raté (pas reconnu, ou aucun spectre ne porte ce signe) : la série tombe, la baguette se tait 0,8 s ; 3 d'affilée = une vie
      E.serie = 0; E.rates++; E.ratesSuite++; E.bloque = t + PSCHITT; const vie = E.ratesSuite >= RATES_VIE;
      if (vie) { E.ratesSuite = 0; E.vies--; if (E.vies <= 0) { E.fini = true; E.fin = t; } }
      if (E.ev) E.ev.push({ k: 'rate', t: t, signe: k, vie: vie, vies: E.vies, suite: vie ? RATES_VIE : E.ratesSuite });
      return true; }
    if (cible.i === 0 && cible.m && t >= cible.m.t) cible.g[0] = cible.m.g;
    E.ratesSuite = 0; cible.i++; E.score++; E.serie++; E.sorts[k]++; if (E.serie > E.serieMax) E.serieMax = E.serie;
    const fini = cible.i >= cible.g.length; if (fini) { cible.mort = t; cible.fin = 1; }
    if (E.ev) E.ev.push({ k: 'sort', t: t, signe: k, s: cible, repousse: fini, serie: E.serie });
    if (E.serie % GARDIEN === 0) { E.gardiens++; let n = 0; for (const s of E.spectres) if (s.mort < 0 && 2 * (t - s.t0) >= s.d) { s.mort = t; s.fin = 3; n++; } if (E.ev) E.ev.push({ k: 'gardien', t: t, n: n }); }
    return true;
  }
  /** le meilleur score possible à t ms : chaque signe de chaque spectre parti d'ici là (le gardien ne donne pas de point) */
  function max(graine, t) { let w = 1500, n = 0; while (w <= t) { n += w >= PALIERS[2] ? 2 : 1; w += intervalle(w); } return n; }   // au plus : deux signes par spectre dès qu'ils existent (ils dépendent des traits)
  return { nouvelle: nouvelle, avancer: avancer, geste: geste, max: max, coder: coder, lire: lire, reconnaitre: reconnaitre, signe: signe, y: y,
    intervalle: intervalle, descente: descente, PALIERS: PALIERS, CALME: CALME, NOMS: NOMS, Y0: Y0, YF: YF, GARDIEN: GARDIEN, PSCHITT: PSCHITT, RATES_VIE: RATES_VIE };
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
    c.fillStyle = t < E.bloque ? "#8A8698" : "#FFE9A8"; c.globalAlpha = .6 + (reduit ? 0 : .4 * Math.sin(G.horloge * 5)); c.beginPath(); c.arc(x + 23, y - 19, 2.6, 0, 7); c.fill(); c.globalAlpha = 1; }
  srtGardien(G, c);
  // le trait en cours (lumière dorée), puis le dernier trait qui s'efface (couleur du signe reconnu, ou gris s'il n'a servi à rien)
  const ligne = (pts, col, w) => { if (!pts || pts.length < 2) return; c.strokeStyle = col; c.lineWidth = w; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.stroke(); };
  if (V.vieux) { const a = 1 - (G.horloge - V.vieux.h) / .5; if (a <= 0) V.vieux = null; else { c.globalAlpha = a; ligne(V.vieux.pts, V.vieux.col, 5); c.globalAlpha = 1; } }
  if (V.trait) { ligne(V.trait, "rgba(255,233,168,.35)", 11); ligne(V.trait, "#FFE9A8", 4); }
  for (let i = V.ecl.length - 1; i >= 0; i--) { const p = V.ecl[i]; p.v -= dt; if (p.v <= 0) { V.ecl.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; c.globalAlpha = Math.min(1, p.v * 2.5); c.fillStyle = p.col; c.fillRect(p.x, p.y, 3, 3); }
  c.globalAlpha = 1;
  if (V.msg && G.horloge - V.msg.h < .9) { const a = Math.min(1, (1 - (G.horloge - V.msg.h) / .9) * 2), l = V.msg.txt.length * 7.2 + 22;
    c.globalAlpha = a; c.fillStyle = "rgba(0,0,0,.55)"; avRond(c, 160 - l / 2, 284, l, 24, 12); c.fill(); avTexte(c, V.msg.txt, 160, 296, 13, V.msg.col); c.globalAlpha = 1; }
  // les 5 étoiles de la série (dans la barre du haut, entre le score et les cœurs) : pleines = sorts réussis d'affilée ; 5 = le gardien
  if (G.enJeu || G.fin) { const n = E.serie % M.GARDIEN; c.fillStyle = "rgba(0,0,0,.45)"; avRond(c, 140, 8, 70, 28, 14); c.fill();
    for (let i = 0; i < M.GARDIEN; i++) avTexte(c, i < n ? "★" : "☆", 151 + i * 12, 22, 12, i < n ? "#FFE9A8" : "rgba(255,243,218,.55)"); }
  // 💨 la baguette au repos après un sort raté, et les ratés d'affilée (3 = une vie)
  if (G.enJeu && E.ratesSuite > 0) avTexte(c, "✗".repeat(E.ratesSuite) + " " + E.ratesSuite + "/" + M.RATES_VIE, 222, 352, 12, "#FFB27A");
  if (G.enJeu && t < E.bloque) avTexte(c, "💨", 190, 334, 14, "#fff");
  // les bulles d'aide (sur les remparts, jamais sur le ciel)
  const bulle = (l1, l2) => { c.fillStyle = "rgba(0,0,0,.62)"; avRond(c, 12, 334, 296, 44, 12); c.fill(); avTexte(c, l1, 160, 349, 12, "#FFE9A8"); avTexte(c, l2, 160, 365, 11, "#FFF3DA"); };
  if (G.enJeu) {
    const P = PJ_JEUX.sortileges.P || (PJ_JEUX.sortileges.P = pjMoteurSortileges_().PALIERS);   // les nouveautés, annoncées AU MOMENT où elles arrivent
    if (t < 7000) bulle("Trace le signe du spectre, d'un seul trait,", "n'importe où sur l'écran : il s'enfuit");
    else if (t >= P[0] && t < P[0] + 4500) bulle("⚡ Nouveau signe : l'éclair", "un Z, en pointes bien nettes (2 pointes ou plus)");
    else if (t >= P[1] && t < P[1] + 4500) bulle("@ Nouveau signe : la spirale", "au moins un tour et demi, en serrant");
    else if (t >= P[2] && t < P[2] + 4500) bulle("Deux signes sur un spectre :", "trace le grand d'abord, puis le petit");
    else if (t >= P[3] && t < P[3] + 4500) bulle("↻ Certains signes changent en chemin :", "regarde bien avant de tracer");
  }
}
function srtEclats(G, x, y, col, n) { if (reduit) return; for (let i = 0; i < n; i++) G.V.ecl.push({ x, y, vx: (Math.random() - .5) * 200, vy: -30 - Math.random() * 140, v: .45 + Math.random() * .4, col }); }
/** les 5 signes en petites images, pour l'intro (la forme suffit ; la couleur n'est qu'un plus) */
function srtPictos() {
  const d = ["M14 5a9 9 0 1 0 0.01 0", "M17 4 L8 15 L20 13 L11 24", "M5 6 L14 23 L23 6", "M3 14 Q7.5 5 12 14 T21 14 T26 12", ""],
    ordre = [0, 2, 3, 1, 4];
  { let p = ""; for (let i = 0; i <= 48; i++) { const u = i / 48, an = u * 2 * 6.283, r = 11 * (1 - .8 * u); p += (i ? " L" : "M") + (14 + Math.cos(an) * r).toFixed(1) + " " + (14 + Math.sin(an) * r).toFixed(1); } d[4] = p; }   // la spirale : 2 tours qui se resserrent
  return '<div class="srt-pictos" role="list" aria-label="Les 5 signes" style="display:flex;justify-content:center;gap:6px;flex-wrap:wrap;margin:2px 0 8px">' + ordre.map(k =>
    '<span role="listitem" style="display:flex;flex-direction:column;align-items:center;font-size:12px;line-height:1.2;min-width:52px">' +
    '<svg width="30" height="30" viewBox="0 0 28 28" aria-hidden="true" style="background:#F7EBCF;border-radius:50%"><path d="' + d[k] + '" fill="none" stroke="' + SRT.COUL[k] + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
    SRT.NOM[k] + "</span>").join("") + "</div>";
}
pjEnregistrer("sortileges", {
  moteur: pjMoteurSortileges_,
  regles: ["🪄 Des spectres descendent vers le château. Trace d'un seul trait, n'importe où, le signe qu'ils portent : ils s'enfuient.",
    "Cercle, V et vague (bosses rondes), puis éclair (un Z, en pointes) et spirale (1 tour et demi). Le sens ne compte pas.",
    "🦌 5 sorts réussis d'affilée : le gardien de lumière chasse les spectres proches du château.",
    "💨 Un sort raté : ta baguette se tait 0,8 s. 3 ratés d'affilée ou un spectre sur les remparts : une vie de moins (3 vies)."],
  intro: () => srtPictos(),
  dessin: srtDessin,
  debut(G) { G.M = PJ_JEUX.sortileges.moteur(); },
  poser(G, x, y) { G.V.trait = [[x, y]]; },
  glisser(G, x, y) { const l = G.V.trait; if (!l) return; const p = l[l.length - 1], dx = x - p[0], dy = y - p[1]; if (dx * dx + dy * dy >= 4 && l.length < 600) l.push([x, y]); },
  lever(G, x, y, stamp) {
    const l = G.V.trait; G.V.trait = null; if (!l) return; l.push([x, y]);
    const code = G.M.coder(l.map(p => [Math.round(p[0]), Math.round(p[1])]));
    if (!code) return;   // un simple toucher : rien
    G.V.vieux = { pts: l, col: "rgba(200,200,220,.8)", h: G.horloge };
    const pris = G.noter(code, stamp);
    if (pris === false && G.E && !G.E.fini && G.E.t < G.E.bloque) G.V.msg = { txt: "💨 Baguette au repos : attends un instant", col: "#CFC8E6", h: G.horloge };
  },
  evenement(G, ev) {
    const V = G.V;
    if (ev.k === "sort") { const col = SRT.COUL[ev.signe]; if (V.vieux) V.vieux.col = col;
      V.msg = { txt: "✓ " + SRT.NOM[ev.signe] + (ev.repousse ? "" : " · encore un"), col: "#FFE9A8", h: G.horloge };
      srtEclats(G, ev.s.x, G.M.y(ev.s, ev.t) - 20, "#FFE9A8", ev.repousse ? 16 : 8); pjSon("touche"); }
    else if (ev.k === "rate") {
      if (ev.vie) { V.flash = .35; V.msg = { txt: "💔 3 sorts ratés d'affilée : une vie", col: "#FFB27A", h: G.horloge }; pjSon("boum"); pjVibrer(ev.vies === 1 ? [60, 40, 120] : 40); }
      else { V.msg = { txt: ev.signe < 0 ? "✗ Pas reconnu : un seul trait, bien net" : "✗ " + SRT.NOM[ev.signe] + " : aucun spectre ne le porte", col: "#FFB27A", h: G.horloge }; pjSon("rate"); } }
    else if (ev.k === "gardien") { V.gardien = G.horloge; V.msg = { txt: "🦌 Le gardien de lumière !", col: "#CFE8FF", h: G.horloge + .3 }; pjSon("ralenti"); }
    else if (ev.k === "remparts") { V.flash = .35; V.msg = { txt: "💔 Un spectre a touché les remparts", col: "#FFB27A", h: G.horloge }; pjSon("boum"); pjVibrer(ev.vies === 1 ? [60, 40, 120] : 40); }
  },
  bilan(G) { const E = G.E; return "🪄 " + E.score + " sort" + (E.score > 1 ? "s" : "") + " réussi" + (E.score > 1 ? "s" : "") + " · meilleure série " + E.serieMax + " · 🦌 " + E.gardiens + " gardien" + (E.gardiens > 1 ? "s" : ""); }
});
