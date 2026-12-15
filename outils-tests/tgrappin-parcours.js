/* Test (08/12/2026) · 🪝 le grappin (js/31-grappin.js) sans navigateur : « toujours faisable, jamais sans fin ».
   1. le moteur : que des entiers, le même parcours pour tous (deux moteurs chargés à part = exactement les mêmes toits, anneaux, Titans) ;
   2. les nouveautés arrivent une à une, vite : Titans, gaz, vent, le grand Mur, anneaux rouillés, puis tout accélère ;
      taper sans arrêt ne mène pas loin (une touche de trop enraye le grappin) ;
   3. pilote « sans faute » (il voit tout tout de suite, une touche toutes les 0,1 s) : jamais une vie perdue avant 1 min 30 → jamais une situation impossible
      (seuil abaissé de 2 min 30 à 1 min 30 le 09/12/2026 : le jeu exige maintenant de lâcher au bon moment, et le gaz finit par manquer) ;
   4. pilote « humain parfait » (0,25 s pour voir, une touche toutes les 0,18 s), aux étages 0, 2 et 4 : aucune vie perdue avant 45 s, mais il finit
      TOUJOURS par perdre (et le « sans faute » aussi) ;
   5. pilotes bon / moyen / débutant : durées visées (débutant 35-50 s, moyen 55-75 s, bon 90-150 s, médianes), chaque course finit, les mètres rejoués
      depuis les gestes (ce que fait le serveur) sont exactement ceux affichés ; distances (pour régler les 4 paliers du Mur à réparer) ;
   6. les étages (Théo, 09/12/2026) : mêmes débuts à tous les étages, « sans étage » = étage 0, le robot « bourrin » (tape sans regarder, 2 à 10 fois
      par seconde ou au hasard) n'atteint jamais le 1er palier et fait moins d'un quart d'un moyen appliqué À CHAQUE étage, et un bon pilote recule
      quand l'étage monte (tableau bourrin / moyen / bon par étage).
   Lancer : node outils-tests/tgrappin-parcours.js   (RAPIDE=1 : moins de courses) */
const vm = require("vm"), fs = require("fs"), path = require("path");
const SRC = fs.readFileSync(path.join(__dirname, "..", "js", "31-grappin.js"), "utf8");
const charger = () => { const sb = { console, Math, Date, Object, navigator: { webdriver: true } }; sb.window = sb; vm.createContext(sb); vm.runInContext(SRC, sb); return sb; };
const sb = charger(), M = sb.__GRP_MOTEUR, FX = M.FX, ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); };
const rapide = !!process.env.RAPIDE, med = a => { const b = a.slice().sort((x, y) => x - y); return b[b.length >> 1]; };
const moteur = SRC.slice(SRC.indexOf("/* 🪝 <<MOTEUR-GRAPPIN"), SRC.indexOf("/* MOTEUR-GRAPPIN>> */"));

console.log("— 1. Le moteur —");
{ const code = moteur.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "").replace("const PAS = 1 / 60,", "const").replace(/function coder\(L\)[\s\S]*?\n  function lire\(/, "");
  ok(moteur.length > 5000 && !/Math\.(sin|cos|tan|exp|log|pow|atan|random|sqrt|hypot|round|floor|ceil)\b|\bDate\b|\bperformance\b|\d\.\d/.test(code), "le moteur n'utilise que des entiers (aucun sinus, racine de la bibliothèque, arrondi, nombre à virgule, hasard ni horloge) : le même calcul sur Chrome, Firefox, Safari et au serveur"); }
{ const M2 = charger().__GRP_MOTEUR; M.assez(60000 * FX); M2.assez(60000 * FX);
  const pr = P => JSON.stringify([P.toits.filter(T => T.x0 < 60000 * FX), P.acc.filter(A => A.x < 60000 * FX), P.titans.filter(T => T.x < 60000 * FX), P.bonb.filter(B => B.x < 60000 * FX), P.vents.filter(V => V.x0 < 60000 * FX)]);
  ok(pr(M.P) === pr(M2.P) && M.P.acc.length > 150, "deux moteurs chargés à part : exactement le même parcours (toits, " + M.P.acc.filter(A => A.x < 60000 * FX).length + " anneaux, Titans, bonbonnes, vent) : le même pour tous"); }

