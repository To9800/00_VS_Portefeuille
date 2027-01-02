/* Versus · 🗡️ LA NUQUE DU TITAN (petit jeu de novembre 2027, du 16 à la fin du mois · univers « Le Mur des titans ») · base commune : js/23-pj.js
   Le geste : TRANCHER D'UN COUP SEC (glisser-couper). Des Titans passent derrière les toits de la ville ; quand l'un se retourne, sa nuque
   apparaît (la zone claire) avec une entaille marquée (un trait fléché) : il faut la trancher d'un glissé RAPIDE qui traverse la nuque, dans
   le sens de la flèche (à 37° près).
   · (Théo, 05/12/2026 : règle douce) un coup dans le vide ne coûte RIEN ; un coup qui passe à travers une nuque dans le mauvais sens, ou sur
     un soldat allié (cape verte qui passe au grappin) = −1 ❤️ (une seule vie par coup) ; une nuque qui se referme = −1 ❤️ (3 vies).
     Le spam ne paie pas : un coup au hasard qui traverse une nuque tombe 4 fois sur 5 dans le mauvais sens. Un coup dans le vide n'est
     pas noté (la trace ne se remplit pas pour rien).
   · Un glissé lent (plus de 0,45 s) ou trop court (moins de 36 points) n'est pas un coup : il ne compte pas (« plus vite ! »).
   · Montée (Théo, 05/12/2026 : 10-15 s de prise en main, puis vite) : 10 s calmes (un Titan à la fois, grosses nuques, ↓ et → seulement) ;
     puis plusieurs Titans à la fois, nuques plus petites et ouvertes moins longtemps ; 4 sens (10 s), soldats alliés (14 s), diagonales
     (22 s), Titan anormal dont la nuque zigzague (30 s), 16 sens (60 s).
   · Toujours faisable : deux nuques ne sont jamais à moins de 42 points l'une de l'autre, un allié ne passe jamais à moins de 44 points
     (en hauteur) d'une nuque ouverte : un coup sec court et bien centré ne touche que la bonne nuque. La fin vient de la vitesse.
   · Une partie différente à chaque fois (Théo, 05/12/2026) : chaque vague de Titans est tirée de la graine du mois ET de l'instant du
     dernier coup noté ; le rythme et les paliers ne bougent pas (aussi dure pour tous).
   · Le serveur rejoue la partie avec les coups notés (instant, durée, 3 points entiers) : app_scripts/versus/PJ_Nuque.js, copie exacte du
     bloc MOTEUR. */
"use strict";

/* <<MOTEUR-NUQUE · copie EXACTE dans app_scripts/versus/PJ_Nuque.js (test : outils-tests/tpj-novembre.js).
   Un geste = [t, dur, x0, y0, xm, ym, x1, y1] : t = l'instant où le doigt se lève (ms), dur = la durée du glissé (ms), puis le point de
   départ, le point du milieu (à mi-temps) et le point d'arrivée, en points entiers de la toile 320 × 400. Le coup est jugé à l'instant
   t (la nuque doit être encore ouverte), aux positions de mi-coup (t − dur / 2 : la nuque d'un anormal et les alliés bougent).
   Que des entiers : distances au carré, produits en croix ; le sens est comparé par un produit scalaire (cos ≥ 0,8, soit 37° près).
   Une partie différente à chaque fois (Théo, 05/12/2026) : chaque vague (Titans, nuques, alliés) est tirée de la graine du mois ET de
   l'instant du dernier coup noté (E.dernier), au moment fixe de la vague (dans avancer) ; le rythme (vagues, fenêtres, paliers) ne dépend que
   du temps : la difficulté est la même pour tous. Le plafond (max) ne rejoue donc plus le tirage : il compte le cas le plus favorable. */
