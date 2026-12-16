/* Versus · 🦉 le hibou postal (01/12/2026). Chargé à la demande (js/10-avent.js, chargerJeuHibou) : pour tout le monde le mois où le serveur
   en fait le mini-jeu, et pour l'administrateur dans l'aperçu des mini-jeux (rien n'est envoyé : window.__HIBOU_SANS_ENVOI).
   Canvas 2D seulement. Un seul geste : maintenir = monter, lâcher = planer. Le parcours est le même pour tout le monde (graine fixe) :
   dehors devant les tours, la salle des banquets aux bougies, les courants d'air en boucle, la tour (défilement vers le haut), la forêt et le vieux chêne,
   le lac sous l'orage, puis la pleine lune. Pas de temps fixe (1/60 s), aucune allocation dans la boucle d'image (lutins pré-dessinés).
   Aucun texte de règle ici : la règle complète vient du serveur (MJ.courant.contenu). Aucun montant, aucun point au championnat. */
(function () {
  "use strict";
  const IMG_MAX = .25, PAS_IMG = 16, LENT_MSG = "📵 Appareil trop lent : ferme d'autres applis puis reprends.";   // rattrapage : 0,25 s de vol au plus par image (au-delà : pause)
  const COMBO_MAX = 5, LW = 360, LH = 640, NUIT = 45, SAC = 3, PAS = 1 / 60, HX = 100, TRACE_DT = .25, TOUR_V = 95, TOUR_VX = 110, TRACE_MAX = 4000, LIV_Q = 20;
  const MOIS_K = (() => { const d = new Date(); return d.getFullYear() * 100 + d.getMonth() + 1; })();
  const CLE_RECORD = "versus.hibouMeilleur." + MOIS_K + ".r3";   // .r3 : la montée du 16/12/2026 ; .r2 : le rythme du 05/12/2026 (un record local fait avec l'ancien rythme, dans l'aperçu, est oublié)
  const lire = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, ecrire = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* privé */ } };
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t;
  function alea(s) { return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

  /* ---------- les séquences d'une nuit, qui tournent en boucle tant qu'il reste des plumes ; t0, t1 = temps dans la nuit ; v = vitesse du défilement
     de base (unités/s), 0 = la tour (défilement vers le haut). 04/12 (Théo : « beaucoup plus dynamique, sans être trop dur au début ») : la 1re nuit
     dure 60 s (les mêmes séquences, plus courtes : d1), les suivantes 90 s (d) ; et la difficulté monte EN CONTINU, séquence après séquence (montee),
     au lieu d'un palier par nuit. 05/12 (Théo : « les jeux commencent trop lentement ») : TOUTES les nuits durent 60 s (d = d1), la difficulté monte dès
     12 s, d'un niveau toutes les 15 s, et va plus loin. Le serveur (Hibou.js) connaît les mêmes durées (pleine lune de chaque nuit, pour recalculer les points).
     15/12/2026 (Théo : « corrige 2027 », une tournée durait trop longtemps) : les nuits durent 45 s (pleine lune à 39 s) et TOUT arrive 25 % plus tôt
     (la montée, les nouveautés, la brume) ; l'appli l'annonce au serveur (regles: 2), qui rejoue encore les tournées de l'ancienne appli (nuits de 60 s). ---------- */
  // 15/12/2026 (nuits de 45 s) : les courants d'air et la forêt gardent leur longueur (2 boucles, 2 vieux chênes par nuit), les autres raccourcissent
  const SEQ = [
    { k: "dehors", d: 7.5, d1: 7.5, v: 125, nom: "🏰 Devant les tours" },
    { k: "salle", d: 6.75, d1: 6.75, v: 118, nom: "🕯️ La salle des banquets" },
    { k: "courants", d: 6, d1: 6, v: 132, nom: "💨 Le vent se lève : les courants d'air t'emportent en boucle" },
    { k: "tour", d: 6, d1: 6, v: 0, nom: "🗼 La tour : le vent te pousse de côté, monte par les trous !" },
    { k: "chene", d: 6.75, d1: 6.75, v: 138, nom: "⛈️ L'orage sur la forêt sombre : gare au vieux chêne et à la foudre" },
    { k: "lac", d: 5.25, d1: 5.25, v: 145, nom: "🌊 Le lac sous l'orage" },
    { k: "lune", d: 6.75, d1: 6.75, v: 150, nom: "🌕 Pleine lune : chaque lettre compte double !" }
  ];
  const NUIT1 = SEQ.reduce((a, q) => a + q.d1, 0);   // 45 s (la 1re nuit) ; NUIT = 45 s aussi (les suivantes ; 60 s avant le 15/12/2026, 90 s avant le 05/12)
  const debutNuit = k => k > 0 ? NUIT1 + (k - 1) * NUIT : 0, dureeNuit = k => k > 0 ? NUIT : NUIT1;
  const nuitDe = t => t < NUIT1 ? 0 : 1 + Math.floor((t - NUIT1) / NUIT), tNuit = t => t - debutNuit(nuitDe(t));
  /** la difficulté (le « niveau ») au temps T de la tournée : rien ne bouge les 12 premières secondes (le temps de prendre le geste), puis elle monte
   *  sans à-coup d'un niveau toutes les 15 s (05/12 ; avant : 15 s de calme puis un niveau toutes les 50 s). Chaque séquence prend le niveau de son début.
   *  15/12/2026 : 25 % plus tôt (9 s de calme, puis un niveau toutes les 11,25 s). 16/12/2026 (Théo, réglage des durées : le moyen volait 170 s) :
   *  9 s de calme puis un niveau toutes les 2,5 s, et la vitesse monte 2 fois plus vite au-delà du 4e niveau (débutant ≈ 40 s, moyen ≈ 75 s, bon ≈ 2 min). */
  const MONTEE_T0 = 9, MONTEE_T = 2.5, montee = T => T > MONTEE_T0 ? (T - MONTEE_T0) / MONTEE_T : 0;
  const cielA = i => i < 2 ? 0 : i < 4 ? 1 : i < 6 ? 2 : 3;   // (par séquence) calme, vent (les courants, la tour), orage (la forêt, le lac), pleine lune
  const PLAFOND = 150, TABLES = 566;

  /** la difficulté au niveau x (0 = le début, celui du prototype ; x peut être fractionnaire) : TOUT monte, sans jamais s'arrêter, en s'approchant des
   *  limites d'un humain (réaction 0,25 s, un geste toutes les 0,18 s au mieux) sans jamais les franchir :
   *  - la vitesse monte vite jusqu'à ×1,5 (225 unités/s : un obstacle reste 1,15 s à l'écran avant d'arriver sur le hibou), puis (05/12) continue
   *    lentement (+4 % par niveau au-delà du 4e ; +8 % depuis le 16/12/2026 ; ×3 au plus) : même le meilleur finit par perdre ses plumes ;
   *  - la densité monte aussi (plus de chauves-souris, de flèches, d'éclairs, des alternances haut/bas) et les fenêtres s'espacent. */
  /** 08/12/2026 (Théo : « oui pour les chouettes ») : les 4 premières minutes ne changent pas ; ensuite, au lieu de seulement accélérer, une NOUVEAUTÉ
   *  toutes les 2 nuits (nuits 5, 7, 9 et 11 : à 4, 6, 8 et 10 minutes ; 15/12/2026, nuits de 45 s : à 3, 4 min 30, 6 et 7 min 30), annoncée par une bulle, qui s'ajoute aux précédentes. La brume suffit à faire
   *  tomber le pilote « humain parfait » vers 6 minutes (avant : 11) ; les autres gênent les vrais joueurs sans rien rendre impossible : le pilote
   *  « sans faute » (aucun temps de réaction, il voit à travers la brume) passe tout jusqu'à la 10e nuit (outils-tests/thibou-parcours.js). */
  const NOUV = [
    { nuit: 4, cle: "brume", txt: "🌫️ Nouveau : la brume monte du lac", sous: "tu vois venir les dangers moins loin" },
    { nuit: 6, cle: "orage", txt: "⚡ Nouveau : la foudre tombe partout", sous: "aussi devant les tours et sous la lune" },
    { nuit: 8, cle: "paire", txt: "🦇 Nouveau : les chauves-souris volent en paire", sous: "passe au-dessus, en dessous ou entre les deux" },
    { nuit: 10, cle: "fleches", txt: "🏹 Nouveau : les flèches tombent deux par deux", sous: "la 2e descend plus bas : reste en dessous" }];
  const nouv = (k, cle) => NOUV.some(n => n.cle === cle && k >= n.nuit), nouvDe = k => NOUV.find(n => n.nuit === k) || null;
  /** 🌫️ la brume (nuit 5, à 3 min depuis le 15/12/2026 ; avant à 4 min) : au-delà de l'abscisse vue(t) à l'écran (360 de large), on ne voit plus rien venir. Elle monte en 10 s jusqu'à 330,
   *  puis gagne 2 par seconde jusqu'à 235 (vers 5 min ; un danger qui en sort arrive alors sur le hibou en ≈ 0,5 s). Les pilotes n'y voient pas plus loin. */
  const BRUME_T = 180, BRUME_V0 = 330, BRUME_MIN = 235;
  const vue = t => t <= BRUME_T ? LW + 20 : Math.max(BRUME_MIN, LW + 20 - Math.min(1, (t - BRUME_T) / 10) * (LW + 20 - BRUME_V0) - Math.max(0, t - BRUME_T - 10) * 2);
  const NIVS = {};
  function niveau(x) {
    if (NIVS[x]) return NIVS[x];
    const av = 1 - Math.pow(.7, x), ad = 1 - Math.pow(.8, x);
    return (NIVS[x] = { k: x, fv: Math.min(3, 1 + .5 * av + .08 * Math.max(0, x - 4)),   // vitesse du défilement (et de la tour) ; ×3 au plus (16/12/2026 : +8 % par niveau au-delà du 4e, avant +4 %)
      fd: 1 - .42 * ad,                       // écart entre deux cases du parcours (densité)
      pT: .8 * ad,                            // part des fenêtres « en trop » remplacées par un danger (fenêtres plus espacées)
      pZ: .9 * ad,                            // part des dangers doublés en alternance (une flèche ou un danger haut, puis une chauve-souris en bas)
      pG: .95 * ad,                            // part des paquets de lettres et des fenêtres gardés par une chauve-souris (au-dessus ou en dessous)
      fo: 1 + .6 * ad, fa: 1 + .5 * ad,      // chauves-souris plus vives et plus amples
      fi: 1 - .4 * ad,                        // éclairs plus fréquents (toujours annoncés 1,25 s avant)
      ft: 1 + .4 * av,                        // tour : elle défile un peu plus vite (moins que dehors : il faut le temps d'attendre le trou de la poutre suivante)
      gw: 140 - 34 * ad, fh: 1 - .1 * ad });  // tour : trous des poutres plus étroits, poutres un peu plus rapprochées
  }
  /** les séquences de la nuit k, toutes calculées une fois : temps (t0, t1), niveau (N, lam), vitesse réelle (v = vb × N.fv) et abscisses du monde (X0, X1) */
  const NT = [];
  function segsNuit(k) {
    if (NT[k]) return NT[k];
    let X = k ? segsNuit(k - 1).fin : 0, t = 0; const L = [], t0n = debutNuit(k);
    SEQ.forEach((q, i) => { const d = k ? q.d : q.d1, lam = montee(t0n + t), N = niveau(lam), v = q.v * N.fv;
      L.push({ k: q.k, i, nom: q.nom, nuit: k, t0: t, t1: t + d, d, vb: q.v, v, fv: N.fv, N, lam, X0: X, X1: X + v * d }); X += v * d; t += d; });
    L.fin = X; return (NT[k] = L);
  }
  function segA(k, tl) { const L = segsNuit(k); for (let i = L.length - 1; i > 0; i--) if (tl >= L[i].t0) return L[i]; return L[0]; }
  const segAt = t => segA(nuitDe(t), tNuit(t)), tourN = k => segsNuit(k)[3];
  /** la position de la caméra (abscisse du monde) au temps t */
  function camX(t) { if (t < 0) t = 0; const k = nuitDe(t), tl = t - debutNuit(k), s = segA(k, tl); return s.X0 + s.v * (tl - s.t0); }
  /** les lieux d'une nuit (pour le dessin) : la salle des banquets, la forêt, l'entrée de la tour */
  const LIEUX = [];
  function lieux(k) { const L = segsNuit(k); return LIEUX[k] || (LIEUX[k] = { sa: L[1].X0 + HX, sb: L[1].X1 + HX, fa: L[4].X0 + HX - 60, fb: L[4].X1 + HX, tx: L[3].X0 + HX }); }

  /* ---------- le parcours (le même pour tous : une graine fixe par nuit ; les records et les fantômes se comparent) ---------- */
  const MOTIFS = { dehors: "LTDLTTLDT", salle: "LFDLFFLDF", courants: "LTDLT", chene: "LTLDTLT", lac: "LTDLTTLD", lune: "LTLTDLTT" };
  /** le motif d'une séquence pour la nuit k : des fenêtres (T, F) « en trop » deviennent des dangers (D), et des dangers deviennent des alternances (Z) ;
   *  il reste TOUJOURS au moins une fenêtre entre deux paquets de lettres (sinon le sac déborderait sans rien pouvoir livrer) */
  function motifNuit(base, N, r) {
    const m = base.split(""), n = m.length;
    for (let i = 0; i < n; i++) {
      if ((m[i] === "T" || m[i] === "F") && r() < N.pT) {   // une autre fenêtre dans le même intervalle entre deux « L » (le motif tourne en rond)
        let autre = false;
        for (const sens of [1, -1]) for (let j = 1; j < n; j++) { const c = m[(i + sens * j + n * 2) % n]; if (c === "L") break; if (c === "T" || c === "F") { autre = true; break; } }
        if (autre) m[i] = "D";
      }
    }
    for (let i = 0; i < n; i++) if (m[i] === "D" && r() < N.pZ) m[i] = "Z";
    return m.join("");
  }
  function nouveauP() { return { k: -1, O: [], E: [], A: [], T: {} }; }
  /** ajoute la nuit k au parcours P (les objets sont triés par abscisse ; une nuit est toute entière après la précédente) ;
   *  graine 1034 depuis le 16/12/2026 (montée plus rapide : parcours choisi parmi 46 essayés, proche de la médiane de tous ; avant : 2745, nuits de 45 s) */
  function ajouterNuit(P, k) {
    const LS = segsNuit(k), r = alea(k ? 1034 + 7919 * k : 1034), rnd = (a, b) => a + r() * (b - a), O = [], E = [], A = [], T = [], t0n = debutNuit(k);
    let N = LS[0].N; const VUS = [];   // le niveau de la séquence en cours de construction ; les fenêtres et lettres déjà placées (les 6 dernières)
    const fen = (xf, yf) => { VUS.push(xf, yf); if (VUS.length > 12) VUS.splice(0, 2); };
    const lettres = (x, y, n) => { for (let i = 0; i < n; i++) O.push({ k: "lettre", x: x + i * 34, y: y + Math.sin(i * 1.3) * 18, ph: r() * 6, pris: false }); };
    const chauve = (x, y, amp) => ({ k: "chauve", x, y, ph: r() * 6, amp: amp * N.fa, f: 2.4 * N.fo });
    // une gardienne : au-dessus ou en dessous de ce qu'elle garde, à 85 de distance (on peut toujours passer : 85 − 24 − 17 − son battement > 25)
    // 🦇 (nuit 9 et après) deux chauves-souris qui battent ensemble, l'une 170 sous l'autre : on passe au-dessus, entre les deux (≈ 136 libres) ou en dessous
    const paire = nouv(k, "paire"), doubles = nouv(k, "fleches"), duo = (x, y) => { const a = chauve(x, y, 12), b = chauve(x, y + 170, 12); b.ph = a.ph; a.duo = b.duo = true; O.push(a, b); };
    const garde = (x, y, [ha, ba]) => { const dessus = y - 85 > ha && (y + 85 > ba || r() < .5), yg = dessus ? y - 85 : y + 85; if (yg > ha && yg < ba) O.push(chauve(x, yg, 12)); };
    for (const s of LS) {
      if (s.k === "tour") continue;
      N = s.N; const v = s.v, fv = s.fv, lg = s.vb * s.d, avance = s.lam > 0;   // lg : la longueur de la séquence (à vitesse de base) ; avance : le niveau a commencé à monter
      let x = s.X0 + HX + 260, n = 0, chap = s.k === "salle" || s.k === "lac";
      const fin = s.X1 + HX - 50, chenes = [], courants = [];
      if (s.k === "chene") for (let j = 0; j < 3 && 520 + j * 560 <= lg - 150; j++) chenes.push(s.X0 + HX + (520 + j * 560) * fv);   // 3 vieux chênes au plus (1 dans une nuit de 45 s, 2 dans une nuit de 60 s)
      if (s.k === "courants") for (let j = 0; j < 3 && 420 + j * 390 <= lg - 120; j++) { const cx = s.X0 + HX + (420 + j * 390) * fv, cy = 250 + j * 70 % 140;
        const c = { k: "courant", x: cx, y: cy, r: 62, fait: false }; O.push(c); courants.push(c);
        const hf = LH - cy + 50; O.push({ k: "tour", x: cx - 62 - 150, w: 54, h: hf, fen: { y: cy, allumee: true } });   // une fenêtre juste avant la boucle : on vide son sac
        for (let a = 1; a < 6; a++) { const an = Math.PI + a * Math.PI / 3; O.push({ k: "lettre", x: cx + Math.cos(an) * 62, y: cy + Math.sin(an) * 62, ph: a, pris: false, boucle: true }); } }
      // 04/12 : jamais une fenêtre ou des lettres juste sous une flèche du toit qui arrive moins de 1,2 s après (le piège : on monte les chercher, la flèche tombe dessus)
      const fleche = (xf, h) => { for (let j = 0; j < VUS.length; j += 2) if (xf - VUS[j] < v * 1.2) h = Math.max(40, Math.min(h, VUS[j + 1] - 82)); return { k: "fleche", x: xf, w: 40, h }; };
      const pres = x2 => courants.some(o => x2 > o.x - 250 * fv && x2 < o.x + 120 * fv) || chenes.some(px => x2 > px - 180 * fv && x2 < px + 60 * fv);
      const motif = avance ? motifNuit(MOTIFS[s.k], N, r) : MOTIFS[s.k];   // une suite de cases : L = lettres, T = tour (fenêtre), F = fenêtre de la salle, D = danger, Z = alternance
      while (x < fin) {
        if (s.k === "courants" && courants.some(o => x > o.x - 250 * fv && x < o.x + 120 * fv)) { x += 60 * fv; continue; }
        if (chenes.some(px => x > px - 180 * fv && x < px + 60 * fv)) { x += 50 * fv; continue; }
        const c = motif[n++ % motif.length], p = r();
        if (chap && x > (s.X0 + s.X1) / 2 + HX) { chap = false; O.push({ k: "chapeau", x, y: 300, ph: 0, pris: false }); }   // un chapeau pointu : une plume de plus
        else if (c === "L") { const yl = s.k === "salle" ? rnd(220, 480) : rnd(130, 470), nl = p < .6 ? 3 : 2; lettres(x, yl, nl); fen(x + (nl - 1) * 34, yl - 18);
          if (avance && r() < N.pG) garde(x + (nl - 1) * 17, yl, s.k === "salle" ? [PLAFOND + 40, TABLES - 40] : [60, LH - 60]); }   // une chauve-souris garde les lettres

        else if (c === "F") { const o = { k: "fenetre", x, y: rnd(260, 470), w: 30, allumee: true }; O.push(o); fen(x, o.y); }
        else if (c === "T") { const h = rnd(150, 330), y1 = LH - h + rnd(30, Math.min(90, h - 60)); O.push({ k: "tour", x, w: 54, h, fen: { y: y1, allumee: true } }); fen(x + 27, y1);
          if (avance && r() < N.pG * .6) garde(x + 27, y1, [60, LH - 60]);
          if (h > 230 && !(avance && r() < N.pT)) O.push({ k: "fenetre", x: x + 27, y: Math.min(LH - 90, y1 + rnd(110, 160)), allumee: true }); }   // une haute tour : deux fenêtres (de moins en moins)
        else if (c === "Z") {   // l'alternance : un danger en haut, puis 0,65 s plus tard une chauve-souris en bas (il faut redescendre, puis remonter)
          const x2 = x + v * .65;
          if (s.k === "salle") O.push({ k: "lustre", x, y: rnd(225, 300), ph: r() * 6 });
          else if (s.k === "chene") O.push(chauve(x, rnd(150, 200), rnd(15, 25)));
          else { O.push(fleche(x, rnd(170, 250))); if (doubles) O.push(Object.assign(fleche(x + v * .3, rnd(170, 250)), { double: true })); }   // 🏹 la 2e flèche, 0,3 s après
          const yb = s.k === "salle" ? rnd(455, 485) : rnd(475, 525), cb = chauve(x2, yb, rnd(14, 24));
          if (!pres(x2)) { O.push(cb); if (paire) { const cu = chauve(x2, yb - 170, 12); cb.amp = cu.amp; cu.ph = cb.ph; cu.duo = cb.duo = true; O.push(cu); } }   // 🦇 sa jumelle, 170 au-dessus, du même battement : on passe entre les deux
          x = x2;
        }
        else if (s.k === "salle") { if (p < .7) O.push({ k: "lustre", x, y: rnd(225, 320), ph: r() * 6 }); else if (paire) duo(x, rnd(235, 265)); else O.push(chauve(x, rnd(240, 440), rnd(20, 40))); }
        else if (p < (s.k === "chene" ? 0 : .4)) { O.push(fleche(x, rnd(80, 190)));
          if (doubles) { const x2 = x + v * .4; O.push(Object.assign(fleche(x2, rnd(150, 230)), { double: true })); x = x2; } }   // 🏹 la 2e flèche, 0,4 s après la 1re, descend plus bas
        else if (paire) duo(x, rnd(140, 300));
        else O.push(chauve(x, rnd(130, 450), rnd(20, 50)));
        x += rnd(96, 140) * s.vb / 125 * fv * N.fd;
      }
      chenes.forEach(px => { const ts = t0n + s.t0 + (px - 215 - s.X0) / v; A.push({ k: "chene", x: px, ts, ta: ts - ANNONCE_CHENE, L: 300, vu: false }); O.push({ k: "chene", x: px, ref: A[A.length - 1] }); });
    }
    O.sort((a, b) => a.x - b.x);
    // la foudre (orage, dehors seulement) : une colonne du ciel jusqu'à une hauteur, annoncée au moins 1,25 s avant de frapper (plus tôt si elle descend
    // plus bas : le temps de redescendre depuis tout en haut) ; jamais près du vieux chêne, et jamais là où une chauve-souris basse ne laisserait plus
    // de place sous l'éclair (deux contraintes incompatibles)
    for (let t = LS[4].t0 + 1.5; t < LS[5].t1 - 1; t += rnd(1.4, 2.5) * segA(k, t).N.fi) { const t1 = t0n + t; if (chenesProches(A, t1)) continue; const ts = t1 + 1.25;
      const e = { ts, x: camX(ts) + rnd(70, 300), y: rnd(230, 470), vu: false, frappe: false }; e.ta = ts - annonceFoudre(e.y);
      if (placeSousEclair(e, O)) E.push(e); }
    // ⚡ (nouveauté) l'orage s'étend : la foudre tombe aussi devant les tours et sous la pleine lune (mêmes règles : annoncée, de la place dessous)
    if (nouv(k, "orage")) for (const [a, b] of [[LS[0].t0 + 1, LS[0].t1 - 1.5], [LS[6].t0 + .5, LS[6].t1 - 1.5]])
      for (let t = a; t < b; t += rnd(1.4, 2.5) * segA(k, t).N.fi) { const ts = t0n + t + 1.25;
        const e = { ts, x: camX(ts) + rnd(70, 300), y: rnd(230, 470), vu: false, frappe: false }; e.ta = ts - annonceFoudre(e.y);
        if (placeSousEclair(e, O)) E.push(e); }
    // la tour : poutres (une ouverture chacune), lettres, fenêtres sur les murs ; h = hauteur (monte avec la caméra)
    N = LS[3].N;
    for (let h = 450, j = 0; h < TOUR_V * N.ft * LS[3].d - 120; h += rnd(185, 225) * N.fh, j++) {
      const gw = N.gw, g = j === 0 ? 150 : rnd(50, 310 - gw);   // la 1re poutre laisse le temps d'entrer : son trou est là où le hibou arrive
      T.push({ k: "poutre", h, g, gw });
      T.push({ k: "lettre", x: g + gw / 2, h: h + 70, ph: r() * 6, pris: false });
      if (!(LS[3].lam > 0 && r() < N.pT * .75)) T.push({ k: "fenetre", cote: j % 2, h: h + 100, allumee: true });   // des fenêtres de moins en moins nombreuses
      T.push({ k: "lettre", x: rnd(70, 290), h: h + 115, ph: r() * 6, pris: false });
    }
    for (const o of O) P.O.push(o);
    for (const e of E) P.E.push(e);
    for (const a of A) P.A.push(a);
    P.T[k] = T; P.k = k;
    return P;
  }
  function chenesProches(A, t) { return A.some(a => t > a.ts - 2.6 && t < a.ts + 1); }
  /** le délai d'annonce : 0,25 s pour réagir + le temps de descendre, depuis tout en haut, sous l'éclair (en se laissant tomber), au moins 1,25 s */
  const ANNONCE_CHENE = 1.7, annonceFoudre = y => Math.max(1.25, .25 + .5 + Math.max(0, y + 26 - 22 - 73) / 300 + .05);   // réaction + élan (0,5 s pour 73) + 300 par seconde + marge
  /** sous un éclair qui peut tomber sur le hibou, il reste toujours au moins 60 de haut libres (entre l'éclair, les chauves-souris et le sol) */
  function placeSousEclair(e, O) {
    const c0 = camX(e.ts), c1 = camX(e.ts + .25), xa = e.x - 26 - 30, xb = e.x + 26 + 30;
    if (xb < c0 + HX - 40 || xa > c1 + HX + 40) return true;   // la colonne ne passe jamais sur le hibou
    // 15/12/2026 : pour se mettre à l'abri sous l'éclair, il faut pouvoir descendre à sa hauteur dans la dernière seconde : jamais une chauve-souris
    // vers cette hauteur sur le chemin du hibou juste avant (0,5 s) ; sinon, avec les nuits de 45 s, le pilote « sans faute » s'y faisait prendre
    const ca = camX(Math.max(e.ta, e.ts - .5));
    for (const o of O) if (o.k === "chauve" && o.x > ca + HX - 40 && o.x < c0 + HX + 40 && o.y + o.amp + 20 > e.y - 40 && o.y - o.amp - 20 < e.y + 20) return false;
    let libres = [[e.y + 14 + 6, LH - 16 - 6]];
    for (const o of O) { if (o.k !== "chauve" || o.x < xa - 30 || o.x > xb + 30) continue;
      if (o.duo) return false;   // jamais un éclair sur une paire de chauves-souris (deux contraintes serrées à la fois)
      const h1 = o.y - o.amp - 20, h2 = o.y + o.amp + 20, nv = [];
      for (const [a, b] of libres) { if (h2 <= a || h1 >= b) nv.push([a, b]); else { if (h1 > a) nv.push([a, h1]); if (h2 < b) nv.push([h2, b]); } }
      libres = nv; }
    return libres.some(([a, b]) => b - a >= 60);
  }
  /** le parcours de la 1re nuit (tests) */
  function parcours() { const P = ajouterNuit(nouveauP(), 0); return { O: P.O, T: P.T[0], E: P.E, A: P.A }; }
  /** la nuit suivante est préparée 3 s avant d'arriver ; ce qui est passé depuis longtemps est oublié (aucune mémoire qui grossit) */
  function assurerNuits(S) {
    const P = S.P, k = nuitDe(S.t + 3);
    while (P.k < k) {
      const cut = Math.max(0, S.i0 - 8); if (cut) { P.O.splice(0, cut); S.i0 -= cut; }
      P.E = P.E.filter(e => e.ts > S.t - 3); P.A = P.A.filter(a => a.ts > S.t - 3); delete P.T[P.k - 1];
      ajouterNuit(P, P.k + 1);
    }
  }
  const tourDe = S => S.P.T[nuitDe(S.t)] || [];

  /* ---------- l'état d'une tournée (sans dessin : le même code sert au jeu, aux pilotes automatiques et aux tests) ---------- */
  function nouvelleS() {
    const S = { P: nouveauP(), t: 0, y: 330, vy: 0, px: HX, vies: 3, sac: 0, livrees: 0, lettres: 0, combo: 0, comboT: 0, meilleurCombo: 0, inv: 0, fini: false, pourquoi: "",
      seg: 0, segK: "dehors", nuit: 0, tour: false, tx: 180, tvx: 125, boucle: null, retour: 0, i0: 0, ciel: 0, vent: 0, ev: [], trace: [], tNext: 0, journal: [], chocs: 0,
      liv: [], chocT: [] };
    assurerNuits(S); return S;
  }
  const ev = (S, k, a, b) => { S.ev.push(k, a, b); };   // file d'évènements pour le dessin et le son (vidée à chaque image)
  function toucher(S, quoi) {
    if (S.inv > 0 || S.fini) return;
    S.vies--; S.chocs++; S.inv = 1.6; S.combo = 0; S.comboT = 0; S.vy = -200; S.journal.push(["choc", S.t, quoi]); S.chocT.push(S.t);
    ev(S, "choc", quoi, 0); if (S.vies <= 0) finirS(S, "plumes");
  }
  function finirS(S, pourquoi) { if (S.fini) return; S.fini = true; S.pourquoi = pourquoi; S.trace.push(S.px, S.y); }
  function livrer(S, x, y) {
    S.sac--; S.combo++; S.comboT = 6;
    const gain = Math.min(S.combo, COMBO_MAX) * (S.ciel === 3 ? 2 : 1);   // points : ×2, ×3… jusqu'à ×5 en enchaînant (moins de 6 s), puis ×2 sous la pleine lune
    S.livrees += gain; S.lettres++; if (S.combo > S.meilleurCombo) S.meilleurCombo = S.combo;
    ev(S, "livre", x, y); S.journal.push(["livre", S.t, gain]); S.liv.push(S.t, gain);
  }
  /** un pas du vol (dehors) : renvoie vrai si le hibou touche le sol (la table, les ronces, l'eau) ; o = la tournée ou sa copie légère (pilote) */
  function volPas(o, dt, appui, vent, haut, bas) {
    o.vy += (appui ? -900 : 620) * dt + vent * dt; o.vy = clamp(o.vy, -330, 300); o.y += o.vy * dt;
    if (o.y < haut) { o.y = haut; if (o.vy < 0) o.vy = 0; }
    if (o.y > bas) { o.y = bas; o.vy = -260; return true; }
    return false;
  }
  /** un pas du vol dans la tour (le vent pousse de côté : le hibou va et vient tout seul) : renvoie vrai s'il touche le fond */
  function volTour(o, dt, appui, vx) {
    o.tx += o.tvx * dt; if (o.tx > 312) { o.tx = 312; o.tvx = -vx; } else if (o.tx < 48) { o.tx = 48; o.tvx = vx; }
    o.vy += (appui ? -900 : 620) * dt; o.vy = clamp(o.vy, -330, 300); o.y += o.vy * dt;
    if (o.y < 70) { o.y = 70; if (o.vy < 0) o.vy = 0; }
    if (o.y > LH - 16) { o.y = LH - 16; o.vy = -300; return true; }
    return false;
  }
  const bornes = segK => segK === "salle" ? [PLAFOND + 18, TABLES - 10] : [22, LH - 16];
  const ventA = (t, segK) => segK === "courants" ? Math.sin(t * .9) * 160 : 0;   // le vent des courants d'air (ni dans la salle, ni dans la tour)
  /** ce qui frappe le hibou placé en (px, y) au temps t, dehors : le nom du danger, ou "" (ne change RIEN : sert au jeu et au pilote « humain parfait »).
   *  tv, m (pilote seulement) : on ne tient compte que de ce qui était déjà visible à l'instant tv ; m = la marge de prudence */
  function danger(P, i0, t, cam, px, y, tv, m, clair) {
    m = m || 0;
    const O = P.O, lim = tv === undefined ? Infinity : camX(tv) + (clair ? LW + 20 : vue(tv));   // le pilote ne voit pas à travers la brume (sauf le pilote « sans faute »)
    for (let i = i0; i < O.length; i++) { const o = O[i], sx = o.x - cam; if (sx > px + 90 || o.x > lim) break;
      if (o.k === "fleche") { if (px > sx - 4 && px < sx + o.w + 4 && y < o.h + 22 + m * .3 - Math.abs(px - sx - o.w / 2) * .6) return "une flèche du toit"; }
      else if (o.k === "chauve") { if (Math.abs(sx - px) < 20 && Math.abs(o.y + Math.sin(t * o.f + o.ph) * o.amp - y) < 17 + m * .2) return "une chauve-souris"; }
      else if (o.k === "lustre") { if (Math.abs(sx - px) < 30 && Math.abs(o.y + Math.sin(t * 1.6 + o.ph) * 6 - y) < 20) return "un lustre"; } }   // la chaîne ne blesse pas
    for (const a of P.A) { if (tv !== undefined && a.ta > tv) continue;
      if (t >= a.ts && t <= a.ts + .45) { const ang = -Math.PI / 3 - (t - a.ts) / .45 * Math.PI / 2, dx = px - (a.x - cam), dy = y - (LH - 20), d = Math.hypot(dx, dy), ao = Math.atan2(dy, dx);
        if (d < a.L + 10 && ao <= -Math.PI / 3 + .05 && ao >= ang - .08) return "la branche du vieux chêne"; } }
    for (const e of P.E) { if (tv !== undefined && e.ta > tv) continue;
      if (t >= e.ts && t < e.ts + .25 && Math.abs(e.x - cam - px) < 26 && y < e.y + 14 + m) return "la foudre"; }
    return "";
  }
  /** ce qui frappe le hibou dans la tour (les poutres) ; tv : comme danger() */
  function dangerTour(T, Yc, px, y, YcV) {
    for (const o of T) { if (o.k !== "poutre") continue; const sy = LH - (o.h - Yc); if (sy < -60 || sy > LH + 60) continue;
      if (YcV !== undefined && LH - (o.h - YcV) < -20) continue;   // pas encore visible pour le pilote
      if (Math.abs(y - sy) < 17 && (px < o.g + 12 || px > o.g + o.gw - 12)) return "une poutre"; }
    return "";
  }
  const ycTour = t => { const q = tourN(nuitDe(t)); return (tNuit(t) - q.t0) * TOUR_V * q.N.ft; };
  /** un pas de temps (dt = 1/60 s) ; appui = le doigt est posé */
  function etape(S, dt, appui) {
    if (S.fini) return;
    S.t += dt; assurerNuits(S);
    if (S.t >= S.tNext) { S.trace.push(S.px, S.y); S.tNext += TRACE_DT; }
    if (S.inv > 0) S.inv -= dt; if (S.comboT > 0) S.comboT -= dt; else S.combo = 0;
    const k = nuitDe(S.t), tl = S.t - debutNuit(k), sg = segA(k, tl);
    if (k !== S.nuit) { S.nuit = k; S.journal.push(["nuit", S.t, k]); ev(S, "nuit", k, 0); }
    if (sg.i !== S.seg) { S.seg = sg.i; S.segK = sg.k; S.journal.push(["seq", S.t, sg.k]); ev(S, "seq", sg.i, 0);
      if (sg.k === "tour") { S.tour = true; S.tx = HX; S.tvx = TOUR_VX * sg.fv; S.y = 440; S.vy = 0; S.boucle = null; S.px = HX; }
      else if (S.tour) { S.tour = false; S.y = 300; S.vy = 0; S.px = HX; } }
    const c = cielA(sg.i); if (c !== S.ciel) { S.ciel = c; ev(S, "ciel", c, 0); }
    S.vent = ventA(S.t, S.segK);
    if (S.tour) return etapeTour(S, dt, appui);
    const cam = camX(S.t), P = S.P;
    // le vol (ou la boucle d'un courant d'air : le hibou est emporté, il ne se dirige plus pendant 1,1 s)
    if (S.boucle) {
      const b = S.boucle; b.a += dt / 1.1 * Math.PI * 2;
      if (b.a >= Math.PI * 3) { S.boucle = null; S.retour = 1; S.vy = 0; b.o.fait = true; S.y = b.o.y; S.px = b.o.x - b.o.r - cam; }
      else { S.px = b.o.x - cam + Math.cos(b.a) * b.o.r; S.y = b.o.y + Math.sin(b.a) * b.o.r; }
    } else {
      const [haut, bas] = bornes(S.segK), sol = volPas(S, dt, appui, S.vent, haut, bas);
      if (S.retour > 0) { S.px = lerp(S.px, HX, Math.min(1, dt * 5)); if (Math.abs(S.px - HX) < .5) { S.px = HX; S.retour = 0; } }
      if (sol && S.t > 2.5) toucher(S, S.segK === "salle" ? "une table" : S.segK === "chene" ? "les ronces" : "l'eau du lac");
    }
    // les objets proches (le tableau est trié par x : on avance le début de la fenêtre, on s'arrête au bord droit)
    const O = P.O; while (S.i0 < O.length && O[S.i0].x - cam < -140) S.i0++;
    for (let i = S.i0; i < O.length; i++) {
      const o = O[i], sx = o.x - cam; if (sx > S.px + 90) break;
      if (o.k === "lettre") { if (o.pris) continue; const ly = o.y + Math.sin(S.t * 3 + o.ph) * 6;
        if (Math.abs(sx - S.px) < 22 && Math.abs(ly - S.y) < 24) { if (S.sac < SAC) { o.pris = true; S.sac++; ev(S, "lettre", sx, ly); } else if (!o.plein) { o.plein = true; ev(S, "plein", 0, 0); } } }
      else if (o.k === "tour") { const f = o.fen; if (f.allumee && S.sac > 0 && Math.abs(S.px - (sx + o.w / 2)) < 34 && Math.abs(S.y - f.y) < 36) { f.allumee = false; livrer(S, sx + o.w / 2, f.y); }
      }   // on passe DEVANT les tours (comme dans le prototype) : seules leurs fenêtres comptent
      else if (o.k === "fenetre") { if (o.allumee && S.sac > 0 && Math.abs(S.px - sx) < 34 && Math.abs(S.y - o.y) < 40) { o.allumee = false; livrer(S, sx, o.y); } }
      else if (o.k === "chapeau") { if (!o.pris && Math.abs(sx - S.px) < 26 && Math.abs(300 + Math.sin(S.t * 2) * 10 - S.y) < 28) { o.pris = true; if (S.vies < 3) S.vies++; ev(S, "chapeau", sx, 300); } }
      else if (o.k === "courant") { if (!o.fait && !S.boucle && Math.abs(o.x - o.r - cam - S.px) < 10 && Math.abs(S.y - o.y) < 40) { S.boucle = { o, a: Math.PI }; S.vy = 0; S.retour = 0; ev(S, "boucle", 0, 0); S.journal.push(["boucle", S.t, 0]); } }
    }
    // le vieux chêne prévient (la branche tremble, la zone rougit) 1,4 s avant de balayer ; la foudre clignote 1,25 s avant de frapper
    for (const a of P.A) { if (!a.vu && S.t >= a.ta) { a.vu = true; ev(S, "annonce", 1, 0); S.journal.push(["annonce", S.t, "chene"]); }
      if (S.t >= a.ts && !a.frappe) { a.frappe = true; S.journal.push(["frappe", S.t, "chene"]); } }
    for (const e of P.E) { if (!e.vu && S.t >= e.ta) { e.vu = true; ev(S, "annonceF", 0, 0); S.journal.push(["annonce", S.t, "foudre"]); }
      if (S.t >= e.ts && !e.frappe) { e.frappe = true; ev(S, "foudre", 0, 0); S.journal.push(["frappe", S.t, "foudre"]); } }
    const q = danger(P, S.i0, S.t, cam, S.px, S.y); if (q) toucher(S, q);
  }
  function etapeTour(S, dt, appui) {
    const Yc = ycTour(S.t), T = tourDe(S);
    if (volTour(S, dt, appui, TOUR_VX * tourN(S.nuit).fv)) toucher(S, "le fond de la tour");
    S.px = S.tx;
    const q = dangerTour(T, Yc, S.px, S.y); if (q) toucher(S, q);
    for (const o of T) {
      const sy = LH - (o.h - Yc); if (sy < -60 || sy > LH + 60) continue;
      if (o.k === "lettre") { if (!o.pris) { const ly = sy + Math.sin(S.t * 3 + o.ph) * 5; if (Math.abs(o.x - S.px) < 22 && Math.abs(ly - S.y) < 24) { if (S.sac < SAC) { o.pris = true; S.sac++; ev(S, "lettre", o.x, ly); } else if (!o.plein) { o.plein = true; ev(S, "plein", 0, 0); } } } }
      else if (o.k === "fenetre") { const fx = o.cote ? 322 : 38; if (o.allumee && S.sac > 0 && Math.abs(S.px - fx) < 52 && Math.abs(S.y - sy) < 40) { o.allumee = false; livrer(S, fx, sy); } }
    }
  }

  /* ---------- les pilotes automatiques (aperçu admin : fantômes inventés ; tests : équilibrage). niveau : { regard, k, bruit, pas, boucle } ---------- */
  // tour : { reaction, geste } = dans la tour, le pilote réfléchit comme le pilote « humain parfait », en plus lent (sinon, il fonce dans les poutres)
  const NIVEAUX = { bon: { regard: 250, k: .13, bruit: 6, pas: .05, boucle: 1, tour: { reaction: .35, geste: .25 } }, moyen: { regard: 150, k: .2, bruit: 34, pas: .14, boucle: .4, tour: { reaction: .5, geste: .35 } },
    debutant: { regard: 100, k: .26, bruit: 60, pas: .22, boucle: 0 } };
  function pilote(niv, graine) {
    if (niv === "humain") return piloteHumain();
    if (niv && niv.humain) return piloteHumain(niv);
    const r = alea(graine || 7), N = typeof niv === "string" ? NIVEAUX[niv] : niv; let cible = 330, tDec = -1, appui = false, err = 0;
    return S => {
      if (S.tour && N.tour) { if (S.t >= tDec) { tDec = S.t + Math.round(N.tour.geste / PAS) * PAS - 1e-9; appui = planifier(S, Math.min(330, viser(S, N, true)), N.tour.reaction, Math.round(N.tour.geste / PAS)); } return appui; }
      if (S.t >= tDec) { tDec = S.t + N.pas; err = (r() * 2 - 1) * N.bruit; cible = viser(S, N) + err; }
      const arret = S.vy < 0 ? -S.vy * S.vy / 1240 : S.vy * S.vy / 1800;   // la distance pour s'arrêter (élan)
      appui = S.y + arret + S.vy * N.k * .5 > cible; return appui;
    };
  }
  /** la hauteur visée : la prochaine lettre ou fenêtre ; sansDanger : sans décaler la cible autour des dangers (le pilote « humain parfait » les évite lui-même) */
  function viser(S, N, sansDanger) {
    if (S.tour) {
      const Yc = ycTour(S.t), T = tourDe(S); let poutre = null, but = null;
      for (const o of T) { const sy = LH - (o.h - Yc); if (sy > S.y + 8 || sy < S.y - 230) continue;
        if (o.k === "poutre" && (!poutre || sy > poutre.sy)) poutre = { o, sy };
        else if (!but && ((o.k === "lettre" && !o.pris && S.sac < SAC) || (o.k === "fenetre" && o.allumee && S.sac > 0))) but = sy; }
      if (poutre && !sansDanger) { const o = poutre.o, besoin = (S.y - poutre.sy + 24) / 330 + .12 + N.pas,   // le temps de passer l'ouverture
          gauche = o.g + 16, droite = o.g + o.gw - 16, reste = S.tvx > 0 ? (droite - S.tx) / S.tvx : (S.tx - gauche) / -S.tvx;
        return S.tx > gauche && S.tx < droite && reste > besoin * 1.1 + .05 ? poutre.sy - 70 : clamp(poutre.sy + 90, 120, LH - 60); }
      let c = but !== null ? Math.max(but, 120) : 380;
      if (!sansDanger) for (const o of T) { if (o.k !== "chauve") continue; const sy = LH - (o.h - Yc); if (Math.abs(sy - S.y) < 150 && Math.abs(o.x - S.tx) < o.amp + 70) c = S.y > sy ? Math.max(c, sy + 60) : Math.min(c, sy - 60); }
      return c;
    }
    const cam = camX(S.t), O = S.P.O; let goal = null, gd = 1e9;
    const haut = S.segK === "salle" ? PLAFOND + 30 : 40, bas = S.segK === "salle" ? TABLES - 34 : LH - 50;
    const loin = Math.min(S.px + N.regard, vue(S.t));   // 🌫️ on ne vise pas ce que la brume cache
    for (let i = S.i0; i < O.length; i++) { const o = O[i], sx = o.x - cam; if (sx > loin) break; if (sx < S.px - 4) continue;
      let y = null;
      if (o.k === "lettre" && !o.pris && S.sac < SAC && !(o.boucle && N.boucle >= .5)) y = o.y;
      else if (o.k === "tour" && o.fen.allumee && S.sac > 0) y = o.fen.y;
      else if (o.k === "fenetre" && o.allumee && S.sac > 0) y = o.y;
      else if (o.k === "chapeau" && !o.pris && S.vies < 3) y = 300;
      else if (o.k === "courant" && !o.fait && N.boucle > 0 && (N.boucle >= 1 || ((o.x * 7) % 10) / 10 < N.boucle)) y = o.y;
      if (y !== null && sx < gd) { gd = sx; goal = y; } }
    let c = goal === null ? (S.segK === "salle" ? 380 : 330) : goal;
    c = clamp(c, haut, bas);
    if (sansDanger) return c;
    // les dangers juste devant : on décale la cible
    for (let i = S.i0; i < O.length; i++) { const o = O[i], sx = o.x - cam; if (sx > S.px + Math.min(150, N.regard)) break; if (sx < S.px - 70) continue;
      if (o.k === "fleche" && sx < S.px + 60 && sx + o.w > S.px - 50) c = Math.max(c, o.h + 50);
      else if (o.k === "lustre" && sx > S.px - 40 && sx < S.px + 70) c = Math.max(c, o.y + 62);
      else if (o.k === "chauve" && sx > S.px - 30) { const h1 = o.y - o.amp - 26, h2 = o.y + o.amp + 26;
        if (c > h1 && c < h2) c = (o.y > 330 && h1 > haut + 10) || h2 > bas ? h1 : h2;
        else if (sx < S.px + 120 && ((S.y > h2 && c < h1) || (S.y < h1 && c > h2))) c = S.y > h2 ? h2 + 6 : h1 - 6; } }   // ne pas traverser son vol
    for (const a of S.P.A) if (S.t > a.ta - .3 && S.t < a.ts + .5) c = Math.min(c, 250);
    for (const e of S.P.E) if (S.t > e.ta && S.t < e.ts + .3 && Math.abs(e.x - camX(e.ts) - S.px) < 60) c = Math.max(c, e.y + 48);
    return clamp(c, haut, bas);
  }

  /* ---------- le pilote « humain parfait » (tests) : il voit avec 0,25 s de retard (temps de réaction) et ne change de geste qu'une fois toutes les
     0,18 s au mieux. À chaque décision, il essaie tous les enchaînements de gestes sur 1,3 s (7 gestes) avec ce qu'il a déjà vu, et garde le plus sûr
     qui va vers les lettres et les fenêtres. S'il survit nuit après nuit, c'est que rien n'est impossible pour un humain très fort. ---------- */
  const H_REACT = .25, H_GESTE = .18, H_PROF = 7, H_MARGE = 30, H_PAS0 = Math.round(H_GESTE / PAS);
  function piloteHumain(o) {
    let tDec = -1, appui = false; o = o || {};
    return S => {
      if (S.t + 1e-9 < tDec) return appui;
      tDec = S.t + H_PAS0 * PAS - 1e-9;
      appui = S.boucle || S.fini ? false : planifier(S, S.tour ? Math.min(330, viser(S, NIVEAUX.bon, true)) : prudent(S, viser(S, NIVEAUX.bon, true), o), o.react, 0, o);   // dans la tour, il reste au milieu : le temps de voir venir la poutre suivante
      return appui;
    };
  }
  /** un humain prudent : un éclair annoncé qui tombera sur lui bientôt, il reste dessous d'avance ; le vieux chêne annoncé, il monte d'avance */
  function prudent(S, c, o) {
    const tv = S.t - (o && o.react !== undefined ? o.react : H_REACT);
    for (const e of S.P.E) { if (e.ta > tv || e.ts + .25 < S.t || e.ts > S.t + 2.5) continue; const x0 = e.x - camX(e.ts) - HX, x1 = e.x - camX(e.ts + .25) - HX;
      if (Math.min(x0, x1) < 40 && Math.max(x0, x1) > -40) c = Math.max(c, Math.min(LH - 60, e.y + 14 + 60)); }
    for (const a of S.P.A) if (a.ta <= tv && a.ts + .45 >= S.t && a.ts < S.t + 2.5) c = Math.min(c, 230);
    if (!S.tour) { const O = S.P.O, cam = camX(S.t), lim = camX(tv) + (o && o.clair ? LW + 20 : vue(tv));   // une flèche du toit déjà visible arrive dans moins d'une seconde : il reste dessous (même si une fenêtre l'attire plus haut)
      for (let i = S.i0; i < O.length && O[i].x <= lim; i++) { const o = O[i], sx = o.x - cam; if (o.k === "fleche" && sx + o.w > S.px - 30 && sx < S.px + 220) c = Math.max(c, Math.min(LH - 60, o.h + 52)); } }
    return c;
  }
  function planifier(S, cible, react, pasG, o) {
    const H_PAS = pasG || H_PAS0, tv = S.t - (react === undefined ? H_REACT : react), P = S.P, k = nuitDe(S.t), tl = S.t - debutNuit(k), tour = S.tour, TQ = tourN(k), vx = TOUR_VX * TQ.fv;
    const tLim = debutNuit(k) + (tour ? TQ.t1 : tl < TQ.t0 ? TQ.t0 : dureeNuit(k) + tourN(k + 1).t0) - 1e-6;   // on ne prévoit pas à travers l'entrée ou la sortie de la tour
    const [haut, bas] = bornes(S.segK), T = tour ? tourDe(S) : null, YcV = tour ? ycTour(Math.max(tv, debutNuit(k) + TQ.t0)) : 0;
    let meilleur = -Infinity, choix = false;
    const essai = (st, t, d, sc, premier) => {
      for (let ai = 0; ai < 2; ai++) {
        const a = ai === 0, s = { y: st.y, vy: st.vy, px: st.px, retour: st.retour, tx: st.tx, tvx: st.tvx }, p0 = d === 0 ? a : premier;
        let tt = t, v = sc, coup = false, fin = false;
        for (let i = 0; i < H_PAS; i++) {
          tt += PAS; if (tt >= tLim) { fin = true; break; }
          if (tour) { if (volTour(s, PAS, a, vx) || dangerTour(T, ycTour(tt), s.tx, s.y, YcV)) { coup = true; break; } }
          else { const sk = segAt(tt).k, bb = bornes(sk), sol = volPas(s, PAS, a, ventA(tt, sk), bb[0], bb[1]);
            if (s.retour > 0) { s.px = lerp(s.px, HX, Math.min(1, PAS * 5)); if (Math.abs(s.px - HX) < .5) { s.px = HX; s.retour = 0; } }
            if ((sol && tt > 2.5) || danger(P, S.i0, tt, camX(tt), s.px, s.y, tv, o && o.marge !== undefined ? o.marge : H_MARGE, o && o.clair)) { coup = true; break; } }
          v -= Math.abs(s.y - cible) * (1 + d * .15);
        }
        if (coup) { const w = -1e9 + (tt - S.t) * 1e6; if (w > meilleur) { meilleur = w; choix = p0; } continue; }
        if (fin || d + 1 >= H_PROF) { const w = v - Math.max(0, s.y + Math.max(0, s.vy) * .25 - (tour ? LH - 40 : bas - 12)) * 40 - Math.max(0, (tour ? 90 : haut + 10) - s.y) * 5 - (tour || fin ? 0 : auDela(P, s, tt, tv) + Math.max(0, -s.vy - 150) * Math.max(0, 300 - s.y) * .5);   // prudence : ne pas filer tout en haut à pleine vitesse (une flèche peut surgir)
          if (w > meilleur) { meilleur = w; choix = p0; } continue; }
        essai(s, tt, d + 1, v, p0);
      }
    };
    essai({ y: S.y, vy: S.vy, px: S.px, retour: S.retour, tx: S.tx, tvx: S.tvx }, S.t, 0, 0, false);
    return choix;
  }
  /** au bout de ce qu'il prévoit, le pilote regarde encore les éclairs et le vieux chêne DÉJÀ annoncés qui frapperont plus tard :
   *  peut-il encore se mettre à l'abri à temps (en se laissant tomber, ou en montant à fond) ? sinon, ce plan est mauvais */
  function auDela(P, s, t, tv) {
    let pen = 0;
    for (const e of P.E) { if (e.ta > tv || e.ts + .25 <= t || e.ts > t + 2.2) continue;
      const x0 = e.x - camX(e.ts) - HX, x1 = e.x - camX(e.ts + .25) - HX; if (Math.min(x0, x1) > 30 || Math.max(x0, x1) < -30) continue;
      const besoin = e.y + 14 + 12, y = extreme(s, Math.max(0, e.ts - t), false); if (y < besoin) pen += 5e7 + (besoin - y) * 1e4; }
    for (const a of P.A) { if (a.ta > tv || a.ts + .45 <= t || a.ts > t + 2.2) continue;
      const y = extreme(s, Math.max(0, a.ts - t), true); if (y > 300) pen += 5e7 + (y - 300) * 1e4; }
    return pen;
  }
  /** la hauteur atteinte au bout de dt en montant à fond (haut) ou en se laissant tomber */
  function extreme(s, dt, haut) { let y = s.y, vy = s.vy; for (let t = 0; t < dt; t += PAS) { vy = clamp(vy + (haut ? -900 : 620) * PAS, -330, 300); y = clamp(y + vy * PAS, 22, LH - 16); } return y; }
  /** une tournée complète simulée (sans dessin), jusqu'à la dernière plume ou tMax secondes : { lettres, trace, chocs, pourquoi, … } */
  function simuler(niv, graine, tMax) {
    const S = nouvelleS(), p = pilote(niv, graine), fin = tMax || NUIT1; let n = 0;
    while (!S.fini && n++ < fin * 60 + 10) { etape(S, PAS, p(S)); S.ev.length = 0; }
    if (!S.fini) finirS(S, "arret");
    return { lettres: S.livrees, trace: coderTrace(S.trace), chocs: S.chocs, pourquoi: S.pourquoi, t: Math.round(S.t * 10) / 10, combo: S.meilleurCombo, livraisons: S.lettres, nuit: S.nuit,
      journalChocs: S.journal.filter(j => j[0] === "choc").map(j => j[2]), liv: coderLiv(S.liv), ch: coderChocs(S.chocT), S };
  }

  /* ---------- le carnet de vol envoyé au serveur : chaque livraison (heure au 1/20 s, 3 caractères + le gain, 1 caractère) et chaque choc (heure) ;
     le serveur RECALCULE les points avec les mêmes règles (enchaînement, pleine lune de chaque nuit) : ils doivent tomber juste ---------- */
  const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  const q3 = t => { const q = clamp(Math.round(t * LIV_Q), 0, 262143); return B64[q >> 12] + B64[(q >> 6) & 63] + B64[q & 63]; };
  function coderLiv(L) { let c = ""; for (let i = 0; i + 1 < L.length; i += 2) c += q3(L[i]) + B64[clamp(L[i + 1], 0, 63)]; return c; }
  function coderChocs(L) { let c = ""; for (const t of L) c += q3(t); return c; }
  /** les points recalculés depuis le carnet (le serveur fait exactement le même calcul : Hibou.js, vsHibRejouer_) ; -1 si impossible */
  function rejouerTournee(liv, ch) {
    liv = String(liv || ""); ch = String(ch || "");
    if (liv.length % 4 || ch.length % 3 || !/^[A-Za-z0-9_-]*$/.test(liv + ch)) return -1;
    const d3 = (s, i) => (B64.indexOf(s[i]) << 12) + (B64.indexOf(s[i + 1]) << 6) + B64.indexOf(s[i + 2]), C = [];
    for (let i = 0; i < ch.length; i += 3) C.push(d3(ch, i));
    let pts = 0, cm = 0, der = -1e9, j = 0, ambigu = false;
    for (let i = 0; i < liv.length; i += 4) {
      const q = d3(liv, i), g = B64.indexOf(liv[i + 3]); if (q < der || g < 1) return -1;
      let chocAvant = false, chocMeme = false; while (j < C.length && C[j] <= q) { if (C[j] === q) chocMeme = true; else chocAvant = true; j++; }
      const ecart = q - der, ok = [];   // les enchaînements possibles (tolérance d'1/20 s aux bords : 6 s, choc au même instant, pleine lune)
      if (!chocAvant && ecart <= 6 * LIV_Q + 1) ok.push(Math.min(cm + 1, COMBO_MAX));
      if (chocAvant || chocMeme || ambigu || ecart >= 6 * LIV_Q - 1) ok.push(1);
      const n1 = NUIT1 * LIV_Q, kq = q < n1 ? 0 : 1 + Math.floor((q - n1) / (NUIT * LIV_Q)), tl = (q - (kq ? n1 + (kq - 1) * NUIT * LIV_Q : 0)) / LIV_Q, lune = segsNuit(kq)[6].t0, lunes = [];   // la pleine lune de CETTE nuit (51 s dans chaque nuit depuis le 05/12 ; en entiers, comme le serveur)
      if (tl >= lune - .06 || tl < .06) lunes.push(2); if (tl < lune + .06) lunes.push(1);
      let pris = -1; for (const c of ok) for (const l of lunes) if (c * l === g && pris < 0) pris = c;
      if (pris < 0) return -1;
      pts += g; cm = pris; der = q; ambigu = chocMeme;
    }
    return pts;
  }
  /* ---------- le chemin du vol (fantômes, contrôle du serveur) : 2 caractères par position (x, y sur 64 × 64) toutes les 0,25 s ;
     une très longue tournée ne garde qu'une position sur 2, sur 4… (au plus TRACE_MAX positions) ---------- */
  function coderTrace(tr) { if (!Array.isArray(tr) || tr.length < 20) return null; const n = tr.length >> 1; let m = 1, c = ""; while (n / m > TRACE_MAX) m *= 2;
    for (let i = 0; i < n; i += m) c += B64[clamp(Math.round(tr[i * 2] / LW * 63), 0, 63)] + B64[clamp(Math.round(tr[i * 2 + 1] / LH * 63), 0, 63)];
    return { dt: TRACE_DT * m, c }; }
  function decoderTrace(f) { const c = String(f && f.c || ""), dt = +(f && f.dt); if (!(dt >= .2 && dt <= 4) || c.length < 20 || c.length % 2) return null;
    const out = new Float32Array(c.length); for (let i = 0; i < c.length; i += 2) { const a = B64.indexOf(c[i]), b = B64.indexOf(c[i + 1]); if (a < 0 || b < 0) return null; out[i] = a / 63 * LW; out[i + 1] = b / 63 * LH; }
    return { dt, p: out, n: c.length / 2 }; }
  const COUL_AMIS = ["#4C9AFF", "#2BB6A3", "#E0566B", "#F2994A", "#B4E33D"];
  function hexAmi(nom, i) { try { const c = String(couleurReelle(couleur(nom)) || "").trim(); if (/^#[0-9a-f]{6}$/i.test(c)) return c; if (/^#[0-9a-f]{3}$/i.test(c)) return "#" + c.slice(1).split("").map(x => x + x).join(""); } catch (e) { /* hors appli */ } return COUL_AMIS[(i < 0 ? 0 : i) % 5]; }
  const moiNom = () => { try { return typeof moiVrai === "function" ? moiVrai() : (ETAT && ETAT.moi); } catch (e) { return ""; } };
  let FANT_SRV = [], MON_SRV = null, FANT_T = 0, MON_APERCU = null;
  async function chargerFantomes(force) {
    if (window.__HIBOU_SANS_ENVOI || (!force && Date.now() - FANT_T < 30000)) return; FANT_T = Date.now();
    try { const r = typeof posterAdmin === "function" ? await posterAdmin({ action: "hibou", op: "etat", fantomes: 1 }, 15000) : null;
      if (r && r.ok && Array.isArray(r.fantomes)) { FANT_SRV = r.fantomes; MON_SRV = r.monFantome && r.monFantome.c ? r.monFantome : null; majChoixFant(); } } catch (e) { /* sans fantômes */ }
  }
  let FANT_APERCU = null;
  function fantomesApercu() {   // aperçu admin : trois pilotes INVENTÉS, joués par les pilotes automatiques (aucune vraie donnée)
    if (!FANT_APERCU) FANT_APERCU = [["Pilote A", "bon", 11], ["Pilote B", "moyen", 23], ["Pilote C", "debutant", 5]].map(([nom, niv, g]) => { const s = simuler(niv, g); return { nom, n: s.lettres, dt: s.trace.dt, c: s.trace.c }; });
    return FANT_APERCU;
  }
  /** 👻 04/12 (Théo) : les fantômes de la tournée, au choix (comme le ver : « Les 2 · 👑 Le 1er · 👻 Mon record · Aucun », gardé sur l'appareil) :
      mon record (le serveur le renvoie ; en aperçu, ma meilleure tournée de l'aperçu, jamais gardée) et le 1er du mois s'il me devance */
  const autresSrc = () => { const moi = moiNom(); return (window.__HIBOU_SANS_ENVOI ? fantomesApercu() : FANT_SRV).filter(f => f && f.nom && f.nom !== moi); };
  function amisFantomes(tous) {
    const prep = f => { const F = f && decoderTrace(f); return F && F.n > 8 ? { nom: String(f.nom || "toi"), n: +f.n || 0, F } : null; };
    const mien = prep(window.__HIBOU_SANS_ENVOI ? MON_APERCU : MON_SRV), autres = autresSrc().map(prep).filter(Boolean);
    return (typeof mjFantomes === "function" ? mjFantomes(mien, autres, f => f.n, tous) : []).map(a => Object.assign(a, { hex: a.moi ? MJ_FANT_COUL.moi : MJ_FANT_COUL.or }));
  }
  /** le choix des fantômes sur l'écran d'intro (seulement s'il y a au moins un fantôme à montrer) ; mis à jour quand les fantômes arrivent */
  function majChoixFant() { const J = JEU, z = J && J.o.querySelector(".hib-intro.on .mj-fant"); if (!z || typeof avFantChoix !== "function") return; try { avFantChoix(z, amisFantomes(true), majChoixFant); J.amis = amisFantomes(); } catch (e) { /* sans choix */ } }

  /* ---------- les lutins (dessinés une fois : halos, lettre, bougie) ---------- */
  let LUT = null;
  function lutins() {
    if (LUT) return LUT;
    const mk = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d")); return c; };
    const halo = (r, col) => mk(r * 2, r * 2, g => { const d = g.createRadialGradient(r, r, 0, r, r, r); d.addColorStop(0, col); d.addColorStop(1, "rgba(255,231,163,0)"); g.fillStyle = d; g.fillRect(0, 0, r * 2, r * 2); });
    LUT = {
      halo: halo(40, "rgba(255,226,150,.85)"), haloR: halo(30, "rgba(255,70,90,.55)"), haloP: halo(16, "rgba(255,232,170,.9)"), lune: halo(90, "rgba(255,246,214,.55)"), haloV: halo(36, "rgba(120,255,160,.75)"),
      lettre: mk(30, 22, g => { g.fillStyle = "#F7F1DE"; g.fillRect(4, 4, 22, 14); g.strokeStyle = "#B9A77E"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(4, 4); g.lineTo(15, 13); g.lineTo(26, 4); g.stroke(); g.fillStyle = "#B3263A"; g.beginPath(); g.arc(15, 13, 3, 0, 7); g.fill(); }),
      bougie: mk(10, 30, g => { g.fillStyle = "#F4EEDC"; g.fillRect(3, 10, 4, 18); g.fillStyle = "#FFE7A3"; g.beginPath(); g.ellipse(5, 6, 2.4, 5, 0, 0, 7); g.fill(); g.fillStyle = "#FFFFFF"; g.beginPath(); g.ellipse(5, 7, 1, 2.4, 0, 0, 7); g.fill(); }),
      chapeau: mk(44, 46, g => { g.fillStyle = "#3B2A66"; g.beginPath(); g.moveTo(22, 2); g.quadraticCurveTo(26, 18, 34, 36); g.lineTo(10, 36); g.quadraticCurveTo(18, 18, 22, 2); g.fill(); g.beginPath(); g.ellipse(22, 37, 20, 5, 0, 0, 7); g.fill(); g.fillStyle = "#F2C14E"; g.fillRect(12, 30, 20, 4); g.fillStyle = "#FFE7A3"; g.beginPath(); g.arc(24, 18, 2, 0, 7); g.fill(); })
    };
    return LUT;
  }
  const PALIER = () => { try { const C = window.__HIBOU_SANS_ENVOI ? window.__HIBOU_C : (window.MJ || (typeof MJ !== "undefined" ? MJ : null) || {}).courant, s = C && C.etat && C.etat.scene; return clamp(+(s && s.palier) || 0, 0, 3); } catch (e) { return 0; } };

  /* ---------- le son (WebAudio, coupé si indisponible ou si le son de l'appli est coupé) ---------- */
  function sonHibou() {
    let ac = null; try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ac = new AC(); } catch (e) { return null; }
    const bip = (f1, f2, d, type, vol) => { try { const o = ac.createOscillator(), g = ac.createGain(); o.type = type || "triangle"; o.frequency.setValueAtTime(f1, ac.currentTime); o.frequency.exponentialRampToValueAtTime(f2, ac.currentTime + d);
      g.gain.setValueAtTime(vol || .07, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + d + .05); o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + d + .08); } catch (e) { /* muet */ } };
    return { lettre() { bip(880, 1320, .1); }, livre() { bip(660, 990, .12); setTimeout(() => bip(990, 1480, .14), 90); }, choc() { bip(160, 50, .3, "sine", .35); },
      foudre() { bip(90, 30, .5, "sawtooth", .12); }, alerte() { bip(520, 380, .18, "square", .04); }, pause() { try { ac.suspend(); } catch (e) { } }, reprise() { try { ac.resume(); } catch (e) { } }, fin() { try { ac.close(); } catch (e) { } } };
  }

  /* ---------- le jeu à l'écran ---------- */
  let JEU = null;
  function ouvrirHibou() {
    if (JEU) return;
    styleHibou(); chargerFantomes();
    const o = document.createElement("div"); o.className = "hib-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Le hibou postal");
    o.innerHTML = '<canvas class="hib-cv" aria-hidden="true"></canvas>' +
      '<div class="hib-hud"><span class="hib-l" aria-live="polite">⭐ 0</span><span class="hib-sac" aria-label="Lettres dans le sac">🎒 0/3</span><span class="hib-v" aria-label="Plumes">🪶🪶🪶</span><span class="hib-t" aria-label="Nuit">🌙 1</span><button type="button" class="hib-x" aria-label="Fermer">✕</button></div>' +
      '<div class="hib-msg" aria-live="polite"></div><div class="hib-intro"></div><div class="hib-tourne" role="status">📱 Tourne ton téléphone en hauteur</div>';
    document.body.appendChild(o); document.body.classList.add("hib-ouvert");   // l'appli dessous n'est plus dessinée pendant le vol
    const cv = o.querySelector("canvas"), g = cv.getContext("2d", { alpha: false });
    const J = JEU = { o, cv, g, S: null, appui: false, raf: 0, dernier: 0, acc: 0, W: 1, H: 1, dpr: 1, s: 1, ox: 0, oy: 0, etat: "intro", pause: false, msgT: 0, flash: 0, parts: new Array(60), np: 0,
      qual: 1, qn: 0, qs: 0, son: window.HIB_SON_OFF || lire("versus.son") === "0" ? null : sonHibou(), amis: [], moisDepart: MOIS_K, ips: [], palier: PALIER(), annonceT: -9 };
    for (let i = 0; i < 60; i++) J.parts[i] = { x: 0, y: 0, vx: 0, vy: 0, v: 0, c: "#fff" };
    try { J.reduit = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("reduit"); } catch (e) { J.reduit = false; }
    const taille = () => { const r = o.getBoundingClientRect(); J.dpr = Math.min(1.5, window.devicePixelRatio || 1) * J.qual; J.W = r.width; J.H = r.height; cv.width = Math.round(J.W * J.dpr); cv.height = Math.round(J.H * J.dpr);
      const hud = 52; J.s = Math.min(J.W / LW, (J.H - hud) / LH); J.ox = (J.W - LW * J.s) / 2; J.oy = Math.max(hud, (J.H - LH * J.s) * .3 + hud * .7); if (J.oy + LH * J.s > J.H) J.oy = J.H - LH * J.s; J.ciel = null;
      if (window.Ordi && Ordi.colonne) Ordi.colonne(o, J.ox, LW * J.s); };   // 💻 (10/12/2026) compteurs au-dessus de la colonne (ordinateur)
    taille(); J.taille = taille; addEventListener("resize", taille);
    const bas = e => { if (e.target.closest("button, .hib-intro, .hib-msg.fin")) return; e.preventDefault(); J.appui = true; if (J.etat === "pret") demarrer(); };
    const haut = () => { J.appui = false; };
    o.addEventListener("pointerdown", bas); addEventListener("pointerup", haut); addEventListener("pointercancel", haut); J.haut = haut;
    J.clavier = e => { if (e.code === "Space" || e.key === " ") { e.preventDefault(); if (e.type === "keydown") { J.appui = true; if (J.etat === "pret") demarrer(); } else J.appui = false; } else if (e.key === "Escape" && e.type === "keydown") fermerHibou(); };
    document.addEventListener("keydown", J.clavier); document.addEventListener("keyup", J.clavier);
    J.visib = () => { if (document.visibilityState === "hidden") { if (J.etat === "vol") mettrePause(true); if (J.son) J.son.pause(); } else if (J.son) J.son.reprise(); }; document.addEventListener("visibilitychange", J.visib);
    o.querySelector(".hib-x").addEventListener("click", () => fermerHibou());
    intro();
    J.raf = requestAnimationFrame(boucle);
  }
  function intro() {
    const J = JEU, C = (window.MJ && MJ.courant && MJ.courant.type === "hibou" && MJ.courant) || window.__HIBOU_C || null, K = (C && C.contenu) || {};
    const rec = +lire(CLE_RECORD) || 0, el = J.o.querySelector(".hib-intro");
    el.innerHTML = '<div class="hib-carte"><b class="hib-titre">' + esc2((K.ico || "🦉") + " " + (K.titre || "")) + "</b>" + (K.accroche ? "<p>" + esc2(K.accroche) + "</p>" : "") +
      '<p class="hib-geste">👆 Maintiens pour monter · lâche pour planer</p>' +
      '<p class="hib-base ordi-clavier">⌨️ Au clavier : <kbd>Espace</kbd> maintenue pour monter, relâchée pour planer</p>' +   // ⌨️ (10/12/2026) seulement en version ordinateur
      '<p class="hib-base">✉️ Attrape les lettres (3 dans le sac) · 🪟 passe devant une fenêtre allumée pour livrer · 🪶 3 plumes</p>' +
      '<p class="hib-base">⭐ Chaque lettre livrée = 1 point ; livre vite après la précédente (moins de 6 s) : ×2, ×3… jusqu\'à ×5 ; sous la pleine lune, tout compte double.</p>' +
      (K.regle && K.regle.length ? "<details class=\"hib-plus regle-plus\"><summary>📖 Toute la règle</summary><ul>" + K.regle.map(l => "<li>" + esc2(l) + "</li>").join("") + "</ul></details>" : "") +
      '<div class="avj-fant mj-fant" hidden></div>' +
      '<small>' + (rec ? "🏆 Ton record du mois : " + rec + " point" + (rec > 1 ? "s" : "") : "Première tournée du mois") + (window.__HIBOU_SANS_ENVOI ? " · aperçu : rien n'est envoyé" : "") + "</small>" +
      '<button type="button" class="hib-go">▶ S\'envoler</button></div>';
    el.classList.add("on"); J.etat = "intro"; majChoixFant();
    if (window.incAccueil) incAccueil(el.querySelector(".hib-carte") || el, 202702);   // 🌀 la 4e semaine : une faille s'est ouverte (js/42-incursions.js)
    el.querySelector(".hib-go").addEventListener("click", () => { el.classList.remove("on"); J.etat = "pret"; J.amis = amisFantomes(); message('👆 Maintiens pour monter<small>lâche pour planer · touche l\'écran pour partir</small>', 99); });
  }
  const esc2 = t => typeof esc === "function" ? esc(t) : String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function demarrer() { const J = JEU; J.S = nouvelleS(); J.etat = "vol"; J.acc = 0; J.dernier = 0; J.gR = J.gJ = 0; J.compte = 0; J.pause = false; J.o.classList.remove("en-pause"); J.moisDepart = moisCourant(); J.amis = amisFantomes(); J.palier = PALIER(); J.envoye = false; message("", 0); maj();   // le mois où la tournée COMMENCE (tolérance de minuit au serveur)
    // le jeton de départ : le serveur note SON heure maintenant (une tournée sans départ noté, ou plus longue que le temps écoulé depuis, ne compte pas)
    if (!window.__HIBOU_SANS_ENVOI) { const S = J.S;
      S.depart = (async () => { try { const r = typeof posterAdmin === "function" ? await posterAdmin({ action: "hibou", op: "debut" }, 15000) : null; return r && r.ok ? (typeof r.id === "string" && r.id ? r.id : true) : false; } catch (e) { return false; } })();
      S.depart.then(ok => { if (!ok && JEU === J && J.S === S && J.etat === "vol") message("⚠️ Le départ n'a pas pu être noté (pas de réseau ?) : cette tournée se joue, mais elle ne comptera pas.", 4); }); } }
  function moisCourant() { const d = new Date(); return d.getFullYear() * 100 + d.getMonth() + 1; }
  /** la pause : le ciel est caché (rien à étudier pendant la pause) ; à la reprise, « 3, 2, 1 » ciel visible, puis le vol repart */
  function mettrePause(oui, pourquoi) {
    const J = JEU; if (!J || J.etat !== "vol" && !J.pause) return; J.pause = true; J.appui = false; J.compte = 0;
    if (oui) { J.o.classList.add("en-pause"); message('⏸ ' + (pourquoi || "En pause") + '<small><button type="button" class="hib-rep">▶ Reprendre</button></small>', 999); const b = J.o.querySelector(".hib-rep"); if (b) b.addEventListener("click", () => mettrePause(false)); }
    else { J.o.classList.remove("en-pause"); J.compte = 3; J.dernier = 0; message('<span class="hib-compte">3</span>', 999); }
  }
  function fermerHibou() {
    const J = JEU; if (!J) { window.__HIBOU_SANS_ENVOI = false; return; }
    if (J.etat === "vol" && J.S && !J.S.fini && !J.envoye && J.S.t > 2) {   // tournée arrêtée en plein vol : elle compte telle quelle (record local et serveur)
      const S = J.S, n = S.livrees, ancien = +lire(CLE_RECORD) || 0; finirS(S, "arret"); if (n > ancien || lire(CLE_RECORD) === null) ecrire(CLE_RECORD, String(Math.max(n, ancien)));
      try { if (typeof toast === "function" && !window.__HIBOU_SANS_ENVOI) toast("🏁 Tournée arrêtée : tes " + n + " point" + (n > 1 ? "s" : "") + " comptent"); } catch (e) { /* hors appli */ }
      envoyer(S); }
    window.__HIBOU_SANS_ENVOI = false; cancelAnimationFrame(J.raf);
    removeEventListener("resize", J.taille); removeEventListener("pointerup", J.haut); removeEventListener("pointercancel", J.haut);
    document.removeEventListener("keydown", J.clavier); document.removeEventListener("keyup", J.clavier); document.removeEventListener("visibilitychange", J.visib);
    if (J.son) J.son.fin(); J.o.remove(); document.body.classList.remove("hib-ouvert"); JEU = null;
  }
  /** niveau : 2 = la bulle d'une nouveauté (les petites bulles ne la cachent pas tant qu'elle dure), 1 = importante (un choc, une annonce) */
  function message(txt, duree, fin, niveau) { const J = JEU; if (!J) return; if (txt && !fin && !niveau && (duree || 1.4) < 90 && J.msgN === 2 && J.msgT > 0) return; J.msgN = niveau || 0; const m = J.o.querySelector(".hib-msg"); m.className = "hib-msg" + (txt ? " on" : "") + (fin ? " fin" : ""); m.innerHTML = txt; J.msgT = duree || 1.4; }
  function boucle(now) {
    const J = JEU; if (!J) return; const t0 = performance.now();
    if (!J.dernier) J.grace = 6; else if (J.grace > 0) J.grace--;   // 6 images de grâce après un départ ou une reprise (la 1re image prépare les dessins)
    const brut = J.dernier ? (now - J.dernier) / 1000 : PAS, dt = Math.min(IMG_MAX, brut); J.dernier = now;
    if (J.ips.length > 120) J.ips.shift(); J.ips.push(dt);
    if (J.compte > 0) { const c0 = Math.ceil(J.compte); J.compte -= Math.min(dt, .1);   // « 3, 2, 1 » à la reprise : le vol est encore arrêté
      if (J.compte <= 0) { J.compte = 0; J.pause = false; J.acc = 0; J.gR = J.gJ = 0; message("", 0); } else if (Math.ceil(J.compte) !== c0) message('<span class="hib-compte">' + Math.ceil(J.compte) + "</span>", 999); }
    if (J.msgT > 0 && J.msgT < 90 && (J.msgT -= dt) <= 0) J.o.querySelector(".hib-msg").classList.remove("on");
    const couche_ = J.tourne || (J.tourne = (() => { try { return matchMedia("(orientation: landscape) and (pointer: coarse) and (max-height: 560px)"); } catch (e) { return { matches: false }; } })());
    if (J.etat === "vol" && !J.pause && !couche_.matches && brut > IMG_MAX && !(J.grace > 0)) mettrePause(true);   // l'appareil a figé plus de 0,25 s : pause, ciel caché (jamais de vol au ralenti)
    else if (J.etat === "vol" && !J.pause && !couche_.matches) {
      J.acc += dt; let n = 0;
      // le temps n'est jamais jeté : jusqu'à 0,25 s de pas fixes rattrapés par image, chacun avec l'appui du moment (le serveur rejoue les mêmes pas)
      while (J.acc >= PAS && n < PAS_IMG) { const S = J.S; etape(S, PAS, J.auto ? J.auto(S) : J.appui); J.acc -= PAS; n++; lireEv(J, S); if (S.fini) { finir(); break; } }
      if (J.etat === "vol" && tropLent(J, brut, n * PAS)) mettrePause(true, LENT_MSG);
      maj();
      // téléphone qui peine (moins de 40 images/s en moyenne sur 1 s) : le dessin passe en plus basse définition, le jeu ne change pas
      J.qn++; J.qs += dt; if (J.qn >= 60) { if (J.qs / J.qn > 1 / 40 && J.qual > .56) { J.qual = Math.max(.55, J.qual - .15); J.taille(); } J.qn = 0; J.qs = 0; }
    }
    particules(J, dt); if (J.flash > 0) J.flash -= dt * 2.5;
    dessiner(J, now / 1000);
    const c = performance.now() - t0; J.cout = J.cout ? J.cout * .95 + c * .05 : c;   // le coût d'une image (ms), pour les tests de fluidité
    J.raf = requestAnimationFrame(boucle);
  }
  /** la garde : si le jeu avance de moins de 85 % du temps réel pendant 3 s, l'appareil est trop lent (le vol passerait au ralenti) : pause */
  function tropLent(J, reel, jeu) { J.gR = (J.gR || 0) + reel; J.gJ = (J.gJ || 0) + jeu; if (J.gR < 3) return false; const lent = J.gJ < .85 * J.gR; J.gR = J.gJ = 0; return lent; }
  function lireEv(J, S) {
    const E = S.ev;
    for (let i = 0; i < E.length; i += 3) {
      const k = E[i], a = E[i + 1], b = E[i + 2];
      if (k === "lettre") { bouffee(J, a, b, "#FFE7A3", 8); if (J.son) J.son.lettre(); }
      else if (k === "livre") { bouffee(J, a, b, "#6EE78C", 14); if (J.son) J.son.livre(); vibrer(15); message(S.combo >= 2 ? "✉️ Livrée ! Enchaînement ×" + Math.min(S.combo, COMBO_MAX) + (S.ciel === 3 ? " (et ×2 sous la lune)" : "") : S.ciel === 3 ? "✉️ Livrée ! ×2 sous la lune" : "✉️ Livrée !", 1); }
      else if (k === "choc") { bouffee(J, S.px, S.y, "#FF6B7D", 14); if (J.son) J.son.choc(); vibrer([40, 30, 60]); message("💥 Touché : " + a + " !", 1.3, false, 1); }
      else if (k === "plein") message("🎒 Sac plein : livre d'abord !", 1.2);
      else if (k === "chapeau") { bouffee(J, a, b, "#C9A8FF", 16); message("🧙 Un chapeau pointu : une plume de plus !", 1.4); }
      else if (k === "boucle") message("🌀 Le courant t'emporte !", 1);
      else if (k === "seq") { const sg = SEQ[a]; if (sg && a > 0) message(sg.nom, 1.8); }
      else if (k === "nuit") { const nv = nouvDe(a);   // 08/12 : les nuits 5, 7, 9 et 11 apportent une nouveauté (bulle plus longue, avec une étiquette)
        if (nv) message('<span class="hib-nouv">🌙 Nuit ' + (a + 1) + "</span>" + nv.txt + "<small>" + nv.sous + "</small>", 3.6, false, 2);
        else message("🌙 Nuit " + (a + 1) + " : le vent forcit, le ciel se remplit…<small>plus vite, plus de dangers, des fenêtres plus rares</small>", 2.6);
        if (J.son) J.son.alerte(); }
      else if (k === "annonce") { message("⚠️ La branche du vieux chêne va frapper : vole haut !", 1.4, false, 1); if (J.son) J.son.alerte(); }
      else if (k === "foudre") { if (!J.reduit) J.flash = 1; if (J.son) J.son.foudre(); if (!J.foudreVue) { J.foudreVue = true; message("⚡ La foudre tombe dans la colonne rouge : évite-la !", 2.2); } }
      else if (k === "annonceF") { if (J.son) J.son.alerte(); }
    }
    E.length = 0;
  }
  function vibrer(p) { try { if (window.SONS && SONS.vibrer) SONS.vibrer(p); else if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* sans vibreur */ } }
  function bouffee(J, x, y, c, n) { if (J.reduit) n = Math.min(n, 4); for (let i = 0; i < n; i++) { const p = J.parts[J.np]; J.np = (J.np + 1) % J.parts.length; p.x = x; p.y = y; p.vx = (Math.random() * 2 - 1) * 90; p.vy = (Math.random() * 2 - 1) * 90; p.v = 1; p.c = c; } }
  function particules(J, dt) { for (let i = 0; i < J.parts.length; i++) { const p = J.parts[i]; if (p.v <= 0) continue; p.x += p.vx * dt; p.y += p.vy * dt; p.v -= dt * 1.7; } }
  let HUD_K = "";
  function maj() {
    const J = JEU, S = J.S; if (!S) return;
    const k = S.livrees + "|" + S.sac + "|" + S.vies + "|" + S.nuit;
    if (k === HUD_K) return; HUD_K = k;
    const q = s => J.o.querySelector(s);
    q(".hib-l").textContent = "⭐ " + S.livrees; q(".hib-sac").textContent = "🎒 " + S.sac + "/" + SAC;
    q(".hib-v").textContent = "🪶".repeat(Math.max(0, S.vies)) + "·".repeat(3 - Math.max(0, S.vies)); q(".hib-t").textContent = "🌙 " + (S.nuit + 1);
  }
  const duree = t => { const m = Math.floor(t / 60), s2 = Math.floor(t % 60); return m ? m + " min " + String(s2).padStart(2, "0") : s2 + " s"; };
  function finir() {
    const J = JEU, S = J.S; J.etat = "fin"; J.appui = false;
    const n = S.livrees, ancien = +lire(CLE_RECORD) || 0, record = n > ancien || lire(CLE_RECORD) === null; if (record) ecrire(CLE_RECORD, String(Math.max(n, ancien)));
    const passe = autresSrc().filter(a => +a.n < n).map(a => a.nom), apercu = !!window.__HIBOU_SANS_ENVOI;
    if (apercu && n > 0 && (!MON_APERCU || n > MON_APERCU.n)) { const tr = coderTrace(S.trace); if (tr) MON_APERCU = { n, dt: tr.dt, c: tr.c }; }   // aperçu : « mon record » le temps de l'aperçu (jamais gardé)
    message('<span class="hib-k">' + (S.pourquoi === "arret" ? "🏁 Tournée arrêtée" : "🪶 Plus de plumes") + "</span><b class=\"hib-n\">⭐ " + n + "</b><span>point" + (n > 1 ? "s" : "") + " · ✉️ " + S.lettres + " lettre" + (S.lettres > 1 ? "s" : "") + " livrée" + (S.lettres > 1 ? "s" : "") + "</span>" +
      "<span>" + (record && n > ancien ? (ancien ? "🏆 Nouveau record ! (avant : " + ancien + " points)" : "🏁 Ta première tournée") : "Record du mois : " + ancien + " points") + "</span>" +
      "<small>🌙 Nuit " + (S.nuit + 1) + " · " + duree(S.t) + " de vol · meilleur enchaînement ×" + Math.max(1, Math.min(COMBO_MAX, S.meilleurCombo)) + (passe.length ? " · tu passes devant " + passe.map(esc2).join(", ") : "") + "</small>" +
      (apercu || J.test || typeof htmlProchainMJ !== "function" ? "" : htmlProchainMJ("hibou", n, ancien)) +   // 🎯 prochain palier (Théo, 12/12/2026 ; js/9-minijeux.js)
      '<small class="hib-env">' + (apercu ? "Aperçu : cette tournée n'est envoyée nulle part." : "⏳ Envoi de ta tournée…") + "</small>" +
      '<span class="hib-bts"><button type="button" class="hib-rejouer">↻ Rejouer</button><button type="button" class="hib-fermer">Fermer</button></span>' +
      (typeof sigLien === "function" && !apercu ? sigLien("grand · hibou", "🦉 Le hibou postal (grand jeu)") : ""), 999, true);   // 🐞 10/12 (Théo) : « Un souci ? », discret, sous le résultat (js/signaler.js), jamais en aperçu admin
    J.o.querySelector(".hib-rejouer").addEventListener("click", () => { message("", 0); J.S = null; J.etat = "pret"; J.amis = amisFantomes(); message('👆 Touche l\'écran pour repartir', 99); });
    J.o.querySelector(".hib-fermer").addEventListener("click", () => fermerHibou());
    envoyer(S);
  }
  async function envoyer(S) {
    const J = JEU; if (J) J.envoye = true;
    if (window.__HIBOU_SANS_ENVOI) return;   // aperçu admin d'un mini-jeu : la tournée ne part jamais au serveur
    const tr = coderTrace(S.trace), el = () => document.querySelector(".hib-msg.fin .hib-env"), mois = (J && J.moisDepart) || MOIS_K;
    const dep = S.depart ? await S.depart : false;   // l'identifiant du départ noté par le serveur (rendu avec la partie : relancer vite n'écrase rien)
    if (!dep) { const e0 = el(); if (e0) e0.textContent = "⚠️ Le départ de cette tournée n'a pas été noté (pas de réseau) : elle ne compte pas. Rejoue avec du réseau."; return; }
    let r = null;
    try { r = typeof posterAdmin === "function" ? await posterAdmin(Object.assign({ action: "hibou", op: "partie", lettres: S.livrees, mois, regles: 2, liv: coderLiv(S.liv || []), ch: coderChocs(S.chocT || []), app: typeof appareilJeu === "function" ? appareilJeu() : "" }, typeof dep === "string" ? { depart: dep } : {}, tr ? { trace: tr } : {}), 20000) : null; } catch (e) { r = null; }
    const e = el();
    if (r && r.ok) { if (r.record) chargerFantomes(true);   // 👻 mon nouveau record devient mon fantôme
      if (e) e.textContent = "✅ " + (r.message || "Tournée enregistrée.") + (typeof r.total === "number" && Array.isArray(r.paliers) ? " · ensemble : " + r.total + " / " + r.paliers[r.paliers.length - 1] + " points" : "") + (r.manque ? " · " + r.manque : "") + (r.mesEssais > 0 ? " · ✋ " + (typeof texteEssais === "function" ? texteEssais(r.mesEssais) : r.mesEssais + " essais") + " ce mois-ci" : "");   // ✋ mes essais du mois (serveur, Essais.js) FANT_T = 0;
      try { if (typeof chargerMJ === "function") chargerMJ(true); } catch (x) { /* la carte se mettra à jour plus tard */ } }
    else if (e) e.textContent = "⚠️ " + (r && r.erreur === "reseau" ? "Pas de réseau : cette tournée n'est pas partie. Rejoue quand le réseau revient." : (r && r.message) || "Le serveur n'a pas reçu cette tournée : rejoue.");
  }

  /* ---------- le dessin ---------- */
  const CIELS = [["#0B1030", "#24305E"], ["#0A0E28", "#2A2F5C"], ["#05060F", "#1A1A33"], ["#101640", "#3A3F7A"]];
  let ETOILES = null;
  function dessiner(J, tt) {
    const g = J.g, S = J.S, t = S ? S.t : 0, ciel = S ? S.ciel : 0, dpr = J.dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = "#070A1C"; g.fillRect(0, 0, J.W, J.H);
    g.setTransform(dpr * J.s, 0, 0, dpr * J.s, dpr * J.ox, dpr * J.oy);
    if (J.cache !== J.s * dpr) { J.cache = J.s * dpr; J.couches = {}; }   // les couches pré-dessinées suivent la taille de l'écran
    if (S && S.tour) dessinerTour(J, g, S, tt); else dessinerDehors(J, g, S, t, ciel, tt);
    // les particules
    for (let i = 0; i < J.parts.length; i++) { const p = J.parts[i]; if (p.v <= 0) continue; g.globalAlpha = p.v; g.fillStyle = p.c; g.fillRect(p.x - 2, p.y - 2, 4, 4); }
    g.globalAlpha = 1;
    // fondu d'entrée / de sortie de la tour
    if (S) { const tl = tNuit(t), TQ = tourN(nuitDe(t)), d = Math.min(Math.abs(tl - TQ.t0), Math.abs(tl - TQ.t1)); if (d < .45) { g.fillStyle = "rgba(5,6,15," + (1 - d / .45).toFixed(3) + ")"; g.fillRect(0, 0, LW, LH); } }
    if (J.flash > 0) { g.fillStyle = "rgba(235,240,255," + (J.flash * .35).toFixed(3) + ")"; g.fillRect(0, 0, LW, LH); }
    if (S && t < 3.5 && J.etat === "vol") { g.font = "700 14px system-ui,sans-serif"; g.textAlign = "center"; g.fillStyle = "rgba(237,234,255,.85)"; g.fillText("Maintiens pour monter · lâche pour planer", LW / 2, 70); }
    // la barre de la nuit (fine, en haut) : elle se remplit jusqu'à la pleine lune, puis la nuit suivante commence
    if (S) { g.fillStyle = "rgba(255,255,255,.15)"; g.fillRect(0, 0, LW, 3); g.fillStyle = "#F2C14E"; g.fillRect(0, 0, LW * Math.min(1, tNuit(t) / dureeNuit(nuitDe(t))), 3); }
    // hors de l'aire de jeu (écran très haut ou très large) : le ciel continue au-dessus, le sol en dessous, rien qui compte pour le jeu
    const tourB = S && S.tour, salleB = S && !S.tour && S.segK === "salle", hh = J.oy / J.s + 2, ww = J.ox / J.s + 2;
    g.fillStyle = tourB ? "#12162F" : salleB ? "#15111F" : CIELS[ciel][0]; g.fillRect(-ww, -hh, LW + 2 * ww, hh);
    g.fillStyle = tourB ? "#12162F" : salleB ? "#2E1E14" : ciel === 3 ? "#1E2758" : "#0F1530"; g.fillRect(-ww, LH, LW + 2 * ww, J.H / J.s);
    if (ww > 2) { g.fillStyle = "#070A1C"; g.fillRect(-ww, 0, ww, LH); g.fillRect(LW, 0, ww, LH); }
  }
  /** une couche pré-dessinée (dessinée une fois à la résolution de l'écran, puis seulement recopiée : rien n'est recalculé à chaque image) */
  function couche(J, cle, w, h, f) {
    let c = J.couches[cle]; if (c) return c;
    const k = J.cache; c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
    const x = c.getContext("2d"); x.setTransform(k, 0, 0, k, 0, 0); f(x); J.couches[cle] = c; return c;
  }
  function etoiles(g, tt, a) {
    if (!ETOILES) { const r = alea(77); ETOILES = new Float32Array(150); for (let i = 0; i < 150; i += 3) { ETOILES[i] = r() * LW; ETOILES[i + 1] = r() * 420; ETOILES[i + 2] = r() * 1.3 + .4; } }
    g.fillStyle = "#EDEAFF";
    for (let k = 0; k < 2; k++) { g.globalAlpha = a * (.55 + .35 * Math.sin(tt * 1.3 + k * 2.1)); g.beginPath(); for (let i = k * 3; i < 150; i += 6) { g.moveTo(ETOILES[i] + ETOILES[i + 2], ETOILES[i + 1]); g.arc(ETOILES[i], ETOILES[i + 1], ETOILES[i + 2], 0, 6.283); } g.fill(); }
    g.globalAlpha = 1;
  }
  function dessinerDehors(J, g, S, t, ciel, tt) {
    const L = lutins(), cam = S ? camX(t) : tt * 30, pal = J.palier, LX = lieux(S ? nuitDe(t) : 0);
    const lr = ciel === 3 ? 44 : 20, lx = 280;
    g.drawImage(couche(J, "ciel" + ciel, LW, LH, x => {   // le ciel, les étoiles, la lune (pleine et grosse à la fin)
      const d = x.createLinearGradient(0, 0, 0, LH); d.addColorStop(0, CIELS[ciel][0]); d.addColorStop(1, CIELS[ciel][1]); x.fillStyle = d; x.fillRect(0, 0, LW, LH);
      etoiles(x, 0, ciel === 2 ? .35 : .9); const ly = ciel === 3 ? 120 : 92;
      x.drawImage(L.lune, lx - lr * 3, ly - lr * 3, lr * 6, lr * 6); x.fillStyle = "#FFF4D6"; x.beginPath(); x.arc(lx, ly, lr, 0, 6.283); x.fill();
      if (ciel !== 3) { x.fillStyle = CIELS[ciel][0]; x.beginPath(); x.arc(lx + 8, ly - 5, lr * .9, 0, 6.283); x.fill(); } }), 0, 0, LW, LH);
    // quelques étoiles qui scintillent (une seule forme)
    if (ciel !== 2) { g.globalAlpha = .4 + .4 * Math.sin(tt * 2.3); g.fillStyle = "#FFFFFF"; g.fillRect(52, 61, 2, 2); g.fillRect(190, 140, 2, 2); g.fillRect(320, 230, 2, 2); g.globalAlpha = 1; }
    // les montagnes au loin (parallaxe 0,1)
    const mo = couche(J, "mont", 720, 270, x => { x.fillStyle = "#121835"; x.beginPath(); x.moveTo(0, 270); for (let k = 0; k < 3; k++) { const b = k * 240; x.lineTo(b, 100); x.lineTo(b + 70, 30); x.lineTo(b + 130, 80); x.lineTo(b + 180, 10); x.lineTo(b + 240, 100); } x.lineTo(720, 270); x.fill(); });
    const m0 = -(cam * .1 % 720); g.drawImage(mo, m0, LH - 270, 720, 270); if (m0 + 720 < LW) g.drawImage(mo, m0 + 720, LH - 270, 720, 270);
    { const I = window.incursionDe && incursionDe(202702); if (I) I.dessiner(g, J, cam, tt); }   // 🌀 la 4e semaine : les montagnes flottantes de Pandora, derrière le château (décor seulement)
    // le château au bord du lac (parallaxe 0,25) : tours gothiques, la tour aux hiboux, fenêtres allumées ; palier 1 : les cheminées fument
    chateauLoin(J, g, cam, tt, pal);
    // le lac (ou le sol de la forêt)
    const enForet = cam + LW > LX.fa && cam < LX.fb;
    g.fillStyle = ciel === 3 ? "#1E2758" : "#0F1530"; g.fillRect(0, LH - 52, LW, 52);
    { const ch = J.couches.chateau; if (ch) { const rf = couche(J, "reflet", 720, 52, x => { x.save(); x.scale(1, -1); x.globalAlpha = .22; x.drawImage(ch, 0, 0, ch.width, ch.height, 0, 50 - 470, 720, 470); x.restore(); }), off = -(cam * .25 % 720);
      g.drawImage(rf, off, LH - 52, 720, 52); if (off + 720 < LW) g.drawImage(rf, off + 720, LH - 52, 720, 52); } }   // le reflet du château dans le lac
    g.fillStyle = "rgba(201,212,255,.16)"; for (let i = 0; i < 6; i++) { const x = ((i * 83 - cam * .6) % (LW + 80) + LW + 80) % (LW + 80) - 40; g.fillRect(x, LH - 40 + (i % 3) * 11, 34 + (i % 2) * 20, 2); }
    g.globalAlpha = .35; g.drawImage(L.lune, lx - 30, LH - 52, 60, 46); g.globalAlpha = 1;
    g.drawImage(couche(J, "brume", LW, 90, x => { const d = x.createLinearGradient(0, 0, 0, 90); d.addColorStop(0, "rgba(160,170,220,0)"); d.addColorStop(.7, "rgba(160,170,220,.13)"); d.addColorStop(1, "rgba(160,170,220,0)"); x.fillStyle = d; x.fillRect(0, 0, LW, 90); }), 0, LH - 120, LW, 90);
    if (enForet) foret(g, cam, LX);
    // les nuages (vent, orage)
    if (ciel === 1 || ciel === 2) { g.fillStyle = ciel === 2 ? "rgba(40,44,70,.55)" : "rgba(169,164,214,.13)"; g.beginPath(); for (let i = 0; i < 5; i++) { const x = ((i * 230 - cam * .6) % (LW + 300) + LW + 300) % (LW + 300) - 150; g.ellipse(x, 60 + i * 37 % 140, 90, 22, 0, 0, 6.283); } g.fill(); }
    // la salle des banquets (une région du monde : on la voit arriver par sa grande porte)
    const sa = LX.sa - cam, sb = LX.sb - cam;
    if (sb > 0 && sa < LW) salle(J, g, sa, sb, cam, tt, pal);
    // l'entrée de la tour (un grand mur de tour qui avance)
    const tx = LX.tx - cam; if (tx < LW + 20 && tx > -260) { g.fillStyle = "#232A52"; g.fillRect(tx - 10, 0, 280, LH); g.fillStyle = "#0B0E22"; g.beginPath(); g.moveTo(tx, LH); g.lineTo(tx, 220); g.quadraticCurveTo(tx + 60, 120, tx + 120, 220); g.lineTo(tx + 120, LH); g.fill();
      g.strokeStyle = "#3A4374"; g.lineWidth = 2; for (let y = 30; y < LH; y += 26) { g.beginPath(); g.moveTo(tx + 130, y); g.lineTo(tx + 270, y); g.stroke(); } }
    if (!S) { hibou(g, HX, 330 + Math.sin(tt * 2) * 10, tt, false, null, 0); return; }
    // les objets
    const O = S.P.O, vb = vue(t), loin = Math.min(LW + 90, vb + 90);   // derrière la brume opaque, rien à dessiner
    for (let i = Math.max(0, S.i0 - 4); i < O.length; i++) { const o = O[i], sx = o.x - cam; if (sx > loin) break; if (sx < -90) continue;
      if (o.k === "tour") { g.fillStyle = "#262E5A"; g.fillRect(sx, LH - o.h, o.w, o.h); g.fillStyle = "#3A4580"; g.beginPath(); g.moveTo(sx - 8, LH - o.h); g.lineTo(sx + o.w / 2, LH - o.h - 46); g.lineTo(sx + o.w + 8, LH - o.h); g.fill();
        g.fillStyle = "#1A2046"; g.fillRect(sx + 4, LH - o.h + 6, o.w - 8, 4);
        const f = o.fen; if (f.allumee) { g.drawImage(L.halo, sx + o.w / 2 - 34, f.y - 34, 68, 68); }
        g.fillStyle = f.allumee ? "#FFE7A3" : "#3D3A63"; g.beginPath(); g.moveTo(sx + o.w / 2 - 10, f.y + 14); g.lineTo(sx + o.w / 2 - 10, f.y - 4); g.quadraticCurveTo(sx + o.w / 2, f.y - 20, sx + o.w / 2 + 10, f.y - 4); g.lineTo(sx + o.w / 2 + 10, f.y + 14); g.fill();
        if (f.allumee && S.sac > 0) { g.drawImage(L.haloV, sx + o.w / 2 - 18, f.y - 46, 36, 36); g.drawImage(L.lettre, sx + o.w / 2 - 9, f.y - 36, 18, 13); } }
      else if (o.k === "fleche") { g.fillStyle = "#4A2238"; g.fillRect(sx, 0, o.w, o.h); g.beginPath(); g.moveTo(sx - 6, o.h); g.lineTo(sx + o.w / 2, o.h + 34); g.lineTo(sx + o.w + 6, o.h); g.fill();   // un danger : couleur à part, liseré rouge
        g.strokeStyle = "#FF5A6E"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(sx, 0); g.lineTo(sx, o.h); g.lineTo(sx - 6, o.h); g.lineTo(sx + o.w / 2, o.h + 34); g.lineTo(sx + o.w + 6, o.h); g.lineTo(sx + o.w, o.h); g.lineTo(sx + o.w, 0); g.stroke(); }
      else if (o.k === "lettre" && !o.pris) { const ly = o.y + Math.sin(t * 3 + o.ph) * 6; g.drawImage(L.haloP, sx - 16, ly - 16, 32, 32); g.drawImage(L.lettre, sx - 15, ly - 11); }
      else if (o.k === "chauve") chauve(g, sx, o.y + Math.sin(t * o.f + o.ph) * o.amp, t, o.ph);
      else if (o.k === "fenetre") { if (o.allumee) g.drawImage(L.halo, sx - 40, o.y - 40, 80, 80); g.fillStyle = o.allumee ? "#FFE7A3" : "#2B2950"; g.beginPath(); g.moveTo(sx - 14, o.y + 26); g.lineTo(sx - 14, o.y - 8); g.quadraticCurveTo(sx, o.y - 34, sx + 14, o.y - 8); g.lineTo(sx + 14, o.y + 26); g.fill();
        g.strokeStyle = "#151A3A"; g.lineWidth = 2; g.beginPath(); g.moveTo(sx, o.y - 22); g.lineTo(sx, o.y + 26); g.moveTo(sx - 14, o.y + 6); g.lineTo(sx + 14, o.y + 6); g.stroke();
        if (o.allumee && S.sac > 0) g.drawImage(L.lettre, sx - 9, o.y - 52, 18, 13); }
      else if (o.k === "lustre") { const cy = o.y + Math.sin(t * 1.6 + o.ph) * 6; g.strokeStyle = "#6B5A3A"; g.lineWidth = 2; g.beginPath(); g.moveTo(sx, PLAFOND); g.lineTo(sx, cy); g.stroke();
        g.strokeStyle = pal >= 2 ? "#F2C14E" : "#9C8550"; g.lineWidth = 4; g.beginPath(); g.ellipse(sx, cy, 26, 8, 0, 0, 6.283); g.stroke();
        for (let k = -2; k <= 2; k++) g.drawImage(L.bougie, sx + k * 11 - 5, cy - 26, 10, 26); g.globalAlpha = .6; g.drawImage(L.halo, sx - 40, cy - 50, 80, 80); g.globalAlpha = 1; }
      else if (o.k === "chapeau" && !o.pris) { const cy = 300 + Math.sin(t * 2) * 10; g.drawImage(L.haloP, sx - 26, cy - 26, 52, 52); g.drawImage(L.chapeau, sx - 22, cy - 26); }
      else if (o.k === "courant") courant(g, sx, o, t); }
    if (vb < LW + 20) brume(J, g, vb, tt);   // 🌫️ la brume (5e nuit et après) cache ce qui vient de loin ; la foudre et le vieux chêne restent visibles par-dessus
    // la foudre annoncée (colonne qui clignote jusqu'à sa hauteur), puis l'éclair
    for (const e of S.P.E) { if (t < e.ta || t > e.ts + .3) continue; const sx = e.x - cam;
      if (t < e.ts && sx - 26 > LW - 14) {   // pas encore à l'écran : un liseré rouge au bord droit, à la hauteur où l'éclair descendra (on le voit venir)
        g.fillStyle = "rgba(255,107,125," + (.35 + (Math.sin(t * 22) > 0 ? .35 : 0)).toFixed(2) + ")"; g.fillRect(LW - 9, 0, 9, e.y + 14); g.fillRect(LW - 22, e.y + 11, 22, 4);
        g.font = "800 16px system-ui,sans-serif"; g.textAlign = "center"; g.fillStyle = "#FFD27A"; g.fillText("⚡", LW - 18, Math.min(LH - 30, e.y + 36)); }
      else if (t < e.ts) { g.fillStyle = "rgba(255,107,125," + (.12 + (Math.sin(t * 22) > 0 ? .2 : 0)).toFixed(2) + ")"; g.fillRect(sx - 26, 0, 52, e.y + 14); g.strokeStyle = "rgba(255,140,150,.9)"; g.lineWidth = 2; g.beginPath(); g.moveTo(sx - 18, e.y + 14); g.lineTo(sx + 18, e.y + 14); g.stroke(); }
      else { g.strokeStyle = "#F4F7FF"; g.lineWidth = 4; g.beginPath(); let y = 0, x = sx; g.moveTo(x, y); for (let k = 0; y < e.y + 14; k++) { y += 28; x = sx + ((k * 37) % 23) - 11; g.lineTo(x, Math.min(y, e.y + 14)); } g.stroke(); g.globalAlpha = .5; g.drawImage(L.halo, sx - 40, e.y - 26, 80, 80); g.globalAlpha = 1; } }
    // le vieux chêne : la zone de la branche rougit et l'arbre tremble avant le coup
    for (const a of S.P.A) { const px = a.x - cam; if (px < -340 || px > LW + 340) continue; chene(g, px, a, t); }
    fantomes(J, g, t, tt);
    if (!(S.inv > 0 && Math.floor(S.inv * 10) % 2)) hibou(g, S.px, S.y, tt, true, null, S.vy, J.appui);
    for (let i = 0; i < S.sac; i++) g.drawImage(L.lettre, S.px - 24 + i * 15, S.y + 16, 14, 10);
  }
  /** 🌫️ la brume : un fondu de 60 avant vue(t), opaque au-delà ; des nappes plus claires qui ondulent (tout est pré-dessiné, aucun flou) */
  function brume(J, g, vb, tt) {
    const C = "86,95,145", f = couche(J, "brumeF", 120, 64, x => { const d = x.createLinearGradient(0, 0, 120, 0); d.addColorStop(0, "rgba(" + C + ",0)"); d.addColorStop(.5, "rgba(" + C + ",.8)"); d.addColorStop(.75, "rgba(" + C + ",1)"); x.fillStyle = d; x.fillRect(0, 0, 120, 64); });
    const n = couche(J, "brumeN", 160, 80, x => { x.scale(1, .5); const d = x.createRadialGradient(80, 80, 0, 80, 80, 80); d.addColorStop(0, "rgba(196,204,240,.5)"); d.addColorStop(1, "rgba(196,204,240,0)"); x.fillStyle = d; x.fillRect(0, 0, 160, 160); });
    const x0 = vb - 60, a = J.reduit ? 0 : tt;
    g.drawImage(f, x0, 0, 120, LH); g.fillStyle = "rgb(" + C + ")"; g.fillRect(x0 + 119, 0, LW + 40 - x0, LH);
    for (let i = 0; i < 5; i++) g.drawImage(n, x0 + 10 + ((i * 47 + a * 9) % 110), 40 + i * 120 + Math.sin(a * .7 + i) * 14, 170, 85);
  }
  const TOURS_LOIN = [[20, 210, 40], [80, 260, 52], [150, 190, 34], [205, 300, 46], [270, 230, 30], [330, 330, 40], [420, 240, 50], [500, 280, 38], [560, 200, 44], [640, 250, 36]];
  function chateauLoin(J, g, cam, tt, pal) {
    const H0 = 470, Y0 = LH - H0;   // la couche couvre le bas de l'écran (y de 170 à 640)
    const ch = couche(J, "chateau", 720, H0, x => {
      x.fillStyle = "#1A2147"; x.beginPath(); x.rect(0, H0 - 170, 720, 120);
      for (const [px, h, w] of TOURS_LOIN) { x.rect(px, H0 - 50 - h, w, h); x.moveTo(px - 6, H0 - 50 - h); x.lineTo(px + w / 2, H0 - 50 - h - w * 1.3); x.lineTo(px + w + 6, H0 - 50 - h); }
      x.fill();
      // créneaux du rempart, le donjon (salle des banquets : hauts vitraux), le pont sur l'eau
      x.beginPath(); for (let k = 0; k < 720; k += 16) x.rect(k, H0 - 178, 9, 8); x.fill();
      x.beginPath(); x.rect(96, H0 - 250, 150, 200); x.moveTo(90, H0 - 250); x.lineTo(171, H0 - 300); x.lineTo(252, H0 - 250); x.fill();
      x.beginPath(); x.rect(430, H0 - 80, 150, 12); for (let k = 440; k < 580; k += 28) x.rect(k, H0 - 70, 8, 20); x.fill();
      const vit = ["#E8B04A", "#C9D4FF", "#E86A6A", "#7FC8A9"];
      for (let k = 0; k < 4; k++) { const vx = 112 + k * 34; x.fillStyle = vit[k]; x.globalAlpha = .55; x.beginPath(); x.moveTo(vx, H0 - 130); x.lineTo(vx, H0 - 205); x.quadraticCurveTo(vx + 8, H0 - 222, vx + 16, H0 - 205); x.lineTo(vx + 16, H0 - 130); x.fill(); }
      x.globalAlpha = 1;
      // la tour aux hiboux : plus haute, perchoirs et ses habitants
      x.fillStyle = "#1A2147"; x.beginPath(); x.rect(326, H0 - 410, 48, 360); x.moveTo(318, H0 - 410); x.lineTo(350, H0 - 470); x.lineTo(382, H0 - 410); x.fill();
      x.fillStyle = "#2B3463"; for (let k = 0; k < 3; k++) x.fillRect(318, H0 - 360 + k * 46, 64, 4);
      x.fillStyle = "#0E1433"; for (let k = 0; k < 6; k++) { x.beginPath(); x.ellipse(326 + (k % 3) * 22, H0 - 366 + Math.floor(k / 3) * 46, 4, 5.4, 0, 0, 6.283); x.moveTo(323 + (k % 3) * 22, H0 - 370 + Math.floor(k / 3) * 46); x.lineTo(324 + (k % 3) * 22, H0 - 375 + Math.floor(k / 3) * 46); x.lineTo(326 + (k % 3) * 22, H0 - 371 + Math.floor(k / 3) * 46); x.fill(); }
      x.fillStyle = "#FFD27A"; x.globalAlpha = .55;
      for (let k = 0; k < TOURS_LOIN.length; k++) { const [px, h, w] = TOURS_LOIN[k]; x.fillRect(px + w / 2 - 3, H0 - 50 - h + 30, 6, 9); if (k % 3 === 0) x.fillRect(px + w / 2 - 3, H0 - 50 - h + 70, 6, 9); }
      x.globalAlpha = 1; });
    const off = -(cam * .25 % 720);
    for (let rep = 0; rep < 2; rep++) { const b = off + rep * 720;
      if (b > LW || b < -720) continue;
      g.drawImage(ch, b, Y0, 720, H0);
      const tours = TOURS_LOIN;
      if (pal >= 1) { g.fillStyle = "rgba(200,205,230,.18)"; for (let k = 0; k < 3; k++) { const [x, h, w] = tours[k * 3 + 1], ph = (tt * .6 + k * .37) % 1; g.beginPath(); g.arc(b + x + w * .8 + ph * 18, LH - 50 - h - w * .8 - ph * 50, 5 + ph * 10, 0, 6.283); g.arc(b + x + w * .8 + ((ph + .5) % 1) * 18, LH - 50 - h - w * .8 - ((ph + .5) % 1) * 50, 5 + ((ph + .5) % 1) * 10, 0, 6.283); g.fill(); } }
      if (pal >= 3) { g.fillStyle = "rgba(242,193,78,.85)"; g.beginPath(); g.arc(b + 357, LH - 400, 4, 0, 6.283); g.fill(); }
    }
  }
  function salle(J, g, sa, sb, cam, tt, pal) {
    const L = lutins(), a = Math.max(0, sa), b = Math.min(LW, sb);
    g.fillStyle = pal >= 2 ? "#3A2C3E" : "#2A2440"; g.fillRect(a, 0, b - a, LH);
    // les grandes fenêtres du fond (décor) et les piliers
    g.fillStyle = "#1C1830"; for (let x = Math.floor((cam * .6) / 120) * 120; x < cam * .6 + LW + 120; x += 120) { const sx = x - cam * .6 + (sa > 0 ? 0 : 0); if (sx + 30 < a || sx > b) continue; g.fillRect(sx - 6, PLAFOND, 12, TABLES - PLAFOND); }
    // le plafond bas et ses poutres
    g.fillStyle = "#15111F"; g.fillRect(a, 0, b - a, PLAFOND); g.fillStyle = "#2E2236"; for (let x = sa - (sa % 60); x < b; x += 60) if (x > a - 60) g.fillRect(x, PLAFOND - 16, 40, 16);
    // les bougies qui flottent (sous le plafond)
    for (let k = 0, nk = (sb - sa) / 41; k < nk; k++) { const x = sa + 40 + k * 41, y = PLAFOND + 34 + ((k * 53) % 70) + Math.sin(tt * 1.4 + k) * 5; if (x < a - 10 || x > b) continue;
      g.globalAlpha = .55 + .3 * Math.sin(tt * 7 + k * 1.7); g.drawImage(L.haloP, x - 12, y - 14, 24, 24); g.globalAlpha = 1; g.drawImage(L.bougie, x - 5, y - 10); }
    // des chapeaux pointus accrochés aux poutres
    for (let k = 0, nk = (sb - sa - 150) / 190; k < nk; k++) { const x = sa + 150 + k * 190; if (x < a - 30 || x > b) continue; g.globalAlpha = .7; g.drawImage(L.chapeau, x - 13, PLAFOND - 2, 26, 27); g.globalAlpha = 1; }
    // les longues tables
    g.fillStyle = "#4A3020"; g.fillRect(a, TABLES, b - a, 10); g.fillStyle = "#2E1E14"; g.fillRect(a, TABLES + 10, b - a, LH - TABLES - 10);
    g.fillStyle = "#F2C14E"; for (let k = 0, nk = (sb - sa - 20) / 31; k < nk; k++) { const x = sa + 20 + k * 31; if (x < a || x > b) continue; g.fillRect(x, TABLES - 5, 6, 5); }
    if (pal >= 2) { g.fillStyle = "rgba(255,210,120,.08)"; g.fillRect(a, PLAFOND, b - a, TABLES - PLAFOND); }
    // la grande porte d'entrée (mur du château) et la sortie
    if (sa > -40 && sa < LW) { g.fillStyle = "#232A52"; g.fillRect(sa - 40, 0, 40, LH); g.fillRect(sa - 40, 0, 60, PLAFOND); g.fillRect(sa - 40, TABLES, 60, LH - TABLES); }
    if (sb > -20 && sb < LW + 40) { g.fillStyle = "#232A52"; g.fillRect(sb, 0, 30, PLAFOND + 20); g.fillRect(sb, TABLES - 20, 30, LH); }
  }
  function foret(g, cam, LX) {
    g.fillStyle = "#070B18"; g.beginPath();
    const off = -(cam * .9 % 90);
    for (let x = off - 90; x < LW + 90; x += 90) { const wx = x + cam * .9; if (wx < LX.fa * .9 - 200 || wx > LX.fb * .9 + 400) continue; g.moveTo(x, LH); g.lineTo(x + 20, LH - 120); g.lineTo(x + 8, LH - 120); g.lineTo(x + 30, LH - 190); g.lineTo(x + 52, LH - 120); g.lineTo(x + 40, LH - 120); g.lineTo(x + 60, LH); }
    g.fill();
  }
  function chene(g, px, a, t) {
    const base = LH - 20, prev = t >= a.ta && t < a.ts, coup = t >= a.ts && t <= a.ts + .45, apres = t > a.ts + .45;
    const tremble = prev ? Math.sin(t * 40) * 3 : 0;
    // la zone menacée (secteur rouge clignotant)
    if (prev) { g.fillStyle = "rgba(255,90,110," + (.1 + (Math.sin(t * 18) > 0 ? .14 : 0)).toFixed(2) + ")"; g.beginPath(); g.moveTo(px, base); g.arc(px, base, a.L, -Math.PI * 5 / 6, -Math.PI / 3); g.closePath(); g.fill(); }
    // le tronc noueux
    g.fillStyle = "#2A1E1A"; g.beginPath(); g.moveTo(px - 26, LH); g.quadraticCurveTo(px - 8 + tremble, base - 90, px - 20 + tremble, base - 150); g.lineTo(px + 18 + tremble, base - 150); g.quadraticCurveTo(px + 8 + tremble, base - 90, px + 26, LH); g.fill();
    g.fillStyle = "#1E2A22"; g.beginPath(); g.ellipse(px + tremble, base - 170, 70, 40, 0, 0, 6.283); g.fill();
    // la branche : au repos vers le haut à droite ; elle balaie vers le haut à gauche, puis revient lentement
    let ang = -Math.PI / 3;
    if (coup) ang = -Math.PI / 3 - (t - a.ts) / .45 * Math.PI / 2; else if (apres) ang = -Math.PI * 5 / 6 + Math.min(1, (t - a.ts - .45) / 2) * Math.PI / 2;
    const L = a.L, ex = px + Math.cos(ang) * L, ey = base + Math.sin(ang) * L, mx = px + Math.cos(ang + .15) * L * .55, my = base + Math.sin(ang + .15) * L * .55;
    g.strokeStyle = "#3A2A22"; g.lineWidth = 12; g.lineCap = "round"; g.beginPath(); g.moveTo(px + tremble, base - 60); g.quadraticCurveTo(mx, my, ex, ey); g.stroke();
    g.lineWidth = 4; g.strokeStyle = "#2C4A30"; g.beginPath(); for (let k = 1; k < 6; k++) { const qx = px + Math.cos(ang) * L * k / 6, qy = base + Math.sin(ang) * L * k / 6; g.moveTo(qx, qy); g.lineTo(qx - 6, qy + 26); } g.stroke(); g.lineCap = "butt";
    if (prev) { g.font = "800 22px system-ui,sans-serif"; g.textAlign = "center"; g.fillStyle = "#FF8A96"; g.fillText("⚠", px - 90, base - 250); }
  }
  function courant(g, sx, o, t) {
    g.strokeStyle = o.fait ? "rgba(201,212,255,.15)" : "rgba(201,212,255,.45)"; g.lineWidth = 3;
    for (let k = 0; k < 3; k++) { const a0 = t * 3 + k * 2.1; g.beginPath(); g.arc(sx, o.y, o.r - 6 + k * 6, a0, a0 + 2.2); g.stroke(); }
    if (!o.fait) { g.fillStyle = "rgba(201,212,255,.7)"; g.beginPath(); g.moveTo(sx - o.r - 16, o.y - 8); g.lineTo(sx - o.r - 2, o.y); g.lineTo(sx - o.r - 16, o.y + 8); g.fill(); }
  }
  function chauve(g, x, y, t, ph) {
    const a = Math.sin(t * 18 + ph) * 8; g.drawImage(lutins().haloR, x - 30, y - 24, 60, 48);   // halo rouge : on la voit sur le ciel de nuit
    g.fillStyle = "#06050F"; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - 12, y - 10 - a, x - 20, y + 2); g.quadraticCurveTo(x - 10, y - 2, x, y + 4); g.quadraticCurveTo(x + 10, y - 2, x + 20, y + 2); g.quadraticCurveTo(x + 12, y - 10 - a, x, y); g.fill();
    g.strokeStyle = "rgba(255,200,210,.75)"; g.lineWidth = 1.2; g.stroke();
    g.fillStyle = "#FF6B7D"; g.fillRect(x - 3, y - 1, 2, 2); g.fillRect(x + 1, y - 1, 2, 2);
  }
  function dessinerTour(J, g, S, tt) {
    const L = lutins(), t = S.t, Yc = ycTour(t);
    // les pierres, l'escalier en colimaçon au fond et les murs : une couche de 160 de haut, recopiée en défilant vers le bas
    const tu = couche(J, "tour", LW, 160, x => { x.fillStyle = "#1E2347"; x.fillRect(0, 0, LW, 160);
      x.strokeStyle = "#323A70"; x.lineWidth = 6; x.beginPath(); x.moveTo(60, 160); x.lineTo(300, 80); x.moveTo(60, 80); x.lineTo(300, 0); x.stroke();
      x.strokeStyle = "#2A3160"; x.lineWidth = 1.5; x.beginPath(); for (let y = 0; y < 160; y += 32) { x.moveTo(36, y + .75); x.lineTo(LW - 36, y + .75); for (let k = (y / 32) % 2 ? 60 : 90; k < LW - 36; k += 60) { x.moveTo(k, y); x.lineTo(k, y + 32); } } x.stroke();
      x.fillStyle = "#12162F"; x.fillRect(0, 0, 36, 160); x.fillRect(LW - 36, 0, 36, 160); });
    for (let y = (Yc % 160) - 160; y < LH; y += 160) g.drawImage(tu, 0, y, LW, 160);
    for (const q of tourDe(S)) { const sy = LH - (q.h - Yc); if (sy < -60 || sy > LH + 60) continue;
      if (q.k === "poutre") { g.fillStyle = "#5A3E2A"; g.fillRect(0, sy - 9, q.g, 18); g.fillRect(q.g + q.gw, sy - 9, LW - q.g - q.gw, 18); g.fillStyle = "#3A281C"; g.fillRect(0, sy + 5, q.g, 4); g.fillRect(q.g + q.gw, sy + 5, LW - q.g - q.gw, 4); }
      else if (q.k === "lettre" && !q.pris) { const ly = sy + Math.sin(t * 3 + q.ph) * 5; g.drawImage(L.haloP, q.x - 16, ly - 16, 32, 32); g.drawImage(L.lettre, q.x - 15, ly - 11); }
      else if (q.k === "fenetre") { const fx = q.cote ? LW - 18 : 18; if (q.allumee) g.drawImage(L.halo, fx - 40, sy - 40, 80, 80); g.fillStyle = q.allumee ? "#FFE7A3" : "#2B2950"; g.fillRect(fx - 10, sy - 18, 20, 36); if (q.allumee && S.sac > 0) g.drawImage(L.lettre, fx + (q.cote ? -40 : 22) - 9, sy - 6, 18, 13); }
      else if (q.k === "chauve") chauve(g, q.x + Math.sin(t * 1.7 + q.ph) * q.amp, sy, t, q.ph); }
    fantomes(J, g, t, tt);
    if (!(S.inv > 0 && Math.floor(S.inv * 10) % 2)) hibou(g, S.px, S.y, tt, true, null, S.vy, J.appui);
    for (let i = 0; i < S.sac; i++) g.drawImage(L.lettre, S.px - 24 + i * 15, S.y + 16, 14, 10);
  }
  const ETIQ = new Float32Array(16);
  function fantomes(J, g, t, tt) {
    if (!J.amis.length) return;
    g.font = "700 10px system-ui,sans-serif"; g.textAlign = "center";
    let nl = 0;
    for (const a of J.amis) { const F = a.F, q = t / F.dt, i = Math.floor(q); if (i >= F.n - 1) continue; const w = q - i, x = lerp(F.p[i * 2], F.p[i * 2 + 2], w), y = lerp(F.p[i * 2 + 1], F.p[i * 2 + 3], w);
      g.globalAlpha = .4; hibou(g, x, y, tt + a.nom.length, false, a.hex, 0); g.globalAlpha = .85; g.fillStyle = a.hex;
      let ly = y - 22; for (let k = 0; k < nl; k++) if (Math.abs(ETIQ[k * 2] - x) < 56 && Math.abs(ETIQ[k * 2 + 1] - ly) < 12) { ly = ETIQ[k * 2 + 1] - 12; k = -1; }   // les noms ne se chevauchent pas
      if (nl < 8) { ETIQ[nl * 2] = x; ETIQ[nl * 2 + 1] = ly; nl++; } g.fillText(a.lab || a.nom, x, ly); }
    g.globalAlpha = 1;
  }
  function hibou(g, x, y, t, moi, col, vy, appui) {
    g.save(); g.translate(x, y); if (moi) g.rotate(clamp(vy / 600, -.4, .4));
    const a = Math.sin(t * (moi && appui ? 22 : 9)) * 10;
    g.fillStyle = col || "#B98A5A"; g.beginPath(); g.moveTo(-6, -2); g.quadraticCurveTo(-24, -14 - a, -30, 2); g.quadraticCurveTo(-16, 0, -6, 6); g.moveTo(6, -2); g.quadraticCurveTo(24, -14 - a, 30, 2); g.quadraticCurveTo(16, 0, 6, 6); g.fill();
    g.fillStyle = col || "#D8B48A"; g.beginPath(); g.ellipse(0, 2, 11, 13, 0, 0, 6.283); g.moveTo(-9, -8); g.lineTo(-7, -16); g.lineTo(-3, -9); g.moveTo(9, -8); g.lineTo(7, -16); g.lineTo(3, -9); g.fill();
    g.fillStyle = "#F7F1DE"; g.beginPath(); g.arc(-4.5, -3, 4.2, 0, 6.283); g.arc(4.5, -3, 4.2, 0, 6.283); g.fill();
    g.fillStyle = "#12112A"; g.beginPath(); g.arc(-4, -3, 2, 0, 6.283); g.arc(5, -3, 2, 0, 6.283); g.fill();
    g.fillStyle = "#F2C14E"; g.beginPath(); g.moveTo(-2, 1); g.lineTo(2, 1); g.lineTo(0, 5); g.fill();
    g.restore();
  }

  function styleHibou() {
    if (document.getElementById("hib-style")) return;
    const s = document.createElement("style"); s.id = "hib-style";
    s.textContent = ".hib-ov{position:fixed;inset:0;z-index:9000;background:#070A1C;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden;color:#EDEAFF;font-family:system-ui,sans-serif}" +
      ".hib-cv{position:absolute;inset:0;width:100%;height:100%;display:block}.hib-ov.en-pause .hib-cv{visibility:hidden}.hib-compte{display:block;font:800 44px/1 Georgia,serif;color:#FFE7A3}" +
      ".hib-hud{position:absolute;top:calc(env(safe-area-inset-top,0px) + 8px);left:10px;right:10px;display:flex;align-items:center;gap:6px;pointer-events:none;font:800 14px/1 system-ui,sans-serif;z-index:3}" +
      ".hib-hud span{background:rgba(18,17,42,.75);border:1px solid #3A3768;padding:7px 9px;border-radius:999px;font-variant-numeric:tabular-nums;white-space:nowrap}.hib-l{color:#FFE7A3}.hib-t{margin-left:auto}" +
      ".hib-x{pointer-events:auto;width:38px;height:38px;flex:none;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(18,17,42,.6);color:#fff;font-size:15px}" +
      ".hib-msg{position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 58px);transform:translate(-50%,0) scale(.92);opacity:0;transition:opacity .2s,transform .2s;pointer-events:none;z-index:4;text-align:center;width:min(90vw,380px);" +
      "font:800 16px/1.3 system-ui,sans-serif;color:#FFE7A3;background:rgba(18,17,42,.82);border:1px solid #3A3768;border-radius:14px;padding:9px 12px}.hib-msg.on{opacity:1;transform:translate(-50%,0) scale(1)}.hib-msg:not(.on){visibility:hidden}" +
      ".hib-msg small{display:block;margin-top:4px;font:600 13px/1.35 system-ui,sans-serif;color:#C9D4FF}" +
      ".hib-nouv{display:block;width:max-content;margin:0 auto 5px;padding:1px 10px;border-radius:999px;background:#2B2560;border:1px solid #F2C14E;color:#FFE7A3;font:800 12.5px/1.5 system-ui,sans-serif}" +
      ".hib-msg.fin{top:50%;transform:translate(-50%,-50%)!important;pointer-events:auto;display:flex;flex-direction:column;gap:7px;align-items:center;padding:18px 16px;color:#EDEAFF;max-height:calc(100% - 80px);overflow-y:auto}" +
      ".hib-k{font:700 12px system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#F2C14E}.hib-n{font:800 54px/1 Georgia,serif;color:#FFE7A3}.hib-env{color:#C9D4FF}" +
      ".hib-bts{display:flex;gap:10px;margin-top:6px}.hib-bts button,.hib-go,.hib-rep{min-width:110px;padding:12px 16px;border-radius:12px;border:1px solid rgba(242,193,78,.6);background:rgba(255,255,255,.06);color:#EDEAFF;font:800 15px system-ui,sans-serif}" +
      ".hib-bts .hib-rejouer,.hib-go,.hib-rep{background:#F2C14E;border-color:#F2C14E;color:#12112A}.hib-rep{pointer-events:auto;margin-top:6px}" +
      ".hib-intro{position:absolute;inset:0;z-index:5;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(7,10,28,.72)}.hib-intro.on{display:flex}" +
      ".hib-carte{display:flex;flex-direction:column;gap:10px;align-items:center;max-width:360px;max-height:100%;overflow-y:auto;background:#141B33;border:1px solid #4E5C9A;border-radius:18px;padding:18px 16px;text-align:center}" +
      ".hib-titre{font:800 22px/1.2 Georgia,serif;color:#F2C14E}.hib-carte p{margin:0;color:#C9D4FF;font:500 14px/1.4 system-ui,sans-serif}.hib-carte ul{margin:0;padding:0 0 0 18px;text-align:left;display:grid;gap:6px;font:500 14px/1.4 system-ui,sans-serif}" +
      ".hib-base{font-weight:600!important;color:#EDEAFF!important;font-size:13.5px!important}.hib-plus{text-align:left;color:#C9D4FF;font:500 13px/1.4 system-ui,sans-serif}.hib-plus summary{cursor:pointer;font-weight:700}" +
      ".hib-tourne{position:absolute;inset:0;z-index:8;display:none;align-items:center;justify-content:center;text-align:center;padding:20px;background:rgba(7,10,28,.92);font:800 20px/1.3 system-ui,sans-serif;color:#FFE7A3}" +
      "@media (orientation:landscape) and (pointer:coarse) and (max-height:560px){.hib-tourne{display:flex}}" +
      ".hib-carte small{color:#C9D4FF;font:600 12.5px/1.35 system-ui,sans-serif}.hib-geste{font-weight:700!important;color:#FFE7A3!important}" +
      "@media (max-width:374px){.hib-hud{gap:4px;font-size:12.5px}.hib-hud span{padding:6px 6px}}body.hib-ouvert>*:not(.hib-ov){visibility:hidden;content-visibility:hidden}@media (prefers-reduced-motion:reduce){.hib-msg{transition:none}}";
    document.head.appendChild(s);
  }

  window.ouvrirHibou = ouvrirHibou; window.fermerHibou = fermerHibou;
  // accès de test : seulement sous un navigateur de test (navigator.webdriver) ou si window.__HIB_TEST est posé ; jamais chez un joueur
  // (la tournée n'a plus de fin : un pilote automatique lancé depuis la console serait une vraie triche)
  // (window.__HIB_TEST : seulement hors navigateur — tests en Node — ou sur localhost / 127.0.0.1 ; jamais sur l'adresse publique, même posé depuis la console)
  const testLocal = typeof location === "undefined" || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  if (!((typeof navigator !== "undefined" && navigator.webdriver) || (window.__HIB_TEST && testLocal))) return;
  window.__HIB_TRACE = { coder: coderTrace, decoder: decoderTrace, amis: () => FANT_SRV, montres: () => (JEU && JEU.amis || []).map(a => ({ lab: a.lab, moi: a.moi, or: a.or, nom: a.nom })) };
  window.__HIB_ENVOYER = envoyer;
  window.__HIB = () => JEU;   // tests seulement : l'état de la tournée
  window.__HIB_SIM = (niv, graine, tMax) => { const r = simuler(niv, graine, tMax); delete r.S; return r; };   // tests seulement : une tournée jouée par un pilote automatique
  window.__HIB_PILOTE = (niv, graine) => { if (JEU) JEU.auto = niv ? pilote(niv, graine) : null; };   // tests seulement : le pilote automatique prend les commandes
  window.__HIB_PARCOURS = parcours;   // tests seulement : le parcours (le même pour tous)
  window.__HIB_FIN = () => { if (JEU && JEU.S && !JEU.S.fini) finirS(JEU.S, "plumes"); };   // tests seulement : la tournée se termine (dernière plume)
  window.__HIB_AVANCE = (sec, niv) => { const S = JEU && JEU.S; if (!S) return; const p = pilote(niv || "humain"), fin = S.t + sec; while (!S.fini && S.t < fin) { etape(S, PAS, p(S)); S.ev.length = 0; } };   // tests : le vol avance d'un coup (humain parfait)
  window.__HIB_SEGS = segsNuit(1).map(s => ({ k: s.k, t0: s.t0, t1: s.t1 }));
  window.__HIB_MOTEUR = { nouvelleS, etape, simuler, pilote, niveau, montee, segsNuit, camX, nuitDe, debutNuit, dureeNuit, parcours, nouveauP, ajouterNuit, danger, dangerTour, ycTour, segA, segAt, tNuit, rejouerTournee, coderLiv, coderChocs,
    coderTrace, decoderTrace, finirS, planifier, viser, auDela, volPas, ventA, bornes, NIVEAUX, NUIT, NUIT1, PAS, HX, LW, LH, SEQ, TRACE_DT, NOUV, nouvDe, vue };
})();
