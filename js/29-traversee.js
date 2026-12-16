/* Versus · ⛵ la traversée (grand jeu de septembre 2027, 08/12/2026). Chargé à la demande (js/10-avent.js, chargerJeuTraversee) : pour tout le monde le mois où
   le serveur en fait le grand jeu, et pour l'administrateur dans l'aperçu des grands jeux (rien n'est envoyé : window.__TR_SANS_ENVOI).
   Canvas 2D seulement : la mer Égée vue d'en haut, à la manière des vases grecs (vagues en spirale, galère noire à l'œil peint, voile rayée) ;
   tout est dessiné ici, par nous (aucun nom ni image d'un film ou d'un jeu).
   Un seul geste : le doigt posé sous le bateau hisse la voile (la galère file) et la galère suit le doigt de gauche à droite ; doigt levé, la voile descend (elle ralentit).
   Une nouveauté à la fois, île après île : la tempête qui suit (après la 2e), les tourbillons de Charybde (3e), le chant des Sirènes (5e), les coups de vent d'Éole (7e),
   le Cyclope et ses rochers (9e), puis le détroit où tout se mélange (12e) ; Ithaque à la 20e, puis la mer s'emballe (plus vite, chenal plus étroit, Cyclope plus vif, plus d'épave).
   CHAQUE PARTIE EST DIFFÉRENTE : la mer est tirée d'une graine donnée par le serveur au départ (le jeton) ; le moteur (sans dessin) est la copie
   EXACTE de celui du serveur (versus/Traversee.js) : le serveur rejoue chaque partie à partir des seuls gestes et de cette graine (contrôlé par les tests).
   Fluidité : mer, îles, écueils, tourbillons, tempête et galère dessinés une fois puis recopiés (aucun flou ni ombre de canvas), définition qui baisse toute seule si l'appareil peine.
   Aucun texte de règle du serveur ici (il arrive par MJ.courant.contenu). Aucun montant, seulement des îles. */