console.log("— 2. Les nouveautés, une à une —");
{ const ex = sb.__GRP_SIM("exact", 7, 240), R = M.lireGestes(ex.gestes), S = M.nouvelle(), Q = {}; let k = 0;
  const note = (c, t) => { if (Q[c] === undefined) Q[c] = +(t / 60).toFixed(1); }, vit = [];
  const devant = S => S.x + 270 * FX;
  while (S.t < R[R.length - 1][0] && !S.fin) { const g = k < R.length - 1 && R[k][0] === S.t + 1 ? R[k++][1] : -1; M.pas(S, g); S.ev.length = 0;
    const i = M.depuis(M.P.titans, S.x, "x"); if (i < M.P.titans.length && M.P.titans[i].x < devant(S)) note("titan", S.t);
    if (S.x >= M.D_GAZ * FX) note("gaz", S.t); if (M.vent(S)) note("vent", S.t);
    if (M.P.toits.some(T => T.k === 2 && T.x0 - 800 * FX < devant(S))) note("mur", S.t);
    for (let j = M.depuis(M.P.acc, S.x, "x"); j < M.P.acc.length && M.P.acc[j].x < devant(S); j++) if (M.P.acc[j].c === 1) note("rouille", S.t);
    if (S.x >= (M.D_VITE + 10000) * FX) note("vite", S.t);
    if (S.t % 1200 === 0) vit.push(Math.round((S.x - (vit.x || 0)) / FX)), vit.x = S.x; }
  ok(Q.titan < 15 && Q.gaz < 25 && Q.vent < 35 && Q.mur < 40 && Q.rouille < 55 && Q.vite < 60, "une nouveauté à la fois, vite : 1er Titan à " + Q.titan + " s, le gaz à " + Q.gaz + " s, le vent à " + Q.vent + " s, le grand Mur à " + Q.mur + " s, les anneaux rouillés à " + Q.rouille + " s, ça accélère à " + Q.vite + " s", Q);
  ok(Q.gaz > Q.titan && Q.vent > Q.gaz && Q.mur > Q.vent && Q.rouille > Q.mur && Q.vite > Q.rouille && Q.titan >= 7, "dans l'ordre, jamais deux d'un coup, et rien de nouveau dans les 7 premières secondes, même au plus vite (le temps d'apprendre le geste ; un joueur qui découvre arrive au 1er Titan plus tard)", Q);
  ok(vit.length >= 6 && vit[vit.length - 1] > vit[1] * 1.4, "la course accélère : " + vit.map(v => Math.round(v / 20 / 40 * 10) / 10).join(" → ") + " m/s (par tranches de 20 s)", vit); }
{ const aveugle = per => { const S = M.nouvelle(); while (!S.fin && S.t < 300 * 60) { M.pas(S, S.t % per === 0 ? M.G_TIR : -1); S.ev.length = 0; } return M.bilan(S); };
  const R = aveugle(6), R2 = aveugle(11);
  ok(R && R.fin && R.duree < 60 && R2 && R2.fin && R2.duree < 60, "taper sans arrêt (10 ou 5 fois par seconde, sans regarder) : 3 vies perdues en " + Math.round(R.duree) + " s et " + Math.round(R2.duree) + " s (une touche de trop enraye le grappin : il faut viser)", { R, R2 }); }

console.log("— 3. Le pilote « sans faute » : jamais une situation impossible —");
{ const NB = rapide ? 3 : 6, r = []; for (let g = 0; g < NB; g++) r.push(sb.__GRP_SIM("exact", g + 1, 1500));
  const prem = r.map(x => x.pertes[0] || 1500);
  ok(Math.min(...prem) >= 90, NB + " courses : il ne perd jamais une vie avant " + Math.round(Math.min(...prem)) + " s (médiane " + Math.round(med(prem)) + " s) : tout ce qui arrive est toujours faisable", prem.map(Math.round));
  ok(r.every(x => x.fin && x.duree < 1500), "même lui finit TOUJOURS par tomber : de " + Math.round(Math.min(...r.map(x => x.duree))) + " à " + Math.round(Math.max(...r.map(x => x.duree))) + " s (après " + M.D_FIN * FX / M.METRE + " m, au bout de la ville, plus de gaz qui revient : la course ne peut pas durer sans fin)", r.map(x => Math.round(x.duree)));
  ok(r.every(x => M.rejouer(x.gestes, 1e8).m === x.m), "ses gestes rejoués (comme au serveur) redonnent exactement ses mètres"); }

