/* Versus · 🗡️ LA NUQUE DU TITAN (petit jeu de novembre 2027, du 8 à la fin du mois · univers « Le Mur des titans ») · base commune : js/23-pj.js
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
   · Le serveur rejoue la partie avec les coups notés (instant, durée, 3 points entiers) : app_scripts/versus/PJ_Nuque.js, copie exacte du
     bloc MOTEUR. */
"use strict";

/* <<MOTEUR-NUQUE · copie EXACTE dans app_scripts/versus/PJ_Nuque.js (test : outils-tests/tpj-novembre.js).
   Un geste = [t, dur, x0, y0, xm, ym, x1, y1] : t = l'instant où le doigt se lève (ms), dur = la durée du glissé (ms), puis le point de
   départ, le point du milieu (à mi-temps) et le point d'arrivée, en points entiers de la toile 320 × 400. Le coup est jugé à l'instant
   t (la nuque doit être encore ouverte), aux positions de mi-coup (t − dur / 2 : la nuque d'un anormal et les alliés bougent).
   Que des entiers : distances au carré, produits en croix ; le sens est comparé par un produit scalaire (cos ≥ 0,8, soit 37° près).
   Tout ce qui arrive (Titans, nuques, alliés) ne dépend QUE de la graine et du temps, jamais des coups : le plafond (max) se calcule seul. */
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
  /** combien de Titans dans la vague (1 à 4) */
  function taille(rp, t) {
    const d = dt_(t); let k = 1;
    if (t >= CALME && rp() * 100 < Math.min(55, Math.floor(d * 3 / 2000) + 10)) k++;
    if (rp() * 100 < Math.min(45, Math.floor(Math.max(0, d - 25000) * 3 / 10000))) k++;
    if (rp() * 100 < Math.min(35, Math.floor(Math.max(0, d - 70000) * 3 / 10000))) k++;
    return k;
  }
  function nouvelle(graine) {
    return { graine: graine, rp: pjAlea_(graine), t: 0, vies: VIES, score: 0, serie: 0, serieMax: 0, coups: 0, fini: false, fin: 0,
      ti: [], al: [], prochain: 900, n: 0, na: 0, vides: 0, fautes: { sens: 0, allie: 0, ferme: 0 }, ev: [] };
  }
  /** l'écart (−ZIG à +ZIG) d'une nuque d'anormal : un zigzag (triangle) d'une seconde */
  function zig(u) { const p = ((u % 1000) + 1000) % 1000, v = p < 500 ? p : 1000 - p; return Math.floor((v - 250) * ZIG / 250); }
  function nx(s, t) { return s.z ? s.x + zig(t - s.t0) : s.x; }
  function ax(a, t) { return a.x0 + Math.floor((a.x1 - a.x0) * (t - a.a0) / (a.a1 - a.a0)); }
  /** un allié qui vole pendant [u0, u1] à moins de ECART (en hauteur) de y ? */
  function gene(E, y, u0, u1) { for (const a of E.al) if (a.a1 >= u0 && a.a0 <= u1 && (a.y - y < ECART && y - a.y < ECART)) return true; return false; }
  /** une vague (à l'instant g) : des Titans dans des colonnes libres, chacun à une hauteur que nul allié ne gêne ; parfois un allié dans le passage */
  function vague(E, g) {
    const rp = E.rp, k = taille(rp, g), lead = MONTE + attente(g) + TOURNE, O = fenetre(g), r = rayon(g), S = sens(g), nouveaux = [];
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
    E.coups++;
    for (const s of coupes) { s.mort = t; E.score++; E.serie++; if (E.serie > E.serieMax) E.serieMax = E.serie; }
    if (coupes.length && E.ev) E.ev.push({ k: 'coupe', t: t, l: coupes, serie: E.serie });
    const f = allie ? 'allie' : faux.length ? 'sens' : '';
    if (f) { E.vies--; E.serie = 0; E.fautes[f]++; if (E.ev) E.ev.push({ k: 'faute', t: t, f: f, a: allie, s: faux[0] || null, vies: E.vies, x: g[6], y: g[7] }); if (E.vies <= 0) { E.fini = true; E.fin = t; } }
    return true;
  }
  /** le meilleur score possible à t ms : chaque nuque ouverte d'ici là (les vagues ne dépendent que de la graine et du temps) */
  function max(graine, t) { const E = nouvelle(graine); E.ev = null; while (E.prochain <= t) vague(E, E.prochain); let n = 0; for (const s of E.ti) if (s.o0 <= t) n++; return n; }
  return { nouvelle: nouvelle, avancer: avancer, geste: geste, max: max, nx: nx, ax: ax, bonSens: bonSens, traverse: traverse,
    attente: attente, fenetre: fenetre, rayon: rayon, intervalle: intervalle, sens: sens, DIRS: DIRS, COLS: COLS, HAUTS: HAUTS, PALIERS: PALIERS, CALME: CALME,
    MONTE: MONTE, TOURNE: TOURNE, SORTIE: SORTIE, RA: RA, ECART: ECART, DUR_MAX: DUR_MAX, LONG_MIN: LONG_MIN, ALLIE_MS: ALLIE_MS };
}
/* MOTEUR-NUQUE>> */

