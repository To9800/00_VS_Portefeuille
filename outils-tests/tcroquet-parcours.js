/* Test (02/12/2026) · 🦩 le parcours du croquet de la Reine (js/14-croquet.js) sans navigateur : chaque trou reste faisable, la partie finit toujours.
   1. trous 1 à 45 : aucune rose ni haie sur le départ ou sur un arceau ; chaque arceau peut être passé d'un coup depuis le départ
      (ou depuis le passage de la haie à contourner) ;
   2. le même parcours pour tous (deux constructions identiques) ; les arceaux ne descendent jamais sous 40 de large ;
   3. pilotes automatiques (parfait / moyen / débutant, quelques parties chacun) : ils finissent TOUS par perdre leurs 3 vies, aux trous attendus ;
      le score recalculé depuis les coups (ce que fait le serveur) est exactement le score affiché ;
   4. sans plafond (Théo, 02/12) : au-delà du trou 50 (arceaux à 40, jamais moins), la difficulté monte encore à chaque trou (arceaux plus vifs
      et plus amples, soldats plus rapides, roses plus près, brouillard plus serré), en restant faisable (trous 60, 80, 100, 150, 200) ;
   5. le pilote « humain parfait » (visée à 0,2° près, force à 1,5 % près, lâcher à 0,03 s près, il attend le bon moment) joue 10 minutes
      (vies sans fin, pour voir jusqu'où on va) : il n'est jamais bloqué, ses ratés augmentent avec les trous ; puis 3 minutes à partir du trou 120 ;
      une partie de plus de 63 trous se code et se rejoue (trou noté modulo 64, comme le serveur).
   Lancer : node outils-tests/tcroquet-parcours.js   (RAPIDE=1 : moins de parties, 4 minutes au lieu de 10) */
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
const cibles = { parfait: [12, 32],   // 15/12/2026 : arceaux plus vifs dès le trou 12 (le bon joueur s'arrête vers le trou 16, 2 min 30 ; le parfait vers le trou 20 au lieu du 25)
   // 16/12/2026 (Théo, réglage des durées) : dès le trou 9 (et les trous dessinés 5 à 8 plus vifs) : moyen ≈ 70 s (trou 8, avant 10-11), bon ≈ 2 min (trou 13), parfait ≈ 2 min (trou 13-15)
   moyen: [7, 12], debutant: [4, 9] }, parties = rapide ? { parfait: 2, moyen: 3, debutant: 6 } : { parfait: 4, moyen: 6, debutant: 12 };
for (const niv of Object.keys(cibles)) {
  const r = []; for (let g = 1; g <= parties[niv]; g++) r.push(sb.__CQ_SIM(niv, g * 7 + 1));
  const trous = r.map(x => x.trou).sort((a, b) => a - b), med = (trous[(trous.length - 1) >> 1] + trous[trous.length >> 1]) / 2;
  ok(r.every(x => x.pourquoi === "vies"), niv + " : chaque partie finit (3 vies perdues), jamais une partie sans fin", r.map(x => x.pourquoi));
  ok(med >= cibles[niv][0] && med <= cibles[niv][1], niv + " : perd ses vies vers le trou " + med + " (médiane ; parties : " + trous.join(", ") + ")", trous);
  ok(r.every(x => sb.__CQ_TRACE.rejouer(decoupe(x.coups)) === x.pts), niv + " : le score recalculé depuis les coups (comme le serveur) = le score affiché");
}
// 4. sans plafond : au-delà du trou 50, la difficulté continue de monter par d'autres moyens
const D = n => { const T = E.trouDe(n), A = T.A.filter(a => a.bouge); return { vit: A.length ? Math.max(...A.map(a => a.vit)) : 0, amp: A.length ? Math.max(...A.map(a => a.bouge)) : 0,
  sol: T.soldats.length ? Math.max(...T.soldats.map(x => x.v)) : 0, brume: T.brume, l: Math.min(...T.A.map(a => a.l)), roses: T.roses.length }; };
const bande = (a, b) => { const L = []; for (let n = a; n < b; n++) L.push(D(n)); const m = k => L.reduce((s, x) => s + x[k], 0) / L.length; return { vit: +m("vit").toFixed(2), sol: +m("sol").toFixed(2), brume: +m("brume").toFixed(1), amp: +m("amp").toFixed(1), l: Math.min(...L.map(x => x.l)), roses: +m("roses").toFixed(1) }; };
const B = [[40, 50], [55, 65], [80, 90], [120, 130], [200, 210]].map(([a, b]) => Object.assign({ trous: a + "-" + (b - 1) }, bande(a, b)));
B.forEach(x => console.log("   trous " + x.trous.padEnd(7) + " : arceaux " + x.l + " de large, vitesse " + x.vit + ", amplitude " + x.amp + " · soldats " + x.sol + " · brouillard " + x.brume + " · roses " + x.roses));
ok(B.every((x, i) => !i || (x.vit > B[i - 1].vit && x.sol > B[i - 1].sol && x.brume < B[i - 1].brume)) && B.every(x => x.l >= 40), "au-delà du trou 50, ça continue de monter à chaque tranche (arceaux plus vifs, soldats plus rapides, brouillard plus serré), arceaux jamais sous 40", B);
ok([50, 51, 60, 100, 300].map(E.durete).every((u, i, a) => u >= 0 && u < 1 && (!i || u > a[i - 1])), "la dureté : 0 jusqu'au trou 50, puis elle monte à chaque trou sans jamais atteindre 1 (la limite humaine)", [50, 51, 60, 100, 300].map(n => +E.durete(n).toFixed(3)));
{ const loin = rapide ? [60, 100, 150] : [60, 80, 100, 150, 200], mal = []; for (const n of loin) { const r = E.faisable(n); if (r.pb.length || !r.ok.every(Boolean)) mal.push(n + " : " + (r.pb.join(", ") || r.ok.map(x => x ? "✓" : "✗").join(""))); }
  ok(!mal.length, "trous " + loin.join(", ") + " : rien sur le départ ni sur un arceau, chaque arceau passable d'un coup (jamais impossible)", mal); }