console.log("— 4. Le pilote « humain parfait » (0,25 s pour voir, une touche toutes les 0,18 s), à chaque étage —");
{ const N = sb.__GRP_NIVEAUX.parfait; ok(N.lat === 15 && N.pas === 11 && !N.err, "il voit chaque anneau 0,25 s après qu'il entre à l'écran et touche au plus toutes les 0,18 s, sans erreur", N); }
for (const e of rapide ? [0, M.ETAGES] : [0, 2, M.ETAGES]) {
  const NB = rapide ? 3 : 6, r = []; for (let g = 0; g < NB; g++) r.push(sb.__GRP_SIM("parfait", g * 7 + 1, 1200, e));
  const prem = r.map(x => x.pertes[0] || 1200);
  ok(Math.min(...prem) >= 45, "étage " + e + ", " + NB + " courses : aucune vie perdue avant 45 s (la première au plus tôt à " + Math.min(...prem).toFixed(1) + " s, médiane " + Math.round(med(prem)) + " s)", prem.map(Math.round));
  ok(r.every(x => x.fin && x.duree < 1200), "étage " + e + " : il finit TOUJOURS par perdre : de " + Math.round(Math.min(...r.map(x => x.duree))) + " à " + Math.round(Math.max(...r.map(x => x.duree))) + " s (médiane " + Math.round(med(r.map(x => x.duree))) + " s, " + med(r.map(x => x.m)) + " m)", r.map(x => Math.round(x.duree)));
  ok(r.every(x => x.gestes.length < 120000), "étage " + e + " : ses gestes tiennent dans la limite du serveur (au plus " + Math.max(...r.map(x => x.gestes.length)) + " caractères sur 120 000)");
}

console.log("— 5. Les autres pilotes (durées visées, réglage des paliers du Mur) —");
/* durées visées (médianes, étage 0) : débutant 35-50 s, moyen 55-75 s, bon 90-150 s */
const VISE = { debutant: [35, 50], moyen: [55, 75], bon: [90, 150] }, NB = rapide ? 9 : 15, SC = {};
for (const niv of ["debutant", "moyen", "bon"]) {
  const r = []; for (let g = 0; g < NB; g++) r.push(sb.__GRP_SIM(niv, g * 7 + 1, 900));
  ok(r.every(x => x.fin), niv + " : chaque course finit (3 vies perdues), aucune sans fin");
  ok(r.every(x => M.rejouer(x.gestes, 1e8).m === x.m && M.rejouer(x.gestes, 1e8, 0).m === x.m), niv + " : les mètres rejoués depuis les gestes (comme le serveur, sans étage ou à l'étage 0) = les mètres affichés");
  const d = med(r.map(x => x.duree)); SC[niv] = med(r.map(x => x.m));
  ok(d >= VISE[niv][0] && d <= VISE[niv][1], niv + " : durée médiane " + Math.round(d) + " s (visé " + VISE[niv].join("-") + " s) ; " + Math.round(Math.min(...r.map(x => x.duree))) + " à " + Math.round(Math.max(...r.map(x => x.duree))) + " s ; médiane " + SC[niv] + " m", r.map(x => Math.round(x.duree)));
}
const P = PALIERS_SERVEUR();
/* règle B (15/12/2026) : parts plus basses, le frein est le plafond (1,25 × la part, pas avant le 8 ; 15/12 : en 8 jours) */
ok(SC.debutant >= P[0] && SC.moyen >= P[1] && SC.bon >= P[3], "les 4 paliers du Mur (" + P.join(" / ") + " m par pilote ; part comptée plafonnée à 1,25 fois, pas avant le 8) : un débutant rebouche au moins sa part du 1er pan en une course, un moyen au moins celle du 2e, un bon le Mur entier (médianes " + [SC.debutant, SC.moyen, SC.bon].join(" / ") + " m)", SC);

