/* Versus · ✨ LE VIF D'OR (EN RÉSERVE : hors calendrier depuis le 05/12/2026 · univers « L'école des sorciers » ; revient en août 2027 habillé en 🔦 « La lueur dans le noir », js/pj/lueur.js) · base commune : js/23-pj.js
   Le geste : GARDER LE DOIGT SUR UNE CIBLE QUI ZIGZAGUE. Le vif d'or file au-dessus du terrain ; ton filet d'attrapeur est juste AU-DESSUS
   de ton doigt (le doigt ne cache jamais le vif). Tant que le vif est dans le cercle du filet, la jauge de capture monte ; pleine, c'est une
   capture complète (+100). Lâché trop longtemps, la jauge se vide : le vif s'échappe (une vie).
   · Les cognards (boulets noirs, annoncés par une flèche ⚠ au bord) foncent sur le vif : s'ils touchent ton filet, une vie. Lâche (lève le
     doigt) ou écarte-toi le temps qu'ils passent.
   · Montée (Théo, 05/12/2026 : plus vite) : 10 s de prise en main, puis le vif accélère et tourne de plus en plus sec ; des cognards dès
     11 s, de plus en plus souvent ; dès 24 s il disparaît par instants (une lueur seulement) ; la jauge se vide de plus en plus vite.
   · Points : 1 par vingtième de seconde collé au vif (20 par seconde) + 100 par capture complète. 3 vies.
   · Trajet du vif et des cognards : tirés de la graine du mois ET du dernier geste, instant et case du doigt (une partie différente à chaque fois, même
     difficulté). Le serveur rejoue la partie avec les positions du doigt notées
     (app_scripts/versus/PJ_Vif.js, copie exacte du bloc MOTEUR). */
"use strict";

/* <<MOTEUR-VIF · copie EXACTE dans app_scripts/versus/PJ_Vif.js (test : outils-tests/tpj-fevrier.js).
   Le temps avance par pas de 50 ms (des multiples exacts : le découpage en images ne change rien). Un geste = [t, v] : v = la case du filet
   (64 colonnes de 5 px × 62 lignes de 6,5 px : v = colonne × 64 + ligne) ou 4095 = doigt levé. L'appli note une case au plus toutes les
   0,1 s (0,125 s après 1 min, 0,16 s après 2 min 30) : le serveur voit exactement le même doigt que l'appli. */
