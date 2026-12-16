/* Versus · 🔦 la fuite (grand jeu d'août 2027, Grand Prix du Monde à l'envers, 08/12/2026). Chargé à la demande (js/10-avent.js, chargerJeuFuite) : pour tout le monde
   le mois où le serveur en fait le grand jeu, et pour l'administrateur dans l'aperçu des grands jeux (rien n'est envoyé : window.__FU_SANS_ENVOI).
   Canvas 2D seulement : une petite ville la nuit, une rue à 3 couloirs vue d'en haut ; tout est dessiné ici, par nous (aucun nom, aucune créature ni aucun lieu tiré d'une œuvre).
   Deux gestes : GLISSER à gauche ou à droite (changer de couloir) et GARDER LE DOIGT APPUYÉ (la lampe, qui fait fuir les créatures de ton couloir et s'use).
   Les nouveautés arrivent une à une : les créatures et les piles (8 s), toute une rangée de créatures (15 s), les lampadaires qui clignotent puis s'éteignent (20 s),
   les failles qui retournent le monde (30 s), les créatures qui arrivent par derrière (40 s) ; la course accélère jusqu'à ce que même le meilleur se fasse attraper.
   CHAQUE COURSE EST DIFFÉRENTE : la route est tirée d'une graine donnée par le serveur au départ (le jeton) ; le moteur (sans dessin) est la copie EXACTE
   de celui du serveur (versus/Fuite.js) : le serveur rejoue chaque course à partir des seuls gestes et de cette graine (contrôlé par les tests).
   Fluidité : route, maisons, créatures, lampadaires et voile de nuit dessinés une fois puis recopiés (aucun flou ni ombre de canvas, aucun mélange de calques à chaque image),
   définition qui baisse toute seule si l'appareil peine. Aucun texte de règle du serveur ici (il arrive par MJ.courant.contenu). Aucun montant, seulement des mètres. */
