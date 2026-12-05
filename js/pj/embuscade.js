/* Versus · 🗡️ L'EMBUSCADE FREMEN (petit jeu n°2 de janvier 2027, du 19 à la fin du mois · univers Dune) · base commune : js/23-pj.js
   Le geste : TIRER LÀ OÙ LA CIBLE SERA. Les ornithoptères Harkonnen traversent le ciel ; on touche l'endroit visé, le couteau (krys) met
   0,5 s à y arriver : il faut viser devant eux.
   · Montée : droits d'abord (lents), puis en biais et en courbe, plus rapides, parfois deux à la fois ; dès 50 s, un vent de sable pousse le
     couteau (la flèche 💨 en haut dit de quel côté et à quelle force : vise contre le vent).
   · Points : un ornithoptère abattu 1 ; en plein cœur 2, et le temps ralentit une seconde (tout va deux fois moins vite).
   · Un couteau perdu, ou un ornithoptère qui s'échappe = un manqué ; 3 manqués d'affilée = une vie (3 vies). Un couteau toutes les 0,3 s au plus.
   · Le serveur rejoue la partie avec les instants et les endroits des tirs (app_scripts/versus/PJ_Embuscade.js, copie exacte du bloc MOTEUR). */
"use strict";

/* <<MOTEUR-EMBUSCADE · copie EXACTE dans app_scripts/versus/PJ_Embuscade.js (test : outils-tests/tpj-janvier.js).
   Le temps du MONDE (w) avance comme le temps de jeu (t), sauf pendant le ralenti (moitié moins vite) ; tous les instants restent des multiples
   de 0,25 ms (calcul exact, quel que soit le découpage en images). Positions : courbes de Bézier (+ − × seulement). */