function pjMoteurVif_() {
  const AVANCE = 3000, VIES = 3, PAS = 50, R = 38, RC = 24, J0 = 400, JMAX = 1000, JCAP = 700, GAIN = 6, BONUS = 100, ETOURDI = 700, LEVE = 4095, DEBUT = 1500, CHOC = 350;
  const X0 = 40, X1 = 280, Y0 = 84, Y1 = 296;
  /** le rythme (Théo, 05/12/2026 : « au début il ne se passe rien ») : 10 s de prise en main, puis l'horloge de la difficulté (dd) tourne
      3 fois plus vite que le temps de jeu jusqu'à 39 s, puis 0,6 fois ; les cognards arrivent à COGNARDS, le vif disparaît par instants dès INVIS
      (bulles à ces moments) */
  const CALME = 10000, VITE = 30, VITE2 = 6, T2 = 39000, COGNARDS = 11000, INVIS = 24000;
  const dd = t => t <= CALME ? t : t <= T2 ? CALME + Math.floor((t - CALME) * VITE / 10) : CALME + Math.floor((T2 - CALME) * VITE / 10) + Math.floor((t - T2) * VITE2 / 10);
  const dureeSeg = t => Math.max(340, 1400 - Math.floor(dd(t) * 6 / 1000));                 // ms d'un zig : 1,4 s → 0,34 s
  const biais = t => dd(t) < 20000 ? 0.6 : Math.max(-0.7, 0.6 - (dd(t) - 20000) / 75000);   // il continue tout droit (+) puis repart en arrière (−)
  const ecart = t => 45 + Math.min(55, Math.floor(dd(t) / 2500));                            // px de hasard à chaque zig
  const lisse = t => dd(t) < 30000 ? 1 : Math.max(0, 1 - (dd(t) - 30000) / 90000);          // virages ralentis au début, secs ensuite
  const declin = t => Math.min(13, 5 + Math.floor(dd(t) / 18000));                           // la jauge se vide plus vite
  const alerte = t => Math.max(600, 950 - Math.floor(Math.max(0, dd(t) - 12000) / 300));     // ms d'annonce d'un cognard (la flèche au bord), jamais moins de 0,6 s
  const traversee = t => Math.max(780, 1500 - Math.floor(Math.max(0, dd(t) - 12000) * 5 / 1000));        // ms pour traverser l'écran
  const entreCognards = t => Math.max(2000, 5600 - Math.floor(Math.max(0, dd(t) - 12000) * 22 / 1000));  // ms entre deux cognards : 5,6 s → 2 s
  function nouvelle(graine) {
    const E = { graine: graine, dernier: 0, t: 0, k: 0, vies: VIES,
      score: 0, colles: 0, captures: 0, chocs: 0, echappes: 0, jauge: J0, fini: false, fin: 0, v: LEVE, doigt: null, etourdi: 0, colle: false, vis: true,
      wp: [{ x: 160, y: 190, t: 0 }, { x: 160, y: 190, t: DEBUT }], iw: 0, inv: [], ii: 0, cog: [], cProchain: COGNARDS, n: 0, ev: [] };
    return E;
  }
  /** le trajet du vif (des zigs), tiré à l'avance jusqu'à t : chaque zig vient de la graine ET de l'instant du dernier geste du doigt (Théo,
      05/12/2026 : une partie différente à chaque fois). Il n'est tiré qu'au début d'un pas (AVANCE ms d'avance, voir pas) : l'appli et le
      serveur le tirent donc au même moment de la partie, avec le même dernier geste. */
  function etendre(E, t) {
    while (E.wp[E.wp.length - 1].t < t) {
      const a = E.wp[E.wp.length - 1], p = E.wp[E.wp.length - 2], b = biais(a.t), e = ecart(a.t), rv = pjAlea_(E.graine + '·zig·' + E.wp.length + '·' + E.dernier), r1 = rv(), r2 = rv();
      let x = a.x + (a.x - p.x) * b + (r1 * 2 - 1) * e, y = a.y + (a.y - p.y) * b + (r2 * 2 - 1) * e;
      x = x < X0 ? X0 + (X0 - x) / 2 : x > X1 ? X1 - (x - X1) / 2 : x; y = y < Y0 ? Y0 + (Y0 - y) / 2 : y > Y1 ? Y1 - (y - Y1) / 2 : y;
      x = Math.max(X0, Math.min(X1, x)); y = Math.max(Y0, Math.min(Y1, y));
      const dx = x - a.x, dy = y - a.y; if ((dx < 0 ? -dx : dx) + (dy < 0 ? -dy : dy) < 40) { x = a.x + (a.x < 160 ? 60 : -60); }
      E.wp.push({ x: x, y: y, t: a.t + dureeSeg(a.t) });
    }
  }
  /** la position du vif à t (t jamais avant le pas en cours) */
  function vif(E, t) {
    etendre(E, t + 1); let i = E.iw; while (E.wp[i + 1].t <= t) i++;
    const a = E.wp[i], b = E.wp[i + 1], u = (t - a.t) / (b.t - a.t), s = u * u * (3 - 2 * u), k = lisse(a.t), w = k * s + (1 - k) * u;
    return { x: a.x + (b.x - a.x) * w, y: a.y + (b.y - a.y) * w };
  }
  /** le vif est-il visible à t ? (dès INVIS, il disparaît par instants : 0,4 s, puis jusqu'à 1 s) */
  function visible(E, t) {
    if (t < INVIS) return true;
    while (!E.inv.length || E.inv[E.inv.length - 1].a <= t) { const d = E.inv.length ? E.inv[E.inv.length - 1].b : INVIS, a = d + 3500 + Math.floor(pjAlea_(E.graine + '·lueur·' + E.inv.length + '·' + E.dernier)() * 3500);
      E.inv.push({ a: a, b: a + 400 + Math.min(600, Math.floor((a - INVIS) / 100)) }); }
    while (E.ii < E.inv.length - 1 && E.inv[E.ii].b <= t) E.ii++;
    const w = E.inv[E.ii]; return !(t >= w.a && t < w.b);
  }
  /** un cognard : il entre par un bord et passe là où le vif sera au milieu de sa traversée */
  function lancerCognard(E, ts) {
    const rc = pjAlea_(E.graine + '·cognard·' + E.n + '·' + E.dernier), te = ts + alerte(ts), D = traversee(ts), P = vif(E, te + Math.floor(D / 2)), g = rc() < 0.5, ye = Math.max(40, Math.min(360, P.y + (rc() - 0.5) * 200));
    const ex = g ? -24 : 344; E.cog.push({ id: E.n++, ts: ts, te: te, D: D, x0: ex, y0: ye, x1: 2 * P.x - ex, y1: 2 * P.y - ye, choc: 0 });
    E.cProchain = ts + entreCognards(ts);
  }
  function cognard(c, t) { const u = (t - c.te) / c.D; return u < 0 || u > 1 ? null : { x: c.x0 + (c.x1 - c.x0) * u, y: c.y0 + (c.y1 - c.y0) * u }; }
  function vie(E, T, k) { E.vies--; if (E.ev) E.ev.push({ k: k, t: T, vies: E.vies }); if (E.vies <= 0) { E.fini = true; E.fin = T; } }
  /** un pas de 50 ms */
  function pas(E, T) {
    etendre(E, T + AVANCE);   // le trajet tiré d'avance (plus loin que tout ce qu'on lui demande : cognards ≤ 2,5 s, dessin)
    const vis = E.parfait || visible(E, T), P = vif(E, T); E.vis = vis;
    if (E.parfait) { if (vis) { E.score++; E.jauge += GAIN; if (E.jauge >= JMAX) { E.jauge -= JCAP; E.score += BONUS; } } return; }
    while (E.cProchain <= T) lancerCognard(E, E.cProchain);
    for (let i = E.cog.length - 1; i >= 0; i--) if (T > E.cog[i].te + E.cog[i].D) E.cog.splice(i, 1);
    const f = E.doigt && T >= E.etourdi ? E.doigt : null;
    if (f) for (const c of E.cog) { const q = cognard(c, T); if (!q) continue; const dx = q.x - f.x, dy = q.y - f.y;
      if (dx * dx + dy * dy <= RC * RC) { c.choc = T; E.chocs++; E.etourdi = T + ETOURDI; E.jauge -= CHOC; if (E.ev) E.ev.push({ k: 'cognard', t: T, x: q.x, y: q.y }); break; } }
    const g = E.doigt && T >= E.etourdi ? E.doigt : null, dx = g ? P.x - g.x : 0, dy = g ? P.y - g.y : 0;
    E.colle = !!g && vis && dx * dx + dy * dy <= R * R;
    if (E.colle) { E.score++; E.colles++; E.jauge += GAIN;
      if (E.jauge >= JMAX) { E.jauge -= JCAP; E.captures++; E.score += BONUS; if (E.ev) E.ev.push({ k: 'capture', t: T, x: P.x, y: P.y, n: E.captures }); } }
    else if (vis && T >= DEBUT) E.jauge -= declin(T);
    if (E.jauge <= 0) { E.echappes++; E.jauge = J0; if (E.ev) E.ev.push({ k: 'echappe', t: T, x: P.x, y: P.y }); vie(E, T, 'vie'); }
  }
  function avancer(E, t) {
    while (!E.fini && E.k * PAS <= t) { const T = E.k * PAS; pas(E, T); E.k++; if (!E.fini) { while (E.iw < E.wp.length - 2 && E.wp[E.iw + 1].t <= T) E.iw++; } }
    if (E.fini) E.t = Math.max(E.t, E.fin); else if (t > E.t) E.t = t;
  }
  /** le doigt : g = [t, case] (4095 = levé) ; une case identique à la précédente est ignorée (pas notée) */
  function geste(E, g) {
    if (E.fini) return false; avancer(E, g[0]); if (E.fini) return false;
    const v = g[1]; if (!(v >= 0 && v <= LEVE) || v === E.v) return false;
    E.v = v; E.dernier = g[0] * 4096 + v; E.doigt = v === LEVE ? null : { x: Math.floor(v / 64) * 5 + 2.5, y: (v % 64) * 6.5 + 3 };
    return true;
  }
  /** la case du filet (x, y en px de la toile 320 × 400) */
  function coder(x, y) { return Math.max(0, Math.min(63, Math.round((x - 2.5) / 5))) * 64 + Math.max(0, Math.min(61, Math.round((y - 3) / 6.5))); }
  /** le meilleur score possible à t ms : collé au vif à chaque pas, sans jamais un cognard (ses disparitions dépendent des gestes : on les oublie, c'est un plafond) */
  function max(graine, t) { const E = nouvelle(graine); E.parfait = true; E.ev = null; avancer(E, t); return E.score; }
  return { nouvelle: nouvelle, avancer: avancer, geste: geste, max: max, coder: coder, vif: vif, visible: visible, cognard: cognard, alerte: alerte,
    CALME: CALME, COGNARDS: COGNARDS, INVIS: INVIS, R: R, RC: RC, JMAX: JMAX, JCAP: JCAP, LEVE: LEVE, DEBUT: DEBUT, PAS: PAS, BONUS: BONUS };
}
/* MOTEUR-VIF>> */

