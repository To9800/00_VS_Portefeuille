/* Test (02/12/2026) · 🦩 le parcours du croquet de la Reine (js/14-croquet.js) sans navigateur : chaque trou reste faisable, la partie finit toujours.
   1. trous 1 à 45 : aucune rose ni haie sur le départ ou sur un arceau ; chaque arceau peut être passé d'un coup depuis le départ
      (ou depuis le passage de la haie à contourner) ;
   2. le même parcours pour tous (deux constructions identiques) ; les arceaux ne descendent jamais sous 40 de large ;
   3. pilotes automatiques (parfait / moyen / débutant, quelques parties chacun) : ils finissent TOUS par perdre leurs 3 vies, aux trous attendus ;
      le score recalculé depuis les coups (ce que fait le serveur) est exactement le score affiché.
   Lancer : node outils-tests/tcroquet-parcours.js   (RAPIDE=1 : moins de parties) */
const vm = require("vm"), fs = require("fs"), path = require("path");
const charger = () => { const sb = { console, Math, Date, Float32Array, Uint8Array, __CQ_TEST: true }; sb.window = sb; vm.createContext(sb); vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "js", "14-croquet.js"), "utf8"), sb); return sb; };
const sb = charger(), E = sb.__CQ_MOTEUR, ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 300))); };
const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_", decoupe = c => { const o = []; for (let i = 0; i < c.length; i += 3) o.push([B64.indexOf(c[i]), B64.indexOf(c[i + 1]), B64.indexOf(c[i + 2])]); return o; };
const rapide = !!process.env.RAPIDE, N = rapide ? 30 : 45;
const mauvais = [];
for (let n = 1; n <= N; n++) { const r = E.faisable(n); if (r.pb.length || !r.ok.every(Boolean)) mauvais.push(n + " : " + (r.pb.join(", ") || "arceau impossible " + r.ok.map(x => x ? "✓" : "✗").join(""))); }
ok(!mauvais.length, "trous 1 à " + N + " : rien sur le départ ni sur un arceau, chaque arceau passable d'un coup", mauvais);
const deborde = [];
for (let n = 1; n <= 60; n++) for (const a of E.trouDe(n).A) { const ex = Math.abs(Math.cos(a.ang)) * a.l / 2 + 4, ey = Math.abs(Math.sin(a.ang)) * a.l / 2 + 4;
  for (const x0 of [a.x0].concat(a.saute ? [Math.max(60, Math.min(300, a.x0 + a.saute))] : [])) { const bx = a.axe === "y" ? 0 : a.bouge, by = a.axe === "y" ? a.bouge : 0;
    if (x0 - bx - ex < 20 || x0 + bx + ex > 340 || a.y0 - by - ey < 20 || a.y0 + by + ey > 580) deborde.push(n); } }
ok(!deborde.length, "trous 1 à 60 : un arceau qui danse ou qui saute reste toujours dans le terrain (jamais dans la haie du bord)", [...new Set(deborde)]);
const autre = charger().__CQ_MOTEUR;
ok([5, 9, 17, 33, 44].every(n => JSON.stringify(E.trouDe(n)) === JSON.stringify(autre.trouDe(n))), "le parcours est le même pour tous (graine fixe par trou)");
ok([60, 80, 120].every(n => E.trouDe(n).A.length === 3 && E.trouDe(n).A.every(a => a.l >= 40)), "sans fin : les trous 60, 80, 120 existent, arceaux jamais plus étroits que 40");
const cibles = { parfait: [22, 38], moyen: [9, 16], debutant: [4, 9] }, parties = rapide ? { parfait: 2, moyen: 3, debutant: 6 } : { parfait: 4, moyen: 6, debutant: 12 };
for (const niv of Object.keys(cibles)) {
  const r = []; for (let g = 1; g <= parties[niv]; g++) r.push(sb.__CQ_SIM(niv, g * 7 + 1));
  const trous = r.map(x => x.trou).sort((a, b) => a - b), med = (trous[(trous.length - 1) >> 1] + trous[trous.length >> 1]) / 2;
  ok(r.every(x => x.pourquoi === "vies"), niv + " : chaque partie finit (3 vies perdues), jamais une partie sans fin", r.map(x => x.pourquoi));
  ok(med >= cibles[niv][0] && med <= cibles[niv][1], niv + " : perd ses vies vers le trou " + med + " (médiane ; parties : " + trous.join(", ") + ")", trous);
  ok(r.every(x => sb.__CQ_TRACE.rejouer(decoupe(x.coups)) === x.pts), niv + " : le score recalculé depuis les coups (comme le serveur) = le score affiché");
}
console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
