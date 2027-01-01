/* Versus · 🪱 « Chevaucher le ver » (v21.64, 02/12/2026 ; v2 le 04/12/2026), le mini-jeu de JANVIER 2027 : en 2D, vu du dessus (validé par Théo sur le prototype v2).
   Chargé à la demande (js/10-avent.js, chargerJeuVer) : pour tout le monde le mois où le serveur en fait le grand jeu, et pour l'administrateur
   dans l'aperçu des grands jeux (rien n'est envoyé : window.__VER_SANS_ENVOI). Remplace l'épreuve en 3D (v21.31 → v21.62, retirée).
   Le doigt guide la tête du ver (avec un peu d'inertie), course au chrono jusqu'au sietch (≈ 1 min à 1 min 15 pour une bonne course).
   v2 (Théo, 04/12) : 5 étapes (le grand erg, le canyon, les crevasses, la prairie, la tempête où le vent pousse la tête), 3 fourches
   (le 🛡️ chemin sûr, vide, ou le ✨ chemin d'Épice, étroit, plein d'Épice et de moissonneuses), le ver géant qui traverse le chemin à 4 endroits fixes,
   3 proies d'affilée sans choc = 🔥 frénésie (×1,6 pendant 3 s) ; un choc coûte +1 s au début, jusqu'à +2,5 s à la fin.
   Le meilleur chrono du mois de chaque pilote frappe le Baron Harkonnen.
   Le jeu lui-même (le « moteur », sans dessin) est la copie EXACTE de celui du serveur (versus/Ver.js) : le serveur rejoue chaque course
   à partir des seuls gestes et trouve le même chrono (contrôlé par les tests). Le fantôme du record est gardé au serveur (un autre téléphone le retrouve).
   Fluidité : sable, rochers (12 formes), Épice, ver géant et halo dessinés une fois puis recopiés ; falaises = deux ou trois formes pleines par image ;
   rien ne tourne hors d'une course ; définition qui baisse toute seule si l'appareil peine.
   Aucun texte de règle du serveur ici (il arrive par MJ.courant.contenu). Aucun montant, aucun point au championnat. */
