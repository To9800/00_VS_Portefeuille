/* Versus · 🌉 LE PONT DE KHAZAD-DÛM (petit jeu d'avril 2027, du 16 à la fin du mois · univers « La Terre du Milieu ») · base commune : js/23-pj.js
   Le geste : RETENIR UN CHEMIN, PUIS LE REFAIRE. Sous la montagne, un pont de pierre au-dessus du gouffre : les dalles sûres s'allument une à
   une, de ton bord jusqu'à l'autre ; puis tout s'éteint et tu traverses, rang après rang, en touchant la colonne de la bonne dalle.
   · Montée (Théo, 05/12/2026 : plus vite ; équilibre du 12/12/2026) : 2 ponts tranquilles, puis des ponts plus longs (4 → 12 rangs au
     13e), 4 colonnes au lieu de 3 (5e pont), puis 5 (13e pont), des dalles montrées plus vite (0,64 s → 0,24 s, chacune allumée au moins
     0,48 s) ; dès le 3e pont, le Balrog : le pont s'effondre derrière toi, de plus en plus tôt et de plus en plus vite (jamais plus vite qu'un
     saut : ce sont la mémoire et les longs ponts à 5 colonnes qui font perdre, jamais une course impossible).
   · Une mauvaise dalle = −1 ❤️ (la bonne s'allume alors, tu restes où tu es) ; rattrapé par l'effondrement = −1 ❤️ et un nouveau pont.
   · Score = dalles franchies (+1 par bonne dalle : deux joueurs ne finissent presque jamais à égalité ; les ponts traversés restent au bilan). Au dernier cœur : « Vous ne passerez pas ! » en lettres de feu.
   · La mémoire est juste : chaque dalle reste allumée au moins 0,48 s, rien ne se touche pendant qu'on montre, le doigt ne cache rien.
   · Le 1er pont est le même pour tout le monde (la partie démarre au « ▶ Jouer », qui n'est pas un geste noté) ; les dalles de chaque
     pont suivant dépendent de l'instant exact (à la milliseconde) de ton dernier toucher : recopier les réponses d'un autre ne sert à rien.
     L'écran d'accueil montre un chemin décoratif, jamais les vraies dalles du 1er pont. Le serveur rejoue la partie avec tes touchers (app_scripts/versus/PJ_Pont.js, copie exacte du bloc MOTEUR). */
"use strict";

