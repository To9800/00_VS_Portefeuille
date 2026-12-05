/* Versus · 🏹 LES FLÈCHES DE L'ELFE (EN RÉSERVE : hors calendrier depuis le 05/12/2026 · univers « La Terre du Milieu » ; revient en mai 2027 habillé en 🏹 « L'arc des Na'vi », js/pj/arcnavi.js) · base commune : js/23-pj.js
   Le geste : DEUX TOUCHERS, UN TIR. Deux lignes de visée balaient le champ devant le rempart, à vitesse régulière : le 1er toucher fige la
   ligne horizontale (①), le 2e tire là où la ligne verticale (②) la croise. Les orques avancent vers le rempart.
   · Montée (Théo, 05/12/2026 : plus vite) : le niveau monte avec les coups au but ET avec le temps (12 s tranquilles, puis un niveau
     toutes les 0,55 s jusqu'au niveau 25, puis toutes les 2,2 s) : des lignes plus rapides, des orques plus vifs et plus nombreux ; dès le
     niveau 8 (vers 16 s), ils zigzaguent ; tous les 10 orques, un olifant (une jauge de 3 à 6 flèches, sur son dos).
   · Score = tirs au but : 1 point, 2 en plein centre (★). 3 centres d'affilée = une rafale de 3 flèches offertes (les 3 ennemis les plus
     proches du rempart, 1 point chacune ; s'il en manque, les flèches restantes vont en réserve et partent toutes seules sur les
     prochains ennemis qui entrent). Le centre ne compte que sur un tir au but.
   · Un ennemi qui atteint le rempart = −1 ❤️ (3 vies). Aucun compte à rebours ; un tir raté ne coûte rien. Après un tir, l'arc se
     recharge 0,65 s (un toucher à ce moment ne compte pas ; il ne fige jamais rien en douce).
   · Où arrivent les ennemis dépend de l'instant exact (à la milliseconde) de ton dernier tir : recopier les réponses d'un autre ne sert
     à rien. Le serveur rejoue la partie avec tes touchers (app_scripts/versus/PJ_Fleches.js, copie exacte du bloc MOTEUR). */
"use strict";

