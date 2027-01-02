/* Versus · 🫧 LA BULLE DE VIOLETTE (petit jeu d'octobre 2027, du 16 à la fin du mois · univers « La Chocolaterie ») · base commune : js/23-pj.js
   Le pari « jusqu'où j'ose » : la machine à chewing-gum géant. GARDER LE DOIGT APPUYÉ (n'importe où) gonfle la bulle ; LE LEVER l'encaisse.
   Elle doit d'abord sortir du cercle pointillé (sinon « trop petite » : −1 ❤️) et SEUL CE QUI DÉPASSE LE CERCLE RAPPORTE (1 point par 2 px
   de rayon) ; gardée trop longtemps, elle ÉCLATE (−1 ❤️, 3 vies). Le point d'éclatement change à chaque bulle, mais il SE LIT :
   · le parfum (couleur ET fruit écrit sur la machine) : 🍓 fraise = elle peut devenir énorme, 🍋 citron = moyenne, 🫐 myrtille = le PIÈGE
     (elle se ride dès qu'elle sort du cercle) ;
   · juste avant d'éclater, elle PÂLIT, puis SE RIDE, puis TREMBLE et le petit ouvrier GRIMACE : lâcher pendant le tremblement = ✨ +10
     (« juste avant l'éclatement ! »).
   · PALIERS (Théo, 06/12/2026 : « il n'y a pas de difficulté, c'est le plus patient qui gagne ») : 3 bulles pour apprendre (palier 1), puis
     un palier toutes les 4 bulles, annoncé (« ⬆️ Palier 3 ! ») et écrit en bas à gauche : le cercle GRANDIT (il faut oser plus gros), la bulle
     gonfle plus vite, les rides arrivent plus tard, les myrtilles sont plus nombreuses. La prudence (lever dès la sortie du cercle) ne
     rapporte presque rien et finit quand même par perdre (les rides des myrtilles arrivent trop tard) ; lire les indices rapporte 2 à 4 fois
     plus. Des SURPRISES s'ajoutent, chacune annoncée à son palier : palier 3 🟡 cercle doré (plus grand, ce qui le dépasse compte double),
     palier 4 🌟 bulle parfaite (à lâcher seulement pendant le tremblement, sinon −1 ❤️), palier 6 ❓ parfum mystère (caché jusqu'au cercle). Un « humain parfait » (0,25 s pour voir, 0,18 s pour lever le doigt) encaisse toujours en lâchant 0,43 s après les rides tant
     qu'elles arrivent plus de 0,45 s avant l'éclatement (paliers 1 à 8, jamais avant 60 s de jeu même en se pressant) ; ensuite, même le
     meilleur finit par perdre.
   · Le parfum et la limite de chaque bulle sont tirés de la graine du mois, du numéro de la bulle et de la milliseconde du dernier geste :
     apprendre les bulles par cœur ne sert à rien.
   · Le serveur rejoue la partie avec les instants des gestes (app_scripts/versus/PJ_Bulle.js, copie exacte du bloc MOTEUR). */
"use strict";

/* <<MOTEUR-BULLE · copie EXACTE dans app_scripts/versus/PJ_Bulle.js (test : outils-tests/tpj-octobre.js).
   Que des entiers : instants en ms, tailles en « crans » (le rayon dessiné vaut 14 px + taille / 10), vitesses en crans par seconde.
   Une bulle : la boule de chewing-gum tombe (ARRIVE), on appuie, la bulle gonfle (taille = durée appuyée × vitesse), on lâche :
   encaissée si elle a passé le cercle (cercle(n)), trop petite sinon (−1 vie) ; si on garde trop, elle ÉCLATE (−1 vie).
   Points = ce qui DÉPASSE le cercle (1 point par DIV crans) : une bulle à peine sortie ne rapporte presque rien.
   Les indices : elle pâlit (W2 + 600 ms avant d'éclater), se ride (W2 ms avant), tremble (W3 ms avant : ✨ bonus si on lâche là).
   PALIERS (Théo, 06/12/2026 : « rien n'amène de la difficulté, c'est le plus patient qui gagne ») : 3 bulles pour apprendre, puis un palier
   toutes les 4 bulles ; à chaque palier le cercle grandit, la bulle gonfle plus vite, les rides arrivent plus tard, les myrtilles sont plus
   nombreuses ; une petite pause (PAUSE_PAL) annonce le palier. Tout au bout, les rides n'arrivent presque plus avant l'éclatement : même le
   plus prudent finit par perdre.
   LES SURPRISES (Théo, 06/12/2026 : « des petits trucs qui arrivent pour complexifier »), chacune annoncée à son palier (sa 1re bulle l'a) :
   · palier 3 (index 2) 🟡 CERCLE DORÉ (B.sp = 1) : un cercle doré plus grand (B.M, à G ms de gonflage après le cercle blanc) qu'il faut
     dépasser, sinon « trop petite » −1 vie ; ce qui le dépasse compte DOUBLE ;
   · palier 4 (index 3) 🌟 BULLE PARFAITE (B.sp = 2) : ne se lâche QUE pendant le tremblement (fenêtre Z ms qui se resserre), sinon « trop tôt »
     −1 vie ; ses rides arrivent 430 ms + Z/2 + 20 ms avant l'éclatement : lever 0,43 s après les rides tombe pile dans le tremblement ;
   · palier 6 (index 5) ❓ PARFUM MYSTÈRE (B.mys) : le fruit n'est montré qu'une fois la bulle sortie du cercle blanc (rien ne change au moteur) ;
   · palier 7 (index 6) ⚡ BULLE ÉCLAIR (B.acc, seulement sur une bulle sans autre surprise) : une fois sortie du cercle (B.M, au bout de B.dc
     ms), elle gonfle 1,5 fois plus vite (B.v2) ; les rides arrivent toujours W2 ms avant l'éclatement (même temps de réaction), mais la marge
     du parfum est deux fois plus courte. Les instants se calculent avec duree(B, taille). */