/* <<MOTEUR-PONT · copie EXACTE dans app_scripts/versus/PJ_Pont.js (test : outils-tests/tpj-avril.js). Que des entiers (ms, colonnes). */
function pjMoteurPont_() {
  const VIES = 3, DEBUT = 900, ALLUME = 500, NOIR = 450, SAUT = 300, REVELE = 1100, FINR = 1000, BALROG = 2;
  /** le rythme (Théo, 05/12/2026 : « au début il ne se passe rien ») : les CALME premiers ponts tranquilles (≈ 12 s), puis la difficulté
      avance VITE/10 fois plus vite : q(n) est le « niveau » du pont n. Équilibre (Théo, 12/12/2026 : VITE 30 → 15, jusqu'à 12 rangs et 5 colonnes,
      un effondrement jamais plus rapide qu'un saut : même une machine pouvait perdre dès le 9e pont, et 94 % des mois finissaient à égalité en tête) */
  const CALME = 2, VITE = 15, q = n => n < CALME ? n : CALME + Math.floor((n - CALME) * VITE / 10);
  const rangs = n => Math.min(12, 4 + Math.floor(q(n) / 2));              // rangs du pont : 4 → 12 (niveau 16)
  const cols = n => q(n) < 5 ? 3 : q(n) < 16 ? 4 : 5;                      // colonnes : 3, puis 4 (niveau 5), puis 5 (niveau 16)
  const pas = n => Math.max(240, 640 - 25 * q(n));                         // ms entre deux dalles montrées (chacune reste allumée 2 pas)
  const delai = n => Math.max(1200, 3200 - 120 * (q(n) - q(BALROG)));      // le Balrog : ms avant que le pont commence à s'effondrer
  const rythme = n => Math.max(340, 1300 - 40 * (q(n) - q(BALROG)));       // ms par rang effondré (jamais moins qu'un saut, 300 ms)
  /** un pont neuf, montré à partir de T0 : les dalles sûres tirées de la graine ET de l'instant du dernier toucher ; n = ponts déjà traversés */
  function pont(E, T0) {
    const n = E.ponts, L = rangs(n), K = cols(n), P = pas(n), r = pjAlea_(E.graine + '·pont·' + E.b + '·' + E.dernier), ch = [];
    for (let i = 0; i < L; i++) ch.push(Math.floor(r() * K));
    E.b++;
    const b = n >= BALROG, Tc = T0 + ALLUME + (L + 1) * P + NOIR;
    E.p = { n: n, L: L, K: K, P: P, ch: ch, T0: T0, Tm: T0 + ALLUME, Tc: Tc, balrog: b, D0: b ? delai(n) : 0, Pc: b ? rythme(n) : 0 };
    E.pos = -1; E.ts = 0; E.indice = -1; E.fautesP = 0;
    if (E.ev) E.ev.push({ k: 'pont', t: T0, n: n, L: L, K: K, balrog: b, dernier: E.vies === 1 });
  }
  function nouvelle(graine) {
    const E = { graine: graine, t: 0, score: 0, ponts: 0, vies: VIES, fini: false, fin: 0, finA: 0, dernier: 0, b: 0, p: null, pos: -1, ts: 0, indice: -1,
      pas: 0, fautes: 0, fautesP: 0, rattrapes: 0, sansFaute: 0, ev: [] };
    pont(E, DEBUT); return E;
  }
  /** l'instant où l'effondrement rattrape le joueur (−1 = pas de Balrog sur ce pont) */
  function rattrape(E) { const p = E.p; return p.balrog ? p.Tc + p.D0 + (E.pos + 1) * p.Pc : -1; }
  function avancer(E, t) {
    while (!E.fini && !E.finA) { const tr = rattrape(E); if (tr < 0 || tr > t) break;
      E.vies--; E.rattrapes++; if (E.ev) E.ev.push({ k: 'rattrape', t: tr, pos: E.pos, vies: E.vies });
      if (E.vies <= 0) E.finA = tr + FINR; else pont(E, tr + REVELE); }
    if (!E.fini && E.finA && t >= E.finA) { E.fini = true; E.fin = E.finA; }
    if (E.fini) E.t = Math.max(E.t, E.fin); else if (t > E.t) E.t = t;
  }
  /** un toucher : g = [t, colonne] ; ignoré pendant qu'on montre les dalles, pendant un saut (0,3 s) ou hors du pont */
  function geste(E, g) {
    if (E.fini || E.finA) return false; avancer(E, g[0]); if (E.fini || E.finA) return false;
    const p = E.p, t = g[0], c = g[1];
    if (t < p.Tc || t < E.ts || !(c >= 0 && c < p.K)) return false;
    const i = E.pos + 1; E.dernier = t; E.ts = t + SAUT;
    if (c === p.ch[i]) {
      E.pos = i; E.pas++; E.score++; E.indice = -1; if (E.ev) E.ev.push({ k: 'pas', t: t, i: i, c: c });
      if (i === p.L - 1) { E.ponts++; if (!E.fautesP) E.sansFaute++; if (E.ev) E.ev.push({ k: 'traverse', t: t, n: E.ponts, sansFaute: !E.fautesP }); pont(E, t + SAUT + REVELE); }
    } else {
      E.vies--; E.fautes++; E.fautesP++; E.indice = i; if (E.ev) E.ev.push({ k: 'faux', t: t, i: i, c: c, bon: p.ch[i], vies: E.vies });
      if (E.vies <= 0) E.finA = t + FINR;
    }
    return true;
  }
  /** le meilleur score possible à t ms (les dalles franchies) : chaque dalle touchée dès que possible, sans faute */
  function max(graine, t) { let T0 = DEBUT, n = 0, d = 0; for (let k = 0; k < 100000; k++) { const L = rangs(n), Tc = T0 + ALLUME + (L + 1) * pas(n) + NOIR, fin = Tc + (L - 1) * SAUT;
    if (fin > t) { if (t >= Tc) d += Math.min(L, Math.floor((t - Tc) / SAUT) + 1); break; } d += L; n++; T0 = fin + SAUT + REVELE; } return d; }
  return { nouvelle: nouvelle, avancer: avancer, geste: geste, max: max, rattrape: rattrape, rangs: rangs, cols: cols, pas: pas, delai: delai, rythme: rythme,
    SAUT: SAUT, REVELE: REVELE, BALROG: BALROG, ALLUME: ALLUME, CALME: CALME };
}
/* MOTEUR-PONT>> */

