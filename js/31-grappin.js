/* Versus · 🪝 le grappin (grand jeu de novembre 2027, le Mur des titans, 08/12/2026). Chargé à la demande (js/10-avent.js, chargerJeuGrappin) : pour tout le monde
   le mois où le serveur en fait le grand jeu, et pour l'administrateur dans l'aperçu des grands jeux (rien n'est envoyé : window.__GRP_SANS_ENVOI).
   Canvas 2D seulement : une ville de toits au pied d'un mur immense, vue de côté ; tout est dessiné ici, par nous (aucun nom, aucun personnage, aucun lieu,
   aucun équipement ni aucun emblème tiré d'une œuvre : le coursier, les Titans rigolos et le Mur sont à nous).
   UN SEUL GESTE : TOUCHER L'ÉCRAN. Le grappin file vers l'anneau qui brille et t'y emporte ; sur les toits, on court tout seul. On enchaîne d'anneau en anneau.
   Les nouveautés arrivent une à une : les Titans dans les rues (≈ 10 s), le gaz et ses bonbonnes (≈ 20 s), le vent (≈ 30 s), le grand Mur à grimper (≈ 40 s),
   les anneaux rouillés qui cassent (≈ 50 s) ; vers 2 minutes tout accélère, jusqu'à ce que même le meilleur tombe.
   LE MÊME PARCOURS POUR TOUS (c'est une course : on progresse en l'apprenant). Le moteur (sans dessin) est la copie EXACTE de celui du serveur
   (versus/Grappin.js) : le serveur rejoue chaque course à partir des seuls gestes (contrôlé par les tests).
   Fluidité : ciel, Mur au loin, ville, maisons, Titans, coursier dessinés une fois puis recopiés (aucun flou ni ombre de canvas), définition qui baisse
   toute seule si l'appareil peine. Aucun texte de règle du serveur ici (il arrive par MJ.courant.contenu). Aucun montant, seulement des mètres. */
