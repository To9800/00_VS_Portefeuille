/* Test (02/12/2026) · 🦉 le hibou postal SANS FIN (js/13-hibou.js), sans navigateur : la difficulté monte à chaque nuit et rien n'est jamais impossible.
   1. le parcours : la 1re nuit est celle du prototype ; chaque nuit va un peu plus vite (jusqu'à ×1,5, la limite humaine : un obstacle reste
      au moins 1,15 s à l'écran), puis la densité continue de monter (chauves-souris, flèches, éclairs, alternances, gardiennes), les fenêtres
      s'espacent, les trous des poutres rétrécissent ; le même parcours pour tous (deux constructions identiques) ;
   2. jamais deux contraintes incompatibles : sous chaque éclair qui peut toucher le hibou, au moins 60 de haut libres ; chaque éclair est annoncé
      assez tôt pour redescendre depuis tout en haut (0,25 s de réaction compris) ; presque toujours une fenêtre entre deux paquets de lettres ;
   3. le pilote « humain parfait » (réaction 0,25 s, un geste toutes les 0,18 s au mieux, il ne voit que ce qui est à l'écran) vole 10 minutes :
      il traverse 7 nuits sans perdre une seule plume ; le score recalculé depuis le carnet de vol (ce que fait le serveur) est exactement le score ;
   4. une très longue tournée (30 minutes) : la mémoire ne grossit pas (le parcours passé est oublié), le chemin envoyé reste sous 8 000 caractères ;
   5. si le dépôt privé est à côté (APP_SCRIPTS) : le serveur recalcule les mêmes points et trouve le chemin cohérent, pour l'humain parfait et les pilotes ;
   6. les paliers communs (pilotes automatiques bon / moyen / débutant) : une tournée chacun → palier 2, la meilleure de 3 à 4 → le trophée.
   Lancer : node outils-tests/thibou-parcours.js   (RAPIDE=1 : sans la tournée de 30 minutes ni les paliers) */
const vm = require("vm"), fs = require("fs"), path = require("path");
const charger = () => { const sb = { console, Math, Date, Float32Array, Uint8Array, __HIB_TEST: true }; sb.window = sb; vm.createContext(sb); vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "js", "13-hibou.js"), "utf8"), sb); return sb; };
const sb = charger(), E = sb.__HIB_MOTEUR, ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 300))); };
const rapide = !!process.env.RAPIDE, f2 = x => Math.round(x * 100) / 100;

// 1. le parcours, nuit après nuit
const P = E.nouveauP(), N = [];
for (let k = 0; k < 40; k++) { const n0 = P.O.length, e0 = P.E.length; E.ajouterNuit(P, k); const O = P.O.slice(n0), T = P.T[k], niv = E.niveau(k);
  N.push({ k, v: niv.fv, fen: O.filter(o => o.k === "fenetre" || o.k === "tour").length + T.filter(o => o.k === "fenetre").length, dangers: O.filter(o => o.k === "chauve" || o.k === "fleche" || o.k === "lustre").length,
    eclairs: P.E.length - e0, trou: niv.gw, poutres: T.filter(o => o.k === "poutre").length, O, E: P.E.slice(e0), T }); }
