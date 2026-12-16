/* Versus · 🍬 la chaîne de la chocolaterie (grand jeu d'octobre 2027, Grand Prix de la Chocolaterie, 08/12/2026). Chargé à la demande (js/10-avent.js,
   chargerJeuChocolaterie) : pour tout le monde le mois où le serveur en fait le grand jeu, et pour l'administrateur dans l'aperçu des grands jeux
   (rien n'est envoyé : window.__CHO_SANS_ENVOI).
   Canvas 2D seulement : l'atelier d'une chocolaterie, une grande machine à bonbons, des tubes de verre et des boîtes ; tout est dessiné ici, par nous
   (aucun nom, aucun personnage ni aucun lieu tiré d'un film ou d'un livre).
   Un seul geste : TOUCHER UN AIGUILLAGE (il bascule à gauche ou à droite). Chaque bonbon doit tomber dans la boîte de sa couleur ; le chemin doré montre
   où ira le prochain bonbon, le hublot de la machine montre celui qui attend.
   La chaîne part doucement (le temps de tout régler) et la difficulté vient surtout des nouveautés, une à une (16/12/2026 : bien plus tôt) : la 3e boîte et un
   2e aiguillage (6,6 s), la 4e boîte et un 3e aiguillage (14 s), les commandes qui changent (une boîte pleine part, une autre couleur prend sa place, 18 s), le bloc
   de chocolat qui coince un aiguillage (un toucher par carreau pour le casser, 32 s), le bonbon doré (37 s), les bonbons emballés (41 s), les gros blocs (44 s),
   les vagues (60 s), les blocs partout (70 s) ; la chaîne accélère jusqu'à ce que même le meilleur se trompe de boîte.
   CHAQUE PARTIE EST DIFFÉRENTE : les bonbons sont tirés d'une graine donnée par le serveur au départ (le jeton) ; le moteur (sans dessin) est la copie EXACTE
   de celui du serveur (versus/Chocolaterie.js) : le serveur rejoue chaque partie à partir des seuls gestes et de cette graine (contrôlé par les tests).
   Fluidité : l'atelier, les tubes, les boîtes et les bonbons sont dessinés une fois puis recopiés (aucun flou ni ombre de canvas, aucun mélange de calques),
   définition qui baisse toute seule si l'appareil peine. Aucun texte de règle du serveur ici (il arrive par MJ.courant.contenu). Aucun montant, seulement des bonbons. */
