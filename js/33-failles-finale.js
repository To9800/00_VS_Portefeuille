/* Versus · 💀 LE RÉVEIL DU FLÉAU : la grande finale de « La guerre des Failles » (Avent 2027 ; validé par Théo le 09/12/2026, dates du 09/12 :
   « le 24 est la veille de Noël, personne ne doit avoir à jouer ce jour-là »).
   ------------------------------------------------------------------------------------------------------------
   · Du 21/12/2027 à 0 h au 23/12/2027 à 23 h 59 (le serveur tranche, heure de Paris) : un COMBAT TOUS ENSEMBLE contre le Fléau, notre boss masqué
     (dessiné par nous, aucun personnage ni nom d'une licence). Il apparaît dans le calendrier des Failles comme un bandeau « 💀 Le Fléau se réveille »,
     au-dessus des cases (les jeux 21, 22, 23 restent à leur place).
   · Règle en une phrase : glisse le doigt (ou la souris, ou ← →) pour esquiver ; ton héros tire tout seul : 1 dégât sur le masque, 3 sur sa fissure dorée.
     Nouveautés au fil de la partie : 0 s le réveil (un éclat à la fois) · 8 s les éclats de monde à attraper (5 = « Frappe des héros » : 3 s de tir
     rapide, dégâts ×2) · 15 s les éclats par deux · 35 s le regard du Fléau (une bande rouge prévient, puis brûle) · 60 s la colère (des rangées
     d'éclats avec un seul passage) · 100 s le déchaînement. 3 vies (4 avec le 🔮 bouclier de la Prophétie du 16). 3 minutes au plus.
   · Tes dégâts = chaque jour, tes 3 meilleures parties du jour (Théo, 17/12/2026 : très forts, on l'abat le 21 ; sinon on revient le 22 et le 23) ;
     la barre de vie commune du Fléau baisse des dégâts de tous (montrée en % seulement).
   · 🎯 Le même parcours pour tous (Théo, 17/12/2026) : ton k-ième combat est celui de tout le monde, un peu plus dur à chaque fois jusqu'au 20e,
     puis un nouveau parcours à chaque combat (tiré d'un secret du serveur) ; aucune limite de combats (les parcours sont tirés d'avance au SERVEUR seulement : l'appli reçoit la graine au départ).
   · Le 24 : la case 24 montre le DÉNOUEMENT (on ne joue pas) : la chute du Fléau (cérémonie, une fois par joueur) ou son échec, le classement des
     dégâts, et si le Fléau est tombé, les 3 objets du monde de décembre pour tous (js/3-podium.js : faFinaleReussie, serveur RoiFailles.js).
   · Le moteur (bloc FINALE-MOTEUR) est le même, au caractère près, qu'au serveur (app_scripts/versus/FaillesFinale.js) qui REJOUE chaque partie.
   · Chargé À LA DEMANDE après js/30-failles-evts.js (chargerFailles, js/34-failles-entree.js) ; accroches dans js/29-failles.js (typeof faFin…).
   · Aperçu admin (les joueurs : FA_JOUEURS = true depuis le 12/12/2026, seulement du 21 au 31/12/2027) : tout se voit avec des données inventées (interrupteur « combat · tombé · debout »), rien n'est envoyé.
   Tests : outils-tests/tfailles-finale.js ; serveur : app_scripts/outils/tester-failles-finale.js (robots, rejeu, dates, anti-triche). */
"use strict";
/* FINALE-MOTEUR-DEBUT */
/** 💀 « Le Réveil du Fléau » (combat commun du 21 au 23/12/2027) : LE MOTEUR COMMUN, texte identique dans l'appli (js/33-failles-finale.js) et le
 *  serveur (versus/FaillesFinale.js) ; le serveur REJOUE chaque partie avec la trace du doigt. Entiers seulement (1 unité = 1/10 de pixel du jeu
 *  320 × 400), 60 pas par seconde, hasard à graine (donnée par le serveur au départ). Le doigt (ou la souris, ou les flèches) donne une cible x,
 *  lue tous les 3 pas ; le héros y va (480 px/s au plus) et tire tout seul vers le masque du Fléau : 1 dégât sur le masque, 3 sur sa fissure dorée.
 *  5 éclats de monde attrapés = « Frappe des héros » (3 s de tir rapide, dégâts doublés).
 *  ✅ Toujours faisable jusqu'à 150 s (comme la pluie de blocs) : une menace n'est lâchée que si l'« humain parfait » (0,25 s pour voir) peut encore
 *  tout esquiver de PARTOUT où il le pouvait sans elle (grille de 40 unités, pas de 3 pas, calcul à rebours). Fin : plus de vies, ou 3 minutes
 *  (le Fléau recule dans sa faille). 💠 Un éclat de monde s'attrape toujours sans être touché : aucun éclat rouge ni bande ne passe près de lui
 *  quand il arrive à hauteur du héros (Théo, 17/12/2026). Phases : 0 s le réveil · 15 s les éclats · 35 s le regard · 60 s la colère · 100 s le déchaînement. */
