/* Versus · ⛵ LES COURANTS D'ÉOLE (petit jeu de septembre 2027, du 16 à la fin du mois · univers « L'Odyssée ») · base commune : js/23-pj.js
   Le geste : TOURNER DES TUILES POUR RELIER UN CHEMIN (un jeu de réflexion). Une grille de tuiles de mer : courants droits, virages, fourches,
   croisements, et des écueils qui ne tournent pas. Toucher une tuile la fait tourner d'un quart de tour (sens des aiguilles d'une montre). Il
   faut relier le navire d'Ulysse (bord gauche) au port d'Ithaque (bord droit) par un courant continu avant que la tempête n'arrive (la barre du haut).
   · Le courant qui part du navire est doré : on voit à chaque toucher jusqu'où il va.
   · Montée : 1re grille 3 × 3 (deux tuiles à tourner une fois), puis 3 × 4, 4 × 4 avec des écueils (3e grille), 4 × 5, 5 × 5 ; dès la 5e grille,
     les 🌀 tourbillons : des tuiles du chemin qui tournent toutes seules jusqu'à ce que le courant les atteigne (alors elles s'apaisent).
     Les tourbillons tournent vite (1 quart de tour par seconde, puis presque 2 par seconde).
     Le temps donné fond : 225 % de celui d'un « joueur parfait » au début (plus 3,5 s offertes), 110 % au plus serré ; APRÈS 3 MIN DE JEU,
     la tempête accélère (− 1 % toutes les 2 s) : même le joueur parfait finit par sombrer, vers 4 min 30.
   · Port atteint = 10 points + 1 par seconde d'avance sur la tempête. Tempête = −1 ❤️ et une nouvelle grille (du même niveau). 3 cœurs.
   · Équité : chaque grille est tirée À PARTIR DE SA SOLUTION (le chemin d'abord, puis le reste, puis les tuiles tournées au hasard) : toujours
     soluble ; pendant les 3 premières minutes, son temps suffit toujours au « joueur parfait » (0,25 s pour regarder chaque tuile, 0,18 s par quart de tour, 3 quarts de tour par
     tourbillon). La 1re grille est la même pour tout le monde ; chaque grille suivante dépend de la milliseconde du toucher qui a relié la
     précédente : recopier les touchers d'un autre ne sert à rien. Le serveur rejoue la partie avec les touchers (app_scripts/versus/PJ_Courants.js,
     copie exacte du bloc MOTEUR). */
"use strict";