function pjMoteurNuque_() {
  const VIES = 3, COLS = [40, 100, 160, 220, 280], HAUTS = [168, 200, 232], RA = 16, ECART = 44, ZIG = 16;
  const MONTE = 450, TOURNE = 300, SORTIE = 450, DUR_MAX = 450, LONG_MIN = 36, ALLIE_MS = 1500;
  /** les 16 sens (0 = vers la droite, 4 = vers le bas, 8 = vers la gauche, 12 = vers le haut), × 100 */
  const DIRS = [[100, 0], [92, 38], [71, 71], [38, 92], [0, 100], [-38, 92], [-71, 71], [-92, 38], [-100, 0], [-92, -38], [-71, -71], [-38, -92], [0, -100], [38, -92], [71, -71], [92, -38]];
  /** le rythme (Théo, 05/12/2026 : « au début il ne se passe rien ») : CALME = 10 s de prise en main ; les PALIERS sont annoncés par une bulle */
  const CALME = 10000, PALIERS = [10000, 14000, 22000, 30000, 60000];   // 4 sens, alliés, diagonales, Titan anormal, 16 sens
  const dt_ = t => t > CALME ? t - CALME : 0;
  const attente = t => t < CALME ? 900 : Math.max(200, 900 - Math.floor(dt_(t) * 14 / 1000));                       // ms face à nous avant de se retourner
  const fenetre = t => t < CALME ? 2400 : Math.max(200, 400 + Math.floor(2000 * 40000 / (dt_(t) + 40000)) - Math.floor(dt_(t) / 1000));   // ms de nuque ouverte : 2,3 s → 1,15 s (45 s) → 0,7 s (100 s) → 0,5 s (150 s)
  const rayon = t => t < CALME ? 26 : Math.max(16, 26 - Math.floor(dt_(t) / 6000));                                   // la nuque : 26 → 21 (40 s) → 16 (70 s)
  const intervalle = t => t < CALME ? 2300 : Math.max(650, 2100 - Math.floor(dt_(t) * 8 / 1000));                    // ms entre deux vagues de Titans
  const pAllie = t => t < PALIERS[1] ? 0 : Math.min(70, 25 + Math.floor((t - PALIERS[1]) / 2000));                    // % de vagues avec un allié dans le passage
  const pAnormal = t => t < PALIERS[3] ? 0 : Math.min(35, 18 + Math.floor((t - PALIERS[3]) / 6000));                  // % de Titans anormaux (un seul à la fois)
  const sens = t => t < PALIERS[0] ? [4, 0] : t < PALIERS[2] ? [4, 0, 12, 8] : t < PALIERS[4] ? [4, 0, 12, 8, 2, 6, 10, 14] : [4, 0, 12, 8, 2, 6, 10, 14, 1, 3, 5, 7, 9, 11, 13, 15];
  /** les chances (%) d'un 2e, 3e, 4e Titan dans la vague */
  const p2 = t => Math.min(55, Math.floor(dt_(t) * 3 / 2000) + 10), p3 = t => Math.min(45, Math.floor(Math.max(0, dt_(t) - 25000) * 3 / 10000)), p4 = t => Math.min(35, Math.floor(Math.max(0, dt_(t) - 70000) * 3 / 10000));
  /** combien de Titans dans la vague (1 à 4) */
  function taille(rp, t) {
    let k = 1;
    if (t >= CALME && rp() * 100 < p2(t)) k++;
    if (rp() * 100 < p3(t)) k++;
    if (rp() * 100 < p4(t)) k++;
    return k;
  }
  /** au plus combien de Titans dans la vague (le tirage le plus favorable) */
  const tailleMax = t => 1 + (t >= CALME && p2(t) > 0 ? 1 : 0) + (p3(t) > 0 ? 1 : 0) + (p4(t) > 0 ? 1 : 0);
  function nouvelle(graine) {
    return { graine: graine, dernier: 0, nv: 0, t: 0, vies: VIES, score: 0, serie: 0, serieMax: 0, coups: 0, fini: false, fin: 0,
      ti: [], al: [], prochain: 900, n: 0, na: 0, vides: 0, fautes: { sens: 0, allie: 0, ferme: 0 }, ev: [] };
  }
  /** l'écart (−ZIG à +ZIG) d'une nuque d'anormal : un zigzag (triangle) d'une seconde */
  function zig(u) { const p = ((u % 1000) + 1000) % 1000, v = p < 500 ? p : 1000 - p; return Math.floor((v - 250) * ZIG / 250); }
  function nx(s, t) { return s.z ? s.x + zig(t - s.t0) : s.x; }
  function ax(a, t) { return a.x0 + Math.floor((a.x1 - a.x0) * (t - a.a0) / (a.a1 - a.a0)); }
  /** un allié qui vole pendant [u0, u1] à moins de ECART (en hauteur) de y ? */
  function gene(E, y, u0, u1) { for (const a of E.al) if (a.a1 >= u0 && a.a0 <= u1 && (a.y - y < ECART && y - a.y < ECART)) return true; return false; }
  /** une vague (à l'instant g) : des Titans dans des colonnes libres, chacun à une hauteur que nul allié ne gêne ; parfois un allié dans le passage.
      Son tirage vient de la graine, du numéro de la vague ET de l'instant du dernier coup noté (une partie différente à chaque fois) */
  function vague(E, g) {
    const rp = pjAlea_(E.graine + '·vague·' + (E.nv++) + '·' + E.dernier), k = taille(rp, g), lead = MONTE + attente(g) + TOURNE, O = fenetre(g), r = rayon(g), S = sens(g), nouveaux = [];
    let zigOk = rp() * 100 < pAnormal(g); for (const s of E.ti) if (s.z && s.fin > g) zigOk = false;
    for (let i = 0; i < k; i++) {
      const libres = []; for (let c = 0; c < COLS.length; c++) { let ok = true; for (const s of E.ti) if (s.c === c && s.fin > g) ok = false; if (ok) libres.push(c); }
      const c = libres.length ? libres[Math.floor(rp() * libres.length)] : -1, o0 = g + lead + Math.floor(rp() * 220) * i, h0 = Math.floor(rp() * 3), d = S[Math.floor(rp() * S.length)];
      if (c < 0) break;
      let y = -1; for (let j = 0; j < 3 && y < 0; j++) { const yy = HAUTS[(h0 + j) % 3]; if (!gene(E, yy, o0, o0 + O)) y = yy; }
      if (y < 0) continue;   // toutes les hauteurs gênées par des alliés : ce Titan attendra la prochaine vague
      const z = zigOk ? 1 : 0; if (z) zigOk = false;
      const s = { id: E.n++, c: c, x: COLS[c], y: y, t0: g, o0: o0, o1: o0 + O, r: r, d: d, z: z, mort: -1, ferme: false, fin: o0 + O + SORTIE };
      E.ti.push(s); nouveaux.push(s);
    }
    // 🟢 un soldat allié qui passe au grappin, à la hauteur d'une nuque de la vague ± 44 à 58 points (jamais plus près), en travers du passage
    if (nouveaux.length && rp() * 100 < pAllie(g)) {
      const s = nouveaux[Math.floor(rp() * nouveaux.length)], haut = rp() * 2 < 1, y = s.y + (haut ? -1 : 1) * (ECART + Math.floor(rp() * 15)), dg = rp() * 2 < 1;
      const x0 = dg ? -30 : 350, x1 = dg ? 350 : -30, tc = s.o0 + Math.floor(rp() * Math.floor((s.o1 - s.o0) * 6 / 10)), a0 = Math.max(g, tc - Math.floor(ALLIE_MS * (dg ? s.x + 30 : 350 - s.x) / 380)), a1 = a0 + ALLIE_MS;
      let ok = y >= 104 && y <= 292; let vol = 0; for (const a of E.al) if (a.a1 >= a0 && a.a0 <= a1) vol++; if (vol >= 2) ok = false;
      if (ok) for (const q of E.ti) if (!(q.o1 < a0 || q.o0 > a1) && (q.y - y < ECART && y - q.y < ECART)) ok = false;
      if (ok) E.al.push({ id: E.na++, y: y, x0: x0, x1: x1, a0: a0, a1: a1 });
    }
    E.prochain = g + intervalle(g);
    if (E.ev) for (const s of nouveaux) E.ev.push({ k: 'titan', t: g, s: s });
  }
  function avancer(E, t) {
    while (!E.fini) {
      let b = E.prochain, s0 = null;
      for (const s of E.ti) if (s.mort < 0 && !s.ferme && s.o1 <= b) { b = s.o1; s0 = s; }
      if (b > t) break;
      if (s0) { s0.ferme = true; E.vies--; E.serie = 0; E.fautes.ferme++; if (E.ev) E.ev.push({ k: 'ferme', t: b, s: s0, vies: E.vies }); if (E.vies <= 0) { E.fini = true; E.fin = b; } }
      else vague(E, b);
    }
    if (!E.fini && t > E.t) E.t = t;
    for (let i = E.ti.length - 1; i >= 0; i--) if (E.ti[i].fin + 1500 < E.t) E.ti.splice(i, 1);   // les vieux s'en vont
    for (let i = E.al.length - 1; i >= 0; i--) if (E.al[i].a1 + 500 < E.t) E.al.splice(i, 1);
  }
  /** la distance (au carré, comparée à r²) d'un point (px, py) au segment A-B : vrai si le segment passe à r points ou moins */
  function pres(ax_, ay, bx, by, px, py, r) {
    const ux = bx - ax_, uy = by - ay, wx = px - ax_, wy = py - ay, L = ux * ux + uy * uy, p = ux * wx + uy * wy;
    if (L === 0 || p <= 0) return wx * wx + wy * wy <= r * r;
    if (p >= L) { const vx = px - bx, vy = py - by; return vx * vx + vy * vy <= r * r; }
    const c = ux * wy - uy * wx; return c * c <= r * r * L;
  }
  const traverse = (g, px, py, r) => pres(g[2], g[3], g[4], g[5], px, py, r) || pres(g[4], g[5], g[6], g[7], px, py, r);
  /** le coup a-t-il le bon sens (à 37° près) ? */
  function bonSens(g, d) { const dx = g[6] - g[2], dy = g[7] - g[3], D = DIRS[d], p = D[0] * dx + D[1] * dy; return p > 0 && 100 * p * p >= 64 * (D[0] * D[0] + D[1] * D[1]) * (dx * dx + dy * dy); }
  /** un coup sec : g = [t, dur, x0, y0, xm, ym, x1, y1] */
  function geste(E, g) {
    if (E.fini || g.length < 8) return false; avancer(E, g[0]); if (E.fini) return false;
    for (let i = 1; i < 8; i++) if (!(g[i] >= 0 && g[i] <= 4095)) return false;
    const dx = g[6] - g[2], dy = g[7] - g[3];
    if (g[1] > DUR_MAX || dx * dx + dy * dy < LONG_MIN * LONG_MIN) return false;   // trop lent ou trop court : ce n'est pas un coup (ignoré, pas noté)
    const t = E.t, tm = t - Math.floor(g[1] / 2), coupes = [], faux = [];
    for (const s of E.ti) if (s.mort < 0 && !s.ferme && s.o0 <= t && t < s.o1) { const x = nx(s, tm);
      if (bonSens(g, s.d)) { if (traverse(g, x, s.y, s.r)) coupes.push(s); }
      else if (traverse(g, x, s.y, Math.floor(s.r * 3 / 5))) faux.push(s); }   // à l'envers : seulement s'il passe bien À TRAVERS (frôler le bord d'une voisine ne coûte rien)
    let allie = null; for (const a of E.al) if (a.a0 <= tm && tm <= a.a1 && traverse(g, ax(a, tm), a.y, RA)) allie = a;
    // un coup dans le vide (aucune nuque, aucun allié) : rien de gagné, rien de perdu, et il n'est PAS noté (false) : la trace ne se remplit
    // jamais de coups perdus, et le serveur, qui ne le voit pas, arrive au même état (le temps avance pareil au geste suivant)
    if (!allie && !faux.length && !coupes.length) { E.vides++; if (E.ev) E.ev.push({ k: 'vide', t: t, x: g[6], y: g[7] }); return false; }
    E.coups++; E.dernier = t;   // ce coup (noté, rejoué pareil au serveur) change le tirage des vagues suivantes
    for (const s of coupes) { s.mort = t; E.score++; E.serie++; if (E.serie > E.serieMax) E.serieMax = E.serie; }
    if (coupes.length && E.ev) E.ev.push({ k: 'coupe', t: t, l: coupes, serie: E.serie });
    const f = allie ? 'allie' : faux.length ? 'sens' : '';
    if (f) { E.vies--; E.serie = 0; E.fautes[f]++; if (E.ev) E.ev.push({ k: 'faute', t: t, f: f, a: allie, s: faux[0] || null, vies: E.vies, x: g[6], y: g[7] }); if (E.vies <= 0) { E.fini = true; E.fin = t; } }
    return true;
  }
  /** le meilleur score possible à t ms, sans rejouer le tirage (il dépend des coups) : les vagues arrivent à des instants qui ne dépendent que
      du temps ; chacune a au plus tailleMax Titans, chacun dans une colonne libre (5 colonnes, occupée au moins jusqu'à la fin la plus tôt
      possible : g + montée + attente + retournement + nuque ouverte + sortie) ; on compte ceux dont la nuque s'ouvre au plus tard à t.
      Les fins croissent avec g : remplir chaque vague au maximum est le cas le plus favorable. */
  function max(graine, t) {
    const lib = [0, 0, 0, 0, 0]; let g = 900, n = 0;
    while (g + MONTE + attente(g) + TOURNE <= t) {
      let k = tailleMax(g); const f = g + MONTE + attente(g) + TOURNE + fenetre(g) + SORTIE;
      for (let c = 0; c < lib.length && k > 0; c++) if (lib[c] <= g) { lib[c] = f; n++; k--; }
      g += intervalle(g);
    }
    return n;
  }
  return { nouvelle: nouvelle, avancer: avancer, geste: geste, max: max, nx: nx, ax: ax, bonSens: bonSens, traverse: traverse,
    attente: attente, fenetre: fenetre, rayon: rayon, intervalle: intervalle, sens: sens, DIRS: DIRS, COLS: COLS, HAUTS: HAUTS, PALIERS: PALIERS, CALME: CALME,
    MONTE: MONTE, TOURNE: TOURNE, SORTIE: SORTIE, RA: RA, ECART: ECART, DUR_MAX: DUR_MAX, LONG_MIN: LONG_MIN, ALLIE_MS: ALLIE_MS };
}
/* MOTEUR-NUQUE>> */