/* ---------- 🎨 le dessin (toile 320 × 400) : la grande salle sous la montagne, le pont de pierre sur le gouffre, le Balrog en bas ---------- */
const PJP = { HAUT: 132, BAS: 346, BORD: 362 };
/** les colonnes (centres x) et la largeur d'une dalle pour K colonnes */
function pontColonnes(K) { const w = K === 3 ? 66 : K === 4 ? 54 : 46, g = K === 5 ? 6 : 8, tot = K * w + (K - 1) * g, x0 = 160 - tot / 2, l = []; for (let i = 0; i < K; i++) l.push(x0 + w / 2 + i * (w + g)); return { x: l, w: w, g: g, x0: x0, tot: tot }; }
/** le haut (y) du rang i d'un pont de L rangs, et sa hauteur */
function pontRang(L, i) { const h = (PJP.BAS - PJP.HAUT) / L; return { y: PJP.BAS - (i + 1) * h, h: h }; }
function pontFond(G) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), o = document.createElement("canvas"); o.width = G.W * dpr; o.height = G.H * dpr;
  const c = o.getContext("2d"); c.scale(dpr, dpr);
  const g = c.createLinearGradient(0, 0, 0, G.H); g.addColorStop(0, "#0B0A14"); g.addColorStop(.55, "#17131F"); g.addColorStop(.85, "#3A1A16"); g.addColorStop(1, "#6A2A14");
  c.fillStyle = g; c.fillRect(0, 0, G.W, G.H);
  // les grands piliers taillés dans la roche, de chaque côté
  [18, 58, 262, 302].forEach((x, i) => { const l = c.createLinearGradient(x - 12, 0, x + 12, 0); l.addColorStop(0, "#15121C"); l.addColorStop(.5, "#2A2534"); l.addColorStop(1, "#15121C");
    c.fillStyle = l; c.globalAlpha = i === 1 || i === 2 ? .55 : .9; c.fillRect(x - 12, 40, 24, 340); c.fillRect(x - 16, 40, 32, 8); c.globalAlpha = 1; });
  // l'autre bord : une porte en arche, la lumière du jour au loin
  c.fillStyle = "#2E2838"; c.fillRect(60, 118, 200, 14); c.fillStyle = "#3C3548"; c.fillRect(60, 118, 200, 3);
  c.fillStyle = "#0B0A14"; c.beginPath(); c.moveTo(138, 118); c.lineTo(138, 96); c.quadraticCurveTo(160, 74, 182, 96); c.lineTo(182, 118); c.fill();
  c.fillStyle = "rgba(190,210,255,.25)"; c.beginPath(); c.moveTo(144, 118); c.lineTo(144, 99); c.quadraticCurveTo(160, 84, 176, 99); c.lineTo(176, 118); c.fill();
  // la lueur du feu au fond du gouffre
  const f = c.createRadialGradient(160, 420, 10, 160, 420, 200); f.addColorStop(0, "rgba(255,120,40,.55)"); f.addColorStop(1, "rgba(255,80,20,0)"); c.fillStyle = f; c.fillRect(0, 220, 320, 180);
  // mon bord (là où je pars)
  c.fillStyle = "#2E2838"; c.fillRect(70, PJP.BAS, 180, PJP.BORD - PJP.BAS); c.fillStyle = "#3C3548"; c.fillRect(70, PJP.BAS, 180, 3);
  return o;
}
/** une dalle : x centre, y haut, w, h ; etat : 0 éteinte, 1 allumée (à retenir), 2 marchée, 3 la bonne (montrée après une faute), 4 cassée */
function pontDalle(c, x, y, w, h, etat) {
  const hh = Math.max(8, h - 4), yy = y + (h - hh) / 2;
  if (etat === 4) { c.strokeStyle = "#FF9A3C"; c.lineWidth = 2; c.beginPath(); c.moveTo(x - w / 2 + 6, yy + 2); c.lineTo(x - 4, yy + hh / 2); c.lineTo(x + 3, yy + 3); c.lineTo(x + w / 2 - 6, yy + hh - 2); c.stroke(); avTexte(c, "✗", x, yy + hh / 2, Math.min(16, hh), "#FFB27A"); return; }
  c.fillStyle = etat === 1 ? "#FFD45A" : etat === 2 ? "#5E7FB8" : etat === 3 ? "#FFE9A8" : "#4E4858"; avRond(c, x - w / 2, yy, w, hh, 4); c.fill();
  c.strokeStyle = etat === 1 ? "#FFF6D0" : etat === 3 ? "#FFD45A" : etat === 2 ? "#A9C6FF" : "#2A2530"; c.lineWidth = etat === 1 || etat === 3 ? 2.5 : 1.5; c.stroke();
  if (etat === 0) { c.fillStyle = "rgba(255,255,255,.06)"; c.fillRect(x - w / 2 + 4, yy + 2, w - 8, 2); }
  if (etat === 1 && hh >= 14) avTexte(c, "✦", x, yy + hh / 2, Math.min(14, hh - 2), "#7A4A00");
  if (etat === 3 && hh >= 12) avTexte(c, "👣", x, yy + hh / 2, Math.min(12, hh - 2), "#7A4A00");
}
/** le voyageur (une silhouette encapuchonnée, cape bleue) */
function pontVoyageur(c, x, y, s) {
  c.fillStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.ellipse(x, y + 1, 9 * s, 3 * s, 0, 0, 7); c.fill();
  c.fillStyle = "#3D6FD8"; c.beginPath(); c.moveTo(x - 8 * s, y); c.lineTo(x, y - 24 * s); c.lineTo(x + 8 * s, y); c.closePath(); c.fill();
  c.fillStyle = "#F2D2B0"; c.beginPath(); c.arc(x, y - 22 * s, 4.5 * s, 0, 7); c.fill(); c.fillStyle = "#2A4FA8"; c.beginPath(); c.arc(x, y - 24 * s, 5 * s, Math.PI, 0); c.fill();
}
/** le Balrog (a = 0 → 1 : il approche et monte). Dessiné DEVANT, mais seulement sous le dernier rang de dalles et sur les côtés du pont
    (le dessin le coupe : pontBalrogZone) : il ne cache jamais une dalle ; le voyageur est dessiné après lui. Animations réduites : rien ne bouge. */