/* <<MOTEUR-COURANTS · copie EXACTE dans app_scripts/versus/PJ_Courants.js (test : outils-tests/tpj-septembre.js). Que des entiers (ms, cases, quarts de tour). */
function pjMoteurCourants_() {
  const VIES = 3, DEBUT = 700, ARRIVEE = 450, TRAVERSEE = 1500, NAUFRAGE = 1800, FINR = 1200, PTS = 10, VOIR = 250, TOUR = 180;
  const PDEB = 1000, PPAS = 60, PMIN = 550, MDEB = 225, MPAS = 12, ODEB = 3500, OPAS = 1500, CALME = 180000, PRESSE = 2000;
  /** une tuile = ses ouvertures : 1 nord, 2 est, 4 sud, 8 ouest ; un quart de tour (sens des aiguilles d'une montre) : N → E → S → O */
  const N = 1, ES = 2, S = 4, O = 8, tourne = m => ((m << 1) | (m >> 3)) & 15;
  /** quarts de tour pour passer de m à la cible (4 = impossible) */
  function tours(m, cible) { let k = 0; while (m !== cible && k < 4) { m = tourne(m); k++; } return k; }
  /** la montée (n = grilles déjà reliées) */
  const DIMS = [[3, 3], [3, 4], [4, 4], [4, 5], [5, 5]];
  const dims = n => DIMS[Math.min(n, DIMS.length - 1)];                     // lignes, colonnes
  const ecueils = n => n < 2 ? 0 : Math.min(7, n);                          // écueils (ne tournent pas), dès la 3e grille
  const tourbillons = n => n < 4 ? 0 : Math.min(3, 1 + Math.floor((n - 4) / 3)); // tuiles qui tournent seules (jusqu'à ce que le courant les atteigne), dès la 5e grille
  const periode = n => Math.max(PMIN, PDEB - PPAS * (n - 4));               // ms entre deux quarts de tour d'un tourbillon
  const marge = n => Math.max(110, MDEB - MPAS * n);                         // le temps donné, en % de celui du « joueur parfait »
  const offert = n => Math.max(0, ODEB - OPAS * n);                          // ms offertes en plus aux premières grilles
  /** la tempête accélère après 3 min de jeu (jamais avant : d'ici là, toujours au moins 110 % du « joueur parfait ») : − 1 % de temps toutes les PRESSE ms */
  const presse = T0 => T0 <= CALME ? 0 : Math.floor((T0 - CALME) / PRESSE);
  /** les cases reliées au navire (le courant qui part du bord gauche) : vu = tableau de 0/1 ; ok = le port est atteint */
  function courant(g) {
    const R = g.R, C = g.C, vu = [], pile = []; for (let i = 0; i < R * C; i++) vu.push(0);
    let ok = false; const d0 = g.rs * C;
    if (g.m[d0] & O) { vu[d0] = 1; pile.push(d0); }
    while (pile.length) { const k = pile.pop(), y = Math.floor(k / C), x = k - y * C, m = g.m[k];
      if (x === C - 1 && y === g.re && (m & ES)) ok = true;
      if ((m & N) && y > 0 && (g.m[k - C] & S) && !vu[k - C]) { vu[k - C] = 1; pile.push(k - C); }
      if ((m & S) && y < R - 1 && (g.m[k + C] & N) && !vu[k + C]) { vu[k + C] = 1; pile.push(k + C); }
      if ((m & ES) && x < C - 1 && (g.m[k + 1] & O) && !vu[k + 1]) { vu[k + 1] = 1; pile.push(k + 1); }
      if ((m & O) && x > 0 && (g.m[k - 1] & ES) && !vu[k - 1]) { vu[k - 1] = 1; pile.push(k - 1); } }
    return { vu: vu, ok: ok };
  }
  /** le port est-il relié ? Un tourbillon atteint par le courant s'apaise (il ne tourne plus tout seul, jusqu'à la fin de la grille) */
  function verifier(g) { const c = courant(g); for (let i = 0; i < g.f.length; i++) if (g.f[i] === 2 && c.vu[i]) { g.f[i] = 3; g.nt--; } return c.ok; }
  /** une grille neuve, montrée à partir de T0 : tirée de la graine ET de l'instant du dernier toucher (recopier les tours d'un autre ne sert à rien).
      Toujours soluble : on trace d'abord le chemin (la solution), on remplit le reste, puis on tourne les tuiles au hasard. */
  function grille(E, T0) {
    const n = E.n, d = dims(n), R = d[0], C = d[1], r = pjAlea_(E.graine + '·grille·' + E.b + '·' + E.dernier), K = R * C;
    const m = [], f = [], sol = [], chemin = [];
    for (let i = 0; i < K; i++) { m.push(-1); f.push(0); sol.push(0); }
    // le chemin : colonne après colonne, il entre à l'ouest sur une ligne, descend ou monte, ressort à l'est sur une autre
    const rs = Math.floor(r() * R); let a = rs;
    for (let x = 0; x < C; x++) { const b = Math.floor(r() * R), pas = b > a ? 1 : -1;
      for (let y = a; ; y += pas) { let o = 0;
        if (y === a) o |= O; else o |= pas > 0 ? N : S;
        if (y === b) o |= ES; else o |= pas > 0 ? S : N;
        sol[y * C + x] = o; m[y * C + x] = o; chemin.push(y * C + x); if (y === b) break; }
      a = b; }
    const re = a, libres = []; for (let i = 0; i < K; i++) if (m[i] < 0) libres.push(i);
    // les écueils (dès la 3e grille), puis la mer remplie de courants au hasard
    for (let j = 0, ne = Math.min(ecueils(n), libres.length); j < ne; j++) { const q = j + Math.floor(r() * (libres.length - j)), k = libres[q]; libres[q] = libres[j]; libres[j] = k; f[k] = 1; m[k] = 0; sol[k] = 0; }
    for (let i = 0; i < K; i++) if (m[i] < 0) { const u = Math.floor(r() * 100); let o = u < 35 ? N | S : u < 75 ? N | ES : u < 94 ? N | ES | S : 15; for (let q = Math.floor(r() * 4); q > 0; q--) o = tourne(o); m[i] = o; sol[i] = o; }
    // les tourbillons (dès la 5e grille) : des tuiles du chemin qui tournent toutes seules
    const nt = Math.min(tourbillons(n), chemin.length - 1);
    for (let j = 0; j < nt; j++) { let k = chemin[1 + Math.floor(r() * (chemin.length - 1))], s = 0; while (f[k] && s++ < 50) k = chemin[1 + Math.floor(r() * (chemin.length - 1))]; f[k] = 2; }
    // on mélange : 1re grille, 2 tuiles du chemin à 1 quart de tour ; 2e grille, 3 ; ensuite, toutes les tuiles au hasard
    if (n < 2) { const l = chemin.slice(); for (let j = 0; j < n + 2 && j < l.length; j++) { const q = j + Math.floor(r() * (l.length - j)), k = l[q]; l[q] = l[j]; l[j] = k; m[k] = tourne(tourne(tourne(m[k]))); } }
    else for (let i = 0; i < K; i++) if (f[i] !== 1) for (let q = Math.floor(r() * 4); q > 0; q--) m[i] = tourne(m[i]);
    let nt0 = 0; for (let i = 0; i < K; i++) if (f[i] === 2) nt0++;
    const g = { b: E.b, n: n, R: R, C: C, rs: rs, re: re, m: m, f: f, sol: sol, chemin: chemin, T0: T0, Ta: T0 + ARRIVEE, Tf: 0, nt: nt0, per: nt0 ? periode(n) : 0, Tw: 0, ok: false };
    for (let s = 0; courant(g).ok && s < 8; s++) { const k = chemin[s % chemin.length]; m[k] = tourne(m[k]); }   // jamais déjà reliée
    verifier(g);
    // le temps (la tempête) : toujours assez pour un « joueur parfait » (0,25 s pour regarder chaque tuile, 0,18 s par quart de tour, et
    // 3 quarts de tour au plus par tourbillon : il tourne dans le même sens que le doigt et s'apaise dès que le courant l'atteint), × la marge du niveau
    let vues = 0, aTourner = 0; for (let i = 0; i < K; i++) if (f[i] !== 1) vues++;
    for (let j = 0; j < chemin.length; j++) { const k = chemin[j]; if (f[k] !== 2) aTourner += tours(m[k], sol[k]); }
    const parfait = VOIR * vues + TOUR * (aTourner + 3 * nt0);
    g.parfait = parfait; g.aTourner = aTourner; g.Tf = g.Ta + Math.floor(parfait * Math.max(30, marge(n) - presse(T0)) / 100) + offert(n); g.Tw = g.Ta + g.per;
    E.g = g; E.b++;
    if (E.ev) E.ev.push({ k: 'grille', t: T0, n: n, R: R, C: C, nt: nt0, ne: Math.min(ecueils(n), libres.length), dernier: E.vies === 1 });
  }
  function nouvelle(graine) {
    const E = { graine: graine, t: 0, score: 0, vies: VIES, fini: false, fin: 0, finA: 0, dernier: 0, b: 0, n: 0, g: null, prec: null, precOk: false,
      tours: 0, bonus: 0, ratees: 0, ev: [] };
    grille(E, DEBUT); return E;
  }
  /** la grille reliée à ts : 10 points + 1 par seconde d'avance sur la tempête, puis la grille suivante */
  function relier(E, ts) {
    const g = E.g, bo = Math.floor((g.Tf - ts) / 1000); g.ok = true;
    E.score += PTS + bo; E.n++; E.bonus += bo;
    if (E.ev) E.ev.push({ k: 'relie', t: ts, n: E.n, bonus: bo });
    E.prec = g; E.precOk = true; grille(E, ts + TRAVERSEE);
  }
  function avancer(E, t) {
    while (!E.fini && !E.finA) { const g = E.g, tw = g.nt > 0 && g.Tw < g.Tf, p = tw ? g.Tw : g.Tf; if (p > t) break;
      if (tw) { const l = []; for (let i = 0; i < g.m.length; i++) if (g.f[i] === 2) { g.m[i] = tourne(g.m[i]); l.push(i); } g.Tw += g.per;
        if (E.ev) E.ev.push({ k: 'tourbillon', t: p, l: l, b: g.b }); if (verifier(g)) relier(E, p); }
      else { E.vies--; E.ratees++; if (E.ev) E.ev.push({ k: 'tempete', t: p, vies: E.vies });
        E.prec = g; E.precOk = false; if (E.vies <= 0) E.finA = p + FINR; else grille(E, p + NAUFRAGE); } }
    if (!E.fini && E.finA && t >= E.finA) { E.fini = true; E.fin = E.finA; }
    if (E.fini) E.t = Math.max(E.t, E.fin); else if (t > E.t) E.t = t;
  }
  /** un toucher : g = [t, case] ; ignoré avant que la grille soit là, sur un écueil ou hors de la grille */
  function geste(E, gs) {
    if (E.fini || E.finA) return false; avancer(E, gs[0]); if (E.fini || E.finA) return false;
    const g = E.g, t = gs[0], k = gs[1];
    if (t < g.Ta || !(k >= 0 && k < g.R * g.C) || g.f[k] === 1) return false;
    g.m[k] = tourne(g.m[k]); E.tours++; E.dernier = t;
    if (E.ev) E.ev.push({ k: 'tour', t: t, c: k, b: g.b });
    if (verifier(g)) relier(E, t);
    return true;
  }
  /** le meilleur score possible à t ms : chaque grille reliée dès qu'elle arrive, avec tout son temps en bonus (plafond large) */
  function max(graine, t) { let T = DEBUT, s = 0;
    for (let n = 0; n < 100000; n++) { const ts = T + ARRIVEE; if (ts > t) break; const d = dims(n), K = d[0] * d[1];
      s += PTS + Math.floor((Math.floor((VOIR * K + TOUR * (3 * K + 3 * tourbillons(n))) * marge(n) / 100) + offert(n)) / 1000); T = ts + TRAVERSEE; }
    return s; }
  return { nouvelle: nouvelle, avancer: avancer, geste: geste, max: max, courant: courant, tourne: tourne, tours: tours, dims: dims, ecueils: ecueils,
    tourbillons: tourbillons, periode: periode, marge: marge, offert: offert, presse: presse, CALME: CALME, ARRIVEE: ARRIVEE, TRAVERSEE: TRAVERSEE, NAUFRAGE: NAUFRAGE, VOIR: VOIR, TOUR: TOUR, PTS: PTS };
}
/* MOTEUR-COURANTS>> */

