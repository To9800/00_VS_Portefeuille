/* Test (08/12/2026) · 🪝 le grappin (js/31-grappin.js) sans navigateur : « toujours faisable, jamais sans fin ».
   1. le moteur : que des entiers, le même parcours pour tous (deux moteurs chargés à part = exactement les mêmes toits, anneaux, Titans) ;
   2. les nouveautés arrivent une à une, vite : Titans, gaz, vent, le grand Mur, anneaux rouillés, puis tout accélère ;
      taper sans arrêt ne mène pas loin (chaque touche dans le vide coûte du gaz) ;
   3. pilote « sans faute » (il voit tout tout de suite, une touche toutes les 0,1 s) : jamais une vie perdue avant 2 min 30 → jamais une situation impossible ;
   4. pilote « humain parfait » (0,25 s pour voir, une touche toutes les 0,18 s) : aucune vie perdue avant 45 s, mais il finit TOUJOURS par perdre
      (et le « sans faute » aussi) ;
   5. pilotes bon / moyen / débutant : durées visées (débutant 35-50 s, moyen 55-75 s, bon 90-150 s, médianes), chaque course finit, les mètres rejoués
      depuis les gestes (ce que fait le serveur) sont exactement ceux affichés ; distances (pour régler les 4 paliers du Mur à réparer).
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
  ok(Q.gaz > Q.titan && Q.vent > Q.gaz && Q.mur > Q.vent && Q.rouille > Q.mur && Q.vite > Q.rouille && Q.titan >= 8, "dans l'ordre, jamais deux d'un coup, et rien de nouveau dans les 8 premières secondes (le temps d'apprendre le geste)", Q);
  ok(vit.length >= 6 && vit[vit.length - 1] > vit[1] * 1.4, "la course accélère : " + vit.map(v => Math.round(v / 20 / 40 * 10) / 10).join(" → ") + " m/s (par tranches de 20 s)", vit); }
{ const aveugle = per => { const S = M.nouvelle(); while (!S.fin && S.t < 300 * 60) { M.pas(S, S.t % per === 0 ? M.G_TIR : -1); S.ev.length = 0; } return M.bilan(S); };
  const R = aveugle(6), R2 = aveugle(11);
  ok(R && R.fin && R.duree < 60 && R2 && R2.fin && R2.duree < 60, "taper sans arrêt (10 ou 5 fois par seconde, sans regarder) : 3 vies perdues en " + Math.round(R.duree) + " s et " + Math.round(R2.duree) + " s (chaque touche dans le vide coûte du gaz : il faut viser)", { R, R2 }); }

console.log("— 3. Le pilote « sans faute » : jamais une situation impossible —");
{ const NB = rapide ? 3 : 8, r = []; for (let g = 0; g < NB; g++) r.push(sb.__GRP_SIM("exact", g + 1, 1500));
  const prem = r.map(x => x.pertes[0] || 1500);
  ok(Math.min(...prem) >= 150, NB + " courses : il ne perd jamais une vie avant " + Math.round(Math.min(...prem)) + " s (médiane " + Math.round(med(prem)) + " s) : tout ce qui arrive est toujours faisable", prem.map(Math.round));
  ok(r.every(x => x.fin && x.duree < 1500), "même lui finit TOUJOURS par tomber : de " + Math.round(Math.min(...r.map(x => x.duree))) + " à " + Math.round(Math.max(...r.map(x => x.duree))) + " s (la course ne peut pas durer sans fin)", r.map(x => Math.round(x.duree)));
  ok(r.every(x => M.rejouer(x.gestes, 1e8).m === x.m), "ses gestes rejoués (comme au serveur) redonnent exactement ses mètres"); }

console.log("— 4. Le pilote « humain parfait » (0,25 s pour voir, une touche toutes les 0,18 s) —");
{ const N = sb.__GRP_NIVEAUX.parfait; ok(N.lat === 15 && N.pas === 11 && !N.err, "il voit chaque anneau 0,25 s après qu'il entre à l'écran et touche au plus toutes les 0,18 s, sans erreur", N); }
{ const NB = rapide ? 4 : 12, r = []; for (let g = 0; g < NB; g++) r.push(sb.__GRP_SIM("parfait", g * 7 + 1, 1200));
  const prem = r.map(x => x.pertes[0] || 1200);
  ok(Math.min(...prem) >= 45, NB + " courses : aucune vie perdue avant 45 s (la première au plus tôt à " + Math.min(...prem).toFixed(1) + " s, médiane " + Math.round(med(prem)) + " s)", prem.map(Math.round));
  ok(r.every(x => x.fin && x.duree < 1200), "il finit TOUJOURS par perdre : de " + Math.round(Math.min(...r.map(x => x.duree))) + " à " + Math.round(Math.max(...r.map(x => x.duree))) + " s (médiane " + Math.round(med(r.map(x => x.duree))) + " s, " + med(r.map(x => x.m)) + " m)", r.map(x => Math.round(x.duree)));
  ok(r.every(x => x.gestes.length < 120000), "ses gestes tiennent dans la limite du serveur (au plus " + Math.max(...r.map(x => x.gestes.length)) + " caractères sur 120 000)"); }

console.log("— 5. Les autres pilotes (durées visées, réglage des paliers du Mur) —");
const VISE = { debutant: [35, 50], moyen: [55, 75], bon: [90, 150] }, NB = rapide ? 9 : 21, SC = {};
for (const niv of ["debutant", "moyen", "bon"]) {
  const r = []; for (let g = 0; g < NB; g++) r.push(sb.__GRP_SIM(niv, g * 7 + 1, 900));
  ok(r.every(x => x.fin), niv + " : chaque course finit (3 vies perdues), aucune sans fin");
  ok(r.every(x => M.rejouer(x.gestes, 1e8).m === x.m), niv + " : les mètres rejoués depuis les gestes (comme le serveur) = les mètres affichés");
  const d = med(r.map(x => x.duree)); SC[niv] = med(r.map(x => x.m));
  ok(d >= VISE[niv][0] && d <= VISE[niv][1], niv + " : durée médiane " + Math.round(d) + " s (visé " + VISE[niv].join("-") + " s) ; " + Math.round(Math.min(...r.map(x => x.duree))) + " à " + Math.round(Math.max(...r.map(x => x.duree))) + " s ; médiane " + SC[niv] + " m", r.map(x => Math.round(x.duree)));
}
{ const P = PALIERS_SERVEUR();
  ok(SC.debutant >= P[0] && SC.debutant < P[1] && SC.moyen >= P[1] && SC.moyen < P[3] && SC.bon >= P[3], "les 4 paliers du Mur (" + P.join(" / ") + " m par pilote) : un débutant rebouche le 1er pan en une course, un moyen vise le 2e ou le 3e, un bon le Mur entier en une course (médianes " + [SC.debutant, SC.moyen, SC.bon].join(" / ") + " m)", SC); }
console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
/** les paliers par pilote, lus dans le dépôt privé s'il est à côté (APP_SCRIPTS), sinon ceux écrits ici (les mêmes) */
function PALIERS_SERVEUR() { const f = path.join(process.env.APP_SCRIPTS || path.join(__dirname, "..", "..", "app_scripts"), "versus", "Grappin.js");
  if (fs.existsSync(f)) { const m = fs.readFileSync(f, "utf8").match(/VS_GRP_PAR_PILOTE = \[([\d, ]+)\]/); if (m) return m[1].split(",").map(Number); }
  return [250, 450, 650, 900]; }