/* ---------- 🎨 le dessin (toile 320 × 400) : le terrain de vol au crépuscule, le vif d'or, le filet au-dessus du doigt ---------- */
const VIF = { DECAL: 56 };   // le filet est 56 px AU-DESSUS du doigt (au doigt) ; à la souris, pile sous le pointeur
/** le décor fixe, dessiné une fois dans une toile à part */
function vifFond(G) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), o = document.createElement("canvas"); o.width = G.W * dpr; o.height = G.H * dpr;
  const c = o.getContext("2d"); c.scale(dpr, dpr);
  const g = c.createLinearGradient(0, 0, 0, G.H); g.addColorStop(0, "#151B45"); g.addColorStop(.45, "#4B3F7A"); g.addColorStop(.72, "#C9805A"); g.addColorStop(.76, "#5E7A4A"); g.addColorStop(1, "#3E5A33");
  c.fillStyle = g; c.fillRect(0, 0, G.W, G.H);
  const r = pjAlea_("étoiles·vif"); c.fillStyle = "#FFF6D8"; for (let i = 0; i < 40; i++) { c.globalAlpha = .2 + r() * .5; c.fillRect(r() * G.W, r() * 150, 1.2, 1.2); } c.globalAlpha = 1;
  // le château sur sa colline, au loin
  c.fillStyle = "#2A2650"; c.beginPath(); c.moveTo(0, 292); c.quadraticCurveTo(90, 250, 190, 276); c.quadraticCurveTo(260, 290, 320, 270); c.lineTo(320, 310); c.lineTo(0, 310); c.fill();
  [[118, 232, 12], [138, 214, 14], [160, 236, 10], [176, 222, 12]].forEach(([x, y, w]) => { c.fillRect(x - w / 2, y, w, 50); c.beginPath(); c.moveTo(x - w / 2 - 3, y); c.lineTo(x, y - w * 1.6); c.lineTo(x + w / 2 + 3, y); c.fill(); });
  c.fillStyle = "#FFC94A"; [[118, 244], [138, 228], [138, 246], [176, 236]].forEach(([x, y]) => { c.globalAlpha = .7; c.fillRect(x - 1.5, y, 3, 5); }); c.globalAlpha = 1;
  // les tribunes en tours, avec leurs fanions (bleu, bronze, vert, prune)
  const fan = ["#2F6FDB", "#B8860B", "#2E8B57", "#8A4FD8"];
  [[22, 236], [74, 252], [250, 250], [300, 232]].forEach(([x, y], i) => {
    c.fillStyle = "#4A3A2C"; c.fillRect(x - 3, y, 6, 320 - y); c.fillStyle = "#6B5440"; c.fillRect(x - 16, y - 6, 32, 22);
    c.fillStyle = fan[i]; c.fillRect(x - 16, y - 6, 32, 8); c.beginPath(); c.moveTo(x, y - 6); c.lineTo(x, y - 30); c.lineTo(x + 14, y - 24); c.lineTo(x, y - 18); c.fill(); c.fillStyle = "#3A2C20"; c.fillRect(x - .7, y - 32, 1.4, 26); });
  // la pelouse, rayée
  c.fillStyle = "rgba(255,255,255,.05)"; for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(k * 64 - 40, 400); c.lineTo(k * 64 + 8, 310); c.lineTo(k * 64 + 40, 310); c.lineTo(k * 64 - 8, 400); c.fill(); }
  return o;
}
/** le vif d'or : une petite boule d'or et deux ailes d'argent qui battent ; a = opacité */
function vifVif(c, x, y, h, a, rapide) {
  const b = reduit ? .5 : .5 + .5 * Math.sin(h * (rapide ? 50 : 34));
  c.globalAlpha = a * .35; c.fillStyle = "#FFE27A"; c.beginPath(); c.arc(x, y, 13, 0, 7); c.fill();
  c.globalAlpha = a; c.fillStyle = "rgba(235,240,255,.9)";
  c.beginPath(); c.moveTo(x - 4, y - 2); c.quadraticCurveTo(x - 18, y - 16 + 10 * b, x - 22, y - 4 + 6 * b); c.quadraticCurveTo(x - 12, y - 2, x - 4, y + 1); c.fill();
  c.beginPath(); c.moveTo(x + 4, y - 2); c.quadraticCurveTo(x + 18, y - 16 + 10 * b, x + 22, y - 4 + 6 * b); c.quadraticCurveTo(x + 12, y - 2, x + 4, y + 1); c.fill();
  c.fillStyle = "#E8B020"; c.beginPath(); c.arc(x, y, 6.5, 0, 7); c.fill(); c.fillStyle = "#FFF1B0"; c.beginPath(); c.arc(x - 2, y - 2.2, 2.2, 0, 7); c.fill();
  c.globalAlpha = 1;
}
function vifCognard(c, x, y, h) {
  c.fillStyle = "rgba(0,0,0,.25)"; c.beginPath(); c.arc(x + 3, y + 4, 12, 0, 7); c.fill();
  c.fillStyle = "#24222A"; c.beginPath(); c.arc(x, y, 12, 0, 7); c.fill();
  c.fillStyle = "#4A4752"; c.beginPath(); c.arc(x - 4, y - 4, 4, 0, 7); c.fill();
  c.strokeStyle = "#0E0D12"; c.lineWidth = 1.4; c.beginPath(); c.arc(x, y, 12, 0, 7); c.stroke();
}
/** l'annonce d'un cognard : une flèche ⚠ au bord, et sa route en pointillés (le temps de lever le doigt) */
function vifAlerte(G, c, cg, t, M) {
  const u = (t - cg.ts) / (cg.te - cg.ts); if (u < 0 || u > 1) return;
  const dx = cg.x1 - cg.x0, dy = cg.y1 - cg.y0, L = Math.max(1, Math.hypot(dx, dy)), ux = dx / L, uy = dy / L;
  c.strokeStyle = "rgba(255,190,120,.55)"; c.lineWidth = 2; c.setLineDash([5, 7]); c.beginPath(); c.moveTo(cg.x0, cg.y0); c.lineTo(cg.x0 + ux * 420, cg.y0 + uy * 420); c.stroke(); c.setLineDash([]);
  const bx = cg.x0 < 0 ? 18 : 302, by = Math.max(84, Math.min(336, cg.y0 + uy * (Math.abs(bx - cg.x0) / Math.max(.2, Math.abs(ux))))), cli = reduit ? 1 : .6 + .4 * Math.sin(G.horloge * 18);
  c.globalAlpha = cli; c.fillStyle = "#FFB000"; c.beginPath(); c.moveTo(bx + ux * 13, by + uy * 13); c.lineTo(bx - uy * 10 - ux * 6, by + ux * 10 - uy * 6); c.lineTo(bx + uy * 10 - ux * 6, by - ux * 10 - uy * 6); c.closePath(); c.fill();
  c.globalAlpha = 1; avTexte(c, "⚠", bx + ux * 30, by + uy * 30 - 2, 14, "#FFE7B0");   // vers l'intérieur : jamais coupé par le bord
}
/** les mots et couleurs du dessin (un habillage, js/23-pj.js pjHabiller, peut les remplacer : G.skin.txt) ; dessins remplaçables : G.skin.fond,
    cible, cognard, filet (c, G, e, R, colle, sonne) */