function pjMoteurEmbuscade_() {
  const VIES = 3, MANQUES = 3, VOL = 500, R = 24, RC = 8, RECHARGE = 300, RALENTI = 1000, X0 = 160, Y0 = 350, PLAFOND_Y = 300, VENT_DEBUT = 50000, VENT_PAS = 7000;
  const intervalle = w => Math.max(600, 1700 - Math.floor(w * 10 / 1000));      // ms entre deux ornithoptères : 1,7 s → 0,6 s (vers 1 min 50)
  const traversee = w => Math.max(1200, 3400 - Math.floor(w * 16 / 1000));      // ms pour traverser : 3,4 s → 1,2 s (vers 2 min 17)
  /** le prochain ornithoptère (ou deux) : droit, en biais, puis en courbe, de plus en plus marquée */
  function lancerOrni(E, w) {
    const rp = E.rp, g = rp() < .5, y0 = 70 + Math.floor(rp() * 150), r1 = rp(), r2 = rp(), r3 = rp(), d = traversee(w);
    let y1 = y0, cy = y0;
    if (w >= 25000) { if (r1 < .5) y1 = Math.max(60, Math.min(240, y0 + Math.floor((r2 - .5) * 120))); else { const am = w < 60000 ? 40 + 50 * r2 : 60 + 70 * r2; cy = Math.max(-20, Math.min(330, y0 + (r3 < .5 ? -am : am) * 2)); y1 = Math.max(60, Math.min(240, y0 + Math.floor((rp() - .5) * 80))); } }
    E.ornis.push({ id: E.n++, t0: w, d: d, x0: g ? -30 : 350, y0: y0, cx: 160, cy: cy, x1: g ? 350 : -30, y1: y1, mort: -1 });
  }
  function nouvelle(graine) {
    const E = { graine: graine, rp: pjAlea_(graine), rv: pjAlea_(graine + '·vent'), t: 0, w: 0, lent: 0, vies: VIES, manques: 0, score: 0, abattus: 0, coeurs: 0,
      fini: false, fin: 0, ornis: [], couteaux: [], vents: [], prochain: 1200, dernierTir: -1e9, n: 0, ev: [] };
    return E;
  }
  /** la position d'un ornithoptère au temps du monde w (null hors de sa traversée) */
  function pos(o, w) { const u = (w - o.t0) / o.d; if (u < 0 || u > 1) return null; const a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, c = u * u; return { x: a * o.x0 + b * o.cx + c * o.x1, y: a * o.y0 + b * o.cy + c * o.y1, u: u }; }
  /** le vent (px/s) au temps du monde w : par paliers de 7 s, avec 1 s de passage d'un palier à l'autre */
  function vent(E, w) {
    if (w < VENT_DEBUT) return 0; const k = Math.floor((w - VENT_DEBUT) / VENT_PAS);
    while (E.vents.length <= k) { const j = E.vents.length, am = Math.min(80, 30 + j * 5); E.vents.push(Math.round((E.rv() * 2 - 1) * am)); }
    const v = E.vents[k], av = k ? E.vents[k - 1] : 0, f = (w - VENT_DEBUT - k * VENT_PAS) / 1000; return f >= 1 ? v : av + (v - av) * f;
  }
  function manque(E, k, x, y) {
    E.manques++; if (E.ev) E.ev.push({ k: k, t: E.t, x: x, y: y, manques: E.manques });
    if (E.manques >= MANQUES) { E.manques = 0; E.vies--; if (E.ev) E.ev.push({ k: 'vie', t: E.t, vies: E.vies }); if (E.vies <= 0) { E.fini = true; E.fin = E.t; } }
  }
  /** le prochain événement du monde : un couteau qui arrive, un ornithoptère qui s'échappe, un nouveau qui part */
  function prochain(E) {
    let b = { w: E.prochain, k: 'orni' };
    for (const c of E.couteaux) if (c.wa < b.w) b = { w: c.wa, k: 'couteau', c: c };
    for (const o of E.ornis) if (o.mort < 0 && o.t0 + o.d < b.w) b = { w: o.t0 + o.d, k: 'fuite', o: o };
    return b;
  }
  function traiter(E, ev) {
    if (ev.k === 'orni') { lancerOrni(E, ev.w); if (ev.w >= 60000 && E.rp() < Math.min(.6, (ev.w - 60000) / 150000)) E.prochain = ev.w + 350; else E.prochain = ev.w + intervalle(ev.w); return; }
    if (ev.k === 'fuite') { ev.o.mort = ev.w; ev.o.fui = 1; manque(E, 'fuite', ev.o.x1, ev.o.y1); return; }
    const c = ev.c; E.couteaux.splice(E.couteaux.indexOf(c), 1);
    let best = null, bd = R * R + 1;
    for (const o of E.ornis) { if (o.mort >= 0) continue; const p = pos(o, ev.w); if (!p) continue; const dx = p.x - c.x, dy = p.y - c.y, d2 = dx * dx + dy * dy; if (d2 < bd) { bd = d2; best = o; } }
    if (!best) { manque(E, 'perdu', c.x, c.y); return; }
    const coeur = bd <= RC * RC; best.mort = ev.w; E.manques = 0; E.abattus++; E.score += coeur ? 2 : 1;
    if (coeur) { E.coeurs++; E.lent = E.t + RALENTI; }
    if (E.ev) E.ev.push({ k: coeur ? 'coeur' : 'abattu', t: E.t, x: c.x, y: c.y, o: best });
  }
  function avancer(E, t) {
    while (!E.fini && E.t < t) {
      const f = E.lent > E.t ? .5 : 1, lim = f < 1 ? Math.min(t, E.lent) : t, wLim = E.w + (lim - E.t) * f, ev = prochain(E);
      if (ev.w <= wLim) { E.t = E.t + (ev.w - E.w) / f; E.w = ev.w; traiter(E, ev); continue; }
      E.t = lim; E.w = wLim;
    }
    for (let i = E.ornis.length - 1; i >= 0; i--) if (E.ornis[i].mort >= 0 && E.w - E.ornis[i].mort > 1500) E.ornis.splice(i, 1);   // les vieux s'en vont
  }
  /** un tir : g = [t, x, y] ; le couteau part du Fremen et arrive 0,5 s (du monde) plus tard, poussé par le vent */
  function geste(E, g) {
    if (E.fini) return false; avancer(E, g[0]); if (E.fini) return false;   // après la fin : ignoré
    if (E.t - E.dernierTir < RECHARGE) { if (E.ev) E.ev.push({ k: 'recharge', t: E.t }); return false; }   // ignoré : pas noté dans les gestes
    E.dernierTir = E.t;
    const y = Math.min(PLAFOND_Y, g[2]), x = g[1] + vent(E, E.w) * VOL / 1000;
    E.couteaux.push({ wl: E.w, wa: E.w + VOL, x: x, y: y, xv: g[1] });
    if (E.ev) E.ev.push({ k: 'tir', t: E.t, x: x, y: y });
  }
  /** le meilleur score possible à t ms : chaque ornithoptère parti d'ici là, abattu en plein cœur (le ralenti ne fait jamais partir plus d'ornithoptères) */
  function max(graine, t) { const E = nouvelle(graine); let n = 0; while (E.prochain <= t) { const w = E.prochain; lancerOrni(E, w); n++; if (w >= 60000 && E.rp() < Math.min(.6, (w - 60000) / 150000)) E.prochain = w + 350; else E.prochain = w + intervalle(w); } return 2 * n; }
  return { nouvelle: nouvelle, avancer: avancer, geste: geste, max: max, pos: pos, vent: vent, VOL: VOL, R: R, RC: RC, X0: X0, Y0: Y0, PLAFOND_Y: PLAFOND_Y, RECHARGE: RECHARGE };
}
/* MOTEUR-EMBUSCADE>> */