const FINALE_MOTEUR = (function () {
  const HZ = 60, W = 3200, HY = 3480, HR = 110, HH = 150, VH = 80, XMIN = 200, XMAX = 3000, BYB = 1640, BW = 560, WK = 130, Y0 = 1760;
  const TMAX = 180 * HZ, SUR = 150 * HZ, TIR = 9, TIR_S = 4, VB = 170, FRAG = 5, SUPER = 180, PAS_ENTREE = 3, NMAX = 6000;
  const CEL = 40, NC = ((XMAX - XMIN) / CEL | 0) + 1, PT = 3, REA = 15, SAUT = (VH * PT / CEL / 2) | 0, MG = 40, FY = 200, FL = 150;
  const PHASES = [0, 15 * HZ, 35 * HZ, 60 * HZ, 100 * HZ];
  function hasard(S, n) { S.g = (Math.imul(S.g, 1103515245) + 12345) >>> 0; return (S.g >>> 8) % n; }
  function phase(t) { let p = 0; for (let i = 0; i < PHASES.length; i++) if (t >= PHASES[i]) p = i; return p + 1; }
  function borne(x, a, b) { return x < a ? a : x > b ? b : x; }
  function nouveau(graine, vies) {
    return { g: (graine >>> 0) || 1, t: 0, hx: 1600, tx: 1600, bx: 1600, bd: 1, v: vies, inv: 0, dg: 0, coups: 0, fiss: 0, fr: 0, sup: 0, nsup: 0, cd: 20, fin: 0,
      o: [], b: [], f: [], tirs: [], vt: -1, po: 18, pb: 35 * HZ, pp: 60 * HZ + 300, pf: 8 * HZ, eff: [] };
  }
  /** la vitesse de chute (unités par pas), l'écart entre deux lâchers (pas), la vitesse du Fléau */
  function vChute(t) { return Math.min(72, 17 + ((t / 260) | 0)); }
  function ecart(t) { return Math.max(9, 52 - ((t / 185) | 0)); }
  function vFleau(t) { return Math.min(22, 5 + ((t / 500) | 0)); }
  /** les cases (grille de 40 unités) où le héros peut être au pas k0 (à partir de maintenant) et tout esquiver ensuite, menaces des listes ll
   *  comprises ; écrit dans ok (tableaux réutilisés : rien de neuf à chaque calcul, pas d'à-coup sur téléphone) */
  const VM = new Uint8Array(NC), VP = new Int32Array(NC + 1), VA = new Uint8Array(NC), VB2 = new Uint8Array(NC); let VS = null;
  function viables(S, ll, k0, ok) {
    let kmax = 0;
    for (let j = 0; j < ll.length; j++) { const l = ll[j]; for (let i = 0; i < l.length; i++) { const o = l[i], k = o.vy ? ((HY + HH + o.r - o.y) / o.vy | 0) + 1 : o.z - S.t; if (k > kmax) kmax = k; } }
    ok.fill(1);
    if (kmax <= k0) return ok;
    const n = ((kmax - k0) / PT | 0) + 1, m = VM, pre = VP;
    for (let s = n; s >= 0; s--) {
      const k = k0 + s * PT; m.fill(0);
      for (let j = 0; j < ll.length; j++) { const l = ll[j]; for (let i = 0; i < l.length; i++) { const o = l[i]; let x = 0, w = -1;
        if (o.vy) { if (Math.abs(o.y + o.vy * k - HY) < o.r + HH + MG) { x = o.x; w = o.r + HR + MG; } }
        else if (S.t + k >= o.a - 1 && S.t + k <= o.z) { x = o.x; w = o.w + HR + MG; }
        if (w < 0) continue;
        const c0 = Math.max(0, Math.ceil((x - w - XMIN) / CEL)), c1 = Math.min(NC - 1, Math.floor((x + w - XMIN) / CEL));
        for (let c = c0; c <= c1; c++) m[c] = 1; } }
      if (s === n) { for (let c = 0; c < NC; c++) ok[c] = m[c] ? 0 : 1; continue; }
      for (let c = 0; c < NC; c++) pre[c + 1] = pre[c] + ok[c];   // ok d'avant, cumulé : « une case sûre à portée ? » en une soustraction
      for (let c = 0; c < NC; c++) ok[c] = !m[c] && pre[Math.min(NC - 1, c + SAUT) + 1] - pre[Math.max(0, c - SAUT)] > 0 ? 1 : 0;
    }
    return ok;
  }
  /** ✅ les nouvelles menaces laissent-elles l'humain parfait s'en sortir, de partout où il le pouvait ? (plus vérifié après 150 s) */
  function faisable(S, neufs) {
    if (S.t >= SUR) return true;
    if (S.vt !== S.t || VS !== S) { S.vt = S.t; VS = S; viables(S, [S.o, S.b], REA, VA); }
    const ap = viables(S, [S.o, S.b, neufs], REA, VB2);
    for (let c = 0; c < NC; c++) if (VA[c] && !ap[c]) return false;
    return true;
  }
  /** 💠 l'éclat de monde f et la menace o (éclat rouge ou bande du regard) se croisent-ils ? Oui si o est à hauteur du héros pendant que f y
   *  passe (|y - HY| < FY, le moment où on l'attrape), à moins de FL (+ la marge) de sa colonne : un héros à 210 unités au plus de l'éclat de monde
   *  (sa zone de capture est de 220) n'est alors jamais touché en l'attrapant. Calcul direct sur les pas (chute en ligne droite), entiers. */
  function heurte(S, f, o) {
    const fa = (HY - FY - f.y) / f.vy | 0, fb = ((HY + FY - f.y) / f.vy | 0) + 1;
    let a = o.a - 1 - S.t, b = o.z - S.t, w = o.w;
    if (o.vy) { const h = o.r + HH + MG; a = (HY - h - o.y) / o.vy | 0; b = ((HY + h - o.y) / o.vy | 0) + 1; w = o.r; }
    return a <= fb && fa <= b && Math.abs(o.x - f.x) < w + HR + MG + FL;
  }
  /** les nouvelles menaces l croisent-elles un éclat de monde encore en chute ? → son x (0 sinon) */
  function croise(S, l) {
    for (let i = 0; i < S.f.length; i++) for (let j = 0; j < l.length; j++) if (heurte(S, S.f[i], l[j])) return S.f[i].x;
    return 0;
  }
  function orbe(x, r, vy) { return { x: x, y: Y0, r: r, vy: vy }; }
  function lacher(S) {
    const t = S.t, p = phase(t), vy = vChute(t);
    if (p >= 4 && t >= S.pp) {   // 🌧️ une rangée d'éclats avec un seul passage (s'il croise un éclat de monde : le passage juste dessous)
      S.pp = t + Math.max(240, 480 - ((t - PHASES[3]) / 20 | 0)) + hasard(S, 120);
      let sous = 0;
      for (let e = 0; e < 6; e++) { const g = sous > 0 ? borne(sous, 500, 2700) : 500 + hasard(S, 2201), l = [];
        for (let x = 260; x <= 2940; x += 330) if (Math.abs(x - g) > 420) l.push(orbe(x, 120, vy));
        const c = croise(S, l); sous = sous ? -1 : c;
        if (!c && faisable(S, l)) { for (let i = 0; i < l.length; i++) S.o.push(l[i]); S.vt = -1; return; } }
      return;
    }
    const n = p === 1 ? 1 : p <= 3 ? 1 + hasard(S, 2) : 2 + hasard(S, 2);
    for (let i = 0; i < n; i++) {
      const r = 110 + hasard(S, 50);
      for (let e = 0; e < 6; e++) {
        const x = p <= 2 ? borne(S.bx - 1000 + hasard(S, 2001), XMIN, XMAX) : XMIN + hasard(S, XMAX - XMIN + 1), o = orbe(x, r, vy + hasard(S, 5)), l = [o];
        if (!croise(S, l) && faisable(S, l)) { S.o.push(o); S.vt = -1; break; }
      }
    }
  }
  function regard(S) {   // 👁️ un rayon des yeux : 0,8 s d'avertissement, puis 0,6 s brûlant
    const t = S.t, p = phase(t), w = 170 + hasard(S, 90) + (p >= 5 ? 60 : 0), av = p >= 5 ? 40 : 50, ac = 36;
    for (let e = 0; e < 6; e++) { const b = { x: XMIN + hasard(S, XMAX - XMIN + 1), w: w, a: t + av, z: t + av + ac }, l = [b];
      if (!croise(S, l) && faisable(S, l)) { S.b.push(b); S.vt = -1; return; } }
  }
  /** 💠 un éclat de monde : un x (6 essais au plus) qui ne croise aucun éclat rouge ni bande déjà lâchés ; sinon le 1er tiré */
  function eclatMonde(S) {
    const f = { x: 0, y: Y0, vy: 14 }; let x0 = 0;
    for (let e = 0; e < 6; e++) { f.x = XMIN + hasard(S, XMAX - XMIN + 1); if (!e) x0 = f.x;
      let k = false;
      for (let i = 0; i < S.o.length && !k; i++) k = heurte(S, f, S.o[i]);
      for (let i = 0; i < S.b.length && !k; i++) k = heurte(S, f, S.b[i]);
      if (!k) { S.f.push(f); return; } }
    f.x = x0; S.f.push(f);
  }
  /** un pas de jeu (1/60 s) */
  function pas(S) {
    if (S.fin) return;
    const t = S.t, p = phase(t);
    // le Fléau glisse de gauche à droite (demi-tour aux bords, parfois au hasard)
    const vf = vFleau(t); S.bx += S.bd * vf; if (S.bx > 2500) { S.bx = 2500; S.bd = -1; } else if (S.bx < 700) { S.bx = 700; S.bd = 1; } else if (hasard(S, 240) === 0) S.bd = -S.bd;
    // le héros va vers la cible
    S.hx += borne(S.tx - S.hx, -VH, VH);
    // ses tirs (tout seuls) : vers le haut ; masque = 1, fissure dorée = 3 ; « Frappe des héros » : tir rapide, dégâts ×2
    if (--S.cd <= 0) { S.tirs.push({ x: S.hx, y: HY - 220 }); S.cd = S.sup > 0 ? TIR_S : TIR; }
    if (S.sup > 0) S.sup--;
    for (let i = S.tirs.length - 1; i >= 0; i--) { const b = S.tirs[i]; b.y -= VB;
      if (b.y <= BYB) { const e = Math.abs(b.x - S.bx), m = S.sup > 0 ? 2 : 1;
        if (e <= WK) { S.dg += 3 * m; S.fiss++; S.coups++; S.eff.push({ k: 3 * m, x: b.x, t: t }); }
        else if (e <= BW) { S.dg += m; S.coups++; S.eff.push({ k: m, x: b.x, t: t }); }
        S.tirs.splice(i, 1); } }
    // les lâchers du Fléau
    if (--S.po <= 0) { lacher(S); S.po = ecart(t); }
    if (p >= 3 && t >= S.pb) { regard(S); S.pb = t + Math.max(80, 260 - ((t - PHASES[2]) / 18 | 0)) + hasard(S, 90); }
    if (t >= S.pf) { eclatMonde(S); S.pf = t + 200 + hasard(S, 140); }
    if (S.inv > 0) S.inv--;
    const touche = () => { if (S.inv > 0) return; S.v--; S.inv = 60; S.eff.push({ k: -1, x: S.hx, t: t }); if (S.v <= 0) S.fin = 1; };
    for (let i = S.o.length - 1; i >= 0; i--) { const o = S.o[i]; o.y += o.vy;
      if (Math.abs(o.x - S.hx) < o.r + HR - 20 && Math.abs(o.y - HY) < o.r + HH - 20) { S.o.splice(i, 1); S.vt = -1; touche(); continue; }
      if (o.y > 4200) { S.o.splice(i, 1); S.vt = -1; } }
    for (let i = S.b.length - 1; i >= 0; i--) { const b = S.b[i];
      if (t >= b.a && t < b.z && Math.abs(b.x - S.hx) < b.w + HR - 20) touche();
      if (t >= b.z) { S.b.splice(i, 1); S.vt = -1; } }
    for (let i = S.f.length - 1; i >= 0; i--) { const f = S.f[i]; f.y += f.vy;
      if (Math.abs(f.x - S.hx) < 220 && Math.abs(f.y - HY) < 200) { S.f.splice(i, 1); S.fr++; S.eff.push({ k: 0, x: f.x, t: t });
        if (S.fr >= FRAG) { S.fr = 0; S.sup = SUPER; S.nsup++; } continue; }
      if (f.y > 4200) S.f.splice(i, 1); }
    if (S.eff.length > 24) S.eff.splice(0, S.eff.length - 24);
    S.t++;
    if (S.t >= TMAX) S.fin = 2;
  }
  /** la cible du doigt (x en pixels du jeu, 0 à 320) */
  function viser(S, px) { S.tx = borne(px * 10, XMIN, XMAX); }
  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  /** la trace : [[pas, x en px], …] → texte (4 signes par geste : écart de pas, x) */
  function coder(l) { let s = '', av = 0;
    for (let i = 0; i < l.length; i++) { const d = l[i][0] - av, x = l[i][1]; av = l[i][0]; s += B64[(d >> 6) & 63] + B64[d & 63] + B64[(x >> 6) & 63] + B64[x & 63]; }
    return s; }
  function decoder(s) {
    if (typeof s !== 'string' || s.length % 4 || s.length > 4 * NMAX || !/^[A-Za-z0-9_-]*$/.test(s)) return null;
    const l = []; let t = 0;
    for (let i = 0; i < s.length; i += 4) { const d = B64.indexOf(s[i]) * 64 + B64.indexOf(s[i + 1]), x = B64.indexOf(s[i + 2]) * 64 + B64.indexOf(s[i + 3]);
      t += d; if ((i && d <= 0) || t % PAS_ENTREE || x > 320 || t > TMAX) return null; l.push([t, x]); }
    return l;
  }
  /** rejoue une partie entière (le serveur) : { dg, t, fin, v, nsup } ; null si la trace est illisible */
  function rejouer(graine, vies, trace) {
    const l = decoder(trace); if (!l) return null;
    const S = nouveau(graine, vies); let i = 0;
    while (!S.fin) { while (i < l.length && l[i][0] === S.t) { viser(S, l[i][1]); i++; } pas(S); S.eff.length = 0; }
    if (i < l.length) return null;
    return { dg: S.dg, t: S.t, fin: S.fin, v: S.v, nsup: S.nsup };
  }
  return { HZ: HZ, W: W, HY: HY, HR: HR, HH: HH, BYB: BYB, BW: BW, WK: WK, Y0: Y0, TMAX: TMAX, FRAG: FRAG, SUPER: SUPER, PAS_ENTREE: PAS_ENTREE, NMAX: NMAX, PHASES: PHASES,
    phase: phase, nouveau: nouveau, pas: pas, viser: viser, coder: coder, decoder: decoder, rejouer: rejouer };
})();
/* FINALE-MOTEUR-FIN */
const FAF = { debut: 20271221, fin: 20271223, jour: 24, meilleures: 3, parcours: 20 };
let FAF_SRV = null, FAF_AP = "combat";   // l'état du serveur (action « faillesFin ») ; aperçu : « combat » | « tombe » | « debout »
const FAF_PHASES = [null, null, { ico: "⚡", t: "Les éclats arrivent par deux !" }, { ico: "👁️", t: "Le regard du Fléau : sors de la bande rouge !" }, { ico: "🌧️", t: "La colère : trouve le passage !" }, { ico: "💀", t: "Le déchaînement !" }];