/* ---------- 🎨 le dessin (toile 320 × 400) : le Mur au loin, les Titans derrière les toits de la ville, les soldats au grappin ---------- */
const NUQ = { CIBLE: "#FF8A1F", TRAIT: "#FFFFFF", CAPE: "#2FA23B", CAPE_O: "#14461A" };
/** 🧍 les 4 silhouettes de Titans (Théo, 05/12/2026 : « plus géants, mais rigolos, sans sang ») : le grand maigre au sourire figé, le ventru
    aux yeux ronds, le petit à grosse tête bouche bée, et l'anormal (s.z) dégingandé, bras en l'air, bouche béante. Tout est mesuré depuis la
    nuque (0, 0) : la nuque reste EXACTEMENT là où le moteur la met, la tête au-dessus (hy = son centre), les épaules (ep) au-dessous. */
const NUQ_T = [
  { peau: "#E9B99B", ombre: "#B98068", clair: "#F8D9C2", chev: "#3A2A21", hy: -57, rx: 21, ry: 35, cou: 23, ep: 44, epY: 28, ventre: 0, bras: "bas" },
  { peau: "#EEBE9C", ombre: "#BC7F61", clair: "#FBDDC6", chev: "#A2471F", hy: -38, rx: 31, ry: 28, cou: 30, ep: 70, epY: 18, ventre: 1, bras: "bas" },
  { peau: "#DFA584", ombre: "#A66E4D", clair: "#F2C8AA", chev: "#22191A", hy: -50, rx: 38, ry: 37, cou: 25, ep: 40, epY: 22, ventre: 0, bras: "bas" },
  { peau: "#F1D0AE", ombre: "#C3976F", clair: "#FDE8D2", chev: "#D9B04A", hy: -58, rx: 20, ry: 40, cou: 22, ep: 48, epY: 30, ventre: 0, bras: "haut" }];
/** les dimensions des dessins tout faits (en points de la toile), la nuque au point (AX, AY) : la tête ; le corps, au plus juste pour chaque
    silhouette (moins de pixels à recopier à chaque image), coupé 150 points sous la nuque (plus bas, les toits le cachent toujours) */
