/* Versus · 💍 L'Anneau invisible (mini-jeu d'avril 2027, Théo, 02/12/2026). Chargé à la demande (js/10-avent.js, chargerJeuAnneau) : pour tout le monde
   le mois où le serveur en fait le mini-jeu, et pour l'administrateur dans l'aperçu des mini-jeux (rien n'est envoyé : window.__ANNEAU_SANS_ENVOI).
   Canvas 2D seulement, vu de côté : une terre de cendres sous une tour noire et un grand Œil de feu, une montagne de feu au loin.
   Le voyageur encapuchonné avance tout seul ; on garde le doigt posé pour passer l'Anneau (invisible), on lâche pour l'enlever.
   Le parcours est le même pour tous (graine fixe) : des tronçons qui s'enchaînent (plaine, camp des gardes, pont sur la lave, marais des spectres,
   double regard, tempête de cendres), puis recommencent, chaque tronçon un peu plus dur que le précédent, sans plafond.
   Le MOTEUR (bloc ANNEAU-MOTEUR) est copié tel quel au serveur, qui REJOUE chaque marche à partir des moments où l'Anneau est mis et enlevé.
   Les dessins lourds (ciel, montagne, collines, personnages) sont faits une fois puis recopiés ; la définition baisse toute seule si l'image peine.
   Aucun texte de règle du serveur ici (il arrive par MJ.courant.contenu). Aucun montant, aucun point au championnat. */