(function () {
  "use strict";
/* 🔦 <<MOTEUR-FUITE · copie EXACTE dans js/28-fuite.js (appli) et versus/Fuite.js (serveur), contrôlée par les tests des deux côtés.
   Le jeu lui-même, sans aucun dessin : le téléphone joue avec, le serveur REJOUE la partie avec (mêmes gestes + même graine → mêmes mètres, au mètre près).
   Que des nombres ENTIERS (temps en pas de 1/60 s, distances en 1/16 de pixel du terrain) : aucun sinus, aucune horloge ; le hasard vient d'une GRAINE
   (le jeton de départ donné par le serveur), tirée par un générateur en entiers (mulberry32) : chaque partie est différente, le serveur la retrouve.
   Les 16 premières secondes sont les mêmes pour tous (le temps que le jeton arrive) : le hasard ne sert qu'aux rangées qui arrivent ensuite. */
function vsFuMoteur_() {
  const PAS = 1 / 60, VIES = 3, FX = 16, METRE = 48 * FX;
  /* les gestes : 0 = couloir de gauche, 1 = couloir de droite, 2 = lampe allumée, 3 = lampe éteinte, 4 = fin de la partie (rien) */
  const G_GAUCHE = 0, G_DROITE = 1, G_ALLUME = 2, G_ETEINT = 3, G_FIN = 4;
  /* vitesses (1/16 px par pas) : la course accélère de 1 tous les 1,8 s ; les créatures marchent vers toi, les traqueurs te rattrapent par derrière */
  const V0 = 72, VMAX = 176, ACC = 96, CV = 32, CC = 112;
  /* la lampe : la pile (100 = 1,7 s allumée), une pile ramassée en rend 40 ; la lampe fait fuir une créature de TON couloir à moins de BEAM devant toi */
  const PILE_MAX = 100, PILE_GAIN = 40, BEAM = 240 * FX, BEAM_VIS = 560 * FX;
  const BUDGET_H = 30, RECHARGE = 10, SPAWN = 680 * FX, BACK = 260 * FX, VIS_N = 640 * FX, INV = 75;
  /* les nouveautés, une à la fois (en pas) : créatures et piles, hordes (il faut la lampe), lampadaires qui s'éteignent, failles (le monde à l'envers),
     traqueurs (des créatures qui arrivent aussi par derrière) */
  const T_CREA = 480, T_HORDE = 900, T_NOIR = 1200, T_FAILLE = 1800, T_TRAQUE = 2400, T_HASARD = 1080;
  const tr = x => Math.trunc(x);
  /* le hasard à graine (FNV-1a puis mulberry32), en entiers */
  function semer(txt) { let h = 2166136261; const s = String(txt); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h | 0; }
  function tirer(S) { if (S.g === null) { S.g = semer('local'); S.sansGraine = 1; }
    let a = S.g = (S.g + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return (t ^ (t >>> 14)) >>> 0; }
  const alea = (S, n) => tirer(S) % n;
  /* l'ouverture, la même pour tous : [arrivée (pas), quoi, couloir] (o = obstacle, c = créature, p = pile) */
  const OUVERTURE = [[150, 'o', 1], [255, 'o', 0], [350, 'o', 0], [350, 'o', 2], [440, 'p', 1], [545, 'c', 1], [650, 'c', 0], [650, 'c', 2],
    [750, 'o', 1], [750, 'p', 2], [850, 'c', 0], [850, 'o', 2], [950, 'c', 0], [950, 'c', 1], [950, 'c', 2], [1040, 'p', 0], [1040, 'o', 1]];
  function nouvelle(o) {
    o = o || {};
    return { r: o.regles === 1 ? 1 : 2, t: 0, g: o.graine === undefined || o.graine === null ? null : semer(o.graine), sansGraine: 0, vies: VIES, fin: false,
      v: V0, dist: 0, l: 1, lampe: 0, pile: PILE_MAX, inv: 0, envers: 0, noir: 0, noirD: T_NOIR, noirF: T_NOIR + 150, obj: [], plan: [], nid: 0, taDer: 0, kOuv: 0,
      budget: PILE_MAX, faille: T_FAILLE, nFailles: 0, passees: 0, chassees: 0, piles: 0, chocs: 0, esquives: 0, ev: [] };
  }
  /** la vitesse au pas t */
  const vitesse = t => Math.min(VMAX, V0 + tr(t / ACC));
  /** l'écart (en pas) entre deux rangées qui arrivent : de 1,5 s au début à 0,37 s très loin */
  /** 15/12/2026 (Théo : « corrige 2027 », règles 2) : après 3 minutes (T_VITE), les dangers se resserrent 1,5 fois plus vite (l'écart suit une horloge
   *  qui va 1,5 fois plus vite, vt) : le meilleur tombe vers 5 min (avant 5 min 40) ; un bon joueur (≈ 2 min) ne voit rien changer. Règles 1 (l'ancienne
   *  appli, rejouée par le serveur) : inchangé. */
  const T_VITE = 10800, vt = (S, t) => S.r === 1 || t <= T_VITE ? t : T_VITE + tr((t - T_VITE) * 3 / 2);
  const ecart = t => t < 2880 ? 80 - tr(Math.max(0, t - T_HASARD) / 40) : Math.max(6, 35 - tr((t - 2880) / 700));
  /** le rayon que l'on voit autour de soi quand les lampadaires sont éteints (assez pour réagir : 0,6 s de course) */
  const rayonNoir = v => Math.max(190 * FX, v * 36);
  /** est-ce que l'objet o se voit (pour l'écran et pour les pilotes) : les yeux des créatures et les piles brillent toujours ;
   *  dans le noir, un obstacle ne se voit que près de toi, ou dans le faisceau de ta lampe (ton couloir) */
  function visible(S, o) {
    if (o.k === 'h') return o.d >= -BACK;
    if (o.d > VIS_N) return false;
    if (o.k !== 'o' || !S.noir) return true;
    if (o.d <= rayonNoir(S.v)) return true;
    return S.lampe && S.pile > 0 && o.l === S.l && o.d <= BEAM_VIS;
  }
  /** les nouveautés présentes au pas t */
  const phase = t => t >= T_TRAQUE ? 5 : t >= T_FAILLE ? 4 : t >= T_NOIR ? 3 : t >= T_HORDE ? 2 : t >= T_CREA ? 1 : 0;
  /** prévoir la rangée suivante (au hasard après l'ouverture) */
  function planifier(S) {
    if (S.kOuv < OUVERTURE.length) { const ta = OUVERTURE[S.kOuv][0]; while (S.kOuv < OUVERTURE.length && OUVERTURE[S.kOuv][0] === ta) { const q = OUVERTURE[S.kOuv++]; S.plan.push({ ta: q[0], k: q[1], l: q[2], s: q[0] % 3 }); } S.taDer = ta; return; }
    let ta = S.taDer + ecart(vt(S, S.taDer)); const ph = phase(ta);
    // la faille : toute la route, rien autour ; on passe de l'autre côté (le monde à l'envers), la suivante nous ramène
    if (ph >= 4 && ta >= S.faille) {
      ta = S.taDer + ecart(vt(S, S.taDer)) + 30; S.plan.push({ ta: ta, k: 'f', l: -1, s: 0 }); S.taDer = ta + 50;
      S.faille = ta + (S.nFailles % 2 === 0 ? 560 + alea(S, 120) : 900 + alea(S, 240)); S.nFailles++; return; }
    // un traqueur (par derrière) : une rangée à lui seul
    if (ph >= 5 && alea(S, 100) < Math.min(24, 14 + tr((ta - T_TRAQUE) / 600))) { S.plan.push({ ta: ta, k: 'h', l: alea(S, 3), s: alea(S, 3) }); S.taDer = ta; return; }
    // une rangée devant : de 1 à 3 couloirs occupés (au moins un libre, ou une horde de créatures : il faut la lampe)
    const noir = S.noirD >= 0 && ta >= S.noirD - 40 && ta <= S.noirF + 100, L = [0, 1, 2];
    for (let i = 2; i > 0; i--) { const j = alea(S, i + 1), q = L[i]; L[i] = L[j]; L[j] = q; }
    const r = alea(S, 100), poids = ph >= 2 ? Math.min(36, 20 + tr((ta - T_HORDE) / 200)) : 0;
    let quoi;
    // la réserve prévue : une horde ne vient que si les piles semées avant suffisent à la passer (jamais une horde sans pile possible)
    S.budget = Math.min(PILE_MAX, S.budget + tr(ecart(vt(S, S.taDer)) / (RECHARGE * 2)));   // (la moitié de la recharge comptée)
    if (r < poids && S.budget >= BUDGET_H + 20) { quoi = ['c', 'c', alea(S, 3) === 0 && ph >= 3 && !noir ? 'o' : 'c']; S.budget -= BUDGET_H; }   // horde : la lampe est obligatoire
    else if (r < poids + 34) quoi = noir ? [ph >= 1 && alea(S, 2) ? 'c' : 'o'] : [ph >= 1 && alea(S, 3) === 0 ? 'c' : 'o', ph >= 1 && alea(S, 2) ? 'c' : 'o'];
    else if (r < poids + 64) quoi = [ph >= 1 && alea(S, 2) ? 'c' : 'o'];
    else quoi = noir ? ['c', 'c'] : [ph >= 1 && alea(S, 2) ? 'c' : 'o', 'o'];
    for (let k = 0; k < quoi.length; k++) S.plan.push({ ta: ta, k: quoi[k], l: L[k], s: alea(S, 3) });
    // une pile de temps en temps, dans un couloir libre (ou à part)
    if (ph >= 1 && quoi.length < 3 && alea(S, 100) < (S.budget < 60 ? 70 : 30)) { S.plan.push({ ta: ta, k: 'p', l: L[2], s: 0 }); S.budget = Math.min(PILE_MAX + 40, S.budget + PILE_GAIN); }
    S.taDer = ta;
  }
  /** les lampadaires de la ville s'éteignent de temps en temps (2 à 4 s), après avoir clignoté (0,7 s) */
  function lampadaires(S) {
    if (S.t < T_NOIR - 60) return;
    if (S.t === S.noirF) { S.noirD = S.noirF + 420 + alea(S, 360); S.noirF = S.noirD + 140 + alea(S, 100) + Math.min(120, tr((S.t - T_NOIR) / 50)); }
    const n = S.t >= S.noirD && S.t < S.noirF ? 1 : 0;
    if (n !== S.noir) { S.noir = n; S.ev.push(n ? 'noir' : 'jour'); }
    else if (S.t === S.noirD - 42) S.ev.push('clignote');
  }
  function sortir(S) {   // les objets prévus qui entrent en jeu (assez loin pour être vus)
    for (let i = 0; i < S.plan.length; i++) { const p = S.plan[i], reste = p.ta - S.t;
      const rel = p.k === 'h' ? CC : p.k === 'c' ? S.v + CV : S.v, d = reste * rel;
      if (p.k === 'h' ? d <= BACK : d <= SPAWN) { S.obj.push({ id: ++S.nid, k: p.k, l: p.l, s: p.s, d: p.k === 'h' ? -d : d, ta: p.ta, st: 0, t1: 0 }); S.plan.splice(i--, 1);
        if (p.k === 'h') S.ev.push('traque:' + p.l); } }
  }
  function geste(S, g) {
    if (g === G_GAUCHE || g === G_DROITE) { const l = S.l + (g === G_GAUCHE ? -1 : 1); if (l < 0 || l > 2) { S.ev.push('bord'); return; } S.l = l; S.ev.push('couloir:' + l); return; }
    if (g === G_ALLUME) { if (S.lampe) return; S.lampe = 1; S.ev.push(S.pile > 0 ? 'lampe' : 'vide'); return; }
    if (g === G_ETEINT) { if (!S.lampe) return; S.lampe = 0; S.ev.push('eteint'); return; }
  }
  /** un pas de temps (1/60 s) ; g = le geste de ce pas (−1 : aucun) */
  function pas(S, g) {
    if (S.fin) return;
    S.t++; S.v = vitesse(S.t); S.dist += S.v;
    if (g !== undefined && g >= 0 && g < G_FIN) geste(S, g);
    while (S.taDer < S.t + 330) planifier(S);
    lampadaires(S); sortir(S);
    const allume = S.lampe && S.pile > 0;
    if (allume) { S.pile--; if (S.pile === 0) S.ev.push('pilevide'); }
    else if (!S.lampe && S.pile < PILE_MAX && S.t % RECHARGE === 0) S.pile++;   // éteinte, la lampe se recharge doucement (6 % par seconde)
    if (S.inv > 0) S.inv--;
    for (let i = 0; i < S.obj.length; i++) { const o = S.obj[i], avant = o.d;
      o.d += o.k === 'h' ? CC : -(o.k === 'c' && o.st === 0 ? S.v + CV : S.v);
      if (o.st) { if (S.t - o.t1 > 40 || o.d < -BACK) S.obj.splice(i--, 1); continue; }
      // la lampe : une créature de ton couloir, devant toi et dans le faisceau, s'enfuit
      if (o.k === 'c' && allume && o.l === S.l && o.d > 0 && o.d <= BEAM) { o.st = 1; o.t1 = S.t; S.chassees++; S.ev.push('fuit:' + o.id); continue; }
      const passe = o.k === 'h' ? avant < 0 && o.d >= 0 : avant > 0 && o.d <= 0;
      if (passe && o.k === 'f') { S.envers = 1 - S.envers; S.passees++; o.st = 2; o.t1 = S.t; S.ev.push('faille:' + S.envers); continue; }
      if (passe && o.l === S.l) {
        if (o.k === 'p') { S.pile = Math.min(PILE_MAX, S.pile + PILE_GAIN); S.piles++; o.st = 2; o.t1 = S.t; S.ev.push('pile'); continue; }
        if (S.inv > 0) { S.ev.push('frole'); continue; }
        S.vies--; S.chocs++; S.inv = INV; o.st = 3; o.t1 = S.t; S.ev.push('choc:' + o.k);
        if (S.vies <= 0) { S.fin = true; S.ev.push('fin'); return; }
        continue; }
      if (passe && (o.k === 'o' || o.k === 'c' || o.k === 'h')) S.esquives++;
      if (o.d < -BACK || o.d > SPAWN + 400 * FX) S.obj.splice(i--, 1);
    }
  }
  const metres = S => tr(S.dist / METRE);
  /* codage compact des gestes : des entiers, 5 bits par caractère (le 6e dit « la suite continue ») */
  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  function coder(L) { let s = ''; for (let j = 0; j < L.length; j++) { let n = Math.max(0, Math.floor(L[j])); do { let q = n % 32; n = Math.floor(n / 32); if (n > 0) q += 32; s += B64[q]; } while (n > 0); } return s; }
  function lire(s) { s = String(s || ''); const L = []; let n = 0, m = 1; for (let j = 0; j < s.length; j++) { const v = B64.indexOf(s[j]); if (v < 0 || m > 1e9) return null; n += (v % 32) * m; if (v >= 32) m *= 32; else { L.push(n); n = 0; m = 1; } } return m === 1 ? L : null; }
  /** les gestes d'une partie : [[pas, geste], …] → [écart, geste, écart, geste…] ; le dernier est toujours « fin » (4) */
  function coderGestes(G) { const L = []; let t = 0; for (const x of G) { L.push(x[0] - t, x[1]); t = x[0]; } return coder(L); }
  function lireGestes(code) { const L = lire(code); if (!L || L.length < 2 || L.length % 2 || L.length > 80000) return null; const R = []; let t = 0;
    for (let j = 0; j < L.length; j += 2) { const der = j === L.length - 2; t += L[j]; if (L[j] < (der ? 0 : 1) || L[j + 1] > G_FIN || (L[j + 1] === G_FIN) !== der) return null; R.push([t, L[j + 1]]); }
    return R; }
  /** une partie rejouée depuis ses gestes et sa graine → { m (mètres), … } ou null si elle est illisible ou continue après sa fin */
  function rejouer(code, maxPas, graine, regles) {
    const R = lireGestes(code); if (!R) return null;
    const tot = R[R.length - 1][0]; if (tot < 1 || tot > maxPas) return null;
    const S = nouvelle({ graine: graine === undefined ? null : graine, regles: regles }), n = R.length - 1;
    let k = 0;
    while (S.t < tot) { if (S.fin) return null; const g = k < n && R[k][0] === S.t + 1 ? R[k++][1] : -1; pas(S, g); S.ev.length = 0; }
    if (k !== n) return null;
    return bilan(S);
  }
  function bilan(S) { return { m: metres(S), vies: S.vies, fin: S.fin, pas: S.t, duree: S.t * PAS, chassees: S.chassees, piles: S.piles, chocs: S.chocs, failles: S.passees, esquives: S.esquives, sansGraine: S.sansGraine }; }
  return { PAS, VIES, FX, METRE, G_GAUCHE, G_DROITE, G_ALLUME, G_ETEINT, G_FIN, V0, VMAX, CV, CC, PILE_MAX, PILE_GAIN, BEAM, BEAM_VIS, SPAWN, BACK, VIS_N, INV,
    T_CREA, T_HORDE, T_NOIR, T_FAILLE, T_TRAQUE, T_HASARD, nouvelle, pas, geste, visible, phase, rayonNoir, vitesse, ecart, metres, rejouer, bilan, coder, lire, coderGestes, lireGestes, semer };
}
/* MOTEUR-FUITE>> */

  const M = vsFuMoteur_(), PAS = M.PAS, VIES = M.VIES;
  const IMG_MAX = .25, PAS_IMG = 15, LENT_MSG = "📵 Appareil trop lent : ferme d'autres applis puis reprends.";
  const MOIS_K = (() => { const d = new Date(); return d.getFullYear() * 100 + d.getMonth() + 1; })();
  const CLE_RECORD = "versus.fuiteMeilleur." + MOIS_K;
  const lire = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, ecrire = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* privé */ } };
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  const esc2 = t => typeof esc === "function" ? esc(t) : String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const mille = n => String(n).replace(/\B(?=(\d{3})+$)/g, " ");
  const duree = s => s < 60 ? Math.round(s) + " s" : Math.floor(s / 60) + " min " + String(Math.round(s % 60)).padStart(2, "0");
  const pluriel = (n, m) => n + " " + m + (n > 1 ? "s" : "");
  /* la géométrie du terrain (360 × 640) : 3 couloirs, le coureur sur la ligne Y0 ; une distance du moteur (1/16 px) devient KD pixels du terrain */
  const LX = [80, 180, 280], LW = 100, Y0 = 470, KD = .6 / M.FX, TH = 480, LAMPE_PAS = 300;
  const yD = d => Y0 - d * KD;
  const Y_FAISCEAU = yD(M.BEAM_VIS), Y_PORTEE = yD(M.BEAM);

  /* ---------- les pilotes automatiques (tests : réglage de la difficulté et « toujours faisable ») ----------
     Un pilote ne connaît un objet que « lat » pas après qu'il est visible à l'écran (0,25 s pour le « parfait » ; parfois plus tard s'il est distrait : « err »),
     fait au plus un geste tous les « pas » pas (0,18 s pour le « parfait »), choisit le couloir de la prochaine rangée en regardant la suivante (sauf le débutant),
     allume la lampe seulement quand une créature de son couloir va arriver dans le faisceau, et la laisse allumée « tenue » pas de trop. */
  const NIVEAUX = {
    exact: { lat: 0, pas: 6, err: 0, jit: 0 },
    parfait: { lat: 15, pas: 11, err: 0, jit: 0 },
    bon: { lat: 22, pas: 17, err: .05, jit: 6, dist: 22, tenue: 10 },
    moyen: { lat: 28, pas: 24, err: .10, jit: 10, dist: 30, tenue: 18 },
    debutant: { lat: 34, pas: 30, err: .16, jit: 14, dist: 40, tenue: 28, myope: 1 } };
  function alea(s) { let a = s | 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function pilote(niv, graine) {
    const N = typeof niv === "string" ? NIVEAUX[niv] : niv, r = alea(graine || 7), vu = {}, retard = {}; let prochain = 0, finLampe = 0;
    function choisir(S) {
      const K = [];
      for (const o of S.obj) { if (o.st) continue; if (M.visible(S, o) && vu[o.id] === undefined) { vu[o.id] = S.t; retard[o.id] = N.err && r() < N.err ? Math.floor(r() * N.dist) + 8 : 0; }
        if (vu[o.id] !== undefined && S.t - vu[o.id] >= N.lat + retard[o.id]) K.push(o); }
      const arr = o => o.k === "h" ? Math.ceil(-o.d / M.CC) : Math.ceil(o.d / (o.k === "c" ? S.v + M.CV : S.v));
      const rangs = {}; for (const o of K) { if (o.k === "f") continue; const a = arr(o); if (a < 0) continue; const ta = S.t + a; (rangs[ta] = rangs[ta] || []).push(o); }
      const R = []; for (const t of Object.keys(rangs).map(Number).sort((a, b) => a - b)) { const z = R[R.length - 1]; if (z && t - z.t < 4) z.o.push(...rangs[t]); else R.push({ t, o: rangs[t].slice() }); }
      const okL = (z, l) => { let b = 0; for (const o of z.o) if (o.l === l) { if (o.k === "o" || o.k === "h") return -1; if (o.k === "c") b = 1; if (o.k === "p") b = b || 2; } return b; };   // -1 bloqué, 0 libre, 1 créature (lampe), 2 pile
      const gestT = n => Math.max(prochain, S.t) + (n - 1) * N.pas;
      let cible = S.l;
      if (R.length) {
        const z1 = R[0], z2 = N.myope ? null : R[1]; let best = null, bs = 1e9;
        for (let l = 0; l < 3; l++) { const k1 = okL(z1, l); if (k1 < 0 || (k1 === 1 && S.pile < 12)) continue;
          const n = Math.abs(l - S.l) + (k1 === 1 && !S.lampe ? 1 : 0); let sc = Math.abs(l - S.l) * 3 + (k1 === 1 ? (S.pile < 50 ? 14 : S.pile < 80 ? 8 : 4) : 0) - (k1 === 2 ? (S.pile < 60 ? 7 : 2) : 0);
          if (n && gestT(n) >= z1.t - 1) sc += 1000;
          if (z2) { let m = 9; for (let l2 = 0; l2 < 3; l2++) { const k2 = okL(z2, l2); if (k2 < 0 || (k2 === 1 && S.pile < 30)) continue; m = Math.min(m, Math.abs(l2 - l)); } sc += m === 9 ? 500 : m; }
          if (sc < bs) { bs = sc; best = l; } }
        if (best !== null) cible = best;
      }
      if (cible !== S.l) return cible < S.l ? M.G_GAUCHE : M.G_DROITE;
      const fen = (S.v + M.CV) * (N.pas + 3);
      const menace = K.some(o => { if (o.k !== "c" || o.l !== S.l || o.d <= 0 || o.d > M.BEAM + fen) return false;
        if (!R.length || R[0].o.indexOf(o) >= 0 || okL(R[0], S.l) === 1) return true;
        return (o.d - M.BEAM) / (S.v + M.CV) < Math.max(prochain, R[0].t + 1) - S.t + 2; });
      if (menace && !S.lampe && S.pile > 0) { finLampe = 0; return M.G_ALLUME; }
      if (S.lampe && !menace) { if (!finLampe) finLampe = S.t + (N.tenue || 0); if (S.t >= finLampe) { finLampe = 0; return M.G_ETEINT; } }
      return -1;
    }
    return S => { if (S.t < prochain) return -1; const g = choisir(S); if (g >= 0) prochain = S.t + N.pas + Math.floor(r() * (N.jit + 1)); return g; };
  }
  /** une course complète simulée (sans dessin) : { m, duree, gestes (ce que l'appli enverrait), pertes: [instant de chaque vie perdue, s] } */
  function simuler(niv, graine, maxS, gr) {
    const S = M.nouvelle({ graine: gr === undefined ? "sim" + graine : gr }), p = pilote(niv, graine), G = [], pertes = [];
    while (!S.fin && S.t < (maxS || 600) * 60) { const g = p(S); if (g >= 0) G.push([S.t + 1, g]); const v = S.vies; M.pas(S, g); if (S.vies < v) pertes.push(+(S.t / 60).toFixed(2)); S.ev.length = 0; }
    if (!S.fin) M.pas(S, -1); G.push([S.t, M.G_FIN]);
    return Object.assign(M.bilan(S), { gestes: M.coderGestes(G), pertes, graine: gr === undefined ? "sim" + graine : gr });
  }
  /* (pas de fantômes dans ce jeu : décision de Théo, 05/12/2026, « plus de fantômes dans les nouveaux jeux ») */

  /* ---------- les dessins (tout dessiné une fois puis recopié) ---------- */
  const PALIER = () => { try { const C = window.__FU_SANS_ENVOI ? window.__FU_C : (window.MJ || (typeof MJ !== "undefined" ? MJ : null) || {}).courant, s = C && C.etat && C.etat.scene; return clamp(+(s && s.palier) || 0, 0, 4); } catch (e) { return 0; } };
  function toile(w, h, k, f) { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); const x = c.getContext("2d"); x.setTransform(k, 0, 0, k, 0, 0); f(x); return c; }
  const rond = (x, cx, cy, r, f, s, lw) => { x.beginPath(); x.arc(cx, cy, r, 0, 6.2832); if (f) { x.fillStyle = f; x.fill(); } if (s) { x.strokeStyle = s; x.lineWidth = lw || 1; x.stroke(); } };
  const ovale = (x, cx, cy, rx, ry, a, f, s, lw) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, a || 0, 0, 6.2832); if (f) { x.fillStyle = f; x.fill(); } if (s) { x.strokeStyle = s; x.lineWidth = lw || 1; x.stroke(); } };
  function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  const halo = (x, cx, cy, r, c, a0) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, c.replace("A", a0)); g.addColorStop(1, c.replace("A", 0)); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 6.2832); x.fill(); };
  /* les deux mondes : l'endroit (la petite ville la nuit, lampadaires au sodium) et l'envers (la même rue, vidée de ses couleurs, des veines rouges, des spores) */
  const PAL = [
    { ciel: ["#060A1C", "#18203E"], route: "#222838", grain: "rgba(255,255,255,.05)", trottoir: "#3A4052", joint: "rgba(10,12,20,.55)", bord: "#6A7084", tiret: "rgba(226,230,240,.55)", brume: "8,12,30" },
    { ciel: ["#12040A", "#3A0C18"], route: "#142027", grain: "rgba(160,200,210,.05)", trottoir: "#26343C", joint: "rgba(0,0,0,.5)", bord: "#4A5A62", tiret: "rgba(255,90,90,.35)", brume: "26,6,12" }];
  /** le fond de l'écran (derrière la rue) : le ciel, les étoiles (ou les éclairs rouges de l'envers), la ville au loin et ses 4 quartiers : un quartier
   *  rallumé par palier commun (fenêtres et réverbères allumés), les autres dans le noir */
  function fond(J, env) {
    const W = J.W, H = J.H, P = PAL[env];
    return toile(W, H, J.dpr, x => {
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, P.ciel[0]); g.addColorStop(1, P.ciel[1]); x.fillStyle = g; x.fillRect(0, 0, W, H);
      const r = alea(env ? 77 : 41);
      for (let k = 0; k < 60; k++) rond(x, r() * W, r() * Math.max(40, J.oy + 40), r() < .15 ? 1.3 : .7, env ? "rgba(255,120,120," + (.2 + r() * .4).toFixed(2) + ")" : "rgba(235,240,255," + (.3 + r() * .6).toFixed(2) + ")");
      x.save(); x.translate(J.ox, J.oy); x.scale(J.s, J.s);
      if (!env) { rond(x, 300, -60, 18, "#F2EBD0"); rond(x, 293, -65, 16, P.ciel[1]); }
      else { x.strokeStyle = "rgba(255,60,60,.55)"; x.lineWidth = 1.6; x.beginPath(); x.moveTo(250, -150); x.lineTo(262, -110); x.lineTo(252, -96); x.lineTo(270, -40); x.moveTo(262, -110); x.lineTo(284, -90); x.stroke(); }
      // la ville au loin : 4 quartiers, rallumés un à un par l'objectif commun
      const pal = J.palier || 0;
      // toute la ville rallumée (4e palier) : deux grands faisceaux de fête balaient le ciel derrière les immeubles
      if (pal >= 4 && !env) for (const [bx, ang] of [[70, -.38], [290, .34]]) { const L = 260, dx = Math.sin(ang) * L, dy = -Math.cos(ang) * L, gr = x.createLinearGradient(bx, 0, bx + dx, dy);
        gr.addColorStop(0, "rgba(255,226,150,.55)"); gr.addColorStop(1, "rgba(255,226,150,0)"); x.fillStyle = gr; x.beginPath(); x.moveTo(bx - 4, 0); x.lineTo(bx + 4, 0); x.lineTo(bx + dx + 26, dy); x.lineTo(bx + dx - 26, dy); x.closePath(); x.fill(); }
      for (let q = 0; q < 4; q++) { const a = -30 + q * 105, rq = alea(q * 13 + 5), allume = q < pal && !env;
        for (let b = 0; b < 6; b++) { const w = 12 + rq() * 14, h = 18 + rq() * 34, bx = a + b * 17 + rq() * 4, by = 4 - h;
          x.fillStyle = env ? "#1E0A12" : q < pal ? "#1C2240" : "#10132A"; x.fillRect(bx, by, w, h + 8);
          for (let f = 0; f < 6; f++) { const fx = bx + 2 + rq() * (w - 5), fy = by + 3 + rq() * (h - 6); x.fillStyle = allume ? (rq() < .75 ? "#FFD27A" : "#FFF2C0") : env ? "rgba(255,70,70,.18)" : "rgba(120,130,170,.18)"; x.fillRect(fx, fy, 2.5, 3.2); } }
        if (allume) halo(x, a + 50, -6, 56, "rgba(255,200,110,A)", pal >= 4 ? .34 : .22); }
      // … et une guirlande d'ampoules court sur les toits
      if (pal >= 4 && !env) for (let k = 0; k < 46; k++) { const u = -30 + k * 9.2, v = -40 + Math.sin(k * .7) * 5 + (k % 2) * 2; rond(x, u, v, 1.6, ["#FFD27A", "#FF7A7A", "#9CFF7A", "#7AC8FF"][k % 4]); }
      x.restore();
    });
  }
  /** un morceau de rue (360 × TH, il se répète sans couture) : bitume, trottoirs, bordures, pointillés, plaques d'égout, flaques, feuilles (ou veines et lianes de l'envers) */
  function route(J, env) {
    const P = PAL[env];
    return toile(360, TH, J.k, x => {
      x.fillStyle = P.route; x.fillRect(0, 0, 360, TH);
      const r = alea(env ? 9 : 3);
      for (let k = 0; k < 900; k++) { x.fillStyle = r() < .5 ? P.grain : "rgba(0,0,0,.12)"; x.fillRect(30 + r() * 300, r() * TH, 1.2, 1.2); }
      // des réparations du bitume, plus sombres
      for (let k = 0; k < 5; k++) { x.fillStyle = "rgba(0,0,0,.14)"; rr(x, 40 + r() * 240, 20 + r() * (TH - 80), 30 + r() * 50, 14 + r() * 30, 4); x.fill(); }
      // trottoirs et bordures
      x.fillStyle = P.trottoir; x.fillRect(0, 0, 30, TH); x.fillRect(330, 0, 30, TH);
      x.strokeStyle = P.joint; x.lineWidth = 1; for (let y = 0; y < TH; y += 40) { x.beginPath(); x.moveTo(0, y + .5); x.lineTo(30, y + .5); x.moveTo(330, y + 20.5); x.lineTo(360, y + 20.5); x.stroke(); }
      x.fillStyle = P.bord; x.fillRect(28, 0, 4, TH); x.fillRect(328, 0, 4, TH);
      // les pointillés entre les couloirs (période 80 : 6 par morceau)
      x.fillStyle = P.tiret; for (let y = 0; y < TH; y += 80) { x.fillRect(128.5, y + 10, 3, 38); x.fillRect(228.5, y + 10, 3, 38); }
      // plaques d'égout et flaques (jamais coupées par le bord du morceau)
      [[80, 120], [280, 330], [180, 420]].forEach(([u, v], i) => { if (i < 2 || !env) { rond(x, u + (i ? -26 : 24), v, 11, env ? "#1A262C" : "#2C3242", env ? "#33444C" : "#4A5064", 1.5);
        x.strokeStyle = env ? "#33444C" : "#4A5064"; x.lineWidth = 1; for (let k = -1; k <= 1; k++) { x.beginPath(); x.moveTo(u + (i ? -26 : 24) - 8, v + k * 4); x.lineTo(u + (i ? -26 : 24) + 8, v + k * 4); x.stroke(); } } });
      if (!env) { [[200, 60, 26, 7], [60, 260, 20, 6], [300, 200, 18, 5]].forEach(([u, v, a, b]) => { ovale(x, u, v, a, b, 0, "rgba(90,120,170,.22)"); ovale(x, u - 4, v - 1, a * .5, b * .35, 0, "rgba(200,220,255,.14)"); });
        for (let k = 0; k < 26; k++) { const u = r() < .5 ? 4 + r() * 22 : 334 + r() * 22, v = 6 + r() * (TH - 12); ovale(x, u, v, 3, 1.8, r() * 3, ["#B5652A", "#D08A2A", "#8A4A20"][k % 3]); } }
      else { x.strokeStyle = "rgba(160,20,40,.5)"; x.lineWidth = 2; x.lineCap = "round";
        for (let k = 0; k < 7; k++) { let u = 40 + r() * 280, v = 10 + r() * (TH - 60); x.beginPath(); x.moveTo(u, v); for (let q = 0; q < 4; q++) { u += (r() - .5) * 40; v += 8 + r() * 14; x.lineTo(u, v); } x.stroke(); }
        x.strokeStyle = "rgba(60,90,70,.7)"; x.lineWidth = 2; for (let k = 0; k < 10; k++) { const u = r() < .5 ? 6 + r() * 18 : 336 + r() * 18, v = 8 + r() * (TH - 40); x.beginPath(); x.moveTo(u, v); x.quadraticCurveTo(u + 8, v + 10, u - 2, v + 24); x.stroke(); } }
    });
  }
  /** le coureur, vu d'en haut et de dos : capuche, sac à dos, la lampe tenue devant ; 4 images de course */
  function coureur(J, f, lampe) {
    return toile(60, 76, J.k, x => {
      x.translate(30, 40); x.lineCap = "round"; x.lineJoin = "round";
      const p = [1, 0, -1, 0][f], q = -p;
      // ombre au sol
      ovale(x, 0, 26, 17, 6, 0, "rgba(0,0,0,.35)");
      // jambes (jean) et baskets
      x.strokeStyle = "#2E3E6A"; x.lineWidth = 7; x.beginPath(); x.moveTo(-5, 8); x.lineTo(-6, 20 + p * 5); x.moveTo(5, 8); x.lineTo(6, 20 + q * 5); x.stroke();
      rond(x, -6, 22 + p * 5, 4.2, "#F2F2F2", "#9A9AA8", 1); rond(x, 6, 22 + q * 5, 4.2, "#F2F2F2", "#9A9AA8", 1);
      // bras (le gauche balance, le droit tient la lampe devant)
      x.strokeStyle = "#B8322E"; x.lineWidth = 6; x.beginPath(); x.moveTo(-11, -8); x.lineTo(-15, 2 + q * 4); x.moveTo(11, -8); x.lineTo(13, -20); x.stroke();
      rond(x, -15, 4 + q * 4, 3, "#E8B890"); rond(x, 13, -21, 3, "#E8B890");
      // la lampe : un petit cylindre, son verre qui brille quand elle est allumée
      x.fillStyle = "#3A3A44"; x.fillRect(11, -32, 5, 11); rond(x, 13.5, -33, 3.6, lampe ? "#FFF6C8" : "#8A8A96", "#2A2A30", 1);
      if (lampe) halo(x, 13.5, -34, 12, "rgba(255,240,170,A)", .8);
      // le blouson (rouge, fermeture claire) et le sac à dos
      rr(x, -12, -14, 24, 24, 8); x.fillStyle = "#C8403A"; x.fill(); x.strokeStyle = "#7A1E1A"; x.lineWidth = 1.2; x.stroke();
      rr(x, -8, -10, 16, 17, 5); x.fillStyle = "#2F6A5A"; x.fill(); x.strokeStyle = "#1A3A32"; x.stroke(); x.fillStyle = "#3F8A76"; x.fillRect(-5, -3, 10, 5);
      // la tête : capuche et cheveux vus de dos
      rond(x, 0, -19, 8.5, "#6A3A22", "#3A1E10", 1.2); x.strokeStyle = "rgba(255,255,255,.18)"; x.lineWidth = 1.2; x.beginPath(); x.arc(0, -19, 6, 3.6, 5.2); x.stroke();
      x.strokeStyle = "#9A2A26"; x.lineWidth = 3; x.beginPath(); x.arc(0, -16, 9.5, .3, 2.84); x.stroke();
    });
  }
  /** une créature de l'ombre (3 formes) : corps de fumée noire, longs bras, et ses yeux dessinés à part (ils brillent dans le noir) ; traque = celle qui arrive par derrière */
  function creature(J, s, traque) {
    return toile(84, 96, J.k, x => {
      x.translate(42, 52); x.lineCap = "round"; x.lineJoin = "round";
      const corps = traque ? "#2A0E1E" : "#141020", bord = traque ? "#7A2040" : "#3A2A5A";
      ovale(x, 0, 36, 24, 7, 0, "rgba(0,0,0,.4)");
      x.fillStyle = corps; x.strokeStyle = bord; x.lineWidth = 1.6;
      if (s === 0) {   // la grande : silhouette haute, bras jusqu'au sol, griffes
        x.beginPath(); x.moveTo(-14, 34); x.quadraticCurveTo(-20, 0, -12, -26); x.quadraticCurveTo(0, -42, 12, -26); x.quadraticCurveTo(20, 0, 14, 34);
        for (let k = 0; k < 5; k++) x.lineTo(14 - k * 7, 28 + (k % 2) * 8); x.closePath(); x.fill(); x.stroke();
        x.lineWidth = 4.5; x.strokeStyle = corps; x.beginPath(); x.moveTo(-12, -14); x.quadraticCurveTo(-34, 2, -30, 30); x.moveTo(12, -14); x.quadraticCurveTo(34, 2, 30, 30); x.stroke();
        x.lineWidth = 1.4; x.strokeStyle = bord; [-30, 30].forEach(u => { x.beginPath(); x.moveTo(u, 30); x.lineTo(u - 4, 38); x.moveTo(u, 30); x.lineTo(u, 39); x.moveTo(u, 30); x.lineTo(u + 4, 38); x.stroke(); }); }
      else if (s === 1) {   // la bossue : large dos, tête basse
        x.beginPath(); x.moveTo(-26, 30); x.quadraticCurveTo(-30, -10, 0, -22); x.quadraticCurveTo(30, -10, 26, 30); x.quadraticCurveTo(0, 22, -26, 30); x.closePath(); x.fill(); x.stroke();
        x.lineWidth = 5; x.strokeStyle = corps; x.beginPath(); x.moveTo(-22, 6); x.lineTo(-36, 28); x.moveTo(22, 6); x.lineTo(36, 28); x.stroke();
        ovale(x, 0, -24, 11, 9, 0, corps, bord, 1.4); }
      else {   // la rampante : quatre pattes d'araignée
        x.lineWidth = 3.5; x.strokeStyle = corps; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { x.beginPath(); x.moveTo(0, b * 4); x.quadraticCurveTo(a * 26, b * 4 - 18, a * 34, b * 22 + 6); x.stroke(); });
        ovale(x, 0, 2, 17, 21, 0, corps, bord, 1.6); ovale(x, 0, -20, 10, 9, 0, corps, bord, 1.4); }
      // des volutes de fumée sur les bords
      for (let k = 0; k < 7; k++) { const a = k * .9; rond(x, Math.cos(a) * 18, 6 + Math.sin(a) * 22, 4, "rgba(40,30,70,.35)"); }
    });
  }
  /** les yeux (dessinés APRÈS le voile de la nuit : ils se voient toujours) */
  function yeux(J, traque) {
    return toile(40, 22, J.k, x => { const c = traque ? "rgba(255,40,90,A)" : "rgba(255,120,40,A)";
      [-7, 7].forEach(u => { halo(x, 20 + u, 11, 10, c, .55); ovale(x, 20 + u, 11, 3.6, 2.4, u < 0 ? .3 : -.3, traque ? "#FF5A8A" : "#FFB03A"); rond(x, 20 + u, 11, 1.1, "#FFF6E0"); }); });
  }
  /** les obstacles (3) : barrière de chantier, poubelles renversées, vieille voiture abandonnée (vue de dessus) */
  function obstacle(J, s) {
    return toile(96, 80, J.k, x => {
      x.translate(48, 40); x.lineJoin = "round";
      ovale(x, 0, 18, 40, 9, 0, "rgba(0,0,0,.4)");
      if (s === 0) { x.fillStyle = "#3A3A44"; x.fillRect(-36, -2, 5, 22); x.fillRect(31, -2, 5, 22);
        rr(x, -42, -16, 84, 18, 3); x.fillStyle = "#F4F1EA"; x.fill(); x.save(); x.clip(); x.fillStyle = "#E8452E"; for (let k = -5; k < 6; k++) { x.beginPath(); x.moveTo(k * 16, -16); x.lineTo(k * 16 + 10, -16); x.lineTo(k * 16 - 2, 2); x.lineTo(k * 16 - 12, 2); x.closePath(); x.fill(); } x.restore();
        x.strokeStyle = "#7A2A1A"; x.lineWidth = 1.4; rr(x, -42, -16, 84, 18, 3); x.stroke(); rond(x, -36, -20, 4.5, "#FF4A2A", "#7A1A0A", 1); rond(x, 36, -20, 4.5, "#FF4A2A", "#7A1A0A", 1); }
      else if (s === 1) { [[-18, 0, -.4], [16, 4, .5]].forEach(([u, v, a]) => { x.save(); x.translate(u, v); x.rotate(a); rr(x, -13, -20, 26, 38, 5); x.fillStyle = "#3E6A4A"; x.fill(); x.strokeStyle = "#1E3A26"; x.lineWidth = 1.5; x.stroke();
          x.fillStyle = "#2A4A32"; x.fillRect(-13, -20, 26, 6); x.strokeStyle = "rgba(255,255,255,.15)"; x.beginPath(); x.moveTo(-6, -10); x.lineTo(-6, 12); x.moveTo(6, -10); x.lineTo(6, 12); x.stroke(); x.restore(); });
        [[-2, 20, "#C9B48A"], [8, 22, "#8AA0B8"], [-12, 24, "#B8524A"], [22, -14, "#D8D2C0"]].forEach(([u, v, c]) => { rr(x, u - 5, v - 4, 10, 8, 2); x.fillStyle = c; x.fill(); }); }
      else { rr(x, -30, -36, 60, 72, 14); x.fillStyle = "#5A6A8A"; x.fill(); x.strokeStyle = "#2A3248"; x.lineWidth = 1.6; x.stroke();
        rr(x, -24, -20, 48, 26, 6); x.fillStyle = "#1A2030"; x.fill(); x.strokeStyle = "rgba(160,190,230,.35)"; x.lineWidth = 1; x.beginPath(); x.moveTo(-18, -14); x.lineTo(-6, 2); x.moveTo(4, -16); x.lineTo(12, -4); x.stroke();
        rr(x, -24, 12, 48, 16, 5); x.fillStyle = "#4A5876"; x.fill(); rond(x, -22, -33, 4, "#C9C2A0"); rond(x, 22, -33, 4, "#5A5A50"); x.fillStyle = "#3A2A20"; x.fillRect(-34, -26, 5, 12); x.fillRect(29, -26, 5, 12); x.fillRect(-34, 16, 5, 12); x.fillRect(29, 16, 5, 12); }
    });
  }
  /** une pile (elle brille toujours, même dans le noir) */
  function pile(J) {
    return toile(48, 60, J.k, x => { x.translate(24, 30); halo(x, 0, 0, 24, "rgba(170,255,120,A)", .45);
      rr(x, -8, -14, 16, 28, 3); x.fillStyle = "#F7D23A"; x.fill(); x.strokeStyle = "#8A6A0A"; x.lineWidth = 1.4; x.stroke(); x.fillStyle = "#2A2A30"; x.fillRect(-8, 2, 16, 12); rr(x, -8, -14, 16, 28, 3); x.stroke();
      x.fillStyle = "#C9C9D2"; x.fillRect(-3.5, -18, 7, 4); x.fillStyle = "#7CFF7A"; x.font = "900 10px system-ui,sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("+", 0, -5); x.textBaseline = "alphabetic"; });
  }
  /** la faille : une déchirure rouge qui barre toute la route */
  function faille(J) {
    return toile(360, 70, J.k, x => { x.translate(0, 35); const g = x.createLinearGradient(0, -35, 0, 35); g.addColorStop(0, "rgba(255,40,60,0)"); g.addColorStop(.5, "rgba(255,40,60,.4)"); g.addColorStop(1, "rgba(255,40,60,0)"); x.fillStyle = g; x.fillRect(20, -35, 320, 70);
      const r = alea(5), P = [[24, 0]]; for (let u = 24; u < 336; u += 12 + r() * 12) P.push([u, (r() - .5) * 18]); P.push([336, 0]);
      x.lineJoin = "round"; [[10, "rgba(120,0,20,.85)"], [5, "#FF3A4A"], [2, "#FFE0E0"]].forEach(([w, c]) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); P.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke(); });
      for (let k = 0; k < 16; k++) rond(x, 30 + r() * 300, (r() - .5) * 40, 1 + r() * 1.5, "rgba(255,200,200,.8)"); });
  }
  /** un lampadaire au sodium (le mât sur le trottoir, le bras au-dessus de la route) : allumé ou éteint ; cote : 0 à gauche, 1 à droite */
  function lampadaire(J, cote, allume) {
    return toile(70, 40, J.k, x => { if (cote) { x.translate(70, 0); x.scale(-1, 1); }
      x.strokeStyle = "#1A1C24"; x.lineWidth = 4; x.lineCap = "round"; x.beginPath(); x.moveTo(12, 34); x.lineTo(12, 18); x.quadraticCurveTo(14, 8, 30, 10); x.lineTo(52, 12); x.stroke();
      rond(x, 12, 34, 5, "#2A2C36"); x.fillStyle = "#2A2C36"; rr(x, 44, 8, 18, 9, 3); x.fill();
      if (allume) { halo(x, 54, 16, 14, "rgba(255,210,120,A)", .9); ovale(x, 54, 16, 7, 4, 0, "#FFF0B0"); } else ovale(x, 54, 16, 7, 4, 0, "#3A3A44"); });
  }
  /** la flaque de lumière d'un lampadaire sur la route */
  function flaque(J) { return toile(190, 150, J.k, x => { const g = x.createRadialGradient(95, 75, 4, 95, 75, 92); g.addColorStop(0, "rgba(255,200,110,.42)"); g.addColorStop(.6, "rgba(255,190,100,.14)"); g.addColorStop(1, "rgba(255,190,100,0)"); x.fillStyle = g; x.save(); x.scale(1, .8); x.beginPath(); x.arc(95, 94, 92, 0, 6.2832); x.fill(); x.restore(); }); }
  /** le voile de la nuit (lampadaires éteints) : une bande verticale, noire au-dessus de la ligne « 640 », transparente en dessous (recopiée à la bonne hauteur, sans calcul) */
  function voile(J) { return toile(4, 1280, Math.min(J.k, 1.5), x => { const g = x.createLinearGradient(0, 560, 0, 640); g.addColorStop(0, "rgba(3,5,14,.94)"); g.addColorStop(1, "rgba(3,5,14,0)"); x.fillStyle = "rgba(3,5,14,.94)"; x.fillRect(0, 0, 4, 560); x.fillStyle = g; x.fillRect(0, 560, 4, 80); }); }
  /** le faisceau de la lampe (une lumière chaude, du coureur jusqu'au bout de sa portée) */
  function faisceau(J) {
    const h = Y0 - Y_FAISCEAU;
    return toile(100, h, J.k, x => { const g = x.createLinearGradient(0, h, 0, 0); g.addColorStop(0, "rgba(255,240,180,.38)"); g.addColorStop(.6, "rgba(255,235,170,.16)"); g.addColorStop(1, "rgba(255,235,170,0)"); x.fillStyle = g;
      x.beginPath(); x.moveTo(44, h); x.lineTo(56, h); x.lineTo(100, 0); x.lineTo(0, 0); x.closePath(); x.fill();
      const r = alea(3); for (let k = 0; k < 18; k++) { const v = r() * h, w = 6 + 44 * (1 - v / h); rond(x, 50 + (r() - .5) * 2 * w, v, .9, "rgba(255,250,220,.6)"); } });
  }
  /** la brume au loin (en haut de la rue) : elle se fond dans le ciel */
  function brume(J, env) { return toile(4, 110, 1, x => { const g = x.createLinearGradient(0, 0, 0, 110); g.addColorStop(0, "rgba(" + PAL[env].brume + ",1)"); g.addColorStop(.55, "rgba(" + PAL[env].brume + ",.75)"); g.addColorStop(1, "rgba(" + PAL[env].brume + ",0)"); x.fillStyle = g; x.fillRect(0, 0, 4, 110); }); }

  /* ---------- les sons : synthétisés, discrets ---------- */
  function sonNuit() {
    let ac = null; try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ac = new AC(); } catch (e) { return null; }
    let bruit = null; try { bruit = ac.createBuffer(1, ac.sampleRate * .6, ac.sampleRate); const d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch (e) { bruit = null; }
    const note = (f1, f2, d, type, vol, t0) => { try { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + (t0 || 0); o.type = type || "sine"; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + d);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .05, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d + .05); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .08); } catch (e) { /* muet */ } };
    const souffle = (d, f, q, vol) => { if (!bruit) return; try { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = bruit; b.type = "bandpass"; b.frequency.value = f; b.Q.value = q;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b); b.connect(g); g.connect(ac.destination); s.start(t); s.stop(t + d + .05); } catch (e) { /* muet */ } };
    return {
      glisse() { souffle(.12, 1400, 1.2, .03); },
      lampe() { note(1800, 1700, .03, "square", .02); },
      fuit() { souffle(.35, 600, 2, .05); note(320, 120, .3, "sawtooth", .02); },
      pile() { note(880, 880, .08, "triangle", .05); note(1320, 1320, .14, "triangle", .05, .07); },
      choc() { note(150, 60, .3, "sawtooth", .07); souffle(.25, 300, .8, .08); },
      vide() { note(300, 200, .12, "square", .02); },
      clignote() { note(120, 120, .5, "square", .012); },
      noir() { note(420, 60, .6, "sawtooth", .04); },
      jour() { note(220, 440, .35, "triangle", .03); },
      faille() { note(90, 40, .7, "sine", .09); souffle(.6, 200, .6, .06); },
      traque() { note(110, 90, .5, "sawtooth", .03); note(140, 100, .4, "sawtooth", .02, .15); },
      record() { note(660, 660, .1, "triangle", .05); note(990, 990, .2, "triangle", .05, .1); },
      pause() { try { ac.suspend(); } catch (e) { } }, reprise() { try { ac.resume(); } catch (e) { } },
      fin() { try { ac.close(); } catch (e) { } }
    };
  }

  /* ---------- le jeu à l'écran ---------- */
  let JEU = null;
  function ouvrirFuite() {
    if (JEU) return;
    styleFU();
    const o = document.createElement("div"); o.className = "fu-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "La fuite");
    o.innerHTML = '<canvas class="fu-cv" aria-hidden="true"></canvas>' +
      '<div class="fu-hud"><span class="fu-m" aria-live="polite">🏃 0 m</span><span class="fu-pile" aria-label="Pile de la lampe"><b>🔋</b><span class="fu-jauge"><i></i></span></span><span class="fu-v" aria-label="Vies">❤️❤️❤️</span><button type="button" class="fu-x" aria-label="Fermer">✕</button></div>' +
      '<div class="fu-msg" aria-live="polite"></div><div class="fu-intro"></div><div class="fu-tourne" role="status">📱 Tourne ton téléphone en hauteur</div>';
    document.body.appendChild(o); document.body.classList.add("fu-ouvert");
    const cv = o.querySelector("canvas"), g = cv.getContext("2d", { alpha: false });
    const J = JEU = { o, cv, g, S: null, raf: 0, dernier: 0, acc: 0, W: 1, H: 1, dpr: 1, s: 1, k: 1, ox: 0, oy: 0, etat: "intro", pause: false, msgT: 0, flash: 0, secousse: 0,
      parts: new Array(80), qual: 1, qn: 0, qs: 0, son: window.FU_SON_OFF || lire("versus.son") === "0" ? null : sonNuit(), palier: PALIER(),
      lut: {}, couches: {}, file: [], gestes: [], envoye: false, cout: 0, flots: [], vu: {}, msgFile: [], doigt: null, lx: LX[1], sy: 1, nuit: 0, eclair: 0, bord: 0, S0: M.nouvelle({ graine: "decor" }) };
    for (let i = 0; i < J.parts.length; i++) J.parts[i] = { x: 0, y: 0, vx: 0, vy: 0, v: 0, c: "#fff", r: 1, g: 0 };
    try { J.reduit = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("reduit"); } catch (e) { J.reduit = false; }
    const taille = () => { const r = o.getBoundingClientRect(), memes = r.width === J.W && r.height === J.H; J.dpr = Math.min(1.5, window.devicePixelRatio || 1) * J.qual; J.W = r.width; J.H = r.height; cv.width = Math.round(J.W * J.dpr); cv.height = Math.round(J.H * J.dpr);
      const haut = 104, s = Math.min(J.W / 360, (J.H - haut - 6) / 640); J.ox = (J.W - 360 * s) / 2; J.oy = J.H - 6 - 640 * s; if (window.Ordi && Ordi.colonne) Ordi.colonne(o, J.ox, 360 * s);   /* 💻 (10/12/2026) compteurs au-dessus de la colonne (ordinateur) */ if (Math.abs(s - J.s) > .001 || !memes) { J.lut = {}; J.couches = {}; } J.s = s; J.k = Math.min(2.25, Math.min(1.5, window.devicePixelRatio || 1) * s);
      const m = o.querySelector(".fu-msg"); if (m) { m.style.top = Math.max(54, Math.round(J.oy - 46)) + "px"; m.style.maxWidth = Math.round(Math.min(380, 352 * s)) + "px"; } };
    taille(); J.taille = taille; addEventListener("resize", taille);
    // les gestes : glisser (changer de couloir), garder le doigt appuyé sans bouger (la lampe), lever le doigt (la lampe s'éteint)
    J.bas = e => { if (e.target.closest("button, .fu-intro, .fu-msg.fin, details, label")) return; if (J.etat !== "jeu") return; e.preventDefault();
      if (J.attendDoigt) { repartir(J); return; }
      if (J.doigt) return;   // un seul doigt compte
      J.doigt = { id: e.pointerId, x: e.clientX, y: e.clientY, rx: e.clientX, ry: e.clientY, repos: performance.now(), glisse: false, lampe: false };
      try { o.setPointerCapture(e.pointerId); } catch (x) { /* rien */ } };
    J.bouge = e => { const d = J.doigt; if (!d || e.pointerId !== d.id || J.etat !== "jeu") return;
      const dx = e.clientX - d.x, dy = e.clientY - d.y, seuil = d.glisse ? 40 : 26;
      if (Math.abs(dx) >= seuil && Math.abs(dx) > Math.abs(dy) * .8) { J.file.push(dx < 0 ? M.G_GAUCHE : M.G_DROITE); d.glisse = true; d.x = e.clientX; d.y = e.clientY; }
      if (Math.hypot(e.clientX - d.rx, e.clientY - d.ry) > 8) { d.rx = e.clientX; d.ry = e.clientY; d.repos = performance.now(); } };
    J.haut = e => { const d = J.doigt; if (!d || e.pointerId !== d.id) return; J.doigt = null;
      if (d.lampe) J.file.push(M.G_ETEINT);
      else if (!d.glisse && J.etat === "jeu" && !J.pause) astuce("👉 Glisse à gauche ou à droite<small>☝️ ou garde le doigt appuyé pour allumer ta lampe</small>", 2); };
    o.addEventListener("pointerdown", J.bas); o.addEventListener("pointermove", J.bouge); o.addEventListener("pointerup", J.haut); o.addEventListener("pointercancel", J.haut);
    J.clavier = e => { if (e.key === "Escape") { fermerFuite(); return; } if (J.etat !== "jeu") return; const k = e.key.toLowerCase();
      if (k === "arrowleft" || k === "a" || k === "q") { J.file.push(M.G_GAUCHE); e.preventDefault(); } else if (k === "arrowright" || k === "d") { J.file.push(M.G_DROITE); e.preventDefault(); }
      else if ((k === " " || k === "arrowup") && !e.repeat) { J.file.push(M.G_ALLUME); e.preventDefault(); } };
    J.clavierH = e => { if (J.etat !== "jeu") return; const k = e.key.toLowerCase(); if (k === " " || k === "arrowup") J.file.push(M.G_ETEINT); };
    document.addEventListener("keydown", J.clavier); document.addEventListener("keyup", J.clavierH);
    J.visib = () => { if (document.visibilityState === "hidden") { if (J.etat === "jeu") pauseFu(J); if (J.son) J.son.pause(); } else if (J.son) J.son.reprise(); }; document.addEventListener("visibilitychange", J.visib);
    o.querySelector(".fu-x").addEventListener("click", () => fermerFuite());
    intro();
    J.raf = requestAnimationFrame(boucle);
  }
  function intro() {
    const J = JEU, C = (window.MJ && MJ.courant && MJ.courant.type === "fuite" && MJ.courant) || window.__FU_C || null, K = (C && C.contenu) || {}, ap = !!window.__FU_SANS_ENVOI;
    const rec = +lire(CLE_RECORD) || 0, el = J.o.querySelector(".fu-intro"), pal = PALIER();
    el.innerHTML = '<div class="fu-carte"><b class="fu-titre">' + esc2((K.ico || "🔦") + " " + (K.titre || "La fuite")) + "</b>" + (K.accroche ? "<p>" + esc2(K.accroche) + "</p>" : "") +
      '<p class="fu-geste">👉 Glisse à gauche ou à droite pour changer de couloir.</p>' +
      '<p class="fu-geste">☝️ Garde le doigt appuyé : ta lampe s\'allume et fait fuir les créatures devant toi. 🔋 Elle s\'use : ramasse les piles.</p>' +
      '<p class="fu-base ordi-clavier">⌨️ Au clavier : <kbd>←</kbd> <kbd>→</kbd> changent de couloir, <kbd>Espace</kbd> maintenue allume la lampe</p>' +   // ⌨️ (10/12/2026) seulement en version ordinateur
      '<p class="fu-base">❤️ 3 vies. Ça accélère, et la nuit garde des surprises : lampadaires qui s\'éteignent, failles qui retournent le monde, créatures dans ton dos…</p>' +
      '<p class="fu-base">🎲 Chaque course est différente.</p>' +
      (pal ? '<p class="fu-pal">💡 ' + (pal >= 4 ? "Toute la ville est rallumée : bravo à tous ! La rue reste ouverte pour l'honneur." : "Déjà " + pluriel(pal, "quartier") + " rallumé" + (pal > 1 ? "s" : "") + " sur 4 dans la ville.") + "</p>" : "") +
      (K.regle && K.regle.length ? "<details class=\"fu-plus\"><summary>📖 Toute la règle</summary><ul>" + K.regle.map(l => "<li>" + esc2(l) + "</li>").join("") + "</ul></details>" : "") +
      '<small>' + (rec ? "🏆 Ta plus longue course du mois : " + mille(rec) + " m" : "Première course du mois") + (ap ? " · aperçu : rien n'est envoyé" : "") + "</small>" +
      '<button type="button" class="fu-go">🔦 Courir</button></div>';
    el.classList.add("on"); J.etat = "intro";
    if (window.incAccueil) incAccueil(el.querySelector(".fu-carte") || el, 202708);   // 🌀 la 4e semaine : une faille s'est ouverte (js/42-incursions.js)
    el.querySelector(".fu-go").addEventListener("click", () => { el.classList.remove("on"); demarrer(); });
  }
  function moisCourant() { const d = new Date(); return d.getFullYear() * 100 + d.getMonth() + 1; }
  function demarrer() {
    const J = JEU; J.palier = PALIER(); if (J.palierFond !== J.palier) { delete J.couches.fond0; delete J.couches.fond1; J.palierFond = J.palier; }
    // la graine : celle du serveur (le jeton de départ) ; dans l'aperçu, une graine d'ici (la course ne part nulle part)
    J.S = M.nouvelle({ graine: window.__FU_SANS_ENVOI ? "apercu" + Date.now() + Math.random() : null });
    J.etat = "jeu"; J.acc = 0; J.dernier = 0; J.gR = J.gJ = 0; J.pause = false; J.attendDoigt = false; J.o.classList.remove("en-pause");
    J.moisDepart = moisCourant(); J.S.mois = J.moisDepart; J.envoye = false; J.file = []; J.gestes = []; J.test = false; J.vu = {}; J.flash = 0; J.secousse = 0; J.flots = []; J.msgFile = [];
    J.lx = LX[1]; J.sy = 1; J.flipT = -1; J.nuit = 0; J.eclair = 0; J.record = +lire(CLE_RECORD) || 0; J.recordPasse = false; J.borne = 250; J.doigt = null; J.vuObj = {};
    for (const p of J.parts) p.v = 0;
    maj(true);
    message("👉 Glisse pour changer de couloir<small>et évite ce qui barre la route</small>", 3.6); J.msgImp = true;
    if (!window.__FU_SANS_ENVOI) { const S = J.S;   // le jeton de départ : le serveur note SON heure, et il sert de graine à la route de cette course
      S.depart = (async () => { try { const r = typeof posterAdmin === "function" ? await posterAdmin({ action: "fuite", op: "debut" }, 15000) : null; return r && r.ok && r.jeton ? { ok: true, jeton: r.jeton } : { ok: false, message: r && r.erreur !== "reseau" && r.message || "" }; } catch (e) { return { ok: false, message: "" }; } })();
      S.depart.then(d => { if (JEU !== J || J.S !== S) return; if (d.ok) { if (S.g === null) { S.g = M.semer(d.jeton); S.jeton = d.jeton; } else S.tard = true; }
        if ((!d.ok || S.tard) && J.etat === "jeu") message("⚠️ " + (d.message ? esc2(d.message) + " Cette course se joue, mais elle ne comptera pas." : S.tard ? "Le départ est arrivé trop tard : cette course se joue, mais elle ne comptera pas." : "Le départ n'a pas pu être noté (pas de réseau ?) : cette course se joue, mais elle ne comptera pas."), 4); }); }
  }
  function codeGestes(J) { return M.coderGestes(J.gestes.concat([[J.S.t, M.G_FIN]])); }
  function fermerFuite() {
    const J = JEU; if (!J) { window.__FU_SANS_ENVOI = false; return; }
    if (J.etat === "jeu" && J.S && J.S.t > 60 && !J.S.fin && !J.envoye && !J.test) {   // course arrêtée en cours : elle compte telle quelle (record local et serveur)
      const S = J.S, n = M.metres(S), ancien = +lire(CLE_RECORD) || 0; if (n > ancien && !window.__FU_SANS_ENVOI) ecrire(CLE_RECORD, String(n));
      try { if (typeof toast === "function" && !window.__FU_SANS_ENVOI) toast("🏁 Course arrêtée : tes " + mille(n) + " m comptent"); } catch (e) { /* hors appli */ }
      envoyer(S, codeGestes(J)); }
    window.__FU_SANS_ENVOI = false; cancelAnimationFrame(J.raf);
    removeEventListener("resize", J.taille); document.removeEventListener("keydown", J.clavier); document.removeEventListener("keyup", J.clavierH); document.removeEventListener("visibilitychange", J.visib);
    if (J.son) J.son.fin(); J.o.remove(); document.body.classList.remove("fu-ouvert"); JEU = null;
  }
  /** une bulle (au-dessus de la rue, jamais sur le coureur) */
  function message(html, duree, fin) { const J = JEU; if (!J) return; const m = J.o.querySelector(".fu-msg"); m.className = "fu-msg" + (html ? " on" : "") + (fin ? " fin" : ""); m.innerHTML = "<span>" + html + "</span>"; J.msgT = duree || 1.4; J.msgFin = !!fin; }
  /** une petite astuce : jamais par-dessus une bulle importante (une nouveauté) */
  function astuce(html, duree) { const J = JEU; if (J && J.msgImp && J.msgT > 0 && J.msgT < 90) return; message(html, duree); }
  /** les bulles qui présentent une nouveauté passent l'une après l'autre */
  function annoncer(J, html, d) { if (J.msgT > 0 && J.msgT < 90 && J.msgImp) J.msgFile.push([html, d]); else { message(html, d); J.msgImp = true; } }
  function boucle(now) {
    const J = JEU; if (!J) return; const t0 = performance.now();
    if (!J.dernier) J.grace = 6; else if (J.grace > 0) J.grace--;
    const brut = J.dernier ? (now - J.dernier) / 1000 : 1 / 60, dt = Math.min(IMG_MAX, brut); J.dernier = now;
    if (J.msgT > 0 && J.msgT < 90 && (J.msgT -= dt) <= 0) { J.msgImp = false; const f = J.msgFile && J.msgFile.shift(); if (f) { message(f[0], f[1]); J.msgImp = true; } else J.o.querySelector(".fu-msg").classList.remove("on"); }
    const tourne = J.tourneQ || (J.tourneQ = (() => { try { return matchMedia("(orientation: landscape) and (pointer: coarse) and (max-height: 560px)"); } catch (e) { return { matches: false }; } })());
    if (J.etat === "jeu" && !J.pause && !tourne.matches && brut > IMG_MAX && !(J.grace > 0)) pauseFu(J);
    else if (J.etat === "jeu" && !J.pause && !tourne.matches) {
      // le doigt posé sans bouger depuis 0,15 s : la lampe s'allume
      const d = J.doigt; if (d && !d.lampe && now - d.repos >= 150) { d.lampe = true; J.file.push(M.G_ALLUME); }
      J.acc += dt; let n = 0; const S = J.S;
      while (J.acc >= PAS && n < PAS_IMG) {
        let g = -1;
        if (J.auto) g = J.auto(S); else if (J.file.length) g = J.file.shift();
        if (g >= 0) J.gestes.push([S.t + 1, g]);
        M.pas(S, g); J.acc -= PAS; n++; lireEv(J, S);
        if (S.fin) { finir(); break; } }
      if (J.etat === "jeu" && !J.sansGarde && tropLent(J, brut, n * PAS)) pauseFu(J, LENT_MSG);
      if (J.etat === "jeu") { nouveautes(J, J.S); maj(); }
      J.qn++; J.qs += dt; if (J.qn >= 60) { if (J.qs / J.qn > 1 / 40 && J.qual > .56) { J.qual = Math.max(.55, J.qual - .15); J.taille(); } J.qn = 0; J.qs = 0; }
    }
    if (J.etat !== "jeu" || !J.S) prechauffer(J);
    particules(J, dt); if (J.flash > 0) J.flash -= dt * 2.5; if (J.secousse > 0) J.secousse -= dt * 3; if (J.bord > 0) J.bord -= dt;
    dessiner(J, now / 1000, dt);
    const c = performance.now() - t0; J.cout = J.cout ? J.cout * .95 + c * .05 : c;
    J.raf = requestAnimationFrame(boucle);
  }
  function tropLent(J, reel, jeu) { J.gR = (J.gR || 0) + reel; J.gJ = (J.gJ || 0) + jeu; if (J.gR < 3) return false; const lent = J.gJ < .85 * J.gR; J.gR = J.gJ = 0; return lent; }
  function pauseFu(J, pourquoi) {
    J.pause = true; J.attendDoigt = false; J.file = []; if (J.doigt && J.doigt.lampe) J.file.push(M.G_ETEINT); J.doigt = null; J.o.classList.add("en-pause");
    message("⏸ " + (pourquoi || "En pause") + '<small><button type="button" class="fu-rep">▶ Reprendre</button></small>', 999, true);
    const b = J.o.querySelector(".fu-rep"); if (b) b.addEventListener("click", () => { J.o.classList.remove("en-pause"); J.attendDoigt = true; message("👆 Touche l'écran pour reprendre", 999); });
  }
  function repartir(J) { if (!J.attendDoigt) return; J.attendDoigt = false; J.pause = false; J.dernier = 0; J.acc = 0; J.gR = J.gJ = 0; message("", 0); }
  function vibrer(p) { try { if (window.SONS && SONS.vibrer) SONS.vibrer(p); else if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* sans vibreur */ } }
  /** des éclats (en pixels du terrain, dans le monde : ils se retournent avec lui) */
  function eclats(J, x, y, c, n, v, g) { if (J.reduit) n = Math.min(n, 4); for (let i = 0; i < n; i++) { const p = J.parts.find(q => q.v <= 0) || J.parts[i % J.parts.length], a = Math.random() * 6.283, sp = (v || 120) * (.3 + Math.random());
    p.x = x; p.y = y; p.vx = Math.cos(a) * sp; p.vy = Math.sin(a) * sp; p.v = .5 + Math.random() * .4; p.c = c; p.r = 1.2 + Math.random() * 2.2; p.g = g === undefined ? 0 : g; } }
  function particules(J, dt) { for (let i = 0; i < J.parts.length; i++) { const p = J.parts[i]; if (p.v <= 0) continue; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.vx *= .96; p.vy *= .96; p.v -= dt * 1.4; } }
  /** un texte qui monte (mètres, « +1 pile ») */
  function flot(J, txt, x, y, c, gros) { J.flots.push({ txt, x, y, c, v: 0, gros: !!gros }); if (J.flots.length > 8) J.flots.shift(); }
  /** ce qui arrive pour la première fois sur la route : sa bulle (une à la fois) */
  function nouveautes(J, S) {
    const V = J.vuObj;
    for (const o of S.obj) { if (o.st || !M.visible(S, o)) continue;
      if (o.k === "p" && !V.p) { V.p = 1; annoncer(J, "🔋 Une pile !<small>Passe dessus : elle recharge ta lampe</small>", 3); }
      else if (o.k === "c" && !V.c) { V.c = 1; annoncer(J, "👀 Une créature !<small>Garde le doigt appuyé : ta lampe la fait fuir</small>", 3.4); }
      else if (o.k === "c" && !V.h3 && S.obj.filter(q => q.k === "c" && !q.st && q.ta === o.ta).length === 3) { V.h3 = 1; annoncer(J, "🔦 Toute une rangée !<small>Impossible de l'éviter : allume ta lampe</small>", 3); }
      else if (o.k === "f" && !V.f) { V.f = 1; annoncer(J, "⚡ Une faille !<small>En la traversant, le monde se retourne</small>", 3); } }
    const m = M.metres(S);
    if (m >= J.borne) { flot(J, mille(J.borne) + " m", LX[S.l], Y0 - 70, "#FFE7A0", true); J.borne = (Math.floor(m / 250) + 1) * 250; }
    if (J.record > 0 && !J.recordPasse && m > J.record) { J.recordPasse = true; if (J.son) J.son.record(); astuce("🏆 Nouveau record !<small>Plus loin que ta meilleure course du mois</small>", 2.2); }
  }
  function lireEv(J, S) {
    const E = S.ev, X = () => LX[S.l];
    for (let i = 0; i < E.length; i++) {
      const k = E[i], a = k.split(":"), ty = a[0];
      if (ty === "couloir") { if (J.son) J.son.glisse(); }
      else if (ty === "bord") { J.bord = .25; astuce("Bord de la route : pas plus loin !", 1.2); }
      else if (ty === "lampe") { if (J.son) J.son.lampe(); }
      else if (ty === "vide" || ty === "pilevide") { if (J.son) J.son.vide(); astuce("🔋 Pile vide !<small>Ramasse une pile, ou éteins : elle se recharge doucement</small>", 2.2); }
      else if (ty === "fuit") { const o = S.obj.find(q => q.id === +a[1]); if (J.son) J.son.fuit(); if (o) eclats(J, LX[o.l], yD(o.d), "#7A6AA8", 12, 110); }
      else if (ty === "pile") { if (J.son) J.son.pile(); eclats(J, X(), Y0 - 20, "#9CFF7A", 10, 120); flot(J, "+🔋", X(), Y0 - 40, "#B8FF9A"); vibrer(10); }
      else if (ty === "choc") { if (J.son) J.son.choc(); vibrer([60, 40, 90]); if (!J.reduit) { J.flash = 1; J.secousse = 1; } eclats(J, X(), Y0 - 10, a[1] === "o" ? "#C9C2B0" : "#8A3A6A", 14, 150);
        message("💥 Aïe ! −1 ❤️<small>" + (a[1] === "h" ? "Une créature t'a rattrapé par derrière" : a[1] === "c" ? "Une créature t'a attrapé : allume ta lampe" : "Tu as heurté un obstacle") + (S.vies === 1 ? " · dernière vie !" : "") + "</small>", 2); J.msgImp = true; maj(true); }
      else if (ty === "clignote") { if (J.son) J.son.clignote(); if (!J.vu.clignote) { J.vu.clignote = 1; annoncer(J, "💡 Les lampadaires clignotent…<small>ils vont s'éteindre !</small>", 2.6); } }
      else if (ty === "noir") { if (J.son) J.son.noir(); if (!J.vu.noir) { J.vu.noir = 1; J.msgFile = []; message("🌑 Noir complet<small>Tu ne vois plus que près de toi… ou dans ta lampe</small>", Math.max(1.8, (S.noirF - S.t) * PAS)); J.msgImp = true; } }   // (tout de suite : la bulle ne dure pas plus que le noir)
      else if (ty === "jour") { if (J.son) J.son.jour(); if (!J.vu.jour) { J.vu.jour = 1; message("💡 La lumière revient<small>… pour l'instant</small>", 1.8); J.msgImp = true; } }
      else if (ty === "faille") { const env = +a[1]; if (J.son) J.son.faille(); vibrer(50); J.flipT = 0; J.flipDe = J.sy; J.flipA = env ? -1 : 1; if (J.reduit) { J.sy = J.flipA; J.flipT = -1; }
        if (!J.reduit) J.flash = .6;
        if (env && !J.vu.envers) { J.vu.envers = 1; message("🙃 Le monde à l'envers !<small>La route arrive d'en bas, maintenant : glisse toujours à gauche ou à droite</small>", 3.4); J.msgImp = true; }
        else if (!env && !J.vu.endroit) { J.vu.endroit = 1; astuce("🙂 Retour à l'endroit", 1.6); } }
      else if (ty === "traque") { if (J.son) J.son.traque(); if (!J.vu.traque) { J.vu.traque = 1; annoncer(J, "⚠️ Dans ton dos !<small>Une créature arrive par derrière : change de couloir</small>", 3.2); } }
    }
    E.length = 0;
  }
  let HUD_K = "";
  function maj(force) {
    const J = JEU, S = J.S; if (!S) return;
    const m = M.metres(S), allume = S.lampe && S.pile > 0, k = m + "|" + S.vies + "|" + (S.pile >> 1) + "|" + allume; if (k === HUD_K && !force) return; HUD_K = k;
    const q = s => J.o.querySelector(s);
    q(".fu-m").textContent = "🏃 " + mille(m) + " m"; q(".fu-v").textContent = "❤️".repeat(Math.max(0, S.vies)) + "🤍".repeat(Math.max(0, VIES - Math.max(0, S.vies)));
    const p = q(".fu-pile"); p.classList.toggle("bas", S.pile < 25); p.classList.toggle("on", !!allume); q(".fu-jauge i").style.transform = "scaleX(" + (S.pile / M.PILE_MAX).toFixed(3) + ")";
  }
  function finir() {
    const J = JEU, S = J.S; J.etat = "fin"; J.file = []; J.doigt = null;
    const n = M.metres(S), ancien = +lire(CLE_RECORD) || 0, apercu = !!window.__FU_SANS_ENVOI, record = n > ancien; if (record && !J.test && !apercu) ecrire(CLE_RECORD, String(n));
    message('<span class="fu-k">' + (S.fin ? "👻 Rattrapé dans le noir" : "🏁 Course arrêtée") + '</span><b class="fu-n">🏃 ' + mille(n) + ' m</b><span>⏱ ' + duree(S.t * PAS) + (S.passees ? " · ⚡ " + pluriel(S.passees, "faille") : "") + "</span>" +
      "<span>👻 " + S.chassees + " créature" + (S.chassees > 1 ? "s" : "") + " chassée" + (S.chassees > 1 ? "s" : "") + " · 🔋 " + pluriel(S.piles, "pile") + "</span>" +
      "<span>" + (record ? (ancien ? "🏆 Nouveau record ! (avant : " + mille(ancien) + " m)" : "🏁 Ta première course") : "Record du mois : " + mille(ancien) + " m") + "</span>" +
      (apercu || J.test || typeof htmlProchainMJ !== "function" ? "" : htmlProchainMJ("fuite", n, ancien)) +   // 🎯 prochain palier (Théo, 12/12/2026 ; js/9-minijeux.js)
      '<small class="fu-env">' + (apercu ? "Aperçu : cette course n'est envoyée nulle part." : "⏳ Envoi de ta course…") + "</small>" +
      '<span class="fu-bts"><button type="button" class="fu-rejouer">↻ Rejouer</button><button type="button" class="fu-fermer">Fermer</button></span>' +
      (typeof sigLien === "function" && !apercu ? sigLien("grand · fuite", "🔦 La fuite (grand jeu)") : ""), 999, true);   // 🐞 10/12 (Théo) : « Un souci ? », discret, sous le résultat (js/signaler.js), jamais en aperçu admin
    J.msgFile = [];
    J.o.querySelector(".fu-rejouer").addEventListener("click", () => { message("", 0); demarrer(); });
    J.o.querySelector(".fu-fermer").addEventListener("click", () => fermerFuite());
    if (!J.test) envoyer(S, codeGestes(J));
  }
  async function envoyer(S, gestes) {
    const J = JEU; if (J) J.envoye = true;
    if (window.__FU_SANS_ENVOI || S.t < 60) return;   // aperçu admin : la course ne part jamais au serveur
    const el = () => JEU && JEU.S === S ? document.querySelector(".fu-msg.fin .fu-env") : null;
    const dire = txt => { const e0 = el(); if (e0) e0.textContent = txt; else if (JEU && JEU.etat === "jeu") { message("Course précédente : " + esc2(txt), 3.5); JEU.msgImp = true; } else { try { if (typeof toast === "function") toast("Course précédente : " + txt); } catch (x) { /* hors appli */ } } };
    const d = S.depart ? await S.depart : null;
    if (!d || !d.ok) { dire("⚠️ " + (d && d.message ? d.message + " Elle ne compte pas." : "Le départ de cette course n'a pas été noté (pas de réseau) : elle ne compte pas. Rejoue avec du réseau.")); return; }
    if (S.tard || S.jeton !== d.jeton) { dire("⚠️ Le départ est arrivé trop tard : cette course ne compte pas. Rejoue."); return; }
    let r = null;
    try { r = typeof posterAdmin === "function" ? await posterAdmin({ action: "fuite", op: "partie", metres: M.metres(S), mois: S.mois || MOIS_K, jeton: d.jeton, gestes, regles: 2, app: typeof appareilJeu === "function" ? appareilJeu() : "" }, 25000) : null; } catch (e) { r = null; }
    if (r && r.ok) {
      dire("✅ " + (r.message || "Course enregistrée.") + (typeof r.total === "number" && Array.isArray(r.paliers) ? " · la ville : " + mille(r.total) + " / " + mille(r.paliers[r.paliers.length - 1]) + " m" : "") + (r.manque ? " · " + r.manque : "") + (r.mesEssais > 0 ? " · ✋ " + (typeof texteEssais === "function" ? texteEssais(r.mesEssais) : r.mesEssais + " essais") + " ce mois-ci" : ""));
      try { if (typeof chargerMJ === "function") chargerMJ(true); } catch (x) { /* plus tard */ } }
    else dire("⚠️ " + (r && r.erreur === "reseau" ? "Pas de réseau : cette course n'est pas partie. Rejoue quand le réseau revient." : (r && r.message) || "Le serveur n'a pas reçu cette course : rejoue."));
  }

  /* ---------- le dessin d'une image ---------- */
  function couche(J, cle, f) { let c = J.couches[cle]; if (!c) c = J.couches[cle] = f(); return c; }
  /** tout ce qui se dessine une fois (pendant l'écran d'accueil : une petite image par image, jamais tout d'un coup) */
  const A_PREPARER = [["fond0", J => fond(J, 0)], ["route0", J => route(J, 0)], ["route1", J => route(J, 1)], ["fond1", J => fond(J, 1)], ["voile", voile], ["faisceau", faisceau], ["brume0", J => brume(J, 0)], ["brume1", J => brume(J, 1)],
    ["flaque", flaque], ["pile", pile], ["faille", faille], ["l00", J => lampadaire(J, 0, 0)], ["l01", J => lampadaire(J, 0, 1)], ["l10", J => lampadaire(J, 1, 0)], ["l11", J => lampadaire(J, 1, 1)],
    ["y0", J => yeux(J, 0)], ["y1", J => yeux(J, 1)]].concat([0, 1, 2].map(s => ["o" + s, J => obstacle(J, s)]), [0, 1, 2].map(s => ["c" + s, J => creature(J, s, 0)]), [0, 1, 2].map(s => ["h" + s, J => creature(J, s, 1)]),
    [0, 1, 2, 3].map(f => ["r" + f, J => coureur(J, f, 0)]), [0, 1, 2, 3].map(f => ["R" + f, J => coureur(J, f, 1)]));
  function prechauffer(J) { for (const [cle, f] of A_PREPARER) if (!J.couches[cle]) { J.couches[cle] = f(J); return; } }
  const img = (J, cle) => { let c = J.couches[cle]; if (!c) { const a = A_PREPARER.find(x => x[0] === cle); c = J.couches[cle] = a[1](J); } return c; };
  function dessiner(J, ts, dt) {
    const g = J.g, S = J.S || J.S0, dpr = J.dpr, s = J.s;
    // le retournement du monde (une faille) : l'échelle verticale passe de 1 à −1 en 0,45 s ; la couleur du monde change à mi-chemin
    if (J.flipT >= 0) { J.flipT += dt / .45; const u = Math.min(1, J.flipT); J.sy = J.flipDe + (J.flipA - J.flipDe) * (1 - Math.cos(u * Math.PI)) / 2; if (u >= 1) { J.sy = J.flipA; J.flipT = -1; } }
    const env = J.flipT >= 0 ? (J.sy < 0 ? 1 : 0) : S.envers;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.drawImage(img(J, "fond" + env), 0, 0, J.W, J.H);
    { const I = window.incursionDe && incursionDe(202708); if (I) I.dessiner(g, J, ts, env); }   // 🌀 la 4e semaine : les bougies flottantes, dans le ciel au-dessus des toits (décor seulement)
    const fr = clamp(J.acc / PAS, 0, 1), v = S.fin ? 0 : S.v, sh = J.secousse > 0 && !J.reduit ? J.secousse * 5 : 0, sy = J.sy;
    const T = (x, y) => [x, 320 + (y - 320) * sy];   // un point du monde → le terrain (retourné)
    g.setTransform(dpr * s, 0, 0, dpr * s * sy, dpr * (J.ox + (sh ? (Math.random() - .5) * sh : 0)), dpr * (J.oy + 320 * s * (1 - sy) + (sh ? (Math.random() - .5) * sh : 0)));
    g.save(); g.beginPath(); g.rect(-400, 0, 1160, 640); g.clip();
    // la rue qui défile (deux morceaux), au-delà du terrain : les trottoirs continuent
    const def = (S.dist + v * fr) * KD, off = def % TH, R = img(J, "route" + env);
    g.fillStyle = env ? "#0E161B" : "#141826"; g.fillRect(-400, 0, 400, 640); g.fillRect(360, 0, 400, 640);
    for (let y = off - TH; y < 640; y += TH) g.drawImage(R, 0, y, 360, TH);
    // les lampadaires : allumés (avec leur flaque de lumière), qui clignotent, ou éteints
    const clig = S.t >= S.noirD - 42 && S.t < S.noirD, on = !S.noir && !(clig && (Math.floor(ts * 13) % 3 === 0 || (S.noirD - S.t) < 10)), base = Math.floor(def / LAMPE_PAS);
    const lamps = []; for (let k = base - 1; k <= base + 3; k++) { const y = Y0 + def - k * LAMPE_PAS - 160; if (y < -60 || y > 700) continue; lamps.push([k & 1, y]); }
    if (on) for (const [c, y] of lamps) g.drawImage(img(J, "flaque"), c ? 220 : -50, y - 60, 190, 150);
    // le record du mois : une ligne d'or tracée sur la route
    let yRec = null; if (J.record > 0) { const dr = J.record * M.METRE - (S.dist + v * fr); if (dr > 0 && dr < 700 * M.FX) { yRec = yD(dr); g.fillStyle = "rgba(255,210,80,.85)"; for (let x = 30; x < 330; x += 20) g.fillRect(x, yRec - 2, 12, 4); } }
    // les objets (corps), du plus loin au plus près
    const vis = []; for (const o of S.obj) { const vu = M.visible(S, o) || (S.noir && o.k === "o" && o.d < M.VIS_N && o.d > -M.BACK); if (!vu && !o.st) continue; vis.push(o); }
    const yObj = o => yD(o.d - (o.k === "h" ? -M.CC : o.k === "c" && !o.st ? S.v + M.CV : S.v) * fr * (S.fin ? 0 : 1));
    vis.sort((a, b) => b.d - a.d);
    // ce qui est déjà passé s'efface vite (derrière le coureur, ou le traqueur qui l'a dépassé) : on ne regarde que ce qui arrive
    const passe = o => o.k === "h" ? (o.d > 0 ? clamp(1 - o.d / (160 * M.FX), 0, 1) : 1) : o.d < 0 ? clamp(1 + o.d / (110 * M.FX), 0, 1) : 1;
    for (const o of vis) { const y = yObj(o), x = LX[o.l] || 180;
      if (o.k === "f") { const p = .75 + (J.reduit ? 0 : .25 * Math.sin(ts * 9)); g.globalAlpha = o.st ? Math.max(0, 1 - (S.t - o.t1) / 30) : p; g.drawImage(img(J, "faille"), 0, y - 35, 360, 70); g.globalAlpha = 1; continue; }
      if (o.k === "p") { if (o.st) continue; continue; }   // (dessinée après le voile : elle brille toujours)
      const brouille = (o.d > M.VIS_N - 40 * M.FX ? .45 : 1) * passe(o); if (brouille <= 0) continue;
      if (o.k === "o") { g.globalAlpha = o.st === 3 ? .6 * passe(o) : brouille; g.drawImage(img(J, "o" + o.s), x - 48, y - 40, 96, 80); g.globalAlpha = 1; continue; }
      // une créature : elle avance (en se balançant) ; chassée par la lampe, elle se recroqueville et s'enfuit sur le côté en fumée
      let cx = x, a = brouille, k = 1;
      if (o.st === 1) { const u = Math.min(1, (S.t - o.t1) / 40); cx = x + (o.l === 0 ? -1 : o.l === 2 ? 1 : (o.id & 1 ? 1 : -1)) * u * 120; a = 1 - u; k = 1 - u * .5; }
      else if (o.st === 3) a = .5 * passe(o);
      const bal = J.reduit ? 0 : Math.sin(ts * 8 + o.id) * 3;
      g.globalAlpha = Math.max(0, a); g.drawImage(img(J, (o.k === "h" ? "h" : "c") + o.s), cx - 42 * k + bal, y - 56 * k, 84 * k, 96 * k); g.globalAlpha = 1; }
    // le coureur (il clignote après un choc), légèrement penché pendant qu'il change de couloir
    const cible = LX[S.l]; J.lx += clamp(cible - J.lx, -dt * 900, dt * 900);
    const allume = S.lampe && S.pile > 0, f = S.fin ? 0 : Math.floor((S.dist + v * fr) / (M.FX * 26)) % 4;
    if (!(S.inv > 0 && Math.floor(S.inv / 5) % 2) || J.reduit) { g.save(); g.translate(J.lx + (J.bord > 0 && !J.reduit ? Math.sin(J.bord * 60) * 4 : 0), Y0); g.rotate(clamp((cible - J.lx) / 400, -.25, .25));
      g.drawImage(img(J, (allume ? "R" : "r") + f), -30, -40, 60, 76); g.restore(); }
    // les mâts des lampadaires (par-dessus la route)
    for (const [c, y] of lamps) g.drawImage(img(J, "l" + c + (on ? 1 : 0)), c ? 290 : 0, y - 20, 70, 40);
    // la nuit : quand les lampadaires sont éteints, un voile noir, sauf près du coureur et dans le faisceau de sa lampe (son couloir)
    J.nuit += clamp((S.noir ? 1 : 0) - J.nuit, -dt * 3, dt * 9);
    if (J.nuit > .01) { const Vl = img(J, "voile"), yc = yD(M.rayonNoir(S.v)), xl = LX[S.l] - LW / 2;
      g.globalAlpha = J.nuit;
      if (allume) { g.drawImage(Vl, -400, yc - 640, 400 + xl, 1280); g.drawImage(Vl, xl, Y_FAISCEAU - 640, LW, 1280); g.drawImage(Vl, xl + LW, yc - 640, 760 - xl - LW, 1280); }
      else g.drawImage(Vl, -400, yc - 640, 1160, 1280);
      g.globalAlpha = 1; }
    // le faisceau de la lampe
    if (allume) { const fl = J.reduit ? 1 : .9 + .1 * Math.sin(ts * 31); g.globalAlpha = fl; g.drawImage(img(J, "faisceau"), J.lx - 50 + 10, Y_FAISCEAU, 100, Y0 - Y_FAISCEAU - 34); g.globalAlpha = 1; }
    // ce qui se voit toujours, même dans le noir : les yeux des créatures, les piles, les traqueurs qui arrivent par derrière
    for (const o of vis) { const y = yObj(o), x = LX[o.l] || 180;
      if (o.k === "p" && !o.st) { const b = J.reduit ? 0 : Math.sin(ts * 5 + o.id) * 3; g.drawImage(img(J, "pile"), x - 24, y - 30 + b, 48, 60); }
      else if ((o.k === "c" || o.k === "h") && o.st !== 1 && o.st !== 3) { const bal = J.reduit ? 0 : Math.sin(ts * 8 + o.id) * 3, hy = o.s === 1 ? -20 : o.s === 2 ? -16 : -30, cl = J.reduit || Math.floor(ts * 3 + o.id) % 7 ? 1 : .2;
        g.globalAlpha = cl * passe(o); g.drawImage(img(J, o.k === "h" ? "y1" : "y0"), x - 20 + bal, y + hy - 11 + (o.s === 0 ? -4 : 0), 40, 22); g.globalAlpha = 1;
        if (o.k === "h" && o.d < 0) { const p = .55 + (J.reduit ? .2 : .35 * Math.sin(ts * 12)); g.fillStyle = "rgba(255,40,80," + p.toFixed(2) + ")"; g.beginPath(); g.moveTo(x - 22, 632); g.lineTo(x + 22, 632); g.lineTo(x, 610); g.closePath(); g.fill(); } } }
    // la brume au loin (le haut de la rue se fond dans le ciel)
    g.drawImage(img(J, "brume" + env), -400, 0, 1160, 110);
    // les éclats (dans le monde)
    for (const q of J.parts) { if (q.v <= 0) continue; g.globalAlpha = Math.min(1, q.v * 2); g.fillStyle = q.c; g.fillRect(q.x - q.r, q.y - q.r, 2 * q.r, 2 * q.r); }
    g.globalAlpha = 1;
    g.restore();
    // les textes (jamais à l'envers) : le mot « record » sur sa ligne, les mètres et les piles qui montent
    g.setTransform(dpr * s, 0, 0, dpr * s, dpr * J.ox, dpr * J.oy); g.textAlign = "center"; g.lineJoin = "round";
    if (yRec !== null && yRec > 100 && yRec < 640) { const p = T(330, yRec); g.font = "800 12px system-ui,sans-serif"; g.textAlign = "right"; g.lineWidth = 3; g.strokeStyle = "rgba(10,12,24,.85)"; g.strokeText("🏆 ton record", 326, p[1] - 6 * Math.sign(sy || 1)); g.fillStyle = "#FFD86A"; g.fillText("🏆 ton record", 326, p[1] - 6 * Math.sign(sy || 1)); g.textAlign = "center"; }
    for (let q = J.flots.length - 1; q >= 0; q--) { const fl = J.flots[q]; fl.v += dt; const u = fl.v / 1.1; if (u >= 1) { J.flots.splice(q, 1); continue; } const p = T(fl.x, fl.y);
      g.globalAlpha = 1 - u * u; g.font = "900 " + (fl.gros ? 22 : 17) + "px system-ui,sans-serif"; g.lineWidth = 4; g.strokeStyle = "rgba(10,12,24,.85)"; g.strokeText(fl.txt, p[0], p[1] - u * 40); g.fillStyle = fl.c; g.fillText(fl.txt, p[0], p[1] - u * 40); }
    g.globalAlpha = 1;
    // l'envers : de temps en temps un éclair rouge au loin (jamais avec « animations réduites »)
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (env && !J.reduit && J.etat === "jeu" && !J.pause) { J.eclair -= dt; if (J.eclair < -3 - (S.t % 5)) J.eclair = .18; }
    if (J.eclair > 0) { g.fillStyle = "rgba(255,60,80," + (J.eclair * .5).toFixed(3) + ")"; g.fillRect(0, 0, J.W, J.H); }
    if (J.flash > 0) { g.fillStyle = "rgba(255,60,60," + (Math.max(0, J.flash) * .22).toFixed(3) + ")"; g.fillRect(0, 0, J.W, J.H); }
  }
  function styleFU() {
    if (document.getElementById("fu-style")) return;
    const s = document.createElement("style"); s.id = "fu-style";
    s.textContent = ".fu-ov{position:fixed;inset:0;z-index:9000;background:#060A1C;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden;color:#F4F1FF;font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
      ".fu-cv{position:absolute;inset:0;width:100%;height:100%;display:block}.fu-ov.en-pause .fu-cv{visibility:hidden}.fu-rep{margin-top:8px;padding:10px 16px;border-radius:12px;border:0;background:#FFD27A;color:#2A1A05;font:800 15px system-ui,sans-serif}" +
      ".fu-hud{position:absolute;top:calc(env(safe-area-inset-top,0px) + 8px);left:10px;right:10px;display:flex;align-items:center;gap:6px;pointer-events:none;font:800 14px/1 system-ui,sans-serif;z-index:3}" +
      ".fu-hud>span{background:rgba(8,10,24,.9);border:1px solid #3A3A62;color:#F4F1FF;padding:7px 9px;border-radius:999px;font-variant-numeric:tabular-nums;white-space:nowrap}.fu-m{color:#FFD86A!important}.fu-v{margin-left:auto}" +
      ".fu-pile{display:flex;align-items:center;gap:5px}.fu-pile b{font-weight:400}.fu-jauge{width:46px;height:9px;border-radius:5px;background:rgba(255,255,255,.18);position:relative;overflow:hidden}" +
      ".fu-jauge i{position:absolute;inset:0;background:#8CFF6A;transform-origin:left;transform:scaleX(1)}.fu-pile.on{border-color:#FFE59A!important;background:rgba(60,48,10,.92)!important}.fu-pile.bas .fu-jauge i{background:#FF5A5A}" +
      ".fu-x{pointer-events:auto;width:38px;height:38px;flex:none;border-radius:50%;border:1px solid #3A3A62;background:rgba(8,10,24,.92);color:#F4F1FF;font-size:15px}" +
      ".fu-msg{position:absolute;left:50%;top:60px;transform:translate(-50%,0) scale(.94);opacity:0;transition:opacity .18s,transform .18s;pointer-events:none;z-index:4;text-align:center;width:max-content;max-width:min(94vw,380px);" +
      "font:700 15px/1.3 system-ui,sans-serif;color:#F4F1FF;background:rgba(10,10,26,.95);border:1px solid #5A3A6A;border-radius:14px;padding:8px 12px}" +
      ".fu-msg.on{opacity:1;transform:translate(-50%,0) scale(1)}.fu-msg:not(.on){visibility:hidden}" +
      ".fu-msg.fin{top:50%!important;transform:translate(-50%,-50%)!important;pointer-events:auto;padding:18px 16px;max-height:calc(100% - 80px);overflow-y:auto;width:min(92vw,380px)}.fu-msg.fin>span{display:flex;flex-direction:column;gap:7px;align-items:center}" +
      ".fu-msg small{display:block;font:600 13px/1.35 system-ui,sans-serif;color:#DCD6F0}" +
      ".fu-k{font:700 12px system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#FF8A8A}.fu-n{font:800 46px/1 system-ui,sans-serif;color:#FFD86A}" +
      ".fu-bts{display:flex!important;flex-direction:row!important;gap:10px;margin-top:6px}.fu-bts button,.fu-go{min-width:110px;min-height:44px;padding:12px 16px;border-radius:12px;border:1px solid #5A3A6A;background:#1E1A34;color:#F4F1FF;font:800 15px system-ui,sans-serif}" +
      ".fu-bts .fu-rejouer,.fu-go{background:#FFD27A;border-color:#C99A2A;color:#2A1A05}" +
      ".fu-intro{position:absolute;inset:0;z-index:5;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(6,8,20,.6)}.fu-intro.on{display:flex}" +
      ".fu-carte{display:flex;flex-direction:column;gap:10px;align-items:center;max-width:360px;max-height:100%;overflow-y:auto;background:rgba(14,12,30,.97);border:1px solid #6A2A3A;border-radius:16px;padding:20px 18px;text-align:center}" +
      ".fu-titre{font:800 26px/1.15 Georgia,'Times New Roman',serif;color:#FF4A4A;letter-spacing:.02em;text-shadow:0 0 1px #FFB0B0}.fu-carte p{margin:0;color:#E6E0F6;font:500 14px/1.4 system-ui,sans-serif}" +
      ".fu-carte ul{margin:0;padding:0 0 0 18px;text-align:left;display:grid;gap:6px;font:500 13.5px/1.4 system-ui,sans-serif;color:#E6E0F6}" +
      ".fu-base{font:600 13.5px/1.4 system-ui,sans-serif!important;color:#F4F1FF!important}.fu-pal{font:700 13.5px/1.4 system-ui,sans-serif!important;color:#FFD27A!important}.fu-plus{text-align:left;color:#E6E0F6;font:500 13px/1.4 system-ui,sans-serif;align-self:stretch}.fu-plus summary{cursor:pointer;font-weight:700;min-height:28px}" +
      ".fu-carte small{color:#D2CCE6;font:600 12.5px/1.35 system-ui,sans-serif}.fu-geste{font:700 14.5px/1.4 system-ui,sans-serif!important;color:#FFC98A!important}" +
      ".fu-tourne{position:absolute;inset:0;z-index:8;display:none;align-items:center;justify-content:center;text-align:center;padding:20px;background:rgba(6,8,20,.96);font:800 20px/1.3 system-ui,sans-serif;color:#F4F1FF}" +
      "@media (orientation:landscape) and (pointer:coarse) and (max-height:560px){.fu-tourne{display:flex}}" +
      "@media (max-width:374px){.fu-hud{gap:4px;font-size:12.5px}.fu-hud>span{padding:6px 6px}.fu-jauge{width:34px}}body.fu-ouvert>*:not(.fu-ov){visibility:hidden;content-visibility:hidden}@media (prefers-reduced-motion:reduce){.fu-msg{transition:none}}";
    document.head.appendChild(s);
  }

  window.ouvrirFuite = ouvrirFuite; window.fermerFuite = fermerFuite;
  // accès de test : seulement sous un navigateur de test (navigator.webdriver) ; jamais chez un joueur
  if (!(typeof navigator !== "undefined" && navigator.webdriver)) return;
  window.__FU = () => JEU;
  window.__FU_MOTEUR = M;
  window.__FU_SIM = (niv, graine, maxS, gr) => simuler(niv, graine, maxS, gr);
  window.__FU_PILOTE = (niv, graine) => { if (JEU) { JEU.auto = niv ? pilote(niv, graine) : null; JEU.sansGarde = !!niv; } };
  window.__FU_NIVEAUX = NIVEAUX;
  /** saute au temps « sec » (pilote « exact », course marquée « de test » : jamais envoyée) */
  window.__FU_ALLER = sec => { const J = JEU, S = J && J.S; if (!S) return; J.test = true; if (S.g === null) S.g = M.semer("test"); const p = pilote("exact", 3); while (S.t < sec * 60 && !S.fin) { const g = p(S); M.pas(S, g); lireEv(J, S); } S.vies = VIES;
    J.msgFile = []; J.flots = []; for (const q of J.parts) q.v = 0; message("", 0); J.dernier = 0; J.acc = 0; J.lx = LX[S.l]; J.flipT = -1; J.sy = S.envers ? -1 : 1; J.nuit = S.noir; J.vuObj = { p: 1, c: 1, h3: 1, f: 1 }; J.borne = (Math.floor(M.metres(S) / 250) + 1) * 250; J.recordPasse = M.metres(S) > J.record; maj(true); };
  window.__FU_GEO = { LX, Y0, KD, Y_FAISCEAU, Y_PORTEE };
})();