(function () {
  "use strict";
/* 🍬 <<MOTEUR-CHOCOLATERIE · copie EXACTE dans js/29-chocolaterie.js (appli) et versus/Chocolaterie.js (serveur), contrôlée par les tests des deux côtés.
   Le jeu lui-même, sans aucun dessin : le téléphone joue avec, le serveur REJOUE la partie avec (mêmes gestes + même graine → mêmes bonbons, au bonbon près).
   Que des nombres ENTIERS (temps en pas de 1/60 s, distances en 1/16 de pixel du terrain) : aucun sinus, aucune horloge ; le hasard vient d'une GRAINE
   (le jeton de départ donné par le serveur), tirée par un générateur en entiers (mulberry32) : chaque partie est différente, le serveur la retrouve.
   Les premiers bonbons sont les mêmes pour tous (le temps que le jeton arrive) : le hasard ne sert qu'ensuite.
   La chaîne : les bonbons sortent de la machine (en haut), descendent dans un tube, et chaque AIGUILLAGE les envoie à gauche ou à droite, jusqu'aux boîtes.
   Aiguillages : 0 = celui du haut (gauche / droite), 1 = celui de gauche (en bas), 2 = celui de droite (en bas) ; les boîtes : 4 places (0 et 1 à gauche, 2 et 3 à droite).
   Rythme (retour de Théo, 09/12/2026 : « trop rapide au début, mieux vaut des blocs que de la vitesse ») : la chaîne part LENTEMENT et accélère doucement,
   la difficulté vient surtout des BLOCS DE CHOCOLAT qui tombent sur les aiguillages (un toucher par carreau pour les casser avant de pouvoir basculer). */
function vsChoMoteur_() {
  const PAS = 1 / 60, VIES = 3, FX = 16;
  /* les gestes : 0, 1, 2 = toucher l'aiguillage 0, 1 ou 2 (il bascule), 3 = fin de la partie (rien) */
  const G_HAUT = 0, G_GAUCHE = 1, G_DROITE = 2, G_FIN = 3;
  /* le tube : de la machine à l'aiguillage du haut (LA), puis à un aiguillage du bas (LB), puis à la boîte (LC) ; un bonbon emballé montre sa couleur en REVELE */
  const LA = 150 * FX, LB = 150 * FX, LC = 120 * FX, LAB = LA + LB, LT = LA + LB + LC, REVELE = 40 * FX;
  /* la vitesse (1/16 px par pas) monte de 1 tous les ACC pas, jusqu'à VMAX ; 16/12/2026 (Théo, réglage des durées : une partie durait trop longtemps) :
     retour à la vitesse d'origine (150 px/s au départ au lieu de 113, 495 px/s au plus au lieu de 390, accélération toutes les 2,5 s au lieu de 4 s) */
  const V0 = 40, VMAX = 132, ACC = 150;
  const BESOIN = 4, NCOUL = 5, DORE = 5;
  /* les nouveautés, une à la fois (en pas) : la menthe et l'aiguillage de droite (6,6 s), le citron et celui de gauche (14 s), les commandes qui changent (18 s),
     le premier bloc de chocolat sur un aiguillage (32 s), le bonbon doré (37 s), les bonbons emballés (41 s), les gros blocs à 2 carreaux (44 s), les vagues (60 s),
     les blocs partout (jusqu'à 2 à la fois, 2 ou 3 carreaux, 70 s) ; 16/12/2026 : bien plus tôt (avant : 12, 26, 38, 50, 62, 72, 84, 100 et 120 s) ;
     T_HASARD : les premiers bonbons sont les mêmes pour tous */
  const T_MENTHE = 396, T_CITRON = 858, T_COMMANDE = 1080, T_BLOC = 1920, T_DORE = 2220, T_EMBALLE = 2460, T_DUR = 2640, T_VAGUE = 3600, T_DEUX = 4200, T_HASARD = 900, T_AIDE = 720;
  /* le joueur « de référence » qui garantit qu'aucune situation n'est impossible : il voit un bonbon LAT pas après son arrivée dans la fenêtre de la machine
     (ou après qu'il est déballé) et fait un geste tous les P pas ; P baisse doucement avec le temps (au bout, même le meilleur ne suit plus) */
  const LAT = 15;
  const tr = x => Math.trunc(x);
  function semer(txt) { let h = 2166136261; const s = String(txt); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h | 0; }
  function tirer(S) { if (S.g === null) { S.g = semer('local'); S.sansGraine = 1; }
    let a = S.g = (S.g + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return (t ^ (t >>> 14)) >>> 0; }
  const alea = (S, n) => tirer(S) % n;
  /* l'ouverture, la même pour tous : les couleurs des premiers bonbons (0 fraise, 1 chocolat, 2 menthe, 3 citron, 4 myrtille) */
  const OUVERTURE = [0, 1, 1, 0, 1, 0, 1, 2, 0, 2, 1, 2];
  function nouvelle(o) {
    o = o || {};
    return { r: o.regles === 1 ? 1 : 2, t: 0, g: o.graine === undefined || o.graine === null ? null : semer(o.graine), sansGraine: 0, vies: VIES, fin: false, v: V0,
      sw: [0, 0, 0], act: [1, 0, 0], bx: [{ c: 0, n: 0, k: 0 }, null, { c: 1, n: 0, k: 0 }, null], bonbons: [], nid: 0, kOuv: 0,
      suiv: { c: 0, k: 0, t0: 0 }, prochain: 50, ref: { der: -999, s1: 0, s2: [0, 0], p1: -999, p2: [-999, -999], ga: [-999, -999, -999] },
      vague: 0, vagueF: 0, vagueD: T_VAGUE, blk: [0, 0, 0], blkT: [0, 0, 0], blocD: T_BLOC, dur1: 0, casses: 0,
      dor1: 0, emb1: 0, grace: 1, score: 0, ranges: 0, livrees: 0, dores: 0, erreurs: 0, ev: [] };
  }
  const vitesse = t => Math.min(VMAX, V0 + tr(t / ACC));
  /** 15/12/2026 (Théo : « corrige 2027 », règles 2) : après 3 minutes (T_VITE), la chaîne accélère davantage : la vitesse, l'écart entre deux bonbons
   *  et le rythme de gestes exigé suivent une horloge qui va 2,5 fois plus vite (vt) ; toujours faisable pour la référence ; le meilleur tombe vers
   *  5 min (avant ≈ 6 min) ; un bon joueur (≈ 2 min 30) ne voit presque rien changer. Règles 1 (l'ancienne appli, rejouée par le serveur) : sans cette horloge
   *  (16/12/2026 : le reste du rythme a changé pour les deux, aucune partie d'octobre 2027 n'existe encore). */
  const T_VITE = 10800, vt = (S, t) => S.r === 1 || t <= T_VITE ? t : T_VITE + tr((t - T_VITE) * 5 / 2);
  /** l'écart de base entre deux bonbons (en pas) : 2,5 s au début (le temps de tout régler), puis il se resserre : une ligne brisée (pas, écart) ;
   *  16/12/2026 : 40 % plus tôt (avant : [[0, 150], [1560, 126], [2400, 104], [3600, 88], [4800, 76], [7200, 64], [10800, 56], [18000, 48], [27000, 36], [36000, 8]]) */
  const ECART = [[0, 150], [936, 126], [1440, 104], [2160, 88], [2880, 76], [4320, 64], [6480, 56], [10800, 48], [16200, 36], [21600, 8]];
  const brisee = (L, t) => { for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i]; if (t < b[0]) return a[1] + tr((b[1] - a[1]) * (t - a[0]) / (b[0] - a[0])); } return L[L.length - 1][1]; };
  const ecart = t => { const r = rythme(t); return Math.max(r + Math.min(8, r), brisee(ECART, t)); };
  /** le rythme de gestes que la chaîne exige au plus (en pas entre deux gestes), de 0,8 s au début à 0,07 s très loin : une ligne brisée (pas, rythme) */
  const RYTHME = [[0, 48], [1260, 35], [2160, 29], [3960, 20], [10800, 11], [14400, 5], [17280, 1]];   // 16/12/2026 : 40 % plus tôt (avant : 2100, 3600, 6600, 18000, 24000, 28800)
  function rythme(t) { return brisee(RYTHME, t); }
  /** la place (0..3) de la boîte d'une couleur, ou −1 */
  function place(S, c) { for (let k = 0; k < 4; k++) if (S.bx[k] && S.bx[k].c === c) return k; return -1; }
  const coupe = (S, cote) => !!S.bx[2 * cote + 1];
  /** les bonbons d'une couleur encore en route (et celui qui attend dans la machine) */
  function enRoute(S, c) { let n = S.suiv && S.suiv.k !== 1 && S.suiv.c === c ? 1 : 0; for (const b of S.bonbons) if (!b.st && b.k !== 1 && b.c === c) n++; return n; }
  /** les nouveautés présentes au pas t (0 à 9, dans l'ordre où elles arrivent) */
  const phase = t => t >= T_DEUX ? 9 : t >= T_VAGUE ? 8 : t >= T_DUR ? 7 : t >= T_EMBALLE ? 6 : t >= T_DORE ? 5 : t >= T_BLOC ? 4 : t >= T_COMMANDE ? 3 : t >= T_CITRON ? 2 : t >= T_MENTHE ? 1 : 0;
  /** le pas où un bonbon parti au pas te passe la distance d (vitesse prise un peu plus haute : on se trompe toujours du côté prudent) */
  const passe = (te, d, v) => te + tr((d + v - 1) / v);
  /** choisir le bonbon suivant (il attend dans la fenêtre de la machine) et l'heure de son départ : le joueur de référence doit toujours pouvoir le ranger */
  function choisir(S) {
    const t = S.t;
    let c = 0, k = 0;
    if (S.kOuv < OUVERTURE.length) { c = OUVERTURE[S.kOuv++]; if (place(S, c) < 0) c = 0; }
    else {
      const ok = [];
      for (let q = 0; q < 4; q++) { const b = S.bx[q]; if (!b) continue; if (t < T_COMMANDE || BESOIN - b.n - enRoute(S, b.c) > 0) ok.push(b.c); }
      if (t >= T_DORE && (!S.dor1 || alea(S, 100) < 7)) { k = 1; S.dor1 = 1; }   // (le premier doré arrive tout de suite, pour le présenter)
      else if (!ok.length) k = 1;
      else { c = ok[alea(S, ok.length)]; if (t >= T_EMBALLE && (!S.emb1 || alea(S, 100) < Math.min(40, 22 + tr((t - T_EMBALLE) / 600)))) { k = 2; S.emb1 = 1; } }
      ok.length = 0;
    }
    return { c: c, k: k, t0: t };
  }
  /** l'heure de départ du bonbon B (déjà choisi), après le précédent (parti au pas t) : assez d'écart, et un plan de gestes possible pour la référence */
  function depart(S, B, t) {
    const R = S.ref;
    let te = t + Math.max(4, tr(ecart(vt(S, t)) * (S.vague ? 75 : 100) / 100));
    if (B.k === 1) return te;   // le doré va dans n'importe quelle boîte : aucun geste à prévoir
    const q = place(S, B.c), cote = q >> 1, sous = q & 1, deux = q >= 0 && coupe(S, cote);
    if (q < 0) return te;
    const P = rythme(vt(S, t));
    const te0 = te;
    for (let essai = 0; essai < 400; essai++, te++) {
      if (B.k === 2 && essai === 90) { B.k = 0; te = te0; }   // trop rapide pour un bonbon emballé : il sort déballé
      const v = vitesse(vt(S, te + 240)), vl = vitesse(vt(S, te)), vu = B.k === 2 ? passe(te, REVELE, vl) : B.t0;
      // quand une nouvelle boîte s'installe, aucun bonbon ne doit être plus bas que l'aiguillage du haut
      const p1 = passe(te, LA, v), fin = passe(te, LT, vl) + 4;
      if ((p1 < T_MENTHE && fin >= T_MENTHE) || (p1 < T_CITRON && fin >= T_CITRON)) continue;
      let der = R.der, okk = true, g0 = -1, g2 = -1;
      if (cote !== R.s1) { const g = Math.max(der + P, vu + LAT, R.p1 + 1); if (g > p1 - 2) { okk = false; } else der = g0 = g; }
      if (okk && deux && sous !== R.s2[cote]) { const p2 = passe(te, LAB, v), g = Math.max(der + P, vu + LAT, R.p2[cote] + 1); if (g > p2 - 2) okk = false; else der = g2 = g; }
      if (!okk) continue;
      if (g0 >= 0) R.ga[0] = g0; if (g2 >= 0) R.ga[1 + cote] = g2;
      R.der = der; R.s1 = cote; R.p1 = passe(te, LA, vl) + 1; if (deux) { R.s2[cote] = sous; R.p2[cote] = passe(te, LAB, vl) + 1; }
      return te;
    }
    return te;
  }
  /** les nouvelles boîtes, les blocs de chocolat et les vagues */
  function chaine(S) {
    const t = S.t, R = S.ref;
    if (t === T_MENTHE) { S.bx[3] = { c: 2, n: 0, k: 0 }; S.act[2] = 1; S.sw[2] = 0; S.ev.push('boite:3'); }
    if (t === T_CITRON) { S.bx[1] = { c: 3, n: 0, k: 0 }; S.act[1] = 1; S.sw[1] = 0; S.ev.push('boite:1'); }
    /* un bloc de chocolat tombe sur un aiguillage (jamais sur un aiguillage que la référence doit encore basculer : son plan reste possible ;
       elle casse le bloc juste après ses gestes déjà prévus, un geste par carreau, et ne prévoit les suivants qu'après) ;
       un seul à la fois, puis deux (qui tombent ensemble) à partir de T_DEUX ; 1 carreau, puis 2 (le premier gros bloc en a 2), puis 2 ou 3 */
    if (t >= S.blocD) {
      let n = 0; const L = [];
      for (let a = 0; a < 3; a++) { if (S.blk[a]) n++; else if (S.act[a] && R.ga[a] < t) L.push(a); }
      // à partir de T_DEUX, deux blocs tombent ensemble (la première fois toujours, ensuite une fois sur deux)
      let nb = Math.min(L.length, (t >= T_DEUX ? 2 : 1) - n); if (nb > 1 && S.deux1 && alea(S, 2)) nb = 1;
      for (let j = 0; j < nb; j++) {
        const i = alea(S, L.length), a = L[i], h = t < T_DUR ? 1 : !S.dur1 ? 2 : t < T_DEUX ? 1 + alea(S, 2) : 2 + alea(S, 2);
        L.splice(i, 1); S.blk[a] = h; S.blkT[a] = t; if (h > 1) S.dur1 = 1; if (j) S.deux1 = 1;
        let x = Math.max(R.der, t + LAT - rythme(vt(S, t))); for (let k = 0; k < h; k++) x += rythme(vt(S, t)); R.der = R.ga[a] = x; S.ev.push('bloc:' + a + ':' + h);
        S.blocD = t + (t < T_DUR ? 600 + alea(S, 300) : t < T_DEUX ? 480 + alea(S, 300) : 360 + alea(S, 300));
      }
      L.length = 0;
    }
    if (t >= T_VAGUE) {
      if (!S.vague && t >= S.vagueD) { S.vague = 1; S.vagueF = t + 300 + alea(S, 120); S.ev.push('vague'); }
      else if (S.vague && t >= S.vagueF) { S.vague = 0; S.vagueD = t + 1200 + alea(S, 480); S.ev.push('calme'); }
    }
  }
  function livrer(S, b) {
    if (b.k === 1) { S.score += DORE; S.dores++; S.ev.push('dore:' + b.id + ':' + b.q); return; }
    const B = S.bx[b.q];
    if ((!B || B.c !== b.c) && S.grace && S.t < T_AIDE) { S.grace = 0; S.ev.push('oups:' + b.id + ':' + b.q); return; }   // la toute première erreur est offerte (on apprend ; dans les 12 premières secondes, T_AIDE)
    if (!B || B.c !== b.c) { S.vies--; S.erreurs++; S.ev.push('erreur:' + b.id + ':' + b.q); if (S.vies <= 0) { S.fin = true; S.ev.push('fin'); } return; }
    B.n++; S.score++; S.ranges++; S.ev.push('range:' + b.id + ':' + b.q);
    if (B.n >= BESOIN) {
      S.livrees++;
      let c = B.c;
      if (S.t >= T_COMMANDE && !enRoute(S, c)) { for (let x = 0; x < NCOUL; x++) if (place(S, x) < 0) { c = x; break; } }   // (un bonbon de l'ancienne couleur encore en route : la commande reste la même)
      S.bx[b.q] = { c: c, n: 0, k: B.k + 1 }; S.ev.push('livree:' + b.q + ':' + (c !== B.c ? 1 : 0));
    }
  }
  function geste(S, g) {
    if (g < 0 || g > 2) return;
    if (!S.act[g]) { S.ev.push('rien'); return; }
    if (S.blk[g]) { S.blk[g]--; S.casses++; S.ev.push('casse:' + g + ':' + S.blk[g]); if (!S.blk[g] && S.blocD < S.t + 120) S.blocD = S.t + 120; return; }   // un carreau du bloc saute (l'aiguillage ne bouge pas)
    S.sw[g] = 1 - S.sw[g]; S.ev.push('aiguille:' + g);
  }
  /** un pas de temps (1/60 s) ; g = le geste de ce pas (−1 : aucun) */
  function pas(S, g) {
    if (S.fin) return;
    S.t++; S.v = vitesse(vt(S, S.t));
    if (g !== undefined && g >= 0 && g < G_FIN) geste(S, g);
    chaine(S);
    if (S.t >= S.prochain) {
      const B = S.suiv; S.bonbons.push({ id: ++S.nid, c: B.c, k: B.k, d: 0, b1: -1, b2: -1, q: -1, st: 0, t1: 0 });
      if (B.k === 1) S.ev.push('sort:dore'); else if (B.k === 2) S.ev.push('sort:emballe');
      const N = choisir(S); S.suiv = N; S.prochain = depart(S, N, S.t);
    }
    for (let i = 0; i < S.bonbons.length; i++) { const b = S.bonbons[i];
      if (b.st) { if (S.t - b.t1 > 30) S.bonbons.splice(i--, 1); continue; }
      const avant = b.d; b.d += S.v;
      if (avant < LA && b.d >= LA) { b.b1 = S.sw[0]; if (!coupe(S, b.b1)) b.q = 2 * b.b1; }
      if (avant < LAB && b.d >= LAB) { if (b.q < 0) b.q = 2 * b.b1 + (coupe(S, b.b1) ? S.sw[1 + b.b1] : 0); b.b2 = b.q & 1; }
      if (b.d >= LT) { b.st = 1; b.t1 = S.t; livrer(S, b); if (S.fin) return; }
    }
  }
  /** la couleur d'un bonbon se voit-elle ? (emballé : seulement après REVELE ; dans la machine : déjà) */
  const vue = b => b.k !== 2 || b.d >= REVELE;
  const points = S => S.score;
  /* codage compact des gestes : des entiers, 5 bits par caractère (le 6e dit « la suite continue ») */
  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  function coder(L) { let s = ''; for (let j = 0; j < L.length; j++) { let n = Math.max(0, Math.floor(L[j])); do { let q = n % 32; n = Math.floor(n / 32); if (n > 0) q += 32; s += B64[q]; } while (n > 0); } return s; }
  function lire(s) { s = String(s || ''); const L = []; let n = 0, m = 1; for (let j = 0; j < s.length; j++) { const v = B64.indexOf(s[j]); if (v < 0 || m > 1e9) return null; n += (v % 32) * m; if (v >= 32) m *= 32; else { L.push(n); n = 0; m = 1; } } return m === 1 ? L : null; }
  /** les gestes d'une partie : [[pas, geste], …] → [écart, geste, écart, geste…] ; le dernier est toujours « fin » (3) */
  function coderGestes(G) { const L = []; let t = 0; for (const x of G) { L.push(x[0] - t, x[1]); t = x[0]; } return coder(L); }
  function lireGestes(code) { const L = lire(code); if (!L || L.length < 2 || L.length % 2 || L.length > 80000) return null; const R = []; let t = 0;
    for (let j = 0; j < L.length; j += 2) { const der = j === L.length - 2; t += L[j]; if (L[j] < (der ? 0 : 1) || L[j + 1] > G_FIN || (L[j + 1] === G_FIN) !== der) return null; R.push([t, L[j + 1]]); }
    return R; }
  /** une partie rejouée depuis ses gestes et sa graine → { n (bonbons), … } ou null si elle est illisible ou continue après sa fin */
  function rejouer(code, maxPas, graine, regles) {
    const R = lireGestes(code); if (!R) return null;
    const tot = R[R.length - 1][0]; if (tot < 1 || tot > maxPas) return null;
    const S = nouvelle({ graine: graine === undefined ? null : graine, regles: regles }), n = R.length - 1;
    let k = 0;
    while (S.t < tot) { if (S.fin) return null; const g = k < n && R[k][0] === S.t + 1 ? R[k++][1] : -1; pas(S, g); S.ev.length = 0; }
    if (k !== n) return null;
    return bilan(S);
  }
  function bilan(S) { return { n: points(S), vies: S.vies, fin: S.fin, pas: S.t, duree: S.t * PAS, ranges: S.ranges, livrees: S.livrees, dores: S.dores, erreurs: S.erreurs, casses: S.casses, sansGraine: S.sansGraine }; }
  return { PAS, VIES, FX, G_HAUT, G_GAUCHE, G_DROITE, G_FIN, LA, LB, LC, LAB, LT, REVELE, V0, VMAX, BESOIN, NCOUL, DORE, LAT,
    T_MENTHE, T_CITRON, T_COMMANDE, T_BLOC, T_DORE, T_EMBALLE, T_DUR, T_VAGUE, T_DEUX, T_HASARD, nouvelle, pas, geste, place, coupe, vue, phase, vitesse, ecart, rythme, points, rejouer, bilan, coder, lire, coderGestes, lireGestes, semer };
}
/* MOTEUR-CHOCOLATERIE>> */

  const M = vsChoMoteur_(), PAS = M.PAS, VIES = M.VIES;
  const IMG_MAX = .25, PAS_IMG = 15, LENT_MSG = "📵 Appareil trop lent : ferme d'autres applis puis reprends.";
  const MOIS_K = (() => { const d = new Date(); return d.getFullYear() * 100 + d.getMonth() + 1; })();
  const CLE_RECORD = "versus.chocoMeilleur." + MOIS_K;
  const lire = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, ecrire = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* privé */ } };
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  const esc2 = t => typeof esc === "function" ? esc(t) : String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const mille = n => String(n).replace(/\B(?=(\d{3})+$)/g, " ");
  const duree = s => s < 60 ? Math.round(s) + " s" : Math.floor(s / 60) + " min " + String(Math.round(s % 60)).padStart(2, "0");
  const pluriel = (n, m) => n + " " + m + (n > 1 ? "s" : "");
  /* la géométrie du terrain (360 × 640) : la machine en haut (sortie E), l'aiguillage du haut, les deux du bas, les boîtes (haut des boîtes à YB) */
  const E = [180, 150], S1 = [180, 300], S2 = [[90, 420], [270, 420]], YB = 540, BX4 = [45, 135, 225, 315], BX2 = [90, 270], BW4 = 82, BW2 = 128, BH = 72;
  const SW_POS = [S1, S2[0], S2[1]], SW_R = 25, TOUCHE_R = 112, HUBLOT = [180, 64];
  /* les 5 parfums : une couleur ET une forme chacun (fraise ronde, chocolat carré, menthe en losange, citron en goutte, myrtille en cœur) ; le nom est écrit sur la boîte */
  const COUL = [
    { nom: "fraise", ico: "🍓", col: "#FF5FA2", fonce: "#A8235E", clair: "#FFD7E8", txt: "#8A1048" },
    { nom: "chocolat", ico: "🍫", col: "#9A5530", fonce: "#4A200C", clair: "#EFD3B4", txt: "#4A200C" },
    { nom: "menthe", ico: "🌿", col: "#2FCB92", fonce: "#0E6E4C", clair: "#CDF6E5", txt: "#0B5A3D" },
    { nom: "citron", ico: "🍋", col: "#FFD030", fonce: "#9A7404", clair: "#FFF4C2", txt: "#6E5200" },
    { nom: "myrtille", ico: "🫐", col: "#6E7BFF", fonce: "#28309E", clair: "#DCDFFF", txt: "#232A8C" }];
  const boxX = (S, q) => M.coupe(S, q >> 1) ? BX4[q] : BX2[q >> 1];
  const boxW = (S, q) => M.coupe(S, q >> 1) ? BW4 : BW2;
  /** où est dessiné un bonbon parcouru de dd (distance du moteur) ; avant un aiguillage, il suit la direction que l'aiguillage montre */
  function posB(S, b, dd) {
    if (dd < M.LA) return [E[0], E[1] + (S1[1] - E[1]) * dd / M.LA];
    const cote = b.b1 >= 0 ? b.b1 : S.sw[0], s2 = S2[cote];
    if (dd < M.LAB) { const u = (dd - M.LA) / M.LB; return [S1[0] + (s2[0] - S1[0]) * u, S1[1] + (s2[1] - S1[1]) * u]; }
    const q = b.q >= 0 ? b.q : 2 * cote + (M.coupe(S, cote) ? S.sw[1 + cote] : 0), u = Math.min(1, (dd - M.LAB) / M.LC), tx = boxX(S, q);
    return [s2[0] + (tx - s2[0]) * u, s2[1] + (YB - s2[1]) * u];
  }
  /** la direction (angle) que montre un aiguillage */
  function angleSw(S, a, cote) { const o = SW_POS[a], c = a === 0 ? (cote ? S2[1] : S2[0]) : [BX4[2 * (a - 1) + cote], YB]; return Math.atan2(c[1] - o[1], c[0] - o[0]); }

  /* ---------- les pilotes automatiques (tests : réglage de la difficulté et « toujours faisable ») ----------
     Un pilote ne connaît la couleur d'un bonbon que « lat » pas après qu'elle se voit (dans le hublot de la machine, ou une fois déballé ; parfois plus tard
     s'il est distrait : « err »), fait au plus un geste tous les « pas » pas (0,18 s pour le « parfait ») et bascule d'abord l'aiguillage le plus pressé,
     seulement quand le prochain bonbon qui doit le passer le demande (jamais pour un bonbon qu'il n'a pas encore vu) ; quand rien ne presse, il casse les blocs
     de chocolat qu'il a vus tomber. */
  const NIVEAUX = {
    exact: { lat: 0, pas: 6, err: 0, jit: 0 },
    parfait: { lat: 15, pas: 11, err: 0, jit: 0 },
    bon: { lat: 22, pas: 17, err: .05, jit: 6, dist: 22, conf: .012 },
    moyen: { lat: 28, pas: 24, err: .10, jit: 10, dist: 30, conf: .03 },
    debutant: { lat: 34, pas: 30, err: .16, jit: 14, dist: 40, conf: .06 } };
  function alea(s) { let a = s | 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function pilote(niv, graine) {
    const N = typeof niv === "string" ? NIVEAUX[niv] : niv, r = alea(graine || 7), vu = {}, retard = {}; let prochain = 0;
    /* « conf » : plus il y a de choses à surveiller (aiguillages, blocs, vague), plus il risque de se tromper de boîte en lisant un bonbon ;
       il s'en rend compte un peu plus tard (« dist ») et corrige s'il en a encore le temps */
    const faux = {}, corrige = {};
    const voir = (id, t, S, c) => { if (vu[id] === undefined) { vu[id] = t; retard[id] = N.err && r() < N.err ? Math.floor(r() * N.dist) + 8 : 0;
      if (N.conf && c !== undefined) { let k = S.vague; for (let a = 0; a < 3; a++) k += S.act[a] + (S.blk[a] ? 1 : 0); k--;
        if (r() < N.conf * k) { const L = []; for (let q = 0; q < 4; q++) if (S.bx[q] && S.bx[q].c !== c) L.push(q); if (L.length) { faux[id] = L[Math.floor(r() * L.length)]; corrige[id] = t + N.lat + retard[id] + 20 + Math.floor(r() * N.dist * 3); } } } } };
    const connu = (id, t) => vu[id] !== undefined && t - vu[id] >= N.lat + retard[id];
    const ou = (id, c, S) => faux[id] !== undefined && S.t < corrige[id] && S.bx[faux[id]] ? faux[id] : M.place(S, c);
    /** ce qu'il voit, à chaque pas : le hublot de la machine (le prochain bonbon), puis les bonbons du tube */
    function regarder(S) { if (S.suiv && S.suiv.k !== 2) voir(S.nid + 1, S.t, S, S.suiv.k ? undefined : S.suiv.c); for (const b of S.bonbons) if (!b.st && M.vue(b)) voir(b.id, S.t, S, b.k === 1 ? undefined : b.c); }
    function choisir(S) {
      const L = [];
      for (const b of S.bonbons) { if (b.st) continue; L.push({ id: b.id, c: b.c, k: b.k, d: b.d, b1: b.b1 }); }
      if (S.suiv) L.push({ id: S.nid + 1, c: S.suiv.c, k: S.suiv.k, d: -Math.max(0, S.prochain - S.t) * S.v, b1: -1 });
      // pour chaque aiguillage : le prochain bonbon qui doit le passer, et ce qu'il lui faut
      let best = -1, bt = 1e9;
      for (let a = 0; a < 3; a++) { if (!S.act[a]) continue;
        let le = null, ld = 1e9;
        for (const b of L) { if (b.k === 1) continue;
          const lim = a === 0 ? M.LA : M.LAB; if (b.d >= lim) continue;
          const conn = connu(b.id, S.t), q = conn ? ou(b.id, b.c, S) : -1;
          // l'aiguillage du bas ne concerne que les bonbons qui iront de son côté
          if (a > 0) { const cote = a - 1, s1 = b.d >= M.LA ? b.b1 : (conn ? q >> 1 : -1); if (s1 !== cote && !(s1 === -1 && !conn)) continue; if (!M.coupe(S, cote)) continue; }
          const dt = (lim - b.d) / S.v; if (dt < ld) { ld = dt; le = { conn, q }; } }
        if (!le || !le.conn || le.q < 0) continue;
        const veut = a === 0 ? le.q >> 1 : le.q & 1;
        if (S.sw[a] !== veut && ld < bt) { bt = ld; best = a; } }
      // rien de pressé : il casse un bloc de chocolat qu'il a vu tomber (un toucher par carreau)
      if (best < 0) for (let a = 0; a < 3; a++) if (S.blk[a] && S.t - S.blkT[a] >= N.lat) { best = a; break; }
      return best;
    }
    return S => { regarder(S); if (S.t < prochain) return -1; const g = choisir(S); if (g >= 0) prochain = S.t + N.pas + Math.floor(r() * (N.jit + 1)); return g; };
  }
  /** une partie complète simulée (sans dessin) : { n, duree, gestes (ce que l'appli enverrait), pertes: [instant de chaque vie perdue, s] } */
  function simuler(niv, graine, maxS, gr) {
    const S = M.nouvelle({ graine: gr === undefined ? "sim" + graine : gr }), p = pilote(niv, graine), G = [], pertes = [];
    while (!S.fin && S.t < (maxS || 600) * 60) { const g = p(S); if (g >= 0) G.push([S.t + 1, g]); const v = S.vies; M.pas(S, g); if (S.vies < v) pertes.push(+(S.t / 60).toFixed(2)); S.ev.length = 0; }
    if (!S.fin) M.pas(S, -1); G.push([S.t, M.G_FIN]);
    return Object.assign(M.bilan(S), { gestes: M.coderGestes(G), pertes, graine: gr === undefined ? "sim" + graine : gr });
  }
  /* (pas de fantômes dans ce jeu : décision de Théo, 05/12/2026, « plus de fantômes dans les nouveaux jeux ») */

  /* ---------- les dessins (tout dessiné une fois puis recopié) ---------- */
  const PALIER = () => { try { const C = window.__CHO_SANS_ENVOI ? window.__CHO_C : (window.MJ || (typeof MJ !== "undefined" ? MJ : null) || {}).courant, s = C && C.etat && C.etat.scene; return clamp(+(s && s.palier) || 0, 0, 4); } catch (e) { return 0; } };
  function toile(w, h, k, f) { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); const x = c.getContext("2d"); x.setTransform(k, 0, 0, k, 0, 0); f(x); return c; }
  const rond = (x, cx, cy, r, f, s, lw) => { x.beginPath(); x.arc(cx, cy, r, 0, 6.2832); if (f) { x.fillStyle = f; x.fill(); } if (s) { x.strokeStyle = s; x.lineWidth = lw || 1; x.stroke(); } };
  const ovale = (x, cx, cy, rx, ry, a, f, s, lw) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, a || 0, 0, 6.2832); if (f) { x.fillStyle = f; x.fill(); } if (s) { x.strokeStyle = s; x.lineWidth = lw || 1; x.stroke(); } };
  function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  const halo = (x, cx, cy, r, c, a0) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, c.replace("A", a0)); g.addColorStop(1, c.replace("A", 0)); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 6.2832); x.fill(); };
  /** un bonbon (centré en 0, 0, rayon ~13) : sa forme dit son parfum autant que sa couleur */
  function formeBonbon(x, c, k) {
    x.lineJoin = "round"; x.lineCap = "round";
    if (k === 1) {   // le doré : une étoile d'or qui brille
      halo(x, 0, 0, 17, "rgba(255,226,120,A)", .7);
      x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 6 : 14; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath();
      const g = x.createLinearGradient(-10, -12, 10, 12); g.addColorStop(0, "#FFF6C8"); g.addColorStop(.5, "#FFD23A"); g.addColorStop(1, "#C98A0A"); x.fillStyle = g; x.fill(); x.strokeStyle = "#7A4A04"; x.lineWidth = 1.4; x.stroke();
      rond(x, -3, -4, 2, "rgba(255,255,255,.9)"); return; }
    if (k === 2) {   // l'emballé : papier argent et violet, bouts tortillés, un « ? »
      x.fillStyle = "#B9B2D6"; [[-1], [1]].forEach(([s]) => { x.beginPath(); x.moveTo(s * 10, 0); x.lineTo(s * 17, -7); x.lineTo(s * 15, 0); x.lineTo(s * 17, 7); x.closePath(); x.fill(); x.strokeStyle = "#5A4E86"; x.lineWidth = 1; x.stroke(); });
      ovale(x, 0, 0, 12, 10, 0, "#7A5CC8", "#3A2A70", 1.5); x.strokeStyle = "rgba(255,255,255,.55)"; x.lineWidth = 1.2; for (const u of [-6, 0, 6]) { x.beginPath(); x.moveTo(u - 2, -8); x.lineTo(u + 2, 8); x.stroke(); }
      x.fillStyle = "#FFF"; x.font = "900 13px system-ui,sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("?", 0, 1); x.textBaseline = "alphabetic"; return; }
    const C = COUL[c];
    if (c === 0) {   // fraise : bonbon rond, papier tortillé des deux côtés
      x.fillStyle = C.clair; [[-1], [1]].forEach(([s]) => { x.beginPath(); x.moveTo(s * 9, 0); x.lineTo(s * 17, -7); x.lineTo(s * 15, 0); x.lineTo(s * 17, 7); x.closePath(); x.fill(); x.strokeStyle = C.fonce; x.lineWidth = 1; x.stroke(); });
      rond(x, 0, 0, 11, C.col, C.fonce, 1.6); x.strokeStyle = "rgba(255,255,255,.55)"; x.lineWidth = 2; x.beginPath(); x.arc(0, 0, 6.5, 3.6, 5.1); x.stroke(); }
    else if (c === 1) {   // chocolat : praline carrée, filet de chocolat clair
      rr(x, -11, -11, 22, 22, 4); x.fillStyle = C.col; x.fill(); x.strokeStyle = C.fonce; x.lineWidth = 1.8; x.stroke();
      x.strokeStyle = "#E9B98A"; x.lineWidth = 1.6; x.beginPath(); x.moveTo(-8, -3); x.quadraticCurveTo(-4, -7, 0, -3); x.quadraticCurveTo(4, 1, 8, -3); x.stroke(); rond(x, -5, 5, 1.5, "#E9B98A"); rond(x, 4, 6, 1.5, "#E9B98A"); }
    else if (c === 2) {   // menthe : losange vert, rayé de blanc
      x.beginPath(); x.moveTo(0, -14); x.lineTo(13, 0); x.lineTo(0, 14); x.lineTo(-13, 0); x.closePath(); x.fillStyle = C.col; x.fill(); x.strokeStyle = C.fonce; x.lineWidth = 1.6; x.stroke();
      x.save(); x.clip(); x.strokeStyle = "rgba(255,255,255,.8)"; x.lineWidth = 2.4; for (const u of [-8, 0, 8]) { x.beginPath(); x.moveTo(u - 8, -10); x.lineTo(u + 8, 10); x.stroke(); } x.restore(); }
    else if (c === 3) {   // citron : une goutte jaune
      x.beginPath(); x.moveTo(0, -14); x.bezierCurveTo(6, -6, 12, 0, 12, 4); x.bezierCurveTo(12, 11, 6, 13, 0, 13); x.bezierCurveTo(-6, 13, -12, 11, -12, 4); x.bezierCurveTo(-12, 0, -6, -6, 0, -14); x.closePath();
      x.fillStyle = C.col; x.fill(); x.strokeStyle = C.fonce; x.lineWidth = 1.6; x.stroke(); ovale(x, -4, 3, 2.5, 4.5, .3, "rgba(255,255,255,.65)"); }
    else {   // myrtille : un cœur bleu-violet
      x.beginPath(); x.moveTo(0, 12); x.bezierCurveTo(-14, 2, -13, -11, -6, -11); x.bezierCurveTo(-2, -11, 0, -8, 0, -6); x.bezierCurveTo(0, -8, 2, -11, 6, -11); x.bezierCurveTo(13, -11, 14, 2, 0, 12); x.closePath();
      x.fillStyle = C.col; x.fill(); x.strokeStyle = C.fonce; x.lineWidth = 1.6; x.stroke(); ovale(x, -5, -4, 2.5, 3.5, -.4, "rgba(255,255,255,.6)"); }
  }
  function bonbon(J, c, k) { return toile(40, 36, J.k * 1.25, x => { x.translate(20, 18); formeBonbon(x, c, k); }); }
  /** la boîte d'une couleur (large ou étroite) : boîte ouverte en carton peint, le bonbon et son nom sur le devant (la jauge de remplissage est dessinée à part) */
  function boite(J, c, large) {
    const w = large ? BW2 : BW4, C = COUL[c];
    return toile(w + 8, BH + 8, J.k, x => { x.translate(4, 4);
      rr(x, 0, 0, w, BH, 9); x.fillStyle = C.clair; x.fill(); x.strokeStyle = C.fonce; x.lineWidth = 2.4; x.stroke();
      // l'ouverture (l'intérieur sombre) et le rebord
      rr(x, 5, 4, w - 10, 13, 5); x.fillStyle = "#2A1208"; x.fill(); x.fillStyle = "rgba(255,255,255,.35)"; x.fillRect(8, 19, w - 16, 2);
      // un ruban en travers, et le nœud
      x.fillStyle = C.col; x.globalAlpha = .45; x.fillRect(0, 22, w, 7); x.globalAlpha = 1;
      x.save(); x.translate(w / 2, 44); x.scale(large ? 1.05 : .9, large ? 1.05 : .9); formeBonbon(x, c, 0); x.restore();
      x.fillStyle = C.txt; x.font = "800 " + (large ? 12 : 11) + "px system-ui,sans-serif"; x.textAlign = "center"; x.fillText(C.nom.toUpperCase(), w / 2, BH - 6); });
  }
  /** l'aiguillage : un cadran de laiton (la flèche est dessinée à part, elle tourne) */
  function cadran(J) { return toile(60, 60, J.k, x => { x.translate(30, 30);
    rond(x, 0, 0, SW_R + 2, "rgba(0,0,0,.35)"); const g = x.createLinearGradient(-20, -20, 20, 20); g.addColorStop(0, "#FFE7A0"); g.addColorStop(.5, "#D9A23A"); g.addColorStop(1, "#8A5A14");
    rond(x, 0, 0, SW_R, null); x.fillStyle = g; x.fill(); rond(x, 0, 0, SW_R - 5, "#3A160E", "#6A3A18", 1.5);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; rond(x, Math.cos(a) * (SW_R - 2.5), Math.sin(a) * (SW_R - 2.5), 1.1, "#7A4A10"); } }); }
  /** la flèche de l'aiguillage (pointée vers la droite, tournée au dessin) */
  function fleche(J) { return toile(60, 60, J.k, x => { x.translate(30, 30); x.lineJoin = "round";
    x.beginPath(); x.moveTo(-9, -5); x.lineTo(6, -5); x.lineTo(6, -11); x.lineTo(19, 0); x.lineTo(6, 11); x.lineTo(6, 5); x.lineTo(-9, 5); x.closePath();
    x.fillStyle = "#FFF4D0"; x.fill(); x.strokeStyle = "#B8860B"; x.lineWidth = 1.6; x.stroke(); rond(x, -9, 0, 4, "#FF5F6A", "#7A1020", 1); }); }
  /** un bloc de chocolat (h carreaux) posé sur un aiguillage : une tablette, un carreau par toucher ; liseré crème pour bien se voir sur le cadran doré */
  /*  (plus grande que le bonbon chocolat, et emballée de papier d'or déchiré : on ne la confond pas avec lui) */
  const BK_C = 25, BK_G = 3, bkW = h => h * BK_C + (h - 1) * BK_G + 14, BK_H = BK_C + 14;
  function blocChoco(J, h) { const w = bkW(h); return toile(w + 6, BK_H + 10, J.k, x => { x.translate(3, 3);
    rr(x, 0, 3, w, BK_H, 8); x.fillStyle = "#1A0A06"; x.fill();   // l'ombre portée (dessinée, pas de flou)
    rr(x, 0, 0, w, BK_H, 8); x.fillStyle = "#E3A83A"; x.fill(); x.strokeStyle = "#FFF1C8"; x.lineWidth = 2.4; x.stroke();   // le papier d'or
    x.fillStyle = "#4A200C"; rr(x, 4, 4, w - 8, BK_H - 8, 5); x.fill();
    for (let i = 0; i < h; i++) { const u = 7 + i * (BK_C + BK_G);
      rr(x, u, 7, BK_C, BK_C, 4); x.fillStyle = "#8A4A22"; x.fill(); x.strokeStyle = "#2A0E04"; x.lineWidth = 1.4; x.stroke();
      x.fillStyle = "rgba(255,214,170,.5)"; x.fillRect(u + 3, 10, BK_C - 6, 3); x.fillRect(u + 3, 10, 3, BK_C - 6); }
    // le papier d'or déchiré sur un coin
    x.fillStyle = "#F7CF55"; x.beginPath(); x.moveTo(w - 16, 0); x.lineTo(w, 0); x.lineTo(w, 14); x.lineTo(w - 5, 8); x.lineTo(w - 9, 11); x.closePath(); x.fill(); }); }
  /** un engrenage de cuivre (il tourne pendant la partie) */
  function engrenage(J) { return toile(40, 40, J.k, x => { x.translate(20, 20); x.beginPath(); for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, r = i % 2 ? 15 : 18.5; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath();
    x.fillStyle = "#C27A3A"; x.fill(); x.strokeStyle = "#5A2E10"; x.lineWidth = 1.2; x.stroke(); rond(x, 0, 0, 7, "#3A160E", "#E3A83A", 1.4); rond(x, 0, 0, 2.2, "#E3A83A"); }); }
  /** les tubes de verre (selon les aiguillages du bas déjà installés) : le tube, ses reflets, ses colliers de cuivre */
  function tubes(J, cg, cd) {
    return toile(360, 640, J.k, x => {
      const seg = [[E, S1], [S1, S2[0]], [S1, S2[1]]];
      [[0, cg], [1, cd]].forEach(([c, coupe]) => { const s = S2[c]; if (coupe) { seg.push([s, [BX4[2 * c], YB + 6]]); seg.push([s, [BX4[2 * c + 1], YB + 6]]); } else seg.push([s, [BX2[c], YB + 6]]); });
      x.lineCap = "round";
      const trace = (w, st) => { x.strokeStyle = st; x.lineWidth = w; x.beginPath(); for (const [a, b] of seg) { x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); } x.stroke(); };
      trace(30, "rgba(40,14,20,.45)"); trace(26, "rgba(235,225,255,.16)"); trace(22, "rgba(30,12,30,.55)"); trace(3, "rgba(255,255,255,.22)");
      x.lineCap = "butt"; x.strokeStyle = "rgba(255,255,255,.5)"; x.lineWidth = 1.6;
      for (const [a, b] of seg) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L; x.beginPath(); x.moveTo(a[0] + nx * 7 + dx * .08, a[1] + ny * 7 + dy * .08); x.lineTo(b[0] + nx * 7 - dx * .08, b[1] + ny * 7 - dy * .08); x.stroke();
        for (const u of [.33, .66]) { const px = a[0] + dx * u, py = a[1] + dy * u; x.save(); x.translate(px, py); x.rotate(Math.atan2(dy, dx)); x.fillStyle = "#B87A34"; x.fillRect(-3, -15, 6, 30); x.fillStyle = "rgba(255,230,170,.6)"; x.fillRect(-3, -15, 2, 30); x.restore(); } }
    });
  }
  /** le fond (tout l'écran) : le mur de l'atelier, les deux vitrines (une étagère se remplit à chaque palier commun ; au 4e, guirlande et lumière),
   *  les deux grands sucres d'orge, la machine à bonbons (hublot, cheminées, voyants), le sol de carreaux et la rivière de chocolat */
  function fond(J) {
    const W = J.W, H = J.H, pal = J.palier || 0;
    return toile(W, H, J.dpr, x => {
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#2B0F24"); g.addColorStop(1, "#1A0812"); x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.fillStyle = "rgba(255,210,140,.045)"; for (let u = 0; u < W; u += 28) x.fillRect(u, 0, 12, H);
      x.save(); x.translate(J.ox, J.oy); x.scale(J.s, J.s);
      // les vitrines : deux armoires vitrées, deux étagères chacune
      const r = alea(11), bonbonsVit = ["#FF5FA2", "#9A5530", "#2FCB92", "#FFD030", "#6E7BFF"];
      [[6, 0], [274, 1]].forEach(([vx, cote]) => {
        if (pal >= 4) halo(x, vx + 40, 76, 70, "rgba(255,214,120,A)", .35);
        rr(x, vx, 14, 80, 124, 8); x.fillStyle = "#4A1C12"; x.fill(); x.strokeStyle = pal >= 4 ? "#FFD27A" : "#9A6A2A"; x.lineWidth = 2.5; x.stroke();
        rr(x, vx + 5, 19, 70, 114, 5); x.fillStyle = "rgba(255,240,220,.07)"; x.fill();
        for (let e = 0; e < 2; e++) { const n = 2 * cote + e, ey = 70 + e * 56, plein = pal > n;
          x.fillStyle = "#7A4A22"; x.fillRect(vx + 5, ey, 70, 4);
          if (plein) for (let b = 0; b < 4; b++) { const bw = 13 + r() * 3, bh = 18 + r() * 14, bx = vx + 8 + b * 17, col = bonbonsVit[(b + n) % 5];
            rr(x, bx, ey - bh, bw, bh, 2); x.fillStyle = col; x.fill(); x.strokeStyle = "rgba(0,0,0,.35)"; x.lineWidth = 1; x.stroke(); x.fillStyle = "rgba(255,255,255,.45)"; x.fillRect(bx + 2, ey - bh + 3, bw - 4, 2.5); }
        }
        x.strokeStyle = "rgba(255,255,255,.18)"; x.lineWidth = 1.5; x.beginPath(); x.moveTo(vx + 14, 26); x.lineTo(vx + 30, 120); x.stroke(); });
      if (pal >= 4) for (let k = 0; k < 40; k++) { const u = 2 + k * 9, v = 8 + Math.sin(k * .8) * 3; if (u > 96 && u < 264) continue; rond(x, u, v, 1.7, ["#FFD27A", "#FF7AB0", "#7AFFC8", "#8A9CFF"][k % 4]); }
      // les deux grands sucres d'orge (rayés rouge et blanc), crosse en haut
      [[16, 1], [344, -1]].forEach(([cx, s]) => { x.save(); x.beginPath(); x.rect(cx - 7, 182, 14, 340); x.moveTo(cx, 182); x.clip();
        x.fillStyle = "#FFF6EE"; x.fillRect(cx - 7, 170, 14, 360); x.fillStyle = "#E0283C"; for (let v = 150; v < 540; v += 18) { x.beginPath(); x.moveTo(cx - 7, v); x.lineTo(cx + 7, v - 10); x.lineTo(cx + 7, v - 3); x.lineTo(cx - 7, v + 7); x.closePath(); x.fill(); } x.restore();
        x.lineCap = "round"; x.strokeStyle = "#FFF6EE"; x.lineWidth = 14; x.beginPath(); x.arc(cx + s * 14, 184, 14, Math.PI, s > 0 ? 2 * Math.PI : 0, s < 0); x.stroke();
        x.strokeStyle = "#E0283C"; x.lineWidth = 5; x.setLineDash([7, 9]); x.beginPath(); x.arc(cx + s * 14, 184, 14, Math.PI, s > 0 ? 2 * Math.PI : 0, s < 0); x.stroke(); x.setLineDash([]); x.lineCap = "butt"; });
      // la machine à bonbons : corps violet et or, deux cheminées, le hublot (le prochain bonbon), trois voyants, le bec verseur
      x.fillStyle = "#3A1A10"; x.fillRect(120, -40, 12, 56); x.fillRect(228, -40, 12, 56); x.fillStyle = "#C27A3A"; x.fillRect(116, 8, 20, 8); x.fillRect(224, 8, 20, 8);
      const mg = x.createLinearGradient(100, 0, 260, 0); mg.addColorStop(0, "#5A1440"); mg.addColorStop(.5, "#8A2463"); mg.addColorStop(1, "#4A0F35");
      rr(x, 98, 14, 164, 116, 18); x.fillStyle = mg; x.fill(); x.strokeStyle = "#E3A83A"; x.lineWidth = 3; x.stroke();
      rr(x, 106, 22, 148, 100, 12); x.strokeStyle = "rgba(255,214,140,.35)"; x.lineWidth = 1; x.stroke();
      for (const [u, v] of [[108, 24], [252, 24], [108, 120], [252, 120]]) rond(x, u, v, 2.2, "#F7CF55");
      rond(x, HUBLOT[0], HUBLOT[1], 33, "#C9902E", "#6A3A08", 2); const hg = x.createRadialGradient(170, 54, 4, 180, 64, 28); hg.addColorStop(0, "#5A3A6A"); hg.addColorStop(1, "#1A0A1E");
      rond(x, HUBLOT[0], HUBLOT[1], 27, null); x.fillStyle = hg; x.fill();
      x.fillStyle = "#FFD27A"; x.font = "800 9.5px system-ui,sans-serif"; x.textAlign = "center"; x.fillText("PROCHAIN", 180, 111);
      // le bec verseur, en cuivre
      x.beginPath(); x.moveTo(160, 128); x.lineTo(200, 128); x.lineTo(192, 146); x.lineTo(168, 146); x.closePath(); x.fillStyle = "#C27A3A"; x.fill(); x.strokeStyle = "#5A2E10"; x.lineWidth = 1.5; x.stroke();
      // le sol : des carreaux sous les boîtes, puis la rivière de chocolat (dessinée à part : elle coule)
      x.fillStyle = "#3A1A12"; x.fillRect(-400, 606, 1160, 10);
      x.restore();
    });
  }
  /** une bande de rivière de chocolat (elle se répète sans couture tous les 120 px) */
  function riviere(J) { return toile(480, 34, J.k, x => { const g = x.createLinearGradient(0, 0, 0, 34); g.addColorStop(0, "#7A3E1C"); g.addColorStop(1, "#3E1A0A"); x.fillStyle = g; x.fillRect(0, 0, 480, 34);
    x.strokeStyle = "rgba(255,206,150,.32)"; x.lineWidth = 1.6; for (let k = 0; k < 4; k++) for (let u = 0; u < 480; u += 120) { const y = 7 + k * 7, o = (k * 37) % 120; x.beginPath(); x.moveTo(u + o, y); x.quadraticCurveTo(u + o + 18, y - 3, u + o + 40, y); x.stroke(); }
    x.fillStyle = "rgba(255,230,200,.18)"; x.fillRect(0, 0, 480, 2); }); }

  /* ---------- les sons : synthétisés, discrets ---------- */
  function sonAtelier() {
    let ac = null; try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ac = new AC(); } catch (e) { return null; }
    const note = (f1, f2, d, type, vol, t0) => { try { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + (t0 || 0); o.type = type || "sine"; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + d);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .05, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d + .05); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .08); } catch (e) { /* muet */ } };
    const GAMME = [523, 587, 659, 784, 880];
    return {
      aiguille() { note(1400, 900, .04, "square", .025); },
      bloc() { note(160, 70, .16, "triangle", .07); },
      casse(fin) { note(fin ? 900 : 600, fin ? 300 : 260, .07, "square", .03); },
      range(c) { note(GAMME[c % 5], GAMME[c % 5] * 1.5, .09, "triangle", .05); },
      dore() { [0, .06, .12].forEach((t, i) => note(1046 * (1 + i * .26), 1046 * (1 + i * .26), .1, "triangle", .045, t)); },
      erreur() { note(180, 90, .28, "sawtooth", .06); },
      livree() { note(784, 784, .08, "triangle", .05); note(1175, 1175, .16, "triangle", .05, .08); },
      boite() { [0, .1, .2].forEach((t, i) => note([523, 659, 784][i], [523, 659, 784][i], .12, "triangle", .05, t)); },
      vague() { note(300, 900, .35, "sawtooth", .025); },
      emballe() { note(2200, 1800, .05, "square", .015); note(2600, 2000, .05, "square", .015, .05); },
      record() { note(660, 660, .1, "triangle", .05); note(990, 990, .2, "triangle", .05, .1); },
      pause() { try { ac.suspend(); } catch (e) { } }, reprise() { try { ac.resume(); } catch (e) { } },
      fin() { try { ac.close(); } catch (e) { } }
    };
  }

  /* ---------- le jeu à l'écran ---------- */
  let JEU = null;
  function ouvrirChocolaterie() {
    if (JEU) return;
    styleCHO();
    const o = document.createElement("div"); o.className = "cho-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "La chaîne à bonbons");
    o.innerHTML = '<canvas class="cho-cv" aria-hidden="true"></canvas>' +
      '<div class="cho-hud"><span class="cho-n" aria-live="polite">🍬 0</span><span class="cho-b" aria-label="Boîtes livrées">📦 0</span><span class="cho-v" aria-label="Vies">❤️❤️❤️</span><button type="button" class="cho-x" aria-label="Fermer">✕</button></div>' +
      '<div class="cho-msg" aria-live="polite"></div><div class="cho-intro"></div><div class="cho-tourne" role="status">📱 Tourne ton téléphone en hauteur</div>';
    document.body.appendChild(o); document.body.classList.add("cho-ouvert");
    const cv = o.querySelector("canvas"), g = cv.getContext("2d", { alpha: false });
    const J = JEU = { o, cv, g, S: null, raf: 0, dernier: 0, acc: 0, W: 1, H: 1, dpr: 1, s: 1, k: 1, ox: 0, oy: 0, etat: "intro", pause: false, msgT: 0, flash: 0, secousse: 0,
      parts: new Array(80), qual: 1, qn: 0, qs: 0, son: window.CHO_SON_OFF || lire("versus.son") === "0" ? null : sonAtelier(), palier: PALIER(),
      couches: {}, file: [], gestes: [], envoye: false, cout: 0, flots: [], vu: {}, msgFile: [], ang: [0, 0, 0], flashSw: [0, 0, 0], blkA: [0, 0, 0], eff: {}, bxV: [-1, -1, -1, -1], bxA: [0, 0, 0, 0], bxX: [BX2[0], BX4[1], BX2[1], BX4[3]], bxErr: [0, 0, 0, 0],
      nG: 0, rot: 0, riv: 0, vague: 0, S0: M.nouvelle({ graine: "decor" }) };
    for (let i = 0; i < J.parts.length; i++) J.parts[i] = { x: 0, y: 0, vx: 0, vy: 0, v: 0, c: "#fff", r: 1, g: 0 };
    try { J.reduit = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("reduit"); } catch (e) { J.reduit = false; }
    const taille = () => { const r = o.getBoundingClientRect(), memes = r.width === J.W && r.height === J.H; J.dpr = Math.min(1.5, window.devicePixelRatio || 1) * J.qual; J.W = r.width; J.H = r.height; cv.width = Math.round(J.W * J.dpr); cv.height = Math.round(J.H * J.dpr);
      const haut = J.W > 700 ? 132 : 100, s = Math.min(J.W / 360, (J.H - haut - 6) / 640); J.ox = (J.W - 360 * s) / 2; J.oy = J.H - 6 - 640 * s; if (window.Ordi && Ordi.colonne) Ordi.colonne(o, J.ox, 360 * s);   /* 💻 (10/12/2026) compteurs au-dessus de la colonne (ordinateur) */ if (Math.abs(s - J.s) > .001 || !memes) J.couches = {}; J.s = s; J.k = Math.min(2.25, Math.min(1.5, window.devicePixelRatio || 1) * s);
      const m = o.querySelector(".cho-msg"); if (m) { m.style.top = "calc(env(safe-area-inset-top,0px) + 54px)"; m.style.maxWidth = Math.round(Math.min(380, 352 * s)) + "px"; } };
    taille(); J.taille = taille; addEventListener("resize", taille);
    // le geste : toucher un aiguillage (le plus proche du doigt) ; ailleurs, une petite astuce
    J.bas = e => { if (e.target.closest("button, .cho-intro, .cho-msg.fin, details, label")) return; if (J.etat !== "jeu") return; e.preventDefault();
      if (J.attendDoigt) { repartir(J); return; }
      const S = J.S, r = J.cv.getBoundingClientRect(), tx = (e.clientX - r.left - J.ox) / J.s, ty = (e.clientY - r.top - J.oy) / J.s;
      let best = -1, bd = TOUCHE_R; for (let a = 0; a < 3; a++) { if (!S.act[a]) continue; const d = Math.hypot(tx - SW_POS[a][0], ty - SW_POS[a][1]); if (d < bd) { bd = d; best = a; } }
      if (best >= 0) J.file.push(best); else if (!J.pause) astuce("👆 Touche un aiguillage<small>les ronds dorés, sur les tubes</small>", 1.8); };
    o.addEventListener("pointerdown", J.bas);
    J.clavier = e => { if (e.key === "Escape") { fermerChocolaterie(); return; } if (J.etat !== "jeu" || e.repeat) return; const k = e.key.toLowerCase();
      if (k === "arrowup" || k === " " || k === "2" || k === "z" || k === "w") { J.file.push(M.G_HAUT); e.preventDefault(); }
      else if ((k === "arrowleft" || k === "1" || k === "q" || k === "a") && J.S.act[1]) { J.file.push(M.G_GAUCHE); e.preventDefault(); }
      else if ((k === "arrowright" || k === "3" || k === "d") && J.S.act[2]) { J.file.push(M.G_DROITE); e.preventDefault(); } };
    document.addEventListener("keydown", J.clavier);
    J.visib = () => { if (document.visibilityState === "hidden") { if (J.etat === "jeu") pauseCho(J); if (J.son) J.son.pause(); } else if (J.son) J.son.reprise(); }; document.addEventListener("visibilitychange", J.visib);
    o.querySelector(".cho-x").addEventListener("click", () => fermerChocolaterie());
    intro();
    J.raf = requestAnimationFrame(boucle);
  }
  function intro() {
    const J = JEU, C = (window.MJ && MJ.courant && MJ.courant.type === "chocolaterie" && MJ.courant) || window.__CHO_C || null, K = (C && C.contenu) || {}, ap = !!window.__CHO_SANS_ENVOI;
    const rec = +lire(CLE_RECORD) || 0, el = J.o.querySelector(".cho-intro"), pal = PALIER();
    el.innerHTML = '<div class="cho-carte"><b class="cho-titre">' + esc2((K.ico || "🍬") + " " + (K.titre || "La chaîne à bonbons")) + "</b>" + (K.accroche ? "<p>" + esc2(K.accroche) + "</p>" : "") +
      '<p class="cho-geste">👆 Touche un aiguillage (un rond doré) : il envoie les bonbons à gauche ou à droite.</p>' +
      '<p class="cho-base ordi-clavier">⌨️ Au clavier : <kbd>↑</kbd> (ou <kbd>Espace</kbd>) l\'aiguillage du haut, <kbd>←</kbd> celui de gauche, <kbd>→</kbd> celui de droite</p>' +   // ⌨️ (10/12/2026) seulement en version ordinateur
      '<p class="cho-geste">🎯 Chaque bonbon dans la boîte de sa couleur. Le chemin doré montre où ira le prochain, le hublot de la machine montre celui qui attend.</p>' +
      '<p class="cho-base">❤️ 3 vies : une mauvaise boîte en coûte une. La chaîne part doucement, puis elle se complique : nouvelles boîtes, commandes qui changent, blocs de chocolat à casser, bonbons dorés, bonbons emballés…</p>' +
      '<p class="cho-base">🎲 Chaque partie est différente.</p>' +
      (pal ? '<p class="cho-pal">🍬 ' + (pal >= 4 ? "La vitrine est pleine : bravo à tous ! La chaîne reste ouverte pour l'honneur." : "Déjà " + pluriel(pal, "étagère") + " de la vitrine remplie" + (pal > 1 ? "s" : "") + " sur 4.") + "</p>" : "") +
      (K.regle && K.regle.length ? "<details class=\"cho-plus\"><summary>📖 Toute la règle</summary><ul>" + K.regle.map(l => "<li>" + esc2(l) + "</li>").join("") + "</ul></details>" : "") +
      '<small>' + (rec ? "🏆 Ta meilleure partie du mois : " + mille(rec) + " bonbons" : "Première partie du mois") + (ap ? " · aperçu : rien n'est envoyé" : "") + "</small>" +
      '<button type="button" class="cho-go">🍬 Lancer la chaîne</button></div>';
    el.classList.add("on"); J.etat = "intro";
    if (window.incAccueil) incAccueil(el.querySelector(".cho-carte") || el, 202710);   // 🌀 la 4e semaine : une faille s'est ouverte (js/42-incursions.js)
    el.querySelector(".cho-go").addEventListener("click", () => { el.classList.remove("on"); demarrer(); });
  }
  function moisCourant() { const d = new Date(); return d.getFullYear() * 100 + d.getMonth() + 1; }
  function demarrer() {
    const J = JEU; J.palier = PALIER(); if (J.palierFond !== J.palier) { delete J.couches.fond; J.palierFond = J.palier; }
    // la graine : celle du serveur (le jeton de départ) ; dans l'aperçu, une graine d'ici (la partie ne part nulle part)
    J.S = M.nouvelle({ graine: window.__CHO_SANS_ENVOI ? "apercu" + Date.now() + Math.random() : null });
    J.etat = "jeu"; J.acc = 0; J.dernier = 0; J.gR = J.gJ = 0; J.pause = false; J.attendDoigt = false; J.o.classList.remove("en-pause");
    J.moisDepart = moisCourant(); J.S.mois = J.moisDepart; J.envoye = false; J.file = []; J.gestes = []; J.test = false; J.vu = {}; J.flash = 0; J.secousse = 0; J.flots = []; J.msgFile = [];
    J.ang = [angleSw(J.S, 0, 0), angleSw(J.S, 1, 0), angleSw(J.S, 2, 0)]; J.flashSw = [0, 0, 0]; J.blkA = [0, 0, 0]; J.eff = {}; J.bxV = [-1, -1, -1, -1]; J.bxA = [0, 0, 0, 0]; J.bxErr = [0, 0, 0, 0]; J.bxX = [BX2[0], BX4[1], BX2[1], BX4[3]];
    J.record = +lire(CLE_RECORD) || 0; J.recordPasse = false; J.nG = 0; J.vague = 0;
    for (const p of J.parts) p.v = 0;
    maj(true);
    message("👆 Touche l'aiguillage<small>pour envoyer chaque bonbon dans la boîte de sa couleur</small>", 3.6); J.msgImp = true;
    if (!window.__CHO_SANS_ENVOI) { const S = J.S;   // le jeton de départ : le serveur note SON heure, et il sert de graine à cette partie
      S.depart = (async () => { try { const r = typeof posterAdmin === "function" ? await posterAdmin({ action: "chocolaterie", op: "debut" }, 15000) : null; return r && r.ok && r.jeton ? { ok: true, jeton: r.jeton } : { ok: false, message: r && r.erreur !== "reseau" && r.message || "" }; } catch (e) { return { ok: false, message: "" }; } })();
      S.depart.then(d => { if (JEU !== J || J.S !== S) return; if (d.ok) { if (S.g === null) { S.g = M.semer(d.jeton); S.jeton = d.jeton; } else S.tard = true; }
        if ((!d.ok || S.tard) && J.etat === "jeu") message("⚠️ " + (d.message ? esc2(d.message) + " Cette partie se joue, mais elle ne comptera pas." : S.tard ? "Le départ est arrivé trop tard : cette partie se joue, mais elle ne comptera pas." : "Le départ n'a pas pu être noté (pas de réseau ?) : cette partie se joue, mais elle ne comptera pas."), 4); }); }
  }
  function codeGestes(J) { return M.coderGestes(J.gestes.concat([[J.S.t, M.G_FIN]])); }
  function fermerChocolaterie() {
    const J = JEU; if (!J) { window.__CHO_SANS_ENVOI = false; return; }
    if (J.etat === "jeu" && J.S && J.S.t > 60 && !J.S.fin && !J.envoye && !J.test) {   // partie arrêtée en cours : elle compte telle quelle (record local et serveur)
      const S = J.S, n = M.points(S), ancien = +lire(CLE_RECORD) || 0; if (n > ancien && !window.__CHO_SANS_ENVOI) ecrire(CLE_RECORD, String(n));
      try { if (typeof toast === "function" && !window.__CHO_SANS_ENVOI) toast("🏁 Partie arrêtée : tes " + pluriel(n, "bonbon") + " comptent"); } catch (e) { /* hors appli */ }
      envoyer(S, codeGestes(J)); }
    window.__CHO_SANS_ENVOI = false; cancelAnimationFrame(J.raf);
    removeEventListener("resize", J.taille); document.removeEventListener("keydown", J.clavier); document.removeEventListener("visibilitychange", J.visib);
    if (J.son) J.son.fin(); J.o.remove(); document.body.classList.remove("cho-ouvert"); JEU = null;
  }
  /** une bulle (au-dessus de l'atelier, jamais sur les tubes) */
  function message(html, duree, fin) { const J = JEU; if (!J) return; const m = J.o.querySelector(".cho-msg"); m.className = "cho-msg" + (html ? " on" : "") + (fin ? " fin" : ""); m.innerHTML = "<span>" + html + "</span>"; J.msgT = duree || 1.4; J.msgFin = !!fin; }
  /** une petite astuce : jamais par-dessus une bulle importante (une nouveauté) */
  function astuce(html, duree) { const J = JEU; if (J && J.msgImp && J.msgT > 0 && J.msgT < 90) return; message(html, duree); }
  /** les bulles qui présentent une nouveauté passent l'une après l'autre */
  function annoncer(J, html, d) { if (J.msgT > 0 && J.msgT < 90 && J.msgImp) J.msgFile.push([html, d]); else { message(html, d); J.msgImp = true; } }
  function boucle(now) {
    const J = JEU; if (!J) return; const t0 = performance.now();
    if (!J.dernier) J.grace = 6; else if (J.grace > 0) J.grace--;
    const brut = J.dernier ? (now - J.dernier) / 1000 : 1 / 60, dt = Math.min(IMG_MAX, brut); J.dernier = now;
    if (J.msgT > 0 && J.msgT < 90 && (J.msgT -= dt) <= 0) { J.msgImp = false; const f = J.msgFile && J.msgFile.shift(); if (f) { message(f[0], f[1]); J.msgImp = true; } else J.o.querySelector(".cho-msg").classList.remove("on"); }
    const tourne = J.tourneQ || (J.tourneQ = (() => { try { return matchMedia("(orientation: landscape) and (pointer: coarse) and (max-height: 560px)"); } catch (e) { return { matches: false }; } })());
    if (J.etat === "jeu" && !J.pause && !tourne.matches && brut > IMG_MAX && !(J.grace > 0) && !J.sansGarde) pauseCho(J);
    else if (J.etat === "jeu" && !J.pause && !tourne.matches) {
      J.acc += dt; let n = 0; const S = J.S;
      while (J.acc >= PAS && n < PAS_IMG) {
        let g = -1;
        if (J.auto) g = J.auto(S); else if (J.file.length) g = J.file.shift();
        if (g >= 0) J.gestes.push([S.t + 1, g]);
        M.pas(S, g); J.acc -= PAS; n++; lireEv(J, S);
        if (S.fin) { finir(); break; } }
      if (J.etat === "jeu" && !J.sansGarde && tropLent(J, brut, n * PAS)) pauseCho(J, LENT_MSG);
      if (J.etat === "jeu") { nouveautes(J, J.S); maj(); }
      J.qn++; J.qs += dt; if (J.qn >= 60) { if (J.qs / J.qn > 1 / 40 && J.qual > .56) { J.qual = Math.max(.55, J.qual - .15); J.taille(); } J.qn = 0; J.qs = 0; }
    }
    if (J.etat !== "jeu" || !J.S) prechauffer(J);
    particules(J, dt); if (J.flash > 0) J.flash -= dt * 2.5; if (J.secousse > 0) J.secousse -= dt * 3;
    dessiner(J, now / 1000, dt);
    const c = performance.now() - t0; J.cout = J.cout ? J.cout * .95 + c * .05 : c;
    J.raf = requestAnimationFrame(boucle);
  }
  function tropLent(J, reel, jeu) { J.gR = (J.gR || 0) + reel; J.gJ = (J.gJ || 0) + jeu; if (J.gR < 3) return false; const lent = J.gJ < .85 * J.gR; J.gR = J.gJ = 0; return lent; }
  function pauseCho(J, pourquoi) {
    J.pause = true; J.attendDoigt = false; J.file = []; J.o.classList.add("en-pause");
    message("⏸ " + (pourquoi || "En pause") + '<small><button type="button" class="cho-rep">▶ Reprendre</button></small>', 999, true);
    const b = J.o.querySelector(".cho-rep"); if (b) b.addEventListener("click", () => { J.o.classList.remove("en-pause"); J.attendDoigt = true; message("👆 Touche l'écran pour reprendre", 999); });
  }
  function repartir(J) { if (!J.attendDoigt) return; J.attendDoigt = false; J.pause = false; J.dernier = 0; J.acc = 0; J.gR = J.gJ = 0; message("", 0); }
  function vibrer(p) { try { if (window.SONS && SONS.vibrer) SONS.vibrer(p); else if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* sans vibreur */ } }
  /** des éclats (en pixels du terrain) */
  function eclats(J, x, y, c, n, v, g) { if (J.reduit) n = Math.min(n, 4); for (let i = 0; i < n; i++) { const p = J.parts.find(q => q.v <= 0) || J.parts[i % J.parts.length], a = Math.random() * 6.283, sp = (v || 120) * (.3 + Math.random());
    p.x = x; p.y = y; p.vx = Math.cos(a) * sp; p.vy = Math.sin(a) * sp - (g ? 60 : 0); p.v = .5 + Math.random() * .4; p.c = c; p.r = 1.2 + Math.random() * 2.2; p.g = g === undefined ? 0 : g; } }
  function particules(J, dt) { for (let i = 0; i < J.parts.length; i++) { const p = J.parts[i]; if (p.v <= 0) continue; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.vx *= .96; p.vy *= .96; p.v -= dt * 1.4; } }
  /** un texte qui monte (« +1 », « +5 ✨ ») */
  function flot(J, txt, x, y, c, gros) { J.flots.push({ txt, x, y, c, v: 0, gros: !!gros }); if (J.flots.length > 8) J.flots.shift(); }
  const NOM_B = c => COUL[c].ico + " " + COUL[c].nom;
  /** ce qui arrive pour la première fois : sa bulle (une à la fois) */
  function nouveautes(J, S) {
    const n = M.points(S);
    // le bonbon doré et le bonbon emballé sont présentés dès qu'ils attendent dans le hublot (le temps de lire avant qu'ils sortent)
    if (S.suiv && S.suiv.k === 1 && !J.vu.dore) { J.vu.dore = 1; annoncer(J, "✨ Un bonbon doré !<small>Il va dans n'importe quelle boîte : +5 bonbons</small>", 3); }
    if (S.suiv && S.suiv.k === 2 && !J.vu.emballe) { J.vu.emballe = 1; annoncer(J, "🎁 Un bonbon emballé !<small>Sa couleur se voit quand son papier s'ouvre, juste sous la machine</small>", 3.4); }
    if (J.record > 0 && !J.recordPasse && n > J.record) { J.recordPasse = true; if (J.son) J.son.record(); astuce("🏆 Nouveau record !<small>Plus de bonbons que ta meilleure partie du mois</small>", 2.2); }
  }
  function lireEv(J, S) {
    const E2 = S.ev;
    for (let i = 0; i < E2.length; i++) {
      const k = E2[i], a = k.split(":"), ty = a[0];
      if (ty === "aiguille") { const w = +a[1]; J.flashSw[w] = .3; J.nG++; if (J.son) J.son.aiguille(); }
      else if (ty === "range") { const b = S.bonbons.find(q => q.id === +a[1]), q = +a[2]; J.eff[a[1]] = 1; if (J.son) J.son.range(b ? b.c : 0); flot(J, "+1", J.bxX[q], YB - 8, b ? COUL[b.c].clair : "#fff"); eclats(J, J.bxX[q], YB + 6, b ? COUL[b.c].col : "#fff", 7, 90); }
      else if (ty === "dore") { const q = +a[2]; J.eff[a[1]] = 1; if (J.son) J.son.dore(); flot(J, "+5 ✨", J.bxX[q], YB - 10, "#FFE38A", true); eclats(J, J.bxX[q], YB, "#FFD23A", 14, 140); vibrer(15); }
      else if (ty === "erreur" || ty === "oups") { const b = S.bonbons.find(q => q.id === +a[1]), q = +a[2], B = S.bx[q]; J.eff[a[1]] = 2; J.bxErr[q] = .6;
        if (J.son) J.son.erreur(); eclats(J, J.bxX[q], YB, "#FF5A5A", 10, 130);
        const quoi = b && B ? "Un bonbon " + COUL[b.c].nom + " dans la boîte " + COUL[B.c].nom : "Mauvaise boîte";
        if (ty === "oups") { message("🙈 Mauvaise boîte !<small>" + quoi + ". Celle-ci est offerte : touche l'aiguillage pour changer de côté</small>", 3.4); J.msgImp = true; }
        else { vibrer([60, 40, 90]); if (!J.reduit) { J.flash = 1; J.secousse = 1; } flot(J, "✗", J.bxX[q], YB - 8, "#FF7A7A", true);
          message("💥 Mauvaise boîte ! −1 ❤️<small>" + quoi + (S.vies === 1 ? " · dernière vie !" : "") + "</small>", 2.2); J.msgImp = true; maj(true); } }
      else if (ty === "livree") { const q = +a[1], chg = a[2] === "1"; if (J.son) J.son.livree(); J.bxA[q] = 1; if (!J.reduit) eclats(J, J.bxX[q], YB + 20, "#FFE38A", 12, 120);
        if (chg && !J.vu.commande) { J.vu.commande = 1; annoncer(J, "📦 Nouvelle commande !<small>Une boîte pleine part, une autre couleur prend sa place : regarde bien les boîtes</small>", 3.6); }
        else if (!J.vu.livree) { J.vu.livree = 1; astuce("📦 Boîte pleine : livrée !<small>Une boîte vide prend sa place</small>", 2); } }
      else if (ty === "boite") { const q = +a[1]; if (J.son) J.son.boite(); J.bxA[q] = 1; const B = S.bx[q];
        annoncer(J, (q === 3 ? "🌿 Une 3e boîte !" : "🍋 Une 4e boîte !") + "<small>" + (B ? NOM_B(B.c) : "") + " · un nouvel aiguillage apparaît " + (q === 3 ? "à droite" : "à gauche") + "</small>", 3.4); }
      else if (ty === "sort") { if (a[1] === "emballe" && J.son) J.son.emballe(); }
      else if (ty === "vague") { J.vague = 1; if (J.son) J.son.vague(); if (!J.vu.vague) { J.vu.vague = 1; annoncer(J, "⚡ Une vague de commandes !<small>Les bonbons se suivent de près pendant quelques secondes</small>", 3); } else astuce("⚡ Vague !", 1.2); }
      else if (ty === "calme") J.vague = 0;
      else if (ty === "bloc") { const w = +a[1], h = +a[2], P = SW_POS[w]; J.blkA[w] = 1; if (J.son) J.son.bloc(); if (!J.reduit) eclats(J, P[0], P[1] + 12, "#8A4A22", 6, 70); vibrer(20);
        let n = 0; for (let k = 0; k < 3; k++) if (S.blk[k]) n++;
        if (!J.vu.bloc) { J.vu.bloc = 1; annoncer(J, "🧱 Un bloc de chocolat !<small>Il coince l'aiguillage : touche-le pour le casser, un toucher par carreau</small>", 3.6); }
        else if (h > 1 && !J.vu.gros) { J.vu.gros = 1; annoncer(J, "🧱 Un gros bloc !<small>" + h + " carreaux : touche " + h + " fois pour libérer l'aiguillage</small>", 3.2); }
        else if (n > 1 && !J.vu.deux) { J.vu.deux = 1; annoncer(J, "🧱🧱 Des blocs partout !<small>Deux à la fois, jusqu'à 3 carreaux : casse-les avant d'en avoir besoin</small>", 3.4); } }
      else if (ty === "casse") { const w = +a[1], fin = a[2] === "0", P = SW_POS[w]; J.flashSw[w] = .3; J.nG++; if (J.son) J.son.casse(fin); eclats(J, P[0], P[1], fin ? "#FFE3B0" : "#8A4A22", fin ? 12 : 7, fin ? 140 : 100);
        if (fin) flot(J, "✔", P[0], P[1] - 26, "#FFE3B0"); }
    }
    E2.length = 0;
  }
  let HUD_K = "";
  function maj(force) {
    const J = JEU, S = J.S; if (!S) return;
    const n = M.points(S), k = n + "|" + S.vies + "|" + S.livrees; if (k === HUD_K && !force) return; HUD_K = k;
    const q = s => J.o.querySelector(s);
    q(".cho-n").textContent = "🍬 " + mille(n); q(".cho-b").textContent = "📦 " + S.livrees; q(".cho-v").textContent = "❤️".repeat(Math.max(0, S.vies)) + "🤍".repeat(Math.max(0, VIES - Math.max(0, S.vies)));
  }
  function finir() {
    const J = JEU, S = J.S; J.etat = "fin"; J.file = [];
    const n = M.points(S), ancien = +lire(CLE_RECORD) || 0, apercu = !!window.__CHO_SANS_ENVOI, record = n > ancien; if (record && !J.test && !apercu) ecrire(CLE_RECORD, String(n));
    message('<span class="cho-k">' + (S.fin ? "🍬 La chaîne s'arrête" : "🏁 Partie arrêtée") + '</span><b class="cho-nn">🍬 ' + mille(n) + " bonbon" + (n > 1 ? "s" : "") + "</b><span>⏱ " + duree(S.t * PAS) + " · 📦 " + pluriel(S.livrees, "boîte") + " livrée" + (S.livrees > 1 ? "s" : "") + "</span>" +
      (S.dores ? "<span>✨ " + S.dores + " bonbon" + (S.dores > 1 ? "s dorés" : " doré") + " (+" + S.dores * M.DORE + ")</span>" : "") +
      "<span>" + (record ? (ancien ? "🏆 Nouveau record ! (avant : " + mille(ancien) + ")" : "🏁 Ta première partie") : "Record du mois : " + mille(ancien) + " bonbons") + "</span>" +
      (apercu || J.test || typeof htmlProchainMJ !== "function" ? "" : htmlProchainMJ("chocolaterie", n, ancien)) +   // 🎯 prochain palier (Théo, 12/12/2026 ; js/9-minijeux.js)
      '<small class="cho-env">' + (apercu ? "Aperçu : cette partie n'est envoyée nulle part." : "⏳ Envoi de ta partie…") + "</small>" +
      '<span class="cho-bts"><button type="button" class="cho-rejouer">↻ Rejouer</button><button type="button" class="cho-fermer">Fermer</button></span>' +
      (typeof sigLien === "function" && !apercu ? sigLien("grand · chocolaterie", "🍬 La chaîne à bonbons (grand jeu)") : ""), 999, true);   // 🐞 10/12 (Théo) : « Un souci ? », discret, sous le résultat (js/signaler.js), jamais en aperçu admin
    J.msgFile = [];
    J.o.querySelector(".cho-rejouer").addEventListener("click", () => { message("", 0); demarrer(); });
    J.o.querySelector(".cho-fermer").addEventListener("click", () => fermerChocolaterie());
    if (!J.test) envoyer(S, codeGestes(J));
  }
  async function envoyer(S, gestes) {
    const J = JEU; if (J) J.envoye = true;
    if (window.__CHO_SANS_ENVOI || S.t < 60) return;   // aperçu admin : la partie ne part jamais au serveur
    const el = () => JEU && JEU.S === S ? document.querySelector(".cho-msg.fin .cho-env") : null;
    const dire = txt => { const e0 = el(); if (e0) e0.textContent = txt; else if (JEU && JEU.etat === "jeu") { message("Partie précédente : " + esc2(txt), 3.5); JEU.msgImp = true; } else { try { if (typeof toast === "function") toast("Partie précédente : " + txt); } catch (x) { /* hors appli */ } } };
    const d = S.depart ? await S.depart : null;
    if (!d || !d.ok) { dire("⚠️ " + (d && d.message ? d.message + " Elle ne compte pas." : "Le départ de cette partie n'a pas été noté (pas de réseau) : elle ne compte pas. Rejoue avec du réseau.")); return; }
    if (S.tard || S.jeton !== d.jeton) { dire("⚠️ Le départ est arrivé trop tard : cette partie ne compte pas. Rejoue."); return; }
    let r = null;
    try { r = typeof posterAdmin === "function" ? await posterAdmin({ action: "chocolaterie", op: "partie", bonbons: M.points(S), mois: S.mois || MOIS_K, jeton: d.jeton, gestes, regles: 2, app: typeof appareilJeu === "function" ? appareilJeu() : "" }, 25000) : null; } catch (e) { r = null; }
    if (r && r.ok) {
      dire("✅ " + (r.message || "Partie enregistrée.") + (typeof r.total === "number" && Array.isArray(r.paliers) ? " · la vitrine : " + mille(r.total) + " / " + mille(r.paliers[r.paliers.length - 1]) + " bonbons" : "") + (r.manque ? " · " + r.manque : "") + (r.mesEssais > 0 ? " · ✋ " + (typeof texteEssais === "function" ? texteEssais(r.mesEssais) : r.mesEssais + " essais") + " ce mois-ci" : ""));
      try { if (typeof chargerMJ === "function") chargerMJ(true); } catch (x) { /* plus tard */ } }
    else dire("⚠️ " + (r && r.erreur === "reseau" ? "Pas de réseau : cette partie n'est pas partie. Rejoue quand le réseau revient." : (r && r.message) || "Le serveur n'a pas reçu cette partie : rejoue."));
  }

  /* ---------- le dessin d'une image ---------- */
  /** tout ce qui se dessine une fois (pendant l'écran d'accueil : une petite image par image, jamais tout d'un coup) */
  const A_PREPARER = [["fond", fond], ["t00", J => tubes(J, 0, 0)], ["t01", J => tubes(J, 0, 1)], ["t11", J => tubes(J, 1, 1)], ["riv", riviere], ["cad", cadran], ["fl", fleche], ["eng", engrenage], ["bk1", J => blocChoco(J, 1)], ["bk2", J => blocChoco(J, 2)], ["bk3", J => blocChoco(J, 3)],
    ["d", J => bonbon(J, 0, 1)], ["e", J => bonbon(J, 0, 2)]].concat([0, 1, 2, 3, 4].map(c => ["c" + c, J => bonbon(J, c, 0)]), [0, 1, 2, 3, 4].map(c => ["b" + c + "0", J => boite(J, c, 0)]), [0, 1, 2, 3, 4].map(c => ["b" + c + "1", J => boite(J, c, 1)]));
  function prechauffer(J) { for (const [cle, f] of A_PREPARER) if (!J.couches[cle]) { J.couches[cle] = f(J); return; } }
  const img = (J, cle) => { let c = J.couches[cle]; if (!c) { const a = A_PREPARER.find(x => x[0] === cle); c = J.couches[cle] = a[1](J); } return c; };
  const spriteB = (b, S) => b.k === 1 ? "d" : b.k === 2 && !M.vue(b) ? "e" : "c" + b.c;
  function dessiner(J, ts, dt) {
    const g = J.g, S = J.S || J.S0, dpr = J.dpr, s = J.s, fr = clamp(J.acc / PAS, 0, 1), anime = !J.reduit && J.etat === "jeu" && !J.pause;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.drawImage(img(J, "fond"), 0, 0, J.W, J.H);
    const sh = J.secousse > 0 && !J.reduit ? J.secousse * 4 : 0;
    g.setTransform(dpr * s, 0, 0, dpr * s, dpr * (J.ox + (sh ? (Math.random() - .5) * sh : 0)), dpr * (J.oy + (sh ? (Math.random() - .5) * sh : 0)));
    { const I = window.incursionDe && incursionDe(202710); if (I) I.dessiner(g, J, ts); }   // 🌀 la 4e semaine : le Monde à l'envers sur les murs de l'atelier (décor seulement)
    // la rivière de chocolat (elle coule doucement vers la droite)
    if (anime) J.riv = (J.riv + dt * 26) % 120;
    const R = img(J, "riv"); g.drawImage(R, -120 + J.riv - 120, 612, 480, 34); g.drawImage(R, 360 - 120 + J.riv - 120, 612, 480, 34);
    // les engrenages de la machine et le bonbon qui attend dans le hublot
    if (anime) J.rot += dt * (J.vague ? 4 : 1.6);
    for (const [u, v, sg] of [[112, 36, 1], [248, 36, -1]]) { g.save(); g.translate(u, v); g.rotate(J.rot * sg); g.drawImage(img(J, "eng"), -16, -16, 32, 32); g.restore(); }
    if (S.suiv && J.etat !== "intro") { const B = S.suiv, attente = Math.max(0, S.prochain - S.t), tremble = attente < 12 && anime ? Math.sin(ts * 60) * 1.2 : 0;
      g.drawImage(img(J, B.k === 1 ? "d" : B.k === 2 ? "e" : "c" + B.c), HUBLOT[0] - 30 + tremble, HUBLOT[1] - 27, 60, 54); }
    // les voyants de la machine (ils s'allument en vague)
    for (let i = 0; i < 3; i++) rond(g, 158 + i * 22, 122, 3.2, J.vague && Math.floor(ts * 8 + i) % 2 ? "#FF5F6A" : "#7A2A3A");
    // les tubes (selon les aiguillages installés)
    g.drawImage(img(J, "t" + (S.act[1] ? 1 : 0) + (S.act[2] ? 1 : 0)), 0, 0, 360, 640);
    // le chemin doré : là où ira le prochain bonbon (en partant de l'aiguillage du haut)
    { const c1 = S.sw[0], s2 = S2[c1], q = 2 * c1 + (M.coupe(S, c1) ? S.sw[1 + c1] : 0), bx = boxX(S, q);
      g.lineCap = "round"; g.strokeStyle = "rgba(255,214,110,.5)"; g.lineWidth = 9; g.beginPath(); g.moveTo(E[0], E[1]); g.lineTo(S1[0], S1[1]); g.lineTo(s2[0], s2[1]); g.lineTo(bx, YB + 4); g.stroke();
      g.strokeStyle = "rgba(255,240,190,.85)"; g.lineWidth = 2.5; g.stroke();
      // l'autre aiguillage du bas (pas sur le chemin) montre aussi son côté, plus discret
      const o = 1 - c1; if (M.coupe(S, o)) { const qo = 2 * o + S.sw[1 + o]; g.strokeStyle = "rgba(255,214,110,.28)"; g.lineWidth = 6; g.beginPath(); g.moveTo(S2[o][0], S2[o][1]); g.lineTo(BX4[qo], YB + 4); g.stroke(); } }
    // les boîtes (elles glissent à leur place ; une nouvelle commande monte du sol) et leur remplissage
    for (let q = 0; q < 4; q++) { const B = S.bx[q]; if (!B) continue;
      const cx = boxX(S, q), w = boxW(S, q); J.bxX[q] += clamp(cx - J.bxX[q], -dt * 260, dt * 260);
      if (J.bxV[q] !== B.k * 10 + B.c) { if (J.bxV[q] >= 0 || J.etat === "jeu") J.bxA[q] = Math.max(J.bxA[q], J.bxV[q] >= 0 ? 1 : 0); J.bxV[q] = B.k * 10 + B.c; }
      if (J.bxA[q] > 0) J.bxA[q] = Math.max(0, J.bxA[q] - dt * (J.reduit ? 99 : 2.6));
      const mont = J.reduit ? 0 : J.bxA[q] * J.bxA[q] * 60, x0 = J.bxX[q] - w / 2, er = J.bxErr[q] > 0 ? (J.bxErr[q] -= dt) : 0;
      g.globalAlpha = 1 - J.bxA[q] * .6; g.drawImage(img(J, "b" + B.c + (w > 100 ? 1 : 0)), x0 - 4 + (er > 0 && !J.reduit ? Math.sin(ts * 70) * 3 : 0), YB - 4 + mont, w + 8, BH + 8); g.globalAlpha = 1;
      // la jauge, dans l'ouverture de la boîte : 4 bonbons à mettre (ronds pleins = déjà dedans)
      for (let i = 0; i < M.BESOIN; i++) { const px = J.bxX[q] + (i - 1.5) * 14, py = YB + 10.5 + mont; rond(g, px, py, 4.6, i < B.n ? COUL[B.c].col : "rgba(255,255,255,.16)", i < B.n ? COUL[B.c].clair : "rgba(255,255,255,.4)", 1.2); }
      if (er > 0) { g.strokeStyle = "rgba(255,60,60," + Math.min(1, er * 2).toFixed(2) + ")"; g.lineWidth = 4; rr(g, x0 - 2, YB - 2 + mont, w + 4, BH + 4, 10); g.stroke(); } }
    // les aiguillages : le cadran, sa flèche (elle tourne vers le côté choisi), un éclair quand on le touche ; le tout premier aiguillage à basculer fait signe
    for (let a = 0; a < 3; a++) { if (!S.act[a]) continue; const P = SW_POS[a], cible = angleSw(S, a, S.sw[a]); let da = cible - J.ang[a]; J.ang[a] += J.reduit ? da : clamp(da, -dt * 16, dt * 16);
      g.drawImage(img(J, "cad"), P[0] - 30, P[1] - 30, 60, 60);
      g.save(); g.translate(P[0], P[1]); g.rotate(J.ang[a]); g.drawImage(img(J, "fl"), -30, -30, 60, 60); g.restore();
      if (S.blk[a]) { const h = Math.min(3, S.blk[a]), w = bkW(h), c = J.blkA[a] > 0 ? (J.blkA[a] -= dt * 4) : 0, dy = J.reduit || c <= 0 ? 0 : -c * c * 90;
        g.drawImage(img(J, "bk" + h), P[0] - w / 2 - 3, P[1] - BK_H / 2 - 3 + dy, w + 6, BK_H + 10); }
      if (J.flashSw[a] > 0) { J.flashSw[a] -= dt; rond(g, P[0], P[1], SW_R + 4 + (1 - J.flashSw[a] / .3) * 10, null, "rgba(255,240,180," + (J.flashSw[a] * 3).toFixed(2) + ")", 3); } }
    // les bonbons : dans le tube, puis ils tombent dans leur boîte (ou rebondissent, en rouge, s'ils se sont trompés de boîte)
    for (const b of S.bonbons) {
      if (b.st) { const u = Math.min(1, (S.t - b.t1 + fr) / 24), q = b.q, ex = J.eff[b.id], x0 = J.bxX[q] || 180;
        if (ex === 2) { g.globalAlpha = 1 - u; g.drawImage(img(J, spriteB(b, S)), x0 - 20 + u * 26, YB - 18 - Math.sin(u * 3.14) * 40, 40, 36); g.globalAlpha = 1; }
        else { g.globalAlpha = 1 - u; const k = 1 - u * .4; g.drawImage(img(J, spriteB(b, S)), x0 - 20 * k, YB - 16 + u * 22, 40 * k, 36 * k); g.globalAlpha = 1; }
        continue; }
      const dd = b.d + S.v * fr * (S.fin ? 0 : 1), p = posB(S, b, Math.min(dd, M.LT)), rot = b.k === 1 && !J.reduit ? ts * 3 : 0;
      if (b.k === 2 && M.vue(b) && b.d - S.v < M.REVELE * 1.6 && !J.vu["p" + b.id]) { J.vu["p" + b.id] = 1; eclats(J, p[0], p[1], "#B9B2D6", 8, 90); }
      if (rot) { g.save(); g.translate(p[0], p[1]); g.rotate(rot); g.drawImage(img(J, spriteB(b, S)), -20, -18, 40, 36); g.restore(); }
      else g.drawImage(img(J, spriteB(b, S)), p[0] - 20, p[1] - 18, 40, 36); }
    if (J.etat === "jeu" && !J.nG && S.t < M.T_MENTHE) { const bb = S.bonbons.find(b => !b.st && b.d < M.LA && b.k === 0), q = bb ? M.place(S, bb.c) : -1;
      if (bb && q >= 0 && (q >> 1) !== S.sw[0]) { const p = J.reduit ? .6 : .5 + .5 * Math.sin(ts * 7); rond(g, S1[0], S1[1], SW_R + 8 + p * 8, null, "rgba(255,255,255," + (.4 + p * .5).toFixed(2) + ")", 3);
        g.font = "26px system-ui,sans-serif"; g.textAlign = "center"; g.fillText("👆", S1[0] + 42, S1[1] + 34 + p * 4); } }
    // les éclats et les textes qui montent
    for (const q of J.parts) { if (q.v <= 0) continue; g.globalAlpha = Math.min(1, q.v * 2); g.fillStyle = q.c; g.fillRect(q.x - q.r, q.y - q.r, 2 * q.r, 2 * q.r); }
    g.globalAlpha = 1; g.textAlign = "center"; g.lineJoin = "round";
    for (let q = J.flots.length - 1; q >= 0; q--) { const fl = J.flots[q]; fl.v += dt; const u = fl.v / 1.1; if (u >= 1) { J.flots.splice(q, 1); continue; }
      g.globalAlpha = 1 - u * u; g.font = "900 " + (fl.gros ? 21 : 17) + "px system-ui,sans-serif"; g.lineWidth = 4; g.strokeStyle = "rgba(30,8,18,.9)"; g.strokeText(fl.txt, fl.x, fl.y - u * 40); g.fillStyle = fl.c; g.fillText(fl.txt, fl.x, fl.y - u * 40); }
    g.globalAlpha = 1;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (J.flash > 0) { g.fillStyle = "rgba(255,60,60," + (Math.max(0, J.flash) * .2).toFixed(3) + ")"; g.fillRect(0, 0, J.W, J.H); }
  }
  function styleCHO() {
    if (document.getElementById("cho-style")) return;
    const s = document.createElement("style"); s.id = "cho-style";
    s.textContent = ".cho-ov{position:fixed;inset:0;z-index:9000;background:#1A0812;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden;color:#FFF4EA;font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
      ".cho-cv{position:absolute;inset:0;width:100%;height:100%;display:block}.cho-ov.en-pause .cho-cv{visibility:hidden}.cho-rep{margin-top:8px;padding:10px 16px;border-radius:12px;border:0;background:#FFD27A;color:#3A1A05;font:800 15px system-ui,sans-serif}" +
      ".cho-hud{position:absolute;top:calc(env(safe-area-inset-top,0px) + 8px);left:10px;right:10px;display:flex;align-items:center;gap:6px;pointer-events:none;font:800 15px/1 system-ui,sans-serif;z-index:3}" +
      ".cho-hud>span{background:rgba(30,8,20,.92);border:1px solid #7A4A2A;color:#FFF4EA;padding:7px 10px;border-radius:999px;font-variant-numeric:tabular-nums;white-space:nowrap}.cho-n{color:#FFD86A!important}.cho-v{margin-left:auto}" +
      ".cho-x{pointer-events:auto;width:38px;height:38px;flex:none;border-radius:50%;border:1px solid #7A4A2A;background:rgba(30,8,20,.94);color:#FFF4EA;font-size:15px}" +
      ".cho-msg{position:absolute;left:50%;top:60px;transform:translate(-50%,0) scale(.94);opacity:0;transition:opacity .18s,transform .18s;pointer-events:none;z-index:4;text-align:center;width:max-content;max-width:min(94vw,380px);" +
      "font:700 15px/1.3 system-ui,sans-serif;color:#FFF4EA;background:rgba(36,10,24,.96);border:1px solid #B8863A;border-radius:14px;padding:8px 12px}" +
      ".cho-msg.on{opacity:1;transform:translate(-50%,0) scale(1)}.cho-msg:not(.on){visibility:hidden}" +
      ".cho-msg.fin{top:50%!important;transform:translate(-50%,-50%)!important;pointer-events:auto;padding:18px 16px;max-height:calc(100% - 80px);overflow-y:auto;width:min(92vw,380px)}.cho-msg.fin>span{display:flex;flex-direction:column;gap:7px;align-items:center}" +
      ".cho-msg small{display:block;font:600 13px/1.35 system-ui,sans-serif;color:#F2DCCB}" +
      ".cho-k{font:700 12px system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#FF9AC4}.cho-nn{font:800 42px/1 system-ui,sans-serif;color:#FFD86A}" +
      ".cho-bts{display:flex!important;flex-direction:row!important;gap:10px;margin-top:6px}.cho-bts button,.cho-go{min-width:110px;min-height:44px;padding:12px 16px;border-radius:12px;border:1px solid #7A4A2A;background:#3A1426;color:#FFF4EA;font:800 15px system-ui,sans-serif}" +
      ".cho-bts .cho-rejouer,.cho-go{background:#FFD27A;border-color:#C99A2A;color:#3A1A05}" +
      ".cho-intro{position:absolute;inset:0;z-index:5;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(20,6,14,.62)}.cho-intro.on{display:flex}" +
      ".cho-carte{display:flex;flex-direction:column;gap:10px;align-items:center;max-width:360px;max-height:100%;overflow-y:auto;background:rgba(40,12,28,.97);border:1px solid #B8863A;border-radius:16px;padding:20px 18px;text-align:center}" +
      ".cho-titre{font:800 25px/1.15 Georgia,'Times New Roman',serif;color:#FFD27A;letter-spacing:.01em}.cho-carte p{margin:0;color:#F6E6DA;font:500 14px/1.4 system-ui,sans-serif}" +
      ".cho-carte ul{margin:0;padding:0 0 0 18px;text-align:left;display:grid;gap:6px;font:500 13.5px/1.4 system-ui,sans-serif;color:#F6E6DA}" +
      ".cho-base{font:600 13.5px/1.4 system-ui,sans-serif!important;color:#FFF4EA!important}.cho-pal{font:700 13.5px/1.4 system-ui,sans-serif!important;color:#FFD27A!important}.cho-plus{text-align:left;color:#F6E6DA;font:500 13px/1.4 system-ui,sans-serif;align-self:stretch}.cho-plus summary{cursor:pointer;font-weight:700;min-height:28px}" +
      ".cho-carte small{color:#E8D2C2;font:600 12.5px/1.35 system-ui,sans-serif}.cho-geste{font:700 14.5px/1.4 system-ui,sans-serif!important;color:#FFC0DA!important}" +
      ".cho-tourne{position:absolute;inset:0;z-index:8;display:none;align-items:center;justify-content:center;text-align:center;padding:20px;background:rgba(20,6,14,.96);font:800 20px/1.3 system-ui,sans-serif;color:#FFF4EA}" +
      "@media (orientation:landscape) and (pointer:coarse) and (max-height:560px){.cho-tourne{display:flex}}" +
      "@media (max-width:374px){.cho-hud{gap:4px;font-size:13px}.cho-hud>span{padding:6px 7px}}body.cho-ouvert>*:not(.cho-ov){visibility:hidden;content-visibility:hidden}@media (prefers-reduced-motion:reduce){.cho-msg{transition:none}}";
    document.head.appendChild(s);
  }

  window.ouvrirChocolaterie = ouvrirChocolaterie; window.fermerChocolaterie = fermerChocolaterie;
  // accès de test : seulement sous un navigateur de test (navigator.webdriver) ; jamais chez un joueur
  if (!(typeof navigator !== "undefined" && navigator.webdriver)) return;
  window.__CHO = () => JEU;
  window.__CHO_MOTEUR = M;
  window.__CHO_SIM = (niv, graine, maxS, gr) => simuler(niv, graine, maxS, gr);
  window.__CHO_PILOTE = (niv, graine) => { if (JEU) { JEU.auto = niv ? pilote(niv, graine) : null; JEU.sansGarde = !!niv; } };
  window.__CHO_NIVEAUX = NIVEAUX;
  /** saute au temps « sec » (pilote « exact », partie marquée « de test » : jamais envoyée) */
  window.__CHO_ALLER = sec => { const J = JEU, S = J && J.S; if (!S) return; J.test = true; if (S.g === null) S.g = M.semer("test"); const p = pilote("exact", 3); while (S.t < sec * 60 && !S.fin) { const g = p(S); M.pas(S, g); lireEv(J, S); } S.vies = VIES;
    J.msgFile = []; J.flots = []; for (const q of J.parts) q.v = 0; message("", 0); J.dernier = 0; J.acc = 0; J.bxA = [0, 0, 0, 0]; J.bxErr = [0, 0, 0, 0]; for (let q = 0; q < 4; q++) if (S.bx[q]) J.bxX[q] = boxX(S, q);
    J.ang = [0, 1, 2].map(a => angleSw(S, a, S.sw[a])); J.vu.dore = J.vu.dore || S.dor1; J.vu.emballe = J.vu.emballe || S.emb1; J.blkA = [0, 0, 0]; J.nG = 1; J.recordPasse = M.points(S) > J.record; maj(true); };
  window.__CHO_GEO = { E, S1, S2, YB, BX4, BX2, SW_POS, TOUCHE_R, HUBLOT };
})();
