/* Versus · 🎩 LE CHAT SOUS LES TASSES (petit jeu de mars 2027, du 8 à la fin du mois · univers « Le pays des merveilles ») · base commune : js/23-pj.js
   Le geste : SUIVRE DES YEUX, PUIS TOUCHER. Au goûter du chapelier, le chat se cache sous une tasse retournée ; les tasses se mélangent
   (deux à deux, l'une passe devant, l'autre derrière) ; quand elles s'arrêtent, touche la tasse du chat.
   · Montée (Théo, 06/12/2026 : « trop facile sur les 10 premières manches, impossible dès la 12e ; il faut pouvoir aller jusqu'à 30, 40
     avec beaucoup de difficulté, mais faisable pour l'œil humain ») : ça se corse dès la 3e manche puis à chaque manche, sans mur :
     4 tasses (manches 1-2), 5 (3-4), 6 (5-8), 7 dès la 9e ; 6 échanges, puis 2 de plus par manche jusqu'à 14 (5e), puis un de plus toutes les
     2 manches (20 au plus, 17e) ; deux échanges à la fois dès la 3e, trois dès la 5e, de plus en plus souvent ; le chat s'efface à la 4e (son
     sourire seul au départ), plus rien au départ dès la 6e (son sourire le trahit un instant en plein mélange, tout arrêté, de 0,65 s à 0,4 s) ;
     des tasses repeintes dès la 2e, par vagues dès la 7e, toutes d'un coup dès la 10e. Les 1res manches de chaque nouveauté : M.PALIERS.
   · Sans fin plate (Théo, 08/12/2026 : « j'arrive pas à perdre… je suis déjà à 21, c'est toujours la même chose ») : les manches 1 à 17
     n'ont pas changé ; dès la 18e, TOUT continue de monter à chaque manche : un échange de plus par manche (sans plafond : 21, 22… 43 à la
     40e), des échanges plus vifs (0,28 s → 0,24 s à la 25e), trois échanges à la fois presque toujours (0,95 dès la 21e), une repeinture de
     plus toutes les 2 manches, plus souvent toutes d'un coup, et le sourire plus bref (0,41 s à la 22e → 0,3 s dès la 32e ; jamais absent :
     c'est le seul moyen de savoir où est le chat). Pas de 8e tasse (trop étroites à 390 px, et 8 couleurs ne suffiraient plus) ni de tasses
     plus rapides (à 30 images/s, elles « sauteraient »).
   · Toujours faisable à l'œil (contrôle image par image, outils-tests/tpj-mars.js, jusqu'à la manche 45) : une tasse ne file jamais à plus
     de 780 px/s (un long échange prend le temps qu'il faut), un échange dure au moins 0,28 s (0,24 s dès la 25e), la tasse qui passe devant descend nettement
     (jamais sur une tasse arrêtée), une repeinture se fait tasses ARRÊTÉES (un court arrêt, l'étincelle ✨, puis la nouvelle couleur), deux
     tasses n'ont jamais la même couleur, et un à-coup du téléphone ralentit le jeu un instant au lieu de faire sauter les tasses (pasMax).
     Aucun compte à rebours : on touche quand on veut.
   · Score = trouvailles ; une erreur = une vie (3 vies).
   · Chaque manche (départ du chat ET mélange) dépend de la graine du mois et de l'instant exact (à la milliseconde) de ton toucher
     d'avant (Théo, 05/12/2026 : « c'est toujours le même pattern ») : deux parties ne se ressemblent jamais, et recopier les réponses d'un autre ne sert à rien. Le serveur rejoue la partie avec tes touchers
     (app_scripts/versus/PJ_Tasses.js, copie exacte du bloc MOTEUR). */
"use strict";