/* <<MOTEUR-FLECHES · copie EXACTE dans app_scripts/versus/PJ_Fleches.js (test : outils-tests/tpj-avril.js). Que des entiers (ms, px). */
function pjMoteurFleches_() {
  const VIES = 3, DEBUT = 900, HAUT = 136, MUR = 336, GAUCHE = 26, DROITE = 294, RECHARGE = 650, FINR = 1000, MAXE = 6, RO = 15, RC = 5, RE = 28, REC = 8, RAFALE = 3;
  /** le rythme (Théo, 05/12/2026 : « au début il ne se passe rien ») : le NIVEAU monte avec les coups au but (VITE/10 par coup après les
      CALME premiers), et au moins avec le temps (un niveau toutes les PAS_T ms après CALME_T, jusqu'au niveau N1, puis toutes les PAS_T2 ms) :
      même sans toucher, ça ne traîne plus */
  const CALME = 3, VITE = 12, CALME_T = 12000, PAS_T = 550, N1 = 25, PAS_T2 = 2200, ZIGZAG = 8;
  const niveauT = t => { const u = Math.max(0, t - CALME_T); return u < N1 * PAS_T ? Math.floor(u / PAS_T) : N1 + Math.floor((u - N1 * PAS_T) / PAS_T2); };
  const niveau = (k, t) => Math.max(k < CALME ? k : CALME + Math.floor((k - CALME) * VITE / 10), niveauT(t));
  const balH = n => Math.max(800, 2100 - 40 * n);             // ms d'un aller de la ligne ① (de haut en bas), au niveau n
  const balV = n => Math.max(850, 2300 - 40 * n);             // ms d'un aller de la ligne ② (de gauche à droite)
  const vitesse = n => Math.min(40, 12 + Math.floor(n / 2));                  // px/s d'un orque
  const cadence = n => Math.max(1500, 3800 - 40 * n);         // ms entre deux ennemis (jamais moins de 1,5 s : le plafond du serveur compte 1 ennemi par 1,2 s)
  const zigzag = n => n < ZIGZAG ? 0 : Math.min(44, 12 + 2 * (n - ZIGZAG));   // px d'écart de chaque côté (orques qui zigzaguent)
  const vieOlifant = s => Math.min(6, 3 + Math.floor(s / 30));
  /** un aller-retour régulier (vitesse constante) : 0 → A → 0 en 2 S ms */
  function tri(f, S, A) { const u = f % (2 * S), q = u < S ? u : 2 * S - u; return Math.floor(A * q / S); }
  const phiH = (E, t) => E.hp + (E.hf ? 0 : t - E.ht), phiV = (E, t) => E.vp + t - E.vt;
  function ligneH(E, t) { return HAUT + tri(phiH(E, t), E.sh, MUR - HAUT); }
  function ligneV(E, t) { return GAUCHE + tri(phiV(E, t), E.sv, DROITE - GAUCHE); }
  function ennemiY(o, t) { return o.y0 + Math.floor((t - o.t0) * o.vy / 1000); }
  function ennemiX(o, t) { return o.amp ? o.x0 - o.amp + tri(t - o.t0 + o.ph, o.per, 2 * o.amp) : o.x0; }
  function arrivee(o) { return o.t0 + Math.floor(((MUR - o.y0) * 1000 + o.vy - 1) / o.vy); }
  /** un ennemi neuf à l'instant ts : où il entre dépend de la graine ET de l'instant du dernier tir */
  function entrer(E, ts) {
    const s = E.s++, k = niveau(E.coups, ts), r = pjAlea_(E.graine + '·ennemi·' + s + '·' + E.dernier), gros = s % 10 === 9;
    if (E.l.length < MAXE) {
      const amp = gros ? 0 : zigzag(k), rr = gros ? RE : RO, x0 = GAUCHE + rr + amp + Math.floor(r() * (DROITE - GAUCHE - 2 * (rr + amp)));
      const hp = gros ? vieOlifant(s) : 1;
      const o = { id: s, x0: x0, y0: HAUT, t0: ts, vy: gros ? Math.max(9, Math.floor(vitesse(k) / 2)) : vitesse(k), amp: amp, per: 1400 + Math.floor(r() * 900), ph: Math.floor(r() * 2000), gros: gros, hp: hp, hpMax: hp };
      E.l.push(o); if (E.ev) E.ev.push({ k: 'entre', t: ts, id: s, gros: gros, hp: hp });
      if (E.reserve > 0) {   // 🏹 une flèche de rafale en réserve part toute seule sur l'ennemi qui entre (1 point)
        E.reserve--; const mort = blesser(E, o, 1, ts); E.score++; E.coups++;
        if (E.ev) E.ev.push({ k: 'reserve', t: ts, id: s, x: x0, y: HAUT, gros: gros, mort: mort, hp: o.hp, reste: E.reserve });
      }
    }
    E.ns = ts + cadence(k);
  }
  function nouvelle(graine) {
    const E = { graine: graine, t: 0, score: 0, vies: VIES, fini: false, fin: 0, finA: 0, dernier: 0, s: 0, l: [], ns: DEBUT + 400,
      hf: false, hp: 0, ht: DEBUT, vp: 0, vt: DEBUT, sh: balH(0), sv: balV(0), yh: 0, rech: 0, coups: 0, tirs: 0, centres: 0, serie: 0, rafales: 0, reserve: 0, abattus: 0, olifants: 0, ev: [] };
    E.vp = E.sv; return E;   // la ligne ② part du milieu, la ligne ① du haut
  }
  function avancer(E, t) {
    while (!E.fini && !E.finA) {
      let ta = -1, j = -1; for (let i = 0; i < E.l.length; i++) { const a = arrivee(E.l[i]); if (ta < 0 || a < ta) { ta = a; j = i; } }
      if (ta >= 0 && ta <= E.ns && ta <= t) { const o = E.l.splice(j, 1)[0]; E.vies--; E.serie = 0; if (E.ev) E.ev.push({ k: 'rempart', t: ta, id: o.id, x: ennemiX(o, ta), gros: o.gros, vies: E.vies }); if (E.vies <= 0) E.finA = ta + FINR; continue; }
      if (E.ns <= t) { entrer(E, E.ns); continue; }
      break;
    }
    if (!E.fini && E.finA && t >= E.finA) { E.fini = true; E.fin = E.finA; }
    if (E.fini) E.t = Math.max(E.t, E.fin); else if (t > E.t) E.t = t;
  }
  /** une flèche qui arrive en (x, y) à t : l'ennemi le plus proche du point d'impact, s'il est touché ; renvoie { o, d2 } ou null */
  function vise(E, x, y, t) { let m = null; for (const o of E.l) { const dx = ennemiX(o, t) - x, dy = ennemiY(o, t) - y, d2 = dx * dx + dy * dy, r = o.gros ? RE : RO; if (d2 <= r * r && (!m || d2 < m.d2)) m = { o: o, d2: d2 }; } return m; }
  function blesser(E, o, n, t) { o.hp -= n; if (o.hp <= 0) { E.l.splice(E.l.indexOf(o), 1); E.abattus++; if (o.gros) E.olifants++; return true; } return false; }
  /** un toucher : g = [t] ; le 1er fige la ligne ①, le 2e tire ; ignoré avant le début et pendant la recharge */
  function geste(E, g) {
    if (E.fini || E.finA) return false; avancer(E, g[0]); if (E.fini || E.finA) return false;
    const t = g[0]; if (t < DEBUT || t < E.rech) return false;
    if (!E.hf) { E.hp = phiH(E, t); E.hf = true; E.yh = ligneH(E, t); if (E.ev) E.ev.push({ k: 'fige', t: t, y: E.yh }); return true; }
    const x = ligneV(E, t), y = E.yh, m = vise(E, x, y, t); E.dernier = t; E.tirs++;
    if (m) {
      const o = m.o, centre = m.d2 <= (o.gros ? REC * REC : RC * RC), pts = centre ? 2 : 1, ox = ennemiX(o, t), oy = ennemiY(o, t);
      const mort = blesser(E, o, o.gros ? pts : 1, t); E.score += pts; E.coups++; if (centre) { E.centres++; E.serie++; } else E.serie = 0;
      if (E.ev) E.ev.push({ k: 'touche', t: t, x: x, y: y, ox: ox, oy: oy, id: o.id, gros: o.gros, centre: centre, pts: pts, mort: mort, hp: o.hp, serie: E.serie });
      if (E.serie >= RAFALE) {   // 🏹🏹🏹 la rafale : 3 flèches offertes, sur les ennemis les plus proches du rempart
        E.serie = 0; E.rafales++; const c = E.l.slice().sort((a, b) => ennemiY(b, t) - ennemiY(a, t) || a.id - b.id).slice(0, RAFALE), cibles = [];
        for (const q of c) { cibles.push({ id: q.id, x: ennemiX(q, t), y: ennemiY(q, t), gros: q.gros }); blesser(E, q, 1, t); E.score++; E.coups++; }
        E.reserve += RAFALE - c.length;   // pas assez d'ennemis : le reste attend les prochains (jamais perdu tant que la partie dure)
        if (E.ev) E.ev.push({ k: 'rafale', t: t, cibles: cibles, reserve: E.reserve });
      }
    } else { E.serie = 0; if (E.ev) E.ev.push({ k: 'rate', t: t, x: x, y: y }); }
    // les deux lignes repartent d'où elles étaient (à la vitesse du nouveau niveau, sans saut)
    const k = niveau(E.coups, t), sh = balH(k), sv = balV(k), fv = phiV(E, t) % (2 * E.sv);
    E.hp = Math.floor((E.hp % (2 * E.sh)) * sh / E.sh); E.sh = sh; E.hf = false; E.ht = t;
    E.vp = Math.floor(fv * sv / E.sv); E.sv = sv; E.vt = t; E.rech = t + RECHARGE;
    return true;
  }
  /** le meilleur score possible à t ms : chaque ennemi au plus 2 points (un olifant au plus 6) */
  function max(graine, t) { const s = t < DEBUT + 400 ? 0 : Math.floor((t - DEBUT - 400) / 1200) + 1; return 2 * s + 6 * Math.floor(s / 10); }
  return { nouvelle: nouvelle, avancer: avancer, geste: geste, max: max, ligneH: ligneH, ligneV: ligneV, ennemiX: ennemiX, ennemiY: ennemiY, arrivee: arrivee, vise: vise, RAFALE: RAFALE,
    balH: balH, balV: balV, vitesse: vitesse, cadence: cadence, zigzag: zigzag, niveau: niveau, CALME: CALME, CALME_T: CALME_T,
    HAUT: HAUT, MUR: MUR, GAUCHE: GAUCHE, DROITE: DROITE, RECHARGE: RECHARGE, RO: RO, RC: RC, RE: RE, REC: REC, DEBUT: DEBUT };
}
/* MOTEUR-FLECHES>> */

