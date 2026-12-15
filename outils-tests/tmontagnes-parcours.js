/* Test (02/12/2026) · 🪨 le parcours des montagnes flottantes (js/16-montagnes.js) sans navigateur : « toujours possible, jamais traître ».
   1. Pilote « humain parfait » sans erreur (réaction 0,25 s, il voit les rochers bouger) : 10 minutes de jeu, il ne perd JAMAIS une vie ;
   2. le même pilote avec l'erreur d'un très bon humain (12 ms) : 10 minutes ; toute vie perdue l'est par sa main (le saut était faisable : au moins
      W_SOL de durées d'appui consécutives qui atterrissent), jamais par un saut impossible ;
   3. vérification à la force brute, rocher par rocher (500 rochers, au-delà de 10 minutes de jeu) : pour 6 moments de départ différents (les rochers ne sont
      pas au même endroit), on essaie chaque durée d'appui de la première montée de la jauge : il y a toujours au moins W_SOL (70 ms) de suite qui atterrissent ;
      un rocher fissuré tient toujours assez longtemps : réaction + montée de la jauge jusqu'au haut de la fenêtre + au moins 0,5 s ;
   4. le même parcours pour tous ; pas de rocher fissuré avant le seuil ; aucun calcul qui dépende du navigateur (pas de sinus, d'exposant ni de hasard) ;
   5. pilotes bon / moyen / débutant : chaque partie finit, le score rejoué depuis les appuis (ce que fait le serveur) est exactement le score affiché ;
      durées et scores (pour régler les paliers) affichés.
   Lancer : node outils-tests/tmontagnes-parcours.js   (RAPIDE=1 : moins de rochers et de parties) */
const vm = require("vm"), fs = require("fs"), path = require("path");
const SRC = fs.readFileSync(path.join(__dirname, "..", "js", "16-montagnes.js"), "utf8");
const charger = () => { const sb = { console, Math, Date, Object, navigator: { webdriver: true } }; sb.window = sb; vm.createContext(sb); vm.runInContext(SRC, sb); return sb; };
const sb = charger(), M = sb.__MT_MOTEUR, ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); };
const rapide = !!process.env.RAPIDE, N = rapide ? 220 : 500, MIN = Math.floor(M.W_SOL / M.PAS);
const minDe = k => Math.min(MIN, Math.floor(M.fenMin(k) / M.PAS + 1e-9));   // 05/12 : au-delà du rocher LONG, la fenêtre sûre se resserre (jusqu'à 2 pas de temps)
const moteur = SRC.slice(SRC.indexOf("/* ⛰️ <<MOTEUR-MONTAGNES"), SRC.indexOf("/* MOTEUR-MONTAGNES>> */"));
ok(moteur.length > 1000 && !/Math\.(sin|cos|tan|exp|log|pow|atan|random)\b/.test(moteur.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "")), "le moteur n'utilise que + − × ÷ et la racine : le même calcul sur Chrome, Firefox, Safari et le serveur");

console.log("— 1 et 2. Le pilote « humain parfait », 10 minutes —");
const ex = sb.__MT_SIM("exact", 7, 600);
ok(ex.vies === 3 && ex.duree >= 599 && !ex.pertes.length, "sans erreur de la main : 10 minutes de jeu (" + ex.rec + " rochers, " + ex.pts + " points), AUCUNE vie perdue : chaque saut était faisable avec 0,25 s de réaction", { rec: ex.rec, pertes: ex.pertes });
ok(M.rejouer(ex.appuis, 1e7).pts === ex.pts, "ses appuis rejoués (comme au serveur) redonnent exactement " + ex.pts + " points");
for (const g of rapide ? [3] : [3, 11]) { const pa = sb.__MT_SIM("parfait", g, 1200);
  ok(pa.fin && pa.pertes.length >= 3 && pa.duree > 240, "avec l'erreur d'un très bon humain (12 ms) : il finit TOUJOURS par tomber (05/12), bien après un bon joueur : " + (pa.duree / 60).toFixed(1) + " min, " + pa.rec + " rochers, " + pa.pts + " points", { duree: pa.duree, rec: pa.rec });
  ok(pa.pertes.every(x => x.cause === "chute" && x.possible >= minDe(x.i + 1)), "chaque vie perdue l'est par sa main : le saut avait au moins " + MIN + " durées d'appui de suite qui atterrissaient (2 au-delà du rocher " + M.LONG + ", où la fenêtre se resserre) (" + pa.pertes.map(x => x.possible).join(", ") + ")", pa.pertes); }