/* ---------- l'état : serveur, ou inventé en aperçu ---------- */
function fafMoi() { try { return moiVrai() || ""; } catch (e) { return ""; } }
function fafApercuEtat() {
  const moi = fafMoi() || "Théo", noms = (() => { try { return D.personnes.map(p => p.nom); } catch (e) { return []; } })(), autres = noms.filter(n => n !== moi).concat(["Pilote A", "Pilote B", "Pilote C"]);
  const fini = FAF_AP !== "combat", tombe = FAF_AP === "tombe";
  const cl = [{ nom: autres[0], degats: 2875, parties: 6 }, { nom: moi, degats: 2140, parties: 4 }, { nom: autres[1], degats: 1610, parties: 3 }, { nom: autres[2], degats: 905, parties: 2 }];
  if (!tombe && fini) cl.forEach(x => { x.degats = Math.round(x.degats * .52); });
  return { ouvert: true, apercu: true, phase: fini ? "fini" : "combat", abattu: tombe ? 100 : fini ? 71 : 64, tombe, resultat: fini ? tombe : null, classement: cl,
    mes: { degats: cl[1].degats, parties: cl[1].parties, meilleures: [512, 344, 300], jours: { 20271221: 984, 20271222: 1156 } }, bouclier: true, vies: 4, pari: autres[0], meilleures: FAF.meilleures,
    essais: 4 };
}
function fafEtat() { return faApercu() ? fafApercuEtat() : FAF_SRV; }
/** le combat est-il ouvert aujourd'hui ? le dénouement (case 24) peut-il s'ouvrir ? (aperçu : selon l'interrupteur) */
function fafCombat() { if (faApercu()) return FAF_AP === "combat"; const n = faNum(); return FA_JOUEURS === true && n >= FAF.debut && n <= FAF.fin; }
function fafDenouement() { if (faApercu()) return FAF_AP !== "combat"; const n = faNum(); return FA_JOUEURS === true && n > FAF.fin && n <= FA.fin; }
async function fafCharger() {
  if (!faEnLigne()) return; let r = null; try { r = await posterAdmin({ action: "faillesFin", op: "etat" }, 15000); } catch (e) { r = null; }
  if (r && r.ok && r.ouvert) { FAF_SRV = r; fafRedessiner(); }
}
function fafRedessiner() { document.querySelectorAll(".faf-boite").forEach(b => { if (b.redessiner) b.redessiner(); });
  document.querySelectorAll(".faf-bandeau").forEach(b => { const n = document.createElement("div"); n.innerHTML = faFinBandeau(); if (n.firstElementChild) { b.replaceWith(n.firstElementChild); } });
  document.querySelectorAll(".fa-ov").forEach(o => fafBrancherBandeau(o)); }
/** les parties pas encore arrivées (pas de réseau à la fin) repartent toutes seules (le jeton reste valable) */
async function fafEnvoyerFile() {
  const F = faLire("versus.fafFile", {}) || {}; for (const k of Object.keys(F)) { const r = await fafPoster(F[k]); if (r.ok || r.refus) delete F[k]; else break; }
  stock.set("versus.fafFile", JSON.stringify(F));
}
async function fafPoster(x) {
  let r = null; try { r = await posterAdmin({ action: "faillesFin", op: "degats", jeton: x.jeton, trace: x.trace, degats: x.degats, pas: x.pas }, 30000); } catch (e) { r = null; }
  if (r && r.ok) { FAF_SRV = r; fafRedessiner(); return { ok: true, message: r.message }; }
  if (!r || r.erreur === "reseau" || r.erreur === "occupe" || !r.erreur) return { ok: false };
  return { refus: true, message: r.message || "Partie refusée par le serveur." };
}

/* ---------- 🗓️ les accroches du calendrier (js/29-failles.js) ---------- */
const fafPct = E => Math.max(0, Math.min(100, (E && E.abattu) || 0));
function fafBarre(E, grand) {
  const p = fafPct(E), reste = 100 - p;
  return '<div class="faf-vie' + (grand ? " grand" : "") + '" role="img" aria-label="Barre de vie du Fléau : ' + reste + ' % restants"><span class="faf-vie-t"><b>💀 Le Fléau</b><span>' + (E && E.tombe ? "à terre !" : reste + " % de vie") + "</span></span>" +
    '<span class="faf-vie-j"><i style="width:' + reste + '%"></i></span><span class="faf-vie-s">Tous ensemble : <b>' + p + " %</b> abattus</span>" + (E && typeof E.sans === "string" && E.sans ? '<span class="faf-vie-s">' + esc(E.sans) + "</span>" : "") + "</div>";   // 🎚️ Qui compte (15/12/2026) : « Barre comptée sans … » (serveur, FaillesFinale.js)
}
/** le bandeau du combat, au-dessus des cases (du 21 au 23 ; en aperçu « combat ») */
function faFinBandeau() {
  fafStyle(); if (!fafCombat()) return "";
  const E = fafEtat(), masque = '<svg class="faf-masque" viewBox="0 0 120 160" aria-hidden="true"><use href="#faMasque" width="120" height="160" style="--f1:1;--f2:1;--f3:' + (E && E.tombe ? 1 : 0) + '"/></svg>';
  return '<div class="faf-bandeau">' + masque + '<div class="faf-b-txt"><span class="faf-b-k">Combat final · du 21 au 23 décembre</span><b class="faf-b-t">💀 Le Fléau se réveille</b>' +
    (E ? fafBarre(E) : '<p class="fae-mut">⏳ Le serveur répond…</p>') + '<button type="button" class="btn acc faf-go" data-faf="combat">⚔️ Combattre</button></div></div>';
}
/** la case 24 : scellée avant le 24, puis « le dénouement » */
function faFinReveil() {
  fafStyle(); const ouvre = fafDenouement(), E = fafEtat(), res = E && E.resultat;
  const s = ouvre ? (res === true ? "Le Fléau est tombé !<br><b>Ouvre le dénouement</b>" : res === false ? "Le Fléau a résisté…<br><b>Ouvre le dénouement</b>" : "Le combat est fini.<br><b>Ouvre le dénouement</b>")
    : fafCombat() ? "Le combat se joue du 21 au 23.<br><b>Dénouement le 24</b>" : "Le Fléau se réveille le 21.<br><b>Dénouement le 24</b>";
  const tag = ouvre ? "button" : "div";
  return "<" + tag + (ouvre ? ' type="button" data-faf="fin"' : "") + ' class="fa-reveil' + (ouvre ? " faf-ouvre" : "") + '" aria-label="Le 24 : le Réveil du Fléau, ' + (ouvre ? "le dénouement" : "dénouement le 24") + '"><span class="fa-chaine"></span><span class="fa-chaine b"></span><span class="fa-pulse"></span>' +
    '<svg class="fa-sceau" viewBox="0 0 126 126" aria-hidden="true"><use href="#faSceau"/></svg><span class="fa-txt"><span class="fa-j24">24</span><span class="fa-t">Le Réveil du Fléau</span><span class="fa-s">' + s + "</span></span></" + tag + ">";
}
function fafBrancherBandeau(o) {
  o.querySelectorAll("[data-faf]").forEach(b => { if (b.dataset.fafOk) return; b.dataset.fafOk = "1";
    b.addEventListener("click", () => { const r = () => { try { if (o.redessiner) o.redessiner(); } catch (e) { } };
      if (b.dataset.faf === "combat") fafOuvrirCombat(r); else fafOuvrirDenouement(r); }); });
}
/** appelé à chaque dessin du calendrier : brancher les boutons, demander l'état au serveur, ouvrir la cérémonie si elle attend */
function faFinBrancher(o) {
  fafBrancherBandeau(o);
  if (!faApercu() && !o.dataset.fafCharge) { o.dataset.fafCharge = "1"; fafCharger(); fafEnvoyerFile(); }
}