function pjMoteurBulle_() {
  const VIES = 3, DEBUT = 700, ARRIVE = 600, PAUSE = 450, PAUSE_BOUM = 750, PAUSE_PAL = 1100, LMAX = 1120, DIV = 20, BONUS = 10, PALE = 600;
  const CALME = 3, PAL = 4, PMAX = 16;
  /** le palier de la bulle n : 0 pour les 3 premières, puis +1 toutes les 5 bulles (16 au plus) */
  const palier = n => n < CALME ? 0 : Math.min(PMAX, 1 + Math.floor((n - CALME) / PAL));
  /** la 1re bulle d'un palier (annoncé) ? */
  const debutPal = n => n >= CALME && (n - CALME) % PAL === 0 && palier(n) <= PMAX && n - CALME < PAL * PMAX;
  const VIT = [330, 380, 430, 480, 530, 580, 630, 690, 750, 810, 870, 930, 990, 1040, 1080, 1100, 1100];   // crans par seconde
  const RIDE = [900, 700, 640, 590, 545, 505, 470, 440, 400, 300, 200, 120, 60, 30, 30, 30, 30];         // ms entre « elle se ride » et l'éclatement
  const vit = n => VIT[palier(n)], ride = n => RIDE[palier(n)];
  const cercle = n => Math.min(620, 300 + 40 * palier(n));                                    // crans : la taille à dépasser
  const tremble = n => Math.min(ride(n), Math.max(40, 260 - 14 * palier(n)));                // ms entre « elle tremble » et l'éclatement (✨ bonus)
  const echelle = n => Math.max(30, 100 - 6 * palier(n));                                    // % : la marge des parfums fond
  const piegePc = n => n < CALME ? 0 : Math.min(50, 12 + 3 * palier(n));                     // % de myrtilles
  /** les 3 parfums : 0 🍓 fraise (grosse marge), 1 🍋 citron (moyenne), 2 🫐 myrtille (le piège : elle se ride dès qu'elle sort du cercle) */
  const MARGE = [[700, 1100], [300, 600], [0, 90]];
  /** les surprises : leur palier d'arrivée (index), leur fréquence (%), la fenêtre de la bulle parfaite (ms de tremblement) */
  const SP_DORE = 2, SP_PARF = 3, SP_MYS = 5, SP_ACC = 6;
  const pcAcc = P => Math.min(40, 25 + 5 * (P - SP_ACC));
  const pcDore = P => Math.min(30, 20 + 2 * (P - SP_DORE)), pcParf = P => Math.min(45, 15 + 5 * (P - SP_PARF)), zoneParf = P => Math.max(80, 360 - 35 * (P - SP_PARF));
  function nouvelle(graine) {
    const E = { graine: graine, t: 0, score: 0, vies: VIES, fini: false, fin: 0, n: 0, b: null, dernier: 0, avance: -1,
      bulles: 0, bonus: 0, eclats: 0, petites: 0, tots: 0, grosse: 0, palier: 0, ev: [] };
    bulle(E, DEBUT); return E;
  }
  /** une bulle neuve à T0 : son parfum, sa vitesse, sa limite (tirés de la graine, du numéro et de l'instant du dernier geste) */
  function bulle(E, T0) {
    const n = E.n, r = pjAlea_(E.graine + '·b·' + n + '·' + E.dernier), x = Math.floor(r() * 100), y = Math.floor(r() * 1000);
    const piege = piegePc(n), f = n === 0 ? 0 : n === 1 ? 1 : x < piege ? 2 : x < piege + Math.floor((100 - piege) / 2) ? 0 : 1;
    const z = Math.floor(r() * 100), k = Math.floor(r() * 1000), u = Math.floor(r() * 100), pal = debutPal(n), P = palier(n);
    const v = vit(n), C = cercle(n), m = MARGE[f], extra = f === 2 ? m[0] + Math.floor((m[1] - m[0]) * y / 1000) : Math.floor((m[0] + Math.floor((m[1] - m[0]) * y / 1000)) * echelle(n) / 100);
    // la surprise de cette bulle : 0 rien, 1 🟡 cercle doré, 2 🌟 bulle parfaite (la 1re bulle de leur palier l'a toujours)
    let sp = pal && P === SP_DORE ? 1 : pal && P === SP_PARF ? 2 : pal || P < SP_DORE ? 0 : P >= SP_PARF && z < pcParf(P) ? 2 : z >= 50 && z < 50 + pcDore(P) ? 1 : 0;
    const mys = P >= SP_MYS && (pal ? P === SP_MYS : u < 30), w = Math.floor(r() * 100);
    let W2 = ride(n), W3 = tremble(n), M = C;
    if (sp === 1) { const G = Math.min(250 + Math.floor(200 * k / 1000), Math.floor((LMAX - 1 - C) * 1000 / v) - W2); if (G < 120) sp = 0; else M = C + Math.floor(v * G / 1000); }
    if (sp === 2) { const Z = zoneParf(P); W3 = Z; W2 = Math.min(430 + Math.floor(Z / 2) + 20, Math.floor((LMAX - 1 - C) * 1000 / v)); if (W3 > W2) W3 = W2; }
    const acc = sp === 0 && P >= SP_ACC && (pal ? P === SP_ACC : w < pcAcc(P)), v2 = acc ? Math.floor(3 * v / 2) : v, ex = acc ? Math.floor(extra / 2) : extra;
    const L = Math.max(M + Math.floor(v2 * W2 / 1000) + 1, Math.min(LMAX, M + Math.floor(v2 * (W2 + ex) / 1000))), dc = acc ? Math.floor((1000 * M + v - 1) / v) : 0;
    const B = { n: n, f: f, v: v, v2: v2, acc: acc, dc: dc, C: C, M: M, sp: sp, mys: mys, L: L, p: P, sR: L - Math.floor(v2 * W2 / 1000), sT: L - Math.floor(v2 * W3 / 1000), sP: Math.max(0, L - Math.floor(v2 * (W2 + PALE) / 1000)),
      hb: acc ? dc + Math.floor((1000 * (L - M) + v2 - 1) / v2) : Math.floor((1000 * L + v - 1) / v), T0: T0, tPret: T0 + ARRIVE + (pal ? PAUSE_PAL : 0), pal: pal, tp: -1, fin: false, tNext: 0, s: 0, res: '' };
    E.b = B; E.n++; E.palier = P;
    if (E.avance >= 0) { B.tp = B.tPret; E.avance = -1; }   // le doigt posé pendant la pause : la bulle gonfle dès que la boule est prête
    if (E.ev) { E.ev.push({ k: 'bulle', t: T0, n: n, f: f, p: P, sp: sp, mys: mys, acc: acc }); if (pal) E.ev.push({ k: 'palier', t: T0, p: P }); }
  }
  /** la taille de la bulle à t (0 avant qu'elle gonfle) */
  function taille(B, t) { if (B.tp < 0 || t <= B.tp) return 0; if (B.fin) return B.s; const d = t - B.tp;
    return Math.min(B.L, B.acc && d > B.dc ? B.M + Math.floor((d - B.dc) * B.v2 / 1000) : Math.floor(d * B.v / 1000)); }
  /** combien de ms de gonflage pour atteindre la taille s (pour les robots et les tests) */
  function duree(B, s) { return B.acc && s > B.M ? B.dc + Math.floor((1000 * (s - B.M) + B.v2 - 1) / B.v2) : Math.floor((1000 * s + B.v - 1) / B.v); }
  function finir(E, B, t, res, s, pause) {
    B.fin = true; B.s = s; B.res = res; B.tNext = t + pause; E.dernier = t;
    if (res === 'boum' || res === 'petite') { E.vies--; if (res === 'boum') E.eclats++; else E.petites++; if (E.vies <= 0) { E.fini = true; E.fin = t; } }
  }
  function avancer(E, t) {
    for (; ;) {
      if (E.fini) break;
      const B = E.b;
      if (!B.fin && B.tp >= 0 && B.tp + B.hb <= t) { const tb = B.tp + B.hb; finir(E, B, tb, 'boum', B.L, PAUSE_BOUM); if (E.ev) E.ev.push({ k: 'boum', t: tb, n: B.n, f: B.f, s: B.L, vies: E.vies }); continue; }
      if (B.fin && B.tNext <= t) { bulle(E, B.tNext); continue; }
      break;
    }
    if (E.fini) E.t = Math.max(E.t, E.fin); else if (t > E.t) E.t = t;
  }
  /** un geste : g = [t, 1] le doigt se pose (la bulle gonfle), [t, 0] le doigt se lève (la bulle est encaissée) */
  function geste(E, g) {
    if (E.fini) return false; avancer(E, g[0]); if (E.fini) return false;
    const t = g[0], B = E.b;
    if (g[1] === 1) {
      if (B.fin) { if (E.avance >= 0) return false; E.avance = t; return true; }   // pendant la pause : gardé pour la bulle suivante
      if (B.tp >= 0) return false;
      B.tp = Math.max(t, B.tPret); if (E.ev) E.ev.push({ k: 'appui', t: t }); return true;
    }
    if (g[1] !== 0) return false;
    if (B.fin) { if (E.avance < 0) return false; E.avance = -1; return true; }
    if (B.tp < 0) return false;
    if (t <= B.tp) { B.tp = -1; return true; }   // lâché avant que la boule soit prête : rien ne s'est passé
    const s = taille(B, t);
    if (s < B.M) { finir(E, B, t, 'petite', s, PAUSE); if (E.ev) E.ev.push({ k: 'petite', t: t, s: s, vies: E.vies, dore: s >= B.C }); return true; }
    if (B.sp === 2 && s < B.sT) { finir(E, B, t, 'tot', s, PAUSE); E.vies--; E.tots++; if (E.vies <= 0) { E.fini = true; E.fin = t; } if (E.ev) E.ev.push({ k: 'tot', t: t, s: s, vies: E.vies }); return true; }
    const pts = B.sp === 1 ? 2 * Math.floor((s - B.M) / DIV) : Math.floor((s - B.C) / DIV), bon = s >= B.sT ? BONUS : 0;
    finir(E, B, t, bon ? 'bonus' : 'ok', s, PAUSE); E.score += pts + bon; E.bulles++; if (bon) E.bonus++; if (s > E.grosse) E.grosse = s;
    if (E.ev) E.ev.push({ k: 'encaisse', t: t, s: s, pts: pts, bonus: bon, f: B.f, L: B.L });
    return true;
  }
  /** le meilleur score possible à t ms : une bulle aussi vite que possible, chacune énorme et ✨ */
  function max(graine, t) { const cyc = ARRIVE + PAUSE + Math.floor(1000 * 300 / VIT[PMAX]), n = t < DEBUT ? 0 : Math.floor((t - DEBUT) / cyc) + 1; return n * (2 * Math.floor((LMAX - 300) / DIV) + BONUS); }
  return { nouvelle: nouvelle, avancer: avancer, geste: geste, max: max, taille: taille, duree: duree, vit: vit, ride: ride, tremble: tremble, echelle: echelle, cercle: cercle, palier: palier, q: palier,
    SP_DORE: SP_DORE, SP_PARF: SP_PARF, SP_MYS: SP_MYS, SP_ACC: SP_ACC, SMIN: 300, LMAX: LMAX, DIV: DIV, BONUS: BONUS, ARRIVE: ARRIVE, PALE: PALE, PAUSE_PAL: PAUSE_PAL, CALME: CALME, PAL: PAL };
}
/* MOTEUR-BULLE>> */

