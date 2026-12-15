/* Versus · 🗡️ L'EMBUSCADE FREMEN (EN RÉSERVE : hors calendrier depuis le 05/12/2026 · univers Dune ; revient en juin 2027 habillé en ⚔️ « Le sabre lancé », js/pj/sabrelance.js) · base commune : js/23-pj.js
   Le geste : TOUCHER L'ORNITHOPTÈRE. Les ornithoptères Harkonnen traversent le ciel ; on touche l'un d'eux (ou juste devant lui), le couteau
   (krys) y vole en 0,3 s ; s'il touche un ornithoptère À L'ÉCRAN, même en chemin, celui-ci tombe (Théo, 05/12/2026). Pas de cible dessinée :
   l'anticipation fait partie du jeu ; une courte traînée derrière chaque ornithoptère montre seulement d'où il vient.
   · Rythme (Théo, 05/12/2026 : « au début il ne se passe rien ») : 12 s tranquilles, puis ils accélèrent vite, et de plus en plus sans palier
     (15/12/2026 : une très bonne partie dure ~3 min, plus 4 min) ; en biais et en courbe dès 14 s,
     parfois deux à la fois dès 30 s ; dès 36 s, un vent de sable courbe le couteau (la flèche 💨 en haut dit de quel côté et à quelle force :
     vise contre le vent).
   · Points : un ornithoptère abattu 1 ; en plein cœur 2, et le temps ralentit une seconde (tout va deux fois moins vite).
   · Un couteau perdu, ou un ornithoptère qui s'échappe = un manqué ; 3 manqués d'affilée = une vie (3 vies). Un couteau toutes les 0,3 s au plus.
   · Chaque ornithoptère est tiré de la graine du mois ET de l'instant du dernier tir, le vent de l'instant du 1er tir (Théo, 05/12/2026) :
     une partie différente à chaque fois, même difficulté.
   · Le serveur rejoue la partie avec les instants et les endroits des tirs (app_scripts/versus/PJ_Embuscade.js, copie exacte du bloc MOTEUR). */
"use strict";

/* <<MOTEUR-EMBUSCADE · copie EXACTE dans app_scripts/versus/PJ_Embuscade.js (test : outils-tests/tpj-janvier.js).
   Le temps du MONDE (w) avance comme le temps de jeu (t), sauf pendant le ralenti (moitié moins vite) ; tous les instants restent des multiples
   de 0,25 ms (calcul exact, quel que soit le découpage en images). Positions : courbes de Bézier (+ − × seulement).
   🎯 Règle de Théo (05/12/2026) : si le couteau touche À L'ÉCRAN un ornithoptère, il est abattu. Le couteau est suivi pendant TOUT son vol
   (toutes les millisecondes du monde, sur la trajectoire même qui est dessinée : couteau()), et la zone de touche englobe le dessin entier de
   l'ornithoptère (ailes, ombre de l'aile, pattes : la boîte ZONE) agrandi du dessin du couteau (12,5 px) et de ce qu'il parcourt en 1 ms (2,5 px). */