/* ---------- 🎨 le dessin : le ciel d'Arrakis au couchant, les ornithoptères, le Fremen caché derrière son rocher ---------- */
function embFond(G, c) {
  const V = G.V;
  if (!V.fond) { const g = c.createLinearGradient(0, 0, 0, G.H); g.addColorStop(0, "#3B1C2E"); g.addColorStop(.45, "#B5583A"); g.addColorStop(.7, "#E8A05A"); g.addColorStop(.71, "#D79A5A"); g.addColorStop(1, "#B9773F"); V.fond = g; }
  c.fillStyle = V.fond; c.fillRect(0, 0, G.W, G.H);
  c.fillStyle = "#FFE2A8"; c.globalAlpha = .9; c.beginPath(); c.arc(262, 98, 18, 0, 7); c.fill(); c.globalAlpha = 1;   // le soleil
  c.fillStyle = "#8E4E35"; c.beginPath(); c.moveTo(0, 292); c.lineTo(36, 262); c.lineTo(70, 276); c.lineTo(118, 244); c.lineTo(160, 270); c.lineTo(212, 250); c.lineTo(262, 274); c.lineTo(320, 256); c.lineTo(320, 400); c.lineTo(0, 400); c.fill();   // la falaise du sietch
  c.fillStyle = "#C98B4E"; c.beginPath(); c.moveTo(0, 318); c.quadraticCurveTo(110, 296, 200, 316); c.quadraticCurveTo(270, 330, 320, 310); c.lineTo(320, 400); c.lineTo(0, 400); c.fill();
}
/** un ornithoptère Harkonnen (ailes battantes, cockpit) ; dir = 1 vers la droite */
function embOrni(c, x, y, dir, h, ralenti) {
  const b = reduit ? 0 : Math.sin(h * (ralenti ? 14 : 30)) * 6;
  c.save(); c.translate(x, y); c.scale(dir, 1);
  c.fillStyle = "rgba(30,20,30,.25)"; c.beginPath(); c.moveTo(-8, -3); c.lineTo(-30, -14 - b); c.lineTo(-26, -6 - b); c.closePath(); c.fill();
  c.fillStyle = "#2E2A33"; c.beginPath(); c.moveTo(-4, -4); c.lineTo(-26, -12 - b); c.lineTo(20, -12 - b); c.lineTo(6, -4); c.closePath(); c.fill();   // les ailes
  c.fillStyle = "#4D4757"; c.beginPath(); c.ellipse(0, 0, 18, 7, 0, 0, 7); c.fill();
  c.fillStyle = "#7B1F2A"; c.fillRect(-18, -2, 8, 4);   // la queue aux couleurs Harkonnen
  c.fillStyle = "#F2B33D"; c.beginPath(); c.ellipse(10, -1.5, 5, 3.4, 0, 0, 7); c.fill();   // le cockpit
  c.strokeStyle = "#1A161E"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-6, 6); c.lineTo(-9, 11); c.moveTo(6, 6); c.lineTo(9, 11); c.stroke();
  c.restore();
}
/** le couteau (krys, lame laiteuse) en vol */
function embCouteau(c, x, y, a) {
  c.save(); c.translate(x, y); c.rotate(a);
  c.fillStyle = "#F3EEDF"; c.beginPath(); c.moveTo(12, 0); c.quadraticCurveTo(2, -5, -6, -2); c.lineTo(-6, 2); c.quadraticCurveTo(2, 3, 12, 0); c.fill();
  c.fillStyle = "#5A3A22"; c.fillRect(-11, -2, 6, 4); c.restore();
}
function embFremen(G, c) {
  const x = 160, y = 360, V = G.V, k = V.bras > 0 ? V.bras / .18 : 0;
  c.fillStyle = "#6E4A2E"; c.beginPath(); c.moveTo(118, 400); c.lineTo(126, 372); c.lineTo(150, 362); c.lineTo(196, 366); c.lineTo(206, 400); c.fill();   // le rocher
  c.fillStyle = "#5C5246"; avRond(c, x - 10, y - 14, 20, 26, 8); c.fill();
  c.fillStyle = G.couleur; c.beginPath(); c.arc(x, y - 20, 9, 0, 7); c.fill(); c.fillStyle = "#1E1A16"; c.beginPath(); c.arc(x, y - 21, 4.6, 0, 7); c.fill();
  c.fillStyle = "#6FB7FF"; c.fillRect(x - 3.2, y - 22.4, 2, 1.6); c.fillRect(x + 1.2, y - 22.4, 2, 1.6);
  c.save(); c.translate(x + 8, y - 12); c.rotate(-.6 - k * 1.2); c.fillStyle = "#5C5246"; c.fillRect(0, -2.5, 16, 5); c.restore();   // le bras qui lance
}
/** 💨 la manche à air du vent (en haut au centre) : le sens ET la longueur de la flèche */
function embVent(G, c, v) {
  if (!v && G.t * 1000 < 46000) return;
  const x = 160, y = 82, L = Math.min(54, Math.abs(v) * .7), s = v < 0 ? -1 : 1;
  c.fillStyle = "rgba(0,0,0,.45)"; avRond(c, x - 66, y - 13, 132, 26, 13); c.fill();
  avTexte(c, "💨", x - 50, y, 13, "#fff");
  if (L > 3) { c.strokeStyle = "#FFE7B0"; c.lineWidth = 3; c.beginPath(); c.moveTo(x - s * L / 2 + 8, y); c.lineTo(x + s * L / 2 + 8, y); c.stroke(); c.fillStyle = "#FFE7B0"; c.beginPath(); c.moveTo(x + s * (L / 2 + 8) + 8, y); c.lineTo(x + s * L / 2 + 8, y - 6); c.lineTo(x + s * L / 2 + 8, y + 6); c.fill(); }
  else avTexte(c, "calme", x + 10, y, 11, "#FFE7B0");
}
/** les 3 couteaux des « manqués d'affilée » (en haut à gauche, sous le score) : plein = pas encore manqué, barré = manqué */
function embManques(G, c) {
  const m = G.E.manques; c.fillStyle = "rgba(0,0,0,.45)"; avRond(c, 8, 40, 86, 22, 11); c.fill();
  for (let i = 0; i < 3; i++) { const x = 24 + i * 24, y = 51; if (i < m) { c.globalAlpha = .9; c.strokeStyle = "#FFB27A"; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x - 6, y - 6); c.lineTo(x + 6, y + 6); c.moveTo(x + 6, y - 6); c.lineTo(x - 6, y + 6); c.stroke(); c.globalAlpha = 1; }
    else embCouteau(c, x, y, -.6); }
}
function embDessin(G, c, dt) {
  const V = G.V, E = G.E, M = G.M || (G.M = PJ_JEUX.embuscade.moteur()), w = E.w, ralenti = E.lent > E.t;
  if (!V.ecl) { V.ecl = []; V.msg = null; V.bras = 0; V.grains = Array.from({ length: 26 }, () => [Math.random() * 320, 90 + Math.random() * 230, .5 + Math.random()]); }
  if (V.bras > 0) V.bras = Math.max(0, V.bras - dt);
  embFond(G, c);
  const v = M.vent(E, w);
  c.fillStyle = "rgba(255,225,170,.5)"; V.grains.forEach(g => { if (!reduit) { g[0] += (v * 1.4 + 20) * g[2] * dt * (ralenti ? .5 : 1); if (g[0] > 324) g[0] = -4; if (g[0] < -4) g[0] = 324; } c.fillRect(g[0], g[1], 2.2 * g[2] + (Math.abs(v) > 30 ? 4 : 0), 1.3); });
  // 🎯 l'aide de départ (les 20 premières secondes) : où sera chaque ornithoptère quand le couteau arrivera
  for (const o of E.ornis) { if (o.mort >= 0) continue; const p = M.pos(o, w); if (!p) continue;
    if (G.enJeu && w < 20000) { const q = M.pos(o, w + M.VOL) || M.pos(o, o.t0 + o.d); c.globalAlpha = Math.min(1, (20000 - w) / 4000) * .8; c.strokeStyle = "#FFF3DA"; c.lineWidth = 1.5; c.setLineDash([3, 4]); c.beginPath(); c.arc(q.x, q.y, M.R, 0, 7); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; }
    const q = M.pos(o, w + 16) || p; embOrni(c, p.x, p.y, q.x >= p.x ? 1 : -1, G.horloge + o.id, ralenti); }
  for (const o of E.ornis) if (o.mort >= 0 && !o.fui) { const age = (w - o.mort) / 1000, p = M.pos(o, o.mort); if (!p || age > 1.2) continue;   // il tombe en fumée
    c.globalAlpha = Math.max(0, 1 - age); c.save(); c.translate(p.x, p.y + age * age * 160); c.rotate(age * 3); embOrni(c, 0, 0, 1, 0, true); c.restore();
    c.fillStyle = "rgba(60,50,50,.5)"; c.beginPath(); c.arc(p.x - 6, p.y + age * 60, 8 + age * 14, 0, 7); c.fill(); c.globalAlpha = 1; }
  for (const k of E.couteaux) { const u = (w - k.wl) / M.VOL, x = M.X0 + (k.x - M.X0) * u, y = M.Y0 + (k.y - M.Y0) * u - 40 * u * (1 - u) * 4;
    c.strokeStyle = "rgba(255,240,210,.5)"; c.lineWidth = 2; c.setLineDash([2, 5]); c.beginPath(); c.arc(k.x, k.y, 5, 0, 7); c.stroke(); c.setLineDash([]);
    embCouteau(c, x, y, Math.atan2(k.y - M.Y0, k.x - M.X0) + u * 12); }
  embFremen(G, c);
  for (let i = V.ecl.length - 1; i >= 0; i--) { const p = V.ecl[i]; p.v -= dt; if (p.v <= 0) { V.ecl.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 200 * dt; c.globalAlpha = Math.min(1, p.v * 2.5); c.fillStyle = p.col; c.fillRect(p.x, p.y, 3, 3); }
  c.globalAlpha = 1;
  if (ralenti) { c.fillStyle = "rgba(120,190,255,.12)"; c.fillRect(0, 0, G.W, G.H); c.fillStyle = "rgba(0,0,0,.5)"; avRond(c, 100, 112, 120, 24, 12); c.fill(); avTexte(c, "⏳ RALENTI", 160, 124, 13, "#BFE6FF"); }
  if (V.msg && G.horloge - V.msg.h < .7) { const a = 1 - (G.horloge - V.msg.h) / .7, y0 = V.msg.y - 26 < 152 ? V.msg.y + 34 : V.msg.y - 26, y = y0 - (1 - a) * 14, l = V.msg.txt.length * 8 + 18;   // jamais sur « ⏳ RALENTI » (en haut) : dessous l'impact s'il est trop haut
    c.globalAlpha = a; c.fillStyle = "rgba(0,0,0,.45)"; avRond(c, V.msg.x - l / 2, y - 12, l, 24, 12); c.fill(); avTexte(c, V.msg.txt, V.msg.x, y, 14, V.msg.col); c.globalAlpha = 1; }
  if (G.enJeu || G.fin) { embVent(G, c, v); embManques(G, c); }
  // les bulles d'aide, en bas (sur le sol) pour ne jamais cacher le ciel ; calées sur le temps du MONDE (comme le vent, ralenti compris)
  const bulle = (l1, l2, c1) => { c.fillStyle = "rgba(0,0,0,.6)"; avRond(c, 14, 280, 292, 44, 12); c.fill(); avTexte(c, l1, 160, 295, 12, c1); avTexte(c, l2, 160, 311, 11, "#FFF3DA"); };
  if (G.enJeu && w < 5000) bulle("Touche le cercle pointillé :", "il SERA là quand ton couteau arrive", "#FFF3DA");
  else if (G.enJeu && w >= 20000 && w < 24000) bulle("🎯 Plus de cercle", "vise devant lui tout seul", "#FFD36E");
  else if (G.enJeu && w >= 48000 && w < 53000) bulle("💨 Le vent se lève : il pousse ton couteau", "vise à l'opposé de la flèche (en haut)", "#FFD36E");
}
function embEclats(G, x, y, col, n) { if (reduit) return; for (let i = 0; i < n; i++) G.V.ecl.push({ x, y, vx: (Math.random() - .5) * 240, vy: -40 - Math.random() * 140, v: .5 + Math.random() * .4, col }); }
pjEnregistrer("embuscade", {
  moteur: pjMoteurEmbuscade_,
  regles: ["🗡️ Touche le ciel là où l'ornithoptère SERA : ton couteau met ½ seconde à y arriver.",
    "🎯 En plein cœur : 2 points, et le temps ralentit une seconde.",
    "💨 Plus tard, le vent pousse ton couteau : vise contre la flèche du haut.",
    "✗ Couteau perdu ou ornithoptère échappé : un couteau se barre en haut à gauche. 3 barrés d'affilée = une vie."],
  dessin: embDessin,
  debut(G) { G.M = PJ_JEUX.embuscade.moteur(); },
  evenement(G, ev) {
    const V = G.V;
    if (ev.k === "tir") { V.bras = .18; pjSon("lancer"); }
    else if (ev.k === "abattu" || ev.k === "coeur") { const c = ev.k === "coeur"; V.msg = { txt: c ? "★ EN PLEIN CŒUR +2" : "✓ +1", col: c ? "#FFD36E" : "#BFE6FF", x: avBorne(ev.x, 95, 225), y: avBorne(ev.y, 125, 290), h: G.horloge };   // le texte reste dans la toile
      embEclats(G, ev.x, ev.y, c ? "#FFD36E" : "#FFB27A", c ? 18 : 10); pjSon("touche"); pjSon("boum", .05); if (c) pjSon("ralenti", .1); }
    else if (ev.k === "perdu" || ev.k === "fuite") { V.msg = { txt: ev.k === "fuite" ? "✗ ÉCHAPPÉ" : "✗ MANQUÉ", col: "#FFB27A", x: avBorne(ev.x, 95, 225), y: avBorne(ev.y, 125, 290), h: G.horloge }; pjSon("rate"); }
    else if (ev.k === "vie") { V.flash = .35; pjSon("boum"); pjVibrer(ev.vies === 1 ? [60, 40, 120] : 40); }
  },
  bilan(G) { const E = G.E; return "🗡️ " + E.abattus + " ornithoptère" + (E.abattus > 1 ? "s" : "") + " abattu" + (E.abattus > 1 ? "s" : "") + " · ★ " + E.coeurs + " en plein cœur"; }
});