(function () {
  "use strict";
/* 🪱 <<MOTEUR-VER · copie EXACTE dans js/12-ver.js (appli) et versus/Ver.js (serveur), contrôlée par les tests des deux côtés.
   Le jeu lui-même, sans aucun dessin : le téléphone joue avec, le serveur REJOUE la course avec (mêmes gestes → même chrono, au centième près : ⏱️ 16/12/2026, le départage des meilleurs).
   Aucun Math.sin, Math.cos, Math.exp, Math.pow ni Math.hypot : seulement + − × ÷, racine carrée et arrondis (calculs identiques sur Chrome, Firefox,
   Safari et le serveur). Pas de temps fixe de 1/120 s. Le désert est EXACTEMENT le même pour tous et à chaque partie (graines fixes, aucun tirage par partie).
   v2 (04/12/2026, Théo) : 5 étapes (le grand erg, le canyon, les crevasses, la prairie des proies, la tempête de sable où le vent pousse la tête) ;
   3 fourches à deux routes (le chemin sûr, vide ; le raccourci étroit entre les falaises, plein d'Épice et de moissonneuses) ; 4 passages du ver géant
   à des endroits fixes (sa vague traverse le chemin : il faut l'esquiver) ; 3 proies d'affilée sans choc = frénésie (×1,6 pendant 3 s) ;
   la vitesse monte nettement vers la fin, l'élan y fond plus vite et un choc y coûte plus cher. Le chemin sûr ne touche jamais rien
   (jamais d'impossible) ; la course finit toujours (un choc ne fait que coûter du temps) ; la tête reste dans le bas de l'écran (on voit ≥ 0,6 s devant). */
function vsVerMoteur_() {
  const W = 390, H = 640, L = 30000, PAS = 1 / 120, HAUT = 384, BAS = 524, R_TETE = 18, DEPART = 288, ECH = 24;   // monde 390 × 640 ; DEPART : 2,4 s ; ECH : un point du fantôme toutes les 0,2 s
  const VMAX = 640, FREN = 360, ELAN_MAX = 2, R_GEANT = 40, K_GEANT = .9, MUR = 8;   // VMAX : 640 u/s (0,6 s de vue devant, tête tout en haut) ; FREN : 3 s ; MUR : la tête mord 8 u dans la falaise avant le choc
  const KT = 0.07225651367144714, KV = 0.024690087971667385, KF = 0.048770575499285984;   // 1 − e^(−9/120) (la tête suit le doigt), 1 − e^(−3/120) (la vitesse suit sa cible), 1 − e^(−6/120) (en frénésie) : écrits en dur, le même nombre partout
  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const borne = (x, a, b) => x < a ? a : x > b ? b : x;
  const dist2 = (ax, ay, bx, by) => (ax - bx) * (ax - bx) + (ay - by) * (ay - by);
  /** hasard reproductible (entiers exacts : le même tirage partout) */
  function alea(s) { return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function passageA(pass, s) {   // un chemin (passage sûr ou raccourci) à la hauteur s (interpolé)
    let a = 0, b = pass.length - 1;
    while (b - a > 1) { const m = (a + b) >> 1; if (pass[m].s <= s) a = m; else b = m; }
    const p = pass[a], q = pass[b], t = borne((s - p.s) / ((q.s - p.s) || 1), 0, 1);
    return { c: p.c + (q.c - p.c) * t, w: p.w + (q.w - p.w) * t };
  }
  const toucheRoc = o => o.R * .78 + R_TETE * .7;   // distance tête-rocher en dessous de laquelle on se cogne
  /** les 5 étapes (s : où elles commencent) */
  const PHASES = [{ s: 0, id: 'erg' }, { s: 2400, id: 'canyon' }, { s: 8600, id: 'crevasses' }, { s: 15600, id: 'prairie' }, { s: 21600, id: 'tempete' }];
  const phaseA = s => { let i = 0; while (i + 1 < PHASES.length && s >= PHASES[i + 1].s) i++; return i; };
  /** le parcours : un passage sûr que rien ne bouche jamais ; les falaises du canyon et des fourches ; les raccourcis ; rochers, crevasses,
      l'Épice, les proies Harkonnen, le ver géant, le vent. Tout vient de graines fixes : le même désert pour tous, à chaque partie. */
  function parcours() {
    const r = alea(2027), rocs = [], crev = [], epice = [], proies = [], deco = [], pass = [{ s: 0, c: W / 2, w: 220 }];
    const fourches = [[4600, 6900, 1], [11800, 14000, -1], [24400, 26700, 1]].map(([s0, s1, cote]) => ({ s0, s1, cote, mi: (s0 + s1) / 2, pts: [] }));
    const geants = [[9100, 1], [16500, -1], [20200, 1], [28300, -1]].map(([s, dir]) => ({ s, dir, xc: W / 2 }));
    const murs = [{ s0: 2400, s1: 8600 }, { s0: 11800, s1: 14000 }, { s0: 24400, s1: 26700 }];
    const presGeant = (z, m) => geants.some(g => Math.abs(g.s - z) < m), fourcheZ = z => fourches.find(f => z >= f.s0 && z <= f.s1), murZ = z => murs.some(m => z >= m.s0 && z <= m.s1);
    // 1. le passage sûr (et les raccourcis, dessinés à la main dans chaque fourche)
    let s = 0, c = W / 2, cote = 1;
    while (s < L - 200) {
      const ph = PHASES[phaseA(s)].id;
      const d = ph === 'canyon' ? 150 : ph === 'crevasses' ? 320 : ph === 'tempete' ? 180 : ph === 'prairie' ? 230 : 200;
      s += d * (.9 + .2 * r());
      const f = fourcheZ(s);
      if (f) {   // la fourche : le chemin sûr d'un côté (118 u), le raccourci de l'autre (72 u, en zigzag), une île de falaise entre les deux
        const c0 = c, w0 = ph === 'canyon' ? Math.max(100, pass[pass.length - 1].w) : 260, n = Math.round((f.s1 - f.s0) / 180);
        const cs = f.cote > 0 ? 92 : W - 92, cr = f.cote > 0 ? W - 92 : 92;
        for (let i = 0; i <= n; i++) {
          const z = f.s0 + (f.s1 - f.s0) * i / n, a = borne(Math.min((z - f.s0) / 560, (f.s1 - z) / 560), 0, 1), e = a * a * (3 - 2 * a);
          pass.push({ s: z, c: c0 + (cs - c0) * e, w: w0 + (118 - w0) * e });
          f.pts.push({ s: z, c: c0 + (cr - c0) * e + (i % 2 ? 12 : -12) * e, w: w0 + (72 - w0) * e });
        }
        s = f.s1; c = c0; continue;
      }
      let w;
      if (ph === 'erg') { w = 210; c = borne(c + (r() * 2 - 1) * .35 * d, w / 2 + 12, W - w / 2 - 12); }
      else if (ph === 'canyon') { w = s < 3000 ? 260 - 80 * (s - 2400) / 600 : 180 - 80 * (s - 3000) / 5400; c = borne(c + (r() * 2 - 1) * (.28 + .17 * (s - 2400) / 6200) * d, w / 2 + 14, W - w / 2 - 14); }
      else if (ph === 'crevasses') { w = 124; cote = -cote; c = W / 2 + cote * (30 + 35 * r()); }
      else if (ph === 'prairie') { w = 220; c = borne(c + (r() * 2 - 1) * .3 * d, w / 2 + 12, W - w / 2 - 12); }
      else { w = 160 - 32 * (s - 21600) / (L - 21600); c = borne(c + (r() * 2 - 1) * .5 * d, w / 2 + 14, W - w / 2 - 14); }
      if (presGeant(s, 420)) { w = 240; c = c + (W / 2 - c) * .6; }   // là où passe le ver géant : grand ouvert (on peut toujours l'esquiver)
      pass.push({ s, c, w });
      // les crevasses : d'un bord jusqu'au passage, des deux côtés (le passage est le pont de sable)
      if (ph === 'crevasses' && !presGeant(s, 520) && !murZ(s - 60) && !murZ(s + 60) && s > 9700) {
        const g = c - w / 2, dr = c + w / 2, h = 22 + r() * 8;
        if (g > 24) crev.push({ s, x0: 0, x1: g - 6, h, gr: Math.floor(r() * 1e4) });
        if (W - dr > 24) crev.push({ s, x0: dr + 6, x1: W, h, gr: Math.floor(r() * 1e4) });
      }
      if (ph === 'tempete' && !presGeant(s, 520) && !murZ(s - 60) && !murZ(s + 60) && r() < .12) {   // quelques crevasses dans la tempête, d'un seul bord
        const g = c - w / 2, dr = c + w / 2, h = 22 + r() * 6;
        if (g > W - dr) crev.push({ s, x0: 0, x1: g - 6, h, gr: Math.floor(r() * 1e4) }); else crev.push({ s, x0: dr + 6, x1: W, h, gr: Math.floor(r() * 1e4) });
      }
    }
    pass.push({ s: L + 1000, c, w: 200 });
    geants.forEach(g => { g.xc = passageA(pass, g.s).c; });
    // 2. les rochers (jamais dans le passage, jamais sur le chemin du ver géant, jamais entre les falaises)
    const libre = (x, ss, R) => [ss - R, ss, ss + R].every(z => { const p = passageA(pass, z); return Math.abs(x - p.c) > p.w / 2 + R; }) &&
      !presGeant(ss, 170) && !murZ(ss - R - 40) && !murZ(ss + R + 40) && crev.every(cv => Math.abs(cv.s - ss) > cv.h / 2 + R + 12) &&
      rocs.every(o => dist2(o.x, o.s, x, ss) > (o.R + R + 4) * (o.R + R + 4));
    for (let z = 700; z < L - 400; ) {
      const ph = PHASES[phaseA(z)].id, n = ph === 'tempete' ? 1 + Math.floor(r() * 2.6) : ph === 'erg' ? (r() < .6 ? 1 : 0) : ph === 'canyon' ? 0 : (r() < .5 ? 1 : 0);
      for (let k = 0; k < n; k++) for (let e = 0; e < 6; e++) {
        const R = 13 + r() * 12, x = R + r() * (W - 2 * R), ss = z + (r() - .5) * 50;
        if (libre(x, ss, R)) { rocs.push({ x, s: ss, R, f: Math.floor(r() * 12) }); break; }
      }
      z += ph === 'tempete' ? 170 : ph === 'erg' ? 240 : ph === 'prairie' ? 300 : ph === 'crevasses' ? 270 : 400;
    }
    rocs.sort((a, b) => a.s - b.s); rocs.forEach((o, i) => { o.i = i; });
    // 3. les rochers du décor, le long des falaises (rien que du dessin : c'est la falaise qui cogne)
    const rd = alea(777);
    for (const m of murs) for (let z = m.s0 + 20; z < m.s1; z += 46 + rd() * 14) {
      const iv = couloirs(pass, fourches, z).sort((a, b) => a[0] - b[0]), bords = [];
      let x0 = iv[0][0], x1 = iv[0][1];
      for (let i = 1; i < iv.length; i++) { if (iv[i][0] <= x1) x1 = Math.max(x1, iv[i][1]); else { bords.push([x1, 1]); bords.push([iv[i][0], -1]); x0 = iv[i][0]; x1 = iv[i][1]; } }
      bords.push([iv[0][0], -1]); bords.push([x1, 1]);
      for (const [x, sens] of bords) { const R = 12 + rd() * 10, xx = x + sens * (R * .55 + 2); if (xx > -R && xx < W + R) deco.push({ x: xx, s: z + (rd() - .5) * 20, R, f: Math.floor(rd() * 12) }); }
    }
    deco.sort((a, b) => a.s - b.s);
    // 4. l'Épice : des traînées de 4 grains dans le passage ; une traînée sur trois frôle un rocher (plus d'élan) ; une ligne de grains dans chaque raccourci
    const r2 = alea(1965); let n = 0;
    for (let z = 900; z < L - 300; z += 1000 + r2() * 800, n++) {
      if (fourcheZ(z) || fourcheZ(z + 120) || presGeant(z, 380)) continue;
      if (n % 3 === 2) {
        const o = rocs.find(o => o.s > z && o.s < z + 700);
        if (o) {
          const p = passageA(pass, o.s), cote2 = p.c > o.x ? 1 : -1;            // du côté du passage : on peut toujours y revenir
          for (let k = -1; k <= 1; k++) {
            const ex = o.x + cote2 * (o.R + 22), es = o.s + k * 30;
            const sur = ex > 12 && ex < W - 12 && rocs.every(q => dist2(q.x, q.s, ex, es) > (toucheRoc(q) + 8) * (toucheRoc(q) + 8)) && crev.every(cv => Math.abs(cv.s - es) > cv.h / 2 + 24);
            if (sur) epice.push({ x: ex, s: es, ph: r2() * 6, risque: true });
          }
          continue;
        }
      }
      const of = (r2() * 2 - 1) * .25;
      for (let k = 0; k < 4; k++) { const zz = z + k * 36, p = passageA(pass, zz); if (crev.every(cv => Math.abs(cv.s - zz) > cv.h / 2 + 20)) epice.push({ x: p.c + of * p.w, s: zz, ph: r2() * 6, risque: false }); }
    }
    for (const f of fourches) for (let z = f.s0 + 330; z < f.s1 - 330; z += 150) { const p = passageA(f.pts, z); epice.push({ x: p.c, s: z, ph: r2() * 6, risque: true }); }
    epice.sort((a, b) => a.s - b.s);
    // 5. les proies Harkonnen : leur position ne dépend que de l'avancée (la même pour tout le monde) ; entre les falaises, elles restent dans leur couloir
    const r3 = alea(10191), proie = (z, type, k, xa, xb, xt) => { const m = type === 'moissonneuse' ? 26 : 14; proies.push({ s: z, xa, xb, k, type, ph: r3() * 6, x0: xt - k * BAS, m }); };
    for (const z of [1300, 3300, 7700, 10300, 14900, 22600, 29300]) { const p = passageA(pass, z), mur = murZ(z), xa = mur ? p.c - p.w / 2 : 0, xb = mur ? p.c + p.w / 2 : W;
      proie(z, 'eclaireur', (r3() < .5 ? -1 : 1) * (mur ? .15 : .4), xa, xb, p.c + (r3() - .5) * p.w * .5); }
    for (const z of [23300, 27500, 18900]) { const p = passageA(pass, z); proie(z, 'moissonneuse', (r3() < .5 ? -1 : 1) * .12, 0, W, p.c + (r3() - .5) * p.w * .4); }
    for (const f of fourches) for (const u of [.3, .55, .8]) { const z = f.s0 + (f.s1 - f.s0) * u, p = passageA(f.pts, z); proie(z, 'moissonneuse', .05, p.c - p.w / 2, p.c + p.w / 2, p.c); }
    for (const z of [17200, 18200, 19300, 21000]) {   // la prairie : des groupes de 3 éclaireurs en file (3 d'affilée = frénésie)
      const k = (r3() < .5 ? -1 : 1) * .3, sg = r3() < .5 ? -1 : 1;
      for (let j = 0; j < 3; j++) { const zz = z + j * 150, p = passageA(pass, zz); proie(zz, 'eclaireur', k, 0, W, p.c + sg * (j - 1) * 38); }
    }
    proies.sort((a, b) => a.s - b.s);
    // 6. le vent de la tempête : des rafales de côté (un polynôme de la distance, le même pour tous)
    const r4 = alea(1984), vent = []; let sg = 1;
    for (let z = 22300; z < L - 700; z += 1300 + r4() * 300) { vent.push({ s: z, d: 640, a: sg * (230 + 70 * r4()) }); sg = -sg; }
    return { rocs, crev, epice, proies, pass, fourches, geants, murs, deco, vent };
  }
  /** les couloirs ouverts à la hauteur z : [[gauche, droite], …] (le passage sûr, et le raccourci dans une fourche) */
  function couloirs(pass, fourches, z) {
    const p = passageA(pass, z), iv = [[p.c - p.w / 2, p.c + p.w / 2]], f = fourches.find(f => z >= f.s0 && z <= f.s1);
    if (f) { const q = passageA(f.pts, z); iv.push([q.c - q.w / 2, q.c + q.w / 2]); }
    return iv;
  }
  const P = parcours();
  /** où est une proie quand le ver a avancé de dist : elle va et vient d'un bord à l'autre de son couloir, au rythme de l'avancée */
  function proieX(p, dist) {
    const span = Math.max(1, p.xb - p.xa - 2 * p.m);
    let u = (p.x0 - p.xa - p.m) + p.k * (dist - p.s + H); u = u % (2 * span); if (u < 0) u += 2 * span;
    return p.xa + p.m + (u < span ? u : 2 * span - u);
  }
  /** où est la vague du ver géant quand le ver a avancé de dist (elle traverse sa rangée d'un bord à l'autre ; au même endroit pour tous) */
  const geantX = (g, dist) => g.xc + g.dir * K_GEANT * (dist - g.s + (H - BAS));
  /** le vent de côté à la hauteur s (u/s ; + = vers la droite) : des bosses (1 − u²)², rien que des multiplications */
  function ventA(s) { let v = 0; for (const q of P.vent) { const u = (s - q.s) / q.d; if (u > -1 && u < 1) { const t = 1 - u * u; v += q.a * t * t; } } return v; }
  const murA = s => P.murs.some(m => s >= m.s0 && s <= m.s1);
  const fourcheA = s => P.fourches.find(f => s >= f.s0 && s <= f.s1);
  /** la tête est-elle entre les falaises (ou hors des zones de falaise) ? */
  function dansCouloir(x, s) {
    if (!murA(s)) return true;
    const p = passageA(P.pass, s); if (Math.abs(x - p.c) <= p.w / 2 - MUR) return true;
    const f = fourcheA(s); if (f) { const q = passageA(f.pts, s); if (Math.abs(x - q.c) <= q.w / 2 - MUR) return true; }
    return false;
  }
  const penalite = (s, quoi) => 10 + Math.round(15 * borne(s / L, 0, 1)) + (quoi === 'geant' ? 10 : 0);   // en dixièmes de seconde : +1 s au début, +2,5 s à la fin ; le ver géant : +1 s de plus
  function nouvelle() {
    return { n: 0, nc: 0, etat: 'depart', fin: false, dist: 0, v: 0, elan: 0, chocs: 0, pen: 0, epice: 0, manges: 0, combo: 0, comboMax: 0, serie: 0, fren: 0, frenesies: 0, racc: 0, lent: 0, inv: 0,
      hx: W / 2, hy: BAS, tx: W / 2, ty: BAS - 40, vx: 0, vent: 0, chrono: 0, ir: 0, ie: 0, ic: 0, ip: 0, ph: 0, ifo: 0, ig: 0,
      rt: new Uint8Array(P.rocs.length), ep: new Uint8Array(P.epice.length), ct: new Uint8Array(P.crev.length), pm: new Uint8Array(P.proies.length), gt: new Uint8Array(P.geants.length),
      fant: [], bou: [], ev: [] };
  }
  const teteS = S => S.dist + (H - S.hy);
  /** un pas de temps (1/120 s) ; tx, ty : où est le doigt (entiers, x de 0 à W, y de HAUT à BAS) */
  function pas(S, tx, ty) {
    if (S.fin) return;
    S.n++; S.tx = borne(tx, R_TETE, W - R_TETE); S.ty = borne(ty, HAUT, BAS);
    const ax = S.hx; S.hx += (S.tx - S.hx) * KT; S.hy += (S.ty - S.hy) * KT;
    if (S.etat === 'depart') {   // le ver émerge, 3… 2… 1…
      S.vx = (S.hx - ax) * 120;
      const e = S.n >= 216 ? 1 : S.n / 216; S.v = 120 * e; S.dist += S.v * PAS * .3;
      if (S.n >= DEPART) { S.etat = 'course'; S.ev.push({ k: 'go' }); echantillon(S); }
      return;
    }
    S.vent = ventA(teteS(S)); S.hx = borne(S.hx + S.vent * PAS, R_TETE, W - R_TETE); S.vx = (S.hx - ax) * 120;   // la tempête pousse la tête de côté
    S.nc++; if (S.lent > 0) S.lent--; if (S.inv > 0) S.inv--; if (S.fren > 0) S.fren--;
    const hs0 = teteS(S), f = borne(hs0 / L, 0, 1);
    S.elan = Math.max(0, S.elan - (.03 + (.14 + .14 * f) * S.elan) * PAS);   // l'élan fond (plus il est haut, plus il fond ; deux fois plus vite à la fin) : chaque bouchée compte, jamais de plafond atteint pour rien
    const base = 320 + 40 * f + 70 * f * f;                                  // 320 u/s au départ, 430 à l'arrivée
    let vise = S.fren > 0 ? 1.6 * base : base * (1 + .25 * S.elan);         // frénésie : ×1,6 ; élan 1 : ×1,25 ; élan plein (2) : ×1,5
    if (S.lent > 0) vise *= .55; if (vise > VMAX) vise = VMAX;
    S.v += (vise - S.v) * (S.fren > 0 ? KF : KV); S.dist += S.v * PAS;
    const hs = teteS(S); collisions(S, hs); reperes(S, hs);
    if (S.nc % ECH === 0) echantillon(S);
    if (S.dist + (H - BAS) >= L) { S.fin = true; S.etat = 'fin'; S.chrono = Math.round((S.nc / 120 + S.pen / 10) * 100) / 100; echantillon(S); S.ev.push({ k: 'fin' }); }   // l'arrivée : l'avancée du ver (tête tout en bas), lever la tête ne fait rien gagner
  }
  function echantillon(S) { S.fant.push(Math.round(S.hx), Math.round(teteS(S))); }
  /** les repères du chemin : nouvelle étape, ver géant en vue, raccourci pris (pour l'écran ; le chrono n'en dépend pas) */
  function reperes(S, hs) {
    while (S.ph + 1 < PHASES.length && hs >= PHASES[S.ph + 1].s) { S.ph++; S.ev.push({ k: 'phase', i: S.ph }); }
    while (S.ig < P.geants.length && hs + 560 >= P.geants[S.ig].s) { S.ev.push({ k: 'geant', i: S.ig }); S.ig++; }
    while (S.ifo < P.fourches.length && hs >= P.fourches[S.ifo].mi) { const f = P.fourches[S.ifo], q = passageA(f.pts, hs);
      if (Math.abs(S.hx - q.c) <= q.w / 2) { S.racc++; S.ev.push({ k: 'racc', i: S.ifo }); } S.ifo++; }
  }
  function collisions(S, hs) {
    const R = P.rocs, E = P.epice, C = P.crev, Q = P.proies, bas = S.dist + 60;   // la tête est toujours à plus de H − BAS = 116 devant dist : tout ce qui est derrière bas est passé
    while (S.ir < R.length && R[S.ir].s < bas) S.ir++;
    while (S.ie < E.length && E[S.ie].s < bas) S.ie++;
    while (S.ic < C.length && C[S.ic].s < bas) S.ic++;
    while (S.ip < Q.length && Q[S.ip].s < bas) S.ip++;
    if (S.inv <= 0) {   // seule la tête cogne (rayon fixe) : un gros ver passe partout où passe un petit
      for (let i = S.ir; i < R.length; i++) { const o = R[i]; if (o.s < hs - 40) continue; if (o.s > hs + 40) break;
        const t = toucheRoc(o); if (!S.rt[i] && dist2(o.x, o.s, S.hx, hs) < t * t) { S.rt[i] = 1; choc(S, 'roc', hs); break; } }
      for (let i = S.ic; i < C.length && S.inv <= 0; i++) { const c = C[i]; if (c.s > hs + 40) break;
        if (!S.ct[i] && Math.abs(c.s - hs) < c.h / 2 + 6 && S.hx > c.x0 - 6 && S.hx < c.x1 + 6) { S.ct[i] = 1; choc(S, 'crev', hs); } }
      for (let i = 0; i < P.geants.length && S.inv <= 0; i++) { const g = P.geants[i]; if (S.gt[i] || Math.abs(g.s - hs) > R_GEANT + 20) continue;
        const t = R_GEANT + R_TETE * .7; if (dist2(geantX(g, S.dist), g.s, S.hx, hs) < t * t) { S.gt[i] = 1; choc(S, 'geant', hs); } }
      if (S.inv <= 0 && !dansCouloir(S.hx, hs)) choc(S, 'falaise', hs);   // la falaise : un choc, puis une seconde pour revenir entre les murs
    }
    for (let i = S.ie; i < E.length; i++) { const c = E[i]; if (c.s < hs - 30) continue; if (c.s > hs + 30) break;
      if (!S.ep[i] && dist2(c.x, c.s, S.hx, hs) < 26 * 26) { S.ep[i] = 1; S.epice++; S.elan = Math.min(ELAN_MAX, S.elan + (c.risque ? .26 : .18)); S.ev.push({ k: 'epice', i, risque: c.risque }); } }
    for (let i = S.ip; i < Q.length; i++) { const p = Q[i]; if (p.s > hs + 40) break; if (S.pm[i] || Math.abs(p.s - hs) > 40) continue;
      const px = proieX(p, S.dist), rp = p.type === 'moissonneuse' ? 22 : 12;
      if (dist2(px, p.s, S.hx, hs) < (R_TETE + rp) * (R_TETE + rp)) avaler(S, i, px); }
  }
  function avaler(S, i, px) {
    const p = P.proies[i]; S.pm[i] = 1; S.manges++; S.combo++; if (S.combo > S.comboMax) S.comboMax = S.combo;
    S.elan = Math.min(ELAN_MAX, S.elan + (p.type === 'moissonneuse' ? .45 : .3));
    S.serie++; const fr = S.serie >= 3; if (fr) { S.serie = 0; S.fren = FREN; S.frenesies++; }   // 3 proies d'affilée sans choc : frénésie (×1,6 pendant 3 s)
    S.bou.push(S.fant.length / 2); S.ev.push({ k: 'avale', i, x: px, s: p.s, combo: S.combo, serie: fr ? 3 : S.serie });
    if (fr) S.ev.push({ k: 'frenesie', x: px, s: p.s });
  }
  function choc(S, quoi, hs) {
    const pen = penalite(hs, quoi);
    S.chocs++; S.pen += pen; S.lent = 144; S.inv = 120; S.elan *= .5; S.v *= .5; S.combo = 0; S.serie = 0; S.fren = 0;
    S.ev.push({ k: 'choc', quoi, x: S.hx, s: hs, pen });
  }
  /** où viserait un pilote automatique (aperçu admin, tests) : le passage sûr ou le raccourci, l'Épice et les proies (gourmand), le ver géant esquivé, le vent compensé */
  function guide(S, o) {
    const hs = teteS(S), sl = hs + Math.max(S.v, 150) * (o.look || .45);
    let rt = P.pass; if (o.racc) { const f = P.fourches.find(f => sl >= f.s0 - 40 && hs <= f.s1); if (f) rt = f.pts; }
    const p = passageA(rt, sl), dedans = (x, z, m) => { const q = passageA(rt, z); return Math.abs(x - q.c) < q.w / 2 - m; };
    let x = p.c + (o.decale || 0) * p.w / 2;
    if (o.gourmand) {
      let lim = hs + 300; for (let i = S.ic; i < P.crev.length; i++) if (P.crev[i].s > hs + 10) { lim = Math.min(lim, P.crev[i].s - 10); break; }
      for (const g of P.geants) if (g.s > hs - 60 && g.s < lim + 60) lim = Math.min(lim, hs + 20);
      for (let i = S.ie; i < P.epice.length; i++) { const e = P.epice[i]; if (e.s < hs + 20) continue; if (e.s > lim) break; if (!S.ep[i] && dedans(e.x, e.s, 18)) { x = e.x; break; } }
      for (let i = S.ip; i < P.proies.length; i++) { const pr = P.proies[i]; if (pr.s < hs + 20) continue; if (pr.s > lim) break; if (S.pm[i]) continue; const px = proieX(pr, S.dist + (pr.s - hs)); if (dedans(px, pr.s, 18)) { x = px; break; } }
    }
    const lo = p.c - p.w / 2 + 14, hi = p.c + p.w / 2 - 14; x = borne(x, lo, hi);
    for (const g of P.geants) { if (g.s < hs - 30 || g.s > hs + 560) continue;
      const gx = geantX(g, S.dist + (g.s - hs)), z = 100;   // la vague arrive en biais : 100 u de côté pour la laisser passer
      if (Math.abs(gx - x) < z) { const a = gx - g.dir * z, b = gx + g.dir * z; x = a >= 30 && a <= W - 30 ? a : b; } }   // autour du ver géant, tout est ouvert (ni rocher ni crevasse)
    x -= (o.vent === undefined ? 1 : o.vent) * ventA(hs) / (120 * KT);   // contre le vent : le doigt un peu au vent
    return [Math.round(borne(x, 0, W)), BAS];
  }
  /* codage compact : des nombres entiers, 5 bits par caractère (le 6e dit « la suite continue ») */
  function coder(L) { let s = ''; for (let j = 0; j < L.length; j++) { let n = Math.max(0, Math.floor(L[j])); do { let q = n % 32; n = Math.floor(n / 32); if (n > 0) q += 32; s += B64[q]; } while (n > 0); } return s; }
  function lire(s) { s = String(s || ''); const L = []; let n = 0, m = 1; for (let j = 0; j < s.length; j++) { const v = B64.indexOf(s[j]); if (v < 0 || m > 1e9) return null; n += (v % 32) * m; if (v >= 32) m *= 32; else { L.push(n); n = 0; m = 1; } } return m === 1 ? L : null; }
  const zig = n => n >= 0 ? 2 * n : -2 * n - 1, dezig = n => n % 2 ? -(n + 1) / 2 : n / 2;
  /** les gestes : [n, x, y − HAUT, n, x, y − HAUT, …] (le doigt reste n pas de temps au même endroit) */
  function coderGestes(G) { return coder(G); }
  /** le fantôme : un point (x, avancée) toutes les 0,2 s de course, et les instants des bouchées (le fantôme grossit aussi) */
  function coderFantome(S) {
    const F = S.fant, L = [F[0], F[1]]; for (let j = 2; j < F.length; j += 2) L.push(zig(F[j] - F[j - 2]), zig(F[j + 1] - F[j - 1]));
    const B = []; let b0 = 0; for (let j = 0; j < S.bou.length; j++) { B.push(S.bou[j] - b0); b0 = S.bou[j]; }
    return { f: coder(L), b: coder(B) };
  }
  function lireFantome(f, b) {
    const L = lire(f), B = b ? lire(b) : []; if (!L || L.length < 4 || L.length % 2 || !B) return null;
    const p = [L[0], L[1]]; for (let j = 2; j < L.length; j += 2) p.push(p[j - 2] + dezig(L[j]), p[j - 1] + dezig(L[j + 1]));
    const bo = []; let t = 0; for (let j = 0; j < B.length; j++) { t += B[j]; bo.push(t); }
    return { p, b: bo };
  }
  /** une course rejouée à partir des gestes → { fini, chrono, pas, chocs, manges, epice, frenesies, racc, f, b } ou null si illisible, impossible ou pas finie */
  function rejouer(code, maxPas) {
    const G = lire(code); if (!G || !G.length || G.length % 3 || G.length > 300000) return null;
    let tot = 0; for (let j = 0; j < G.length; j += 3) { tot += G[j]; if (G[j + 1] > W || G[j + 2] > BAS - HAUT) return null; }
    if (tot < 1 || tot > maxPas) return null;
    const S = nouvelle();
    for (let j = 0; j < G.length && !S.fin; j += 3) for (let q = 0; q < G[j] && !S.fin; q++) { pas(S, G[j + 1], HAUT + G[j + 2]); S.ev.length = 0; }
    if (!S.fin) return null;
    const F = coderFantome(S);
    return { fini: true, chrono: S.chrono, pas: S.n, duree: S.n * PAS, chocs: S.chocs, pen: S.pen, manges: S.manges, epice: S.epice, comboMax: S.comboMax, frenesies: S.frenesies, racc: S.racc, f: F.f, b: F.b };
  }
  return { W, H, L, PAS, HAUT, BAS, R_TETE, DEPART, ECH, VMAX, FREN, ELAN_MAX, R_GEANT, KT, P, PHASES, alea, passageA, couloirs, toucheRoc, proieX, geantX, ventA, murA, fourcheA, dansCouloir, phaseA, penalite,
    nouvelle, pas, teteS, guide, coder, lire, coderGestes, coderFantome, lireFantome, rejouer };
}
/* MOTEUR-VER>> */

  const VER_PAUSE_S = 900, VER_PAUSE_ATTENTE_S = 3;   // ⏸ 15/12/2026 : 15 min de pause au plus par course, notées par le serveur (Ver.js, VS_VER_PAUSE_MAX_S) ; une pause n'est envoyée que si l'appli est cachée ou si elle dure plus de 3 s
  const IMG_MAX = .25, PAS_IMG = 32, LENT_MSG = "📵 Appareil trop lent : ferme d'autres applis puis reprends.";   // rattrapage : 0,25 s de jeu au plus par image (au-delà : pause)
  const M = vsVerMoteur_(), W = M.W, H = M.H, L = M.L, PAS = M.PAS, P = M.P, R_TETE = M.R_TETE, NSEG0 = 26, NSEG_MAX = 80, PAS_SEG = 10, ECH_T = M.ECH * M.PAS;
  const lire = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, ecrire = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* privé */ } };
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  const fmt = (t, d) => { d = d === 1 ? 1 : 2; const k = d === 1 ? 10 : 100, m = Math.floor(t / 60), s = Math.round((t - m * 60) * k) / k; return (m ? m + ":" + (s < 10 ? "0" : "") : "") + s.toFixed(d).replace(".", ",") + (m ? "" : " s"); };   // ⏱️ 16/12/2026 : au centième (d = 1 : au dixième, pendant la course)
  /** le coup d'un chrono : 5 par seconde sous 100 s, de 20 à 200 (la même formule que le serveur : Ver.js, MJ_Ver.js) */
  const degats = t => t > 0 ? Math.max(20, Math.round((100 - t) * 5)) : 0;
  const esc2 = t => typeof esc === "function" ? esc(t) : String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const apercu = () => !!window.__VER_SANS_ENVOI;
  /** le record et le fantôme de l'appareil valent pour UN mois (comme le serveur) ; l'aperçu admin a les siens, à part */
  const cleRecord = () => "versus.verMeilleur." + moisCourant() + (apercu() ? ".apercu.v2" : "");   // le mois de MAINTENANT (l'appli peut rester ouverte d'un mois à l'autre)
  const cleFantome = () => "versus.verFantome2d." + moisCourant() + (apercu() ? ".apercu.v2" : "");
  /** mon meilleur chrono du mois connu : le plus petit entre ce téléphone, mon fantôme gardé au serveur et mon coup au Baron (un nouveau téléphone retrouve le record) */
  function meilleurConnu() {
    const v = [+lire(cleRecord()) || 0];
    if (!apercu()) { if (MON_SRV && +MON_SRV.t > 0) v.push(+MON_SRV.t);
      if (SRV && SRV.mois === moisCourant() && Array.isArray(SRV.coups)) { const c = SRV.coups.find(x => x.nom === moiNom()); if (c && +c.t > 0) v.push(+c.t); } }
    const w = v.filter(x => x > 0); return w.length ? Math.min.apply(null, w) : 0;
  }
  const moiNom = () => { try { return typeof moiVrai === "function" ? moiVrai() : (ETAT && ETAT.moi); } catch (e) { return ""; } };
  function verTous() { try { return typeof verPourTous === "function" && verPourTous(); } catch (e) { return false; } }

  /* ---------- les pilotes automatiques (aperçu admin : fantômes inventés ; tests : « jamais d'impossible », fluidité, équilibre) ----------
     Un pilote vise ce que le moteur lui conseille (M.guide : le passage sûr ou le chemin d'Épice, l'Épice et les proies s'il est gourmand, le ver géant esquivé,
     le vent compensé), avec un temps de réaction « reac » (0,25 s pour le « parfait ») ; decale : il roule à côté du centre (moins bon). */
  const NIVEAUX = { parfait: { reac: .25, look: .45 }, gourmand: { reac: .25, look: .45, gourmand: 1 }, epice: { reac: .25, look: .45, gourmand: 1, racc: 1 },
    bon: { reac: .32, look: .4, gourmand: 1, decale: .15, vent: .8 }, moyen: { reac: .45, look: .3, gourmand: 1, decale: .35, vent: .5 }, debutant: { reac: .6, look: .22, decale: .55, vent: .3 } };
  function pilote(niv) {
    const o = NIVEAUX[niv] || NIVEAUX.bon, q = [], d = Math.round(o.reac * 120);
    return S => { q.push(M.guide(S, o)); if (q.length > d + 2) q.shift(); return q.length > d ? q[q.length - 1 - d] : [W / 2, M.BAS - 40]; };
  }
  /** une course complète simulée (sans dessin) : { chrono, gestes (ce que l'appli enverrait), chocs, manges, f, b (le fantôme) } */
  function simuler(niv, maxS) {
    const S = M.nouvelle(), pil = pilote(niv), G = []; let cur = null, n = 0;
    while (!S.fin && S.n < (maxS || 300) * 120) { const [tx, ty] = pil(S);
      if (cur && cur[0] === tx && cur[1] === ty) n++; else { if (cur) G.push(n, cur[0], cur[1] - M.HAUT); cur = [tx, ty]; n = 1; }
      M.pas(S, tx, ty); S.ev.length = 0; }
    G.push(n, cur[0], cur[1] - M.HAUT);
    const F = M.coderFantome(S);
    return { fin: S.fin, chrono: S.chrono, gestes: M.coder(G), chocs: S.chocs, pen: S.pen, manges: S.manges, epice: S.epice, comboMax: S.comboMax, frenesies: S.frenesies, racc: S.racc, duree: S.n * PAS, f: F.f, b: F.b };
  }

  /* ---------- les fantômes : mon record (gardé au serveur, et sur l'appareil) et ceux des amis, en vers argentés avec leur prénom ---------- */
  let FANT_SRV = [], MON_SRV = null, FANT_T = 0, FANT_APERCU = null;
  async function chargerFantomes(force) {
    if (apercu() || (!force && Date.now() - FANT_T < 30000)) return; FANT_T = Date.now();
    try { const r = typeof posterAdmin === "function" ? await (typeof depuisDemarrage === "function" ? depuisDemarrage : (n, f) => f())("verF", () => posterAdmin({ action: "ver", op: "etat", fantomes: 1 }, 15000)) : null;   // v21.70 : la partie de la grande question d'ouverture
      if (r && r.ok) { if (Array.isArray(r.coups)) { SRV = r; SRV_T = Date.now(); } FANT_SRV = Array.isArray(r.fantomes) ? r.fantomes : []; MON_SRV = r.monFantome && r.monFantome.f ? r.monFantome : null;
        if (JEU && JEU.etat === "intro") { JEU.G = fantomes(); introTexte(); dessiner(JEU); } } } catch (e) { /* sans fantômes */ }
  }
  function fantomesApercu() {   // aperçu admin : deux pilotes INVENTÉS, joués par les pilotes automatiques (aucune vraie donnée)
    if (!FANT_APERCU) FANT_APERCU = [["Pilote A", "bon"], ["Pilote B", "moyen"]].map(([nom, niv]) => { const s = simuler(niv); return { nom, t: s.chrono, f: s.f, b: s.b }; });
    return FANT_APERCU;
  }
  function monRecordLocal() { try { const f = JSON.parse(lire(cleFantome()) || "null"); return f && f.f && f.t > 0 ? f : null; } catch (e) { return null; } }
  const modeFant = () => { try { return typeof avFantMode === "function" ? avFantMode() : "2"; } catch (e) { return "2"; } };
  /** les fantômes qui existent, quel que soit le choix (pour savoir s'il faut proposer le choix) */
  /** la liste des fantômes de la course : [{ nom, lab, t, p, b, moi }] (le mien d'abord : le meilleur entre l'appareil et le serveur) */
  function fantomes(tous) {
    const out = [], loc = monRecordLocal(), srv = apercu() ? null : MON_SRV, mien = loc && (!srv || loc.t <= srv.t) ? loc : srv;
    const prep = (f, nom, lab, moi) => { const F = M.lireFantome(f.f, f.b || ""); if (F && F.p.length >= 4) out.push({ nom, lab, t: +f.t || 0, p: F.p, b: F.b, moi }); };
    if (mien) prep(mien, moiNom() || "moi", "ton record", true);
    // 👻 03/12 (Théo) : plus que 2 fantômes au plus, comme les petits jeux de Noël : mon record et le 1er du mois (s'il n'est pas moi) ;
    // et le même choix, gardé sur l'appareil (versus.fantMode) : les 2 · le 1er · mon record · aucun
    const moi = moiNom(), src = apercu() ? fantomesApercu() : FANT_SRV;
    const autres = src.filter(f => f && f.nom && f.nom !== moi && typeof f.f === "string" && +f.t > 0).sort((a, b) => a.t - b.t), un = autres[0];
    if (un && !(mien && +mien.t <= +un.t)) prep(un, un.nom, "👑 " + un.nom + " (1er)", false);
    const m = tous ? "2" : modeFant(); return m === "off" ? [] : m === "or" ? out.filter(f => !f.moi) : m === "moi" ? out.filter(f => f.moi) : out;
  }

  /* ---------- le son : un grondement grave à élan plein (coupé si « moins d'animations »), un choc sourd, une bouchée ---------- */
  function sonVer(reduit) {
    let ac = null, gain = null;
    try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ac = new AC(); } catch (e) { return null; }
    if (!reduit) try { const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0); let x = 0;
      for (let i = 0; i < d.length; i++) { x = x * .98 + (Math.random() * 2 - 1) * .02; d[i] = x * 5; }   // bruit brun : le désert qui gronde
      const src = ac.createBufferSource(); src.buffer = b; src.loop = true; const f = ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 140;
      gain = ac.createGain(); gain.gain.value = 0; src.connect(f); f.connect(gain); gain.connect(ac.destination); src.start(); } catch (e) { gain = null; }
    const bip = (f0, f1, d, v, type) => { try { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = type || "sine"; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d);
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d + .05); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .08); } catch (e) { /* sans son */ } };
    return {
      fort(q) { if (gain) try { gain.gain.setTargetAtTime(q * .35, ac.currentTime, .2); } catch (e) { /* */ } },
      choc() { bip(90, 35, .35, .5); }, croque() { bip(220, 70, .16, .3, "square"); }, epice() { bip(660, 1320, .12, .07, "triangle"); },
      fren() { bip(180, 720, .5, .22, "sawtooth"); bip(360, 1440, .45, .08, "triangle"); }, geant() { bip(70, 28, 1.1, .45); },
      pause() { try { if (gain) gain.gain.value = 0; ac.suspend(); } catch (e) { /* */ } }, reprise() { try { ac.resume(); } catch (e) { /* */ } }, fin() { try { ac.close(); } catch (e) { /* */ } }
    };
  }

  /* ---------- les dessins faits une seule fois (puis recopiés) ---------- */
  function toile(w, h, k, f) { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); const x = c.getContext("2d"); x.setTransform(k, 0, 0, k, 0, 0); f(x); return c; }
  const TH = 640;
  /** le sable : rides et grandes dunes, une tuile qui défile */
  function tuileSable(k) {
    return toile(W, TH, k, g => { const r = M.alea(77);
      g.fillStyle = "#DDAE6E"; g.fillRect(0, 0, W, TH);
      for (let i = 0; i < 5; i++) { const y = i * TH / 5 + r() * 40, gr = g.createLinearGradient(0, y - 70, 0, y + 70);
        gr.addColorStop(0, "rgba(255,226,170,0)"); gr.addColorStop(.45, "rgba(255,226,170,.35)"); gr.addColorStop(.55, "rgba(170,110,60,.22)"); gr.addColorStop(1, "rgba(170,110,60,0)");
        g.fillStyle = gr; g.beginPath(); g.moveTo(0, y - 70); for (let x = 0; x <= W; x += 15) g.lineTo(x, y - 70 + Math.sin(x / 70 + i) * 26);
        g.lineTo(W, y + 70); for (let x = W; x >= 0; x -= 15) g.lineTo(x, y + 70 + Math.sin(x / 70 + i) * 26); g.fill(); }
      g.lineWidth = 1.3;
      for (let i = 0; i < 70; i++) { const y0 = r() * TH, x0 = r() * W - 60, len = 60 + r() * 140, ph = r() * 6, clair = r() < .5;
        g.strokeStyle = clair ? "rgba(255,236,196,.55)" : "rgba(150,95,50,.28)";
        for (const dy of [0, -TH, TH]) { g.beginPath(); for (let x = 0; x <= len; x += 6) { const y = y0 + dy + Math.sin(x / 18 + ph) * 3 + x * .05; x ? g.lineTo(x0 + x, y) : g.moveTo(x0 + x, y); } g.stroke(); } }
    });
  }
  /** un rocher : 12 formes dessinées une seule fois (rayon de référence 24), puis recopiées à la taille de chaque rocher ; « touche » : grisé après un choc */
  const FORMES = (() => { const r = M.alea(31), t = []; for (let f = 0; f < 12; f++) { const pts = []; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; pts.push([Math.cos(a) * (.78 + r() * .3), Math.sin(a) * (.7 + r() * .3)]); } t.push(pts); } return t; })();
  const R0 = 24, T0 = R0 * 1.25 + 12;
  function spriteRocher(f, k, touche, falaise) {
    const pts = FORMES[f % 12], T = T0;
    return toile(2 * T, 2 * T, k, g => {
      const poly = (x, y, q) => { g.beginPath(); pts.forEach((p, i) => { const px = x + p[0] * R0 * q, py = y + p[1] * R0 * q; i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.closePath(); };
      g.fillStyle = "rgba(110,65,35,.28)"; poly(T + 6, T + 7, 1.05); g.fill();
      const l = g.createLinearGradient(T - R0, T - R0, T + R0, T + R0); l.addColorStop(0, touche ? "#9E8A80" : falaise ? "#B0744E" : "#A9806A"); l.addColorStop(1, touche ? "#5B4C47" : falaise ? "#4E2C1E" : "#5A3A2E");
      g.fillStyle = l; poly(T, T, 1); g.fill();
      g.fillStyle = "rgba(255,230,200,.22)"; poly(T - R0 * .22, T - R0 * .25, .45); g.fill();
    });
  }
  /** un rocher posé à sa taille (le dessin de sa forme, recopié) */
  function poserRocher(g, J, o, y, touche, falaise) {
    const sp = sprite(J, "r" + (o.f % 12) + (touche ? "t" : "") + (falaise ? "f" : ""), kk => spriteRocher(o.f, kk, touche, falaise)), q = o.R / R0;
    g.drawImage(sp, o.x - T0 * q, y - T0 * q, 2 * T0 * q, 2 * T0 * q);
  }
  /** l'Épice : un petit nuage de grains roux et dorés (orange-cannelle), contour plus sombre, halo doré */
  const GRAINS = (() => { const r = M.alea(4242), t = []; for (let i = 0; i < 11; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 11; t.push([Math.cos(a) * d * 1.3, Math.sin(a) * d * .8, 2 + r() * 2.2, r() < .5 ? "#D9661E" : r() < .5 ? "#B8481A" : "#F0A040"]); } return t; })();
  function spriteEpice(k, risque) {
    return toile(44, 44, k, g => { const x = 22, y = 22, R = risque ? 21 : 18;
      const l = g.createRadialGradient(x, y, 2, x, y, R); l.addColorStop(0, risque ? "rgba(255,170,60,.75)" : "rgba(255,200,90,.55)"); l.addColorStop(1, "rgba(255,190,80,0)");
      g.fillStyle = l; g.beginPath(); g.arc(x, y, R, 0, 6.283); g.fill();
      g.fillStyle = "#6B2A10"; g.beginPath(); for (const q of GRAINS) { g.moveTo(x + q[0] + q[2] + 1, y + q[1]); g.arc(x + q[0], y + q[1], q[2] + 1, 0, 6.283); } g.fill();
      for (const q of GRAINS) { g.fillStyle = q[3]; g.beginPath(); g.arc(x + q[0], y + q[1], q[2], 0, 6.283); g.fill(); } });
  }
  /** la vague du ver géant (vue du dessus) : la bosse de sable soulevé, les anneaux du dos qui crèvent la surface, la gueule vers l'avant ; dessinée une fois */
  function spriteGeant(k) {
    return toile(140, 110, k, g => {
      const cx = 70, cy = 55, sab = g.createRadialGradient(cx, cy, 8, cx, cy, 56); sab.addColorStop(0, "rgba(255,226,170,.95)"); sab.addColorStop(.6, "rgba(214,160,100,.8)"); sab.addColorStop(1, "rgba(170,110,60,0)");
      g.fillStyle = sab; g.beginPath(); g.ellipse(cx, cy, 64, 50, 0, 0, 6.283); g.fill();
      for (let i = 0; i < 5; i++) { const x = cx - 44 + i * 18, r = 13 + i * 2.2; g.fillStyle = i % 2 ? "#7A4836" : "#8F5A40"; g.beginPath(); g.arc(x, cy, r, 0, 6.283); g.fill();
        g.strokeStyle = "rgba(60,30,25,.5)"; g.lineWidth = 2; g.beginPath(); g.arc(x, cy, r * .9, -1.2, 1.2); g.stroke(); }
      const hx = cx + 38; g.fillStyle = "#5A2C22"; g.beginPath(); g.arc(hx, cy, 22, 0, 6.283); g.fill(); g.fillStyle = "#1E0C0E"; g.beginPath(); g.arc(hx + 3, cy, 15, 0, 6.283); g.fill();
      g.fillStyle = "#F7E6CC"; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; g.beginPath(); g.moveTo(hx + 3 + Math.cos(a) * 15, cy + Math.sin(a) * 15); g.lineTo(hx + 3 + Math.cos(a + .2) * 9, cy + Math.sin(a + .2) * 9); g.lineTo(hx + 3 + Math.cos(a + .4) * 15, cy + Math.sin(a + .4) * 15); g.fill(); }
      g.fillStyle = "rgba(255,240,210,.8)"; for (let i = 0; i < 9; i++) { const a = -1.1 + i * .28; g.beginPath(); g.arc(hx + Math.cos(a) * 34, cy + Math.sin(a) * 36, 3 + (i % 3), 0, 6.283); g.fill(); }   // le sable qui gicle devant
    });
  }
  /** le halo de la frénésie, sous la tête (dessiné une fois) */
  function spriteHalo(k) {
    return toile(120, 120, k, g => { const l = g.createRadialGradient(60, 60, 8, 60, 60, 60); l.addColorStop(0, "rgba(255,120,40,.75)"); l.addColorStop(.5, "rgba(255,80,30,.35)"); l.addColorStop(1, "rgba(255,60,20,0)"); g.fillStyle = l; g.fillRect(0, 0, 120, 120); });
  }
  /** les étapes : leur nom et un conseil (affichés au passage, et dans la barre de progression) */
  const ETAPES = [["🏜️ Le grand erg", "Avale tout ce que tu peux"], ["🪨 Le canyon", "Reste entre les falaises"], ["⚡ Les crevasses", "Passe sur les ponts de sable"],
    ["🍖 La prairie", "3 proies d'affilée = 🔥 frénésie"], ["🌪️ La tempête", "Le vent pousse ta tête : compense !"]];
  /* ---------- le jeu ---------- */
  let JEU = null;
  function ouvrirVer() {
    if (JEU) return;
    if (!apercu() && !verTous()) return;   // un joueur, hors du mois du ver : rien ne s'ouvre, même en forçant
    const y0 = window.scrollY || 0; styleVer(); chargerFantomes(); window.__BARON_AVANT = degats(meilleurConnu());
    const o = document.createElement("div"); o.className = "ver-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Chevaucher le ver");
    o.innerHTML = '<div class="ver-hud"><span class="ver-chr">⏱️ 0,0 s</span><span class="ver-m" aria-label="Proies avalées">🍽️ 0</span><span class="ver-e" aria-label="Épice">✨ 0</span><span class="ver-c" aria-label="Chocs">🪨 0</span><button type="button" class="ver-x" aria-label="Fermer">✕</button></div>' +
      '<div class="ver-barres" aria-hidden="true"><span class="ver-prog"><i></i>' + M.PHASES.slice(1).map(q => '<u style="left:' + (q.s / L * 100).toFixed(1) + '%"></u>').join("") + '</span><b class="ver-drapeau">🏁</b>' +
      '<span class="ver-elan"><em>élan</em> <b><i></i></b></span><span class="ver-fr" title="3 proies d\'affilée = frénésie">🔥<i></i><i></i><i></i></span></div>' +
      '<div class="ver-cadre"><canvas class="ver-cv" aria-label="Le désert vu du dessus : glisse le doigt pour guider la tête du ver"></canvas></div>' +
      '<div class="ver-carte" hidden></div><div class="ver-tourne" role="status">📱 Tourne ton téléphone en hauteur</div>';
    document.body.appendChild(o); document.body.classList.add("ver-ouvert");
    const cv = o.querySelector("canvas");
    const J = JEU = { o, cv, g: cv.getContext("2d", { alpha: false }), cadre: o.querySelector(".ver-cadre"), carte: o.querySelector(".ver-carte"), S: null, raf: 0, dernier: 0, acc: 0, t: 0,
      W0: 1, H0: 1, sc: 1, dpr: 1, k: 0, qual: 1, qn: 0, qs: 0, cx: 0, cy: 0, etat: "intro", tx: W / 2, ty: M.BAS - 40, appui: false, auto: null,
      trace: [], parts: [], np: 0, textes: [], secousse: 0, bouchee: 0, fougue: 0, bandeau: null, hudT: 0, G: [], runs: [], cur: null, nRun: 0, sp: {}, envoye: false, test: false,
      son: null, cout: 0, attente: false, scrollY: y0 };
    for (let i = 0; i < 140; i++) J.parts.push({ x: 0, s: 0, vx: 0, vs: 0, v: 0, r: 1, c: "#fff" });
    try { J.reduit = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("reduit"); } catch (e) { J.reduit = false; }
    J.tourneQ = (() => { try { return matchMedia("(orientation: landscape) and (pointer: coarse) and (max-height: 560px)"); } catch (e) { return { matches: false }; } })();
    J.taille = () => taille(J); addEventListener("resize", J.taille);
    J.bas = e => { if (e.target.closest("button, .ver-carte")) return; if (J.etat !== "jeu") return; e.preventDefault(); J.appui = true; try { o.setPointerCapture(e.pointerId); } catch (x) { /* */ } cible(J, e); };
    J.bouge = e => { if (J.etat === "jeu" && (J.appui || e.pointerType === "mouse")) cible(J, e); };
    J.haut = () => { J.appui = false; };
    o.addEventListener("pointerdown", J.bas); o.addEventListener("pointermove", J.bouge); addEventListener("pointerup", J.haut); addEventListener("pointercancel", J.haut);
    J.clavier = e => { if (e.key === "Escape") fermerVer(); };   // pas de flèches pour diriger (équité téléphone / ordinateur)
    document.addEventListener("keydown", J.clavier);
    J.visib = () => { if (document.visibilityState !== "hidden" || J.etat !== "jeu") return; if (!J.pause) pause(J); else if (J.pauseEnv && J.pauseEnv.envoyer) J.pauseEnv.envoyer(true); };   // ⏸ déjà en pause (pas encore envoyée) puis cachée : envoyée tout de suite
    document.addEventListener("visibilitychange", J.visib);
    o.querySelector(".ver-x").addEventListener("click", () => fermerVer());
    veille(J);
    intro();
  }
  /** la place du désert : un cadre fixe de 390 × 640 « unités » (la même vue pour tous : le chrono se compare), le plus grand possible sous la barre du haut */
  function taille(J) {
    const r = J.o.getBoundingClientRect(), hb = J.o.querySelector(".ver-barres").getBoundingClientRect();
    J.W0 = r.width; J.H0 = r.height; const haut = Math.max(0, hb.bottom - r.top) + 6, dispo = Math.max(200, J.H0 - haut - 10);
    J.sc = Math.min(J.W0 / W, dispo / H); const w = W * J.sc, h = H * J.sc;
    J.cx = (J.W0 - w) / 2; J.cy = haut + Math.max(0, (dispo - h) / 2);
    Object.assign(J.cadre.style, { left: J.cx + "px", top: J.cy + "px", width: w + "px", height: h + "px" });
    if (window.Ordi && Ordi.colonne) Ordi.colonne(J.o, J.cx, w);   // 💻 (10/12/2026) compteurs au-dessus de la colonne (ordinateur)
    J.dpr = Math.min(2, window.devicePixelRatio || 1) * J.qual;
    J.cv.width = Math.max(1, Math.round(w * J.dpr)); J.cv.height = Math.max(1, Math.round(h * J.dpr));
    const k = J.sc * J.dpr; if (Math.abs(k - J.k) > .01) { J.k = k; J.sp = {}; }
    if (J.S && !J.raf) dessiner(J);
    if (J.attente && !J.tourneQ.matches && J.etat === "jeu" && !J.pause) { J.attente = false; lancer(J); }
  }
  /** l'appli en veille pendant le jeu : retirée de l'affichage (styleVer) et la course du Grand Prix en pause, même si elle part après l'ouverture (reprise à la fermeture) */
  function veille(J) {
    try { if (typeof basculerPauseGP === "function" && typeof enPauseGP === "function" && typeof GP_INST !== "undefined" && GP_INST && GP_INST.api.enCours() && !enPauseGP()) { basculerPauseGP(true); J.gpPause = true; } } catch (e) { /* jamais bloquant */ }
  }
  function sprite(J, cle, f) { return J.sp[cle] || (J.sp[cle] = f(J.k)); }
  function cible(J, e) {
    const r = J.cadre.getBoundingClientRect(), ux = (e.clientX - r.left) / J.sc, uy = (e.clientY - r.top) / J.sc - (e.pointerType === "mouse" ? 0 : 60);   // au doigt : la tête un peu au-dessus, pour la voir
    J.tx = clamp(Math.round(ux), 0, W); J.ty = clamp(Math.round(uy), M.HAUT, M.BAS);
  }
  function lancer(J) { if (J.raf) return; J.dernier = 0; J.gR = J.gJ = 0; J.raf = requestAnimationFrame(boucle); }
  function arreter(J) { if (J.raf) cancelAnimationFrame(J.raf); J.raf = 0; }
  function montrer(J, html) { J.carte.innerHTML = html; J.carte.hidden = false; }
  function cacher(J) { J.carte.hidden = true; J.carte.innerHTML = ""; }
  /** l'écran d'accueil : une image fixe du désert (aucune boucle ne tourne), le geste, la règle du serveur */
  function intro() {
    const J = JEU; J.etat = "intro"; J.S = M.nouvelle(); J.accueil = true; J.t = 0; J.trace = []; for (let i = 60; i >= 0; i--) J.trace.push({ x: W / 2, s: (H - M.BAS) - i * 6 - 120 });
    J.G = fantomes(); taille(J); hud(J, true); introTexte(); dessiner(J);
  }
  function introTexte() {
    const J = JEU; if (!J || J.etat !== "intro") return;
    const C = (window.MJ && MJ.courant && MJ.courant.type === "ver" && MJ.courant) || window.__VER_C || null, K = (C && C.contenu) || {}, rec = meilleurConnu();
    const moi = J.G.find(f => f.moi), amis = J.G.filter(f => !f.moi);
    montrer(J, '<div class="ver-k">🪱 ' + esc2(K.titre || "Chevaucher le ver") + "</div>" + (K.accroche ? "<p>" + esc2(K.accroche) + "</p>" : "") +
      '<ul class="ver-ul"><li>👆 <b>Glisse le doigt</b> sur le désert : la tête du ver le suit.</li>' +
      "<li>👹 Ton meilleur chrono du mois frappe le Baron Harkonnen : plus tu es rapide, plus tu frappes fort. Ensemble, faites-le tomber pour le trophée.</li>" +
      (moi ? "<li>👻 Le ver argenté « ton record » refait ta meilleure course (" + fmt(moi.t) + ").</li>" : "") +
      (amis.length ? "<li>👑 Le ver argenté de " + amis.map(a => esc2(a.nom)).join(", ") + ", le 1er du mois, court avec toi.</li>" : "") + "</ul>" + choixFant() +
      // 08/12/2026 (Théo) : l'accueil reste court ; les astuces détaillées et la règle du serveur passent dans le repli « 📖 Toute la règle »
      '<details class="ver-plus regle-plus"><summary>📖 Toute la règle</summary><ul class="ver-ul">' +
      "<li>🪨 Rocher, falaise, crevasse : seule la <b>tête</b> cogne. Un choc coûte <b>+1 s</b> au début, jusqu'à <b>+2,5 s</b> à la fin.</li>" +
      "<li>🍽️ Chaque proie et ✨ chaque grain d'Épice remplissent ta jauge d'<b>élan</b> (en haut) : le ver accélère. Une proie ≈ 0,5&nbsp;s gagnée, un grain ≈ 0,2&nbsp;s.</li>" +
      "<li>🔥 <b>3 proies d'affilée</b> sans choc : <b>frénésie</b>, le ver fonce ×1,6 pendant 3&nbsp;s (≈ 1&nbsp;s gagnée).</li>" +
      "<li>🔀 Aux 3 fourches : le <b>🛡️ chemin sûr</b> (vide) ou le <b>✨ chemin d'Épice</b>, étroit : ≈&nbsp;2&nbsp;s gagnées si tu passes sans toucher, une falaise te coûte ≈&nbsp;2&nbsp;s. Plus il y a de ✨ sur le panneau, plus il est difficile.</li>" +
      "<li>🪱 Le <b>ver géant</b> traverse le chemin 4 fois : écarte-toi de sa vague. 🌪️ Dans la tempête, le vent pousse ta tête.</li></ul>" +
      (K.regle && K.regle.length ? "<ul>" + K.regle.map(l => "<li>" + esc2(l) + "</li>").join("") + "</ul>" : "") + "</details>" +
      "<small>" + (rec ? "🏁 Ton record du mois : " + fmt(rec) : "Première course du mois") + (apercu() ? " · aperçu : rien n'est envoyé" : "") + "</small>" +
      '<button type="button" class="ver-go">🪱 Chevaucher le ver</button>');
    J.carte.querySelector(".ver-go").addEventListener("click", () => demarrer());
    if (window.incAccueil) incAccueil(J.carte, 202701, () => { if (JEU === J && J.etat === "intro") dessiner(J); });   // 🌀 la 4e semaine : une faille s'est ouverte (js/42-incursions.js)
    J.carte.querySelectorAll("[data-fant]").forEach(b => b.addEventListener("click", ev => { ev.stopPropagation(); try { stock.set("versus.fantMode", b.dataset.fant); } catch (e) { } J.G = fantomes(); introTexte(); dessiner(J); }));
  }
  /** 👻 le choix des fantômes (comme sur les petits jeux de Noël), seulement s'il y a au moins un fantôme à montrer */
  function choixFant() {
    if (!fantomes(true).length || typeof AV_FANT_MODES === "undefined") return ""; const m = modeFant();
    return '<div class="ver-fant"><b>👻 Fantômes</b><span role="radiogroup" aria-label="Fantômes à afficher">' + AV_FANT_MODES.map(x => '<button type="button" role="radio" aria-checked="' + (x[0] === m) + '" data-fant="' + x[0] + '">' + x[1] + "</button>").join("") + "</span></div>";
  }
  function moisCourant() { const d = new Date(); return d.getFullYear() * 100 + d.getMonth() + 1; }
  function demarrer() {
    const J = JEU; cacher(J);
    J.S = M.nouvelle(); J.accueil = false; J.etat = "jeu"; J.pause = false; J.pauseP = null; J.pauseEnv = null; J.t = 0; J.acc = 0; J.runs = []; J.cur = null; J.nRun = 0; J.envoye = false; J.test = false; J.textes = []; J.bandeau = null; J.etapeApres = null;
    J.secousse = 0; J.bouchee = 0; J.fougue = 0; J.tx = W / 2; J.ty = M.BAS - 40; J.appui = false; J.moisDepart = moisCourant(); J.G = fantomes(); J.geantVu = false; J.frenVue = false; J.fo = P.fourches.map(() => ({ pris: 0, nch: 0, pen: 0, b: 0 }));
    J.trace = []; for (let i = 60; i >= 0; i--) J.trace.push({ x: W / 2, s: (H - M.BAS) - i * 6 - 120 });
    for (const p of J.parts) p.v = 0;
    if (!J.son && !window.VER_SON_OFF && lire("versus.son") !== "0") J.son = sonVer(J.reduit); else if (J.son) J.son.reprise();
    hud(J, true);
    if (!apercu()) { const S = J.S;   // le départ identifié : le serveur note SON heure maintenant (une course sans départ noté ne compte pas)
      S.depart = (async () => { try { const r = typeof posterAdmin === "function" ? await posterAdmin({ action: "ver", op: "debut" }, 15000) : null; return r && r.ok && r.id ? { ok: true, id: r.id } : { ok: false, message: r && r.erreur !== "reseau" && r.message || "" }; } catch (e) { return { ok: false, message: "" }; } })();
      S.depart.then(d => { if (!d.ok && JEU === J && J.S === S && J.etat === "jeu") texte(J, "⚠️ Départ pas noté : course pour du beurre", W / 2, M.teteS(S) + 160, "#FFD9B0", 15, 3); }); }
    lancer(J);
  }
  function pause(J, pourquoi) {
    J.pause = true; J.appui = false; arreter(J); if (J.son) J.son.pause(); J.o.classList.add("en-pause");   // le désert est caché pendant la pause (pas d'avance gratuite)
    const note = apercu() || !J.S || !J.S.depart ? "" : "Ta pause est notée par le serveur : elle ne compte pas dans le temps de ta course (" + Math.round(VER_PAUSE_S / 60) + " min au plus en tout).";
    montrer(J, '<div class="ver-k">⏸️ Pause</div><p>' + (pourquoi || "Shai-Hulud attend sous le sable. Le chrono est arrêté.") + '</p><p><small class="ver-pnote">' + note + '</small></p><button type="button" class="ver-go">▶ Reprendre</button>');
    // ⏸ relecture (15/12/2026) : un micro-gel vite repris n'use pas une des 10 pauses du serveur : la pause n'est envoyée que si l'appli est cachée
    // (tout de suite, en keepalive) ou si elle dure plus de VER_PAUSE_ATTENTE_S s ; avec le pas de jeu où elle a lieu (le serveur le revérifie à l'arrivée)
    const P = J.pauseEnv = { S: J.S, envoyee: false, minut: 0 };
    P.envoyer = cache => { if (P.envoyee || JEU !== J || J.pauseEnv !== P || !J.pause || J.S !== P.S) return; P.envoyee = true; clearTimeout(P.minut); pauseServeur(J, "pause", cache); };
    if (note) { if (document.visibilityState === "hidden") P.envoyer(true); else P.minut = setTimeout(() => P.envoyer(document.visibilityState === "hidden"), VER_PAUSE_ATTENTE_S * 1000); }
    J.carte.querySelector(".ver-go").addEventListener("click", () => { clearTimeout(P.minut); J.pauseEnv = null; cacher(J); J.o.classList.remove("en-pause"); J.pause = false; if (J.son) J.son.reprise(); if (P.envoyee) pauseServeur(J, "reprise"); lancer(J); });
  }
  /** ⏸ 15/12/2026 (Théo) · la pause et la reprise sont notées par le serveur (Ver.js, vsVerPause_ : 10 pauses, 15 min au plus en tout), qui les retire du temps
      réel de la course (avant : plus d'une minute de pause en tout faisait refuser la course), s'il colle à la course rejouée (pas de jeu de chaque pause).
      Dans l'ordre (J.pauseP) ; appli cachée : la pause part en keepalive. Jamais réessayée en silence comme une lecture (lectureApi, 1-base.js).
      Sans réseau, la pause n'est pas notée : on le dit sur la carte (la marge du serveur, 1,3 × la course + 60 s, reste). */
  function pauseServeur(J, op, cache) {
    const S = J.S, pas = S.n, dire = t => { const e = J.carte && J.carte.querySelector(".ver-pnote"); if (e && J.S === S) e.textContent = t; };
    J.pauseP = (J.pauseP || Promise.resolve()).then(() => S.depart).then(async d => {
      if (!d || !d.ok) return;
      const corps = { action: "ver", op, depart: d.id, pas };   // le pas de jeu : la course ne bouge pas pendant la pause (même pas à la reprise)
      if (cache && op === "pause" && typeof fetch === "function" && typeof apiUrl === "function") {
        try { fetch(apiUrl(), { method: "POST", keepalive: true, body: JSON.stringify(Object.assign({ cle: stock.get(CLES.cle) }, corps)) }).catch(() => { }); } catch (e) { /* pas de réseau : pas notée */ }   // sans attendre (une page cachée peut être gelée)
        return; }
      let r = null; for (let n = 0; n < (op === "reprise" ? 3 : 1) && !(r && r.ok); n++) { if (n) await new Promise(x => setTimeout(x, 1500)); try { r = await posterAdmin(corps, 15000); } catch (e) { r = null; } }
      if (op === "pause" && !(r && r.ok)) dire("📶 Pause pas notée par le serveur" + (r && r.message ? " (" + r.message + ")" : " (réseau ?)") + " : une longue pause peut faire refuser la course.");
    }).catch(() => { });
    return J.pauseP;
  }
  /** les gestes, tels que le serveur les rejouera : [n, x, y − HAUT] (le doigt reste n pas de temps au même endroit) */
  function noter(J, tx, ty) { const y = ty - M.HAUT; if (J.cur && J.cur[0] === tx && J.cur[1] === y) J.nRun++; else { if (J.cur) J.runs.push(J.nRun, J.cur[0], J.cur[1]); J.cur = [tx, y]; J.nRun = 1; } }
  function codeGestes(J) { return M.coder(J.cur ? J.runs.concat([J.nRun, J.cur[0], J.cur[1]]) : J.runs); }

  function boucle(now) {
    const J = JEU; if (!J) return; J.raf = 0; const t0 = performance.now();
    if (!J.dernier) J.grace = 6; else if (J.grace > 0) J.grace--;   // 6 images de grâce après un départ ou une reprise (la 1re image prépare les dessins)
    const brut = J.dernier ? (now - J.dernier) / 1000 : 1 / 60, dt = Math.min(IMG_MAX, brut); J.dernier = now; J.t += dt;
    if (J.etat === "jeu") {
      if (J.tourneQ.matches) { J.attente = true; return; }   // paysage sur un téléphone : le jeu attend (rien ne tourne) ; il repart en hauteur (taille)
      if (brut > IMG_MAX && !(J.grace > 0)) { pause(J); return; }   // l'appareil a figé plus de 0,25 s : pause, désert caché (jamais de jeu au ralenti)
      const S = J.S; J.acc += dt; let n = 0;
      // le temps n'est jamais jeté : jusqu'à 0,25 s de pas fixes rattrapés par image, chacun avec le geste du moment (le serveur rejoue les mêmes pas)
      while (J.acc >= PAS && n < PAS_IMG && !S.fin) {
        let tx = J.tx, ty = J.ty; if (J.auto) { const a = J.auto(S); tx = a[0]; ty = a[1]; J.tx = tx; J.ty = ty; }
        noter(J, tx, ty); M.pas(S, tx, ty); J.acc -= PAS; n++; lireEv(J, S);
      }
      if (J.etat === "jeu" && tropLent(J, brut, n * PAS)) { pause(J, LENT_MSG); return; }
      J.qn++; J.qs += dt; if (J.qn >= 60) { if (J.qs / J.qn > 1 / 40 && J.qual > .56) { J.qual = Math.max(.55, J.qual - .15); taille(J); } J.qn = 0; J.qs = 0; }   // définition adaptative
    }
    visuel(J, dt); dessiner(J);
    J.cout = J.cout ? J.cout * .95 + (performance.now() - t0) * .05 : performance.now() - t0;
    if (J.etat === "arrivee" && J.t - J.tFin > 1.3) { ecranFin(J); return; }
    if (J.etat === "jeu" || J.etat === "arrivee") J.raf = requestAnimationFrame(boucle);
  }
  /** la garde : si le jeu avance de moins de 85 % du temps réel pendant 3 s, l'appareil est trop lent (le jeu passerait au ralenti) : pause */
  function tropLent(J, reel, jeu) { J.gR = (J.gR || 0) + reel; J.gJ = (J.gJ || 0) + jeu; if (J.gR < 3) return false; const lent = J.gJ < .85 * J.gR; J.gR = J.gJ = 0; return lent; }
  const QUOI = { roc: "🪨 Rocher", crev: "Crevasse", falaise: "⛰️ Falaise", geant: "🪱 Ver géant" };
  const sec = d => String(Math.round(d) / 10).replace(".", ",");   // dixièmes → « 1,3 »
  /* ---------- 🔀 les fourches (Théo, 08/12/2026 : « chemin d'Épice », difficulté sur le panneau, bilan à l'arrivée) : rien que du dessin et du texte,
     le moteur n'en sait rien. Mesures (pilotes automatiques) : un chemin d'Épice passé proprement ≈ +1,7 / +2,6 / +1,9 s
     (seul ou avec les autres) ; un choc de falaise y coûte sa pénalité + ≈ 0,9 s d'élan perdu. Fourche 2 facile (aucun choc sauf débutant), 1 et 3 dures (3 : vent + vitesse). */
  const FO_DIFF = [2, 1, 3], FO_MOT = ["", "facile", "difficile", "très difficile"], FO_GAIN = [17, 26, 19];   // ✨ par fourche ; gain propre en dixièmes
  const FO_TOT = P.fourches.map(f => P.epice.filter(c => c.risque && c.s >= f.s0 && c.s <= f.s1).length + 3 * P.proies.filter(q => q.type === "moissonneuse" && q.s >= f.s0 && q.s <= f.s1).length);
  const etoiles = i => "✨".repeat(FO_DIFF[i] || 1);
  /** où planter le poteau d'avant la fourche : le plus tôt possible (170 u avant, ≈ 2 s avant l'embranchement), mais jamais sur une crevasse, un rocher ou de l'Épice */
  const FO_POTEAU = P.fourches.map(f => [170, 160, 150, 140, 130, 120, 110, 100].map(d => f.s0 - d).find(z => P.crev.every(c => c.s < z - 75 || c.s > z + 60) &&
    P.rocs.concat(P.epice).every(o => o.s < z - 60 || o.s > z + 55)) || f.s0 - 100);
  /** ce qui arrive dans la zone d'une fourche (s : où) ; dedans : seulement entre ses deux bouts (l'Épice et les moissonneuses du chemin d'Épice) */
  function suiviFourche(J, s, f, dedans) { if (!J.fo) return; const m = dedans ? 0 : 60; const i = P.fourches.findIndex(q => s >= q.s0 - m && s <= q.s1 + m); if (i >= 0) f(J.fo[i]); }
  /** le bilan d'une fourche à l'arrivée : ✨ ≈ +1,8 s ✅ / ✨ ≈ −2,4 s 💥 / 🛡️ chemin sûr */
  function bilanFourche(o, i) {
    if (!o.pris) return "🛡️ chemin sûr" + (o.nch ? " · 💥 " + o.nch + " choc" + (o.nch > 1 ? "s" : "") : "");
    const d = Math.round(FO_GAIN[i] * Math.min(1, o.b / (FO_TOT[i] || 1)) - o.pen - 9 * o.nch), v = (Math.abs(d) / 10).toFixed(1).replace(".", ",");
    return "✨ chemin d'Épice ≈ " + (d >= 0 ? "+" : "−") + v + " s " + (o.nch ? "💥" : "✅");
  }
  function lireEv(J, S) {
    for (const e of S.ev) {
      if (e.k === "go") { texte(J, "Fonce !", W / 2, M.teteS(S) + 110, "#FFF3D6", 28, 1); bandeau(J, 0); }
      else if (e.k === "phase") bandeau(J, e.i);
      else if (e.k === "choc") { suiviFourche(J, e.s, f => { f.nch++; f.pen += e.pen; }); texte(J, QUOI[e.quoi] + " ! +" + sec(e.pen) + " s", e.x, e.s + 40, "#FF6B5E", 18);
        if (!J.reduit) { J.secousse = e.quoi === "geant" ? 1.6 : 1; for (let i = 0; i < 22; i++) part(J, e.x, e.s, (Math.random() - .5) * 260, (Math.random() - .5) * 260, 2 + Math.random() * 3, i % 2 ? "#8A5A3A" : "#F0C68A"); }
        if (J.son) J.son.choc(); vibrer([60, 40, 60]); }
      else if (e.k === "epice") { const c = P.epice[e.i]; if (c.risque) suiviFourche(J, c.s, f => { f.b++; }, true); if (e.risque && !M.fourcheA(c.s)) texte(J, "Épice risquée !", c.x, c.s + 30, "#FFB45C", 15);
        for (let i = 0; i < 8; i++) part(J, c.x, c.s, (Math.random() - .5) * 160, (Math.random() - .5) * 160, 2, "#FFB04A", .7); if (J.son) J.son.epice(); }
      else if (e.k === "avale") { const p = P.proies[e.i]; if (p.type === "moissonneuse") suiviFourche(J, p.s, f => { f.b += 3; }, true); J.bouchee = .45; texte(J, (p.type === "moissonneuse" ? "Moissonneuse avalée !" : "Éclaireur avalé !") + (e.serie && e.serie < 3 ? "  🔥 " + e.serie + "/3" : ""), e.x, e.s + 40, "#FFF3D6", 16);
        const nb = J.reduit ? 6 : 24; for (let i = 0; i < nb; i++) { const a = Math.random() * 6.283, v = 60 + Math.random() * 160; part(J, e.x, e.s, Math.cos(a) * v, Math.sin(a) * v, 2 + Math.random() * 3, i % 3 ? "#F0C68A" : "#9E6B42"); }
        if (!J.reduit) J.secousse = Math.max(J.secousse, .3); if (J.son) J.son.croque(); vibrer(20); }
      else if (e.k === "frenesie") { J.frenVue = true;   // le grand « 🔥 FRÉNÉSIE ×1,6 » reste affiché tant qu'elle dure (dessiner)
        if (J.son) J.son.fren(); vibrer([30, 30, 30, 30, 80]); }
      else if (e.k === "geant") { J.geantVu = true; if (J.bandeau && !J.bandeau.alerte && J.bandeau.i != null) J.etapeApres = J.bandeau.i; J.bandeau = { t: "⚠️ Le ver géant traverse !", s: "Écarte-toi de sa vague", v: 2.2, alerte: true }; if (J.son) J.son.geant(); vibrer([120, 60, 120]); }
      else if (e.k === "racc") { texte(J, "✨ Chemin d'Épice !", S.hx, M.teteS(S) + 60, "#FFE27A", 17, 1.2); if (J.fo) J.fo[e.i].pris = 1; }
      else if (e.k === "fin") finir(J);
    }
    S.ev.length = 0;
  }
  /** le bandeau d'une étape (en haut du désert, 2,4 s) */
  function bandeau(J, i) { if (J.bandeau && J.bandeau.alerte) { J.etapeApres = i; return; } const t = ETAPES[i]; if (t) J.bandeau = { t: t[0], s: t[1], v: 2.4, i }; }
  function vibrer(p) { try { if (window.SONS && SONS.vibrer) SONS.vibrer(p); else if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* sans vibreur */ } }
  function part(J, x, s, vx, vs, r, c, v) { const p = J.parts[J.np]; J.np = (J.np + 1) % J.parts.length; p.x = x; p.s = s; p.vx = vx; p.vs = vs; p.r = r; p.c = c; p.v = v || 1; }
  function texte(J, t, x, s, c, taille, v) { J.textes.push({ t, x: clamp(x, 90, W - 90), s, c, taille: taille || 18, v: v || 1.2, v0: v || 1.2 }); if (J.textes.length > 8) J.textes.shift(); }
  /** tout ce qui n'est que du dessin : la trace du ver, la poussière, les secousses, le grondement */
  function visuel(J, dt) {
    const S = J.S, hs = M.teteS(S);
    J.bouchee = Math.max(0, J.bouchee - dt); J.secousse = Math.max(0, J.secousse - dt * 2.5); if (J.bandeau && (J.bandeau.v -= dt) <= 0) { J.bandeau = null; if (J.etapeApres != null) { const k = J.etapeApres; J.etapeApres = null; bandeau(J, k); } }
    const der = J.trace[J.trace.length - 1];
    if (Math.abs(S.hx - der.x) + Math.abs(hs - der.s) > 4) { J.trace.push({ x: S.hx, s: hs }); if (J.trace.length > 420) J.trace.shift(); }
    J.fougue = J.etat === "jeu" && !J.reduit ? (S.fren > 0 ? 1 : clamp((S.elan - 1.2) / .6, 0, 1) * clamp((S.v - 420) / 120, 0, 1)) : 0;   // frénésie (ou gros élan à pleine vitesse) : le désert gronde, l'écran tremble un peu
    if (J.son) J.son.fort(J.fougue);
    if (!J.reduit && S.v > 30 && J.etat === "jeu") for (let i = 0; i < 2; i++) { const cote = Math.random() < .5 ? -1 : 1; part(J, S.hx + cote * 12 * echelle(S.manges), hs - 6, cote * (30 + Math.random() * 60), -20 - Math.random() * 40, 1.5 + Math.random() * 2.5, Math.random() < .5 ? "#F3D29A" : "#B9824A"); }
    for (const p of J.parts) if (p.v > 0) { p.x += p.vx * dt; p.s += p.vs * dt; p.vx *= .96; p.v -= dt * 1.7; }
    for (const t of J.textes) t.v -= dt; if (J.textes.length && J.textes[0].v <= 0) J.textes = J.textes.filter(t => t.v > 0);
    if ((J.hudT -= dt) <= 0) { J.hudT = .1; hud(J); }
    if ((J.veilleT = (J.veilleT || 0) - dt) <= 0) { J.veilleT = 1; veille(J); }
  }
  const echelle = m => 1 + Math.min(.6, m * .04);              // le ver s'épaissit (la tête qui cogne, elle, ne grossit pas)
  const nSeg = m => Math.min(NSEG_MAX, NSEG0 + m * 4);          // et s'allonge
  let HUD_K = "";
  function hud(J, force) {
    const S = J.S, q = s => J.o.querySelector(s), ch = S.etat === "fin" ? S.chrono : S.nc * PAS + S.pen / 10, fr = S.fren > 0 && !S.fin, k = Math.floor(ch * 10) + "|" + S.manges + "|" + S.epice + "|" + S.chocs + "|" + S.serie + "|" + fr;
    if (k !== HUD_K || force) { HUD_K = k; q(".ver-chr").textContent = "⏱️ " + fmt(Math.floor(ch * 10) / 10, 1); q(".ver-m").textContent = "🍽️ " + S.manges; q(".ver-e").textContent = "✨ " + S.epice; q(".ver-c").textContent = "🪨 " + S.chocs;
      q(".ver-fr").dataset.n = fr ? 3 : S.serie; J.o.classList.toggle("fren", fr); q(".ver-elan em").textContent = fr ? "🔥 ×1,6" : "élan"; }
    q(".ver-prog i").style.width = clamp(M.teteS(S) / L * 100, 0, 100).toFixed(1) + "%";
    q(".ver-elan i").style.width = (fr ? Math.round(S.fren / M.FREN * 100) : Math.round(S.elan / M.ELAN_MAX * 100)) + "%"; J.o.classList.toggle("plein", S.elan >= 1.5);
  }
  function finir(J) {
    const S = J.S; J.etat = "arrivee"; J.tFin = J.t; J.appui = false; if (J.son) J.son.fort(0);
    texte(J, "🏁 " + fmt(S.chrono), W / 2, M.teteS(S) + 90, "#FFF3D6", 30, 1.4); hud(J, true);
    if (J.test) return;
    const ancien = meilleurConnu(); J.ancien = ancien; J.nouveau = !ancien || S.chrono < ancien;   // un chrono moins bon ne remplace jamais le record (même celui d'un autre téléphone)
    if (J.nouveau) { ecrire(cleRecord(), String(S.chrono)); const F = M.coderFantome(S); ecrire(cleFantome(), JSON.stringify({ t: S.chrono, f: F.f, b: F.b })); }
    envoyer(J, S, codeGestes(J));
  }
  function ecranFin(J) {
    const S = J.S, t = S.chrono, rec = J.nouveau ? t : J.ancien, moi = J.G.find(f => f.moi), bat = J.G.filter(f => !f.moi && f.t > t).map(f => f.nom);
    J.etat = "fin";
    const ecart = moi && !J.nouveau && moi.t ? "<span>👻 Ton record gagne de " + String(Math.round((t - moi.t) * 10) / 10).replace(".", ",") + " s.</span>" : "";
    montrer(J, '<div class="ver-k">' + (J.test ? "🏁 Au sietch (essai)" : J.nouveau ? (J.ancien ? "🏆 Nouveau record !" : "🏁 Ton premier chrono") : "🏁 Au sietch !") + '</div><b class="ver-t">' + fmt(t) + "</b>" + ecart +
      (J.nouveau && J.ancien ? "<span>avant : " + fmt(J.ancien) + "</span>" : "") +
      "<span>🍽️ " + S.manges + " proie" + (S.manges > 1 ? "s" : "") + " · 🔥 " + S.frenesies + " frénésie" + (S.frenesies > 1 ? "s" : "") + " · ✨ " + S.epice + " grain" + (S.epice > 1 ? "s" : "") + " d'Épice</span>" +
      "<span>" + (S.chocs ? "🪨 " + S.chocs + " choc" + (S.chocs > 1 ? "s" : "") + " (+" + sec(S.pen) + " s de pénalité)" : "🪨 aucun choc") + "</span>" +
      (J.fo ? '<div class="ver-fo"><b>🔀 Tes fourches</b> <small>(≈ temps gagné ou perdu)</small><ul>' + J.fo.map((o, i) => "<li><span>Fourche " + (i + 1) + "</span> " + bilanFourche(o, i) + "</li>").join("") + "</ul></div>" : "") +
      (bat.length ? "<small>🏜️ Tu passes devant " + bat.map(esc2).join(", ") + "</small>" : "") +
      (J.test || apercu() || typeof htmlProchainMJ !== "function" ? "" : htmlProchainMJ("ver", t, J.ancien)) +   // 🎯 prochain palier (Théo, 12/12/2026 : une phrase plutôt qu'une formule ; js/9-minijeux.js)
      '<div class="ver-baron">' + window.VER_APRES(rec, true) + "</div>" +
      '<small class="ver-env">' + (apercu() ? "Aperçu : cette course n'est envoyée nulle part." : J.envoiTxt || "⏳ Envoi de ta course…") + "</small>" +
      '<span class="ver-bts"><button type="button" class="ver-rejouer">↻ Rejouer</button><button type="button" class="ver-fermer">Fermer</button></span>' +
      (typeof sigLien === "function" && !apercu() ? sigLien("grand · ver", "🪱 Chevaucher le ver (grand jeu)") : ""));   // 🐞 10/12 (Théo) : « Un souci ? », discret, sous le résultat (js/signaler.js), jamais en aperçu admin
    J.carte.classList.add("fin");
    J.carte.querySelector(".ver-rejouer").addEventListener("click", () => { J.carte.classList.remove("fin"); demarrer(); });
    J.carte.querySelector(".ver-fermer").addEventListener("click", () => fermerVer());
  }
  async function envoyer(J, S, gestes) {
    J.envoye = true;
    if (apercu()) return;   // aperçu admin : la course ne part jamais au serveur
    const dire = txt => { if (JEU === J && J.S === S) { J.envoiTxt = txt; const e = J.carte.querySelector(".ver-env"); if (e) e.textContent = txt; } else { try { if (typeof toast === "function") toast("Course précédente : " + txt); } catch (x) { /* hors appli */ } } };
    const d = S.depart ? await S.depart : null;
    if (J.pauseP) await J.pauseP;   // ⏸ la dernière reprise arrive au serveur avant la course
    if (!d || !d.ok) { dire("⚠️ " + (d && d.message ? d.message + " Elle ne compte pas." : "Le départ de cette course n'a pas été noté (pas de réseau) : elle ne compte pas. Rejoue avec du réseau.")); return; }
    let r = null;
    try { r = typeof posterAdmin === "function" ? await posterAdmin({ action: "ver", op: "coup", temps: S.chrono, gestes, depart: d.id, mois: J.moisDepart, app: typeof appareilJeu === "function" ? appareilJeu() : "" }, 20000) : null; } catch (e) { r = null; }
    if (r && r.ok) {
      if (Array.isArray(r.coups)) { SRV = r; SRV_T = Date.now(); }
      dire("✅ " + (r.message || "Course enregistrée."));   // les essais ✋ sont dans le bloc du Baron (une seule fois)
      if (JEU === J && J.S === S) { const b = J.carte.querySelector(".ver-baron"); if (b) b.innerHTML = window.VER_APRES(meilleurConnu() || S.chrono, true); }
      FANT_T = 0; poserEntreeVer(); try { if (typeof chargerMJ === "function") chargerMJ(true); } catch (x) { /* plus tard */ }
    } else dire("⚠️ " + (r && r.erreur === "reseau" ? "Pas de réseau : cette course n'est pas partie. Rejoue quand le réseau revient." : (r && r.message) || "Le serveur n'a pas reçu cette course : rejoue."));
  }
  function fermerVer() {
    const J = JEU; if (!J) { window.__VER_SANS_ENVOI = false; return; }
    if (J.etat === "jeu" && J.S && J.S.etat === "course") { try { if (typeof toast === "function") toast("🪱 Course abandonnée : seul un chrono au sietch compte"); } catch (e) { /* hors appli */ } }
    arreter(J); removeEventListener("resize", J.taille); removeEventListener("pointerup", J.haut); removeEventListener("pointercancel", J.haut);
    document.removeEventListener("keydown", J.clavier); document.removeEventListener("visibilitychange", J.visib);
    if (J.son) J.son.fin(); J.o.remove(); document.body.classList.remove("ver-ouvert"); JEU = null; J.sp = {};
    if (J.gpPause) { try { if (enPauseGP()) basculerPauseGP(false); } catch (e) { /* */ } }
    try { scrollTo(0, J.scrollY || 0); } catch (e) { /* */ }   // l'appli revient où on l'avait laissée
    window.__VER_SANS_ENVOI = false; poserEntreeVer();
  }

  /* ---------- le dessin d'une image (monde de 390 × 640 unités ; y écran = H − (avancée − dist)) ---------- */
  function dessiner(J) {
    const g = J.g, S = J.S, k = J.k, Y = s => H - (s - S.dist);
    let ox = 0, oy = 0;
    if (!J.reduit && J.etat === "jeu") { const q = J.fougue * 1.6 + J.secousse * 4; if (q > .05) { ox = (Math.random() - .5) * q; oy = (Math.random() - .5) * q; } }
    g.setTransform(k, 0, 0, k, ox * k, oy * k);
    const tu = sprite(J, "sable", tuileSable);
    for (let yb = H + (S.dist % TH) + 8; yb > -8; yb -= TH) g.drawImage(tu, 0, yb - TH, W, TH + 1);
    if (ox || oy) { g.fillStyle = "#DDAE6E"; g.fillRect(-8, -8, W + 16, 8); g.fillRect(-8, H, W + 16, 8); g.fillRect(-8, 0, 8, H); g.fillRect(W, 0, 8, H); }
    { const I = window.incursionDe && incursionDe(202701); if (I) I.dessiner(g, J, S.dist, Y); }   // 🌀 la 4e semaine : le décor de l'incursion (js/incursions/, décor seulement)
    const hs = M.teteS(S), bas = S.dist - 40, haut = S.dist + H + 40;
    if (!J.accueil || S.dist > 0) falaises(g, Y, bas, haut);
    // la trace : bourrelets clairs + sillon sombre, plus large quand le ver a grossi
    if (J.trace.length > 2) {
      g.lineCap = g.lineJoin = "round"; const e = echelle(S.manges);
      g.beginPath(); let premier = true;
      for (let i = 0; i < J.trace.length; i++) { const p = J.trace[i], y = Y(p.s); if (y > H + 40 && i < J.trace.length - 1 && Y(J.trace[i + 1].s) > H + 40) continue; if (premier) { g.moveTo(p.x, y); premier = false; } else g.lineTo(p.x, y); }
      g.strokeStyle = "rgba(255,236,200,.42)"; g.lineWidth = 34 * e; g.stroke();
      g.strokeStyle = "rgba(125,78,40,.28)"; g.lineWidth = 18 * e; g.stroke();
    }
    for (const c of P.crev) { if (c.s < bas) continue; if (c.s > haut) break; crevasse(g, c, Y(c.s)); }
    // le chemin du ver géant : la rangée qu'il va traverser (pointillés et ⚠️ du côté d'où il vient), puis le sable retourné derrière sa vague
    for (const gg of P.geants) { const y = Y(gg.s); if (y < -60 || y > H + 60) continue; const gx = M.geantX(gg, S.dist), x0 = gg.dir > 0 ? -10 : W + 10, pas_ = gg.dir > 0 ? gx < -50 : gx > W + 50;
      if (pas_) { g.strokeStyle = "rgba(150,40,30,.55)"; g.lineWidth = 3; g.setLineDash([10, 9]); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); g.setLineDash([]);
        g.font = "800 22px Nunito, system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#FFF"; g.fillText("⚠️", gg.dir > 0 ? 18 : W - 18, y - 20); }
      else { const xa = Math.min(x0, gx), xb = Math.max(x0, gx); g.fillStyle = "rgba(150,95,55,.3)"; g.fillRect(xa, y - 18, xb - xa, 36); g.fillStyle = "rgba(255,232,190,.35)"; g.fillRect(xa, y - 22, xb - xa, 4); g.fillRect(xa, y + 18, xb - xa, 4); } }
    const ya = Y(L); if (ya > -80 && ya < H + 80) arrivee(g, ya);
    for (let i = 0; i < P.epice.length; i++) { const c = P.epice[i]; if (c.s < bas) continue; if (c.s > haut) break; if (S.ep[i]) continue;
      const y = Y(c.s), sp = sprite(J, c.risque ? "epiceR" : "epice", kk => spriteEpice(kk, c.risque)), pu = 1 + Math.sin(J.t * 4 + c.ph) * .08, z = 44 * pu;
      g.drawImage(sp, c.x - z / 2, y - z / 2, z, z);
      if (!J.reduit) { const a = Math.max(0, Math.sin(J.t * 6 + c.ph * 3)); if (a > .3) { const q = GRAINS[(Math.floor(J.t * 2 + c.ph) % GRAINS.length + GRAINS.length) % GRAINS.length], sx = c.x + q[0], sy = y + q[1] - 1, zz = 1.5 + 2.5 * a;
        g.fillStyle = "rgba(255,246,200," + a.toFixed(2) + ")"; g.beginPath(); g.moveTo(sx, sy - zz); g.lineTo(sx + .8, sy - .8); g.lineTo(sx + zz, sy); g.lineTo(sx + .8, sy + .8); g.lineTo(sx, sy + zz); g.lineTo(sx - .8, sy + .8); g.lineTo(sx - zz, sy); g.lineTo(sx - .8, sy - .8); g.closePath(); g.fill(); } } }
    for (let i = 0; i < P.deco.length; i++) { const o = P.deco[i]; if (o.s < bas) continue; if (o.s > haut) break; poserRocher(g, J, o, Y(o.s), false, true); }   // les rochers des falaises (12 formes recopiées)
    for (let i = 0; i < P.rocs.length; i++) { const o = P.rocs[i]; if (o.s < bas) continue; if (o.s > haut) break; poserRocher(g, J, o, Y(o.s), !!S.rt[i], false); }
    J.poteauY = null;
    P.fourches.forEach((f, i) => {   // 🔀 la fourche : un poteau ≈ 2 s avant (sur le chemin commun : les deux flèches) ; planté là où il n'y a ni rocher, ni Épice, ni crevasse (FO_POTEAU)
      const za = FO_POTEAU[i], ya = Y(za);
      if (ya > -70 && ya < H + 70) { J.poteauY = ya; const c = M.passageA(P.pass, za).c, g1 = f.cote > 0;   // cote > 0 : le chemin sûr part à gauche
        poteau(g, c, ya, (g1 ? "◀ " : "") + "🛡️ chemin sûr" + (g1 ? "" : " ▶"), (g1 ? "" : "◀ ") + etoiles(i) + " chemin d'Épice" + (g1 ? " ▶" : ""), FO_MOT[FO_DIFF[i]], "Fourche " + (i + 1)); }
    });
    P.fourches.forEach((f, i) => {   // à l'embranchement : un panneau sur chaque chemin (par-dessus les rochers du bord des falaises, qui ne sont qu'un décor)
      const z = f.s0 + 400, y = Y(z); if (y < -40 || y > H + 40) return; const p = M.passageA(P.pass, z), q = M.passageA(f.pts, z);
      panneau(g, p.c, y, "🛡️ chemin sûr", "#2E5A3A"); panneau(g, q.c, y, etoiles(i) + " chemin d'Épice", "#8A3A12"); });
    for (let i = 0; i < P.proies.length; i++) { const p = P.proies[i]; if (p.s < bas) continue; if (p.s > haut) break; if (S.pm[i]) continue; proie(g, J, p, M.proieX(p, S.dist), Y(p.s), S.dist); }
    for (const gg of P.geants) { const y = Y(gg.s), gx = M.geantX(gg, S.dist); if (y < -60 || y > H + 60 || gx < -80 || gx > W + 80) continue;   // la vague du ver géant
      const sp = sprite(J, "geant", spriteGeant), b = J.reduit ? 0 : Math.sin(J.t * 9) * 2; g.save(); g.translate(gx, y + b); if (gg.dir < 0) g.scale(-1, 1); g.drawImage(sp, -70, -55, 140, 110); g.restore(); }
    { const e = echelle(S.manges), r = R_TETE * e * 1.15; J.etiquettes = [{ x0: S.hx - r, x1: S.hx + r, y0: Y(hs) - r, y1: Y(hs) + r, tete: true }]; }   // la tête du joueur : jamais d'étiquette dessus
    if (!J.accueil) for (const F of J.G) dessinerFantome(g, J, F, Y);
    if (S.fren > 0 && !S.fin) { const z = 120 * echelle(S.manges) * (1 + (J.reduit ? 0 : Math.sin(J.t * 14) * .08)); g.drawImage(sprite(J, "halo", spriteHalo), S.hx - z / 2, Y(hs) - z / 2, z, z); }   // la frénésie : le halo sous la tête
    ver(g, J, hs, Y);
    for (const p of J.parts) { if (p.v <= 0) continue; g.globalAlpha = clamp(p.v, 0, 1); g.fillStyle = p.c; g.fillRect(p.x - p.r, Y(p.s) - p.r, p.r * 2, p.r * 2); }
    g.globalAlpha = 1;
    if (S.fren > 0 && !S.fin && !J.reduit) { g.strokeStyle = "rgba(255,200,120,.55)"; g.lineWidth = 2; g.beginPath();   // la frénésie : des traits de vitesse
      for (let i = 0; i < 14; i++) { const x = (i * 53 + 17) % W, y = (J.t * 1100 + i * 97) % (H + 120) - 60; g.moveTo(x, y); g.lineTo(x, y + 70); } g.stroke(); }
    tempete(g, J, hs);
    horizon(g, J);
    g.textAlign = "center"; g.textBaseline = "middle";
    for (const t of J.textes) { g.globalAlpha = clamp(t.v * 1.5, 0, 1); g.font = "800 " + t.taille + "px Nunito, system-ui, sans-serif"; const y = Y(t.s) - (t.v0 - t.v) * 30;
      if (t.w === undefined) t.w = g.measureText(t.t).width;   // mesuré une fois : le texte reste entier dans l'écran, même au bord
      const x = clamp(t.x, t.w / 2 + 8, W - t.w / 2 - 8);
      g.lineWidth = 4; g.strokeStyle = "rgba(40,25,30,.75)"; g.strokeText(t.t, x, y); g.fillStyle = t.c; g.fillText(t.t, x, y); }
    g.globalAlpha = 1;
    if (S.fren > 0 && !S.fin) { const z = J.reduit ? 26 : 26 + Math.sin(J.t * 10) * 2; g.globalAlpha = clamp(S.fren / 40, 0, 1); g.font = "900 " + z.toFixed(1) + "px Nunito, system-ui, sans-serif"; g.lineWidth = 5; g.strokeStyle = "rgba(60,15,5,.8)";
      const yf = J.poteauY !== null && J.poteauY < 270 ? H * .55 : H * .3;   // jamais sur le poteau d'une fourche
      g.strokeText("🔥 FRÉNÉSIE ×1,6", W / 2, yf); g.fillStyle = "#FFB02E"; g.fillText("🔥 FRÉNÉSIE ×1,6", W / 2, yf); g.globalAlpha = 1; }
    if (J.bandeau) { const B = J.bandeau; g.globalAlpha = clamp(B.v * 2, 0, 1); g.fillStyle = "rgba(30,18,28,.55)"; g.strokeStyle = B.alerte ? "#FF6B5E" : "rgba(255,210,150,.6)"; g.lineWidth = 2;
      g.beginPath(); g.roundRect ? g.roundRect(W / 2 - 150, 98, 300, 58, 14) : g.rect(W / 2 - 150, 98, 300, 58); g.fill(); g.stroke();
      g.font = "900 20px Nunito, system-ui, sans-serif"; g.fillStyle = B.alerte ? "#FFD2B0" : "#F4C15D"; g.fillText(B.t, W / 2, 117); g.font = "700 14px Nunito, system-ui, sans-serif"; g.fillStyle = "#FBEFE0"; g.fillText(B.s, W / 2, 140); g.globalAlpha = 1; }
    if (S.etat === "depart" && !J.accueil) { const n = 3 - Math.floor(S.n * PAS / .8); if (n > 0) { g.font = "900 64px Nunito, system-ui, sans-serif"; g.lineWidth = 6; g.strokeStyle = "rgba(40,25,30,.7)"; g.strokeText(n, W / 2, H * .38); g.fillStyle = "#FFF3D6"; g.fillText(n, W / 2, H * .38);
      g.font = "800 16px Nunito, system-ui, sans-serif"; g.lineWidth = 4; const aide = document.documentElement.classList.contains("ordi") ? "Bouge la souris pour guider le ver" : "Glisse le doigt pour guider le ver";   // 💻 (10/12/2026) sur ordinateur, la souris suffit (sans clic)
      g.strokeText(aide, W / 2, H * .38 + 52); g.fillText(aide, W / 2, H * .38 + 52); } }
  }
  /** les falaises (le canyon, les fourches) : à gauche, à droite et l'île entre les deux routes ; deux ou trois formes pleines par image, bord clair et ombre */
  function falaises(g, Y, bas, haut) {
    for (const m of P.murs) {
      if (m.s1 < bas || m.s0 > haut) continue;
      const z0 = Math.max(m.s0, bas), z1 = Math.min(m.s1, haut), n = Math.max(2, Math.ceil((z1 - z0) / 14)), G = [], D = [], I = [];
      for (let i = 0; i <= n; i++) { const z = z0 + (z1 - z0) * i / n, iv = M.couloirs(P.pass, P.fourches, z), y = Y(z); if (iv.length > 1 && iv[1][0] < iv[0][0]) iv.reverse();
        G.push(iv[0][0], y); D.push(iv.length > 1 ? Math.max(iv[0][1], iv[1][1]) : iv[0][1], y); I.push(iv.length > 1 && iv[1][0] > iv[0][1] ? [iv[0][1], iv[1][0], y] : null); }
      const bords = [];
      g.fillStyle = "#8E5536";
      g.beginPath(); g.moveTo(-10, G[1]); for (let i = 0; i < G.length; i += 2) g.lineTo(G[i], G[i + 1]); g.lineTo(-10, G[G.length - 1]); g.closePath(); g.fill(); bords.push(G);
      g.beginPath(); g.moveTo(W + 10, D[1]); for (let i = 0; i < D.length; i += 2) g.lineTo(D[i], D[i + 1]); g.lineTo(W + 10, D[D.length - 1]); g.closePath(); g.fill(); bords.push(D);
      for (let i = 0; i <= n; ) { if (!I[i]) { i++; continue; } let j = i; while (j + 1 <= n && I[j + 1]) j++;
        const a = [], b = []; g.beginPath(); for (let q = i; q <= j; q++) { g.lineTo(I[q][0], I[q][2]); a.push(I[q][0], I[q][2]); } for (let q = j; q >= i; q--) { g.lineTo(I[q][1], I[q][2]); b.push(I[q][1], I[q][2]); } g.closePath(); g.fill();
        bords.push(a, b); i = j + 1; }
      for (const [lw, c] of [[7, "rgba(60,30,18,.3)"], [2, "rgba(255,214,160,.65)"]]) { g.lineWidth = lw; g.strokeStyle = c; g.beginPath();
        for (const B of bords) for (let i = 0; i < B.length; i += 2) i ? g.lineTo(B[i], B[i + 1]) : g.moveTo(B[i], B[i + 1]); g.stroke(); }
    }
  }
  /** le poteau d'avant la fourche : « Fourche N », puis deux planches (chemin sûr en vert, chemin d'Épice en roux avec sa difficulté) */
  function poteau(g, x, y, a, b, mot, titre) {
    g.textAlign = "center"; g.textBaseline = "middle"; g.font = "800 13px Nunito, system-ui, sans-serif";
    const wa = g.measureText(a).width + 18, wb = g.measureText(b).width + 18, w = Math.max(wa, wb), xc = clamp(x, w / 2 + 6, W - w / 2 - 6);
    g.fillStyle = "#5A3A24"; g.fillRect(xc - 3, y - 34, 6, 74);   // le poteau
    g.font = "900 12px Nunito, system-ui, sans-serif"; g.lineWidth = 4; g.strokeStyle = "rgba(40,25,30,.8)"; g.strokeText("🔀 " + titre, xc, y - 40); g.fillStyle = "#FFF3D6"; g.fillText("🔀 " + titre, xc, y - 40);
    panneau(g, xc, y - 14, a, "#2E5A3A", w);
    panneau(g, xc, y + 14, b, "#8A3A12", w);
    g.font = "800 11.5px Nunito, system-ui, sans-serif"; g.lineWidth = 4; g.strokeStyle = "rgba(40,25,30,.8)"; g.strokeText(mot, xc, y + 36); g.fillStyle = "#FFD9A0"; g.fillText(mot, xc, y + 36);
  }
  function panneau(g, x, y, t, fond, w0) {
    g.font = "800 13px Nunito, system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; const w = w0 || g.measureText(t).width + 16; x = clamp(x, w / 2 + 4, W - w / 2 - 4);   // toujours entier dans l'écran
    g.fillStyle = fond; g.strokeStyle = "rgba(255,240,210,.8)"; g.lineWidth = 1.5; g.beginPath(); g.roundRect ? g.roundRect(x - w / 2, y - 12, w, 24, 8) : g.rect(x - w / 2, y - 12, w, 24); g.fill(); g.stroke();
    g.fillStyle = "#FFF6E6"; g.fillText(t, x, y + 1);
  }
  /** la tempête : le sable en suspension et les rafales (dans le sens du vent), une flèche 💨 qui dit d'où il pousse */
  function tempete(g, J, hs) {
    const s0 = M.PHASES[4].s, a = clamp((hs - s0 + 400) / 800, 0, 1); if (a <= 0) return;
    const v = J.S.vent || 0;
    g.fillStyle = "rgba(214,160,100," + (.14 * a + .1 * a * Math.min(1, Math.abs(v) / 300)).toFixed(3) + ")"; g.fillRect(-8, -8, W + 16, H + 16);
    if (!J.reduit) { g.strokeStyle = "rgba(255,236,200," + (.45 * a).toFixed(2) + ")"; g.lineWidth = 1.6; g.beginPath(); const lg = 18 + Math.abs(v) / 5, sens = v < 0 ? -1 : 1;
      for (let i = 0; i < 18; i++) { let x = ((i * 71 + J.t * (40 + v * 1.6)) % (W + 120) + W + 120) % (W + 120) - 60; const y = (i * 37 + (i % 3) * 120) % H; g.moveTo(x, y); g.lineTo(x + sens * lg, y + 3); } g.stroke(); }
    if (Math.abs(v) > 40 && J.etat === "jeu") { const n = Math.abs(v) > 200 ? 3 : Math.abs(v) > 110 ? 2 : 1, fl = (v > 0 ? "→" : "←").repeat(n);
      g.font = "900 18px Nunito, system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 4; g.strokeStyle = "rgba(40,25,30,.7)";
      const t = v > 0 ? "💨 " + fl : fl + " 💨"; g.strokeText(t, W / 2, 72); g.fillStyle = "#FFF3D6"; g.fillText(t, W / 2, 72); }
  }
  /** l'horizon au crépuscule : la brume rose et deux lignes de dunes lointaines (seulement en haut, translucides : on voit toujours à travers) */
  function horizon(g, J) {
    if (!J.hz) { J.hz = g.createLinearGradient(0, 0, 0, 110); J.hz.addColorStop(0, "rgba(214,120,90,.55)"); J.hz.addColorStop(1, "rgba(214,120,90,0)"); }
    g.fillStyle = J.hz; g.fillRect(-8, -8, W + 16, 118);
    const px = (J.S.hx - W / 2) * -.08, d = J.S.dist * .02;
    for (const [y, a, col] of [[22, 30, "rgba(150,80,70,.28)"], [34, 22, "rgba(190,110,80,.22)"]]) {
      g.fillStyle = col; g.beginPath(); g.moveTo(-8, -8);
      for (let x = -8; x <= W + 8; x += 13) g.lineTo(x, y + Math.sin((x + px * (a / 20)) / a + d * (a / 30)) * 8 + Math.sin((x + px) / (a * 2.7)) * 6);
      g.lineTo(W + 8, -8); g.fill();
    }
  }
  function crevasse(g, c, y) {
    const r = M.alea(c.gr + 1);
    g.fillStyle = "rgba(255,235,200,.4)"; g.fillRect(c.x0, y - c.h / 2 - 4, c.x1 - c.x0, 4);
    g.fillStyle = "#3A2220"; g.beginPath(); g.moveTo(c.x0, y - c.h / 2);
    for (let x = c.x0; x <= c.x1; x += 14) g.lineTo(x, y - c.h / 2 + r() * 6);
    g.lineTo(c.x1, y); g.lineTo(c.x1, y + c.h / 2);
    for (let x = c.x1; x >= c.x0; x -= 14) g.lineTo(x, y + c.h / 2 - r() * 6);
    g.closePath(); g.fill();
    g.fillStyle = "#120A0C"; g.fillRect(c.x0, y - 3, c.x1 - c.x0, 6);
  }
  /** les proies Harkonnen vues du dessus : l'éclaireur (petit, rapide) et la moissonneuse (grosse, lente, qui crache sa fumée) */
  function proie(g, J, p, x, y, dist) {
    const dir = M.proieX(p, dist + 2) >= x ? 1 : -1;   // elle regarde là où elle roule
    g.save(); g.translate(x, y); g.scale(dir, 1);
    if (p.type === "moissonneuse") {
      g.fillStyle = "rgba(90,55,30,.3)"; g.fillRect(-22, -12, 50, 32);
      g.fillStyle = "#3B3A40"; g.fillRect(-26, -17, 52, 7); g.fillRect(-26, 10, 52, 7);
      g.fillStyle = "#6C6A73"; g.fillRect(-22, -11, 44, 22);
      g.fillStyle = "#8E1B1B"; g.fillRect(-22, -3, 44, 6);
      g.fillStyle = "#2A292E"; g.fillRect(12, -8, 9, 16);
      const b = Math.sin(J.t * 6 + p.ph); g.fillStyle = "rgba(255,150,60,.35)"; g.beginPath(); g.arc(-30 - b * 3, 0, 8 + b * 2, 0, 6.283); g.arc(-40, 3, 6, 0, 6.283); g.fill();
    } else {
      g.fillStyle = "rgba(90,55,30,.3)"; g.fillRect(-10, -5, 24, 14);
      g.fillStyle = "#4A4950"; g.beginPath(); g.moveTo(14, 0); g.lineTo(-10, -8); g.lineTo(-10, 8); g.closePath(); g.fill();
      g.fillStyle = "#B3261E"; g.fillRect(-6, -2, 12, 4);
      g.fillStyle = "rgba(240,200,140,.6)"; g.beginPath(); g.arc(-15, -4, 4, 0, 6.283); g.arc(-17, 4, 4, 0, 6.283); g.fill();
    }
    g.restore();
  }
  function arrivee(g, y) {
    for (let x = 0; x < W; x += 20) { g.fillStyle = (x / 20) % 2 ? "#3A2626" : "#FFF3D6"; g.fillRect(x, y - 3, 20, 6); }
    for (const x of [18, W - 18]) { g.fillStyle = "rgba(110,65,35,.3)"; g.fillRect(x - 12, y - 6, 30, 30); g.fillStyle = "#8C6A58"; g.fillRect(x - 15, y - 15, 30, 30); g.fillStyle = "#B89482"; g.fillRect(x - 15, y - 15, 30, 8); }
    g.font = "800 14px Nunito, system-ui, sans-serif"; g.textAlign = "center"; g.fillStyle = "#3A2626"; g.fillText("LE SIETCH", W / 2, y - 14);
  }
  /** pose des anneaux tous les PAS_SEG le long d'un chemin (du plus récent au plus ancien) */
  function anneaux(chemin, x0, s0, n) {
    const pts = [{ x: x0, s: s0 }]; let i = chemin.length - 1, prev = pts[0], reste = 0;
    while (pts.length < n && i >= 0) {
      const p = chemin[i], d = Math.hypot(p.x - prev.x, p.s - prev.s);
      if (d > 0 && reste + d >= PAS_SEG) { const t = (PAS_SEG - reste) / d; prev = { x: prev.x + (p.x - prev.x) * t, s: prev.s + (p.s - prev.s) * t }; pts.push(prev); reste = 0; }
      else { reste += d; prev = p; i--; }
    }
    return pts;
  }
  /** le ver : des anneaux le long de la trace ; il s'allonge et s'épaissit à chaque proie ; la gueule s'ouvre pour mordre */
  function ver(g, J, hs, Y) {
    const S = J.S, n = nSeg(S.manges), e = echelle(S.manges), pts = anneaux(J.trace, S.hx, hs, n), N = pts.length, pos = new Array(N);
    for (let j = 0; j < N; j++) { const p = pts[j], q = pts[Math.min(j + 1, N - 1)], a = pts[Math.max(j - 1, 0)], dx = a.x - q.x, ds = a.s - q.s, nn = Math.hypot(dx, ds) || 1, o = Math.sin(J.t * 7 - j * .55) * 3.5 * Math.min(1, j / 4);
      pos[j] = { x: p.x + (ds / nn) * o, y: Y(p.s) + (dx / nn) * o, r: R_TETE * e * (1 - .55 * Math.pow(j / n, 1.3)) * (j === 0 ? 1.12 : 1) }; }
    const cli = S.inv > 0 && Math.floor(J.t * 12) % 2 === 0;
    g.fillStyle = "rgba(100,60,30,.25)"; g.beginPath(); for (const p of pos) { if (p.y > H + 40) continue; g.moveTo(p.x + 5 + p.r, p.y + 6); g.arc(p.x + 5, p.y + 6, p.r, 0, 6.283); } g.fill();
    g.globalAlpha = cli ? .45 : 1;
    for (let j = N - 1; j >= 0; j--) { const p = pos[j]; if (p.y > H + 40) continue;
      g.fillStyle = j % 2 ? "#8F5A40" : "#A86E4E"; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.283); g.fill();
      g.fillStyle = "rgba(255,215,175,.28)"; g.beginPath(); g.arc(p.x - p.r * .25, p.y - p.r * .3, p.r * .55, 0, 6.283); g.fill(); }
    const b = J.bouchee > 0 ? Math.sin((1 - J.bouchee / .45) * Math.PI) : 0;
    tete(g, J, pos[0], 6 + 4 * Math.min(1, S.elan) + (S.fren > 0 ? 4 : 0) + 9 * b, Math.min(e, 1.3), b);
    g.globalAlpha = 1;
  }
  function tete(g, J, h, gueule, k, b) {
    const S = J.S, ang = Math.atan2(-(S.v || 1), S.vx * .8);
    g.save(); g.translate(h.x, h.y); g.rotate(ang + Math.PI / 2); g.scale(k, k);
    g.fillStyle = "#6E3E2E"; g.beginPath(); g.arc(0, -4, gueule + 3, 0, 6.283); g.fill();
    g.fillStyle = "#2A1214"; g.beginPath(); g.arc(0, -4, gueule, 0, 6.283); g.fill();
    g.fillStyle = "#F7E6CC"; const nd = 9 + Math.round(b * 4);
    for (let i = 0; i < nd; i++) { const a = i / nd * 6.283 + J.t; g.beginPath(); g.moveTo(Math.cos(a) * gueule, -4 + Math.sin(a) * gueule); g.lineTo(Math.cos(a + .2) * (gueule - 3 - b * 2), -4 + Math.sin(a + .2) * (gueule - 3 - b * 2)); g.lineTo(Math.cos(a + .35) * gueule, -4 + Math.sin(a + .35) * gueule); g.fill(); }
    g.restore();
  }
  /** un fantôme : un ver argenté qui refait une course (un point toutes les 0,2 s) ; il grossit à chacune de ses bouchées ; son prénom au-dessus */
  function dessinerFantome(g, J, F, Y) {
    const p = F.p, nb = p.length / 2, u = J.S.etat === "depart" ? 0 : J.S.nc * PAS / ECH_T, i = Math.min(nb - 1, Math.floor(u)), fr = Math.min(1, u - i), j = Math.min(nb - 1, i + 1);
    const x = p[2 * i] + (p[2 * j] - p[2 * i]) * fr, s = p[2 * i + 1] + (p[2 * j + 1] - p[2 * i + 1]) * fr, y = Y(s);
    if (y < -60 || y > H + 300) return;
    let m = 0; while (m < F.b.length && F.b[m] <= u) m++;   // ses bouchées jusqu'ici : il grossit aussi
    const e = echelle(m), lg = Math.min(NSEG_MAX, NSEG0 + m * 4) * PAS_SEG * .8;
    g.beginPath(); g.moveTo(x, y); let acc = 0, px = x, ps = s;
    for (let k = i; k >= 0 && acc < lg; k--) { const qx = p[2 * k], qs = p[2 * k + 1]; acc += Math.abs(qx - px) + Math.abs(qs - ps); px = qx; ps = qs; g.lineTo(qx, Y(qs)); }
    g.lineCap = g.lineJoin = "round"; g.globalAlpha = .4;
    g.strokeStyle = "#9FB0C8"; g.lineWidth = R_TETE * 1.6 * e + 3; g.stroke();
    g.strokeStyle = "#E8EEF8"; g.lineWidth = R_TETE * 1.6 * e; g.stroke();
    g.beginPath(); g.arc(x, y, R_TETE * e, 0, 6.283); g.fillStyle = "#F4F7FC"; g.fill(); g.lineWidth = 1.5; g.strokeStyle = "#9FB0C8"; g.stroke();
    g.globalAlpha = .9; g.font = "800 12px Nunito, system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    const lw = g.measureText(F.lab).width + 6; let ly = y - R_TETE * e - 12;
    const touche = q => J.etiquettes.some(o => x - lw / 2 < o.x1 && x + lw / 2 > o.x0 && ly - 8 < o.y1 && ly + 8 > o.y0);
    for (let k = 0; k < 12 && touche(); k++) ly -= 17;   // elle touche une autre étiquette ou la tête : on la monte d'un cran
    J.etiquettes.push({ x0: x - lw / 2, x1: x + lw / 2, y0: ly - 8, y1: ly + 8, lab: F.lab });
    g.lineWidth = 3; g.strokeStyle = "rgba(40,30,45,.7)"; g.strokeText(F.lab, x, ly); g.fillStyle = "#FFFFFF"; g.fillText(F.lab, x, ly);
    g.globalAlpha = 1;
  }

  function styleVer() {
    if (document.getElementById("ver-style")) return;
    const s = document.createElement("style"); s.id = "ver-style";
    s.textContent = ".ver-ov{position:fixed;inset:0;z-index:9000;background:radial-gradient(ellipse at 50% 30%,#3A2530,#1E1424 70%);touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden;color:#FBEFE0;font:500 15px/1.4 Nunito,system-ui,sans-serif}" +
      "body.ver-ouvert>*:not(.ver-ov){display:none!important}" +   // l'appli en veille pendant la course : retirée de l'affichage (cachée seulement, elle coûtait encore ~20 images/s sur un téléphone moyen)
      
      ".ver-hud{position:absolute;top:calc(env(safe-area-inset-top,0px) + 8px);left:10px;right:10px;display:flex;align-items:center;gap:5px;pointer-events:none;font:800 13.5px/1 Nunito,system-ui,sans-serif;z-index:3}" +
      ".ver-hud span{background:rgba(30,20,36,.78);border:1px solid rgba(255,255,255,.14);padding:7px 8px;border-radius:999px;font-variant-numeric:tabular-nums;white-space:nowrap}.ver-hud .ver-chr{min-width:5.6em;text-align:center}" +
      ".ver-x{pointer-events:auto;margin-left:auto;flex:none;width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,.4);background:rgba(20,12,20,.6);color:#fff;font-size:16px;cursor:pointer}" +
      ".ver-barres{position:absolute;top:calc(env(safe-area-inset-top,0px) + 54px);left:12px;right:12px;display:flex;align-items:center;gap:10px;pointer-events:none;z-index:3;font:800 12px/1 Nunito,system-ui,sans-serif}" +
      ".ver-prog{flex:1;height:6px;border-radius:3px;background:rgba(255,255,255,.16);overflow:hidden}.ver-prog i{display:block;height:100%;width:0;background:linear-gradient(90deg,#FFB45A,#FFE6A6)}.ver-drapeau{font-size:14px;margin-left:-6px}" +
      ".ver-ov.en-pause .ver-cadre::after{content:\"\";position:absolute;inset:0;background:#1E1424}" +
      ".ver-elan{display:flex;align-items:center;gap:6px;background:rgba(30,20,36,.78);padding:5px 9px;border-radius:999px}.ver-elan b{display:block;width:74px;height:8px;border-radius:4px;background:rgba(255,255,255,.15);overflow:hidden}" +
      ".ver-elan b i{display:block;height:100%;width:0;background:linear-gradient(90deg,#B8481A,#E07A2A 60%,#FFC86A)}.ver-ov.plein .ver-elan{box-shadow:0 0 0 2px #FFC86A}.ver-elan em{font-style:normal;white-space:nowrap}" +
      ".ver-prog{position:relative}.ver-prog u{position:absolute;top:0;bottom:0;width:2px;margin-left:-1px;background:rgba(30,20,36,.75);text-decoration:none}" +
      ".ver-fr{display:flex;align-items:center;gap:3px;background:rgba(30,20,36,.78);padding:4px 7px;border-radius:999px;font-size:12px}.ver-fr i{display:block;width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.2)}" +
      ".ver-fr[data-n='1'] i:nth-child(-n+1),.ver-fr[data-n='2'] i:nth-child(-n+2),.ver-fr[data-n='3'] i{background:#FFB02E;box-shadow:0 0 6px #FF8A2A}" +
      ".ver-ov.fren .ver-elan{box-shadow:0 0 0 2px #FF7A2A,0 0 14px #FF7A2A;color:#FFD08A}.ver-ov.fren .ver-elan b i{background:linear-gradient(90deg,#FF3A1A,#FFB02E)}" +
      ".ver-ov.fren .ver-cadre::before{content:\"\";position:absolute;inset:0;z-index:1;pointer-events:none;border-radius:16px;box-shadow:inset 0 0 0 3px rgba(255,122,42,.9),inset 0 0 28px rgba(255,90,30,.55)}" +
      "@media (prefers-reduced-motion:no-preference){.ver-ov.fren .ver-cadre::before{animation:ver-pouls .5s ease-in-out infinite alternate}}@keyframes ver-pouls{to{opacity:.55}}" +
      ".ver-cadre{position:absolute;border-radius:16px;overflow:hidden;box-shadow:0 6px 30px rgba(0,0,0,.45);background:#D9A866}.ver-cv{display:block;width:100%;height:100%}" +
      ".ver-carte{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:5;width:min(calc(100% - 28px),380px);max-height:calc(100% - 24px);overflow-y:auto;overscroll-behavior:contain;box-sizing:border-box;" +
      "display:flex;flex-direction:column;align-items:center;gap:9px;text-align:center;background:rgba(30,18,28,.9);border:1px solid rgba(255,210,150,.35);border-radius:18px;padding:16px 15px;backdrop-filter:blur(6px);touch-action:auto}" +
      ".ver-carte[hidden]{display:none}.ver-carte p{margin:0}.ver-carte small{color:#D9C2B6;font-size:12.5px}.ver-k{font:900 21px/1.15 Nunito,system-ui,sans-serif;color:#F4C15D}" +
      ".ver-ul{margin:0;padding:0;list-style:none;display:grid;gap:6px;text-align:left;font-size:14px}.ver-plus{align-self:stretch;text-align:left;font-size:13px}.ver-plus summary{cursor:pointer;font-weight:800}.ver-plus ul{margin:6px 0 0;padding-left:18px;display:grid;gap:4px}" +
      ".ver-fant{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:13px}.ver-fant span{display:flex;flex-wrap:wrap;justify-content:center;gap:5px}.ver-fant button{font:700 12.5px system-ui,sans-serif;min-height:32px;padding:4px 10px;border-radius:999px;cursor:pointer;background:rgba(255,255,255,.08);color:#F2EEE4;border:1px solid rgba(255,255,255,.28)}.ver-fant button[aria-checked=true]{background:#F7CF55;color:#2A1E00;border-color:#F7CF55}" +
      ".ver-go,.ver-bts button{font:800 16px/1 Nunito,system-ui,sans-serif;color:#1E1424;background:#F4C15D;border:0;border-radius:14px;padding:13px 20px;cursor:pointer}" +
      ".ver-go:focus-visible,.ver-bts button:focus-visible,.ver-x:focus-visible{outline:3px solid #FBEFE0;outline-offset:3px}" +
      ".ver-t{font:900 44px/1 Nunito,system-ui,sans-serif;font-variant-numeric:tabular-nums}.ver-bts{display:flex;gap:10px;margin-top:2px}.ver-bts .ver-fermer{background:rgba(255,255,255,.1);color:#FBEFE0;border:1px solid rgba(255,230,170,.5)}" +
      ".ver-baron{width:100%}.ver-env{display:block}" +
      ".ver-fo{align-self:stretch;text-align:left;font-size:14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,210,150,.25);border-radius:12px;padding:8px 10px}.ver-fo ul{margin:5px 0 0;padding:0;list-style:none;display:grid;gap:3px}.ver-fo li span{display:inline-block;min-width:74px;color:#F4C15D;font-weight:800}" +
      ".ver-tourne{position:absolute;inset:0;z-index:9;display:none;align-items:center;justify-content:center;padding:24px;text-align:center;background:rgba(10,7,5,.88);font:800 20px/1.3 Nunito,system-ui,sans-serif}" +
      "@media (orientation:landscape) and (pointer:coarse) and (max-height:560px){.ver-tourne{display:flex}}" +
      "@media (max-width:374px){.ver-hud{gap:3px;font-size:12px}.ver-hud span{padding:6px 6px}.ver-elan b{width:56px}}" +
      ".vb-proto{opacity:.7!important;font-size:11px!important}.vb-proto b{opacity:1;color:#FFC67E}.vb{display:flex;gap:10px;align-items:center;text-align:left;width:100%}.vb-img{flex:none;width:54px;height:54px;filter:drop-shadow(0 2px 4px rgba(0,0,0,.4));animation:vb-flotte 3s ease-in-out infinite}.vb-img svg{width:100%;height:100%}" +
      "@keyframes vb-flotte{50%{transform:translateY(-3px)}}@media (prefers-reduced-motion:reduce){.vb-img{animation:none}}" +
      ".vb-c{display:flex;flex-direction:column;gap:4px;flex:1;min-width:0}.vb-c b{font:800 14px system-ui,sans-serif}.vb-c small{font:500 12px system-ui,sans-serif;opacity:.85}.vb-coup{font:700 13px system-ui,sans-serif;font-style:normal;color:#FFC67E}.vb-c .vb-manque b{font:700 12.5px system-ui,sans-serif;color:#FFC67E}" +
      ".vb-bar{display:block;height:9px;border-radius:9px;background:rgba(0,0,0,.35);overflow:hidden;border:1px solid rgba(255,255,255,.15)}.vb-bar i{display:block;height:100%;background:linear-gradient(90deg,#8B1A1A,#E0402F);border-radius:9px;transition:width .8s}" +
      ".vb-entree{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:8px;min-width:0;padding:8px 10px;border-radius:14px;cursor:pointer;background:linear-gradient(100deg,#15131A,#3A1E24);color:#F4E6E0;box-shadow:0 2px 10px rgba(0,0,0,.18)}.vb-entree:focus-visible{outline:2px solid var(--accent,#4C9AFF);outline-offset:2px}" +
      ".vb-ov{position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;background:rgba(10,8,14,.72);padding:16px}.vb-fiche{width:min(100%,400px);background:#1E1820;color:#F4E6E0;border:1px solid rgba(255,255,255,.12);border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:10px}" +
      ".vb-coups{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px}.vb-coups .vb-ess{display:block;font:500 11px system-ui,sans-serif;opacity:.7}.vb-coups li{display:grid;grid-template-columns:1fr auto 56px;gap:8px;font:600 14px system-ui,sans-serif;padding:6px 8px;border-radius:8px;background:rgba(255,255,255,.05)}.vb-coups li.moi{background:rgba(232,137,62,.22)}.vb-coups b{text-align:right;color:#FF8A70}" +
      ".vb-f{align-self:center;min-width:120px;padding:10px 14px;border-radius:12px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.08);color:#fff;font:700 15px system-ui,sans-serif}" +
      ".ver-bloc{margin:0 0 10px;display:grid}.vb-entree .vb-c{gap:3px}.vb-entree .vb-bar{height:6px}.vb-entree .vb-c small{white-space:nowrap}.vb-fl{font-style:normal;color:#FFC67E}";
    document.head.appendChild(s);
  }

  /* ---------- le boss d'équipe : le Baron Harkonnen (sa vie dépend du jour, v24.85) ; chacun frappe avec son meilleur chrono du mois (serveur : Ver.js) ---------- */
  const BARON_PV = 1000, FAUX_COUPS = [["Pilote A", 69.0], ["Pilote B", 72.4], ["Pilote C", 71.1], ["Pilote D", null]];
  let SRV = null, SRV_T = 0, SRV_COPIE = false;
  async function chargerBaron(force) {
    if (apercu() || (!force && Date.now() - SRV_T < 60000)) return; SRV_T = Date.now();
    try { const r = typeof posterAdmin === "function" ? await (typeof depuisDemarrage === "function" ? depuisDemarrage : (n, f) => f())("ver", () => posterAdmin({ action: "ver", op: "etat" }, 15000)) : null; if (r && r.ok && Array.isArray(r.coups)) { SRV = r; poserEntreeVer(); } } catch (e) { /* plus tard */ }
  }
  /** 08/12/2026 (Théo) puis règle B (15/12/2026) · participation minimum et part plafonnée (= vsMjParticipation_ du serveur, participationMJ de js/9-minijeux.js) :
   *  la vie du Baron vaut 200 par pilote qui compte jusqu'au 10 (1000 à 5), puis 5 de moins chaque jour (475 à 5 le 31) ; jamais moins de 3 qui comptent ; chaque dégât compte en entier (v24.84)
   *  (le Baron ne peut pas tomber avant le 10) ; v24.84 : la difficulté se règle au serveur seulement (reglage), les nombres de js/9-minijeux.js servent en attendant sa réponse ; 🎚️ Qui compte (15/12/2026) : éteints de l'admin et, à partir du 11, un seul pilote sous 10 % retirés, jamais moins de 3 ; il tombe quand les coups comptés font sa vie ET que chacun a enlevé au moins 10 % */
  const baronPar = (mois, jour) => { try { const g = !apercu() && SRV && SRV.reglage; if (g && g.pv > 0 && g.mini > 0 && MJ_VRAI_MOIS[SRV.mois]) Object.assign(MJ_VRAI_MOIS[SRV.mois], g); return vraiParMJ(mois, jour === undefined ? jourPlafondMJ(mois) : jour) || 200; } catch (e) { return 200; } };
  const partB = (coups, mois, jour, acquis) => { const a = {}; coups.forEach(c => { a[c.n] = c.d; }); if (typeof participationMJ !== "function") { const t = coups.reduce((x, c) => x + c.d, 0); return { P: { total: t, objectif: BARON_PV, reussi: t >= BARON_PV }, regle: "", manque: "", part: "", sans: "" }; }
    const P = participationMJ(a, coups.map(c => c.n), baronPar(mois, jour), mois, jour, undefined, { zeroPasJoue: true, acquis }), T = participationTextesMJ(P, mois, "le Baron ne peut pas tomber"); return { P, regle: T.regle, manque: T.manque, part: T.part, sans: typeof sansAbsentMJ === "function" ? sansAbsentMJ(T.sans, P.sans || [], P.absents || [], P.qui.length, mois).texte : T.sans || "" }; };
  function etatBaron() {
    const moi = meilleurConnu();
    if (apercu()) {   // aperçu admin : les coups des autres sont inventés (c'est écrit), le mien est celui de l'aperçu
      const coups = FAUX_COUPS.map(([n, t]) => ({ n, t, d: degats(t) })).concat([{ n: "Toi", t: moi || null, d: degats(moi), moi: true }]), B = partB(coups, 202701, 25), total = B.P.total;   // aperçu : un jour fixe (le 25), sinon le plafond de janvier 2027 vaudrait 0
      return { coups, total, pvMax: B.P.objectif, pv: Math.max(0, B.P.objectif - total), battu: B.P.reussi, regle: B.regle, manque: B.manque, part: B.part, sans: B.sans, qui: B.P.qui ? B.P.qui.length : 5, plafond: B.P.plafond, faux: true, mois: 202701 }; }
    if (!SRV && !SRV_COPIE) { SRV_COPIE = true; try { const c = typeof ecLire === "function" ? ecLire("ver:etat") : null; if (c && Array.isArray(c.coups) && c.mois === moisCourant()) SRV = c; } catch (x) { } }   // ⚡ 15/12/2026 : les coups du groupe de la dernière ouverture, tout de suite (js/etat-connu.js) ; le serveur met à jour derrière
    if (SRV) { const nm = moiNom(), mm = SRV.mois === moisCourant() ? moi : 0, coups = SRV.coups.map(c => { const mien = c.nom === nm, local = mien && mm && (!c.t || mm < c.t), t = local ? mm : c.t;
        return { n: c.nom, t: t || null, d: !local && typeof c.d === "number" ? c.d : degats(t || 0), moi: mien, e: Math.floor(+c.essais) || 0, app: !t ? "" : local ? (typeof appareilJeu === "function" ? appareilJeu() : "") : c.app }; });   // 💻 / 📱 l'appareil du record (Appareil.js) ; mon record pas encore arrivé : CET appareil   // ✋ essais du mois (serveur)
      const B = partB(coups, SRV.mois, undefined, SRV.acquis), total = B.P.total, pvMax = B.P.objectif; return { coups, total, pvMax, pv: Math.max(0, pvMax - total), battu: B.P.reussi, regle: B.regle, manque: B.manque, part: B.part, sans: B.sans, qui: B.P.qui ? B.P.qui.length : 5, plafond: B.P.plafond, direct: true, mois: SRV.mois }; }
    const nm = moiNom(), noms = (typeof D !== "undefined" && D && D.personnes || []).map(p => p.nom), coups = noms.map(n => ({ n, t: n === nm && moi ? moi : null, d: n === nm ? degats(moi) : 0, moi: n === nm }));   // en attendant le serveur : les vrais pilotes, jamais de coups inventés
    const B = partB(coups, moisCourant()), total = B.P.total; return { coups, total, pvMax: B.P.objectif, pv: Math.max(0, B.P.objectif - total), battu: false, regle: B.regle, manque: B.manque, part: B.part, sans: B.sans, qui: B.P.qui ? B.P.qui.length : 5, plafond: B.P.plafond, charge: true, mois: moisCourant() };
  }
  /** le trophée du monde (envoyé par le serveur avec le mini-jeu du mois ; rien d'écrit en dur ici) */
  function trophee() { try { const C = window.__VER_C || (MJ && MJ.courant), t = C && C.recompense && C.recompense.trophee; if (t && t.nom) return "Trophée " + (t.ico || "🏆") + " « " + t.nom + " »"; } catch (e) { /* */ } return "Le trophée du monde"; }
  const MOIS_L = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  const finMois = k => { const a = Math.floor(k / 100), m = k % 100; return new Date(a, m, 0).getDate() + " " + MOIS_L[m - 1]; };
  const SVG_BARON = '<svg viewBox="0 0 120 120" aria-hidden="true"><defs><radialGradient id="vb-g" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#5B5560"/><stop offset="1" stop-color="#15131A"/></radialGradient>' +
    '<radialGradient id="vb-s" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#7A6CFF" stop-opacity=".55"/><stop offset="1" stop-color="#7A6CFF" stop-opacity="0"/></radialGradient></defs>' +
    '<ellipse cx="60" cy="108" rx="30" ry="9" fill="url(#vb-s)"/>' +
    '<path d="M24 76 Q20 42 60 40 Q100 42 96 76 Q94 100 60 101 Q26 100 24 76Z" fill="url(#vb-g)" stroke="#8B1A1A" stroke-width="2.5"/><path d="M34 62 Q60 54 86 62" stroke="#8B1A1A" stroke-width="3" fill="none"/>' +
    '<circle cx="60" cy="27" r="17" fill="#D9C9BE"/><path d="M50 22 l7 3 M70 22 l-7 3" stroke="#3A2626" stroke-width="2.4" stroke-linecap="round"/><circle cx="54" cy="28" r="2" fill="#C0281C"/><circle cx="66" cy="28" r="2" fill="#C0281C"/>' +
    '<path d="M53 37 Q60 34 67 37" stroke="#5A3030" stroke-width="2" fill="none"/></svg>';
  function htmlBaron(e, coupMoi) {
    const part = clamp(e.pv / (e.pvMax || BARON_PV), 0, 1);
    return '<div class="vb">' + '<span class="vb-img">' + SVG_BARON + "</span><span class=\"vb-c\"><b>" + (e.battu ? "👹 Le Baron est vaincu !" : "👹 Le Baron Harkonnen") + "</b>" +
      '<span class="vb-bar" role="progressbar" aria-label="Vie du Baron" aria-valuemin="0" aria-valuemax="' + (e.pvMax || BARON_PV) + '" aria-valuenow="' + e.pv + '"><i style="width:' + (part * 100).toFixed(1) + '%"></i></span>' +
      "<small>" + (e.battu ? trophee() + " pour ceux qui ont leurs 10 % 🏆" : e.pv + " / " + (e.pvMax || BARON_PV) + " points de vie (" + Math.round((e.pvMax || BARON_PV) / (e.qui || 5)) + " par pilote qui compte) · ensemble, faites-le tomber d'ici le " + (e.mois ? finMois(e.mois) : "31 janvier")) + "</small>" +
      (e.sans && e.coups.some(c => c.d) ? "<small>" + esc2(e.sans) + "</small>" : "") + (!e.battu && e.part ? "<small>🗓️ " + esc2(e.part) + "</small>" : "") + (!e.battu && e.regle ? "<small>👥 " + esc2(e.regle) + "</small>" : "") + (!e.battu && e.manque ? '<small class="vb-manque"><b>' + esc2(e.manque) + "</b></small>" : "") +   // 08/12/2026 : participation minimum (textes = serveur)
      '<small class="vb-proto">' + (e.direct ? "En direct · le meilleur chrono du mois de chacun" : e.charge ? "Chargement des coups du groupe…" : "Aperçu : coups des autres inventés") + "</small>" + (coupMoi || "") + "</span></div>";
  }
  /** v24.76 (Théo, 01/01/2027 : « que ça prenne moins de place ») : le Baron en petit sur le Podium (sa barre et ses points de vie) ; les règles et les coups dans sa fiche, au toucher */
  function htmlBaronMini(e) { const max = e.pvMax || BARON_PV;
    return '<span class="ver-ico" aria-hidden="true">👹</span><span class="vb-c"><b>' + (e.battu ? "Baron vaincu !" : "Le Baron") + ' <i class="vb-fl" aria-hidden="true">›</i></b><span class="vb-bar" role="progressbar" aria-label="Vie du Baron" aria-valuemin="0" aria-valuemax="' + max + '" aria-valuenow="' + e.pv + '"><i style="width:' + (clamp(e.pv / max, 0, 1) * 100).toFixed(1) + '%"></i></span><small>' +
      (e.battu ? "🏆 trophée gagné" : !e.manque && !e.pv ? "🗓️ il tombe le 10" : e.manque ? "🔒 coup manquant" : "❤️ " + e.pv + " / " + max + " · 🎯 " + vraiMoyMJ(max / (e.qui || 5)) + " chacun") + "</small></span>"; }
  /** ✋ « 23 essais » (texteEssais : js/9-minijeux.js) */
  const essais = n => typeof texteEssais === "function" ? texteEssais(n) : (n > 0 ? n + " essai" + (n > 1 ? "s" : "") : "");
  function htmlCoups(e) {
    return '<ul class="vb-coups">' + e.coups.slice().sort((a, b) => b.d - a.d).map(c => "<li" + (c.moi ? ' class="moi"' : "") + "><span>" + esc2(c.n) + (e.direct && c.e > 0 ? '<small class="vb-ess">' + essais(c.e) + "</small>" : "") + "</span><span>" + (c.t ? (typeof htmlAppareil === "function" ? htmlAppareil(c.app) : "") + fmt(c.t) : "pas encore couru") + "</span><b>" + (c.d ? "−" + c.d : "—") + "</b></li>").join("") + "</ul><p class=\"vb-note\">" + (e.direct ? "Chacun frappe avec son meilleur chrono du mois (pas la somme de ses courses)." : "Aperçu : les coups des autres pilotes sont inventés. Chacun frappe avec son meilleur chrono du mois.") + "</p>"; }
  /** le Baron sur l'écran de fin (n'envoie jamais rien : l'envoi passe par « envoyer », avec les gestes) */
  window.VER_APRES = function (t) {
    const avant = window.__BARON_AVANT || 0, e = etatBaron(), mien = e.coups.find(c => c.moi), coup = mien && mien.d ? mien.d : degats(meilleurConnu() || t || 0), gagne = coup - avant;   // les dégâts du serveur quand il les donne
    return htmlBaron(e, '<em class="vb-coup">⚔️ Ton coup : ' + coup + " dégâts" + (gagne > 0 && avant > 0 ? " (+" + gagne + ", record battu)" : "") + "<br><small>seul ton meilleur chrono du mois compte : 1 seconde gagnée = 5 dégâts de plus" +
      (!apercu() && SRV && SRV.mois === moisCourant() && SRV.mesEssais > 0 ? " · ✋ " + essais(SRV.mesEssais) + " ce mois-ci" : "") + "</small></em>");
  };
  function ouvrirCoups() { styleVer(); chargerBaron(true); const e = etatBaron(), o = document.createElement("div"); o.className = "vb-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Le Baron Harkonnen");
    o.innerHTML = '<div class="vb-fiche">' + htmlBaron(e) + htmlCoups(e) + '<button type="button" class="vb-f">Fermer</button></div>'; document.body.appendChild(o);
    o.addEventListener("click", ev => { if (ev.target === o || ev.target.closest(".vb-f")) o.remove(); }); }

  /* ---------- l'entrée du Podium (le mois du ver, pour tous) : « Chevaucher le ver » et la vie du Baron ---------- */
  function poserEntreeVer() {
    try {
      const v = document.querySelector("#v-trophees"); if (!v) return; let el = v.querySelector(".ver-bloc");
      if (!verTous()) { if (el) el.remove(); return; }   // jamais avant le 1/1/2027 (l'admin voit l'aperçu dans les mini-jeux)
      styleVer(); chargerBaron(); chargerFantomes();
      // v24.78 (Théo, 01/01/2027) : plus de ligne en haut du Podium ; la vie du Baron est sur la case du 1er (js/47-cases-jeux.js), sa fiche s'ouvre en haut de la fenêtre du jeu
      const z = v.querySelector(".jx-mj"); if (!z || !z.querySelector(".mj-carte")) { if (el) el.remove(); return; }
      if (!el) { el = document.createElement("div"); el.className = "ver-bloc";
        el.addEventListener("click", ev => { if (ev.target.closest(".vb-entree")) ouvrirCoups(); }); }
      const h = '<button type="button" class="vb-entree" aria-label="Le Baron Harkonnen : ses points de vie, les règles et les coups du groupe">' + htmlBaronMini(etatBaron()) + "</button>";
      if (el._h !== h) { el.innerHTML = h; el._h = h; }
      if (z.firstChild !== el) z.prepend(el);
    } catch (e) { /* jamais bloquant */ }
  }
  if (typeof window.rendreTrophees === "function") { const f0 = window.rendreTrophees; window.rendreTrophees = function () { const r = f0.apply(this, arguments); poserEntreeVer(); return r; }; }
  window.ouvrirVer = ouvrirVer; window.fermerVer = fermerVer; window.ouvrirCoupsBaron = ouvrirCoups; window.poserEntreeVer = poserEntreeVer; window.etatBaronVer = etatBaron;
  poserEntreeVer();
  // accès de test : seulement sous un navigateur de test (navigator.webdriver) ; jamais chez un joueur (pas de pilote automatique depuis la console)
  if (!(typeof navigator !== "undefined" && navigator.webdriver)) return;
  window.__VER = () => JEU;
  window.__VER_MOTEUR = M;
  window.__BARON = etatBaron;
  window.__VER_SIM = (niv, maxS) => simuler(niv, maxS);
  window.__VER_PILOTE = niv => { if (JEU) JEU.auto = niv ? pilote(niv) : null; };
  window.__VER_FANT = { liste: () => JEU && JEU.G, amis: () => FANT_SRV, moi: () => MON_SRV };
})();