/* ---------- 🎨 le dessin (toile 320 × 400) : la mer Égée au crépuscule, la grille de tuiles dans un cadre d'or, le navire d'Ulysse à gauche,
   Ithaque à droite, la tempête qui avance dans la barre du haut ---------- */
const PJCOU = { HAUT: 98, BAS: 346, BARRE: 72 };
/** la géométrie d'une grille : la taille d'une tuile s (de 48 à 70) et le coin haut-gauche (x0, y0) ; la cible du doigt = la tuile dessinée */
function courantsGeo(g) { const s = Math.min(70, Math.floor(232 / g.C), Math.floor((PJCOU.BAS - PJCOU.HAUT) / g.R)), w = g.C * s, h = g.R * s; return { s, w, h, x0: Math.round(160 - w / 2), y0: Math.round((PJCOU.HAUT + PJCOU.BAS) / 2 - h / 2) }; }
function courantsFond(G) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), o = document.createElement("canvas"); o.width = G.W * dpr; o.height = G.H * dpr;
  const c = o.getContext("2d"); c.scale(dpr, dpr);
  // le ciel du soir, l'horizon et deux îles au loin
  const ci = c.createLinearGradient(0, 0, 0, 66); ci.addColorStop(0, "#1A2440"); ci.addColorStop(1, "#4A5F86"); c.fillStyle = ci; c.fillRect(0, 0, G.W, 66);
  c.fillStyle = "rgba(255,214,150,.55)"; c.beginPath(); c.arc(250, 66, 16, Math.PI, 0); c.fill();
  c.fillStyle = "#24324F"; c.beginPath(); c.moveTo(0, 66); c.quadraticCurveTo(40, 46, 92, 66); c.fill(); c.beginPath(); c.moveTo(196, 66); c.quadraticCurveTo(232, 52, 262, 66); c.fill();
  // la mer
  const g = c.createLinearGradient(0, 66, 0, G.H); g.addColorStop(0, "#1F5C88"); g.addColorStop(.5, "#164A72"); g.addColorStop(1, "#0F3658");
  c.fillStyle = g; c.fillRect(0, 66, G.W, G.H - 66);
  // les vagues (fixes : petites arcs clairs)
  c.strokeStyle = "rgba(220,240,255,.09)"; c.lineWidth = 1.5;
  for (let y = 80, i = 0; y < 400; y += 18, i++) for (let x = (i % 2) * 14 - 6; x < 330; x += 28) { c.beginPath(); c.arc(x, y, 6, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
  return o;
}
/** une tuile, centre (x, y), côté s, ouvertures m ; type f (0 mer, 1 écueil, 2 tourbillon qui tourne, 3 tourbillon apaisé) ; dore = dans le
    courant du navire ; a = l'angle (rad) pendant qu'elle tourne ; h = l'horloge (le tourbillon) */
function courantsTuile(c, x, y, s, m, f, dore, a, h, V) {
  // ⚡ fluide sur Firefox Android : chaque sorte de tuile est dessinée une seule fois dans une petite image (V.sprites), puis recopiée ;
  // seule la spirale d'un tourbillon qui tourne est dessinée à chaque image
  if (V) { const cle = s + "|" + m + "|" + (f === 5 ? 2 : f) + "|" + (dore ? 1 : 0); let im = V.sprites[cle];
    if (!im) { const dpr = Math.min(2, window.devicePixelRatio || 1); im = document.createElement("canvas"); im.width = im.height = Math.ceil(s * dpr);
      const q = im.getContext("2d"); q.scale(dpr, dpr); courantsTuile(q, s / 2, s / 2, s, m, f === 2 || f === 5 ? 4 : f, dore, 0, 0, null); V.sprites[cle] = im; }
    c.save(); c.translate(x, y); if (a) c.rotate(a); c.drawImage(im, -s / 2, -s / 2, s, s); if (f === 2) courantsSpirale(c, 0, 0, s, h);
    c.restore(); return; }
  c.save(); c.translate(x, y); if (a) c.rotate(a);
  const d = s / 2 - 1.5;
  if (f === 1) {   // l'écueil : de la roche grise dans l'écume, aucun courant (il ne tourne pas)
    c.fillStyle = "#123E5E"; avRond(c, -d, -d, 2 * d, 2 * d, 7); c.fill();
    c.strokeStyle = "rgba(235,248,255,.55)"; c.lineWidth = 2; c.beginPath(); c.ellipse(0, s * .08, s * .36, s * .26, 0, 0, 7); c.stroke();
    c.fillStyle = "#6F767E"; c.beginPath(); c.moveTo(-s * .3, s * .16); c.lineTo(-s * .16, -s * .2); c.lineTo(0, -s * .1); c.lineTo(s * .1, -s * .28); c.lineTo(s * .3, s * .16); c.closePath(); c.fill();
    c.fillStyle = "#9AA1A8"; c.beginPath(); c.moveTo(-s * .16, -s * .2); c.lineTo(0, -s * .1); c.lineTo(-s * .06, s * .12); c.lineTo(-s * .3, s * .16); c.closePath(); c.fill();
    c.restore(); return;
  }
  // f = 4 : le fond d'un 🌀 tourbillon qui tourne (plus sombre ; sa spirale est dessinée par-dessus à chaque image, immobile si les animations sont réduites)
  c.fillStyle = f === 4 ? "#174A72" : "#1E6A9A"; avRond(c, -d, -d, 2 * d, 2 * d, 7); c.fill();
  c.strokeStyle = dore ? "rgba(255,214,110,.75)" : f === 4 ? "#8FD0FF" : "#3A8DC0"; c.lineWidth = f === 4 ? 2 : 1.5; c.stroke();
  const cw = Math.max(8, Math.round(s * .3)), col = dore ? "#FFC93C" : "#BFE3F5";
  c.lineCap = "butt"; c.strokeStyle = col; c.lineWidth = cw;
  c.beginPath(); if (m & 1) { c.moveTo(0, 0); c.lineTo(0, -s / 2); } if (m & 2) { c.moveTo(0, 0); c.lineTo(s / 2, 0); } if (m & 4) { c.moveTo(0, 0); c.lineTo(0, s / 2); } if (m & 8) { c.moveTo(0, 0); c.lineTo(-s / 2, 0); } c.stroke();
  c.fillStyle = col; c.beginPath(); c.arc(0, 0, cw / 2, 0, 7); c.fill();
  // le fil du courant (plus clair au milieu) : doré dans le courant du navire, bleu pâle ailleurs
  c.strokeStyle = dore ? "#FFF1C2" : "#E9F6FD"; c.lineWidth = Math.max(2, cw * .28);
  c.beginPath(); if (m & 1) { c.moveTo(0, 0); c.lineTo(0, -s / 2); } if (m & 2) { c.moveTo(0, 0); c.lineTo(s / 2, 0); } if (m & 4) { c.moveTo(0, 0); c.lineTo(0, s / 2); } if (m & 8) { c.moveTo(0, 0); c.lineTo(-s / 2, 0); } c.stroke();
  if (f === 3) { c.strokeStyle = "rgba(255,214,110,.5)"; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, s * .36, 0, 7); c.stroke(); }   // le tourbillon apaisé : un anneau doré
  c.restore();
}
/** le navire d'Ulysse (une galère : coque brune, œil peint, voile claire à bande pourpre), centre (x, y) */
function courantsNavire(c, x, y, sc, pench) {
  c.save(); c.translate(x, y); c.scale(sc, sc); if (pench) c.rotate(pench);
  c.fillStyle = "rgba(0,0,0,.25)"; c.beginPath(); c.ellipse(0, 9, 15, 3.5, 0, 0, 7); c.fill();
  c.fillStyle = "#7A4A22"; c.beginPath(); c.moveTo(-15, 1); c.lineTo(15, 1); c.lineTo(10, 9); c.lineTo(-11, 9); c.closePath(); c.fill();
  c.fillStyle = "#4E2E14"; c.fillRect(-13, 1, 26, 2);
  c.fillStyle = "#F4EBD6"; c.beginPath(); c.arc(10, 5, 1.8, 0, 7); c.fill(); c.fillStyle = "#1A2440"; c.beginPath(); c.arc(10.4, 5, .9, 0, 7); c.fill();
  c.strokeStyle = "#4E2E14"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, 1); c.lineTo(0, -17); c.stroke();
  c.fillStyle = "#F4EBD6"; c.beginPath(); c.moveTo(-9, -15); c.lineTo(9, -15); c.lineTo(8, -3); c.lineTo(-8, -3); c.closePath(); c.fill();
  c.fillStyle = "#8A3A6A"; c.fillRect(-8.6, -10.5, 17.2, 3);
  c.restore();
}
/** Ithaque : une petite île (sable, cyprès, temple blanc), centre (x, y) ; brille quand le courant l'atteint */
function courantsPort(c, x0, y0, brille) {
  c.save(); c.translate(x0, y0); c.scale(1.25, 1.25); const x = 0, y = 0;
  if (brille) { c.fillStyle = "rgba(255,214,110,.35)"; c.beginPath(); c.arc(x, y, 22, 0, 7); c.fill(); }
  c.fillStyle = "rgba(235,248,255,.5)"; c.beginPath(); c.ellipse(x, y + 8, 17, 5, 0, 0, 7); c.fill();
  c.fillStyle = "#E2C27E"; c.beginPath(); c.ellipse(x, y + 6, 15, 6, 0, Math.PI, 0); c.fill();
  c.fillStyle = "#3E7A3A"; c.beginPath(); c.moveTo(x + 8, y - 12); c.quadraticCurveTo(x + 12, y - 2, x + 8, y + 3); c.quadraticCurveTo(x + 4, y - 2, x + 8, y - 12); c.fill();
  c.fillStyle = "#F4EBD6"; c.beginPath(); c.moveTo(x - 11, y - 6); c.lineTo(x - 1, y - 12); c.lineTo(x + 9 - 6, y - 6); c.closePath(); c.fill();
  c.fillRect(x - 10, y - 6, 12, 2); for (let i = 0; i < 3; i++) c.fillRect(x - 9.5 + i * 4.2, y - 4, 1.8, 7); c.fillRect(x - 11, y + 2, 14, 2);
  c.restore();
}
/** les tuiles d'une grille (et le navire, le port) ; vu = les cases dans le courant du navire ; tout = toutes dorées (la traversée) */
function courantsGrille(G, c, g, vu, al, sc) {
  const V = G.V, L = courantsGeo(g), h = G.horloge, s = L.s, K = g.R * g.C, tourne = [];
  for (let k = 0; k < K; k++) { const R = V.rot[g.b + ":" + k]; if (R && !reduit && (h - R) / .13 < 1) tourne.push(k); }
  /** le décor fixe de la grille (cadre, tuiles immobiles, navire relié, Ithaque) ; les tuiles en train de tourner sont dessinées à part */
  const fixe = q => {
    q.fillStyle = "rgba(8,26,46,.55)"; avRond(q, L.x0 - 6, L.y0 - 6, L.w + 12, L.h + 12, 10); q.fill();
    q.strokeStyle = "#C9A04A"; q.lineWidth = 2; avRond(q, L.x0 - 5, L.y0 - 5, L.w + 10, L.h + 10, 9); q.stroke();
    for (let k = 0; k < K; k++) if (tourne.indexOf(k) < 0) { const y = Math.floor(k / g.C), x = k - y * g.C; courantsTuile(q, L.x0 + x * s + s / 2, L.y0 + y * s + s / 2, s, g.m[k], g.f[k] === 2 ? 5 : g.f[k], !!vu[k], 0, h, V); }
    const ys = L.y0 + g.rs * s + s / 2, yp = L.y0 + g.re * s + s / 2, cw = Math.max(8, Math.round(s * .3));
    q.fillStyle = "#FFC93C"; q.fillRect(L.x0 - 12, ys - cw / 2, 12, cw);
    q.fillStyle = vu.ok ? "#FFC93C" : "#BFE3F5"; q.fillRect(L.x0 + L.w, yp - cw / 2, 12, cw);
    courantsPort(q, L.x0 + L.w + 24, yp, vu.ok);
  };
  c.save(); c.globalAlpha = al;
  if (sc !== 1) { c.translate(160, L.y0 + L.h / 2); c.scale(sc, sc); c.translate(-160, -(L.y0 + L.h / 2)); }
  if (al < 1 || sc !== 1) fixe(c);   // la grille qui arrive (0,45 s) : dessinée en direct
  else {   // ⚡ sinon : une image gardée tant que rien ne change (Firefox Android)
    const cle = g.b + "|" + g.m.join("") + "|" + g.f.join("") + "|" + vu.join("") + (vu.ok ? 1 : 0) + "|" + tourne.join(",");
    if (!V.couche || V.couche.cle !== cle) { const dpr = Math.min(2, window.devicePixelRatio || 1), o = V.couche ? V.couche.cv : document.createElement("canvas");
      o.width = G.W * dpr; o.height = G.H * dpr; const q = o.getContext("2d"); q.setTransform(dpr, 0, 0, dpr, 0, 0); fixe(q); V.couche = { cle, cv: o }; }
    c.drawImage(V.couche.cv, 0, 0, G.W, G.H); }
  // par-dessus : les spirales des tourbillons qui tournent, puis les tuiles en train de tourner
  for (let k = 0; k < K; k++) if (g.f[k] === 2 && tourne.indexOf(k) < 0) { const y = Math.floor(k / g.C), x = k - y * g.C; courantsSpirale(c, L.x0 + x * s + s / 2, L.y0 + y * s + s / 2, s, h); }
  for (const k of tourne) { const y = Math.floor(k / g.C), x = k - y * g.C, u = (h - V.rot[g.b + ":" + k]) / .13;
    courantsTuile(c, L.x0 + x * s + s / 2, L.y0 + y * s + s / 2, s, g.m[k], g.f[k], !!vu[k], -Math.PI / 2 * (1 - u) * (1 - u), h, V); }
  c.restore();
  return L;
}
/** la spirale d'un 🌀 tourbillon qui tourne (immobile si les animations sont réduites) */
function courantsSpirale(c, x, y, s, h) {
  const a0 = reduit ? 0 : -h * 4; c.strokeStyle = "rgba(205,238,255,.7)"; c.lineWidth = 2;
  for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x, y, s * (.14 + .12 * i), a0 + i * 1.7, a0 + i * 1.7 + 2.6); c.stroke(); }
}
function courantsDessin(G, c, dt) {
  const V = G.V, E = G.E, M = G.M || (G.M = PJ_JEUX.courants.moteur()), h = G.horloge, t = G.enJeu || G.fin ? E.t : 0;
  if (!V.fond) { V.fond = courantsFond(G); V.rot = {}; V.sprites = {}; V.msg = null; V.vus = {}; V.cache = null; }
  c.drawImage(V.fond, 0, 0, G.W, G.H);
  // l'écran d'accueil : une grille DÉCORATIVE, déjà reliée (jamais la vraie 1re grille)
  if (!G.enJeu && !G.fin) {
    if (!V.deco) { V.deco = { b: -1, R: 3, C: 3, rs: 1, re: 1, m: [5, 6, 12, 10, 9, 3, 3, 10, 12], f: [0, 0, 0, 0, 0, 0, 0, 0, 0] }; V.decoVu = M.courant(V.deco); V.decoVu.vu.ok = true; }
    const L = courantsGrille(G, c, V.deco, Object.assign(V.decoVu.vu, { ok: true }), 1, 1);
    courantsNavire(c, L.x0 - 24, L.y0 + L.s * 1.5 + 2, 1.1, reduit ? 0 : Math.sin(h * 2.2) * .06);
    return;
  }
  const g = E.g, enTrans = E.prec && t < g.T0, gg = enTrans ? E.prec : g;
  // le courant du navire (recalculé seulement quand la grille change)
  const cle = gg.b + ":" + E.tours + ":" + gg.Tw + ":" + (enTrans ? 1 : 0);
  if (!V.cache || V.cache.cle !== cle) { const r = M.courant(gg); V.cache = { cle, vu: Object.assign(r.vu, { ok: r.ok }) }; }
  // la tempête qui approche : la mer s'assombrit dans les dernières secondes
  const reste = Math.max(0, g.Tf - Math.max(t, g.Ta)), tot = Math.max(1, g.Tf - g.Ta), p = enTrans ? 1 : reste / tot;
  if (p < .35 && !enTrans) { c.fillStyle = "rgba(20,12,40," + ((.35 - p) * 1.1).toFixed(3) + ")"; c.fillRect(0, 66, G.W, G.H - 66); }
  let L;
  if (enTrans) {
    L = courantsGrille(G, c, gg, V.cache.vu, 1, 1);
    const ys = L.y0 + gg.rs * L.s + L.s / 2;
    if (E.precOk) {   // la traversée : le navire suit le courant doré jusqu'à Ithaque
      const pts = [[L.x0 - 24, ys]].concat(gg.chemin.map(k => { const y = Math.floor(k / gg.C), x = k - y * gg.C; return [L.x0 + x * L.s + L.s / 2, L.y0 + y * L.s + L.s / 2]; }), [[L.x0 + L.w + 18, L.y0 + gg.re * L.s + L.s / 2]]);
      const u = Math.max(0, Math.min(1, (t - (g.T0 - M.TRAVERSEE)) / (M.TRAVERSEE - 250))), q = u * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(q)), f = q - i;
      courantsNavire(c, pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f + 2, .95, 0);
    } else {   // la tempête : la grille s'assombrit, un éclair, le navire tangue
      c.fillStyle = "rgba(14,10,32,.6)"; c.fillRect(0, 66, G.W, G.H - 66);
      const u = (t - gg.Tf) / 1000;
      if (u < .35 && !reduit) { c.strokeStyle = "#FFE27A"; c.lineWidth = 3; c.beginPath(); c.moveTo(212, 70); c.lineTo(196, 140); c.lineTo(214, 140); c.lineTo(190, 230); c.stroke(); }
      courantsNavire(c, L.x0 - 24, ys + 2, 1, reduit ? .25 : .25 + Math.sin(h * 6) * .12);
    }
  } else {
    const ar = Math.max(0, Math.min(1, (t - g.T0) / M.ARRIVEE));
    L = courantsGrille(G, c, g, V.cache.vu, ar, reduit ? 1 : .94 + .06 * ar);
    courantsNavire(c, L.x0 - 24, L.y0 + g.rs * L.s + L.s / 2 + 2, L.s >= 60 ? 1.3 : 1.1, reduit ? 0 : Math.sin(h * 2.2) * .06);
  }
  // la barre de la tempête (en haut) : ce qui reste, de gauche à droite ; la tempête ⛈️ avance depuis la droite
  { const x0 = 16, w = 288, y = PJCOU.BARRE, pr = Math.max(0, Math.min(1, p));
    c.fillStyle = "rgba(0,0,0,.45)"; avRond(c, x0 - 2, y - 2, w + 4, 16, 8); c.fill();
    c.fillStyle = "#3B3358"; avRond(c, x0, y, w, 12, 6); c.fill();
    if (pr > .02) { c.fillStyle = pr > .35 ? "#8FD0FF" : "#FFB04A"; avRond(c, x0, y, Math.max(12, w * pr), 12, 6); c.fill(); }
    avTexte(c, "⛈️", Math.max(x0 + 8, Math.min(x0 + w - 8, x0 + w * pr + 8)), y + 6, 15, "#fff"); }
  // en bas : la grille en cours, ou le mot d'un toucher, ou une bulle d'aide (jamais sur la grille)
  const pill = (txt, col) => { c.font = "800 12px Saira, system-ui, sans-serif"; const l = Math.min(304, c.measureText(txt).width + 26); c.fillStyle = "rgba(0,0,0,.62)"; avRond(c, 160 - l / 2, 368, l, 26, 13); c.fill(); avTexte(c, txt, 160, 381, 12, col); };
  const bulle = (l1, l2) => { c.fillStyle = "rgba(0,0,0,.7)"; avRond(c, 8, 352, 304, 44, 12); c.fill(); avTexte(c, l1, 160, 366, 12, "#FFE27A"); avTexte(c, l2, 160, 383, 11.5, "#FFF3DA"); };
  if (G.enJeu && !E.finA) {
    const nouveau = (k, n) => !V.vus[k] && g.n === n && !enTrans;
    if (V.dernier && h - V.dernier < 2.2) bulle("❤️ Dernier cœur !", "Prends le temps de regarder avant de tourner");
    else if (nouveau("debut", 0) && E.tours < 1) bulle("👆 Touche une tuile : elle tourne d'un quart de tour", "Relie le navire ⛵ au port d'Ithaque 🏝️ avant la tempête ⛈️");
    else if (nouveau("debut", 0)) bulle("✨ Le courant doré part du navire :", "prolonge-le jusqu'au port 🏝️ à droite");
    else if (nouveau("ecueils", 2) && t < g.Ta + 4000) bulle("🪨 Des écueils : ils ne tournent pas.", "Fais passer le courant à côté");
    else if (nouveau("tourb", 4) && t < g.Ta + 5000) bulle("🌀 Tourbillon : il tourne tout seul…", "…jusqu'à ce que ton courant doré l'atteigne");
    else if (V.msg && h - V.msg.h < 1.2) pill(V.msg.txt, V.msg.col);
    else if (!enTrans) pill("🧭 Grille " + (g.n + 1) + " · " + g.R + " × " + g.C + " · ⏱️ " + Math.ceil(reste / 1000) + " s", "#FFF3DA");
    if (enTrans && E.precOk) { if (gg.n === 0) V.vus.debut = 1; if (gg.n === 2) V.vus.ecueils = 1; if (gg.n === 4) V.vus.tourb = 1; }
  } else if (V.msg && h - V.msg.h < 1.2) pill(V.msg.txt, V.msg.col);
}
pjEnregistrer("courants", {
  moteur: pjMoteurCourants_,
  regles: ["⛵ Relie le navire d'Ulysse (à gauche) au port d'Ithaque 🏝️ (à droite) par un courant sans coupure.",
    "👆 Touche une tuile : elle tourne d'un quart de tour. Le courant doré montre jusqu'où tu es allé.",
    "⛈️ Vite, la tempête avance (barre du haut). Port atteint = 10 points + 1 par seconde d'avance ; tempête = −1 ❤️. Après 3 min, la tempête accélère.",
    "🪨 Ensuite, des écueils qui ne tournent pas et des 🌀 tourbillons qui tournent seuls tant que ton courant ne les atteint pas."],
  dessin: courantsDessin,
  debut(G) { G.M = PJ_JEUX.courants.moteur(); },
  /** un doigt posé : la tuile dessinée sous le doigt (rien pendant que la grille arrive, rien sur un écueil) */
  poser(G, x, y, stamp) {
    const E = G.E, g = E.g; if (!g || E.finA || E.t < g.T0) return;
    const L = courantsGeo(g), cx = Math.floor((x - L.x0) / L.s), cy = Math.floor((y - L.y0) / L.s);
    if (cx < 0 || cy < 0 || cx >= g.C || cy >= g.R) return;
    const k = cy * g.C + cx;
    if (g.f[k] === 1) { G.V.msg = { txt: "🪨 Un écueil ne tourne pas", col: "#FFE27A", h: G.horloge }; return; }
    G.noter([k], stamp);
  },
  evenement(G, ev) {
    const V = G.V;
    if (ev.k === "tour") { V.rot[ev.b + ":" + ev.c] = G.horloge; pjSon("battement"); }
    else if (ev.k === "tourbillon") ev.l.forEach(k => { V.rot[ev.b + ":" + k] = G.horloge; });
    else if (ev.k === "relie") { V.msg = { txt: "✓ Port atteint ! +10" + (ev.bonus > 0 ? " · ⏱️ +" + ev.bonus + " d'avance" : ""), col: "#FFE27A", h: G.horloge }; pjSon("parfait"); }
    else if (ev.k === "grille") { if (ev.dernier && !V.dernierVu) { V.dernierVu = true; V.dernier = G.horloge; pjSon("ver"); } else if (ev.n > 0) pjSon("mesure"); }
    else if (ev.k === "tempete") { V.flash = .4; V.msg = { txt: "⛈️ La tempête t'a rattrapé : −1 ❤️", col: "#FFB27A", h: G.horloge }; pjSon("boum"); }
  },
  bilan(G) { const E = G.E, pl = n => n > 1 ? "s" : ""; return "⛵ " + E.n + " grille" + pl(E.n) + " reliée" + pl(E.n) + " · ⏱️ +" + E.bonus + " de bonus · 🔄 " + E.tours + " tour" + pl(E.tours); }
});