/* ---------- 🎁 à gagner (flou tant que ce n'est pas gagné) ---------- */
function fafHtmlAGagner(E) {
  let n = fafMoi(), e = {}; try { n = n || D.personnes[0].nom; e = equipDe(n); } catch (er) { }
  const pris = !faApercu() ? (typeof faFinaleReussie === "function" && faFinaleReussie() === true) || (E && E.resultat === true) : FAF_AP === "tombe";
  const vg = (sl, id) => { try { return vignetteItem(sl, id, n, e); } catch (er) { return ""; } };
  const bout = (x, lib) => '<span class="av-rf-o' + (pris ? " net" : "") + '"><span class="av-rf-i" aria-hidden="true">' + x + "</span><small>" + lib + (pris ? " ✓" : "") + "</small></span>";
  return '<div class="av-roi-flou fa-agagner faf-ag" role="group" aria-label="À gagner : aperçu flou tant que ce n\'est pas gagné"><b>🎁 À gagner, pour chaque pilote qui le combat</b>' +
    '<div class="fa-ag-g"><small>' + (pris ? "Gagné tous ensemble : le Fléau est tombé !" : "si la barre du Fléau est vide le 23 décembre à 23 h 59") + "</small>" +
    '<div class="av-rf-l fa-ag">' + bout('<img src="img/failles/fleau.webp" alt="" width="92" height="58" loading="lazy">', "trophée « Le Fléau vaincu »") +
    bout(vg("casque", "fracture"), "casque « " + ITEMS.casque.fracture + " »") + bout(vg("trainee", "glitch"), "traînée « " + ITEMS.trainee.glitch + " »") + bout(vg("fond", "portails"), "fond « " + ITEMS.fond.portails + " »") + "</div></div>" +
    '<div class="fa-ag-g"><small>👑 Le classement des dégâts compte comme un jeu au Roi des Failles : 5 · 3 · 2 · 1, et une étoile des Failles au 1er.</small></div></div>';
}
function fafHtmlClassement(E, court) {
  const l = (E && E.classement) || [], moi = fafMoi();
  if (!l.length) return '<p class="fa-vide">Personne n\'a encore frappé le Fléau : le premier coup sera en tête.</p>';
  return '<ol class="fa-liste">' + l.slice(0, court ? 5 : 99).map((x, i) => '<li class="' + (x.nom === moi ? "moi" : "") + '"><span class="r">' + (["🥇", "🥈", "🥉"][i] || i + 1 + "e") + '</span><span class="nm">' + esc(x.nom) +
    (i < 4 ? ' <small class="fae-bonus">+' + [5, 3, 2, 1][i] + " 👑</small>" : "") + "</span><b>💥 " + x.degats + "</b></li>").join("") + "</ol>";
}
function fafHtmlMoi(E) {
  if (!E) return "";
  const m = E.mes || { degats: 0, parties: 0, meilleures: [] }, J = Object.keys(m.jours || {}).sort(), n = Number(E.essais) || 0;
  const jours = J.length > 1 ? "<br><small>Par jour : " + J.map(j => "le " + (j % 100) + " 💥 " + m.jours[j]).join(" · ") + "</small>" : "";
  return '<p class="fae-etat faf-moi"><span aria-hidden="true">🦸</span> Ta part : <b>💥 ' + m.degats + "</b>" + (m.parties ? " · " + m.parties + " partie" + (m.parties > 1 ? "s" : "") + jours : " · pas encore de partie") +
    (m.meilleures && m.meilleures.length > 1 ? "<br><small>Aujourd'hui, " + (m.meilleures.length >= 3 ? "tes 3 meilleures" : "tes meilleures") + " : " + m.meilleures.join(" + ") + "</small>" : "") + "</p>" +
    (typeof E.essais === "number" ? '<p class="fae-mut">🎯 Prochain combat : <b>n° ' + (n + 1) + "</b>" + (n < FAF.parcours ? ", le même parcours pour tous, un peu plus dur à chaque fois." : " · un nouveau parcours, le même pour tous.") + "</p>" : "") +
    (E.bouclier ? '<p class="fae-mut">🔮 Ta prophétie du 16 te donne le <b>bouclier de la Prophétie</b> : 4 vies au lieu de 3.</p>' : "");
}

/* ---------- ⚔️ la fenêtre du combat ---------- */
function fafFenetre(kick, titre, apres) {
  faStyle(); faeStyle(); fafStyle();
  document.querySelectorAll(".fa-case").forEach(x => { try { if (x.jeu) x.jeu.stop(); } catch (e) { } x.remove(); });
  const o = document.createElement("div"); o.className = "fa-case faf-case"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", titre);
  const b = document.createElement("div"); b.className = "fa-boite faf-boite"; b.style.setProperty("--c", "#D7263D"); o.appendChild(b); o.insertAdjacentHTML("afterbegin", FA_SVG_DEFS); document.body.appendChild(o);
  const cal = document.querySelector(".fa-ov"); if (cal) cal.style.visibility = "hidden";
  { const t = document.getElementById("toast"); if (t) t.hidden = true; }
  const fermer = () => { try { if (o.jeu) o.jeu.stop(); } catch (e) { } o.remove(); if (cal) cal.style.visibility = ""; if (apres) apres(); };
  o.addEventListener("click", e => { if (e.target === o) { const G = o.jeu && o.jeu.etat(); if (!G || !G.enJeu) fermer(); } });
  return { o, b, fermer };
}
const fafApercuBoutons = () => faApercu() ? '<div class="fae-ap" role="group" aria-label="Aperçu"><span>👁️ Aperçu :</span>' + [["combat", "⚔️ combat (21-23)"], ["tombe", "🎉 tombé (24)"], ["debout", "💨 debout (24)"]].map(([k, t]) =>
  '<button type="button" data-faf-ap="' + k + '" aria-pressed="' + (FAF_AP === k) + '">' + t + "</button>").join("") + "</div>" : "";