const NUQ_TE = { W: 150, H: 124, AX: 75, AY: 114 }, NUQ_C = NUQ_T.map(T => { const ax = T.ep + (T.ventre ? 40 : T.bras === "haut" ? 48 : 28), ay = T.bras === "haut" ? 124 : 56; return { W: 2 * ax, H: ay + 150, AX: ax, AY: ay }; });
let NUQ_SPR = null, NUQ_H = 0;
function nuqToile(w, h) { const dpr = Math.min(2, window.devicePixelRatio || 1), o = document.createElement("canvas"); o.width = Math.ceil(w * dpr); o.height = Math.ceil(h * dpr); const c = o.getContext("2d"); c.scale(dpr, dpr); return [o, c]; }
/** l'ombre de côté de la peau (un dégradé de gauche à droite) */
function nuqModele(c, T, x0, x1) { const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, T.ombre); g.addColorStop(.3, T.peau); g.addColorStop(.58, T.clair); g.addColorStop(.75, T.peau); g.addColorStop(1, T.ombre); return g; }
/** le corps (cou, épaules, torse, bras), de face (dos = false) ou de dos ; l'origine = la nuque */
function nuqCorps(c, T, dos) {
  const e = T.ep, cy = T.epY, k = T.cou, trait = "rgba(96,46,28,.42)";
  c.lineCap = "round"; c.lineJoin = "round";
  for (const sg of [-1, 1]) {   // les bras
    if (T.bras === "haut") {     // l'anormal : de longs bras maigres levés au ciel, les mains qui pendouillent
      const pts = [[sg * (e - 8), cy + 4], [sg * (e + 36), cy - 40], [sg * (e + 18), -92]];
      for (const [col, w] of [[trait, 15], [T.ombre, 12], [T.peau, 7]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); c.lineTo(pts[1][0], pts[1][1]); c.lineTo(pts[2][0], pts[2][1]); c.stroke(); }
      c.fillStyle = T.peau; c.strokeStyle = trait; c.lineWidth = 1.5; c.beginPath(); c.ellipse(sg * (e + 17), -100, 8, 9, 0, 0, 7); c.fill(); c.stroke();
      c.strokeStyle = T.ombre; c.lineWidth = 3.2; c.beginPath(); for (let f = -1; f <= 1; f++) { c.moveTo(sg * (e + 17) + f * 4, -106); c.lineTo(sg * (e + 17) + f * 6, -116 + Math.abs(f) * 3); } c.stroke();
    } else {
      const x0 = sg * (e - 2), x1 = sg * (e + (T.ventre ? 22 : 12)), y1 = 175;
      for (const [col, w] of [[trait, 25], [T.ombre, 22]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x0, cy + 6); c.quadraticCurveTo(x1 + sg * 4, cy + 60, x1, y1); c.stroke(); }
    }
  }
  c.fillStyle = nuqModele(c, T, -e - 14, e + 14); c.strokeStyle = trait; c.lineWidth = 2;   // le torse (de dos, le ventre déborde sur les côtés)
  if (T.ventre && dos) { c.beginPath(); c.ellipse(0, cy + 92, e + 18, 66, 0, 0, 7); c.fill(); c.stroke(); }
  const bas = e + (T.ventre ? 16 : T.bras === "haut" ? -10 : 0);
  c.beginPath(); c.moveTo(-k, -14); c.quadraticCurveTo(-k - 2, cy - 8, -e, cy); c.quadraticCurveTo(-e - 12, cy + 12, -bas, 175); c.lineTo(bas, 175); c.quadraticCurveTo(e + 12, cy + 12, e, cy); c.quadraticCurveTo(k + 2, cy - 8, k, -14); c.closePath(); c.fill(); c.stroke();
  if (T.ventre && !dos) { c.beginPath(); c.ellipse(0, cy + 92, e + 18, 66, 0, 0, 7); c.fill(); c.stroke(); }
  c.fillStyle = nuqModele(c, T, -k, k); c.fillRect(-k, -50, 2 * k, 40);   // le cou
  c.strokeStyle = trait; c.lineWidth = 2; c.beginPath(); c.moveTo(-k, -50); c.lineTo(-k, -12); c.moveTo(k, -50); c.lineTo(k, -12); c.stroke();
  c.strokeStyle = "rgba(96,46,28,.3)"; c.lineWidth = 1.6;
  if (dos) {   // de dos : la colonne, les omoplates, les deux muscles du cou (la nuque est entre eux)
    c.beginPath(); c.moveTo(0, 12); c.lineTo(0, 172); c.stroke();
    c.beginPath(); for (const sg of [-1, 1]) { c.moveTo(sg * 6, cy + 18); c.quadraticCurveTo(sg * e * .55, cy + 8, sg * e * .62, cy + 44); } c.stroke();
    c.beginPath(); c.moveTo(-k * .7, -40); c.quadraticCurveTo(-k * .9, 0, -e * .7, cy - 2); c.moveTo(k * .7, -40); c.quadraticCurveTo(k * .9, 0, e * .7, cy - 2); c.stroke();
  } else {     // de face : clavicules, pectoraux, nombril (et les côtes du grand maigre)
    c.beginPath(); c.moveTo(-e * .7, cy + 2); c.quadraticCurveTo(-k * .5, cy - 6, -3, cy); c.moveTo(e * .7, cy + 2); c.quadraticCurveTo(k * .5, cy - 6, 3, cy); c.stroke();
    c.beginPath(); c.moveTo(-e * .65, cy + 40); c.quadraticCurveTo(-e * .3, cy + 52, -3, cy + 38); c.moveTo(e * .65, cy + 40); c.quadraticCurveTo(e * .3, cy + 52, 3, cy + 38); c.stroke();
    if (!T.ventre && T.bras !== "haut") { c.beginPath(); for (let j = 0; j < 3; j++) for (const sg of [-1, 1]) { c.moveTo(sg * e * .28, cy + 64 + j * 10); c.quadraticCurveTo(sg * e * .5, cy + 60 + j * 10, sg * e * .62, cy + 68 + j * 10); } c.stroke(); }
    c.fillStyle = "rgba(96,46,28,.45)"; c.beginPath(); c.ellipse(0, cy + (T.ventre ? 112 : 104), 2.5, 3.5, 0, 0, 7); c.fill();
    if (T.ventre) { c.fillStyle = "rgba(255,255,255,.16)"; c.beginPath(); c.ellipse(-18, cy + 72, 26, 16, -.4, 0, 7); c.fill(); }
  }
  c.fillStyle = "rgba(70,30,18,.16)"; c.beginPath(); c.ellipse(0, -46, k + 2, 8, 0, 0, Math.PI); c.fill();   // l'ombre de la tête sur le cou
}
/** la tête : de face (vue = "face"), vexée (la nuque s'est refermée : "colere") ou de dos ("dos") ; l'origine = la nuque */
function nuqTete(c, T, n, vue) {
  const rx = T.rx, ry = T.ry, trait = "rgba(96,46,28,.5)", noir = "#2B1A12";
  c.translate(0, T.hy); c.lineCap = "round"; c.lineJoin = "round";
  c.fillStyle = T.peau; c.strokeStyle = trait; c.lineWidth = 1.5;
  for (const sg of [-1, 1]) { c.beginPath(); c.ellipse(sg * rx, 4, 6.5, 10, 0, 0, 7); c.fill(); c.stroke(); }   // les oreilles
  const g = c.createRadialGradient(-rx * .3, -ry * .35, 2, 0, 0, Math.max(rx, ry) * 1.15); g.addColorStop(0, T.clair); g.addColorStop(.55, T.peau); g.addColorStop(1, T.ombre);
  c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, 7); c.fill(); c.lineWidth = 1.8; c.stroke();
  if (vue === "dos") {   // les cheveux couvrent la tête jusqu'à la nuque, qui reste nue
    c.save(); c.beginPath(); c.rect(-rx - 30, -ry - 40, 2 * rx + 60, ry * 1.55 + 40); c.clip();
    c.fillStyle = T.chev; c.beginPath(); c.ellipse(0, -2, rx + 2.5, ry + 1, 0, 0, 7); c.fill(); c.restore();
    c.fillStyle = T.chev; c.beginPath(); for (let k = -3; k <= 3; k++) { const xx = k * rx / 3.6; c.moveTo(xx - rx / 7, ry * .5); c.lineTo(xx, ry * .66); c.lineTo(xx + rx / 7, ry * .5); } c.fill();   // la lisière en pointes
    c.fillStyle = "rgba(255,255,255,.14)"; c.beginPath(); c.ellipse(-rx * .35, -ry * .45, rx * .22, ry * .3, -.4, 0, 7); c.fill();
    if (n === 3) { c.strokeStyle = T.chev; c.lineWidth = 4; c.beginPath(); for (const sg of [-1, 1]) for (let k = 0; k < 3; k++) { c.moveTo(sg * (rx - 4 - k * 5), ry * .2); c.quadraticCurveTo(sg * (rx + 6 + k * 3), ry * .8, sg * (rx + 2 + k * 6), ry + 14 - k * 4); } c.stroke();   // l'anormal : des mèches folles
      c.lineWidth = 3; c.beginPath(); for (let k = -3; k <= 3; k++) { c.moveTo(k * 5, -ry + 2); c.lineTo(k * 9 + (k % 2 ? 4 : -4), -ry - 14 - (k % 2 ? 0 : 6)); } c.stroke(); }
    return;
  }
  // de face : les cheveux, les yeux, la bouche (des tronches drôles, jamais méchantes)
  const oeil = (x, y, r, px, py, pr) => { c.fillStyle = "#FFFDF6"; c.strokeStyle = trait; c.lineWidth = 1.4; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke();
    c.fillStyle = vue === "colere" ? "#8E2A1C" : noir; c.beginPath(); c.arc(x + px, y + py, pr, 0, 7); c.fill(); c.fillStyle = "#FFFFFF"; c.beginPath(); c.arc(x + px - pr * .35, y + py - pr * .4, pr * .32, 0, 7); c.fill(); };
  c.fillStyle = T.chev;
  if (n === 0) {   // le grand maigre : raie sur le côté, sourcils très hauts, sourire figé plein de dents
    c.save(); c.beginPath(); c.rect(-rx - 4, -ry - 4, 2 * rx + 8, ry * .52); c.clip(); c.beginPath(); c.ellipse(0, -2, rx + 2, ry, 0, 0, 7); c.fill(); c.restore();
    c.beginPath(); c.moveTo(-rx - 1, -ry * .45); c.quadraticCurveTo(-4, -ry * .62, rx * .6, -ry * .35); c.lineTo(rx + 2, -ry * .5); c.lineTo(rx * .2, -ry * 1.02); c.closePath(); c.fill();
    oeil(-8, -6, 6, 0, 0, 2.2); oeil(8, -6, 6, 0, 0, 2.2);
    c.strokeStyle = noir; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-13, -19); c.quadraticCurveTo(-8, -23, -3, -19); c.moveTo(3, -19); c.quadraticCurveTo(8, -23, 13, -19); c.stroke();
    c.strokeStyle = trait; c.beginPath(); c.moveTo(0, 0); c.lineTo(-2, 8); c.lineTo(1, 9); c.stroke();
    c.fillStyle = "#FFFDF6"; c.strokeStyle = "#5A2E22"; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-17, 13); c.quadraticCurveTo(0, 30, 17, 13); c.quadraticCurveTo(0, 19, -17, 13); c.closePath(); c.fill(); c.stroke();
    c.lineWidth = 1; c.beginPath(); for (let k = -12; k <= 12; k += 4) { c.moveTo(k, 14 + Math.abs(k) * -.05); c.lineTo(k, 21 - Math.abs(k) * .3); } c.moveTo(-15, 17); c.quadraticCurveTo(0, 22, 15, 17); c.stroke();
  } else if (n === 1) {   // le ventru : dégarni, deux touffes rousses, yeux ronds qui louchent, grand sourire, double menton
    for (const sg of [-1, 1]) { c.beginPath(); c.ellipse(sg * (rx - 5), -ry * .35, 9, 13, sg * .5, 0, 7); c.fill(); }
    c.strokeStyle = T.chev; c.lineWidth = 3; c.beginPath(); c.moveTo(-2, -ry + 1); c.quadraticCurveTo(-8, -ry - 12, 2, -ry - 10); c.quadraticCurveTo(8, -ry - 6, 2, -ry - 2); c.stroke();
    oeil(-11, -6, 7.5, 2.5, 1, 2.6); oeil(11, -6, 7.5, -2.5, 1, 2.6);
    c.fillStyle = "rgba(232,104,92,.32)"; c.beginPath(); c.arc(-20, 8, 6, 0, 7); c.arc(20, 8, 6, 0, 7); c.fill();
    c.fillStyle = T.ombre; c.beginPath(); c.ellipse(0, 4, 4.5, 3.5, 0, 0, 7); c.fill();
    c.fillStyle = "#5A1E18"; c.strokeStyle = "#5A2E22"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-15, 10); c.quadraticCurveTo(0, 32, 15, 10); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#FFFDF6"; c.beginPath(); c.moveTo(-14, 10.5); c.lineTo(14, 10.5); c.lineTo(12, 14); c.lineTo(-12, 14); c.closePath(); c.fill();
    c.fillStyle = "#E57C86"; c.beginPath(); c.ellipse(0, 22, 7, 4.5, 0, 0, 7); c.fill();
    c.strokeStyle = trait; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-14, ry - 2); c.quadraticCurveTo(0, ry + 6, 14, ry - 2); c.stroke();
  } else if (n === 2) {   // le petit à grosse tête : coupe au bol, énormes yeux ronds, petite bouche bée
    c.save(); c.beginPath(); c.rect(-rx - 4, -ry - 4, 2 * rx + 8, ry * .7); c.clip(); c.beginPath(); c.ellipse(0, 0, rx + 2.5, ry + 1, 0, 0, 7); c.fill(); c.restore();
    c.strokeStyle = "rgba(255,255,255,.18)"; c.lineWidth = 2; c.beginPath(); c.ellipse(-6, -ry * .55, rx * .55, ry * .2, -.2, Math.PI * 1.1, Math.PI * 1.7); c.stroke();
    oeil(-14, 0, 11, 0, 1, 2.6); oeil(14, 0, 11, 0, 1, 2.6);
    c.fillStyle = T.ombre; c.beginPath(); c.arc(0, 13, 2.2, 0, 7); c.fill();
    c.fillStyle = "#5A1E18"; c.beginPath(); c.ellipse(0, 24, 4.5, 6, 0, 0, 7); c.fill();
  } else {         // l'anormal : cheveux en pétard, un œil énorme et l'autre petit, bouche grande ouverte
    c.strokeStyle = T.chev; c.lineWidth = 4; c.beginPath(); for (let k = -3; k <= 3; k++) { c.moveTo(k * 5, -ry + 3); c.lineTo(k * 9 + (k % 2 ? 4 : -4), -ry - 14 - (k % 2 ? 0 : 7)); } c.stroke();
    c.save(); c.beginPath(); c.rect(-rx - 4, -ry - 4, 2 * rx + 8, ry * .45); c.clip(); c.beginPath(); c.ellipse(0, -1, rx + 2, ry + 1, 0, 0, 7); c.fill(); c.restore();
    c.lineWidth = 3.5; c.beginPath(); for (const sg of [-1, 1]) { c.moveTo(sg * (rx - 2), -ry * .3); c.quadraticCurveTo(sg * (rx + 10), ry * .3, sg * (rx + 4), ry * .9); } c.stroke();
    oeil(-8, -12, 8.5, 1.5, -1, 2.4); oeil(8, -10, 5, -1, 1, 1.8);
    c.fillStyle = "#4A1712"; c.strokeStyle = "#5A2E22"; c.lineWidth = 1.6; c.beginPath(); c.ellipse(0, 14, 9.5, 15, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = "#FFFDF6"; c.beginPath(); c.ellipse(0, 1.5, 8.5, 3, 0, 0, 7); c.fill();
    c.fillStyle = "#E57C86"; c.beginPath(); c.ellipse(0, 23, 6, 4.5, 0, 0, 7); c.fill();
  }
  if (vue === "colere") {   // vexé (sa nuque s'est refermée) : sourcils froncés, et il tire la langue
    c.strokeStyle = noir; c.lineWidth = 3; const ye = n === 2 ? -14 : n === 3 ? -24 : -16, xe = n === 2 ? 14 : n === 1 ? 11 : 8;
    c.beginPath(); c.moveTo(-xe - 8, ye - 3); c.lineTo(-xe + 6, ye + 3); c.moveTo(xe + 8, ye - 3); c.lineTo(xe - 6, ye + 3); c.stroke();
    c.fillStyle = "#E57C86"; c.strokeStyle = "#A8434F"; c.lineWidth = 1.2; c.beginPath(); c.ellipse(0, n === 2 ? 31 : 28, 6, 8, 0, 0, Math.PI); c.lineTo(-6, n === 2 ? 25 : 22); c.lineTo(6, n === 2 ? 25 : 22); c.fill(); c.stroke();
  }
}
/** les dessins tout faits, une seule fois (corps de face / de dos, tête de face / vexée / de dos, pour les 4 silhouettes) et une bouffée de vapeur */
function nuqSprites() {
  if (NUQ_SPR) return NUQ_SPR;
  const fait = (w, h, ax, ay, f) => { const [o, c] = nuqToile(w, h); c.translate(ax, ay); f(c); return o; };
  NUQ_SPR = NUQ_T.map((T, n) => ({
    corpsF: fait(NUQ_C[n].W, NUQ_C[n].H, NUQ_C[n].AX, NUQ_C[n].AY, c => nuqCorps(c, T, false)), corpsD: fait(NUQ_C[n].W, NUQ_C[n].H, NUQ_C[n].AX, NUQ_C[n].AY, c => nuqCorps(c, T, true)),
    face: fait(NUQ_TE.W, NUQ_TE.H, NUQ_TE.AX, NUQ_TE.AY, c => nuqTete(c, T, n, "face")), colere: fait(NUQ_TE.W, NUQ_TE.H, NUQ_TE.AX, NUQ_TE.AY, c => nuqTete(c, T, n, "colere")),
    dos: fait(NUQ_TE.W, NUQ_TE.H, NUQ_TE.AX, NUQ_TE.AY, c => nuqTete(c, T, n, "dos")) }));
  NUQ_SPR.vap = fait(48, 48, 24, 24, c => { const g = c.createRadialGradient(0, 0, 2, 0, 0, 24); g.addColorStop(0, "rgba(255,252,246,.95)"); g.addColorStop(.5, "rgba(246,238,228,.6)"); g.addColorStop(1, "rgba(240,230,220,0)"); c.fillStyle = g; c.fillRect(-24, -24, 48, 48); });
  return NUQ_SPR;
}
/** le décor de fond (ciel de fumée, le Mur, la ville au loin) et le premier plan (les toits), dessinés une fois dans deux toiles à part */
function nuqFonds(G) {
  const toile = () => nuqToile(G.W, G.H), W = G.W;
  const [f, c] = toile(), r = pjAlea_("fumées·nuque");
  const g = c.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, "#272E4A"); g.addColorStop(.32, "#5A4A63"); g.addColorStop(.58, "#A9675C"); g.addColorStop(.78, "#DD965C"); g.addColorStop(1, "#C47A4E"); c.fillStyle = g; c.fillRect(0, 0, W, G.H);
  const sol = c.createRadialGradient(250, 150, 4, 250, 150, 90); sol.addColorStop(0, "rgba(255,226,170,.75)"); sol.addColorStop(.35, "rgba(255,200,140,.28)"); sol.addColorStop(1, "rgba(255,190,130,0)"); c.fillStyle = sol; c.fillRect(150, 50, 200, 200);
  c.fillStyle = "rgba(255,236,196,.8)"; c.beginPath(); c.arc(250, 150, 22, 0, 7); c.fill();   // le soleil bas, voilé
  // le ciel de fumée : de longues traînées sombres en haut, éclairées par le soleil en bas
  for (let i = 0; i < 14; i++) { const y = 30 + r() * 150, clair = y > 110; c.globalAlpha = clair ? .1 + r() * .12 : .14 + r() * .14; c.fillStyle = clair ? "#F6CFA4" : "#2A2238";
    c.beginPath(); c.ellipse(r() * W, y, 50 + r() * 70, 6 + r() * 9, (r() - .5) * .12, 0, 7); c.fill(); }
  // des colonnes de vapeur qui montent de derrière le Mur (elles penchent avec le vent)
  const vap = nuqSprites().vap;
  for (const x0 of [24, 112, 205, 300]) for (let k = 0; k < 16; k++) { const u = k / 15, w = 2 * (12 + u * 34); c.globalAlpha = .3 * (1 - u) + .06;
    c.drawImage(vap, x0 + u * u * 70 + (r() - .5) * 10 - w / 2, 204 - u * 175 - w / 2, w, w); }
  c.globalAlpha = 1;
  // le Mur, loin derrière la ville : les Titans le dépassent de la tête (il paraît petit : ils sont immenses)
  const m = c.createLinearGradient(0, 200, 0, 300); m.addColorStop(0, "#857B7C"); m.addColorStop(1, "#5A5459"); c.fillStyle = m; c.fillRect(0, 204, W, 100);
  c.fillStyle = "#6D6668"; for (let x = 2; x < W; x += 13) c.fillRect(x, 198, 7, 7);
  c.fillStyle = "rgba(255,236,210,.22)"; c.fillRect(0, 204, W, 2);
  c.strokeStyle = "rgba(50,44,40,.22)"; c.lineWidth = 1; for (let y = 213; y < 300; y += 9) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); for (let x = (y % 18) ? 0 : 9; x < W; x += 18) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 9); c.stroke(); } }
  for (const [x, w, y] of [[-4, 30, 180], [292, 32, 176]]) { c.fillStyle = "#77706F"; c.fillRect(x, y, w, 130); c.fillStyle = "#615A5D"; for (let k = 0; k < 3; k++) c.fillRect(x + 2 + k * 11, y - 6, 6, 7); c.fillStyle = "#2C2830"; c.fillRect(x + w / 2 - 2, y + 16, 4, 10); c.fillStyle = "rgba(255,236,210,.18)"; c.fillRect(x, y, w, 2); }
  const brume = c.createLinearGradient(0, 240, 0, 300); brume.addColorStop(0, "rgba(236,214,196,0)"); brume.addColorStop(1, "rgba(236,214,196,.42)"); c.fillStyle = brume; c.fillRect(0, 240, W, 60);
  // la ville au loin, au pied du Mur (de toutes petites maisons, derrière les Titans)
  for (let x = -6; x < W + 6;) { const w = 12 + Math.floor(r() * 12), h = 10 + Math.floor(r() * 12), y = 290 - h;
    c.fillStyle = "#9A867A"; c.fillRect(x, y, w, h + 20); c.fillStyle = "#6E4A40"; c.beginPath(); c.moveTo(x - 2, y + 1); c.lineTo(x + w / 2, y - 7); c.lineTo(x + w + 2, y + 1); c.fill();
    if (r() < .5) { c.fillStyle = "#FFD58A"; c.fillRect(x + 3, y + 4, 2, 3); } x += w + 1; }
  // le premier plan : les toits de la ville (petites maisons à colombages, tuiles, cheminées, un clocher), devant les Titans
  const [p, d] = toile(), murs = ["#E6D5B5", "#DCC6A2", "#EEDDBF", "#D7C1A6"], tuiles = ["#8E4027", "#7E3B22", "#9A5233", "#844A2C"];
  const maison = (x, y, w, i) => {
    d.fillStyle = murs[i % 4]; d.fillRect(x, y + 12, w, 140); d.fillStyle = "rgba(60,36,24,.12)"; d.fillRect(x + w - 5, y + 12, 5, 140);
    if (i % 3 === 0) { d.fillStyle = "#6A4430"; d.fillRect(x, y + 28, w, 3); d.fillRect(x + 3, y + 12, 3, 46); d.fillRect(x + w - 6, y + 12, 3, 46); d.beginPath(); d.moveTo(x + 5, y + 30); d.lineTo(x + w / 2, y + 56); d.lineTo(x + w / 2 + 3, y + 54); d.lineTo(x + 8, y + 28); d.fill(); }
    d.fillStyle = tuiles[i % 4]; d.beginPath(); d.moveTo(x - 4, y + 14); d.lineTo(x + w / 2, y - 10); d.lineTo(x + w + 4, y + 14); d.closePath(); d.fill();
    d.strokeStyle = "rgba(60,22,10,.45)"; d.lineWidth = 1; for (let k = 1; k < 4; k++) { const yy = y - 10 + k * 6, dx = (w / 2 + 4) * k / 4; d.beginPath(); d.moveTo(x + w / 2 - dx, yy); d.lineTo(x + w / 2 + dx, yy); d.stroke(); }
    if (i % 2) { d.fillStyle = "#5B4636"; d.fillRect(x + w * .68, y - 6, 6, 12); d.fillStyle = "#3E2E24"; d.fillRect(x + w * .68 - 1, y - 7, 8, 2); }
    d.fillStyle = "#3E3A48"; for (let k = 0; k < 2; k++) { const wx = x + 6 + k * (w - 18); d.fillRect(wx, y + 36, 6, 8); d.fillRect(wx, y + 54, 6, 8); }
    if (i % 4 === 1) { d.fillStyle = "#FFD27A"; d.fillRect(x + 6, y + 36, 6, 8); }
    d.fillStyle = "#5A3A28"; d.fillRect(x + w / 2 - 4, y + 68, 8, 14);
  };
  let i = 0; for (let x = -8; x < W + 8; i++) { const w = 32 + ((i * 7) % 5) * 4, y = 290 + ((i * 5) % 4) * 4; maison(x, y, w, i); x += w + 2; }
  d.fillStyle = "#CDB894"; d.fillRect(126, 288, 22, 120); d.fillStyle = "#6E3A24"; d.beginPath(); d.moveTo(122, 290); d.lineTo(137, 272); d.lineTo(152, 290); d.closePath(); d.fill();   // le clocher
  d.fillStyle = "#3E3A48"; d.beginPath(); d.arc(137, 302, 4, Math.PI, 0); d.rect(133, 302, 8, 8); d.fill();
  d.fillStyle = "#4E3A2E"; d.fillRect(0, 380, W, 20);   // la rue, en bas
  return [f, p];
}
/** un Titan à (x, y) (y = sa nuque) ; vu = 1 de face, −1 de dos, entre les deux il se retourne (la tête s'aplatit) ; s.z = l'anormal
    (silhouette selon s.id : grand maigre, ventru, petit à grosse tête) ; tout est tiré des dessins tout faits */