(function () {
  "use strict";
/* 🪝 <<MOTEUR-GRAPPIN · copie EXACTE dans js/31-grappin.js (appli) et versus/Grappin.js (serveur), contrôlée par les tests des deux côtés.
   Le jeu lui-même, sans aucun dessin : le téléphone joue avec, le serveur REJOUE la partie avec (mêmes gestes → mêmes mètres, au mètre près).
   Que des nombres ENTIERS (temps en pas de 1/60 s, distances en 1/16 de pixel du terrain) : aucun sinus, aucune horloge, aucune racine de la
   bibliothèque (une racine entière faite ici). Le parcours est LE MÊME POUR TOUS (c'est une course : on progresse en l'apprenant), tiré une
   fois pour toutes d'une graine fixe par un générateur en entiers (mulberry32). */
function vsGrpMoteur_() {
  const PAS = 1 / 60, VIES = 3, FX = 16, METRE = 40 * FX;
  /* les gestes : 0 = une touche sur l'écran (le grappin part vers l'anneau qui brille ; s'il n'y en a pas encore, il attend ATTENTE pas, sinon la touche est perdue et coûte du gaz), 1 = fin */
  const G_TIR = 0, G_FIN = 1, ATTENTE = 18;
  /* la physique (en 1/16 px, par pas) : la pesanteur, le câble qui se rembobine (il tire vers l'anneau), la vitesse la plus grande, la course sur les toits */
  const GRAV = 6, GRAV_ZIP = 2, RMAX = 240 * FX, LMIN = 20 * FX, VZIP = 128, TIRE = 5, VLANCE = 64, VHOP = 64, VMAX = 176, VCOURSE0 = 38, VCOURSE1 = 64;
  /* un anneau se vise s'il est devant (au moins DEVANT), pas trop bas (au plus BAS sous soi) et à moins de RMAX */
  const DEVANT = 6 * FX, BAS = 400 * FX, R_J = 10 * FX, Y_J = 14 * FX, Y_RUE = 600 * FX, TENUE = 90, INV = 70, R_BONB = 30 * FX;
  /* le gaz (à partir de D_GAZ) : une réserve de GAZ_MAX, un tir de grappin en coûte TIR ; une bonbonne en rend BONB ; sur un toit, il revient doucement ; après une chute, on repart avec au moins GAZ_REPART */
  const GAZ_MAX = 1000, TIR = 100, TIR_VIDE = 100, BONB = 500, GAZ_TOIT = 3, GAZ_REPART = 600;
  /* les nouveautés, une à la fois, à une distance fixe du départ (px) : Titans, gaz, vent, le grand Mur, anneaux qui cassent (CASSE pas après l'accroche) */
  const D_VITE = 5000, VITE_MAX = 300, D_TITAN = 2100, D_GAZ = 4200, D_VENT = 6300, D_MUR = 8600, D_CASSE = 11000, CASSE = 24;
  /* au bout de la ville (D_FIN px, 2 km) : plus aucune bonbonne, plus de gaz qui revient sur les toits, et même un tir ✨ coûte TIR_FIN : même le meilleur finit par tomber */
  const D_FIN = 80000, TIR_FIN = 25;
  /* l'échafaudage du grand Mur (Théo, 09/12/2026 : « trop dur, qu'un joueur moyen le passe en 2 ou 3 essais ») : en l'air, un anneau de l'échafaudage
     qu'on vient de dépasser de RECUL au plus brille encore et s'attrape (une touche un peu tard est pardonnée) */
  const RECUL = 40 * FX;
  /* le bon moment (Théo, 09/12/2026 : « en appuyant comme un idiot, j'arrive toujours à passer : c'est trop simple ») :
     - arrivé à l'anneau, on s'y BALANCE : la touche suivante lâche (et relance le grappin vers l'anneau qui brille dans ce sens-là) : il faut lâcher
       quand on part vers l'avant (en vol à reculons, plus rien ne brille devant) ;
     - une touche perdue (aucun anneau ne brillait, ou une touche pendant que le câble tire) ENRAYE le grappin ENRAYE pas (à partir de D_TITAN) :
       chaque touche pendant ce temps est perdue aussi et relance l'enrayement (taper en rafale ne mène nulle part) ;
     - ✨ « pile au bon moment » : lâcher en bas du balancement en partant vers l'avant (phases PF0 … PF1) ; à partir du gaz, ce tir est gratuit ;
     - plus loin, les bonbonnes se font rares : la réserve prévue ne compte plus qu'une partie des tirs (ceux qui ne sont pas « pile au bon moment ») */
  const ENRAYE = 40, PF0 = 61, PF1 = 3;
  /* le balancement : arrivé à son anneau, on s'y balance (rayon RB) ; une touche LÂCHE, et l'on part dans le sens où l'on se balançait, à VREL :
     lâcher en montant devant = s'envoler vers l'anneau suivant ; lâcher en revenant en arrière = partir à reculons et tomber. Sans touche, on
     lâche tout seul au bout de BAL_MAX pas. La phase va de 0 à 63 (0 = en bas, en allant vers l'avant ; 16 = tout en haut devant ; 48 = en haut derrière),
     en 1/16 : elle avance de SW par pas (plus vite aux étages durcis). Les tables (un quart de tour, en 1/16 px et en %) sont écrites ici en entiers. */
  const RB = 36 * FX, VREL = 112, SW = 10, BAL_MAX = 150, PH0 = 56;
  /* les étages (Théo, 09/12/2026 : « plus difficile chaque fois que le groupe franchit un palier commun ») : le parcours, le décor et les positions ne
     changent JAMAIS ; seule l'intensité monte avec l'étage e (0 … ETAGES = nombre de paliers déjà atteints par le groupe, fixé par le serveur au départ)  (rien de tout ça avant le gaz : les débuts sont les mêmes à tous les étages) :
       - le balancement va plus vite (fenêtre pour bien lâcher plus courte) : SW + e ;
       - des anneaux de plus sont rouillés (après D_CASSE, environ 6e sur 100, toujours les mêmes) et ils cassent plus vite : CASSE − 2e pas ;
       - chaque tir coûte plus de gaz (TIR + 8e) et une bonbonne en rend moins (BONB − 40e) ;
       - le vent souffle plus fort ((8 + e) / 8), le grappin enrayé le reste plus longtemps (ENRAYE + 5e) et les Titans attrapent de plus loin (R_J + e px) */
  const ETAGES = 4;
  const BOX = [0, 69, 136, 200, 260, 314, 362, 403, 438, 467, 490, 507, 521, 530, 536, 540, 541], BOY = [576, 572, 560, 540, 514, 483, 448, 411, 374, 338, 304, 273, 246, 225, 210, 200, 197];
  const BTX = [100, 99, 97, 94, 89, 84, 78, 71, 65, 59, 53, 47, 43, 39, 36, 35, 34], BTY = [0, 12, 24, 35, 45, 54, 63, 70, 76, 81, 85, 88, 90, 92, 93, 94, 94];
  /** le balancement à la phase q (0 … 63) : [écart x, écart y sous l'anneau (1/16 px), sens x, sens y (%)] */
  function balance(q) { q &= 63; const h = q & 31, s = q >= 32 ? -1 : 1, k = h <= 16 ? h : 32 - h, av = q <= 16 || q > 48 ? 1 : -1;
    return [s * BOX[k], BOY[k], av * BTX[k], -av * s * BTY[k]]; }
  const tr = x => Math.trunc(x);
  function semer(txt) { let h = 2166136261; const s = String(txt); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h | 0; }
  function tirer(R) { let a = R.g = (R.g + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return (t ^ (t >>> 14)) >>> 0; }
  const alea = (R, n) => tirer(R) % n;
  /** la racine carrée entière (le plus grand r tel que r × r ≤ n), en entiers seulement */
  function racine(n) { if (n <= 0) return 0; let x = 1; while (x * x < n) x *= 2; for (;;) { const y = tr((x + tr(n / x)) / 2); if (y >= x) break; x = y; } while (x * x > n) x--; return x; }
  /* ---------- le parcours (le même pour tous) : des toits, des anneaux au-dessus des rues, des Titans dans les rues, des bonbonnes, du vent, le grand Mur.
     Chaque liste est rangée par x croissant ; le parcours se fabrique par morceaux au fil de la course (et ne change jamais). */
  const P = { toits: [], acc: [], titans: [], bonb: [], vents: [], R: { g: semer('grappin·mur·2027') }, x: 0, n: 0, mur: 0, rouille: 0, gaz: GAZ_MAX };
  /** la difficulté à la distance d (px) : 0 au départ, 1000 vers 17 000 px (1 min 30 à 2 min de course), puis ça continue de monter */
  const niv = d => d < 1100 ? 0 : tr((d - 1100) * 1000 / 16000);
  /** la part des tirs payés que la réserve prévue compte (%) : tous au début, de moins en moins plus loin (le reste doit être « pile au bon moment ») */
  const paye = n => n < 250 ? 100 : Math.max(30, 100 - tr((n - 250) / 8));
  const toit = (x0, x1, y, k) => P.toits.push({ id: P.toits.length, x0: x0 * FX, x1: x1 * FX, y: y * FX, k: k || 0 });
  const anneau = (x, y, c) => P.acc.push({ id: P.acc.length, x: x * FX, y: y * FX, c: c === 2 ? 2 : c ? 1 : 0 });   // c : 1 = rouillé (il casse), 2 = sur l'échafaudage du Mur
  function fabriquer() {
    const R = P.R;
    if (!P.n) { toit(-600, 560, 450, 0); P.x = 560; P.y = 450; P.n = 1; return; }
    const xa = P.x, ya = P.y, n = niv(xa), N = P.n++;
    // le grand Mur (une fois) : une échelle d'anneaux qui monte devant lui (le dernier au-dessus du chemin de ronde : le passer, c'est y atterrir), son chemin de ronde tout en haut, puis on retombe sur les toits
    if (xa >= D_MUR && !P.mur) { P.mur = 1;
      [[95, 280], [245, 185], [385, 90], [520, -10], [645, -115], [740, -230]].forEach(([a, b]) => anneau(xa + a, b, 2));
      P.bonb.push({ id: P.bonb.length, x: (xa + 380) * FX, y: 90 * FX + Y_J });
      P.gaz = Math.min(GAZ_MAX, Math.max(0, P.gaz - 6 * TIR) + BONB + 700); toit(xa + 760, xa + 1260, -190, 2); toit(xa + 1300, xa + 1680, 450, 1); P.x = xa + 1680; P.y = 450; return; }
    // la rue à franchir : de plus en plus large ; plus loin, parfois plusieurs rues d'affilée sans toit (que des anneaux)
    const sans = n >= 420 && alea(R, 100) < Math.min(60, tr((n - 420) / 9)) ? 1 + alea(R, n >= 900 ? 3 : 2) : 0;
    const f = vite(xa * FX);
    // une rue « à Titan » (le tout premier juste à D_TITAN) : plus large, deux anneaux au moins, le Titan entre eux
    const avecTitan = xa >= D_TITAN && !sans && (!P.titans.length || alea(R, 100) < Math.min(75, 45 + tr(n / 20)));
    const large = tr(f * ((N < 3 ? 150 + N * 20 : 170 + tr(Math.min(n, 1400) / 10) + alea(R, 40 + tr(Math.min(n, 1200) / 25))) + (avecTitan ? 150 : 0) + sans * (200 + tr(Math.min(n, 1400) / 12))) / 100), xb = xa + large;
    // les anneaux au-dessus de la rue : le premier à portée du bord du toit, puis un tous les « ecart » px (de plus en plus espacés), jusqu'à l'autre toit
    const ecart = Math.min(235, tr((165 + tr(Math.min(n, 1500) * 7 / 100)) * f / 100)), L = [];
    const c0 = xa + 80 + alea(R, 25), c1 = Math.max(c0, xb - 90 - alea(R, 25)), k = 1 + tr((c1 - c0 + ecart - 60) / ecart);
    let cy = ya - 165 - alea(R, 30);
    for (let i = 0; i < k; i++) { L.push([k > 1 ? c0 + tr((c1 - c0) * i / (k - 1)) : tr((c0 + c1) / 2), Math.max(120, Math.min(320, cy))]); cy = L[L.length - 1][1] + (alea(R, 2) ? 1 : -1) * (15 + alea(R, 25 + tr(Math.min(n, 1000) / 20))); }
    // un Titan dans la rue, de temps en temps : entre deux anneaux, sa tête assez bas pour passer au-dessus en se balançant
    if (avecTitan && L.length >= 2) {
      const i = alea(R, L.length - 1), w = 30 + alea(R, 10), xt = tr((L[i][0] + L[i + 1][0]) / 2) + alea(R, 20) - 10, ht = Math.max(L[i][1], L[i + 1][1]) + 125 + alea(R, 25) - tr(Math.min(n, 1000) / 40);
      if (xt - w > xa + 70 && xt + w < xb - 70) P.titans.push({ id: P.titans.length, x: xt * FX, haut: ht * FX, w: w * FX, s: alea(R, 4) }); }
    L.forEach(([a, b], i) => anneau(a, b, xa >= D_CASSE && ((!P.rouille && i === 0) || alea(R, 100) < Math.min(45, 25 + tr(Math.max(0, n - 500) / 20)))));   // (le tout premier rouillé : dès D_CASSE)
    if (xa >= D_CASSE) P.rouille = 1;
    // une bonbonne de gaz dans le ciel, sur le chemin (entre deux anneaux)
    // (la réserve prévue : un tir par anneau ; si elle risque de manquer, la bonbonne est toujours là : jamais une rue sans assez de gaz)
    const besoin = tr((L.length + 1) * TIR * paye(n) / 100), force = P.gaz - besoin < 3 * TIR;
    if (xa < D_FIN && xa >= D_GAZ - 400 && (force || alea(R, 100) < Math.max(4, 40 - tr(n / 20)))) { P.gaz = Math.min(GAZ_MAX, P.gaz + BONB); const b = L[force ? 0 : alea(R, L.length)];
      P.bonb.push({ id: P.bonb.length, x: b[0] * FX, y: b[1] * FX + Y_J }); }   // la bonbonne est accrochée à l'anneau : on la prend en y arrivant
    // le vent : par moments, de face ou dans le dos (plus fort plus loin)
    if (xa >= D_VENT && (!P.vents.length || (N % 3 === 0 && alea(R, 100) < 75))) P.vents.push({ x0: (xa - 150) * FX, x1: (xa + 700 + alea(R, 500)) * FX, f: (alea(R, 100) < 70 ? -1 : 1) * (1 + (n >= 700 ? alea(R, 2) : 0)) });
    // le toit suivant : de plus en plus court
    const w = N < 3 ? 300 : tr(Math.max(80, 360 - tr(Math.min(n, 1200) * 24 / 100) + alea(R, 140)) * f / 100), y = 430 + alea(R, 50);
    P.gaz = xa < D_GAZ ? GAZ_MAX : Math.max(0, P.gaz - besoin); /* (le gaz regagné sur les toits ne compte pas : on peut les survoler) */ toit(xb, xb + w, y, 1); P.x = xb + w; P.y = y;
  }
  const assez = xx => { while (P.x * FX < xx) fabriquer(); };
  /** le premier élément d'une liste triée dont la clé vaut au moins v (recherche par moitiés) */
  function depuis(L, v, cle) { let a = 0, b = L.length; while (a < b) { const m = (a + b) >> 1; if (L[m][cle] < v) a = m + 1; else b = m; } return a; }
  function nouvelle(etage) {
    assez(3000 * FX);
    const e = Math.max(0, Math.min(ETAGES, tr(Number(etage) || 0)));
    return { e, t: 0, x: 0, y: 450 * FX, vx: VCOURSE0, vy: 0, sol: 1, acc: -1, tenu: 0, bal: 0, ph: 0, balT: 0, lachers: 0, pf: 0, vies: VIES, fin: false, inv: 0, gaz: GAZ_MAX, xmax: 0,
      casses: {}, pris: {}, dernier: -1, veut: -1, enraye: 0, chocs: 0, tirs: 0, parfaits: 0, rates: 0, bonbonnes: 0, ev: [] };
  }
  /** le point (x, y) est-il dans un Titan (sa grosse tête ronde-carrée, puis ses épaules et son corps jusqu'à la rue), à « marge » près ? */
  function dansTitan(T, x, y, marge) { const r = tr(T.w * 3 / 4), dx = x - T.x, dy = y - T.haut - r;
    if (y > T.haut + 2 * r - marge) return dx > -T.w - marge && dx < T.w + marge;   // les épaules et le corps, jusqu'à la rue
    return dx * dx + dy * dy < (r + marge) * (r + marge); }   // la grosse tête ronde
  function cache(S, A) { for (let i = depuis(P.titans, A.x - 600 * FX, 'x'); i < P.titans.length && P.titans[i].x < A.x + 400 * FX; i++) if (dansTitan(P.titans[i], A.x, A.y, 10 * FX)) return true; return false; }
  /** le vent là où l'on est (−2 … 2 : négatif = de face) */
  function vent(S) { for (let i = depuis(P.vents, S.x - 1600 * FX, 'x0'); i < P.vents.length && P.vents[i].x0 <= S.x; i++) if (S.x < P.vents[i].x1) return P.vents[i].f; return 0; }
  /** l'anneau A est-il rouillé (il casse) pour cette course ? (les rouillés du parcours, plus ceux que l'étage ajoute : toujours les mêmes) */
  const rouille = (S, A) => A.c === 1 || (A.c === 0 && S.e > 0 && A.x >= D_CASSE * FX && (A.id * 37 + 11) % 100 < 6 * S.e);
  /** l'étage qui joue ici : aucun au début (les 20 premières secondes, jusqu'au gaz, sont les mêmes à tous les étages : on apprend), puis celui de la course */
  const ee = S => S.x >= D_GAZ * FX ? S.e : 0;
  /** l'anneau que vise le grappin (celui qui brille) : le plus proche, devant et au-dessus, à portée, ni cassé ni caché par un Titan, ni celui où l'on est accroché ; −1 sinon */
  function cible(S) {
    let best = -1, bd = RMAX * RMAX + 1;
    const rec = S.sol ? 0 : RECUL;   // (en l'air, un anneau de l'échafaudage tout juste dépassé s'attrape encore)
    for (let i = depuis(P.acc, S.x + DEVANT - rec, 'x'); i < P.acc.length && P.acc[i].x <= S.x + RMAX; i++) { const A = P.acc[i];
      if (A.x < S.x + DEVANT && A.c !== 2) continue;
      if (A.id === S.dernier || A.id === S.acc || S.casses[A.id] !== undefined || A.y > S.y + BAS) continue;
      const dx = A.x - S.x, dy = A.y - S.y, d = dx * dx + dy * dy;
      if (!S.sol && S.acc < 0 && A.c !== 2 && S.vx <= 0) continue;   // en vol à reculons (lâché trop tard) : plus rien ne brille devant
      if (d < bd && !cache(S, A)) { bd = d; best = A.id; } }
    return best;
  }
  /** ✨ l'anneau a est-il « pile au bon moment » : bien au-dessus de soi (au moins 45°) et assez près ? */
  /** ✨ « pile au bon moment » : lâcher en bas du balancement, en partant vers l'avant (phase de PF0 à PF1, en passant par 0) */
  const bonMoment = q => q >= PF0 || q <= PF1;
  /** lâcher l'anneau où l'on se balance : on part dans le sens du balancement */
  function lachePh(S, pourquoi) { let q = S.ph >> 4 & 63; if (S.x < D_TITAN * FX && q > 48) q = 0;   // (au tout début, lâcher un peu tôt est pardonné)
    const B = balance(q), v = tr(VREL * vite(S.x) / 100); S.vx = tr(v * B[2] / 100); S.vy = tr(v * B[3] / 100) - VHOP; lacher(S, pourquoi); }   // (en lâchant, on se donne un petit élan vers le haut)
  function lacher(S, pourquoi) { if (S.acc < 0) return; S.dernier = S.acc; S.acc = -1; S.tenu = 0; S.bal = 0; S.ev.push('lache:' + pourquoi); }
  /** une touche perdue (aucun anneau ne brillait à temps, ou une 2e touche avant que la 1re ait servi) : le grappin part dans le vide (à partir de D_GAZ il coûte
   *  son gaz) et s'enraye ENRAYE pas */
  function rater(S) { S.ev.push('rate'); S.rates++; S.enraye = S.t + ENRAYE + 5 * ee(S); if (S.x >= D_GAZ * FX) S.gaz = Math.max(0, S.gaz - TIR_VIDE); }
  function geste(S, g) { if (g !== G_TIR) return; S.ev.push('tape');
    if (S.t < S.enraye) { S.enraye = S.t + ENRAYE + 5 * ee(S); S.veut = -1; S.rates++; S.ev.push('enraye'); return; }   // enrayé : il ne part pas, et ça dure encore
    if (S.bal) { const q = S.ph >> 4 & 63; S.lachers++; lachePh(S, 'touche:' + q); S.pf = bonMoment(q) ? 1 : 0; if (cible(S) >= 0) S.veut = S.t; return; }   // (bien lâché : le tir suivant, avant de toucher un toit, est gratuit)   // on lâche, et le grappin file aussitôt vers l'anneau qui brille dans ce sens-là (s'il y en a un)
    if (S.acc >= 0) { rater(S); return; }   // déjà tiré par le câble : une touche de plus est perdue
    if (S.veut >= S.t) rater(S); S.veut = S.t + ATTENTE; }
  /** −1 vie ; on repart sur le toit qu'on vient de heurter, ou le premier devant */
  function choc(S, quoi) {
    S.vies--; S.chocs++; S.ev.push('choc:' + quoi); S.acc = -1; S.tenu = 0; S.bal = 0; S.veut = -1; S.enraye = 0; S.pf = 0;
    if (S.vies <= 0) { S.fin = true; S.ev.push('fin'); return; }
    assez(S.x + 3000 * FX);
    const T = P.toits[Math.min(P.toits.length - 1, depuis(P.toits, S.x - 4 * FX, 'x0'))];
    S.x = T.x0 + 30 * FX; S.y = T.y; S.vx = VCOURSE0; S.vy = 0; S.sol = 1; S.inv = INV; S.dernier = -1; if (S.gaz < GAZ_REPART) S.gaz = GAZ_REPART; S.ev.push('repart');
  }
  /** à partir de D_VITE (vers 20 s de course), tout s'accélère peu à peu (en %) : la course, le grappin, l'élan ; même le meilleur finit par ne plus suivre */
  const vite = x => x <= D_VITE * FX ? 100 : Math.min(VITE_MAX, 100 + tr((x - D_VITE * FX) / (FX * 500)));
  const vCourse = S => tr(Math.min(VCOURSE1, VCOURSE0 + tr(S.x / (FX * 500))) * vite(S.x) / 100);
  const toitSous = S => { const i = depuis(P.toits, S.x + 1, 'x0') - 1; return i >= 0 && S.x <= P.toits[i].x1 ? P.toits[i] : null; };
  /** un pas de temps (1/60 s) ; g = le geste de ce pas (−1 : aucun) */
  function pas(S, g) {
    if (S.fin) return;
    S.t++; assez(S.x + 2200 * FX);
    if (g !== undefined && g >= 0 && g < G_FIN) geste(S, g);
    if (S.inv > 0) S.inv--;
    // une touche : le grappin part vers l'anneau qui brille, même si l'on est déjà accroché (à partir de D_GAZ, chaque tir coûte du gaz)
    if (S.veut >= S.t) { const c = cible(S);
      if (c >= 0) { const gaz = S.x >= D_GAZ * FX, pf = S.pf === 1; S.veut = -1; S.pf = 0;
        const cout = !gaz ? 0 : !pf ? TIR + 8 * S.e : S.x >= D_FIN * FX ? TIR_FIN : 0;
        if (cout && S.gaz < cout) S.ev.push('vide');
        else { if (S.acc >= 0) S.dernier = S.acc; S.acc = c; S.tenu = 0; S.sol = 0; S.tirs++; if (pf) S.parfaits++; S.gaz -= cout; S.ev.push('accroche:' + c + ':' + (pf ? 1 : 0)); } } }
    else if (S.veut >= 0) { S.veut = -1; rater(S); }   // aucun anneau à portée pendant ATTENTE pas : la touche est perdue
    const w = S.sol || S.t % 2 ? 0 : tr(vent(S) * (8 + ee(S)) / 8);   // (le vent pousse un pas sur deux ; plus fort aux étages durcis)
    if (S.sol) {   // sur un toit : on court (et le gaz revient doucement)
      const v = vCourse(S); S.vx = S.vx > v ? S.vx - 1 : v; S.x += S.vx; if (S.gaz < GAZ_MAX && S.x < D_FIN * FX) S.gaz = Math.min(GAZ_MAX, S.gaz + GAZ_TOIT);
      const T = toitSous(S); if (!T || S.y !== T.y) { S.sol = 0; S.vy = 0; S.ev.push('saut'); } }
    else if (S.bal) {   // on se balance sous l'anneau (une touche lâche) ; un anneau rouillé casse quand même
      const A = P.acc[S.acc]; S.tenu++; S.balT++; S.ph += tr((SW + ee(S)) * vite(S.x) / 100); const B = balance(S.ph >> 4), x0 = S.x, y0 = S.y; S.x = A.x + B[0]; S.y = A.y + B[1]; S.vx = S.x - x0; S.vy = S.y - y0;
      if (S.balT >= CASSE - 2 * ee(S) && rouille(S, A)) { S.casses[A.id] = S.t; S.ev.push('casse:' + A.id); lacher(S, 'casse'); }
      else if (S.x < D_TITAN * FX && (S.ph >> 4 & 63) === 10) lachePh(S, 'aide');   // (au tout début, il lâche tout seul au bon moment si l'on n'a pas touché : on voit comment faire)
      else if (S.balT >= BAL_MAX) { S.vx = 0; S.vy = 0; lacher(S, 'tenue'); } }
    else if (S.acc >= 0) {   // accroché : le câble se rembobine et te tire droit vers l'anneau (en s'incurvant un peu au début) ; arrivé, on s'y balance
      const A = P.acc[S.acc], dx = A.x - S.x, dy = A.y - S.y, d = racine(dx * dx + dy * dy); S.tenu++;
      if (d <= RB || (S.tenu > 3 && dx * S.vx + dy * S.vy <= 0)) { S.ev.push('passe:' + A.id); S.bal = 1; S.balT = 0; S.ph = PH0 * 16; const B = balance(PH0); S.x = A.x + B[0]; S.y = A.y + B[1]; S.vx = 0; S.vy = 0; }
      else { const vz = tr(VZIP * vite(S.x) / 100), vm = tr(VMAX * vite(S.x) / 100); S.vx = Math.max(-vm, Math.min(vm, S.vx + tr((tr(dx * vz / d) - S.vx) / TIRE) + w)); S.vy = Math.max(-vm, Math.min(vm, S.vy + tr((tr(dy * vz / d) - S.vy) / TIRE) + GRAV_ZIP)); S.x += S.vx; S.y += S.vy;
        if (S.tenu >= TENUE) lacher(S, 'tenue'); } }
    else {   // en vol
      S.vy = Math.min(VMAX, S.vy + GRAV); S.vx = Math.max(-VMAX, Math.min(VMAX, S.vx + w)); S.x += S.vx; S.y += S.vy; }
    if (!S.sol) {
      // un toit sous les pieds : on s'y pose (et l'on lâche) ; une façade prise de face : choc
      const T = toitSous(S);
      if (T && S.y >= T.y) {
        if (S.acc >= 0 && !S.bal && S.y - S.vy <= T.y) { S.y = T.y; if (S.vy > 0) S.vy = 0; }   // accroché, on glisse sur le toit (le câble tire encore)
        else if (S.y - S.vy <= T.y && S.vy >= 0) { lacher(S, 'pose'); S.pf = 0; S.y = T.y; S.vy = 0; S.sol = 1; S.vx = Math.max(S.vx, vCourse(S)); S.dernier = -1; S.ev.push('pose'); }
        else if (S.inv <= 0) { choc(S, T.k === 2 ? 'mur' : 'facade'); return; }
        else { S.y = T.y; S.vy = 0; S.sol = 1; S.ev.push('pose'); } }
      if (S.y > Y_RUE) { choc(S, 'rue'); return; }
      if (S.y < -900 * FX) { S.y = -900 * FX; if (S.vy < 0) S.vy = 0; }
    }
    // un Titan touché : choc (sauf juste après être reparti) ; une bonbonne traversée : du gaz
    if (S.inv <= 0) for (let i = depuis(P.titans, S.x - 400 * FX, 'x'); i < P.titans.length && P.titans[i].x < S.x + 300 * FX; i++) if (dansTitan(P.titans[i], S.x, S.y - Y_J, R_J + ee(S) * FX)) { S.ev.push('titanTouche:' + P.titans[i].id); choc(S, 'titan'); return; }
    for (let i = depuis(P.bonb, S.x - R_BONB, 'x'); i < P.bonb.length && P.bonb[i].x <= S.x + R_BONB; i++) { const B = P.bonb[i]; if (S.pris[B.id]) continue; const dx = B.x - S.x, dy = B.y - (S.y - Y_J);
      if (dx * dx + dy * dy <= R_BONB * R_BONB) { S.pris[B.id] = 1; S.bonbonnes++; S.gaz = Math.min(GAZ_MAX, S.gaz + BONB - 40 * S.e); S.ev.push('bonbonne:' + B.id); } }
    if (S.x > S.xmax) S.xmax = S.x;
  }
  const metres = S => tr(Math.max(0, S.xmax) / METRE);
  /* codage compact des gestes : des entiers, 5 bits par caractère (le 6e dit « la suite continue ») */
  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  function coder(L) { let s = ''; for (let j = 0; j < L.length; j++) { let n = Math.max(0, Math.floor(L[j])); do { let q = n % 32; n = Math.floor(n / 32); if (n > 0) q += 32; s += B64[q]; } while (n > 0); } return s; }
  function lire(s) { s = String(s || ''); const L = []; let n = 0, m = 1; for (let j = 0; j < s.length; j++) { const v = B64.indexOf(s[j]); if (v < 0 || m > 1e9) return null; n += (v % 32) * m; if (v >= 32) m *= 32; else { L.push(n); n = 0; m = 1; } } return m === 1 ? L : null; }
  /** les gestes d'une partie : [[pas, geste], …] → [écart, geste, écart, geste…] ; le dernier est toujours « fin » (2) */
  function coderGestes(G) { const L = []; let t = 0; for (const x of G) { L.push(x[0] - t, x[1]); t = x[0]; } return coder(L); }
  function lireGestes(code) { const L = lire(code); if (!L || L.length < 2 || L.length % 2 || L.length > 80000) return null; const R = []; let t = 0;
    for (let j = 0; j < L.length; j += 2) { const der = j === L.length - 2; t += L[j]; if (L[j] < (der ? 0 : 1) || L[j + 1] > G_FIN || (L[j + 1] === G_FIN) !== der) return null; R.push([t, L[j + 1]]); }
    return R; }
  /** une partie rejouée depuis ses gestes → { m (mètres), … } ou null si elle est illisible ou continue après sa fin */
  function rejouer(code, maxPas, etage) {
    const R = lireGestes(code); if (!R) return null;
    const tot = R[R.length - 1][0]; if (tot < 1 || tot > maxPas) return null;
    const S = nouvelle(etage), n = R.length - 1;
    let k = 0;
    while (S.t < tot) { if (S.fin) return null; const g = k < n && R[k][0] === S.t + 1 ? R[k++][1] : -1; pas(S, g); S.ev.length = 0; }
    if (k !== n) return null;
    return bilan(S);
  }
  function bilan(S) { return { e: S.e, m: metres(S), vies: S.vies, fin: S.fin, pas: S.t, duree: S.t * PAS, chocs: S.chocs, tirs: S.tirs, bonbonnes: S.bonbonnes, parfaits: S.parfaits, rates: S.rates }; }
  /** une copie de l'état (les pilotes automatiques des tests essaient des gestes à l'avance) */
  function copier(S) { const C = Object.assign({}, S); C.casses = Object.assign({}, S.casses); C.pris = Object.assign({}, S.pris); C.ev = []; return C; }
  return { PAS, VIES, FX, METRE, G_TIR, G_FIN, ATTENTE, ENRAYE, PF0, PF1, GRAV, RMAX, LMIN, VZIP, VMAX, DEVANT, BAS, R_J, Y_J, Y_RUE, TENUE, INV, GAZ_MAX, TIR, BONB, R_BONB, CASSE,
    D_TITAN, D_GAZ, D_VENT, D_MUR, D_CASSE, D_VITE, D_FIN, GAZ_REPART, P, assez, depuis, nouvelle, pas, geste, cible, bonMoment, balance, rouille, ETAGES, cache, dansTitan, vent, toitSous, racine, niv, metres, rejouer, bilan, copier, coder, lire, coderGestes, lireGestes, semer };
}
/* MOTEUR-GRAPPIN>> */

  const M = vsGrpMoteur_(), PAS = M.PAS, VIES = M.VIES, FX = M.FX;
  const IMG_MAX = .25, PAS_IMG = 15, LENT_MSG = "📵 Appareil trop lent : ferme d'autres applis puis reprends.";
  const MOIS_K = (() => { const d = new Date(); return d.getFullYear() * 100 + d.getMonth() + 1; })();
  const CLE_RECORD = "versus.grappinMeilleur." + MOIS_K;
  const lire = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, ecrire = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* privé */ } };
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  const esc2 = t => typeof esc === "function" ? esc(t) : String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const mille = n => String(n).replace(/\B(?=(\d{3})+$)/g, " ");
  const duree = s => s < 60 ? Math.round(s) + " s" : Math.floor(s / 60) + " min " + String(Math.round(s % 60)).padStart(2, "0");
  const pluriel = (n, m) => n + " " + m + (n > 1 ? "s" : "");
  /* la vue : le terrain en pixels du monde (1 px du monde = 1/16 du moteur) ; VUE_L px de large sur un téléphone en hauteur (et la bande utile, des anneaux
     les plus hauts à la rue, sur VUE_H px) ; le coursier à HX de la largeur : on voit VUE_AV px devant lui (au moins 270 sur un téléphone), VUE_AR derrière */
  const HX = .15, VUE_L = 320, VUE_H = 580, Y_SOL = 600, Y_BAS = 630, VUE_AV = 270, VUE_AR = 48;

  /* ---------- les pilotes automatiques (tests : réglage de la difficulté et « toujours faisable ») ----------
     Un pilote ne connaît un anneau que « lat » pas après qu'il est entré dans la vue (0,25 s pour le « parfait »), touche l'écran au plus une fois
     tous les « pas » pas (0,18 s pour le « parfait »), se trompe un peu sur le bon moment (« jit » pas, et parfois beaucoup : « err »), et regarde
     « H » pas devant lui. Il essaie plusieurs instants pour sa prochaine touche, en imaginant la suite, et garde le plus sûr. */
  const NIVEAUX = {
    exact: { lat: 0, pas: 6, jit: 0, err: 0, H: 150 },
    parfait: { lat: 15, pas: 11, jit: 2, err: 0, H: 150 },
    bon: { lat: 22, pas: 17, jit: 5, err: .04, dist: 18, H: 130 },
    moyen: { lat: 26, pas: 22, jit: 8, err: .1, dist: 26, H: 120 },
    debutant: { lat: 34, pas: 30, jit: 15, err: .3, dist: 45, H: 45 } };
  function alea(s) { let a = s | 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function pilote(niv, graine) {
    const N = typeof niv === "string" ? NIVEAUX[niv] : niv, r = alea(graine || 7), vu = {}; let prochain = 0, plan = null;
    /** la suite qu'il imagine après sa touche : il attrape dès qu'un anneau (déjà vu) brille, en l'air ou au bord du toit, et lâche en bas du balancement */
    function suite(C, H, xVu, i0, r0) {
      const v0 = C.vies;
      for (let i = i0; i < H && !C.fin; i++) { let g = -1;
        if (C.t >= C.enraye && C.veut < C.t) {
          if (C.bal) { const q = C.ph >> 4 & 63; if (q >= 1 && q <= 4) g = M.G_TIR; }
          else if (C.acc < 0 && connu(C, M.cible(C))) { const T = C.sol ? M.toitSous(C) : null; if (!C.sol || (T && T.x1 - C.x < 90 * FX)) g = M.G_TIR; } }
        M.pas(C, g); C.ev.length = 0; if (C.vies < v0) return -1e9 + i * 1000; if (C.rates > r0) return -2e9; }
      return C.xmax + (C.sol ? 800 : 0) - C.y / 8 + (C.gaz || 0) * 6;
    }
    /** dans ce qu'il imagine, un anneau ne se vise que « lat » pas après être entré à l'écran (déjà vu, ou vu plus tard pendant l'essai) */
    function connu(C, a) { if (a < 0) return false; const A = M.P.acc[a]; let t0 = vu[a];
      if (t0 === undefined) { if (C.x + VUE_AV * FX < A.x) return false; t0 = C.vuEssai[a] === undefined ? (C.vuEssai[a] = C.t) : C.vuEssai[a]; }
      return C.t - t0 >= N.lat; }
    /** il essaie : rien pendant d pas, puis une touche (d = −1 : aucune touche), puis la suite imaginée */
    function essai(S, d) {
      const C = M.copier(S); C.vuEssai = {};
      const v0 = C.vies, r0 = C.rates, xVu = S.x + (VUE_AV + 150) * FX;   // (il n'imagine pas beaucoup plus loin que ce qu'il voit à l'écran)
      if (d >= 0) { for (let i = 0; i < d; i++) { M.pas(C, -1); C.ev.length = 0; if (C.vies < v0) return -1e9 + i * 1000; } M.pas(C, M.G_TIR); C.ev.length = 0; if (C.vies < v0) return -1e9 + d * 1000; }
      return suite(C, N.H, xVu, Math.max(0, d), r0);
    }
    return S => {
      for (let i = M.depuis(M.P.acc, S.x - VUE_AR * FX, "x"); i < M.P.acc.length && M.P.acc[i].x < S.x + VUE_AV * FX; i++) if (vu[M.P.acc[i].id] === undefined) vu[M.P.acc[i].id] = S.t;
      if (S.t < S.enraye) { plan = null; return -1; }   // (le grappin enrayé se voit : il attend)
      if (plan) { if (S.t < plan) return -1; plan = null; prochain = S.t + N.pas; return M.G_TIR; }
      if (S.t < prochain || (S.acc >= 0 && !S.bal)) return -1;   // (tiré par le câble : rien à faire)
      const dl = Math.max(2, N.jit + 1), cache = {}, es = d => cache[d] !== undefined ? cache[d] : (cache[d] = essai(S, d));
      let best = -1, bs = -Infinity;
      for (let d = 0; d <= 60; d += 2) { const s = Math.min(es(d), es(Math.max(0, d - dl - (d - dl) % 2)), es(d + dl + (d + dl) % 2)); if (s > bs + 1) { bs = s; best = d; } }
      if (bs < -5e8 && S.bal) { let d = 0; const C = M.copier(S); while (d < 90 && C.bal && !((C.ph >> 4 & 63) >= 1 && (C.ph >> 4 & 63) <= 3)) { M.pas(C, -1); C.ev.length = 0; d++; } if (C.bal && d < 90) { bs = -4e8; best = d; } }   // (rien de sûr dans ce qu'il voit : il lâche par habitude, en bas vers l'avant)
      else if (bs < -5e8) for (let d = 0; d <= 60; d += 2) { const s = es(d); if (s > bs + 1) { bs = s; best = d; } }   // (aucun instant sûr malgré ses erreurs : il vise au mieux)
      const sAttente = essai(S, -1);   // ne rien faire du tout
      if (best < 0 || bs < -1.5e9 || sAttente > bs + 1 && (best > 12 || bs < -5e8)) { prochain = S.t + 4; return -1; }   // (si tout finit mal dans ce qu'il voit, il attend d'en voir plus)
      if (best > 12) { prochain = S.t + Math.min(8, best - 10); return -1; }
      let e = best; if (N.jit) e += Math.round((r() * 2 - 1) * N.jit); if (N.err && r() < N.err) e += Math.round((r() * 2 - 1) * (N.dist || 18)); e = Math.max(0, e);
      if (e === 0) { prochain = S.t + N.pas; return M.G_TIR; }
      plan = S.t + e; return -1;
    };
  }
  /** une course complète simulée (sans dessin) : { m, duree, gestes (ce que l'appli enverrait), pertes: [instant de chaque vie perdue, s] } */
  function simuler(niv, graine, maxS, etage) {
    const S = M.nouvelle(etage), p = pilote(niv, graine), G = [], pertes = [];
    while (!S.fin && S.t < (maxS || 600) * 60) { const g = p(S); if (g >= 0) G.push([S.t + 1, g]); const v = S.vies; M.pas(S, g); if (S.vies < v) pertes.push(+(S.t / 60).toFixed(2)); S.ev.length = 0; }
    if (!S.fin) M.pas(S, -1); G.push([S.t, M.G_FIN]);
    return Object.assign(M.bilan(S), { gestes: M.coderGestes(G), pertes });
  }
  /* (pas de fantômes dans ce jeu : décision de Théo, 05/12/2026, « plus de fantômes dans les nouveaux jeux ») */

  /* ---------- les dessins (tout dessiné une fois puis recopié) ---------- */
  const PALIER = () => { try { const C = window.__GRP_SANS_ENVOI ? window.__GRP_C : (window.MJ || (typeof MJ !== "undefined" ? MJ : null) || {}).courant, s = C && C.etat && C.etat.scene; return clamp(+(s && s.palier) || 0, 0, 4); } catch (e) { return 0; } };
  function toile(w, h, k, f) { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); const x = c.getContext("2d"); x.setTransform(k, 0, 0, k, 0, 0); f(x); return c; }
  const rond = (x, cx, cy, r, f, s, lw) => { x.beginPath(); x.arc(cx, cy, r, 0, 6.2832); if (f) { x.fillStyle = f; x.fill(); } if (s) { x.strokeStyle = s; x.lineWidth = lw || 1; x.stroke(); } };
  const ovale = (x, cx, cy, rx, ry, a, f, s, lw) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, a || 0, 0, 6.2832); if (f) { x.fillStyle = f; x.fill(); } if (s) { x.strokeStyle = s; x.lineWidth = lw || 1; x.stroke(); } };
  function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  const halo = (x, cx, cy, r, c, a0) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, c.replace("A", a0)); g.addColorStop(1, c.replace("A", 0)); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 6.2832); x.fill(); };
  /** un petit générateur pour le décor (jamais pour le jeu) */
  const graineD = n => alea(Math.imul(n + 17, 2654435761));

  /** le ciel du soir, plein de cendres (une seule fois, étiré sur tout l'écran) */
  function ciel(J) { return toile(8, 400, 1, x => { const g = x.createLinearGradient(0, 0, 0, 400); g.addColorStop(0, "#1F2540"); g.addColorStop(.35, "#4A3C5C"); g.addColorStop(.62, "#9C5E58"); g.addColorStop(.82, "#D98A57"); g.addColorStop(1, "#E9A764"); x.fillStyle = g; x.fillRect(0, 0, 8, 400); }); }
  /** le soleil bas et voilé */
  function soleil(J) { return toile(160, 160, J.k, x => { halo(x, 80, 80, 80, "rgba(255,214,150,A)", .55); rond(x, 80, 80, 20, "rgba(255,236,200,.9)"); }); }
  /** au loin, le grand Mur (tout l'horizon, immense, voilé par la distance) et sa brèche : un pan rebouché à chaque palier commun ; à 4, le Mur est entier
   *  et pavoisé. Des têtes de Titans dépassent du haut, curieuses ; un autre passe la tête par la brèche. Bande de 1200 × 400 qui se répète (défile lentement) */
  function loin(J, pal) {
    return toile(1200, 400, J.k, x => {
      const r = graineD(3), H0 = 120;
      // les têtes des Titans derrière le Mur (dessinées d'abord : le Mur les cache jusqu'aux yeux)
      for (const [hx, hr, c, ch] of [[90, 20, "#D9A486", "#3A2A21"], [430, 26, "#E2B190", "#A2471F"], [800, 18, "#C9946F", "#22191A"], [1050, 23, "#DDA889", "#D9B04A"]]) {
        rond(x, hx, H0 + hr * .35, hr, c); x.fillStyle = ch; x.beginPath(); x.ellipse(hx, H0 + hr * .35 - hr * .55, hr * .95, hr * .55, 0, Math.PI, 0); x.fill();
        for (const sg of [-1, 1]) { rond(x, hx + sg * hr * .38, H0 - 1, hr * .2, "#FFF8EC"); rond(x, hx + sg * hr * .38 + 1, H0 - 1, hr * .09, "#2A1A12"); } }
      // le Mur : une muraille immense, ses créneaux, ses tours
      const m = x.createLinearGradient(0, H0, 0, 400); m.addColorStop(0, "#9A8C8A"); m.addColorStop(1, "#6E6268"); x.fillStyle = m; x.fillRect(0, H0, 1200, 400 - H0);
      x.fillStyle = "#857A7A"; for (let i = 0; i < 1200; i += 16) x.fillRect(i, H0 - 8, 9, 8);
      x.fillStyle = "rgba(255,236,210,.22)"; x.fillRect(0, H0, 1200, 2);
      x.strokeStyle = "rgba(40,34,40,.16)"; x.lineWidth = 1; for (let y = H0 + 14; y < 400; y += 14) { x.beginPath(); x.moveTo(0, y); x.lineTo(1200, y); x.stroke(); for (let xx = ((y / 14) % 2) * 20; xx < 1200; xx += 40) { x.beginPath(); x.moveTo(xx, y); x.lineTo(xx, y + 14); x.stroke(); } }
      for (const tx of [210, 590, 980]) { x.fillStyle = "#8C8082"; x.fillRect(tx, H0 - 34, 60, 434 - H0); x.fillStyle = "#7A6E72"; for (let k = 0; k < 5; k++) x.fillRect(tx + 2 + k * 12, H0 - 42, 8, 9); x.fillStyle = "#3A3238"; x.fillRect(tx + 26, H0 - 10, 8, 18); x.fillStyle = "rgba(255,236,210,.2)"; x.fillRect(tx, H0 - 34, 60, 2); }
      // la brèche (entre 690 et 850) : 4 pans ; ceux rebouchés (paliers) ont des pierres neuves, plus claires (et un échafaudage tant que tout n'est pas fini)
      const B0 = 690, BW = 40, prof = [120, 160, 140, 100];
      x.save(); x.globalCompositeOperation = "destination-out"; x.beginPath(); x.moveTo(B0 - 4, H0 - 10);
      for (let k = 0; k < 4; k++) if (pal <= k) { x.lineTo(B0 + k * BW, H0 + prof[k] - 10); x.lineTo(B0 + k * BW + BW / 2, H0 + prof[k]); x.lineTo(B0 + (k + 1) * BW, H0 + prof[k] - 14); } else { x.lineTo(B0 + k * BW, H0 - 10); x.lineTo(B0 + (k + 1) * BW, H0 - 10); }
      x.lineTo(B0 + 4 * BW + 4, H0 - 10); x.closePath(); x.fill(); x.restore();
      for (let k = 0; k < 4; k++) { const bx = B0 + k * BW;
        if (pal > k) { x.fillStyle = "#B4A8A2"; x.fillRect(bx, H0, BW, prof[k] + 10); x.strokeStyle = "rgba(70,60,60,.3)"; for (let y = H0 + 10; y < H0 + prof[k] + 10; y += 10) { x.beginPath(); x.moveTo(bx, y); x.lineTo(bx + BW, y); x.stroke(); }
          x.fillStyle = "#A0948E"; for (let i = 0; i < BW; i += 16) x.fillRect(bx + i, H0 - 8, 9, 8);
          if (pal < 4) { x.strokeStyle = "#7A5A3A"; x.lineWidth = 2; x.beginPath(); x.moveTo(bx + 5, 400); x.lineTo(bx + 5, H0 - 16); x.moveTo(bx + BW - 5, 400); x.lineTo(bx + BW - 5, H0 - 16); for (let y = H0 + 10; y < 400; y += 40) { x.moveTo(bx + 5, y); x.lineTo(bx + BW - 5, y); } x.stroke(); } }
        else { x.fillStyle = "#6E6466"; for (let i = 0; i < 5; i++) x.fillRect(bx + r() * (BW - 10), H0 + prof[k] + 4 + r() * 40, 8 + r() * 8, 5 + r() * 5); } }
      if (pal < 4) {   // un Titan curieux passe la tête par la brèche (derrière le Mur : on ne le voit que par le trou)
        const hx = B0 + Math.min(3, pal) * BW + (pal >= 3 ? BW / 2 : BW), hy = H0 + 40; x.save(); x.globalCompositeOperation = "destination-over";
        rond(x, hx, hy, 24, "#E2AE8C"); x.fillStyle = "#4A2A1A"; x.beginPath(); x.ellipse(hx, hy - 12, 24, 13, 0, Math.PI, 0); x.fill();
        rond(x, hx - 9, hy - 1, 6, "#FFF8EC"); rond(x, hx + 9, hy - 1, 6, "#FFF8EC"); rond(x, hx - 7, hy, 2.6, "#2A1A12"); rond(x, hx + 11, hy, 2.6, "#2A1A12"); ovale(x, hx, hy + 13, 6, 4.5, 0, "#6A2A1E");
        x.fillStyle = "#D29C7A"; x.fillRect(hx - 40, hy + 22, 80, 120); x.restore(); }
      else for (const bx of [240, 620, 760, 1010]) { x.strokeStyle = "#3A2A20"; x.lineWidth = 1.6; x.beginPath(); x.moveTo(bx, H0 - 42); x.lineTo(bx, H0 - 78); x.stroke(); x.fillStyle = "#C8402E"; x.beginPath(); x.moveTo(bx, H0 - 78); x.lineTo(bx + 22, H0 - 71); x.lineTo(bx, H0 - 64); x.fill(); }
      // la distance : un voile de brume chaude sur tout le Mur (il paraît loin, et les anneaux ressortent devant)
      x.save(); x.globalCompositeOperation = "source-atop"; const br = x.createLinearGradient(0, H0 - 80, 0, 400); br.addColorStop(0, "rgba(214,170,150,.28)"); br.addColorStop(1, "rgba(236,190,150,.6)"); x.fillStyle = br; x.fillRect(0, 0, 1200, 400); x.restore();
    });
  }
  /** plus près, la ville (toits, clochers, fumées), dans la brume : bande de 900 px qui se répète (défile à mi-vitesse) */
  function ville(J) {
    return toile(900, 240, J.k, x => {
      const r = graineD(9);
      for (let i = 0; i < 6; i++) { const cx = 60 + i * 150 + r() * 40; for (let k = 0; k < 9; k++) { const u = k / 8; x.globalAlpha = .16 * (1 - u) + .04; rond(x, cx + u * u * 50, 120 - u * 110, 8 + u * 22, "#F2DCC8"); } }
      x.globalAlpha = 1;
      for (let xx = -10; xx < 910;) { const w = 26 + Math.floor(r() * 30), h = 40 + Math.floor(r() * 60), y = 240 - h;
        x.fillStyle = r() < .5 ? "#7A5E58" : "#6E5552"; x.fillRect(xx, y, w, h); x.fillStyle = "#5A403C"; x.beginPath(); x.moveTo(xx - 3, y + 2); x.lineTo(xx + w / 2, y - 12); x.lineTo(xx + w + 3, y + 2); x.fill();
        for (let k = 0; k < 3; k++) if (r() < .45) { x.fillStyle = "#FFC877"; x.fillRect(xx + 5 + r() * (w - 10), y + 10 + r() * (h - 20), 3, 4); }
        if (r() < .12) { x.fillStyle = "#6A4E4A"; x.fillRect(xx + w / 2 - 5, y - 40, 10, 40); x.beginPath(); x.moveTo(xx + w / 2 - 8, y - 38); x.lineTo(xx + w / 2, y - 60); x.lineTo(xx + w / 2 + 8, y - 38); x.fill(); }
        xx += w + Math.floor(r() * 4); }
      const br = x.createLinearGradient(0, 120, 0, 240); br.addColorStop(0, "rgba(214,160,120,.1)"); br.addColorStop(1, "rgba(150,100,90,.55)"); x.fillStyle = br; x.fillRect(0, 120, 900, 120);
    });
  }
  /** les pavés de la rue (un morceau de 128 px qui se répète) */
  function pave(J) {
    return toile(128, 120, J.k, x => { const g = x.createLinearGradient(0, 0, 0, 120); g.addColorStop(0, "#4A3A34"); g.addColorStop(1, "#21191A"); x.fillStyle = g; x.fillRect(0, 0, 128, 120);
      x.fillStyle = "#6A5448"; x.fillRect(0, 0, 128, 3); x.strokeStyle = "rgba(0,0,0,.35)"; x.lineWidth = 1;
      for (let y = 6; y < 120; y += 9) { x.beginPath(); x.moveTo(0, y); x.lineTo(128, y); x.stroke(); for (let xx = (y / 9 % 2) * 8; xx < 128; xx += 16) { x.beginPath(); x.moveTo(xx, y); x.lineTo(xx, y + 9); x.stroke(); } } });
  }
  /** une maison (le toit plat où l'on court = son bord du haut, souligné d'une corniche claire) ; une toile par toit, faite quand il approche */
  const MURS = ["#E6D5B5", "#DCC6A2", "#EEDDBF", "#D7C1A6", "#CDB59A"], BOIS = "#6A4430";
  function maison(J, T) {
    const w = (T.x1 - T.x0) / FX, h = Y_SOL + 20 - T.y / FX, r = graineD(T.id), c = MURS[T.id % 5];
    return toile(w, h, J.k, x => {
      x.fillStyle = c; x.fillRect(0, 0, w, h); x.fillStyle = "rgba(60,36,24,.14)"; x.fillRect(w - 8, 0, 8, h); x.fillStyle = "rgba(255,255,255,.12)"; x.fillRect(0, 0, 5, h);
      // les colombages (une maison sur deux)
      if (T.id % 2) { x.fillStyle = BOIS; for (let y = 20; y < h; y += 52) x.fillRect(0, y, w, 4); for (let xx = 10; xx < w - 6; xx += 46) { x.fillRect(xx, 20, 4, h); if (xx + 46 < w) { x.save(); x.beginPath(); x.rect(xx, 20, 46, 52); x.clip(); x.lineWidth = 3; x.strokeStyle = BOIS; x.beginPath(); x.moveTo(xx, 72); x.lineTo(xx + 46, 20); x.stroke(); x.restore(); } } }
      // les fenêtres (volets bleus ou verts ; des lumières chaudes)
      const vol = ["#3E6A8A", "#4E7A4A", "#8A3E3E"][T.id % 3];
      for (let y = 34; y < h - 30; y += 52) for (let xx = 18 + (T.id % 2) * 8; xx < w - 22; xx += 46) { const lum = r() < .35;
        x.fillStyle = vol; x.fillRect(xx - 6, y, 5, 20); x.fillRect(xx + 13, y, 5, 20);
        x.fillStyle = lum ? "#FFCB6E" : "#3E3A48"; x.fillRect(xx, y, 12, 20); x.fillStyle = BOIS; x.fillRect(xx + 5, y, 2, 20); x.fillRect(xx, y + 9, 12, 2); x.fillRect(xx - 2, y + 20, 16, 3); }
      // une enseigne ou une porte en bas, côté rue (souvent cachée par la rue : pour ceux qui regardent)
      // la corniche du toit : LE bord où l'on court et où l'on se pose (franche, claire)
      x.fillStyle = "#5A4234"; x.fillRect(0, 0, w, 9); x.fillStyle = "#F2D9B0"; x.fillRect(0, 0, w, 3); x.fillStyle = "rgba(0,0,0,.25)"; x.fillRect(0, 9, w, 3);
      // de petites choses sur le toit, derrière (cheminées basses, à peine visibles : on court devant)
    });
  }
  /** le grand Mur, au premier plan : sa face de pierre jusqu'à la rue, son chemin de ronde où l'on court, une porte immense, deux bannières */
  function grandMur(J, T) {
    const w = (T.x1 - T.x0) / FX, top = T.y / FX, h = Y_SOL + 20 - top;
    return toile(w, h + 70, J.k, x => {
      x.translate(0, 70);
      const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, "#6E6468"); g.addColorStop(.12, "#958A88"); g.addColorStop(.6, "#8A807F"); g.addColorStop(1, "#6A6064"); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.strokeStyle = "rgba(40,32,36,.35)"; x.lineWidth = 1.5; for (let y = 14; y < h; y += 26) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); for (let xx = ((y / 26) % 2) * 30; xx < w; xx += 60) { x.beginPath(); x.moveTo(xx, y); x.lineTo(xx, y + 26); x.stroke(); } }
      x.fillStyle = "rgba(255,240,220,.08)"; for (let y = 14; y < h; y += 26) x.fillRect(0, y + 1, w, 2);
      // la porte immense (fermée), en bas
      const pw = Math.min(150, w * .4), px = w / 2 - pw / 2, py = h - 230; x.fillStyle = "#4A3E40"; x.beginPath(); x.moveTo(px - 12, h); x.lineTo(px - 12, py + 60); x.arc(w / 2, py + 60, pw / 2 + 12, Math.PI, 0); x.lineTo(px + pw + 12, h); x.fill();
      x.fillStyle = "#5A3A26"; x.beginPath(); x.moveTo(px, h); x.lineTo(px, py + 60); x.arc(w / 2, py + 60, pw / 2, Math.PI, 0); x.lineTo(px + pw, h); x.fill();
      x.strokeStyle = "#3A2418"; x.lineWidth = 3; for (let xx = px + 18; xx < px + pw; xx += 18) { x.beginPath(); x.moveTo(xx, py + 20); x.lineTo(xx, h); x.stroke(); }
      x.fillStyle = "#2A2228"; for (const yy of [py + 90, py + 170]) x.fillRect(px, yy, pw, 8);
      // deux bannières rouges et or (un anneau d'or et deux crochets croisés : l'emblème des coursiers de la ville, inventé ici)
      for (const bx of [w * .18, w * .82]) { x.fillStyle = "#A8322A"; x.beginPath(); x.moveTo(bx - 26, 14); x.lineTo(bx + 26, 14); x.lineTo(bx + 26, 190); x.lineTo(bx, 172); x.lineTo(bx - 26, 190); x.closePath(); x.fill();
        x.fillStyle = "rgba(0,0,0,.18)"; x.fillRect(bx + 18, 14, 8, 170); x.fillStyle = "#E8B23A"; x.fillRect(bx - 26, 14, 52, 6);
        rond(x, bx, 80, 15, null, "#F2C14A", 4); x.strokeStyle = "#F2C14A"; x.lineWidth = 3.2; x.beginPath(); x.moveTo(bx - 16, 112); x.lineTo(bx + 16, 132); x.moveTo(bx + 16, 112); x.lineTo(bx - 16, 132); x.stroke(); }
      // le chemin de ronde : créneaux derrière (sombres), corniche claire où l'on court
      x.fillStyle = "#5E5658"; for (let xx = 4; xx < w; xx += 30) x.fillRect(xx, -26, 16, 26);
      x.fillStyle = "#4E4648"; x.fillRect(0, 0, w, 12); x.fillStyle = "#F2DDBA"; x.fillRect(0, 0, w, 3); x.fillStyle = "rgba(0,0,0,.3)"; x.fillRect(0, 12, w, 4);
    });
  }
  /** l'échafaudage contre le Mur (on le grimpe d'anneau en anneau) : poteaux, planches, croisillons ; x0 = son bord gauche (px), w, du haut (yH) à la rue */
  function echafaudage(J, w, yH) {
    const h = Y_SOL + 20 - yH;
    return toile(w, h, J.k, x => {
      x.strokeStyle = "#6A4A2E"; x.lineCap = "round";
      for (let xx = 10; xx < w; xx += 110) { x.lineWidth = 7; x.beginPath(); x.moveTo(xx, h); x.lineTo(xx, Math.max(0, h - 200 - xx * 1.25)); x.stroke(); }
      x.lineWidth = 3; x.strokeStyle = "rgba(90,62,40,.75)";
      for (let xx = 10; xx + 110 < w; xx += 110) { const t1 = Math.max(0, h - 200 - (xx + 110) * 1.25); for (let y = h - 30; y > t1 + 20; y -= 120) { x.beginPath(); x.moveTo(xx, y); x.lineTo(xx + 110, y - 110); x.moveTo(xx, y - 110); x.lineTo(xx + 110, y); x.stroke(); } }
      x.fillStyle = "#8A6440"; for (let xx = 10; xx + 110 < w; xx += 110) { const t1 = Math.max(0, h - 200 - (xx + 110) * 1.25); for (let y = h - 30; y > t1; y -= 120) x.fillRect(xx - 4, y - 4, 118, 6); }
    });
  }
  /* les Titans (4 silhouettes rigolotes, jamais méchantes) : tête RONDE de rayon r = 3/4 de w (exactement celle que le moteur touche), corps aussi large que
     le moteur le compte (±w) jusqu'à la rue. Dessinés une fois à la taille de référence (w = 36), mis à l'échelle de chacun. Les pupilles sont dessinées à part :
     elles suivent le coursier des yeux. */
  const TW = 36, TR = 27, TH = 430, TIT = [
    { peau: "#E9B99B", ombre: "#B98068", clair: "#F8D9C2", chev: "#3A2A21", yeux: [[-9, -4, 6.5], [9, -4, 6.5]] },
    { peau: "#EEBE9C", ombre: "#BC7F61", clair: "#FBDDC6", chev: "#A2471F", yeux: [[-10, -5, 7.5], [10, -5, 7.5]] },
    { peau: "#DFA584", ombre: "#A66E4D", clair: "#F2C8AA", chev: "#22191A", yeux: [[-10, 1, 9], [10, 1, 9]] },
    { peau: "#F1D0AE", ombre: "#C3976F", clair: "#FDE8D2", chev: "#D9B04A", yeux: [[-8, -8, 8.5], [9, -6, 5]] }];
  /** un Titan entier, dessiné une fois : origine = le haut de sa tête au milieu ; la tête (cercle de centre (0, TR)), puis le corps (±TW) */
  function titan(J, s) {
    const T = TIT[s], trait = "rgba(96,46,28,.5)";
    return toile(2 * TW + 8, TH, J.k, x => {
      x.translate(TW + 4, 0); x.lineJoin = "round"; x.lineCap = "round";
      const cy = 2 * TR, mod = (a, b) => { const g = x.createLinearGradient(a, 0, b, 0); g.addColorStop(0, T.ombre); g.addColorStop(.3, T.peau); g.addColorStop(.58, T.clair); g.addColorStop(.78, T.peau); g.addColorStop(1, T.ombre); return g; };
      // le corps : cou, épaules arrondies, bras le long du corps, (gros ventre pour le 2e), un short de toile, les jambes jusqu'à la rue
      x.fillStyle = mod(-TW, TW); x.strokeStyle = trait; x.lineWidth = 2;
      x.beginPath(); x.moveTo(-10, cy - 6); x.lineTo(-10, cy + 4); x.quadraticCurveTo(-TW, cy + 4, -TW, cy + 22); x.lineTo(-TW, TH); x.lineTo(TW, TH); x.lineTo(TW, cy + 22); x.quadraticCurveTo(TW, cy + 4, 10, cy + 4); x.lineTo(10, cy - 6); x.closePath(); x.fill(); x.stroke();
      x.strokeStyle = "rgba(96,46,28,.32)"; x.lineWidth = 1.6; x.beginPath(); x.moveTo(-TW + 9, cy + 22); x.lineTo(-TW + 9, cy + 150); x.moveTo(TW - 9, cy + 22); x.lineTo(TW - 9, cy + 150); x.stroke();   // les bras
      x.beginPath(); x.moveTo(-14, cy + 16); x.quadraticCurveTo(-6, cy + 12, -2, cy + 16); x.moveTo(14, cy + 16); x.quadraticCurveTo(6, cy + 12, 2, cy + 16); x.stroke();
      if (s === 1) { ovale(x, 0, cy + 92, TW - 9, 52, 0, mod(-TW, TW), trait, 1.6); ovale(x, -8, cy + 74, 12, 8, -.4, "rgba(255,255,255,.16)"); }
      else { x.beginPath(); for (let j = 0; j < 3; j++) { x.moveTo(-15, cy + 58 + j * 11); x.quadraticCurveTo(-8, cy + 54 + j * 11, -4, cy + 60 + j * 11); x.moveTo(15, cy + 58 + j * 11); x.quadraticCurveTo(8, cy + 54 + j * 11, 4, cy + 60 + j * 11); } x.stroke(); }
      rond(x, 0, cy + (s === 1 ? 110 : 104), 2.4, "rgba(96,46,28,.45)");
      x.fillStyle = ["#7A5A3A", "#5A6A7A", "#7A4A5A", "#6A7A4A"][s]; x.fillRect(-TW, cy + 150, 2 * TW, 46); x.fillStyle = "rgba(0,0,0,.18)"; x.fillRect(-TW, cy + 150, 2 * TW, 5); x.fillRect(-1, cy + 170, 2, 26);
      x.strokeStyle = "rgba(96,46,28,.3)"; x.beginPath(); x.moveTo(0, cy + 196); x.lineTo(0, TH); x.stroke();
      // la tête ronde (oreilles comprises dans le cercle)
      const g = x.createRadialGradient(-TR * .3, TR * .62, 2, 0, TR, TR * 1.1); g.addColorStop(0, T.clair); g.addColorStop(.55, T.peau); g.addColorStop(1, T.ombre);
      rond(x, 0, TR, TR, g, trait, 1.8);
      x.translate(0, TR);
      const blanc = (a, b, rr0) => rond(x, a, b, rr0, "#FFFDF6", trait, 1.3);
      x.fillStyle = T.chev;
      if (s === 0) {   // le grand maigre : raie sur le côté, sourcils très hauts, grand sourire plein de dents
        x.save(); x.beginPath(); x.arc(0, 0, TR, 0, 6.3); x.clip(); x.fillRect(-TR, -TR, 2 * TR, TR * .5); x.beginPath(); x.moveTo(-TR, -TR * .4); x.quadraticCurveTo(-4, -TR * .62, TR * .6, -TR * .3); x.lineTo(TR, -TR * .5); x.lineTo(TR, -TR); x.closePath(); x.fill(); x.restore();
        T.yeux.forEach(e => blanc(e[0], e[1], e[2])); x.strokeStyle = "#2B1A12"; x.lineWidth = 1.8; x.beginPath(); x.moveTo(-14, -15); x.quadraticCurveTo(-9, -19, -4, -15); x.moveTo(4, -15); x.quadraticCurveTo(9, -19, 14, -15); x.stroke();
        x.fillStyle = "#FFFDF6"; x.strokeStyle = "#5A2E22"; x.lineWidth = 1.6; x.beginPath(); x.moveTo(-15, 9); x.quadraticCurveTo(0, 24, 15, 9); x.quadraticCurveTo(0, 14, -15, 9); x.closePath(); x.fill(); x.stroke();
        x.lineWidth = 1; x.beginPath(); for (let k = -10; k <= 10; k += 4) { x.moveTo(k, 10); x.lineTo(k, 16 - Math.abs(k) * .25); } x.stroke();
      } else if (s === 1) {   // le ventru : dégarni, deux touffes rousses, yeux qui louchent, grand sourire, joues roses
        for (const sg of [-1, 1]) ovale(x, sg * (TR - 6), -TR * .35, 7, 11, sg * .5, T.chev);
        x.strokeStyle = T.chev; x.lineWidth = 3; x.beginPath(); x.moveTo(-2, -TR + 1); x.quadraticCurveTo(-8, -TR - 9, 2, -TR - 7); x.stroke();
        T.yeux.forEach(e => blanc(e[0], e[1], e[2])); rond(x, -17, 8, 5, "rgba(232,104,92,.32)"); rond(x, 17, 8, 5, "rgba(232,104,92,.32)");
        x.fillStyle = "#5A1E18"; x.strokeStyle = "#5A2E22"; x.lineWidth = 1.5; x.beginPath(); x.moveTo(-13, 8); x.quadraticCurveTo(0, 26, 13, 8); x.closePath(); x.fill(); x.stroke();
        x.fillStyle = "#FFFDF6"; x.fillRect(-11, 8.5, 22, 3); ovale(x, 0, 17, 5.5, 3.5, 0, "#E57C86");
      } else if (s === 2) {   // le petit à grosse tête : coupe au bol, énormes yeux ronds, petite bouche bée
        x.save(); x.beginPath(); x.arc(0, 0, TR + 1, 0, 6.3); x.clip(); x.fillRect(-TR - 2, -TR - 2, 2 * TR + 4, TR * .62); x.restore();
        T.yeux.forEach(e => blanc(e[0], e[1], e[2])); ovale(x, 0, 17, 3.6, 5, 0, "#5A1E18");
      } else {   // l'ébouriffé : cheveux en pétard, un œil énorme et l'autre petit, bouche grande ouverte
        x.strokeStyle = T.chev; x.lineWidth = 3.5; x.beginPath(); for (let k = -3; k <= 3; k++) { x.moveTo(k * 5, -TR + 3); x.lineTo(k * 7 + (k % 2 ? 3 : -3), -TR - 9 - (k % 2 ? 0 : 4)); } x.stroke();
        x.save(); x.beginPath(); x.arc(0, 0, TR, 0, 6.3); x.clip(); x.fillRect(-TR, -TR, 2 * TR, TR * .42); x.restore();
        T.yeux.forEach(e => blanc(e[0], e[1], e[2])); ovale(x, 0, 12, 7.5, 10, 0, "#4A1712", "#5A2E22", 1.4); ovale(x, 0, 4, 6.5, 2.4, 0, "#FFFDF6"); ovale(x, 0, 18, 4.6, 3.2, 0, "#E57C86");
      }
    });
  }
  /* le coursier (inventé ici) : veste orange brûlé, longue écharpe jaune, lunettes sur le front, le lance-grappin au poignet. Poses : course (4 images),
     tiré par le câble, en l'air, et sonné (après une chute). Origine = ses pieds (48 × 52, pieds en (22, 48)) */
  const P_COURSE = 0, P_TIRE = 4, P_VOL = 5, P_AIE = 6;
  function coursier(J, pose) {
    return toile(48, 52, J.k, x => {
      x.translate(22, 48); x.lineCap = "round"; x.lineJoin = "round";
      const f = pose < 4 ? pose : 0, vole = pose >= P_TIRE, aie = pose === P_AIE;
      const jb = [[-6, 5], [3, -4], [6, -5], [-3, 4]][f];
      // l'écharpe qui flotte derrière
      x.fillStyle = "#F2C230"; x.beginPath(); x.moveTo(-1, -33); x.quadraticCurveTo(-12, vole ? -38 : -34 + (f & 1) * 2, -22, vole ? -32 : -30 + (f % 3)); x.lineTo(-21, vole ? -27 : -25 + (f % 3)); x.quadraticCurveTo(-11, -29, -1, -29); x.fill();
      // les jambes (bottes brunes)
      x.strokeStyle = "#2E3A55"; x.lineWidth = 5;
      if (vole) { x.beginPath(); x.moveTo(-1, -18); x.lineTo(-6, -8); x.lineTo(-11, -4); x.moveTo(2, -18); x.lineTo(5, -9); x.lineTo(2, -2); x.stroke(); x.fillStyle = "#3A2418"; rond(x, -12, -4, 3, "#3A2418"); rond(x, 2, -1, 3, "#3A2418"); }
      else { x.beginPath(); x.moveTo(-1, -18); x.lineTo(jb[0], -9); x.lineTo(jb[0] - 2, -1); x.moveTo(2, -18); x.lineTo(jb[1] + 2, -9); x.lineTo(jb[1] + 4, -1); x.stroke(); x.fillStyle = "#3A2418"; x.fillRect(jb[0] - 5, -3, 7, 4); x.fillRect(jb[1] + 2, -3, 7, 4); }
      // le corps : veste orange, ceinture et harnais
      x.fillStyle = "#D9482B"; rr(x, -6, -33, 13, 17, 4); x.fill(); x.fillStyle = "#A8321C"; x.fillRect(4, -32, 3, 15);
      x.fillStyle = "#5A3A22"; x.fillRect(-6, -20, 13, 3); x.strokeStyle = "#5A3A22"; x.lineWidth = 1.6; x.beginPath(); x.moveTo(-5, -32); x.lineTo(5, -20); x.stroke();
      // le bras du grappin (tendu vers l'avant quand il tire, levé en l'air, ballant quand il court)
      x.strokeStyle = "#B83C22"; x.lineWidth = 4;
      if (pose === P_TIRE) { x.beginPath(); x.moveTo(2, -30); x.lineTo(12, -32); x.lineTo(19, -33); x.stroke(); x.fillStyle = "#7A8290"; rr(x, 14, -36, 9, 6, 2); x.fill(); x.fillStyle = "#C9CED8"; x.fillRect(20, -35, 3, 3); }
      else if (aie || pose === P_VOL) { x.beginPath(); x.moveTo(2, -30); x.lineTo(9, -38); x.lineTo(12, -45); x.stroke(); x.fillStyle = "#7A8290"; rr(x, 8, -49, 7, 8, 2); x.fill(); }
      else { x.beginPath(); x.moveTo(2, -30); x.lineTo(6 + jb[1], -24); x.lineTo(10 + jb[1], -21); x.stroke(); x.fillStyle = "#7A8290"; rr(x, 7 + jb[1], -25, 7, 6, 2); x.fill(); }
      x.strokeStyle = "#A8321C"; x.lineWidth = 4; x.beginPath(); x.moveTo(-3, -30); x.lineTo(-8 - (vole ? 2 : jb[0] * .5), -23); x.stroke();
      // la tête : cheveux bruns, lunettes relevées sur le front, l'écharpe au cou
      rond(x, 1, -39, 6.5, "#F0C6A0", "rgba(90,50,30,.5)", 1);
      x.fillStyle = "#3A2418"; x.beginPath(); x.arc(0, -40, 7, Math.PI * .95, Math.PI * 2.05); x.fill(); x.beginPath(); x.moveTo(-7, -41); x.lineTo(-11, -38); x.lineTo(-6, -38); x.fill();
      x.fillStyle = "#4A4A58"; x.fillRect(-6, -45, 14, 3); rond(x, 2, -44, 2.6, "#7FD3E8", "#2A2A35", 1); rond(x, 7, -44, 2.6, "#7FD3E8", "#2A2A35", 1);
      if (aie) { x.strokeStyle = "#2A1A12"; x.lineWidth = 1.3; x.beginPath(); x.moveTo(3, -40); x.lineTo(6, -37); x.moveTo(6, -40); x.lineTo(3, -37); x.stroke(); }
      else rond(x, 5, -38.5, 1.1, "#2A1A12");
      x.fillStyle = "#F2C230"; rr(x, -5, -34, 11, 4, 2); x.fill();
    });
  }
  /** un anneau (fer, rouillé, ou celui qui brille) et le halo de celui qui brille */
  function anneauImg(J, sorte) {
    return toile(24, 24, J.k, x => { const c = sorte === 1 ? "#B5582A" : sorte === 2 ? "#FFD54A" : "#9098A6";
      rond(x, 12, 12, 8, null, "#24242C", 5.5); rond(x, 12, 12, 8, null, c, 3);
      if (sorte === 1) { x.strokeStyle = "#3A1A0A"; x.lineWidth = 1.4; x.beginPath(); x.moveTo(17, 6); x.lineTo(19, 10); x.lineTo(17, 12); x.stroke(); x.fillStyle = "#7A3A1A"; x.fillRect(5, 12, 2, 2); x.fillRect(9, 18, 2, 2); }
      if (sorte === 2) { x.strokeStyle = "#FFF6C8"; x.lineWidth = 1.4; x.beginPath(); x.arc(12, 12, 8, 3.6, 5); x.stroke(); }
      if (!sorte) { x.strokeStyle = "rgba(255,255,255,.45)"; x.lineWidth = 1.2; x.beginPath(); x.arc(12, 12, 8, 3.6, 4.6); x.stroke(); } });
  }
  function haloImg(J) { return toile(80, 80, J.k, x => { halo(x, 40, 40, 40, "rgba(255,214,74,A)", .75); }); }
  /** une bonbonne de gaz (pendue sous son anneau) */
  function bonbonneImg(J) {
    return toile(20, 30, J.k, x => { x.strokeStyle = "#3A3A44"; x.lineWidth = 1.4; x.beginPath(); x.moveTo(10, 0); x.lineTo(10, 6); x.stroke();
      const g = x.createLinearGradient(3, 0, 17, 0); g.addColorStop(0, "#3E7FA8"); g.addColorStop(.45, "#8CD0F0"); g.addColorStop(1, "#2E5E80"); x.fillStyle = g; rr(x, 3, 7, 14, 21, 6); x.fill();
      x.fillStyle = "#5BE07A"; x.fillRect(3, 15, 14, 4); x.fillStyle = "#3A3A44"; x.fillRect(7, 5, 6, 3); });
  }

  /* ---------- les sons (petits, synthétisés) ---------- */
  function sonVille() {
    let ac = null; try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ac = new AC(); } catch (e) { return null; }
    let bruit = null; try { bruit = ac.createBuffer(1, ac.sampleRate * .6, ac.sampleRate); const d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch (e) { bruit = null; }
    const note = (f1, f2, d, type, vol, t0) => { try { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + (t0 || 0); o.type = type || "sine"; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + d);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .05, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d + .05); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .08); } catch (e) { /* muet */ } };
    const souffle = (d, f, q, vol) => { if (!bruit) return; try { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = bruit; b.type = "bandpass"; b.frequency.value = f; b.Q.value = q;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b); b.connect(g); g.connect(ac.destination); s.start(t); s.stop(t + d + .05); } catch (e) { /* muet */ } };
    return {
      tir() { souffle(.16, 2200, 1.4, .04); },
      accroche() { note(1500, 1400, .05, "triangle", .04); note(2100, 2000, .06, "triangle", .025, .03); },
      rate() { note(260, 200, .08, "sine", .02); },
      bonbonne() { note(660, 660, .07, "triangle", .05); note(990, 990, .12, "triangle", .05, .06); },
      choc() { note(150, 60, .3, "sawtooth", .06); souffle(.25, 300, .8, .07); },
      vide() { note(300, 200, .12, "square", .02); },
      casse() { souffle(.18, 900, 2.5, .06); note(500, 180, .15, "square", .02); },
      pose() { souffle(.06, 500, 1, .025); },
      record() { note(660, 660, .1, "triangle", .05); note(990, 990, .2, "triangle", .05, .1); },
      pause() { try { ac.suspend(); } catch (e) { } }, reprise() { try { ac.resume(); } catch (e) { } },
      fin() { try { ac.close(); } catch (e) { } }
    };
  }

  /* ---------- le jeu à l'écran ---------- */
  let JEU = null;
  function ouvrirGrappin() {
    if (JEU) return;
    styleGRP();
    const o = document.createElement("div"); o.className = "grp-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Le grappin");
    o.innerHTML = '<canvas class="grp-cv" aria-hidden="true"></canvas>' +
      '<div class="grp-hud"><span class="grp-m" aria-live="polite">🪝 0 m</span><span class="grp-gaz off" aria-label="Gaz du grappin"><b>⛽</b><span class="grp-jauge"><i></i></span></span><span class="grp-v" aria-label="Vies">❤️❤️❤️</span><button type="button" class="grp-x" aria-label="Fermer">✕</button></div>' +
      '<div class="grp-msg" aria-live="polite"></div><div class="grp-intro"></div><div class="grp-tourne" role="status">📱 Tourne ton téléphone en hauteur</div>';
    document.body.appendChild(o); document.body.classList.add("grp-ouvert");
    const cv = o.querySelector("canvas"), g = cv.getContext("2d", { alpha: false });
    const J = JEU = { o, cv, g, S: null, raf: 0, dernier: 0, acc: 0, W: 1, H: 1, dpr: 1, s: 1, k: 1, etat: "intro", pause: false, msgT: 0, flash: 0, secousse: 0,
      parts: new Array(70), cendres: [], qual: 1, qn: 0, qs: 0, son: window.GRP_SON_OFF || lire("versus.son") === "0" ? null : sonVille(), palier: PALIER(),
      couches: {}, maisons: {}, file: [], gestes: [], envoye: false, cout: 0, flots: [], vu: {}, msgFile: [], camX: 0, camY: 0, px: 0, py: 0, tirT: 0, tirDe: null, chutes: {}, S0: M.nouvelle() };
    for (let i = 0; i < J.parts.length; i++) J.parts[i] = { x: 0, y: 0, vx: 0, vy: 0, v: 0, c: "#fff", r: 1, g: 0 };
    for (let i = 0; i < 26; i++) J.cendres.push({ x: Math.random(), y: Math.random(), v: .4 + Math.random() * .6, r: 1 + Math.random() * 1.6 });
    try { J.reduit = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("reduit"); } catch (e) { J.reduit = false; }
    const taille = () => { const r = o.getBoundingClientRect(), memes = r.width === J.W && r.height === J.H; J.dpr = Math.min(1.5, window.devicePixelRatio || 1) * J.qual; J.W = r.width; J.H = r.height; cv.width = Math.round(J.W * J.dpr); cv.height = Math.round(J.H * J.dpr);
      const s = Math.min(J.W / VUE_L, (J.H - 110) / VUE_H); if (Math.abs(s - J.s) > .001 || !memes) { J.couches = {}; J.maisons = {}; } J.s = s; J.k = Math.min(2.25, Math.min(1.5, window.devicePixelRatio || 1) * s);
      const m = o.querySelector(".grp-msg"); if (m) m.style.maxWidth = Math.round(Math.min(380, J.W - 20)) + "px"; };
    taille(); J.taille = taille; addEventListener("resize", taille);
    // le geste : une touche n'importe où (sauf sur les boutons) = le grappin part vers l'anneau qui brille
    J.bas = e => { if (e.target.closest("button, .grp-intro, .grp-msg.fin, details, label")) return; if (J.etat !== "jeu") return; e.preventDefault();
      if (J.attendDoigt) { repartir(J); return; }
      if (!J.pause) J.file.push(M.G_TIR); };
    o.addEventListener("pointerdown", J.bas);
    J.clavier = e => { if (e.key === "Escape") { fermerGrappin(); return; } if (J.etat !== "jeu") return; const k = e.key.toLowerCase();
      if ((k === " " || k === "arrowup" || k === "enter") && !e.repeat) { if (J.attendDoigt) repartir(J); else if (!J.pause) J.file.push(M.G_TIR); e.preventDefault(); } };
    document.addEventListener("keydown", J.clavier);
    J.visib = () => { if (document.visibilityState === "hidden") { if (J.etat === "jeu") pauseGrp(J); if (J.son) J.son.pause(); } else if (J.son) J.son.reprise(); }; document.addEventListener("visibilitychange", J.visib);
    o.querySelector(".grp-x").addEventListener("click", () => fermerGrappin());
    intro();
    J.raf = requestAnimationFrame(boucle);
  }
  function intro() {
    const J = JEU, C = (window.MJ && MJ.courant && MJ.courant.type === "grappin" && MJ.courant) || window.__GRP_C || null, K = (C && C.contenu) || {}, ap = !!window.__GRP_SANS_ENVOI;
    const rec = +lire(CLE_RECORD) || 0, el = J.o.querySelector(".grp-intro"), pal = PALIER();
    if (J.etageChoisi === undefined) J.etageChoisi = Math.min(M.ETAGES, pal);
    el.innerHTML = '<div class="grp-carte"><b class="grp-titre">' + esc2((K.ico || "🪝") + " " + (K.titre || "Le grappin")) + "</b>" + (K.accroche ? "<p>" + esc2(K.accroche) + "</p>" : "") +
      '<p class="grp-geste">☝️ Touche quand un anneau brille : ton grappin y file et tu t\'y balances. Touche encore quand le suivant brille ✨ : tu lâches et tu files.</p>' +
      '<p class="grp-base ordi-clavier">⌨️ Au clavier : <kbd>Espace</kbd> ou <kbd>Entrée</kbd> lance le grappin</p>' +   // ⌨️ (10/12/2026) seulement en version ordinateur
      '<p class="grp-base">🙅 Taper sans arrêt enraye le grappin : une touche, au bon moment.</p>' +
      '<p class="grp-base">❤️ 3 vies. Ça accélère, et la ville garde des surprises : Titans, gaz, vent, le grand Mur, anneaux rouillés…</p>' +
      '<p class="grp-base">🗺️ Le même parcours pour tout le monde : à toi de l\'apprendre.</p>' +
      (pal ? '<p class="grp-pal">🧱 ' + (pal >= 4 ? "Le Mur est réparé : bravo à tous ! Les toits restent ouverts pour l'honneur." : "Déjà " + pluriel(pal, "pan") + " du Mur réparé" + (pal > 1 ? "s" : "") + " sur 4.") + "</p>" : "") +
      (ap ? '<div class="grp-etages"><span>Aperçu · choisis l\'étage :</span>' + ETAGE_LIB.map((t, e) => '<button type="button" data-e="' + e + '"' + (e === J.etageChoisi ? ' class="on"' : "") + ">" + t + "</button>").join("") + "</div>" : "") +
      '<p class="grp-durci"' + (etageDe(J) ? "" : " hidden") + ">" + durci(etageDe(J)) + "</p>" +
      (K.regle && K.regle.length ? "<details class=\"grp-plus\"><summary>📖 Toute la règle</summary><ul>" + K.regle.map(l => "<li>" + esc2(l) + "</li>").join("") + "</ul></details>" : "") +
      "<small>" + (rec ? "🏆 Ta plus longue course du mois : " + mille(rec) + " m" : "Première course du mois") + (ap ? " · aperçu : rien n'est envoyé" : "") + "</small>" +
      '<button type="button" class="grp-go">🪝 Partir</button></div>';
    el.classList.add("on"); J.etat = "intro";
    if (window.incAccueil) incAccueil(el.querySelector(".grp-carte") || el, 202711);   // 🌀 la 4e semaine : une faille s'est ouverte (js/42-incursions.js)
    el.querySelector(".grp-go").addEventListener("click", () => { el.classList.remove("on"); demarrer(); });
    el.querySelectorAll(".grp-etages button").forEach(b => b.addEventListener("click", () => { J.etageChoisi = +b.dataset.e;
      el.querySelectorAll(".grp-etages button").forEach(x => x.classList.toggle("on", x === b)); const d = el.querySelector(".grp-durci"); d.hidden = !J.etageChoisi; d.textContent = durci(J.etageChoisi); }));
  }
  /* les étages : le parcours ne change pas, il se DURCIT à chaque palier commun atteint (fixé par le serveur au départ ; l'aperçu admin choisit) */
  const ETAGE_LIB = ["Départ (aucun palier)", "1er palier", "2e palier", "3e palier", "4e palier"];
  const etageDe = J => window.__GRP_SANS_ENVOI ? Math.min(M.ETAGES, J.etageChoisi || 0) : Math.min(M.ETAGES, PALIER());
  const durci = e => "🔥 Le parcours s'est durci (palier " + e + " atteint)";
  function moisCourant() { const d = new Date(); return d.getFullYear() * 100 + d.getMonth() + 1; }
  function demarrer() {
    const J = JEU; J.palier = PALIER(); if (J.palierLoin !== J.palier) { delete J.couches.loin; J.palierLoin = J.palier; }
    J.etage = etageDe(J); J.S = M.nouvelle(J.etage); J.px = J.S.x; J.py = J.S.y;
    J.etat = "jeu"; J.acc = 0; J.dernier = 0; J.gR = J.gJ = 0; J.pause = false; J.attendDoigt = false; J.o.classList.remove("en-pause");
    J.moisDepart = moisCourant(); J.S.mois = J.moisDepart; J.envoye = false; J.file = []; J.gestes = []; J.test = false; J.vu = {}; J.flash = 0; J.secousse = 0; J.flots = []; J.msgFile = []; J.chutes = {};
    J.record = +lire(CLE_RECORD) || 0; J.recordPasse = false; J.borne = 100; J.camX = J.S.x / FX; J.camY = 0; J.tirT = 0; J.rateT = 0; J.rates = 0; J.ventV = 0; J.posee = 0;
    for (const p of J.parts) p.v = 0;
    maj(true);
    message("☝️ Touche l'écran<small>ton grappin file vers l'anneau qui brille</small>", 4); J.msgImp = true; J.msgDebut = true;
    if (J.etage) J.msgFile.push([durci(J.etage) + "<small>Le même parcours, en plus dur</small>", 3]);
    if (!window.__GRP_SANS_ENVOI) { const S = J.S;   // le jeton de départ : le serveur note SON heure (une course ne peut pas durer plus que le temps écoulé)
      S.depart = (async () => { try { const r = typeof posterAdmin === "function" ? await posterAdmin({ action: "grappin", op: "debut", etage: J.etage }, 15000) : null; return r && r.ok && r.jeton ? { ok: true, jeton: r.jeton } : { ok: false, message: r && r.erreur !== "reseau" && r.message || "" }; } catch (e) { return { ok: false, message: "" }; } })();
      S.depart.then(d => { if (JEU !== J || J.S !== S) return; if (d.ok) S.jeton = d.jeton;
        if (!d.ok && J.etat === "jeu") message("⚠️ " + (d.message ? esc2(d.message) + " Cette course se joue, mais elle ne comptera pas." : "Le départ n'a pas pu être noté (pas de réseau ?) : cette course se joue, mais elle ne comptera pas."), 4); }); }
  }
  function codeGestes(J) { return M.coderGestes(J.gestes.concat([[J.S.t, M.G_FIN]])); }
  function fermerGrappin() {
    const J = JEU; if (!J) { window.__GRP_SANS_ENVOI = false; return; }
    if (J.etat === "jeu" && J.S && J.S.t > 60 && !J.S.fin && !J.envoye && !J.test) {   // course arrêtée en cours : elle compte telle quelle (record local et serveur)
      const S = J.S, n = M.metres(S), ancien = +lire(CLE_RECORD) || 0; if (n > ancien && !window.__GRP_SANS_ENVOI) ecrire(CLE_RECORD, String(n));
      try { if (typeof toast === "function" && !window.__GRP_SANS_ENVOI) toast("🏁 Course arrêtée : tes " + mille(n) + " m comptent"); } catch (e) { /* hors appli */ }
      envoyer(S, codeGestes(J)); }
    window.__GRP_SANS_ENVOI = false; cancelAnimationFrame(J.raf);
    removeEventListener("resize", J.taille); document.removeEventListener("keydown", J.clavier); document.removeEventListener("visibilitychange", J.visib);
    if (J.son) J.son.fin(); J.o.remove(); document.body.classList.remove("grp-ouvert"); JEU = null;
  }
  /** une bulle (en haut, dans le ciel : jamais sur le coursier ni sur les anneaux) */
  function message(html, duree, fin) { const J = JEU; if (!J) return; const m = J.o.querySelector(".grp-msg"); m.className = "grp-msg" + (html ? " on" : "") + (fin ? " fin" : ""); m.innerHTML = "<span>" + html + "</span>"; J.msgT = duree || 1.4; J.msgFin = !!fin; J.msgDebut = false; }
  /** une petite astuce : jamais par-dessus une bulle importante (une nouveauté), sauf la bulle du départ (« Touche l'écran ») qu'elle remplace */
  function astuce(html, duree) { const J = JEU; if (J && J.msgImp && !J.msgDebut && J.msgT > 0 && J.msgT < 90) return; if (J) J.msgImp = false; message(html, duree); }
  /** les bulles qui présentent une nouveauté passent l'une après l'autre */
  function annoncer(J, html, d) { if (J.msgT > 0 && J.msgT < 90 && J.msgImp) J.msgFile.push([html, d]); else { message(html, d); J.msgImp = true; } }
  function boucle(now) {
    const J = JEU; if (!J) return; const t0 = performance.now();
    if (!J.dernier) J.grace = 6; else if (J.grace > 0) J.grace--;
    const brut = J.dernier ? (now - J.dernier) / 1000 : 1 / 60, dt = Math.min(IMG_MAX, brut); J.dernier = now;
    if (J.msgT > 0 && J.msgT < 90 && (J.msgT -= dt) <= 0) { J.msgImp = false; const f = J.msgFile && J.msgFile.shift(); if (f) { message(f[0], f[1]); J.msgImp = true; } else J.o.querySelector(".grp-msg").classList.remove("on"); }
    const tourne = J.tourneQ || (J.tourneQ = (() => { try { return matchMedia("(orientation: landscape) and (pointer: coarse) and (max-height: 560px)"); } catch (e) { return { matches: false }; } })());
    if (J.etat === "jeu" && !J.pause && !tourne.matches && brut > IMG_MAX && !(J.grace > 0)) pauseGrp(J);
    else if (J.etat === "jeu" && !J.pause && !tourne.matches) {
      J.acc += dt; let n = 0; const S = J.S;
      while (J.acc >= PAS && n < PAS_IMG) {
        let g = -1;
        if (J.auto) g = J.auto(S); else if (J.file.length) g = J.file.shift();
        if (g >= 0) J.gestes.push([S.t + 1, g]);
        J.px = S.x; J.py = S.y;
        M.pas(S, g); J.acc -= PAS; n++; lireEv(J, S);
        if (S.fin) { finir(); break; } }
      if (J.etat === "jeu" && !J.sansGarde && tropLent(J, brut, n * PAS)) pauseGrp(J, LENT_MSG);
      if (J.etat === "jeu") { nouveautes(J, J.S); maj(); }
      J.qn++; J.qs += dt; if (J.qn >= 60) { if (J.qs / J.qn > 1 / 40 && J.qual > .56) { J.qual = Math.max(.55, J.qual - .15); J.taille(); } J.qn = 0; J.qs = 0; }
    }
    if (J.etat !== "jeu" || !J.S) prechauffer(J);
    particules(J, dt); if (J.flash > 0) J.flash -= dt * 2.5; if (J.secousse > 0) J.secousse -= dt * 3; if (J.tirT > 0) J.tirT -= dt; if (J.rateT > 0) J.rateT -= dt;
    dessiner(J, now / 1000, dt);
    const c = performance.now() - t0; J.cout = J.cout ? J.cout * .95 + c * .05 : c;
    J.raf = requestAnimationFrame(boucle);
  }
  function tropLent(J, reel, jeu) { J.gR = (J.gR || 0) + reel; J.gJ = (J.gJ || 0) + jeu; if (J.gR < 3) return false; const lent = J.gJ < .85 * J.gR; J.gR = J.gJ = 0; return lent; }
  function pauseGrp(J, pourquoi) {
    J.pause = true; J.attendDoigt = false; J.file = []; J.o.classList.add("en-pause");
    message("⏸ " + (pourquoi || "En pause") + '<small><button type="button" class="grp-rep">▶ Reprendre</button></small>', 999, true);
    const b = J.o.querySelector(".grp-rep"); if (b) b.addEventListener("click", () => { J.o.classList.remove("en-pause"); J.attendDoigt = true; message("👆 Touche l'écran pour reprendre", 999); });
  }
  function repartir(J) { if (!J.attendDoigt) return; J.attendDoigt = false; J.pause = false; J.dernier = 0; J.acc = 0; J.gR = J.gJ = 0; message("", 0); }
  function vibrer(p) { try { if (window.SONS && SONS.vibrer) SONS.vibrer(p); else if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* sans vibreur */ } }
  /** des éclats (en pixels du monde) */
  function eclats(J, x, y, c, n, v, g) { if (J.reduit) n = Math.min(n, 4); for (let i = 0; i < n; i++) { const p = J.parts.find(q => q.v <= 0) || J.parts[i % J.parts.length], a = Math.random() * 6.283, sp = (v || 120) * (.3 + Math.random());
    p.x = x; p.y = y; p.vx = Math.cos(a) * sp; p.vy = Math.sin(a) * sp; p.v = .5 + Math.random() * .4; p.c = c; p.r = 1.2 + Math.random() * 2.2; p.g = g === undefined ? 0 : g; } }
  function particules(J, dt) { for (let i = 0; i < J.parts.length; i++) { const p = J.parts[i]; if (p.v <= 0) continue; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.vx *= .96; p.vy *= .96; p.v -= dt * 1.4; } }
  /** un texte qui monte (mètres, « +⛽ ») */
  function flot(J, txt, x, y, c, gros) { J.flots.push({ txt, x, y, c, v: 0, gros: !!gros }); if (J.flots.length > 8) J.flots.shift(); }
  /** ce qui arrive pour la première fois : sa bulle (une à la fois), au moment où on le voit arriver */
  function nouveautes(J, S) {
    const V = J.vu, x = S.x, devant = x + VUE_AV * FX;
    if (!V.titan) { const i = M.depuis(M.P.titans, x, "x"); if (i < M.P.titans.length && M.P.titans[i].x < devant) { V.titan = 1; annoncer(J, "😮 Un Titan dans la rue !<small>Ne le touche pas : passe par-dessus sa tête</small>", 3.4); } }
    if (!V.gaz && x >= (M.D_GAZ - 60) * FX) { V.gaz = 1; J.o.querySelector(".grp-gaz").classList.remove("off"); annoncer(J, "⛽ Le gaz !<small>Chaque tir en coûte, sauf si tu lâches au bon moment ✨. Les bonbonnes bleues le remplissent</small>", 4); }
    if (!V.vent) { const v = M.vent(S); if (v) { V.vent = 1; annoncer(J, v < 0 ? "💨 Vent de face !<small>En l'air, il te freine : vise un peu plus tôt</small>" : "💨 Vent dans le dos !<small>En l'air, il te pousse en avant</small>", 3.4); } }
    if (!V.mur && M.P.mur) { const i = M.P.toits.findIndex(T => T.k === 2); if (i >= 0 && M.P.toits[i].x0 - 800 * FX < devant) { V.mur = 1; annoncer(J, "🧱 Le grand Mur !<small>Grimpe l'échafaudage d'anneau en anneau jusqu'en haut</small>", 4); } }
    if (!V.casse) { const i = M.depuis(M.P.acc, x, "x"); for (let k = i; k < M.P.acc.length && M.P.acc[k].x < devant; k++) if (M.rouille(S, M.P.acc[k])) { V.casse = 1; annoncer(J, "⚠️ Anneaux rouillés !<small>Ils cassent vite : touche tout de suite pour le suivant</small>", 3.6); break; } }
    if (!V.vite && x >= (M.D_VITE + 10000) * FX) { V.vite = 1; annoncer(J, "⚡ Ça accélère !<small>Tiens bon…</small>", 2.4); }
    const m = M.metres(S);
    if (m >= J.borne) { flot(J, mille(J.borne) + " m", S.x / FX + 40, S.y / FX - 60, "#FFE7A0", true); J.borne = (Math.floor(m / 100) + 1) * 100; }
    if (J.record > 0 && !J.recordPasse && m > J.record) { J.recordPasse = true; if (J.son) J.son.record(); astuce("🏆 Nouveau record !<small>Plus loin que ta meilleure course du mois</small>", 2.2); }
  }
  function lireEv(J, S) {
    const E = S.ev, X = () => S.x / FX, Y = () => S.y / FX;
    for (let i = 0; i < E.length; i++) {
      const k = E[i], a = k.split(":"), ty = a[0];
      if (ty === "passe" && !J.vu.bal1) { J.vu.bal1 = 1; annoncer(J, "🔄 Tu te balances !<small>Touche quand le prochain anneau brille ✨ : tu lâches et tu files</small>", 3.2); }
      else if (ty === "lache" && a[1] === "touche") { const q = +a[2]; if (M.bonMoment(q)) { flot(J, "✨", X() + 10, Y() - 50, "#FFF2B0", true); J.pile = (J.pile || 0) + 1; }
        else if (q > 16 && q < 48 && !J.vu.recul1) { J.vu.recul1 = 1; astuce("↩️ Lâché à reculons !<small>Lâche quand tu pars vers l'avant</small>", 2); } }
      else if (ty === "enraye" && !J.vu.enr1) { J.vu.enr1 = 1; astuce("🔧 Grappin enrayé !<small>Arrête de taper : une seule touche, quand un anneau brille</small>", 2.4); }
      else if (ty === "accroche") { const A = M.P.acc[+a[1]]; if (a[2] === "1" && S.x >= M.D_GAZ * FX) flot(J, "⛽ gratuit", X() + 34, Y() - 70, "#B8F0FF"); J.tirT = .1; J.tirDe = [X(), Y()]; if (J.son) { J.son.tir(); J.son.accroche(); } if (A) eclats(J, A.x / FX, A.y / FX, "#FFE7A0", 6, 70);
        if (S.x >= M.D_GAZ * FX) eclats(J, X() - 6, Y() - 22, "rgba(230,240,255,.8)", 4, 40); J.rates = 0; }
      else if (ty === "rate") { if (J.son) J.son.rate(); J.rateT = .24; const gaz = S.x >= M.D_GAZ * FX; if (gaz) flot(J, "−⛽", X() + 30, Y() - 64, "#FF9A8A");
        if (++J.rates >= 2 || (gaz && !J.vu.rate1)) { J.vu.rate1 = 1; astuce("Raté : aucun anneau ne brillait" + (gaz ? " (−⛽)" : "") + "<small>Touche quand un anneau brille en jaune</small>", 1.8); } }
      else if (ty === "vide") { if (J.son) J.son.vide(); astuce(S.x >= M.D_FIN * FX ? "⛽ Plus de gaz !<small>Au bout de la ville, plus rien pour le remplir : tiens le plus loin possible</small>" : "⛽ Plus de gaz !<small>Attrape une bonbonne bleue, ou cours sur un toit : il revient doucement</small>", 2.4); }
      else if (ty === "bonbonne") { const B = M.P.bonb[+a[1]]; if (J.son) J.son.bonbonne(); if (B) { eclats(J, B.x / FX, B.y / FX, "#8CD0F0", 10, 110); flot(J, "+⛽", B.x / FX, B.y / FX - 20, "#B8F0FF"); } vibrer(10); }
      else if (ty === "casse") { const A = M.P.acc[+a[1]]; if (J.son) J.son.casse(); if (A) { J.chutes[A.id] = 0; eclats(J, A.x / FX, A.y / FX, "#B5582A", 10, 90, 300); } vibrer(25);
        if (!J.vu.casse1) { J.vu.casse1 = 1; astuce("💥 L'anneau a cassé !<small>Touche vite pour le suivant</small>", 1.8); } }
      else if (ty === "pose") { if (J.son && !J.reduit) J.son.pose(); eclats(J, X(), Y(), "rgba(240,220,190,.7)", 4, 50); }
      else if (ty === "choc") { if (J.son) J.son.choc(); vibrer([60, 40, 90]); if (!J.reduit) { J.flash = 1; J.secousse = 1; } eclats(J, J.px / FX, J.py / FX - 14, a[1] === "titan" ? "#F0C6A0" : "#C9B8A0", 14, 150);
        message("💥 Aïe ! −1 ❤️<small>" + (a[1] === "titan" ? "Le Titan t'a attrapé… et reposé sur un toit" : a[1] === "rue" ? "Tu es tombé dans la rue : touche avant de descendre trop bas" : a[1] === "mur" ? "Tu as heurté le Mur : vise plus haut" : "Tu as heurté une façade : vise plus haut") + (S.vies === 1 ? " · dernière vie !" : "") + "</small>", 2.2); J.msgImp = true; maj(true); }
      else if (ty === "repart") { J.px = S.x; J.py = S.y; }
    }
    E.length = 0;
  }
  let HUD_K = "";
  function maj(force) {
    const J = JEU, S = J.S; if (!S) return;
    const m = M.metres(S), k = m + "|" + S.vies + "|" + (S.gaz >> 4); if (k === HUD_K && !force) return; HUD_K = k;
    const E = J.hud && J.hud.o === J.o && J.hud.m.isConnected ? J.hud : (J.hud = { o: J.o, m: J.o.querySelector(".grp-m"), v: J.o.querySelector(".grp-v"), p: J.o.querySelector(".grp-gaz"), i: J.o.querySelector(".grp-jauge i") });   // (cherchés une fois)
    const tm = "🪝 " + mille(m) + " m", tv = "❤️".repeat(Math.max(0, S.vies)) + "🤍".repeat(Math.max(0, VIES - Math.max(0, S.vies))), bas = S.gaz < M.TIR * 2;
    if (force || E.tm !== tm) E.m.textContent = E.tm = tm;   // (le texte ne change que s'il a changé : moins de mise en page)
    if (force || E.tv !== tv) E.v.textContent = E.tv = tv;
    if (force || E.bas !== bas) E.p.classList.toggle("bas", E.bas = bas);
    E.i.style.transform = "scaleX(" + (S.gaz / M.GAZ_MAX).toFixed(3) + ")";
  }
  function finir() {
    const J = JEU, S = J.S; J.etat = "fin"; J.file = [];
    const n = M.metres(S), ancien = +lire(CLE_RECORD) || 0, apercu = !!window.__GRP_SANS_ENVOI, record = n > ancien; if (record && !J.test && !apercu) ecrire(CLE_RECORD, String(n));
    message('<span class="grp-k">' + (S.fin ? "💥 Plus de vies" : "🏁 Course arrêtée") + '</span><b class="grp-n">🪝 ' + mille(n) + ' m</b><span>⏱ ' + duree(S.t * PAS) + " · 🎯 " + pluriel(S.tirs, "anneau") + " · ✨ " + S.parfaits + " pile au bon moment" + (S.bonbonnes ? " · ⛽ " + pluriel(S.bonbonnes, "bonbonne") : "") + "</span>" +
      (S.e ? "<span>🔥 Parcours durci : palier " + S.e + "</span>" : "") +
      "<span>" + (record ? (ancien ? "🏆 Nouveau record ! (avant : " + mille(ancien) + " m)" : "🏁 Ta première course") : "Record du mois : " + mille(ancien) + " m") + "</span>" +
      (apercu || J.test || typeof htmlProchainMJ !== "function" ? "" : htmlProchainMJ("grappin", n, ancien)) +   // 🎯 prochain palier (Théo, 12/12/2026 ; js/9-minijeux.js)
      '<small class="grp-env">' + (apercu ? "Aperçu : cette course n'est envoyée nulle part." : "⏳ Envoi de ta course…") + "</small>" +
      '<span class="grp-bts"><button type="button" class="grp-rejouer">↻ Rejouer</button><button type="button" class="grp-fermer">Fermer</button></span>' +
      (typeof sigLien === "function" && !apercu ? sigLien("grand · grappin", "🪝 Le grappin (grand jeu)") : ""), 999, true);   // 🐞 10/12 (Théo) : « Un souci ? », discret, sous le résultat (js/signaler.js), jamais en aperçu admin
    J.msgFile = [];
    J.o.querySelector(".grp-rejouer").addEventListener("click", () => { message("", 0); demarrer(); });
    J.o.querySelector(".grp-fermer").addEventListener("click", () => fermerGrappin());
    if (!J.test) envoyer(S, codeGestes(J));
  }
  async function envoyer(S, gestes) {
    const J = JEU; if (J) J.envoye = true;
    if (window.__GRP_SANS_ENVOI || S.t < 60) return;   // aperçu admin : la course ne part jamais au serveur
    const el = () => JEU && JEU.S === S ? document.querySelector(".grp-msg.fin .grp-env") : null;
    const dire = txt => { const e0 = el(); if (e0) e0.textContent = txt; else if (JEU && JEU.etat === "jeu") { message("Course précédente : " + esc2(txt), 3.5); JEU.msgImp = true; } else { try { if (typeof toast === "function") toast("Course précédente : " + txt); } catch (x) { /* hors appli */ } } };
    const d = S.depart ? await S.depart : null;
    if (!d || !d.ok) { dire("⚠️ " + (d && d.message ? d.message + " Elle ne compte pas." : "Le départ de cette course n'a pas été noté (pas de réseau) : elle ne compte pas. Rejoue avec du réseau.")); return; }
    let r = null;
    try { r = typeof posterAdmin === "function" ? await posterAdmin({ action: "grappin", op: "partie", metres: M.metres(S), mois: S.mois || MOIS_K, jeton: d.jeton, gestes, app: typeof appareilJeu === "function" ? appareilJeu() : "" }, 25000) : null; } catch (e) { r = null; }
    if (r && r.ok) {
      dire("✅ " + (r.message || "Course enregistrée.") + (typeof r.total === "number" && Array.isArray(r.paliers) ? " · le Mur : " + mille(r.total) + " / " + mille(r.paliers[r.paliers.length - 1]) + " m" : "") + (r.manque ? " · " + r.manque : "") + (r.mesEssais > 0 ? " · ✋ " + (typeof texteEssais === "function" ? texteEssais(r.mesEssais) : r.mesEssais + " essais") + " ce mois-ci" : ""));
      try { if (typeof chargerMJ === "function") chargerMJ(true); } catch (x) { /* plus tard */ } }
    else dire("⚠️ " + (r && r.erreur === "reseau" ? "Pas de réseau : cette course n'est pas partie. Rejoue quand le réseau revient." : (r && r.message) || "Le serveur n'a pas reçu cette course : rejoue."));
  }

  /* ---------- le dessin d'une image ---------- */
  /** tout ce qui se dessine une fois (pendant l'écran d'accueil : une petite image par image, jamais tout d'un coup) */
  const A_PREPARER = [["ciel", ciel], ["soleil", soleil], ["loin", J => loin(J, J.palier)], ["ville", ville], ["pave", pave], ["halo", haloImg], ["a0", J => anneauImg(J, 0)], ["a1", J => anneauImg(J, 1)], ["a2", J => anneauImg(J, 2)], ["bonb", bonbonneImg]]
    .concat([0, 1, 2, 3].map(s => ["t" + s, J => titan(J, s)]), [0, 1, 2, 3, 4, 5, 6].map(p => ["c" + p, J => coursier(J, p)]));
  function prechauffer(J) { for (const [cle, f] of A_PREPARER) if (!J.couches[cle]) { J.couches[cle] = f(J); return; } }
  const img = (J, cle) => { let c = J.couches[cle]; if (!c) { const a = A_PREPARER.find(x => x[0] === cle); c = J.couches[cle] = a[1](J); } return c; };
  /** la toile d'une maison (ou du grand Mur) : faite quand elle approche, oubliée quand elle est loin derrière */
  function toileToit(J, T) { let c = J.maisons[T.id]; if (!c) c = J.maisons[T.id] = T.k === 2 ? grandMur(J, T) : maison(J, T); return c; }
  const FANIONS = ["#C8402E", "#2E6AA8", "#E8B23A"], VQ = { x: 0 };   // (réutilisés à chaque image : rien de neuf à ramasser)
  function dessiner(J, ts, dt) {
    const g = J.g, S = J.S || J.S0, dpr = J.dpr, s = J.s, W = J.W, H = J.H;
    // la caméra : le coursier à HX de l'écran ; elle monte avec lui quand il grimpe (le Mur), sinon la rue reste en bas de l'écran
    const fr = J.etat === "jeu" && !J.pause ? clamp(J.acc / PAS, 0, 1) : 1, hx = (J.px + (S.x - J.px) * fr) / FX, hy = (J.py + (S.y - J.py) * fr) / FX;
    const vh = H / s, haut = Y_BAS - vh, yVoulu = Math.min(0, hy - haut - H * .5 / s);
    J.camX = hx; J.camY += J.etat === "jeu" ? clamp(yVoulu - J.camY, -dt * 900, dt * 900) : yVoulu - J.camY;
    const cy = J.camY, sh = J.secousse > 0 && !J.reduit ? J.secousse * 5 : 0;
    const X0 = hx - W * HX / s, X1 = hx + W * (1 - HX) / s, Y0 = haut + cy;   // ce que l'on voit du monde
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    { const yC = Math.max(1, Math.min(H, Math.ceil(((50 + cy * .7) - Y0 + 300) * s)));   // le ciel seulement là où le Mur au loin ne le cache pas (plus bas, tout est opaque : moins à peindre)
      g.drawImage(img(J, "ciel"), 0, 0, 8, 400 * yC / H, 0, 0, W, yC); }
    g.drawImage(img(J, "soleil"), W * .62 - 80 * s, H * .30 - 80 * s - cy * s * .05, 160 * s, 160 * s);
    // au loin (lent), puis la ville (moins lent) : en pixels d'écran, posés sur l'horizon du monde
    const toEcrY = y => (y - Y0) * s;
    { const I = window.incursionDe && incursionDe(202711); if (I) I.dessiner(g, J, toEcrY(50 + cy * .7), ts); }   // 🌀 la 4e semaine : la tour noire et son œil, au-delà du Mur (décor seulement)
    { const L = img(J, "loin"), lw = 1200 * s, off = -((hx * .12) % 1200) * s, y = toEcrY(50 + cy * .7); for (let x = off; x < W; x += lw) g.drawImage(L, x, y, lw, 400 * s);
      if (y + 399 * s < H) { g.fillStyle = "#BA9983"; g.fillRect(0, y + 399 * s, W, H); } }   // (quand on grimpe, le pied du Mur continue jusqu'en bas)
    { const V = img(J, "ville"), vw = 900 * s, off = -((hx * .35) % 900) * s, y = toEcrY(380 + cy * .4); for (let x = off; x < W; x += vw) g.drawImage(V, x, y, vw, 240 * s);
      if (y + 239 * s < H) { g.fillStyle = "#7E5C56"; g.fillRect(0, y + 239 * s, W, H); } }
    // les cendres qui tombent (jamais avec « animations réduites »)
    if (!J.reduit) { g.fillStyle = "rgba(255,214,180,.55)"; g.beginPath(); for (const c of J.cendres) { c.y += dt * .035 * c.v; c.x -= dt * .02 * c.v; if (c.y > 1) { c.y = 0; c.x = Math.random(); } if (c.x < 0) c.x += 1; g.rect(c.x * W, c.y * H, c.r * s, c.r * s); } g.fill(); }   // (un seul tracé pour toutes)
    // le monde
    g.setTransform(dpr * s, 0, 0, dpr * s, dpr * (W * HX - hx * s + (sh ? (Math.random() - .5) * sh : 0)), dpr * (-Y0 * s + (sh ? (Math.random() - .5) * sh : 0)));
    const P = M.P;
    // l'échafaudage du Mur et le Mur lui-même
    if (!(J.iMur >= 0)) J.iMur = P.mur ? P.toits.findIndex(T => T.k === 2) : -1;   // (cherché une fois : le Mur ne bouge plus)
    const Mur = J.iMur >= 0 ? P.toits[J.iMur] : null;
    if (Mur && Mur.x0 / FX > X0 - 900 && Mur.x0 / FX - 760 < X1) { const e0 = Mur.x0 / FX - 740; let E = J.couches.echa; if (!E) E = J.couches.echa = echafaudage(J, 720, -260); g.drawImage(E, e0, -260, 720, Y_SOL + 20 + 260); }
    // les mâts des anneaux (derrière les Titans), avec leur fanion (il montre le vent)
    const ia = M.depuis(P.acc, (X0 - 40) * FX, "x");
    g.lineCap = "butt";
    // (dessinés ensemble : tous les poteaux, puis tous les filets, puis les fanions couleur par couleur ; moins d'appels par image)
    const mats = J.mats || (J.mats = []); mats.length = 0;
    for (let i = ia; i < P.acc.length && P.acc[i].x / FX < X1 + 40; i++) { const A = P.acc[i], ax = A.x / FX; if (Mur && ax > Mur.x0 / FX - 760 && ax < Mur.x0 / FX - 20) continue;   // (ceux du Mur sont sur l'échafaudage)
      mats.push(A); }
    if (mats.length) {
      const casse = A => S.casses[A.id] !== undefined && S.casses[A.id] >= 0, base = A => { const ax = A.x / FX; return Mur && ax >= Mur.x0 / FX - 20 && ax <= Mur.x1 / FX ? Mur.y / FX : Y_SOL; };
      g.fillStyle = "#4A3020"; g.beginPath(); for (const A of mats) { const ay = A.y / FX; g.rect(A.x / FX - 2.5, ay + (casse(A) ? 30 : 8), 5, base(A) - ay); } g.fill();
      g.fillStyle = "#7A5636"; g.beginPath(); for (const A of mats) { const ay = A.y / FX; g.rect(A.x / FX - 1, ay + (casse(A) ? 30 : 8), 1.5, base(A) - ay); } g.fill();
      for (let c = 0; c < 3; c++) { let n = 0; g.beginPath();
        for (const A of mats) { if (A.id % 3 !== c || casse(A)) continue; const ax = A.x / FX, ay = A.y / FX;
          VQ.x = A.x; const v = M.vent(VQ) || 0, dir = v ? Math.sign(v) : -1, fl = J.reduit ? 0 : Math.sin(ts * (v ? 14 : 5) + A.id) * (v ? 3 : 2);
          g.moveTo(ax, ay + 12); g.lineTo(ax + dir * (v ? 20 : 14), ay + 16 + fl); g.lineTo(ax, ay + 21); g.closePath(); n++; }
        if (n) { g.fillStyle = FANIONS[c]; g.fill(); } } }
    // les Titans (dans les rues) : leurs yeux suivent le coursier
    for (let i = M.depuis(P.titans, (X0 - 60) * FX, "x"); i < P.titans.length && P.titans[i].x / FX < X1 + 60; i++) { const T = P.titans[i], tx = T.x / FX, th = T.haut / FX, w = T.w / FX, k = w / TW;
      g.drawImage(img(J, "t" + T.s), tx - (TW + 4) * k, th, (2 * TW + 8) * k, TH * k);
      const r = TR * k, dx = hx - tx, dy = hy - 14 - (th + r), d = Math.hypot(dx, dy) || 1;
      g.fillStyle = "#2B1A12"; g.beginPath(); for (const e of TIT[T.s].yeux) { const pr = Math.max(1.6, e[2] * .38) * k, m = (e[2] * k - pr) * .75, ex = tx + e[0] * k + dx / d * m, ey = th + r + e[1] * k + dy / d * m; g.moveTo(ex + pr, ey); g.arc(ex, ey, pr, 0, 6.2832); } g.fill(); }
    // les toits (maisons) et le Mur
    for (let i = Math.max(0, M.depuis(P.toits, (X0 - 600) * FX, "x0") - 1); i < P.toits.length && P.toits[i].x0 / FX < X1 + 20; i++) { const T = P.toits[i]; if (T.x1 / FX < X0 - 10) continue;
      const c = toileToit(J, T), w = (T.x1 - T.x0) / FX, y = T.y / FX; if (T.k === 2) g.drawImage(c, T.x0 / FX, y - 70, w, Y_SOL + 20 - y + 70); else g.drawImage(c, T.x0 / FX, y, w, Y_SOL + 20 - y); }
    for (const id in J.maisons) { const T = P.toits[id]; if (T && T.x1 / FX < X0 - 800) delete J.maisons[id]; }
    // la rue (pavés), devant tout le bas
    { const Pv = img(J, "pave"), x0 = Math.floor(X0 / 128) * 128; for (let x = x0; x < X1 + 2; x += 128) g.drawImage(Pv, x, Y_SOL, 128, 120); }
    // le vent : des traits qui filent (de face : vers la gauche)
    const vv = M.vent(S); J.ventV += clamp((vv ? 1 : 0) - J.ventV, -dt * 2, dt * 2);
    if (J.ventV > .02 && !J.reduit) { const dir = vv ? Math.sign(vv) : (J.ventD || -1); J.ventD = dir; g.strokeStyle = "rgba(255,246,230," + (.5 * J.ventV).toFixed(2) + ")"; g.lineWidth = 1.6; g.beginPath();
      for (let k = 0; k < 14; k++) { const yy = Y0 + 60 + ((k * 97) % Math.max(60, vh - 120)), sp = 260 + (k % 4) * 90, xx = X0 + ((((dir > 0 ? 1 : -1) * ts * sp + k * 173) % (X1 - X0 + 200)) + (X1 - X0 + 200)) % (X1 - X0 + 200) - 100; g.moveTo(xx, yy); g.lineTo(xx - dir * (30 + (k % 3) * 14), yy); } g.stroke(); }
    // les anneaux (celui qui brille = là où file le grappin), les bonbonnes, les anneaux cassés qui tombent
    // (l'anneau brille quand une touche y mène : pendant le balancement, seulement au bon moment ✨ ; rien ne brille tant que le grappin est enrayé)
    const enr = S.t < S.enraye, bonM = S.bal && M.bonMoment(S.ph >> 4 & 63), ci = J.etat === "jeu" && !S.fin && !enr && (!S.bal || bonM) && !(S.acc >= 0 && !S.bal) ? M.cible(S) : -1;
    for (let i = ia; i < P.acc.length && P.acc[i].x / FX < X1 + 40; i++) { const A = P.acc[i], ax = A.x / FX, ay = A.y / FX;
      if (S.casses[A.id] !== undefined && S.casses[A.id] >= 0) { const t = J.chutes[A.id]; if (t === undefined || t > 1.2) continue; J.chutes[A.id] = t + dt; g.globalAlpha = Math.max(0, 1 - t); g.drawImage(img(J, "a1"), ax - 12, ay - 12 + t * t * 400, 24, 24); g.globalAlpha = 1; continue; }
      if (A.id === ci) { const p = J.reduit ? 1 : .85 + .15 * Math.sin(ts * 9); g.globalAlpha = p; g.drawImage(img(J, "halo"), ax - 26, ay - 26, 52, 52); g.globalAlpha = 1; g.drawImage(img(J, "a2"), ax - 14, ay - 14, 28, 28); }
      else g.drawImage(img(J, M.rouille(S, A) ? "a1" : "a0"), ax - 12, ay - 12, 24, 24); }
    for (let i = M.depuis(P.bonb, (X0 - 30) * FX, "x"); i < P.bonb.length && P.bonb[i].x / FX < X1 + 30; i++) { const B = P.bonb[i]; if (S.pris[B.id]) continue; const b = J.reduit ? 0 : Math.sin(ts * 3 + B.id) * 1.5;
      g.drawImage(img(J, "bonb"), B.x / FX - 10 + b, B.y / FX - 20, 20, 30); }
    // le câble : de la main du coursier à son anneau (il file en 0,1 s quand on vient de toucher)
    if (S.acc >= 0 && !S.fin) { const A = P.acc[S.acc], ax = A.x / FX, ay = A.y / FX, mx = hx + 8, my = hy - 31, u = J.tirT > 0 && !J.reduit ? 1 - J.tirT / .1 : 1;
      g.strokeStyle = "#2A2228"; g.lineWidth = 2.6; g.beginPath(); g.moveTo(mx, my); g.lineTo(mx + (ax - mx) * u, my + (ay - my) * u); g.stroke();
      g.strokeStyle = "#E8DCC0"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(mx, my); g.lineTo(mx + (ax - mx) * u, my + (ay - my) * u); g.stroke(); }
    // une touche dans le vide : le câble part vers l'avant et revient, sans rien attraper
    if (J.rateT > 0 && S.acc < 0 && !S.fin) { const u = Math.sin(Math.PI * (1 - J.rateT / .24)), mx = hx + 8, my = hy - 31;
      g.strokeStyle = "rgba(232,220,192,.85)"; g.lineWidth = 1.4; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(mx, my); g.lineTo(mx + 80 * u, my - 70 * u); g.stroke(); g.setLineDash([]);
      rond(g, mx + 80 * u, my - 70 * u, 3, "#B8B0A8"); }
    // le coursier (il clignote après une chute) : il court, il est tiré par le câble (penché vers l'anneau), il vole
    if (!(S.inv > 0 && Math.floor(S.inv / 5) % 2) || J.reduit) {
      let pose = S.inv > 40 ? P_AIE : S.acc >= 0 ? P_TIRE : S.sol ? (S.fin ? 0 : Math.floor(S.x / (FX * 22)) % 4) : P_VOL, ang = 0;
      if (pose === P_TIRE) { const A = P.acc[S.acc]; ang = S.bal ? clamp(Math.atan2(A.x / FX - hx, hy - A.y / FX), -1.2, 1.2) : clamp(Math.atan2(A.y / FX - hy, A.x / FX - hx) * .45, -.7, .5); } else if (pose === P_VOL) ang = clamp(S.vy / 400, -.3, .4);
      if (bonM && !S.fin) { g.globalAlpha = J.reduit ? .9 : .75 + .25 * Math.sin(ts * 14); g.drawImage(img(J, "halo"), hx - 30, hy - 56, 60, 60); g.globalAlpha = 1; }   // ✨ c'est le moment de lâcher
      g.save(); g.translate(hx, hy); if (ang) g.rotate(ang); g.drawImage(img(J, "c" + pose), -22, -48, 48, 52); g.restore();
      if (enr && J.etat === "jeu" && !S.fin) { g.font = "900 18px system-ui,sans-serif"; g.textAlign = "center"; g.lineJoin = "round"; g.lineWidth = 4; g.strokeStyle = "rgba(20,14,24,.85)"; g.strokeText("🔧", hx + 22, hy - 58); g.fillStyle = "#FF8A7A"; g.fillText("🔧", hx + 22, hy - 58); } }   // le grappin enrayé
    // les éclats
    for (const q of J.parts) { if (q.v <= 0) continue; g.globalAlpha = Math.min(1, q.v * 2); g.fillStyle = q.c; g.fillRect(q.x - q.r, q.y - q.r, 2 * q.r, 2 * q.r); }
    g.globalAlpha = 1;
    // le record du mois : un fanion d'or planté à sa distance
    if (J.record > 0) { const xr = J.record * M.METRE / FX; if (xr > X0 && xr < X1) { const T = M.toitSous({ x: xr * FX }); const yb = T ? T.y / FX : Y_SOL;
      g.fillStyle = "#3A2418"; g.fillRect(xr - 1.5, yb - 54, 3, 54); g.fillStyle = "#FFD86A"; g.beginPath(); g.moveTo(xr + 1.5, yb - 54); g.lineTo(xr + 26, yb - 47); g.lineTo(xr + 1.5, yb - 40); g.fill();
      g.font = "800 12px system-ui,sans-serif"; g.textAlign = "left"; g.lineJoin = "round"; g.lineWidth = 3; g.strokeStyle = "rgba(20,14,24,.85)"; g.strokeText("🏆 ton record", xr + 4, yb - 60); g.fillStyle = "#FFD86A"; g.fillText("🏆 ton record", xr + 4, yb - 60); } }
    // les textes qui montent
    g.textAlign = "center"; g.lineJoin = "round";
    for (let q = J.flots.length - 1; q >= 0; q--) { const fl = J.flots[q]; fl.v += dt; const u = fl.v / 1.1; if (u >= 1) { J.flots.splice(q, 1); continue; }
      g.globalAlpha = 1 - u * u; g.font = "900 " + (fl.gros ? 22 : 17) + "px system-ui,sans-serif"; g.lineWidth = 4; g.strokeStyle = "rgba(20,14,24,.85)"; g.strokeText(fl.txt, fl.x, fl.y - u * 40); g.fillStyle = fl.c; g.fillText(fl.txt, fl.x, fl.y - u * 40); }
    g.globalAlpha = 1;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (J.flash > 0) { g.fillStyle = "rgba(255,60,60," + (Math.max(0, J.flash) * .22).toFixed(3) + ")"; g.fillRect(0, 0, W, H); }
    // la toile de la maison suivante se prépare en avance (une par image au plus)
    if (J.etat === "jeu") for (let i = M.depuis(P.toits, X1 * FX, "x0"); i < P.toits.length && P.toits[i].x0 / FX < X1 + 700; i++) if (!J.maisons[P.toits[i].id]) { toileToit(J, P.toits[i]); break; }
  }
  function styleGRP() {
    if (document.getElementById("grp-style")) return;
    const s = document.createElement("style"); s.id = "grp-style";
    s.textContent = ".grp-ov{position:fixed;inset:0;z-index:9000;background:#1F2540;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden;color:#FFF6EA;font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
      ".grp-cv{position:absolute;inset:0;width:100%;height:100%;display:block}.grp-ov.en-pause .grp-cv{visibility:hidden}.grp-rep{margin-top:8px;padding:10px 16px;border-radius:12px;border:0;background:#FFC857;color:#2A1A05;font:800 15px system-ui,sans-serif}" +
      ".grp-hud{position:absolute;top:calc(env(safe-area-inset-top,0px) + 8px);left:10px;right:10px;display:flex;align-items:center;gap:6px;pointer-events:none;font:800 14px/1 system-ui,sans-serif;z-index:3}" +
      ".grp-hud>span{background:rgba(26,20,34,.9);border:1px solid #5A4A5E;color:#FFF6EA;padding:7px 9px;border-radius:999px;font-variant-numeric:tabular-nums;white-space:nowrap}.grp-m{color:#FFD86A!important}.grp-v{margin-left:auto}" +
      ".grp-gaz{display:flex;align-items:center;gap:5px}.grp-gaz.off{display:none}.grp-gaz b{font-weight:400}.grp-jauge{width:52px;height:9px;border-radius:5px;background:rgba(255,255,255,.2);position:relative;overflow:hidden}" +
      ".grp-jauge i{position:absolute;inset:0;background:#7FD3F2;transform-origin:left;transform:scaleX(1)}.grp-gaz.bas{border-color:#FF8A6A!important}.grp-gaz.bas .grp-jauge i{background:#FF5A4A}" +
      ".grp-x{pointer-events:auto;width:38px;height:38px;flex:none;border-radius:50%;border:1px solid #5A4A5E;background:rgba(26,20,34,.92);color:#FFF6EA;font-size:15px}" +
      ".grp-msg{position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 58px);transform:translate(-50%,0) scale(.94);opacity:0;transition:opacity .18s,transform .18s;pointer-events:none;z-index:4;text-align:center;width:max-content;max-width:min(94vw,380px);" +
      "font:700 15px/1.3 system-ui,sans-serif;color:#FFF6EA;background:rgba(30,22,36,.95);border:1px solid #8A5A4A;border-radius:14px;padding:8px 12px}" +
      ".grp-msg.on{opacity:1;transform:translate(-50%,0) scale(1)}.grp-msg:not(.on){visibility:hidden}" +
      ".grp-msg.fin{top:50%!important;transform:translate(-50%,-50%)!important;pointer-events:auto;padding:18px 16px;max-height:calc(100% - 80px);overflow-y:auto;width:min(92vw,380px)}.grp-msg.fin>span{display:flex;flex-direction:column;gap:7px;align-items:center}" +
      ".grp-msg small{display:block;font:600 13px/1.35 system-ui,sans-serif;color:#F2E2D2}" +
      ".grp-k{font:700 12px system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#FF9A7A}.grp-n{font:800 46px/1 system-ui,sans-serif;color:#FFD86A}" +
      ".grp-bts{display:flex!important;flex-direction:row!important;gap:10px;margin-top:6px}.grp-bts button,.grp-go{min-width:110px;min-height:44px;padding:12px 16px;border-radius:12px;border:1px solid #8A5A4A;background:#2E2234;color:#FFF6EA;font:800 15px system-ui,sans-serif}" +
      ".grp-bts .grp-rejouer,.grp-go{background:#FFC857;border-color:#C9902A;color:#2A1A05}" +
      ".grp-intro{position:absolute;inset:0;z-index:5;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(20,16,30,.55)}.grp-intro.on{display:flex}" +
      ".grp-carte{display:flex;flex-direction:column;gap:10px;align-items:center;max-width:360px;max-height:100%;overflow-y:auto;background:rgba(32,24,38,.97);border:1px solid #8A5A4A;border-radius:16px;padding:20px 18px;text-align:center}" +
      ".grp-titre{font:800 26px/1.15 Georgia,'Times New Roman',serif;color:#FFB15A;letter-spacing:.02em}.grp-carte p{margin:0;color:#F2E2D2;font:500 14px/1.4 system-ui,sans-serif}" +
      ".grp-carte ul{margin:0;padding:0 0 0 18px;text-align:left;display:grid;gap:6px;font:500 13.5px/1.4 system-ui,sans-serif;color:#F2E2D2}" +
      ".grp-base{font:600 13.5px/1.4 system-ui,sans-serif!important;color:#FFF6EA!important}.grp-pal{font:700 13.5px/1.4 system-ui,sans-serif!important;color:#FFC857!important}.grp-plus{text-align:left;color:#F2E2D2;font:500 13px/1.4 system-ui,sans-serif;align-self:stretch}.grp-plus summary{cursor:pointer;font-weight:700;min-height:28px}" +
      ".grp-carte small{color:#E2D0C2;font:600 12.5px/1.35 system-ui,sans-serif}.grp-durci{font:800 14px/1.35 system-ui,sans-serif!important;color:#FF9A5A!important}" +
      ".grp-etages{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center;margin:2px 0}.grp-etages span{width:100%;color:#E2D0C2;font:700 12.5px/1.3 system-ui,sans-serif}" +
      ".grp-etages button{min-height:36px;padding:6px 10px;border-radius:10px;border:1px solid #8A5A4A;background:#2E2234;color:#FFF6EA;font:700 13px/1.2 system-ui,sans-serif}.grp-etages button.on{background:#FF9A5A;border-color:#C9602A;color:#2A1205}" +
      ".grp-geste{font:700 15px/1.4 system-ui,sans-serif!important;color:#FFD27A!important}" +
      ".grp-tourne{position:absolute;inset:0;z-index:8;display:none;align-items:center;justify-content:center;text-align:center;padding:20px;background:rgba(20,16,30,.96);font:800 20px/1.3 system-ui,sans-serif;color:#FFF6EA}" +
      "@media (orientation:landscape) and (pointer:coarse) and (max-height:560px){.grp-tourne{display:flex}}" +
      "@media (max-width:374px){.grp-hud{gap:4px;font-size:12.5px}.grp-hud>span{padding:6px 6px}.grp-jauge{width:38px}}body.grp-ouvert>*:not(.grp-ov){visibility:hidden;content-visibility:hidden}@media (prefers-reduced-motion:reduce){.grp-msg{transition:none}}";
    document.head.appendChild(s);
  }

  window.ouvrirGrappin = ouvrirGrappin; window.fermerGrappin = fermerGrappin;
  // accès de test : seulement sous un navigateur de test (navigator.webdriver) ; jamais chez un joueur
  if (!(typeof navigator !== "undefined" && navigator.webdriver)) return;
  window.__GRP = () => JEU;
  window.__GRP_MOTEUR = M;
  window.__GRP_SIM = (niv, graine, maxS, etage) => simuler(niv, graine, maxS, etage);
  window.__GRP_PILOTE = (niv, graine) => { if (JEU) { JEU.auto = niv ? pilote(niv, graine) : null; JEU.sansGarde = !!niv; } };
  window.__GRP_NIVEAUX = NIVEAUX;
  /** saute au temps « sec » (pilote « exact », course marquée « de test » : jamais envoyée) ; les bulles déjà passées ne reviennent pas */
  window.__GRP_ALLER = sec => { const J = JEU, S = J && J.S; if (!S) return; J.test = true; const p = pilote("exact", 3); while (S.t < sec * 60 && !S.fin) { const g = p(S); M.pas(S, g); S.ev.length = 0; } S.vies = VIES;
    J.msgFile = []; J.flots = []; for (const q of J.parts) q.v = 0; message("", 0); J.dernier = 0; J.acc = 0; J.px = S.x; J.py = S.y; J.camY = 0;
    J.vu = { titan: S.x > M.D_TITAN * FX, gaz: S.x > M.D_GAZ * FX, vent: S.x > M.D_VENT * FX + 4000 * FX, mur: S.x > M.D_MUR * FX, casse: S.x > M.D_CASSE * FX, vite: S.x > (M.D_VITE + 10000) * FX };
    if (J.vu.gaz) J.o.querySelector(".grp-gaz").classList.remove("off"); J.borne = (Math.floor(M.metres(S) / 100) + 1) * 100; J.recordPasse = M.metres(S) > J.record; maj(true); };
  window.__GRP_GEO = { HX, VUE_L, VUE_H, VUE_AV, VUE_AR, Y_SOL };
})();