function fafBrancherApercu(b, rouvrir) { b.querySelectorAll("[data-faf-ap]").forEach(x => x.addEventListener("click", () => { FAF_AP = x.dataset.fafAp; try { const ov = document.querySelector(".fa-ov"); if (ov && ov.redessiner) ov.redessiner(); } catch (e) { } rouvrir(); })); }
function fafOuvrirCombat(apres) {
  const { o, b, fermer } = fafFenetre("combat", "Le Réveil du Fléau", apres), pc = typeof appareilJeu === "function" && appareilJeu() === "o";
  const dessiner = () => {
    if (o.jeu && o.jeu.etat() && o.jeu.etat().enJeu) { majInfos(); return; }   // une partie en cours n'est jamais coupée : seulement les infos
    try { if (o.jeu) o.jeu.stop(); } catch (e) { } o.jeu = null;
    const E = fafEtat(), ouvert = fafCombat();
    b.innerHTML = '<button class="fa-x" type="button" aria-label="Fermer">✕</button><div class="fa-kick faf-kick">💀 Combat final · du 21 au 23 décembre</div><h3 class="fa-h">Le Réveil du Fléau</h3>' +
      '<p class="fa-r1">' + (pc ? "Bouge la souris (ou ← →) pour esquiver" : "Glisse le doigt pour esquiver") + " : ton héros tire tout seul. Vise la <b class=\"faf-or\">fissure dorée</b> du masque (×3) !</p>" + fafApercuBoutons() +
      '<div class="faf-infos"></div>' + (ouvert ? '<div class="fa-zone"></div>' : '<p class="fae-etat">🔒 Le combat est fini depuis le 23 décembre à 23 h 59 : rendez-vous dans la case 24.</p>') +
      '<h4 class="fa-h4">💥 Les dégâts de chacun</h4><p class="fa-mut">Chaque jour, tes 3 meilleures parties du jour comptent : reviens le 22 et le 23 ! Toutes les parts s\'additionnent contre le Fléau.</p><div class="faf-clas"></div>' + fafHtmlAGagner(E) +
      (faApercu() ? '<p class="fae-mut fae-pied">👁️ Aperçu admin : données inventées, rien n\'est envoyé.</p>' : "") + '<button class="btn ghost fa-retour" type="button">← Les failles</button>';
    b.querySelector(".fa-x").addEventListener("click", fermer); b.querySelector(".fa-retour").addEventListener("click", fermer);
    fafBrancherApercu(b, () => { if (FAF_AP === "combat") dessiner(); else { fermer(); fafOuvrirDenouement(apres); } });
    majInfos();
    const zone = b.querySelector(".fa-zone"); if (zone) o.jeu = fafJeu(zone, { apercu: faApercu(), apres: () => { majInfos(); if (!faApercu()) setTimeout(fafCharger, 1500); } });
  };
  const majInfos = () => { const E = fafEtat(), z = b.querySelector(".faf-infos"), c = b.querySelector(".faf-clas"); if (z) z.innerHTML = E ? fafBarre(E, true) + (E.tombe ? '<p class="fae-etat ok">🎉 La barre est vide : le Fléau est à terre ! Le dénouement s\'ouvre le 24. Tu peux encore jouer pour le classement des dégâts.</p>' : "") + fafHtmlMoi(E) : '<p class="fae-mut">⏳ Le serveur répond…</p>';
    if (c) c.innerHTML = fafHtmlClassement(E); };
  b.redessiner = () => { if (b.querySelector(".faf-infos")) majInfos(); else dessiner(); }; dessiner();   // le serveur a répondu : seulement la barre, ta part et le classement (jamais la partie ni son écran de fin)
  if (!faApercu()) fafCharger();
}

