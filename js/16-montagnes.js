/* Versus · 🪨 les montagnes flottantes (02/12/2026). Chargé à la demande (js/10-avent.js, chargerJeuMontagnes) : pour tout le monde le mois où le serveur
   en fait le mini-jeu, et pour l'administrateur dans l'aperçu des mini-jeux (rien n'est envoyé : window.__MONTAGNES_SANS_ENVOI).
   Canvas 2D seulement, vu de côté : une lune-jungle bioluminescente, la nuit, sous une planète géante ; tout est dessiné ici, par nous.
   Un seul geste : garder le doigt posé (la jauge de saut monte et redescend en va-et-vient), le retirer pour bondir.
   Le jeu lui-même (le « moteur », sans dessin) est la copie EXACTE de celui du serveur (versus/Montagnes.js) : le serveur rejoue chaque partie
   à partir des seuls appuis du doigt et trouve le même score (contrôlé par les tests). Pas de temps fixe ni de score maximum : la difficulté
   monte sans cesse, chaque saut reste faisable au pire moment des mouvements (vérifié à la création de chaque rocher).
   Fluidité : décor et rochers dessinés une fois puis recopiés, définition qui baisse toute seule si l'appareil peine.
   Aucun texte de règle du serveur ici (il arrive par MJ.courant.contenu). Aucun montant, aucun point au championnat. */