function nuqTitan(c, s, x, y, vu, colere) {
  const S = nuqSprites(), n = s.z ? 3 : ((s.id | 0) % 3 + 3) % 3, sp = S[n], sx = Math.max(.08, vu < 0 ? -vu : vu);
  c.save(); c.translate(x, y);
  const dz = reduit ? 0 : Math.sin(NUQ_H * 5 + (s.id | 0)) * .06; if (s.z && dz) c.rotate(dz);   // l'anormal se dandine (autour de sa nuque : elle ne bouge pas)
  const B = NUQ_C[n]; c.drawImage(vu > 0 ? sp.corpsF : sp.corpsD, -B.AX, -B.AY, B.W, B.H);
  c.scale(sx, 1); c.drawImage(vu > 0 ? (colere ? sp.colere : sp.face) : sp.dos, -NUQ_TE.AX, -NUQ_TE.AY, NUQ_TE.W, NUQ_TE.H);
  c.restore();
}
/** 🎯 la nuque ouverte : la zone claire (son rayon = la zone qu'il faut traverser), l'entaille fléchée (le sens du coup) et le temps qui reste */
function nuqNuque(c, x, y, r, d, reste, M) {
  c.fillStyle = "#FFE6CF"; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.strokeStyle = NUQ.CIBLE; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
  if (reste < 1) { c.strokeStyle = "#FFFFFF"; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r + 5, -Math.PI / 2, -Math.PI / 2 + reste * 6.283); c.stroke(); }   // le temps qui reste (il se vide)
  const D = M.DIRS[d], ux = D[0] / 100, uy = D[1] / 100, L = r * .82, ax = x - ux * L, ay = y - uy * L, bx = x + ux * L, by = y + uy * L, px = -uy, py = ux;
  c.lineCap = "round"; c.lineJoin = "round";
  for (const [col, w] of [["#5A1E0E", 7], ["#FFFFFF", 3.4]]) {
    c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by);
    c.moveTo(bx - ux * 9 + px * 7, by - uy * 9 + py * 7); c.lineTo(bx, by); c.lineTo(bx - ux * 9 - px * 7, by - uy * 9 - py * 7); c.stroke();
  }
}
/** 🟢 un soldat allié au grappin : grande cape verte qui claque au vent, deux câbles vers les toits, un jet de gaz derrière lui ;
    tout le corps tient dans sa zone (16 points autour de (x, y)), seule la cape dépasse un peu */