/* ---------- 🎮 le jeu : un canvas, le moteur commun, l'envoi de la trace ---------- */
function fafJeu(zone, o) {
  const M = FINALE_MOTEUR, W = 320, H = 400, dpr = Math.min(2, window.devicePixelRatio || 1), apercu = !!o.apercu || !!o.essai, pc = typeof appareilJeu === "function" && appareilJeu() === "o";
  zone.innerHTML = '<div class="avj fa-j faf-j"><canvas class="avj-c" width="' + W * dpr + '" height="' + H * dpr + '" aria-label="Le Réveil du Fléau" tabindex="0"></canvas>' +
    '<div class="avj-voile"><span class="avj-ico" aria-hidden="true">💀</span><p class="fa-regle">' + (pc ? "Bouge la souris (ou ← →) : ton héros suit." : "Glisse le doigt : ton héros suit.") + " Il tire tout seul. Esquive les éclats rouges, vise la fissure dorée, attrape 5 éclats de monde 💠 pour la Frappe des héros.</p>" +
    '<p class="avj-rec"></p><button class="btn acc" type="button" data-fafj="go">▶ Combattre</button></div></div>';
  const cv = zone.querySelector("canvas"), ctx = cv.getContext("2d"), voile = zone.querySelector(".avj-voile"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  let S = M.nouveau(1, 3), G = { enJeu: false, fin: false }, raf = 0, last = 0, acc = 0, vivant = true, horloge = 0, doigt = null, clav = 0, trace = [], derX = -1, phaseVue = 1, banniere = null, flash = 0, pops = [];
  const couleurMoi = (() => { try { return couleur(moiVrai()); } catch (e) { return "#4C9AFF"; } })();
  const majRec = () => { const z = voile.querySelector(".avj-rec"), E = fafEtat(); if (z) z.textContent = apercu ? (o.essai ? "🧪 Essai : aucun point, seulement noté dans « Mes essais »." : "👁️ Aperçu admin : rien n'est gardé ni envoyé.") : E && E.mes && E.mes.parties ? "🦸 Ta part : 💥 " + E.mes.degats + " (chaque jour, tes 3 meilleures parties)" : ""; };
  function lancer(jeton, graine, vies) {
    S = M.nouveau(graine, vies); G = { enJeu: true, fin: false, jeton: jeton || "", graine, vies, t0: performance.now() }; trace = []; derX = -1; acc = 0; last = 0; phaseVue = 1; banniere = { ico: "💀", t: "Le Fléau se réveille !", v: 2 }; pops = []; flash = 0;
    voile.hidden = true; try { cv.focus({ preventScroll: true }); } catch (e) { }
    try { cv.scrollIntoView({ block: "nearest", behavior: reduit ? "auto" : "smooth" }); } catch (e) { }   // tout le terrain à l'écran (le héros est en bas)
  }
  /** la cible lue tous les 3 pas (comme au serveur) : le doigt, la souris, ou les flèches */
  function lireCible() {
    let x = null;
    if (clav) x = Math.round(S.hx / 10) + clav * 60; else if (doigt !== null) x = doigt;
    if (x === null) return;
    x = Math.max(0, Math.min(320, Math.round(x)));
    if (x !== derX) { derX = x; trace.push([S.t, x]); M.viser(S, x); }
  }
  function pas() { if (S.t % M.PAS_ENTREE === 0) lireCible(); const v0 = S.v; M.pas(S); if (S.v < v0) { flash = .35; try { sonAvent("rate"); } catch (e) { } }
    for (const e of S.eff) { if (e.k > 0) pops.push({ x: e.x / 10, y: M.BYB / 10 - 6, t: e.k, v: .7 }); else if (e.k === 0) { pops.push({ x: e.x / 10, y: M.HY / 10 - 30, t: "💠", v: .6 }); try { sonAvent("pop"); } catch (er) { } } } S.eff.length = 0;
    if (pops.length > 30) pops.splice(0, pops.length - 30);
    const p = M.phase(S.t); if (p !== phaseVue) { phaseVue = p; if (FAF_PHASES[p]) banniere = Object.assign({ v: 2.2 }, FAF_PHASES[p]); }
    if (S.sup === M.SUPER - 1) banniere = { ico: "🌟", t: "Frappe des héros : dégâts ×2 !", v: 1.6 };
    if (S.fin) terminer(); }
  function terminer() {
    if (G.fin) return; G.fin = true; G.enJeu = false; try { sonAvent("fin"); } catch (e) { }
    const dg = S.dg, sec = S.t / 60, mm = Math.floor(sec / 60) + ":" + String(Math.floor(sec % 60)).padStart(2, "0"), x = { jeton: G.jeton, trace: M.coder(trace), degats: dg, pas: S.t };
    let etat = "";
    if (apercu) etat = o.essai ? "🧪 Essai : aucun point, seulement noté dans « Mes essais »." : "👁️ Aperçu admin : rien n'est gardé ni envoyé.";
    else if (!fafCombat()) etat = "🔒 Le combat est fini : cette partie est pour le plaisir.";
    else if (!G.jeton && (() => { try { return simulation(); } catch (e) { return false; } })()) etat = "👁️ Date simulée (admin) : cette partie n'est ni gardée ni envoyée.";
    else if (!G.jeton) etat = "📴 Pas de réseau au départ : cette partie ne peut pas compter.";
    else { etat = "⏳ Envoi des dégâts…"; const dire = t => { const z = voile.querySelector(".fa-envoi"); if (z && z.isConnected) z.textContent = t; };
      fafPoster(x).then(r => { if (r.ok) dire("✅ Dégâts comptés contre le Fléau."); else if (r.refus) dire("⚠️ " + r.message);
        else { const F = faLire("versus.fafFile", {}) || {}; F[x.jeton] = x; stock.set("versus.fafFile", JSON.stringify(F)); dire("📶 Pas de réseau : la partie repartira toute seule."); } }); }
    const msg = S.fin === 2 ? "⏱️ 3 minutes : le Fléau recule dans sa faille. Bravo !" : "💔 Plus de vies ! Tu as tenu " + mm + ".";
    voile.innerHTML = '<span class="avj-ico" aria-hidden="true">💀</span><b>💥 ' + dg + " dégâts · ⏱️ " + mm + "</b><p>" + esc(msg) + "</p>" +
      '<p class="avj-rec">🎯 ' + S.fiss + " sur la fissure" + (S.nsup ? " · 🌟 " + S.nsup + " Frappe" + (S.nsup > 1 ? "s" : "") + " des héros" : "") + '</p><p class="fa-envoi" aria-live="polite">' + esc(etat) + '</p><button class="btn acc" type="button" data-fafj="go">🔁 Rejouer</button>';
    voile.classList.add("fin"); voile.hidden = false; brancherGo();
    if (typeof o.apres === "function") try { o.apres(); } catch (e) { }
  }
  function brancherGo() { const b = voile.querySelector('[data-fafj="go"]'); if (!b) return; b.addEventListener("click", ev => { ev.stopPropagation(); if (b.dataset.attente) return;
    const E = fafEtat(), viesAp = (E && E.vies) || 3, hasard = () => 1 + Math.floor(Math.random() * 2147483000);
    if (o.essai) { lancer("", o.graine(), 3); return; }   // 🧪 la page d'essai de l'admin (js/41-fleau-essai.js) : sa graine (les robots jouent la même partie), rien n'est envoyé
    if (apercu || !faEnLigne() || !fafCombat()) { lancer("", hasard(), viesAp); return; }
    b.dataset.attente = "1"; const txt = b.innerHTML; b.textContent = "⏳ Départ…";
    posterAdmin({ action: "faillesFin", op: "debut" }, 15000).catch(() => null).then(r => { try { b.innerHTML = txt; delete b.dataset.attente; } catch (e) { }
      if (!vivant || !voile.isConnected) return;
      if (r && r.ok && r.jeton) { if (FAF_SRV && r.essai) FAF_SRV.essais = r.essai; lancer(r.jeton, r.graine, r.vies); }
      else if (r && r.erreur && r.erreur !== "reseau") { try { toast(r.message || "Le combat n'est pas ouvert."); } catch (e) { } }
      else lancer("", hasard(), viesAp); }); }); }
  /* ---------- 🎨 le dessin (aucun flou ni ombre à chaque image : fond dessiné une fois, formes pleines) ---------- */
  const fond = () => faFondCache("fleau", x => { faCosmos(x, "#10020C", "#2A0820", [[160, 70, 190, "rgba(215,38,61,.35)"], [40, 330, 140, "rgba(52,230,255,.12)"], [290, 300, 140, "rgba(255,61,203,.14)"]]);
    // les 12 mondes de l'année, en éclats autour de la faille (décor fixe)
    const r = faAlea(24); FA_MONDES.slice(1, 13).forEach((m, i) => { const a = -Math.PI + i * Math.PI / 11, d = 150 + r() * 14, cx = 160 + Math.cos(a) * d, cy = 118 + Math.sin(a) * 70 + 70;
      x.globalAlpha = .55; x.fillStyle = m[1]; x.beginPath(); x.moveTo(cx, cy - 9); x.lineTo(cx + 7, cy); x.lineTo(cx, cy + 9); x.lineTo(cx - 7, cy); x.closePath(); x.fill(); x.globalAlpha = 1; });
    // la faille derrière le Fléau
    x.strokeStyle = "rgba(255,61,203,.35)"; x.lineWidth = 9; x.lineJoin = "round"; x.beginPath(); x.moveTo(160, 0); x.lineTo(150, 40); x.lineTo(172, 80); x.lineTo(156, 120); x.lineTo(170, 170); x.stroke();
    x.strokeStyle = "#FFE0F7"; x.lineWidth = 2; x.stroke();
    // le sol du dernier monde
    const s = x.createLinearGradient(0, 370, 0, 400); s.addColorStop(0, "#2A0E2E"); s.addColorStop(1, "#12040F"); x.fillStyle = s; x.fillRect(0, 370, 320, 30);
    x.strokeStyle = "rgba(255,201,74,.6)"; x.lineWidth = 2; x.beginPath(); x.moveTo(0, 370); x.lineTo(320, 370); x.stroke();
    x.strokeStyle = "rgba(255,201,74,.18)"; x.lineWidth = 1; x.beginPath(); for (let i = 0; i <= 10; i++) { x.moveTo(i * 32, 371); x.lineTo(i * 40 - 40, 400); } x.stroke(); });
  /** 🎭 le masque du Fléau : sa largeur = ce que les tirs touchent (± 56 px), la fissure dorée = la zone ×3 (± 13 px) */
  let degMasque = null;
  function masque(c, x, t, p, touche) {
    const yb = M.BYB / 10, w = M.BW / 10, k = M.WK / 10, rage = p >= 4;
    c.save(); c.translate(x, 0);
    // la couronne de cristaux
    c.fillStyle = "#3A0F5E"; c.strokeStyle = rage ? "#FF4B5C" : "#FF8AE0"; c.lineWidth = 2;
    [[-40, 46, -52, 12], [-20, 40, -24, 2], [0, 36, 0, -6], [20, 40, 24, 2], [40, 46, 52, 12]].forEach(([a, b, cx, cy]) => { c.beginPath(); c.moveTo(a - 9, b + 10); c.lineTo(cx, cy); c.lineTo(a + 9, b + 10); c.closePath(); c.fill(); c.stroke(); });
    // le masque : sa largeur = la zone touchée
    if (!degMasque) { degMasque = c.createLinearGradient(-w, 0, w, 0); degMasque.addColorStop(0, "#5A4E86"); degMasque.addColorStop(.5, "#8A7FB0"); degMasque.addColorStop(1, "#2A2148"); } const g = degMasque;   // créé une fois
    c.fillStyle = touche > 0 ? "#E6DEFF" : g; c.strokeStyle = "#0B0618"; c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, 44); c.lineTo(w - 6, 58); c.lineTo(w, 104); c.lineTo(w - 14, 146); c.lineTo(k + 4, yb); c.lineTo(-k - 4, yb); c.lineTo(-w + 14, 146); c.lineTo(-w, 104); c.lineTo(-w + 6, 58); c.closePath(); c.fill(); c.stroke();
    // les yeux (rouges dans la colère)
    const oeil = rage ? "#FF3B4E" : "#34E6FF"; c.fillStyle = oeil; c.globalAlpha = .35; c.beginPath(); c.ellipse(-24, 98, 20, 9, 0, 0, 7); c.ellipse(24, 98, 20, 9, 0, 0, 7); c.fill(); c.globalAlpha = 1;
    c.fillStyle = rage ? "#FFD0D6" : "#B6F7FF"; c.beginPath(); c.moveTo(-40, 92); c.lineTo(-10, 99); c.lineTo(-12, 105); c.lineTo(-37, 99); c.closePath(); c.moveTo(40, 92); c.lineTo(10, 99); c.lineTo(12, 105); c.lineTo(37, 99); c.closePath(); c.fill();
    // la fissure dorée (la zone ×3), du front au menton
    const bat = reduit ? .8 : .6 + .3 * Math.sin(t * 6);
    c.fillStyle = "rgba(255,201,74," + (bat * .4).toFixed(2) + ")"; c.fillRect(-k, 50, 2 * k, yb - 50);
    c.strokeStyle = "#FFC94A"; c.lineWidth = 4; c.lineJoin = "round"; c.beginPath(); c.moveTo(0, 46); c.lineTo(-4, 70); c.lineTo(5, 92); c.lineTo(-5, 118); c.lineTo(4, 140); c.lineTo(0, yb); c.stroke();
    c.strokeStyle = "#FFF4C2"; c.lineWidth = 1.5; c.stroke();
    if (rage) { c.strokeStyle = "#FF3B4E"; c.lineWidth = 2; c.beginPath(); c.moveTo(-30, 62); c.lineTo(-18, 76); c.lineTo(-26, 84); c.moveTo(34, 120); c.lineTo(22, 128); c.lineTo(30, 140); c.stroke(); }
    c.restore();
  }
  function orbe(c, o) { const x = o.x / 10, y = o.y / 10, r = o.r / 10;
    c.fillStyle = "#3A0212"; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    c.fillStyle = "#FF3B4E"; c.beginPath(); c.arc(x, y, r * .62, 0, 7); c.fill();
    c.fillStyle = "#FFD0D6"; c.beginPath(); c.arc(x - r * .2, y - r * .2, r * .25, 0, 7); c.fill();
    c.strokeStyle = "#FF8AE0"; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); }
  function rayon(c, b, t) { const x = b.x / 10, w = b.w / 10, actif = S.t >= b.a;
    if (actif) { c.fillStyle = "rgba(255,59,78,.55)"; c.fillRect(x - w, M.BYB / 10, 2 * w, 370 - M.BYB / 10); c.fillStyle = "rgba(255,236,240,.9)"; c.fillRect(x - w * .35, M.BYB / 10, w * .7, 370 - M.BYB / 10); }
    else { const cl = reduit || Math.floor(t * 8) % 2 === 0; c.fillStyle = "rgba(255,59,78," + (cl ? .2 : .1) + ")"; c.fillRect(x - w, M.BYB / 10, 2 * w, 370 - M.BYB / 10);
      c.strokeStyle = "#FF3B4E"; c.lineWidth = 2; c.setLineDash([7, 6]); c.strokeRect(x - w, M.BYB / 10, 2 * w, 370 - M.BYB / 10); c.setLineDash([]);
      c.fillStyle = "#FFD0D6"; c.beginPath(); c.moveTo(x, 342); c.lineTo(x + 9, 358); c.lineTo(x - 9, 358); c.closePath(); c.fill(); c.fillStyle = "#7A0A1C"; c.fillRect(x - 1.2, 346, 2.4, 6.5); c.fillRect(x - 1.2, 354, 2.4, 2.2); } }   // ⚠ dessiné (pas de texte à chaque image)
  function dessiner(dt) {
    const c = ctx, p = M.phase(S.t);
    c.drawImage(fond(), 0, 0, W, H); faScintille({ horloge }, c);
    S.b.forEach(b => rayon(c, b, horloge));
    masque(c, S.bx / 10, horloge, p, 0);
    // les tirs du héros
    c.strokeStyle = S.sup > 0 ? "#FFC94A" : "#9AF0FF"; c.lineWidth = S.sup > 0 ? 4 : 3; c.lineCap = "round"; c.beginPath(); S.tirs.forEach(b => { c.moveTo(b.x / 10, b.y / 10); c.lineTo(b.x / 10, b.y / 10 + 12); }); c.stroke();
    S.f.forEach(f => faCristal(c, f.x / 10, f.y / 10, 8, 0, reduit ? 0 : horloge * 2));
    S.o.forEach(o => orbe(c, o));
    // le héros (24 px de large = ce qui compte) ; il clignote après un choc
    const cligne = S.inv > 0 && !reduit && Math.floor(S.inv / 5) % 2 === 0;
    if (S.sup > 0) { c.strokeStyle = "rgba(255,201,74,.85)"; c.lineWidth = 3; c.beginPath(); c.arc(S.hx / 10, 346, 24, 0, 7); c.stroke(); }
    if (!cligne) faHerosFace(c, S.hx / 10, 368, couleurMoi, horloge, Math.abs(S.tx - S.hx) > 20);
    // les dégâts qui sautent
    for (let i = pops.length - 1; i >= 0; i--) { const q = pops[i]; q.v -= dt; if (q.v <= 0) { pops.splice(i, 1); continue; } c.globalAlpha = Math.min(1, q.v * 2);
      avTexte(c, typeof q.t === "number" ? "+" + q.t : q.t, q.x, q.y - (reduit ? 0 : (0.7 - q.v) * 30), q.t === 3 || q.t === 6 ? 17 : 13, q.t === 3 || q.t === 6 ? "#FFC94A" : "#fff"); }
    c.globalAlpha = 1;
    if (G.enJeu) {
      c.fillStyle = "rgba(0,0,0,.55)"; avRond(c, 8, 8, 112, 28, 14); c.fill(); avTexte(c, "💥 " + S.dg, 20, 22, 15, "#fff", "left");
      c.fillStyle = "rgba(0,0,0,.55)"; avRond(c, 320 - 18 - 22 * G.vies, 8, 10 + 22 * G.vies, 28, 14); c.fill();
      for (let i = 0; i < G.vies; i++) avCoeur(c, 320 - 18 - 22 * G.vies + 16 + i * 22, 22, 7, i < S.v);
      // la jauge des éclats de monde (5 = Frappe des héros)
      c.fillStyle = "rgba(0,0,0,.55)"; avRond(c, 8, 376, 124, 18, 9); c.fill(); avTexte(c, "💠", 20, 385, 11, "#fff");
      for (let i = 0; i < M.FRAG; i++) { c.fillStyle = S.sup > 0 ? "#FFC94A" : i < S.fr ? "#34E6FF" : "rgba(255,255,255,.22)"; avRond(c, 32 + i * 19, 380, 15, 10, 4); c.fill(); }
      if (flash > 0) { if (reduit) { c.strokeStyle = "rgba(230,57,70,.9)"; c.lineWidth = 8; c.strokeRect(4, 4, W - 8, H - 8); } else { c.fillStyle = "rgba(230,57,70," + (flash * 1.2).toFixed(2) + ")"; c.fillRect(0, 0, W, H); } flash -= dt; }
      if (banniere && banniere.v > 0) { banniere.v -= dt; const a = Math.min(1, banniere.v * 2); c.globalAlpha = a; c.fillStyle = "rgba(10,2,18,.82)"; avRond(c, 18, 196, 284, 40, 12); c.fill();
        c.strokeStyle = "#FFC94A"; c.lineWidth = 2; avRond(c, 18, 196, 284, 40, 12); c.stroke(); avTexte(c, banniere.ico + " " + banniere.t, 160, 216, 14.5, "#FFE7A6"); c.globalAlpha = 1; }
      if (S.t < 300 && !(banniere && banniere.v > 0)) avTexte(c, pc ? "Bouge la souris · vise la fissure dorée" : "Glisse le doigt · vise la fissure dorée", 160, 216, 14, "rgba(255,255,255," + Math.min(1, (300 - S.t) / 60).toFixed(2) + ")");
    }
  }
  function boucle(ts) {
    if (!vivant || !cv.isConnected) { vivant = false; return; }
    raf = requestAnimationFrame(boucle);
    if (document.hidden) { last = 0; return; }
    const brut = last ? (ts - last) / 1000 : 0, dt = brut > .25 ? 0 : brut; last = ts; horloge += dt;
    try {
      if (G.enJeu && !G.fin) { acc += dt; let n = 0; while (acc >= 1 / 60 && n < 8 && !G.fin) { pas(); acc -= 1 / 60; n++; } if (n === 8) acc = 0; }
      dessiner(dt);
    } catch (e) { vivant = false; console.error(e); }
  }
  const pos = e => { const r = cv.getBoundingClientRect(); return (e.clientX - r.left) * W / r.width; };
  cv.addEventListener("pointerdown", e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (er) { } doigt = pos(e); clav = 0; });
  cv.addEventListener("pointermove", e => { if (e.pointerType === "mouse" || e.buttons || e.pressure > 0) doigt = pos(e); });
  const clavier = e => { if (!G.enJeu || !cv.isConnected) return; const g = e.key === "ArrowLeft" || e.key === "q" || e.key === "a", d = e.key === "ArrowRight" || e.key === "d";
    if (!g && !d) return; e.preventDefault(); if (e.type === "keydown") { clav = g ? -1 : 1; doigt = null; } else if ((g && clav < 0) || (d && clav > 0)) { clav = 0; doigt = Math.round(S.hx / 10); } };
  document.addEventListener("keydown", clavier); document.addEventListener("keyup", clavier);
  majRec(); brancherGo(); raf = requestAnimationFrame(boucle);
  return { stop() { vivant = false; cancelAnimationFrame(raf); document.removeEventListener("keydown", clavier); document.removeEventListener("keyup", clavier); }, etat: () => ({ enJeu: G.enJeu, fin: G.fin, S }),
    /** (tests) fait avancer la partie de n pas, exactement comme le temps qui passe : la trace reste juste, le serveur la rejoue pareil */
    avancer(n) { for (let i = 0; i < n && G.enJeu && !G.fin; i++) pas(); } };
}