/* ---------- 🎨 le dessin (toile 320 × 400) : la salle des inventions, la machine à chewing-gum, la bulle ---------- */
const PJB = { Y0: 334, X: 160, R0: 14 };
/** le rayon dessiné d'une taille (crans) */
const bulleR = s => PJB.R0 + s / 10;
/** les parfums : couleur de la bulle, son bord, le fruit, le mot (jamais la couleur seule : le fruit et le mot sont écrits) */
const BULLE_PARFUMS = [
  { col: "#FF6FAE", bord: "#B8336F", ico: "🍓", nom: "FRAISE", dit: "grosse bulle" },
  { col: "#FFD84A", bord: "#B08A10", ico: "🍋", nom: "CITRON", dit: "bulle moyenne" },
  { col: "#7C86FF", bord: "#3A3FB0", ico: "🫐", nom: "MYRTILLE", dit: "piège !" }];
/** le décor fixe (dessiné une fois) : murs violets de la chocolaterie, sucettes géantes en spirale, rivière de chocolat, la machine */
function bulleFond(G) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), o = document.createElement("canvas"); o.width = G.W * dpr; o.height = G.H * dpr;
  const c = o.getContext("2d"); c.scale(dpr, dpr);
  const g = c.createLinearGradient(0, 0, 0, G.H); g.addColorStop(0, "#1C0B2A"); g.addColorStop(.55, "#2E1446"); g.addColorStop(1, "#3A1A3E");
  c.fillStyle = g; c.fillRect(0, 0, G.W, G.H);
  // les rayures du papier peint (très douces : le milieu reste sombre, la bulle s'y détache)
  c.fillStyle = "rgba(255,220,140,.035)"; for (let x = -10; x < 330; x += 26) c.fillRect(x, 0, 11, 340);
  // les guirlandes de bonbons tout en haut (sous le score : loin de la bulle)
  const r = pjAlea_("bonbons·bulle"), bon = ["#FF6FAE", "#FFD84A", "#7C86FF", "#6FE0C0"];
  c.strokeStyle = "rgba(255,231,176,.35)"; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 48); c.quadraticCurveTo(160, 70, 320, 48); c.stroke();
  // les sucettes géantes en spirale, sur les côtés
  [[26, 120, 22], [296, 110, 20]].forEach(([x, y, R], i) => {
    c.fillStyle = "#E9DCC8"; c.fillRect(x - 3, y, 6, 330 - y);
    c.fillStyle = i ? "#6FE0C0" : "#FF6FAE"; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill();
    c.strokeStyle = "#FFF4EA"; c.lineWidth = 4; c.beginPath(); for (let a = 0; a < 16; a += .2) { const q = R * a / 16; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.stroke();
    c.strokeStyle = "rgba(0,0,0,.25)"; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, R, 0, 7); c.stroke(); });
  // les petits bonbons semés sur les étagères
  c.fillStyle = "#4A2140"; c.fillRect(0, 250, 70, 5); c.fillRect(250, 280, 70, 5);
  for (let i = 0; i < 9; i++) { c.fillStyle = bon[i % 4]; c.beginPath(); c.arc(8 + (i % 4) * 15 + (i > 3 ? 250 : 0), i > 3 ? 274 : 244, 5, 0, 7); c.fill(); }
  // la rivière de chocolat (en bas, derrière la machine)
  const ch = c.createLinearGradient(0, 352, 0, 400); ch.addColorStop(0, "#6B3A1E"); ch.addColorStop(1, "#3E1F0E"); c.fillStyle = ch;
  c.beginPath(); c.moveTo(0, 360); for (let x = 0; x <= 320; x += 32) c.quadraticCurveTo(x + 16, 352, x + 32, 360); c.lineTo(320, 400); c.lineTo(0, 400); c.fill();
  c.strokeStyle = "rgba(255,210,160,.25)"; c.lineWidth = 1.5; for (let k = 0; k < 4; k++) { const y = 372 + k * 7; c.beginPath(); c.moveTo(12 + k * 30, y); c.quadraticCurveTo(40 + k * 30, y - 3, 70 + k * 30, y); c.stroke(); c.beginPath(); c.moveTo(220 + k * 9, y + 2); c.quadraticCurveTo(250 + k * 9, y - 1, 290 + k * 7, y + 2); c.stroke(); }
  // la machine à chewing-gum : le socle violet et or (le parfum s'écrit dans sa fenêtre), la manivelle
  c.fillStyle = "#5B2A86"; avRond(c, 100, 346, 120, 52, 12); c.fill(); c.strokeStyle = "#E3A83A"; c.lineWidth = 2.5; avRond(c, 100, 346, 120, 52, 12); c.stroke();
  c.fillStyle = "#2A1238"; avRond(c, 110, 354, 100, 26, 8); c.fill();
  c.fillStyle = "#E3A83A"; c.fillRect(220, 362, 14, 4); c.beginPath(); c.arc(236, 364, 5, 0, 7); c.fill();
  c.fillStyle = "#E3A83A"; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(116 + i * 22, 390, 2, 0, 7); c.fill(); }
  // la buse dorée d'où sort la bulle
  c.fillStyle = "#C88A22"; c.fillRect(150, 336, 20, 12); c.fillStyle = "#F7CF55"; c.fillRect(146, PJB.Y0 - 1, 28, 5); c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(152, 337, 3, 10);
  return o;
}
/** le petit ouvrier (cheveux verts, visage orange, salopette blanche) qui surveille la bulle ; humeur 0 calme, 1 inquiet, 2 grimace */
function bulleOuvrier(c, x, y, humeur, h) {
  const tr = humeur === 2 && !reduit ? Math.sin(h * 50) * 1.2 : 0; x += tr;
  c.fillStyle = "#F4EFE6"; avRond(c, x - 15, y + 18, 30, 34, 8); c.fill();                       // la salopette
  c.fillStyle = "#6B3A1E"; c.fillRect(x - 15, y + 30, 30, 4);                                     // la ceinture
  c.fillStyle = "#E98A3A"; c.beginPath(); c.arc(x, y, 17, 0, 7); c.fill();                         // le visage
  c.fillStyle = "#3FBF6A"; c.beginPath(); c.arc(x, y - 9, 16, Math.PI, 0); c.fill(); c.fillRect(x - 16, y - 10, 5, 9); c.fillRect(x + 11, y - 10, 5, 9);   // les cheveux verts
  c.strokeStyle = "#2A1238"; c.fillStyle = "#2A1238"; c.lineWidth = 2;
  if (humeur === 2) { // yeux plissés « > < », bouche en zigzag, une goutte de sueur
    c.beginPath(); c.moveTo(x - 9, y - 3); c.lineTo(x - 4, y); c.lineTo(x - 9, y + 3); c.moveTo(x + 9, y - 3); c.lineTo(x + 4, y); c.lineTo(x + 9, y + 3); c.stroke();
    c.beginPath(); c.moveTo(x - 8, y + 9); for (let k = 1; k <= 4; k++) c.lineTo(x - 8 + k * 4, y + (k % 2 ? 6 : 10)); c.stroke();
    c.fillStyle = "#8FD0FF"; c.beginPath(); c.arc(x + 15, y - 6, 3, 0, 7); c.fill();
  } else {
    c.beginPath(); c.arc(x - 6, y - 1, 2.4, 0, 7); c.arc(x + 6, y - 1, 2.4, 0, 7); c.fill();
    if (humeur === 1) { c.beginPath(); c.moveTo(x - 10, y - 7); c.lineTo(x - 3, y - 5); c.moveTo(x + 10, y - 7); c.lineTo(x + 3, y - 5); c.moveTo(x - 5, y + 9); c.lineTo(x + 5, y + 9); c.stroke(); }
    else { c.beginPath(); c.arc(x, y + 5, 6, .3, Math.PI - .3); c.stroke(); }
  }
}
/** la bulle : couleur du parfum, qui pâlit (p de 0 à 1), avec des rides (ride de 0 à 1 : leur force) */
function bulleDessinBulle(c, x, y, R, P, pale, ride, h) {
  const m = (a, b) => Math.round(a + (b - a) * pale), hx = P.col.match(/\w\w/g).map(v => parseInt(v, 16)), w = [255, 246, 250];
  c.fillStyle = "rgb(" + m(hx[0], w[0]) + "," + m(hx[1], w[1]) + "," + m(hx[2], w[2]) + ")"; c.globalAlpha = .93; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill(); c.globalAlpha = 1;
  c.strokeStyle = P.bord; c.lineWidth = 2; c.beginPath(); c.arc(x, y, R, 0, 7); c.stroke();
  // le reflet (en haut à gauche)
  c.fillStyle = "rgba(255,255,255,.55)"; c.beginPath(); c.ellipse(x - R * .38, y - R * .42, R * .22, R * .12, -.6, 0, 7); c.fill();
  c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.arc(x - R * .12, y - R * .62, R * .05 + 1, 0, 7); c.fill();
  if (ride > 0) { // les rides : des plis courbes près du bord, à droite et en bas
    c.strokeStyle = "rgba(70,16,50," + (.25 + .45 * ride).toFixed(2) + ")"; c.lineWidth = 1.2 + ride;
    for (const a of [-.5, .15, .8, 1.45, 2.3]) { c.beginPath(); c.arc(x, y, R * .84, a, a + .32); c.stroke(); c.beginPath(); c.arc(x, y, R * .7, a + .16, a + .42); c.stroke(); }
  }
}
/** les mots (une seule fois chaque nouveauté) */
const BULLE_AIDE = {
  get appuie() { return pjOrdi() ? ["🫧 Garde le clic appuyé n'importe où :", "la bulle gonfle. Relâche pour l'encaisser"] : ["🫧 Garde le doigt appuyé n'importe où :", "la bulle gonfle. Lève-le pour l'encaisser"]; },   // 💻 (10/12/2026) mots de la souris sur ordinateur
  cercle: ["⭕ Sors du cercle pointillé :", "seul ce qui le dépasse rapporte des points"],
  get indices() { return ["👀 Elle pâlit, se ride, puis tremble :", pjOrdi() ? "relâche le clic, elle va éclater !" : "lève le doigt, elle va éclater !"]; },
  myrtille: ["🫐 Myrtille : le piège !", "elle se ride dès qu'elle sort du cercle"],
  dore: ["🟡 Cercle doré : dépasse-le !", "ce qui le dépasse compte double"],
  parf: ["🌟 Bulle parfaite :", "lâche-la seulement quand elle tremble"],
  mys: ["❓ Parfum mystère :", "le fruit se montre une fois sorti du cercle"],
  acc: ["⚡ Bulle éclair :", "sortie du cercle, elle gonfle d'un coup plus vite"] };