const moy = (a, b, f) => N.slice(a, b).reduce((s, x) => s + f(x), 0) / (b - a);
console.log("   nuit | vitesse | dangers | éclairs | fenêtres | trou des poutres");
[0, 1, 2, 3, 4, 6, 9, 14, 19, 29, 39].forEach(k => { const x = N[k]; console.log("   " + String(k + 1).padStart(4) + " |  ×" + x.v.toFixed(2) + "  |   " + String(x.dangers).padStart(3) + "   |   " + String(x.eclairs).padStart(3) + "   |   " + String(x.fen).padStart(3) + "    |   " + x.trou.toFixed(0)); });
ok(N[0].v === 1 && N.every((x, i) => !i || x.v > N[i - 1].v) && N[39].v <= 1.5 && N[6].v > 1.4, "la vitesse monte à chaque nuit (×1 → ×" + f2(N[6].v) + " à la 7e) et s'approche de ×1,5 sans la dépasser (la limite humaine)", N.map(x => f2(x.v)).slice(0, 10));
ok(N.every((x, i) => !i || (E.niveau(i).fd < E.niveau(i - 1).fd && E.niveau(i).pT > E.niveau(i - 1).pT && E.niveau(i).gw < E.niveau(i - 1).gw)), "la densité, la part de fenêtres remplacées par des dangers et le rétrécissement des poutres montent à CHAQUE nuit (jamais de plafond)");
ok(moy(0, 2, x => x.dangers) * 2 < moy(10, 20, x => x.dangers) && moy(10, 20, x => x.dangers) < moy(25, 40, x => x.dangers), "de plus en plus de dangers : " + f2(moy(0, 2, x => x.dangers)) + " par nuit au début, " + f2(moy(10, 20, x => x.dangers)) + " vers la 15e nuit, " + f2(moy(25, 40, x => x.dangers)) + " au-delà");
ok(moy(0, 1, x => x.eclairs) < moy(10, 40, x => x.eclairs), "de plus en plus d'éclairs : " + N[0].eclairs + " la 1re nuit, " + f2(moy(10, 40, x => x.eclairs)) + " ensuite");
const espace = x => (E.camX(x.k * 90 + 90) - E.camX(x.k * 90)) / x.fen;
ok(moy(0, 2, espace) * 1.3 < moy(10, 40, espace) && moy(10, 40, x => x.fen) <= moy(0, 2, x => x.fen), "les fenêtres s'espacent : une tous les " + Math.round(moy(0, 2, espace)) + " de parcours au début, tous les " + Math.round(moy(10, 40, espace)) + " ensuite (et pas plus nombreuses par nuit : " + f2(moy(0, 2, x => x.fen)) + " → " + f2(moy(10, 40, x => x.fen)) + ")");
const autre = charger().__HIB_MOTEUR, P2 = autre.nouveauP(); for (let k = 0; k < 12; k++) autre.ajouterNuit(P2, k);
ok(JSON.stringify(P2.O.map(o => [o.k, Math.round(o.x), Math.round(o.y || o.h || 0)])) === JSON.stringify(P.O.filter(o => o.x <= P2.O[P2.O.length - 1].x).map(o => [o.k, Math.round(o.x), Math.round(o.y || o.h || 0)])), "le même parcours pour tous, nuit après nuit (une graine fixe par nuit)");
const p0 = E.parcours(); ok(p0.O.filter(o => o.k === "courant").length === 3 && p0.E.length >= 5 && p0.A.length === 3, "la 1re nuit est celle du prototype (3 courants d'air, 3 vieux chênes, la foudre sur le lac)");

// 2. jamais deux contraintes incompatibles
const descente = y => { let t = 0, yy = 22, vy = 0; while (yy < y && t < 5) { vy = Math.min(300, vy + 620 / 60); yy += vy / 60; t += 1 / 60; } return t; };
let menaces = 0; const mauvais = [];
for (const x of N) for (const e of x.E) {
  const xs0 = e.x - E.camX(e.ts) - E.HX, xs1 = e.x - E.camX(e.ts + .25) - E.HX; if (Math.min(xs0, xs1) > 56 || Math.max(xs0, xs1) < -56) continue; menaces++;
  if (e.ts - e.ta + 1e-6 < .25 + descente(e.y + 14 + 12)) mauvais.push("nuit " + (x.k + 1) + " : éclair annoncé trop tard");
  let libres = [[e.y + 14 + 6, 640 - 16 - 6]];
  for (const o of x.O) { if (o.k !== "chauve" || Math.abs(o.x - e.x) > 26 + 30 + 30) continue; const h1 = o.y - o.amp - 20, h2 = o.y + o.amp + 20, nv = [];
    for (const [a, b] of libres) { if (h2 <= a || h1 >= b) nv.push([a, b]); else { if (h1 > a) nv.push([a, h1]); if (h2 < b) nv.push([h2, b]); } } libres = nv; }
  if (!libres.some(([a, b]) => b - a >= 60)) mauvais.push("nuit " + (x.k + 1) + " : plus de place sous un éclair"); }