/* ---------- 🎉 le dénouement (case 24) : la chute du Fléau ou son échec ; la cérémonie une fois par joueur ---------- */
function fafOuvrirDenouement(apres) {
  if (!faApercu() && faJour() === FA.derniere && !faOuvertes().includes(FA.derniere)) try { faNoterCase(FA.derniere); } catch (e) { }
  const { o, b, fermer } = fafFenetre("fin", "Le dénouement", apres);
  let cer = false, cle = "";
  const dessiner = (ceremonie) => {
    cer = !!ceremonie; cle = JSON.stringify(fafEtat() || null) + FAF_AP;
    const E = fafEtat(), res = E ? E.resultat : null, moi = fafMoi(), cl = (E && E.classement) || [], best = cl[0];
    const pari = E && E.pari, juste = pari && best && pari === best.nom;
    const scene = res === null ? "" : '<div class="faf-scene ' + (res ? "tombe" : "debout") + (ceremonie && !reduit ? " anime" : "") + '" aria-hidden="true">' + (res ? '<span class="faf-rayons"></span>' : "") +
      '<svg class="faf-m g" viewBox="120 60 60 160"><use href="#faMasque" x="120" y="60" width="120" height="160" style="--f1:1;--f2:1;--f3:1"/></svg><svg class="faf-m d" viewBox="180 60 60 160"><use href="#faMasque" x="120" y="60" width="120" height="160" style="--f1:1;--f2:1;--f3:1"/></svg>' +
      (res ? Array.from({ length: 12 }, (_, i) => '<i class="faf-e" style="--a:' + (i * 30) + 'deg;--c:' + FA_MONDES[i + 1][1] + '"></i>').join("") : "") + "</div>";
    b.innerHTML = '<button class="fa-x" type="button" aria-label="Fermer">✕</button><div class="fa-kick faf-kick">💀 Le 24 décembre · le dénouement</div>' +
      '<h3 class="fa-h">' + (res === true ? "Le Fléau est tombé !" : res === false ? "Le Fléau a résisté…" : "Le dénouement arrive") + "</h3>" + fafApercuBoutons() + scene +
      (res === null ? '<p class="fae-etat">⏳ Les dernières parties d\'avant minuit arrivent : le dénouement s\'affiche dans quelques minutes.</p>'
        : '<p class="fa-r1 faf-verdict">' + (res ? "Tous ensemble, vous avez vidé sa barre de vie : le masque s'est brisé et les failles se referment. Les 3 objets du monde de décembre sont à <b>chaque pilote qui l'a combattu</b>, pour toujours."
          : "Sa barre de vie n'est pas vide : il s'est enfui dans sa faille, à " + (100 - fafPct(E)) + " % de vie. Les objets du monde de décembre ne sont pas gagnés cette année.") + "</p>") +
      (E ? fafBarre(E, true) : "") +
      '<h4 class="fa-h4">💥 Les dégâts de chacun</h4>' + fafHtmlClassement(E) +
      (pari && res !== null ? '<p class="fae-etat' + (juste ? " ok" : "") + '">🔮 Ta prophétie du 16 : <b>' + esc(pari) + "</b>. " + (juste ? "Vu juste : +1 au 👑 Roi des Failles !" : best ? esc(best.nom) + " a fait le plus de dégâts. Pas cette fois !" : "") + "</p>" : "") +
      fafHtmlAGagner(E) + (res !== null && !ceremonie && !reduit ? '<button type="button" class="btn ghost faf-revoir">▶ Revoir la cérémonie</button>' : "") +
      (faApercu() ? '<p class="fae-mut fae-pied">👁️ Aperçu admin : données inventées, rien n\'est envoyé.</p>' : "") + '<button class="btn ghost fa-retour" type="button">← Les failles</button>';
    b.querySelector(".fa-x").addEventListener("click", fermer); b.querySelector(".fa-retour").addEventListener("click", fermer);
    const rv = b.querySelector(".faf-revoir"); if (rv) rv.addEventListener("click", () => { dessiner(true); o.scrollTo(0, 0); });
    fafBrancherApercu(b, () => { if (FAF_AP === "combat") { fermer(); fafOuvrirCombat(apres); } else dessiner(true); });
    if (ceremonie && res !== null) { try { sonAvent(res ? "fin" : "rate"); } catch (e) { } if (!faApercu()) try { stock.set("versus.fafCer", "1"); } catch (e) { } }
  };
  const premiere = () => { try { return !stock.get("versus.fafCer"); } catch (e) { return true; } };
  b.redessiner = () => { if (JSON.stringify(fafEtat() || null) + FAF_AP !== cle) dessiner(cer); };   // une réponse du serveur sans nouvelle ne recommence pas la cérémonie
  dessiner(faApercu() || premiere());
  if (!faApercu()) fafCharger().then(() => { const E = fafEtat(); if (E && E.resultat !== null && premiere()) dessiner(true); });
}