/** le parfum caché (❓ mystère) tant que la bulle n'est pas sortie du cercle */
const BULLE_MYSTERE = { col: "#D9C7E8", bord: "#7A6890", ico: "❓", nom: "MYSTÈRE", dit: "parfum caché" };
/** l'annonce d'un palier qui apporte une surprise : [titre, ce qu'il faut faire] (les autres paliers : bullePalierMot) */
const BULLE_SP = pjMoteurBulle_();
const bulleSurprise = p => { const M = BULLE_SP; return p === M.SP_DORE ? ["⬆️ Palier " + (p + 1) + " : 🟡 cercle doré !", "Plus grand, mais ce qui le dépasse compte double"]
  : p === M.SP_PARF ? ["⬆️ Palier " + (p + 1) + " : 🌟 bulle parfaite !", "Lâche-la seulement quand elle tremble, sinon −1 ❤️"]
  : p === M.SP_MYS ? ["⬆️ Palier " + (p + 1) + " : ❓ parfum mystère !", "Le fruit se montre une fois sorti du cercle"]
  : p === M.SP_ACC ? ["⬆️ Palier " + (p + 1) + " : ⚡ bulle éclair !", "Sortie du cercle, elle gonfle d'un coup plus vite"] : null; };
/** ce qui change au palier p (annoncé pendant la petite pause du palier) */
const bullePalierMot = p => p >= 11 ? "😬 Les rides arrivent au dernier moment !" : p % 3 === 0 ? "🫐 Le cercle grandit, plus de myrtilles !" : "⭕ Le cercle grandit, la bulle accélère !";
function bulleDessin(G, c, dt) {
  const V = G.V, E = G.E, M = G.M || (G.M = PJ_JEUX.bulle.moteur()), h = G.horloge, enJeu = G.enJeu || G.fin, t = enJeu ? E.t : 0;
  if (!V.fond) { V.fond = bulleFond(G); V.eclats = []; V.msg = null; V.envol = null; V.vus = {}; V.ets = Array.from({ length: 10 }, () => [Math.random() * 320, Math.random() * 330, Math.random()]); }
  c.drawImage(V.fond, 0, 0, G.W, G.H);
  // les paillettes de sucre qui flottent (fixes si animations réduites)
  c.fillStyle = "#FFE7B0"; V.ets.forEach(p => { if (!reduit) { p[1] -= (6 + 8 * p[2]) * dt; if (p[1] < 70) p[1] = 330; } c.globalAlpha = .25 + .3 * p[2]; c.fillRect(p[0], p[1], 2, 2); }); c.globalAlpha = 1;
  const B = enJeu ? E.b : null, s = B && !B.fin ? M.taille(B, t) : 0, C = B ? B.M : M.SMIN, passe = s >= C;
  const P = B && B.mys && !B.fin && s < B.C ? BULLE_MYSTERE : BULLE_PARFUMS[B ? B.f : 0];
  // la fenêtre de la machine : le parfum de la bulle (le fruit ET le mot), ou la surprise de la bulle
  if (B) { avTexte(c, P.ico + " " + P.nom, 160, 362, 13, P.col); avTexte(c, B.sp === 2 ? "🌟 parfaite : au tremblement" : B.sp === 1 ? "🟡 cercle doré : points ×2" : B.acc ? "⚡ éclair après le cercle" : P.dit, 160, 375, 10, B.sp || B.acc ? "#FFE27A" : "#FFF3DA"); }
  else avTexte(c, "🍓 🍋 🫐", 160, 367, 13, "#FFF3DA");
  // le cercle pointillé : la taille à dépasser (il grandit à chaque palier : pendant l'annonce, on le voit grandir ; 🟡 doré : plus grand)
  const gonfle = B && !B.fin && B.tp >= 0 && t >= B.tp;
  const uPal = B && B.pal && !reduit ? Math.min(1, Math.max(0, (t - B.T0 - 250) / 500)) : 1, rmin = bulleR(B && B.pal ? M.cercle(B.n - 1) + (C - M.cercle(B.n - 1)) * uPal : C);
  // la boule de chewing-gum qui monte dans la buse (pendant l'arrivée), puis la bulle
  let humeur = 0;
  if (B && !B.fin && !gonfle) { const u = Math.min(1, Math.max(0, (t - B.tPret + M.ARRIVE) / M.ARRIVE)), y = PJB.Y0 + 14 - 22 * u; c.fillStyle = P.col; c.beginPath(); c.arc(160, Math.min(PJB.Y0 - 4, y), 9, 0, 7); c.fill(); c.strokeStyle = P.bord; c.lineWidth = 1.5; c.stroke(); }
  else if (!enJeu) { const R = reduit ? 60 : 56 + 8 * Math.sin(h * 1.7); bulleDessinBulle(c, 160, PJB.Y0 - R, R, P, 0, 0, h); }
  if (gonfle) {
    const q = B.p, discret = q >= 7 ? .55 : q >= 4 ? .8 : 1;   // les indices deviennent plus discrets
    const pale = s <= B.sP ? 0 : Math.min(1, (s - B.sP) / Math.max(1, B.L - B.sP)) * .75 * discret;
    const ride = s >= B.sR ? discret * (s >= B.sT ? 1 : .7) : 0, tremble = s >= B.sT;
    humeur = tremble ? 2 : s >= B.sR ? 1 : 0;
    const R = bulleR(s), amp = tremble && !reduit ? (q >= 7 ? 1.4 : 2.4) : 0, dx = amp ? Math.sin(h * 70) * amp : 0, dy = amp ? Math.cos(h * 53) * amp * .6 : 0;
    bulleDessinBulle(c, 160 + dx, PJB.Y0 - R + dy, R, P, pale, ride, h);
    if (B.acc) { const ex = 160 + dx + R * .62, ey = PJB.Y0 - R * 1.62 + dy, er = passe ? 14 : 11;   // ⚡ la bulle éclair (sur une pastille sombre : lisible sur chaque parfum ; plus grand une fois lancée)
      c.fillStyle = "rgba(42,18,56,.85)"; c.beginPath(); c.arc(ex, ey, er, 0, 7); c.fill(); avTexte(c, "⚡", ex, ey, er * 1.4, "#FFE27A"); }
    if (B.sp === 2) { c.strokeStyle = "#FFD34D"; c.lineWidth = 3.5; c.beginPath(); c.arc(160 + dx, PJB.Y0 - R + dy, R + 1, 0, 7); c.stroke(); }   // 🌟 la bulle parfaite : un bord doré
    if (tremble && reduit) { c.strokeStyle = "#FFE27A"; c.lineWidth = 2; for (const sx of [-1, 1]) { const x0 = 160 + sx * (R + 6); c.beginPath(); c.moveTo(x0, PJB.Y0 - R - 10); c.lineTo(x0 + sx * 5, PJB.Y0 - R - 4); c.lineTo(x0, PJB.Y0 - R + 2); c.lineTo(x0 + sx * 5, PJB.Y0 - R + 8); c.stroke(); } }   // le tremblement, sans mouvement
    // ce qu'elle rapporte si tu lèves le doigt maintenant (ce qui dépasse le cercle ; ×2 au cercle doré) ; 🌟 tant que la parfaite ne tremble pas
    if (passe) avTexte(c, B.sp === 2 && !tremble ? "🌟" : "+" + ((B.sp === 1 ? 2 : 1) * Math.floor((s - (B.sp === 1 ? B.M : B.C)) / M.DIV) + (B.sp === 2 ? M.BONUS : 0)), 160, PJB.Y0 - R, Math.min(26, 12 + R / 8), "#2A1238");
  }
  // le cercle par-dessus : net tant qu'elle n'en est pas sortie, à peine visible ensuite
  const dore = B && B.sp === 1;
  c.save(); c.setLineDash([5, 5]); c.lineWidth = dore ? 3 : 2; c.strokeStyle = dore ? (passe ? "rgba(255,211,77,.35)" : "#FFD34D") : passe ? "rgba(255,255,255,.22)" : "rgba(255,243,218,.9)"; c.beginPath(); c.arc(160, PJB.Y0 - rmin, rmin, 0, 7); c.stroke(); c.restore();
  // la bulle encaissée qui s'envole
  if (V.envol) { const u = (h - V.envol.h) / .3; if (u >= 1 || reduit) V.envol = null; else { const R = V.envol.R * (1 - .5 * u); c.globalAlpha = 1 - u; bulleDessinBulle(c, 160, PJB.Y0 - V.envol.R - 60 * u * u, R, BULLE_PARFUMS[V.envol.f], 0, 0, h); c.globalAlpha = 1; } }
  // les éclats de chewing-gum
  for (let i = V.eclats.length - 1; i >= 0; i--) { const d = V.eclats[i]; d.v -= dt; if (d.v <= 0) { V.eclats.splice(i, 1); continue; }
    if (!reduit) { d.vy += 300 * dt; d.x += d.vx * dt; d.y += d.vy * dt; } c.globalAlpha = Math.min(1, d.v * 2); c.fillStyle = d.col; c.beginPath(); c.arc(d.x, d.y, d.r, 0, 7); c.fill(); } c.globalAlpha = 1;
  bulleOuvrier(c, 276, 330, humeur, h);
  // le palier, toujours écrit en bas à gauche (sur la rive, sous le bas de la bulle : elle n'y va jamais)
  if (B) { c.fillStyle = "rgba(0,0,0,.6)"; avRond(c, 6, 330, 80, 22, 11); c.fill(); avTexte(c, "⬆️ Palier " + (B.p + 1), 46, 341, 12, "#FFE27A"); }
  // l'annonce d'un nouveau palier (pendant sa petite pause : la bulle n'est pas encore là ; au-dessus du cercle)
  if (G.enJeu && B && B.pal && !B.fin && !gonfle) { const S = bulleSurprise(B.p); c.fillStyle = "rgba(0,0,0,.66)"; avRond(c, S ? 10 : 22, 116, S ? 300 : 276, 48, 14); c.fill();
    if (S) { avTexte(c, S[0], 160, 132, 15, "#FFE27A"); avTexte(c, S[1], 160, 152, 11, "#FFF3DA"); }
    else { avTexte(c, "⬆️ Palier " + (B.p + 1) + " !", 160, 132, 17, "#FFE27A"); avTexte(c, bullePalierMot(B.p), 160, 152, 11, "#FFF3DA"); } }
  // le mot du résultat (au milieu, pendant la pause : la bulle n'est plus là)
  if (V.msg && h >= V.msg.h && h - V.msg.h < 1) { const a = Math.min(1, (1 - (h - V.msg.h)) * 3), l = Math.min(300, V.msg.txt.length * 7.2 + 26);
    c.globalAlpha = a; c.fillStyle = "rgba(0,0,0,.62)"; avRond(c, 160 - l / 2, 196, l, 28, 14); c.fill(); avTexte(c, V.msg.txt, 160, 210, 13, V.msg.col); c.globalAlpha = 1; }
  // les bulles d'aide (en haut, sous la bulle des fantômes ; la bulle n'y monte jamais pendant ces bulles-là)
  const aide = l => { c.fillStyle = "rgba(0,0,0,.66)"; avRond(c, 12, 68, 296, 38, 12); c.fill(); avTexte(c, l[0], 160, 80, 12, "#FFE27A"); avTexte(c, l[1], 160, 95, 11, "#FFF3DA"); };
  if (G.enJeu && B && !B.fin) {
    const pr = V.prem || {}, sp = B.sp === 1 && pr.dore === B.n ? "dore" : B.sp === 2 && pr.parf === B.n ? "parf" : B.mys && pr.mys === B.n && !passe ? "mys" : B.acc && pr.acc === B.n ? "acc" : "";
    if (sp) { if (bulleR(s) * 2 < PJB.Y0 - 112 && !(B.pal && !gonfle)) aide(BULLE_AIDE[sp]); }   // la 1re bulle de chaque surprise (après son annonce)
    else if (B.f === 2 && !V.vus.myr) { if (bulleR(s) * 2 < PJB.Y0 - 112) aide(BULLE_AIDE.myrtille); }
    else if (B.n === 0 && !gonfle) aide(BULLE_AIDE.appuie);
    else if (B.n <= 1 && E.bulles === 0 && !passe) aide(BULLE_AIDE.cercle);
    else if (B.n <= 1 && E.bulles === 0 && passe) aide(BULLE_AIDE.indices);
  }
}
pjEnregistrer("bulle", {
  moteur: pjMoteurBulle_,
  regles: ["🫧 Garde le doigt appuyé : la bulle gonfle. Lève-le pour l'encaisser, avant qu'elle éclate (sinon −1 ❤️).",
    "⭕ Seul ce qui dépasse le cercle pointillé rapporte. Levée dedans : −1 ❤️. 🍓 grosse, 🍋 moyenne, 🫐 myrtille = piège !",
    "👀 Juste avant d'éclater, elle pâlit, se ride, puis tremble. Lever au tremblement = ✨ +10.",
    "⬆️ À chaque palier, le cercle grandit, la bulle accélère, et des surprises arrivent : 🟡 cercle doré, 🌟 bulle parfaite, ❓ mystère, ⚡ éclair."],
  dessin: bulleDessin,
  debut(G) { G.M = PJ_JEUX.bulle.moteur(); },
  poser(G, x, y, stamp) { G.noter([1], stamp); },
  lever(G, x, y, stamp) { G.noter([0], stamp); },
  evenement(G, ev) {
    const V = G.V;
    if (ev.k === "bulle") { if (ev.f === 2 && ev.n > 2 && V.myr0 === undefined) V.myr0 = ev.n; else if (V.myr0 !== undefined && ev.n > V.myr0) V.vus.myr = true;
      const pr = V.prem || (V.prem = {}); if (ev.sp === 1 && pr.dore === undefined) pr.dore = ev.n; if (ev.sp === 2 && pr.parf === undefined) pr.parf = ev.n; if (ev.mys && pr.mys === undefined) pr.mys = ev.n; if (ev.acc && pr.acc === undefined) pr.acc = ev.n; }
    else if (ev.k === "appui") pjSon("lancer");
    else if (ev.k === "encaisse") { V.envol = { R: bulleR(ev.s), f: ev.f, h: G.horloge };
      const hm = G.horloge + (reduit ? 0 : .35);   // le mot arrive quand la bulle encaissée s'est envolée (0,3 s ; jamais l'un sur l'autre)
      V.msg = ev.bonus ? { txt: "✨ Juste avant l'éclatement ! +" + (ev.pts + ev.bonus), col: "#FFE27A", h: hm } : { txt: "✓ Bulle encaissée : +" + ev.pts, col: "#BFE6FF", h: hm };
      if (ev.bonus) { pjSon("parfait"); pjSon("ralenti", .06); } else pjSon("touche"); }
    else if (ev.k === "boum") { const R = bulleR(ev.s), P = BULLE_PARFUMS[ev.f];
      for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; V.eclats.push({ x: 160 + Math.cos(a) * R * .8, y: PJB.Y0 - R + Math.sin(a) * R * .8, vx: Math.cos(a) * 140, vy: Math.sin(a) * 140 - 40, r: 3 + (i % 3) * 2, col: P.col, v: .9 }); }
      V.flash = .35; V.msg = { txt: "💥 Éclatée ! Trop gardée : −1 ❤️", col: "#FFB27A", h: G.horloge }; pjSon("boum"); pjSon("rate", .05); }
    else if (ev.k === "petite") { V.flash = .3; V.msg = { txt: ev.dore ? "😝 Dépasse le cercle doré ! −1 ❤️" : "😝 Trop petite : sors du cercle ! −1 ❤️", col: "#FFB27A", h: G.horloge }; pjSon("rate"); }
    else if (ev.k === "tot") { V.flash = .3; V.msg = { txt: "🌟 Trop tôt : attends qu'elle tremble ! −1 ❤️", col: "#FFB27A", h: G.horloge }; pjSon("rate"); }
  },
  bilan(G) { const E = G.E, pl = n => n > 1 ? "s" : ""; return "⬆️ palier " + (E.palier + 1) + " · 🫧 " + E.bulles + " bulle" + pl(E.bulles) + " encaissée" + pl(E.bulles) + " · ✨ " + E.bonus + " juste avant l'éclatement · 💥 " + E.eclats + " éclatée" + pl(E.eclats) + (E.petites ? " · 😝 " + E.petites + " trop petite" + pl(E.petites) : "") + (E.tots ? " · 🌟 " + E.tots + " trop tôt" : ""); }
});
