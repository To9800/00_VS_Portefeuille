/* Versus · 🃏 LE CHÂTEAU DE CARTES (EN RÉSERVE : hors calendrier depuis le 05/12/2026 · univers « Le pays des merveilles » ; revient en juillet 2027 habillé en 🎂 « La pièce montée », js/pj/piecemontee.js) · base commune : js/23-pj.js
   Le geste : TOUCHER POUR LÂCHER la carte qui se balance au bout de son ruban, au-dessus du château de la Reine. Elle tombe tout droit et
   se pose sur l'étage du dessus : la partie qui dépasse est COUPÉE (elle tombe), le château s'amincit à chaque imprécision.
   · Pose parfaite (à 6 px près du milieu) : la carte retrouve toute sa largeur (★).
   · Montée (Théo, 05/12/2026 : plus vite) : 5 cartes tranquilles, puis le balancement accélère vite (1,5 s par aller → 0,7 s à l'étage 16,
     puis 0,38 s), les cartes rapetissent (120 px → 60 px), dès l'étage 10 le vent de la Reine pousse la carte pendant sa chute (la flèche 💨
     en haut dit de quel côté et de combien).
   · 👑 Tous les 10 étages, la carte de la Reine tourne sur elle-même : lâchée de face et parfaite, elle compte 3 étages (★ pose royale).
   · Score = étages. Une carte qui ne touche plus le château (ou plus que 3 px) tombe : une vie (3 vies) ; le château, lui, reste.
   · Aucun compte à rebours : on lâche quand on veut. Toucher pendant une chute ne fait rien (ignoré, pas noté).
   · Le côté d'où part chaque carte et le vent sont tirés de la graine du mois ET de l'instant du dernier lâcher (Théo, 05/12/2026) : une
     partie différente à chaque fois, même difficulté.
   · Le serveur rejoue la partie avec les instants des touchers (app_scripts/versus/PJ_Cartes.js, copie exacte du bloc MOTEUR). */
"use strict";

/* <<MOTEUR-CARTES · copie EXACTE dans app_scripts/versus/PJ_Cartes.js (test : outils-tests/tpj-mars.js).
   Instants en ms entiers ; la position de la carte est un « aller-retour adouci » (polynôme : + − × ÷ seulement) ; les bords du château sont
   des multiples de 0,5 px (calcul exact partout). */