/* ---------- le style (gardé ici : le fichier n'est chargé qu'à la demande) ---------- */
function fafStyle() {
  if (document.getElementById("faf-style")) return; const s = document.createElement("style"); s.id = "faf-style";
  s.textContent = `
.faf-bandeau { position: relative; display: grid; grid-template-columns: 92px minmax(0, 1fr); gap: 10px; align-items: center; margin: 2px 0 14px; padding: 12px; border-radius: 18px; color: #FFF1F4; overflow: hidden;
  background: radial-gradient(90% 130% at 10% 40%, #6B0F24 0%, #2A0612 60%, #10030A 100%); box-shadow: 0 0 0 2.5px #FFC94A, 0 0 0 5.5px #D7263D; }
.faf-masque { width: 92px; height: 122px; }
.faf-b-k { display: block; font: 900 11.5px/1.2 var(--f-text); letter-spacing: .1em; text-transform: uppercase; color: #FFC94A; }
.faf-b-t { display: block; margin: 2px 0 6px; font: italic 800 23px/1.05 var(--f-display); text-transform: uppercase; color: #fff; }
.faf-go { width: 100%; min-height: 44px; margin-top: 8px; }
.faf-vie { display: grid; gap: 4px; }
.faf-vie-t { display: flex; justify-content: space-between; gap: 8px; font: 800 13.5px/1.2 var(--f-text); }
.faf-vie-j { height: 14px; border-radius: 99px; background: #1A0410; box-shadow: inset 0 0 0 1.5px #FFC94A; overflow: hidden; }
.faf-vie-j i { display: block; height: 100%; border-radius: 99px; background: linear-gradient(90deg, #FF3B4E, #D7263D 60%, #8A0F3A); }
.faf-vie-s { font: 700 12.5px/1.2 var(--f-text); color: #FFD6DE; }
.faf-vie-s b { color: #FFC94A; }
.faf-vie.grand { margin: 6px 0 8px; padding: 10px 12px; border-radius: 14px; background: #2A0612; color: #FFF1F4; box-shadow: 0 0 0 2px #D7263D; }
.faf-vie.grand .faf-vie-j { height: 18px; }
.faf-kick { color: #D7263D; }
:root[data-theme="dark"] .faf-kick { color: #FFC94A; }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) .faf-kick { color: #FFC94A; } }
.faf-boite { box-shadow: inset 0 0 0 1.5px var(--fa-rule), 0 0 0 3px #FFC94A, 0 0 0 6px #D7263D; }
.faf-or { color: #B07A00; }
:root[data-theme="dark"] .faf-or { color: #FFC94A; }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) .faf-or { color: #FFC94A; } }
.faf-j .avj-c { touch-action: none; cursor: crosshair; outline: none; }
.faf-moi b { color: inherit; }
.faf-ag img { border-radius: 8px; }
button.fa-reveil { display: block; width: 100%; border: 0; padding: 0; font: inherit; text-align: left; cursor: pointer; }
.fa-reveil .fa-txt, .fa-reveil .fa-txt > span { display: block; }
.fa-reveil.faf-ouvre { box-shadow: 0 0 0 2.5px #FFC94A, 0 0 0 5.5px #FF3DCB; }
.faf-revoir { width: 100%; min-height: 44px; margin-top: 10px; color: var(--fa-ink); }
.faf-scene { position: relative; height: 190px; margin: 8px 0; border-radius: 16px; overflow: hidden; background: radial-gradient(80% 90% at 50% 45%, #4A0B2A 0%, #1A0410 70%, #0A0208 100%); box-shadow: 0 0 0 2px #D7263D; }
.faf-scene.tombe { background: radial-gradient(80% 90% at 50% 45%, #FFE7A6 0%, #FF8AE0 30%, #4A0B5A 70%, #12062A 100%); box-shadow: 0 0 0 2px #FFC94A; }
.faf-rayons { position: absolute; left: 50%; top: 50%; width: 420px; height: 420px; margin: -210px 0 0 -210px; background: repeating-conic-gradient(rgba(255,255,255,.28) 0 8deg, transparent 8deg 24deg); border-radius: 50%; }
.faf-m { position: absolute; top: 18px; width: 60px; height: 160px; }
.faf-m.g { left: calc(50% - 60px); } .faf-m.d { left: 50%; }
.faf-scene.tombe .faf-m.g { transform: translate(-46px, 18px) rotate(-24deg); opacity: .9; }
.faf-scene.tombe .faf-m.d { transform: translate(46px, 18px) rotate(24deg); opacity: .9; }
.faf-e { position: absolute; left: 50%; top: 50%; width: 14px; height: 14px; margin: -7px; background: var(--c); transform: rotate(var(--a)) translateY(-78px) rotate(45deg); border-radius: 2px; box-shadow: 0 0 0 1.5px #fff; }
.faf-scene.anime .faf-rayons { animation: fafTourne 14s linear infinite; }
.faf-scene.anime.tombe .faf-m.g { animation: fafG 1.4s cubic-bezier(.3,1.4,.5,1) both; }
.faf-scene.anime.tombe .faf-m.d { animation: fafD 1.4s cubic-bezier(.3,1.4,.5,1) both; }
.faf-scene.anime .faf-e { animation: fafE 1.6s ease-out both; }
.faf-scene.anime.debout .faf-m { animation: fafRit .5s ease-in-out 4 alternate both; }
@keyframes fafTourne { to { transform: rotate(360deg); } }
@keyframes fafG { 0%, 30% { transform: none; opacity: 1; } 100% { transform: translate(-46px, 18px) rotate(-24deg); opacity: .9; } }
@keyframes fafD { 0%, 30% { transform: none; opacity: 1; } 100% { transform: translate(46px, 18px) rotate(24deg); opacity: .9; } }
@keyframes fafE { 0%, 35% { transform: rotate(var(--a)) translateY(0) rotate(45deg) scale(.2); opacity: 0; } 100% { transform: rotate(var(--a)) translateY(-78px) rotate(45deg); opacity: 1; } }
@keyframes fafRit { to { transform: translateY(-6px); } }
.faf-verdict { font-size: 15.5px; }
@media (prefers-reduced-motion: reduce) { .faf-scene * { animation: none !important; } }`;
  document.head.appendChild(s);
}