/* ---------- 🎨 le dessin (toile 320 × 400) : la lisière au crépuscule, le champ devant le rempart, les deux lignes de visée ---------- */
function flechesFond(G) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), o = document.createElement("canvas"); o.width = G.W * dpr; o.height = G.H * dpr;
  const c = o.getContext("2d"); c.scale(dpr, dpr);
  const g = c.createLinearGradient(0, 0, 0, G.H); g.addColorStop(0, "#14203E"); g.addColorStop(.3, "#3A4A7A"); g.addColorStop(.34, "#7A6A8A"); g.addColorStop(.36, "#33402F"); g.addColorStop(1, "#1E2A1E");
  c.fillStyle = g; c.fillRect(0, 0, G.W, G.H);
  const r = pjAlea_("étoiles·flèches"); c.fillStyle = "#FFF3D6"; for (let i = 0; i < 26; i++) { c.globalAlpha = .2 + r() * .5; c.fillRect(r() * G.W, r() * 110, 1.2, 1.2); } c.globalAlpha = 1;
  // la forêt au loin (pins) et les monts
  c.fillStyle = "#26304A"; c.beginPath(); c.moveTo(0, 130); c.lineTo(50, 96); c.lineTo(96, 124); c.lineTo(150, 88); c.lineTo(210, 122); c.lineTo(262, 92); c.lineTo(320, 126); c.lineTo(320, 140); c.lineTo(0, 140); c.fill();
  c.fillStyle = "#1A2418"; for (let x = -4; x < 330; x += 13) { const hh = 14 + r() * 14; c.beginPath(); c.moveTo(x, 138); c.lineTo(x + 6, 138 - hh); c.lineTo(x + 12, 138); c.fill(); }
  // le champ : des touffes d'herbe sombre, des pierres
  for (let i = 0; i < 60; i++) { c.fillStyle = r() < .5 ? "rgba(120,140,110,.25)" : "rgba(20,30,20,.45)"; c.fillRect(r() * 320, 140 + r() * 196, 3, 2); }
  // le rempart (pierre claire, créneaux)
  c.fillStyle = "#8A8478"; c.fillRect(0, 340, 320, 22); c.fillStyle = "#A8A294"; for (let x = 0; x < 320; x += 24) c.fillRect(x, 334, 14, 8);
  c.fillStyle = "#5E5A52"; c.fillRect(0, 360, 320, 40);
  return o;
}
/** un orque (silhouette trapue, yeux orange) ; un olifant (gros, défenses, palanquin) et sa jauge de flèches */
function flechesEnnemi(c, o, x, y, h) {
  if (o.gros) {
    c.fillStyle = "#5A5560"; c.beginPath(); c.ellipse(x, y + 4, 28, 20, 0, 0, 7); c.fill(); c.beginPath(); c.arc(x, y - 12, 13, 0, 7); c.fill();
    c.fillStyle = "#F2E6C8"; c.beginPath(); c.moveTo(x - 7, y - 4); c.quadraticCurveTo(x - 16, y + 8, x - 6, y + 14); c.lineTo(x - 4, y - 2); c.moveTo(x + 7, y - 4); c.quadraticCurveTo(x + 16, y + 8, x + 6, y + 14); c.lineTo(x + 4, y - 2); c.fill();
    c.fillStyle = "#7A4A2A"; c.fillRect(x - 14, y - 24, 28, 8);
    return;
  }
  c.fillStyle = "rgba(0,0,0,.3)"; c.beginPath(); c.ellipse(x, y + 13, 11, 3, 0, 0, 7); c.fill();
  c.fillStyle = "#3E3A48"; c.beginPath(); c.moveTo(x - 11, y + 13); c.lineTo(x - 8, y - 4); c.lineTo(x + 8, y - 4); c.lineTo(x + 11, y + 13); c.fill();
  c.fillStyle = "#575066"; c.beginPath(); c.arc(x, y - 7, 7.5, 0, 7); c.fill();
  c.fillStyle = "#2A2630"; c.fillRect(x - 9, y - 15, 18, 4);   // le casque
  c.fillStyle = "#FF9A3C"; c.fillRect(x - 4, y - 8, 2.4, 2); c.fillRect(x + 1.6, y - 8, 2.4, 2);
  c.strokeStyle = "#9A8A70"; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 10, y + 8); c.lineTo(x + 14, y - 12); c.stroke();   // la lance
}
/** 🐘 la jauge de l'olifant, posée sur son dos (dessinée après tous les ennemis : rien ne la cache) : une case par flèche encore à encaisser */
function flechesJauge(c, o, x, y) {
  const w = 40, n = o.hpMax, yy = y + 4; c.fillStyle = "rgba(0,0,0,.7)"; avRond(c, x - w / 2 - 3, yy - 5, w + 6, 10, 5); c.fill();
  for (let i = 0; i < n; i++) { c.fillStyle = i < o.hp ? "#FFD45A" : "rgba(255,255,255,.18)"; c.fillRect(x - w / 2 + i * (w / n) + 1, yy - 3, w / n - 2, 6); }
}
/** l'elfe sur le rempart (cape bleue, arc doré) ; r = la recharge (0 → 1) */
function flechesElfe(c, r) {
  const x = 160, y = 352;
  c.fillStyle = "#2F5FC4"; c.beginPath(); c.moveTo(x - 9, y + 8); c.lineTo(x, y - 16); c.lineTo(x + 9, y + 8); c.fill();
  c.fillStyle = "#F2D9BC"; c.beginPath(); c.arc(x, y - 17, 5, 0, 7); c.fill(); c.fillStyle = "#F0D27A"; c.fillRect(x - 5, y - 23, 10, 3);
  c.strokeStyle = "#E0B23C"; c.lineWidth = 2.2; c.beginPath(); c.arc(x + 4, y - 8, 11, -1.3, 1.3); c.stroke();
  if (r < 1) { c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = 3; c.beginPath(); c.arc(x, y - 6, 17, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * r); c.stroke(); }   // l'arc se recharge (un anneau qui se remplit)
}
/** les mots du dessin (un habillage, js/23-pj.js pjHabiller, peut les remplacer : G.skin.txt) */
const FLECHES_TXT = { rafale: "🏹 Rafale : ", reserve: " en réserve", recharge: "🏹 L'arc se recharge…", bleue: "② Touche quand la ligne bleue croise l'ennemi", serie: "★ Centres d'affilée : ",
  aide1: "① Touche n'importe où : la ligne d'or se fige,", aide2: "② touche encore quand la bleue croise l'ennemi",
  gros: ["🐘 Un olifant : plusieurs flèches !", "sa jauge (sur son dos) : les flèches qu'il lui faut encore"], zig: ["↔️ Les orques zigzaguent maintenant :", "vise là où il sera quand la ligne bleue passe"],
  rafaleBulle: ["🏹🏹🏹 3 centres d'affilée :", "une rafale de 3 flèches offertes !"], fleche: "#F2E6C8" };