(function () {
  "use strict";
/* ⛵ <<MOTEUR-TRAVERSEE · copie EXACTE dans js/29-traversee.js (appli) et versus/Traversee.js (serveur), contrôlée par les tests des deux côtés.
   Le jeu lui-même, sans aucun dessin : le téléphone joue avec, le serveur REJOUE la partie avec (mêmes gestes + même graine → mêmes îles, au pas près).
   Que des nombres ENTIERS (positions en 1/16 de pixel, temps en pas de 1/60 s) : aucun sinus, aucune racine du navigateur, aucune horloge ;
   le hasard vient d'une GRAINE (le jeton de départ donné par le serveur), tirée par un générateur en entiers (mulberry32).
   La mer des 3 premières îles est la même pour tous (le temps que le jeton arrive) ; le hasard ne commence qu'après.
   Le terrain fait 360 px de large ; la distance parcourue (y) monte vers le haut de l'écran. */
function vsTrMoteur_() {
  const PAS = 1 / 60, VIES = 3, U = 16, LARG = 360 * U, SEG = 240 * U, VUE = 900 * U, DERRIERE = 320 * U;
  const ILE0 = 520 * U, ILE = 760 * U, FIXE = 3, ITHAQUE = 20;
  const LAT = 5 * U, AMORTI = 4, INVUL = 90, GAP = 300 * U, ORAGE = 70;   // le bateau va de côté à 5 px par pas au plus ; 1,5 s sans choc après un choc ; la tempête à 70 % de la vitesse voile haute
  /* après Ithaque, la mer s'emballe (09/12/2026, « trop facile », renforcé le 12/12/2026, « pas de montée en puissance ») : AP = la vitesse gagnée à chaque île
     (en 1/32 px par pas), DEMI_MIN = le chenal le plus étroit (demi-largeur, px), CY_MIN = l'écart le plus court entre deux rochers du Cyclope enragé (pas) ;
     ORAGE_BAS = la vitesse de la tempête quand la voile est basse (% de la voile haute ; +8 et +7 points quand Poséidon gronde) */
  const AP = 4, DEMI_MIN = 34, CY_MIN = 54, ORAGE_BAS = 85;
  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  /* les gestes : 0 = doigt levé (voile basse) ; 1 à 73 = doigt posé (voile haute), le bateau vise x = (g − 1) × 5 px ; 74 = fin de la partie (rien) */
  const G_LEVE = 0, G_FIN = 74;
  /* le bateau : deux cercles (la proue, la poupe), un peu plus petits que le dessin */
  const PROUE = [12 * U, 8 * U], POUPE = [-10 * U, 9 * U];
  /* les nouveautés, île après île (k = îles déjà passées) : la tempête après la 2e, Charybde (tourbillons) après la 3e, les sirènes après la 5e,
     les coups de vent d'Éole après la 7e, le cyclope après la 9e, le détroit (tout se mélange : Sirènes deux îles sur trois, Éole la troisième) après la 12e ;
     la mer accélère de la 15e à Ithaque (+9 px/s par île) et le chenal commence à se serrer ; plus d'épave après la 11e (16/12/2026 : la vitesse reste
     celle de la 15e jusqu'à Ithaque, puis accélère de +11 px/s par île jusqu'à la 26e : un bon joueur va plus loin, ≈ 1 min 30) ;
     après Ithaque (la 20e), la mer s'emballe : +7,5 px/s à chaque île, le chenal libre rétrécit d'1 px de chaque côté par île (84 px à Ithaque, 68 au plus étroit),
     le Cyclope tire de plus en plus souvent ; puis un danger se renforce toutes les 5 îles (K_EOLE2…K_ORAGE2).
     Réglage (12/12/2026, retour de Théo « pas de montée en puissance ») avec les pilotes automatiques : un joueur moyen coule vers la 16e-18e île, un très bon vers la 26e-28e. */
  const K_ORAGE = 2, K_TOURB = 3, K_SIRENE = 5, K_VENT = 7, K_CYCLO = 9, K_DETROIT = 12;
  /* après Ithaque, un danger se renforce toutes les 5 îles (12/12/2026, Théo : « pas de montée en puissance ») : Éole déchaîné (25e), le Cyclope enragé (30e),
     Charybde déchaînée (35e), Poséidon qui gronde (40e), puis « la mer s'emballe encore » toutes les 5 îles */
  const K_EOLE2 = 25, K_CYCLO2 = 30, K_CHARYBDE2 = 35, K_ORAGE2 = 40, CAP = 5;
  const POUSSE_MAX = LAT * 70 / 100;   // le chant des Sirènes et le vent, même ensemble, ne poussent jamais plus que 3,5 px par pas (la galère en corrige 5)
  const R_TOURB = 96 * U, C_TOURB = 20 * U, P_TOURB = 7 * U, P_TOURB2 = 9 * U;          // le tourbillon : attire à 96 px, son cœur (20 px) fait chavirer
  const tr = x => Math.trunc(x);
  const de = (L, k) => L[Math.min(k, L.length - 1)];
  function racine(n) { if (n < 2) return n; let x = n, y = Math.floor((x + 1) / 2); while (y < x) { x = y; y = Math.floor((x + Math.floor(n / x)) / 2); } return x; }
  /* le hasard à graine (FNV-1a puis mulberry32), en entiers ; la mer fixe (les 3 premières îles) a sa propre graine */
  function semer(txt) { let h = 2166136261; const s = String(txt); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h | 0; }
  function tirer(S) {
    if (S.fixe) { let a = S.g0 = (S.g0 + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return (t ^ (t >>> 14)) >>> 0; }
    if (S.g === null) { S.g = semer('local'); S.sansGraine = 1; }
    let a = S.g = (S.g + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return (t ^ (t >>> 14)) >>> 0; }
  const alea = (S, n) => n <= 1 ? 0 : tirer(S) % n;
  /** la vitesse voile haute après k îles (1/16 px par pas) : 150 px/s au départ, +7 px/s par île jusqu'à la 15e (255 px/s), la même jusqu'à Ithaque (20e),
   *  +11 px/s par île jusqu'à la 26e (322 px/s), puis la mer s'emballe : +7,5 px/s par île (AP = 4), sans fin. 16/12/2026 (Théo, réglage des durées :
   *  un bon joueur ne tenait que ≈ 80 s) : l'accélération de la 15e île est décalée à Ithaque (avant : +9 px/s par île de la 15e à la 20e, puis +7,5) */
  const K_ACC = ITHAQUE, K_ACC2 = 26;
  const vHaut = k => 40 + tr(Math.min(k, 15) * 28 / 15) + tr(Math.max(0, Math.min(k, K_ACC2) - K_ACC) * 18 / (K_ACC2 - K_ACC)) + tr(Math.max(0, k - K_ACC2) * AP / 2);
  const vBas = k => tr(vHaut(k) * 40 / 100);
  const vOrage = k => tr(vHaut(k) * (k >= K_ORAGE2 ? ORAGE + 8 : ORAGE) / 100);
  const vOrageBas = k => tr(vHaut(k) * (k >= K_ORAGE2 ? ORAGE_BAS + 7 : ORAGE_BAS) / 100);
  /** l'île n (1 = la première) : sa hauteur dans la mer */
  const ileY = n => ILE0 + (n - 1) * ILE;
  /** les îles passées à la hauteur y */
  const ilesA = y => y < ILE0 ? 0 : 1 + Math.floor((y - ILE0) / ILE);
  /** la demi-largeur du chenal toujours libre, et l'écart de cap entre deux tronçons (240 px) */
  const demi = k => (k <= ITHAQUE ? Math.max(44 - tr(Math.max(0, k - 12) / 2), 88 - 6 * k) : Math.max(DEMI_MIN, 40 - (k - ITHAQUE))) * U;
  function nouvelle(o) {
    o = o || {};
    const S = { t: 0, g: o.graine === undefined || o.graine === null ? null : semer(o.graine), g0: semer('traversee'), fixe: 0, sansGraine: 0,
      vies: VIES, fin: false, x: 180 * U, y: 0, v: 0, tx: 180 * U, doigt: 0, inv: 0, iles: 0, orage: 0, ys: -GAP, chocs: 0, tempetes: 0, planches: 0, esquives: 0,
      ob: [], cor: [{ y: 0, x: 180 * U, w: demi(0) }], genY: 0, plans: {}, vent: null, sir: null, tirs: [], cyT: 0, derTourb: -9999 * U, ev: [], dx: 0, derive: 0 };
    gen(S);
    return S;
  }
  /** le centre du chenal à la hauteur y (interpolé entre deux tronçons) */
  function chenal(S, y) {
    const C = S.cor; let i = C.length - 1; while (i > 0 && C[i].y > y) i--;
    const a = C[i], b = C[i + 1]; if (!b) return a.x; return a.x + tr((b.x - a.x) * (y - a.y) / (b.y - a.y));
  }
  /** le plan des épreuves après l'île n (décidé une fois, quand la mer arrive à cette île) */
  function planIle(S, n) {
    if (S.plans[n]) return S.plans[n];
    const P = S.plans[n] = { n: n, cote: 0, sir: null, vents: [], planche: 0 };
    const y = ileY(n), cx = chenal(S, y);
    P.cote = cx < 180 * U ? 1 : -1;                                              // l'île se montre du côté où le chenal n'est pas
    if (n >= K_SIRENE && (n >= K_EOLE2 || n < K_DETROIT ? n % 2 === 1 : n % 3 !== 0)) {   // 🎶 les sirènes : une île sur deux, deux sur trois dans le détroit, une sur deux après la 25e
      const y0 = y + 300 * U; P.sir = { y0: y0, y1: y0 + (440 + Math.min(240, 20 * (n - K_SIRENE))) * U, cote: -P.cote, f: Math.min(34, 24 + (n - K_SIRENE)) }; }
    if (n >= K_VENT) {                                                          // 💨 Éole : un coup de vent par île (deux dans le détroit), jamais dans les sirènes
      const nb = 1;
      for (let k = 0; k < nb; k++) { let yv = y + (160 + alea(S, 520)) * U + k * 380 * U; if (P.sir && yv + 400 * U > P.sir.y0 && yv < P.sir.y1 + 100 * U) yv = P.sir.y1 + 120 * U;
        if (yv < y + ILE - 200 * U) P.vents.push({ y: yv, dir: alea(S, 2) ? 1 : -1, f: n >= K_EOLE2 ? 50 : Math.min(40, 30 + (n - K_VENT)), long: n >= K_EOLE2 ? 100 : 75, fait: 0 }); } }
    if (n >= 6 && n % 5 === 1 && n < 15 && S.vies < VIES) P.planche = 1;   // 🪵 une épave (une coque à réparer) après les îles 6 et 11, si on a perdu une vie ; aucune ensuite
    return P;
  }
  /** les sirènes et les vents de la hauteur y */
  const sirA = (S, y) => { const P = S.plans[ilesA(y)]; return P && P.sir && y >= P.sir.y0 - 120 * U && y <= P.sir.y1 + 120 * U ? P.sir : null; };
  /** la mer, tronçon par tronçon (240 px), jusqu'à 900 px devant le bateau */
  function gen(S) {
    while (S.genY < S.y + VUE) {
      const y0 = S.genY, y1 = y0 + SEG, k = ilesA(y0);
      S.fixe = ilesA(y1) < FIXE ? 1 : 0;
      // une île (ou plusieurs) dans ce tronçon : son plan, l'île elle-même (au bord), son épave
      for (let n = y0 <= ILE0 ? 1 : Math.floor((y0 - ILE0 + ILE - 1) / ILE) + 1; ileY(n) < y1; n++) {
        const P = planIle(S, n);
        S.ob.push({ k: 'ile', n: n, x: P.cote > 0 ? 420 * U : -60 * U, y: ileY(n), r: 118 * U });
        if (P.sir) S.ob.push({ k: 'sirene', x: P.sir.cote > 0 ? 334 * U : 26 * U, y: tr((P.sir.y0 + P.sir.y1) / 2), r: 26 * U, cote: P.sir.cote });
      }
      // le chenal toujours libre : son cap change un peu à chaque tronçon (jamais plus vite qu'on ne peut le suivre en tenant la tempête)
      const w = demi(k), prec = S.cor[S.cor.length - 1], vo = vOrage(Math.max(k, 1));
      const dmax = Math.min((40 + 5 * k) * U, tr(SEG * tr(LAT * 50 / 100) / vo));
      let cx = prec.x + (alea(S, 2 * tr(dmax / U) + 1) - tr(dmax / U)) * U;
      let lo = w + 24 * U, hi = LARG - w - 24 * U;
      const sir = sirA(S, y1) || sirA(S, y0); if (sir) { if (sir.cote > 0) hi = Math.min(hi, 214 * U); else lo = Math.max(lo, 146 * U); }
      for (const o of S.ob) if (o.k === 'ile' && o.y > y0 - 200 * U && o.y < y1 + 200 * U) { if (o.x > 0) hi = Math.min(hi, 300 * U - w - 16 * U); else lo = Math.max(lo, 60 * U + w + 16 * U); }
      cx = Math.max(lo, Math.min(hi, cx)); cx = Math.max(prec.x - dmax, Math.min(prec.x + dmax, cx));
      S.cor.push({ y: y1, x: cx, w: w });
      // 🌀 Charybde : un tourbillon, à côté du chenal (jamais dans les sirènes ni sur un coup de vent)
      const P = S.plans[k], venteux = P && P.vents.some(v => v.y < y1 + 200 * U && v.y + 700 * U > y0);
      const fou = k >= K_CHARYBDE2;
      if (k >= K_TOURB && !sir && !venteux && y0 - S.derTourb >= (fou ? 360 : 480) * U && alea(S, 100) < (fou ? 80 : k >= K_DETROIT ? 55 : 40)) {
        const ty = y0 + (60 + alea(S, 120)) * U, c = chenal(S, ty), cote = c < 180 * U ? 1 : -1, tx = c + cote * (w + 30 * U + alea(S, 24) * U);
        if (tx > 40 * U && tx < 320 * U) { S.ob.push({ k: 'tourb', x: tx, y: ty, r: C_TOURB, p: fou ? P_TOURB2 : P_TOURB }); S.derTourb = y0; } }
      // les écueils, hors du chenal
      let nb = Math.min(8, 1 + tr(k * 2 / 3)) + alea(S, 2); if (sir) nb = Math.max(1, nb - 2);
      if (y0 < 300 * U) nb = 0;
      for (let q = 0; q < nb; q++) for (let essai = 0; essai < 10; essai++) {
        const ry = y0 + alea(S, 240) * U, r = (12 + alea(S, 8 + Math.min(12, k))) * U, bord = alea(S, 10) < 6;   // 6 sur 10 bordent le chenal (les brisants), les autres au large
        const rx = bord ? chenal(S, ry) + (alea(S, 2) ? 1 : -1) * (w + r + (6 + alea(S, 26)) * U) : alea(S, 360) * U;
        if ([0, -20, 20].some(e => Math.abs(rx - chenal(S, ry + e * U)) < w + r + 4 * U)) continue;   // loin du chenal, même là où il tourne (la longueur de la galère)
        if (S.ob.some(o => { const dx = o.x - rx, dy = o.y - ry, m = o.r + r + (o.k === 'tourb' ? 40 * U : 10 * U); return dx * dx + dy * dy < m * m; })) continue;
        S.ob.push({ k: 'roc', x: rx, y: ry, r: r }); break; }
      // 🪵 l'épave : au milieu du chenal, au milieu de l'île
      if (P && P.planche === 1) { const py = ileY(k) + 440 * U; if (py >= y0 && py < y1) { S.ob.push({ k: 'planche', x: chenal(S, py), y: py, r: 16 * U }); P.planche = 2; } }
      S.genY = y1;
    }
    S.fixe = 0;
  }
  /** le bateau touche-t-il l'obstacle o ? (deux cercles) */
  function touche(S, o, marge) {
    for (const c of [PROUE, POUPE]) { const dx = o.x - S.x, dy = o.y - (S.y + c[0]), m = o.r + c[1] + (marge || 0); if (dx * dx + dy * dy < m * m) return true; }
    return false;
  }
  function choc(S, k, toujours) {
    if (S.t < S.inv && !toujours) return;
    S.vies--; S.chocs++; S.inv = S.t + INVUL; S.v = tr(S.v / 3); S.ev.push('choc:' + k);
    if (S.vies <= 0) { S.fin = true; S.ev.push('fin'); }
  }
  /** un geste (au début du pas) */
  function geste(S, g) {
    if (g < 0 || g >= G_FIN) return;
    if (g === G_LEVE) { if (S.doigt) { S.doigt = 0; S.ev.push('leve'); } return; }
    if (!S.doigt) S.ev.push('pose');
    S.doigt = 1; S.tx = Math.max(0, Math.min(360, (g - 1) * 5)) * U;
  }
  /** les forces qui poussent le bateau de côté ce pas-ci (tourbillon, sirènes, vent) */
  function derive(S) {
    let d = 0;
    for (const o of S.ob) if (o.k === 'tourb') { const dx = o.x - S.x, dy = o.y - S.y; if (Math.abs(dy) > R_TOURB || Math.abs(dx) > R_TOURB) continue;
      const r = racine(dx * dx + dy * dy); if (r < R_TOURB && r > 0) d += tr(tr(o.p * (R_TOURB - r) / R_TOURB) * dx / r); }
    const s = sirA(S, S.y); let p = 0; if (s && S.y >= s.y0 && S.y <= s.y1) p += s.cote * s.f;
    if (S.vent && S.t >= S.vent.t0 && S.t < S.vent.t1) p += S.vent.dir * S.vent.f;
    return d + Math.max(-POUSSE_MAX, Math.min(POUSSE_MAX, p));   // (12/12) Sirènes + vent ensemble : jamais plus de 70 % de ce que la galère peut corriger
  }
  /** l'attente avant le prochain rocher du Cyclope (pas) : de 3,5 s à 1,8 s jusqu'à Ithaque, puis de plus en plus vite (1,3 s) ; enragé après la 30e île (1,2 s à 0,9 s, plus 0 à 0,5 s) */
  function cyAttente(S) { const k = S.iles;
    if (k >= K_CYCLO2) return Math.max(CY_MIN, 70 - 2 * (k - K_CYCLO2)) + alea(S, 30);
    if (k > ITHAQUE) return Math.max(80, 110 - 4 * (k - ITHAQUE)) + alea(S, 60);
    return Math.max(110, (k >= K_DETROIT ? 176 : 210) - (k >= K_DETROIT ? 6 : 4) * (k - K_CYCLO)) + alea(S, 60); }
  /** un pas de temps (1/60 s) ; g = le geste de ce pas (−1 : aucun) */
  function pas(S, g) {
    if (S.fin) return;
    S.t++;
    geste(S, g === undefined ? -1 : g);
    const k = S.iles, c = S.doigt ? vHaut(k) : vBas(k);
    if (S.v < c) S.v = Math.min(c, S.v + Math.max(1, tr((c - S.v) / 14))); else if (S.v > c) S.v = Math.max(c, S.v - Math.max(1, tr((S.v - c) / 10)));
    S.y += S.v;
    // le cap : le bateau va vers le doigt (5 px par pas au plus), et les courants le poussent
    let dx = tr((S.tx - S.x) / AMORTI); dx = Math.max(-LAT, Math.min(LAT, dx));
    const d = derive(S); S.derive = d; S.x = Math.max(8 * U, Math.min(LARG - 8 * U, S.x + dx + d)); S.dx = dx + d;
    // les îles passées
    while (S.y >= ileY(S.iles + 1)) { S.iles++; S.ev.push('ile:' + S.iles);
      if (S.iles === K_ORAGE) { S.orage = 1; S.ys = S.y - GAP; S.ev.push('nouveau:orage'); }
      const nv = S.iles === K_TOURB ? 'tourb' : S.iles === K_SIRENE ? 'sirene' : S.iles === K_VENT ? 'vent' : S.iles === K_CYCLO ? 'cyclope' : S.iles === K_DETROIT ? 'detroit' : S.iles === K_EOLE2 ? 'eole2' : S.iles === K_CYCLO2 ? 'cyclope2'
        : S.iles === K_CHARYBDE2 ? 'charybde2' : S.iles === K_ORAGE2 ? 'orage2' : S.iles > K_ORAGE2 && S.iles % CAP === 0 ? 'vague' : ''; if (nv) S.ev.push('nouveau:' + nv);
      if (S.iles === K_CYCLO) S.cyT = S.t + 90;
      if (S.iles === ITHAQUE) S.ev.push('ithaque'); }
    // 💨 les coups de vent : annoncés 0,75 s avant, ils poussent 1,25 s
    const P = S.plans[S.iles];
    if (P) for (const v of P.vents) if (!v.fait && S.y >= v.y) { v.fait = 1; S.vent = { t0: S.t + 45, t1: S.t + 45 + v.long, dir: v.dir, f: v.f }; S.ev.push('vent:' + v.dir); }
    if (S.vent && S.t === S.vent.t0) S.ev.push('souffle'); if (S.vent && S.t >= S.vent.t1) S.vent = null;
    // 👁️ le cyclope lance un rocher là où le bateau sera dans 1,1 s s'il garde son cap ; son ombre grandit, puis il tombe
    if (S.iles >= K_CYCLO && S.cyT && S.t >= S.cyT) { const T = 66, a = (alea(S, 41) - 20) * U;
      S.tirs.push({ x: Math.max(20 * U, Math.min(340 * U, S.x + a)), y: S.y + S.v * T + 12 * U, t0: S.t, t1: S.t + T, r: 16 * U, cote: S.x < 180 * U ? 1 : -1 });
      S.cyT = S.t + cyAttente(S); S.ev.push('tir'); }
    for (let i = S.tirs.length - 1; i >= 0; i--) { const q = S.tirs[i]; if (S.t < q.t1) continue; S.tirs.splice(i, 1);
      if (touche(S, q)) choc(S, 'cyclope'); else { S.esquives++; S.ev.push('plouf:' + tr(q.x / U) + ':' + tr(q.y / U)); } if (S.fin) return; }
    // ⛈️ la tempête de Poséidon suit le bateau (à 70 % de sa vitesse voile haute, 85 % quand la voile est basse : traîner se paie) ; elle le rattrape : −1 vie, et elle recule un peu
    if (S.orage) { S.ys = Math.max(S.ys + (S.doigt ? vOrage(k) : vOrageBas(k)), S.y - GAP);
      if (S.ys >= S.y - 20 * U) { choc(S, 'tempete', 1); S.tempetes++; S.ys = S.y - tr(GAP * 55 / 100); if (S.fin) return; } }
    // les chocs : écueils, îles, rocher des sirènes, cœur du tourbillon ; l'épave répare la coque
    for (let i = 0; i < S.ob.length; i++) { const o = S.ob[i];
      if (o.y < S.y - 40 * U || o.y > S.y + 160 * U) continue;
      if (o.k === 'planche') { if (touche(S, o)) { S.ob.splice(i, 1); i--; if (S.vies < VIES) S.vies++; S.planches++; S.ev.push('planche'); } continue; }
      if (touche(S, o)) { choc(S, o.k); if (S.fin) return; } }
    // la mer devant, et on oublie ce qui est loin derrière
    gen(S);
    if (S.ob.length && S.ob[0].y < S.y - DERRIERE) S.ob = S.ob.filter(o => o.y >= S.y - DERRIERE);
    if (S.cor.length > 12 && S.cor[2].y < S.y - DERRIERE) S.cor = S.cor.filter((c, i) => i >= S.cor.length - 2 || S.cor[i + 1].y >= S.y - DERRIERE);
    if (S.plans[S.iles - 3]) delete S.plans[S.iles - 3];   // le plan d'une île passée depuis longtemps : oublié (la mémoire ne grossit pas)
  }
  /* codage compact des gestes : des entiers, 5 bits par caractère (le 6e dit « la suite continue ») */
  function coder(L) { let s = ''; for (let j = 0; j < L.length; j++) { let n = Math.max(0, Math.floor(L[j])); do { let q = n % 32; n = Math.floor(n / 32); if (n > 0) q += 32; s += B64[q]; } while (n > 0); } return s; }
  function lire(s) { s = String(s || ''); const L = []; let n = 0, m = 1; for (let j = 0; j < s.length; j++) { const v = B64.indexOf(s[j]); if (v < 0 || m > 1e9) return null; n += (v % 32) * m; if (v >= 32) m *= 32; else { L.push(n); n = 0; m = 1; } } return m === 1 ? L : null; }
  /** les gestes d'une partie : [[pas, geste], …] (le pas où le geste a lieu) → [écart, geste, écart, geste…] ; le dernier est toujours « fin » (74) */
  function coderGestes(G) { const L = []; let t = 0; for (const x of G) { L.push(x[0] - t, x[1]); t = x[0]; } return coder(L); }
  function lireGestes(code) { const L = lire(code); if (!L || L.length < 2 || L.length % 2 || L.length > 120000) return null; const R = []; let t = 0;
    for (let j = 0; j < L.length; j += 2) { const der = j === L.length - 2; t += L[j]; if (L[j] < (der ? 0 : 1) || L[j + 1] > G_FIN || (L[j + 1] === G_FIN) !== der) return null; R.push([t, L[j + 1]]); }
    return R; }
  /** une partie rejouée depuis ses gestes et sa graine → { pts (les îles), … } ou null si elle est illisible ou continue après sa fin */
  function rejouer(code, maxPas, graine) {
    const R = lireGestes(code); if (!R) return null;
    const tot = R[R.length - 1][0]; if (tot < 1 || tot > maxPas) return null;
    const S = nouvelle({ graine: graine === undefined ? null : graine }), n = R.length - 1;
    let k = 0;
    while (S.t < tot) { if (S.fin) return null; const g = k < n && R[k][0] === S.t + 1 ? R[k++][1] : -1; pas(S, g); S.ev.length = 0; }
    if (k !== n) return null;
    return bilan(S);
  }
  function bilan(S) { return { pts: S.iles, iles: S.iles, y: S.y, vies: S.vies, fin: S.fin, pas: S.t, duree: S.t * PAS, chocs: S.chocs, tempetes: S.tempetes, planches: S.planches, esquives: S.esquives, sansGraine: S.sansGraine }; }
  return { PAS, VIES, U, LARG, SEG, ILE0, ILE, FIXE, ITHAQUE, LAT, AMORTI, GAP, G_LEVE, G_FIN, PROUE, POUPE, R_TOURB, C_TOURB, P_TOURB,
    K_ORAGE, K_TOURB, K_SIRENE, K_VENT, K_CYCLO, K_DETROIT, K_EOLE2, K_CYCLO2, K_CHARYBDE2, K_ORAGE2, CAP, CY_MIN, P_TOURB2, POUSSE_MAX,
    nouvelle, pas, geste, rejouer, bilan, coder, lire, coderGestes, lireGestes, semer, chenal, ileY, ilesA, vHaut, vBas, vOrage, demi, sirA, derive, touche, racine };
}
/* MOTEUR-TRAVERSEE>> */

  const M = vsTrMoteur_(), PAS = M.PAS, VIES = M.VIES;
  const IMG_MAX = .25, PAS_IMG = 15, LENT_MSG = "📵 Appareil trop lent : ferme d'autres applis puis reprends.";
  const MOIS_K = (() => { const d = new Date(); return d.getFullYear() * 100 + d.getMonth() + 1; })();
  const CLE_RECORD = "versus.traverseeMeilleur." + MOIS_K;
  const lire = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, ecrire = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* privé */ } };
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  const esc2 = t => typeof esc === "function" ? esc(t) : String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const duree = s => s < 60 ? Math.round(s) + " s" : Math.floor(s / 60) + " min " + String(Math.round(s % 60)).padStart(2, "0");
  const iles = n => n + " île" + (n > 1 ? "s" : "");
  const ORD = n => n === 1 ? "1re" : n + "e";
  /* les îles du voyage, dans l'ordre (la 20e est Ithaque) ; ensuite la mer continue, d'île grecque en île grecque */
  const ILES = ["Ismaros", "les Lotophages", "Charybde", "Égine", "les Sirènes", "Délos", "Éolie", "Naxos", "les Cyclopes", "Circé",
    "Paros", "Scylla", "Thrinacie", "Ogygie", "Milos", "Schérie", "Céphalonie", "Zante", "Leucade", "Ithaque"];
  const APRES = ["Corfou", "Crète", "Rhodes", "Samos", "Lesbos", "Chios", "Andros", "Tinos", "Mykonos", "Santorin", "Kos", "Patmos", "Hydra", "Skiathos", "Lemnos", "Thasos"];
  const nomIle = n => n <= ILES.length ? ILES[n - 1] : APRES[(n - ILES.length - 1) % APRES.length];
  /* la nouveauté de chaque étape (la bulle qui la présente) */
  const NOUV = {
    orage: ["⛈️ Poséidon se fâche : la tempête te suit", "Voile basse trop longtemps, elle te rattrape"],
    tourb: ["🌀 Charybde : les tourbillons", "Ils t'attirent : passe loin de leur cœur noir"],
    sirene: ["🎶 Le chant des Sirènes", "Il tire la galère vers leur rocher : tiens bon de l'autre côté"],
    vent: ["💨 Éole souffle", "La flèche annonce le coup de vent : prépare-toi à corriger"],
    cyclope: ["👁️ Le Cyclope lance des rochers", "L'ombre montre où ils tombent : écarte-toi"],
    detroit: ["⚓ Le détroit : tout à la fois", "Et la mer va de plus en plus vite"],
    /* après Ithaque, un danger se renforce toutes les 5 îles (12/12/2026) */
    eole2: ["💨 Éole se déchaîne", "Des coups de vent plus forts et plus longs"],
    cyclope2: ["👁️ Le Cyclope enrage", "Ses rochers tombent deux fois plus souvent"],
    charybde2: ["🌀 Charybde se réveille", "Plus de tourbillons, et ils attirent plus fort"],
    orage2: ["⛈️ Poséidon gronde", "La tempête te colle : garde la voile haute"],
    vague: ["🌊 La mer s'emballe encore !", "Toujours plus vite"] };
  const CAPS = { eole2: 1, cyclope2: 1, charybde2: 1, orage2: 1, vague: 1 };
  const CHOC = { roc: "💥 Un écueil !", ile: "💥 Échoué sur la côte !", sirene: "💥 Brisé sur le rocher des Sirènes !", tourb: "🌀 Charybde t'a avalé !", cyclope: "👁️ Touché par le Cyclope !", tempete: "⛈️ La tempête t'a rattrapé !" };
  const BATY = 470;   // la galère, en pixels du terrain (360 × 640) ; la mer devant monte vers le haut de l'écran

  /* ---------- les pilotes automatiques (tests : réglage de la difficulté et « toujours faisable ») ----------
     « exact » suit le chenal toujours libre (il le connaît : il ne sert qu'à prouver que la mer est toujours faisable).
     Les autres ne voient que l'écran (440 px devant le bateau), avec « lat » pas de retard (0,25 s pour le « parfait »), font au plus un geste tous
     les « pas » pas (0,18 s pour le « parfait »), posent le doigt à « err » px près, et cherchent un passage parmi les écueils qu'ils ont vus
     (un chemin de colonne en colonne, jamais plus vite qu'on ne peut tourner) ; ils lèvent le doigt pour ralentir quand le passage est trop serré. */
  const NIVEAUX = {
    exact: { exact: 1 },
    parfait: { lat: 15, pas: 11, err: 0, marge: 5, leve: 1, vue: 480, devine: 1 },
    tresbon: { lat: 18, pas: 13, err: 3, marge: 4, leve: 1, vue: 430, oubli: .025, devine: 1 },
    bon: { lat: 21, pas: 15, err: 5, marge: 4, leve: 1, vue: 380, oubli: .04, devine: 1 },
    moyen: { lat: 27, pas: 20, err: 8, marge: 5, leve: 1, vue: 300, oubli: .08 },
    prudent: { lat: 27, pas: 20, err: 8, marge: 5, leve: 1, vue: 300, oubli: .08, prudent: 200, vigie: 110 },
    debutant: { lat: 36, pas: 32, err: 16, marge: 6, leve: 0, vue: 200, oubli: .2 } };
  function alea(s) { let a = s | 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const U = M.U, gX = px => 1 + Math.max(0, Math.min(72, Math.round(px / 5)));
  function pilote(niv, graine) {
    const N = typeof niv === "string" ? NIVEAUX[niv] : niv, r = alea(graine || 7), hist = []; let prochain = 0, dernier = -1; const cote = {};
    /** exact : le centre du chenal un peu devant, moins la dérive ; esquive les rochers du cyclope */
    function exact(S) {
      const devant = S.y + S.v * 10, c = M.chenal(S, devant) / U; let x = c;
      for (const q of S.tirs) { if (q.t1 - S.t > 36) continue; const qx = q.x / U, cq = M.chenal(S, q.y) / U, cn = M.chenal(S, S.y) / U; if (Math.abs(cq - qx) < 30 || cote[q.t0]) { const e = d => Math.abs(qx + d - cq) + Math.abs(qx + d - cn) / 3; const w = M.demi(S.iles) / U - 10, dd = d => [-20, 0, 20].every(f => Math.abs(qx + d - M.chenal(S, q.y + f * U) / U) <= w), a = dd(30), b = dd(-30), dr = S.derive || (S.vent ? S.vent.dir : 0);
        /* (12/12) il s'écarte du côté où le chenal reste libre ; s'il a la place des deux côtés, contre le courant (vent, Sirènes, tourbillon) */
        cote[q.t0] = cote[q.t0] || (a && b && dr ? (dr > 0 ? -30 : 30) : a !== b ? (a ? 30 : -30) : e(30) <= e(-30) ? 30 : -30); x = qx + cote[q.t0]; } }
      const lib = M.demi(S.iles) / U - 10; x = Math.max(c - lib, Math.min(c + lib, x));   // (12/12) sans jamais sortir du chenal en chemin
      return gX(x - (S.derive / U) * M.AMORTI);
    }
    /** ce que le pilote a vu : l'état d'il y a « lat » pas (position du bateau, dérive) et les obstacles apparus à l'écran avant */
    function planifier(S) {
      const h = hist.length > N.lat ? hist[hist.length - 1 - N.lat] : hist[0], vuY = h.y + N.vue * U;
      const v = Math.max(8, S.v), vb = M.vBas(S.iles), bx = S.x / U, by = S.y / U;
      // la dérive qu'il voit venir : sirènes et tourbillons se voient, le coup de vent s'annonce ; il compense un peu en avance (dans 8 pas)
      const fut = Object.assign({}, S, { y: S.y + S.v * 8, t: S.t + 8 }), der = N.devine ? (M.derive(S) + M.derive(fut)) / 2 / U : h.d / U;   // les moins habiles la sentent avec retard
      const obs = S.ob.filter(o => o.k !== "planche" && o.y <= vuY && o.y + o.r > S.y - 30 * U && o.y - o.r < S.y + 460 * U);
      const tirs = S.tirs.filter(q => q.t0 <= S.t - N.lat);
      const DY = 20, NR = Math.min(20, Math.max(3, Math.floor((vuY / U - by) / DY))), L = 35, lx = i => 10 + i * 10;
      const essai = vit => {
        const st = DY * U / vit, kg = Math.max(1, Math.round((M.LAT / U - der) * .85 * st / 10)), kd = Math.max(1, Math.round((M.LAT / U + der) * .85 * st / 10)), reach = Math.max(kg, kd) * 10, bloc = [];   // (der > 0 : poussé vers la droite) kg : colonnes vers la gauche par rang
        for (let row = 0; row <= NR; row++) { const y = by + row * DY, b = new Array(L).fill(0);
          for (const o of obs) { const oy = o.y / U, ox = o.x / U, rr = o.r / U + 11 + N.marge + (o.k === "tourb" ? 12 : 0); if (Math.abs(oy - y) > rr + 12) continue;
            for (let i = 0; i < L; i++) { const dx = lx(i) - ox, dy = oy - y, m = rr; if (dx * dx + Math.max(0, Math.abs(dy) - 12) ** 2 < m * m) b[i] = 1e9; } }
          for (const q of tirs) { const ta = S.t + row * DY * U / vit; if (Math.abs(ta - q.t1) > 24 || Math.abs(q.y / U - y) > 40) continue; for (let i = 0; i < L; i++) if (Math.abs(lx(i) - q.x / U) < 34 + N.marge) b[i] = 1e9; }
          // la place autour (il préfère l'eau libre, loin des brisants) et le bord de l'écran
          for (let i = 0; i < L; i++) if (b[i] < 1e9) { let g = 0, d = 0; while (g < 4 && i - g - 1 >= 0 && b[i - g - 1] < 1e9) g++; while (d < 4 && i + d + 1 < L && b[i + d + 1] < 1e9) d++; b[i] += (4 - Math.min(g, d)) * 3; }
          for (let i = 0; i < L; i++) if (b[i] < 1e9) { b[i] += (lx(i) < 22 || lx(i) > 338 ? 30 : 0) + (N.centre ? Math.max(0, Math.abs(lx(i) - 180) - 90) * N.centre : 0); for (const o of obs) if (o.k === "tourb") { const d = Math.hypot(lx(i) - o.x / U, y - o.y / U); if (d < 96) b[i] += (96 - d) * .6; } }
          bloc.push(b); }
        const cout = bloc.map(b => b.slice());
        for (let row = NR - 1; row >= 0; row--) for (let i = 0; i < L; i++) { if (bloc[row][i] >= 1e9) { cout[row][i] = 1e9; continue; } let m = 1e9;
          for (let j = Math.max(0, i - kg); j <= Math.min(L - 1, i + kd); j++) m = Math.min(m, cout[row + 1][j] + Math.abs(i - j) * .4); cout[row][i] = bloc[row][i] + m; }
        // la profondeur atteignable depuis chaque colonne (quand aucun passage ne va jusqu'au bout : le plus loin possible)
        const prof = bloc.map(b => b.map(() => 0)); for (let i = 0; i < L; i++) prof[NR][i] = bloc[NR][i] >= 1e9 ? NR - 1 : NR;
        for (let row = NR - 1; row >= 0; row--) for (let i = 0; i < L; i++) { if (bloc[row][i] >= 1e9) { prof[row][i] = row - 1; continue; } let m = row;
          for (let j = Math.max(0, i - kg); j <= Math.min(L - 1, i + kd); j++) m = Math.max(m, prof[row + 1][j]); prof[row][i] = m; }
        // depuis le bateau (sa colonne), le meilleur chemin rang après rang ; il vise la colonne de ce chemin 2 rangs devant
        let i = Math.max(0, Math.min(L - 1, Math.round((bx - 10) / 10))), ok = cout[0][i] < 1e9;
        for (let row = 0; row < Math.min(2, NR); row++) { let bi = i, bc = 1e9, bp = -1;
          for (let j = Math.max(0, i - kg); j <= Math.min(L - 1, i + kd); j++) { const p = prof[row + 1][j], c = cout[row + 1][j] + Math.abs(i - j) * .4; if (p > bp || p === bp && c < bc) { bp = p; bc = c; bi = j; } }
          if (bc >= 1e9 || bp < NR) ok = false; i = bi; }
        return { x: lx(i), ok };
      };
      let P = essai(v), lever = false;
      if (!P.ok && N.leve && S.v > vb + 4) { const Q = essai(vb + 4); if (Q.ok) { P = Q; lever = true; } }
      const orage = S.orage && (S.y - S.ys) / U < (N.vigie || 150);   // il remet la voile quand la tempête approche (le prudent la regarde moins)
      if (N.prudent && obs.some(o => o.k !== "ile" && o.y > S.y && o.y < S.y + N.prudent * U && Math.abs(o.x - S.x) < 70 * U)) lever = true;   // le prudent ralentit dès qu'un écueil approche
      if (orage) lever = false;
      return { x: P.x - der * M.AMORTI, lever };
    }
    return S => {
      hist.push({ y: S.y, d: S.derive }); if (hist.length > 60) hist.shift();
      if (N.exact) { const g = exact(S); if (g === dernier) return -1; dernier = g; return g; }
      if (S.t < prochain) return -1;
      if (N.oubli && r() < N.oubli / 10) { prochain = S.t + N.pas * 3; return -1; }   // un instant d'inattention
      const P = planifier(S); let g;
      if (P.lever && S.doigt && Math.abs(S.tx / U - P.x) < 14) g = M.G_LEVE;
      else g = gX(P.x + (N.err ? (r() * 2 - 1) * N.err : 0));
      if (g === dernier && g !== M.G_LEVE && S.doigt) return -1;
      if (g === dernier && g === M.G_LEVE && !S.doigt) return -1;
      dernier = g; prochain = S.t + N.pas; return g;
    };
  }
  /** une partie complète simulée (sans dessin) : { pts (îles), duree, gestes (ce que l'appli enverrait), pertes: [instant de chaque vie perdue, s] } */
  function simuler(niv, graine, maxS, gr) {
    const S = M.nouvelle({ graine: gr === undefined ? "sim" + graine : gr }), p = pilote(niv, graine), G = [], pertes = [], quoi = [];
    while (!S.fin && S.t < (maxS || 600) * 60) { const g = p(S); if (g >= 0) G.push([S.t + 1, g]); const v = S.vies; M.pas(S, g); if (S.vies < v) { pertes.push(+(S.t / 60).toFixed(2)); quoi.push((S.ev.find(e => /^choc/.test(e)) || "").slice(5) + "@" + S.iles); } S.ev.length = 0; }
    if (!S.fin) M.pas(S, -1); G.push([S.t, M.G_FIN]);
    return Object.assign(M.bilan(S), { gestes: M.coderGestes(G), pertes, quoi, graine: gr === undefined ? "sim" + graine : gr });
  }

  /* (pas de fantômes dans ce jeu : décision de Théo, 05/12/2026, « plus de fantômes dans les nouveaux jeux ») */

  /* ---------- les dessins (tout dessiné une fois puis recopié) ---------- */
  const PALIER = () => { try { const C = window.__TR_SANS_ENVOI ? window.__TR_C : (window.MJ || (typeof MJ !== "undefined" ? MJ : null) || {}).courant, s = C && C.etat && C.etat.scene; return clamp(+(s && s.palier) || 0, 0, 4); } catch (e) { return 0; } };
  function toile(w, h, k, f) { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); const x = c.getContext("2d"); x.setTransform(k, 0, 0, k, 0, 0); f(x); return c; }
  const rond = (x, cx, cy, r, f, s, lw) => { x.beginPath(); x.arc(cx, cy, r, 0, 6.2832); if (f) { x.fillStyle = f; x.fill(); } if (s) { x.strokeStyle = s; x.lineWidth = lw || 1; x.stroke(); } };
  const ovale = (x, cx, cy, rx, ry, a, f, s, lw) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, a || 0, 0, 6.2832); if (f) { x.fillStyle = f; x.fill(); } if (s) { x.strokeStyle = s; x.lineWidth = lw || 1; x.stroke(); } };
  function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  /** une forme ronde un peu cabossée (rochers, collines) : n points entre r × a et r × b */
  function caillou(x, r, n, a, b, gr) { const q = alea(gr); x.beginPath(); for (let i = 0; i < n; i++) { const t = i / n * 6.2832, d = r * (a + (b - a) * q()); if (i) x.lineTo(Math.cos(t) * d, Math.sin(t) * d); else x.moveTo(Math.cos(t) * d, Math.sin(t) * d); } x.closePath(); }
  /** la vague grecque (une volute) : le motif de la mer, comme sur les vases */
  function volute(x, s, c, lw) { x.save(); x.scale(s, s); x.strokeStyle = c; x.lineWidth = lw; x.lineCap = "round"; x.beginPath(); x.moveTo(-26, 7); x.bezierCurveTo(-14, 7, -8, -9, 4, -9); x.arc(4, -2, 7, -1.571, 3.6); x.stroke(); x.restore(); }
  /** la mer : un carreau de 360 × 240 qui se répète (fond bleu égéen, volutes claires, reflets) */
  function merImg(J, k) { return toile(360, 240, k || J.k, x => {
    x.fillStyle = "#1C64A4"; x.fillRect(0, 0, 360, 240);
    const q = alea(9);
    for (let k = 0; k < 13; k++) { const cx = q() * 360, cy = q() * 240, s = .75 + q() * .5, c = k % 3 ? "rgba(150,205,250,.30)" : "rgba(220,240,255,.36)";
      for (const dy of [-240, 0, 240]) for (const dx of [-360, 0, 360]) { x.save(); x.translate(cx + dx, cy + dy); volute(x, s, c, 2.2); x.restore(); } }
    for (let k = 0; k < 40; k++) { const cx = q() * 360, cy = q() * 240; x.fillStyle = "rgba(210,235,255," + (.18 + q() * .2).toFixed(2) + ")"; x.fillRect(cx, cy, 3 + q() * 7, 1.6); }
  }); }
  /** une île (vue d'en haut, son côté visible tourné vers la gauche ; retournée pour les îles de gauche) : haut-fond turquoise, plage, colline, oliviers, temple ;
   *  le sable = ce qui fait échouer (rayon 118, comme le moteur). Ithaque : le palais aux toits dorés. */
  function ileImg(J, v) { return toile(320, 320, J.k, x => {
    x.translate(160, 160);
    rond(x, 0, 0, 150, "rgba(120,215,225,.22)"); rond(x, 0, 0, 134, "rgba(140,228,228,.38)");
    rond(x, 0, 0, 118, "#EAD49C", "#C9A867", 2.5);
    x.save(); x.fillStyle = v === 2 ? "#8FA85A" : "#7DA24E"; caillou(x, 98, 18, .9, 1, 30 + v); x.fill(); x.restore();
    x.save(); x.fillStyle = "#5F8A3C"; x.translate(26, 0); caillou(x, 62, 14, .85, 1, 40 + v); x.fill(); x.restore();
    rond(x, 30, -6, 34, "#4E7A32");
    // les oliviers (côté mer)
    const q = alea(50 + v); for (let k = 0; k < 9; k++) { const a = 2.2 + q() * 1.9, d = 66 + q() * 24, cx = Math.cos(a) * d, cy = Math.sin(a) * d; rond(x, cx + 1.5, cy + 1.5, 6.5, "rgba(40,60,20,.35)"); rond(x, cx, cy, 6.5, "#3F6A2A"); rond(x, cx - 2, cy - 2, 2.4, "#7BA35A"); }
    if (v === 9) {   // 🏛️ Ithaque : le palais (toits dorés, colonnes blanches), le quai, un étendard
      x.save(); x.translate(-78, -6); x.fillStyle = "#F4ECDC"; x.fillRect(-18, -30, 36, 60); x.fillStyle = "#E8B530"; x.beginPath(); x.moveTo(-22, -30); x.lineTo(0, -44); x.lineTo(22, -30); x.closePath(); x.fill();
      x.fillStyle = "#C9BFA8"; for (let k = 0; k < 5; k++) x.fillRect(-15 + k * 7, -24, 3, 50); x.fillStyle = "#E8B530"; x.fillRect(-20, 28, 40, 4); x.restore();
      x.fillStyle = "#B8A68A"; x.fillRect(-120, -24, 22, 6); x.fillRect(-120, 18, 22, 6);
      x.strokeStyle = "#5A3A1A"; x.lineWidth = 2; x.beginPath(); x.moveTo(-74, -50); x.lineTo(-74, -78); x.stroke(); x.fillStyle = "#C8243A"; x.beginPath(); x.moveTo(-74, -78); x.lineTo(-56, -72); x.lineTo(-74, -66); x.closePath(); x.fill();
      return; }
    if (v !== 1) { x.save(); x.translate(-82, v ? 30 : -22); x.fillStyle = "#F4ECDC"; x.fillRect(-11, -9, 22, 18); x.fillStyle = "#C8243A"; x.beginPath(); x.moveTo(-14, -9); x.lineTo(0, -17); x.lineTo(14, -9); x.closePath(); x.fill();
      x.fillStyle = "#BDB39C"; for (let k = 0; k < 4; k++) x.fillRect(-9 + k * 5.5, -6, 2, 14); x.restore(); }
    else { [[-88, -20], [-80, 26]].forEach(([a, b]) => { x.save(); x.translate(a, b); x.fillStyle = "#F2E6CC"; x.fillRect(-7, -6, 14, 12); x.fillStyle = "#B8542E"; x.fillRect(-8, -7, 16, 5); x.restore(); });   // deux maisons blanches aux toits de tuiles
      x.strokeStyle = "#7A5A34"; x.lineWidth = 2; x.beginPath(); x.moveTo(-112, -2); x.lineTo(-98, -2); x.stroke(); }
  }); }
  /** un écueil (rayon r = celui du moteur) : l'écume autour, la roche, sa face éclairée */
  function rocImg(J, r, v) { const c = r + 8, T = [["#5A4A3E", "#8C7A66", "#3E322A"], ["#585A60", "#8E9098", "#3A3C42"], ["#6A5236", "#A08058", "#4A3822"]][v]; return toile(c * 2, c * 2, J.k, x => {
    x.translate(c, c); rond(x, 0, 0, r + 5, "rgba(235,248,255,.42)"); rond(x, 0, 0, r + 2.5, "rgba(255,255,255,.55)");
    x.fillStyle = T[0]; x.strokeStyle = "#241A14"; x.lineWidth = 1.6; caillou(x, r, 9 + v, .86, 1.02, 7 + v * 13 + r); x.fill(); x.stroke();
    x.save(); x.clip(); x.fillStyle = T[2]; x.beginPath(); x.arc(r * .35, r * .4, r * .95, 0, 6.2832); x.fill(); x.restore();
    x.save(); x.translate(-r * .2, -r * .24); x.fillStyle = T[1]; caillou(x, r * .55, 7, .75, 1, 3 + v + r); x.fill(); x.restore();
    x.strokeStyle = "rgba(20,14,10,.5)"; x.lineWidth = 1.2; x.beginPath(); x.moveTo(r * .1, -r * .1); x.lineTo(r * .45, r * .3); x.moveTo(-r * .3, r * .25); x.lineTo(0, r * .5); x.stroke();
    if (v === 1 && r >= 18) { rond(x, -r * .45, r * .3, r * .22, "#3E7A44"); rond(x, -r * .3, r * .45, r * .16, "#4E8A50"); }   // des algues
  }); }
  /** le tourbillon de Charybde : l'eau qui tourne (96 px, elle attire), son cœur noir (20 px, il fait chavirer) */
  function tourbImg(J) { return toile(204, 204, J.k, x => {
    x.translate(102, 102);
    for (const [r, a] of [[96, .10], [78, .12], [60, .14], [44, .18], [32, .22]]) rond(x, 0, 0, r, "rgba(8,30,70," + a + ")");
    x.lineCap = "round";
    for (let b = 0; b < 4; b++) { x.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40, r = 94 - u * 70, t = b * 1.5708 + u * 4.2; const px = Math.cos(t) * r, py = Math.sin(t) * r; if (i) x.lineTo(px, py); else x.moveTo(px, py); }
      x.strokeStyle = "rgba(210,240,255,.5)"; x.lineWidth = 3; x.stroke(); }
    rond(x, 0, 0, 20, "#071A33", "rgba(255,255,255,.85)", 2.5);
    x.strokeStyle = "rgba(160,210,255,.7)"; x.lineWidth = 2; x.beginPath(); x.arc(0, 0, 11, 0, 4); x.stroke();
  }); }
  /** la tempête de Poséidon : un mur de nuages noirs et de pluie, qui monte du bas de l'écran */
  function orageImg(J) { return toile(360, 260, J.k, x => {
    const g = x.createLinearGradient(0, 0, 0, 260); g.addColorStop(0, "#2E2A44"); g.addColorStop(1, "#14121F"); x.fillStyle = g; x.fillRect(0, 26, 360, 234);
    const q = alea(21); for (let k = 0; k < 16; k++) { const cx = k * 24 + q() * 10, r = 18 + q() * 14; rond(x, cx, 30 + q() * 8, r, k % 2 ? "#3A3554" : "#332F4C"); rond(x, cx - 4, 24 + q() * 6, r * .55, "#4A4566"); }
    x.strokeStyle = "rgba(170,180,230,.35)"; x.lineWidth = 1.4; for (let k = 0; k < 46; k++) { const px = q() * 360, py = 50 + q() * 200; x.beginPath(); x.moveTo(px, py); x.lineTo(px - 5, py + 16); x.stroke(); }
  }); }
  /** Éole (un nuage aux joues gonflées qui souffle vers la droite ; retourné pour souffler vers la gauche) */
  function eoleImg(J) { return toile(130, 90, J.k, x => {
    x.translate(60, 46);
    [[-30, 8, 22], [-8, -10, 26], [18, -4, 22], [30, 14, 16], [-2, 18, 20], [-36, 22, 14]].forEach(([a, b, r]) => rond(x, a, b, r, "#F6F9FF", "#B9C9E6", 2));
    rond(x, -6, 2, 24, "#FFFFFF"); rond(x, -16, -4, 3.2, "#2A3A5A"); rond(x, 2, -4, 3.2, "#2A3A5A");
    rond(x, -20, 8, 7, "rgba(255,150,150,.55)"); rond(x, 6, 8, 7, "rgba(255,150,150,.55)");
    ovale(x, 18, 10, 6, 4.5, 0, "#C8475A");
    x.strokeStyle = "#8FB2E8"; x.lineWidth = 2.4; x.lineCap = "round"; [[-4, 0], [6, 1], [-4, 2]].forEach(([dy, d], i) => { x.beginPath(); x.moveTo(28, 6 + dy * 2); x.quadraticCurveTo(44, 4 + dy * 3, 62 - d * 4, 8 + (i - 1) * 9); x.stroke(); });
  }); }
  /** le Cyclope (un géant à un œil, au bord de l'écran, côté gauche ; retourné à droite) ; bras levé = il lance */
  function cyclopeImg(J, lance) { return toile(170, 190, J.k, x => {
    x.translate(56, 100);
    x.fillStyle = "#B57C55"; x.strokeStyle = "#5A3520"; x.lineWidth = 2.5;
    x.beginPath(); x.moveTo(-50, 56); x.quadraticCurveTo(-46, 10, 0, 6); x.quadraticCurveTo(40, 10, 46, 56); x.quadraticCurveTo(0, 74, -50, 56); x.closePath(); x.fill(); x.stroke();   // les épaules
    x.fillStyle = "#6A4A2A"; x.beginPath(); x.moveTo(-36, 58); x.lineTo(-28, 28); x.lineTo(28, 28); x.lineTo(34, 58); x.quadraticCurveTo(0, 70, -36, 58); x.closePath(); x.fill();   // la peau de bête
    rond(x, 0, -24, 34, "#C68A60", "#5A3520", 2.5);   // la tête
    x.fillStyle = "#3A2414"; x.beginPath(); x.arc(0, -30, 35, 3.5, 5.9); x.lineTo(28, -40); x.quadraticCurveTo(0, -50, -28, -40); x.closePath(); x.fill();   // les cheveux
    ovale(x, 0, -28, 15, 11, 0, "#FFFFFF", "#3A2414", 2.5); rond(x, 3, -27, 6.5, "#C8243A"); rond(x, 3, -27, 3, "#14100C");   // l'œil unique
    x.strokeStyle = "#3A2414"; x.lineWidth = 4; x.beginPath(); x.moveTo(-18, -44); x.lineTo(16, -42); x.stroke();
    x.strokeStyle = "#5A3520"; x.lineWidth = 3; x.beginPath(); x.moveTo(-12, -4); x.quadraticCurveTo(0, 2, 12, -4); x.stroke();
    x.fillStyle = "#C68A60"; x.strokeStyle = "#5A3520"; x.lineWidth = 2.5;
    if (lance) { x.beginPath(); x.moveTo(30, 20); x.quadraticCurveTo(70, 0, 80, -50); x.lineTo(96, -46); x.quadraticCurveTo(86, 10, 40, 40); x.closePath(); x.fill(); x.stroke(); rond(x, 92, -62, 18, "#6E6258", "#2B211A", 2); rond(x, 87, -67, 7, "#8C7E70"); }
    else { x.beginPath(); x.moveTo(34, 22); x.quadraticCurveTo(66, 26, 80, 52); x.lineTo(66, 62); x.quadraticCurveTo(56, 44, 30, 42); x.closePath(); x.fill(); x.stroke(); rond(x, 74, 58, 9, "#C68A60", "#5A3520", 2); }
  }); }
  /** la galère (vue d'en haut, la proue vers le haut ; 0,0 = le centre du moteur) : coque noire à l'œil peint, liseré orange, rames ;
   *  voile hissée (gonflée, rayée) ou roulée sur sa vergue. Les paliers communs dorent la voile : une bande par palier, toute d'or au 4e. */
  function bateauImg(J, haute, pal) { return toile(80, 90, J.k, x => {
    x.translate(40, 50); x.lineCap = "round"; x.lineJoin = "round";
    if (!haute) { x.strokeStyle = "#C9A46A"; x.lineWidth = 2; for (let k = 0; k < 5; k++) { const y = -10 + k * 6; x.beginPath(); x.moveTo(-8, y); x.lineTo(-20, y + 5); x.moveTo(8, y); x.lineTo(20, y + 5); x.stroke(); } }
    else { x.strokeStyle = "#A8865A"; x.lineWidth = 1.6; for (let k = 0; k < 5; k++) { const y = -10 + k * 6; x.beginPath(); x.moveTo(-8, y); x.lineTo(-13, y + 6); x.moveTo(8, y); x.lineTo(13, y + 6); x.stroke(); } }
    const coque = () => { x.beginPath(); x.moveTo(0, -27); x.quadraticCurveTo(10, -17, 10, -3); x.lineTo(9, 14); x.quadraticCurveTo(7, 22, 0, 22); x.quadraticCurveTo(-7, 22, -9, 14); x.lineTo(-10, -3); x.quadraticCurveTo(-10, -17, 0, -27); x.closePath(); };
    coque(); x.fillStyle = "#1E1611"; x.fill(); x.strokeStyle = "#0A0705"; x.lineWidth = 1.5; x.stroke();
    x.save(); x.scale(.76, .86); coque(); x.restore(); x.strokeStyle = "#E0832B"; x.lineWidth = 1.8; x.stroke();
    x.fillStyle = "#6B4A2E"; x.beginPath(); x.ellipse(0, 1, 5.5, 14, 0, 0, 6.2832); x.fill();
    x.strokeStyle = "rgba(30,20,12,.7)"; x.lineWidth = 1; for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(-5, -8 + k * 6); x.lineTo(5, -8 + k * 6); x.stroke(); }
    [-1, 1].forEach(sd => { ovale(x, sd * 6.5, -16, 3, 1.8, sd * .5, "#FFFFFF"); rond(x, sd * 6.7, -16, 1.1, "#C8243A"); });   // l'œil peint de la proue
    x.strokeStyle = "#1E1611"; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 21); x.quadraticCurveTo(0, 30, -5, 29); x.stroke();   // la volute de la poupe
    rond(x, 0, -3, 2.2, "#3A2A1A");
    const or = "#EDBB3A", rouge = "#B8322A";
    if (haute) {   // la voile gonflée : 30 px de large, rayée (une bande dorée par palier commun ; toute d'or au 4e)
      x.beginPath(); x.moveTo(-15, -7); x.lineTo(15, -7); x.quadraticCurveTo(17, 4, 12, 11); x.quadraticCurveTo(0, 15, -12, 11); x.quadraticCurveTo(-17, 4, -15, -7); x.closePath();
      x.fillStyle = pal >= 4 ? or : "#F6EEDD"; x.fill(); x.save(); x.clip();
      if (pal >= 4) { rond(x, 0, 2, 5, rouge); for (let k = 0; k < 8; k++) { const a = k * .785; x.strokeStyle = rouge; x.lineWidth = 1.4; x.beginPath(); x.moveTo(Math.cos(a) * 6.5, 2 + Math.sin(a) * 6.5); x.lineTo(Math.cos(a) * 9, 2 + Math.sin(a) * 9); x.stroke(); } }
      else for (let k = 0; k < 4; k++) { x.fillStyle = k < pal ? or : rouge; x.fillRect(-13 + k * 7.6, -8, 3.6, 24); }
      x.restore(); x.strokeStyle = "#8A6A3A"; x.lineWidth = 1.2; x.stroke();
      x.strokeStyle = "#4A3420"; x.lineWidth = 2.2; x.beginPath(); x.moveTo(-17, -7); x.lineTo(17, -7); x.stroke(); }
    else { rr(x, -15, -9, 30, 5, 2.5); x.fillStyle = pal >= 4 ? or : "#E9DDC4"; x.fill(); x.strokeStyle = "#8A6A3A"; x.lineWidth = 1; x.stroke();
      x.strokeStyle = "#4A3420"; x.lineWidth = 1.6; [-8, 0, 8].forEach(a => { x.beginPath(); x.moveTo(a, -9.5); x.lineTo(a, -3.5); x.stroke(); }); }
  }); }
  /** l'épave (des planches liées) : la toucher répare la coque */
  function plancheImg(J) { return toile(48, 40, J.k, x => {
    x.translate(24, 22); rond(x, 0, 0, 17, "rgba(255,240,170,.28)", "rgba(255,226,120,.85)", 1.6);
    x.save(); x.rotate(-.25); [-6, 0, 6].forEach((y, i) => { rr(x, -13 + i * 2, y - 2.6, 26, 5.2, 2); x.fillStyle = ["#A8743E", "#8E5F30", "#B98048"][i]; x.fill(); x.strokeStyle = "#5A3A1A"; x.lineWidth = 1; x.stroke(); });
    x.strokeStyle = "#E8D7A8"; x.lineWidth = 1.6; [-6, 6].forEach(a => { x.beginPath(); x.moveTo(a, -10); x.lineTo(a, 10); x.stroke(); }); x.restore();
  }); }
  /** une Sirène sur son rocher (corps d'oiseau, visage de femme, comme sur les vases) */
  function sireneImg(J) { return toile(80, 80, J.k, x => {
    x.translate(40, 44);
    x.fillStyle = "#3A2A1E"; x.beginPath(); x.moveTo(-8, 2); x.quadraticCurveTo(-24, -14, -30, 4); x.quadraticCurveTo(-18, 0, -8, 10); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(8, 2); x.quadraticCurveTo(24, -14, 30, 4); x.quadraticCurveTo(18, 0, 8, 10); x.closePath(); x.fill();
    ovale(x, 0, 6, 10, 13, 0, "#C77A3A", "#3A2A1E", 1.5);
    x.strokeStyle = "#3A2A1E"; x.lineWidth = 1; for (let k = 0; k < 3; k++) { x.beginPath(); x.arc(0, 2 + k * 5, 6, .3, 2.8); x.stroke(); }
    rond(x, 0, -12, 8, "#F2C9A0", "#3A2A1E", 1.2); x.fillStyle = "#2A1A10"; x.beginPath(); x.arc(0, -13, 8.6, 3.3, 6.1); x.lineTo(8, -6); x.lineTo(5, -10); x.lineTo(-5, -10); x.lineTo(-8, -6); x.closePath(); x.fill();
    rond(x, -2.6, -11.5, 1, "#2A1A10"); rond(x, 2.6, -11.5, 1, "#2A1A10"); ovale(x, 0, -7.6, 1.8, 1.3, 0, "#C8475A");
  }); }

  /* ---------- les sons : synthétisés, discrets ---------- */
  function sonMer() {
    let ac = null; try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ac = new AC(); } catch (e) { return null; }
    let bruit = null; try { bruit = ac.createBuffer(1, ac.sampleRate * .8, ac.sampleRate); const d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch (e) { bruit = null; }
    const note = (f1, f2, d, type, vol, t0) => { try { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + (t0 || 0); o.type = type || "sine"; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + d);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .05, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d + .05); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .08); } catch (e) { /* muet */ } };
    const souffle = (d, f, q, vol, t0) => { if (!bruit) return; try { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + (t0 || 0); s.buffer = bruit; s.loop = true; b.type = "bandpass"; b.frequency.value = f; b.Q.value = q;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .06); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b); b.connect(g); g.connect(ac.destination); s.start(t); s.stop(t + d + .05); } catch (e) { /* muet */ } };
    return {
      hisse() { souffle(.22, 900, 1.2, .03); },
      amene() { souffle(.18, 500, 1.2, .025); },
      ile() { note(784, 784, .12, "triangle", .05); note(1175, 1175, .22, "triangle", .045, .1); },
      nouveau() { note(392, 392, .18, "sawtooth", .03); note(523, 523, .3, "sawtooth", .03, .16); },
      choc() { note(140, 60, .3, "triangle", .09); souffle(.35, 300, .7, .06); },
      plouf() { souffle(.4, 700, .9, .05); note(300, 120, .2, "sine", .03); },
      tir() { note(180, 90, .45, "sine", .05); },
      vent() { souffle(1.2, 1400, .5, .035); },
      tonnerre() { souffle(1.1, 160, .6, .09); },
      planche() { [523, 659, 784].forEach((f, i) => note(f, f, .12, "triangle", .05, i * .08)); },
      ithaque() { [523, 659, 784, 1047].forEach((f, i) => note(f, f, .22, "triangle", .06, i * .13)); },
      pause() { try { ac.suspend(); } catch (e) { } }, reprise() { try { ac.resume(); } catch (e) { } },
      fin() { try { ac.close(); } catch (e) { } }
    };
  }

  /* ---------- le jeu à l'écran ---------- */
  let JEU = null;
  function ouvrirTraversee() {
    if (JEU) return;
    styleTR();
    const o = document.createElement("div"); o.className = "tr-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "La traversée");
    o.innerHTML = '<canvas class="tr-cv" aria-hidden="true"></canvas>' +
      '<div class="tr-hud"><span class="tr-p" aria-live="polite">🏝️ 0</span><span class="tr-ile">→ Ismaros</span><span class="tr-v" aria-label="Vies">❤️❤️❤️</span><button type="button" class="tr-x" aria-label="Fermer">✕</button></div>' +
      '<div class="tr-l2" aria-hidden="true"><span class="tr-prog"><i></i></span></div>' +
      '<div class="tr-msg" aria-live="polite"></div><div class="tr-intro"></div><div class="tr-tourne" role="status">📱 Tourne ton téléphone en hauteur</div>';
    document.body.appendChild(o); document.body.classList.add("tr-ouvert");
    const cv = o.querySelector("canvas"), g = cv.getContext("2d", { alpha: false });
    const J = JEU = { o, cv, g, S: null, raf: 0, dernier: 0, acc: 0, W: 1, H: 1, dpr: 1, s: 1, k: 1, ox: 0, oy: 0, etat: "intro", pause: false, msgT: 0, flash: 0, secousse: 0,
      parts: new Array(70), qual: 1, qn: 0, qs: 0, son: window.TR_SON_OFF || lire("versus.son") === "0" ? null : sonMer(), palier: PALIER(),
      lut: {}, gestes: [], envoye: false, cout: 0, flots: [], vu: {}, derGeste: 0, doigt: false, doigtX: 180, touche: false, ptr: null, depart: 1, sillage: [], yPrec: 0 };
    for (let i = 0; i < J.parts.length; i++) J.parts[i] = { x: 0, y: 0, vx: 0, vy: 0, v: 0, c: "#fff", r: 1 };
    try { J.reduit = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("reduit"); } catch (e) { J.reduit = false; }
    const taille = () => { const r = o.getBoundingClientRect(), memes = r.width === J.W && r.height === J.H; J.dpr = Math.min(1.5, window.devicePixelRatio || 1) * J.qual; J.W = r.width; J.H = r.height; cv.width = Math.round(J.W * J.dpr); cv.height = Math.round(J.H * J.dpr);
      const haut = 92, s = Math.min(J.W / 360, (J.H - haut - 6) / 640); J.ox = (J.W - 360 * s) / 2; J.oy = J.H - 6 - 640 * s; if (Math.abs(s - J.s) > .001 || !memes) J.lut = {}; J.s = s; J.k = Math.min(2.25, Math.min(1.5, window.devicePixelRatio || 1) * s);
      const m = o.querySelector(".tr-msg"); if (m) { m.style.top = Math.round(Math.max(70, J.oy + 36 * s)) + "px"; m.style.maxWidth = Math.round(352 * s) + "px"; } };
    taille(); J.taille = taille; addEventListener("resize", taille);
    const pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left - J.ox) / J.s, y: (e.clientY - r.top - J.oy) / J.s }; };
    J.bas = e => { if (e.target.closest("button, .tr-intro, .tr-msg.fin, details, label")) return; if (J.etat !== "jeu") return; e.preventDefault();
      if (J.attendDoigt) { repartir(J); return; }
      J.ptr = e.pointerId; J.doigt = true; J.touche = true; J.doigtX = clamp(pos(e).x, 0, 360); try { cv.setPointerCapture && o.setPointerCapture(e.pointerId); } catch (x) { /* rien */ } };
    J.bouge = e => { if (!J.doigt || (J.ptr !== null && e.pointerId !== J.ptr)) return; J.doigtX = clamp(pos(e).x, 0, 360); };
    J.haut = e => { if (J.ptr !== null && e.pointerId !== J.ptr) return; J.doigt = false; J.ptr = null; };
    o.addEventListener("pointerdown", J.bas); o.addEventListener("pointermove", J.bouge); o.addEventListener("pointerup", J.haut); o.addEventListener("pointercancel", J.haut); o.addEventListener("lostpointercapture", J.haut);
    J.clavier = e => { if (e.key === "Escape") { fermerTraversee(); return; } if (J.etat !== "jeu") return;
      const S = J.S, bx = S ? S.x / M.U : 180;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); J.doigt = true; J.touche = true; J.doigtX = clamp((J.clefX === undefined ? bx : J.clefX) + (e.key === "ArrowLeft" ? -36 : 36), 0, 360); J.clefX = J.doigtX; }
      else if (e.key === " " || e.key === "ArrowUp") { e.preventDefault(); J.doigt = true; J.touche = true; if (J.clefX === undefined) J.doigtX = bx; }
      else if (e.key === "ArrowDown") { e.preventDefault(); J.doigt = false; J.clefX = undefined; } };
    document.addEventListener("keydown", J.clavier);
    J.visib = () => { if (document.visibilityState === "hidden") { if (J.etat === "jeu") pauseTr(J); if (J.son) J.son.pause(); } else if (J.son) J.son.reprise(); }; document.addEventListener("visibilitychange", J.visib);
    o.querySelector(".tr-x").addEventListener("click", () => fermerTraversee());
    intro();
    J.raf = requestAnimationFrame(boucle);
  }
  /** l'endroit touché (en pixels du terrain) → le geste : la galère vise la verticale du doigt (5 px près) ; le doigt posé hisse la voile */
  function cible(p) { return gX(clamp(p.x, 0, 360)); }
  function intro() {
    const J = JEU, C = (window.MJ && MJ.courant && MJ.courant.type === "traversee" && MJ.courant) || window.__TR_C || null, K = (C && C.contenu) || {}, ap = !!window.__TR_SANS_ENVOI;
    const rec = +lire(CLE_RECORD) || 0, el = J.o.querySelector(".tr-intro"), pal = PALIER();
    const PAL_TXT = ["", "La flotte a passé les Sirènes : une bande dorée orne ta voile.", "La flotte a échappé au Cyclope : deux bandes dorées sur ta voile.", "La flotte a franchi Charybde : trois bandes dorées sur ta voile.", "Ithaque est en vue : ta voile est toute d'or. Bravo à tous ! La mer reste ouverte pour l'honneur."];
    el.innerHTML = '<div class="tr-carte"><b class="tr-titre">' + esc2((K.ico || "⛵") + " " + (K.titre || "La traversée")) + "</b>" + (K.accroche ? "<p>" + esc2(K.accroche) + "</p>" : "") +
      '<p class="tr-geste">👆 Doigt posé sous la galère : la voile se hisse et la galère suit ton doigt. Doigt levé : elle ralentit.</p>' +
      '<p class="tr-base ordi-clavier">⌨️ Au clavier : <kbd>←</kbd> <kbd>→</kbd> déplacent la galère, <kbd>Espace</kbd> hisse la voile, <kbd>↓</kbd> l\'abaisse</p>' +   // ⌨️ (10/12/2026) seulement en version ordinateur
      '<p class="tr-base">❤️ 3 vies : évite les écueils et les côtes. 🏝️ Passe le plus d\'îles possible.</p>' +
      '<p class="tr-base">Une nouveauté à chaque étape : ⛈️ la tempête qui te suit, 🌀 Charybde, 🎶 les Sirènes, 💨 Éole, 👁️ le Cyclope… Après Ithaque (20e île), la mer s\'emballe.</p>' +
      '<p class="tr-base">🎲 Chaque partie est différente : la mer est tirée au hasard.</p>' +
      (pal ? '<p class="tr-pal">⛵ ' + PAL_TXT[pal] + "</p>" : "") +
      (K.regle && K.regle.length ? '<details class="tr-plus"><summary>La règle complète</summary><ul>' + K.regle.map(l => "<li>" + esc2(l) + "</li>").join("") + "</ul></details>" : "") +
      (ap ? '<div class="tr-essais"><small>🧪 Aperçu, partir de :</small>' + [[1, "l'île 1"], [5, "5 · Sirènes"], [9, "9 · Cyclope"], [12, "12 · détroit"], [20, "20 · Ithaque"], [25, "25"], [30, "30"]].map(([n, t]) => '<label><input type="radio" name="tr-dep" value="' + n + '"' + (J.depart === n ? " checked" : "") + "> " + t + "</label>").join("") + "</div>" : "") +
      "<small>" + (rec ? "🏆 Ton record du mois : " + iles(rec) : "Première traversée du mois") + (ap ? " · aperçu : rien n'est envoyé" : "") + "</small>" +
      '<button type="button" class="tr-go">⛵ Prendre la mer</button></div>';
    el.classList.add("on"); J.etat = "intro";
    el.querySelectorAll("input[name=tr-dep]").forEach(r => r.addEventListener("change", () => { J.depart = +r.value || 1; }));
    if (window.incAccueil) incAccueil(el.querySelector(".tr-carte") || el, 202709);   // 🌀 la 4e semaine : une faille s'est ouverte (js/42-incursions.js)
    el.querySelector(".tr-go").addEventListener("click", () => { el.classList.remove("on"); demarrer(); });
  }
  function moisCourant() { const d = new Date(); return d.getFullYear() * 100 + d.getMonth() + 1; }
  function demarrer() {
    const J = JEU; J.palier = PALIER();
    // la graine : celle du serveur (le jeton de départ) ; dans l'aperçu, une graine d'ici (la partie ne part nulle part)
    J.S = M.nouvelle({ graine: window.__TR_SANS_ENVOI ? "apercu" + Date.now() + Math.random() : null });
    J.etat = "jeu"; J.acc = 0; J.dernier = 0; J.gR = J.gJ = 0; J.pause = false; J.attendDoigt = false; J.o.classList.remove("en-pause");
    J.moisDepart = moisCourant(); J.S.mois = J.moisDepart; J.envoye = false; J.gestes = []; J.test = false; J.vu = {}; J.flash = 0; J.secousse = 0; J.vague = 0; J.flots = [];
    J.derGeste = 0; J.dernierG = M.G_LEVE; J.msgFile = []; J.doigt = false; J.touche = false; J.clefX = undefined; J.sillage = []; J.yPrec = 0; J.alerte = false; J.eclair = 0;
    for (const p of J.parts) p.v = 0;
    if (window.__TR_SANS_ENVOI && J.depart > 1) aller(J, J.depart - 1);   // 🧪 aperçu : partir plus loin (la partie est « de test »)
    maj(true);
    message("👆 Pose le doigt sous la galère<small>elle suit ton doigt ; lève-le pour ralentir</small>", 4);
    if (!window.__TR_SANS_ENVOI) { const S = J.S;   // le jeton de départ : le serveur note SON heure, et il sert de graine à la mer de cette partie
      S.depart = (async () => { try { const r = typeof posterAdmin === "function" ? await posterAdmin({ action: "traversee", op: "debut" }, 15000) : null; return r && r.ok && r.jeton ? { ok: true, jeton: r.jeton } : { ok: false, message: r && r.erreur !== "reseau" && r.message || "" }; } catch (e) { return { ok: false, message: "" }; } })();
      S.depart.then(d => { if (JEU !== J || J.S !== S) return; if (d.ok) { if (S.g === null) { S.g = M.semer(d.jeton); S.jeton = d.jeton; } else S.tard = true; }
        if ((!d.ok || S.tard) && J.etat === "jeu" && !J.test) message("⚠️ " + (d.message ? esc2(d.message) + " Cette partie se joue, mais elle ne comptera pas." : S.tard ? "Le départ est arrivé trop tard : cette partie se joue, mais elle ne comptera pas." : "Le départ n'a pas pu être noté (pas de réseau ?) : cette partie se joue, mais elle ne comptera pas."), 4); }); }
  }
  /** saute jusqu'à l'île n (pilote « exact », partie marquée « de test » : jamais envoyée) */
  function aller(J, n, sec) {
    const S = J.S; if (!S) return; J.test = true; if (S.g === null) S.g = M.semer("test"); const p = pilote("exact", 3);
    while ((sec ? S.t < sec * 60 : S.iles < n) && !S.fin) { const g = p(S); M.pas(S, g); S.ev.length = 0; }
    S.vies = VIES; S.inv = S.t + 60; J.flots = []; for (const q of J.parts) q.v = 0; J.msgFile = []; message("", 0); J.dernier = 0; J.acc = 0; J.yPrec = S.y; J.sillage = []; J.touche = true; maj(true);
  }
  function codeGestes(J) { return M.coderGestes(J.gestes.concat([[J.S.t, M.G_FIN]])); }
  function fermerTraversee() {
    const J = JEU; if (!J) { window.__TR_SANS_ENVOI = false; return; }
    if (J.etat === "jeu" && J.S && J.S.t > 60 && !J.S.fin && !J.envoye && !J.test) {   // partie arrêtée en cours : elle compte telle quelle (record local et serveur)
      const S = J.S, n = S.iles, ancien = +lire(CLE_RECORD) || 0; if (n > ancien && !window.__TR_SANS_ENVOI) ecrire(CLE_RECORD, String(n));
      try { if (typeof toast === "function" && !window.__TR_SANS_ENVOI) toast("🏁 Partie arrêtée : tes " + iles(n) + " compte" + (n > 1 ? "nt" : "")); } catch (e) { /* hors appli */ }
      envoyer(S, codeGestes(J)); }
    window.__TR_SANS_ENVOI = false; cancelAnimationFrame(J.raf);
    removeEventListener("resize", J.taille); document.removeEventListener("keydown", J.clavier); document.removeEventListener("visibilitychange", J.visib);
    if (J.son) J.son.fin(); J.o.remove(); document.body.classList.remove("tr-ouvert"); JEU = null;
  }
  /** une bulle (en haut, loin devant la galère) ; les bulles importantes (une nouveauté) passent l'une après l'autre */
  function message(html, duree, fin) { const J = JEU; if (!J) return; J.msgHtml = html; J.msgNouv = false; const m = J.o.querySelector(".tr-msg"); m.className = "tr-msg" + (html ? " on" : "") + (fin ? " fin" : ""); m.innerHTML = "<span>" + html + "</span>"; J.msgT = duree || 1.4; J.msgFin = !!fin; }
  function astuce(html, duree) { const J = JEU; if (J && J.msgImp && J.msgT > 0 && J.msgT < 90) return; message(html, duree); J.msgImp = false; }
  function annoncer(J, html, d) { if (J.msgT > 0 && J.msgT < 90 && J.msgImp) J.msgFile.push([html, d]); else { message(html, d); J.msgImp = true; J.msgNouv = true; } }
  function boucle(now) {
    const J = JEU; if (!J) return; const t0 = performance.now();
    if (!J.dernier) J.grace = 6; else if (J.grace > 0) J.grace--;
    const brut = J.dernier ? (now - J.dernier) / 1000 : 1 / 60, dt = Math.min(IMG_MAX, brut); J.dernier = now;
    if (J.msgT > 0 && J.msgT < 90 && (J.msgT -= dt) <= 0) { J.msgImp = false; const f = J.msgFile && J.msgFile.shift(); if (f) { message(f[0], f[1]); J.msgImp = true; J.msgNouv = true; } else J.o.querySelector(".tr-msg").classList.remove("on"); }
    const tourne = J.tourneQ || (J.tourneQ = (() => { try { return matchMedia("(orientation: landscape) and (pointer: coarse) and (max-height: 560px)"); } catch (e) { return { matches: false }; } })());
    if (J.etat === "jeu" && !J.pause && !tourne.matches && brut > IMG_MAX && !(J.grace > 0)) pauseTr(J);
    else if (J.etat === "jeu" && !J.pause && !tourne.matches) {
      J.acc += dt; let n = 0; const S = J.S;
      while (J.acc >= PAS && n < PAS_IMG) {
        let g = -1;
        if (J.auto) g = J.auto(S);
        else { const voulu = J.doigt ? gX(J.doigtX) : M.G_LEVE;   // le doigt : la voile et le cap ; au plus un changement de cap tous les 2 pas (la voile, tout de suite)
          if (voulu !== J.dernierG && (voulu === M.G_LEVE || J.dernierG === M.G_LEVE || S.t + 1 - J.derGeste >= 2)) g = voulu; }
        if (g >= 0) { J.gestes.push([S.t + 1, g]); J.derGeste = S.t + 1; J.dernierG = g; }
        M.pas(S, g); J.acc -= PAS; n++; lireEv(J, S);
        if (S.fin) { finir(); break; } }
      if (J.etat === "jeu" && !J.sansGarde && tropLent(J, brut, n * PAS)) pauseTr(J, LENT_MSG);
      maj();
      J.qn++; J.qs += dt; if (J.qn >= 60) { if (J.qs / J.qn > 1 / 40 && J.qual > .56) { J.qual = Math.max(.55, J.qual - .15); J.taille(); } J.qn = 0; J.qs = 0; }
    }
    particules(J, dt); if (J.flash > 0) J.flash -= dt * 2.5; if (J.secousse > 0) J.secousse -= dt * 3; if (J.eclair > 0) J.eclair -= dt; if (J.vague > 0) J.vague -= dt / 1.4;
    dessiner(J, now / 1000, dt);
    if (J.etat === "jeu" && !J.pause) prechauffer(J);
    const c = performance.now() - t0; J.cout = J.cout ? J.cout * .95 + c * .05 : c;
    J.raf = requestAnimationFrame(boucle);
  }
  function tropLent(J, reel, jeu) { J.gR = (J.gR || 0) + reel; J.gJ = (J.gJ || 0) + jeu; if (J.gR < 3) return false; const lent = J.gJ < .85 * J.gR; J.gR = J.gJ = 0; return lent; }
  function pauseTr(J, pourquoi) {
    J.pause = true; J.attendDoigt = false; J.doigt = false; J.o.classList.add("en-pause");
    message("⏸ " + (pourquoi || "En pause") + '<small><button type="button" class="tr-rep">▶ Reprendre</button></small>', 999, true);
    const b = J.o.querySelector(".tr-rep"); if (b) b.addEventListener("click", () => { J.o.classList.remove("en-pause"); J.attendDoigt = true; message("👆 Pose le doigt pour repartir", 999); });
  }
  function repartir(J) { if (!J.attendDoigt) return; J.attendDoigt = false; J.pause = false; J.dernier = 0; J.acc = 0; J.gR = J.gJ = 0; message("", 0); }
  function vibrer(p) { try { if (window.SONS && SONS.vibrer) SONS.vibrer(p); else if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* sans vibreur */ } }
  /** des éclats d'écume ou de bois (en pixels du terrain ; ils descendent avec la mer) */
  function eclats(J, x, y, c, n, v) { if (J.reduit) n = Math.min(n, 4); for (let i = 0; i < n; i++) { const p = J.parts.find(q => q.v <= 0) || J.parts[i % J.parts.length], a = Math.random() * 6.283, sp = (v || 120) * (.3 + Math.random());
    p.x = x; p.y = y; p.vx = Math.cos(a) * sp; p.vy = Math.sin(a) * sp; p.v = .5 + Math.random() * .4; p.c = c; p.r = 1.2 + Math.random() * 2; } }
  function particules(J, dt) { for (let i = 0; i < J.parts.length; i++) { const p = J.parts[i]; if (p.v <= 0) continue; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .94; p.vy *= .94; p.v -= dt * 1.4; } }
  /** un texte qui monte (« +1 🏝️ », « +1 ❤️ ») */
  function flot(J, txt, x, y, c, gros) { J.flots.push({ txt, x, y, c, v: 0, gros: !!gros }); if (J.flots.length > 6) J.flots.shift(); }
  const ty = (J, S, wy) => BATY - (wy - S.y) / M.U;
  function lireEv(J, S) {
    const E = S.ev; let ile = 0, nouv = false;
    for (let i = 0; i < E.length; i++) {
      const a = E[i].split(":"), k = a[0];
      if (k === "pose") { if (J.son) J.son.hisse(); }
      else if (k === "leve") { if (J.son) J.son.amene(); }
      else if (k === "ile") { ile = +a[1]; if (J.son) J.son.ile(); flot(J, "+1 🏝️", S.x / M.U, BATY - 40, "#FFE27A", true); }
      else if (k === "nouveau") { const L = NOUV[a[1]]; if (L) { nouv = true; if (J.son) J.son.nouveau(); annoncer(J, L[0] + "<small>" + L[1] + "</small>", 3.4);
        if (CAPS[a[1]]) { J.vague = 1; for (let q = 0; q < 3; q++) eclats(J, S.x / M.U, BATY - 10, ["#FFFFFF", "#7CE0FF", "#BFF0FF"][q], 7, 160); } } }
      else if (k === "ithaque") { nouv = true; if (J.son) J.son.ithaque(); annoncer(J, "🏛️ Ithaque ! 🌊 La mer s'emballe !<small>Bravo ! Désormais, plus vite à chaque île et un danger de plus toutes les 5 îles</small>", 3.8); J.vague = 1;
        for (let q = 0; q < 4; q++) eclats(J, S.x / M.U, BATY - 10, ["#FFD84A", "#FFFFFF", "#7CE0FF", "#FF9AB8"][q], 8, 170); }
      else if (k === "vent") { if (J.son) J.son.vent(); }
      else if (k === "tir") { if (J.son) J.son.tir(); }
      else if (k === "plouf") { const x = +a[1], y = ty(J, S, +a[2] * M.U); eclats(J, x, y, "#E8F6FF", 12, 110); if (J.son) J.son.plouf(); if ((J.vu.plouf = (J.vu.plouf || 0) + 1) <= 2) flot(J, "Esquivé !", x, y - 10, "#BFF0FF"); }
      else if (k === "planche") { if (J.son) J.son.planche(); flot(J, "+1 ❤️", S.x / M.U, BATY - 36, "#FF8FA3", true); astuce("🪵 Une épave : la coque est réparée (+1 ❤️)", 1.6); maj(true); }
      else if (k === "choc") { const q = a[1]; if (J.son) { J.son.choc(); if (q === "tempete") J.son.tonnerre(); } vibrer([60, 40, 90]); if (!J.reduit) { J.flash = 1; J.secousse = 1; } if (q === "tempete") J.eclair = .25;
        eclats(J, S.x / M.U, BATY - 8, q === "tourb" ? "#BFE6FF" : "#8A6A44", 14, 140); if (J.msgNouv && J.msgT > .8 && J.msgT < 90) J.msgFile.unshift([J.msgHtml, Math.max(1.8, J.msgT)]);   // (12/12) l'annonce en cours revient juste après
        message((CHOC[q] || "💥 Choc !") + " −1 ❤️" + (S.vies === 1 ? " · dernière vie !" : ""), 1.8); J.msgImp = true; maj(true); }
    }
    E.length = 0;
    if (ile && !nouv) astuce("🏝️ " + ORD(ile) + " île : " + nomIle(ile), 1.3);
    // ⛈️ la tempête approche : un seul avertissement par approche
    if (S.orage) { const gap = (S.y - S.ys) / M.U; if (gap < 110 && !J.alerte) { J.alerte = true; astuce("⛈️ La tempête approche : hisse la voile !", 1.5); } else if (gap > 200) J.alerte = false; }
  }
  let HUD_K = "";
  function maj(force) {
    const J = JEU, S = J.S; if (!S) return;
    const k = S.iles + "|" + S.vies + "|" + Math.floor(S.y / (M.U * 8)); if (k === HUD_K && !force) return; HUD_K = k;
    const q = s => J.o.querySelector(s);
    q(".tr-p").textContent = "🏝️ " + S.iles; q(".tr-v").textContent = "❤️".repeat(Math.max(0, S.vies)) + "🤍".repeat(Math.max(0, VIES - Math.max(0, S.vies)));
    q(".tr-ile").textContent = "→ " + nomIle(S.iles + 1);
    const a = S.iles ? M.ileY(S.iles) : 0, b = M.ileY(S.iles + 1); q(".tr-prog i").style.transform = "scaleX(" + clamp((S.y - a) / (b - a), 0, 1).toFixed(3) + ")";
  }
  function finir() {
    const J = JEU, S = J.S; J.etat = "fin"; J.doigt = false;
    const n = S.iles, ancien = +lire(CLE_RECORD) || 0, apercu = !!window.__TR_SANS_ENVOI, record = n > ancien; if (record && !J.test && !apercu) ecrire(CLE_RECORD, String(n));
    message('<span class="tr-k">' + (S.fin ? "⛵ Naufrage" : "🏁 Partie arrêtée") + '</span><b class="tr-n">🏝️ ' + n + "</b><span>" + (n > 1 ? "îles passées" : "île passée") + " · ⏱ " + duree(S.t * PAS) + (n ? " · la dernière : " + esc2(nomIle(n)) : "") + "</span>" +
      "<span>💥 " + S.chocs + " choc" + (S.chocs > 1 ? "s" : "") + (S.esquives ? " · 👁️ " + S.esquives + " rocher" + (S.esquives > 1 ? "s" : "") + " du Cyclope esquivé" + (S.esquives > 1 ? "s" : "") : "") + (S.planches ? " · 🪵 " + S.planches + " épave" + (S.planches > 1 ? "s" : "") : "") + (n >= M.ITHAQUE ? " · 🏛️ Ithaque atteinte" : "") + "</span>" +
      "<span>" + (J.test ? "🧪 Partie de test (aperçu)" : record ? (ancien ? "🏆 Nouveau record ! (avant : " + iles(ancien) + ")" : "🏁 Ta première traversée") : "Record du mois : " + iles(ancien)) + "</span>" +
      (apercu || J.test || typeof htmlProchainMJ !== "function" ? "" : htmlProchainMJ("traversee", n, ancien)) +   // 🎯 prochain palier (Théo, 12/12/2026 ; js/9-minijeux.js)
      '<small class="tr-env">' + (apercu ? "Aperçu : cette partie n'est envoyée nulle part." : "⏳ Envoi de ta partie…") + "</small>" +
      '<span class="tr-bts"><button type="button" class="tr-rejouer">↻ Rejouer</button><button type="button" class="tr-fermer">Fermer</button></span>' +
      (typeof sigLien === "function" && !apercu ? sigLien("grand · traversee", "⛵ La traversée (grand jeu)") : ""), 999, true);   // 🐞 10/12 (Théo) : « Un souci ? », discret, sous le résultat (js/signaler.js), jamais en aperçu admin
    J.msgFile = [];
    J.o.querySelector(".tr-rejouer").addEventListener("click", () => { message("", 0); demarrer(); });
    J.o.querySelector(".tr-fermer").addEventListener("click", () => fermerTraversee());
    if (!J.test) envoyer(S, codeGestes(J));
  }
  async function envoyer(S, gestes) {
    const J = JEU; if (J) J.envoye = true;
    if (window.__TR_SANS_ENVOI || S.t < 60) return;   // aperçu admin : la partie ne part jamais au serveur
    const el = () => JEU && JEU.S === S ? document.querySelector(".tr-msg.fin .tr-env") : null;
    const dire = txt => { const e0 = el(); if (e0) e0.textContent = txt; else if (JEU && JEU.etat === "jeu") { message("Partie précédente : " + esc2(txt), 3.5); JEU.msgImp = true; } else { try { if (typeof toast === "function") toast("Partie précédente : " + txt); } catch (x) { /* hors appli */ } } };
    const d = S.depart ? await S.depart : null;
    if (!d || !d.ok) { dire("⚠️ " + (d && d.message ? d.message + " Elle ne compte pas." : "Le départ de cette partie n'a pas été noté (pas de réseau) : elle ne compte pas. Rejoue avec du réseau.")); return; }
    if (S.tard || S.jeton !== d.jeton) { dire("⚠️ Le départ est arrivé trop tard : cette partie ne compte pas. Rejoue."); return; }
    let r = null;
    try { r = typeof posterAdmin === "function" ? await posterAdmin({ action: "traversee", op: "partie", points: S.iles, mois: S.mois || MOIS_K, jeton: d.jeton, gestes, app: typeof appareilJeu === "function" ? appareilJeu() : "" }, 25000) : null; } catch (e) { r = null; }
    if (r && r.ok) {
      dire("✅ " + (r.message || "Partie enregistrée.") + (typeof r.total === "number" && Array.isArray(r.paliers) ? " · ensemble : " + r.total + " / " + r.paliers[r.paliers.length - 1] + " îles" : "") + (r.manque ? " · " + r.manque : "") + (r.mesEssais > 0 ? " · ✋ " + (typeof texteEssais === "function" ? texteEssais(r.mesEssais) : r.mesEssais + " essais") + " ce mois-ci" : ""));
      try { if (typeof chargerMJ === "function") chargerMJ(true); } catch (x) { /* plus tard */ } }
    else dire("⚠️ " + (r && r.erreur === "reseau" ? "Pas de réseau : cette partie n'est pas partie. Rejoue quand le réseau revient." : (r && r.message) || "Le serveur n'a pas reçu cette partie : rejoue."));
  }

  /* ---------- les images gardées (préparées d'avance, une par image affichée, pour ne jamais tout dessiner d'un coup) ---------- */
  const IMGS = { tourb: tourbImg, orage: orageImg, eole: eoleImg, cyc0: J => cyclopeImg(J, false), cyc1: J => cyclopeImg(J, true), planche: plancheImg, sirene: sireneImg };
  function img(J, cle) { return J.lut[cle] || (J.lut[cle] = IMGS[cle](J)); }
  /** la mer : dessinée à la définition exacte de l'écran et recopiée pixel pour pixel (sans lissage : c'est l'image la plus grande, la lisser coûtait le plus cher sur un téléphone lent) */
  function imgMer(J) { const k = Math.round(J.dpr * J.s * 1000) / 1000, c = "mer@" + k; if (J.lut[c]) return J.lut[c];
    for (const q of Object.keys(J.lut)) if (q.indexOf("mer@") === 0) delete J.lut[q]; return (J.lut[c] = merImg(J, k)); }
  function imgIle(J, v) { const c = "ile" + v; return J.lut[c] || (J.lut[c] = ileImg(J, v)); }
  function imgRoc(J, r, v) { const c = "roc" + r + "_" + v; return J.lut[c] || (J.lut[c] = rocImg(J, r, v)); }
  function imgBateau(J, haute, pal) { const c = "b" + (haute ? 1 : 0) + pal; return J.lut[c] || (J.lut[c] = bateauImg(J, haute, pal)); }
  /** l'écume des sirènes : un voile rose, plus fort du côté de leur rocher */
  function degradeSir(J, g, cote) { const c = "gs" + cote; if (J[c]) return J[c]; const d = g.createLinearGradient(0, 0, 360, 0), a = "rgba(255,110,180,.30)", b = "rgba(255,110,180,.03)"; d.addColorStop(0, cote > 0 ? b : a); d.addColorStop(1, cote > 0 ? a : b); return (J[c] = d); }
  function prechauffer(J) {
    for (const c of Object.keys(IMGS)) if (!J.lut[c]) { img(J, c); return; }
    for (const h of [1, 0]) if (!J.lut["b" + h + J.palier]) { imgBateau(J, h, J.palier); return; }
    for (const v of [0, 1, 2, 9]) if (!J.lut["ile" + v]) { imgIle(J, v); return; }
    for (let r = 12; r <= 32; r += 2) for (let v = 0; v < 3; v++) if (!J.lut["roc" + r + "_" + v]) { imgRoc(J, r, v); return; }
  }

  /* ---------- le dessin d'une image ---------- */
  function dessiner(J, ts, dt) {
    const g = J.g, S = J.S, dpr = J.dpr, s = J.s, R = J.reduit;
    const sh = J.secousse > 0 && !R ? J.secousse * 5 : 0;
    g.setTransform(dpr * s, 0, 0, dpr * s, dpr * (J.ox + (sh ? (Math.random() - .5) * sh : 0)), dpr * (J.oy + (sh ? (Math.random() - .5) * sh : 0)));
    const xMin = -J.ox / s - 2, xMax = (J.W - J.ox) / s + 2, yMin = -J.oy / s - 2, yMax = (J.H - J.oy) / s + 2;
    const wy = S ? S.y / M.U : 0, base = BATY + wy, T = imgMer(J);
    // la mer (le carreau qui se répète, il descend quand la galère avance)
    for (let k = Math.floor((base - yMax) / 240); ; k++) { const y = base - (k + 1) * 240; if (y + 240 < yMin) break; if (y > yMax) continue;
      g.imageSmoothingEnabled = false; for (let x = Math.floor(xMin / 360) * 360; x < xMax; x += 360) g.drawImage(T, x, y, 361, 241); g.imageSmoothingEnabled = true; }
    if (!S) return;
    const scroll = J.yPrec ? wy - J.yPrec / M.U : 0; J.yPrec = S.y;
    if (scroll) { for (const p of J.parts) if (p.v > 0) p.y += scroll; for (const p of J.sillage) p.y += scroll; }
    const Y = w => base - w / M.U, vis = (w, r) => { const y = Y(w); return y + r > yMin && y - r < yMax; };
    // le voile rose des Sirènes là où leur chant tire vraiment (jusqu'à l'île suivante), et les chevrons qui montrent vers où
    for (let n = Math.max(1, S.iles - 1); n <= S.iles + 2; n++) { const P = S.plans[n], z = P && P.sir; if (!z) continue; const ya = Y(Math.min(z.y1, M.ileY(n + 1) - 1)), yb = Y(z.y0); if (yb < yMin || ya > yMax) continue;
      g.fillStyle = degradeSir(J, g, z.cote); g.fillRect(xMin, ya + 16, xMax - xMin, Math.max(0, yb - ya - 32));   // (un dégradé gardé, plutôt qu'une image étirée : bien moins cher)
      for (let q = 0; q < 4; q++) { g.globalAlpha = (q + 1) / 5; g.fillRect(xMin, ya + q * 4, xMax - xMin, 4); g.fillRect(xMin, yb - (q + 1) * 4, xMax - xMin, 4); } g.globalAlpha = 1;
      g.strokeStyle = "rgba(255,180,220,.5)"; g.lineWidth = 2.4; g.lineCap = "round"; const dec = R ? 0 : (ts * 26) % 50;
      for (let y = ya + 40; y < yb - 20; y += 96) for (let x = 60; x < 320; x += 100) { const cx = x + z.cote * dec; g.beginPath(); g.moveTo(cx - z.cote * 5, y - 7); g.lineTo(cx + z.cote * 3, y); g.lineTo(cx - z.cote * 5, y + 7); g.stroke(); } }
    const INC = window.incursionDe ? incursionDe(202709) : null;   // 🌀 la 4e semaine (js/42-incursions.js)
    // les îles (le sable = la côte où l'on s'échoue)
    for (const o of S.ob) if (o.k === "ile" && vis(o.y, 160)) { const x = o.x / M.U, y = Y(o.y), v = o.n === M.ITHAQUE ? 9 : o.n % 3;
      g.imageSmoothingEnabled = false; if (o.x > 0) g.drawImage(imgIle(J, v), x - 160, y - 160, 320, 320); else { g.save(); g.translate(x, y); g.scale(-1, 1); g.drawImage(imgIle(J, v), -160, -160, 320, 320); g.restore(); } g.imageSmoothingEnabled = true;
      if (INC && v !== 9) INC.ile(g, J, x, y, o.x > 0 ? 1 : -1, o.n, ts); }   // 🌀 la 4e semaine : le décor de l'incursion sur l'île (js/incursions/, décor seulement)
    // 🌀 les tourbillons (ils tournent ; leur cœur noir fait chavirer)
    for (const o of S.ob) if (o.k === "tourb" && vis(o.y, 100)) { g.save(); g.translate(o.x / M.U, Y(o.y)); if (!R) g.rotate(-ts * 1.6); g.drawImage(img(J, "tourb"), -102, -102, 204, 204); g.restore(); }
    // l'épave (planches liées) et les écueils
    for (const o of S.ob) { if (!vis(o.y, 40)) continue; const x = o.x / M.U, y = Y(o.y);
      if (o.k === "planche") { const b = R ? 0 : Math.sin(ts * 3) * 2; g.drawImage(img(J, "planche"), x - 24, y - 22 + b, 48, 40); g.font = "700 12px system-ui,sans-serif"; g.textAlign = "center"; g.fillText("❤️", x, y - 22 + b); }
      else if (o.k === "roc" || o.k === "sirene") { const r = o.k === "sirene" ? 26 : clamp(Math.round(o.r / M.U / 2) * 2, 12, 32), v = Math.abs((o.x >> 4) + (o.y >> 4)) % 3, c = r + 8;
        g.drawImage(imgRoc(J, r, v), x - c, y - c, c * 2, c * 2);
        if (o.k === "sirene") { g.drawImage(img(J, "sirene"), x - 40, y - 50, 80, 80);
          if (!R) { g.font = "700 15px system-ui,sans-serif"; g.textAlign = "center"; g.fillStyle = "rgba(255,200,230,.9)"; for (let q = 0; q < 3; q++) { const u = (ts * .5 + q / 3) % 1; g.globalAlpha = 1 - u; g.fillText(q % 2 ? "♪" : "♫", x - o.cote * (18 + u * 60), y - 30 - u * 30 + q * 14); } g.globalAlpha = 1; } } } }
    // 👁️ les rochers du Cyclope : leur ombre grandit là où ils tombent (le cercle = la place exacte du choc)
    for (const q of S.tirs) { const u = clamp((S.t - q.t0) / (q.t1 - q.t0), 0, 1), x = q.x / M.U, y = Y(q.y), r = q.r / M.U;
      ovale(g, x, y, r * (.35 + .65 * u), r * (.35 + .65 * u) * .9, 0, "rgba(10,14,30," + (.18 + .4 * u).toFixed(2) + ")");
      g.setLineDash([5, 4]); rond(g, x, y, r, null, "rgba(255,90,70," + (.55 + .4 * u).toFixed(2) + ")", 2); g.setLineDash([]); }
    // le sillage
    if (!R && J.etat === "jeu" && (J.sillage.length === 0 || J.sillage[J.sillage.length - 1].y > BATY + 28)) J.sillage.push({ x: S.x / M.U, y: BATY + 22 }); while (J.sillage.length > 1 && J.sillage[0].y > yMax) J.sillage.shift();
    if (J.sillage.length > 1) { g.strokeStyle = "rgba(235,248,255,.22)"; g.lineWidth = 7; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); J.sillage.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.lineTo(S.x / M.U, BATY + 20); g.stroke(); }
    // la galère (penchée quand elle tourne ; elle clignote 1,5 s après un choc)
    const bx = S.x / M.U, cl = S.t < S.inv && !S.fin && Math.floor(S.t / 6) % 2 === 0;
    g.save(); g.translate(bx, BATY); g.rotate(clamp(S.dx / M.U * .05, -.28, .28)); if (cl) g.globalAlpha = .35; g.drawImage(imgBateau(J, !!S.doigt, J.palier), -40, -50, 80, 90); g.restore(); g.globalAlpha = 1;
    // où va la galère : un petit losange doré à la verticale du doigt
    if (J.doigt && J.etat === "jeu") { const tx = clamp(J.doigtX, 4, 356); g.fillStyle = "rgba(255,216,74,.9)"; g.beginPath(); g.moveTo(tx, BATY + 30); g.lineTo(tx + 6, BATY + 37); g.lineTo(tx, BATY + 44); g.lineTo(tx - 6, BATY + 37); g.closePath(); g.fill(); }
    // les rochers en l'air (au-dessus de tout)
    if (S.iles >= M.K_CYCLO || S.tirs.length) { const avant = S.cyT - S.t, c = S.tirs.length ? S.tirs[S.tirs.length - 1].cote : (S.x < 180 * M.U ? 1 : -1), jeteur = S.tirs.length || (avant >= 0 && avant < 40);
      // le Cyclope : à moitié caché au bord de l'écran, côté opposé à la galère (il n'est là que pour lancer) ; sa main = le départ du rocher
      const cx = c > 0 ? Math.min(360, xMax) - 16 : Math.max(0, xMin) + 16, cy = Math.max(yMin + 150, 66), K = .8, hx = cx - c * 92 * K, hy = cy - 62 * K;
      if (jeteur) { const lance = S.tirs.some(q => S.t - q.t0 < 18) || (avant >= 0 && avant < 16), im = img(J, lance ? "cyc1" : "cyc0");
        g.save(); g.translate(cx, cy); g.scale(c > 0 ? -K : K, K); g.drawImage(im, -56, -100, 170, 190); g.restore(); }
      for (const q of S.tirs) { const u = clamp((S.t - q.t0) / (q.t1 - q.t0), 0, 1), x = hx + (q.x / M.U - hx) * u, y = hy + (Y(q.y) - hy) * u - 110 * 4 * u * (1 - u), r = 9 + 7 * u;
        rond(g, x, y, r, "#6E6258", "#2B211A", 2); rond(g, x - r * .3, y - r * .3, r * .4, "#8C7E70"); } }
    // ⛈️ la tempête qui suit (son bord monte quand elle se rapproche)
    if (S.orage) { const gap = (S.y - S.ys) / M.U, yS = BATY + 22 + Math.max(0, gap - 20) * .5;
      if (yS < yMax) { g.imageSmoothingEnabled = false; g.drawImage(img(J, "orage"), xMin, yS, xMax - xMin, 260); g.imageSmoothingEnabled = true; if (yS + 258 < yMax) { g.fillStyle = "#14121F"; g.fillRect(xMin, yS + 258, xMax - xMin, yMax - yS - 258); } }
      if (!R && gap < 120 && Math.random() < dt * .7) J.eclair = .12;
      if (J.eclair > 0 && !R) { g.strokeStyle = "rgba(235,240,255,.9)"; g.lineWidth = 2.5; g.beginPath(); let x = xMin + Math.random() * (xMax - xMin), y = yS + 30; g.moveTo(x, y); for (let q = 0; q < 5; q++) { x += (Math.random() - .5) * 30; y += 24; g.lineTo(x, y); } g.stroke(); } }
    // 💨 Éole : il apparaît du côté d'où vient le vent, une flèche annonce le coup ; puis les traînées du vent
    if (S.vent) { const d = S.vent.dir, avant = S.t < S.vent.t0, ex = d > 0 ? Math.max(0, xMin) + 14 : Math.min(360, xMax) - 14, ey = BATY - 290;
      g.save(); g.translate(ex, ey); if (d < 0) g.scale(-1, 1); const gonfle = !avant && !R ? 1 + .05 * Math.sin(ts * 14) : 1; g.scale(gonfle * .9, gonfle * .9); g.globalAlpha = .92; g.drawImage(img(J, "eole"), -60, -46, 130, 90); g.restore(); g.globalAlpha = 1;
      const cl2 = avant && !R ? (Math.floor(ts * 6) % 2 ? .95 : .5) : .85, ax = ex + d * 66, ay = ey + 6, L = 62;
      g.globalAlpha = cl2; g.fillStyle = "#FFFFFF"; g.strokeStyle = "#1C4E86"; g.lineWidth = 2.5; g.beginPath();
      g.moveTo(ax, ay - 6); g.lineTo(ax + d * L, ay - 6); g.lineTo(ax + d * L, ay - 15); g.lineTo(ax + d * (L + 26), ay); g.lineTo(ax + d * L, ay + 15); g.lineTo(ax + d * L, ay + 6); g.lineTo(ax, ay + 6); g.closePath(); g.stroke(); g.fill(); g.globalAlpha = 1;
      if (!avant) { g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 2; for (let i = 0; i < (R ? 4 : 9); i++) { const y = 40 + i * 56, Lw = 36 + (i % 3) * 18, x0 = R ? 60 + i * 23 : ((ts * 620 + i * 97) % 560) - 100, x = d > 0 ? x0 : 360 - x0; g.beginPath(); g.moveTo(x, y); g.lineTo(x - d * Lw, y); g.stroke(); } } }
    // l'aide du départ : le doigt à poser sous la galère
    if (J.etat === "jeu" && !J.touche) { const b = R ? 0 : Math.abs(Math.sin(ts * 3.2)) * 10; g.textAlign = "center"; g.font = "34px system-ui,sans-serif"; g.fillText("👆", bx, BATY + 96 - b);
      const ici = document.documentElement.classList.contains("ordi") ? "Garde le clic appuyé ici" : "Pose le doigt ici";   // 💻 (10/12/2026) mot de la souris sur ordinateur
      g.font = "800 15px system-ui,sans-serif"; g.lineWidth = 4; g.strokeStyle = "rgba(10,20,40,.85)"; g.strokeText(ici, bx, BATY + 128); g.fillStyle = "#FFFFFF"; g.fillText(ici, bx, BATY + 128); }
    // les éclats et les textes qui montent
    for (const q of J.parts) { if (q.v <= 0) continue; g.globalAlpha = Math.min(1, q.v * 2); g.fillStyle = q.c; g.fillRect(q.x - q.r, q.y - q.r, 2 * q.r, 2 * q.r); }
    g.globalAlpha = 1; g.textAlign = "center";
    for (let q = J.flots.length - 1; q >= 0; q--) { const f = J.flots[q]; f.v += dt; const u = f.v / 1.1; if (u >= 1) { J.flots.splice(q, 1); continue; }
      g.globalAlpha = 1 - u * u; g.font = "900 " + (f.gros ? 20 : 15) + "px system-ui,sans-serif"; g.lineWidth = 4; g.strokeStyle = "rgba(10,20,40,.85)"; g.strokeText(f.txt, f.x, f.y - u * 40); g.fillStyle = f.c; g.fillText(f.txt, f.x, f.y - u * 40); }
    g.globalAlpha = 1;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    // 🌊 la mer s'emballe (Ithaque, puis toutes les 5 îles) : une déferlante d'écume traverse l'écran de haut en bas (12/12/2026 ; rien si « animations réduites »)
    if (J.vague > 0 && !R) { const a = Math.min(1, J.vague * 2.5), y = (1 - J.vague) * (J.H + 40) - 20;
      g.globalAlpha = a * .2; g.fillStyle = "#FFFFFF"; g.fillRect(0, y - 40, J.W, 40); g.globalAlpha = a * .55; g.fillRect(0, y - 2, J.W, 4);
      g.strokeStyle = "#FFFFFF"; g.lineWidth = 2; g.beginPath(); for (let x = -10; x < J.W + 30; x += 30) { g.moveTo(x + 26, y); g.arc(x + 13, y, 13, 0, Math.PI, true); } g.stroke(); g.globalAlpha = 1; }
    if (J.flash > 0) { g.fillStyle = "rgba(255,60,60," + (Math.max(0, J.flash) * .22).toFixed(3) + ")"; g.fillRect(0, 0, J.W, J.H); }
    if (J.eclair > 0 && !R) { g.fillStyle = "rgba(230,235,255," + (J.eclair * .6).toFixed(3) + ")"; g.fillRect(0, 0, J.W, J.H); }
  }
  function styleTR() {
    if (document.getElementById("tr-style")) return;
    const s = document.createElement("style"); s.id = "tr-style";
    s.textContent = ".tr-ov{position:fixed;inset:0;z-index:9000;background:#1C64A4;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden;color:#FFF8EC;font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
      ".tr-cv{position:absolute;inset:0;width:100%;height:100%;display:block}.tr-ov.en-pause .tr-cv{visibility:hidden}.tr-rep{margin-top:8px;padding:10px 16px;border-radius:12px;border:0;background:#FFD84A;color:#2A1A05;font:800 15px system-ui,sans-serif}" +
      ".tr-hud{position:absolute;top:calc(env(safe-area-inset-top,0px) + 8px);left:10px;right:10px;display:flex;align-items:center;gap:6px;pointer-events:none;font:800 14px/1 system-ui,sans-serif;z-index:3}" +
      ".tr-hud span{background:rgba(10,28,52,.88);border:1px solid #3E6A9A;color:#FFF8EC;padding:7px 9px;border-radius:999px;font-variant-numeric:tabular-nums;white-space:nowrap}.tr-p{color:#FFD84A!important}" +
      ".tr-ile{overflow:hidden;text-overflow:ellipsis;min-width:0;flex:0 1 auto;color:#CFE6FF!important;font-weight:700!important}.tr-v{margin-left:auto}" +
      ".tr-x{pointer-events:auto;width:38px;height:38px;flex:none;border-radius:50%;border:1px solid #3E6A9A;background:rgba(10,28,52,.9);color:#FFF8EC;font-size:15px}" +
      ".tr-l2{position:absolute;top:calc(env(safe-area-inset-top,0px) + 52px);left:14px;right:14px;display:flex;align-items:center;gap:8px;z-index:3;pointer-events:none}" +
      ".tr-prog{flex:1 1 auto;height:5px;border-radius:3px;background:rgba(255,255,255,.22);position:relative;overflow:hidden}.tr-prog i{position:absolute;inset:0;background:#FFD84A;transform-origin:left;transform:scaleX(0)}" +
      ".tr-msg{position:absolute;left:50%;top:90px;transform:translate(-50%,0) scale(.94);opacity:0;transition:opacity .18s,transform .18s;pointer-events:none;z-index:4;text-align:center;width:max-content;max-width:min(94vw,380px);" +
      "font:700 15px/1.3 system-ui,sans-serif;color:#FFF8EC;background:rgba(10,28,52,.94);border:1px solid #4E7AAA;border-radius:14px;padding:8px 12px}" +
      ".tr-msg.on{opacity:1;transform:translate(-50%,0) scale(1)}.tr-msg:not(.on){visibility:hidden}" +
      ".tr-msg.fin{top:50%!important;transform:translate(-50%,-50%)!important;pointer-events:auto;padding:18px 16px;max-height:calc(100% - 80px);overflow-y:auto;width:min(92vw,380px)}.tr-msg.fin>span{display:flex;flex-direction:column;gap:7px;align-items:center}" +
      ".tr-msg small{display:block;font:600 13px/1.35 system-ui,sans-serif;color:#D6E6F8}" +
      ".tr-k{font:700 12px system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#9FD0FF}.tr-n{font:800 50px/1 system-ui,sans-serif;color:#FFD84A}" +
      ".tr-bts{display:flex!important;flex-direction:row!important;gap:10px;margin-top:6px}.tr-bts button,.tr-go{min-width:110px;min-height:44px;padding:12px 16px;border-radius:12px;border:1px solid #4E7AAA;background:#16365C;color:#FFF8EC;font:800 15px system-ui,sans-serif}" +
      ".tr-bts .tr-rejouer,.tr-go{background:#FFD84A;border-color:#C9A410;color:#2A1A05}" +
      ".tr-intro{position:absolute;inset:0;z-index:5;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(8,22,44,.55)}.tr-intro.on{display:flex}" +
      ".tr-carte{display:flex;flex-direction:column;gap:10px;align-items:center;max-width:360px;max-height:100%;overflow-y:auto;background:rgba(12,32,60,.97);border:1px solid #4E7AAA;border-radius:16px;padding:20px 18px;text-align:center}" +
      ".tr-titre{font:800 23px/1.2 system-ui,sans-serif;color:#FFD84A}.tr-carte p{margin:0;color:#E4EEF9;font:500 14px/1.4 system-ui,sans-serif}.tr-carte ul{margin:0;padding:0 0 0 18px;text-align:left;display:grid;gap:6px;font:500 13.5px/1.4 system-ui,sans-serif;color:#E4EEF9}" +
      ".tr-base{font:600 13.5px/1.4 system-ui,sans-serif!important;color:#FFF8EC!important}.tr-pal{font:700 13.5px/1.4 system-ui,sans-serif!important;color:#FFD27A!important}.tr-plus{text-align:left;color:#E4EEF9;font:500 13px/1.4 system-ui,sans-serif}.tr-plus summary{cursor:pointer;font-weight:700;min-height:28px}" +
      ".tr-carte small{color:#CFDDEE;font:600 12.5px/1.35 system-ui,sans-serif}.tr-geste{font:700 14.5px/1.4 system-ui,sans-serif!important;color:#9FE0FF!important}" +
      ".tr-essais{display:flex;flex-wrap:wrap;gap:6px 12px;justify-content:center;align-items:center;font:600 13px system-ui,sans-serif;color:#E4EEF9;border:1px dashed #4E7AAA;border-radius:10px;padding:8px}.tr-essais label{display:flex;gap:6px;align-items:center;min-height:32px}" +
      ".tr-tourne{position:absolute;inset:0;z-index:8;display:none;align-items:center;justify-content:center;text-align:center;padding:20px;background:rgba(8,22,44,.96);font:800 20px/1.3 system-ui,sans-serif;color:#FFF8EC}" +
      "@media (orientation:landscape) and (pointer:coarse) and (max-height:560px){.tr-tourne{display:flex}}" +
      "@media (max-width:374px){.tr-hud{gap:4px;font-size:12.5px}.tr-hud span{padding:6px 6px}}body.tr-ouvert>*:not(.tr-ov){visibility:hidden;content-visibility:hidden}@media (prefers-reduced-motion:reduce){.tr-msg{transition:none}}";
    document.head.appendChild(s);
  }

  window.ouvrirTraversee = ouvrirTraversee; window.fermerTraversee = fermerTraversee;
  // accès de test : seulement sous un navigateur de test (navigator.webdriver) ; jamais chez un joueur
  if (!(typeof navigator !== "undefined" && navigator.webdriver)) return;
  window.__TR = () => JEU;
  window.__TR_MOTEUR = M;
  window.__TR_SIM = (niv, graine, maxS, gr) => simuler(niv, graine, maxS, gr);
  window.__TR_PILOTE = (niv, graine) => { if (JEU) { JEU.auto = niv ? pilote(niv, graine) : null; JEU.sansGarde = !!niv; } };
  window.__TR_NIVEAUX = NIVEAUX;
  /** saute au temps « sec » (pilote « exact », partie marquée « de test » : jamais envoyée) */
  window.__TR_ALLER = sec => { const J = JEU; if (J && J.S) aller(J, 0, sec); };
  window.__TR_ILE = n => { const J = JEU; if (J && J.S) aller(J, n); };
  window.__TR_CIBLE = p => cible(p);
  window.__TR_REDEMARRER = () => { if (JEU && JEU.S) { message("", 0); demarrer(); } };
  window.__TR_GEO = { BATY };
})();