/* <<MOTEUR-TASSES · copie EXACTE dans app_scripts/versus/PJ_Tasses.js (test : outils-tests/tpj-mars.js). Que des entiers (ms, places). */
function pjMoteurTasses_() {
  const VIES = 3, DEBUT = 800, BAISSE = 350, INDICE = 650, REVELE = 1100, FINR = 1000, COULEURS = 8, REPOS = 260, DMIN = 240, IMIN = 300;
  /** la montée (Théo, 06/12/2026 : « trop facile sur les 10 premières manches, impossible dès la 12e ; il faut pouvoir aller jusqu'à 30, 40
      avec beaucoup de difficulté, mais faisable pour l'œil humain ») : ça se corse dès la 3e manche et ça monte à chaque manche, sans mur ;
      ce qui rend le suivi IMPOSSIBLE à l'œil est banni à toute manche : une tasse ne file jamais à plus de 780 px/s (sur la toile de 320 px :
      un long échange prend le temps qu'il faut), un échange dure au moins 0,28 s (0,24 s dès la 25e), et une tasse n'est repeinte que tasses
      ARRÊTÉES. Théo, 08/12/2026 (« je suis déjà à 21, c'est toujours la même chose ») : manches 1 à 17 inchangées, puis tout continue de
      monter à chaque manche (échanges sans plafond) */
  const nbTasses = k => k < 2 ? 4 : k < 4 ? 5 : k < 8 ? 6 : 7;                         // 4 tasses (manches 1-2), 5 (3-4), 6 (5-8), 7 (dès la 9e)
  const duree = k => k < 17 ? Math.max(280, 460 - 20 * k) : Math.max(DMIN, 280 - 5 * (k - 16));   // ms du plus court échange (deux voisines) : 0,46 s → 0,28 s (10e manche), puis dès la 18e un peu plus vif à chaque manche, 0,24 s au plus court (25e) ; les longs échanges restent bornés par la vitesse
  const vitesse = k => 780;                                                             // px/s au plus vif d'un échange, à toute manche (l'œil suit : à 60 images/s, une tasse avance d'un tiers d'écart par image au plus ; plus vite, un téléphone à 30 images/s ferait « sauter » les tasses)
  const nbEch = k => k < 5 ? 6 + 2 * k : k < 17 ? 14 + Math.floor((k - 4) / 2) : 20 + (k - 16);   // échanges par manche : 6, 8, 10, 12, 14 (5e), puis un de plus toutes les 2 manches (20 à la 17e), puis un de plus à CHAQUE manche, sans plafond
  const mode = k => k < 3 ? 0 : k < 5 ? 1 : 2;                                          // 0 le chat se montre, 1 son sourire seul (4e manche), 2 rien : le sourire en plein mélange (6e)
  const montre = k => k < 3 ? 1300 - 120 * k : k < 5 ? 800 : 600;                       // ms où le chat (ou son sourire) se montre au départ
  const doubles = k => k < 2 ? 0 : k < 17 ? Math.min(0.85, 0.3 + 0.07 * (k - 2)) : Math.min(0.95, 0.85 + 0.01 * (k - 16));   // chance d'un 2e échange à la fois (dès la 3e manche ; 0,85 à la 10e, puis +0,01 par manche dès la 18e, 0,95 à la 27e)
  const triples = k => k < 4 ? 0 : Math.min(k < 17 ? 0.8 : 0.95, 0.15 + 0.05 * (k - 4));   // chance d'un 3e (dès la 5e ; 0,8 à la 18e, puis jusqu'à 0,95 à la 21e)
  const peintures = k => k < 1 ? 0 : k < 17 ? Math.min(6, 1 + Math.floor(k / 3)) : 6 + Math.floor((k - 15) / 2);   // repeintures par manche (dès la 2e) : 1, 2 (4e), 3 (7e)… 6 (16e), puis une de plus toutes les 2 manches (7 à la 18e)
  const vague = k => k < 6 ? 0 : Math.min(0.5, 0.25 + 0.03 * (k - 6));                 // une repeinture touche plusieurs tasses (dès la 7e)
  const toutes = k => k < 9 ? 0 : Math.min(k < 17 ? 0.45 : 0.6, 0.15 + 0.03 * (k - 9));   // … ou toutes d'un coup (dès la 10e ; jusqu'à 0,6 à la 25e)
  const indice = k => k < 6 ? INDICE : k < 22 ? Math.max(400, INDICE - 15 * (k - 5)) : Math.max(IMIN, 400 - 10 * (k - 21));   // ms du sourire en plein mélange : 0,65 s, puis plus bref (0,41 s à la 22e, puis 10 ms de moins par manche, 0,3 s au plus court dès la 32e ; jamais absent : c'est le seul moyen de savoir où est le chat)
  /** ms d'un échange de d places entre N tasses à la manche k : le plus vif de la course (1,5 × la moyenne) ne dépasse jamais vitesse(k) */
  const dureeDe = (k, N, d) => Math.max(duree(k), Math.ceil(450000 * d / (N * vitesse(k))));
  /** la 1re manche (0 = la 1re) de chaque nouveauté, pour les bulles */
  const premiere = f => { let k = 0; while (k < 200 && !f(k)) k++; return k; };
  const PALIERS = { quatre: premiere(k => nbTasses(k) >= 4), peint: premiere(k => peintures(k) > 0), doubles: premiere(k => doubles(k) > 0), cinq: premiere(k => nbTasses(k) >= 5),
    sourire: premiere(k => mode(k) >= 1), six: premiere(k => nbTasses(k) >= 6), rien: premiere(k => mode(k) >= 2),
    triples: premiere(k => triples(k) > 0), vague: premiere(k => vague(k) > 0), sept: premiere(k => nbTasses(k) >= 7), toutes: premiere(k => toutes(k) > 0),
    vif: premiere(k => duree(k) < 280), eclair: premiere(k => indice(k) < 400) };
  /** une repeinture de plusieurs tasses (ids) : chacune prend une couleur qui n'est sur aucune autre tasse et qui n'est pas la sienne
      (8 couleurs, 7 tasses au plus : il en reste toujours au moins une de plus que de tasses repeintes, donc c'est toujours possible) */
  function repeindre(coul, ids, r) {
    const garde = []; for (let i = 0; i < coul.length; i++) if (ids.indexOf(i) < 0) garde.push(coul[i]);
    const pool = []; for (let q = 0; q < COULEURS; q++) if (garde.indexOf(q) < 0) pool.push(q);
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)), x = pool[i]; pool[i] = pool[j]; pool[j] = x; }
    for (const id of ids) { let j = 0; while (pool[j] === coul[id]) j++; coul[id] = pool[j]; pool.splice(j, 1); }
  }
  /** les échanges d'un pas : le 1er entre n'importe quelles tasses, puis jusqu'à 2 autres, chacun dans une plage de places libre
      (jamais à cheval sur un autre échange : leurs tasses ne se croisent jamais) */
  function paires3(N, k, r) {
    const a = Math.floor(r() * N), b = (a + 1 + Math.floor(r() * (N - 1))) % N, l = [[a, b]], nb = 1 + (r() < doubles(k) ? 1 : 0) + (r() < triples(k) ? 1 : 0);
    while (l.length < nb) {
      const pris = []; for (let i = 0; i < N; i++) pris.push(false);
      for (const p of l) for (let i = Math.min(p[0], p[1]); i <= Math.max(p[0], p[1]); i++) pris[i] = true;
      const plages = []; let d = -1; for (let i = 0; i <= N; i++) { if (i < N && !pris[i]) { if (d < 0) d = i; } else { if (d >= 0 && i - d >= 2) plages.push([d, i - 1]); d = -1; } }
      if (!plages.length) break;
      const g = plages[Math.floor(r() * plages.length)], n = g[1] - g[0] + 1, c = g[0] + Math.floor(r() * n), e = g[0] + (c - g[0] + 1 + Math.floor(r() * (n - 1))) % n;
      l.push([c, e]);
    }
    return l;
  }
  /** la manche k (0 = la 1re), qui commence à T0 : tout est tiré de la graine, sauf la tasse de départ du chat (l'instant du toucher d'avant).
      Chaque pas : ses échanges (en même temps), sa durée d (selon le plus long), puis, s'il y a une repeinture, un arrêt de REPOS ms où les
      couleurs changent (tasses immobiles) */
  function manche(E, k, T0) {
    const r = pjAlea_(E.graine + '·manche·' + k + '·' + E.dernier), N = nbTasses(k), D = duree(k), K = nbEch(k), md = mode(k), M = montre(k), I = indice(k), pos = [], coul = [];
    for (let i = 0; i < N; i++) { pos.push(i); coul.push((i + k) % COULEURS); }
    const depart = Math.floor(r() * N), chat = pos[depart], pas = [], h = md === 2 ? Math.floor(K / 4) : -1, nbP = peintures(k);
    let t = T0 + M + BAISSE, peint = 0, th = 0;
    for (let s = 0; s < K; s++) {
      if (s === h) { th = t; t += I; }
      const paires = paires3(N, k, r), avant = pos.slice(), cav = coul.slice();
      let d = 0; for (const p of paires) { const x = pos[p[0]]; pos[p[0]] = pos[p[1]]; pos[p[1]] = x; d = Math.max(d, dureeDe(k, N, Math.abs(p[0] - p[1]))); }
      let repeinte = -1, peintes = [], rep = 0;
      if (peint < nbP && s < K - 1 && r() < (nbP - peint) / (K - 1 - s)) {
        const u = r(), n = u < toutes(k) ? N : u < toutes(k) + vague(k) ? 2 + Math.floor(r() * (Math.floor(N / 2) - 1)) : 1, ids = [];
        for (let i = 0; i < N; i++) ids.push(i);
        for (let i = N - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)), x = ids[i]; ids[i] = ids[j]; ids[j] = x; }
        peintes = ids.slice(0, n); repeindre(coul, peintes, r); repeinte = peintes[0]; rep = REPOS; peint++; }
      pas.push({ t0: t, d: d, paires: paires, avant: avant, coul: cav, repeinte: repeinte, peintes: peintes, rep: rep });
      t += d + rep;
    }
    let fin = 0; for (let i = 0; i < N; i++) if (pos[i] === chat) fin = i;
    return { k: k, N: N, D: D, mode: md, T0: T0, Tb: T0 + M, Tm: T0 + M + BAISSE, pas: pas, th: th, ind: I, Tc: t, chat: chat, depart: depart, place: fin, pos: pos, coul: coul };
  }
  function nouvelle(graine) {
    const E = { graine: graine, t: 0, score: 0, vies: VIES, fini: false, fin: 0, finA: 0, dernier: 0, trouves: 0, erreurs: 0, serie: 0, m: null, prec: null, rep: null, ev: [] };
    E.m = manche(E, 0, DEBUT); return E;
  }
  function avancer(E, t) {
    if (!E.fini && E.finA && t >= E.finA) { E.fini = true; E.fin = E.finA; }
    if (E.fini) E.t = Math.max(E.t, E.fin); else if (t > E.t) E.t = t;
  }
  /** un toucher : g = [t, place] (la tasse touchée, de gauche à droite) ; ignoré tant que les tasses bougent, ou hors des tasses */
  function geste(E, g) {
    if (E.fini || E.finA) return false; avancer(E, g[0]); const m = E.m, t = g[0], p = g[1];
    if (E.fini || t < m.Tc || !(p >= 0 && p < m.N)) return false;
    const bon = p === m.place; E.dernier = t; E.rep = { t: t, place: p, bon: bon }; E.prec = m;
    if (bon) { E.score++; E.trouves++; E.serie++; } else { E.erreurs++; E.serie = 0; E.vies--; }
    if (E.ev) E.ev.push({ k: bon ? 'trouve' : 'rate', t: t, place: p, chat: m.place, vies: E.vies, n: E.trouves });
    if (E.vies <= 0) E.finA = t + FINR; else E.m = manche(E, m.k + 1, t + REVELE);
    return true;
  }
  /** le meilleur score possible à t ms : chaque manche trouvée dès que les tasses s'arrêtent (chaque échange au plus court, les arrêts de
      repeinture comptés : il y en a toujours exactement peintures(k)) */
  function max(graine, t) { let T = DEBUT, n = 0; for (let k = 0; k < 10000; k++) { const K = nbEch(k), Tc = T + montre(k) + BAISSE + K * duree(k) + Math.min(peintures(k), K - 1) * REPOS + (mode(k) === 2 ? indice(k) : 0); if (Tc > t) break; n++; T = Tc + REVELE; } return n; }
  return { nouvelle: nouvelle, avancer: avancer, geste: geste, max: max, nbTasses: nbTasses, duree: duree, dureeDe: dureeDe, vitesse: vitesse, nbEch: nbEch, mode: mode, PALIERS: PALIERS,
    indice: indice, doubles: doubles, triples: triples, vague: vague, toutes: toutes, peintures: peintures,
    BAISSE: BAISSE, INDICE: INDICE, REVELE: REVELE, FINR: FINR, COULEURS: COULEURS, REPOS: REPOS };
}
/* MOTEUR-TASSES>> */