// 5. le pilote « humain parfait » : 10 minutes de jeu (vies sans fin), puis 3 minutes à partir du trou 120
const bandes = j => { const b = {}; for (const x of j) if (x[0] === "coup") { const k = Math.floor((x[1] - 1) / 10), q = b[k] = b[k] || { coups: 0, rates: 0, de: k * 10 + 1 }; q.coups++; if (!x[2]) q.rates++; } return Object.values(b); };
{ const duree = rapide ? 240 : 600, t0 = Date.now(), H = sb.__CQ_MOTEUR.simuler("humain", 11, 0, { infini: true, duree }), Bh = bandes(H.journal), parTrou = {};
  for (const x of H.journal) if (x[0] === "coup") parTrou[x[1]] = (parTrou[x[1]] || 0) + 1;
  const plusLong = Math.max(...Object.values(parTrou)), tr = Bh.map(q => "trous " + q.de + "-" + (q.de + 9) + " : " + Math.round(q.rates / q.coups * 100) + " % ratés").join(" · ");
  console.log("   humain parfait, " + duree / 60 + " minutes (vies sans fin) : " + H.pts + " points, trou " + H.trou + ", " + H.nCoups + " coups, vies perdues " + H.relances + " fois, calcul " + Math.round((Date.now() - t0) / 1000) + " s\n   " + tr);
  const debut = Bh.slice(0, 2).reduce((s, q) => s + q.rates, 0) / Bh.slice(0, 2).reduce((s, q) => s + q.coups, 0), finB = Bh.slice(-2).reduce((s, q) => s + q.rates, 0) / Bh.slice(-2).reduce((s, q) => s + q.coups, 0);
  ok(H.duree >= duree - 15 && H.trou >= (rapide ? 25 : 40) && plusLong <= 12, "le pilote « humain parfait » joue " + duree / 60 + " minutes : trou " + H.trou + " atteint, jamais bloqué (au plus " + plusLong + " coups sur un même trou)", { trou: H.trou, plusLong, duree: H.duree });
  ok(H.pts * 3 <= 5000 && H.pts > 150, "en " + duree / 60 + " minutes, même avec des vies sans fin : " + H.pts + " points (le plafond absolu du serveur, 5 000, en vaut plus de 3 fois)", H.pts);
  const L = sb.__CQ_MOTEUR.simuler("humain", 5, 0, { infini: true, duree: 180, depart: 120 }), Bl = bandes(L.journal), rl = Bl.reduce((s, q) => s + q.rates, 0) / Bl.reduce((s, q) => s + q.coups, 0);
  console.log("   humain parfait, 3 minutes à partir du trou 120 : trou " + L.trou + " atteint, " + L.nCoups + " coups, " + Math.round(rl * 100) + " % ratés");
  ok(rl > debut + .15 && (rapide || finB > debut), "la difficulté monte : " + Math.round(debut * 100) + " % de coups ratés sur les 20 premiers trous, " + Math.round(finB * 100) + " % sur les derniers joués en " + duree / 60 + " minutes, " + Math.round(rl * 100) + " % à partir du trou 120", { debut, finB, rl });
  ok(L.trou >= 124 && rl < .8, "loin dans le jardin (trous 120 et plus), l'humain parfait avance encore : trou " + L.trou + " en 3 minutes, " + Math.round(rl * 100) + " % de coups ratés (dur, jamais impossible)", { trou: L.trou, rl }); }
// une partie de plus de 63 trous : le trou est noté modulo 64, le score se rejoue
{ const S = sb.__CQ_MOTEUR.nouvelleS(); let c = []; for (let t = 1; t <= 100; t++) { const n = sb.__CQ_NB(t); c.push([t, n, 20]); }
  const code = sb.__CQ_MOTEUR.coderCoups(c), rej = sb.__CQ_TRACE.rejouer(decoupe(code)), att = c.reduce((s, x) => s + x[1] * x[1] + 1, 0);
  ok(code.length === 300 && rej === att && sb.__CQ_TRACE.rejouer(decoupe(code.slice(0, 3 * 70) + B64[(72) & 63] + code.slice(3 * 70 + 1))) === -1, "une partie de 100 trous se code (trou modulo 64) et se rejoue : " + att + " points ; un trou sauté au-delà du 64e est repéré", { rej, att }); }
console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