function flechesDessin(G, c, dt) {
  const V = G.V, E = G.E, M = G.M || (G.M = PJ_JEUX.fleches.moteur()), h = G.horloge, t = G.enJeu || G.fin ? E.t : 0, S = G.skin || {}, T = Object.assign({}, FLECHES_TXT, S.txt);
  if (!V.fond) { V.fond = (S.fond || flechesFond)(G); V.msg = null; V.tirs = []; V.vus = {}; }
  c.drawImage(V.fond, 0, 0, G.W, G.H);
  // les ennemis (les plus loin d'abord)
  const l = (G.enJeu || G.fin ? E.l : []).map(o => ({ o, x: M.ennemiX(o, t), y: M.ennemiY(o, t) })).sort((a, b) => a.y - b.y);
  l.forEach(q => (S.ennemi || flechesEnnemi)(c, q.o, q.x, q.y, h));
  l.forEach(q => { if (q.o.gros) flechesJauge(c, q.o, q.x, q.y); });
  // les lignes de visée : ① horizontale (or, pleine une fois figée), ② verticale (bleue) ; leur croisement = le point d'impact
  const yh = G.enJeu ? (E.hf ? E.yh : M.ligneH(E, t)) : 150 + (reduit ? 40 : 60 + Math.sin(h * 1.4) * 60), xv = G.enJeu ? M.ligneV(E, t) : 160 + (reduit ? 0 : Math.sin(h * 1.1) * 110), charge = !G.enJeu || t >= E.rech;
  if (G.enJeu || !G.fin) {
    c.globalAlpha = charge ? 1 : .45;
    c.strokeStyle = "#FFD45A"; c.lineWidth = E.hf ? 3 : 2; if (!E.hf) c.setLineDash([10, 6]); c.beginPath(); c.moveTo(M.GAUCHE - 14, yh); c.lineTo(M.DROITE + 14, yh); c.stroke(); c.setLineDash([]);
    c.fillStyle = "#FFD45A"; c.beginPath(); c.arc(10, yh, 8, 0, 7); c.fill(); avTexte(c, "1", 10, yh, 11, "#3A2A00");
    c.strokeStyle = "#8FD0FF"; c.lineWidth = 2; c.setLineDash([10, 6]); c.beginPath(); c.moveTo(xv, M.HAUT - 6); c.lineTo(xv, M.MUR); c.stroke(); c.setLineDash([]);
    c.fillStyle = "#8FD0FF"; c.beginPath(); c.arc(xv, M.HAUT - 10, 8, 0, 7); c.fill(); avTexte(c, "2", xv, M.HAUT - 10, 11, "#0A2A4A");
    if (E.hf || !G.enJeu) { c.strokeStyle = "#FFFFFF"; c.lineWidth = 2; c.beginPath(); c.arc(xv, yh, 9, 0, 7); c.moveTo(xv - 13, yh); c.lineTo(xv - 5, yh); c.moveTo(xv + 5, yh); c.lineTo(xv + 13, yh); c.stroke(); }
    c.globalAlpha = 1;
  }
  // les flèches en vol (0,15 s), puis la marque de l'impact
  for (let i = V.tirs.length - 1; i >= 0; i--) { const f = V.tirs[i], u = (h - f.h) / .15; if (u > 4) { V.tirs.splice(i, 1); continue; } if (u < 0) continue;
    const k = Math.min(1, u), x = 160 + (f.x - 160) * k, y = 336 + (f.y - 336) * k; c.strokeStyle = T.fleche; c.lineWidth = 2; c.beginPath(); c.moveTo(x - (f.x - 160) * .12, y - (f.y - 336) * .12); c.lineTo(x, y); c.stroke();
    if (u >= 1 && u < 3) { const d = f.gros ? 44 : 30; avTexte(c, f.mot, f.x + (f.x > 160 ? -d : d), f.y, 14, f.col); } }   // le mot À CÔTÉ de la cible, jamais dessus
  (S.tireur || flechesElfe)(c, charge ? 1 : Math.max(0, 1 - (E.rech - t) / M.RECHARGE), h);
  // en bas : la série vers la rafale (avec sa légende), ou le mot d'un tir
  const pill = (txt, col) => { const w = Math.min(300, txt.length * 7 + 26); c.fillStyle = "rgba(0,0,0,.62)"; avRond(c, 160 - w / 2, 372, w, 24, 12); c.fill(); avTexte(c, txt, 160, 384, 12, col); };
  if (V.msg && h - V.msg.h < 1.1) pill(V.msg.txt, V.msg.col);
  else if (G.enJeu || G.fin) pill(E.reserve > 0 ? T.rafale + E.reserve + T.reserve : !charge ? T.recharge : E.hf ? T.bleue : T.serie + E.serie + "/3 · ① fige la ligne d'or", "#FFF3DA");
  // les bulles d'aide (une par nouveauté, la première fois) : dans la bande du haut, au-dessus du champ
  const bulle = (l1, l2) => { c.fillStyle = "rgba(0,0,0,.66)"; avRond(c, 12, 72, 296, 44, 12); c.fill(); avTexte(c, l1, 160, 87, 12, "#FFE27A"); avTexte(c, l2, 160, 103, 11, "#FFF3DA"); };
  if (G.enJeu && !E.finA) {
    const zig = E.l.some(o => o.amp > 0), gros = E.l.some(o => o.gros);
    // une nouveauté à la fois : une bulle commencée va au bout (3,5 s) ; la suivante attend son tour
    const NOUV = { gros: T.gros, zig: T.zig };
    if (!(V.bul && h - V.bul.h < 3.5)) { const k = gros && !V.vus.gros ? "gros" : zig && !V.vus.zig ? "zig" : null; V.bul = k ? { k: k, h: h } : null; if (k) V.vus[k] = h; }
    if (E.tirs < 2 && t < 20000) bulle(T.aide1, T.aide2);
    else if (V.bul) bulle(NOUV[V.bul.k][0], NOUV[V.bul.k][1]);
    else if (V.rafale && h - V.rafale < 2.5) bulle(T.rafaleBulle[0], T.rafaleBulle[1]);
  }
}
pjEnregistrer("fleches", {
  moteur: pjMoteurFleches_,
  regles: ["① Touche n'importe où pour figer la ligne d'or (horizontale), ② touche encore : la flèche part là où la bleue la croise.",
    "🎯 Tir au but = 1 point, en plein centre (★) = 2. Un ennemi qui atteint le rempart = −1 ❤️ ; un tir raté ne coûte rien.",
    "🏹 3 centres d'affilée = une rafale de 3 flèches offertes. Après chaque tir, l'arc se recharge un instant.",
    "🐘 Puis des lignes plus vives, des orques qui zigzaguent, et des olifants : plusieurs flèches (leur jauge le montre)."],
  dessin: flechesDessin,
  debut(G) { G.M = PJ_JEUX.fleches.moteur(); },
  evenement(G, ev) {
    const V = G.V;
    if (ev.k === "fige") pjSon("battement");
    else if (ev.k === "touche") { V.auBut = (V.auBut || 0) + 1; V.tirs.push({ x: ev.x, y: ev.y, h: G.horloge, gros: ev.gros, mot: ev.centre ? "★" : "✓", col: ev.centre ? "#FFE27A" : "#BFE6FF" });
      V.msg = { txt: ev.gros ? (ev.mort ? "🐘 Olifant abattu ! +" + ev.pts : "🐘 Touché ! +" + ev.pts + " (jauge : " + ev.hp + ")") : ev.centre ? "★ En plein centre : +2" : "✓ Touché : +1", col: ev.centre ? "#FFE27A" : "#BFE6FF", h: G.horloge };
      pjSon(ev.centre ? "parfait" : "touche"); }
    else if (ev.k === "rafale") { V.rafale = G.horloge; ev.cibles.forEach((q, i) => V.tirs.push({ x: q.x, y: q.y, h: G.horloge + .12 * (i + 1), gros: q.gros, mot: "🏹", col: "#FFE27A" })); V.msg = { txt: "🏹🏹🏹 Rafale : +" + ev.cibles.length + (ev.reserve ? " · " + ev.reserve + " en réserve" : ""), col: "#FFE27A", h: G.horloge + .4 }; pjSon("lancer"); pjSon("lancer", .12); pjSon("lancer", .24); }
    else if (ev.k === "reserve") { V.tirs.push({ x: ev.x, y: ev.y, h: G.horloge, gros: ev.gros, mot: "🏹", col: "#FFE27A" }); V.msg = { txt: "🏹 Flèche de réserve : +1" + (ev.reste ? " · encore " + ev.reste : ""), col: "#FFE27A", h: G.horloge }; pjSon("lancer"); }
    else if (ev.k === "rate") { V.tirs.push({ x: ev.x, y: ev.y, h: G.horloge, mot: "✗", col: "#FFB27A" }); V.msg = { txt: "✗ Raté (ça ne coûte rien)", col: "#FFB27A", h: G.horloge }; pjSon("lancer"); }
    else if (ev.k === "rempart") { V.flash = .35; V.msg = { txt: (ev.gros ? "🐘" : "🛡️") + " Le rempart est touché : −1 ❤️", col: "#FFB27A", h: G.horloge }; pjSon("boum"); }
  },
  bilan(G) { const E = G.E, pl = n => n > 1 ? "s" : "", auBut = G.V.auBut || 0; return "🎯 " + auBut + " au but sur " + E.tirs + " tir" + pl(E.tirs) + " · ★ " + E.centres + " centre" + pl(E.centres) + " · 🏹 " + E.rafales + " rafale" + pl(E.rafales) + " · 🐘 " + E.olifants + " olifant" + pl(E.olifants); }
});