function nuqAllie(c, x, y, versDroite, h) {
  const s = versDroite ? 1 : -1, f = reduit ? 0 : Math.sin(h * 18) * 3, S = nuqSprites();
  if (!reduit) for (let k = 0; k < 3; k++) { const u = ((h * 3 + k / 3) % 1); c.globalAlpha = .55 * (1 - u); const w = 10 + u * 16; c.drawImage(S.vap, x - s * (14 + u * 34) - w / 2, y + 4 - w / 2 + u * 4, w, w); }   // le jet de gaz
  c.globalAlpha = 1;
  c.strokeStyle = "rgba(250,250,250,.9)"; c.lineWidth = 1.3; c.beginPath(); c.moveTo(x, y - 2); c.lineTo(x + s * 60, y - 120); c.moveTo(x, y - 2); c.lineTo(x + s * 84, y - 104); c.stroke();
  c.lineJoin = "round"; c.fillStyle = NUQ.CAPE; c.strokeStyle = NUQ.CAPE_O; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(x - s * 3, y - 10); c.quadraticCurveTo(x - s * (16 + f), y - 10, x - s * (28 + f), y - 2 + f); c.lineTo(x - s * (24 + f), y + 8); c.lineTo(x - s * (20 + f * .5), y + 6); c.lineTo(x - s * 14, y + 15); c.lineTo(x + s * 3, y + 6); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 1; c.beginPath(); c.moveTo(x - s * 6, y - 6); c.lineTo(x - s * (20 + f), y + 1); c.stroke();
  c.strokeStyle = "#F2EEE6"; c.lineWidth = 4; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y + 6); c.lineTo(x + s * 7, y + 13); c.moveTo(x - s * 1, y + 6); c.lineTo(x - s * 4, y + 14); c.stroke();   // les jambes
  c.fillStyle = "#7A5233"; c.fillRect(x - 4.5, y - 7, 9, 14); c.fillStyle = "#3A2A20"; c.fillRect(x - 5, y + 3, 10, 2.5);   // la veste, le ceinturon
  c.fillStyle = "#9AA3AA"; c.fillRect(x - s * 7, y + 1, 4, 6);   // le boîtier du grappin
  c.fillStyle = "#EAC6A4"; c.beginPath(); c.arc(x + s * 1, y - 12, 5, 0, 7); c.fill();
  c.fillStyle = "#4A2E1E"; c.beginPath(); c.arc(x + s * 1, y - 13.5, 5.2, Math.PI, 0); c.fill();
}
function nuqDessin(G, c, dt) {
  const V = G.V, E = G.E, M = G.M || (G.M = PJ_JEUX.nuque.moteur()), t = E.t, h = G.horloge, S = nuqSprites(); NUQ_H = h;
  if (!V.fond) { [V.fond, V.toits] = nuqFonds(G); V.ecl = []; V.msg = null; V.trait = null; V.lame = null; V.marques = []; }
  c.drawImage(V.fond, 0, 0, G.W, G.H);
  if (!G.enJeu && !G.fin) {   // l'écran d'accueil : un Titan de dos, sa nuque fléchée (décor : la partie n'a pas commencé)
    nuqTitan(c, { z: 1, id: 0 }, 58, 236, 1); nuqTitan(c, { z: 0, id: 2 }, 266, 226, 1); nuqTitan(c, { z: 0, id: 1 }, 160, 206, -1);
    c.drawImage(V.toits, 0, 0, G.W, G.H); nuqNuque(c, 160, 206, 26, 4, 1, M); return;
  }
  // les Titans (du plus ancien au plus récent), puis les toits devant eux
  for (const s of E.ti) {
    if (t < s.t0) continue;
    const x = M.nx(s, t); let y = s.y, vu = 1, a = 1, colere = false;
    if (t < s.t0 + M.MONTE) { const u = (t - s.t0) / M.MONTE; y += (1 - u) * (1 - u) * 130; }
    else if (t >= s.o0 - M.TOURNE && t < s.o0) vu = 1 - 2 * (t - (s.o0 - M.TOURNE)) / M.TOURNE;
    else if (t >= s.o0) vu = -1;
    if (s.mort >= 0 && t >= s.mort) { const u = Math.min(1, (t - s.mort) / 450); y += u * u * 150; a = 1 - u * .6; vu = -1; if (u >= 1) continue; }
    else if (s.ferme) { const u = Math.min(1, (t - s.o1) / M.SORTIE); vu = 1; colere = true; y += u * u * 150; if (u >= 1) continue; }
    c.globalAlpha = a; nuqTitan(c, s, x, y, vu, colere); c.globalAlpha = 1;
    if (!reduit && s.mort < 0 && !s.ferme) { const T = NUQ_T[s.z ? 3 : ((s.id | 0) % 3 + 3) % 3];   // un peu de vapeur monte toujours de ses épaules (un Titan, ça fume)
      for (let k = 0; k < 2; k++) { const u = (h * .45 + k * .5 + (s.id | 0) * .37) % 1, w = 14 + u * 30, sg = (k + (s.id | 0)) % 2 ? 1 : -1; c.globalAlpha = .3 * (1 - u) * (u < .15 ? u / .15 : 1);
        c.drawImage(S.vap, x + sg * (T.ep * .7 + u * 10) - w / 2, y + T.epY - u * 70 - w / 2, w, w); } c.globalAlpha = 1; }
  }
  c.drawImage(V.toits, 0, 0, G.W, G.H);
  // les soldats alliés, devant (ils volent par-dessus les toits)
  for (const al of E.al) if (t >= al.a0 && t <= al.a1) nuqAllie(c, M.ax(al, t), al.y, al.x1 > al.x0, h);
  // la vapeur des Titans tranchés (un grand jet blanc, jamais de sang), et l'éclair de la lame sur la nuque coupée
  for (let i = V.ecl.length - 1; i >= 0; i--) { const p = V.ecl[i]; p.v -= dt; if (p.v <= 0) { V.ecl.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.r += dt * 8;
    c.globalAlpha = Math.min(.85, p.v * 1.7); c.fillStyle = "#F7F2EA"; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); }   // des disques simples (un flou coûterait trop cher)
  c.globalAlpha = 1;
  for (const s of E.ti) if (s.mort >= 0 && t - s.mort < 450) { const x = M.nx(s, s.mort), D = M.DIRS[s.d]; c.strokeStyle = "#FFFFFF"; c.lineWidth = 3; c.lineCap = "round"; c.globalAlpha = 1 - (t - s.mort) / 450; c.beginPath(); c.moveTo(x - D[0] * .4, s.y - D[1] * .4); c.lineTo(x + D[0] * .4, s.y + D[1] * .4); c.stroke(); c.globalAlpha = 1; }
  // 🎯 les nuques ouvertes, par-dessus TOUT (Titans, toits, alliés, vapeur) : jamais cachées
  for (const s of E.ti) if (s.mort < 0 && !s.ferme && t >= s.o0 && t < s.o1) nuqNuque(c, M.nx(s, t), s.y, s.r, s.d, (s.o1 - t) / (s.o1 - s.o0), M);
  // la lame : le glissé en cours, puis le dernier coup qui s'efface (blanc, ou orange s'il a coûté une vie)
  const ligne = (pts, col, w) => { if (!pts || pts.length < 2) return; c.strokeStyle = col; c.lineWidth = w; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.stroke(); };
  if (V.lame) { const u = (h - V.lame.h) / .3; if (u >= 1) V.lame = null; else { c.globalAlpha = 1 - u; ligne(V.lame.pts, V.lame.col === "#FFFFFF" ? "rgba(180,220,255,.45)" : V.lame.col === "#C9C2B8" ? "rgba(200,194,184,.3)" : "rgba(255,170,90,.45)", 10); ligne(V.lame.pts, V.lame.col, 3.5); c.globalAlpha = 1; } }
  if (V.trait) { ligne(V.trait, "rgba(180,220,255,.45)", 10); ligne(V.trait, "#FFFFFF", 3.5); }
  // les marques d'un coup raté (✗ là où le doigt s'est levé)
  for (let i = V.marques.length - 1; i >= 0; i--) { const m = V.marques[i], u = (h - m.h) / .9; if (u >= 1) { V.marques.splice(i, 1); continue; } c.globalAlpha = 1 - u; avTexte(c, m.txt, m.x, m.y - u * 14, 18, m.col); c.globalAlpha = 1; }
  // le mot du dernier coup (sur les toits, jamais sur le ciel)
  if (V.msg && h - V.msg.h < 1.1) { const a = Math.min(1, (1 - (h - V.msg.h) / 1.1) * 2.5); c.font = "800 13px Saira, system-ui, sans-serif"; const l = Math.min(300, c.measureText(V.msg.txt).width + 24);
    c.globalAlpha = a; c.fillStyle = "rgba(0,0,0,.6)"; avRond(c, 160 - l / 2, 312, l, 24, 12); c.fill(); avTexte(c, V.msg.txt, 160, 324, 13, V.msg.col); c.globalAlpha = 1; }
  // la série (dans la barre du haut, entre le score et les cœurs)
  if ((G.enJeu || G.fin) && E.serie >= 2) { c.fillStyle = "rgba(0,0,0,.45)"; avRond(c, 140, 8, 70, 28, 14); c.fill(); avTexte(c, "★ ×" + E.serie, 175, 22, 13, "#FFE9A8"); }
  // les bulles d'aide (en bas, sur les toits), au moment où chaque nouveauté arrive
  const bulle = (l1, l2) => { c.fillStyle = "rgba(0,0,0,.66)"; avRond(c, 12, 342, 296, 44, 12); c.fill(); avTexte(c, l1, 160, 357, 12, "#FFE9A8"); avTexte(c, l2, 160, 373, 11, "#FFF3DA"); };
  if (G.enJeu) { const P = M.PALIERS;
    if (t < 7000) bulle("Un Titan se retourne : tranche sa nuque", "d'un coup sec, dans le sens de la flèche");
    else if (t >= P[0] && t < P[0] + 4000) bulle("Maintenant 4 sens : ↓ → ↑ ←", "regarde bien la flèche avant de couper");
    else if (t >= P[1] && t < P[1] + 4500) bulle("🟢 Cape verte = un allié : ne le coupe pas !", "un coup court, bien centré, passe à côté");
    else if (t >= P[2] && t < P[2] + 4000) bulle("Nouveau : des coups en diagonale ↘ ↙ ↗ ↖", "toujours dans le sens de la flèche");
    else if (t >= P[3] && t < P[3] + 4500) bulle("⚠️ Titan anormal : sa nuque zigzague", "coupe-la là où elle est");
    else if (t >= P[4] && t < P[4] + 4000) bulle("Tous les sens, maintenant !", "même les plus penchés"); }
}
function nuqVapeur(G, x, y, n) { if (reduit) return; for (let i = 0; i < n; i++) { const jet = i < n / 2;   // la moitié en jet qui monte droit, l'autre en bouffées autour
  G.V.ecl.push({ x: x + (Math.random() - .5) * (jet ? 10 : 26), y: y + (Math.random() - .5) * 14, vx: (Math.random() - .5) * (jet ? 30 : 110), vy: jet ? -110 - Math.random() * 90 : -30 - Math.random() * 60, v: .45 + Math.random() * .4, r: 4 + Math.random() * 6 }); } }