ok(menaces > 40 && !mauvais.length, "sous chacun des " + menaces + " éclairs qui peuvent toucher le hibou (40 nuits) : au moins 60 de haut libres, et l'annonce laisse le temps de redescendre depuis tout en haut (0,25 s de réaction comprise)", mauvais.slice(0, 5));
const sansFenetre = N.map(x => { const O = x.O.filter(o => (o.k === "lettre" && !o.boucle) || o.k === "tour" || o.k === "fenetre"); let groupes = 0, sans = 0, ouvert = false, der = -1e9;
  for (const o of O) { if (o.k === "lettre") { if (o.x - der > 120) { if (ouvert) sans++; groupes++; ouvert = true; } der = o.x; } else ouvert = false; } return { sans, groupes }; });
ok(sansFenetre.every(x => x.sans <= .2 * x.groupes), "presque toujours une fenêtre entre deux paquets de lettres (au plus 1 paquet sur 5 sans fenêtre avant le suivant, comme la 1re nuit : " + sansFenetre[0].sans + " sur " + sansFenetre[0].groupes + ")", sansFenetre.map(x => x.sans + "/" + x.groupes).join(" "));
ok(N.every(x => x.T.filter(o => o.k === "poutre").every((o, i, a) => !i || o.h - a[i - 1].h >= 185 * .9 - 1) && x.trou >= 105), "la tour : des poutres jamais plus rapprochées que 166, un trou jamais plus étroit que 105 (le hibou y passe à l'aise)");

// 3. le pilote « humain parfait », 10 minutes
const t0 = Date.now(), S = E.nouvelleS(), hp = E.pilote("humain"); let pas = 0;
const parNuit = {}; let dernier = 0;
while (!S.fini && S.t < 600) { E.etape(S, E.PAS, hp(S)); S.ev.length = 0; pas++; const k = E.nuitDe(S.t); if (k !== dernier) { parNuit[dernier] = S.livrees; dernier = k; } }
const fin = S.t, pts = S.livrees, chocs = S.journal.filter(j => j[0] === "choc").map(j => [Math.round(j[1]), j[2]]);
console.log("   humain parfait, 10 minutes : " + pts + " points, " + S.lettres + " lettres livrées, " + (S.nuit + 1) + " nuits, " + S.chocs + " plume(s) perdue(s), calcul " + ((Date.now() - t0) / 1000).toFixed(1) + " s");
ok(fin >= 600 && !S.fini && S.nuit >= 6, "le pilote « humain parfait » vole 10 minutes sans finir : " + (S.nuit + 1) + " nuits traversées, " + pts + " points", { fin, nuit: S.nuit });
ok(S.chocs === 0, "rien n'est impossible : en 10 minutes (jusqu'à la 7e nuit, ×" + f2(E.niveau(S.nuit).fv) + "), l'humain parfait ne perd AUCUNE plume", chocs);
const liv = E.coderLiv(S.liv), ch = E.coderChocs(S.chocT); E.finirS(S, "arret");
ok(E.rejouerTournee(liv, ch) === pts && E.rejouerTournee(liv.slice(0, -1) + "Z", ch) === -1, "le score recalculé depuis le carnet de vol (comme le serveur) = " + pts + " ; un gain trafiqué est rejeté");
const tr = E.coderTrace(S.trace); ok(tr && tr.dt === .25 && tr.c.length <= 8000 && tr.c.length / 2 * tr.dt >= 599, "son chemin (10 min) : " + tr.c.length + " caractères, une position par " + tr.dt + " s", tr && tr.c.length);
const rythme = pts / 600; ok(rythme < 2.7 / 1.5, "son rythme : " + f2(rythme) + " point par seconde, loin du maximum accepté par le serveur (2,7)");