/* ---------- 🎨 le dessin (toile 320 × 400) : le Mur au loin, les Titans derrière les toits de la ville, les soldats au grappin ---------- */
const NUQ = { CIBLE: "#FF8A1F", TRAIT: "#FFFFFF", PEAU: "#E2AE8E", PEAU_A: "#EFC9A4", CHEV: "#4A3326", CHEV_A: "#C9A13B", CAPE: "#2E7D32" };
/** le décor de fond (ciel, Mur, fumées) et le premier plan (les toits), dessinés une fois dans deux toiles à part */
function nuqFonds(G) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), toile = () => { const o = document.createElement("canvas"); o.width = G.W * dpr; o.height = G.H * dpr; const c = o.getContext("2d"); c.scale(dpr, dpr); return [o, c]; };
  const [f, c] = toile(), r = pjAlea_("fumées·nuque");
  const g = c.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, "#34415E"); g.addColorStop(.45, "#8A6A6A"); g.addColorStop(.75, "#D08C5A"); g.addColorStop(1, "#B9774E"); c.fillStyle = g; c.fillRect(0, 0, G.W, G.H);
  c.fillStyle = "#FFE3B0"; c.globalAlpha = .35; c.beginPath(); c.arc(250, 140, 34, 0, 7); c.fill(); c.globalAlpha = 1;   // le soleil bas, voilé
  // le Mur au loin : un grand bandeau de pierre, ses rangs de blocs et son chemin de ronde
  c.fillStyle = "#6F6A6C"; c.fillRect(0, 156, G.W, 150); c.fillStyle = "#57525A"; c.fillRect(0, 150, G.W, 8);
  c.strokeStyle = "rgba(60,52,44,.35)"; c.lineWidth = 1;
  for (let y = 170; y < 300; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(G.W, y); c.stroke(); for (let x = (y / 16) % 2 ? 0 : 20; x < G.W; x += 40) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 16); c.stroke(); } }
  c.fillStyle = "rgba(255,240,215,.14)"; c.fillRect(0, 158, G.W, 3);
  // des fumées de vapeur, fixes et pâles
  for (let i = 0; i < 9; i++) { c.globalAlpha = .08 + r() * .08; c.fillStyle = "#F4EDE4"; c.beginPath(); c.ellipse(r() * G.W, 70 + r() * 70, 30 + r() * 40, 10 + r() * 10, 0, 0, 7); c.fill(); }
  c.globalAlpha = 1;
  // le premier plan : les toits de la ville (tuiles, pignons, cheminées), devant les Titans
  const [p, d] = toile();
  const toits = [[-10, 300, 70], [52, 292, 64], [108, 304, 58], [158, 290, 72], [222, 298, 60], [274, 293, 62]];
  for (const [x, y, w] of toits) {
    d.fillStyle = "#E3D2B2"; d.fillRect(x + 4, y + 16, w - 8, 120);
    d.fillStyle = "#7E3B22"; d.beginPath(); d.moveTo(x - 4, y + 20); d.lineTo(x + w / 2, y - 8); d.lineTo(x + w + 4, y + 20); d.closePath(); d.fill();
    d.fillStyle = "#A4512F"; d.beginPath(); d.moveTo(x + 2, y + 18); d.lineTo(x + w / 2, y - 3); d.lineTo(x + w - 2, y + 18); d.closePath(); d.fill();
    d.strokeStyle = "rgba(90,36,18,.5)"; d.lineWidth = 1; for (let k = 1; k < 4; k++) { const yy = y - 3 + k * 5.2, dx = (w / 2 - 2) * k / 4; d.beginPath(); d.moveTo(x + w / 2 - dx, yy); d.lineTo(x + w / 2 + dx, yy); d.stroke(); }
    d.fillStyle = "#5B4636"; d.fillRect(x + w * .7, y - 6, 8, 16);
    d.fillStyle = "#3E3A44"; for (let k = 0; k < 2; k++) d.fillRect(x + 12 + k * (w - 34), y + 34, 10, 14);
  }
  d.fillStyle = "#4E3A2E"; d.fillRect(0, 380, G.W, 20);   // la rue, en bas
  return [f, p];
}
/** un Titan à (x, y) (y = sa nuque) ; vu = 1 de face, −1 de dos, entre les deux il se retourne (aplati) ; s.z = anormal (long visage, cheveux fous) */
function nuqTitan(c, s, x, y, vu, colere) {
  const sx = Math.max(.08, vu < 0 ? -vu : vu), peau = s.z ? NUQ.PEAU_A : NUQ.PEAU, chev = s.z ? NUQ.CHEV_A : NUQ.CHEV, rx = s.z ? 23 : 27, ry = s.z ? 38 : 32, hy = y - (s.z ? 40 : 34);
  // les épaules (larges, de face comme de dos) et le cou
  c.fillStyle = s.z ? "#D6AC8A" : "#C99378"; c.beginPath(); c.ellipse(x, y + 44, 64, 42, 0, Math.PI, 0); c.fill();
  c.strokeStyle = "rgba(110,60,40,.35)"; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 30, y + 24); c.quadraticCurveTo(x, y + 34, x + 30, y + 24); c.stroke();
  c.fillStyle = peau; c.fillRect(x - 17, y - 12, 34, 18); c.beginPath(); c.ellipse(x, y + 6, 26, 9, 0, 0, Math.PI); c.fill();
  c.save(); c.translate(x, hy); c.scale(sx, 1);
  c.fillStyle = peau; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, 7); c.fill();
  if (vu > 0) {   // de face : des yeux vides, un grand sourire
    c.fillStyle = peau; c.beginPath(); c.ellipse(-rx, 2, 5, 8, 0, 0, 7); c.ellipse(rx, 2, 5, 8, 0, 0, 7); c.fill();   // les oreilles
    c.fillStyle = chev; c.beginPath(); c.ellipse(0, -ry * .55, rx + 2, ry * .55, 0, Math.PI, 0); c.fill();
    if (s.z) { c.fillRect(-rx - 3, -ry * .6, 7, ry * 1.2); c.fillRect(rx - 4, -ry * .6, 7, ry * 1.2); }
    c.fillStyle = "#FFF8EE"; c.beginPath(); c.ellipse(-10, -3, 6.5, s.z ? 8 : 5.5, 0, 0, 7); c.ellipse(10, -3, 6.5, s.z ? 8 : 5.5, 0, 0, 7); c.fill();
    c.fillStyle = colere ? "#B3261E" : "#2B1E16"; c.beginPath(); c.arc(-10, -3, 2.6, 0, 7); c.arc(10, -3, 2.6, 0, 7); c.fill();
    c.strokeStyle = "#5A2E22"; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-15, 13); c.quadraticCurveTo(0, s.z ? 26 : 22, 15, 13); c.stroke();
    c.strokeStyle = "rgba(90,46,34,.55)"; c.lineWidth = 1.2; for (let k = -10; k <= 10; k += 5) { c.beginPath(); c.moveTo(k, 15); c.lineTo(k, 18.5); c.stroke(); }
  } else {        // de dos : les cheveux couvrent la tête, la nuque reste nue
    c.fillStyle = chev; c.beginPath(); c.ellipse(0, -3, rx + 2, ry - 3, 0, 0, 7); c.fill();
    c.fillStyle = "rgba(255,255,255,.12)"; c.beginPath(); c.ellipse(-8, -ry * .45, 7, 12, -.4, 0, 7); c.fill();
    if (s.z) { c.strokeStyle = "#8C6A1E"; c.lineWidth = 2; c.beginPath(); for (let k = -2; k <= 2; k++) { c.moveTo(k * 8, -ry + 6); c.quadraticCurveTo(k * 11, 0, k * 9 + 3, ry - 4); } c.stroke(); }   // l'anormal : de longues mèches
  }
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
/** 🟢 un soldat allié au grappin : cape verte, câble vers le haut, petite bouffée de gaz */
function nuqAllie(c, x, y, versDroite, h) {
  const s = versDroite ? 1 : -1, f = reduit ? 0 : Math.sin(h * 18) * 3;
  c.strokeStyle = "rgba(235,235,235,.85)"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y - 6); c.lineTo(x + s * 70, y - 110); c.stroke();
  c.fillStyle = NUQ.CAPE; c.beginPath(); c.moveTo(x - s * 4, y - 9); c.lineTo(x - s * (22 + f), y + 4); c.lineTo(x - s * 16, y + 14); c.lineTo(x + s * 4, y + 6); c.closePath(); c.fill();
  c.strokeStyle = "#173F1A"; c.lineWidth = 1.5; c.stroke();
  c.fillStyle = "#6B4A30"; c.fillRect(x - 4, y - 6, 8, 14);
  c.fillStyle = "#E8C4A2"; c.beginPath(); c.arc(x + s * 1, y - 12, 5.5, 0, 7); c.fill();
  c.fillStyle = "#5B3A24"; c.beginPath(); c.arc(x + s * 1, y - 14, 5.5, Math.PI, 0); c.fill();
  c.fillStyle = "rgba(245,245,245,.6)"; c.beginPath(); c.arc(x - s * 14, y + 10, 3.5, 0, 7); c.fill();
}
function nuqDessin(G, c, dt) {
  const V = G.V, E = G.E, M = G.M || (G.M = PJ_JEUX.nuque.moteur()), t = E.t, h = G.horloge;
  if (!V.fond) { [V.fond, V.toits] = nuqFonds(G); V.ecl = []; V.msg = null; V.trait = null; V.lame = null; V.marques = []; }
  c.drawImage(V.fond, 0, 0, G.W, G.H);
  if (!G.enJeu && !G.fin) {   // l'écran d'accueil : un Titan de dos, sa nuque fléchée (décor : la partie n'a pas commencé)
    const s = { z: 0 }; nuqTitan(c, { z: 1 }, 62, 236, 1); nuqTitan(c, s, 262, 228, 1); nuqTitan(c, s, 160, 210, -1); nuqNuque(c, 160, 210, 26, 4, 1, M);
    c.drawImage(V.toits, 0, 0, G.W, G.H); return;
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
    if (s.mort >= 0 && t - s.mort < 450) { c.strokeStyle = "#FFFFFF"; c.lineWidth = 3; c.globalAlpha = 1 - (t - s.mort) / 450; const D = M.DIRS[s.d]; c.beginPath(); c.moveTo(x - D[0] * .4, y - D[1] * .4); c.lineTo(x + D[0] * .4, y + D[1] * .4); c.stroke(); c.globalAlpha = 1; }
  }
  // les nuques ouvertes, par-dessus TOUS les Titans (jamais cachées par l'épaule d'un voisin)
  for (const s of E.ti) if (s.mort < 0 && !s.ferme && t >= s.o0 && t < s.o1) nuqNuque(c, M.nx(s, t), s.y, s.r, s.d, (s.o1 - t) / (s.o1 - s.o0), M);
  c.drawImage(V.toits, 0, 0, G.W, G.H);
  // les soldats alliés, par-dessus (ils volent devant les Titans)
  for (const al of E.al) if (t >= al.a0 && t <= al.a1) nuqAllie(c, M.ax(al, t), al.y, al.x1 > al.x0, h);
  // la vapeur des Titans tranchés
  for (let i = V.ecl.length - 1; i >= 0; i--) { const p = V.ecl[i]; p.v -= dt; if (p.v <= 0) { V.ecl.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; c.globalAlpha = Math.min(.8, p.v * 1.6); c.fillStyle = "#F7F2EA"; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); }
  c.globalAlpha = 1;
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
function nuqVapeur(G, x, y, n) { if (reduit) return; for (let i = 0; i < n; i++) G.V.ecl.push({ x: x + (Math.random() - .5) * 20, y: y + (Math.random() - .5) * 16, vx: (Math.random() - .5) * 70, vy: -40 - Math.random() * 70, v: .5 + Math.random() * .4, r: 4 + Math.random() * 5 }); }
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
    if (ev.k === "coupe") { for (const s of ev.l) nuqVapeur(G, M.nx(s, ev.t), s.y, 9);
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
