/* Test (26/12/2026, Théo : « chercher à côté de tel personnage ou tel endroit ») · l'indice écrit de la course d'orientation.
   Sans navigateur : la vraie liste des lieux et le vrai calcul. VRAIES=1 : contrôle aussi les vraies balises du serveur (dépôt privé à côté), 🔒 en ne montrant QUE des nombres.
   node outils-tests/tlieux.js */
const fs = require("fs"), path = require("path"), vm = require("vm"), R = path.join(__dirname, "..");
const a = fs.readFileSync(path.join(R, "js/36-orientation-2027.js"), "utf8"), b = fs.readFileSync(path.join(R, "js/orientation.js"), "utf8"), bout = (t, d, f) => { const i = t.indexOf(d); return t.slice(i, t.indexOf(f, i) + f.length); };
const { L, EX, oriDe, oriLieu } = vm.runInNewContext("var ORI27_LIEUX = " + bout(a, "const ORI27_LIEUX = ", "\n};").slice(20) + "\nvar ORI27_EXEMPLE = " + bout(a, "const ORI27_EXEMPLE = ", "};").slice(22) + "\n" + bout(b, "function oriDe(n)", "\n") + bout(b, "function oriLieu(circuit", "\n}") + "\n({ L: ORI27_LIEUX, EX: ORI27_EXEMPLE, oriDe, oriLieu })");
let nko = 0; const ok = (c, t, d) => { if (!c) nko++; console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : " → " + JSON.stringify(d))); };
const CIRC = "silverstone djeddah melbourne suzuka miami montreal bahrein spa lasvegas singapour interlagos monza".split(" ");
ok(CIRC.every(c => (L[c] || []).length >= 14), "les 12 cartes ont au moins 14 lieux", CIRC.map(c => [c, (L[c] || []).length]));
ok(Object.values(L).flat().every(l => /^(le |la |les |l'|une? |Poséidon)/.test(l[0]) && l[1] > 0 && l[1] < 850 && l[2] > 0 && l[2] < 600), "chaque lieu a un article et une place sur la carte");
ok(["le ver", "les tasses", "la tour", "l'arbre", "un portail", "une fleur", "Poséidon"].map(oriDe).join() === "du ver,des tasses,de la tour,de l'arbre,d'un portail,d'une fleur,de Poséidon", "le français : du, des, de la, de l', d'un, d'une");
for (const c of CIRC) { const T = (EX[c] || []).map(p => oriLieu(c, p)); ok(T.length === 6 && T.every(t => /^(près|entre|du côté) /.test(t)), c + " : 6 indices écrits (exemples) · " + T.join(" · ")); }
let g = 1965; const h = () => (g = g * 16807 % 2147483647) / 2147483647, N = { "près": 0, entre: 0, du: 0 }; for (let i = 0; i < 6000; i++) N[oriLieu(CIRC[i % 12], [105 + h() * 650, 1, 85 + h() * 410]).split(" ")[0]]++;
ok(N["près"] + N.entre > 6000 * .85, "n'importe où sur les cartes : « près de » ou « entre » dans plus de 85 % des cas", N); console.log("  ", JSON.stringify(N));
ok(oriLieu("abudhabi", [1, 1, 1]) === "", "carte sans lieux : pas d'indice écrit (les cercles restent)");
if (process.env.VRAIES) { const P = vm.runInNewContext(fs.readFileSync(path.join(R, "../app_scripts/versus/Orientation.js"), "utf8") + "\n;VS_ORI_PARCOURS"), K = { "près": 0, entre: 0, du: 0 }; let doubles = 0;
  CIRC.forEach(c => { const o = Object.values(P).find(x => x.circuit === c && x.mois); if (!o) { ok(false, "parcours du serveur introuvable"); return; } const T = o.balises.map(p => oriLieu(c, p)); T.forEach(t => K[t.split(" ")[0]]++); doubles += 6 - new Set(T).size; });
  ok(K["près"] + K.entre + K.du === 72 && K.du <= 12, "🔒 vraies balises : 72 indices écrits, dont 12 au plus « du côté de »", K); console.log("  ", JSON.stringify(K), "· indices identiques dans une même course :", doubles); }
console.log(nko ? nko + " NON" : "Tout est OUI"); process.exit(nko ? 1 : 0);