function pjMoteurCartes_() {
  const VIES = 3, DEBUT = 1000, CHUTE = 380, PAUSE = 320, A = 118, X0 = 160, TABLE = 150, TOL = 6, RECOUV = 3, ROYAL = 2, TOUR = 1300, FACE = 0.85, VENT_DEBUT = 10, VENT_PAS = 6;
  /** le rythme (Théo, 05/12/2026 : « au début il ne se passe rien ») : les CALME premières cartes (≈ 10 s) tranquilles, puis ça accélère vite */
  const CALME = 5;
  const demi = n => n < CALME ? 1500 : n < 16 ? 1500 - Math.floor(800 * (n - CALME) / 11) : Math.max(380, 700 - 6 * (n - 16));   // ms d'un aller : 1,5 s (5 cartes) → 0,7 s (étage 16) → 0,38 s (étage 69)
  const pleine = n => Math.max(60, 120 - Math.max(0, n - CALME));   // la largeur d'une carte neuve : 120 px → 60 px (étage 65)
  const venteux = n => Math.min(34, 10 + (n - VENT_DEBUT));        // px de vent au plus (à l'arrivée de la carte)
  const reine = n => (n + 1) % 10 === 0;
  function nouvelle(graine) {
    const E = { graine: graine, dernier: 0, t: 0, score: 0, vies: VIES, fini: false, fin: 0, n: 0,
      parfaits: 0, royales: 0, rates: 0, serie: 0, a: X0 - TABLE / 2, b: X0 + TABLE / 2, w: pleine(0), vent: 0, ventN: -1, tc: 0, cote: 0, P: 0, chute: null, ev: [] };
    carte(E, DEBUT); return E;
  }
  /** une carte neuve, accrochée à son ruban à l'instant tc (de quel côté elle part, à quelle vitesse ; le vent qui change tous les 6 étages) ;
      le côté et le vent sont tirés de la graine ET de l'instant du dernier lâcher (Théo, 05/12/2026 : une partie différente à chaque fois) */
  function carte(E, tc) {
    const r = pjAlea_(E.graine + '·carte·' + E.n + '·' + E.dernier);
    E.tc = tc; E.cote = r() < 0.5 ? 0 : 1; E.P = demi(E.n);
    if (E.n >= VENT_DEBUT && E.ventN !== E.n && (E.n - VENT_DEBUT) % VENT_PAS === 0) { E.ventN = E.n; const m = venteux(E.n), v = Math.round((r() * 2 - 1) * m); E.vent = v < 0 && v > -4 ? -4 : v >= 0 && v < 4 ? 4 : v; if (E.ev) E.ev.push({ k: 'vent', t: tc, v: E.vent }); }
    if (E.ev) E.ev.push({ k: 'carte', t: tc, reine: reine(E.n) });
  }
  /** le centre de la carte qui se balance, à t (t ≥ tc) */
  function x(E, t) { const P = E.P, u = ((t - E.tc) + E.cote * P) % (2 * P) / P, q = u < 1 ? u : 2 - u, s = q * q * (3 - 2 * q); return X0 + A * (2 * s - 1); }
  /** la carte de la Reine tourne sur elle-même : la part de sa largeur qu'on voit (1 = de face ; jamais moins de 0,2) */
  function face(E, t) { const v = (t - E.tc) % TOUR / TOUR, q = v < 0.5 ? 2 * v : 2 - 2 * v, s = q * q * (3 - 2 * q), f = 1 - 2 * s; return Math.max(0.2, f < 0 ? -f : f); }
  /** la carte arrive sur le château : posée (coupée si elle dépasse), parfaite, ou tombée */
  function poser(E) {
    const c = E.chute, T = c.t0 + CHUTE, m = (E.a + E.b) / 2, a0 = E.a, b0 = E.b, ca = c.x - c.w / 2, cb = c.x + c.w / 2; E.chute = null; E.t = Math.max(E.t, T);
    const lo = Math.max(a0, ca), hi = Math.min(b0, cb), ecart = c.x - m, parfait = hi - lo >= RECOUV && (ecart < 0 ? -ecart : ecart) <= TOL && (!c.reine || c.f >= FACE);   // parfait seulement si la carte touche vraiment le château
    if (parfait) { const W = pleine(E.n); E.a = m - W / 2; E.b = m + W / 2; E.w = W; E.n++; E.parfaits++; E.serie++; E.score += 1 + (c.reine ? ROYAL : 0); if (c.reine) E.royales++;
      if (E.ev) E.ev.push({ k: 'pose', t: T, parfait: true, reine: c.reine, a: E.a, b: E.b, ca: ca, cb: cb, n: E.n, serie: E.serie }); }
    else {
      if (hi - lo < RECOUV) { E.rates++; E.serie = 0; E.vies--; if (E.ev) E.ev.push({ k: 'tombe', t: T, ca: ca, cb: cb, reine: c.reine, vies: E.vies }); if (E.vies <= 0) { E.fini = true; E.fin = T; return; } }
      else { E.a = lo; E.b = hi; E.w = hi - lo; E.n++; E.serie = 0; E.score++; if (E.ev) E.ev.push({ k: 'pose', t: T, parfait: false, reine: c.reine, a: lo, b: hi, ca: ca, cb: cb, n: E.n }); } }
    carte(E, T + PAUSE);
  }
  function avancer(E, t) {
    while (!E.fini && E.chute && E.chute.t0 + CHUTE <= t) poser(E);
    if (E.fini) E.t = Math.max(E.t, E.fin); else if (t > E.t) E.t = t;
  }
  /** un toucher : g = [t] ; la carte part tout droit (le vent la pousse pendant sa chute) ; ignoré pendant une chute ou avant la carte */
  function geste(E, g) {
    if (E.fini) return false; avancer(E, g[0]); if (E.fini || E.chute || g[0] < E.tc) return false;
    const t = g[0], rn = reine(E.n), f = rn ? face(E, t) : 1, x0 = x(E, t); E.dernier = t;
    E.chute = { t0: t, x0: x0, x: Math.round((x0 + E.vent) * 2) / 2, w: rn ? Math.max(4, Math.round(E.w * f * 2) / 2) : E.w, f: f, reine: rn };
    if (E.ev) E.ev.push({ k: 'lache', t: t, x: E.chute.x, x0: x0, w: E.chute.w, reine: rn });
    return true;
  }
  /** le meilleur score possible à t ms : une carte lâchée dès qu'elle paraît, toutes parfaites, chaque carte de la Reine royale */
  function max(graine, t) { const n = t < DEBUT + CHUTE ? 0 : Math.floor((t - DEBUT - CHUTE) / (CHUTE + PAUSE)) + 1; return n + ROYAL * Math.floor(n / 10); }
  return { nouvelle: nouvelle, avancer: avancer, geste: geste, max: max, x: x, face: face, demi: demi, pleine: pleine, reine: reine, CALME: CALME,
    CHUTE: CHUTE, PAUSE: PAUSE, TOL: TOL, A: A, X0: X0, TABLE: TABLE, FACE: FACE, VENT_DEBUT: VENT_DEBUT };
}
/* MOTEUR-CARTES>> */