console.log("— 6. Les étages : le parcours se durcit à chaque palier commun atteint —");
{ const ex = sb.__GRP_SIM("moyen", 3, 900), R = M.lireGestes(ex.gestes), A = M.nouvelle(0), B = M.nouvelle(M.ETAGES), Z = M.nouvelle(); let k = 0, pareil = true, avant = 0;
  while (A.t < R[R.length - 1][0] && !A.fin && !B.fin) { const g = k < R.length - 1 && R[k][0] === A.t + 1 ? R[k++][1] : -1; M.pas(A, g); M.pas(B, g); M.pas(Z, g); A.ev.length = B.ev.length = Z.ev.length = 0;
    if (A.x < M.D_GAZ * FX) { if (A.x !== B.x || A.y !== B.y || A.gaz !== B.gaz || A.vies !== B.vies) pareil = false; else avant = A.t; }
    if (A.x !== Z.x || A.y !== Z.y) pareil = pareil && false; }
  ok(pareil && avant > 15 * 60, "les débuts sont exactement les mêmes à tous les étages (les mêmes gestes donnent la même course jusqu'au gaz, " + Math.round(avant / 60) + " s : on apprend le geste), et « sans étage » = étage 0");
  ok(M.rejouer(ex.gestes, 1e8, M.ETAGES) === null || M.rejouer(ex.gestes, 1e8, M.ETAGES).m !== ex.m, "après le gaz, l'étage change vraiment la course (les mêmes gestes ne donnent plus les mêmes mètres) : le serveur rejoue avec l'étage fixé au départ"); }
{ const M2 = charger().__GRP_MOTEUR, S0 = M2.nouvelle(0), S9 = M2.nouvelle(99), Sm = M2.nouvelle(-3);
  ok(S9.e === M.ETAGES && Sm.e === 0 && S0.e === 0, "l'étage est borné de 0 à " + M.ETAGES + " (un étage farfelu ne casse rien)"); }
{ const tab = [], BMAX = {}, MOY = {}, BON = {}, NBe = rapide ? 5 : 9;
  /* le robot « bourrin » : il tape sans regarder, à cadence fixe (2 à 10 fois par seconde) ou au hasard (en moyenne 3 fois par seconde) */
  const alea = s => { let a = s | 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const bourrin = (cad, graine, e) => { const r = alea(graine), S = M.nouvelle(e); let proch = 1 + Math.floor(r() * 30);
    while (!S.fin && S.t < 600 * 60) { let g = -1; if (S.t + 1 >= proch) { g = M.G_TIR; proch = S.t + 1 + (cad ? Math.round(60 / cad) : Math.max(4, Math.round(-Math.log(1 - r()) * .3 * 60))); } M.pas(S, g); S.ev.length = 0; }
    return M.bilan(S); };
  for (let e = 0; e <= M.ETAGES; e++) {
    let mx = 0; for (const cad of [2, 3, 4, 5, 6, 8, 10, 0]) for (let g = 1; g <= (cad ? 3 : 12); g++) mx = Math.max(mx, bourrin(cad, g * 13, e).m);
    const mo = [], bo = []; for (let g = 0; g < NBe; g++) { mo.push(sb.__GRP_SIM("moyen", g * 7 + 1, 900, e).m); bo.push(sb.__GRP_SIM("bon", g * 7 + 1, 900, e).m); }
    BMAX[e] = mx; MOY[e] = med(mo); BON[e] = med(bo); tab.push("étage " + e + " : bourrin ≤ " + mx + " m · moyen " + MOY[e] + " m · bon " + BON[e] + " m");
    ok(mx < P[0] && mx * 4 < MOY[e], "étage " + e + " : taper sans regarder (2 à 10 fois par seconde, ou au hasard) ne mène pas loin : au mieux " + mx + " m, jamais le 1er palier (" + P[0] + " m) et moins d'un quart d'un pilote moyen appliqué (" + MOY[e] + " m, soit " + Math.round(mx * 100 / MOY[e]) + " %)", { mx, moyen: MOY[e] }); }
  console.log("   " + tab.join("\n   "));
  ok(BON[M.ETAGES] < BON[0] * .85 && BON[2] <= BON[0], "plus l'étage est haut, plus c'est dur pour un bon pilote : " + Object.values(BON).join(" → ") + " m (médianes)", BON); }
console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
/** les paliers par pilote, lus dans le dépôt privé s'il est à côté (APP_SCRIPTS), sinon ceux écrits ici (les mêmes) */
function PALIERS_SERVEUR() { const f = path.join(process.env.APP_SCRIPTS || path.join(__dirname, "..", "..", "app_scripts"), "versus", "Grappin.js");
  if (fs.existsSync(f)) { const m = fs.readFileSync(f, "utf8").match(/VS_GRP_PAR_PILOTE = \[([\d, ]+)\]/); if (m) return m[1].split(",").map(Number); }
  return [250, 400, 500, 650]; }
