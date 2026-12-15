/* ⚖️ (tests seulement) les parties des robots d'un grand jeu, niveau par niveau : voir monte.js */
// node collecte.js <jeu> <N par niveau> [niveaux]  → res/<jeu>.json (ajoute, reprend où il en était)
const J = require("./jeux.js"), fs = require("fs"); const [jeu, Ns, nivs] = process.argv.slice(2); const N = +Ns;
const { RES } = require("./charge.js"); fs.mkdirSync(RES, { recursive: true }); const F = RES + "/" + (process.env.SUFF ? jeu + process.env.SUFF : jeu) + ".json";
const R = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F)) : {}; const G = J[jeu](); R.unite = G.unite;
for (const niv of (nivs || "D,M,B,TB,P").split(",")) { R[niv] = R[niv] || []; const t0 = Date.now(); const n = niv === "P" ? Math.min(N, 12) : N;
  while (R[niv].length < n) { R[niv].push(G.sim(niv, R[niv].length * 7 + 1 + (+process.env.DECAL || 0))); if (R[niv].length % 10 === 0) fs.writeFileSync(F, JSON.stringify(R)); }
  fs.writeFileSync(F, JSON.stringify(R)); const s = R[niv].slice().sort((a, b) => a - b);
  console.log(jeu, niv, "n=" + s.length, "min", s[0], "méd", s[s.length >> 1], "max", s[s.length - 1], ((Date.now() - t0) / 1000).toFixed(0) + " s"); }