/** l'intro : ce qu'il faut couper, et ce qu'il ne faut pas couper (en petites images) */
function nuqPictos() {
  const nuque = '<svg width="30" height="30" viewBox="0 0 40 40" aria-hidden="true" style="width:30px;height:30px;flex:none"><circle cx="20" cy="20" r="16" fill="#FFE6CF" stroke="#FF8A1F" stroke-width="3"/><path d="M20 8V31M13 24L20 31L27 24" fill="none" stroke="#5A1E0E" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 8V31M13 24L20 31L27 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const allie = '<svg width="30" height="30" viewBox="0 0 40 40" aria-hidden="true" style="width:30px;height:30px;flex:none"><path d="M22 14L6 24L10 32L24 26Z" fill="#2E7D32" stroke="#173F1A" stroke-width="1.5"/><rect x="20" y="16" width="8" height="14" fill="#6B4A30"/><circle cx="25" cy="11" r="5.5" fill="#E8C4A2"/><path d="M19.5 10A5.5 5.5 0 0 1 30.5 10Z" fill="#5B3A24"/><path d="M25 8L36 1" stroke="#999" stroke-width="1.3"/></svg>';
  const it = (svg, txt) => '<span role="listitem" style="display:flex;align-items:center;gap:5px;font-size:13px;line-height:1.2;white-space:nowrap">' + svg + "<span>" + txt + "</span></span>";
  return '<div role="list" aria-label="À couper, à ne pas couper" style="display:flex;justify-content:center;gap:14px;flex-wrap:wrap;margin:0 0 6px">' +
    it(nuque, "✓ à couper") + it(allie, "✗ allié : ne pas couper") + "</div>";
}
/** ✂️ un glissé fini (points, heures) → un coup : coupé au bord de la toile (un doigt qui sort ou qui entre par le bord garde son vrai sens),
    sans les temps morts du début et de la fin (doigt posé avant de partir, ou arrêté avant de se lever : seul le mouvement compte, la
    longueur du coup reste entière), puis
    jugé par le moteur à l'heure où le mouvement s'est arrêté */
