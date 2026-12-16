/* Versus · 🦩 le croquet de la Reine (02/12/2026). Chargé à la demande (js/10-avent.js, chargerJeuCroquet) : pour tout le monde le mois où le serveur
   en fait le mini-jeu, et pour l'administrateur dans l'aperçu des mini-jeux (rien n'est envoyé : window.__CROQUET_SANS_ENVOI).
   Canvas 2D seulement, vu de dessus, à la manière d'un livre illustré ancien (gravures du XIXe, domaine public) : tout est dessiné ici.
   Un geste en fronde : poser le doigt, tirer vers l'arrière, lâcher. Le parcours est le même pour tout le monde (graine fixe par trou) :
   8 trous dessinés, puis des trous fabriqués sans fin, chacun un peu plus dur que le précédent, sans jamais devenir impossible pour un humain
   (au-delà du trou 50, ce qui reste à durcir se rapproche peu à peu de la limite humaine : voir durete()).
   Pas de temps fixe (1/120 s) ; les dessins lourds (pelouse, haies, roses, cartes, personnages) sont faits une fois puis recopiés.
   Aucun texte de règle du serveur ici (il arrive par MJ.courant.contenu). Aucun montant, aucun point au championnat. */
(function () {
  "use strict";
  const IMG_MAX = .25, PAS_IMG = 32, LENT_MSG = "📵 Appareil trop lent : ferme d'autres applis puis reprends.";   // rattrapage : 0,25 s de jeu au plus par image (au-delà : pause)
  const LW = 360, LH = 600, M = 20, R = 9, FROT = 1.1, VMAX = 820, TIRE_MAX = 140, PAS = 1 / 120, VIES = 3, REB = .72, ARRET = 10, SAUT_T = .7, DEROULE_F = .85, VISE_AUTO = 1;
  const MOIS_K = (() => { const d = new Date(); return d.getFullYear() * 100 + d.getMonth() + 1; })();
  const CLE_RECORD = "versus.croquetMeilleur." + MOIS_K;
  const lire = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, ecrire = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* privé */ } };
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  function alea(s) { s = Math.abs(Math.floor(s)) % 2147483646 + 1; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

  /* ---------- le parcours : le même pour tous (les scores et les fantômes se comparent) ---------- */
  /** les trous où le sourire du Chat apparaît : de plus en plus rares (le serveur a la même liste) ; 16/12/2026 : plus aux trous 6, 12 et 16, un au 15 (des vies rendues plus rares, écarts toujours croissants) */
  const CHATS = [3, 9, 15, 21, 27, 34];
  /** nombre d'arceaux d'un trou (le serveur a la même règle) */
  const nbArceaux = n => n <= 8 ? [0, 1, 2, 2, 2, 2, 3, 3, 3][n] : 3;
  const ar = (x, y, l, ang, o) => Object.assign({ x0: x, y0: y, l, ang: ang || 0, bouge: 0, axe: "x", vit: 1.3, ph: 0, saute: 0 }, o || {});
  const ro = (x, y, r) => ({ x, y, r: r || 16 });
  const ha = (x, y, w, h) => ({ x, y, w, h });
  const so = (y, amp, v, ph, x) => ({ x0: x || 180, y0: y, amp, v: v || 1, ph: ph || 0 });
  const DESSINES = [null,
    { nom: "Le premier arceau", dep: { x: 180, y: 520 }, A: [ar(180, 300, 84)], roses: [ro(80, 170, 18), ro(280, 170, 18), ro(70, 430, 15)] },
    { nom: "Deux d'un coup", dep: { x: 180, y: 530 }, A: [ar(180, 400, 74), ar(180, 230, 74)], roses: [ro(70, 310, 18), ro(290, 310, 18), ro(180, 90, 16)] },
    { nom: "L'arceau qui danse", dep: { x: 180, y: 530 }, A: [ar(180, 380, 78, 0, { bouge: 36 }), ar(110, 190, 70, -.3)], roses: [ro(270, 250, 19), ro(60, 430, 15), ro(250, 100, 15)], chat: { x: 296, y: 170 } },
    { nom: "Derrière la haie", dep: { x: 295, y: 535 }, A: [ar(295, 415, 66), ar(120, 165, 72, .3)], roses: [ro(305, 95, 14), ro(60, 480, 14)], haies: [ha(20, 300, 230, 22)] },
    { nom: "La patrouille", dep: { x: 180, y: 530 }, A: [ar(115, 345, 70, 0, { bouge: 24, vit: 1.5 }), ar(250, 185, 70)], roses: [ro(300, 410, 17), ro(60, 180, 17)], soldats: [so(262, 110, .9)] },
    { nom: "L'arceau sauteur", dep: { x: 180, y: 535 }, A: [ar(180, 420, 66), ar(180, 285, 66), ar(180, 145, 66, 0, { saute: 100 })], roses: [ro(78, 350, 16), ro(282, 350, 16), ro(75, 190, 15)], soldats: [so(70, 100, .8)], chat: { x: 300, y: 250 } },
    { nom: "Le couloir de roses", dep: { x: 180, y: 545 }, A: [ar(180, 430, 58), ar(180, 300, 58, 0, { bouge: 14, vit: 1.6 }), ar(180, 170, 58)],
      roses: [470, 400, 330, 260, 190, 120].flatMap(y => [ro(126, y, 13), ro(234, y, 13)]), soldats: [so(62, 90, 1.1)] },
    { nom: "Le grand huit", dep: { x: 70, y: 540 }, A: [ar(90, 410, 70, 0, { bouge: 18, axe: "y" }), ar(262, 300, 70, .5, { bouge: 22, vit: 1.6 }), ar(110, 160, 70, -.4, { saute: 90 })],
      roses: [ro(300, 490, 15), ro(230, 100, 15), ro(40, 280, 13)], soldats: [so(225, 80, .8, 1, 190)] }];
  const MODELES = ["ligne", "haie", "eparpille", "couloir", "zigzag"];
  const TROUS = {};
  function trouDe(n) {
    if (TROUS[n]) return TROUS[n];
    const d = n <= 8 ? DESSINES[n] : genere(n);
    // 16/12/2026 (Théo, réglage des durées : un joueur moyen jouait 1 min 40) : dès le trou 6, les arceaux dessinés rétrécissent (4 de moins par trou)
    // et ceux qui dansent vont plus vite (+0,3 par trou) ; la patrouille (5), le couloir (7) et le grand huit (8) ont un arceau qui danse de plus, le grand huit un arceau qui saute
    const T = { n, nom: d.nom, dep: d.dep, A: n >= 6 && n <= 8 ? d.A.map(a => Object.assign({}, a, { l: a.l - 4 * (n - 5), vit: a.bouge ? a.vit + .3 * (n - 5) : a.vit })) : d.A, roses: d.roses || [], haies: d.haies || [], soldats: d.soldats || [], chat: CHATS.indexOf(n) >= 0 ? d.chat || null : null,
      deroule: n >= 9, brume: n >= 12 ? Math.round(clamp(180 - (n - 12) * 3, 95, 180) - 12 * durete(n)) : 0 };
    if (T.chat === null && CHATS.indexOf(n) >= 0) T.chat = placerChat(T, alea(n * 131 + 7));
    return (TROUS[n] = T);
  }
  /** au-delà du trou 50, les arceaux ne rétrécissent plus (40, jamais moins) et le reste a atteint ses premiers plafonds : la difficulté continue
   *  pourtant de monter à chaque trou, sans fin, par d'autres moyens (arceaux plus vifs et plus amples, soldats plus rapides, roses plus près de la
   *  ligne idéale, brouillard plus serré), en se rapprochant de la limite d'un humain très fort sans jamais la franchir : 0 jusqu'au trou 50, puis → 1 */
  function durete(n) { return n > 50 ? 1 - Math.pow(.97, n - 50) : 0; }
  /** un trou fabriqué : plus on va loin, plus c'est serré (arceaux plus étroits, plus mobiles et plus vifs, roses près de la ligne idéale, soldats, brouillard) */
  function genere(n) {
    const r = alea(270300 + n * 7919), rnd = (a, b) => a + r() * (b - a), k = n - 9, modele = MODELES[k % MODELES.length], u = durete(n);
    // 15/12/2026 (Théo : « corrige 2027 ») : dès le trou 12, les arceaux rétrécissent plus vite (4 de moins par trou jusqu'à 50 de large, atteint au
    // trou 15 au lieu du trou 36), puis comme avant (40 au trou 52) ; 16/12/2026 : dès le trou 9, 6 de moins par trou (50 de large au trou 11)
    const l0 = clamp(66 - k * .6, 40, 66), l = Math.round(Math.max(Math.min(l0, 50), l0 - (n >= 9 ? 6 * (n - 8) : 0))), A = [], roses = [], haies = [], sol = [];
    let dep = { x: 180, y: 542 }, nom = "";
    if (modele === "ligne") { nom = "Trois en ligne"; const th = (r() - .5) * .5, ux = Math.sin(th), uy = -Math.cos(th); dep = { x: Math.round(180 - ux * 190), y: 542 };
      for (let i = 0; i < 3; i++) { const dd = 125 + i * 118; A.push(ar(dep.x + ux * dd, dep.y + uy * dd, l, th)); } }
    else if (modele === "haie") { nom = "Derrière la haie"; const g = r() < .5, X = x => g ? x : LW - x, hy = Math.round(rnd(275, 320));
      haies.push(g ? ha(20, hy, 230, 22) : ha(LW - 250, hy, 230, 22)); dep = { x: X(295), y: 545 };   // on contourne la haie par le passage, puis on revient derrière
      A.push(ar(X(295 + rnd(-12, 12)), rnd(415, 450), l), ar(X(rnd(85, 130)), rnd(140, 175), l, rnd(-.3, .3) * (g ? 1 : -1)), ar(X(rnd(190, 230)), rnd(95, 130), l, rnd(-.4, .4))); }
    else if (modele === "eparpille") { nom = "Les arceaux dispersés"; dep = { x: Math.round(rnd(110, 250)), y: 545 };
      [[400, 465], [255, 330], [100, 175]].forEach(([a, b], i) => { let x, t = 0; do { x = rnd(70, 290); t++; } while (t < 20 && A.length && Math.abs(x - A[A.length - 1].x0) < 70); A.push(ar(x, rnd(a, b), l, rnd(-.6, .6))); }); }
    else if (modele === "couloir") { nom = "Le couloir de roses"; const cx = rnd(150, 210); dep = { x: Math.round(cx), y: 548 };
      for (let i = 0; i < 3; i++) A.push(ar(cx + (i - 1) * rnd(-10, 10), 440 - i * 130, Math.max(40, l - 4)));
      const lar = Math.max(40, l - 4) / 2 + 32; for (let y = 480; y >= 110; y -= rnd(58, 70)) { roses.push(ro(cx - lar - rnd(0, 6), y, 13), ro(cx + lar + rnd(0, 6), y + rnd(-12, 12), 13)); } }
    else { nom = "Le zigzag"; const s = r() < .5 ? 1 : -1, X = x => s > 0 ? x : LW - x; dep = { x: X(250), y: 545 };
      A.push(ar(X(90 + rnd(-10, 15)), 430 + rnd(-15, 15), l, .7 * s), ar(X(270 + rnd(-15, 10)), 300 + rnd(-15, 15), l, -.7 * s), ar(X(90 + rnd(-10, 15)), 165 + rnd(-15, 15), l, .7 * s));
      haies.push(ha(158 + rnd(-8, 8), 345, 44, 34)); }
    // arceaux mobiles, de plus en plus nombreux, amples et vifs ; 15/12/2026 (Théo : « corrige 2027 », un bon joueur jouait trop longtemps) : dès le
    // trou 12, ils accélèrent bien plus vite (+0,1 par trou en plus : 1,4 au trou 13, 2,1 au trou 18, au plus 3,2 vers le trou 25 au lieu du 60)
    // et ils sont plus nombreux (2 arceaux qui dansent dès le trou 12, 3 dès le trou 15, au lieu des trous 18 et 27) ; 16/12/2026 : tout cela dès le trou 9
    // (au lieu du 12 : 2 arceaux qui dansent dès le 9, 3 dès le 12), et les « trois en ligne » du trou 9 dansent aussi
    const nm = n >= 9 ? Math.min(3, 2 + Math.floor((n - 9) / 3)) : Math.min(3, 1 + Math.floor(k / 9)), amp = Math.min(70, 26 + k * 1.3) + 20 * u, vit = Math.min(3.2, 1.15 + k * .04 + (n >= 9 ? .1 * (n - 8) : 0)) + .9 * u;
    const ordre = [1, 0, 2].slice(0, nm);
    ordre.forEach((i, j) => { const a = A[i]; a.bouge = modele === "couloir" ? Math.min(16, amp * (j ? .7 : 1)) : amp * (j ? .7 : 1);   // dans le couloir, un arceau ne danse jamais jusque dans les roses
    a.vit = vit; a.ph = rnd(0, 6.28); a.axe = modele === "couloir" || modele === "ligne" ? "x" : r() < .5 ? "x" : "y"; });
    // l'arceau qui saute pendant qu'on vise
    if (modele !== "couloir" && (n === 10 || n % 2 === 0 || n >= 22)) {   // (jamais dans le couloir : il sauterait dans les roses)
    const a = A[2]; a.saute = (a.x0 < 180 ? 1 : -1) * rnd(70, 110); }
    // un arceau qui danse (ou qui a sauté) reste toujours dans le terrain, jamais dans la haie du bord
    for (const a of A) { if (!a.bouge) continue; const ex = Math.abs(Math.cos(a.ang)) * a.l / 2 + 8, ey = Math.abs(Math.sin(a.ang)) * a.l / 2 + 8;
      const xs = [a.x0].concat(a.saute ? [clamp(a.x0 + a.saute, M + 40, LW - M - 40)] : []);
      a.bouge = Math.max(0, a.axe === "y" ? Math.min(a.bouge, a.y0 - M - ey, LH - M - ey - a.y0) : Math.min(a.bouge, ...xs.map(x => Math.min(x - M - ex, LW - M - ex - x)))); }
    // soldats-cartes, de plus en plus nombreux et rapides
    const ns = Math.min(4, 1 + Math.floor(k / 10)), ys = [A[0].y0, A[1].y0, A[2].y0, dep.y].sort((a, b) => a - b);
    for (let i = 0; i < ns; i++) { let y = i < 3 ? (ys[i] + ys[i + 1]) / 2 + rnd(-12, 12) : rnd(60, 90); for (const h of haies) if (Math.abs(y - h.y - h.h / 2) < 50) y = h.y + h.h + 62; sol.push(so(Math.round(y), rnd(70, 115) * (1 + .25 * u), Math.min(2.4, rnd(.8, 1.2) + k * .03) + u, rnd(0, 6.28))); }
    // des roses près de la trajectoire idéale (de plus en plus), jamais sur un arceau, le départ, une haie ou une autre rose
    const nr = 2 + Math.floor(k / 8), pts = [dep].concat(A.map(a => ({ x: a.x0, y: a.y0 })));
    for (let i = 0, essais = 0; i < nr && essais < 400; essais++) {
      const s = Math.floor(r() * 3), p = pts[s], q = pts[s + 1], t = rnd(.25, .75), dx = q.x - p.x, dy = q.y - p.y, L = Math.hypot(dx, dy) || 1, off = (r() < .5 ? -1 : 1) * rnd(30, 52) * (1 - .2 * u) * (essais > 200 ? 1.6 : 1);
      const x = p.x + dx * t - dy / L * off, y = p.y + dy * t + dx / L * off, rr = rnd(12, 16);
      if (libre(x, y, rr, A, roses, haies, dep)) { roses.push(ro(x, y, rr)); i++; }
    }
    return { nom, dep, A, roses, haies, soldats: sol };
  }
  function libre(x, y, rr, A, roses, haies, dep) {
    if (x < M + rr + 4 || x > LW - M - rr - 4 || y < M + rr + 4 || y > LH - M - rr - 4) return false;
    if (Math.hypot(x - dep.x, y - dep.y) < rr + 46) return false;
    for (const a of A) { const ext = a.l / 2 + (a.bouge || 0) + rr + 16;   // là où est l'arceau, et là où il atterrit s'il saute
      for (const ax of [a.x0].concat(a.saute ? [clamp(a.x0 + a.saute, M + 40, LW - M - 40)] : [])) if (Math.hypot(x - ax, y - a.y0) < ext) return false; }
    for (const o of roses) if (Math.hypot(x - o.x, y - o.y) < rr + o.r + 6) return false;
    for (const h of haies) { const bande = y > h.y - rr - 55 && y < h.y + h.h + rr + 55;   // jamais dans le passage d'une haie, ni collée à elle
      if (bande && (x < h.x - rr - 4 || x > h.x + h.w + rr + 4)) return false;
      if (x > h.x - rr - 14 && x < h.x + h.w + rr + 14 && y > h.y - rr - 14 && y < h.y + h.h + rr + 14) return false; }
    return true;
  }
  function placerChat(T, r) {
    for (let i = 0; i < 300; i++) { const x = 60 + r() * 240, y = 70 + r() * 380; if (libre(x, y, 22, T.A, T.roses, T.haies, T.dep) && Math.hypot(x - T.dep.x, y - T.dep.y) > 110) return { x: Math.round(x), y: Math.round(y) }; }
    return { x: 300, y: 90 };
  }

  /* ---------- l'état d'une partie (sans dessin : le même code sert au jeu, aux pilotes automatiques et aux tests) ---------- */
  function nouvelleS() { const S = { trou: 0, pts: 0, vies: VIES, t: 0, tc: 0, b: { x: 0, y: 0, vx: 0, vy: 0 }, rot: 0, roule: false, vise: null, trans: 0, fini: false, pourquoi: "",
    coups: [], best: {}, journal: [], ev: [], maitres: 0, maxN: 0 }; trouSuivant(S); return S; }
  const ev = (S, k, a, b, c) => { S.ev.push(k, a, b, c || 0); };
  function trouSuivant(S) {
    S.trou++; const T = S.H = trouDe(S.trou);
    S.A = T.A.map(a => Object.assign({}, a, { x: a.x0, y: a.y0, ok: false, saute2: false }));
    S.b.x = T.dep.x; S.b.y = T.dep.y; S.b.vx = S.b.vy = 0; S.roule = false; S.vise = null; S.chatPris = false; S.trans = 0; S.rates = 0; S.tt = 0;
    bouger(S); ev(S, "trou", S.trou, 0); S.journal.push(["trou", S.trou]);
  }
  /** les choses qui bougent avec le temps : arceaux mobiles, soldats */
  function bouger(S) {
    for (const a of S.A) { if (!a.bouge) { a.x = a.x0; a.y = a.y0; continue; } const d = Math.sin(S.t * a.vit + a.ph) * a.bouge; if (a.axe === "y") { a.x = a.x0; a.y = a.y0 + d; } else { a.x = a.x0 + d; a.y = a.y0; } }
  }
  const soldatX = (s, t) => s.x0 + Math.sin(t * s.v + s.ph) * s.amp;
  function bouts(a) { const c = Math.cos(a.ang) * a.l / 2, s = Math.sin(a.ang) * a.l / 2; return [a.x - c, a.y - s, a.x + c, a.y + s]; }
  function croise(ax, ay, bx, by, cx, cy, dx, dy) {
    const r1 = bx - ax, r2 = by - ay, s1 = dx - cx, s2 = dy - cy, den = r1 * s2 - r2 * s1; if (Math.abs(den) < 1e-9) return -1;
    const t = ((cx - ax) * s2 - (cy - ay) * s1) / den, u = ((cx - ax) * r2 - (cy - ay) * r1) / den; return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? u : -1;
  }
  /** un pas de temps ; C = la partie ou sa copie légère (pilotes automatiques) */
  function etape(S, dt) {
    if (S.fini) return;
    S.t += dt; S.tc += dt; bouger(S);
    if (S.trans > 0) { S.trans -= dt; if (S.trans <= 0) trouSuivant(S); return; }
    if (S.vise) S.vise.t += dt;
    // l'arceau sauteur saute après SAUT_T passées sur le trou, qu'on vise vite ou lentement (viser vite ne l'empêche plus de sauter)
    S.tt += dt; if (S.tt > SAUT_T) for (const a of S.A) if (a.saute && !a.saute2 && !a.ok) { a.saute2 = true; a.x0 = clamp(a.x0 + a.saute, M + 40, LW - M - 40); bouger(S); ev(S, "saute", a.x, a.y); S.journal.push(["saute", S.trou]); }
    if (S.roule) { const r = rouler(S, dt); if (r) finCoup(S, r === "rose"); }
  }
  /** la physique d'un pas (renvoie « stop » ou « rose » quand le coup finit) */
  function rouler(C, dt) {
    const b = C.b, px = b.x, py = b.y, k = Math.exp(-FROT * dt), T = C.H;
    b.vx *= k; b.vy *= k; b.x += b.vx * dt; b.y += b.vy * dt; C.rot += Math.hypot(b.vx, b.vy) * dt / R; C.rt += dt;
    const lo = M + R;
    if (b.x < lo) { b.x = lo; b.vx = -b.vx * REB; C.haie = 1; } else if (b.x > LW - lo) { b.x = LW - lo; b.vx = -b.vx * REB; C.haie = 1; }
    if (b.y < lo) { b.y = lo; b.vy = -b.vy * REB; C.haie = 1; } else if (b.y > LH - lo) { b.y = LH - lo; b.vy = -b.vy * REB; C.haie = 1; }
    for (const h of T.haies) if (rect(b, h.x, h.y, h.w, h.h)) C.haie = 1;
    for (const s of T.soldats) rect(b, soldatX(s, C.t) - 14, s.y0 - 6, 28, 12);
    for (const a of C.A) { const [x1, y1, x2, y2] = bouts(a); pique(b, x1, y1); pique(b, x2, y2);
      if (!a.ok) { const u = croise(px, py, b.x, b.y, x1, y1, x2, y2); if (u > .06 && u < .94) { a.ok = true; C.passes++; if (C.ev) ev(C, "arceau", a.x, a.y); } } }
    if (T.chat && !C.chatPris && Math.hypot(b.x - T.chat.x, b.y - T.chat.y) < 22) { C.chatPris = true; C.chat = 1; if (C.ev) { const bonus = C.vies >= VIES; if (bonus) C.pts += 2; else C.vies++; ev(C, "chat", T.chat.x, T.chat.y, bonus ? 1 : 0); } }
    for (const o of T.roses) if (Math.hypot(b.x - o.x, b.y - o.y) < o.r + R * .5) return "rose";
    if (C.chemin && C.rt >= C.cheminT) { C.chemin.push(b.x, b.y); C.cheminT += 1 / 30; }
    return Math.hypot(b.vx, b.vy) < ARRET || C.rt > 9 ? "stop" : null;
  }
  function rect(b, x, y, w, h) {
    const cx = clamp(b.x, x, x + w), cy = clamp(b.y, y, y + h); let dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy);
    if (d >= R) return false;
    if (d < 1e-6) { const g = b.x - x, dr = x + w - b.x, hh = b.y - y, bb = y + h - b.y, m = Math.min(g, dr, hh, bb); dx = m === g ? -1 : m === dr ? 1 : 0; dy = m === hh ? -1 : m === bb ? 1 : 0; d = 0; b.x = m === g ? x - R : m === dr ? x + w + R : b.x; b.y = m === hh ? y - R : m === bb ? y + h + R : b.y; }
    else { dx /= d; dy /= d; b.x = cx + dx * R; b.y = cy + dy * R; }
    const vn = b.vx * dx + b.vy * dy; if (vn < 0) { b.vx -= (1 + REB) * vn * dx; b.vy -= (1 + REB) * vn * dy; }
    return true;
  }
  function pique(b, x, y) { const dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy), rr = 4 + R; if (d < rr && d > 0) { const nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny; if (vn < 0) { b.vx -= 1.7 * vn * nx; b.vy -= 1.7 * vn * ny; } b.x = x + nx * rr; b.y = y + ny * rr; } }
  /** la frappe : a = direction (radians), f = force (0 à 1) */
  function lancer(S, a, f) {
    if (S.roule || S.fini || S.trans > 0) return false;
    f = clamp(f, 0, 1);
    if (S.H.deroule && f > DEROULE_F) { a += (alea(S.trou * 1009 + S.coups.length * 31 + 5)() * 2 - 1) * .5; ev(S, "deroule", 0, 0); S.journal.push(["deroule", S.trou]); }
    S.vise = null; S.b.vx = Math.cos(a) * f * VMAX; S.b.vy = Math.sin(a) * f * VMAX; S.roule = true; S.passes = 0; S.haie = 0; S.chat = 0; S.rt = 0;
    S.depCoup = { x: S.b.x, y: S.b.y }; S.chemin = [S.b.x, S.b.y]; S.cheminT = 1 / 30; ev(S, "tock", f, 0); return true;
  }
  function finCoup(S, rose) {
    S.roule = false; S.b.vx = S.b.vy = 0;
    let n = S.passes;
    if (rose) { n = 0; S.A.forEach(a => { if (a.okAvant === false) a.ok = false; }); }
    const haie = n > 0 && S.haie ? 1 : 0, gain = n > 0 ? n * n + (haie ? 0 : 1) : 0;
    S.coups.push([S.trou, n | (haie << 2) | (S.chat << 3) | ((rose ? 1 : 0) << 4), Math.min(63, Math.max(1, Math.round(S.tc * 4)))]); S.tc = 0;
    if (S.chemin) S.chemin.push(S.b.x, S.b.y);
    if (rose) { S.b.x = S.depCoup.x; S.b.y = S.depCoup.y; }
    if (n > 0) { S.pts += gain; if (!haie) S.maitres++; if (n > S.maxN) S.maxN = n; const B = S.best[S.trou]; if (!B || gain > B.g) S.best[S.trou] = { g: gain, p: S.chemin.slice() }; }
    else S.vies--;
    S.rates = n > 0 ? 0 : (S.rates || 0) + 1;
    if (S.rates >= 2 && S.vies > 0) { S.rates = 0; const p = relais(S); S.b.x = p.x; S.b.y = p.y; ev(S, "retour", 0, 0); }   // deux ratés de suite : le Lapin ramène le hérisson sur l'allée (jamais coincé)
    S.journal.push(["coup", S.trou, n, gain, rose ? 1 : 0, S.chat]);
    ev(S, "coup", n, rose ? -1 : gain); if (haie === 0 && n > 0) ev(S, "maitre", 0, 0);
    if (S.vies <= 0) { if (S.infini) { S.vies = VIES; S.relances++; } else { S.fini = true; S.pourquoi = "vies"; return; } }   // infini : tests seulement (10 minutes de jeu d'un humain parfait)
    if (S.A.every(a => a.ok)) { S.trans = .9; ev(S, "fintrou", S.trou, 0); }
  }
  // les arceaux passés pendant un coup qui finit dans les roses ne comptent pas : on note leur état au départ du coup
  const lancer0 = lancer; function lancerCoup(S, a, f) { S.A.forEach(a2 => { a2.okAvant = a2.ok; }); return lancer0(S, a, f); }
  /** les points d'où l'on peut repartir : le départ, et le passage de chaque haie (côté arceaux) */
  function departs(T) { return [T.dep].concat(T.haies.map(h => { const g = h.x > M + 10 ? (M + h.x) / 2 : (h.x + h.w + LW - M) / 2; return { x: g, y: h.y - 45 }; })); }
  /** le plus proche des arceaux qui restent, sans haie entre les deux */
  function relais(S) { let best = S.H.dep, bd = 1e9; for (const p of departs(S.H)) for (const a of S.A) if (!a.ok && !S.H.haies.some(h => coupeRect(p.x, p.y, a.x0, a.y0, h))) { const d = Math.hypot(a.x0 - p.x, a.y0 - p.y); if (d < bd) { bd = d; best = p; } } return best; }
  /** le score recalculé depuis les coups (le serveur fait exactement le même calcul) */
  function rejouerCoups(coups) {
    let vies = VIES, pts = 0, trou = 1, reste = nbArceaux(1), chat = {};
    for (const [t, bits] of coups) { const n = bits & 3, haie = bits >> 2 & 1, ch = bits >> 3 & 1;
      if ((t & 63) !== (trou & 63) || vies <= 0 || n > reste) return -1;
      if (ch) { if (CHATS.indexOf(trou) < 0 || chat[trou]) return -1; chat[trou] = 1; if (vies < VIES) vies++; else pts += 2; }
      if (n > 0) { pts += n * n + (haie ? 0 : 1); reste -= n; } else vies--;
      if (vies > 0 && reste === 0) { trou++; reste = nbArceaux(trou); } }
    return pts;
  }

  /* ---------- les pilotes automatiques (aperçu admin : fantômes inventés ; tests : équilibrage) ---------- */
  /* humain : le pilote « humain parfait » (tests) : la main d'un très bon joueur (visée à 0,2° près, force à 1,5 % près, lâcher à 0,03 s près)
     et la patience d'attendre le bon moment (un arceau qui danse au bout de sa course, un soldat qui s'éloigne) */
  const NIVEAUX = { humain: { sa: .004, sf: .015, n: 7, pas: .02, forces: [1.05, 1.3, 1.6, 2], banques: true, max: .84, pense: 0, balaye: 90, prudent: 8, attentes: [0, .35, .7, 1.05], st: .03 },
    parfait: { sa: .0035, sf: .015, n: 7, pas: .02, forces: [1.05, 1.3, 1.6, 2], banques: true, max: .84, pense: 0, balaye: 90, prudent: 8 },
    bon: { sa: .011, sf: .045, n: 7, pas: .025, forces: [1.1, 1.4, 1.8], banques: true, max: .84, pense: 0, balaye: 60, prudent: 6 },
    moyen: { sa: .022, sf: .08, n: 5, pas: .035, forces: [1.15, 1.6], banques: true, max: .9, pense: .3, balaye: 24, prudent: 3 },
    debutant: { sa: .04, sf: .12, n: 3, pas: .05, forces: [1.4], banques: false, max: 1, pense: .45, balaye: 16 } };
  function pilote(niv, graine) {
    const N = typeof niv === "string" ? NIVEAUX[niv] : niv, r = alea(graine || 7), g = () => (r() + r() + r() - 1.5) * 2;
    return S => { const c = r() < N.pense && naifPossible(S) ? coupNaif(S) : N.attentes ? meilleurMoment(S, N) : meilleurCoup(S, N); let a = c.a + g() * N.sa, f = clamp(c.f * (1 + g() * N.sf), .06, 1); if (S.H.deroule && f > N.max) f = N.max;
      return { a, f, d: N.attentes ? Math.max(0, (c.d || 0) + g() * N.st) : 0 }; };
  }
  /** le meilleur coup en choisissant aussi QUAND lâcher (tout de suite, ou un peu plus tard) */
  function meilleurMoment(S, N) {
    const bouge = S.A.some(a => a.bouge && !a.ok) || S.H.soldats.length; let best = null;
    for (const d of bouge ? N.attentes : [0]) { const Sd = Object.create(S); Sd.t = S.t + d; const c = meilleurCoup(Sd, N); if (!best || c.v > best.v + .5) best = { a: c.a, f: c.f, v: c.v, d }; }
    return best;
  }
  function naifPossible(S) { const a = S.A.filter(x => !x.ok).sort((p, q) => Math.hypot(p.x - S.b.x, p.y - S.b.y) - Math.hypot(q.x - S.b.x, q.y - S.b.y))[0]; return !!a && !S.H.haies.some(h => coupeRect(S.b.x, S.b.y, a.x, a.y, h)); }
  function coupNaif(S) { const a = S.A.filter(x => !x.ok).sort((p, q) => Math.hypot(p.x - S.b.x, p.y - S.b.y) - Math.hypot(q.x - S.b.x, q.y - S.b.y))[0]; const d = Math.hypot(a.x - S.b.x, a.y - S.b.y);
    return { a: Math.atan2(a.y - S.b.y, a.x - S.b.x), f: clamp((d * 1.3 + 40) * FROT / VMAX, .08, 1) }; }
  function meilleurCoup(S, N) {
    const b = S.b, reste = S.A.filter(a => !a.ok), cib = [];
    if (S.H.chat && !S.chatPris && N.banques) cib.push([S.H.chat.x, S.H.chat.y]);   // le sourire du Chat (seulement s'il tombe sur le chemin d'un arceau : sinon le coup ne rapporte rien)
    reste.forEach(a => { cib.push([a.x, a.y]); if (N.banques) { const lo = M + R, hx = LW - lo, hy = LH - lo; cib.push([2 * lo - a.x, a.y], [2 * hx - a.x, a.y], [a.x, 2 * lo - a.y], [a.x, 2 * hy - a.y]); } });
    let best = null; const tous = [];
    for (const [tx, ty] of cib) { const d = Math.hypot(tx - b.x, ty - b.y), a0 = Math.atan2(ty - b.y, tx - b.x);
      for (let i = 0; i < N.n; i++) { const a = a0 + (i - (N.n - 1) / 2) * N.pas;
        for (const k of N.forces) { const f = clamp((d * k + 30) * FROT / VMAX, .06, S.H.deroule ? Math.min(N.max, 1) : 1), v = evaluer(S, a, f); tous.push({ a, f, v }); if (!best || v > best.v) best = { a, f, v }; } } }
    if (N.balaye && (!best || best.v < 5)) {   // aucun coup direct ne passe : on balaie tout le tour (rebonds sur les haies), puis on affine
      const fm = S.H.deroule ? N.max : 1;
      for (let i = 0; i < N.balaye; i++) { const a = i / N.balaye * 6.2832; for (const f of [.3, .5, .7, .9, 1]) { const ff = Math.min(f, fm), v = evaluer(S, a, ff); if (!best || v > best.v) best = { a, f: ff, v }; } }
      const b0 = best; for (let i = -4; i <= 4; i++) for (const k of [.85, 1, 1.15]) { const a = b0.a + i * .012, f = clamp(b0.f * k, .06, fm), v = evaluer(S, a, f); tous.push({ a, f, v }); if (v > best.v) best = { a, f, v }; }
    }
    if (N.prudent && tous.length > 1) {   // un joueur prudent préfère un coup qui marche encore si sa main tremble un peu
      tous.sort((p, q) => q.v - p.v); let mieux = null; const da = Math.max(N.sa * 1.6, .006), df = Math.max(N.sf * 1.6, .015), fm = S.H.deroule ? N.max : 1;
      for (const c of tous.slice(0, N.prudent)) { const m = (c.v + evaluer(S, c.a + da, c.f) + evaluer(S, c.a - da, c.f) + evaluer(S, c.a, clamp(c.f * (1 + df), .06, fm)) + evaluer(S, c.a, clamp(c.f * (1 - df), .06, fm))) / 5;
        if (!mieux || m > mieux.m) mieux = { a: c.a, f: c.f, v: c.v, m }; }
      best = mieux;
    }
    return best || { a: -Math.PI / 2, f: .5 };
  }
  function evaluer(S, a, f) {
    const C = { t: S.t, H: S.H, b: { x: S.b.x, y: S.b.y, vx: Math.cos(a) * f * VMAX, vy: Math.sin(a) * f * VMAX }, A: S.A.map(x => Object.assign({}, x)), chatPris: S.chatPris, passes: 0, haie: 0, chat: 0, rot: 0, rt: 0 };
    let r = null, n = 0; while (!r && n++ < 1100) { C.t += PAS; bouger(C); r = rouler(C, PAS); }
    const rose = r === "rose", k = rose ? 0 : C.passes, gain = k > 0 ? k * k + (C.haie ? 0 : 1) : 0;
    let v = gain * 10 + (C.chat ? (S.vies < VIES ? 30 : 12) : 0) - (k === 0 ? 60 : 0) - (rose ? 30 : 0);
    const restent = C.A.filter(x => !x.ok); if (restent.length && k > 0) { let dm = 1e9, vue = false; for (const x of restent) { dm = Math.min(dm, Math.hypot(x.x0 - C.b.x, x.y0 - C.b.y)); if (!S.H.haies.some(h => coupeRect(C.b.x, C.b.y, x.x0, x.y0, h))) vue = true; }
      v -= dm * .015 + (vue ? 0 : 6);   // la suite : un arceau visible (pas caché derrière une haie), pas trop loin, pas collé à une haie ni coincé dans un coin
      for (const h of S.H.haies) { const dx = Math.max(h.x - C.b.x, 0, C.b.x - h.x - h.w), dy = Math.max(h.y - C.b.y, 0, C.b.y - h.y - h.h); if (Math.hypot(dx, dy) < 50) v -= 8; }
      const bord = Math.min(C.b.x - M, LW - M - C.b.x, C.b.y - M, LH - M - C.b.y); if (bord < 30) v -= 6; }
    for (const o of S.H.roses) if (Math.hypot(o.x - C.b.x, o.y - C.b.y) < o.r + 26) v -= 4;
    return v;
  }
  function coupeRect(x1, y1, x2, y2, h) { const m = 8; for (let i = 0; i <= 24; i++) { const x = x1 + (x2 - x1) * i / 24, y = y1 + (y2 - y1) * i / 24; if (x > h.x - m && x < h.x + h.w + m && y > h.y - m && y < h.y + h.h + m) return true; } return false; }
  /** contrôle du parcours (tests) : depuis le départ, chaque arceau seul peut être passé (un coup existe, au moment où l'on tire ou un peu plus tard),
   *  rien n'est posé sur le départ, aucune rose ni haie sur un arceau */
  function faisable(n) {
    const T = trouDe(n), pb = [];
    const sautes = T.A.map(a => a.saute ? clamp(a.x0 + a.saute, M + 40, LW - M - 40) : null);
    for (const o of T.roses) { if (Math.hypot(o.x - T.dep.x, o.y - T.dep.y) < o.r + R + 8) pb.push("rose sur le départ");
      T.A.forEach((a, j) => { for (const ax of [a.x0, sautes[j]]) if (ax !== null && Math.hypot(o.x - ax, o.y - a.y0) < o.r + a.l / 2 + 4) pb.push("rose sur un arceau" + (ax === a.x0 ? "" : " (après son saut)")); }); }
    for (const h of T.haies) { if (T.dep.x > h.x - R && T.dep.x < h.x + h.w + R && T.dep.y > h.y - R && T.dep.y < h.y + h.h + R) pb.push("haie sur le départ");
      for (const a of T.A) if (a.x0 > h.x - 8 && a.x0 < h.x + h.w + 8 && a.y0 > h.y - 8 && a.y0 < h.y + h.h + 8) pb.push("haie sur un arceau"); }
    // les points de départ possibles : le départ, et le passage de chaque haie (on la contourne d'abord : c'est le principe de ces trous)
    const ok = T.A.map((_, i) => { for (const sa of sautes[i] === null ? [false] : [true]) for (const d0 of departs(T)) for (const t0 of [0, .9, 1.9, .45, 1.4, 2.6, 3.3]) { const S = { t: t0, H: T, b: { x: d0.x, y: d0.y }, A: T.A.map((a, j) => Object.assign({}, a, { x0: j === i && sa ? sautes[i] : a.x0, x: j === i && sa ? sautes[i] : a.x0, y: a.y0, ok: j !== i })), chatPris: true, vies: 3 };
        bouger(S); const vise = Math.atan2(S.A[i].y - S.b.y, S.A[i].x - S.b.x), angles = [];   // tout le tour (rebonds), puis finement autour de la ligne directe
        for (let k = 0; k < 180; k++) angles.push(k / 180 * 6.2832); for (let k = -40; k <= 40; k++) angles.push(vise + k * .004);
        for (const an of angles) for (const f of [.2, .35, .5, .65, .8, T.deroule ? DEROULE_F - .01 : 1]) { const C = { t: S.t, H: T, b: { x: S.b.x, y: S.b.y, vx: Math.cos(an) * f * VMAX, vy: Math.sin(an) * f * VMAX }, A: S.A.map(x => Object.assign({}, x)), chatPris: true, passes: 0, haie: 0, chat: 0, rot: 0, rt: 0 };
          let r = null, m = 0; while (!r && m++ < 1100) { C.t += PAS; bouger(C); r = rouler(C, PAS); } if (r !== "rose" && C.passes > 0) return true; } }
      return false; });
    return { n, ok, pb };
  }
  /** une partie complète simulée (sans dessin) : { pts, trou, coups, fantome, … } ; o (tests) : { infini: vies sans fin, duree: s de jeu au plus } */
  function simuler(niv, graine, maxTrous, o) {
    const S = nouvelleS(), p = pilote(niv, graine); let n = 0; o = o || {}; S.infini = !!o.infini; S.relances = 0; if (o.depart > 1) { S.trou = o.depart - 1; trouSuivant(S); }
    while (!S.fini && n++ < 400000 && !(o.duree && S.t >= o.duree)) {
      if (!S.roule && S.trans <= 0 && !S.vise) S.vise = { t: 0, auto: 1 };
      tirerAuto(S, p);
      etape(S, PAS); S.ev.length = 0;
      if (maxTrous && S.trou > maxTrous) { S.fini = true; S.pourquoi = "limite"; }
    }
    if (o.duree && !S.fini) { S.fini = true; S.pourquoi = "temps"; }
    return { pts: S.pts, trou: S.trou, coups: coderCoups(S.coups), relances: S.relances, journal: S.journal, fantome: coderFantome(S.best), maitres: S.maitres, nCoups: S.coups.length, duree: S.coups.reduce((s, c) => s + c[2], 0) / 4, pourquoi: S.pourquoi, S };
  }

  /** le pilote automatique vise (1 s), puis tire tout de suite ou attend le moment qu'il a choisi */
  function tirerAuto(S, p) {
    if (!S.vise || !S.vise.auto) return;
    if (!S.vise.plan && S.vise.t >= VISE_AUTO) { const c = p(S); if (c.d > 0) { S.vise.plan = c; S.vise.feu = S.vise.t + c.d; } else { lancerCoup(S, c.a, c.f); return; } }
    if (S.vise.plan && S.vise.t >= S.vise.feu) lancerCoup(S, S.vise.plan.a, S.vise.plan.f);
  }

  /* ---------- codage compact : les coups (3 caractères chacun) et le fantôme (le meilleur coup de chaque trou, 16 positions au plus) ---------- */
  const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_", FANT_MAX = 1200, FANT_PTS = 16;
  function coderCoups(cs) { let c = ""; for (const [t, bits, d] of cs) c += B64[t & 63] + B64[bits & 63] + B64[clamp(d, 0, 63)]; return c; }   // le trou modulo 64 : la partie n'a pas de fin
  function simplifier(p) {   // garde les rebonds : Ramer-Douglas-Peucker jusqu'à FANT_PTS positions
    const n = p.length / 2; if (n <= FANT_PTS) return p.slice();
    let eps = 1.5, garde;
    for (let essai = 0; essai < 12; essai++) { garde = new Uint8Array(n); garde[0] = garde[n - 1] = 1; const pile = [[0, n - 1]];
      while (pile.length) { const [i, j] = pile.pop(); let dm = -1, im = -1; const ax = p[i * 2], ay = p[i * 2 + 1], bx = p[j * 2], by = p[j * 2 + 1], L = Math.hypot(bx - ax, by - ay) || 1;
        for (let k = i + 1; k < j; k++) { const d = Math.abs((bx - ax) * (ay - p[k * 2 + 1]) - (ax - p[k * 2]) * (by - ay)) / L; if (d > dm) { dm = d; im = k; } }
        if (dm > eps) { garde[im] = 1; pile.push([i, im], [im, j]); } }
      let c = 0; for (let k = 0; k < n; k++) c += garde[k]; if (c <= FANT_PTS) break; eps *= 1.6; }
    const out = []; for (let k = 0; k < n; k++) if (garde[k]) out.push(p[k * 2], p[k * 2 + 1]);
    while (out.length > FANT_PTS * 2) out.splice(2 + 2 * Math.floor((out.length / 2 - 2) / 2), 2);
    return out;
  }
  function coderFantome(best) {
    const segs = []; let fin = 0;
    for (let t = 1; t <= 63; t++) { const B = best[t]; if (!B) { segs.push(""); continue; } const p = simplifier(B.p); let s = "";
      for (let i = 0; i < p.length; i += 2) { const x = Math.round(clamp(p[i] / LW, 0, 1) * 511), y = Math.round(clamp(p[i + 1] / LH, 0, 1) * 511); s += B64[x >> 3] + B64[((x & 7) << 3) | (y >> 6)] + B64[y & 63]; }
      segs.push(s); fin = t; }
    let c = segs.slice(0, fin).join("."); while (c.length > FANT_MAX) { const i = c.lastIndexOf("."); if (i < 0) { c = ""; break; } c = c.slice(0, i); }
    return c;
  }
  function decoderFantome(c) {
    c = String(c || ""); if (!/^[A-Za-z0-9_.-]*$/.test(c)) return null;
    return c.split(".").map(s => { if (s.length % 3 || s.length < 6) return null; const p = new Float32Array(s.length / 3 * 2);
      for (let i = 0, k = 0; i < s.length; i += 3, k += 2) { const a = B64.indexOf(s[i]), b = B64.indexOf(s[i + 1]), d = B64.indexOf(s[i + 2]); p[k] = ((a << 3) | (b >> 3)) / 511 * LW; p[k + 1] = (((b & 7) << 6) | d) / 511 * LH; }
      return p; });
  }
  const COUL_AMIS = ["#3D6FB6", "#2B8C7E", "#B83A4E", "#C76A1E", "#6E8F1C"];
  function hexAmi(nom, i) { try { const c = String(couleurReelle(couleur(nom)) || "").trim(); if (/^#[0-9a-f]{6}$/i.test(c)) return c; if (/^#[0-9a-f]{3}$/i.test(c)) return "#" + c.slice(1).split("").map(x => x + x).join(""); } catch (e) { /* hors appli */ } return COUL_AMIS[(i < 0 ? 0 : i) % 5]; }
  const moiNom = () => { try { return typeof moiVrai === "function" ? moiVrai() : (ETAT && ETAT.moi); } catch (e) { return ""; } };
  let FANT_SRV = [], MON_SRV = null, FANT_T = 0, MON_APERCU = null;
  async function chargerFantomes(force) {
    if (window.__CROQUET_SANS_ENVOI || (!force && Date.now() - FANT_T < 30000)) return; FANT_T = Date.now();
    try { const r = typeof posterAdmin === "function" ? await posterAdmin({ action: "croquet", op: "etat", fantomes: 1 }, 15000) : null;
      if (r && r.ok && Array.isArray(r.fantomes)) { FANT_SRV = r.fantomes; MON_SRV = r.monFantome && r.monFantome.f ? r.monFantome : null; if (JEU && JEU.etat !== "jeu") { JEU.amis = amisFantomes(); JEU.fantK = ""; } majChoixFant(); } } catch (e) { /* sans fantômes */ }
  }
  let FANT_APERCU = null;
  function fantomesApercu() {   // aperçu admin : trois pilotes INVENTÉS, joués par les pilotes automatiques (aucune vraie donnée), 12 trous au plus
    // des pilotes légers (calcul court : l'aperçu s'ouvre sans attendre sur un téléphone), 10 trous au plus
    const leger = sa => ({ sa, sf: sa * 2.5, n: 3, pas: .04, forces: [1.3], banques: false, max: .84, pense: 0 });
    if (!FANT_APERCU) FANT_APERCU = [["Pilote A", leger(.01), 11], ["Pilote B", leger(.025), 23], ["Pilote C", leger(.05), 5]].map(([nom, niv, g]) => { const s = simuler(niv, g, 10); return { nom, n: s.pts, f: s.fantome }; });
    return FANT_APERCU;
  }
  /** 👻 04/12 (Théo) : les fantômes de la partie, au choix (comme le ver : « Les 2 · 👑 Le 1er · 👻 Mon record · Aucun », gardé sur l'appareil) :
      mon record (le serveur le renvoie ; en aperçu, ma meilleure partie de l'aperçu, jamais gardée) et le 1er du mois s'il me devance */
  const autresSrc = () => { const moi = moiNom(); return (window.__CROQUET_SANS_ENVOI ? fantomesApercu() : FANT_SRV).filter(f => f && f.nom && f.nom !== moi); };
  function amisFantomes(tous) {
    const prep = f => { const F = f && decoderFantome(f.f); return F && F.some(Boolean) ? { nom: String(f.nom || "toi"), n: +f.n || 0, F } : null; };
    const mien = prep(window.__CROQUET_SANS_ENVOI ? MON_APERCU : MON_SRV), autres = autresSrc().map(prep).filter(Boolean);
    return (typeof mjFantomes === "function" ? mjFantomes(mien, autres, f => f.n, tous) : []).map(a => Object.assign(a, { hex: a.moi ? "#5C6B9E" : "#B8860B" }));   // sur l'herbe et le parchemin : bleu ardoise (moi), or foncé (le 1er)
  }
  /** le choix des fantômes sur l'écran d'intro (seulement s'il y a au moins un fantôme à montrer) ; mis à jour quand les fantômes arrivent */
  function majChoixFant() { const J = JEU, z = J && J.o.querySelector(".cq-intro.on .mj-fant"); if (!z || typeof avFantChoix !== "function") return; try { avFantChoix(z, amisFantomes(true), majChoixFant); J.amis = amisFantomes(); J.fantK = ""; } catch (e) { /* sans choix */ } }

  /* ---------- les dessins (à la manière des gravures anciennes : encre brune, hachures, couleurs passées) ---------- */
  const ENCRE = "#2B1D14", PAPIER = "#F4EAD2", CARTE = "#FBF5E6", ROUGE = "#B3122B", HAIE = "#3E5A2C", HAIE2 = "#577540", HERBE = "#7F9B57";
  const PALIER = () => { try { const C = window.__CROQUET_SANS_ENVOI ? window.__CROQUET_C : (window.MJ || (typeof MJ !== "undefined" ? MJ : null) || {}).courant, s = C && C.etat && C.etat.scene; return clamp(+(s && s.palier) || 0, 0, 3); } catch (e) { return 0; } };
  function toile(w, h, k, f) { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); const x = c.getContext("2d"); x.setTransform(k, 0, 0, k, 0, 0); f(x); return c; }
  function hachures(x, x0, y0, w, h, pas, ang, coul, lw) { x.save(); x.beginPath(); x.rect(x0, y0, w, h); x.clip(); x.strokeStyle = coul; x.lineWidth = lw || .6; x.beginPath();
    const L = w + h; for (let d = -L; d < L; d += pas) { x.moveTo(x0 + d, y0); x.lineTo(x0 + d + Math.tan(ang) * h, y0 + h); } x.stroke(); x.restore(); }
  /** une rose (blanche à moitié peinte en rouge, ou toute rouge une fois le premier palier passé) */
  function rose(x, cx, cy, r, rouge, ph) {
    x.fillStyle = rouge ? ROUGE : "#F7F2E6"; x.beginPath(); x.arc(cx, cy, r, 0, 6.283); x.fill();
    if (!rouge) { x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 6.283); x.clip(); x.fillStyle = ROUGE; x.beginPath(); x.moveTo(cx - r, cy - r); x.lineTo(cx + r * Math.cos(ph) * .4, cy - r); x.lineTo(cx - r * .2, cy + r); x.lineTo(cx - r, cy + r); x.fill();
      x.fillRect(cx - r * .25, cy, 1.4, r * 1.1); x.restore(); }   // la peinture coule encore
    x.strokeStyle = rouge ? "#5E0716" : "#6E5A48"; x.lineWidth = .8; x.beginPath(); for (let k = 0; k < 3; k++) { x.moveTo(cx + r * (.75 - k * .25), cy); x.arc(cx, cy, r * (.75 - k * .25), 0, 5.2); } x.stroke();
  }
  function massif(x, o, rouge, k) {
    const r = alea(Math.round(o.x * 13 + o.y * 7));
    x.fillStyle = "rgba(30,40,20,.28)"; x.beginPath(); x.ellipse(o.x + 3, o.y + 4, o.r + 2, o.r * .8, 0, 0, 6.283); x.fill();
    x.fillStyle = HAIE; x.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; x.moveTo(o.x + Math.cos(a) * o.r * .62 + o.r * .45, o.y + Math.sin(a) * o.r * .62); x.arc(o.x + Math.cos(a) * o.r * .62, o.y + Math.sin(a) * o.r * .62, o.r * .45, 0, 6.283); } x.fill();
    x.strokeStyle = "rgba(20,30,12,.55)"; x.lineWidth = .6; x.beginPath(); for (let i = 0; i < 14; i++) { const a = r() * 6.283, d = r() * o.r * .9; x.moveTo(o.x + Math.cos(a) * d, o.y + Math.sin(a) * d); x.lineTo(o.x + Math.cos(a) * d + 3, o.y + Math.sin(a) * d + 2); } x.stroke();
    const nr = Math.max(3, Math.round(o.r / 4)); for (let i = 0; i < nr; i++) { const a = i / nr * 6.283 + r(), d = o.r * (.35 + r() * .35); rose(x, o.x + Math.cos(a) * d, o.y + Math.sin(a) * d, o.r * .27, rouge || i % 3 === 0 && false, r() * 6); }
  }
  function haieRect(x, h) {
    x.fillStyle = "rgba(20,30,12,.3)"; x.fillRect(h.x + 3, h.y + 4, h.w, h.h);
    x.fillStyle = HAIE; x.fillRect(h.x, h.y, h.w, h.h);
    x.fillStyle = HAIE2; x.beginPath(); for (let i = h.x + 6; i < h.x + h.w; i += 11) { x.moveTo(i + 6, h.y + 3); x.arc(i, h.y + 3, 6, 0, 6.283); } x.fill();
    hachures(x, h.x, h.y, h.w, h.h, 4, .5, "rgba(15,25,8,.45)", .6);
    x.strokeStyle = ENCRE; x.lineWidth = 1; x.strokeRect(h.x + .5, h.y + .5, h.w - 1, h.h - 1);
  }
  function pelouse(J, T, pal) {
    return toile(LW, LH, J.k, x => {
      x.fillStyle = HERBE; x.fillRect(0, 0, LW, LH);
      for (let i = 0; i < 12; i++) if (i % 2) { x.fillStyle = "rgba(255,248,220,.07)"; x.fillRect(0, i * LH / 12, LW, LH / 12); }
      hachures(x, 0, 0, LW, LH, 6, .35, "rgba(43,29,20,.07)", .5);
      // l'allée de gravier qui fait le tour, et le petit rond de départ
      x.strokeStyle = "#D9C9A3"; x.lineWidth = 11; x.strokeRect(M + 6, M + 6, LW - 2 * M - 12, LH - 2 * M - 12);
      const r = alea(T.n * 53 + 1); x.fillStyle = "rgba(90,70,40,.45)"; for (let i = 0; i < 520; i++) { const t = r(), c = r() < .5; const xx = c ? M + 1 + r() * 10 + (r() < .5 ? 0 : LW - 2 * M - 12) : M + t * (LW - 2 * M), yy = c ? M + t * (LH - 2 * M) : M + 1 + r() * 10 + (r() < .5 ? 0 : LH - 2 * M - 12); x.fillRect(xx, yy, .9, .9); }
      x.fillStyle = "#D9C9A3"; x.beginPath(); x.arc(T.dep.x, T.dep.y, 15, 0, 6.283); x.fill(); x.strokeStyle = "rgba(43,29,20,.5)"; x.lineWidth = 1; x.setLineDash([2, 3]); x.stroke(); x.setLineDash([]);
      // la haie taillée tout autour
      x.fillStyle = HAIE; x.fillRect(0, 0, LW, M); x.fillRect(0, LH - M, LW, M); x.fillRect(0, 0, M, LH); x.fillRect(LW - M, 0, M, LH);
      x.fillStyle = HAIE2; x.beginPath(); for (let i = 8; i < LW; i += 14) { x.moveTo(i + 7, M - 2); x.arc(i, M - 2, 7, 0, 6.283); x.moveTo(i + 7, LH - M + 2); x.arc(i, LH - M + 2, 7, 0, 6.283); }
      for (let i = 8; i < LH; i += 14) { x.moveTo(M + 5, i); x.arc(M - 2, i, 7, 0, 6.283); x.moveTo(LW - M + 9, i); x.arc(LW - M + 2, i, 7, 0, 6.283); } x.fill();
      hachures(x, 0, 0, LW, M + 4, 4, .5, "rgba(15,25,8,.4)"); hachures(x, 0, LH - M - 4, LW, M + 4, 4, .5, "rgba(15,25,8,.4)"); hachures(x, 0, 0, M + 4, LH, 4, .5, "rgba(15,25,8,.4)"); hachures(x, LW - M - 4, 0, M + 4, LH, 4, .5, "rgba(15,25,8,.4)");
      x.strokeStyle = ENCRE; x.lineWidth = 1.2; x.strokeRect(M + 5, M + 5, LW - 2 * M - 10, LH - 2 * M - 10);
      T.haies.forEach(h => haieRect(x, h));
      T.roses.forEach(o => massif(x, o, pal >= 1, J.k));
    });
  }
  /** un garde-carte plié en arceau (dessiné une fois par largeur et couleur) */
  function arceauLutin(J, l, coeur) {
    const cle = "a" + l + (coeur ? "c" : "p"); if (J.lut[cle]) return J.lut[cle];
    const w = l + 24, h = 56;
    return (J.lut[cle] = toile(w, h, J.k, x => { x.translate(w / 2, 44);
      x.fillStyle = "rgba(25,35,15,.28)"; x.beginPath(); x.ellipse(3, 6, l / 2 + 6, 7, 0, 0, 6.283); x.fill();
      x.fillStyle = CARTE; x.strokeStyle = ENCRE; x.lineWidth = 1.3; x.beginPath(); x.moveTo(-l / 2 - 5, 0); x.quadraticCurveTo(0, -44, l / 2 + 5, 0); x.lineTo(l / 2 - 5, 0); x.quadraticCurveTo(0, -30, -l / 2 + 5, 0); x.closePath(); x.fill(); x.stroke();
      x.strokeStyle = "rgba(43,29,20,.35)"; x.lineWidth = .5; x.beginPath(); x.moveTo(-l / 2 + 1, -2); x.quadraticCurveTo(0, -38, l / 2 - 1, -2); x.stroke();
      x.fillStyle = coeur ? ROUGE : ENCRE; x.font = "bold 9px Georgia,serif"; x.textAlign = "center";
      [-.3, 0, .3].forEach(t => { const px = t * l * .9, py = -37 * (1 - (2 * t) * (2 * t)) * .5 - 4; x.fillText(coeur ? "♥" : "♠", px, py + 3); });
      // la tête (côté gauche, posée dans l'herbe) et les mains (côté droit)
      x.fillStyle = "#F1D9BE"; x.strokeStyle = ENCRE; x.lineWidth = 1; x.beginPath(); x.arc(-l / 2 - 5, 3, 5, 0, 6.283); x.fill(); x.stroke();
      x.fillStyle = "#4A3424"; x.beginPath(); x.arc(-l / 2 - 5, 1, 5, 3.4, 6.1); x.fill();
      x.fillStyle = ENCRE; x.beginPath(); x.arc(l / 2 + 4, 2, 2.2, 0, 6.283); x.arc(l / 2 + 8, 3, 2.2, 0, 6.283); x.fill();
    }));
  }
  function soldatLutin(J, k) {
    const cle = "s" + k; if (J.lut[cle]) return J.lut[cle];
    return (J.lut[cle] = toile(40, 46, J.k, x => { x.translate(20, 26);
      x.fillStyle = "rgba(25,35,15,.3)"; x.beginPath(); x.ellipse(2, 15, 15, 4, 0, 0, 6.283); x.fill();
      x.strokeStyle = ENCRE; x.lineWidth = 1.6; x.beginPath(); x.moveTo(-6, 12); x.lineTo(-7, 18); x.moveTo(6, 12); x.lineTo(7, 18); x.moveTo(-13, -2); x.lineTo(-17, 6); x.moveTo(13, -2); x.lineTo(17, -12); x.stroke();
      x.strokeStyle = "#7A5A30"; x.lineWidth = 1.2; x.beginPath(); x.moveTo(17, 10); x.lineTo(17, -22); x.stroke(); x.fillStyle = "#9AA0A6"; x.beginPath(); x.moveTo(17, -26); x.lineTo(19, -21); x.lineTo(15, -21); x.fill();
      x.fillStyle = CARTE; x.strokeStyle = ENCRE; x.lineWidth = 1.2; x.beginPath(); x.rect(-13, -10, 26, 23); x.fill(); x.stroke();
      x.fillStyle = k % 2 ? ENCRE : ROUGE; x.font = "bold 8px Georgia,serif"; x.textAlign = "center"; x.fillText(k % 2 ? "♣ ♣" : "♦ ♦", 0, -1); x.fillText(k % 2 ? "♣" : "♦", 0, 9);
      x.fillStyle = "#F1D9BE"; x.beginPath(); x.arc(0, -15, 5.5, 0, 6.283); x.fill(); x.stroke();
      x.fillStyle = "#4A3424"; x.fillRect(-5, -22, 10, 3);
    }));
  }
  function herissonLutin(J) {
    if (J.lut.h) return J.lut.h;
    return (J.lut.h = toile(30, 30, J.k, x => { x.translate(15, 15);
      x.strokeStyle = "#4A3220"; x.lineWidth = 1.1; x.beginPath(); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; x.moveTo(Math.cos(a) * 6, Math.sin(a) * 6); x.lineTo(Math.cos(a + .2) * (R + 3.5), Math.sin(a + .2) * (R + 3.5)); } x.stroke();
      x.fillStyle = "#8A6643"; x.beginPath(); x.arc(0, 0, R - 1.5, 0, 6.283); x.fill();
      x.strokeStyle = "rgba(43,29,20,.6)"; x.lineWidth = .6; x.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; x.moveTo(Math.cos(a) * 2, Math.sin(a) * 2); x.lineTo(Math.cos(a) * (R - 2), Math.sin(a) * (R - 2)); } x.stroke();
      x.fillStyle = "#D9BC95"; x.beginPath(); x.ellipse(R - 3, 0, 3.4, 2.6, 0, 0, 6.283); x.fill(); x.fillStyle = ENCRE; x.beginPath(); x.arc(R, 0, 1.2, 0, 6.283); x.arc(R - 4, -1.6, .9, 0, 6.283); x.fill();
      x.strokeStyle = ENCRE; x.lineWidth = .8; x.beginPath(); x.arc(0, 0, R + 3.5, 0, 6.283); x.globalAlpha = .25; x.stroke();
    }));
  }
  /** le Chat (gris rayé, comme dans les gravures) : la tête qui s'efface, le sourire qui reste */
  function chatLutins(J) {
    if (J.lut.ch) return J.lut.ch;
    const tete = toile(60, 56, J.k, x => { x.translate(30, 30); x.fillStyle = "#8E877A"; x.strokeStyle = ENCRE; x.lineWidth = 1;
      x.beginPath(); x.moveTo(-19, -8); x.lineTo(-17, -26); x.lineTo(-6, -17); x.lineTo(6, -17); x.lineTo(17, -26); x.lineTo(19, -8); x.arc(0, 0, 20, -.4, Math.PI + .4); x.closePath(); x.fill(); x.stroke();
      x.strokeStyle = "#4E4840"; x.lineWidth = 1.4; x.beginPath(); for (let i = -2; i <= 2; i++) { x.moveTo(i * 4, -16); x.lineTo(i * 4.6, -8); } x.moveTo(-19, -2); x.lineTo(-11, 0); x.moveTo(19, -2); x.lineTo(11, 0); x.stroke();
      x.fillStyle = "#D9A441"; x.beginPath(); x.ellipse(-8, -5, 4, 3, 0, 0, 6.283); x.ellipse(8, -5, 4, 3, 0, 0, 6.283); x.fill(); x.fillStyle = ENCRE; x.fillRect(-8.6, -8, 1.2, 6); x.fillRect(7.4, -8, 1.2, 6); });
    const sourire = toile(60, 30, J.k, x => { x.translate(30, 10); x.fillStyle = "#FFFDF4"; x.strokeStyle = ENCRE; x.lineWidth = 1.2;
      x.beginPath(); x.moveTo(-18, 0); x.quadraticCurveTo(0, 18, 18, 0); x.quadraticCurveTo(0, 8, -18, 0); x.fill(); x.stroke();
      x.lineWidth = .7; x.beginPath(); for (let i = -4; i <= 4; i++) { x.moveTo(i * 3.6, 2 + (16 - i * i) * .22); x.lineTo(i * 3.6, 9 - Math.abs(i) * .9); } x.stroke(); });
    return (J.lut.ch = { tete, sourire });
  }
  /** les personnages des bulles (images posées dans la page) : la Reine (sans sa couronne au deuxième palier) et le Lapin blanc */
  function portrait(qui, pal) {
    const c = document.createElement("canvas"); c.width = 112; c.height = 120; const x = c.getContext("2d"); x.scale(2, 2); x.lineJoin = "round";
    x.strokeStyle = ENCRE; x.lineWidth = 1.2;
    if (qui === "dame") {
      x.fillStyle = ROUGE; x.beginPath(); x.moveTo(8, 60); x.lineTo(14, 30); x.lineTo(42, 30); x.lineTo(48, 60); x.closePath(); x.fill(); x.stroke();
      x.fillStyle = CARTE; x.beginPath(); x.moveTo(22, 30); x.lineTo(28, 60); x.lineTo(34, 30); x.closePath(); x.fill(); x.stroke();
      x.fillStyle = ROUGE; x.font = "bold 8px Georgia,serif"; x.textAlign = "center"; x.fillText("♥", 28, 44); x.fillText("♥", 28, 54);
      x.fillStyle = "#E9C79F"; x.beginPath(); x.arc(28, 21, 10, 0, 6.283); x.fill(); x.stroke();
      x.fillStyle = "#3A2418"; x.beginPath(); x.arc(28, 18, 10.5, 3.3, 6.1); x.fill();
      x.strokeStyle = ENCRE; x.lineWidth = 1.1; x.beginPath(); x.moveTo(22, 21); x.lineTo(26, 22); x.moveTo(34, 21); x.lineTo(30, 22); x.moveTo(24, 27); x.quadraticCurveTo(28, 24, 32, 27); x.stroke();
      x.fillStyle = CARTE; x.beginPath(); x.ellipse(28, 31, 13, 3, 0, 0, 6.283); x.fill(); x.stroke();
      if (pal < 2) { x.fillStyle = "#D4A62A"; x.beginPath(); x.moveTo(19, 11); x.lineTo(19, 3); x.lineTo(23.5, 7); x.lineTo(28, 1); x.lineTo(32.5, 7); x.lineTo(37, 3); x.lineTo(37, 11); x.closePath(); x.fill(); x.stroke(); }
      else { x.fillStyle = "#D4A62A"; x.save(); x.translate(47, 55); x.rotate(.6); x.beginPath(); x.moveTo(-8, 4); x.lineTo(-8, -3); x.lineTo(-4, 0); x.lineTo(0, -5); x.lineTo(4, 0); x.lineTo(8, -3); x.lineTo(8, 4); x.closePath(); x.fill(); x.stroke(); x.restore(); }
    } else {
      x.fillStyle = "#FBF8F0"; x.beginPath(); x.ellipse(22, 8, 3.5, 10, -.15, 0, 6.283); x.ellipse(31, 8, 3.5, 10, .15, 0, 6.283); x.fill(); x.stroke();
      x.fillStyle = "#E9A7A7"; x.beginPath(); x.ellipse(22, 8, 1.4, 6.5, -.15, 0, 6.283); x.ellipse(31, 8, 1.4, 6.5, .15, 0, 6.283); x.fill();
      x.fillStyle = "#6B4A2E"; x.beginPath(); x.moveTo(14, 58); x.lineTo(16, 30); x.lineTo(38, 30); x.lineTo(40, 58); x.closePath(); x.fill(); x.stroke();
      x.fillStyle = "#D9B24A"; x.beginPath(); x.moveTo(22, 30); x.lineTo(27, 52); x.lineTo(32, 30); x.closePath(); x.fill(); x.stroke();
      x.fillStyle = "#FBF8F0"; x.beginPath(); x.arc(27, 22, 9, 0, 6.283); x.fill(); x.stroke();
      x.fillStyle = "#B3262E"; x.beginPath(); x.arc(24, 20, 1.6, 0, 6.283); x.arc(30, 20, 1.6, 0, 6.283); x.fill();
      x.fillStyle = "#D9A0A0"; x.beginPath(); x.arc(27, 25, 1.5, 0, 6.283); x.fill();
      x.fillStyle = "#E8C14A"; x.beginPath(); x.arc(44, 40, 7, 0, 6.283); x.fill(); x.stroke(); x.fillStyle = CARTE; x.beginPath(); x.arc(44, 40, 5, 0, 6.283); x.fill();
      x.beginPath(); x.moveTo(44, 40); x.lineTo(44, 36.5); x.moveTo(44, 40); x.lineTo(46.5, 41); x.stroke(); x.beginPath(); x.moveTo(44, 33); x.quadraticCurveTo(40, 30, 36, 33); x.stroke();
    }
    return c.toDataURL();
  }

  /* ---------- le son (WebAudio, coupé si indisponible ou si le son de l'appli est coupé) ---------- */
  function sonCroquet() {
    let ac = null; try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ac = new AC(); } catch (e) { return null; }
    let bruit = null; try { bruit = ac.createBuffer(1, ac.sampleRate * .3, ac.sampleRate); const d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch (e) { bruit = null; }
    const souffle = (t0, d, f, q, vol) => { if (!bruit) return; try { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = bruit; b.type = "bandpass"; b.frequency.value = f; b.Q.value = q;
      g.gain.setValueAtTime(vol, ac.currentTime + t0); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + t0 + d); s.connect(b); b.connect(g); g.connect(ac.destination); s.start(ac.currentTime + t0); s.stop(ac.currentTime + t0 + d + .02); } catch (e) { /* muet */ } };
    const bip = (f1, f2, d, type, vol, t0) => { try { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + (t0 || 0); o.type = type || "triangle"; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + d);
      g.gain.setValueAtTime(vol || .07, t); g.gain.exponentialRampToValueAtTime(.001, t + d + .05); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .08); } catch (e) { /* muet */ } };
    return {
      tock(f) { souffle(0, .07, 1600, 2.5, .5 + f * .4); bip(240, 110, .07, "sine", .25); },
      cartes() { for (let i = 0; i < 5; i++) souffle(i * .04, .03, 3400, 1.2, .18); },
      arceau() { bip(880, 1320, .1); souffle(0, .04, 3000, 1, .12); },
      reine() { try { const o = ac.createOscillator(), l = ac.createOscillator(), lg = ac.createGain(), g = ac.createGain(), t = ac.currentTime; o.type = "sawtooth"; o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(240, t + .55);
        l.frequency.value = 9; lg.gain.value = 26; l.connect(lg); lg.connect(o.frequency); g.gain.setValueAtTime(.05, t); g.gain.exponentialRampToValueAtTime(.001, t + .6); o.connect(g); g.connect(ac.destination); o.start(t); l.start(t); o.stop(t + .65); l.stop(t + .65); } catch (e) { /* muet */ } },
      chat() { bip(420, 880, .35, "sine", .06); }, perdu() { bip(200, 70, .35, "sine", .3); }, maitre() { bip(660, 990, .1); bip(990, 1480, .14, "triangle", .07, .09); },
      pause() { try { ac.suspend(); } catch (e) { } }, reprise() { try { ac.resume(); } catch (e) { } }, fin() { try { ac.close(); } catch (e) { } } };
  }

  /* ---------- le jeu à l'écran ---------- */
  let JEU = null;
  const REINE_CRIS = ["« Qu'on lui coupe la tête ! »", "« Maladroit ! Gardes ! »", "« Qu'on leur coupe la tête à tous ! »", "« Encore raté ! »"];
  function ouvrirCroquet() {
    if (JEU) return;
    styleCroquet(); chargerFantomes();
    const o = document.createElement("div"); o.className = "cq-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Le croquet de la Reine");
    o.innerHTML = '<canvas class="cq-cv" aria-hidden="true"></canvas>' +
      '<div class="cq-hud"><span class="cq-p" aria-live="polite">⭐ 0</span><span class="cq-tr">⛳ Trou 1</span><span class="cq-v" aria-label="Vies">❤️❤️❤️</span><button type="button" class="cq-x" aria-label="Fermer">✕</button></div>' +
      '<div class="cq-msg" aria-live="polite"></div><div class="cq-reine" aria-live="polite"><img alt="" class="cq-rq"><span></span></div><div class="cq-intro"></div><div class="cq-tourne" role="status">📱 Tourne ton téléphone en hauteur</div>';
    document.body.appendChild(o); document.body.classList.add("cq-ouvert");
    const cv = o.querySelector("canvas"), g = cv.getContext("2d", { alpha: false });
    const J = JEU = { o, cv, g, S: null, raf: 0, dernier: 0, acc: 0, W: 1, H: 1, dpr: 1, s: 1, ox: 0, oy: 0, k: 1, etat: "intro", pause: false, msgT: 0, reineT: 0, flash: 0, parts: new Array(60), np: 0,
      qual: 1, qn: 0, qs: 0, son: window.CQ_SON_OFF || lire("versus.son") === "0" ? null : sonCroquet(), amis: [], moisDepart: MOIS_K, palier: PALIER(), lut: {}, couches: {}, fantK: "", ips: [] };
    for (let i = 0; i < 60; i++) J.parts[i] = { x: 0, y: 0, vx: 0, vy: 0, v: 0, c: "#fff" };
    try { J.reduit = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("reduit"); } catch (e) { J.reduit = false; }
    J.portraits = { dame: portrait("dame", J.palier), lapin: portrait("blanc", 0) }; o.querySelector(".cq-rq").src = J.portraits.dame;
    const taille = () => { const r = o.getBoundingClientRect(); J.dpr = Math.min(1.5, window.devicePixelRatio || 1) * J.qual; J.W = r.width; J.H = r.height; cv.width = Math.round(J.W * J.dpr); cv.height = Math.round(J.H * J.dpr);
      const hud = 54, bande = 128; J.s = Math.min(J.W / LW, (J.H - hud - bande) / LH, 1.6); J.ox = (J.W - LW * J.s) / 2; J.oy = hud + Math.max(0, (J.H - hud - bande - LH * J.s) * .25);
      if (window.Ordi && Ordi.colonne) Ordi.colonne(o, J.ox, LW * J.s);   // 💻 (10/12/2026) compteurs au-dessus de la colonne (ordinateur)
      // les bulles (le Lapin, les points) s'affichent sous le terrain, jamais par-dessus le jeu ; la Reine en bas
      const bas = J.oy + LH * J.s; o.style.setProperty("--cq-msg-top", (J.H - bas >= 118 ? Math.round(bas + 6) : 58) + "px");
      const k = J.s * J.dpr; if (Math.abs(k - J.k) > .01) { J.k = k; J.lut = {}; J.couches = {}; J.fantK = ""; } };
    taille(); J.taille = taille; addEventListener("resize", taille);
    const pos = e => ({ x: e.clientX, y: e.clientY });
    J.bas = e => { if (e.target.closest("button, .cq-intro, .cq-msg.fin")) return; const S = J.S; if (J.etat !== "jeu" || !S || S.roule || S.trans > 0 || S.fini || J.auto) return;
      e.preventDefault(); const p = pos(e); J.doigt = { x0: p.x, y0: p.y, x: p.x, y: p.y }; S.vise = { t: 0 }; try { o.setPointerCapture(e.pointerId); } catch (x) { /* */ } };
    J.bouge = e => { if (!J.doigt) return; const p = pos(e); J.doigt.x = p.x; J.doigt.y = p.y; };
    J.haut = () => { const d = J.doigt, S = J.S; J.doigt = null; if (!d || !S || !S.vise) return; const dx = d.x0 - d.x, dy = d.y0 - d.y, L = Math.hypot(dx, dy);
      if (L < 12) { S.vise = null; message("👆 Tire plus loin vers l'arrière, puis lâche", 1.4); return; }
      lancerCoup(S, Math.atan2(dy, dx), Math.min(1, L / TIRE_MAX)); };
    J.annule = () => { J.doigt = null; if (J.S) J.S.vise = null; };
    o.addEventListener("pointerdown", J.bas); o.addEventListener("pointermove", J.bouge); addEventListener("pointerup", J.haut); addEventListener("pointercancel", J.annule);
    J.clavier = e => { if (e.key === "Escape" && e.type === "keydown") fermerCroquet(); };
    document.addEventListener("keydown", J.clavier);
    J.visib = () => { if (document.visibilityState === "hidden") { J.pause = true; J.annule(); if (J.son) J.son.pause(); } else if (!J.pauseB) { J.pause = false; J.dernier = 0; J.gR = J.gJ = 0; if (J.son) J.son.reprise(); } }; document.addEventListener("visibilitychange", J.visib);
    o.querySelector(".cq-x").addEventListener("click", () => fermerCroquet());
    intro();
    J.raf = requestAnimationFrame(boucle);
  }
  const esc2 = t => typeof esc === "function" ? esc(t) : String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function intro() {
    const J = JEU, C = (window.MJ && MJ.courant && MJ.courant.type === "croquet" && MJ.courant) || window.__CROQUET_C || null, K = (C && C.contenu) || {};
    const rec = +lire(CLE_RECORD) || 0, el = J.o.querySelector(".cq-intro");
    el.innerHTML = '<div class="cq-carte"><b class="cq-titre">' + esc2((K.ico || "🦩") + " " + (K.titre || "")) + "</b>" + (K.accroche ? "<p>" + esc2(K.accroche) + "</p>" : "") +
      '<p class="cq-geste">👆 Pose le doigt, tire vers l\'arrière, lâche : le flamant frappe le hérisson.</p>' +
      '<p class="cq-base">🃏 Passe dans les arceaux (les gardes-cartes pliés en deux). 2 arceaux d\'un coup = 4 points, 3 = 9 ; +1 si tu ne touches aucune haie.</p>' +
      '<p class="cq-base">❤️ 3 vies : un coup sans arceau en coûte une. Dans les roses aussi : le hérisson revient d\'où il est parti et le coup ne compte pas. Après 2 ratés de suite, le Lapin le replace au point de départ le plus proche d\'un arceau à passer.</p>' +
      '<p class="cq-base">😸 Fais rouler ton hérisson sur le Chat : il te rend une vie. Les soldats font rebondir le hérisson. Chaque trou est un peu plus dur que le précédent.</p>' +
      (K.regle && K.regle.length ? "<details class=\"cq-plus regle-plus\"><summary>📖 Toute la règle</summary><ul>" + K.regle.map(l => "<li>" + esc2(l) + "</li>").join("") + "</ul></details>" : "") +
      '<div class="avj-fant mj-fant" hidden></div>' +
      '<small>' + (rec ? "🏆 Ton record du mois : " + rec + " point" + (rec > 1 ? "s" : "") : "Première partie du mois") + (window.__CROQUET_SANS_ENVOI ? " · aperçu : rien n'est envoyé" : "") + "</small>" +
      '<button type="button" class="cq-go">🦩 Jouer</button></div>';
    el.classList.add("on"); J.etat = "intro"; majChoixFant();
    if (window.incAccueil) incAccueil(el.querySelector(".cq-carte") || el, 202703);   // 🌀 la 4e semaine : une faille s'est ouverte (js/42-incursions.js)
    el.querySelector(".cq-go").addEventListener("click", () => { el.classList.remove("on"); demarrer(); });
  }
  function demarrer() { const J = JEU; J.palier = PALIER(); J.couches = {}; J.S = nouvelleS(); J.etat = "jeu"; J.acc = 0; J.dernier = 0; J.gR = J.gJ = 0; J.moisDepart = moisCourant(); J.amis = amisFantomes(); J.fantK = ""; J.envoye = false; lireEv(J, J.S); maj();
    // le jeton de départ : le serveur note SON heure maintenant (une partie sans départ noté, ou envoyée trop vite, ne compte pas)
    if (!window.__CROQUET_SANS_ENVOI) { const S = J.S;
      S.depart = (async () => { try { const r = typeof posterAdmin === "function" ? await posterAdmin({ action: "croquet", op: "debut" }, 15000) : null; return r && r.ok ? (typeof r.id === "string" && r.id ? r.id : true) : false; } catch (e) { return false; } })();
      S.depart.then(ok => { if (!ok && JEU === J && J.S === S && J.etat === "jeu") message("⚠️ Le départ n'a pas pu être noté (pas de réseau ?) : cette partie se joue, mais elle ne comptera pas.", 4); }); } }
  function moisCourant() { const d = new Date(); return d.getFullYear() * 100 + d.getMonth() + 1; }
  function fermerCroquet() {
    const J = JEU; if (!J) { window.__CROQUET_SANS_ENVOI = false; return; }
    if (J.etat === "jeu" && J.S && J.S.coups.length && !J.S.fini && !J.envoye) {   // partie arrêtée en cours : elle compte telle quelle (record local et serveur)
      const S = J.S, n = S.pts, ancien = +lire(CLE_RECORD) || 0; S.fini = true; S.pourquoi = "arret"; if (n > ancien || lire(CLE_RECORD) === null) ecrire(CLE_RECORD, String(Math.max(n, ancien)));
      try { if (typeof toast === "function") toast("🏁 Partie arrêtée : tes " + n + " point" + (n > 1 ? "s" : "") + " comptent"); } catch (e) { /* hors appli */ }
      envoyer(S); }
    window.__CROQUET_SANS_ENVOI = false; cancelAnimationFrame(J.raf);
    removeEventListener("resize", J.taille); removeEventListener("pointerup", J.haut); removeEventListener("pointercancel", J.annule);
    document.removeEventListener("keydown", J.clavier); document.removeEventListener("visibilitychange", J.visib);
    if (J.son) J.son.fin(); J.o.remove(); document.body.classList.remove("cq-ouvert"); JEU = null;
  }
  function message(html, duree, fin, lapin) { const J = JEU; if (!J) return; const m = J.o.querySelector(".cq-msg"); m.className = "cq-msg" + (html ? " on" : "") + (fin ? " fin" : "") + (lapin ? " lapin" : "");
    m.innerHTML = (lapin ? '<img alt="" src="' + J.portraits.lapin + '">' : "") + "<span>" + html + "</span>"; J.msgT = duree || 1.4; }
  function reine(txt) { const J = JEU; if (!J) return; const r = J.o.querySelector(".cq-reine"); r.querySelector("span").textContent = "👑 " + String(txt).replace(/ ([!?:;»])/g, "\u00a0$1").replace(/« /g, "«\u00a0"); r.classList.add("on"); J.reineT = 2; if (J.son) J.son.reine(); }
  function boucle(now) {
    const J = JEU; if (!J) return; const t0 = performance.now();
    if (!J.dernier) J.grace = 6; else if (J.grace > 0) J.grace--;   // 6 images de grâce après un départ ou une reprise (la 1re image prépare les dessins)
    const brut = J.dernier ? (now - J.dernier) / 1000 : 1 / 60, dt = Math.min(IMG_MAX, brut); J.dernier = now;
    if (J.msgT > 0 && J.msgT < 90 && (J.msgT -= dt) <= 0) J.o.querySelector(".cq-msg").classList.remove("on");
    if (J.reineT > 0 && (J.reineT -= dt) <= 0) J.o.querySelector(".cq-reine").classList.remove("on");
    const couche_ = J.tourne || (J.tourne = (() => { try { return matchMedia("(orientation: landscape) and (pointer: coarse) and (max-height: 560px)"); } catch (e) { return { matches: false }; } })());
    if (J.etat === "jeu" && !J.pause && !couche_.matches && brut > IMG_MAX && !(J.grace > 0)) pauseCq(J);   // l'appareil a figé plus de 0,25 s : pause, jardin caché (jamais de jeu au ralenti)
    else if (J.etat === "jeu" && !J.pause && !couche_.matches) {
      J.acc += dt; let n = 0; const S = J.S;
      // le temps n'est jamais jeté : jusqu'à 0,25 s de pas fixes rattrapés par image
      while (J.acc >= PAS && n < PAS_IMG) {
        if (J.auto && !S.roule && S.trans <= 0 && !S.vise && !S.fini) S.vise = { t: 0, auto: 1 };
        if (J.auto) tirerAuto(S, J.auto);
        etape(S, PAS); J.acc -= PAS; n++; lireEv(J, S); if (S.fini) { finir(); break; } }
      if (J.etat === "jeu" && tropLent(J, brut, n * PAS)) pauseCq(J, LENT_MSG);
      maj();
      J.qn++; J.qs += dt; if (J.qn >= 60) { if (J.qs / J.qn > 1 / 40 && J.qual > .56) { J.qual = Math.max(.55, J.qual - .15); J.taille(); } J.qn = 0; J.qs = 0; }
    }
    particules(J, dt); if (J.flash > 0) J.flash -= dt * 2.5;
    dessiner(J, now / 1000);
    const c = performance.now() - t0; J.cout = J.cout ? J.cout * .95 + c * .05 : c;
    J.raf = requestAnimationFrame(boucle);
  }
  /** la garde : si le jeu avance de moins de 85 % du temps réel pendant 3 s, l'appareil est trop lent (le jeu passerait au ralenti) : pause */
  function tropLent(J, reel, jeu) { J.gR = (J.gR || 0) + reel; J.gJ = (J.gJ || 0) + jeu; if (J.gR < 3) return false; const lent = J.gJ < .85 * J.gR; J.gR = J.gJ = 0; return lent; }
  /** la pause d'un appareil trop lent : jardin caché, reprise au bouton */
  function pauseCq(J, pourquoi) {
    J.pause = true; J.pauseB = true; J.annule(); if (J.son) J.son.pause(); J.o.classList.add("en-pause");
    message("⏸ " + (pourquoi || "En pause") + '<small><button type="button" class="cq-rep">▶ Reprendre</button></small>', 999, true);
    const b = J.o.querySelector(".cq-rep"); if (b) b.addEventListener("click", () => { J.o.classList.remove("en-pause"); message("", 0); J.pauseB = false; J.pause = false; J.dernier = 0; J.acc = 0; J.gR = J.gJ = 0; if (J.son) J.son.reprise(); });
  }
  const TROU_DIT = { 3: "Les arceaux se mettent à danser… 😸 Fais rouler ton hérisson sur le Chat : il te rend une vie", 5: "Des soldats patrouillent !", 6: "Un arceau va sauter pendant que tu vises !", 9: "Frappe trop fort : le hérisson se déroule !", 12: "Un brouillard de thé tombe sur le jardin…" };
  function lireEv(J, S) {
    const E = S.ev;
    for (let i = 0; i < E.length; i += 4) {
      const k = E[i], a = E[i + 1], b = E[i + 2], c = E[i + 3];
      if (k === "trou") { J.fantK = ""; if (J.son) J.son.cartes(); const T = S.H; message("« Trou " + a + " ! " + (a === 1 ? "Oh ! mes oreilles et mes moustaches, comme il se fait tard !" : "Plus vite que ça !") + " »<small>" + esc2(T.nom) + (TROU_DIT[a] ? " · " + TROU_DIT[a] : a > 50 && a % 5 === 0 ? " · Les arceaux dansent plus vite, les soldats pressent le pas…" : a > 12 && a % 5 === 0 ? " · Les arceaux se resserrent…" : "") + "</small>", a === 1 ? 3 : 2.4, false, true); }
      else if (k === "tock") { if (J.son) J.son.tock(a); vibrer(10); }
      else if (k === "arceau") { bouffee(J, a, b, "#FBF5E6", 12); if (J.son) J.son.arceau(); vibrer(12); }
      else if (k === "chat") { bouffee(J, a, b, "#D9A441", 16); if (J.son) J.son.chat(); message(c ? "😸 Le Chat sourit : +2 points !" : "😸 Le Chat te rend une vie !", 1.6); }
      else if (k === "saute") { bouffee(J, a, b, "#B3122B", 10); reine("« Qu'on lui coupe la tête ! » L'arceau a bougé !"); }
      else if (k === "retour") { const nc = S.coups.length, tr = S.trou; setTimeout(() => { if (JEU === J && J.etat === "jeu" && J.S === S && S.coups.length === nc && S.trou === tr) message("« Par ici, par ici ! » Le Lapin replace ton hérisson au départ le plus proche d'un arceau.", 2, false, true); }, 1600); }   // jamais par-dessus le message d'un coup suivant
      else if (k === "deroule") message("🦔 Trop fort ! Le hérisson se déroule et file de travers…", 1.6);
      else if (k === "coup") { if (a > 0) { message((a > 1 ? "🃏 " + a + " arceaux d'un coup : ×" + a + " ! " : "🃏 Arceau ! ") + "+" + b + (b > a * a ? "<small>👑 Coup de maître : aucune haie touchée (+1)</small>" : ""), 1.6); if (a > 1) reine(a > 2 ? "« Hmpf… Bien joué. »" : "« Hmpf… passable. »"); }
        else { if (J.son) J.son.perdu(); vibrer([40, 30, 60]); if (!J.reduit) J.flash = 1; message((b < 0 ? "🌹 Dans les roses ! Ton hérisson revient d'où il est parti, et ce coup ne compte pas" : "❌ Aucun arceau passé") + " · −1 ❤️", b < 0 ? 2.4 : 1.6); reine(REINE_CRIS[S.coups.length % REINE_CRIS.length]); } }
      else if (k === "maitre") { if (J.son) J.son.maitre(); }
      else if (k === "fintrou") { if (J.son) J.son.cartes(); }
    }
    E.length = 0;
  }
  function vibrer(p) { try { if (window.SONS && SONS.vibrer) SONS.vibrer(p); else if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* sans vibreur */ } }
  function bouffee(J, x, y, c, n) { if (J.reduit) n = Math.min(n, 4); for (let i = 0; i < n; i++) { const p = J.parts[J.np]; J.np = (J.np + 1) % J.parts.length; p.x = x; p.y = y; p.vx = (Math.random() * 2 - 1) * 90; p.vy = (Math.random() * 2 - 1) * 90; p.v = 1; p.c = c; } }
  function particules(J, dt) { for (let i = 0; i < J.parts.length; i++) { const p = J.parts[i]; if (p.v <= 0) continue; p.x += p.vx * dt; p.y += p.vy * dt; p.v -= dt * 1.7; } }
  let HUD_K = "";
  function maj() {
    const J = JEU, S = J.S; if (!S) return;
    const k = S.pts + "|" + S.trou + "|" + S.vies; if (k === HUD_K) return; HUD_K = k;
    const q = s => J.o.querySelector(s);
    q(".cq-p").textContent = "⭐ " + S.pts; q(".cq-tr").textContent = "⛳ Trou " + S.trou; q(".cq-v").textContent = S.vies > VIES ? "❤️×" + S.vies : "❤️".repeat(Math.max(0, S.vies)) + "🤍".repeat(Math.max(0, VIES - Math.max(0, S.vies)));
  }
  function finir() {
    const J = JEU, S = J.S; J.etat = "fin"; J.doigt = null;
    const n = S.pts, ancien = +lire(CLE_RECORD) || 0, record = n > ancien || lire(CLE_RECORD) === null; if (record) ecrire(CLE_RECORD, String(Math.max(n, ancien)));
    const passe = autresSrc().filter(a => +a.n < n).map(a => a.nom), apercu = !!window.__CROQUET_SANS_ENVOI;
    if (apercu && n > 0 && (!MON_APERCU || n > MON_APERCU.n)) { const f = coderFantome(S.best); if (f) MON_APERCU = { n, f }; }   // aperçu : « mon record » le temps de l'aperçu (jamais gardé)
    reine(n > ancien && ancien ? "« Hmpf ! Recommence, et plus vite que ça ! »" : "« Qu'on lui coupe la tête ! »");
    message('<span class="cq-k">' + (S.pourquoi === "vies" ? "❤️ Plus de vies" : "🏁 Partie arrêtée") + "</span><b class=\"cq-n\">⭐ " + n + "</b><span>point" + (n > 1 ? "s" : "") + " · ⛳ trou " + S.trou + " atteint</span>" +
      "<span>" + (record && n > ancien ? (ancien ? "🏆 Nouveau record ! (avant : " + ancien + " points)" : "🏁 Ta première partie") : "Record du mois : " + ancien + " points") + "</span>" +
      "<small>👑 " + S.maitres + " coup" + (S.maitres > 1 ? "s" : "") + " de maître" + (S.maxN > 1 ? " · meilleur coup ×" + S.maxN : "") + (passe.length ? " · tu passes devant " + passe.map(esc2).join(", ") : "") + "</small>" +
      (apercu || J.test || typeof htmlProchainMJ !== "function" ? "" : htmlProchainMJ("croquet", n, ancien)) +   // 🎯 prochain palier (Théo, 12/12/2026 ; js/9-minijeux.js)
      '<small class="cq-env">' + (apercu ? "Aperçu : cette partie n'est envoyée nulle part." : "⏳ Envoi de ta partie…") + "</small>" +
      '<span class="cq-bts"><button type="button" class="cq-rejouer">↻ Rejouer</button><button type="button" class="cq-fermer">Fermer</button></span>' +
      (typeof sigLien === "function" && !apercu ? sigLien("grand · croquet", "🦩 Le croquet de la Reine (grand jeu)") : ""), 999, true);   // 🐞 10/12 (Théo) : « Un souci ? », discret, sous le résultat (js/signaler.js), jamais en aperçu admin
    J.o.querySelector(".cq-rejouer").addEventListener("click", () => { message("", 0); demarrer(); });
    J.o.querySelector(".cq-fermer").addEventListener("click", () => fermerCroquet());
    envoyer(S);
  }
  async function envoyer(S) {
    const J = JEU; if (J) J.envoye = true;
    if (window.__CROQUET_SANS_ENVOI || !S.coups.length) return;   // aperçu admin : la partie ne part jamais au serveur
    const el = () => document.querySelector(".cq-msg.fin .cq-env");
    const dep = S.depart ? await S.depart : false;   // l'identifiant du départ noté par le serveur (rendu avec la partie : relancer vite n'écrase rien)
    if (!dep) { const e0 = el(); if (e0) e0.textContent = "⚠️ Le départ de cette partie n'a pas été noté (pas de réseau) : elle ne compte pas. Rejoue avec du réseau."; return; }
    let r = null;
    try { r = typeof posterAdmin === "function" ? await posterAdmin({ action: "croquet", op: "partie", points: S.pts, mois: (J && J.moisDepart) || MOIS_K, coups: coderCoups(S.coups), fantome: coderFantome(S.best), depart: typeof dep === "string" ? dep : undefined, app: typeof appareilJeu === "function" ? appareilJeu() : "" }, 15000) : null; } catch (e) { r = null; }
    const e = el();
    if (r && r.ok) { if (r.record) chargerFantomes(true);   // 👻 mon nouveau record devient mon fantôme
      if (e) e.textContent = "✅ " + (r.message || "Partie enregistrée.") + (typeof r.total === "number" && Array.isArray(r.paliers) ? " · ensemble : " + r.total + " / " + r.paliers[r.paliers.length - 1] + " points" : "") + (r.manque ? " · " + r.manque : "") + (r.mesEssais > 0 ? " · ✋ " + (typeof texteEssais === "function" ? texteEssais(r.mesEssais) : r.mesEssais + " essais") + " ce mois-ci" : "");   // ✋ mes essais du mois (serveur, Essais.js) FANT_T = 0;
      try { if (typeof chargerMJ === "function") chargerMJ(true); } catch (x) { /* plus tard */ } }
    else if (e) e.textContent = "⚠️ " + (r && r.erreur === "reseau" ? "Pas de réseau : cette partie n'est pas partie. Rejoue quand le réseau revient." : (r && r.message) || "Le serveur n'a pas reçu cette partie : rejoue.");
  }

  /* ---------- le dessin d'une image ---------- */
  function couche(J, cle, f) { let c = J.couches[cle]; if (!c) { c = J.couches[cle] = f(); } return c; }
  function dessiner(J, tt) {
    const g = J.g, S = J.S, dpr = J.dpr, pal = J.palier;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = "#2F4424"; g.fillRect(0, 0, J.W, J.H);
    // le décor autour du terrain : la grande haie du jardin, gravée (une couche, à la taille de l'écran)
    const fond = couche(J, "fond", () => toile(J.W, J.H, dpr, x => { x.fillStyle = "#34502A"; x.fillRect(0, 0, J.W, J.H); hachures(x, 0, 0, J.W, J.H, 5, .6, "rgba(10,20,6,.35)", .7);
      x.fillStyle = "#4A6A36"; for (let i = 0; i < J.W; i += 22) for (let j = 0; j < J.H; j += 26) { x.beginPath(); x.arc(i + (j / 26 % 2) * 11, j, 9, 0, 6.283); x.fill(); }
      hachures(x, 0, 0, J.W, J.H, 7, -.5, "rgba(10,20,6,.22)", .6);
      const by = J.oy + LH * J.s + 4; x.fillStyle = "#D9C9A3"; x.fillRect(0, by, J.W, J.H - by); x.fillStyle = "rgba(90,70,40,.4)"; const r = alea(9); for (let i = 0; i < 900; i++) x.fillRect(r() * J.W, by + r() * (J.H - by), 1, 1); }));
    g.drawImage(fond, 0, 0, J.W, J.H);
    { const I = window.incursionDe && incursionDe(202703); if (I) I.dessiner(g, J, J.oy + LH * J.s + 4, tt); }   // 🌀 la 4e semaine : le petit chef et son chariot, dans l'allée sous le terrain (décor seulement)
    g.setTransform(dpr * J.s, 0, 0, dpr * J.s, dpr * J.ox, dpr * J.oy);
    if (!S) { const T = trouDe(1); g.drawImage(couche(J, "p1-" + pal, () => pelouse(J, T, pal)), 0, 0, LW, LH); g.drawImage(herissonLutin(J), T.dep.x - 15, T.dep.y - 15, 30, 30); return; }
    const T = S.H;
    if (J.trouK !== T.n) { J.trouK = T.n; for (const c in J.couches) if (/^(p\d|brume)/.test(c)) delete J.couches[c]; }   // un trou passé : ses dessins sont oubliés (une longue partie ne remplit pas la mémoire)
    g.drawImage(couche(J, "p" + T.n + "-" + pal, () => pelouse(J, T, pal)), 0, 0, LW, LH);
    // les fantômes des amis : le meilleur coup de chacun sur ce trou, en pointillés de sa couleur (une couche par trou)
    if (J.amis.length) { const cle = "f" + T.n + "|" + J.amis.length; if (J.fantK !== cle) { J.fantK = cle; J.couches.fant = fantomesCouche(J, T.n); } if (J.couches.fant) g.drawImage(J.couches.fant, 0, 0, LW, LH); }
    // le sourire du Chat
    if (T.chat && !S.chatPris) { const L = chatLutins(J), c = T.chat; g.globalAlpha = .18 + .22 * (.5 + .5 * Math.sin(tt * 1.4)); g.drawImage(L.tete, c.x - 30, c.y - 34, 60, 56); g.globalAlpha = .8 + .2 * Math.sin(tt * 2.2); g.drawImage(L.sourire, c.x - 30, c.y - 6, 60, 30); g.globalAlpha = 1; }
    // les gardes-cartes en arceaux
    S.A.forEach((a, i) => {
      if (T.brume && !a.ok && Math.hypot(a.x - S.b.x, a.y - S.b.y) > T.brume * .82) return;   // dans le brouillard : on ne les voit plus de loin
      g.save(); g.translate(a.x, a.y); g.rotate(a.ang); g.globalAlpha = a.ok ? .38 : 1; const sp = arceauLutin(J, a.l, (i + T.n) % 2 === 0); g.drawImage(sp, -(a.l + 24) / 2, -44, a.l + 24, 56); g.restore();
      if (!a.ok) { const [x1, y1, x2, y2] = bouts(a); g.strokeStyle = "rgba(251,245,230,.55)"; g.lineWidth = 1.2; g.setLineDash([3, 4]); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.setLineDash([]); }
      else { g.fillStyle = "#2F6B3A"; g.font = "700 11px system-ui,sans-serif"; g.textAlign = "center"; g.fillText("✓", a.x, a.y + 4); } });
    g.globalAlpha = 1;
    // les soldats qui patrouillent
    T.soldats.forEach((s, i) => { const x = soldatX(s, S.t), bob = Math.abs(Math.sin(S.t * 6 + i)) * 1.5; g.drawImage(soldatLutin(J, i + T.n), x - 20, s.y0 - 30 - bob, 40, 46); });
    // la visée : le flamant (sa tête sert de maillet), la flèche en pointillés, la barre de force
    if (S.vise && !S.roule) { const d = J.doigt; let a = -Math.PI / 2, f = 0;
      if (d) { const dx = d.x0 - d.x, dy = d.y0 - d.y; f = Math.min(1, Math.hypot(dx, dy) / TIRE_MAX); a = Math.atan2(dy, dx); }
      if (f > .02) { const trop = T.deroule && f > DEROULE_F, L = 40 + f * 200;
        g.strokeStyle = "rgba(43,29,20,.55)"; g.lineWidth = 5; g.setLineDash([8, 7]); g.beginPath(); g.moveTo(S.b.x, S.b.y); g.lineTo(S.b.x + Math.cos(a) * L, S.b.y + Math.sin(a) * L); g.stroke();
        g.strokeStyle = trop ? "#E0435A" : "#FBF5E6"; g.lineWidth = 2.6; g.stroke(); g.setLineDash([]);
        g.fillStyle = trop ? "#E0435A" : "#FBF5E6"; g.save(); g.translate(S.b.x + Math.cos(a) * L, S.b.y + Math.sin(a) * L); g.rotate(a); g.beginPath(); g.moveTo(8, 0); g.lineTo(-6, -6); g.lineTo(-6, 6); g.fill(); g.restore();
        flamant(g, S.b.x, S.b.y, a, f, tt);
        g.fillStyle = "rgba(43,29,20,.8)"; g.fillRect(S.b.x - 31, S.b.y + 17, 62, 8); g.fillStyle = trop ? "#E0435A" : f > .7 ? "#D4A62A" : "#9DC06A"; g.fillRect(S.b.x - 30, S.b.y + 18, 60 * f, 6);
        if (T.deroule) { g.fillStyle = "#FBF5E6"; g.fillRect(S.b.x - 31 + 62 * DEROULE_F, S.b.y + 15, 1.5, 12); } }
      else flamant(g, S.b.x, S.b.y, -Math.PI / 2, 0, tt);
    }
    // le hérisson (il roule sur lui-même)
    { g.save(); g.translate(S.b.x, S.b.y); g.rotate(S.rot || 0); g.drawImage(herissonLutin(J), -15, -15, 30, 30); g.restore(); }
    for (let i = 0; i < J.parts.length; i++) { const p = J.parts[i]; if (p.v <= 0) continue; g.globalAlpha = p.v; g.fillStyle = p.c; g.fillRect(p.x - 2, p.y - 2, 4, 4); } g.globalAlpha = 1;
    // le brouillard de thé (une couche percée autour du hérisson, de plus en plus serrée)
    if (T.brume) { const b = couche(J, "brume" + T.brume, () => toile(LW * 2, LH * 2, J.k * .5, x => { const d = x.createRadialGradient(LW, LH, T.brume * .55, LW, LH, T.brume * 1.15); d.addColorStop(0, "rgba(176,128,72,0)"); d.addColorStop(1, "rgba(150,104,58,.9)"); x.fillStyle = d; x.fillRect(0, 0, LW * 2, LH * 2); }));
      g.save(); g.beginPath(); g.rect(0, 0, LW, LH); g.clip(); g.drawImage(b, S.b.x - LW, S.b.y - LH, LW * 2, LH * 2); g.restore(); }
    if (J.flash > 0) { g.fillStyle = "rgba(179,18,43," + (J.flash * .22).toFixed(3) + ")"; g.fillRect(0, 0, LW, LH); }
    if (S.trou === 1 && !S.coups.length && !S.vise && !S.roule) { g.font = "700 13px Georgia,serif"; g.textAlign = "center"; g.fillStyle = "rgba(43,29,20,.75)"; g.fillRect(LW / 2 - 132, S.b.y - 56, 264, 24); g.fillStyle = PAPIER; g.fillText(document.documentElement.classList.contains("ordi") ? "Clique, tire vers l'arrière, relâche" : "Pose le doigt, tire vers l'arrière, lâche", LW / 2, S.b.y - 39); }   // 💻 (10/12/2026) mot de la souris sur ordinateur
  }
  function flamant(g, bx, by, a, f, tt) {
    const ux = Math.cos(a), uy = Math.sin(a), px = -uy, py = ux, recul = 18 + f * 28;
    const hx = bx - ux * (recul - 4), hy = by - uy * (recul - 4), cx = bx - ux * (recul + 40) + px * 16, cy = by - uy * (recul + 40) + py * 16;
    g.lineCap = "round"; g.strokeStyle = ENCRE; g.lineWidth = 6; g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(cx + px * 22 + ux * 6, cy + py * 22 + uy * 6, hx, hy); g.stroke();
    g.strokeStyle = "#E7A2A8"; g.lineWidth = 4; g.stroke();
    g.fillStyle = "#E7A2A8"; g.strokeStyle = ENCRE; g.lineWidth = 1.2; g.beginPath(); g.ellipse(cx, cy, 15, 9, a, 0, 6.283); g.fill(); g.stroke();
    g.strokeStyle = "rgba(43,29,20,.5)"; g.lineWidth = .7; g.beginPath(); for (let k = -2; k <= 2; k++) { g.moveTo(cx + px * k * 3 - ux * 8, cy + py * k * 3 - uy * 8); g.lineTo(cx + px * k * 3 + ux * 4, cy + py * k * 3 + uy * 4); } g.stroke();
    g.fillStyle = "#E7A2A8"; g.strokeStyle = ENCRE; g.lineWidth = 1; g.beginPath(); g.arc(hx, hy, 4.5, 0, 6.283); g.fill(); g.stroke();
    g.fillStyle = ENCRE; g.beginPath(); g.moveTo(hx + px * 3, hy + py * 3); g.lineTo(hx + px * 9 + ux * 2, hy + py * 9 + uy * 2); g.lineTo(hx + px * 2 + ux * 3, hy + py * 2 + uy * 3); g.fill();
    g.lineCap = "butt";
  }
  function fantomesCouche(J, n) {
    const amis = J.amis.filter(a => a.F[n - 1]); if (!amis.length) return null;
    return toile(LW, LH, J.k, x => { const etiq = [];
      amis.forEach(a => { const p = a.F[n - 1];
        x.lineCap = "round"; x.setLineDash([2, 6]); x.lineWidth = 4.5; x.strokeStyle = "rgba(251,245,230,.75)"; x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.stroke();
        x.lineWidth = 2.6; x.strokeStyle = a.hex; x.stroke(); x.setLineDash([]);
        const ex = p[p.length - 2], ey = p[p.length - 1]; x.fillStyle = a.hex; x.beginPath(); x.arc(ex, ey, 4, 0, 6.283); x.fill();
        x.font = "700 10px system-ui,sans-serif"; const nm = a.lab || a.nom, w = x.measureText(nm).width + 10; let lx = clamp(ex, M + w / 2, LW - M - w / 2), ly = ey - 14;
        for (let k = 0; k < etiq.length; k++) if (Math.abs(etiq[k][0] - lx) < (etiq[k][2] + w) / 2 && Math.abs(etiq[k][1] - ly) < 14) { ly = etiq[k][1] - 15; k = -1; }
        ly = clamp(ly, M + 8, LH - M - 8); etiq.push([lx, ly, w]);
        x.fillStyle = "rgba(251,245,230,.92)"; x.strokeStyle = a.hex; x.lineWidth = 1.2; x.beginPath(); if (x.roundRect) x.roundRect(lx - w / 2, ly - 7, w, 14, 7); else x.rect(lx - w / 2, ly - 7, w, 14); x.fill(); x.stroke();
        x.fillStyle = ENCRE; x.textAlign = "center"; x.fillText(nm, lx, ly + 3.5); });
    });
  }

  function styleCroquet() {
    if (document.getElementById("cq-style")) return;
    const s = document.createElement("style"); s.id = "cq-style";
    s.textContent = ".cq-ov{position:fixed;inset:0;z-index:9000;background:#2F4424;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden;color:#2B1D14;font-family:Georgia,'Times New Roman',serif}" +
      ".cq-cv{position:absolute;inset:0;width:100%;height:100%;display:block}.cq-ov.en-pause .cq-cv{visibility:hidden}.cq-rep{margin-top:8px;padding:10px 16px;border-radius:12px;border:0;background:#B3122B;color:#fff;font:800 15px system-ui,sans-serif}" +
      ".cq-hud{position:absolute;top:calc(env(safe-area-inset-top,0px) + 8px);left:10px;right:10px;display:flex;align-items:center;gap:6px;pointer-events:none;font:800 14px/1 system-ui,sans-serif;z-index:3}" +
      ".cq-hud span{background:rgba(244,234,210,.95);border:1px solid #5A3A1E;color:#2B1D14;padding:7px 9px;border-radius:999px;font-variant-numeric:tabular-nums;white-space:nowrap}.cq-p{color:#8A1022!important}.cq-v{margin-left:auto}" +
      ".cq-x{pointer-events:auto;width:38px;height:38px;flex:none;border-radius:50%;border:1px solid #5A3A1E;background:rgba(244,234,210,.95);color:#2B1D14;font-size:15px}" +
      ".cq-msg{position:absolute;left:50%;top:var(--cq-msg-top,58px);transform:translate(-50%,0) scale(.92);opacity:0;transition:opacity .2s,transform .2s;pointer-events:none;z-index:4;text-align:center;width:min(92vw,380px);" +
      "font:700 15px/1.3 Georgia,serif;color:#2B1D14;background:rgba(244,234,210,.96);border:1.5px solid #5A3A1E;border-radius:12px;padding:8px 12px;box-shadow:0 3px 0 rgba(43,29,20,.25);display:flex;gap:8px;align-items:center;justify-content:center}" +
      ".cq-msg.on{opacity:1;transform:translate(-50%,0) scale(1)}.cq-msg:not(.on){visibility:hidden}.cq-msg img{width:38px;height:41px;flex:none}.cq-msg.lapin{text-align:left}" +
      ".cq-msg small{display:block;margin-top:3px;font:600 12.5px/1.35 system-ui,sans-serif;color:#6E5A48}" +
      ".cq-msg.fin{top:50%;transform:translate(-50%,-50%)!important;pointer-events:auto;padding:18px 16px;max-height:calc(100% - 80px);overflow-y:auto}.cq-msg.fin>span{display:flex;flex-direction:column;gap:7px;align-items:center}" +
      ".cq-k{font:700 12px system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#8A1022}.cq-n{font:800 54px/1 Georgia,serif;color:#8A1022}.cq-env{color:#6E5A48}" +
      ".cq-bts{display:flex!important;flex-direction:row!important;gap:10px;margin-top:6px}.cq-bts button,.cq-go{min-width:110px;padding:12px 16px;border-radius:12px;border:1.5px solid #5A3A1E;background:#FBF5E6;color:#2B1D14;font:800 15px system-ui,sans-serif}" +
      ".cq-bts .cq-rejouer,.cq-go{background:#B3122B;border-color:#7A0C1D;color:#FBF5E6}" +
      ".cq-reine{position:absolute;left:10px;right:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 8px);display:flex;align-items:flex-end;gap:6px;z-index:4;pointer-events:none;opacity:0;transform:translateY(8px);transition:opacity .2s,transform .2s}" +
      ".cq-reine.on{opacity:1;transform:none}.cq-reine img{width:50px;height:54px;flex:none}.cq-reine span{background:#FBF5E6;border:1.5px solid #7A0C1D;border-radius:14px 14px 14px 2px;padding:6px 10px;font:700 14px/1.3 Georgia,serif;color:#7A0C1D;margin-bottom:16px}" +
      ".cq-intro{position:absolute;inset:0;z-index:5;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(30,22,12,.6)}.cq-intro.on{display:flex}" +
      ".cq-carte{display:flex;flex-direction:column;gap:10px;align-items:center;max-width:360px;max-height:100%;overflow-y:auto;background:#F4EAD2;border:2px solid #5A3A1E;outline:1px solid #5A3A1E;outline-offset:-6px;border-radius:6px;padding:20px 18px;text-align:center;box-shadow:0 6px 0 rgba(43,29,20,.3)}" +
      ".cq-titre{font:700 23px/1.2 Georgia,serif;color:#8A1022}.cq-carte p{margin:0;color:#4A3424;font:500 14px/1.4 Georgia,serif}.cq-carte ul{margin:0;padding:0 0 0 18px;text-align:left;display:grid;gap:6px;font:500 14px/1.4 Georgia,serif;color:#4A3424}" +
      ".cq-base{font:600 13.5px/1.4 system-ui,sans-serif!important;color:#2B1D14!important}.cq-plus{text-align:left;color:#4A3424;font:500 13px/1.4 system-ui,sans-serif}.cq-plus summary{cursor:pointer;font-weight:700}" +
      ".cq-carte .mj-fant{color:#2B1D14;background:rgba(138,16,34,.06);border-color:rgba(90,58,30,.45);font-family:system-ui,sans-serif}.cq-carte .mj-fant button{background:rgba(255,255,255,.55);color:#2B1D14;border-color:rgba(90,58,30,.5)}.cq-carte .mj-fant button[aria-checked=true]{background:#8A1022;color:#FFF6E0;border-color:#8A1022}" +
      ".cq-carte small{color:#6E5A48;font:600 12.5px/1.35 system-ui,sans-serif}.cq-geste{font:700 14px/1.4 system-ui,sans-serif!important;color:#8A1022!important}" +
      ".cq-tourne{position:absolute;inset:0;z-index:8;display:none;align-items:center;justify-content:center;text-align:center;padding:20px;background:rgba(30,22,12,.94);font:800 20px/1.3 system-ui,sans-serif;color:#F4EAD2}" +
      "@media (orientation:landscape) and (pointer:coarse) and (max-height:560px){.cq-tourne{display:flex}}" +
      "@media (max-width:374px){.cq-hud{gap:4px;font-size:12.5px}.cq-hud span{padding:6px 6px}}body.cq-ouvert>*:not(.cq-ov){visibility:hidden;content-visibility:hidden}@media (prefers-reduced-motion:reduce){.cq-msg,.cq-reine{transition:none}}";
    document.head.appendChild(s);
  }

  window.ouvrirCroquet = ouvrirCroquet; window.fermerCroquet = fermerCroquet;
  // accès de test : seulement sous un navigateur de test (navigator.webdriver) ou si window.__CQ_TEST est posé ; jamais chez un joueur (pas de pilote automatique depuis la console)
  // (window.__CQ_TEST : seulement hors navigateur — tests en Node — ou sur localhost / 127.0.0.1 ; jamais sur l'adresse publique, même posé depuis la console)
  const testLocal = typeof location === "undefined" || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  if (!((typeof navigator !== "undefined" && navigator.webdriver) || (window.__CQ_TEST && testLocal))) return;
  window.__CQ_TRACE = { coups: coderCoups, fantome: coderFantome, decoder: decoderFantome, rejouer: rejouerCoups, amis: () => FANT_SRV, montres: () => (JEU && JEU.amis || []).map(a => ({ lab: a.lab, moi: a.moi, or: a.or, nom: a.nom })) };
  window.__CQ = () => JEU;
  window.__CQ_SIM = (niv, graine, max) => { const r = simuler(niv, graine, max); delete r.S; return r; };
  window.__CQ_PILOTE = (niv, graine) => { if (JEU) JEU.auto = niv ? pilote(niv, graine) : null; };
  window.__CQ_TROU = trouDe; window.__CQ_NB = nbArceaux; window.__CQ_CHATS = CHATS.slice();
  window.__CQ_TIRER = (a, f) => { const S = JEU && JEU.S; return S ? lancerCoup(S, a, f) : false; };
  window.__CQ_ALLER = n => { const S = JEU && JEU.S; if (!S) return; S.trou = n - 1; trouSuivant(S); JEU.fantK = ""; lireEv(JEU, S); maj(); };
  window.__CQ_MOTEUR = { durete, tirerAuto, NIVEAUX, faisable, nouvelleS, trouSuivant, etape, lancerCoup, simuler, trouDe, rejouerCoups, coderCoups, coderFantome, decoderFantome, pilote, PAS, VISE_AUTO };
})();