function pjMoteurEmbuscade_() {
  const VIES = 3, MANQUES = 3, VOL = 300, RC = 10, RECHARGE = 300, RALENTI = 1000, X0 = 160, Y0 = 350, PLAFOND_Y = 300, ARC = 100, PAS = 1;
  const ZONE = { av: 21, ar: 31, haut: 21, bas: 13, k: 15 };   // le dessin de l'ornithoptère (devant / derrière / dessus / dessous) ; k = le couteau
  const CALME = 12000, COURBES = 14000, DOUBLES = 30000, VENT_DEBUT = 36000, VENT_PAS = 6000;
  const intervalle = w => Math.max(450, 1400 - Math.floor(Math.max(0, w - CALME) * 27 / 1000));   // ms entre deux ornithoptères : 1,4 s pendant les 12 premières s, puis 0,45 s dès 47 s
  /** ms pour traverser : 3 s (12 premières s), 0,9 s à 36 s ; puis ils accélèrent DE PLUS EN PLUS, sans palier (Théo, 15/12/2026 : « après
      4 minutes, c'est un peu long ; au bout de 30 à 40 secondes ça doit commencer à accélérer, et de plus en plus » ; avant, un palier à 0,6 s
      de 2 min 12 à 4 min) : 0,8 s à 1 min, 0,65 s à 1 min 30, 0,46 s à 2 min, 0,2 s dès 2 min 32 (temps du monde : le ralenti le retarde).
      Mesuré aux robots : débutant ~40 s, moyen ~1 min 05, bon ~1 min 50, humain parfait (réaction 0,25 s) ~2 min 50 ; même un robot qui
      réagit en 1 ms perd avant 4 min 30 : une partie ne dure jamais sans fin */
  const traversee = w => w < 36000 ? 3000 - Math.floor(Math.max(0, w - CALME) * 88 / 1000)
    : Math.max(200, 888 - Math.floor((w - 36000) * 3 / 1000) - Math.floor((w - 36000) * (w - 36000) / 40000000));
  /** le prochain ornithoptère (ou deux) : droit, en biais, puis en courbe, de plus en plus marquée */
  function lancerOrni(E, w) {
    const rp = pjAlea_(E.graine + '·orni·' + E.n + '·' + E.dernierTir), g = rp() < .5, y0 = 70 + Math.floor(rp() * 150), r1 = rp(), r2 = rp(), r3 = rp(), d = traversee(w);
    let y1 = y0, cy = y0;
    if (w >= COURBES) { if (r1 < .5) y1 = Math.max(60, Math.min(240, y0 + Math.floor((r2 - .5) * 120))); else { const am = w < 45000 ? 40 + 50 * r2 : 60 + 70 * r2; cy = Math.max(-20, Math.min(330, y0 + (r3 < .5 ? -am : am) * 2)); y1 = Math.max(60, Math.min(240, y0 + Math.floor((rp() - .5) * 80))); } }
    E.ornis.push({ id: E.n++, t0: w, d: d, x0: g ? -30 : 350, y0: y0, cx: 160, cy: cy, x1: g ? 350 : -30, y1: y1, dir: g ? 1 : -1, mort: -1 });
  }
  /** le moment du prochain ornithoptère (parfois deux presque ensemble, de plus en plus souvent après 30 s) */
  function suivant(E, w) { return w >= DOUBLES && pjAlea_(E.graine + '·double·' + E.n + '·' + E.dernierTir)() < Math.min(.6, (w - DOUBLES) / 90000) ? w + 350 : w + intervalle(w); }
  function nouvelle(graine) {
    const E = { graine: graine, premier: 0, t: 0, w: 0, lent: 0, vies: VIES, manques: 0, score: 0, abattus: 0, coeurs: 0,
      fini: false, fin: 0, ornis: [], couteaux: [], prochain: 900, dernierTir: -1e9, n: 0, ev: [] };
    return E;
  }
  /** la position d'un ornithoptère au temps du monde w (null hors de sa traversée) */
  function pos(o, w) { const u = (w - o.t0) / o.d; if (u < 0 || u > 1) return null; const a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, c = u * u; return { x: a * o.x0 + b * o.cx + c * o.x1, y: a * o.y0 + b * o.cy + c * o.y1, u: u }; }
  /** la position du couteau c au temps du monde w : celle qui est DESSINÉE. Il part du Fremen, monte en léger arc vers l'endroit touché, et le
      vent le pousse de côté de plus en plus (la courbe se voit) : il arrive à l'endroit touché + la poussée du vent */
  function couteau(c, w) { const u = (w - c.wl) / VOL; return { x: X0 + (c.xv - X0) * u + c.dv * u * u, y: Y0 + (c.y - Y0) * u - ARC * u * (1 - u), u: u }; }
  /** le couteau au point (x, y) touche-t-il l'ornithoptère o au point p ? (la boîte du dessin, tournée dans son sens, agrandie de ZONE.k) */
  function dansZone(o, p, x, y) {
    const dx = (x - p.x) * o.dir, dy = y - p.y, ex = dx > ZONE.av ? dx - ZONE.av : dx < -ZONE.ar ? -ZONE.ar - dx : 0, ey = dy > ZONE.bas ? dy - ZONE.bas : dy < -ZONE.haut ? -ZONE.haut - dy : 0;
    return ex * ex + ey * ey <= ZONE.k * ZONE.k;
  }
  /** le vent (px/s) au temps du monde w : par paliers de 6 s, avec 1 s de passage d'un palier à l'autre */
  function vent(E, w) {
    if (w < VENT_DEBUT) return 0; const k = Math.floor((w - VENT_DEBUT) / VENT_PAS);
    const vk = j => Math.round((pjAlea_(E.graine + '·vent·' + j + '·' + E.premier)() * 2 - 1) * Math.min(160, 35 + j * 7));   // tiré de la graine et de l'instant du 1er tir ; de plus en plus fort, jusqu'à 160 (équilibre du 12/12/2026 : avant, 80)
    const v = vk(k), av = k ? vk(k - 1) : 0, f = (w - VENT_DEBUT - k * VENT_PAS) / 1000; return f >= 1 ? v : av + (v - av) * f;
  }
  function manque(E, k, x, y) {
    E.manques++; if (E.ev) E.ev.push({ k: k, t: E.t, x: x, y: y, manques: E.manques });
    if (E.manques >= MANQUES) { E.manques = 0; E.vies--; if (E.ev) E.ev.push({ k: 'vie', t: E.t, vies: E.vies }); if (E.vies <= 0) { E.fini = true; E.fin = E.t; } }
  }
  /** le prochain événement du monde : un pas d'un couteau en vol, un ornithoptère qui s'échappe, un nouveau qui part */
  function prochain(E) {
    let b = { w: E.prochain, k: 'orni' };
    for (const c of E.couteaux) if (c.wp < b.w) b = { w: c.wp, k: 'couteau', c: c };
    for (const o of E.ornis) if (o.mort < 0 && o.t0 + o.d < b.w) b = { w: o.t0 + o.d, k: 'fuite', o: o };
    return b;
  }
  function traiter(E, ev) {
    if (ev.k === 'orni') { lancerOrni(E, ev.w); E.prochain = suivant(E, ev.w); return; }
    if (ev.k === 'fuite') { ev.o.mort = ev.w; ev.o.fui = 1; manque(E, 'fuite', ev.o.x1, ev.o.y1); return; }
    const c = ev.c, k = couteau(c, ev.w); let n = 0;
    for (const o of E.ornis) { if (o.mort >= 0) continue; const p = pos(o, ev.w); if (!p || !dansZone(o, p, k.x, k.y)) continue;
      // touché ! en plein cœur si l'endroit visé (vent compris) était pile là où l'ornithoptère serait passé à l'arrivée du couteau
      const q = pos(o, c.wa), coeur = !!q && (q.x - c.xa) * (q.x - c.xa) + (q.y - c.y) * (q.y - c.y) <= RC * RC;
      o.mort = ev.w; n++; E.abattus++; E.score += coeur ? 2 : 1;
      if (coeur) { E.coeurs++; E.lent = E.t + RALENTI; }
      if (E.ev) E.ev.push({ k: coeur ? 'coeur' : 'abattu', t: E.t, x: k.x, y: k.y, o: o }); }
    if (n) { E.manques = 0; E.couteaux.splice(E.couteaux.indexOf(c), 1); return; }
    if (c.wp >= c.wa) { E.couteaux.splice(E.couteaux.indexOf(c), 1); manque(E, 'perdu', k.x, k.y); return; }
    c.wp = Math.min(c.wa, c.wp + PAS);
  }
  function avancer(E, t) {
    while (!E.fini && E.t < t) {
      const f = E.lent > E.t ? .5 : 1, lim = f < 1 ? Math.min(t, E.lent) : t, wLim = E.w + (lim - E.t) * f, ev = prochain(E);
      if (ev.w <= wLim) { E.t = E.t + (ev.w - E.w) / f; E.w = ev.w; traiter(E, ev); continue; }
      E.t = lim; E.w = wLim;
    }
    for (let i = E.ornis.length - 1; i >= 0; i--) if (E.ornis[i].mort >= 0 && E.w - E.ornis[i].mort > 1500) E.ornis.splice(i, 1);   // les vieux s'en vont
  }
  /** un tir : g = [t, x, y] ; le couteau part du Fremen vers l'endroit touché et y arrive 0,3 s (du monde) plus tard, poussé par le vent */
  function geste(E, g) {
    if (E.fini) return false; avancer(E, g[0]); if (E.fini) return false;   // après la fin : ignoré
    if (E.t - E.dernierTir < RECHARGE) { if (E.ev) E.ev.push({ k: 'recharge', t: E.t }); return false; }   // ignoré : pas noté dans les gestes
    E.dernierTir = E.t; if (!E.premier) E.premier = E.t;
    const y = Math.min(PLAFOND_Y, g[2]), xv = Math.min(320, g[1]), dv = vent(E, E.w) * VOL / 1000;
    E.couteaux.push({ wl: E.w, wa: E.w + VOL, wp: E.w + PAS, xv: xv, dv: dv, xa: xv + dv, y: y });
    if (E.ev) E.ev.push({ k: 'tir', t: E.t, x: xv + dv, y: y });
  }
  /** le meilleur score possible à t ms : chaque ornithoptère parti d'ici là, abattu en plein cœur (le ralenti ne fait jamais partir plus d'ornithoptères) */
  function max(graine, t) { let w = 900, n = 0; while (w <= t) { n++; w = w >= DOUBLES ? w + 350 : w + intervalle(w); } return 2 * n; }   // au plus serré (des doubles à chaque fois : ils dépendent des tirs)
  return { nouvelle: nouvelle, avancer: avancer, geste: geste, max: max, pos: pos, couteau: couteau, dansZone: dansZone, vent: vent, ZONE: ZONE,
    VOL: VOL, RC: RC, X0: X0, Y0: Y0, PLAFOND_Y: PLAFOND_Y, RECHARGE: RECHARGE, CALME: CALME, COURBES: COURBES, DOUBLES: DOUBLES, VENT_DEBUT: VENT_DEBUT };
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
function embVent(G, c, v, T) {
  T = T || EMB_TXT;
  if (!v && G.E.w < G.M.VENT_DEBUT - 4000) return;
  const x = 160, y = 82, L = Math.abs(v) < 4.3 ? 0 : Math.min(54, 6 + Math.abs(v) * .3), s = v < 0 ? -1 : 1;   // la longueur dit la force, jusqu'au vent le plus fort (160 px/s)
  c.fillStyle = "rgba(0,0,0,.45)"; avRond(c, x - 66, y - 13, 132, 26, 13); c.fill();
  avTexte(c, T.ventIco, x - 50, y, 13, "#fff");
  if (L > 3) { c.strokeStyle = "#FFE7B0"; c.lineWidth = 3; c.beginPath(); c.moveTo(x - s * L / 2 + 8, y); c.lineTo(x + s * L / 2 + 8, y); c.stroke(); c.fillStyle = "#FFE7B0"; c.beginPath(); c.moveTo(x + s * (L / 2 + 8) + 8, y); c.lineTo(x + s * L / 2 + 8, y - 6); c.lineTo(x + s * L / 2 + 8, y + 6); c.fill(); }
  else avTexte(c, T.calme, x + 10, y, 11, "#FFE7B0");
}
/** les 3 couteaux des « manqués d'affilée » (en haut à gauche, sous le score) : plein = pas encore manqué, barré = manqué */
function embManques(G, c) {
  const m = G.E.manques, couteau = (G.skin && G.skin.couteau) || embCouteau; c.fillStyle = "rgba(0,0,0,.45)"; avRond(c, 8, 40, 86, 22, 11); c.fill();
  for (let i = 0; i < 3; i++) { const x = 24 + i * 24, y = 51; if (i < m) { c.globalAlpha = .9; c.strokeStyle = "#FFB27A"; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x - 6, y - 6); c.lineTo(x + 6, y + 6); c.moveTo(x + 6, y - 6); c.lineTo(x - 6, y + 6); c.stroke(); c.globalAlpha = 1; }
    else couteau(c, x, y, -.6, 0); }
}
/** les mots et couleurs du dessin (un habillage, js/23-pj.js pjHabiller, peut les remplacer : G.skin.txt) */
const EMB_TXT = { grains: "rgba(255,225,170,.5)", trainee: "rgba(255,236,200,.75)", fumee: "rgba(60,50,50,.5)", ralenti: "⏳ RALENTI", voile: "rgba(120,190,255,.12)", calme: "calme",
  aide: ["🗡️ Touche un ornithoptère", "ton couteau y vole aussitôt"], vite: ["⚡ Ils accélèrent !", "touche un peu devant eux, dans leur sens"], vent: ["💨 Le vent se lève : il courbe ton couteau", "vise à l'opposé de la flèche (en haut)"], ventIco: "💨" };