function nuqJuger(G, l, ts, suite) {
  const M = G.M, W = G.W, H = G.H, dedans = q => q[0] >= 0 && q[0] <= W && q[1] >= 0 && q[1] <= H;
  /** le point (et l'heure) où le trait p → q (p dedans, q dehors) passe le bord de la toile */
  const bord = (p, q, tp, tq) => { let u = 1; const dx = q[0] - p[0], dy = q[1] - p[1];
    if (dx > 0 && q[0] > W) u = Math.min(u, (W - p[0]) / dx); if (dx < 0 && q[0] < 0) u = Math.min(u, -p[0] / dx);
    if (dy > 0 && q[1] > H) u = Math.min(u, (H - p[1]) / dy); if (dy < 0 && q[1] < 0) u = Math.min(u, -p[1] / dy);
    u = Math.max(0, u); return [[p[0] + dx * u, p[1] + dy * u], tp + (tq - tp) * u]; };
  let i0 = 0, i1 = l.length - 1; while (i0 <= i1 && !dedans(l[i0])) i0++; while (i1 >= i0 && !dedans(l[i1])) i1--;
  if (i0 > i1) return;   // tout le glissé hors de la toile : rien
  const P = l.slice(i0, i1 + 1).map(q => [avBorne(q[0], 0, W), avBorne(q[1], 0, H)]), T = ts.slice(i0, i1 + 1);
  if (i0 > 0) { const [q, t] = bord(l[i0], l[i0 - 1], ts[i0], ts[i0 - 1]); P.unshift(q); T.unshift(t); }   // entré par le bord
  if (i1 < l.length - 1) { const [q, t] = bord(l[i1], l[i1 + 1], ts[i1], ts[i1 + 1]); P.push(q); T.push(t); }   // sorti par le bord
  const d2 = (p, q) => (p[0] - q[0]) * (p[0] - q[0]) + (p[1] - q[1]) * (p[1] - q[1]), n = P.length - 1;
  let s0 = 0, s1 = n; for (let k = 1; k <= n; k++) if (d2(P[k], P[0]) > 16) { s0 = k - 1; break; } for (let k = n - 1; k >= 0; k--) if (d2(P[k], P[n]) > 16) { s1 = k + 1; break; }   // doigt immobile (4 points près : il tremble à peine) au début, à la fin
  if (s1 <= s0) { s0 = 0; s1 = n; }
  // un doigt immobile n'envoie rien : un grand blanc (plus de 60 ms) juste avant le 1er mouvement, ou juste après le dernier, est du repos ;
  // ce pas-là compte pour une image (17 ms)
  const t0 = s0 < s1 && T[s0 + 1] - T[s0] > 60 ? T[s0 + 1] - 17 : T[s0], t1 = s1 > s0 && T[s1] - T[s1 - 1] > 60 ? T[s1 - 1] + 17 : T[s1];
  const dur = Math.max(0, Math.round(t1 - t0)), mi = (t0 + t1) / 2;
  let k = s0; for (let i = s0 + 1; i <= s1; i++) if (Math.abs(T[i] - mi) < Math.abs(T[k] - mi)) k = i;
  // les points : le vrai départ et la vraie arrivée du doigt (rien de perdu en longueur) ; le temps : celui du mouvement seulement
  const R = q => [Math.round(avBorne(q[0], 0, W)), Math.round(avBorne(q[1], 0, H))], a = R(P[0]), m = R(P[k]), b = R(P[n]), dx = b[0] - a[0], dy = b[1] - a[1], pts = P;
  if (dx * dx + dy * dy < M.LONG_MIN * M.LONG_MIN) { if (!suite && (!G.V.aideTap || G.horloge - G.V.aideTap > 4)) { G.V.aideTap = G.horloge; G.V.msg = { txt: "↔ Glisse d'un coup sec, à travers la nuque", col: "#FFE9A8", h: G.horloge }; } return; }
  if (dur > M.DUR_MAX) { G.V.msg = { txt: "🐢 Trop lent : un coup sec, plus vite !", col: "#FFE9A8", h: G.horloge }; G.V.lame = { pts: pts, col: "#C9C2B8", h: G.horloge }; pjSon("rate"); return; }
  G.V.lame = { pts: pts, col: "#FFFFFF", h: G.horloge };
  if (G.noter([Math.min(4095, dur), a[0], a[1], m[0], m[1], b[0], b[1]], t1) !== false) pjSon("lancer");
}
pjEnregistrer("nuque", {
  moteur: pjMoteurNuque_,
  regles: ["🗡️ Un Titan se retourne : tranche sa nuque d'un coup sec, à travers la zone claire, dans le sens de la flèche.",
    "Ça monte vite : plusieurs Titans, nuques plus petites et plus brèves, tous les sens, un Titan anormal qui zigzague.",
    "🟢 Cape verte = un allié : ne le coupe pas (un coup court et bien centré passe à côté).",
    "Un coup dans le vide ne coûte rien. Mauvais sens, allié coupé ou nuque refermée : −1 ❤️ (3 vies)."],
  intro: () => nuqPictos(),
  dessin: nuqDessin,
  debut(G) { G.M = PJ_JEUX.nuque.moteur(); },
  couteau: true,   // (base commune) la page ne bouge pas pendant la partie ; un glissé peut commencer un peu hors de la toile ; doigt coincé, onglet caché
  poser(G, x, y, stamp) { G.V.trait = [[x, y]]; G.V.temps = [stamp || performance.now()]; G.V.suite = false; },
  glisser(G, x, y, stamp) { const l = G.V.trait, ts = G.V.temps; if (!l) return; if (l.length >= 400) { l.splice(0, 200); ts.splice(0, 200); } l.push([x, y]); ts.push(stamp || performance.now()); },
  // pointerup : le dernier point est celui du doigt levé ; pointercancel / capture perdue : on garde le chemin déjà suivi (les coordonnées
  // d'un événement d'annulation ne sont pas fiables)
  lever(G, x, y, stamp, e) { const l = G.V.trait, ts = G.V.temps; G.V.trait = null; if (!l) return; if (!e || e.type === "pointerup") { l.push([x, y]); ts.push(stamp || performance.now()); } nuqJuger(G, l, ts, G.V.suite); },
  annuler(G) { G.V.trait = null; G.V.temps = null; },
  // 🖐️ un coup sec suivi d'un doigt qui reste posé : jugé dès que le doigt s'arrête (0,12 s sans bouger), sans attendre qu'il se lève
  avant(G) { const l = G.V.trait, ts = G.V.temps; if (!l || l.length < 2 || performance.now() - ts[ts.length - 1] < 120) return;
    const q = l[l.length - 1], dx = q[0] - l[0][0], dy = q[1] - l[0][1], L = G.M.LONG_MIN; if (dx * dx + dy * dy < L * L) return;
    G.V.trait = [q]; G.V.temps = [ts[ts.length - 1]]; G.V.suite = true; nuqJuger(G, l, ts, false); },
  evenement(G, ev) {
    const V = G.V, M = G.M;
    if (ev.k === "coupe") { for (const s of ev.l) nuqVapeur(G, M.nx(s, ev.t), s.y, 11);
      V.msg = { txt: ev.l.length > 1 ? "✓ Double coupe ! ★ ×" + ev.serie : "✓ Tranchée !" + (ev.serie >= 2 ? " ★ ×" + ev.serie : ""), col: "#FFE9A8", h: G.horloge }; pjSon("touche"); }
    else if (ev.k === "faute") { V.flash = .35; if (V.lame) V.lame.col = "#FFB27A";
      V.msg = { txt: ev.f === "allie" ? "✗ Un allié ! −1 ❤️" : "✗ Mauvais sens : suis la flèche · −1 ❤️", col: "#FFB27A", h: G.horloge };
      V.marques.push({ txt: "✗", x: avBorne(ev.x, 14, G.W - 14), y: avBorne(ev.y, 50, 300), col: "#FFB27A", h: G.horloge }); pjSon("boum"); }
    else if (ev.k === "vide") { if (V.lame) V.lame.col = "#C9C2B8"; }   // un coup dans le vide : la lame s'efface en gris, rien d'autre (il ne coûte rien)
    else if (ev.k === "ferme") { V.flash = .35; V.msg = { txt: "💔 Une nuque s'est refermée · −1 ❤️", col: "#FFB27A", h: G.horloge }; pjSon("boum"); }
    else if (ev.k === "titan" && ev.s.z) pjSon("ralenti");
  },
  bilan(G) { const E = G.E; return "🗡️ " + E.score + " nuque" + (E.score > 1 ? "s" : "") + " tranchée" + (E.score > 1 ? "s" : "") + " en " + E.coups + " coup" + (E.coups > 1 ? "s" : "") + " · ★ meilleure série " + E.serieMax; }
});