/* ---------- 🎨 le dessin (toile 320 × 400) : le goûter sans fin, sous les lampions ; les tasses retournées ; le chat (et son sourire) ---------- */
const PJT = { Y: 268, HAUT: 46, COUL: [["#2F5FC4", "#8FB0F0"], ["#C8344A", "#F2A0AE"], ["#C99A1E", "#FFF0B0"], ["#4C9A4A", "#B8E6B0"], ["#7A4FB5", "#C8B0F0"], ["#1F8A9A", "#B0EEEA"], ["#E0702A", "#FFD0A8"], ["#C0428A", "#F7C0E0"]] };   // 8 couleurs bien distinctes, toutes lisibles sur la nappe claire et sur le fond sombre
/** les places des tasses (x) pour N tasses, et leur largeur */
function tassesPlaces(N) { const gap = Math.min(86, 300 / N), l = []; for (let i = 0; i < N; i++) l.push(160 + (i - (N - 1) / 2) * gap); return { x: l, w: Math.min(64, gap - 8), gap: gap }; }
function tassesFond(G) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), o = document.createElement("canvas"); o.width = G.W * dpr; o.height = G.H * dpr;
  const c = o.getContext("2d"); c.scale(dpr, dpr);
  const g = c.createLinearGradient(0, 0, 0, G.H); g.addColorStop(0, "#151B45"); g.addColorStop(.5, "#3B3070"); g.addColorStop(.75, "#7A3F66"); g.addColorStop(1, "#2A1E3A");
  c.fillStyle = g; c.fillRect(0, 0, G.W, G.H);
  const r = pjAlea_("étoiles·tasses"); c.fillStyle = "#FFF3D6"; for (let i = 0; i < 30; i++) { c.globalAlpha = .2 + r() * .5; c.fillRect(r() * G.W, r() * 130, 1.2, 1.2); } c.globalAlpha = 1;
  // la guirlande de lampions (rouge, or, bleu)
  c.strokeStyle = "rgba(255,231,176,.5)"; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 130); c.quadraticCurveTo(160, 168, 320, 130); c.stroke();
  const lamp = ["#C8344A", "#E0B23C", "#2F5FC4"]; for (let i = 0; i < 9; i++) { const x = 18 + i * 36, y = 130 + 38 * (1 - Math.pow((x - 160) / 160, 2)) * .5; c.fillStyle = lamp[i % 3]; c.globalAlpha = .9; c.beginPath(); c.ellipse(x, y + 8, 6, 8, 0, 0, 7); c.fill(); c.globalAlpha = .25; c.fillStyle = "#FFE7B0"; c.beginPath(); c.arc(x, y + 8, 12, 0, 7); c.fill(); } c.globalAlpha = 1;
  // l'arbre et la maison du lièvre au loin (silhouettes)
  c.fillStyle = "#231C46"; c.beginPath(); c.moveTo(0, 230); c.quadraticCurveTo(60, 200, 120, 222); c.quadraticCurveTo(200, 240, 320, 214); c.lineTo(320, 260); c.lineTo(0, 260); c.fill();
  c.fillStyle = "#2A2258"; c.fillRect(250, 186, 46, 50); c.beginPath(); c.moveTo(244, 188); c.lineTo(273, 160); c.lineTo(302, 188); c.fill(); c.fillStyle = "#FFC94A"; c.globalAlpha = .7; c.fillRect(262, 204, 8, 10); c.fillRect(278, 204, 8, 10); c.globalAlpha = 1;
  // la grande table du goûter : nappe blanche à liseré bleu, bord or ; la théière et les petits gâteaux au bout
  c.fillStyle = "#EDE4D2"; c.beginPath(); c.moveTo(-10, 300); c.lineTo(20, 232); c.lineTo(300, 232); c.lineTo(330, 300); c.closePath(); c.fill();
  c.fillStyle = "#D8CCB4"; c.fillRect(-10, 300, 340, 24); c.fillStyle = "#2F5FC4"; c.fillRect(-10, 306, 340, 4); c.fillStyle = "#E0B23C"; c.fillRect(-10, 300, 340, 2);
  for (let x = -6; x < 330; x += 22) { c.fillStyle = "#D8CCB4"; c.beginPath(); c.arc(x + 11, 324, 11, 0, Math.PI); c.fill(); }
  c.fillStyle = "#3A2A4A"; c.fillRect(-10, 335, 340, 70);
  // la théière géante du chapelier, au loin sur la colline (jamais derrière une tasse)
  c.fillStyle = "#4A3A7A"; c.beginPath(); c.ellipse(70, 192, 22, 16, 0, 0, 7); c.fill(); c.fillRect(88, 183, 20, 5); c.beginPath(); c.moveTo(50, 186); c.quadraticCurveTo(38, 192, 50, 200); c.lineWidth = 4; c.strokeStyle = "#4A3A7A"; c.stroke();
  c.fillStyle = "#E0B23C"; c.fillRect(62, 174, 16, 4); c.beginPath(); c.arc(70, 172, 3.5, 0, 7); c.fill();
  return o;
}
/** une tasse retournée (le bord en bas) : col = indice de couleur ; x, y = le bas du bord ; w = largeur ; s = échelle (devant / derrière) */
function tassesTasse(c, x, y, w, col, s) {
  const C = PJT.COUL[col] || PJT.COUL[0], W = w * s, H = PJT.HAUT * s, b = W * .32;
  c.fillStyle = "rgba(0,0,0,.18)"; c.beginPath(); c.ellipse(x, y + 2, W * .52, 4 * s, 0, 0, 7); c.fill();
  c.fillStyle = C[0]; c.beginPath(); c.moveTo(x - W / 2, y); c.quadraticCurveTo(x - W / 2, y - H * .9, x - b, y - H); c.lineTo(x + b, y - H); c.quadraticCurveTo(x + W / 2, y - H * .9, x + W / 2, y); c.closePath(); c.fill();
  c.strokeStyle = "rgba(26,20,48,.6)"; c.lineWidth = 1.2; c.stroke();   // un fin contour sombre : la tasse se détache toujours de la nappe
  c.fillStyle = "#E0B23C"; c.fillRect(x - W / 2 + 1, y - 6 * s, W - 2, 3 * s);   // le liseré d'or
  c.fillStyle = C[1]; c.beginPath(); c.arc(x - W * .14, y - H * .5, 3 * s, 0, 7); c.arc(x + W * .14, y - H * .5, 3 * s, 0, 7); c.fill();   // les pois (la couleur n'est jamais la seule différence : ici elle ne sert à rien)
  c.fillStyle = C[0]; c.fillRect(x - b * .8, y - H - 4 * s, b * 1.6, 4 * s);   // le pied
  c.strokeStyle = C[0]; c.lineWidth = 3.5 * s; c.beginPath(); c.arc(x + W / 2 - 2 * s, y - H * .48, 8 * s, -1.2, 1.2); c.stroke();   // l'anse
}
/** le chat (rayé bleu et violet, yeux d'or) ; seul = son sourire seulement */
function tassesChat(c, x, y, a, sourireSeul) {
  if (sourireSeul) { c.globalAlpha = a * .35; c.fillStyle = "#C8B0F0"; c.beginPath(); c.ellipse(x, y - 8, 22, 13, 0, 0, 7); c.fill(); }   // une lueur, pour qu'on le voie bien
  c.globalAlpha = a;
  if (!sourireSeul) { c.fillStyle = "#5B6FD0"; c.beginPath(); c.ellipse(x, y - 14, 17, 14, 0, 0, 7); c.fill();
    c.beginPath(); c.moveTo(x - 15, y - 22); c.lineTo(x - 12, y - 36); c.lineTo(x - 4, y - 26); c.fill(); c.beginPath(); c.moveTo(x + 15, y - 22); c.lineTo(x + 12, y - 36); c.lineTo(x + 4, y - 26); c.fill();
    c.strokeStyle = "#7A4FB5"; c.lineWidth = 3; [-8, 0, 8].forEach(d => { c.beginPath(); c.moveTo(x + d - 3, y - 27); c.lineTo(x + d + 1, y - 20); c.stroke(); });
    c.fillStyle = "#FFD65A"; c.beginPath(); c.ellipse(x - 6, y - 17, 3.4, 4, 0, 0, 7); c.ellipse(x + 6, y - 17, 3.4, 4, 0, 0, 7); c.fill();
    c.fillStyle = "#1A1430"; c.fillRect(x - 6.6, y - 20, 1.3, 6); c.fillRect(x + 5.4, y - 20, 1.3, 6); }
  c.fillStyle = "#FFFFFF"; c.beginPath(); c.moveTo(x - 12, y - 10); c.quadraticCurveTo(x, y + 2, x + 12, y - 10); c.quadraticCurveTo(x, y - 4, x - 12, y - 10); c.fill();   // le grand sourire
  c.strokeStyle = "#1A1430"; c.lineWidth = 1; c.beginPath(); for (let k = -8; k <= 8; k += 4) { c.moveTo(x + k, y - 8 + Math.abs(k) * .1); c.lineTo(x + k, y - 4.5 - Math.abs(k) * .3); } c.stroke();
  c.globalAlpha = 1;
}
const tLisse = u => u * u * (3 - 2 * u);
/** l'état des tasses de la manche m à l'instant t : [{ id, x, y, s, col, devant }] (de derrière à devant), et le pas en cours.
    Chaque pas dure p.d ms (selon son plus long échange) ; une repeinture se fait tasses ARRÊTÉES, au milieu de l'arrêt de p.rep ms qui suit
    son pas (avant : les anciennes couleurs, après : les nouvelles) ; jamais une tasse ne change de couleur en bougeant */