(function () {
  "use strict";
  /* ANNEAU-MOTEUR-DEBUT · le moteur de « L'Anneau invisible » : copie EXACTE dans l'appli (js/15-anneau.js) et au serveur (versus/Anneau.js),
     un test vérifie que les deux blocs sont identiques. Aucun dessin, aucun hasard non reproductible : la même suite de moments où l'Anneau
     est mis et enlevé donne toujours la même marche, au mètre près. Pas de temps fixe : 1/60 s ; seulement + − × ÷ (jamais sin/cos). */
  function vsAnMoteur_() {
    const HZ = 60, DT = 1 / 60, LW = 360, PX = 108, PPM = 8, HW = 7, VIES = 3, INV = 90, SEG_L = 150, LENT = 0.55, FIOLE = 0.4, APRES = 0.4;
    const TYPES = ["plaine", "gardes", "pont", "marais", "deux", "tempete"], B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
    const MAX_TICKS = 60 * 60 * HZ;   // une heure de marche au plus (aucune vraie partie n'en approche)
    function alea(s) { let a = s >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
    const puis = (b, n) => { let p = 1; for (let k = 0; k < n; k++) p *= b; return p; };   // b à la puissance n (entier) : jamais la fonction puissance du langage, pour un calcul identique partout
    /** la vitesse du voyageur (m/s) : elle monte avec la distance, jusqu'à 21 m/s */
    const vitesse = x => Math.min(21, 12 + x / 260);
    /** la difficulté d'un tronçon : elle monte à chaque tronçon, sans plafond (05/12/2026, Théo : « les jeux commencent trop lentement ») :
     *  des tronçons de 150 m (avant 240 : la plaine dure ≈ 12 s, puis une nouveauté toutes les 10 s environ) et d = 1,3 i + 0,0105 i³ (avant d = i).
     *  08/12/2026 (Théo : « oui pour l'anneau ») : les tronçons 0 à 12 (≈ 2 min) ne changent pas ; ensuite d ne monte plus qu'en ligne droite (1,3 par
     *  tronçon), l'ombre ne se remplit jamais en moins de 2,5 s ni ne met plus de 15 s à se vider (avant, elle n'avait pas de plafond : un mur vers
     *  2 900 m que personne ne passait), et la difficulté monte par NOUVEAUTÉS, une à chaque tour des six tronçons (NOUV, annoncées par une bulle). */
    const SEGS = [], I_CALME = 12, COUT_MAX = 0.9, D_CALME = 1.3 * I_CALME + .0105 * I_CALME * I_CALME * I_CALME;
    /** les nouveautés : au tronçon i, celles dont le tour (k = i ÷ 6) est arrivé ; un tour de six tronçons ≈ 43 s ; « type » : le tronçon où elle
     *  apparaît (une bulle l'annonce à son entrée) : vers 2 min 45, 3 min 40, 4 min 10 et 5 min 25 */
    const NOUV = [
      { k: 3, type: "plaine", cle: "regard", txt: "👁️ Nouveau : l'Œil ne lâche plus la plaine", sous: "deux faisceaux à la fois, aussi dans la plaine" },
      { k: 4, type: "pont", cle: "renforts", txt: "🏮 Nouveau : des gardes sur le pont", sous: "avec l'Anneau, tu y avances moins vite : guette leur «\u00a0!\u00a0»" },
      { k: 5, type: "plaine", cle: "fioles", txt: "🧪 Nouveau : les fioles se font rares", sous: "plus aucune dans la plaine ni le marais : porte l'Anneau le moins possible" },
      { k: 6, type: "deux", cle: "triple", txt: "👁️ Nouveau : le triple regard", sous: "trois faisceaux à la fois au lieu de deux" }];
    const nouv = (k, cle) => { for (let j = 0; j < NOUV.length; j++) if (NOUV[j].cle === cle) return k >= NOUV[j].k; return false; };
    function segment(i) {
      if (SEGS[i]) return SEGS[i];
      const r = alea(2027 * 7919 + i * 104729), rnd = (a, b) => a + r() * (b - a), d = i <= I_CALME ? 1.3 * i + .0105 * i * i * i : D_CALME + 0.6 * Math.max(0, i - 41), k = Math.floor(i / 6), type = TYPES[i % 6];
      const x0 = i * SEG_L, x1 = x0 + SEG_L, S = { i, type, k, d, x0, x1, F: [], G: [], P: [], fioles: [], tempete: type === "tempete", pont: type === "pont" };
      S.monte = 0.15 * (1 + 0.03 * d) / HZ;          // l'ombre monte (par pas) quand on porte l'Anneau : de plus en plus vite
      S.descend = 0.11 / (1 + 0.02 * d) / HZ;        // et redescend de moins en moins vite quand on l'enlève
      if (i > I_CALME) { S.monte = Math.min(S.monte, 0.4 / HZ); S.descend = Math.max(S.descend, 1 / 15 / HZ); }   // pleine en 2,5 s au plus vite, vide en 15 s au plus lent
      S.lead = Math.max(0.42, 0.85 - 0.04 * d);       // l'avance minimale d'une annonce (s) : jamais moins de 0,42 s
      S.lg = Math.max(0.42, 0.85 - 0.04 * d);         // l'avance du « ! » des gardes (s)
      // le temps (pas) depuis l'entrée du tronçon → la position (sans l'Anneau sur le pont : partout ailleurs, la vitesse ne dépend que de la distance)
      const T0 = Math.ceil(SEG_L / vitesse(x0) * HZ) + 1, tmax = S.pont ? Math.ceil(T0 / LENT) + HZ : T0 + HZ;
      const X = new Float64Array(T0 + 2 * HZ); { let x = x0; for (let n = 0; n < X.length; n++) { X[n] = x; x += vitesse(x) * DT; } }
      // les spectres du marais (seulement là) : invisibles, ils repèrent celui qui porte l'Anneau près d'eux ; une brume frissonne au-dessus
      if (type === "marais") { let x = x0 + 34; const pas = Math.max(13, 34 - 0.7 * d), rr = Math.min(6.5, 3.6 + 0.08 * d);
        while (x < x1 - 26) { S.P.push({ x: Math.round(x * 10) / 10, r: rr }); x += pas + rnd(0, 10); } }
      // les gardes à lanterne (le camp ; plus loin, aussi dans la tempête)
      if (type === "gardes" || type === "tempete" || (type === "pont" && i > I_CALME && nouv(k, "renforts"))) { let x = x0 + 46; const pas = Math.max(15, 42 - 0.9 * d) * (type === "gardes" ? 1 : type === "pont" ? 2.4 : k >= 1 ? 1.5 : 2.2), R = Math.min(13, 6 + 0.18 * d), lgT = Math.ceil(S.lg * HZ);
        while (x < x1 - 30) { const tours = []; let t = Math.round(rnd(0.3, 1.6) * HZ);
          while (t < tmax + 2 * HZ) { tours.push(t); t += lgT + Math.round(rnd(0.5, 2.2) * Math.max(0.3, puis(0.95, d)) * HZ) + 12; }
          S.G.push({ x: Math.round(x * 10) / 10, R, f0: r() < 0.5 ? -1 : 1, tours, lg: lgT }); x += pas + rnd(0, 12); } }
      // les faisceaux de l'Œil : des passages, chacun annoncé (l'Œil s'ouvre, le rayon apparaît) au moins S.lead secondes avant de toucher le voyageur
      const nb = { plaine: i > I_CALME && nouv(k, "regard") ? 2 : 1, gardes: 1, pont: 1, marais: 2, deux: i > I_CALME && nouv(k, "triple") ? 3 : 2, tempete: k >= 1 ? 2 : 1 }[type];
      const u = 170 + 7 * d, w = 54 + 2 * d;
      for (let f = 0; f < nb; f++) { let t = Math.round((1.4 + f * 0.9 + rnd(0, 0.8)) * HZ);
        while (t < tmax) { const lead = S.lead + rnd(0, 0.35), dir = r() < 0.5 ? 1 : -1, cov = Math.round((w / 2 + HW) / u * HZ), a = t + Math.ceil(lead * HZ);
          const c = a + cov, duree = 2 * (c - t);   // le rayon touche le voyageur du pas a au pas b, il passe sur lui au pas c
          S.F.push({ o: t, dir, u, w, c, duree, a, b: c + cov });
          t += duree + Math.round(rnd(0.7, 2.1) * Math.max(0.22, puis(0.93, d)) * HZ * (nb === 3 ? 2.4 : nb === 2 ? 1.6 : 1)); } }
      // jamais deux contraintes incompatibles : un passage du faisceau ne tombe jamais près d'un spectre (0,4 s d'écart au moins, de chaque côté)
      if (S.P.length) { const G = Math.round(0.4 * HZ) + 2, zone = n => S.P.some(p => Math.abs(X[Math.min(n, X.length - 1)] - p.x) < p.r);
        S.F = S.F.filter(f => { for (let n = Math.max(0, f.a - G); n <= f.b + G; n++) if (zone(n)) return false; return true; }); }
      S.F.sort((a, b) => a.o - b.o);
      // les fioles de lumière : de plus en plus rares
      { let x = x0 + rnd(20, 50); const pas = 62 * (1 + 0.04 * d), rare = i > I_CALME && nouv(k, "fioles") && i % 3 === 0; while (x < x1 - 10) { if (!rare) S.fioles.push(Math.round(x * 10) / 10); x += pas + rnd(0, 24); } }
      // 08/12 : après le tronçon 12, jamais un tronçon qui, à lui seul, remplirait l'ombre : on rejoue le tronçon en portant l'Anneau juste quand
      // on serait vu (ombre vide au départ, fioles ramassées) ; si l'ombre y monte au-delà de COUT_MAX, on retire des gardes (le dernier d'abord),
      // puis des passages de l'Œil (le dernier d'abord)
      if (i > I_CALME) { const cout = () => { let x = x0, t = 0, o = 0, h = 0, f = 0;
          while (x < x1 && t < 60 * HZ) { const on = voit(S, t, x) !== "", xa = x; x += vitesse(x) * (on && S.pont ? LENT : 1) * DT; t++;
            o = Math.max(0, o + (on ? S.monte : -S.descend)); while (f < S.fioles.length && S.fioles[f] <= x) { if (S.fioles[f] > xa) o = Math.max(0, o - FIOLE); f++; } if (o > h) h = o; }
          return h; };
        while (cout() > COUT_MAX && (S.G.length || S.F.length > 1)) { if (S.G.length) S.G.pop(); else S.F.pop(); } }
      return (SEGS[i] = S);
    }
    /** le faisceau f au pas t du tronçon : position au sol (px de l'écran, le voyageur est à PX) ou null s'il est éteint */
    const solF = (f, t) => t < f.o || t > f.o + f.duree ? null : PX + f.dir * f.u * (t - f.c) / HZ;
    /** le garde g regarde-t-il vers la gauche (-1) ou la droite (1) au pas t ? (seulement les demi-tours déjà annoncés si jusque est donné) */
    function sens(g, t, jusque) { let s = g.f0; for (let k = 0; k < g.tours.length && g.tours[k] <= t; k++) { if (jusque !== undefined && g.tours[k] > jusque) break; s = -s; } return s; }
    const voitG = (g, s, x) => s < 0 ? x >= g.x - g.R && x <= g.x + 0.5 : x >= g.x - 0.5 && x <= g.x + g.R;
    /** qu'est-ce qui verrait le voyageur sans l'Anneau, au pas t du tronçon S, à la position x ? ('oeil', 'garde' ou '')
     *  connu : ce qu'un joueur pouvait savoir au pas tc (faisceaux ouverts avant, demi-tours annoncés avant) ; sans connu : la vérité */
    function voit(S, t, x, tc) {
      if (t < 0) return "";
      for (let k = 0; k < S.F.length; k++) { const f = S.F[k]; if (f.o > t) break; if (t >= f.a && t <= f.b && (tc === undefined || f.o <= tc)) return "oeil"; }
      for (let k = 0; k < S.G.length; k++) { const g = S.G[k]; if (x < g.x - g.R - 1 || x > g.x + g.R + 1) continue; if (voitG(g, sens(g, t, tc === undefined ? undefined : tc + g.lg), x)) return "garde"; }
      return "";
    }
    const spectre = (S, x) => { for (let k = 0; k < S.P.length; k++) if (Math.abs(x - S.P[k].x) < S.P[k].r) return true; return false; };
    function nouvelle() { return { n: 0, x: 0, vies: VIES, ombre: 0, anneau: false, voulu: false, attente: false, inv: 0, fini: false, seg: 0, n0: 0, ev: [], perdu: [], pris: 0 }; }
    /** un pas de jeu ; voulu = le doigt est posé (l'Anneau est passé) */
    function pas(E, voulu) {
      if (E.fini) return;
      E.voulu = !!voulu; if (E.attente && !E.voulu) E.attente = false;
      const S0 = segment(E.seg), avant = E.anneau; E.anneau = E.voulu && !E.attente;
      if (E.anneau !== avant) E.ev.push(E.anneau ? "met" : "ote", E.n);
      const x0 = E.x; E.x += vitesse(E.x) * (E.anneau && S0.pont ? LENT : 1) * DT;
      while (E.x >= segment(E.seg).x1) { E.seg++; E.n0 = E.n + 1; E.ev.push("seg", E.seg); }
      const S = segment(E.seg), t = E.n - E.n0;
      E.ombre += E.anneau ? S.monte : -S.descend; if (E.ombre < 0) E.ombre = 0;
      for (const s of S0 === S ? [S] : [S0, S]) for (let k = 0; k < s.fioles.length; k++) { const fx = s.fioles[k]; if (fx > x0 && fx <= E.x) { E.ombre = Math.max(0, E.ombre - FIOLE); E.pris++; E.ev.push("fiole", fx); } }
      if (E.ombre >= 1) { E.ombre = APRES; E.attente = true; E.anneau = false; E.ev.push("ote", E.n); touche(E, "ombre"); }
      else if (E.inv === 0) { if (!E.anneau) { const v = voit(S, t, E.x); if (v) touche(E, v); } else if (spectre(S, E.x)) touche(E, "spectre"); }
      if (E.inv > 0) E.inv--;
      E.n++;
      if (E.n >= MAX_TICKS) E.fini = true;
    }
    function touche(E, quoi) { E.vies--; E.inv = INV; E.perdu.push([quoi, E.n, Math.floor(E.x)]); E.ev.push("touche", quoi); if (E.vies <= 0) E.fini = true; }
    /** les moments où l'Anneau change (pas), codés 3 caractères chacun (écart depuis le précédent) */
    function coder(l) { let c = "", p = 0; for (const n of l) { const d = n - p; p = n; c += B64[(d >> 12) & 63] + B64[(d >> 6) & 63] + B64[d & 63]; } return c; }
    function decoder(c) { c = String(c || ""); if (c.length % 3 || !/^[A-Za-z0-9_-]*$/.test(c)) return null; const l = []; let p = 0;
      for (let i = 0; i < c.length; i += 3) { const d = (B64.indexOf(c[i]) << 12) | (B64.indexOf(c[i + 1]) << 6) | B64.indexOf(c[i + 2]); if (d < 1 && i) return null; p += d; l.push(p); } return l; }
    /** rejoue une partie : bascules (pas où l'Anneau change), fin (pas) → { m (mètres), n, vies, fantome } ou null si elle est impossible */
    function rejouer(bascules, fin) {
      if (!Array.isArray(bascules) || !(fin >= 1 && fin <= MAX_TICKS && Math.floor(fin) === fin)) return null;
      const E = nouvelle(); let k = 0, v = false, f = "", m2 = 0;
      while (!E.fini && E.n < fin) { while (k < bascules.length && bascules[k] === E.n) { v = !v; k++; } if (k < bascules.length && bascules[k] < E.n) return null;
        pas(E, v); E.ev.length = 0;
        if (E.n % (2 * HZ) === 0) { const m = Math.floor(E.x), dm = m - m2; m2 = m; f += B64[Math.max(0, Math.min(63, dm))]; } }
      if (E.n !== fin || k < bascules.length) return null;   // une partie finie (3 vies perdues) s'arrête là : rien après
      return { m: Math.floor(E.x), mm: Math.floor((E.x - Math.floor(E.x)) * 1000), n: E.n, vies: E.vies, fantome: f };   // mm : les millimètres après le dernier mètre (départage, 16/12/2026)
    }
    return { HZ, DT, LW, PX, PPM, HW, VIES, INV, SEG_L, LENT, TYPES, B64, MAX_TICKS, I_CALME, NOUV, nouv, vitesse, segment, solF, sens, voitG, voit, spectre, nouvelle, pas, coder, decoder, rejouer };
  }
  /* ANNEAU-MOTEUR-FIN */
  const IMG_MAX = .25, LENT_MSG = "📵 Appareil trop lent : ferme d'autres applis puis reprends.";   // rattrapage : 0,25 s de marche au plus par image (au-delà : pause)
  const M = vsAnMoteur_(), HZ = M.HZ, LW = M.LW, PX = M.PX, PPM = M.PPM, EYE_X = 180, EYE_Y = 96;
  let LH = 640, GY = 452;   // la hauteur visible de la scène et la ligne du sol : réglées à la taille de l'écran (taille())
  const MOIS_K = (() => { const d = new Date(); return d.getFullYear() * 100 + d.getMonth() + 1; })();
  const CLE_RECORD = "versus.anneauMeilleur." + MOIS_K + ".r2";   // .r2 : le rythme du 05/12/2026 (un record local fait avec l'ancien rythme, dans l'aperçu, est oublié)
  const lire = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, ecrire = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* privé */ } };
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  const nb = n => typeof nbMJ === "function" ? nbMJ(n) : String(n);   // « 12 500 » (espaces des milliers, comme la carte)
  const esc2 = t => typeof esc === "function" ? esc(t) : String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const NOMS_SEG = { plaine: ["🌋 La plaine de cendres", "Le grand Œil balaie la plaine : passe l'Anneau quand son faisceau arrive"],
    gardes: ["🏮 Le camp des gardes", "Leur lanterne clignote et un « ! » s'allume avant qu'ils se retournent"],
    pont: ["🔥 Le pont sur la lave", "Étroit : avec l'Anneau, tu avances moins vite"],
    marais: ["🌫️ Le marais des spectres", "Là où la brume frissonne, un spectre guette : il ne voit QUE celui qui porte l'Anneau"],
    deux: ["👁️ Le double regard", "Deux faisceaux à la fois"],
    tempete: ["🌪️ La tempête de cendres", "On voit moins loin, mais l'Œil et les gardes s'annoncent toujours"] };
  /** le nom et la phrase d'un tronçon, nouveautés comprises (08/12 : le double regard devient triple, la plaine a deux faisceaux, des gardes sur le pont) */
  function nomSeg(S) {
    const N = NOMS_SEG[S.type], nv = c => S.i > M.I_CALME && M.nouv(S.k, c);
    if (S.type === "deux" && nv("triple")) return ["👁️ Le triple regard", "Trois faisceaux à la fois"];
    if (S.type === "plaine" && nv("regard")) return [N[0], "Le grand Œil balaie la plaine de deux faisceaux : passe l'Anneau quand l'un d'eux arrive"];
    if (S.type === "pont" && nv("renforts")) return [N[0], "Étroit et gardé : avec l'Anneau, tu avances moins vite"];
    return N;
  }

  /* ---------- les fantômes des amis : leur meilleure marche (position toutes les 2 s, calculée par le serveur en rejouant la partie) ---------- */
  const COUL_AMIS = ["#5FB0FF", "#4FD1B5", "#FF7A8A", "#FFB45C", "#B6E05A"];
  function hexAmi(nom, i) { try { const c = String(couleurReelle(couleur(nom)) || "").trim(); if (/^#[0-9a-f]{6}$/i.test(c)) return c; if (/^#[0-9a-f]{3}$/i.test(c)) return "#" + c.slice(1).split("").map(x => x + x).join(""); } catch (e) { /* hors appli */ } return COUL_AMIS[(i < 0 ? 0 : i) % 5]; }
  const moiNom = () => { try { return typeof moiVrai === "function" ? moiVrai() : (ETAT && ETAT.moi); } catch (e) { return ""; } };
  /** « f » : un caractère par tranche de 2 s = les mètres parcourus pendant ces 2 s → positions cumulées */
  function decoderFantome(f) { f = String(f || ""); if (!/^[A-Za-z0-9_-]*$/.test(f)) return null; const p = new Float32Array(f.length + 1); for (let i = 0; i < f.length; i++) p[i + 1] = p[i] + M.B64.indexOf(f[i]); return p; }
  let FANT_SRV = [], MON_SRV = null, FANT_T = 0, MON_APERCU = null;
  async function chargerFantomes(force) {
    if (window.__ANNEAU_SANS_ENVOI || (!force && Date.now() - FANT_T < 30000)) return; FANT_T = Date.now();
    try { const r = typeof posterAdmin === "function" ? await posterAdmin({ action: "anneau", op: "etat", fantomes: 1 }, 15000) : null;
      if (r && r.ok && Array.isArray(r.fantomes)) { FANT_SRV = r.fantomes; MON_SRV = r.monFantome && r.monFantome.f ? r.monFantome : null; if (JEU && JEU.etat !== "jeu") JEU.amis = amisFantomes(); majChoixFant(); } } catch (e) { /* sans fantômes */ }
  }
  /** aperçu admin : trois pilotes INVENTÉS (leurs marches ont été jouées une fois par les pilotes automatiques des tests : aucune vraie donnée, aucun calcul à l'ouverture) */
  const FANT_APERCU = [{"nom": "Pilote A", "m": 4305, "f": "VVVWVWWWWXWXXXXXYXYYYYWYYXYWZWaXZbaabbbbcbccccdcddedeeeefefffggggghghihiifeggfgjkjlkkllmlmmmnnnnoooopppqqqqqqqqlmllkqqqqqqqqqqqqqqqqq"}, {"nom": "Pilote B", "m": 628, "f": "VVVWVWWWWXWXXXXXYXYYYYVZUYW"}, {"nom": "Pilote C", "m": 1407, "f": "VVVWVWWWWXWXXXXXYXYYYYVYZXXZaUZVaababbbbbccbdccddddedeef"}];
  const fantomesApercu = () => FANT_APERCU;
  /** 👻 04/12 (Théo) : les fantômes de la marche, au choix (comme le ver : « Les 2 · 👑 Le 1er · 👻 Mon record · Aucun », gardé sur l'appareil) :
      mon record (le serveur le renvoie ; en aperçu, ma plus longue marche de l'aperçu, jamais gardée) et le 1er du mois s'il me devance ; un drapeau sur leur record */
  const autresSrc = () => { const moi = moiNom(); return (window.__ANNEAU_SANS_ENVOI ? fantomesApercu() : FANT_SRV).filter(f => f && f.nom && f.nom !== moi && +f.m > 0); };
  function amisFantomes(tous) {
    const prep = f => { const P = f && +f.m > 0 && decoderFantome(f.f); return P ? { nom: String(f.nom || "toi"), m: +f.m, P } : null; };
    const mien = prep(window.__ANNEAU_SANS_ENVOI ? MON_APERCU : MON_SRV), autres = autresSrc().map(prep).filter(Boolean);
    return (typeof mjFantomes === "function" ? mjFantomes(mien, autres, f => f.m, tous) : []).map(a => Object.assign(a, { hex: a.moi ? MJ_FANT_COUL.moi : MJ_FANT_COUL.or }));
  }
  /** le choix des fantômes sur l'écran d'intro (seulement s'il y a au moins un fantôme à montrer) ; mis à jour quand les fantômes arrivent */
  function majChoixFant() { const J = JEU, z = J && J.o.querySelector(".an-intro.on .mj-fant"); if (!z || typeof avFantChoix !== "function") return; try { avFantChoix(z, amisFantomes(true), majChoixFant); J.amis = amisFantomes(); } catch (e) { /* sans choix */ } }
  const posFantome = (a, n) => { const k = n / (2 * HZ), i = Math.floor(k); if (i >= a.P.length - 1) return null; return a.P[i] + (a.P[i + 1] - a.P[i]) * (k - i); };

  /* ---------- les dessins (mis en cache : une fois par taille d'écran) ---------- */
  function toile(w, h, k, f) { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); const x = c.getContext("2d"); x.setTransform(k, 0, 0, k, 0, 0); f(x); return c; }
  const PALIER = () => { try { const C = window.__ANNEAU_SANS_ENVOI ? window.__ANNEAU_C : (window.MJ || (typeof MJ !== "undefined" ? MJ : null) || {}).courant, s = C && C.etat && C.etat.scene; return clamp(+(s && s.palier) || 0, 0, 3); } catch (e) { return 0; } };
  /** le ciel, la montagne de feu, la tour noire (sans l'Œil, qui vit) : une couche de la taille de la scène */
  function ciel(J) {
    const vw = J.vw, pal = J.palier;
    return toile(vw, LH, J.k, x => {
      const g = x.createLinearGradient(0, 0, 0, GY); g.addColorStop(0, "#0E0705"); g.addColorStop(.55, "#3A140A"); g.addColorStop(1, pal >= 1 ? "#8A4A22" : "#5A200C"); x.fillStyle = g; x.fillRect(0, 0, vw, LH);
      if (pal >= 1) { const a = x.createRadialGradient(vw * .05, GY - 10, 10, vw * .05, GY - 10, vw * .7); a.addColorStop(0, "rgba(255,214,140,.55)"); a.addColorStop(1, "rgba(255,214,140,0)"); x.fillStyle = a; x.fillRect(0, 0, vw, GY); }   // palier 1 : l'aube se lève sur les cendres
      const r = alea2(77); x.fillStyle = "rgba(255,170,90,.55)"; for (let i = 0; i < 70; i++) x.fillRect(r() * vw, r() * GY * .7, 1.2, 1.2);   // braises dans le ciel
      // la montagne de feu (au loin, à droite) et sa coulée
      const mx = vw * .78; x.fillStyle = "#1C0D08"; x.beginPath(); x.moveTo(mx - 170, GY - 40); x.lineTo(mx - 34, 210); x.lineTo(mx + 30, 206); x.lineTo(mx + 190, GY - 40); x.closePath(); x.fill();
      const lv = x.createLinearGradient(0, 206, 0, GY); lv.addColorStop(0, "#FFB347"); lv.addColorStop(1, "rgba(255,80,20,.1)"); x.strokeStyle = lv; x.lineWidth = 3; x.beginPath(); x.moveTo(mx - 6, 210); x.quadraticCurveTo(mx + 4, 300, mx - 26, GY - 44); x.stroke();
      const cr = x.createRadialGradient(mx - 2, 204, 2, mx - 2, 204, 46); cr.addColorStop(0, "rgba(255,190,90,.95)"); cr.addColorStop(1, "rgba(255,90,20,0)"); x.fillStyle = cr; x.beginPath(); x.arc(mx - 2, 204, 46, 0, 6.283); x.fill();
      for (let i = 0; i < 7; i++) { const fx = mx - 6 + i * 9 + (i % 2) * 6, fy = 186 - i * 20, fr = 16 + i * 7, fu = x.createRadialGradient(fx, fy, 2, fx, fy, fr); fu.addColorStop(0, "rgba(46,26,20," + (.55 - i * .05).toFixed(2) + ")"); fu.addColorStop(1, "rgba(46,26,20,0)"); x.fillStyle = fu; x.beginPath(); x.arc(fx, fy, fr, 0, 6.283); x.fill(); }   // la fumée
      // les crêtes lointaines
      x.fillStyle = "#24100A"; x.beginPath(); x.moveTo(0, GY - 30); for (let i = 0; i <= 24; i++) { const xx = i / 24 * vw; x.lineTo(xx, GY - 60 - (i % 3) * 14 - (i % 5) * 6); } x.lineTo(vw, GY); x.lineTo(0, GY); x.fill();
      // la tour noire et l'orbite de l'Œil
      const tx = EYE_X + J.decal; x.fillStyle = "#070302"; x.beginPath(); x.moveTo(tx - 22, GY - 20); x.lineTo(tx - 12, EYE_Y + 20); x.lineTo(tx - 20, EYE_Y - 6); x.lineTo(tx - 8, EYE_Y + 4); x.lineTo(tx, EYE_Y - 12); x.lineTo(tx + 8, EYE_Y + 4); x.lineTo(tx + 20, EYE_Y - 6); x.lineTo(tx + 12, EYE_Y + 20); x.lineTo(tx + 22, GY - 20); x.closePath(); x.fill();
      x.strokeStyle = "rgba(255,120,50,.25)"; x.lineWidth = 1; x.beginPath(); x.moveTo(tx - 4, EYE_Y + 30); x.lineTo(tx - 6, GY - 30); x.stroke();
    });
  }
  function alea2(s) { let a = s >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  /** les collines de cendres et les ruines (défilent lentement) : une bande de 720 de large, répétée */
  function collines(J) {
    return toile(720, 120, J.k, x => { const r = alea2(5);
      x.fillStyle = "#2B140C"; x.beginPath(); x.moveTo(0, 120); for (let i = 0; i <= 36; i++) x.lineTo(i * 20, 52 + Math.round(r() * 26) + (i % 4 === 0 ? -10 : 0)); x.lineTo(720, 120); x.fill();
      x.fillStyle = "#1A0B06"; [[90, 3], [300, 4], [520, 2], [640, 3]].forEach(([cx, n]) => { for (let i = 0; i < n; i++) x.fillRect(cx + i * 11, 40 + (i % 2) * 8, 6, 60); x.fillRect(cx - 4, 36, n * 11 + 4, 6); });   // des ruines de colonnes
      x.fillStyle = "#170905"; x.beginPath(); x.moveTo(0, 120); for (let i = 0; i <= 18; i++) x.lineTo(i * 40, 84 + Math.round(r() * 16)); x.lineTo(720, 120); x.fill(); });
  }
  /** les cailloux et les fissures du sol (une bande de 720 de large, répétée ; plus serrés vers le bas : la profondeur) */
  function cailloux(J) {
    const h = Math.max(20, LH - GY - 18);
    return toile(720, h, J.k, x => { const r = alea2(41);
      for (let i = 0; i < 260; i++) { const t = r(), y = t * t * h, s = .6 + t * 2.4; x.fillStyle = "rgba(" + (r() < .5 ? "10,5,3" : "120,80,60") + "," + (.25 + t * .35).toFixed(2) + ")"; x.fillRect(r() * 720, y, s * (1 + r()), s * .6); }
      x.strokeStyle = "rgba(0,0,0,.35)"; x.lineWidth = 1; x.beginPath(); for (let i = 0; i < 14; i++) { let px = r() * 720, py = 6 + r() * h * .8; x.moveTo(px, py); for (let k = 0; k < 4; k++) { px += 8 + r() * 14; py += (r() - .5) * 6; x.lineTo(px, py); } } x.stroke();
      x.strokeStyle = "rgba(255,110,40,.16)"; x.beginPath(); for (let i = 0; i < 5; i++) { let px = r() * 720, py = 20 + r() * h * .6; x.moveTo(px, py); for (let k = 0; k < 3; k++) { px += 10 + r() * 12; py += (r() - .5) * 5; x.lineTo(px, py); } } x.stroke(); });   // des braises dans les fissures
  }
  function solTuile(J, c) {
    const h = Math.max(20, LH - GY), cl = cailloux(J);
    return toile(720, h, J.k, x => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c[1]); gr.addColorStop(1, c[0]); x.fillStyle = gr; x.fillRect(0, 0, 720, h);
      x.fillStyle = "rgba(255,120,50,.08)"; x.fillRect(0, 0, 720, 2); x.drawImage(cl, 0, 18, 720, h - 18); });
  }
  /** le premier plan : rochers, épines, os, tout près (sombres, bord rougi par le feu) */
  function premierPlan(J) {
    return toile(900, 120, J.k, x => { const r = alea2(613);
      for (let i = 0; i < 9; i++) { const cx = 40 + i * 100 + r() * 50, w = 40 + r() * 70, h = 26 + r() * 44, k = r();
        x.fillStyle = "#070302"; x.beginPath(); x.moveTo(cx - w / 2, 120); x.lineTo(cx - w * .3, 120 - h * .7); x.lineTo(cx - w * .05, 120 - h); x.lineTo(cx + w * .25, 120 - h * .8); x.lineTo(cx + w / 2, 120); x.fill();
        x.strokeStyle = "rgba(255,110,40,.35)"; x.lineWidth = 1.2; x.beginPath(); x.moveTo(cx - w * .3, 120 - h * .7); x.lineTo(cx - w * .05, 120 - h); x.lineTo(cx + w * .25, 120 - h * .8); x.stroke();
        if (k < .5) { x.strokeStyle = "#070302"; x.lineWidth = 2; x.beginPath(); for (let j = 0; j < 4; j++) { x.moveTo(cx + w * .4 + j * 5, 120); x.lineTo(cx + w * .4 + j * 7 + 4, 120 - 20 - r() * 22); } x.stroke(); } } });
  }
  /** les lutins (dessinés une fois) */
  function voyageurLutins(J) {
    if (J.lut.v) return J.lut.v;
    const f = []; for (let k = 0; k < 8; k++) f.push(toile(40, 56, J.k, x => { x.translate(20, 52); const p = k / 8 * 6.283, a = Math.round(4 * Math.sin(p)), b = Math.round(3 * Math.cos(p));
      x.strokeStyle = "#2A1A10"; x.lineWidth = 3.4; x.lineCap = "round"; x.beginPath(); x.moveTo(-2, -12); x.lineTo(-2 + a, -1); x.moveTo(3, -12); x.lineTo(3 - a, -1); x.stroke();
      x.fillStyle = "#4E3A26"; x.beginPath(); x.moveTo(-10, -11 + (b > 0 ? 1 : 0)); x.quadraticCurveTo(-7, -30, -4, -38); x.lineTo(6, -38); x.quadraticCurveTo(9, -28, 11, -11); x.closePath(); x.fill();   // la cape
      x.strokeStyle = "rgba(0,0,0,.35)"; x.lineWidth = 1; x.beginPath(); x.moveTo(0, -36); x.lineTo(-3, -13); x.moveTo(5, -36); x.lineTo(7, -13); x.stroke();
      x.fillStyle = "#3A2A1A"; x.beginPath(); x.moveTo(-7, -36); x.quadraticCurveTo(1, -56, 9, -36); x.quadraticCurveTo(6, -31, 1, -31); x.quadraticCurveTo(-4, -31, -7, -36); x.fill();   // la capuche
      x.fillStyle = "#E4C29C"; x.beginPath(); x.arc(3, -37, 3.4, 0, 6.283); x.fill(); x.fillStyle = "#120804"; x.fillRect(3.6, -38, 1.2, 1.2);
      x.strokeStyle = "#6B4A2A"; x.lineWidth = 2; x.beginPath(); x.moveTo(10, -24); x.lineTo(13, -2); x.stroke(); }));   // le bâton
    return (J.lut.v = f);
  }
  function gardeLutin(J, s) {
    const cle = "g" + s; if (J.lut[cle]) return J.lut[cle];
    return (J.lut[cle] = toile(44, 64, J.k, x => { x.translate(22, 62); x.scale(s, 1);
      x.fillStyle = "#0B0605"; x.beginPath(); x.moveTo(-10, 0); x.lineTo(-8, -30); x.lineTo(8, -30); x.lineTo(10, 0); x.fill(); x.fillRect(-11, -36, 22, 8);
      x.beginPath(); x.moveTo(-8, -36); x.lineTo(0, -54); x.lineTo(8, -36); x.fill();   // le casque à pointe
      x.fillStyle = "#FF5A1A"; x.fillRect(1, -44, 5, 2);   // la fente du heaume
      x.strokeStyle = "#2A1A12"; x.lineWidth = 2; x.beginPath(); x.moveTo(-12, 2); x.lineTo(-12, -60); x.stroke(); x.fillStyle = "#6A6A70"; x.beginPath(); x.moveTo(-12, -64); x.lineTo(-9, -57); x.lineTo(-15, -57); x.fill(); }));
  }
  function spectreLutin(J) {
    if (J.lut.sp) return J.lut.sp;
    return (J.lut.sp = toile(48, 76, J.k, x => { x.translate(24, 72); const g = x.createLinearGradient(0, -70, 0, 0); g.addColorStop(0, "rgba(220,230,255,.95)"); g.addColorStop(1, "rgba(160,180,230,0)");
      x.fillStyle = g; x.beginPath(); x.moveTo(-14, 0); x.quadraticCurveTo(-18, -40, -9, -58); x.quadraticCurveTo(0, -74, 9, -58); x.quadraticCurveTo(18, -40, 14, 0); x.quadraticCurveTo(7, -8, 0, -2); x.quadraticCurveTo(-7, -8, -14, 0); x.fill();
      x.fillStyle = "#0A0A18"; x.beginPath(); x.ellipse(0, -52, 7, 8, 0, 0, 6.283); x.fill();
      x.fillStyle = "#9FE0FF"; x.fillRect(-4, -54, 2.4, 2.4); x.fillRect(2, -54, 2.4, 2.4); }));
  }
  function fioleLutin(J) {
    if (J.lut.fi) return J.lut.fi;
    return (J.lut.fi = toile(40, 40, J.k, x => { x.translate(20, 22); const h = x.createRadialGradient(0, 0, 2, 0, 0, 19); h.addColorStop(0, "rgba(220,240,255,.9)"); h.addColorStop(1, "rgba(140,200,255,0)"); x.fillStyle = h; x.beginPath(); x.arc(0, 0, 19, 0, 6.283); x.fill();
      x.fillStyle = "#EAF6FF"; x.strokeStyle = "#7FB8E6"; x.lineWidth = 1; x.beginPath(); x.arc(0, 3, 5.5, 0, 6.283); x.fill(); x.stroke(); x.fillRect(-1.8, -6, 3.6, 5); x.fillStyle = "#8A6A3A"; x.fillRect(-2.2, -8, 4.4, 2.4); }));
  }
  /** le sol de chaque tronçon (sa couleur, ses décors : ruines, tentes, roseaux, la rivière de lave sous le pont) */
  const SOL = { plaine: ["#2A1712", "#3A2218"], gardes: ["#2B1810", "#3E2416"], pont: ["#1A0A06", "#2A120A"], marais: ["#14181A", "#1F2A26"], deux: ["#271611", "#382015"], tempete: ["#2A1D17", "#3A2A22"] };
  const DECORS = {};
  function decors(i) {
    if (DECORS[i]) return DECORS[i];
    const S = M.segment(i), r = alea2(9001 + i * 131), l = [];
    const kinds = { plaine: ["roc", "ruine", "os", "roc"], gardes: ["tente", "pieu", "feu", "tente"], pont: [], marais: ["roseau", "roseau", "arbre", "flaque"], deux: ["roc", "roc", "arbre", "ruine"], tempete: ["roc", "os", "arbre", "roc"] }[S.type];
    if (kinds.length) for (let x = S.x0 + 4; x < S.x1 - 4; x += 9 + r() * 16) l.push({ x, k: kinds[Math.floor(r() * kinds.length)], y: r(), s: .7 + r() * .6 });
    return (DECORS[i] = l);
  }
  let LUEUR = null;   // la lueur d'un feu de camp (dessinée une fois)
  function decor(x, d, sx, tt) {
    const y = GY + 1 + d.y * 9, s = d.s;
    if (d.k === "roc") { x.fillStyle = "#120806"; x.beginPath(); x.moveTo(sx - 10 * s, y); x.lineTo(sx - 6 * s, y - 9 * s); x.lineTo(sx + 4 * s, y - 12 * s); x.lineTo(sx + 11 * s, y); x.fill(); }
    else if (d.k === "ruine") { x.fillStyle = "#1A0D08"; x.fillRect(sx - 4 * s, y - 34 * s, 8 * s, 34 * s); x.fillRect(sx - 7 * s, y - 37 * s, 14 * s, 4 * s); x.fillStyle = "rgba(255,140,60,.12)"; x.fillRect(sx - 4 * s, y - 34 * s, 2 * s, 34 * s); }
    else if (d.k === "os") { x.strokeStyle = "#8C7A66"; x.lineWidth = 1.6; x.beginPath(); x.moveTo(sx - 7 * s, y - 2); x.lineTo(sx + 7 * s, y - 4); x.stroke(); }
    else if (d.k === "tente") { x.fillStyle = "#2E1B12"; x.beginPath(); x.moveTo(sx - 16 * s, y); x.lineTo(sx, y - 24 * s); x.lineTo(sx + 16 * s, y); x.fill(); x.fillStyle = "#0E0604"; x.beginPath(); x.moveTo(sx - 3 * s, y); x.lineTo(sx, y - 12 * s); x.lineTo(sx + 3 * s, y); x.fill(); }
    else if (d.k === "pieu") { x.fillStyle = "#1E0F08"; x.beginPath(); x.moveTo(sx - 2, y); x.lineTo(sx, y - 26 * s); x.lineTo(sx + 2, y); x.fill(); }
    else if (d.k === "feu") { const f = .75 + .25 * Math.sin(tt * 11 + sx), f2 = .75 + .25 * Math.sin(tt * 14 + sx * 3);
      if (!LUEUR) LUEUR = toile(44, 44, 2, h => { const r = h.createRadialGradient(22, 22, 1, 22, 22, 22); r.addColorStop(0, "rgba(255,160,70,.35)"); r.addColorStop(1, "rgba(255,120,40,0)"); h.fillStyle = r; h.fillRect(0, 0, 44, 44); });
      x.globalAlpha = f; x.drawImage(LUEUR, sx - 22 * s, y - 27 * s, 44 * s, 44 * s); x.globalAlpha = 1;
      x.fillStyle = "#E2541A"; x.beginPath(); x.moveTo(sx - 6 * s, y); x.quadraticCurveTo(sx - 4 * s, y - 13 * f * s, sx - 1, y - 18 * f * s); x.quadraticCurveTo(sx + 2, y - 9 * s, sx + 6 * s, y); x.fill();
      x.fillStyle = "#FFC266"; x.beginPath(); x.moveTo(sx - 3 * s, y); x.quadraticCurveTo(sx, y - 11 * f2 * s, sx + 2, y - 12 * f2 * s); x.quadraticCurveTo(sx + 2, y - 5 * s, sx + 3 * s, y); x.fill();
      x.strokeStyle = "#1A0A04"; x.lineWidth = 2; x.beginPath(); x.moveTo(sx - 8 * s, y + 1); x.lineTo(sx + 8 * s, y - 1); x.moveTo(sx - 7 * s, y - 1); x.lineTo(sx + 7 * s, y + 1); x.stroke(); }
    else if (d.k === "roseau") { x.strokeStyle = "#2E3A2A"; x.lineWidth = 1.4; x.beginPath(); for (let k = -2; k <= 2; k++) { x.moveTo(sx + k * 2, y); x.lineTo(sx + k * 3 + Math.sin(tt * 1.3 + sx) * 2, y - (14 + Math.abs(k) * -2) * s); } x.stroke(); }
    else if (d.k === "arbre") { x.strokeStyle = "#140A06"; x.lineWidth = 3 * s; x.beginPath(); x.moveTo(sx, y); x.lineTo(sx + 2, y - 30 * s); x.lineTo(sx - 8 * s, y - 42 * s); x.moveTo(sx + 2, y - 30 * s); x.lineTo(sx + 12 * s, y - 40 * s); x.stroke(); }
    else if (d.k === "flaque") { x.fillStyle = "rgba(60,90,80,.45)"; x.beginPath(); x.ellipse(sx, y, 18 * s, 4 * s, 0, 0, 6.283); x.fill(); }
  }

  /* ---------- le son (WebAudio, discret ; coupé si indisponible ou si le son de l'appli est coupé) ---------- */
  function sonAnneau() {
    let ac = null; try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ac = new AC(); } catch (e) { return null; }
    let bruit = null; try { bruit = ac.createBuffer(1, ac.sampleRate * 1.2, ac.sampleRate); const d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch (e) { bruit = null; }
    const maitre = ac.createGain(); maitre.gain.value = .55; maitre.connect(ac.destination);
    const souffle = (t0, d, f, q, vol, f2) => { if (!bruit) return; try { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + t0; s.buffer = bruit; b.type = "bandpass"; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + d); b.Q.value = q;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(.15, d / 3)); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b); b.connect(g); g.connect(maitre); s.start(t); s.stop(t + d + .05); } catch (e) { /* muet */ } };
    const bip = (f1, f2, d, type, vol, t0) => { try { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + (t0 || 0); o.type = type || "sine"; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + d);
      g.gain.setValueAtTime(vol || .05, t); g.gain.exponentialRampToValueAtTime(.0001, t + d + .05); o.connect(g); g.connect(maitre); o.start(t); o.stop(t + d + .08); } catch (e) { /* muet */ } };
    // le vent de cendres, en fond (très bas)
    let vent = null; try { if (bruit) { vent = ac.createBufferSource(); vent.buffer = bruit; vent.loop = true; const b = ac.createBiquadFilter(), g = ac.createGain(); b.type = "lowpass"; b.frequency.value = 380; g.gain.value = .05; vent.connect(b); b.connect(g); g.connect(maitre); vent.start(); vent.g = g; } } catch (e) { vent = null; }
    return {
      oeil() { bip(70, 52, .9, "sawtooth", .03); souffle(0, .8, 300, 2, .05, 900); },
      garde() { bip(1250, 1180, .08, "triangle", .035); bip(1250, 1180, .08, "triangle", .03, .14); },
      met() { bip(660, 990, .25, "sine", .04); bip(1320, 1980, .3, "sine", .015, .05); }, ote() { bip(700, 420, .2, "sine", .03); },
      spectre() { souffle(0, .9, 2400, 6, .04, 1400); }, fiole() { bip(1568, 1570, .5, "sine", .035); bip(2093, 2095, .6, "sine", .02, .08); },
      touche() { bip(140, 50, .4, "sine", .22); souffle(0, .25, 500, 1, .12); }, seg() { bip(110, 98, 1.2, "triangle", .04); bip(165, 147, 1.2, "triangle", .025, .1); },
      tempete(on) { try { if (vent) vent.g.gain.setTargetAtTime(on ? .16 : .05, ac.currentTime, .6); } catch (e) { /* muet */ } },
      pause() { try { ac.suspend(); } catch (e) { } }, reprise() { try { ac.resume(); } catch (e) { } }, fin() { try { ac.close(); } catch (e) { } } };
  }

  /* ---------- le jeu à l'écran ---------- */
  let JEU = null;
  function ouvrirAnneau() {
    if (JEU) return;
    styleAnneau(); chargerFantomes();
    const o = document.createElement("div"); o.className = "an-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "L'Anneau invisible");
    o.innerHTML = '<canvas class="an-cv" aria-hidden="true"></canvas><div class="an-brume" aria-hidden="true"></div><canvas class="an-cv an-haut" aria-hidden="true"></canvas><div class="an-voile" aria-hidden="true"></div>' +
      '<div class="an-hud"><span class="an-m" aria-live="polite">👣 0 m</span><span class="an-v" aria-label="Vies">❤️❤️❤️</span><button type="button" class="an-x" aria-label="Fermer">✕</button></div>' +
      '<div class="an-ombre" aria-hidden="true"><small>🌑 ombre</small><span><i></i></span></div>' +
      '<div class="an-msg" aria-live="polite"></div><div class="an-intro"></div><div class="an-aide" aria-hidden="true">💍 Garde le doigt posé pour porter l\'Anneau</div><div class="an-tourne" role="status">📱 Tourne ton téléphone en hauteur</div>';
    document.body.appendChild(o); document.body.classList.add("an-ouvert");
    const cv = o.querySelector(".an-cv:not(.an-haut)"), g = cv.getContext("2d", { alpha: false }), haut = o.querySelector(".an-haut");
    // (08/12) UNE seule toile visible : le ciel, les collines, le sol et le premier plan sont dessinés une fois dans des toiles hors écran et recopiés à chaque image.
    // Avant, chacun avait sa toile à l'écran que le navigateur faisait glisser : mais il renvoyait les 6 toiles au compositeur à CHAQUE image (≈ 6 ms au ralenti ×4) ;
    // la toile du dessus (annonces dans la tempête) n'est affichée que dans la tempête.
    const J = JEU = { o, cv, g, dessus: haut, gh: haut.getContext("2d"), E: null, raf: 0, dernier: 0, acc: 0, W: 1, H: 1, dpr: 1, s: 1, ox: 0, oy: 0, k: 1, vw: LW, decal: 0, etat: "intro", pause: false, msgT: 0, flash: 0, doigt: false, bascules: [], v: false,
      qual: 1, qn: 0, qs: 0, son: window.AN_SON_OFF || lire("versus.son") === "0" ? null : sonAnneau(), amis: [], moisDepart: MOIS_K, palier: PALIER(), lut: {}, couches: {}, vus: {}, parts: [], ombreK: -1, cendres: null };
    try { J.reduit = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("reduit"); } catch (e) { J.reduit = false; }
    const taille = () => { const r = o.getBoundingClientRect(); J.dpr0 = Math.min(1.5, window.devicePixelRatio || 1); J.W = r.width; J.H = r.height; definition(); J.hautSale = true; J.brumeK = "";
      J.s = Math.min(J.W / LW, J.H / 560); J.vw = J.W / J.s; J.decal = (J.vw - LW) / 2; J.ox = 0; J.oy = 0;
      LH = J.H / J.s; GY = Math.round(clamp(LH * .64, 400, LH - 130)); J.cendres = null;
      const k = J.s * J.dpr0; if (Math.abs(k - J.k) > .01 || J.couches.vw !== J.vw || J.couches.lh !== LH) { J.k = k; J.lut = {}; J.couches = { vw: J.vw, lh: LH }; } };
    /** la définition de la toile du jeu seulement (quand l'image peine) : rien d'autre n'est redessiné */
    const definition = () => { J.dpr = J.dpr0 * J.qual; cv.width = haut.width = Math.round(J.W * J.dpr); cv.height = haut.height = Math.round(J.H * J.dpr); J.hautSale = true; };
    J.definition = definition;
    taille(); J.taille = taille; addEventListener("resize", taille);
    J.bas = e => { if (e.target.closest("button, .an-intro, .an-msg.fin")) return; if (J.etat !== "jeu") return; e.preventDefault(); J.doigt = true; try { o.setPointerCapture(e.pointerId); } catch (x) { /* */ } };
    J.haut = () => { J.doigt = false; };
    o.addEventListener("pointerdown", J.bas); addEventListener("pointerup", J.haut); addEventListener("pointercancel", J.haut);
    o.addEventListener("contextmenu", e => e.preventDefault());
    J.clavier = e => { if (e.key === "Escape" && e.type === "keydown") { fermerAnneau(); return; } if (e.code === "Space" && J.etat === "jeu") { e.preventDefault(); J.doigt = e.type === "keydown"; } };
    document.addEventListener("keydown", J.clavier); document.addEventListener("keyup", J.clavier);
    // au retour dans l'appli, la marche RESTE en pause (scène cachée) : elle ne repart qu'au bouton « Reprendre », après « 3, 2, 1 » (le temps de reposer le doigt)
    J.visib = () => { if (document.visibilityState === "hidden") { if (J.etat === "jeu") pauseAn(J); else J.doigt = false; if (J.son) J.son.pause(); } else if (J.son) J.son.reprise(); }; document.addEventListener("visibilitychange", J.visib);
    o.querySelector(".an-x").addEventListener("click", () => fermerAnneau());
    intro();
    J.raf = requestAnimationFrame(boucle);
  }
  function intro() {
    const J = JEU, C = (window.MJ && MJ.courant && MJ.courant.type === "anneau" && MJ.courant) || window.__ANNEAU_C || null, K = (C && C.contenu) || {};
    const rec = +lire(CLE_RECORD) || 0, el = J.o.querySelector(".an-intro");
    el.innerHTML = '<div class="an-carte"><b class="an-titre">' + esc2((K.ico || "💍") + " " + (K.titre || "")) + "</b>" + (K.accroche ? "<p>" + esc2(K.accroche) + "</p>" : "") +
      '<p class="an-geste">👆 Garde le doigt posé : tu passes l\'Anneau et tu deviens invisible. Lâche : tu l\'enlèves.</p>' +
      '<p class="an-base ordi-clavier">⌨️ Au clavier : <kbd>Espace</kbd> maintenue = tu portes l\'Anneau</p>' +   // ⌨️ (10/12/2026) seulement en version ordinateur
      '<p class="an-base">🚶 Ton voyageur avance tout seul. 👁️ Le faisceau de l\'Œil et 🏮 les gardes à lanterne te font perdre une ❤️ s\'ils te voient (le « ! » prévient avant qu\'un garde se retourne).</p>' +
      '<p class="an-base">🌑 Tant que tu portes l\'Anneau, l\'ombre monte : jauge pleine, −1 ❤️. ✨ Les fioles de lumière la font baisser.</p>' +
      '<p class="an-base">🌫️ Dans le marais, la brume qui frissonne cache un spectre : il ne voit QUE ceux qui portent l\'Anneau. 3 ❤️, et ça devient de plus en plus dur.</p>' +
      (K.regle && K.regle.length ? '<details class="an-plus regle-plus"><summary>📖 Toute la règle</summary><ul>' + K.regle.map(l => "<li>" + esc2(l) + "</li>").join("") + "</ul></details>" : "") +
      '<div class="avj-fant mj-fant" hidden></div>' +
      "<small>" + (rec ? "🏆 Ta plus longue marche du mois : " + rec + " m" : "Première marche du mois") + (window.__ANNEAU_SANS_ENVOI ? " · aperçu : rien n'est envoyé" : "") + "</small>" +
      '<button type="button" class="an-go">💍 Partir</button></div>';
    el.classList.add("on"); J.etat = "intro"; majChoixFant();
    if (window.incAccueil) incAccueil(el.querySelector(".an-carte") || el, 202704);   // 🌀 la 4e semaine : une faille s'est ouverte (js/42-incursions.js)
    el.querySelector(".an-go").addEventListener("click", () => { el.classList.remove("on"); demarrer(); });
  }
  function demarrer() {
    const J = JEU; J.palier = PALIER(); J.couches = { vw: J.vw, lh: LH }; J.E = M.nouvelle(); J.bascules = []; J.v = false; J.doigt = false; J.etat = "jeu"; J.acc = 0; J.dernier = 0; J.gR = J.gJ = 0; J.compte = 0; J.pause = false; J.o.classList.remove("en-pause"); J.vus = {}; J.saute = false;
    J.moisDepart = moisCourant(); J.amis = amisFantomes(); J.envoye = false; J.aideT = 4; HUD_K = ""; maj(); evenements(J, ["seg", 0]);
    J.o.querySelector(".an-aide").classList.add("on");
    // le jeton de départ : le serveur note SON heure maintenant (une marche sans départ noté, ou envoyée trop vite, ne compte pas)
    if (!window.__ANNEAU_SANS_ENVOI) { const E = J.E;
      E.depart = (async () => { try { const r = typeof posterAdmin === "function" ? await posterAdmin({ action: "anneau", op: "debut" }, 15000) : null; return r && r.ok ? String(r.depart || "") || true : false; } catch (e) { return false; } })();
      E.depart.then(ok => { if (!ok && JEU === J && J.E === E && J.etat === "jeu") message("⚠️ Le départ n'a pas pu être noté (pas de réseau ?) : cette marche se joue, mais elle ne comptera pas.", 4); }); }
  }
  function moisCourant() { const d = new Date(); return d.getFullYear() * 100 + d.getMonth() + 1; }
  function fermerAnneau() {
    const J = JEU; if (!J) { window.__ANNEAU_SANS_ENVOI = false; return; }
    if (J.etat === "jeu" && J.E && J.E.n > 0 && !J.E.fini && !J.envoye) {   // marche arrêtée en cours : elle compte telle quelle
      const E = J.E, m = Math.floor(E.x), ancien = +lire(CLE_RECORD) || 0; E.fini = true; E.arret = true; if (!J.saute && (m > ancien || lire(CLE_RECORD) === null)) ecrire(CLE_RECORD, String(Math.max(m, ancien)));
      try { if (typeof toast === "function") toast("🏁 Marche arrêtée : tes " + m + " m comptent"); } catch (e) { /* hors appli */ }
      envoyer(E); }
    window.__ANNEAU_SANS_ENVOI = false; cancelAnimationFrame(J.raf);
    removeEventListener("resize", J.taille); removeEventListener("pointerup", J.haut); removeEventListener("pointercancel", J.haut);
    document.removeEventListener("keydown", J.clavier); document.removeEventListener("keyup", J.clavier); document.removeEventListener("visibilitychange", J.visib);
    if (J.son) J.son.fin(); J.o.remove(); document.body.classList.remove("an-ouvert"); JEU = null;
  }
  /** niveau : 2 = la bulle d'une nouveauté (les petites bulles ne la cachent pas tant qu'elle dure), 1 = importante (une vie perdue) */
  function message(html, duree, fin, niveau) { const J = JEU; if (!J) return; if (html && !fin && !niveau && (duree || 1.4) < 90 && J.msgN === 2 && J.msgT > 0) return; J.msgN = niveau || 0; const m = J.o.querySelector(".an-msg"); m.className = "an-msg" + (html ? " on" : "") + (fin ? " fin" : ""); m.innerHTML = "<span>" + html + "</span>"; J.msgT = duree || 1.4; }
  function vibrer(p) { try { if (window.SONS && SONS.vibrer) SONS.vibrer(p); else if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* sans vibreur */ } }
  const DIT_TOUCHE = { oeil: "👁️ L'Œil t'a vu", garde: "🏮 Un garde t'a vu", spectre: "👻 Un spectre t'a saisi : il voit ceux qui portent l'Anneau", ombre: "🌑 L'ombre t'a rattrapé : l'Anneau tombe. Lève le doigt et repose-le pour le remettre" };
  function evenements(J, ev) {
    for (let i = 0; i < ev.length; i += 2) { const k = ev[i], a = ev[i + 1];
      if (k === "seg") { const S = M.segment(a), N = nomSeg(S), nv = a > M.I_CALME ? M.NOUV.find(n => n.k === S.k && n.type === S.type) : null; if (J.son) { J.son.seg(); J.son.tempete(S.tempete); }
        if (nv) message('<i class="an-nouv">' + esc2(N[0]) + " · " + (S.k + 1) + "e passage</i><b>" + esc2(nv.txt) + "</b><small>" + esc2(nv.sous) + "</small>", 3.8, false, 2); else message("<b>" + esc2(N[0]) + (S.k ? " · " + (S.k + 1) + "e passage, plus dur" : "") + "</b><small>" + esc2(N[1]) + "</small>", a === 0 ? 3.4 : 2.6); }
      else if (k === "met") { if (J.son) J.son.met(); vibrer(8); }
      else if (k === "ote") { if (J.son) J.son.ote(); }
      else if (k === "fiole") { if (J.son) J.son.fiole(); bouffee(J, PX, GY - 26, "#DDF1FF", 12); message("✨ Fiole de lumière : l'ombre recule", 1.1); }
      else if (k === "touche") { if (J.son) J.son.touche(); vibrer([50, 40, 80]); if (!J.reduit) J.flash = 1; message(esc2(DIT_TOUCHE[a] || "Repéré") + " · −1 ❤️", a === "ombre" ? 2.6 : 1.8, false, 1); if (a === "ombre") { J.aideT = 2.5; J.o.querySelector(".an-aide").classList.add("on"); } }
    }
  }
  function bouffee(J, x, y, c, n) { if (J.reduit) n = Math.min(n, 4); for (let i = 0; i < n; i++) { if (J.parts.length > 60) J.parts.shift(); J.parts.push({ x, y, vx: (Math.random() * 2 - 1) * 80, vy: -Math.random() * 110, v: 1, c }); } }
  const PAS_IMG = Math.ceil(IMG_MAX / M.DT) + 2;
  function boucle(now) {
    const J = JEU; if (!J) return; const t0 = performance.now();
    if (!J.dernier) J.grace = 6; else if (J.grace > 0) J.grace--;   // 6 images de grâce après un départ ou une reprise (la 1re image prépare les dessins)
    const brut = J.dernier ? (now - J.dernier) / 1000 : 1 / 60, dt = Math.min(IMG_MAX, brut); J.dernier = now;
    if (J.msgT > 0 && J.msgT < 90 && (J.msgT -= dt) <= 0) J.o.querySelector(".an-msg").classList.remove("on");
    if (J.compte > 0) { const c0 = Math.ceil(J.compte); J.compte -= Math.min(dt, .1);   // « 3, 2, 1 » à la reprise : la marche est encore arrêtée, le doigt peut se reposer
      if (J.compte <= 0) { J.compte = 0; J.pause = false; J.acc = 0; J.gR = J.gJ = 0; message("", 0); } else if (Math.ceil(J.compte) !== c0) message('<span class="an-compte">' + Math.ceil(J.compte) + "</span>", 999); }
    if (J.aideT > 0 && (J.aideT -= dt) <= 0) J.o.querySelector(".an-aide").classList.remove("on");
    const couche_ = J.tourne || (J.tourne = (() => { try { return matchMedia("(orientation: landscape) and (pointer: coarse) and (max-height: 560px)"); } catch (e) { return { matches: false }; } })());
    if (J.etat === "jeu" && !J.pause && !couche_.matches && brut > IMG_MAX && !(J.grace > 0)) pauseAn(J);   // l'appareil a figé plus de 0,25 s : pause, scène cachée (jamais de marche au ralenti)
    else if (J.etat === "jeu" && !J.pause && !couche_.matches) {
      J.acc += dt; let n = 0; const E = J.E;
      // le temps n'est jamais jeté : jusqu'à 0,25 s de pas fixes rattrapés par image, chacun avec le doigt du moment (le serveur rejoue les mêmes pas)
      while (J.acc >= M.DT && n < PAS_IMG) {
        const v = J.auto ? J.auto(E) : J.doigt; if (v !== J.v) { J.v = v; J.bascules.push(E.n); }
        E.ev.length = 0; M.pas(E, J.v); if (E.ev.length) evenements(J, E.ev); annonces(J);
        J.acc -= M.DT; n++; if (E.fini) { finir(); break; } }
      if (J.etat === "jeu" && tropLent(J, brut, n * M.DT)) pauseAn(J, LENT_MSG);
      maj();
      J.qn++; J.qs += dt; if (J.qn >= 60) { if (J.qs / J.qn > 1 / 40 && J.qual > .56) { J.qual = Math.max(.55, J.qual - .15); J.definition(); } J.qn = 0; J.qs = 0; }
    }
    for (const p of J.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 120 * dt; p.v -= dt * 1.4; } if (J.parts.length && J.parts[0].v <= 0) J.parts = J.parts.filter(p => p.v > 0);
    if (J.flash > 0) J.flash -= dt * 2.5;
    try { dessiner(J, now / 1000); } catch (e) { if (!J.erreur) { J.erreur = 1; try { console.error(e); } catch (x) { /* */ } } }   // une image ratée ne bloque jamais le jeu
    const c = performance.now() - t0; J.cout = J.cout ? J.cout * .95 + c * .05 : c;
    J.raf = requestAnimationFrame(boucle);
  }
  /** la garde : si le jeu avance de moins de 85 % du temps réel pendant 3 s, l'appareil est trop lent (la marche passerait au ralenti) : pause */
  function tropLent(J, reel, jeu) { J.gR = (J.gR || 0) + reel; J.gJ = (J.gJ || 0) + jeu; if (J.gR < 3) return false; const lent = J.gJ < .85 * J.gR; J.gR = J.gJ = 0; return lent; }
  /** la pause : scène cachée (rien à étudier), reprise au bouton puis « 3, 2, 1 » */
  function pauseAn(J, pourquoi) {
    J.pause = true; J.doigt = false; J.compte = 0; J.o.classList.add("en-pause");
    message("⏸ " + (pourquoi || "En pause") + '<small><button type="button" class="an-rep">▶ Reprendre</button></small>', 999, true);
    const b = J.o.querySelector(".an-rep"); if (b) b.addEventListener("click", () => { J.o.classList.remove("en-pause"); J.compte = 3; J.dernier = 0; message('<span class="an-compte">3</span><small>👆 Repose le doigt si tu portes l\'Anneau</small>', 999); });
  }
  /** les sons d'annonce : l'Œil qui s'ouvre, le « ! » d'un garde, la brume d'un spectre qu'on approche (une fois chacun) */
  function annonces(J) {
    if (!J.son) return; const E = J.E, S = M.segment(E.seg), t = E.n - E.n0;
    for (const f of S.F) { if (f.o > t) break; if (f.o === t) { J.son.oeil(); break; } }
    for (let k = 0; k < S.G.length; k++) { const g = S.G[k]; if (Math.abs(g.x - E.x) > 34) continue; if (g.tours.indexOf(t + g.lg) >= 0) J.son.garde(); }
    for (let k = 0; k < S.P.length; k++) { const p = S.P[k], cle = S.i + "p" + k; if (!J.vus[cle] && p.x - E.x < 22 && p.x > E.x) { J.vus[cle] = 1; J.son.spectre(); } }
  }
  let HUD_K = "";
  function maj() {
    const J = JEU, E = J.E; if (!E) return;
    const m = Math.floor(E.x), k = m + "|" + E.vies; if (k !== HUD_K) { HUD_K = k;
      // (08/12) on change le texte en place (un nœud texte gardé) : pas de nœud remplacé, donc pas de réveil des observateurs de la page plusieurs fois par seconde
      const txt = s => { const e = J.o.querySelector(s); let n = e.firstChild; if (!n || n.nodeType !== 3 || n.nextSibling) { e.textContent = ""; n = e.appendChild(document.createTextNode("")); } return n; };
      const tm = J.tM || (J.tM = txt(".an-m")), tv = J.tV || (J.tV = txt(".an-v")), vm = "👣 " + m + " m", vv = "❤️".repeat(Math.max(0, E.vies)) + "🖤".repeat(Math.max(0, M.VIES - Math.max(0, E.vies)));
      if (tm.data !== vm) tm.data = vm; if (tv.data !== vv) tv.data = vv; }
    const ok = Math.round(E.ombre * 100); if (ok !== J.ombreK) { J.ombreK = ok; const b = J.o.querySelector(".an-ombre"); b.querySelector("i").style.width = ok + "%"; b.classList.toggle("haut", E.ombre > .72); }
    J.o.classList.toggle("porte", E.anneau);
  }
  function finir() {
    const J = JEU, E = J.E; J.etat = "fin"; J.doigt = false; J.o.classList.remove("porte");
    const m = Math.floor(E.x), ancien = +lire(CLE_RECORD) || 0, record = !J.saute && (m > ancien || lire(CLE_RECORD) === null); if (record) ecrire(CLE_RECORD, String(Math.max(m, ancien)));
    const passe = autresSrc().filter(a => +a.m < m).map(a => a.nom), apercu = !!window.__ANNEAU_SANS_ENVOI, S = M.segment(E.seg), dern = E.perdu[E.perdu.length - 1];
    if (apercu && !J.saute && m > 0 && (!MON_APERCU || m > MON_APERCU.m)) { const R = M.rejouer(J.bascules.slice(), E.n); if (R) MON_APERCU = { m: R.m, f: R.fantome }; }   // aperçu : « mon record » le temps de l'aperçu (jamais gardé)
    message('<span class="an-k">' + (E.vies <= 0 ? "🖤 Plus de vies" : "🏁 Marche arrêtée") + '</span><b class="an-n">👣 ' + m + " m</b><span>" + esc2(nomSeg(S)[0]) + (S.k ? " · " + (S.k + 1) + "e passage" : "") + "</span>" +
      "<span>" + (record && m > ancien ? (ancien ? "🏆 Nouveau record ! (avant : " + ancien + " m)" : "🏁 Ta première marche") : "Ta plus longue marche du mois : " + ancien + " m") + "</span>" +
      "<small>" + (dern ? esc2(DIT_TOUCHE[dern[0]] || "") : "") + " · ✨ " + E.pris + " fiole" + (E.pris > 1 ? "s" : "") + (passe.length ? " · tu passes devant " + passe.map(esc2).join(", ") : "") + "</small>" +
      (apercu || J.test || J.saute || typeof htmlProchainMJ !== "function" ? "" : htmlProchainMJ("anneau", m, ancien)) +   // 🎯 prochain palier (Théo, 12/12/2026 ; js/9-minijeux.js)
      '<small class="an-env">' + (apercu ? "Aperçu : cette marche n'est envoyée nulle part." : "⏳ Envoi de ta marche…") + "</small>" +
      '<span class="an-bts"><button type="button" class="an-rejouer">↻ Repartir</button><button type="button" class="an-fermer">Fermer</button></span>' +
      (typeof sigLien === "function" && !apercu ? sigLien("grand · anneau", "💍 L'Anneau invisible (grand jeu)") : ""), 999, true);   // 🐞 10/12 (Théo) : « Un souci ? », discret, sous le résultat (js/signaler.js), jamais en aperçu admin
    J.o.querySelector(".an-rejouer").addEventListener("click", () => { message("", 0); demarrer(); });
    J.o.querySelector(".an-fermer").addEventListener("click", () => fermerAnneau());
    envoyer(E);
  }
  async function envoyer(E) {
    const J = JEU; if (J) J.envoye = true;
    if (window.__ANNEAU_SANS_ENVOI || !E.n || (J && J.saute)) return;   // aperçu admin : la marche ne part jamais au serveur
    const bascules = J ? J.bascules.slice() : [], mois = (J && J.moisDepart) || MOIS_K;
    const el = () => document.querySelector(".an-msg.fin .an-env");
    const depart = E.depart ? await E.depart : false;
    if (!depart) { const e0 = el(); if (e0) e0.textContent = "⚠️ Le départ de cette marche n'a pas été noté (pas de réseau) : elle ne compte pas. Repars avec du réseau."; return; }
    let r = null;
    try { r = typeof posterAdmin === "function" ? await posterAdmin({ action: "anneau", op: "partie", depart: typeof depart === "string" ? depart : "", m: Math.floor(E.x), mois, actions: M.coder(bascules), fin: E.n, app: typeof appareilJeu === "function" ? appareilJeu() : "" }, 20000) : null; } catch (e) { r = null; }
    const e = el();
    if (r && r.ok) { if (r.record) chargerFantomes(true);   // 👻 mon nouveau record devient mon fantôme
      if (e) e.textContent = "✅ " + (r.message || "Marche enregistrée.") + (typeof r.total === "number" && Array.isArray(r.paliers) ? " · ensemble : " + nb(r.total) + " / " + nb(r.paliers[r.paliers.length - 1]) + " m" : "") + (r.manque ? " · " + r.manque : "") + (r.mesEssais > 0 ? " · ✋ " + (typeof texteEssais === "function" ? texteEssais(r.mesEssais) : r.mesEssais + " essais") + " ce mois-ci" : "");
      FANT_T = 0; try { if (typeof chargerMJ === "function") chargerMJ(true); } catch (x) { /* plus tard */ } }
    else if (e) e.textContent = "⚠️ " + (r && r.erreur === "reseau" ? "Pas de réseau : cette marche n'est pas partie. Repars quand le réseau revient." : (r && r.message) || "Le serveur n'a pas reçu cette marche : repars.");
  }

  /* ---------- le dessin d'une image ---------- */
  const sx = (J, x) => PX + J.decal + (x - J.cam) * PPM;
  function couche(J, cle, f) { let c = J.couches[cle]; if (!c) { c = J.couches[cle] = f(); } return c; }
  function dessiner(J, tt) {
    const g = J.g, dpr = J.dpr, E = J.E, vw = J.vw;
    { const fw = Math.round(J.W * J.dpr0), fh = Math.round(J.H * J.dpr0), cle = J.palier + "|" + fw + "|" + fh + "|" + J.k;
    if (J.fondK !== cle) { J.fondK = cle; const fd = J.fond || (J.fond = document.createElement("canvas")); fd.width = fw; fd.height = fh; const x = fd.getContext("2d"); const dpr = J.dpr0; x.setTransform(dpr, 0, 0, dpr, 0, 0); x.fillStyle = "#0E0705"; x.fillRect(0, 0, J.W, J.H); x.setTransform(dpr * J.s, 0, 0, dpr * J.s, 0, 0); x.drawImage(couche(J, "ciel" + J.palier, () => ciel(J)), 0, 0, vw, LH); } }
    const cam = J.cam = E ? E.x : tt * 6, S = E ? M.segment(E.seg) : M.segment(0), t = E ? E.n - E.n0 : -1;
    // le ciel (toile hors écran, une fois par taille d'écran) recopié jusqu'au sol (la bande du sol, opaque, couvre le reste) : il remplace aussi l'effacement de l'image d'avant
    { const yc = Math.min(J.cv.height, Math.ceil(GY * J.s * dpr)), q = dpr / J.dpr0; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(J.fond, 0, 0, J.fond.width, Math.min(J.fond.height, yc / q), 0, 0, J.cv.width, yc); }
    { const I = window.incursionDe && incursionDe(202704); if (I) { I.dessiner(g, J, GY, tt); g.setTransform(1, 0, 0, 1, 0, 0); } }   // 🌀 la 4e semaine : le décor de l'incursion (js/incursions/, décor seulement)
    // les collines (parallaxe) et le sol immobile : des bandes hors écran, recopiées à la bonne place
    defilants(J, cam);
    const xg = cam - (PX + J.decal) / PPM, xd = cam + (vw - PX - J.decal) / PPM;
    bandeSol(J, cam, xg, xd);
    g.setTransform(dpr * J.s, 0, 0, dpr * J.s, 0, dpr * J.oy);
    // l'Œil : il s'allume quand un faisceau passe ; sa pupille suit le faisceau
    let actifs = []; if (E) for (const f of S.F) { if (f.o > t) break; const p = M.solF(f, t); if (p !== null) actifs.push(p); }
    oeil(g, J, actifs, tt);
    const vu = J.vu = { faisceaux: actifs.length, alertes: 0, brumes: 0, spectres: 0, fantomes: 0, drapeaux: 0, fioles: 0, gardes: 0 };   // ce qui est dessiné (lu par les tests)
    // ce qui bouge sur le sol, tronçon par tronçon (les reflets de la lave sous le pont, les feux, les roseaux)
    for (let i = Math.max(-1, Math.floor(xg / M.SEG_L)); i * M.SEG_L < xd; i++) sol(g, J, i, xg, xd, cam, tt);   // (avant 0 m : le sol de la plaine)
    if (!E) { voyageur(g, J, PX + J.decal, tt, false); premierPlanImg(J, cam); return; }
    // les faisceaux (derrière le voyageur)
    for (const p of actifs) faisceau(g, J, p + J.decal, S, tt);
    // les drapeaux des records des amis, leurs silhouettes pâles
    for (const a of J.amis) { const fx = sx(J, a.m); if (fx > -20 && fx < vw + 20) { drapeau(g, fx, a); vu.drapeaux++; } const p = posFantome(a, E.n); if (p !== null) { const x = sx(J, p); if (x > -20 && x < vw + 20) { vu.fantomes++; g.globalAlpha = .34; voyageur(g, J, x, tt + a.m, false, a.hex); g.globalAlpha = 1; } } }
    // le tronçon courant et le suivant : fioles, spectres (brume, et les spectres eux-mêmes avec l'Anneau), gardes
    for (const s of E.seg > 0 ? [M.segment(E.seg - 1), S, M.segment(E.seg + 1)] : [S, M.segment(E.seg + 1)]) objets(g, J, s, s === S ? t : (s.i < S.i ? 1e9 : -1), tt);
    voyageur(g, J, PX + J.decal, tt, E.anneau);
    for (const p of J.parts) { g.globalAlpha = clamp(p.v, 0, 1); g.fillStyle = p.c; g.beginPath(); g.arc(p.x + J.decal, p.y, 2.2, 0, 6.283); g.fill(); } g.globalAlpha = 1;
    // la tempête de cendres : on voit moins loin (les annonces restent visibles par-dessus)
    if (S.tempete) tempete(g, J, tt, S);
    J.o.classList.toggle("tempete", !!S.tempete);
    // le monde de l'ombre, quand on porte l'Anneau : un voile posé par-dessus (.an-ov.porte .an-voile)
    if (S.tempete || J.hautSale) { const h = J.gh; h.setTransform(1, 0, 0, 1, 0, 0); h.clearRect(0, 0, J.dessus.width, J.dessus.height); J.hautSale = false;
      if (S.tempete) { h.setTransform(J.dpr * J.s, 0, 0, J.dpr * J.s, 0, 0); annoncesPardessus(h, J, S, t, tt); J.hautSale = true; } }
    if (J.flash > 0) { g.fillStyle = "rgba(255,60,20," + (J.flash * .28).toFixed(3) + ")"; g.fillRect(0, 0, vw, LH); }
    premierPlanImg(J, cam);   // le premier plan, tout près, par-dessus le reste
  }
  /** recopie une toile hors écran (faite à l'échelle J.k) sur la toile du jeu, coin haut gauche en (xs, ys) de la scène :
   *  au pixel près (pas de flou de glissement) et seulement la partie visible */
  function recopier(J, c, xs, ys) {
    const g = J.g, q = J.dpr / J.dpr0, X = Math.round(xs * J.s * J.dpr), Y = Math.round(ys * J.s * J.dpr);
    const a = Math.max(0, -X / q), w = Math.min(c.width - a, (J.cv.width - Math.max(0, X)) / q);
    if (w > 0) g.drawImage(c, a, 0, w, c.height, Math.max(0, X), Y, w * q, c.height * q);
  }
  function premierPlanImg(J, cam) { J.g.setTransform(1, 0, 0, 1, 0, 0); recopier(J, J.ppC, -((cam * PPM * 1.6) % 900), LH - 120); }
  /** les collines (au loin) et le premier plan (tout près) : deux longues bandes dessinées une fois (hors écran), recopiées à chaque image
   *  (08/12 : une seule toile à l'écran ; des toiles que le navigateur fait glisser lui coûtaient plus cher, il les renvoyait toutes à chaque image) */
  function defilants(J, cam) {
    const cle = J.vw + "|" + LH + "|" + J.k + "|" + J.s;
    if (J.defK !== cle || !J.colC) { J.defK = cle;
      [["colC", collines(J), 720, 120], ["ppC", premierPlan(J), 900, 120]].forEach(([nom, tu, L, h]) => {
        const c = J[nom] || (J[nom] = document.createElement("canvas")), w = J.vw + L; c.width = Math.round(w * J.k); c.height = Math.round(h * J.k); const x = c.getContext("2d");
        for (let k = 0; k * L < w; k++) x.drawImage(tu, Math.round(k * L * J.k), 0, Math.round(L * J.k), c.height); }); }
    recopier(J, J.colC, -((cam * PPM * .25) % 720), GY - 112);
  }
  function oeil(g, J, actifs, tt) {
    const x = EYE_X + J.decal, y = EYE_Y, on = actifs.length > 0, pal = J.palier, pul = .5 + .5 * Math.sin(tt * (on ? 9 : 2));
    const halo = couche(J, "halo", () => toile(96, 96, J.k, h => { const r = h.createRadialGradient(48, 48, 2, 48, 48, 46); r.addColorStop(0, "rgba(255,150,60,.7)"); r.addColorStop(1, "rgba(255,80,20,0)"); h.fillStyle = r; h.fillRect(0, 0, 96, 96); }));
    g.globalAlpha = on ? 1 : .5; const hr = on ? 46 : 30; g.drawImage(halo, x - hr, y - hr, hr * 2, hr * 2); g.globalAlpha = 1;   // le halo de l'Œil (dessiné une fois)
    g.drawImage(couche(J, "oeil" + (on ? 1 : 0), () => toile(42, 24, J.k, h => { h.fillStyle = on ? "#FF7A22" : "#B8400E"; h.beginPath(); h.ellipse(21, 12, 19, on ? 10 : 8, 0, 0, 6.283); h.fill();
      h.fillStyle = "#FFD27A"; h.beginPath(); h.ellipse(21, 12, 12, 5, 0, 0, 6.283); h.fill(); })), x - 21, y - 12 - (on ? pul : 0), 42, 24 + (on ? 2 * pul : 0));   // le corps de l'Œil (dessiné une fois)
    const vise = on ? clamp((actifs[0] + J.decal - x) / 30, -7, 7) : Math.sin(tt * .7) * 4; g.fillStyle = "#1A0502"; g.beginPath(); g.ellipse(x + vise, y, 2.4, 7.5, 0, 0, 6.283); g.fill();
    if (pal >= 2) { g.strokeStyle = "rgba(20,8,4,.85)"; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - 14, y - 6); g.lineTo(x - 5, y + 1); g.lineTo(x - 9, y + 7); g.stroke(); }   // palier 2 : l'Œil se fêle
  }
  function faisceau(g, J, p, S, tt) {
    const w = (S.F[0] || {}).w || 60, dim = S.tempete ? .55 : 1;
    // le rayon : deux voiles de couleur unie (plus léger à dessiner qu'un dégradé sur un téléphone)
    g.fillStyle = "rgba(255,130,45," + (.16 * dim).toFixed(3) + ")"; g.beginPath(); g.moveTo(EYE_X + J.decal - 4, EYE_Y + 4); g.lineTo(EYE_X + J.decal + 4, EYE_Y + 4); g.lineTo(p + w / 2, GY + 8); g.lineTo(p - w / 2, GY + 8); g.closePath(); g.fill();
    g.fillStyle = "rgba(255,150,60," + (.2 * dim).toFixed(3) + ")"; g.beginPath(); g.moveTo(EYE_X + J.decal, EYE_Y + 6); g.lineTo(p + w / 4, GY + 8); g.lineTo(p - w / 4, GY + 8); g.closePath(); g.fill();
    g.fillStyle = "rgba(255,170,80," + (J.reduit ? .5 : .45 + .15 * Math.sin(tt * 20)).toFixed(2) + ")"; g.beginPath(); g.ellipse(p, GY + 8, w / 2, 7, 0, 0, 6.283); g.fill();
    // hors de l'écran : une flèche de feu au bord (il arrive)
    if (p < 0 || p > J.vw) { const bx = p < 0 ? 10 : J.vw - 10; g.fillStyle = "#FF7A22"; g.beginPath(); g.moveTo(bx + (p < 0 ? -6 : 6), GY - 30); g.lineTo(bx + (p < 0 ? 8 : -8), GY - 40); g.lineTo(bx + (p < 0 ? 8 : -8), GY - 20); g.fill(); }
  }
  const segSol = i => i < 0 ? { type: "plaine", x0: -M.SEG_L, x1: 0, pont: false } : M.segment(i);
  /** ce qui bouge sur le sol, redessiné à chaque image : les reflets de la lave, les feux, les roseaux */
  function sol(g, J, i, xg, xd, cam, tt) {
    const S = segSol(i), a = Math.max(xg, S.x0), b = Math.min(xd, S.x1), x1 = sx(J, a), x2 = sx(J, b) + 1;
    if (S.pont) { g.strokeStyle = "rgba(255,230,140,.55)"; g.lineWidth = 1.5; g.beginPath(); for (let k = 0; k < 6; k++) { const yy = GY + 26 + k * 24, o = ((tt * 30 + k * 47) % 80); for (let xx = x1 - 80 + o; xx < x2; xx += 80) { g.moveTo(Math.max(x1, xx), yy); g.lineTo(Math.min(x2, xx + 24), yy + 2); } } g.stroke(); return; }
    if (i >= 0) for (const d of decors(i)) { if (d.x < a - 4 || d.x > b + 4) continue; decor(g, d, sx(J, d.x), tt); }
  }
  /** le sol immobile (dégradé, cailloux, fissures ; la rivière de lave, le tablier et les piles du pont) : une bande d'environ 200 m (hors écran), redessinée
   *  seulement quand on approche de son bout (toutes les 10 s environ) ; recopiée à chaque image */
  function bandeSol(J, cam, xg, xd) {
    const c = J.solC || (J.solC = document.createElement("canvas")), cle = J.vw + "|" + LH + "|" + J.k + "|" + J.s, B = J.solB;
    if (!B || B.cle !== cle || xg < B.a || xd > B.b) {
      const a = xg - 4, b = xd + 160, Wl = (b - a) * PPM, H = LH - GY + 4, k = J.k; J.solB = { a, b, cle };
      c.width = Math.round(Wl * k); c.height = Math.round(H * k); const x = c.getContext("2d"); x.setTransform(k, 0, 0, k, 0, 0);
      const X = w => (w - a) * PPM;
      for (let i = Math.max(-1, Math.floor(a / M.SEG_L)); i * M.SEG_L < b; i++) { const S = segSol(i), x1 = X(Math.max(a, S.x0)), x2 = X(Math.min(b, S.x1)) + 1;
        if (S.pont) { x.drawImage(couche(J, "lave", () => toile(4, LH - GY, J.k, h => { const lv = h.createLinearGradient(0, 0, 0, LH - GY); lv.addColorStop(0, "#FF8A2A"); lv.addColorStop(.25, "#D2420F"); lv.addColorStop(1, "#5A1205"); h.fillStyle = lv; h.fillRect(0, 0, 4, LH - GY); })), x1, 8, x2 - x1, H - 8);
          x.fillStyle = "#1C0F0A"; x.fillRect(x1, 2, x2 - x1, 10); x.fillStyle = "#2E1A10"; x.fillRect(x1, 2, x2 - x1, 3);
          x.fillStyle = "#140A06"; for (let w = Math.floor(Math.max(a, S.x0) / 6) * 6; w < Math.min(b, S.x1); w += 6) x.fillRect(X(w), 12, 2, 10);   // les piles du pont
          continue; }
        const tu = couche(J, "sol" + S.type, () => solTuile(J, SOL[S.type]));
        x.save(); x.beginPath(); x.rect(x1, 4, x2 - x1, H); x.clip(); for (let t = Math.floor(a * PPM / 720) * 720; t < b * PPM; t += 720) x.drawImage(tu, t - a * PPM, 4, 720, H - 4); x.restore();
        if (S.type === "marais") { x.fillStyle = "rgba(70,110,95,.25)"; x.fillRect(x1, 18, x2 - x1, 3); } }
    }
    recopier(J, c, (J.solB.a - cam) * PPM + PX + J.decal, GY - 4);
  }
  /** recopie une tuile répétée (720 de large, décalée de d) seulement entre x1 et x2 : des morceaux de l'image, sans découpage (plus léger) */
  function bande(g, J, tu, d, x1, x2) {
    const h = LH - GY, k = tu.width / 720;
    for (let x = d; x < x2; x += 720) { const a = Math.max(x1, x), b = Math.min(x2, x + 720); if (b <= a) continue; g.drawImage(tu, (a - x) * k, 0, (b - a) * k, tu.height, a, GY, b - a, h); }
  }
  /** la zone éclairée par la lanterne d'un garde (dessinée une fois par longueur et par côté) */
  function coneLutin(J, l, s) {
    const cle = "c" + Math.round(l) + s; if (J.lut[cle]) return J.lut[cle];
    return (J.lut[cle] = toile(l + 2, 40, J.k, x => { if (s < 0) { x.translate(l + 2, 0); x.scale(-1, 1); }
      const c = x.createLinearGradient(0, 0, l, 0); c.addColorStop(0, "rgba(255,210,120,.42)"); c.addColorStop(1, "rgba(255,210,120,.05)"); x.fillStyle = c;
      x.beginPath(); x.moveTo(10, 0); x.lineTo(l, 20); x.lineTo(l, 38); x.lineTo(6, 38); x.fill(); }));
  }
  const cone = (g, J, x, s, l) => g.drawImage(coneLutin(J, l, s), s > 0 ? x : x - l - 2, GY - 30, l + 2, 40);
  function objets(g, J, S, t, tt) {
    const E = J.E, vw = J.vw;
    for (const fx of S.fioles) { if (fx <= E.x) continue; const x = sx(J, fx); if (x < -20 || x > vw + 20) continue; J.vu.fioles++; g.drawImage(fioleLutin(J), x - 20, GY - 46 + Math.sin(tt * 3 + fx) * 4, 40, 40); }
    for (let k = 0; k < S.P.length; k++) { const p = S.P[k], x = sx(J, p.x); if (x < -60 || x > vw + 60) continue; const w = p.r * PPM;
      // la brume qui frissonne (toujours visible : elle trahit le spectre)
      J.vu.brumes++;
      for (let j = 0; j < 3; j++) { const f = Math.sin(tt * (13 + j * 4) + p.x + j) * 3; g.fillStyle = "rgba(190,205,230," + (.13 + .05 * j).toFixed(2) + ")"; g.beginPath(); g.ellipse(x + f, GY - 6 - j * 9, w * (1 - j * .2), 7 - j, 0, 0, 6.283); g.fill(); }
      if (E.anneau) { J.vu.spectres++; const pres = Math.abs(E.x - p.x) < p.r + 3; g.globalAlpha = .85; g.drawImage(spectreLutin(J), x - 24, GY - 74 + Math.sin(tt * 2 + k) * 3, 48, 76); g.globalAlpha = 1;
        if (pres) { g.strokeStyle = "rgba(160,220,255,.7)"; g.lineWidth = 2; g.beginPath(); g.ellipse(x, GY - 36, w + 6, 44, 0, 0, 6.283); g.stroke(); } } }
    for (let k = 0; k < S.G.length; k++) { const gd = S.G[k], x = sx(J, gd.x); if (x < -120 || x > vw + 120) continue;
      const tc = t < 0 ? 0 : t > 1e8 ? 0 : t, s = M.sens(gd, tc), bientot = t >= 0 && t < 1e8 && gd.tours.some(u => u > t && u <= t + gd.lg), l = gd.R * PPM;
      cone(g, J, x, s, l);
      g.drawImage(gardeLutin(J, s), x - 27, GY - 74, 54, 78); J.vu.gardes++;
      const lx = x + s * 14, ly = GY - 32, cl = bientot && Math.sin(tt * 22) > 0;
      g.fillStyle = cl ? "#FF5A1A" : "#FFD27A"; g.beginPath(); g.arc(lx, ly, bientot ? 6 : 4, 0, 6.283); g.fill();
      if (bientot) { J.vu.alertes++; g.fillStyle = "#FF5A1A"; g.strokeStyle = "#1A0A04"; g.lineWidth = 3; g.font = "900 22px system-ui,sans-serif"; g.textAlign = "center"; g.strokeText("!", x, GY - 84); g.fillText("!", x, GY - 84); } }
  }
  function annoncesPardessus(g, J, S, t, tt) {   // dans la tempête : les « ! » des gardes et les lanternes percent la cendre
    for (const gd of S.G) { const x = sx(J, gd.x); if (x < -40 || x > J.vw + 40) continue; const bientot = gd.tours.some(u => u > t && u <= t + gd.lg);
      const s = M.sens(gd, Math.max(0, t)); g.globalAlpha = .8; cone(g, J, x, s, gd.R * PPM); g.globalAlpha = 1;   // la zone éclairée devant le garde perce la cendre
      g.fillStyle = "#FFD27A"; g.beginPath(); g.arc(x + s * 14, GY - 32, 4, 0, 6.283); g.fill();
      if (bientot) { g.fillStyle = "#FF5A1A"; g.font = "900 22px system-ui,sans-serif"; g.textAlign = "center"; g.fillText("!", x, GY - 84); } }
    for (const f of S.F) { if (f.o > t) break; const p = M.solF(f, t); if (p !== null) { g.fillStyle = "rgba(255,170,80,.6)"; g.beginPath(); g.ellipse(p + J.decal, GY + 8, f.w / 2, 6, 0, 0, 6.283); g.fill(); } }
  }
  function tempete(g, J, tt, S) {
    const vw = J.vw, r = 190 - Math.min(80, S.k * 10), cle = vw + "|" + LH + "|" + J.s + "|" + r;
    if (J.brumeK !== cle) { J.brumeK = cle; const cx = (PX + J.decal) * J.s, cy = (GY - 20) * J.s;   // le voile de cendre (CSS : dessiné par le navigateur, pas à chaque image)
      J.o.querySelector(".an-brume").style.background = "radial-gradient(circle at " + cx.toFixed(0) + "px " + cy.toFixed(0) + "px, rgba(70,50,40,0) " + (50 * J.s).toFixed(0) + "px, rgba(70,52,42,.88) " + (r * J.s).toFixed(0) + "px)"; }
    if (!J.cendres) { const r = alea2(3); J.cendres = []; for (let i = 0; i < 90; i++) J.cendres.push([r() * vw, r() * LH, .6 + r()]); }
    g.fillStyle = "rgba(200,180,160,.55)"; const n = J.reduit ? 0 : J.qual < .8 ? 45 : 90;   // animations réduites : pas de cendres qui volent
    for (let i = 0; i < n; i++) { const c = J.cendres[i], x = ((c[0] - tt * 160 * c[2]) % vw + vw) % vw, y = (c[1] + tt * 40 * c[2]) % LH; g.fillRect(x, y, 2 * c[2], 1); }
  }
  /** les silhouettes pâles des amis : les mêmes dessins, blanchis (une fois) */
  function palesLutins(J) {
    if (J.lut.vp) return J.lut.vp;
    return (J.lut.vp = voyageurLutins(J).map(f => { const c = document.createElement("canvas"); c.width = f.width; c.height = f.height; const x = c.getContext("2d"); x.drawImage(f, 0, 0); x.globalCompositeOperation = "source-atop"; x.fillStyle = "rgba(214,226,246,.82)"; x.fillRect(0, 0, c.width, c.height); return c; }));
  }
  function voyageur(g, J, x, tt, inv, teinte) {
    const f = (teinte ? palesLutins(J) : voyageurLutins(J))[Math.floor(tt * 10) % 8];
    if (teinte) { g.drawImage(f, x - 25, GY - 66, 50, 70); const a = g.globalAlpha; g.globalAlpha = Math.min(1, a * 2.6); g.fillStyle = teinte; g.beginPath(); g.arc(x + 1, GY - 75, 3.4, 0, 6.283); g.fill(); g.globalAlpha = a; return; }
    if (inv) { g.globalAlpha = .26; g.drawImage(f, x - 25, GY - 66, 50, 70); g.globalAlpha = 1;
      g.strokeStyle = "#F7CF55"; g.lineWidth = 2.2; g.shadowColor = "#F7CF55"; g.shadowBlur = J.qual < .8 ? 0 : 10; g.beginPath(); g.ellipse(x + 1, GY - 33, 7, 5, 0, 0, 6.283); g.stroke(); g.shadowBlur = 0; return; }
    g.drawImage(f, x - 25, GY - 66, 50, 70);
  }
  function drapeau(g, x, a) {
    g.strokeStyle = "#D8C8B0"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, GY + 4); g.lineTo(x, GY - 62); g.stroke();
    g.fillStyle = a.hex; g.beginPath(); g.moveTo(x, GY - 62); g.lineTo(x + 22, GY - 55); g.lineTo(x, GY - 48); g.fill();
    const nm = a.lab || a.nom; g.font = "700 10px system-ui,sans-serif"; const w = g.measureText(nm).width + 10; g.fillStyle = "rgba(18,10,6,.82)"; g.fillRect(x - w / 2, GY - 80, w, 14); g.fillStyle = "#F1E6D8"; g.textAlign = "center"; g.fillText(nm, x, GY - 69.5);
  }

  function styleAnneau() {
    if (document.getElementById("an-style")) return;
    const s = document.createElement("style"); s.id = "an-style";
    s.textContent = ".an-ov{position:fixed;inset:0;z-index:9000;background:#0E0705;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;overflow:hidden;color:#F1E6D8;font-family:system-ui,sans-serif}" +
      ".an-ov.en-pause canvas,.an-ov.en-pause .an-brume,.an-ov.en-pause .an-voile,.an-ov.en-pause .an-ombre{visibility:hidden}.an-compte{display:block;font:800 44px/1 Georgia,serif;color:#FFD27A}.an-rep{margin-top:8px;padding:10px 16px;border-radius:12px;border:0;background:#FFD27A;color:#1E1424;font:800 15px system-ui,sans-serif}" +
      ".an-cv{position:absolute;inset:0;width:100%;height:100%;display:block}.an-voile{position:absolute;inset:0;background:rgba(30,24,60,.32);opacity:0;pointer-events:none}.an-ov.porte .an-voile{opacity:1}.an-brume{position:absolute;inset:0;display:none;pointer-events:none}.an-ov.tempete .an-brume{display:block}.an-ov .an-haut{pointer-events:none;display:none}.an-ov.tempete .an-haut{display:block}" +
      ".an-hud{position:absolute;top:calc(env(safe-area-inset-top,0px) + 8px);left:10px;right:10px;display:flex;align-items:center;gap:6px;pointer-events:none;font:800 14px/1 system-ui,sans-serif;z-index:3}" +
      ".an-hud span{background:rgba(18,10,6,.86);border:1px solid #5A3424;color:#F1E6D8;padding:7px 10px;border-radius:999px;font-variant-numeric:tabular-nums;white-space:nowrap}.an-m{color:#FFD27A!important}.an-v{margin-left:auto}" +
      ".an-x{pointer-events:auto;width:38px;height:38px;flex:none;border-radius:50%;border:1px solid #5A3424;background:rgba(18,10,6,.86);color:#F1E6D8;font-size:15px}" +
      ".an-ombre{position:absolute;top:calc(env(safe-area-inset-top,0px) + 54px);left:10px;right:58px;display:flex;align-items:center;gap:6px;z-index:3;pointer-events:none}.an-ombre small{font:800 11.5px system-ui,sans-serif;color:#C9B9A8;background:rgba(18,10,6,.7);padding:3px 7px;border-radius:999px;white-space:nowrap}" +
      ".an-ombre span{flex:1;height:10px;border-radius:6px;background:rgba(18,10,6,.86);border:1px solid #5A3424;overflow:hidden}.an-ombre i{display:block;height:100%;width:0;background:linear-gradient(90deg,#4B3F8A,#8A6BD6)}" +
      ".an-ombre.haut i{background:linear-gradient(90deg,#8A2BD6,#FF3B5C);animation:anPouls .5s ease-in-out infinite alternate}@keyframes anPouls{to{opacity:.55}}" +
      ".an-ov.porte .an-ombre small{color:#E9D8FF}" +
      ".an-msg{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 70px);transform:translate(-50%,0) scale(.94);opacity:0;transition:opacity .2s,transform .2s;pointer-events:none;z-index:4;text-align:center;width:min(92vw,380px);" +
      "font:700 15px/1.3 system-ui,sans-serif;color:#F1E6D8;background:rgba(18,10,6,.9);border:1.5px solid #8A4A22;border-radius:12px;padding:8px 12px;box-shadow:0 3px 14px rgba(0,0,0,.4)}" +
      ".an-msg.on{opacity:1;transform:translate(-50%,0) scale(1)}.an-msg:not(.on){visibility:hidden}.an-msg small{display:block;margin-top:3px;font:600 12.5px/1.35 system-ui,sans-serif;color:#D9C2AA}.an-msg b{color:#FFD27A}" +
      ".an-nouv{display:block;width:max-content;max-width:100%;margin:0 auto 5px;padding:2px 10px;border-radius:999px;background:#FFD27A;color:#2A1206;font:800 11.5px/1.5 system-ui,sans-serif;font-style:normal}" +
      ".an-msg.fin{top:50%;bottom:auto;transform:translate(-50%,-50%)!important;pointer-events:auto;padding:18px 16px;max-height:calc(100% - 80px);overflow-y:auto}.an-msg.fin>span{display:flex;flex-direction:column;gap:7px;align-items:center}" +
      ".an-k{font:800 12px system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#FF9A5A}.an-n{font:800 46px/1 Georgia,serif;color:#FFD27A!important}.an-env{color:#C9B9A8!important}" +
      ".an-bts{display:flex!important;flex-direction:row!important;gap:10px;margin-top:6px}.an-bts button,.an-go{min-width:110px;padding:12px 16px;border-radius:12px;border:1.5px solid #8A4A22;background:#2A170E;color:#F1E6D8;font:800 15px system-ui,sans-serif}" +
      ".an-bts .an-rejouer,.an-go{background:#E8B44A;border-color:#8A5A12;color:#1A0A04}" +
      ".an-aide{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 18px);transform:translateX(-50%);z-index:4;pointer-events:none;opacity:0;transition:opacity .3s;font:800 14px system-ui,sans-serif;color:#1A0A04;background:#E8B44A;padding:9px 14px;border-radius:999px;white-space:nowrap}.an-aide.on{opacity:1}" +
      ".an-intro{position:absolute;inset:0;z-index:5;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(10,5,3,.74)}.an-intro.on{display:flex}" +
      ".an-carte{display:flex;flex-direction:column;gap:9px;align-items:center;max-width:360px;max-height:100%;overflow-y:auto;background:#1C100A;border:1.5px solid #8A4A22;border-radius:14px;padding:18px 16px;text-align:center;box-shadow:0 8px 30px rgba(0,0,0,.5)}" +
      ".an-titre{font:700 23px/1.2 Georgia,serif;color:#E8B44A}.an-carte p{margin:0;color:#E6D6C4;font:500 14px/1.4 system-ui,sans-serif}.an-carte ul{margin:0;padding:0 0 0 18px;text-align:left;display:grid;gap:6px;font:500 13.5px/1.4 system-ui,sans-serif;color:#E6D6C4}" +
      ".an-base{font:600 13.5px/1.4 system-ui,sans-serif!important;text-align:left}.an-plus{text-align:left;color:#E6D6C4;font:500 13px/1.4 system-ui,sans-serif;width:100%}.an-plus summary{cursor:pointer;font-weight:700}" +
      ".an-carte small{color:#C9B9A8;font:600 12.5px/1.35 system-ui,sans-serif}.an-geste{font:800 14.5px/1.4 system-ui,sans-serif!important;color:#FFD27A!important}" +
      ".an-tourne{position:absolute;inset:0;z-index:8;display:none;align-items:center;justify-content:center;text-align:center;padding:20px;background:rgba(10,5,3,.95);font:800 20px/1.3 system-ui,sans-serif;color:#F1E6D8}" +
      "@media (orientation:landscape) and (pointer:coarse) and (max-height:560px){.an-tourne{display:flex}}" +
      "@media (max-width:374px){.an-hud{gap:4px;font-size:12.5px}.an-hud span{padding:6px 7px}}body.an-ouvert>*:not(.an-ov){visibility:hidden;content-visibility:hidden}@media (prefers-reduced-motion:reduce){.an-msg,.an-aide{transition:none}.an-ombre.haut i{animation:none}}";
    document.head.appendChild(s);
  }

  window.ouvrirAnneau = ouvrirAnneau; window.fermerAnneau = fermerAnneau;
  // accès de test : seulement sous un navigateur de test (navigator.webdriver) ou window.__AN_TEST, ET sur ce poste (localhost) ; jamais chez un joueur.
  // Les pilotes automatiques ne sont PAS dans ce fichier (outils-tests/anneau-pilotes.js, injecté par les tests seulement).
  const ici = typeof location === "undefined" || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  if (!(ici && ((typeof navigator !== "undefined" && navigator.webdriver) || window.__AN_TEST))) return;
  window.__AN = () => JEU;
  window.__AN_MOTEUR = { M, decoderFantome, vsAnMoteur_ };
  window.__AN_FANT = { montres: () => (JEU && JEU.amis || []).map(a => ({ lab: a.lab, moi: a.moi, or: a.or, nom: a.nom })) };
  window.__AN_AUTO = f => { if (JEU) JEU.auto = f || null; };
  /** test seulement : saute au tronçon i (la marche n'est alors plus envoyée) */
  window.__AN_ALLER = i => { const J = JEU, E = J && J.E; if (!E) return; J.saute = true; E.x = M.segment(i).x0 + .01; E.seg = i; E.n0 = E.n; E.ev.length = 0; evenements(J, ["seg", i]); };
})();
