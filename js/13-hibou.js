/* Versus · 🦉 le hibou postal (01/12/2026). Chargé à la demande (js/10-avent.js, chargerJeuHibou) : pour tout le monde le mois où le serveur
   en fait le mini-jeu, et pour l'administrateur dans l'aperçu des mini-jeux (rien n'est envoyé : window.__HIBOU_SANS_ENVOI).
   Canvas 2D seulement. Un seul geste : maintenir = monter, lâcher = planer. Le parcours est le même pour tout le monde (graine fixe) :
   dehors devant les tours, la salle des banquets aux bougies, les courants d'air en boucle, la tour (défilement vers le haut), la forêt et le vieux chêne,
   le lac sous l'orage, puis la pleine lune. Pas de temps fixe (1/60 s), aucune allocation dans la boucle d'image (lutins pré-dessinés).
   Aucun texte de règle ici : la règle complète vient du serveur (MJ.courant.contenu). Aucun montant, aucun point au championnat. */
(function () {
  "use strict";
  const COMBO_MAX = 5, LW = 360, LH = 640, DUREE = 90, SAC = 3, PAS = 1 / 60, HX = 100, TRACE_DT = .25, TOUR_V = 95, TOUR_VX = 110;
  const MOIS_K = (() => { const d = new Date(); return d.getFullYear() * 100 + d.getMonth() + 1; })();
  const CLE_RECORD = "versus.hibouMeilleur." + MOIS_K;
  const lire = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, ecrire = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* privé */ } };
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t;
  function alea(s) { return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

  /* ---------- les séquences enchaînées (le temps de la tournée) ; v = vitesse du défilement (unités/s), 0 = la tour (défilement vers le haut) ---------- */
  const SEGS = [
    { k: "dehors", t0: 0, t1: 15, v: 125, nom: "🏰 Devant les tours" },
    { k: "salle", t0: 15, t1: 28, v: 118, nom: "🕯️ La salle des banquets" },
    { k: "courants", t0: 28, t1: 38, v: 132, nom: "💨 Le vent se lève : les courants d'air t'emportent en boucle" },
    { k: "tour", t0: 38, t1: 50, v: 0, nom: "🗼 La tour : le vent te pousse de côté, monte par les trous !" },
    { k: "chene", t0: 50, t1: 63, v: 138, nom: "⛈️ L'orage sur la forêt sombre : gare au vieux chêne et à la foudre" },
    { k: "lac", t0: 63, t1: 75, v: 145, nom: "🌊 Le lac sous l'orage" },
    { k: "lune", t0: 75, t1: 90, v: 150, nom: "🌕 Pleine lune : chaque lettre compte double !" }
  ];
  { let x = 0; SEGS.forEach((s, i) => { s.i = i; s.x0 = x; x += s.v * (s.t1 - s.t0); s.x1 = x; }); }
  const SEG = {}; SEGS.forEach(s => { SEG[s.k] = s; });
  function segA(t) { for (let i = SEGS.length - 1; i > 0; i--) if (t >= SEGS[i].t0) return SEGS[i]; return SEGS[0]; }
  function camX(t) { t = clamp(t, 0, DUREE); const s = segA(t); return s.x0 + s.v * (t - s.t0); }
  const cielA = t => t < 28 ? 0 : t < 50 ? 1 : t < 75 ? 2 : 3;   // calme, vent (les courants, la tour), orage (la forêt, le lac), pleine lune
  const SALLE_A = SEG.salle.x0 + HX, SALLE_B = SEG.salle.x1 + HX, FORET_A = SEG.chene.x0 + HX - 60, FORET_B = SEG.chene.x1 + HX, TOUR_X = SEG.tour.x0 + HX;
  const PLAFOND = 150, TABLES = 566;

  /* ---------- le parcours (le même pour tous : les records et les fantômes se comparent) ---------- */
  function parcours() {
    const r = alea(2702), rnd = (a, b) => a + r() * (b - a), O = [], T = [], E = [], A = [];
    const lettres = (x, y, n) => { for (let i = 0; i < n; i++) O.push({ k: "lettre", x: x + i * 34, y: y + Math.sin(i * 1.3) * 18, ph: r() * 6, pris: false }); };
    for (const s of SEGS) {
      if (s.k === "tour") continue;
      let x = s.x0 + HX + 260, n = 0, chap = s.k === "salle" || s.k === "lac";
      const fin = s.x1 + HX - 50, chenes = [];
      if (s.k === "chene") for (let k = 0; k < 3; k++) chenes.push(s.x0 + HX + 520 + k * 560);
      if (s.k === "courants") for (let k = 0; k < 3; k++) { const cx = s.x0 + HX + 420 + k * 390, cy = 250 + k * 70 % 140;
        O.push({ k: "courant", x: cx, y: cy, r: 62, fait: false });
        const hf = LH - cy + 50; O.push({ k: "tour", x: cx - 62 - 150, w: 54, h: hf, fen: { y: cy, allumee: true } });   // une fenêtre juste avant la boucle : on vide son sac
        for (let a = 1; a < 6; a++) { const an = Math.PI + a * Math.PI / 3; O.push({ k: "lettre", x: cx + Math.cos(an) * 62, y: cy + Math.sin(an) * 62, ph: a, pris: false, boucle: true }); } }
      const motif = MOTIFS[s.k];   // une suite de cases : L = lettres, T = tour (fenêtre), F = fenêtre de la salle, D = danger ; toujours de quoi livrer après des lettres
      while (x < fin) {
        if (s.k === "courants" && O.some(o => o.k === "courant" && x > o.x - 250 && x < o.x + 120)) { x += 60; continue; }
        if (chenes.some(px => x > px - 180 && x < px + 60)) { x += 50; continue; }
        const c = motif[n++ % motif.length], p = r();
        if (chap && x > (s.x0 + s.x1) / 2 + HX) { chap = false; O.push({ k: "chapeau", x, y: 300, ph: 0, pris: false }); }   // un chapeau pointu : une plume de plus
        else if (c === "L") lettres(x, s.k === "salle" ? rnd(220, 480) : rnd(130, 470), p < .6 ? 3 : 2);
        else if (c === "F") O.push({ k: "fenetre", x, y: rnd(260, 470), w: 30, allumee: true });
        else if (c === "T") { const h = rnd(150, 330), y1 = LH - h + rnd(30, Math.min(90, h - 60)); O.push({ k: "tour", x, w: 54, h, fen: { y: y1, allumee: true } });
          if (h > 230) O.push({ k: "fenetre", x: x + 27, y: Math.min(LH - 90, y1 + rnd(110, 160)), allumee: true }); }   // une haute tour : deux fenêtres
        else if (s.k === "salle") { if (p < .7) O.push({ k: "lustre", x, y: rnd(225, 320), ph: r() * 6 }); else O.push({ k: "chauve", x, y: rnd(240, 440), ph: r() * 6, amp: rnd(20, 40) }); }
        else if (p < (s.k === "chene" ? 0 : .4)) O.push({ k: "fleche", x, w: 40, h: rnd(80, 190) });
        else O.push({ k: "chauve", x, y: rnd(130, 450), ph: r() * 6, amp: rnd(20, 50) });
        x += rnd(96, 140) * s.v / 125;
      }
      chenes.forEach(px => { const ts = s.t0 + (px - 215 - s.x0) / s.v; A.push({ k: "chene", x: px, ts, ta: ts - 1.4, L: 300, vu: false }); O.push({ k: "chene", x: px, ref: A[A.length - 1] }); });
    }
    // la foudre (orage, dehors seulement) : une colonne du ciel jusqu'à une hauteur, annoncée 1,25 s avant de frapper
    for (let t = 51.5; t < 74; t += rnd(1.4, 2.5)) { if (chenesProches(A, t)) continue; const ts = t + 1.25; E.push({ ta: t, ts, x: camX(ts) + rnd(70, 300), y: rnd(230, 470), vu: false, frappe: false }); }
    // la tour : poutres (une ouverture chacune), lettres, fenêtres sur les murs, chauves-souris ; h = hauteur (monte avec la caméra)
    for (let h = 450, k = 0; h < TOUR_V * 12 - 120; h += rnd(185, 225), k++) {
      const gw = 140, g = k === 0 ? 150 : rnd(50, 310 - gw);   // la 1re poutre laisse le temps d'entrer : son trou est là où le hibou arrive
      T.push({ k: "poutre", h, g, gw });
      T.push({ k: "lettre", x: g + gw / 2, h: h + 70, ph: r() * 6, pris: false });
      T.push({ k: "fenetre", cote: k % 2, h: h + 100, allumee: true });
      T.push({ k: "lettre", x: rnd(70, 290), h: h + 115, ph: r() * 6, pris: false });
    }
    O.sort((a, b) => a.x - b.x);
    return { O, T, E, A };
  }
  const MOTIFS = { dehors: "LTDLTTLDT", salle: "LFDLFFLDF", courants: "LTDLT", chene: "LTLDTLT", lac: "LTDLTTLD", lune: "LTLTDLTT" };
  function chenesProches(A, t) { return A.some(a => t > a.ta - 1.2 && t < a.ts + 1); }

  /* ---------- l'état d'une tournée (sans dessin : le même code sert au jeu, aux pilotes automatiques et aux tests) ---------- */
  function nouvelleS() {
    const P = parcours();
    return { P, t: 0, y: 330, vy: 0, px: HX, vies: 3, sac: 0, livrees: 0, lettres: 0, combo: 0, comboT: 0, meilleurCombo: 0, inv: 0, fini: false, pourquoi: "",
      seg: 0, segK: "dehors", tour: false, tx: 180, tvx: 125, boucle: null, retour: 0, i0: 0, ciel: 0, vent: 0, ev: [], trace: [], tNext: 0, journal: [], chocs: 0 };
  }
  const ev = (S, k, a, b) => { S.ev.push(k, a, b); };   // file d'évènements pour le dessin et le son (vidée à chaque image)
  function toucher(S, quoi) {
    if (S.inv > 0 || S.fini) return;
    S.vies--; S.chocs++; S.inv = 1.6; S.combo = 0; S.comboT = 0; S.vy = -200; S.journal.push(["choc", S.t, quoi]);
    ev(S, "choc", quoi, 0); if (S.vies <= 0) finirS(S, "plumes");
  }
  function finirS(S, pourquoi) { if (S.fini) return; S.fini = true; S.pourquoi = pourquoi; S.trace.push(S.px, S.y); }
  function livrer(S, x, y) {
    S.sac--; S.combo++; S.comboT = 6;
    const gain = Math.min(S.combo, COMBO_MAX) * (S.ciel === 3 ? 2 : 1);   // points : ×2, ×3… jusqu'à ×5 en enchaînant (moins de 6 s), puis ×2 sous la pleine lune
    S.livrees += gain; S.lettres++; if (S.combo > S.meilleurCombo) S.meilleurCombo = S.combo;
    ev(S, "livre", x, y); S.journal.push(["livre", S.t, gain]);
  }
  /** un pas de temps (dt = 1/60 s) ; appui = le doigt est posé */
  function etape(S, dt, appui) {
    if (S.fini) return;
    S.t += dt;
    if (S.t >= S.tNext) { S.trace.push(S.px, S.y); S.tNext += TRACE_DT; }
    if (S.inv > 0) S.inv -= dt; if (S.comboT > 0) S.comboT -= dt; else S.combo = 0;
    const sg = segA(S.t);
    if (sg.i !== S.seg) { S.seg = sg.i; S.segK = sg.k; S.journal.push(["seq", S.t, sg.k]); ev(S, "seq", sg.i, 0);
      if (sg.k === "tour") { S.tour = true; S.tx = HX; S.tvx = TOUR_VX; S.y = 440; S.vy = 0; S.boucle = null; S.px = HX; }
      else if (S.tour) { S.tour = false; S.y = 300; S.vy = 0; S.px = HX; } }
    const c = cielA(S.t); if (c !== S.ciel) { S.ciel = c; ev(S, "ciel", c, 0); }
    const dedans = S.segK === "salle" || S.tour;
    S.vent = c === 1 && !dedans ? Math.sin(S.t * .9) * 160 : 0;
    if (S.tour) return etapeTour(S, dt, appui);
    const cam = camX(S.t), P = S.P;
    // le vol (ou la boucle d'un courant d'air : le hibou est emporté, il ne se dirige plus pendant 1,1 s)
    if (S.boucle) {
      const b = S.boucle; b.a += dt / 1.1 * Math.PI * 2;
      if (b.a >= Math.PI * 3) { S.boucle = null; S.retour = 1; S.vy = 0; b.o.fait = true; S.y = b.o.y; S.px = b.o.x - b.o.r - cam; }
      else { S.px = b.o.x - cam + Math.cos(b.a) * b.o.r; S.y = b.o.y + Math.sin(b.a) * b.o.r; }
    } else {
      S.vy += (appui ? -900 : 620) * dt + S.vent * dt; S.vy = clamp(S.vy, -330, 300); S.y += S.vy * dt;
      if (S.retour > 0) { S.px = lerp(S.px, HX, Math.min(1, dt * 5)); if (Math.abs(S.px - HX) < .5) { S.px = HX; S.retour = 0; } }
      const haut = S.segK === "salle" ? PLAFOND + 18 : 22;
      if (S.y < haut) { S.y = haut; if (S.vy < 0) S.vy = 0; }
      const bas = S.segK === "salle" ? TABLES - 10 : LH - 16;
      if (S.y > bas) { S.y = bas; S.vy = -260; if (S.t > 2.5) toucher(S, S.segK === "salle" ? "une table" : S.segK === "chene" ? "les ronces" : "l'eau du lac"); }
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
      else if (o.k === "fleche") { if (S.px > sx - 4 && S.px < sx + o.w + 4 && S.y < o.h + 22 - Math.abs(S.px - sx - o.w / 2) * .6) toucher(S, "une flèche du toit"); }
      else if (o.k === "chauve") { const cy = o.y + Math.sin(S.t * 2.4 + o.ph) * o.amp; if (Math.abs(sx - S.px) < 20 && Math.abs(cy - S.y) < 17) toucher(S, "une chauve-souris"); }
      else if (o.k === "lustre") { const cy = o.y + Math.sin(S.t * 1.6 + o.ph) * 6; if (Math.abs(sx - S.px) < 30 && Math.abs(cy - S.y) < 20) toucher(S, "un lustre"); }   // la chaîne ne blesse pas
      else if (o.k === "chapeau") { if (!o.pris && Math.abs(sx - S.px) < 26 && Math.abs(300 + Math.sin(S.t * 2) * 10 - S.y) < 28) { o.pris = true; if (S.vies < 3) S.vies++; ev(S, "chapeau", sx, 300); } }
      else if (o.k === "courant") { if (!o.fait && !S.boucle && Math.abs(o.x - o.r - cam - S.px) < 10 && Math.abs(S.y - o.y) < 40) { S.boucle = { o, a: Math.PI }; S.vy = 0; S.retour = 0; ev(S, "boucle", 0, 0); S.journal.push(["boucle", S.t, 0]); } }
    }
    // le vieux chêne : la branche prévient (elle tremble, la zone rougit) 1,4 s avant de balayer
    for (const a of P.A) {
      if (!a.vu && S.t >= a.ta) { a.vu = true; ev(S, "annonce", 1, 0); S.journal.push(["annonce", S.t, "chene"]); }
      if (S.t >= a.ts && S.t <= a.ts + .45) { if (!a.frappe) { a.frappe = true; S.journal.push(["frappe", S.t, "chene"]); }
        const ang = -Math.PI / 3 - (S.t - a.ts) / .45 * Math.PI / 2, dx = S.px - (a.x - cam), dy = S.y - (LH - 20), d = Math.hypot(dx, dy), ao = Math.atan2(dy, dx);
        if (d < a.L + 10 && ao <= -Math.PI / 3 + .05 && ao >= ang - .08) toucher(S, "la branche du vieux chêne"); }
    }
    // la foudre : la colonne clignote 1,25 s, puis frappe du ciel jusqu'à sa hauteur
    for (const e of P.E) {
      if (!e.vu && S.t >= e.ta) { e.vu = true; ev(S, "annonceF", 0, 0); S.journal.push(["annonce", S.t, "foudre"]); }
      if (S.t >= e.ts && S.t < e.ts + .25) { if (!e.frappe) { e.frappe = true; ev(S, "foudre", 0, 0); S.journal.push(["frappe", S.t, "foudre"]); }
        if (Math.abs(e.x - cam - S.px) < 26 && S.y < e.y + 14) toucher(S, "la foudre"); }
    }
    if (S.t >= DUREE) finirS(S, "aube");
  }
  function etapeTour(S, dt, appui) {
    const Yc = (S.t - SEG.tour.t0) * TOUR_V;
    S.tx += S.tvx * dt; if (S.tx > 312) { S.tx = 312; S.tvx = -TOUR_VX; } else if (S.tx < 48) { S.tx = 48; S.tvx = TOUR_VX; }
    S.px = S.tx;
    S.vy += (appui ? -900 : 620) * dt; S.vy = clamp(S.vy, -330, 300); S.y += S.vy * dt;
    if (S.y < 70) { S.y = 70; if (S.vy < 0) S.vy = 0; }
    if (S.y > LH - 16) { S.y = LH - 16; S.vy = -300; toucher(S, "le fond de la tour"); }
    for (const o of S.P.T) {
      const sy = LH - (o.h - Yc); if (sy < -60 || sy > LH + 60) continue;
      if (o.k === "poutre") { if (Math.abs(S.y - sy) < 17 && (S.px < o.g + 12 || S.px > o.g + o.gw - 12)) toucher(S, "une poutre"); }
      else if (o.k === "lettre") { if (!o.pris) { const ly = sy + Math.sin(S.t * 3 + o.ph) * 5; if (Math.abs(o.x - S.px) < 22 && Math.abs(ly - S.y) < 24) { if (S.sac < SAC) { o.pris = true; S.sac++; ev(S, "lettre", o.x, ly); } else if (!o.plein) { o.plein = true; ev(S, "plein", 0, 0); } } } }
      else if (o.k === "fenetre") { const fx = o.cote ? 322 : 38; if (o.allumee && S.sac > 0 && Math.abs(S.px - fx) < 52 && Math.abs(S.y - sy) < 40) { o.allumee = false; livrer(S, fx, sy); } }
      else if (o.k === "chauve") { const cx = o.x + Math.sin(S.t * 1.7 + o.ph) * o.amp; if (Math.abs(cx - S.px) < 20 && Math.abs(sy - S.y) < 17) toucher(S, "une chauve-souris"); }
    }
  }

  /* ---------- les pilotes automatiques (aperçu admin : fantômes inventés ; tests : équilibrage). niveau : { regard, k, bruit, pas, boucle } ---------- */
  const NIVEAUX = { bon: { regard: 250, k: .13, bruit: 6, pas: .05, boucle: 1 }, moyen: { regard: 150, k: .2, bruit: 34, pas: .14, boucle: .4 }, debutant: { regard: 100, k: .26, bruit: 60, pas: .22, boucle: 0 } };
  function pilote(niv, graine) {
    const r = alea(graine || 7), N = typeof niv === "string" ? NIVEAUX[niv] : niv; let cible = 330, tDec = -1, appui = false, err = 0;
    return S => {
      if (S.t >= tDec) { tDec = S.t + N.pas; err = (r() * 2 - 1) * N.bruit; cible = viser(S, N, r) + err; }
      const arret = S.vy < 0 ? -S.vy * S.vy / 1240 : S.vy * S.vy / 1800;   // la distance pour s'arrêter (élan)
      appui = S.y + arret + S.vy * N.k * .5 > cible; return appui;
    };
  }
  function viser(S, N, r) {
    if (S.tour) {
      const Yc = (S.t - SEG.tour.t0) * TOUR_V; let poutre = null, but = null;
      for (const o of S.P.T) { const sy = LH - (o.h - Yc); if (sy > S.y + 8 || sy < S.y - 230) continue;
        if (o.k === "poutre" && (!poutre || sy > poutre.sy)) poutre = { o, sy };
        else if (!but && ((o.k === "lettre" && !o.pris && S.sac < SAC) || (o.k === "fenetre" && o.allumee && S.sac > 0))) but = sy; }
      if (poutre) { const o = poutre.o, besoin = (S.y - poutre.sy + 24) / 330 + .12 + N.pas,   // le temps de passer l'ouverture
          gauche = o.g + 16, droite = o.g + o.gw - 16, reste = S.tvx > 0 ? (droite - S.tx) / S.tvx : (S.tx - gauche) / -S.tvx;
        return S.tx > gauche && S.tx < droite && reste > besoin * 1.1 + .05 ? poutre.sy - 70 : clamp(poutre.sy + 46, 120, LH - 60); }
      let c = but !== null ? Math.max(but, 120) : 380;
      for (const o of S.P.T) { if (o.k !== "chauve") continue; const sy = LH - (o.h - Yc); if (Math.abs(sy - S.y) < 150 && Math.abs(o.x - S.tx) < o.amp + 70) c = S.y > sy ? Math.max(c, sy + 60) : Math.min(c, sy - 60); }
      return c;
    }
    const cam = camX(S.t), O = S.P.O; let goal = null, gd = 1e9;
    const haut = S.segK === "salle" ? PLAFOND + 30 : 40, bas = S.segK === "salle" ? TABLES - 34 : LH - 50;
    for (let i = S.i0; i < O.length; i++) { const o = O[i], sx = o.x - cam; if (sx > S.px + N.regard) break; if (sx < S.px - 4) continue;
      let y = null;
      if (o.k === "lettre" && !o.pris && S.sac < SAC && !(o.boucle && N.boucle >= .5)) y = o.y;
      else if (o.k === "tour" && o.fen.allumee && S.sac > 0) y = o.fen.y;
      else if (o.k === "fenetre" && o.allumee && S.sac > 0) y = o.y;
      else if (o.k === "chapeau" && !o.pris && S.vies < 3) y = 300;
      else if (o.k === "courant" && !o.fait && N.boucle > 0 && (N.boucle >= 1 || ((o.x * 7) % 10) / 10 < N.boucle)) y = o.y;
      if (y !== null && sx < gd) { gd = sx; goal = y; } }
    let c = goal === null ? (S.segK === "salle" ? 380 : 330) : goal;
    c = clamp(c, haut, bas);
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
  /** une tournée complète simulée (sans dessin) : { lettres, trace, chocs, pourquoi } */
  function simuler(niv, graine) {
    const S = nouvelleS(), p = pilote(niv, graine); let n = 0;
    while (!S.fini && n++ < DUREE * 60 + 10) { etape(S, PAS, p(S)); S.ev.length = 0; }
    return { lettres: S.livrees, trace: coderTrace(S.trace), chocs: S.chocs, pourquoi: S.pourquoi, t: Math.round(S.t * 10) / 10, combo: S.meilleurCombo, livraisons: S.lettres, journalChocs: S.journal.filter(j => j[0] === "choc").map(j => j[2]), S };
  }

  /* ---------- les fantômes : 2 caractères par position (x, y sur 64 × 64) toutes les 0,25 s ---------- */
  const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  function coderTrace(tr) { if (!Array.isArray(tr) || tr.length < 20) return null; let c = "";
    for (let i = 0; i + 1 < tr.length && c.length < 1000; i += 2) c += B64[clamp(Math.round(tr[i] / LW * 63), 0, 63)] + B64[clamp(Math.round(tr[i + 1] / LH * 63), 0, 63)];
    return { dt: TRACE_DT, c }; }
  function decoderTrace(f) { const c = String(f && f.c || ""), dt = +(f && f.dt); if (!(dt >= .2 && dt <= 1) || c.length < 20 || c.length % 2) return null;
    const out = new Float32Array(c.length); for (let i = 0; i < c.length; i += 2) { const a = B64.indexOf(c[i]), b = B64.indexOf(c[i + 1]); if (a < 0 || b < 0) return null; out[i] = a / 63 * LW; out[i + 1] = b / 63 * LH; }
    return { dt, p: out, n: c.length / 2 }; }
  const COUL_AMIS = ["#4C9AFF", "#2BB6A3", "#E0566B", "#F2994A", "#B4E33D"];
  function hexAmi(nom, i) { try { const c = String(couleurReelle(couleur(nom)) || "").trim(); if (/^#[0-9a-f]{6}$/i.test(c)) return c; if (/^#[0-9a-f]{3}$/i.test(c)) return "#" + c.slice(1).split("").map(x => x + x).join(""); } catch (e) { /* hors appli */ } return COUL_AMIS[(i < 0 ? 0 : i) % 5]; }
  const moiNom = () => { try { return typeof moiVrai === "function" ? moiVrai() : (ETAT && ETAT.moi); } catch (e) { return ""; } };
  let FANT_SRV = [], FANT_T = 0;
  async function chargerFantomes() {
    if (window.__HIBOU_SANS_ENVOI || Date.now() - FANT_T < 30000) return; FANT_T = Date.now();
    try { const r = typeof posterAdmin === "function" ? await posterAdmin({ action: "hibou", op: "etat", fantomes: 1 }, 15000) : null;
      if (r && r.ok && Array.isArray(r.fantomes)) FANT_SRV = r.fantomes; } catch (e) { /* sans fantômes */ }
  }
  let FANT_APERCU = null;
  function fantomesApercu() {   // aperçu admin : trois pilotes INVENTÉS, joués par les pilotes automatiques (aucune vraie donnée)
    if (!FANT_APERCU) FANT_APERCU = [["Pilote A", "bon", 11], ["Pilote B", "moyen", 23], ["Pilote C", "debutant", 5]].map(([nom, niv, g]) => { const s = simuler(niv, g); return { nom, n: s.lettres, dt: s.trace.dt, c: s.trace.c }; });
    return FANT_APERCU;
  }
  function amisFantomes() {
    const moi = moiNom(), noms = (typeof D !== "undefined" && D && D.personnes || []).map(p => p.nom), src = window.__HIBOU_SANS_ENVOI ? fantomesApercu() : FANT_SRV;
    return src.filter(f => f && f.nom && f.nom !== moi).map((f, k) => { const F = decoderTrace(f), i = noms.indexOf(f.nom); return F && F.n > 8 ? { nom: f.nom, n: f.n, F, hex: i < 0 ? COUL_AMIS[k % 5] : hexAmi(f.nom, i) } : null; }).filter(Boolean).slice(0, 6);
  }
  window.__HIB_TRACE = { coder: coderTrace, decoder: decoderTrace, amis: () => FANT_SRV };   // tests seulement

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
      '<div class="hib-hud"><span class="hib-l" aria-live="polite">⭐ 0</span><span class="hib-sac" aria-label="Lettres dans le sac">🎒 0/3</span><span class="hib-v" aria-label="Plumes">🪶🪶🪶</span><span class="hib-t">90 s</span><button type="button" class="hib-x" aria-label="Fermer">✕</button></div>' +
      '<div class="hib-msg" aria-live="polite"></div><div class="hib-intro"></div><div class="hib-tourne" role="status">📱 Tourne ton téléphone en hauteur</div>';
    document.body.appendChild(o); document.body.classList.add("hib-ouvert");   // l'appli dessous n'est plus dessinée pendant le vol
    const cv = o.querySelector("canvas"), g = cv.getContext("2d", { alpha: false });
    const J = JEU = { o, cv, g, S: null, appui: false, raf: 0, dernier: 0, acc: 0, W: 1, H: 1, dpr: 1, s: 1, ox: 0, oy: 0, etat: "intro", pause: false, msgT: 0, flash: 0, parts: new Array(60), np: 0,
      qual: 1, qn: 0, qs: 0, son: window.HIB_SON_OFF || lire("versus.son") === "0" ? null : sonHibou(), amis: [], moisDepart: MOIS_K, ips: [], palier: PALIER(), annonceT: -9 };
    for (let i = 0; i < 60; i++) J.parts[i] = { x: 0, y: 0, vx: 0, vy: 0, v: 0, c: "#fff" };
    try { J.reduit = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("reduit"); } catch (e) { J.reduit = false; }
    const taille = () => { const r = o.getBoundingClientRect(); J.dpr = Math.min(1.5, window.devicePixelRatio || 1) * J.qual; J.W = r.width; J.H = r.height; cv.width = Math.round(J.W * J.dpr); cv.height = Math.round(J.H * J.dpr);
      const hud = 52; J.s = Math.min(J.W / LW, (J.H - hud) / LH); J.ox = (J.W - LW * J.s) / 2; J.oy = Math.max(hud, (J.H - LH * J.s) * .3 + hud * .7); if (J.oy + LH * J.s > J.H) J.oy = J.H - LH * J.s; J.ciel = null; };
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
      '<p class="hib-base">✉️ Attrape les lettres (3 dans le sac) · 🪟 passe devant une fenêtre allumée pour livrer · 🪶 3 plumes</p>' +
      '<p class="hib-base">⭐ Chaque lettre livrée = 1 point ; livre vite après la précédente (moins de 6 s) : ×2, ×3… jusqu\'à ×5 ; sous la pleine lune, tout compte double.</p>' +
      (K.regle && K.regle.length ? "<details class=\"hib-plus\"><summary>La règle complète</summary><ul>" + K.regle.map(l => "<li>" + esc2(l) + "</li>").join("") + "</ul></details>" : "") +
      '<small>' + (rec ? "🏆 Ton record du mois : " + rec + " point" + (rec > 1 ? "s" : "") : "Première tournée du mois") + (window.__HIBOU_SANS_ENVOI ? " · aperçu : rien n'est envoyé" : "") + "</small>" +
      '<button type="button" class="hib-go">▶ S\'envoler</button></div>';
    el.classList.add("on"); J.etat = "intro";
    el.querySelector(".hib-go").addEventListener("click", () => { el.classList.remove("on"); J.etat = "pret"; J.amis = amisFantomes(); message('👆 Maintiens pour monter<small>lâche pour planer · touche l\'écran pour partir</small>', 99); });
  }
  const esc2 = t => typeof esc === "function" ? esc(t) : String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function demarrer() { const J = JEU; J.S = nouvelleS(); J.etat = "vol"; J.acc = 0; J.dernier = 0; J.moisDepart = moisCourant(); J.amis = amisFantomes(); J.palier = PALIER(); message("", 0); maj(); }   // le mois où la tournée COMMENCE (tolérance de minuit au serveur)
  function moisCourant() { const d = new Date(); return d.getFullYear() * 100 + d.getMonth() + 1; }
  function mettrePause(oui) {
    const J = JEU; if (!J || J.etat !== "vol" && !J.pause) return; J.pause = oui; J.appui = false;
    if (oui) { message('⏸ En pause<small><button type="button" class="hib-rep">▶ Reprendre</button></small>', 999); const b = J.o.querySelector(".hib-rep"); if (b) b.addEventListener("click", () => mettrePause(false)); }
    else { message("", 0); J.dernier = 0; }
  }
  function fermerHibou() {
    const J = JEU; window.__HIBOU_SANS_ENVOI = false; if (!J) return; cancelAnimationFrame(J.raf);
    removeEventListener("resize", J.taille); removeEventListener("pointerup", J.haut); removeEventListener("pointercancel", J.haut);
    document.removeEventListener("keydown", J.clavier); document.removeEventListener("keyup", J.clavier); document.removeEventListener("visibilitychange", J.visib);
    if (J.son) J.son.fin(); J.o.remove(); document.body.classList.remove("hib-ouvert"); JEU = null;
  }
  function message(txt, duree, fin) { const J = JEU; if (!J) return; const m = J.o.querySelector(".hib-msg"); m.className = "hib-msg" + (txt ? " on" : "") + (fin ? " fin" : ""); m.innerHTML = txt; J.msgT = duree || 1.4; }
  function boucle(now) {
    const J = JEU; if (!J) return; const t0 = performance.now();
    const dt = J.dernier ? Math.min(.1, (now - J.dernier) / 1000) : PAS; J.dernier = now;
    if (J.ips.length > 120) J.ips.shift(); J.ips.push(dt);
    if (J.msgT > 0 && J.msgT < 90 && (J.msgT -= dt) <= 0) J.o.querySelector(".hib-msg").classList.remove("on");
    const couche_ = J.tourne || (J.tourne = (() => { try { return matchMedia("(orientation: landscape) and (pointer: coarse) and (max-height: 560px)"); } catch (e) { return { matches: false }; } })());
    if (J.etat === "vol" && !J.pause && !couche_.matches) {
      J.acc += dt; let n = 0;
      while (J.acc >= PAS && n < 6) { const S = J.S; etape(S, PAS, J.auto ? J.auto(S) : J.appui); J.acc -= PAS; n++; lireEv(J, S); if (S.fini) { finir(); break; } }
      if (n === 6) J.acc = 0;
      maj();
      // téléphone qui peine (moins de 40 images/s en moyenne sur 1 s) : le dessin passe en plus basse définition, le jeu ne change pas
      J.qn++; J.qs += dt; if (J.qn >= 60) { if (J.qs / J.qn > 1 / 40 && J.qual > .56) { J.qual = Math.max(.55, J.qual - .15); J.taille(); } J.qn = 0; J.qs = 0; }
    }
    particules(J, dt); if (J.flash > 0) J.flash -= dt * 2.5;
    dessiner(J, now / 1000);
    const c = performance.now() - t0; J.cout = J.cout ? J.cout * .95 + c * .05 : c;   // le coût d'une image (ms), pour les tests de fluidité
    J.raf = requestAnimationFrame(boucle);
  }
  function lireEv(J, S) {
    const E = S.ev;
    for (let i = 0; i < E.length; i += 3) {
      const k = E[i], a = E[i + 1], b = E[i + 2];
      if (k === "lettre") { bouffee(J, a, b, "#FFE7A3", 8); if (J.son) J.son.lettre(); }
      else if (k === "livre") { bouffee(J, a, b, "#6EE78C", 14); if (J.son) J.son.livre(); vibrer(15); message(S.combo >= 2 ? "✉️ Livrée ! Enchaînement ×" + Math.min(S.combo, COMBO_MAX) + (S.ciel === 3 ? " (et ×2 sous la lune)" : "") : S.ciel === 3 ? "✉️ Livrée ! ×2 sous la lune" : "✉️ Livrée !", 1); }
      else if (k === "choc") { bouffee(J, S.px, S.y, "#FF6B7D", 14); if (J.son) J.son.choc(); vibrer([40, 30, 60]); message("💥 Touché : " + a + " !", 1.3); }
      else if (k === "plein") message("🎒 Sac plein : livre d'abord !", 1.2);
      else if (k === "chapeau") { bouffee(J, a, b, "#C9A8FF", 16); message("🧙 Un chapeau pointu : une plume de plus !", 1.4); }
      else if (k === "boucle") message("🌀 Le courant t'emporte !", 1);
      else if (k === "seq") { const sg = SEGS[a]; if (sg && a > 0) message(sg.nom, 1.8); }
      else if (k === "annonce") { message("⚠️ La branche du vieux chêne va frapper : vole haut !", 1.4); if (J.son) J.son.alerte(); }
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
    const k = S.livrees + "|" + S.sac + "|" + S.vies + "|" + Math.ceil(DUREE - S.t);
    if (k === HUD_K) return; HUD_K = k;
    const q = s => J.o.querySelector(s);
    q(".hib-l").textContent = "⭐ " + S.livrees; q(".hib-sac").textContent = "🎒 " + S.sac + "/" + SAC;
    q(".hib-v").textContent = "🪶".repeat(Math.max(0, S.vies)) + "·".repeat(3 - Math.max(0, S.vies)); q(".hib-t").textContent = Math.max(0, Math.ceil(DUREE - S.t)) + " s";
  }
  function finir() {
    const J = JEU, S = J.S; J.etat = "fin"; J.appui = false;
    const n = S.livrees, ancien = +lire(CLE_RECORD) || 0, record = n > ancien || lire(CLE_RECORD) === null; if (record) ecrire(CLE_RECORD, String(Math.max(n, ancien)));
    const passe = J.amis.filter(a => a.n < n).map(a => a.nom), apercu = !!window.__HIBOU_SANS_ENVOI;
    message('<span class="hib-k">' + (S.pourquoi === "aube" ? "🌅 Le jour se lève" : "🪶 Plus de plumes") + "</span><b class=\"hib-n\">⭐ " + n + "</b><span>point" + (n > 1 ? "s" : "") + " · ✉️ " + S.lettres + " lettre" + (S.lettres > 1 ? "s" : "") + " livrée" + (S.lettres > 1 ? "s" : "") + "</span>" +
      "<span>" + (record && n > ancien ? (ancien ? "🏆 Nouveau record ! (avant : " + ancien + " points)" : "🏁 Ta première tournée") : "Record du mois : " + ancien + " points") + "</span>" +
      "<small>Meilleur enchaînement ×" + Math.max(1, Math.min(COMBO_MAX, S.meilleurCombo)) + (passe.length ? " · tu passes devant " + passe.map(esc2).join(", ") : "") + "</small>" +
      '<small class="hib-env">' + (apercu ? "Aperçu : cette tournée n'est envoyée nulle part." : "⏳ Envoi de ta tournée…") + "</small>" +
      '<span class="hib-bts"><button type="button" class="hib-rejouer">↻ Rejouer</button><button type="button" class="hib-fermer">Fermer</button></span>', 999, true);
    J.o.querySelector(".hib-rejouer").addEventListener("click", () => { message("", 0); J.S = null; J.etat = "pret"; J.amis = amisFantomes(); message('👆 Touche l\'écran pour repartir', 99); });
    J.o.querySelector(".hib-fermer").addEventListener("click", () => fermerHibou());
    envoyer(S);
  }
  async function envoyer(S) {
    if (window.__HIBOU_SANS_ENVOI) return;   // aperçu admin d'un mini-jeu : la tournée ne part jamais au serveur
    const J = JEU, tr = coderTrace(S.trace), el = () => document.querySelector(".hib-msg.fin .hib-env");
    let r = null;
    try { r = typeof posterAdmin === "function" ? await posterAdmin(Object.assign({ action: "hibou", op: "partie", lettres: S.livrees, mois: (J && J.moisDepart) || MOIS_K }, tr ? { trace: tr } : {}), 15000) : null; } catch (e) { r = null; }
    const e = el();
    if (r && r.ok) { if (e) e.textContent = "✅ " + (r.message || "Tournée enregistrée.") + (typeof r.total === "number" && Array.isArray(r.paliers) ? " · ensemble : " + r.total + " / " + r.paliers[r.paliers.length - 1] + " points" : "") + (r.mesEssais > 0 ? " · ✋ " + (typeof texteEssais === "function" ? texteEssais(r.mesEssais) : r.mesEssais + " essais") + " ce mois-ci" : "");   // ✋ mes essais du mois (serveur, Essais.js) FANT_T = 0;
      try { if (typeof chargerMJ === "function") chargerMJ(true); } catch (x) { /* la carte se mettra à jour plus tard */ } }
    else if (e) e.textContent = "⚠️ " + (r && r.erreur === "reseau" ? "Pas de réseau : cette tournée n'est pas partie. Rejoue quand le réseau revient." : (r && r.message) || "Le serveur n'a pas reçu cette tournée : rejoue.");
  }
  window.__HIB_ENVOYER = envoyer;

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
    if (S) { const d = Math.min(Math.abs(t - SEG.tour.t0), Math.abs(t - SEG.tour.t1)); if (d < .45) { g.fillStyle = "rgba(5,6,15," + (1 - d / .45).toFixed(3) + ")"; g.fillRect(0, 0, LW, LH); } }
    if (J.flash > 0) { g.fillStyle = "rgba(235,240,255," + (J.flash * .35).toFixed(3) + ")"; g.fillRect(0, 0, LW, LH); }
    if (S && t < 3.5 && J.etat === "vol") { g.font = "700 14px system-ui,sans-serif"; g.textAlign = "center"; g.fillStyle = "rgba(237,234,255,.85)"; g.fillText("Maintiens pour monter · lâche pour planer", LW / 2, 70); }
    // barre du temps (fine, en haut)
    if (S) { g.fillStyle = "rgba(255,255,255,.15)"; g.fillRect(0, 0, LW, 3); g.fillStyle = "#F2C14E"; g.fillRect(0, 0, LW * Math.min(1, t / DUREE), 3); }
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
    const L = lutins(), cam = S ? camX(t) : tt * 30, pal = J.palier;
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
    // le château au bord du lac (parallaxe 0,25) : tours gothiques, la tour aux hiboux, fenêtres allumées ; palier 1 : les cheminées fument
    chateauLoin(J, g, cam, tt, pal);
    // le lac (ou le sol de la forêt)
    const enForet = cam + LW > FORET_A && cam < FORET_B;
    g.fillStyle = ciel === 3 ? "#1E2758" : "#0F1530"; g.fillRect(0, LH - 52, LW, 52);
    { const ch = J.couches.chateau; if (ch) { const rf = couche(J, "reflet", 720, 52, x => { x.save(); x.scale(1, -1); x.globalAlpha = .22; x.drawImage(ch, 0, 0, ch.width, ch.height, 0, 50 - 470, 720, 470); x.restore(); }), off = -(cam * .25 % 720);
      g.drawImage(rf, off, LH - 52, 720, 52); if (off + 720 < LW) g.drawImage(rf, off + 720, LH - 52, 720, 52); } }   // le reflet du château dans le lac
    g.fillStyle = "rgba(201,212,255,.16)"; for (let i = 0; i < 6; i++) { const x = ((i * 83 - cam * .6) % (LW + 80) + LW + 80) % (LW + 80) - 40; g.fillRect(x, LH - 40 + (i % 3) * 11, 34 + (i % 2) * 20, 2); }
    g.globalAlpha = .35; g.drawImage(L.lune, lx - 30, LH - 52, 60, 46); g.globalAlpha = 1;
    g.drawImage(couche(J, "brume", LW, 90, x => { const d = x.createLinearGradient(0, 0, 0, 90); d.addColorStop(0, "rgba(160,170,220,0)"); d.addColorStop(.7, "rgba(160,170,220,.13)"); d.addColorStop(1, "rgba(160,170,220,0)"); x.fillStyle = d; x.fillRect(0, 0, LW, 90); }), 0, LH - 120, LW, 90);
    if (enForet) foret(g, cam);
    // les nuages (vent, orage)
    if (ciel === 1 || ciel === 2) { g.fillStyle = ciel === 2 ? "rgba(40,44,70,.55)" : "rgba(169,164,214,.13)"; g.beginPath(); for (let i = 0; i < 5; i++) { const x = ((i * 230 - cam * .6) % (LW + 300) + LW + 300) % (LW + 300) - 150; g.ellipse(x, 60 + i * 37 % 140, 90, 22, 0, 0, 6.283); } g.fill(); }
    // la salle des banquets (une région du monde : on la voit arriver par sa grande porte)
    const sa = SALLE_A - cam, sb = SALLE_B - cam;
    if (sb > 0 && sa < LW) salle(J, g, sa, sb, cam, tt, pal);
    // l'entrée de la tour (un grand mur de tour qui avance)
    const tx = TOUR_X - cam; if (tx < LW + 20 && tx > -260) { g.fillStyle = "#232A52"; g.fillRect(tx - 10, 0, 280, LH); g.fillStyle = "#0B0E22"; g.beginPath(); g.moveTo(tx, LH); g.lineTo(tx, 220); g.quadraticCurveTo(tx + 60, 120, tx + 120, 220); g.lineTo(tx + 120, LH); g.fill();
      g.strokeStyle = "#3A4374"; g.lineWidth = 2; for (let y = 30; y < LH; y += 26) { g.beginPath(); g.moveTo(tx + 130, y); g.lineTo(tx + 270, y); g.stroke(); } }
    if (!S) { hibou(g, HX, 330 + Math.sin(tt * 2) * 10, tt, false, null, 0); return; }
    // la foudre annoncée (colonne qui clignote jusqu'à sa hauteur), puis l'éclair
    for (const e of S.P.E) { if (t < e.ta || t > e.ts + .3) continue; const sx = e.x - cam;
      if (t < e.ts) { g.fillStyle = "rgba(255,107,125," + (.12 + (Math.sin(t * 22) > 0 ? .2 : 0)).toFixed(2) + ")"; g.fillRect(sx - 26, 0, 52, e.y + 14); g.strokeStyle = "rgba(255,140,150,.9)"; g.lineWidth = 2; g.beginPath(); g.moveTo(sx - 18, e.y + 14); g.lineTo(sx + 18, e.y + 14); g.stroke(); }
      else { g.strokeStyle = "#F4F7FF"; g.lineWidth = 4; g.beginPath(); let y = 0, x = sx; g.moveTo(x, y); for (let k = 0; y < e.y + 14; k++) { y += 28; x = sx + ((k * 37) % 23) - 11; g.lineTo(x, Math.min(y, e.y + 14)); } g.stroke(); g.globalAlpha = .5; g.drawImage(L.halo, sx - 40, e.y - 26, 80, 80); g.globalAlpha = 1; } }
    // le vieux chêne : la zone de la branche rougit et l'arbre tremble avant le coup
    for (const a of S.P.A) { const px = a.x - cam; if (px < -340 || px > LW + 340) continue; chene(g, px, a, t); }
    // les objets
    const O = S.P.O;
    for (let i = Math.max(0, S.i0 - 4); i < O.length; i++) { const o = O[i], sx = o.x - cam; if (sx > LW + 90) break; if (sx < -90) continue;
      if (o.k === "tour") { g.fillStyle = "#262E5A"; g.fillRect(sx, LH - o.h, o.w, o.h); g.fillStyle = "#3A4580"; g.beginPath(); g.moveTo(sx - 8, LH - o.h); g.lineTo(sx + o.w / 2, LH - o.h - 46); g.lineTo(sx + o.w + 8, LH - o.h); g.fill();
        g.fillStyle = "#1A2046"; g.fillRect(sx + 4, LH - o.h + 6, o.w - 8, 4);
        const f = o.fen; if (f.allumee) { g.drawImage(L.halo, sx + o.w / 2 - 34, f.y - 34, 68, 68); }
        g.fillStyle = f.allumee ? "#FFE7A3" : "#3D3A63"; g.beginPath(); g.moveTo(sx + o.w / 2 - 10, f.y + 14); g.lineTo(sx + o.w / 2 - 10, f.y - 4); g.quadraticCurveTo(sx + o.w / 2, f.y - 20, sx + o.w / 2 + 10, f.y - 4); g.lineTo(sx + o.w / 2 + 10, f.y + 14); g.fill();
        if (f.allumee && S.sac > 0) { g.drawImage(L.haloV, sx + o.w / 2 - 18, f.y - 46, 36, 36); g.drawImage(L.lettre, sx + o.w / 2 - 9, f.y - 36, 18, 13); } }
      else if (o.k === "fleche") { g.fillStyle = "#4A2238"; g.fillRect(sx, 0, o.w, o.h); g.beginPath(); g.moveTo(sx - 6, o.h); g.lineTo(sx + o.w / 2, o.h + 34); g.lineTo(sx + o.w + 6, o.h); g.fill();   // un danger : couleur à part, liseré rouge
        g.strokeStyle = "#FF5A6E"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(sx, 0); g.lineTo(sx, o.h); g.lineTo(sx - 6, o.h); g.lineTo(sx + o.w / 2, o.h + 34); g.lineTo(sx + o.w + 6, o.h); g.lineTo(sx + o.w, o.h); g.lineTo(sx + o.w, 0); g.stroke(); }
      else if (o.k === "lettre" && !o.pris) { const ly = o.y + Math.sin(t * 3 + o.ph) * 6; g.drawImage(L.haloP, sx - 16, ly - 16, 32, 32); g.drawImage(L.lettre, sx - 15, ly - 11); }
      else if (o.k === "chauve") chauve(g, sx, o.y + Math.sin(t * 2.4 + o.ph) * o.amp, t, o.ph);
      else if (o.k === "fenetre") { if (o.allumee) g.drawImage(L.halo, sx - 40, o.y - 40, 80, 80); g.fillStyle = o.allumee ? "#FFE7A3" : "#2B2950"; g.beginPath(); g.moveTo(sx - 14, o.y + 26); g.lineTo(sx - 14, o.y - 8); g.quadraticCurveTo(sx, o.y - 34, sx + 14, o.y - 8); g.lineTo(sx + 14, o.y + 26); g.fill();
        g.strokeStyle = "#151A3A"; g.lineWidth = 2; g.beginPath(); g.moveTo(sx, o.y - 22); g.lineTo(sx, o.y + 26); g.moveTo(sx - 14, o.y + 6); g.lineTo(sx + 14, o.y + 6); g.stroke();
        if (o.allumee && S.sac > 0) g.drawImage(L.lettre, sx - 9, o.y - 52, 18, 13); }
      else if (o.k === "lustre") { const cy = o.y + Math.sin(t * 1.6 + o.ph) * 6; g.strokeStyle = "#6B5A3A"; g.lineWidth = 2; g.beginPath(); g.moveTo(sx, PLAFOND); g.lineTo(sx, cy); g.stroke();
        g.strokeStyle = pal >= 2 ? "#F2C14E" : "#9C8550"; g.lineWidth = 4; g.beginPath(); g.ellipse(sx, cy, 26, 8, 0, 0, 6.283); g.stroke();
        for (let k = -2; k <= 2; k++) g.drawImage(L.bougie, sx + k * 11 - 5, cy - 26, 10, 26); g.globalAlpha = .6; g.drawImage(L.halo, sx - 40, cy - 50, 80, 80); g.globalAlpha = 1; }
      else if (o.k === "chapeau" && !o.pris) { const cy = 300 + Math.sin(t * 2) * 10; g.drawImage(L.haloP, sx - 26, cy - 26, 52, 52); g.drawImage(L.chapeau, sx - 22, cy - 26); }
      else if (o.k === "courant") courant(g, sx, o, t); }
    fantomes(J, g, t, tt);
    if (!(S.inv > 0 && Math.floor(S.inv * 10) % 2)) hibou(g, S.px, S.y, tt, true, null, S.vy, J.appui);
    for (let i = 0; i < S.sac; i++) g.drawImage(L.lettre, S.px - 24 + i * 15, S.y + 16, 14, 10);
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
    for (let k = 0; k < 46; k++) { const x = SALLE_A + 40 + k * 41 - cam, y = PLAFOND + 34 + ((k * 53) % 70) + Math.sin(tt * 1.4 + k) * 5; if (x < a - 10 || x > b) continue;
      g.globalAlpha = .55 + .3 * Math.sin(tt * 7 + k * 1.7); g.drawImage(L.haloP, x - 12, y - 14, 24, 24); g.globalAlpha = 1; g.drawImage(L.bougie, x - 5, y - 10); }
    // des chapeaux pointus accrochés aux poutres
    for (let k = 0; k < 9; k++) { const x = SALLE_A + 150 + k * 190 - cam; if (x < a - 30 || x > b) continue; g.globalAlpha = .7; g.drawImage(L.chapeau, x - 13, PLAFOND - 2, 26, 27); g.globalAlpha = 1; }
    // les longues tables
    g.fillStyle = "#4A3020"; g.fillRect(a, TABLES, b - a, 10); g.fillStyle = "#2E1E14"; g.fillRect(a, TABLES + 10, b - a, LH - TABLES - 10);
    g.fillStyle = "#F2C14E"; for (let k = 0; k < 60; k++) { const x = SALLE_A + 20 + k * 31 - cam; if (x < a || x > b) continue; g.fillRect(x, TABLES - 5, 6, 5); }
    if (pal >= 2) { g.fillStyle = "rgba(255,210,120,.08)"; g.fillRect(a, PLAFOND, b - a, TABLES - PLAFOND); }
    // la grande porte d'entrée (mur du château) et la sortie
    if (sa > -40 && sa < LW) { g.fillStyle = "#232A52"; g.fillRect(sa - 40, 0, 40, LH); g.fillRect(sa - 40, 0, 60, PLAFOND); g.fillRect(sa - 40, TABLES, 60, LH - TABLES); }
    if (sb > -20 && sb < LW + 40) { g.fillStyle = "#232A52"; g.fillRect(sb, 0, 30, PLAFOND + 20); g.fillRect(sb, TABLES - 20, 30, LH); }
  }
  function foret(g, cam) {
    g.fillStyle = "#070B18"; g.beginPath();
    const off = -(cam * .9 % 90);
    for (let x = off - 90; x < LW + 90; x += 90) { const wx = x + cam * .9; if (wx < FORET_A * .9 - 200 || wx > FORET_B * .9 + 400) continue; g.moveTo(x, LH); g.lineTo(x + 20, LH - 120); g.lineTo(x + 8, LH - 120); g.lineTo(x + 30, LH - 190); g.lineTo(x + 52, LH - 120); g.lineTo(x + 40, LH - 120); g.lineTo(x + 60, LH); }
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
    const L = lutins(), t = S.t, Yc = (t - SEG.tour.t0) * TOUR_V;
    // les pierres, l'escalier en colimaçon au fond et les murs : une couche de 160 de haut, recopiée en défilant vers le bas
    const tu = couche(J, "tour", LW, 160, x => { x.fillStyle = "#1E2347"; x.fillRect(0, 0, LW, 160);
      x.strokeStyle = "#323A70"; x.lineWidth = 6; x.beginPath(); x.moveTo(60, 160); x.lineTo(300, 80); x.moveTo(60, 80); x.lineTo(300, 0); x.stroke();
      x.strokeStyle = "#2A3160"; x.lineWidth = 1.5; x.beginPath(); for (let y = 0; y < 160; y += 32) { x.moveTo(36, y + .75); x.lineTo(LW - 36, y + .75); for (let k = (y / 32) % 2 ? 60 : 90; k < LW - 36; k += 60) { x.moveTo(k, y); x.lineTo(k, y + 32); } } x.stroke();
      x.fillStyle = "#12162F"; x.fillRect(0, 0, 36, 160); x.fillRect(LW - 36, 0, 36, 160); });
    for (let y = (Yc % 160) - 160; y < LH; y += 160) g.drawImage(tu, 0, y, LW, 160);
    for (const q of S.P.T) { const sy = LH - (q.h - Yc); if (sy < -60 || sy > LH + 60) continue;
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
      if (nl < 8) { ETIQ[nl * 2] = x; ETIQ[nl * 2 + 1] = ly; nl++; } g.fillText(a.nom, x, ly); }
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
      ".hib-cv{position:absolute;inset:0;width:100%;height:100%;display:block}" +
      ".hib-hud{position:absolute;top:calc(env(safe-area-inset-top,0px) + 8px);left:10px;right:10px;display:flex;align-items:center;gap:6px;pointer-events:none;font:800 14px/1 system-ui,sans-serif;z-index:3}" +
      ".hib-hud span{background:rgba(18,17,42,.75);border:1px solid #3A3768;padding:7px 9px;border-radius:999px;font-variant-numeric:tabular-nums;white-space:nowrap}.hib-l{color:#FFE7A3}.hib-t{margin-left:auto}" +
      ".hib-x{pointer-events:auto;width:38px;height:38px;flex:none;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(18,17,42,.6);color:#fff;font-size:15px}" +
      ".hib-msg{position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 58px);transform:translate(-50%,0) scale(.92);opacity:0;transition:opacity .2s,transform .2s;pointer-events:none;z-index:4;text-align:center;width:min(90vw,380px);" +
      "font:800 16px/1.3 system-ui,sans-serif;color:#FFE7A3;background:rgba(18,17,42,.82);border:1px solid #3A3768;border-radius:14px;padding:9px 12px}.hib-msg.on{opacity:1;transform:translate(-50%,0) scale(1)}.hib-msg:not(.on){visibility:hidden}" +
      ".hib-msg small{display:block;margin-top:4px;font:600 13px/1.35 system-ui,sans-serif;color:#C9D4FF}" +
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
      "@media (max-width:374px){.hib-hud{gap:4px;font-size:12.5px}.hib-hud span{padding:6px 6px}}body.hib-ouvert>*:not(.hib-ov){visibility:hidden}@media (prefers-reduced-motion:reduce){.hib-msg{transition:none}}";
    document.head.appendChild(s);
  }

  window.ouvrirHibou = ouvrirHibou; window.fermerHibou = fermerHibou;
  window.__HIB = () => JEU;   // tests seulement : l'état de la tournée
  window.__HIB_SIM = (niv, graine) => { const r = simuler(niv, graine); delete r.S; return r; };   // tests seulement : une tournée jouée par un pilote automatique
  window.__HIB_PILOTE = (niv, graine) => { if (JEU) JEU.auto = niv ? pilote(niv, graine) : null; };   // tests seulement : le pilote automatique prend les commandes
  window.__HIB_PARCOURS = parcours;   // tests seulement : le parcours (le même pour tous)
  window.__HIB_SEGS = SEGS.map(s => ({ k: s.k, t0: s.t0, t1: s.t1 }));
})();