function tassesEtat(m, t) {
  const P = tassesPlaces(m.N), l = [], dd = p => p.d || m.D;
  let i = 0; while (i < m.pas.length && m.pas[i].t0 + dd(m.pas[i]) <= t) i++;
  const pas = i < m.pas.length ? m.pas[i] : null, av = i > 0 ? m.pas[i - 1] : null, D = pas ? dd(pas) : m.D, avant = pas ? pas.avant : m.pos;
  // pendant l'arrêt d'une repeinture : les anciennes couleurs jusqu'à son milieu
  const coul = av && av.rep && t < av.t0 + dd(av) + av.rep / 2 ? av.coul : pas ? pas.coul : m.coul, u = pas && t >= pas.t0 ? tLisse(Math.min(1, (t - pas.t0) / D)) : 0;
  for (let k = 0; k < m.N; k++) l.push({ id: avant[k], x: P.x[k], y: PJT.Y, s: 1, col: coul[avant[k]], z: 0, k: k });
  if (pas && u > 0) for (const p of pas.paires) { const a = p[0], b = p[1], dx = P.x[b] - P.x[a], b4 = 4 * u * (1 - u), arc = (22 + Math.abs(dx) * .18) * b4;
    l[a].x = P.x[a] + dx * u; l[a].y = PJT.Y + Math.min(30, arc * .85); l[a].s = 1 + .1 * b4; l[a].z = 1;     // celle-ci passe DEVANT (plus grande, nettement plus bas : jamais sur une tasse arrêtée)
    l[b].x = P.x[b] - dx * u; l[b].y = PJT.Y - arc; l[b].s = 1 - .14 * b4; l[b].z = -1; }                   // l'autre passe DERRIÈRE (plus petite, plus haut)
  l.sort((p, q) => p.z - q.z);
  return { l: l, P: P, pas: pas, i: i, av: av };
}
function tassesDessin(G, c, dt) {
  const V = G.V, E = G.E, h = G.horloge, t = G.enJeu || G.fin ? E.t : 0;
  if (!V.fond) { V.fond = tassesFond(G); V.msg = null; V.ecl = []; V.peint = -1; }
  c.drawImage(V.fond, 0, 0, G.W, G.H);
  const rep = E.rep, revele = rep && E.prec && (t < rep.t + PJ_JEUX.tasses.REVELE_MS || E.finA), m = revele ? E.prec : E.m;
  const ST = tassesEtat(m, revele ? m.Tc : t), P = ST.P, w = P.w;
  // la manche : montrer le chat (la tasse levée), la redescendre, mélanger, puis attendre le doigt
  let leve = -1, hauteur = 0;
  if (!revele && G.enJeu && t < m.Tm && m.mode < 2) { leve = m.depart; hauteur = t < m.Tb ? 64 : 64 * (1 - tLisse(Math.min(1, (t - m.Tb) / PJ_JEUX.tasses.BAISSE_MS))); }
  if (!G.enJeu && !G.fin) { leve = 1; hauteur = 40 + (reduit ? 0 : 10 * Math.sin(h * 2)); }
  if (revele) hauteur = 60;
  for (const q of ST.l) {
    const montre = revele ? (q.k === m.place || q.k === rep.place) : q.k === leve;
    if (montre && hauteur > 0) { if (revele ? q.k === m.place : true) tassesChat(c, q.x, q.y, 1, !revele && (G.enJeu ? m.mode === 1 : false)); }
    tassesTasse(c, q.x, q.y - (montre ? hauteur : 0), w, q.col, q.s);
    if (revele && q.k === rep.place) avTexte(c, rep.bon ? "✓" : "✗", q.x, q.y - hauteur - PJT.HAUT - 14, 20, rep.bon ? "#FFE27A" : "#FFB27A");
  }
  // 😺 le sourire qui trahit le chat en plein mélange (dès la manche 7 : tout s’arrête un instant)
  if (!revele && G.enJeu && m.mode === 2 && m.th && t >= m.th && t < m.th + (m.ind || PJ_JEUX.tasses.INDICE_MS)) { const I = m.ind || PJ_JEUX.tasses.INDICE_MS, k = m.pas[Math.floor(m.pas.length / 4)].avant.indexOf(m.chat), a = Math.min(1, (t - m.th) / 100, (m.th + I - t) / 100);
    tassesChat(c, P.x[k], PJT.Y - PJT.HAUT - 6, a, true); }
  // ✨ une tasse (ou une vague de tasses) repeinte : pendant l'arrêt (tasses immobiles), l'étincelle sur chaque tasse repeinte
  if (!revele && ST.av && ST.av.rep) { const p = ST.av, t1 = p.t0 + (p.d || m.D), e = t - t1; if (e >= 0 && e < p.rep) { const av = ST.pas ? ST.pas.avant : m.pos; for (const id of p.peintes) { const k = av.indexOf(id); if (k >= 0) avTexte(c, "✨", P.x[k] + w * .35, PJT.Y - PJT.HAUT - 2, 13, "#FFF"); } } }
  // le mot de la trouvaille, sous la table (jamais sur les tasses)
  if (V.msg && h - V.msg.h < 1) { const a = Math.min(1, (1 - (h - V.msg.h)) * 2), l = V.msg.txt.length * 7.4 + 22;
    c.globalAlpha = a; c.fillStyle = "rgba(0,0,0,.6)"; avRond(c, 160 - l / 2, 336, l, 24, 12); c.fill(); avTexte(c, V.msg.txt, 160, 348, 13, V.msg.col); c.globalAlpha = 1; }
  // la manche et le nombre de tasses (en bas, avec sa légende)
  if (G.enJeu || G.fin) { const tx = "🫖 Manche " + (m.k + 1) + " · " + m.N + " tasses"; c.fillStyle = "rgba(0,0,0,.45)"; avRond(c, 92, 366, 136, 24, 12); c.fill(); avTexte(c, tx, 160, 378, 11, "#FFF3DA"); }
  // les bulles d'aide : dans la bande du haut (sous la bulle des fantômes), jamais sur les tasses
  const bulle = (l1, l2) => { c.fillStyle = "rgba(0,0,0,.62)"; avRond(c, 12, 72, 296, 44, 12); c.fill(); avTexte(c, l1, 160, 87, 12, "#FFE27A"); avTexte(c, l2, 160, 103, 11, "#FFF3DA"); };
  if (G.enJeu && !revele) {
    const choix = t >= m.Tc, P = PJ_JEUX.tasses.P || (PJ_JEUX.tasses.P = pjMoteurTasses_().PALIERS);   // les nouveautés, annoncées à la manche où elles arrivent
    if (m.k === 0) bulle(choix ? "👆 Touche la tasse du chat" : "Suis des yeux la tasse du chat…", choix ? "prends ton temps : rien ne presse" : "elles vont se mélanger");
    else if (m.k === P.peint && !choix) bulle("✨ Des tasses changent de couleur :", "ne suis pas la couleur, suis la tasse");
    else if (m.k === P.doubles && !choix) bulle("👀 Deux échanges à la fois :", "suis ta tasse, pas les autres");
    else if (m.k === P.sourire && t < m.Tm) bulle("😺 Le chat s'efface :", "seul son sourire montre sa tasse");
    else if (m.k === P.rien && !choix) bulle("😺 Plus rien au départ :", "son sourire le trahit un instant en plein mélange");
    else if (m.k === P.triples && !choix) bulle("🔥 Trois échanges à la fois :", "ne lâche pas ta tasse des yeux");
    else if (m.k === P.vague && !choix) bulle("🌊 Des vagues de couleurs :", "plusieurs tasses changent d'un coup");
    else if (m.k === P.sept && !choix) bulle("🫖 7 tasses sur la table :", "suis la tasse, pas sa couleur");
    else if (m.k === P.toutes && !choix) bulle("🌈 Toutes les tasses changent de couleur :", "d'un coup ! Ne lâche pas la tienne des yeux");
    else if (m.k === P.vif && !choix) bulle("⚡ Ça s'accélère :", "plus vif, et un échange de plus à chaque manche");
    else if (m.k === P.eclair && !choix) bulle("😼 Le sourire ne dure plus qu'un éclair :", "guette-le bien en plein mélange");
    else if (choix && m.k < 3) bulle("👆 À toi : touche une tasse", "");
  }
}
const tassesMots = ["Trouvé !", "Bien vu !", "Le voilà !", "Bravo !"];
pjEnregistrer("tasses", {
  moteur: pjMoteurTasses_,
  REVELE_MS: 1100, BAISSE_MS: 350, INDICE_MS: 650,
  pasMax: .034,   // une image en retard (à-coup du téléphone) n'avance le jeu que de 34 ms : les tasses ralentissent un instant, jamais elles ne sautent
  regles: ["🎩 Le chat se cache sous une tasse, puis les tasses se mélangent : suis-la des yeux, puis touche-la.",
    "⏳ Rien ne presse : touche quand les tasses sont arrêtées. Trouvé = 1 point ; une erreur = une vie (3 vies).",
    "🫖 Puis plus de tasses, deux ou trois échanges à la fois, des couleurs qui changent… et ça monte à chaque manche, sans fin.",
    "😺 Ensuite le chat s'efface : seul son sourire le trahit, un instant."],
  dessin: tassesDessin,
  debut(G) { },
  /** un doigt posé : la tasse la plus proche (si on touche bien une tasse) */
  poser(G, x, y, stamp) {
    const m = G.E.m; if (!m || G.E.t < m.Tc || G.E.finA) return;
    const P = tassesPlaces(m.N); if (y < PJT.Y - PJT.HAUT - 40 || y > PJT.Y + 30) return;
    let k = -1, d = 1e9; P.x.forEach((px, i) => { const e = Math.abs(px - x); if (e < d) { d = e; k = i; } }); if (d > P.gap / 2 + 4) return;
    G.noter([k], stamp);
  },
  evenement(G, ev) {
    const V = G.V;
    if (ev.k === "trouve") { V.msg = { txt: "✓ " + tassesMots[ev.n % 4] + " +1", col: "#FFE27A", h: G.horloge }; pjSon("touche"); if (ev.n % 5 === 0) pjSon("parfait", .1); }
    else if (ev.k === "rate") { V.flash = .35; V.msg = { txt: "✗ Raté : le chat était ailleurs", col: "#FFB27A", h: G.horloge }; pjSon("rate"); pjVibrer(ev.vies === 1 ? [60, 40, 120] : 40); }
  },
  image(G) { const m = G.E.m; if (!m || !G.enJeu) return; let i = 0; while (i < m.pas.length && m.pas[i].t0 <= G.E.t) i++; const cle = m.k * 100 + i;
    if (i > 0 && G.V.son !== cle) { G.V.son = cle; if (G.E.t - m.pas[i - 1].t0 < 120) pjSon("battement"); } },
  bilan(G) { const E = G.E, k = (E.prec || E.m).k + 1; return "🐱 " + E.trouves + " trouvaille" + (E.trouves > 1 ? "s" : "") + " · 🫖 jusqu'à la manche " + k; }
});