console.log("— 3. Force brute : chaque saut, à chaque moment, reste faisable —");
const base = M.nouvelle(); M.roc(base, N + 3);
function issue(k, t0, d, h) {
  const S = M.nouvelle(); S.R = base.R; S.i = k; S.t = t0; S.etat = "sol"; let n = 0, parti = false;
  while (n++ < 3000) { const ap = n <= d ? false : S.etat === "sol" ? !parti : S.etat === "charge" ? S.h < h : false; M.pas(S, ap); if (S.ev.indexOf("saut") >= 0) parti = true;
    if (S.i > k) return 1; if (S.etat === "chute" || S.ev.indexOf("repose") >= 0) return 0; S.ev.length = 0; }
  return 0;
}
let pire = 1e9, pireK = -1, fragMarge = 1e9; const serres = [];
for (let k = 0; k < N; k++) {
  const o = base.R[k], n = base.R[k + 1], d = Math.ceil(M.REACTION / M.PAS);
  let minRun = 1e9;
  for (const t0 of [0, 97, 211, 333, 452, 571]) {
    const h0 = Math.max(1, Math.floor(n.lo / n.vit / M.PAS) - 2), h1 = Math.ceil(n.hi / n.vit / M.PAS) + 2; let run = 0, best = 0;
    for (let h = h0; h <= h1; h++) { if (issue(k, t0, d, h)) { run++; if (run > best) best = run; } else run = 0; }
    if (best < minRun) minRun = best;
  }
  if (minRun < pire) { pire = minRun; pireK = k; }
  if (minRun < minDe(k + 1)) serres.push([k, minRun]);
  if (o.fragile) { const marge = o.effrite * M.PAS - (M.REACTION + n.hi / n.vit); if (marge < fragMarge) fragMarge = marge; }
}
{ const R = base.R, n = (a, b, f) => R.slice(a, b).filter(f).length, mx = (a, b, f) => Math.max(...R.slice(a, b).map(f));
  ok(mx(400, N, o => Math.abs(o.vent)) > mx(100, 150, o => Math.abs(o.vent)) || N < 400, "après le rocher 150, le vent souffle encore un peu plus fort (" + Math.round(mx(100, 150, o => Math.abs(o.vent))) + " → " + Math.round(mx(Math.min(400, N - 50), N, o => Math.abs(o.vent))) + ")");
  // 15/12/2026 (règles 2) : après le rocher 150, les rochers bougent un quart de moins tous les 50 rochers, immobiles dès le 301e (la marge cachée par le mouvement disparaît)
  const bou = (a, b) => R.slice(a, b).reduce((t, o) => t + o.bouge + o.glisse + 60 * o.tourne, 0) / (b - a);   // le mouvement moyen
  ok(bou(151, 201) < bou(100, 150) && bou(201, 251) < bou(151, 201) && bou(251, 301) < bou(201, 251) && (N < 302 || bou(301, N) === 0) && M.nouvelle().v === 2 && M.nouvelle(1).v === 1,
    "15/12 : dès le rocher 151, les rochers bougent de moins en moins (" + [[100, 150], [151, 201], [201, 251], [251, 301]].map(([a, b]) => Math.round(bou(a, b))).join(" → ") + "), immobiles dès le 301e : la marge se resserre jusqu'à la fenêtre juste (règles 2 ; l'ancienne appli, règles 1, inchangée)"); }
{ const v1 = M.nouvelle(1), v2 = M.nouvelle(); M.roc(v1, 400); M.roc(v2, 400); const same = k => JSON.stringify(v1.R[k]) === JSON.stringify(v2.R[k]);
  ok(v1.R.slice(0, 151).every((o, k) => same(k)) && !same(320) && v1.R[320].bouge + v1.R[320].glisse + v1.R[320].tourne >= 0, "règles 1 et 2 : les 150 premiers rochers sont exactement les mêmes (une partie de l'ancienne appli qui n'est pas allée plus loin se rejoue pareil)"); }
ok(!serres.length, "rochers 0 à " + N + ", 6 moments de départ chacun : toujours au moins " + MIN + " durées d'appui de suite qui atterrissent (" + Math.round(M.W_SOL * 1000) + " ms ; au-delà du rocher " + M.LONG + ", la fenêtre se resserre lentement, jamais sous 2 pas) ; le plus serré : " + pire + " (" + Math.round(pire * M.PAS * 1000) + " ms, rocher " + pireK + ")", serres.slice(0, 10));
ok(fragMarge >= .5, "un rocher fissuré tient toujours : réaction 0,25 s + montée de la jauge + au moins " + fragMarge.toFixed(2) + " s de marge", fragMarge);

console.log("— 4. Le même parcours pour tous ; effritement après le seuil —");
const autre = charger().__MT_MOTEUR, B = autre.nouvelle(); autre.roc(B, 120);
ok(JSON.stringify(B.R.slice(0, 120)) === JSON.stringify(base.R.slice(0, 120)), "le parcours est le même pour tous (120 rochers identiques, graine fixe)");
const pf = base.R.findIndex(o => o.fragile);
ok(pf >= 12 && pf <= 18 && base.R.slice(0, pf).every(o => !o.fragile), "aucun rocher fissuré avant le n° " + pf + " (seuil " + M.SEUIL_FRAGILE + "), puis de plus en plus : " + [[0, 50], [50, 100], [200, 250]].map(([a, b]) => base.R.slice(a, b).filter(o => o.fragile).length).join(" → ") + " sur 50");

console.log("— 5. Les autres pilotes (réglage des paliers) —");
const D = rapide ? { bon: 2, moyen: 4, debutant: 6 } : { bon: 4, moyen: 10, debutant: 16 }, med = a => { const b = a.slice().sort((x, y) => x - y); return b[b.length >> 1]; };
for (const niv of Object.keys(D)) {
  const r = []; for (let g = 1; g <= D[niv]; g++) r.push(sb.__MT_SIM(niv, g * 31 + 7, 3600));
  ok(r.every(x => x.fin), niv + " : chaque partie finit (3 vies perdues), aucune sans fin");
  ok(r.every(x => M.rejouer(x.appuis, 1e8).pts === x.pts), niv + " : le score rejoué depuis les appuis (comme le serveur) = le score affiché");
  console.log("   " + niv + " : médiane " + med(r.map(x => x.pts)) + " points, " + (med(r.map(x => x.duree)) / 60).toFixed(1) + " min (parties : " + r.map(x => x.pts).join(", ") + ")");
}
console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