// 4. une très longue tournée : la mémoire ne grossit pas
if (!rapide) { const L = E.nouvelleS(), pl = E.pilote("humain"); let maxO = 0, maxE = 0, maxT = 0, m0 = 0;
  while (!L.fini && L.t < 1800) { E.etape(L, E.PAS, pl(L)); L.ev.length = 0; maxO = Math.max(maxO, L.P.O.length); maxE = Math.max(maxE, L.P.E.length); maxT = Math.max(maxT, Object.keys(L.P.T).length); if (!m0 && L.t > 300) m0 = L.P.O.length; }
  const trL = E.coderTrace(L.trace);
  console.log("   humain parfait, 30 minutes : " + L.livrees + " points, " + (L.nuit + 1) + " nuits, " + L.chocs + " plume(s) perdue(s)" + (L.fini ? " (fini : " + L.pourquoi + ")" : ""));
  ok(L.t >= 1800 && L.chocs <= 2, "30 minutes de vol (20 nuits) : l'humain parfait ne perd que " + L.chocs + " plume(s), il vole toujours", L.journal.filter(j => j[0] === "choc").map(j => [Math.round(j[1]), j[2]]));
  ok(maxO < 1200 && maxE < 40 && maxT <= 3, "la mémoire ne grossit pas : au plus " + maxO + " objets, " + maxE + " éclairs et " + maxT + " tours gardés à la fois (le parcours passé est oublié)", { maxO, maxE, maxT });
  ok(trL.c.length <= 8000 && trL.dt === .5 && E.rejouerTournee(E.coderLiv(L.liv), E.coderChocs(L.chocT)) === L.livrees, "le chemin de 30 minutes est espacé (une position par " + trL.dt + " s, " + trL.c.length + " caractères) ; le carnet tombe juste (" + L.livrees + ")"); }

// 5. le serveur (dépôt privé à côté) : mêmes points, chemin cohérent
{ const RAC = process.env.APP_SCRIPTS || path.join(__dirname, "..", "..", "app_scripts"), f = path.join(RAC, "versus", "Hibou.js");
  if (fs.existsSync(f)) { const srv = {}; vm.createContext(srv); vm.runInContext(fs.readFileSync(f, "utf8") + "\nthis.R = vsHibRejouer_; this.Co = vsHibCoherent_; this.Tr = vsHibTrace_; this.MAX = VS_HIB_MAX; this.LIV = VS_HIB_LIV_NUIT; this.RY = VS_HIB_RYTHME;", srv);
    const essais = [["humain", 1, 600]].concat(["bon", "moyen", "debutant"].map((n, i) => [n, 3 + i, 1800])), res = [];
    for (const [niv, g, tm] of essais) { const r = E.simuler(niv, g, tm), R = srv.R(r.liv, r.ch), T = srv.Tr(r.trace); res.push({ niv, pts: r.lettres, srv: R && R.pts, coh: T ? srv.Co(T) : "illisible", nuit: R && R.parNuit, d: T && T.c.length / 2 * T.dt }); }
    ok(res.every(x => x.srv === x.pts && x.coh === "" && x.nuit <= srv.LIV && x.pts <= srv.RY * x.d), "le serveur recalcule exactement les mêmes points et trouve le chemin cohérent (humain parfait, bon, moyen, débutant)", res);
    ok(srv.MAX >= 3 * pts, "le plafond absolu du serveur (" + srv.MAX + ") vaut au moins 3 fois ce que fait l'humain parfait en 10 minutes (" + pts + ")"); }
  else console.log("IGNORÉ : dépôt privé introuvable, serveur non comparé"); }

// 6. les paliers communs (pilotes automatiques ; le serveur : 120 / 300 / 580 par pilote, soit 600 / 1 500 / 2 900 à cinq)
if (!rapide) { const R = {}, n = 24; for (const niv of ["bon", "moyen", "debutant"]) { R[niv] = []; for (let g = 1; g <= n; g++) R[niv].push(E.simuler(niv, g * 13 + 5, 1800).lettres); }
  const mDe = (L, k) => { let s = 0, c = 0; for (let i = 0; i + k <= L.length; i += k) { s += Math.max(...L.slice(i, i + k)); c++; } return Math.round(s / c); };
  const groupe = k => mDe(R.bon, k) + 2 * mDe(R.moyen, k) + 2 * mDe(R.debutant, k), PAL = [600, 1500, 2900];
  console.log("   paliers (1 bon, 2 moyens, 2 débutants) : une tournée chacun " + groupe(1) + ", la meilleure de 2 : " + groupe(2) + ", de 3 : " + groupe(3) + ", de 4 : " + groupe(4) + ", de 6 : " + groupe(6));
  ok(groupe(1) >= PAL[1] && groupe(1) < PAL[2] && groupe(4) >= PAL[2] && groupe(2) < PAL[2], "une tournée chacun : palier 2, pas le trophée ; la meilleure de 3 à 4 tournées chacun : le trophée (" + PAL.join(" / ") + ")"); }
console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