function pontBalrog(c, a, h) {
  if (a <= 0) return; const fl = reduit ? 0 : Math.sin(h * 9) * 3, yH = 366 - 5 * a, ya = PJP.BAS - 40 - 150 * a;   // la tête, le bout des ailes
  c.globalAlpha = Math.min(1, .45 + .75 * a);
  const g = c.createRadialGradient(160, yH, 4, 160, yH, 90 + 80 * a); g.addColorStop(0, "rgba(255,140,40,.85)"); g.addColorStop(1, "rgba(255,60,10,0)"); c.fillStyle = g; c.fillRect(0, PJP.HAUT, 320, 400 - PJP.HAUT);
  // les flammes qui lèchent le bord du pont (coupées net au bas du dernier rang)
  c.fillStyle = "rgba(255,120,30,.6)"; for (let i = 0; i < 11; i++) { const x = 6 + i * 31, f = reduit ? 0 : Math.sin(h * 7 + i * 1.7) * 3; c.beginPath(); c.moveTo(x - 11, 400); c.lineTo(x, PJP.BAS - 4 - 10 * a + f); c.lineTo(x + 11, 400); c.fill(); }
  // les ailes d'ombre : elles s'ouvrent de chaque côté, hors des colonnes de dalles
  c.fillStyle = "#1A0C08";
  [-1, 1].forEach(d => { c.beginPath(); c.moveTo(160 + 8 * d, yH + 4); c.quadraticCurveTo(160 + 80 * d, yH - 30, 160 + 156 * d, ya + fl * d); c.lineTo(160 + 140 * d, ya + 50); c.quadraticCurveTo(160 + 110 * d, yH + 4, 160 + 50 * d, 400); c.lineTo(160 + 12 * d, 400); c.fill(); });
  // le corps et la tête, les cornes, les yeux de braise (fixes)
  c.beginPath(); c.moveTo(147, yH + 6); c.lineTo(173, yH + 6); c.lineTo(186, 400); c.lineTo(134, 400); c.fill();
  // les cornes : larges, recourbées vers les côtés (elles tiennent sous le dernier rang), bordées de braise
  c.fillStyle = "#2A120A"; c.strokeStyle = "rgba(255,150,50,.85)"; c.lineWidth = 1.2;
  [-1, 1].forEach(d => { c.beginPath(); c.moveTo(160 + 6 * d, yH - 8); c.quadraticCurveTo(160 + 22 * d, yH - 14, 160 + 30 * d, yH - 8); c.quadraticCurveTo(160 + 20 * d, yH - 8, 160 + 9 * d, yH - 3); c.closePath(); c.fill(); c.stroke(); });
  c.fillStyle = "#1A0C08"; c.beginPath(); c.arc(160, yH, 11, 0, 7); c.fill(); c.strokeStyle = "rgba(255,140,40,.9)"; c.lineWidth = 1.6; c.stroke();
  c.fillStyle = "rgba(255,176,64,.4)"; c.beginPath(); c.arc(155, yH - 1, 5.5, 0, 7); c.arc(165, yH - 1, 5.5, 0, 7); c.fill();   // les yeux de braise (fixes)
  c.fillStyle = "#FFC050"; c.beginPath(); c.arc(155, yH - 1, 3, 0, 7); c.arc(165, yH - 1, 3, 0, 7); c.fill();
  c.globalAlpha = 1;
}
/** où le Balrog a le droit d'être : sous le dernier rang de dalles, et sur les côtés du pont (jamais sur une colonne de dalles) */
function pontBalrogZone(c, CO) {
  const g = CO.x0 - 9, d = CO.x0 + CO.tot + 9;
  c.beginPath(); c.rect(0, PJP.BAS + 1, 320, 400 - PJP.BAS - 1); c.rect(0, PJP.HAUT, g, PJP.BAS + 1 - PJP.HAUT); c.rect(d, PJP.HAUT, 320 - d, PJP.BAS + 1 - PJP.HAUT); c.clip();
}
/** « Vous ne passerez pas ! » en lettres de feu (dans la bande du haut, sous les fantômes) */
function pontFeu(c, a) {
  c.globalAlpha = a; c.fillStyle = "rgba(20,6,2,.78)"; avRond(c, 12, 72, 296, 44, 12); c.fill();
  c.font = "900 21px Saira, system-ui, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
  const g = c.createLinearGradient(0, 80, 0, 106); g.addColorStop(0, "#FFF0A0"); g.addColorStop(.5, "#FFB030"); g.addColorStop(1, "#E04A10"); c.fillStyle = g;
  c.strokeStyle = "rgba(120,20,0,.9)"; c.lineWidth = 3; c.strokeText("🔥 Vous ne passerez pas ! 🔥", 160, 94); c.fillText("🔥 Vous ne passerez pas ! 🔥", 160, 94); c.globalAlpha = 1;
}
function pontDessin(G, c, dt) {
  const V = G.V, E = G.E, M = G.M || (G.M = PJ_JEUX.pont.moteur()), h = G.horloge, t = G.enJeu || G.fin ? E.t : 0;
  if (!V.fond) { V.fond = pontFond(G); V.msg = null; V.casses = []; V.vus = {}; V.saut = null; }
  c.drawImage(V.fond, 0, 0, G.W, G.H);
  const p = E.p, L = p.L, K = p.K, CO = pontColonnes(K);
  // l'effondrement : combien de rangs sont tombés (le bord de départ compte pour un)
  const tr = G.enJeu ? M.rattrape(E) : -1, chute = p.balrog && t >= p.Tc + p.D0 ? Math.floor((t - p.Tc - p.D0) / p.Pc) + 1 : 0;
  if (chute >= 1) { c.fillStyle = "#1A0C08"; c.fillRect(70, PJP.BAS, 180, PJP.BORD - PJP.BAS); }
  // le tablier du pont (les côtés de pierre), puis les dalles
  c.fillStyle = "#2A2432"; c.fillRect(CO.x0 - 8, PJP.HAUT, CO.tot + 16, PJP.BAS - PJP.HAUT);
  const montre = G.enJeu && t >= p.Tm && t < p.Tc;
  for (let i = 0; i < L; i++) { const R = pontRang(L, i), tombe = i <= chute - 2;
    if (tombe) { c.fillStyle = "rgba(255,110,30,.18)"; c.fillRect(CO.x0 - 8, R.y, CO.tot + 16, R.h); continue; }
    for (let k = 0; k < K; k++) {
      let etat = 0; const bon = p.ch[i] === k;
      if (!G.enJeu && !G.fin) { const deco = (i * 2 + 1) % K === k; etat = deco && i < 3 && (reduit || Math.floor(h * 1.5) % 3 === i) ? 1 : 0; }   // l'intro : un chemin DÉCORATIF (jamais les vraies dalles du 1er pont)
      else if (montre && bon && t >= p.Tm + i * p.P && t < p.Tm + (i + 2) * p.P) etat = 1;
      else if (bon && i <= E.pos) etat = 2;
      else if (bon && E.indice === i) etat = 3;
      if (V.casses.some(q => q.i === i && q.c === k && q.b === E.b)) etat = 4;
      pontDalle(c, CO.x[k], R.y, CO.w, R.h, etat);
    }
  }
  // le prochain rang à toucher : un cadre clair (où poser le pied)
  if (G.enJeu && t >= p.Tc && E.pos + 1 < L && !E.finA) { const R = pontRang(L, E.pos + 1); c.strokeStyle = "rgba(169,198,255,.8)"; c.lineWidth = 1.5; c.setLineDash([5, 4]); c.strokeRect(CO.x0 - 4, R.y + 1, CO.tot + 8, R.h - 2); c.setLineDash([]); }
  // le front du feu (là où le pont tombe)
  if (chute >= 1 && G.enJeu) { const yb = chute - 2 >= 0 ? pontRang(L, Math.min(L - 1, chute - 2)).y : PJP.BAS; c.fillStyle = "#FF8A2A"; c.globalAlpha = .9; c.fillRect(CO.x0 - 8, yb - 2, CO.tot + 16, 3); c.globalAlpha = 1; }
  // le Balrog (dès le 3e pont), qui monte avec l'effondrement : devant, mais coupé sous le dernier rang et sur les côtés (jamais sur une dalle), puis le voyageur par-dessus
  const bal = p.balrog && G.enJeu ? (t < p.Tc ? .35 : Math.min(1, .45 + .55 * Math.min(1, (t - p.Tc) / Math.max(1, p.D0)))) : 0;
  if (bal > 0) { c.save(); pontBalrogZone(c, CO); pontBalrog(c, bal, h); c.restore(); }
  // le voyageur : sur sa dalle (ou sur le bord), en train de sauter
  if (G.enJeu || G.fin) { const pos = E.pos, ou = q => q < 0 ? { x: CO.x[0], y: PJP.BAS + 12 } : (() => { const R = pontRang(L, q); return { x: CO.x[p.ch[q]], y: R.y + R.h * .78 }; })();
    let P = ou(pos), s = Math.max(.55, Math.min(1, pontRang(L, 0).h / 40));
    if (V.saut && t < V.saut.t + M.SAUT && V.saut.b === E.b) { const u = Math.max(0, (t - V.saut.t) / M.SAUT), A = ou(V.saut.de); P = { x: A.x + (P.x - A.x) * u, y: A.y + (P.y - A.y) * u - (reduit ? 0 : 10 * 4 * u * (1 - u)) }; }
    if (!(E.finA && E.rattrapes && V.tombe)) pontVoyageur(c, P.x, P.y, pos < 0 ? .9 : s); }
  // en bas : le pont en cours (avec sa légende), ou le mot d'un pas
  const pill = (txt, col) => { const l = Math.min(300, txt.length * 7 + 26); c.fillStyle = "rgba(0,0,0,.62)"; avRond(c, 160 - l / 2, 372, l, 24, 12); c.fill(); avTexte(c, txt, 160, 384, 12, col); };
  const feu = G.enJeu && !E.finA && V.feu && h - V.feu < 2.2;
  if (feu) pill("❤️ Dernier cœur ! · 👀 retiens !", "#FFE27A");   // pendant les lettres de feu : la partie continue
  else if (V.msg && h - V.msg.h < 1.1) pill(V.msg.txt, V.msg.col);
  else if (G.enJeu || G.fin) pill("🌉 Pont " + (p.n + 1) + " · " + L + " rangs · " + K + " colonnes" + (montre ? " · 👀 retiens !" : ""), "#FFF3DA");
  // les bulles d'aide (une par nouveauté, la première fois) et les lettres de feu : dans la bande du haut, jamais sur le pont
  const bulle = (l1, l2) => { c.fillStyle = "rgba(0,0,0,.66)"; avRond(c, 12, 72, 296, 44, 12); c.fill(); avTexte(c, l1, 160, 87, 12, "#FFE27A"); avTexte(c, l2, 160, 103, 11, "#FFF3DA"); };
  if (G.enJeu && !E.finA) {
    if (V.feu && h - V.feu < 2.2) pontFeu(c, Math.min(1, (2.2 - (h - V.feu)) * 2));
    else if (p.n === 0 && E.b === 1 && t < p.Tc) bulle("👀 Retiens les dalles qui s'allument :", "le chemin sûr, de ton bord jusqu'à l'autre");
    else if (p.n === 0 && E.b === 1 && E.pos < 1) bulle("👣 Touche la colonne de la prochaine dalle,", "rang après rang. Mauvaise dalle = −1 ❤️");
    else if (p.K > (V.kVu || 3) && t < p.Tc) bulle("🧱 Le pont s'élargit :", p.K + " colonnes maintenant, retiens bien");
    else if (p.balrog && p.n === M.BALROG && t < p.Tc + p.D0 + 1500) bulle("🔥 Le Balrog : le pont s'effondre derrière toi.", "Traverse avant qu'il te rattrape (−1 ❤️)");
  }
  if (G.enJeu && t >= p.Tc && p.K > (V.kVu || 3)) V.kVu = p.K;   // la bulle « le pont s'élargit » : une fois par largeur (4, puis 5 colonnes)
}
pjEnregistrer("pont", {
  moteur: pjMoteurPont_,
  regles: ["👀 Les dalles sûres du pont s'allument une à une : retiens le chemin, de ton bord jusqu'à l'autre.",
    "👣 Puis traverse : touche la colonne de la bonne dalle, rang après rang : +1 par dalle franchie. Mauvaise dalle = −1 ❤️ (la bonne s'allume).",
    "🧱 Ponts plus longs, plus de colonnes, dalles montrées plus vite. Rien ne presse tant que le Balrog dort.",
    "🔥 Dès le 3e pont, le Balrog : le pont s'effondre derrière toi. Rattrapé = −1 ❤️ et un nouveau pont."],
  dessin: pontDessin,
  debut(G) { G.M = PJ_JEUX.pont.moteur(); },
  /** un doigt posé : la colonne la plus proche (sous la bande du haut) ; seulement quand on traverse */
  poser(G, x, y, stamp) {
    const E = G.E, p = E.p; if (!p || E.finA || E.t < p.Tc || y < 118) return;
    const CO = pontColonnes(p.K); let k = -1, d = 1e9; CO.x.forEach((cx, i) => { const e = Math.abs(cx - x); if (e < d) { d = e; k = i; } });
    if (d > CO.w / 2 + CO.g) return; G.noter([k], stamp);
  },
  evenement(G, ev) {
    const V = G.V;
    if (ev.k === "pont") { V.casses = []; V.tombe = false; if (ev.dernier && !V.feuVu) { V.feuVu = true; V.feu = G.horloge; pjSon("ver"); } else if (ev.n > 0) pjSon("mesure"); }
    else if (ev.k === "pas") { V.saut = { t: ev.t, de: ev.i - 1, b: G.E.b }; pjSon("battement"); }
    else if (ev.k === "traverse") { V.saut = null; V.msg = { txt: ev.sansFaute ? "✓ Pont traversé, sans faute !" : "✓ Pont traversé !", col: "#FFE27A", h: G.horloge }; pjSon("parfait"); }
    else if (ev.k === "faux") { V.casses.push({ i: ev.i, c: ev.c, b: G.E.b }); V.flash = .3; V.msg = { txt: "✗ Mauvaise dalle : −1 ❤️ (la bonne s'allume)", col: "#FFB27A", h: G.horloge }; pjSon("rate"); }
    else if (ev.k === "rattrape") { V.tombe = true; V.flash = .4; V.msg = { txt: "🔥 Rattrapé par l'effondrement : −1 ❤️", col: "#FFB27A", h: G.horloge }; pjSon("boum"); }
  },
  bilan(G) { const E = G.E, pl = n => n > 1 ? "s" : ""; return "👣 " + E.score + " dalle" + pl(E.score) + " franchie" + pl(E.score) + " · 🌉 " + E.ponts + " pont" + pl(E.ponts) + " traversé" + pl(E.ponts) + " · ✨ " + E.sansFaute + " sans faute"; }
});