(function () {
  "use strict";
/* ⛰️ <<MOTEUR-MONTAGNES · copie EXACTE dans js/16-montagnes.js (appli) et versus/Montagnes.js (serveur), contrôlée par les tests des deux côtés.
   Le jeu lui-même, sans aucun dessin : le téléphone joue avec, le serveur REJOUE la partie avec (mêmes appuis → même score, à l'unité près).
   Aucun Math.sin, Math.cos ni Math.exp : seulement + − × ÷, racine carrée et arrondis (calculs identiques sur Chrome, Firefox, Safari et le serveur).
   Le parcours est le même pour tous (graine fixe) ; chaque saut est vérifié faisable à la création du rocher, au pire moment des deux mouvements. */
function vsMtMoteur_() {
  const PAS = 1 / 120, G = 1500, CX = 0.5403023058681398, SY = -0.8414709848078965, VMIN = 420, VMAX = 780, VIES = 3, GRAINE = 202705;
  const REACTION = 0.25, W_SOL = 0.045, W_DEBUT = 0.34, VIT_MAX = 2.4, MARGE = 5, CENTRE = 0.22, CHUTE = 1.1, SEUIL_FRAGILE = 12, HW_MIN = 14, HW_MAX = 72, LONG = 200, CALME = 150;
  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  function alea(s) { let a = s | 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  /** une onde douce de période 1, entre −1 et 1 (un polynôme, pas un sinus : le même résultat partout) */
  function osc(p) { const f = p - Math.floor(p), u = 1 - 4 * Math.abs(f - .5); return u * (1.5 - .5 * u * u); }
  /** la jauge : elle monte de 0 à 1 puis redescend, en va-et-vient */
  function tri(p) { const f = p - 2 * Math.floor(p / 2); return f <= 1 ? f : 2 - f; }
  const dyR = (o, t) => o.bouge ? o.bouge * osc(t / o.per + o.ph) : 0;           // monte et descend
  const dxR = (o, t) => o.glisse ? o.glisse * osc(t / o.perG + o.ph2) : 0;       // glisse de gauche à droite
  const hwR = (o, t) => o.tourne ? o.hw * (1 - o.tourne * (.5 + .5 * osc(t / o.perT + o.ph3))) : o.hw;   // tourne sur lui-même : sa largeur change
  /** le rythme (05/12/2026, Théo : « au début il ne se passe rien, c'est toujours la même chose ») : les 6 premiers rochers sont calmes (≈ 10 s),
   *  puis les nouveautés arrivent deux fois plus vite (kN : le rocher 12 a ce qu'avait le rocher 18) et la difficulté de plus en plus vite (kH, cubique) */
  const kN = k => k <= 6 ? k : 6 + 2 * (k - 6), kH = k => k <= 6 ? k : k + .0006 * (k - 6) * (k - 6) * (k - 6);
  /** la difficulté qui monte avec le numéro du rocher : vitesse de la jauge (plafonnée), fenêtre de temps visée (jamais sous W_SOL avant le rocher LONG ;
   *  au-delà, elle se resserre encore lentement jusqu'à 2 pas de temps, et les rochers peuvent rapetisser : même le meilleur finit par tomber), marge avant l'écroulement */
  const vitDe = k => Math.min(VIT_MAX, .85 + .016 * kH(k));
  const fenMin = k => k <= LONG ? W_SOL : Math.max(2 * PAS, W_SOL * LONG * LONG / (k * k));
  const fenDe = k => { const q = kH(k); return fenMin(k) + (W_DEBUT - W_SOL) * 30 / (30 + q + q * q / 40); };
  const margeDe = k => .5 + 25 / (25 + kH(k));
  /** où l'on retombe (en x, depuis le départ) avec une charge c, pour une arrivée dY plus bas (dY < 0 : plus haut) ; NaN si on n'y arrive pas */
  function portee(c, dY, g, ax) { const v = VMIN + (VMAX - VMIN) * c, vx = v * CX, vy = v * SY, d = vy * vy + 2 * g * dY; if (d < 0) return NaN; const t = (-vy + Math.sqrt(d)) / g; return vx * t + .5 * ax * t * t; }
  function sommetOk(c, dY, g) { const vy = (VMIN + (VMAX - VMIN) * c) * SY; return vy * vy + 2 * g * (dY - 10) >= 0; }
  /** la fenêtre SÛRE de charge pour sauter de p vers o : on atterrit quel que soit le moment des mouvements des deux rochers (au pire moment) */
  function fenetre(p, o) {
    const g = o.courant ? G * .8 : G, ax = o.vent, hwm = o.hw * (1 - o.tourne), A = o.x + o.glisse - hwm + MARGE, B = o.x - o.glisse + hwm - MARGE;
    const dMin = (o.y - o.bouge) - (p.y + p.bouge), dMax = (o.y + o.bouge) - (p.y - p.bouge), x0 = p.x - p.glisse, x1 = p.x + p.glisse;
    if (A > B) return { lo: 1, hi: 0 };
    const bas = c => sommetOk(c, dMin, g) && x0 + portee(c, dMin, g, ax) >= A, haut = c => !(x1 + portee(c, dMax, g, ax) > B);
    let a = .05, b = .97, lo, hi;
    if (!bas(b)) return { lo: 1, hi: 0 };
    if (bas(a)) lo = a; else { for (let i = 0; i < 26; i++) { const m = (a + b) / 2; if (bas(m)) b = m; else a = m; } lo = b; }
    a = .05; b = .97;
    if (!haut(a)) return { lo: 1, hi: 0 };
    if (haut(b)) hi = b; else { for (let i = 0; i < 26; i++) { const m = (a + b) / 2; if (haut(m)) a = m; else b = m; } hi = a; }
    return { lo, hi };
  }
  const borne = (x, a, b) => x < a ? a : x > b ? b : x;
  /** le rocher k (le précédent existe déjà) : position, taille, mouvements, vent, courant, fissures ; puis le saut vérifié faisable */
  function creer(S, k) {
    const p = S.R[k - 1], r = alea(GRAINE * 7919 + k * 104729), vit = vitDe(k), besoin = fenDe(k) * vit + .002;
    const o = { k, x: 0, y: 0, hw: 60, bouge: 0, glisse: 0, tourne: 0, vent: 0, courant: false, fragile: false, effrite: 0, per: 1, perG: 1, perT: 1, ph: r(), ph2: r(), ph3: r(), lo: 0, hi: 1, vit, d: Math.floor(r() * 1e6) };
    const u = [r(), r(), r(), r(), r(), r(), r(), r(), r(), r(), r(), r(), r(), r(), r()], kk = k; k = kN(k);   // k : le rang des nouveautés (kN), kk : le vrai numéro du rocher
    if (k >= 6 && u[0] < Math.min(.6, .25 + .005 * k)) { o.bouge = Math.min(28, 10 + .12 * k) * (.6 + .4 * u[1]); o.per = Math.max(1.1, 3 - .008 * k) * (.85 + .3 * u[2]); }
    if (k >= 25 && u[3] < Math.min(.45, .15 + .003 * (k - 25))) { o.glisse = Math.min(20, 6 + .07 * (k - 25)) * (.6 + .4 * u[4]); o.perG = Math.max(1.3, 3.4 - .007 * k) * (.85 + .3 * u[2]); }
    const tard = k > 150 ? Math.min(1, (k - 150) / 300) : 0;   // après le 150e rocher : le vent et la rotation montent encore un peu (toujours vérifiés faisables)
    if (k >= 40 && u[5] < Math.min(.4 + .1 * tard, .12 + .003 * (k - 40))) { o.tourne = Math.min(.4 + .1 * tard, .18 + .0015 * (k - 40)); o.perT = Math.max(1.3, 3.2 - .007 * k) * (.85 + .3 * u[6]); }
    if (k >= 30 && u[7] < Math.min(.6 + .1 * tard, .15 + .004 * (k - 30))) o.vent = (u[8] < .5 ? -1 : 1) * Math.min(90 + 40 * tard, 30 + .4 * (k - 30)) * (.6 + .4 * u[9]);
    if (k >= 5 && u[10] < .16) o.courant = true;
    // 15/12/2026 (Théo : « corrige 2027 », règles 2) : après le rocher CALME (150, ≈ 3 min pour le meilleur ; un bon joueur tombe avant), tous les
    // 50 rochers, les rochers bougent un quart de moins (immobiles dès le 301e) : le saut reste vérifié faisable au pire moment, mais il n'y a plus
    // de marge cachée par le mouvement (le rocher rapetisse jusqu'à la fenêtre juste) : la marge pour réussir un saut rétrécit petit à petit et même
    // le meilleur finit par tomber, vers 6 min 30 (avant : 8 à 16 min). Règles 1 (l'ancienne appli, rejouée par le serveur) : inchangé.
    if (S.v !== 1 && kk > CALME) { const q = Math.max(0, 1 - .25 * Math.ceil((kk - CALME) / 50)); o.bouge *= q; o.glisse *= q; o.tourne *= q; }
    o.fragile = kk >= SEUIL_FRAGILE && u[11] < Math.min(.75, .12 + .005 * (k - 18));
    let dx = 150 + Math.min(100, .9 * k) + (u[12] - .5) * 60;
    o.y = borne(p.y + (u[13] - .5) * (80 + Math.min(100, k)), -150, 150); o.x = p.x + dx;
    let F = null;
    for (let essai = 0; essai < 14 && !F; essai++) {
      o.bouge = Math.min(o.bouge, 170 - Math.abs(o.y));
      o.hw = HW_MAX; const f0 = fenetre(p, o);
      if (f0.hi - f0.lo >= besoin) {   // la plus petite largeur qui laisse la fenêtre voulue, puis un peu de variété
        let a = kk <= LONG ? HW_MIN : Math.max(6, HW_MIN * LONG / kk), b = HW_MAX; o.hw = a; const fa = fenetre(p, o);   // 05/12 : après le rocher LONG, les rochers peuvent aussi rapetisser
        if (fa.hi - fa.lo < besoin) { for (let i = 0; i < 18; i++) { const m = (a + b) / 2; o.hw = m; const fm = fenetre(p, o); if (fm.hi - fm.lo >= besoin) b = m; else a = m; } o.hw = b; }
        o.hw = Math.min(HW_MAX, o.hw * (1 + .3 * u[14] * 20 / (20 + k))); F = fenetre(p, o); break;
      }
      // trop dur : on adoucit (mouvements, vent) et on rapproche, jusqu'à ce que le saut soit faisable
      o.bouge *= .7; o.glisse *= .7; o.tourne *= .7; o.vent *= .7; dx = (dx + 170) / 2; o.x = p.x + dx; o.y = (o.y + p.y) / 2;
    }
    if (!F || F.hi - F.lo < besoin) {   // dernier recours : un grand rocher immobile, à la distance qui laisse la plus grande fenêtre (le rocher de départ bouge beaucoup)
      o.bouge = o.glisse = o.tourne = o.vent = 0; o.courant = false; o.y = p.y; let best = -1, bx = 170, bh = HW_MAX;
      for (let hw = HW_MAX; hw <= 130 && best < besoin; hw += 12) { o.hw = hw; for (let d = 120; d <= 300; d += 10) { o.x = p.x + d; const f = fenetre(p, o); if (f.hi - f.lo > best) { best = f.hi - f.lo; bx = d; bh = hw; } } }
      o.hw = bh; o.x = p.x + bx; F = fenetre(p, o);
    }
    o.lo = F.lo; o.hi = F.hi;
    // un rocher fissuré tient le temps d'un saut normal : réaction, montée de la jauge jusqu'au haut de la fenêtre, et une marge humaine
    if (p.fragile) p.effrite = Math.ceil((REACTION + F.hi / vit + margeDe(kk)) / PAS);
    return o;
  }
  function roc(S, k) { while (S.R.length <= k) S.R.push(creer(S, S.R.length)); return S.R[k]; }
  function nouvelle(v) {
    const S = { v: v === 1 ? 1 : 2, R: [{ k: 0, x: 0, y: 40, hw: 70, bouge: 0, glisse: 0, tourne: 0, vent: 0, courant: false, fragile: false, effrite: 0, per: 1, perG: 1, perT: 1, ph: 0, ph2: 0, ph3: 0, lo: 0, hi: 1, vit: .85, d: 1 }],
      t: 0, i: 0, pts: 0, centres: 0, vies: VIES, etat: 'sol', h: 0, c: 0, ft: 0, ct: 0, sa: null, jr: null, px: 0, py: 0, pyN: 0, pyO: 0, fin: false, sauts: 0, rec: 0, ev: [], fant: [] };
    roc(S, 3); return S;
  }
  /** un pas de temps (1/120 s) ; appui = le doigt est posé */
  function pas(S, appui) {
    if (S.fin) return;
    S.t++; const t = S.t * PAS;
    if (S.etat === 'chute') { if (++S.ct >= CHUTE / PAS) { if (S.vies <= 0) { S.fin = true; S.etat = 'fin'; S.ev.push('fin'); return; } S.etat = 'sol'; S.ft = 0; S.h = 0; S.c = 0; S.ev.push('retour'); } return; }
    if (S.etat === 'vol') { vol(S, t, appui); return; }
    const o = S.R[S.i];
    if (o.effrite && ++S.ft >= o.effrite) { perdre(S, 'effrite'); return; }
    if (S.etat === 'sol') { if (appui) { S.etat = 'charge'; S.h = 0; S.c = 0; } return; }
    if (appui) { S.h++; S.c = tri(S.h * PAS * S.R[S.i + 1].vit); return; }
    sauter(S, t);
  }
  function sauter(S, t) {
    const o = S.R[S.i], n = S.R[S.i + 1], v = VMIN + (VMAX - VMIN) * S.c;
    S.sa = { x0: o.x + dxR(o, t), y0: o.y + dyR(o, t), vx: v * CX, vy: v * SY, ax: n.vent, g: n.courant ? G * .8 : G, t0: S.t, c: S.c };
    S.px = S.sa.x0; S.py = S.sa.y0; S.pyN = n.y + dyR(n, t); S.pyO = S.sa.y0;
    S.etat = 'vol'; S.sauts++; S.jr = { i: S.i, c: S.c, h: S.h, t: S.t }; S.ev.push('saut');
  }
  /** la position pendant un saut, k secondes après le départ (formule exacte : le dessin et le serveur tombent au même endroit) */
  function enVol(s, k) { return { x: s.x0 + s.vx * k + .5 * s.ax * k * k, y: s.y0 + s.vy * k + .5 * s.g * k * k, vy: s.vy + s.g * k }; }
  function vol(S, t, appui) {
    const s = S.sa, P = enVol(s, (S.t - s.t0) * PAS), n = S.R[S.i + 1], o = S.R[S.i], yN = n.y + dyR(n, t), yO = o.y + dyR(o, t);
    if (P.vy > 0 && S.py <= S.pyN && P.y >= yN && Math.abs(P.x - n.x - dxR(n, t)) <= hwR(n, t)) { atterrir(S, P.x, t, appui, n); return; }
    if (P.vy > 0 && S.py <= S.pyO && P.y >= yO && Math.abs(P.x - o.x - dxR(o, t)) <= hwR(o, t)) {   // trop court : on retombe sur son rocher (rien de perdu, rien de gagné)
      S.sa = null; S.h = 0; S.c = 0; S.etat = appui ? 'charge' : 'sol'; S.ev.push('repose'); S.fant.push(S.jr.t, 2); return; }
    S.px = P.x; S.py = P.y; S.pyN = yN; S.pyO = yO;
    if (P.y > Math.max(yN, yO) + 240 || S.t - s.t0 > 4 / PAS) perdre(S, 'saut');
  }
  function atterrir(S, x, t, appui, n) {
    const centre = Math.abs(x - n.x - dxR(n, t)) <= CENTRE * hwR(n, t);
    S.i++; S.pts += centre ? 2 : 1; if (centre) S.centres++; S.sa = null; S.ft = 0; S.h = 0; S.c = 0; S.etat = appui ? 'charge' : 'sol';
    if (S.i > S.rec) S.rec = S.i; S.ev.push(centre ? 'centre' : 'atterri'); S.fant.push(S.jr.t, 1); roc(S, S.i + 3);
  }
  function perdre(S, cause) {
    S.vies--; S.etat = 'chute'; S.ct = 0; S.sa = null; S.h = 0; S.c = 0; S.ev.push(cause === 'effrite' ? 'effrite' : 'chute');
    if (cause === 'effrite') S.fant.push(S.t, 3); else S.fant.push(S.jr.t, 0);
  }
  /** une copie pour essayer un coup sans toucher à la vraie partie (les rochers sont partagés : ils ne changent jamais une fois créés) */
  function copie(S) { return Object.assign({}, S, { sa: S.sa && Object.assign({}, S.sa), jr: S.jr && Object.assign({}, S.jr), ev: [], fant: [] }); }
  /* codage compact : des nombres entiers, 5 bits par caractère (le 6e dit « la suite continue ») */
  function coder(L) { let s = ''; for (let j = 0; j < L.length; j++) { let n = Math.max(0, Math.floor(L[j])); do { let q = n % 32; n = Math.floor(n / 32); if (n > 0) q += 32; s += B64[q]; } while (n > 0); } return s; }
  function lire(s) { s = String(s || ''); const L = []; let n = 0, m = 1; for (let j = 0; j < s.length; j++) { const v = B64.indexOf(s[j]); if (v < 0 || m > 1e9) return null; n += (v % 32) * m; if (v >= 32) m *= 32; else { L.push(n); n = 0; m = 1; } } return m === 1 ? L : null; }
  /** les appuis d'une partie : durées alternées (relâché, appuyé, relâché…) en pas de temps → { pts, rec, … } ou null si la partie est illisible ou impossible */
  function rejouer(code, maxPas, v) {
    const L = lire(code); if (!L || !L.length || L.length > 40000) return null;
    let tot = 0; for (let j = 0; j < L.length; j++) tot += L[j]; if (tot < 1 || tot > maxPas) return null;
    const S = nouvelle(v); let appui = false;
    for (let j = 0; j < L.length; j++) { for (let q = 0; q < L[j]; q++) { if (S.fin) return null; pas(S, appui); S.ev.length = 0; } appui = !appui; }
    return { pts: S.pts, rec: S.rec, i: S.i, centres: S.centres, vies: S.vies, fin: S.fin, sauts: S.sauts, pas: S.t, duree: S.t * PAS, fant: coder(fantDeltas(S.fant)) };
  }
  /** le fantôme : pour chaque saut, l'instant du départ (écart avec le précédent) et ce qui s'est passé (0 chute, 1 atterri, 2 retombé sur place, 3 écroulé) */
  function fantDeltas(F) { const L = []; let t0 = 0; for (let j = 0; j < F.length; j += 2) { L.push(Math.max(0, F[j] - t0) * 4 + F[j + 1]); t0 = Math.max(t0, F[j]); } return L; }
  function lireFant(s) { const L = lire(s); if (!L) return null; const o = []; let t = 0; for (let j = 0; j < L.length; j++) { t += Math.floor(L[j] / 4); o.push({ t, r: L[j] % 4 }); } return o; }
  return { PAS, G, CX, SY, VMIN, VMAX, VIES, REACTION, W_SOL, CENTRE, CHUTE, SEUIL_FRAGILE, HW_MIN, HW_MAX, LONG, nouvelle, pas, roc, copie, enVol, fenetre, vitDe, fenDe, fenMin, margeDe, kN, kH, dyR, dxR, hwR, tri, osc,
    coder, lire, rejouer, fantDeltas, lireFant, alea };
}
/* MOTEUR-MONTAGNES>> */

  const M = vsMtMoteur_(), PAS = M.PAS, VIES = M.VIES;
  const IMG_MAX = .25, PAS_IMG = 32, LENT_MSG = "📵 Appareil trop lent : ferme d'autres applis puis reprends.";   // rattrapage : 0,25 s de jeu au plus par image (au-delà : pause)
  const MOIS_K = (() => { const d = new Date(); return d.getFullYear() * 100 + d.getMonth() + 1; })();
  const CLE_RECORD = "versus.montagnesMeilleur." + MOIS_K + ".r2";   // .r2 : le rythme du 05/12/2026 (un record local fait avec l'ancien rythme, dans l'aperçu, est oublié)
  const lire = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, ecrire = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* privé */ } };
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;

  /* ---------- les pilotes automatiques (aperçu admin : fantômes inventés ; tests : équilibrage et « jamais un saut impossible ») ----------
     Un pilote attend sa réaction (0,25 s pour le « parfait ») après chaque atterrissage, pose le doigt, puis le retire quand la jauge atteint la charge visée.
     Erreurs humaines : st = écart-type du moment où l'on retire le doigt (s), sj = erreur de jugement de la charge à viser. Le « parfait » et l'« exact » voient
     les rochers bouger : ils essaient chaque durée d'appui (première montée de la jauge) et visent le centre au milieu des appuis qui marchent. */
  const NIVEAUX = { exact: { st: 0, sj: 0, hes: 0, reac: M.REACTION, cherche: true }, parfait: { st: .012, sj: 0, hes: 6, reac: M.REACTION, cherche: true },
    bon: { st: .026, sj: .03, hes: 12, reac: .3 }, moyen: { st: .04, sj: .05, hes: 18, reac: .35 }, debutant: { st: .055, sj: .08, hes: 30, reac: .45 } };
  /** le saut qui partirait d'un appui au pas « press », tenu h pas : 2 = au centre, 1 = atterri, 0 = raté */
  function essayer(S, press, h) {
    const C = M.copie(S), i = S.i; let n = 0, parti = false;
    while (n++ < 2000) { const ap = C.t + 1 < press ? false : C.etat === "sol" ? !parti : C.etat === "charge" ? C.h < h : false; M.pas(C, ap);
      if (C.ev.indexOf("saut") >= 0) parti = true;
      if (C.i > i) return C.ev.indexOf("centre") >= 0 ? 2 : 1;
      if (C.etat === "chute" || C.etat === "fin" || C.ev.indexOf("repose") >= 0) return 0; C.ev.length = 0; }
    return 0;
  }
  function pilote(niv, graine) {
    const N = typeof niv === "string" ? NIVEAUX[niv] : niv, r = M.alea(graine || 7), g = () => (r() + r() + r() + r() - 2) * 1.732;   // à peu près une loi normale
    let plan = null;
    function planifier(S) {
      const n = M.roc(S, S.i + 1), vit = n.vit, press = S.t + Math.ceil(N.reac / PAS) + Math.floor(r() * N.hes);
      let h, res = null, h0 = 0;
      if (N.cherche) {
        h0 = Math.max(1, Math.floor(n.lo / vit / PAS) - 8); const h1 = Math.ceil(n.hi / vit / PAS) + 8; res = [];
        for (let k = h0; k <= h1; k++) res.push(essayer(S, press, k));
        let best = -1, bs = -1;
        for (let j = 0; j < res.length; j++) { if (!res[j]) continue; let a = j, b = j; while (a > 0 && res[a - 1]) a--; while (b < res.length - 1 && res[b + 1]) b++; const marge = Math.min(j - a, b - j), s = marge * 2 + (res[j] === 2 && marge >= 3 ? 6 : 0); if (s > bs) { bs = s; best = j; } }
        h = best >= 0 ? h0 + best : Math.round((n.lo + n.hi) / 2 / vit / PAS);
      } else h = Math.round(((n.lo + n.hi) / 2 + g() * N.sj) / vit / PAS);
      return { i: S.i, vies: S.vies, press, vise: h, h: Math.max(0, h + Math.round(g() * N.st / PAS)), res, h0 };
    }
    const f = S => {
      if (S.etat !== "sol" && S.etat !== "charge") { plan = null; return false; }
      if (!plan || plan.i !== S.i || plan.vies !== S.vies) plan = planifier(S);
      if (S.t + 1 < plan.press) return false;
      if (S.etat === "sol") return true;
      return S.h < plan.h;
    };
    f.plan = () => plan;
    return f;
  }
  /** une partie complète simulée (sans dessin) : { pts, rec, appuis (ce que l'appli enverrait), fant, duree, pertes: [{ i, cause, h, vise, ok }] } */
  function simuler(niv, graine, maxS) {
    const S = M.nouvelle(), p = pilote(niv, graine), runs = [], pertes = []; let cur = false, n = 0, pl = null;
    while (!S.fin && S.t < (maxS || 600) / PAS) {
      const ap = p(S); if (ap === cur) n++; else { runs.push(n); cur = ap; n = 1; }
      const v = S.vies; if (p.plan()) pl = p.plan(); M.pas(S, ap);   // (le plan du dernier saut : pendant le vol, le pilote n'en a plus)
      if (S.vies < v) { const reussis = pl && pl.res ? pl.res.map((x, j) => x ? pl.h0 + j : -1).filter(x => x >= 0) : null;
        pertes.push({ i: S.i, cause: S.ev.indexOf("effrite") >= 0 ? "effrite" : "chute", h: pl && pl.h, vise: pl && pl.vise, possible: reussis ? reussis.length : null }); }
      S.ev.length = 0;
    }
    runs.push(n);
    return { pts: S.pts, rec: S.rec, i: S.i, centres: S.centres, vies: S.vies, fin: S.fin, duree: S.t * PAS, appuis: M.coder(runs), fant: M.coder(M.fantDeltas(S.fant)), pertes };
  }

  /* ---------- les fantômes des amis : leur meilleure partie (l'instant de chaque saut, calculé par le serveur), en silhouette pâle, et un drapeau sur leur rocher record ---------- */
  const COUL_AMIS = ["#7FD3FF", "#FF9BD2", "#B9F27A", "#FFC56B", "#C9A2FF"];
  function hexAmi(nom, i) { try { const c = String(couleurReelle(couleur(nom)) || "").trim(); if (/^#[0-9a-f]{6}$/i.test(c)) return c; if (/^#[0-9a-f]{3}$/i.test(c)) return "#" + c.slice(1).split("").map(x => x + x).join(""); } catch (e) { /* hors appli */ } return COUL_AMIS[(i < 0 ? 0 : i) % 5]; }
  const moiNom = () => { try { return typeof moiVrai === "function" ? moiVrai() : (ETAT && ETAT.moi); } catch (e) { return ""; } };
  let FANT_SRV = [], MON_SRV = null, FANT_T = 0, MON_APERCU = null;
  async function chargerFantomes(force) {
    if (window.__MONTAGNES_SANS_ENVOI || (!force && Date.now() - FANT_T < 30000)) return; FANT_T = Date.now();
    try { const r = typeof posterAdmin === "function" ? await posterAdmin({ action: "montagnes", op: "etat", fantomes: 1 }, 15000) : null;
      if (r && r.ok && Array.isArray(r.fantomes)) { FANT_SRV = r.fantomes; MON_SRV = r.monFantome && typeof r.monFantome.f === "string" ? r.monFantome : null; if (JEU && JEU.etat !== "jeu") JEU.amis = amisFantomes(); majChoixFant(); } } catch (e) { /* sans fantômes */ }
  }
  let FANT_APERCU = null;
  function fantomesApercu() {   // aperçu admin : trois pilotes INVENTÉS, joués par les pilotes automatiques (aucune vraie donnée), 90 s au plus (calcul court)
    if (!FANT_APERCU) FANT_APERCU = [["Pilote A", "bon", 11], ["Pilote B", "moyen", 23], ["Pilote C", "debutant", 5]].map(([nom, niv, g]) => { const s = simuler(niv, g, 90); return { nom, n: s.pts, r: s.rec, f: s.fant }; });
    return FANT_APERCU;
  }
  /** les sauts d'un fantôme, chacun avec le rocher d'où il part (k) */
  function preparerFantome(f) {
    const L = M.lireFant(f); if (!L || !L.length) return null; let k = 0;
    for (const e of L) { e.k = k; if (e.r === 1) k++; }
    return L;
  }
  /** 👻 04/12 (Théo) : les fantômes de la partie, au choix (comme le ver : « Les 2 · 👑 Le 1er · 👻 Mon record · Aucun », gardé sur l'appareil) :
      mon record (le serveur le renvoie ; en aperçu, ma meilleure partie de l'aperçu, jamais gardée) et le 1er du mois s'il me devance ; un drapeau sur leur plus loin rocher */
  const autresSrc = () => { const moi = moiNom(); return (window.__MONTAGNES_SANS_ENVOI ? fantomesApercu() : FANT_SRV).filter(f => f && f.nom && f.nom !== moi && typeof f.f === "string"); };
  function amisFantomes(tous) {
    const prep = f => { const E = f && typeof f.f === "string" && preparerFantome(f.f); return E ? { nom: String(f.nom || "toi"), n: +f.n || 0, r: +f.r || E.filter(e => e.r === 1).length, E, j: 0 } : null; };
    const mien = prep(window.__MONTAGNES_SANS_ENVOI ? MON_APERCU : MON_SRV), autres = autresSrc().map(prep).filter(Boolean);
    return (typeof mjFantomes === "function" ? mjFantomes(mien, autres, f => f.n, tous) : []).map(a => Object.assign(a, { hex: a.moi ? MJ_FANT_COUL.moi : MJ_FANT_COUL.or }));
  }
  /** le choix des fantômes sur l'écran d'intro (seulement s'il y a au moins un fantôme à montrer) ; mis à jour quand les fantômes arrivent */
  function majChoixFant() { const J = JEU, z = J && J.o.querySelector(".mt-intro.on .mj-fant"); if (!z || typeof avFantChoix !== "function") return; try { avFantChoix(z, amisFantomes(true), majChoixFant); J.amis = amisFantomes(); } catch (e) { /* sans choix */ } }
  /** où est le fantôme à l'instant T (en pas) : { k, x, y, vol, a (opacité) } ; null s'il est loin devant (rien à calculer) */
  function ouEstFantome(A, S, T, iMoi) {
    const E = A.E; if (A.j > 0 && E[A.j - 1].t > T) A.j = 0;
    while (A.j < E.length && E[A.j].t <= T) A.j++;
    const e = A.j ? E[A.j - 1] : null, t = T * PAS;
    const sur = k => { if (k > iMoi + 4 || k < iMoi - 3) return null; const o = M.roc(S, k); return { k, x: o.x + M.dxR(o, t), y: o.y + M.dyR(o, t), vol: 0, a: 1 }; };
    if (!e) return sur(0);
    const dt = (T - e.t) * PAS;
    if (e.r === 1) { const o = M.roc(S, Math.min(e.k, iMoi + 5)); if (e.k > iMoi + 4) return null; const n = M.roc(S, e.k + 1), D = .45 + (n.x - o.x) / 700;
      if (dt >= D) return sur(e.k + 1);
      const u = dt / D, x0 = o.x, y0 = o.y + M.dyR(o, e.t * PAS), x1 = n.x + M.dxR(n, t), y1 = n.y + M.dyR(n, t), h = 70 + Math.max(0, y0 - y1) * .6;
      return { k: e.k, x: x0 + (x1 - x0) * u, y: y0 + (y1 - y0) * u - 4 * h * u * (1 - u), vol: 1, a: 1 }; }
    if (e.k > iMoi + 4 || e.k < iMoi - 3) return null;
    const o = M.roc(S, e.k), x0 = o.x, y0 = o.y + M.dyR(o, e.t * PAS);
    if (e.r === 2 && dt < .4) return { k: e.k, x: x0, y: y0 - 120 * dt * (.4 - dt) * 4, vol: 1, a: 1 };
    if ((e.r === 0 || e.r === 3) && dt < M.CHUTE) return { k: e.k, x: x0 + (e.r === 0 ? 150 * dt : 0), y: y0 + (e.r === 0 ? -260 * dt : 0) + 700 * dt * dt, vol: 2, a: Math.max(0, 1 - dt / M.CHUTE) };
    return sur(e.k);
  }

  /* ---------- les dessins : une lune-jungle la nuit (bleus profonds, plantes qui luisent), une planète géante, des montagnes qui flottent ---------- */
  const NUIT = "#060B1C", CYAN = "#5FF2E6", ROSE = "#FF7FD8", VIOLET = "#9C7BFF", VERT = "#7CFFB0";
  const PALIER = () => { try { const C = window.__MONTAGNES_SANS_ENVOI ? window.__MONTAGNES_C : (window.MJ || (typeof MJ !== "undefined" ? MJ : null) || {}).courant, s = C && C.etat && C.etat.scene; return clamp(+(s && s.palier) || 0, 0, 3); } catch (e) { return 0; } };
  function toile(w, h, k, f) { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); const x = c.getContext("2d"); x.setTransform(k, 0, 0, k, 0, 0); f(x); return c; }
  /** une petite lueur ronde (dessinée une fois par couleur), recopiée en mode « lumière » */
  function lueur(J, coul) { const cle = "l" + coul; if (J.lut[cle]) return J.lut[cle];
    return (J.lut[cle] = toile(32, 32, 2, x => { const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, coul); g.addColorStop(.35, coul + "AA"); g.addColorStop(1, coul + "00"); x.fillStyle = g; x.fillRect(0, 0, 32, 32); })); }
  /** le ciel : dégradé de nuit, étoiles, aurore, la planète géante et ses anneaux, une petite lune ; au loin, l'Arbre-lumière (il brille au 3e palier) */
  function ciel(J, pal) {
    return toile(J.W, J.H, J.dpr, x => {
      const W = J.W, H = J.H, g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#040817"); g.addColorStop(.45, "#0E1B44"); g.addColorStop(.78, "#2A2160"); g.addColorStop(1, "#3B2466"); x.fillStyle = g; x.fillRect(0, 0, W, H);
      const r = M.alea(77); for (let i = 0; i < 140; i++) { const a = .25 + r() * .7; x.fillStyle = "rgba(230,245,255," + a.toFixed(2) + ")"; x.fillRect(r() * W, r() * H * .62, r() < .1 ? 1.8 : 1, r() < .1 ? 1.8 : 1); }
      // l'aurore : deux voiles très doux, verts et violets
      for (let k = 0; k < 2; k++) { const a = x.createLinearGradient(0, H * (.08 + k * .05), 0, H * (.3 + k * .05)); a.addColorStop(0, "rgba(0,0,0,0)"); a.addColorStop(.5, k ? "rgba(156,123,255,.10)" : "rgba(124,255,176,.08)"); a.addColorStop(1, "rgba(0,0,0,0)");
        x.fillStyle = a; x.beginPath(); x.moveTo(0, H * (.12 + k * .05)); for (let i = 0; i <= 6; i++) x.quadraticCurveTo(W * (i + .5) / 6, H * (.06 + k * .06 + (i % 2) * .05), W * (i + 1) / 6, H * (.12 + k * .05)); x.lineTo(W, H * (.3 + k * .05)); x.lineTo(0, H * (.3 + k * .05)); x.fill(); }
      // la planète géante (en haut à droite), à bandes, avec son anneau ; son ombre
      const R = Math.max(W, H) * .3, px = W * .96, py = H * .06;
      x.save(); x.beginPath(); x.arc(px, py, R, 0, 6.283); x.clip();
      const pg = x.createLinearGradient(px - R, py - R, px + R, py + R); pg.addColorStop(0, "#9FD8F2"); pg.addColorStop(.5, "#4F86C6"); pg.addColorStop(1, "#1E2B6A"); x.fillStyle = pg; x.fillRect(px - R, py - R, 2 * R, 2 * R);
      for (let i = 0; i < 9; i++) { x.fillStyle = i % 2 ? "rgba(255,255,255,.07)" : "rgba(20,30,90,.12)"; x.beginPath(); x.ellipse(px, py - R + i * R * .24, R * 1.2, R * .07 + (i % 3) * 3, -.35, 0, 6.283); x.fill(); }
      const om = x.createRadialGradient(px - R * .55, py + R * .5, R * .2, px - R * .2, py + R * .2, R * 1.3); om.addColorStop(0, "rgba(4,8,23,0)"); om.addColorStop(1, "rgba(4,8,23,.85)"); x.fillStyle = om; x.fillRect(px - R, py - R, 2 * R, 2 * R); x.restore();
      x.strokeStyle = "rgba(190,225,255,.28)"; x.lineWidth = 3; x.beginPath(); x.ellipse(px, py, R * 1.55, R * .22, -.35, .2, 3.6); x.stroke();
      x.strokeStyle = "rgba(190,225,255,.12)"; x.lineWidth = 7; x.beginPath(); x.ellipse(px, py, R * 1.7, R * .26, -.35, .25, 3.55); x.stroke();
      x.fillStyle = "#E9E6FF"; x.beginPath(); x.arc(W * .18, H * .13, 9, 0, 6.283); x.fill(); x.fillStyle = "#0E1B44"; x.beginPath(); x.arc(W * .18 + 4, H * .13 - 2, 8, 0, 6.283); x.fill();
      // l'Arbre-lumière, au loin, sur son île : ses lianes de lumière s'allument au 3e palier
      const tx = W * .2, ty = H * .3, on = pal >= 3; x.save(); x.translate(tx, ty); x.scale(.7, .7); x.translate(-tx, -ty);
      x.fillStyle = "#151236"; x.beginPath(); x.moveTo(tx - 70, ty + 10); x.quadraticCurveTo(tx, ty - 6, tx + 70, ty + 10); x.lineTo(tx + 30, ty + 40); x.lineTo(tx, ty + 70); x.lineTo(tx - 28, ty + 36); x.closePath(); x.fill();
      x.strokeStyle = "#151236"; x.lineWidth = 7; x.beginPath(); x.moveTo(tx, ty + 4); x.quadraticCurveTo(tx - 4, ty - 30, tx + 2, ty - 52); x.stroke();
      x.fillStyle = "#1C1846"; x.beginPath(); x.ellipse(tx, ty - 62, 46, 22, 0, 0, 6.283); x.fill();
      for (let i = 0; i < 16; i++) { const lx = tx - 40 + i * 5.3, ll = 18 + (i * 7) % 22; x.strokeStyle = on ? "rgba(255,190,240,.85)" : "rgba(160,140,255,.22)"; x.lineWidth = 1; x.beginPath(); x.moveTo(lx, ty - 52); x.quadraticCurveTo(lx + 2, ty - 40, lx, ty - 52 + ll); x.stroke(); }
      if (on) { const gl = x.createRadialGradient(tx, ty - 50, 4, tx, ty - 50, 90); gl.addColorStop(0, "rgba(255,170,235,.45)"); gl.addColorStop(1, "rgba(255,170,235,0)"); x.fillStyle = gl; x.fillRect(tx - 90, ty - 140, 180, 180); }
      x.restore();
    });
  }
  /** une bande de montagnes flottantes (loin : sombres et petites ; près : plus grandes), avec cascades et points lumineux ; recopiée en boucle (parallaxe) */
  function bande(J, prof, pal) {
    const TW = Math.max(600, Math.round(J.W * 1.6)), H = J.H;
    return { w: TW, c: toile(TW, H, J.dpr, x => {
      const r = M.alea(prof ? 991 : 313), n = prof ? 8 : 5, col = prof ? "#111739" : "#0F1536", bord = prof ? "rgba(120,170,255,.14)" : "rgba(120,200,255,.18)";
      for (let i = 0; i < n; i++) {
        const cx = (i + .5) * TW / n + (r() - .5) * 40, cy = H * (prof ? .36 : .8) + (r() - .5) * H * (prof ? .1 : .06), w = (prof ? 16 : 50) + r() * (prof ? 20 : 50), h = w * (1.2 + r() * .5);
        x.fillStyle = col; x.beginPath(); x.moveTo(cx - w, cy); x.quadraticCurveTo(cx - w * .4, cy - w * .35, cx + w * .2, cy - w * .2); x.quadraticCurveTo(cx + w * .8, cy - w * .3, cx + w, cy);
        x.lineTo(cx + w * .45, cy + h * .5); x.lineTo(cx + w * .1, cy + h); x.lineTo(cx - w * .35, cy + h * .45); x.closePath(); x.fill();
        x.strokeStyle = bord; x.lineWidth = 1.2; x.beginPath(); x.moveTo(cx - w, cy); x.quadraticCurveTo(cx - w * .4, cy - w * .35, cx + w * .2, cy - w * .2); x.stroke();
        // cascade
        if (r() < .7) { const fx = cx + (r() - .5) * w; const g = x.createLinearGradient(0, cy, 0, cy + h * 1.6); g.addColorStop(0, prof ? "rgba(170,220,255,.35)" : "rgba(190,235,255,.5)"); g.addColorStop(1, "rgba(170,220,255,0)"); x.fillStyle = g; x.fillRect(fx, cy - 2, prof ? 2 : 3, h * 1.6); }
        // lianes
        x.strokeStyle = prof ? "rgba(60,110,120,.4)" : "rgba(70,140,130,.55)"; x.lineWidth = 1; for (let k = 0; k < 4; k++) { const lx = cx - w * .6 + k * w * .4; x.beginPath(); x.moveTo(lx, cy + 4); x.quadraticCurveTo(lx + 4, cy + h * .4, lx - 2, cy + h * (.4 + r() * .5)); x.stroke(); }
        // plantes lumineuses (plus nombreuses quand la forêt s'illumine, 1er palier)
        const np = (prof ? 4 : 7) + (pal >= 1 ? (prof ? 4 : 8) : 0); for (let k = 0; k < np; k++) { const a = r(); x.fillStyle = a < .5 ? "rgba(95,242,230,.75)" : a < .8 ? "rgba(255,127,216,.7)" : "rgba(124,255,176,.7)"; x.beginPath(); x.arc(cx - w * .8 + r() * w * 1.6, cy - 2 - r() * 6, prof ? 1.1 : 1.6, 0, 6.283); x.fill(); }
      }
      // la mer de nuages, en bas
      const m = x.createLinearGradient(0, H * .72, 0, H); m.addColorStop(0, "rgba(120,110,200,0)"); m.addColorStop(1, prof ? "rgba(70,60,140,.5)" : "rgba(150,140,220,.35)"); x.fillStyle = m; x.fillRect(0, H * .72, TW, H * .28);
    }) };
  }
  /** un rocher flottant (dessiné une fois, à sa largeur) : roche bleutée, herbe, fougères, plantes à bulbes (éteintes ; elles s'allument quand on s'y pose), lianes, fissures s'il est fragile */
  function rocherLutin(J, o) {
    const cle = "r" + o.k; if (J.lut[cle]) return J.lut[cle];
    const hw = o.hw, w = Math.ceil(2 * hw + 36), h = Math.ceil(120 + hw * .7), ox = w / 2, oy = 16, r = M.alea(o.d + 1), plantes = [];
    const c = toile(w, h, J.k, x => {
      const pts = [[-hw - 6, 0]]; const n = 6 + Math.floor(hw / 12);
      for (let i = 1; i < n; i++) { const t = i / n; pts.push([-hw - 6 + t * (2 * hw + 12) + (r() - .5) * 8, (1 - Math.abs(t - .5) * 2) * (h - oy - 14) * (.55 + r() * .45) + 8 + r() * 10]); }
      pts.push([hw + 6, 0]);
      const g = x.createLinearGradient(0, oy, 0, h); g.addColorStop(0, "#5A70AE"); g.addColorStop(.35, "#34437F"); g.addColorStop(1, "#171D44");
      x.translate(ox, oy); x.fillStyle = g; x.beginPath(); x.moveTo(pts[0][0], 0); for (const [px, py] of pts) x.lineTo(px, py); x.closePath(); x.fill();
      x.strokeStyle = "rgba(150,215,255,.6)"; x.lineWidth = 1.6; x.beginPath(); x.moveTo(-hw - 6, 0); x.lineTo(pts[1][0], pts[1][1]); x.lineTo(pts[2][0], pts[2][1]); x.stroke();
      x.strokeStyle = "rgba(10,14,40,.45)"; x.lineWidth = 1; for (let i = 0; i < 4; i++) { const y = 14 + i * 16; x.beginPath(); x.moveTo(-hw * .8 + r() * 10, y); x.quadraticCurveTo(0, y + 6 * (r() - .5), hw * .8 - r() * 10, y + 4); x.stroke(); }
      // lianes qui pendent
      for (let i = 0; i < 2 + Math.floor(hw / 25); i++) { const lx = -hw * .8 + r() * hw * 1.6, l = 30 + r() * 50; x.strokeStyle = "rgba(60,150,120,.75)"; x.lineWidth = 1.3; x.beginPath(); x.moveTo(lx, 4); x.bezierCurveTo(lx + 6, l * .3, lx - 6, l * .6, lx + 2, l); x.stroke();
        x.fillStyle = "rgba(80,190,140,.8)"; for (let k = 1; k < 4; k++) { x.beginPath(); x.ellipse(lx + (k % 2 ? 3 : -3), l * k / 4, 2.4, 1.2, k % 2 ? .6 : -.6, 0, 6.283); x.fill(); } }
      // fissures (rocher fragile) : bien visibles avant de sauter dessus
      if (o.fragile) { x.strokeStyle = "rgba(10,8,20,.9)"; x.lineWidth = 1.8; for (let i = 0; i < 3; i++) { let cx = -hw * .6 + i * hw * .6 + (r() - .5) * 10, cy = 0; x.beginPath(); x.moveTo(cx, cy); for (let k = 0; k < 5; k++) { cx += (r() - .5) * 14; cy += 7 + r() * 8; x.lineTo(cx, cy); } x.stroke(); }
        x.strokeStyle = "rgba(255,150,80,.45)"; x.lineWidth = .8; x.stroke(); }
      // l'herbe du dessus et les fougères
      x.fillStyle = "#23806E"; x.beginPath(); x.moveTo(-hw - 6, 2); x.quadraticCurveTo(0, -5, hw + 6, 2); x.lineTo(hw + 4, 7); x.quadraticCurveTo(0, 3, -hw - 4, 7); x.closePath(); x.fill();
      x.strokeStyle = "rgba(110,240,200,.7)"; x.lineWidth = 1; x.beginPath(); x.moveTo(-hw - 6, 1.5); x.quadraticCurveTo(0, -5.5, hw + 6, 1.5); x.stroke(); x.strokeStyle = "#3FB08E"; x.lineWidth = 1.1; for (let i = 0; i < hw / 4; i++) { const fx = -hw + r() * 2 * hw; x.beginPath(); x.moveTo(fx, 1); x.quadraticCurveTo(fx + 2, -5 - r() * 5, fx + 5 * (r() - .3), -7 - r() * 4); x.stroke(); }
      // les plantes à bulbes : tige et bulbe éteint (la lueur est ajoutée à part, quand elles s'allument)
      const np = Math.max(2, Math.round(hw / 13));
      for (let i = 0; i < np; i++) { const px = -hw + 6 + (i + .5) * (2 * hw - 12) / np + (r() - .5) * 6; if (Math.abs(px) < hw * .25) continue; const ph = 8 + r() * 10, coul = r() < .55 ? CYAN : r() < .6 ? ROSE : VERT;
        x.strokeStyle = "#2B6E66"; x.lineWidth = 1.2; x.beginPath(); x.moveTo(px, 0); x.quadraticCurveTo(px + 3, -ph * .5, px, -ph); x.stroke();
        x.fillStyle = coul + "55"; x.beginPath(); x.ellipse(px, -ph - 2.5, 2.6, 3.4, 0, 0, 6.283); x.fill(); plantes.push({ x: px, y: -ph - 2.5, c: coul }); }
    });
    return (J.lut[cle] = { c, w, h, ox, oy, plantes, cascade: o.d % 3 === 0 ? (o.d % 2 ? 1 : -1) * (hw * .7) : 0 });
  }
  /** le petit explorateur (cape, écharpe lumineuse, lanterne dans le dos) ; pose : 0 debout, 1 accroupi (charge c), 2 en l'air, 3 qui tombe */
  function perso(g, x, y, k, pose, c, tt, coul, alpha) {
    g.save(); g.translate(x, y); g.scale(k, k); g.globalAlpha = alpha;
    const fant = !!coul, cr = pose === 1 ? c : 0, sq = 1 - cr * .28;
    if (pose === 3) g.rotate(tt * 6);
    if (!fant) { g.globalCompositeOperation = "lighter"; const gl = g.createRadialGradient(-7, -20 * sq, 0, -7, -20 * sq, 16); gl.addColorStop(0, "rgba(255,210,120,.55)"); gl.addColorStop(1, "rgba(255,210,120,0)"); g.fillStyle = gl; g.fillRect(-24, -40, 34, 36); g.globalCompositeOperation = "source-over"; }
    const corps = fant ? coul : "#E9E4FF", sombre = fant ? coul : "#2C2A5A";
    g.strokeStyle = sombre; g.lineWidth = 3; g.lineCap = "round"; g.beginPath();
    if (pose === 2) { g.moveTo(-2, -12); g.lineTo(-6, -2); g.moveTo(2, -12); g.lineTo(6, -5); } else { g.moveTo(-3, -12 * sq); g.lineTo(-4 - cr * 3, 0); g.moveTo(3, -12 * sq); g.lineTo(4 + cr * 3, 0); }
    g.stroke();
    g.fillStyle = sombre; g.beginPath(); g.ellipse(0, -18 * sq, 6.5, 8 * sq, 0, 0, 6.283); g.fill();                       // le corps (cape)
    g.fillStyle = fant ? coul : "#3B3878"; g.beginPath(); g.ellipse(-6.5, -19 * sq, 3.2, 4.5, 0, 0, 6.283); g.fill();     // le sac
    if (!fant) { g.fillStyle = "#FFD27A"; g.beginPath(); g.arc(-7, -20 * sq, 1.9, 0, 6.283); g.fill(); }                   // la lanterne
    g.fillStyle = corps; g.beginPath(); g.arc(1, -30 * sq + (pose === 2 ? -1 : 0), 5.2, 0, 6.283); g.fill();                // la tête
    if (!fant) { g.fillStyle = "#2C2A5A"; g.fillRect(3, -31 * sq, 1.6, 1.6); }
    // l'écharpe qui flotte (lumineuse)
    g.strokeStyle = fant ? coul : CYAN; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-2, -25 * sq); const v = pose === 2 ? 9 : 4; g.quadraticCurveTo(-8, -26 * sq + Math.sin(tt * 7) * 2, -10 - v, -23 * sq + Math.sin(tt * 9) * 2.5); g.stroke();
    if (pose === 2 && !fant) { g.strokeStyle = sombre; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-4, -22); g.lineTo(-10, -30); g.moveTo(4, -22); g.lineTo(10, -29); g.stroke(); }
    g.restore();
  }
  /** un grand oiseau qui plane au loin (ailes qui battent lentement, bord des ailes lumineux) */
  function oiseau(g, x, y, k, ph, a) {
    const b = Math.sin(ph) * .5; g.save(); g.translate(x, y); g.scale(k, k); g.globalAlpha = a;
    g.fillStyle = "#1A1440"; g.strokeStyle = "rgba(255,140,220,.55)"; g.lineWidth = 1;
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * 14, -10 - b * 14, s * 34, -4 - b * 22); g.quadraticCurveTo(s * 18, 2, 0, 4); g.closePath(); g.fill(); g.stroke(); }
    g.beginPath(); g.ellipse(0, 1, 9, 3.2, 0, 0, 6.283); g.fill(); g.beginPath(); g.moveTo(8, 0); g.lineTo(15, -1); g.lineTo(8, 2.5); g.fill();
    g.beginPath(); g.moveTo(-8, 1); g.lineTo(-18, -2 + b * 4); g.lineTo(-17, 4); g.fill();
    g.restore();
  }

  /* ---------- les sons : discrets, synthétisés (aucune musique de film) ---------- */
  function sonMontagnes() {
    let ac = null; try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ac = new AC(); } catch (e) { return null; }
    let bruit = null; try { bruit = ac.createBuffer(1, ac.sampleRate * .5, ac.sampleRate); const d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch (e) { bruit = null; }
    const souffle = (t0, d, f, q, vol, f2) => { if (!bruit) return; try { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + t0; s.buffer = bruit; b.type = "bandpass"; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + d); b.Q.value = q;
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(b); b.connect(g); g.connect(ac.destination); s.start(t); s.stop(t + d + .02); } catch (e) { /* muet */ } };
    const note = (f1, f2, d, type, vol, t0) => { try { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + (t0 || 0); o.type = type || "sine"; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + d);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .05, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + d + .05); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .08); } catch (e) { /* muet */ } };
    const GAMME = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];   // pentatonique : des cloches de verre
    let ch = null, chG = null;
    return {
      charge(c) { try { if (!ch) { ch = ac.createOscillator(); chG = ac.createGain(); ch.type = "triangle"; chG.gain.value = .0001; ch.connect(chG); chG.connect(ac.destination); ch.start(); }
        ch.frequency.setTargetAtTime(180 + c * 260, ac.currentTime, .02); chG.gain.setTargetAtTime(.018, ac.currentTime, .03); } catch (e) { /* muet */ } },
      stop() { try { if (chG) chG.gain.setTargetAtTime(.0001, ac.currentTime, .02); } catch (e) { /* muet */ } },
      saut(c) { souffle(0, .35, 500 + c * 600, 1.2, .16, 1600 + c * 900); },
      pose(i) { souffle(0, .09, 260, 1.5, .25); note(GAMME[i % GAMME.length], GAMME[i % GAMME.length] * 1.002, .5, "sine", .035, .02); },
      centre() { note(1046.5, 1046.5, .6, "sine", .045); note(1568, 1568, .7, "sine", .03, .08); },
      chute() { note(520, 110, .7, "sine", .06); souffle(0, .6, 1200, .8, .08, 300); },
      craque() { souffle(0, .05, 2600, 3, .12); },
      ecroule() { souffle(0, .8, 180, .7, .35, 60); souffle(.05, .4, 1400, 2, .1); },
      vent() { souffle(0, .9, 700, .6, .05, 1100); },
      pause() { try { ac.suspend(); } catch (e) { } }, reprise() { try { ac.resume(); } catch (e) { } },
      fin() { try { if (ch) ch.stop(); ac.close(); } catch (e) { } }
    };
  }

  /* ---------- le jeu à l'écran ---------- */
  let JEU = null;
  const NOUVEAU = { bouge: "🪨 Ce rocher monte et descend : il t'attend quand même", courant: "🍃 Un courant d'air chaud te portera plus loin", fragile: "⚠️ Rocher fissuré en face : ne traîne pas dessus, il s'écroule",
    vent: "🌬️ Du vent de côté : il pousse ton saut", glisse: "↔️ Ce rocher glisse de gauche à droite", tourne: "🔄 Ce rocher tourne sur lui-même : sa largeur change" };
  function ouvrirMontagnes() {
    if (JEU) return;
    styleMontagnes(); chargerFantomes();
    const o = document.createElement("div"); o.className = "mt-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Les montagnes flottantes");
    o.innerHTML = '<canvas class="mt-cv" aria-hidden="true"></canvas>' +
      '<div class="mt-hud"><span class="mt-p" aria-live="polite">⭐ 0</span><span class="mt-r">🪨 0</span><span class="mt-v" aria-label="Vies">❤️❤️❤️</span><button type="button" class="mt-x" aria-label="Fermer">✕</button></div>' +
      '<div class="mt-msg" aria-live="polite"></div><div class="mt-intro"></div><div class="mt-tourne" role="status">📱 Tourne ton téléphone en hauteur</div>';
    document.body.appendChild(o); document.body.classList.add("mt-ouvert");
    const cv = o.querySelector("canvas"), g = cv.getContext("2d", { alpha: false });
    const J = JEU = { o, cv, g, S: null, raf: 0, dernier: 0, acc: 0, W: 1, H: 1, dpr: 1, k: 1, s: 1, cx: 0, cy: 0, etat: "intro", pause: false, msgT: 0, flash: 0, appui: false,
      parts: new Array(70), np: 0, qual: 1, qn: 0, qs: 0, son: window.MT_SON_OFF || lire("versus.son") === "0" ? null : sonMontagnes(), amis: [], moisDepart: MOIS_K, palier: PALIER(),
      lut: {}, couches: {}, allume: {}, tombe: {}, vus: {}, runs: [], cur: false, nRun: 0, cout: 0, envoye: false, sa: null, glisse: null };
    for (let i = 0; i < J.parts.length; i++) J.parts[i] = { x: 0, y: 0, vx: 0, vy: 0, v: 0, c: "#fff", r: 1, g: 0 };
    try { J.reduit = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("reduit"); } catch (e) { J.reduit = false; }
    const taille = () => { const r = o.getBoundingClientRect(); J.dpr = Math.min(1.5, window.devicePixelRatio || 1) * J.qual; J.W = r.width; J.H = r.height; cv.width = Math.round(J.W * J.dpr); cv.height = Math.round(J.H * J.dpr);
      J.s = clamp(J.W / 400, .8, 1.4); const k = J.s * J.dpr; J.couches = {}; if (Math.abs(k - J.k) > .01) { J.k = k; J.lut = {}; } };
    taille(); J.taille = taille; addEventListener("resize", taille);
    J.bas = e => { if (e.target.closest("button, .mt-intro, .mt-msg.fin")) return; if (J.etat !== "jeu") return; e.preventDefault(); repartir(J); J.appui = true; try { o.setPointerCapture(e.pointerId); } catch (x) { /* */ } };
    J.haut = () => { J.appui = false; };
    o.addEventListener("pointerdown", J.bas); addEventListener("pointerup", J.haut); addEventListener("pointercancel", J.haut);
    J.clavier = e => { if (e.key === "Escape" && e.type === "keydown") { fermerMontagnes(); return; }
      if ((e.code === "Space" || e.key === " ") && J.etat === "jeu") { e.preventDefault(); if (e.type === "keydown") repartir(J); J.appui = e.type === "keydown"; } };
    document.addEventListener("keydown", J.clavier); document.addEventListener("keyup", J.clavier);
    // au retour dans l'appli, la partie RESTE en pause (scène cachée) : bouton « Reprendre », puis elle ne repart qu'au prochain doigt posé (aucun saut lâché tout seul)
    J.visib = () => { if (document.visibilityState === "hidden") { if (J.etat === "jeu") pauseMt(J); else J.appui = false; if (J.son) { J.son.stop(); J.son.pause(); } } else if (J.son) J.son.reprise(); }; document.addEventListener("visibilitychange", J.visib);
    o.querySelector(".mt-x").addEventListener("click", () => fermerMontagnes());
    intro();
    J.raf = requestAnimationFrame(boucle);
  }
  const esc2 = t => typeof esc === "function" ? esc(t) : String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function intro() {
    const J = JEU, C = (window.MJ && MJ.courant && MJ.courant.type === "montagnes" && MJ.courant) || window.__MONTAGNES_C || null, K = (C && C.contenu) || {};
    const rec = +lire(CLE_RECORD) || 0, el = J.o.querySelector(".mt-intro");
    el.innerHTML = '<div class="mt-carte"><b class="mt-titre">' + esc2((K.ico || "🪨") + " " + (K.titre || "")) + "</b>" + (K.accroche ? "<p>" + esc2(K.accroche) + "</p>" : "") +
      '<p class="mt-geste">👆 Garde le doigt posé : la jauge monte, puis redescend. Lâche au bon moment pour sauter.</p>' +
      '<p class="mt-base ordi-clavier">⌨️ Au clavier : <kbd>Espace</kbd> maintenue = la jauge monte, relâche-la pour sauter</p>' +   // ⌨️ (10/12/2026) seulement en version ordinateur
      '<p class="mt-base">📏 Plus la jauge est pleine, plus tu sautes loin.</p>' +
      '<p class="mt-base">🪨 Pose-toi sur le rocher suivant : 1 point. Le trait bleu sur le rocher = le centre 🎯 : en plein centre, 1 point de plus.</p>' +
      '<p class="mt-base">❤️ 3 vies : trop court ou trop long, tu tombes dans les nuages et tu repars du dernier rocher.</p>' +
      '<p class="mt-base">🍃 Les courants d\'air portent plus loin. Plus haut, le vent, les rochers qui bougent… et ceux qui s\'effritent. Sans fin.</p>' +
      (K.regle && K.regle.length ? "<details class=\"mt-plus regle-plus\"><summary>📖 Toute la règle</summary><ul>" + K.regle.map(l => "<li>" + esc2(l) + "</li>").join("") + "</ul></details>" : "") +
      '<div class="avj-fant mj-fant" hidden></div>' +
      '<small>' + (rec ? "🏆 Ton record du mois : " + rec + " point" + (rec > 1 ? "s" : "") : "Première partie du mois") + (window.__MONTAGNES_SANS_ENVOI ? " · aperçu : rien n'est envoyé" : "") + "</small>" +
      '<button type="button" class="mt-go">🪨 Jouer</button></div>';
    el.classList.add("on"); J.etat = "intro"; majChoixFant();
    if (window.incAccueil) incAccueil(el.querySelector(".mt-carte") || el, 202705);   // 🌀 la 4e semaine : une faille s'est ouverte (js/42-incursions.js)
    el.querySelector(".mt-go").addEventListener("click", () => { el.classList.remove("on"); demarrer(); });
  }
  function moisCourant() { const d = new Date(); return d.getFullYear() * 100 + d.getMonth() + 1; }
  function demarrer() {
    const J = JEU; J.palier = PALIER(); J.couches = {}; J.S = M.nouvelle(); J.etat = "jeu"; J.acc = 0; J.dernier = 0; J.gR = J.gJ = 0; J.pause = false; J.attendDoigt = false; J.o.classList.remove("en-pause"); J.moisDepart = moisCourant(); J.S.mois = J.moisDepart; J.amis = amisFantomes(); J.envoye = false;
    J.runs = []; J.cur = false; J.nRun = 0; J.appui = false; J.allume = { 0: 0 }; J.tombe = {}; J.sa = null; J.glisse = null; J.chuteDe = null; J.vus = {}; J.cx = 0; J.cy = J.S.R[0].y; J.test = false;
    for (const k in J.lut) if (k[0] === "r") delete J.lut[k];
    maj(true); message("Garde le doigt posé… puis lâche !", 2.2);
    if (!window.__MONTAGNES_SANS_ENVOI) { const S = J.S;   // le jeton de départ : le serveur note SON heure maintenant (une partie sans départ noté, ou envoyée trop vite, ne compte pas)
      // le serveur renvoie un jeton propre à CETTE partie : relancer vite ne fait jamais perdre la partie précédente (elle garde le sien)
      S.depart = (async () => { try { const r = typeof posterAdmin === "function" ? await posterAdmin({ action: "montagnes", op: "debut" }, 15000) : null; return r && r.ok && r.jeton ? { ok: true, jeton: r.jeton } : { ok: false, message: r && r.erreur !== "reseau" && r.message || "" }; } catch (e) { return { ok: false, message: "" }; } })();
      S.depart.then(d => { if (!d.ok && JEU === J && J.S === S && J.etat === "jeu") message("⚠️ " + (d.message ? esc2(d.message) + " Cette partie se joue, mais elle ne comptera pas." : "Le départ n'a pas pu être noté (pas de réseau ?) : cette partie se joue, mais elle ne comptera pas."), 4); }); }
  }
  function codeAppuis(J) { return M.coder(J.runs.concat([J.nRun])); }
  function fermerMontagnes() {
    const J = JEU; if (!J) { window.__MONTAGNES_SANS_ENVOI = false; return; }
    if (J.etat === "jeu" && J.S && J.S.sauts && !J.S.fin && !J.envoye && !J.test) {   // partie arrêtée en cours : elle compte telle quelle (record local et serveur)
      const S = J.S, n = S.pts, ancien = +lire(CLE_RECORD) || 0; if (n > ancien || lire(CLE_RECORD) === null) ecrire(CLE_RECORD, String(Math.max(n, ancien)));
      try { if (typeof toast === "function") toast("🏁 Partie arrêtée : tes " + n + " point" + (n > 1 ? "s" : "") + " comptent"); } catch (e) { /* hors appli */ }
      envoyer(S, codeAppuis(J)); }
    window.__MONTAGNES_SANS_ENVOI = false; cancelAnimationFrame(J.raf);
    removeEventListener("resize", J.taille); removeEventListener("pointerup", J.haut); removeEventListener("pointercancel", J.haut);
    document.removeEventListener("keydown", J.clavier); document.removeEventListener("keyup", J.clavier); document.removeEventListener("visibilitychange", J.visib);
    if (J.son) J.son.fin(); J.o.remove(); document.body.classList.remove("mt-ouvert"); JEU = null;
  }
  function message(html, duree, fin) { const J = JEU; if (!J) return; const m = J.o.querySelector(".mt-msg"); m.className = "mt-msg" + (html ? " on" : "") + (fin ? " fin" : ""); m.innerHTML = "<span>" + html + "</span>"; J.msgT = duree || 1.4; }
  function boucle(now) {
    const J = JEU; if (!J) return; const t0 = performance.now();
    if (!J.dernier) J.grace = 6; else if (J.grace > 0) J.grace--;   // 6 images de grâce après un départ ou une reprise (la 1re image prépare les dessins)
    const brut = J.dernier ? (now - J.dernier) / 1000 : 1 / 60, dt = Math.min(IMG_MAX, brut); J.dernier = now;
    if (J.msgT > 0 && J.msgT < 90 && (J.msgT -= dt) <= 0) J.o.querySelector(".mt-msg").classList.remove("on");
    const tourne = J.tourneQ || (J.tourneQ = (() => { try { return matchMedia("(orientation: landscape) and (pointer: coarse) and (max-height: 560px)"); } catch (e) { return { matches: false }; } })());
    if (J.etat === "jeu" && !J.pause && !tourne.matches && brut > IMG_MAX && !(J.grace > 0)) pauseMt(J);   // l'appareil a figé plus de 0,25 s : pause, scène cachée (jamais de jeu au ralenti)
    else if (J.etat === "jeu" && !J.pause && !tourne.matches) {
      J.acc += dt; let n = 0; const S = J.S;
      // le temps n'est jamais jeté : jusqu'à 0,25 s de pas fixes rattrapés par image, chacun avec l'appui du moment (le serveur rejoue les mêmes pas)
      while (J.acc >= PAS && n < PAS_IMG) {
        const ap = J.auto ? J.auto(S) : J.appui;
        if (ap === J.cur) J.nRun++; else { J.runs.push(J.nRun); J.cur = ap; J.nRun = 1; }   // les appuis, tels que le serveur les rejouera
        M.pas(S, ap); J.acc -= PAS; n++; lireEv(J, S);
        if (S.fin) { finir(); break; } }
      if (J.etat === "jeu" && tropLent(J, brut, n * PAS)) pauseMt(J, LENT_MSG);
      maj();
      J.qn++; J.qs += dt; if (J.qn >= 60) { if (J.qs / J.qn > 1 / 40 && J.qual > .56) { J.qual = Math.max(.55, J.qual - .15); J.taille(); } J.qn = 0; J.qs = 0; }   // définition adaptative
    }
    particules(J, dt); if (J.flash > 0) J.flash -= dt * 2.5;
    dessiner(J, now / 1000, dt);
    const c = performance.now() - t0; J.cout = J.cout ? J.cout * .95 + c * .05 : c;
    J.raf = requestAnimationFrame(boucle);
  }
  /** la garde : si le jeu avance de moins de 85 % du temps réel pendant 3 s, l'appareil est trop lent (le jeu passerait au ralenti) : pause */
  function tropLent(J, reel, jeu) { J.gR = (J.gR || 0) + reel; J.gJ = (J.gJ || 0) + jeu; if (J.gR < 3) return false; const lent = J.gJ < .85 * J.gR; J.gR = J.gJ = 0; return lent; }
  /** la pause : scène cachée ; « Reprendre » remontre la scène, et la partie repart au prochain doigt posé (le moteur n'en sait rien : aucun pas pendant l'attente) */
  function pauseMt(J, pourquoi) {
    J.pause = true; J.attendDoigt = false; J.appui = false; J.o.classList.add("en-pause");
    message("⏸ " + (pourquoi || "En pause") + '<small><button type="button" class="mt-rep">▶ Reprendre</button></small>', 999, true);
    const b = J.o.querySelector(".mt-rep"); if (b) b.addEventListener("click", () => { J.o.classList.remove("en-pause"); J.attendDoigt = true; message("👆 Pose le doigt pour repartir", 999); });
  }
  function repartir(J) { if (!J.attendDoigt) return; J.attendDoigt = false; J.pause = false; J.dernier = 0; J.acc = 0; J.gR = J.gJ = 0; message("", 0); }
  function vibrer(p) { try { if (window.SONS && SONS.vibrer) SONS.vibrer(p); else if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* sans vibreur */ } }
  function bouffee(J, x, y, c, n, vy, gr) { if (J.reduit) n = Math.min(n, 4); for (let i = 0; i < n; i++) { const p = J.parts[J.np]; J.np = (J.np + 1) % J.parts.length; p.x = x + (Math.random() - .5) * 10; p.y = y; p.vx = (Math.random() * 2 - 1) * 70; p.vy = (vy || -60) * (.5 + Math.random()); p.v = 1; p.c = c; p.r = 1 + Math.random() * 1.6; p.g = gr || 0; } }
  function particules(J, dt) { for (let i = 0; i < J.parts.length; i++) { const p = J.parts[i]; if (p.v <= 0) continue; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.v -= dt * 1.1; } }
  function lireEv(J, S) {
    const E = S.ev, t = S.t * PAS;
    for (let i = 0; i < E.length; i++) {
      const k = E[i];
      if (k === "saut") { J.sa = Object.assign({}, S.sa); J.glisse = null; if (J.son) { J.son.stop(); J.son.saut(S.sa.c); } vibrer(8); const o = S.R[S.i]; if (o.fragile) J.tombe[o.k] = { t: S.t, part: 1 }; }
      else if (k === "atterri" || k === "centre") { const o = S.R[S.i]; J.allume[o.k] = S.t; delete J.allume[o.k - 5]; delete J.tombe[o.k - 5];   /* rien ne s’accumule pendant une longue partie */ const sx = J.sa ? M.enVol(J.sa, (S.t - J.sa.t0) * PAS).x : o.x; J.glisse = { dx: sx - o.x - M.dxR(o, t), t: S.t };
        if (J.tombe[o.k - 1] && J.tombe[o.k - 1].part) { J.tombe[o.k - 1] = { t: S.t, chute: 1 }; if (J.son) J.son.ecroule(); }   // le rocher fissuré qu'on vient de quitter s'écroule derrière nous
        bouffee(J, sx, o.y + M.dyR(o, t), k === "centre" ? CYAN : VERT, k === "centre" ? 16 : 8, -90);
        if (J.son) { J.son.pose(S.i); if (k === "centre") J.son.centre(); } vibrer(k === "centre" ? [12, 30, 12] : 12);
        if (k === "centre") message("🎯 En plein centre ! +2", 1.1);
        nouveautes(J, S); if (S.i % 50 === 0) message("🌿 Rocher " + S.i + " ! La forêt chante pour toi.", 1.6); }
      else if (k === "repose") { J.sa = null; message("🪶 Trop court : tu retombes sur ton rocher", 1.2); }
      else if (k === "chute" || k === "effrite") { if (J.son) { J.son.stop(); J.son.chute(); if (k === "effrite") J.son.ecroule(); } vibrer([50, 40, 80]); if (!J.reduit) J.flash = 1;
        const o = S.R[S.i]; J.chuteDe = { t: S.t, x: o.x + M.dxR(o, t), y: o.y + M.dyR(o, t), eff: k === "effrite", sa: k === "chute" ? J.sa : null }; if (k === "effrite") { J.tombe[o.k] = { t: S.t, chute: 1 }; bouffee(J, o.x, o.y + 10, "#8C86C8", 14, 40, 500); }
        message((k === "effrite" ? "💥 Le rocher s'est écroulé" : "💨 Raté… tu tombes dans les nuages") + " · −1 ❤️", 1.5); maj(true); }
      else if (k === "retour") { J.sa = null; J.chuteDe = null; delete J.tombe[S.R[S.i].k]; J.allume[S.i] = S.t; message(S.vies === 1 ? "❤️ Dernière vie : courage !" : "🪨 Tu repars de ton dernier rocher", 1.3); }
    }
    E.length = 0;
  }
  function nouveautes(J, S) {   // la première fois qu'on voit un nouveau piège, une bulle l'explique (une seule fois par partie)
    const n = S.R[S.i + 1], o = S.R[S.i]; if (!n) return;
    const dit = (cle, cond) => { if (cond && !J.vus[cle]) { J.vus[cle] = 1; message(NOUVEAU[cle], 2.6); return true; } return false; };
    dit("fragile", n.fragile) || dit("bouge", n.bouge) || dit("courant", n.courant) || dit("vent", n.vent) || dit("glisse", n.glisse) || dit("tourne", n.tourne);
    if (n.vent && J.son) J.son.vent();
  }
  let HUD_K = "";
  function maj(force) {
    const J = JEU, S = J.S; if (!S) return;
    const k = S.pts + "|" + S.i + "|" + S.vies; if (k === HUD_K && !force) return; HUD_K = k;
    const q = s => J.o.querySelector(s);
    q(".mt-p").textContent = "⭐ " + S.pts; q(".mt-r").textContent = "🪨 " + S.i; q(".mt-v").textContent = "❤️".repeat(Math.max(0, S.vies)) + "🤍".repeat(Math.max(0, VIES - Math.max(0, S.vies)));
  }
  function finir() {
    const J = JEU, S = J.S; J.etat = "fin"; J.appui = false; if (J.son) J.son.stop();
    const n = S.pts, ancien = +lire(CLE_RECORD) || 0, record = n > ancien || lire(CLE_RECORD) === null; if (record && !J.test) ecrire(CLE_RECORD, String(Math.max(n, ancien)));
    const passe = autresSrc().filter(a => +a.n < n).map(a => a.nom), apercu = !!window.__MONTAGNES_SANS_ENVOI;
    if (apercu && !J.test && n > 0 && (!MON_APERCU || n > MON_APERCU.n)) MON_APERCU = { n, r: S.rec, f: M.coder(M.fantDeltas(S.fant)) };   // aperçu : « mon record » le temps de l'aperçu (jamais gardé)
    message('<span class="mt-k">' + (S.fin ? "❤️ Plus de vies" : "🏁 Partie arrêtée") + "</span><b class=\"mt-n\">⭐ " + n + "</b><span>point" + (n > 1 ? "s" : "") + " · 🪨 rocher " + S.rec + " atteint · 🎯 " + S.centres + " centre" + (S.centres > 1 ? "s" : "") + "</span>" +
      "<span>" + (record && n > ancien ? (ancien ? "🏆 Nouveau record ! (avant : " + ancien + " points)" : "🏁 Ta première partie") : "Record du mois : " + ancien + " points") + "</span>" +
      (passe.length ? "<small>🌿 Tu passes devant " + passe.map(esc2).join(", ") + "</small>" : "") +
      (apercu || J.test || typeof htmlProchainMJ !== "function" ? "" : htmlProchainMJ("montagnes", n, ancien)) +   // 🎯 prochain palier (Théo, 12/12/2026 ; js/9-minijeux.js)
      '<small class="mt-env">' + (apercu ? "Aperçu : cette partie n'est envoyée nulle part." : "⏳ Envoi de ta partie…") + "</small>" +
      '<span class="mt-bts"><button type="button" class="mt-rejouer">↻ Rejouer</button><button type="button" class="mt-fermer">Fermer</button></span>' +
      (typeof sigLien === "function" && !apercu ? sigLien("grand · montagnes", "🪨 Les montagnes flottantes (grand jeu)") : ""), 999, true);   // 🐞 10/12 (Théo) : « Un souci ? », discret, sous le résultat (js/signaler.js), jamais en aperçu admin
    J.o.querySelector(".mt-rejouer").addEventListener("click", () => { message("", 0); demarrer(); });
    J.o.querySelector(".mt-fermer").addEventListener("click", () => fermerMontagnes());
    if (!J.test) envoyer(S, codeAppuis(J));
  }
  async function envoyer(S, appuis) {
    const J = JEU; if (J) J.envoye = true;
    if (window.__MONTAGNES_SANS_ENVOI || !S.sauts) return;   // aperçu admin : la partie ne part jamais au serveur
    // la réponse s'écrit sur l'écran de fin de CETTE partie ; si l'on a déjà relancé, elle est signalée dans une bulle (« partie précédente »)
    const el = () => JEU && JEU.S === S ? document.querySelector(".mt-msg.fin .mt-env") : null;
    const dire = txt => { const e0 = el(); if (e0) e0.textContent = txt; else if (JEU && JEU.etat === "jeu") message("Partie précédente : " + esc2(txt), 3.5); else { try { if (typeof toast === "function") toast("Partie précédente : " + txt); } catch (x) { /* hors appli */ } } };
    const d = S.depart ? await S.depart : null;
    if (!d || !d.ok) { dire("⚠️ " + (d && d.message ? d.message + " Elle ne compte pas." : "Le départ de cette partie n'a pas été noté (pas de réseau) : elle ne compte pas. Rejoue avec du réseau.")); return; }
    let r = null;
    try { r = typeof posterAdmin === "function" ? await posterAdmin({ action: "montagnes", op: "partie", points: S.pts, mois: S.mois || MOIS_K, jeton: d.jeton, appuis, regles: 2, app: typeof appareilJeu === "function" ? appareilJeu() : "" }, 20000) : null; } catch (e) { r = null; }
    if (r && r.ok) { if (r.record) chargerFantomes(true);   // 👻 mon nouveau record devient mon fantôme
      dire("✅ " + (r.message || "Partie enregistrée.") + (typeof r.total === "number" && Array.isArray(r.paliers) ? " · ensemble : " + r.total + " / " + r.paliers[r.paliers.length - 1] + " points" : "") + (r.manque ? " · " + r.manque : "") + (r.mesEssais > 0 ? " · ✋ " + (typeof texteEssais === "function" ? texteEssais(r.mesEssais) : r.mesEssais + " essais") + " ce mois-ci" : ""));
      FANT_T = 0; try { if (typeof chargerMJ === "function") chargerMJ(true); } catch (x) { /* plus tard */ } }
    else dire("⚠️ " + (r && r.erreur === "reseau" ? "Pas de réseau : cette partie n'est pas partie. Rejoue quand le réseau revient." : (r && r.message) || "Le serveur n'a pas reçu cette partie : rejoue."));
  }

  /* ---------- le dessin d'une image ---------- */
  function couche(J, cle, f) { let c = J.couches[cle]; if (!c) c = J.couches[cle] = f(); return c; }
  function dessiner(J, ts, dt) {
    const g = J.g, S = J.S, dpr = J.dpr, W = J.W, H = J.H, pal = J.palier;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.drawImage(couche(J, "ciel" + pal, () => ciel(J, pal)), 0, 0, W, H);
    const T = S ? S.t + J.acc / PAS : ts / PAS, t = T * PAS, s = J.s;
    // la caméra suit l'explorateur (un peu en avance), et en hauteur le milieu entre son rocher et le suivant
    let px = 0, py = 40, pose = 0, ch = 0;
    if (S) {
      const o = S.R[S.i], n = S.R[S.i + 1];
      if (S.etat === "vol" && S.sa) { const P = M.enVol(S.sa, t - S.sa.t0 * PAS); px = P.x; py = P.y; pose = 2; }
      else if (S.etat === "chute" && J.chuteDe) { const d = (T - J.chuteDe.t) * PAS; if (J.chuteDe.sa) { const P = M.enVol(J.chuteDe.sa, t - J.chuteDe.sa.t0 * PAS); px = P.x; py = P.y; } else { px = J.chuteDe.x; py = J.chuteDe.y + 500 * d * d; } pose = 3; }
      else { px = o.x + M.dxR(o, t); py = o.y + M.dyR(o, t); if (J.glisse) { const u = clamp((T - J.glisse.t) * PAS / .14, 0, 1); px += J.glisse.dx * (1 - u); if (u >= 1) J.glisse = null; } pose = S.etat === "charge" ? 1 : 0; ch = S.c;
        if (o.effrite && S.etat !== "chute") { const f = S.ft / o.effrite; if (f > .3 && !J.reduit) { px += (Math.random() - .5) * (f - .3) * 7; } } }
      const vx = (S.etat === "chute" ? (J.chuteDe ? J.chuteDe.x : px) : px) + 60, vy = S.etat === "chute" ? o.y : (o.y + (n ? n.y : o.y)) / 2;
      J.cx += (vx - J.cx) * Math.min(1, dt * 3.2); J.cy += (vy - J.cy) * Math.min(1, dt * 2);
    } else { J.cx = ts * 25; J.cy = 20; }
    const sx = x => (x - J.cx) * s + W * .4, sy = y => (y - J.cy) * s + H * .5;
    // parallaxe : montagnes lointaines, puis plus proches, puis les oiseaux
    const B1 = couche(J, "b1" + pal, () => bande(J, 1, pal)), B2 = couche(J, "b2" + pal, () => bande(J, 0, pal));
    for (const [B, f, dyp, al] of [[B1, .08, .05, .7], [B2, .22, .12, .9]]) { const off = ((J.cx * f * s) % B.w + B.w) % B.w, yy = -J.cy * dyp * s; g.globalAlpha = al; g.drawImage(B.c, -off, yy, B.w, H); g.drawImage(B.c, B.w - off, yy, B.w, H); } g.globalAlpha = 1;
    { const I = window.incursionDe && incursionDe(202705); if (I) I.dessiner(g, J, ts); }   // 🌀 la 4e semaine : les courants de l'Odyssée et une galère au loin, derrière les rochers (décor seulement)
    const nb = pal >= 2 ? 4 : 2;
    for (let i = 0; i < nb; i++) { const proche = pal >= 2 && i >= 2, k = proche ? .9 + i * .1 : .45 + i * .15, vit = proche ? 26 : 14, span = W + 200;
      const x = (((i * 173 + ts * vit - J.cx * (proche ? .3 : .1) * s) % span) + span) % span - 100, y = H * (proche ? .26 + i * .05 : .18 + i * .07) + Math.sin(ts * .7 + i) * 8;
      oiseau(g, x, y, k * s, ts * (proche ? 2.4 : 1.6) + i, proche ? .95 : .7); }
    if (!S) return;
    // les rochers visibles (de l'avant-dernier aux trois suivants)
    for (const k in J.lut) if (k[0] === "r" && (+k.slice(1) < S.i - 3 || +k.slice(1) > S.i + 6)) delete J.lut[k];   // pas de fuite : on oublie les dessins des rochers loin derrière
    const i0 = Math.max(0, S.i - 2), i1 = S.i + 4; M.roc(S, i1);
    for (let k = i0; k <= i1; k++) {
      const o = S.R[k], L = rocherLutin(J, o); let x = sx(o.x + M.dxR(o, t)), y = sy(o.y + M.dyR(o, t));
      if (x < -L.w * s || x > W + L.w * s) continue;
      const tb = J.tombe[k]; let alpha = 1;
      if (tb && tb.chute) { const d = (T - tb.t) * PAS; y += 420 * d * d * s; alpha = Math.max(0, 1 - d / 1.4); if (alpha <= 0) continue; }
      else if (k === S.i && o.effrite && (S.etat === "sol" || S.etat === "charge")) { const f = S.ft / o.effrite; if (f > .3 && !J.reduit) { x += (Math.random() - .5) * (f - .3) * 7 * s; y += (Math.random() - .5) * (f - .3) * 3 * s; }
        if (f > .35 && Math.random() < f * .5) bouffee(J, o.x + (Math.random() - .5) * o.hw * 1.6, o.y + 8, "#6E68A8", 1, 30, 600);
        if (f > .35 && J.son && Math.random() < f * .08) J.son.craque(); }
      const sc = o.tourne ? M.hwR(o, t) / o.hw : 1;
      // la cascade (derrière le rocher), qui coule
      if (L.cascade && alpha > .5) { const cxw = x + L.cascade * s * sc, hh = 170 * s, gr = g.createLinearGradient(0, y, 0, y + hh); gr.addColorStop(0, "rgba(190,235,255,.55)"); gr.addColorStop(1, "rgba(190,235,255,0)");
        g.fillStyle = gr; g.fillRect(cxw - 2.5 * s, y + 4 * s, 5 * s, hh); g.strokeStyle = "rgba(240,250,255,.5)"; g.lineWidth = 1; g.setLineDash([6 * s, 9 * s]); g.lineDashOffset = -ts * 60 * s; g.beginPath(); g.moveTo(cxw, y + 6 * s); g.lineTo(cxw, y + hh * .8); g.stroke(); g.setLineDash([]); }
      g.globalAlpha = alpha; g.drawImage(L.c, x - L.ox * s * sc, y - L.oy * s, L.w * s * sc, L.h * s);
      // animations réduites (05/12) : le rocher fissuré ne tremble pas ; une barre fixe sous lui dit le temps qui reste avant qu'il s'écroule
      if (J.reduit && k === S.i && o.effrite && (S.etat === "sol" || S.etat === "charge")) { const f = clamp(S.ft / o.effrite, 0, 1), bw = 46 * s, by = y + 26 * s;
        g.fillStyle = "rgba(20,10,40,.75)"; g.fillRect(x - bw / 2 - 1, by - 1, bw + 2, 6 * s + 2); g.fillStyle = f > .6 ? "#FF6B6B" : "#FFC56B"; g.fillRect(x - bw / 2, by, bw * (1 - f), 6 * s); }
      // le centre du rocher (+1 en s'y posant) : une lentille lumineuse
      if (k > S.i || (k === S.i && S.etat === "vol")) { const cw = M.CENTRE * M.hwR(o, t) * s; g.fillStyle = "rgba(95,242,230,.55)"; g.beginPath(); g.ellipse(x, y - 1, cw, 2.2 * s, 0, 0, 6.283); g.fill(); }
      if (o.tourne) { g.strokeStyle = "rgba(156,123,255,.6)"; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y + 22 * s, 7 * s, ts * 3, ts * 3 + 4.6); g.stroke(); }
      // les plantes qui s'allument quand on se pose (le 1er palier : elles brillent toutes un peu)
      const al = J.allume[k], base = pal >= 1 ? .35 : 0, lum = al !== undefined ? Math.min(1, (T - al) * PAS * 3) : 0;
      if (lum > 0 || base > 0) { g.globalCompositeOperation = "lighter"; for (const p of L.plantes) { const a = Math.max(base, lum) * (.75 + .25 * Math.sin(ts * 2 + p.x)) * alpha; g.globalAlpha = a; const r = 14 * s; g.drawImage(lueur(J, p.c), x + p.x * s * sc - r, y + p.y * s - r, 2 * r, 2 * r); } g.globalCompositeOperation = "source-over"; }
      g.globalAlpha = 1;
      // vent et courant d'air entre ce rocher et le précédent (le saut qui y mène)
      if (k === S.i + 1 && k > 0) { const p = S.R[k - 1], xa = sx(p.x + p.hw), xb = sx(o.x - o.hw), ym = sy((p.y + o.y) / 2) - 70 * s;
        if (o.vent && xb > xa) { const dir = o.vent > 0 ? 1 : -1, len = xb - xa, f = Math.abs(o.vent) / 90; g.strokeStyle = "rgba(200,230,255," + (.25 + .35 * f).toFixed(2) + ")"; g.lineWidth = 1.4;
          for (let j = 0; j < 6; j++) { const u = ((ts * (.6 + f) * dir + j / 6) % 1 + 1) % 1, xx = xa + u * len, yy = ym + (j - 2.5) * 16 * s; g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx + dir * 18 * s, yy - 2 * s); g.lineTo(xx + dir * 13 * s, yy - 5 * s); g.stroke(); } }
        if (o.courant && xb > xa) { const xm = (xa + xb) / 2, gr = g.createLinearGradient(0, ym + 160 * s, 0, ym - 60 * s); gr.addColorStop(0, "rgba(124,255,176,0)"); gr.addColorStop(.5, "rgba(124,255,176,.16)"); gr.addColorStop(1, "rgba(124,255,176,0)");
          g.fillStyle = gr; g.fillRect(xm - 30 * s, ym - 60 * s, 60 * s, 220 * s); g.fillStyle = "rgba(160,255,200,.8)"; for (let j = 0; j < 7; j++) { const u = ((ts * .5 + j / 7) % 1), yy = ym + 150 * s - u * 210 * s; g.beginPath(); g.arc(xm + Math.sin(ts * 2 + j) * 14 * s, yy, 1.8 * s, 0, 6.283); g.fill(); } } }
    }
    // les fantômes des amis (silhouettes pâles) et leurs drapeaux sur leur rocher record
    const dejaDrapeau = {}, dejaNom = {};   // plusieurs amis sur le même rocher : drapeaux et prénoms décalés selon le rang (jamais superposés)
    for (const A of J.amis) {
      if (A.r >= i0 && A.r <= i1) { const o = M.roc(S, A.r), rg = dejaDrapeau[A.r] = (dejaDrapeau[A.r] || 0) + 1, x = sx(o.x + M.dxR(o, t)) + (o.hw - 10) * s * .8 - (rg - 1) * 26 * s, y = sy(o.y + M.dyR(o, t)) - (rg - 1) * 13 * s;
        g.strokeStyle = "#E9E4FF"; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 34 * s); g.stroke(); g.fillStyle = A.hex; g.beginPath(); g.moveTo(x, y - 34 * s); g.lineTo(x + 18 * s, y - 29 * s); g.lineTo(x, y - 23 * s); g.fill();
        g.font = "700 " + Math.round(10 * s + 1) + "px system-ui,sans-serif"; g.textAlign = "center"; g.fillStyle = "#E9E4FF"; g.fillText(A.lab || A.nom, x + 4 * s, y - 38 * s); }
      const F = ouEstFantome(A, S, T, S.i); if (!F) continue;
      perso(g, sx(F.x), sy(F.y), s * 1.45, F.vol === 2 ? 3 : F.vol ? 2 : 0, 0, ts, A.hex, .38 * F.a);
      if (F.vol !== 2) { const rn = dejaNom[F.k] = (dejaNom[F.k] || 0) + 1; g.font = "600 " + Math.round(9 * s + 1) + "px system-ui,sans-serif"; g.textAlign = "center"; g.fillStyle = "rgba(233,228,255,.55)"; g.fillText(A.lab || A.nom, sx(F.x), sy(F.y) - (56 + (rn - 1) * 12) * s); }
    }
    // la trajectoire, montrée seulement pendant les 3 premiers sauts
    if (S.etat === "charge" && S.i < 3) { const o = S.R[S.i], n = S.R[S.i + 1], v = M.VMIN + (M.VMAX - M.VMIN) * S.c, sa = { x0: o.x + M.dxR(o, t), y0: o.y + M.dyR(o, t), vx: v * M.CX, vy: v * M.SY, ax: n.vent, g: n.courant ? M.G * .8 : M.G };
      g.fillStyle = "rgba(230,251,255,.6)"; for (let j = 1; j < 22; j++) { const P = M.enVol(sa, j * .045); if (P.vy > 0 && P.y > n.y + 60) break; g.beginPath(); g.arc(sx(P.x), sy(P.y), 2 * s, 0, 6.283); g.fill(); } }
    // l'explorateur
    if (S.etat !== "fin") { const a = S.etat === "chute" ? Math.max(0, 1 - (T - (J.chuteDe ? J.chuteDe.t : T)) * PAS / M.CHUTE) : 1; perso(g, sx(px), sy(py), s * 1.45, pose, ch, ts, null, a); }
    // la jauge de saut, au-dessus de la tête
    if (S.etat === "charge" || S.etat === "sol") { const X = sx(px), Y = sy(py) - 72 * s, w = 74 * s, hgt = 11 * s, c = S.etat === "charge" ? S.c : 0;
      g.fillStyle = "rgba(6,11,28,.75)"; g.fillRect(X - w / 2 - 2, Y - 2, w + 4, hgt + 4);
      const gr = g.createLinearGradient(X - w / 2, 0, X + w / 2, 0); gr.addColorStop(0, VIOLET); gr.addColorStop(.6, CYAN); gr.addColorStop(1, ROSE); g.fillStyle = gr; g.fillRect(X - w / 2, Y, w * c, hgt);
      g.strokeStyle = "rgba(230,251,255,.7)"; g.lineWidth = 1; g.strokeRect(X - w / 2 - .5, Y - .5, w + 1, hgt + 1);
      if (S.etat === "charge" && J.son) J.son.charge(c); }
    // particules : spores qui flottent, éclats, gerbes de lumière
    g.globalCompositeOperation = "lighter";
    for (let i = 0; i < J.parts.length; i++) { const p = J.parts[i]; if (p.v <= 0) continue; g.globalAlpha = Math.min(1, p.v); g.fillStyle = p.c; g.beginPath(); g.arc(sx(p.x), sy(p.y), p.r * s, 0, 6.283); g.fill(); }
    g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
    if (!J.reduit && Math.random() < .18) bouffee(J, J.cx + (Math.random() - .3) * W / s, J.cy + (Math.random() - .2) * H * .5 / s, Math.random() < .5 ? CYAN : ROSE, 1, -14, 0);
    // la mer de nuages au premier plan, et le rouge d'une chute
    const nu = couche(J, "nuages", () => toile(W, H * .3, J.dpr, x => { const gr = x.createLinearGradient(0, 0, 0, H * .3); gr.addColorStop(0, "rgba(140,130,215,0)"); gr.addColorStop(1, "rgba(160,150,230,.55)"); x.fillStyle = gr; x.fillRect(0, 0, W, H * .3);
      x.fillStyle = "rgba(200,190,255,.12)"; for (let i = 0; i < 9; i++) { x.beginPath(); x.ellipse(i * W / 8, H * .3 - 10, W / 7, 26, 0, 0, 6.283); x.fill(); } }));
    g.drawImage(nu, 0, H * .7 + Math.sin(ts * .5) * 4, W, H * .3);
    if (J.flash > 0) { g.fillStyle = "rgba(255,90,140," + (Math.max(0, J.flash) * .22).toFixed(3) + ")"; g.fillRect(0, 0, W, H); }
  }
  function styleMontagnes() {
    if (document.getElementById("mt-style")) return;
    const s = document.createElement("style"); s.id = "mt-style";
    s.textContent = ".mt-ov{position:fixed;inset:0;z-index:9000;background:#060B1C;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden;color:#E6FBFF;font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
      ".mt-cv{position:absolute;inset:0;width:100%;height:100%;display:block}.mt-ov.en-pause .mt-cv{visibility:hidden}.mt-rep{margin-top:8px;padding:10px 16px;border-radius:12px;border:0;background:#7FE8FF;color:#06203A;font:800 15px system-ui,sans-serif}" +
      ".mt-hud{position:absolute;top:calc(env(safe-area-inset-top,0px) + 8px);left:10px;right:10px;display:flex;align-items:center;gap:6px;pointer-events:none;font:800 14px/1 system-ui,sans-serif;z-index:3}" +
      ".mt-hud span{background:rgba(6,11,28,.82);border:1px solid #2B3A75;color:#E6FBFF;padding:7px 9px;border-radius:999px;font-variant-numeric:tabular-nums;white-space:nowrap}.mt-p{color:#5FF2E6!important}.mt-v{margin-left:auto}" +
      ".mt-x{pointer-events:auto;width:38px;height:38px;flex:none;border-radius:50%;border:1px solid #2B3A75;background:rgba(6,11,28,.85);color:#E6FBFF;font-size:15px}" +
      ".mt-msg{position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 58px);transform:translate(-50%,0) scale(.92);opacity:0;transition:opacity .2s,transform .2s;pointer-events:none;z-index:4;text-align:center;width:min(92vw,380px);" +
      "font:700 15px/1.3 system-ui,sans-serif;color:#E6FBFF;background:rgba(8,14,36,.92);border:1px solid #3B4FA0;border-radius:14px;padding:9px 12px;box-shadow:0 0 18px rgba(95,242,230,.18)}" +
      ".mt-msg.on{opacity:1;transform:translate(-50%,0) scale(1)}.mt-msg:not(.on){visibility:hidden}" +
      ".mt-msg.fin{top:50%;transform:translate(-50%,-50%)!important;pointer-events:auto;padding:18px 16px;max-height:calc(100% - 80px);overflow-y:auto}.mt-msg.fin>span{display:flex;flex-direction:column;gap:7px;align-items:center}" +
      ".mt-msg small{display:block;font:600 13px/1.35 system-ui,sans-serif;color:#A9C4E8}" +
      ".mt-k{font:700 12px system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#FF9BD2}.mt-n{font:800 54px/1 system-ui,sans-serif;color:#5FF2E6;text-shadow:0 0 18px rgba(95,242,230,.5)}" +
      ".mt-bts{display:flex!important;flex-direction:row!important;gap:10px;margin-top:6px}.mt-bts button,.mt-go{min-width:110px;min-height:44px;padding:12px 16px;border-radius:12px;border:1px solid #3B4FA0;background:#101A44;color:#E6FBFF;font:800 15px system-ui,sans-serif}" +
      ".mt-bts .mt-rejouer,.mt-go{background:#5FF2E6;border-color:#2FB8AE;color:#06122A}" +
      ".mt-intro{position:absolute;inset:0;z-index:5;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(4,8,22,.62)}.mt-intro.on{display:flex}" +
      ".mt-carte{display:flex;flex-direction:column;gap:10px;align-items:center;max-width:360px;max-height:100%;overflow-y:auto;background:rgba(10,18,46,.96);border:1px solid #3B4FA0;border-radius:16px;padding:20px 18px;text-align:center;box-shadow:0 0 30px rgba(95,242,230,.15)}" +
      ".mt-titre{font:800 23px/1.2 system-ui,sans-serif;color:#5FF2E6}.mt-carte p{margin:0;color:#CFE3FF;font:500 14px/1.4 system-ui,sans-serif}.mt-carte ul{margin:0;padding:0 0 0 18px;text-align:left;display:grid;gap:6px;font:500 13.5px/1.4 system-ui,sans-serif;color:#CFE3FF}" +
      ".mt-base{font:600 13.5px/1.4 system-ui,sans-serif!important;color:#E6FBFF!important}.mt-plus{text-align:left;color:#CFE3FF;font:500 13px/1.4 system-ui,sans-serif}.mt-plus summary{cursor:pointer;font-weight:700;min-height:28px}" +
      ".mt-carte small{color:#A9C4E8;font:600 12.5px/1.35 system-ui,sans-serif}.mt-geste{font:700 14px/1.4 system-ui,sans-serif!important;color:#FF9BD2!important}" +
      ".mt-tourne{position:absolute;inset:0;z-index:8;display:none;align-items:center;justify-content:center;text-align:center;padding:20px;background:rgba(4,8,22,.95);font:800 20px/1.3 system-ui,sans-serif;color:#E6FBFF}" +
      "@media (orientation:landscape) and (pointer:coarse) and (max-height:560px){.mt-tourne{display:flex}}" +
      "@media (max-width:374px){.mt-hud{gap:4px;font-size:12.5px}.mt-hud span{padding:6px 6px}}body.mt-ouvert>*:not(.mt-ov){visibility:hidden;content-visibility:hidden}@media (prefers-reduced-motion:reduce){.mt-msg{transition:none}}";
    document.head.appendChild(s);
  }

  window.ouvrirMontagnes = ouvrirMontagnes; window.fermerMontagnes = fermerMontagnes;
  // accès de test : seulement sous un navigateur de test (navigator.webdriver) ; jamais chez un joueur (pas de pilote automatique depuis la console, même en posant une variable)
  if (!(typeof navigator !== "undefined" && navigator.webdriver)) return;
  window.__MT = () => JEU;
  window.__MT_MOTEUR = M;
  window.__MT_SIM = (niv, graine, maxS) => simuler(niv, graine, maxS);
  window.__MT_PILOTE = (niv, graine) => { if (JEU) JEU.auto = niv ? pilote(niv, graine) : null; };
  window.__MT_ALLER = k => { const J = JEU, S = J && J.S; if (!S) return; J.test = true; M.roc(S, k + 3); S.i = k; S.rec = Math.max(S.rec, k); S.etat = "sol"; S.ft = 0; S.h = 0; S.c = 0; S.sa = null; J.cx = S.R[k].x; J.cy = S.R[k].y; maj(true); };
  window.__MT_FANT = { preparer: preparerFantome, ouEst: ouEstFantome, amis: () => FANT_SRV, montres: () => (JEU && JEU.amis || []).map(a => ({ lab: a.lab, moi: a.moi, or: a.or, nom: a.nom })) };
})();
