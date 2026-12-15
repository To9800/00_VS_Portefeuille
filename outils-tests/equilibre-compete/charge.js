/* ⚖️ Équilibre de la compète des grands jeux 2027 (16/12/2026, A_FAIRE 5) · outils de simulation, tests seulement (jamais chargés par l'appli).
   charge.js : charge un jeu de js/ dans un bac à sable (sans navigateur) ; les niveaux de ses robots deviennent lisibles (window.__NIV) ;
   « patch » : de petits ajouts de lecture seule (noter un instant), jamais un changement de la partie.
   Voir monte.js pour l'usage. */
const vm = require("vm"), fs = require("fs"), path = require("path");
const WT = process.env.WT || path.join(__dirname, "..", "..");   // la racine du dépôt de l'appli
const RES = process.env.RES || path.join(require("os").tmpdir(), "equilibre-compete");   // les parties des robots (jamais dans le dépôt)
function charger(fichier, extra, patch) { const sb = Object.assign({ console, Math, Date, Object, Float32Array, Uint8Array, navigator: { webdriver: true } }, extra || {}); sb.window = sb; vm.createContext(sb);
  let src = fs.readFileSync(path.join(WT, "js", fichier), "utf8").replace("const NIVEAUX = {", "const NIVEAUX = window.__NIV = {");
  for (const [a, b] of patch || []) { if (src.indexOf(a) < 0) throw new Error("patch introuvable : " + a); src = src.split(a).join(b); } vm.runInContext(src, sb); return sb; }
// mélange de deux niveaux (nombres interpolés, le reste pris dans b)
function mix(a, b, w) { if (typeof a === "number" && typeof b === "number") return a + (b - a) * w; if (a && b && typeof a === "object" && typeof b === "object" && !Array.isArray(b)) { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = k in a && k in b ? mix(a[k], b[k], w) : (k in b ? b[k] : (typeof a[k] === "number" ? a[k] * (1 - w) : a[k])); return o; } return b === undefined ? a : b; }
const ent = o => { const r = {}; for (const k in o) r[k] = typeof o[k] === "number" && Number.isInteger(o[k]) === false && ["lat", "pas", "H", "vue", "marge", "dist", "tenue", "lire", "R", "sR", "on", "off", "sp", "hes", "n", "balaye", "prudent", "regard"].includes(k) ? Math.round(o[k]) : (o[k] && typeof o[k] === "object" && !Array.isArray(o[k]) ? ent(o[k]) : o[k]); return r; };
function alea(s) { let a = s | 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
module.exports = { charger, WT, RES, mix, ent, alea };