function embDessin(G, c, dt) {
  const V = G.V, E = G.E, M = G.M || (G.M = PJ_JEUX.embuscade.moteur()), w = E.w, ralenti = E.lent > E.t, S = G.skin || {}, T = Object.assign({}, EMB_TXT, S.txt), orni = S.cible || embOrni, couteau = S.couteau || embCouteau;
  if (!V.ecl) { V.ecl = []; V.msg = null; V.bras = 0; V.grains = Array.from({ length: 26 }, () => [Math.random() * 320, 90 + Math.random() * 230, .5 + Math.random()]); }
  if (V.bras > 0) V.bras = Math.max(0, V.bras - dt);
  (S.fond || embFond)(G, c);
  const v = M.vent(E, w);
  c.fillStyle = T.grains; V.grains.forEach(g => { if (!reduit) { g[0] += (v * 1.4 + 20) * g[2] * dt * (ralenti ? .5 : 1); if (g[0] > 324) g[0] = -4; if (g[0] < -4) g[0] = 324; } c.fillRect(g[0], g[1], 2.2 * g[2] + (Math.abs(v) > 30 ? 4 : 0), 1.3); });
  // 💨 une courte traînée de poussière DERRIÈRE chaque ornithoptère (d'où il vient : sa direction), jamais une cible
  c.fillStyle = T.trainee;
  for (const o of E.ornis) { if (o.mort >= 0) continue; for (let i = 1; i <= 4; i++) { const q = M.pos(o, w - i * 55); if (!q) break; c.globalAlpha = .34 - i * .07; c.beginPath(); c.arc(q.x - o.dir * 24, q.y + 1, 4.2 - i * .6, 0, 7); c.fill(); } }
  c.globalAlpha = 1;
  for (const o of E.ornis) { if (o.mort >= 0) continue; const p = M.pos(o, w); if (p) orni(c, p.x, p.y, o.dir, G.horloge + o.id, ralenti); }
  for (const o of E.ornis) if (o.mort >= 0 && !o.fui) { const age = (w - o.mort) / 1000, p = M.pos(o, o.mort); if (!p || age > 1.2) continue;   // il tombe en fumée
    c.globalAlpha = Math.max(0, 1 - age); c.save(); c.translate(p.x, p.y + age * age * 160); c.rotate(age * 3 * o.dir); orni(c, 0, 0, o.dir, 0, true); c.restore();
    c.fillStyle = T.fumee; c.beginPath(); c.arc(p.x - 6, p.y + age * 60, 8 + age * 14, 0, 7); c.fill(); c.globalAlpha = 1; }
  // le couteau, dessiné EXACTEMENT là où le moteur le suit (M.couteau : la même trajectoire, vent compris), jusqu'à l'impact
  for (const k of E.couteaux) { const p = M.couteau(k, w), a = M.couteau(k, w - 12); couteau(c, p.x, p.y, Math.atan2(p.y - a.y, p.x - a.x) + p.u * 9, G.horloge); }
  (S.tireur || embFremen)(G, c);
  for (let i = V.ecl.length - 1; i >= 0; i--) { const p = V.ecl[i]; p.v -= dt; if (p.v <= 0) { V.ecl.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 200 * dt; c.globalAlpha = Math.min(1, p.v * 2.5); c.fillStyle = p.col; c.fillRect(p.x, p.y, 3, 3); }
  c.globalAlpha = 1;
  if (ralenti) { c.fillStyle = T.voile; c.fillRect(0, 0, G.W, G.H); c.fillStyle = "rgba(0,0,0,.5)"; avRond(c, 100, 112, 120, 24, 12); c.fill(); avTexte(c, T.ralenti, 160, 124, 13, "#BFE6FF"); }
  if (V.msg && G.horloge - V.msg.h < .7) { const a = 1 - (G.horloge - V.msg.h) / .7, y0 = V.msg.y - 26 < 152 ? V.msg.y + 34 : V.msg.y - 26, y = y0 - (1 - a) * 14, l = V.msg.txt.length * 8 + 18;   // jamais sur « ⏳ RALENTI » (en haut) : dessous l'impact s'il est trop haut
    c.globalAlpha = a; c.fillStyle = "rgba(0,0,0,.45)"; avRond(c, V.msg.x - l / 2, y - 12, l, 24, 12); c.fill(); avTexte(c, V.msg.txt, V.msg.x, y, 14, V.msg.col); c.globalAlpha = 1; }
  if (G.enJeu || G.fin) { embVent(G, c, v, T); embManques(G, c); }
  // les bulles d'aide, en bas (sur le sol) pour ne jamais cacher le ciel ; calées sur le temps du MONDE (comme le vent, ralenti compris)
  const bulle = (l1, l2, c1) => { c.fillStyle = "rgba(0,0,0,.6)"; avRond(c, 14, 280, 292, 44, 12); c.fill(); avTexte(c, l1, 160, 295, 12, c1); avTexte(c, l2, 160, 311, 11, "#FFF3DA"); };
  if (G.enJeu && w < 5000) bulle(T.aide[0], T.aide[1], "#FFF3DA");
  else if (G.enJeu && w >= M.CALME && w < M.CALME + 4000) bulle(T.vite[0], T.vite[1], "#FFD36E");
  else if (G.enJeu && w >= M.VENT_DEBUT - 1000 && w < M.VENT_DEBUT + 4000) bulle(T.vent[0], T.vent[1], "#FFD36E");
}
function embEclats(G, x, y, col, n) { if (reduit) return; for (let i = 0; i < n; i++) G.V.ecl.push({ x, y, vx: (Math.random() - .5) * 240, vy: -40 - Math.random() * 140, v: .5 + Math.random() * .4, col }); }
pjEnregistrer("embuscade", {
  moteur: pjMoteurEmbuscade_,
  regles: ["🗡️ Touche un ornithoptère : ton couteau y vole. S'il le touche, même en chemin, il tombe.",
    "🎯 Ils accélèrent vite : touche un peu devant eux. Pile au bon endroit : en plein cœur, 2 points et le temps ralentit.",
    "💨 Plus tard, le vent courbe ton couteau : vise contre la flèche du haut.",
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