/* ---------- 🎨 le dessin (toile 320 × 400) : le jardin de la Reine au crépuscule, le château de cartes, la carte au bout de son ruban ---------- */
const PJC = { SY: 176, RAIL: 128, FH: 12, TABLE_Y: 342 };
/** le décor fixe (ciel, haies taillées, rosiers, château au loin), dessiné une fois */
function cartesFond(G) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), o = document.createElement("canvas"); o.width = G.W * dpr; o.height = G.H * dpr;
  const c = o.getContext("2d"); c.scale(dpr, dpr);
  const g = c.createLinearGradient(0, 0, 0, G.H); g.addColorStop(0, "#141A44"); g.addColorStop(.42, "#3A2F6E"); g.addColorStop(.7, "#9A4A6A"); g.addColorStop(.86, "#D98A6A"); g.addColorStop(1, "#E8B07A");
  c.fillStyle = g; c.fillRect(0, 0, G.W, G.H);
  const r = pjAlea_("étoiles·cartes"); c.fillStyle = "#FFF3D6"; for (let i = 0; i < 34; i++) { c.globalAlpha = .2 + r() * .5; c.fillRect(r() * G.W, r() * 150, 1.2, 1.2); } c.globalAlpha = 1;
  c.fillStyle = "#FFE7B0"; c.globalAlpha = .85; c.beginPath(); c.arc(56, 96, 15, 0, 7); c.fill(); c.fillStyle = "#3A2F6E"; c.beginPath(); c.arc(62, 92, 13, 0, 7); c.fill(); c.globalAlpha = 1;   // la lune
  // le château de la Reine au loin (tours et fanions en cœur)
  c.fillStyle = "#2A2258"; c.fillRect(196, 236, 96, 70); [[200, 214, 16], [228, 198, 18], [258, 206, 16], [284, 222, 14]].forEach(([x, y, w]) => { c.fillRect(x - w / 2, y, w, 80); c.beginPath(); c.moveTo(x - w / 2 - 3, y); c.lineTo(x, y - w * 1.4); c.lineTo(x + w / 2 + 3, y); c.fill(); });
  c.fillStyle = "#C8344A"; [[228, 172], [258, 183]].forEach(([x, y]) => { c.fillRect(x - .7, y, 1.4, 12); c.beginPath(); c.moveTo(x, y + 1); c.lineTo(x + 9, y + 4); c.lineTo(x, y + 7); c.fill(); });
  c.fillStyle = "#FFC94A"; [[228, 220], [258, 226], [212, 250], [246, 254], [276, 248]].forEach(([x, y]) => { c.globalAlpha = .75; c.fillRect(x - 1.5, y, 3, 5); }); c.globalAlpha = 1;
  // les haies taillées en boules et les rosiers (roses rouges et blanches, à moitié repeintes)
  c.fillStyle = "#1F3246"; c.beginPath(); c.moveTo(0, 300); for (let x = 0; x <= 320; x += 40) c.quadraticCurveTo(x + 20, 282, x + 40, 300); c.lineTo(320, 400); c.lineTo(0, 400); c.fill();
  [[22, 286], [298, 284], [70, 292], [252, 292]].forEach(([x, y]) => { c.fillStyle = "#24405A"; c.beginPath(); c.arc(x, y, 18, 0, 7); c.fill(); c.fillStyle = "#4A2E2A"; c.fillRect(x - 2, y + 14, 4, 18); });
  for (let i = 0; i < 26; i++) { const x = r() * 320, y = 288 + r() * 40; c.fillStyle = r() < .65 ? "#D23A50" : "#F6EEE6"; c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fill(); }
  // l'allée et la table de jeu (nappe à damier rouge et blanc, bord doré)
  c.fillStyle = "#C99A6A"; c.beginPath(); c.moveTo(110, 400); c.lineTo(140, 330); c.lineTo(180, 330); c.lineTo(210, 400); c.fill();
  return o;
}
/** une carte vue de profil (posée à plat) : x0..x1, haut y ; dos à losanges (bleu, rouge), liseré d'or ; reine = la carte d'or à couronne */
function cartesCarte(c, x0, x1, y, reine, eclat) {
  const w = x1 - x0, h = PJC.FH; if (w <= .5) return;
  c.fillStyle = reine ? "#F2C84B" : "#F7F1E4"; c.fillRect(x0, y, w, h);
  c.fillStyle = reine ? "#C8344A" : "#2F5FC4"; c.fillRect(x0 + 1.5, y + 2, Math.max(0, w - 3), h - 4);
  if (w > 8) { c.fillStyle = reine ? "#FFE58A" : "#C8344A"; for (let k = x0 + 5; k < x1 - 4; k += 9) { c.beginPath(); c.moveTo(k, y + h / 2); c.lineTo(k + 3, y + 3); c.lineTo(k + 6, y + h / 2); c.lineTo(k + 3, y + h - 3); c.fill(); } }
  c.strokeStyle = eclat ? "#FFF3B0" : "#D9A93A"; c.lineWidth = eclat ? 2 : 1; c.strokeRect(x0 + .5, y + .5, w - 1, h - 1);
}
/** les mots, couleurs et dessins remplaçables (un habillage, js/23-pj.js pjHabiller : G.skin) */
const CARTES_TXT = { ruban: "rgba(255,230,180,.75)", feuilles: "rgba(240,120,140,.55)", couronne: "👑",
  aide1: ["Touche l'écran pour lâcher la carte :", "elle tombe tout droit sur le château"], aide2: ["Ce qui dépasse est coupé et tombe :", "bien au milieu (★), la carte reprend sa largeur"],
  reine: ["👑 La carte de la Reine tourne sur elle-même :", "de face = 3 étages ; de profil, elle est étroite"], vent: ["💨 Le vent de la Reine pousse la carte vers la flèche :", "vise un peu à l'opposé"] };
