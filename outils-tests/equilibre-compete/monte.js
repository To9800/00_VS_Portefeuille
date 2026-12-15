/* ⚖️ Équilibre de la compète des grands jeux 2027 (16/12/2026, A_FAIRE 5 ; tableau dans docs/jeu/EQUILIBRE_COMPETE.md). Tests seulement.
   1. node outils-tests/equilibre-compete/collecte.js <jeu> <parties par niveau>   → les parties des robots (D débutant, M moyen, B bon, TB très bon, P « humain parfait »)
      jeux : ver hibou croquet anneau montagnes croiseur coupdefeu fuite traversee chocolaterie grappin ; DEP=1 (hibou, anneau) ou DEP=y (traversée) : avec le départage
      (le score × 1e6 + l'avancée, ou − le temps) ; VER_FIN=1 : le chrono du ver au millième ; SUFF=-dep : un autre fichier.
   2. node outils-tests/equilibre-compete/monte.js [jeu…]   → 3 000 mois simulés par scénario : « mixte » (débutant 6 parties, moyen 12, bon 20, très bon 25,
      et un moyen qui joue beaucoup : 60), « serré » (5 bons, 20 parties chacun), « élite » (2 très bons à 30 parties, un bon, un moyen, un débutant) ;
      la meilleure partie du mois de chacun (tirées SANS remise : deux joueurs n'ont jamais la même partie), les places olympiques et 5·3·2·1 du serveur (JeuxSaison.js) ;
      → % de mois avec une égalité en tête / au moins une égalité, ordre des niveaux respecté, le gros joueur devant le bon. AVANT=1 : sans le départage ; DEDUP=1 : sans les doublons de robots.
   Les parties sont rangées hors du dépôt (RES, par défaut le dossier temporaire). */
const fs = require("fs"), { RES } = require("./charge.js"); const jeux = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(RES).filter(f => f.endsWith(".json")).map(f => f.slice(0, -5));
const SUF = process.env.SUFF || "";
function rng(s) { let a = s | 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const SC = {
  mixte: [["D", 6], ["M", 12], ["B", 20], ["TB", 25], ["M", 60, "gros joueur"]],
  serre: [["B", 20], ["B", 20], ["B", 20], ["B", 20], ["B", 20]],
  elite: [["TB", 30], ["TB", 30], ["B", 20], ["M", 12], ["D", 6]] };
const BAR = [5, 3, 2, 1];
function essai(R, sc, r) {
  const pools = {}; for (const [n] of sc) if (!pools[n]) { pools[n] = R[n].slice(); for (let i = pools[n].length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pools[n][i], pools[n][j]] = [pools[n][j], pools[n][i]]; } }
  const besoin = {}; for (const [n, k] of sc) besoin[n] = (besoin[n] || 0) + k; const f = {}; for (const n in besoin) f[n] = Math.min(1, R[n].length / besoin[n]);
  return sc.map(([n, k], i) => { const kk = Math.max(1, Math.floor(k * f[n])), tir = pools[n].splice(0, kk); return { i, niv: n, best: Math.max(...tir) }; });
}
function rangs(l) { const s = l.slice().sort((a, b) => b.best - a.best); let r = 0; s.forEach((x, k) => { if (!k || x.best !== s[k - 1].best) r = k + 1; x.rang = r; x.pts = BAR[r - 1] || 0; }); return s; }
const out = {};
for (const jeu of jeux) { const R = JSON.parse(fs.readFileSync(RES + "/" + jeu + SUF + ".json"));
  if (process.env.DEDUP) for (const n of ["D", "M", "B", "TB", "P"]) if (R[n]) R[n] = [...new Set(R[n])];   // une partie de robot rejouée à l'identique n'est pas une vraie égalité
  if (process.env.AVANT) for (const n of ["D", "M", "B", "TB", "P"]) if (R[n]) R[n] = R[n].map(v => Math.floor(v / 1e6)); if (!["D", "M", "B", "TB"].every(n => R[n] && R[n].length >= 20)) { console.log(jeu, "incomplet"); continue; }
  const med = a => { const b = a.slice().sort((x, y) => x - y); return b[b.length >> 1]; }, q = (a, p) => { const b = a.slice().sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(p * b.length))]; };
  const o = { unite: R.unite, med: {}, p90: {}, max: {} }; for (const n of ["D", "M", "B", "TB", "P"]) if (R[n]) { o.med[n] = med(R[n]); o.p90[n] = q(R[n], .9); o.max[n] = Math.max(...R[n]); o.distincts = o.distincts || {}; o.distincts[n] = new Set(R[n]).size + "/" + R[n].length; }
  for (const s in SC) { const r = rng(12345), N = 3000; let tete = 0, une = 0, ordre = 0, tb1 = 0, grosB = 0, ptsNiv = {}, pts1 = 0;
    for (let e = 0; e < N; e++) { const l = rangs(essai(R, SC[s], r)); if (l.filter(x => x.rang === 1).length > 1) tete++; if (new Set(l.map(x => x.rang)).size < 5) une++;
      const p = {}; l.forEach(x => p[x.i] = x); if (s === "mixte") { if (p[3].rang < p[2].rang && p[2].rang < p[1].rang && p[1].rang < p[0].rang) ordre++; if (p[3].rang === 1 && l.filter(x => x.rang === 1).length === 1) tb1++; if (p[4].rang < p[2].rang) grosB++; }
      if (s === "elite") { if (p[0].rang === 1 || p[1].rang === 1) tb1++; }
      l.forEach(x => ptsNiv[x.i] = (ptsNiv[x.i] || 0) + x.pts / N); pts1 += l.filter(x => x.rang === 1).length / N; }
    o[s] = { egaliteTete: +(100 * tete / N).toFixed(1), uneEgalite: +(100 * une / N).toFixed(1), ...(s === "mixte" ? { ordreRespecte: +(100 * ordre / N).toFixed(1), tbSeul1er: +(100 * tb1 / N).toFixed(1), grosJoueurDevantBon: +(100 * grosB / N).toFixed(1) } : {}), ptsMoyens: Object.values(ptsNiv).map(x => +x.toFixed(2)) }; }
  out[jeu] = o; console.log(jeu, JSON.stringify(o)); }
fs.writeFileSync(RES + "/monte" + SUF + ".json", JSON.stringify(out, null, 1));