const VIF_TXT = { trace: "rgba(255,226,122,.35)", lueur: "#FFE27A", jaugeBas: "⚠ Jauge presque vide : le vif va s'échapper", colle: "✨ Collé au vif : la jauge monte", jauge: "Jauge de capture",
  aide1: ["Pose ton doigt SOUS le vif :", "ton filet (le cercle) est juste au-dessus"], cognard: ["⚠ Un cognard s'annonce au bord :", "lève le doigt ou écarte le filet de sa route"], invis: ["✨ Le vif disparaît par instants :", "suis sa lueur, il revient vite"] };
/** le filet : le cercle (la zone qui compte), plein et doré quand le vif est dedans */
function vifFilet(c, G, e, R, colle, sonne) {
  const f = G.V.doigt; if (f) { c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 2; c.beginPath(); c.moveTo(f.x, f.y); c.lineTo(e.x, e.y + R); c.stroke(); }   // le manche, du doigt au filet
  c.fillStyle = colle ? "rgba(255,214,90,.3)" : "rgba(255,255,255,.08)"; c.beginPath(); c.arc(e.x, e.y, R, 0, 7); c.fill();
  c.strokeStyle = sonne ? "rgba(170,170,190,.9)" : colle ? "#FFD65A" : "rgba(255,255,255,.85)"; c.lineWidth = colle ? 3.5 : 2.5; c.setLineDash(colle ? [] : [6, 5]); c.beginPath(); c.arc(e.x, e.y, R, 0, 7); c.stroke(); c.setLineDash([]);
}
function vifDessin(G, c, dt) {
  const V = G.V, E = G.E, M = G.M || (G.M = PJ_JEUX.vif.moteur()), t = G.enJeu || G.fin ? E.t : 0, h = G.horloge, S = G.skin || {}, T = Object.assign({}, VIF_TXT, S.txt);
  if (!V.fond) { V.fond = (S.fond || vifFond)(G); V.ecl = []; V.msg = null; V.trace = []; V.sonne = -9; }
  c.drawImage(V.fond, 0, 0, G.W, G.H);
  const P = M.vif(E, Math.max(t, E.k ? (E.k - 1) * M.PAS : 0)), vis = E.vis;
  // la traînée dorée du vif (s'il se voit)
  if (!reduit) { V.trace.push([P.x, P.y]); if (V.trace.length > 10) V.trace.shift(); if (vis) { c.strokeStyle = T.trace; c.lineWidth = 3; c.beginPath(); V.trace.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); } }
  // les cognards : annoncés, puis en vol
  for (const cg of E.cog) { vifAlerte(G, c, cg, t, M); const q = M.cognard(cg, t); if (q) (S.cognard || vifCognard)(c, q.x, q.y, h); }
  // le filet au-dessus du doigt : un cercle (la zone qui compte) relié au doigt ; plein et doré quand le vif est dedans
  const f = V.doigt, sonne = E.etourdi > t;
  if (f && G.enJeu) {
    const e = f.eff;
    (S.filet || vifFilet)(c, G, e, M.R, E.colle, sonne);
    if (sonne) avTexte(c, "💫", e.x, e.y - M.R - 8, 14, "#fff");
  }
  // le vif : visible, ou seulement une lueur quand il disparaît
  if (vis) (S.cible || vifVif)(c, P.x, P.y, h, 1, E.t > 60000);
  else { c.globalAlpha = reduit ? .5 : .55 + .1 * Math.sin(h * 25); c.fillStyle = T.lueur; c.beginPath(); c.arc(P.x, P.y, 6, 0, 7); c.fill(); c.globalAlpha = 1; }   // la lueur (fixe avec « animations réduites »)
  if (G.enJeu && !f && t < 6000) { const k = reduit ? .5 : .5 + .5 * Math.sin(h * 5); c.strokeStyle = "rgba(255,255,255," + (.4 + .5 * k).toFixed(2) + ")"; c.lineWidth = 2; c.beginPath(); c.arc(P.x, P.y + VIF.DECAL, 16 + 6 * k, 0, 7); c.stroke(); avTexte(c, "👆", P.x, P.y + VIF.DECAL + 2, 16, "#fff"); }
  for (let i = V.ecl.length - 1; i >= 0; i--) { const p = V.ecl[i]; p.v -= dt; if (p.v <= 0) { V.ecl.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; c.globalAlpha = Math.min(1, p.v * 2.5); c.fillStyle = p.col; c.fillRect(p.x, p.y, 3, 3); }
  c.globalAlpha = 1;
  // la jauge de capture (en bas) : or ; vide aux trois quarts, elle se met à clignoter et le dit
  if (G.enJeu || G.fin) {
    const j = Math.max(0, Math.min(1, E.jauge / M.JMAX)), bas = j < .25 && G.enJeu, x0 = 20, w = 280, y0 = 374;
    c.fillStyle = "rgba(0,0,0,.55)"; avRond(c, x0 - 6, y0 - 22, w + 12, 42, 12); c.fill();
    avTexte(c, bas ? T.jaugeBas : E.colle ? T.colle : T.jauge, 160, y0 - 11, 11, bas ? "#FFD08A" : "#FFF3DA");
    c.fillStyle = "rgba(255,255,255,.15)"; avRond(c, x0, y0, w, 12, 6); c.fill();
    c.globalAlpha = bas && !reduit ? .65 + .35 * Math.sin(h * 12) : 1; c.fillStyle = bas ? "#FF9F2E" : "#F2C84B"; if (j > 0) { avRond(c, x0, y0, Math.max(12, w * j), 12, 6); c.fill(); } c.globalAlpha = 1;
    c.strokeStyle = "rgba(255,255,255,.5)"; c.lineWidth = 1; c.beginPath(); c.moveTo(x0 + w * .3, y0); c.lineTo(x0 + w * .3, y0 + 12); c.stroke();   // le niveau d'après une capture
    avTexte(c, "🏆", x0 + w - 2, y0 + 6, 11, "#fff");
  }
  if (V.msg && h - V.msg.h < .9) { const a = Math.min(1, (1 - (h - V.msg.h) / .9) * 2), l = V.msg.txt.length * 7.4 + 22;
    c.globalAlpha = a; c.fillStyle = "rgba(0,0,0,.55)"; avRond(c, 160 - l / 2, 300, l, 24, 12); c.fill(); avTexte(c, V.msg.txt, 160, 312, 13, V.msg.col); c.globalAlpha = 1; }
  const bulle = (l1, l2) => { c.fillStyle = "rgba(0,0,0,.62)"; avRond(c, 12, 74, 296, 44, 12); c.fill(); avTexte(c, l1, 160, 89, 12, "#FFE27A"); avTexte(c, l2, 160, 105, 11, "#FFF3DA"); };
  if (G.enJeu) {
    if (t < 6000) bulle(T.aide1[0], T.aide1[1]);
    else if (t >= G.M.COGNARDS - 1500 && t < G.M.COGNARDS + 3500) bulle(T.cognard[0], T.cognard[1]);
    else if (t >= G.M.INVIS - 1500 && t < G.M.INVIS + 3500) bulle(T.invis[0], T.invis[1]);
  }
}
function vifEclats(G, x, y, col, n) { if (reduit) return; for (let i = 0; i < n; i++) G.V.ecl.push({ x, y, vx: (Math.random() - .5) * 220, vy: (Math.random() - .5) * 220, v: .4 + Math.random() * .4, col }); }
/** la case du filet à noter, à partir du doigt (au doigt : 56 px plus haut ; à la souris : pile dessous) */
function vifPlacer(G, x, y, e) {
  const souris = e && e.pointerType === "mouse", ex = Math.max(0, Math.min(G.W, x)), ey = Math.max(0, Math.min(G.H, souris ? y : y - VIF.DECAL));
  G.V.doigt = { x, y, eff: { x: ex, y: ey }, v: G.M.coder(ex, ey) };
}
/** une case au plus toutes les 0,1 s (0,125 s après 1 min, 0,16 s après 2 min 30) : la trace reste courte */
const vifPeriode = t => t < 60000 ? 100 : t < 150000 ? 125 : 160;
pjEnregistrer("vif", {
  moteur: pjMoteurVif_,
  regles: ["✨ Pose ton doigt sous le vif d'or : ton filet est juste au-dessus. Garde le vif dans le cercle, la jauge monte.",
    "🏆 Jauge pleine = capture complète : +100. Collé au vif : 20 points par seconde.",
    "⚠ Un cognard s'annonce au bord : lève le doigt ou écarte-toi, sinon ta jauge chute.",
    "💔 Jauge vide = le vif s'échappe : une vie (3 vies). Il accélère, tourne sec, puis disparaît par instants."],
  dessin: vifDessin,
  debut(G) { G.M = PJ_JEUX.vif.moteur(); G.V.dernier = -1e9; },
  poser(G, x, y, stamp, e) { vifPlacer(G, x, y, e); if (G.noter([G.V.doigt.v], stamp) !== false) G.V.dernier = G.E.t; },
  glisser(G, x, y, stamp, e) { if (G.V.doigt) vifPlacer(G, x, y, e); },
  lever(G, x, y, stamp) { G.V.doigt = null; G.noter([G.M.LEVE], stamp); },
  image(G) { const f = G.V.doigt, E = G.E; if (!f || f.v === E.v || E.t - G.V.dernier < (G.gestes.length > 1900 ? 300 : vifPeriode(E.t))) return;   // très longue partie : moins souvent (la trace reste sous 9 000 caractères)
    if (G.noter([f.v]) !== false) G.V.dernier = G.E.t; },
  evenement(G, ev) {
    const V = G.V;
    if (ev.k === "capture") { V.msg = { txt: "✨ CAPTURE COMPLÈTE ! +100", col: "#FFE27A", h: G.horloge }; vifEclats(G, ev.x, ev.y, "#FFE27A", 22); pjSon("touche"); pjSon("ralenti", .08); }
    else if (ev.k === "cognard") { V.msg = { txt: "✗ Cognard ! ta jauge chute", col: "#FFB27A", h: G.horloge }; vifEclats(G, ev.x, ev.y, "#B9B4C8", 12); pjSon("boum"); pjVibrer(40); }
    else if (ev.k === "echappe") { V.flash = .35; V.msg = { txt: "💨 Le vif s'échappe : une vie", col: "#FFB27A", h: G.horloge }; pjSon("rate"); pjVibrer([60, 40, 120]); }
  },
  bilan(G) { const E = G.E, s = Math.round(E.colles * M_VIF_PAS / 100) / 10; return "⏱️ " + String(s).replace(".", ",") + " s collé au vif · ✨ " + E.captures + " capture" + (E.captures > 1 ? "s" : "") + " · ✗ " + E.chocs + " cognard" + (E.chocs > 1 ? "s" : ""); }
});
const M_VIF_PAS = 50;