/** la table (le pied du château), à la hauteur ty */
function cartesTable(c, M, ty) {
  c.fillStyle = "#7A3A2A"; c.fillRect(M.X0 - M.TABLE / 2 - 6, ty, M.TABLE + 12, 8); c.fillStyle = "#E0B23C"; c.fillRect(M.X0 - M.TABLE / 2 - 6, ty, M.TABLE + 12, 2);
  c.fillStyle = "#5A2A1E"; c.fillRect(M.X0 - 50, ty + 8, 8, 60); c.fillRect(M.X0 + 42, ty + 8, 8, 60);
}
/** le fil d'or où glisse le ruban */
function cartesRail(c, G) { c.fillStyle = "rgba(255,231,176,.55)"; c.fillRect(0, PJC.RAIL, G.W, 2); c.fillStyle = "#E0B23C"; c.fillRect(0, PJC.RAIL - 1, G.W, 1); }
/** la carte qui se balance (ou qui tourne, la carte de la Reine) au bout de son ruban */
function cartesBalance(G, c, cx, y, w, reine, f) {
  const R = PJC.RAIL, S = G.skin || {}, T = Object.assign({}, CARTES_TXT, S.txt), carte = S.carte || cartesCarte;
  c.strokeStyle = T.ruban; c.lineWidth = 1.5; c.beginPath(); c.moveTo(cx, R + 4); c.lineTo(cx - w / 4, y); c.moveTo(cx, R + 4); c.lineTo(cx + w / 4, y); c.stroke();
  c.fillStyle = "#E0B23C"; c.beginPath(); c.arc(cx, R + 3, 4, 0, 7); c.fill();
  if (reine) { const lw = w * f, vue = f >= PJ_JEUX.cartes.FACE_VUE; carte(c, cx - lw / 2, cx + lw / 2, y, true, vue);
    // 👑 le signe du moment « de face » : une couronne d'or qui brille SEULEMENT pendant cette fenêtre (terne le reste du temps)
    if (vue) { const p = reduit ? 1 : .8 + .2 * Math.sin(G.horloge * 18), g = c.createRadialGradient(cx, y - 12, 2, cx, y - 12, 22 * p);
      g.addColorStop(0, "rgba(255,226,122,.95)"); g.addColorStop(1, "rgba(255,200,60,0)"); c.fillStyle = g; c.beginPath(); c.arc(cx, y - 12, 22 * p, 0, 7); c.fill();
      c.strokeStyle = "#FFE27A"; c.lineWidth = 2; c.beginPath(); c.arc(cx, y - 12, 13, 0, 7); c.stroke(); avTexte(c, T.couronne, cx, y - 12, 17, "#fff"); }
    else { c.globalAlpha = .4; avTexte(c, T.couronne, cx, y - 10, 12, "#fff"); c.globalAlpha = 1; } }
  else carte(c, cx - w / 2, cx + w / 2, y, false);
}
function cartesDessin(G, c, dt) {
  const V = G.V, E = G.E, M = G.M || (G.M = PJ_JEUX.cartes.moteur()), t = G.enJeu || G.fin ? E.t : 0, h = G.horloge, FH = PJC.FH, S = G.skin || {}, T = Object.assign({}, CARTES_TXT, S.txt), carte = S.carte || cartesCarte;
  if (!V.fond) { V.fond = (S.fond || cartesFond)(G); V.etages = []; V.debris = []; V.msg = null; V.cam = 0; V.feuilles = Array.from({ length: 14 }, () => [Math.random() * 320, 140 + Math.random() * 220, .5 + Math.random()]); }
  c.drawImage(V.fond, 0, 0, G.W, G.H);
  // la caméra monte avec le château (le haut reste vers y = 280)
  const cible = Math.max(0, E.n * FH - 62); V.cam += (cible - V.cam) * Math.min(1, dt * 6); if (reduit) V.cam = cible;
  const Y = wy => wy + V.cam, haut = Y(PJC.TABLE_Y - E.n * FH);
  // 🍂 les pétales poussés par le vent de la Reine
  const v = E.vent || 0; c.fillStyle = T.feuilles;
  V.feuilles.forEach(p => { if (!reduit) { p[0] += (v * 3 + 8) * p[2] * dt; p[1] += 10 * dt; if (p[0] > 324) p[0] = -4; if (p[0] < -4) p[0] = 324; if (p[1] > 380) p[1] = 140; } c.fillRect(p[0], p[1], 3 * p[2] + 1, 2); });
  // la table (le pied du château) : elle descend avec la caméra
  const ty = Y(PJC.TABLE_Y);
  if (ty < 410) (S.table || cartesTable)(c, M, ty);
  // les étages (seulement ceux à l'écran)
  for (let i = Math.max(0, V.etages.length - 40); i < V.etages.length; i++) { const e = V.etages[i], y = Y(PJC.TABLE_Y - (i + 1) * FH); if (y > 404 || y < -14) continue;
    let x0 = e.a, x1 = e.b; if (e.reine && !reduit && G.enJeu) { const k = .82 + .18 * Math.abs(Math.cos(h * 2 + i)); const m = (x0 + x1) / 2; x0 = m - (m - x0) * k; x1 = m + (x1 - m) * k; }   // 👑 l'étage de la Reine tourne doucement sur lui-même
    carte(c, x0, x1, y, e.reine, e.parfait && h - e.h < .5); }
  // la carte : au bout du ruban, ou en train de tomber
  (S.rail || cartesRail)(c, G);
  if (G.enJeu && E.chute) { const u = Math.min(1, (t - E.chute.t0) / M.CHUTE), yy = PJC.SY + (haut - FH - PJC.SY) * u * u, xx = E.chute.x0 + (E.chute.x - E.chute.x0) * u;
    carte(c, xx - E.chute.w / 2, xx + E.chute.w / 2, yy, E.chute.reine); }
  else if (G.enJeu && t >= E.tc) { const rn = M.reine(E.n); cartesBalance(G, c, M.x(E, t), PJC.SY, E.w, rn, rn ? M.face(E, t) : 1); }
  else if (!G.enJeu && !G.fin) cartesBalance(G, c, M.X0 + (reduit ? 0 : Math.sin(h * 1.6) * 70), PJC.SY, E.w, false, 1);
  // les morceaux coupés qui tombent
  for (let i = V.debris.length - 1; i >= 0; i--) { const d = V.debris[i]; d.v -= dt; if (d.v <= 0) { V.debris.splice(i, 1); continue; } d.vy += 520 * dt; d.y += d.vy * dt; d.x += d.vx * dt; d.r += d.vr * dt;
    c.save(); c.globalAlpha = Math.min(1, d.v * 2); c.translate(d.x + d.w / 2, d.y + FH / 2); if (!reduit) c.rotate(d.r); carte(c, -d.w / 2, d.w / 2, -FH / 2, d.reine); c.restore(); } c.globalAlpha = 1;
  if (G.enJeu || G.fin) cartesVent(G, c, v, T);
  // le mot d'une pose (★ parfait, ✓, ✗), SOUS le haut du château : jamais sur la carte ni sur l'étage visé
  if (V.msg && h - V.msg.h < .8) { const a = Math.min(1, (1 - (h - V.msg.h) / .8) * 2), l = V.msg.txt.length * 7.6 + 22, y = Math.min(386, haut + 30);
    c.globalAlpha = a; c.fillStyle = "rgba(0,0,0,.55)"; avRond(c, 160 - l / 2, y - 12, l, 24, 12); c.fill(); avTexte(c, V.msg.txt, 160, y, 13, V.msg.col); c.globalAlpha = 1; }
  // les bulles d'aide : dans la bande du haut (sous la bulle des fantômes, au-dessus du fil d'or) : jamais sur la carte ni sur le château
  const bulle = (l1, l2) => { c.fillStyle = "rgba(0,0,0,.62)"; avRond(c, 12, 72, 296, 44, 12); c.fill(); avTexte(c, l1, 160, 87, 12, "#FFE27A"); avTexte(c, l2, 160, 103, 11, "#FFF3DA"); };
  if (G.enJeu) {
    if (t < 6000 && E.n < 2) bulle(T.aide1[0], T.aide1[1]);
    else if (E.n === 1 && E.parfaits === 0 && t < 14000) bulle(T.aide2[0], T.aide2[1]);
    else if (M.reine(E.n) && E.n < 10 && !E.chute) bulle(T.reine[0], T.reine[1]);
    else if (E.n >= M.VENT_DEBUT && E.n < M.VENT_DEBUT + 3) bulle(T.vent[0], T.vent[1]);
  }
}
/** 💨 le vent (en haut au centre, entre le score et les cœurs) : le sens ET la longueur de la flèche ; « calme » avant l'étage 12 */
function cartesVent(G, c, v, T) {
  const x = 175, y = 22; T = T || CARTES_TXT; c.fillStyle = "rgba(0,0,0,.45)"; avRond(c, x - 33, y - 12, 66, 24, 12); c.fill(); avTexte(c, "💨", x - 21, y, 11, "#fff");
  const L = Math.min(30, Math.abs(v) * .85), s = v < 0 ? -1 : 1;
  if (L >= 3) { c.strokeStyle = "#FFE7B0"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x + 8 - s * L / 2, y); c.lineTo(x + 8 + s * L / 2, y); c.stroke(); c.fillStyle = "#FFE7B0"; c.beginPath(); c.moveTo(x + 8 + s * (L / 2 + 6), y); c.lineTo(x + 8 + s * L / 2, y - 5); c.lineTo(x + 8 + s * L / 2, y + 5); c.fill(); }
  else avTexte(c, "calme", x + 8, y, 10, "#FFE7B0");
}
function cartesDebris(G, x0, x1, y, reine, vx) { if (x1 - x0 < 1) return; G.V.debris.push({ x: x0, y: y, w: x1 - x0, vx: vx, vy: -30, r: 0, vr: vx > 0 ? 3 : -3, v: 1.2, reine: reine }); }
pjEnregistrer("cartes", {
  moteur: pjMoteurCartes_,
  FACE_VUE: .85,
  regles: ["🃏 Touche l'écran pour lâcher la carte qui se balance : elle tombe tout droit sur ton château.",
    "✂️ Ce qui dépasse est coupé et tombe. Bien au milieu (★) : la carte reprend toute sa largeur. Carte qui rate le château = −1 ❤️",
    "💨 Ça accélère, les cartes rapetissent, puis le vent de la Reine pousse la carte vers la flèche : vise un peu à l'opposé.",
    "👑 Toutes les 10 cartes, la carte de la Reine tourne : de face et au milieu = 3 étages ; de profil, elle est étroite et ton château aussi."],
  dessin: cartesDessin,
  debut(G) { G.M = PJ_JEUX.cartes.moteur(); },
  evenement(G, ev) {
    const V = G.V, FH = PJC.FH, yTop = PJC.TABLE_Y - (G.E.n) * FH + V.cam;
    if (ev.k === "lache") pjSon("lancer");
    else if (ev.k === "pose") { V.etages.push({ a: ev.a, b: ev.b, reine: ev.reine, parfait: ev.parfait, h: G.horloge });
      const y = yTop;   // le nouvel étage
      if (!ev.parfait) { if (ev.ca < ev.a) cartesDebris(G, ev.ca, ev.a, y, ev.reine, -60); if (ev.cb > ev.b) cartesDebris(G, ev.b, ev.cb, y, ev.reine, 60); }
      V.msg = ev.parfait ? { txt: ev.reine ? "👑 ★ POSE ROYALE · +3 étages" : "★ PARFAIT : toute sa largeur", col: "#FFE27A", h: G.horloge } : { txt: "✓ +1 étage", col: "#BFE6FF", h: G.horloge };
      if (ev.parfait) { pjSon("parfait"); if (ev.reine) pjSon("ralenti", .08); } else pjSon("touche"); }
    else if (ev.k === "tombe") { cartesDebris(G, ev.ca, ev.cb, yTop - FH, ev.reine, ev.ca + ev.cb > 320 ? 50 : -50); V.flash = .35; V.msg = { txt: "✗ À côté du château : −1 ❤️", col: "#FFB27A", h: G.horloge }; pjSon("rate"); pjSon("boum", .05); pjVibrer(ev.vies === 1 ? [60, 40, 120] : 40); }
  },
  bilan(G) { const E = G.E, pl = n => n > 1 ? "s" : ""; return "🏰 " + E.n + " carte" + pl(E.n) + " posée" + pl(E.n) + " · ★ " + E.parfaits + " parfaite" + pl(E.parfaits) + " · 👑 " + E.royales + " royale" + pl(E.royales) + (E.royales ? " (+" + 2 * E.royales + " étages)" : ""); }
});
