/* Test (26-27/12/2026, Théo : « assez évasif, sinon c'est trop simple ») · les énigmes de la course d'orientation.
   Sans navigateur : la vraie liste des lieux et le vrai calcul. VRAIES=1 : contrôle aussi les vraies balises du serveur (dépôt privé à côté), 🔒 en ne montrant QUE des nombres.
   node outils-tests/tlieux.js */
const fs = require("fs"), path = require("path"), vm = require("vm"), R = path.join(__dirname, "..");
const a = fs.readFileSync(path.join(R, "js/36-orientation-2027.js"), "utf8"), b = fs.readFileSync(path.join(R, "js/orientation.js"), "utf8"), bout = (t, d, f) => { const i = t.indexOf(d); return t.slice(i, t.indexOf(f, i) + f.length); };
const { L, EX, oriLieu } = vm.runInNewContext("var ORI27_LIEUX = " + bout(a, "const ORI27_LIEUX = ", "\n};").slice(20) + "\nvar ORI27_EXEMPLE = " + bout(a, "const ORI27_EXEMPLE = ", "};").slice(22) + "\n" + bout(b, "function oriLieu(circuit", "\n}") + "\n({ L: ORI27_LIEUX, EX: ORI27_EXEMPLE, oriLieu })");
let nko = 0; const ok = (c, t, d) => { if (!c) nko++; console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : " → " + JSON.stringify(d))); };
const CIRC = "silverstone djeddah melbourne suzuka miami montreal bahrein spa lasvegas singapour interlagos monza".split(" ");
ok(CIRC.every(c => (L[c] || []).length >= 14), "les 12 cartes ont au moins 14 lieux", CIRC.map(c => [c, (L[c] || []).length]));
const tous = Object.values(L).flat();
ok(tous.every(l => l[1] > 0 && l[1] < 850 && l[2] > 0 && l[2] < 600), "chaque lieu a une place sur la carte");
ok(tous.every(l => l[0].length <= 45), "chaque énigme est courte (45 signes au plus)", tous.filter(l => l[0].length > 45).map(l => l[0]));
// évasif (Théo, 27/12/2026) : l'énigme ne contient aucun mot important du nom du lieu (liste privée, dépôt d'à côté) ; on ne montre que l'énigme fautive
const doc = path.join(R, "../app_scripts/versus/docs/jeu/INDICES_ORIENTATION.md"), net = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(/[^a-z]+/).filter(m => m.length > 3 && !/^(sans|dans|avec|pour|plus|tout|toute|petit|petite|grand|grande|haute|trois|entre)$/.test(m)).map(m => m.slice(0, 5));
if (fs.existsSync(doc)) { const D = fs.readFileSync(doc, "utf8").split("\n").map(x => x.match(/^\| (.+) \| (.+) \|$/)).filter(x => x && x[1] !== "Lieu"), E = new Set(D.map(x => x[2]));
  const f = D.filter(x => net(x[1]).some(m => net(x[2]).includes(m))).map(x => x[2]); ok(!f.length, "aucune énigme ne contient un mot du lieu (" + D.length + " lieux)", f); ok(tous.every(l => E.has(l[0])), "chaque énigme de l'appli est dans la liste privée"); }
for (const c of CIRC) { const T = (EX[c] || []).map(p => oriLieu(c, p)); ok(T.length === 6 && T.every(t => /^«\u00a0.+\u00a0»( \(un peu plus loin\))?$/.test(t) && !/ (près|entre|côté) /.test(t)), c + " : 6 énigmes (exemples) · " + T.join(" · ")); }
let g = 1965; const h = () => (g = g * 16807 % 2147483647) / 2147483647; let loin = 0; for (let i = 0; i < 6000; i++) if (/plus loin/.test(oriLieu(CIRC[i % 12], [105 + h() * 650, 1, 85 + h() * 410]))) loin++;
ok(loin < 6000 * .35, "n'importe où sur les cartes : un lieu à moins de 80 m dans plus de 65 % des cas", loin);
ok(oriLieu("abudhabi", [1, 1, 1]) === "", "carte sans lieux : pas d'indice écrit (les cercles restent)");
if (process.env.VRAIES) { const P = vm.runInNewContext(fs.readFileSync(path.join(R, "../app_scripts/versus/Orientation.js"), "utf8") + "\n;VS_ORI_PARCOURS"); let n = 0, l2 = 0, doubles = 0;
  CIRC.forEach(c => { const o = Object.values(P).find(x => x.circuit === c && x.mois); if (!o) { ok(false, "parcours du serveur introuvable"); return; } const T = o.balises.map(p => oriLieu(c, p)); n += T.filter(Boolean).length; l2 += T.filter(t => /plus loin/.test(t)).length; doubles += 6 - new Set(T).size; });
  ok(n === 72 && l2 <= 18, "🔒 vraies balises : 72 énigmes, dont 18 au plus « un peu plus loin »", { n, l2 }); 
  { const nu = t => t.replace(/ \(un peu plus loin\)$/, ""), mal = { communes: 0, doubles: 0, proches: 0, arrivees: 0 }, ARR = vm.runInNewContext("(" + bout(a, "const ORI27_ARR_EX = ", "\n};").slice(21, -1) + ")");   // Théo, 27 et 28/12/2026 : il teste chaque mois en entier sur de l'inventé
    CIRC.forEach(c => { const o = Object.values(P).find(x => x.circuit === c && x.mois), V = new Set(o.balises.map(p => nu(oriLieu(c, p)))), E = EX[c], tt = o.balises.concat([o.arrivee.p]), d = (p, q) => Math.hypot(p[0] - q[0], p[2] - q[2]);
      mal.communes += E.filter(p => V.has(nu(oriLieu(c, p)))).length; mal.doubles += 6 - new Set(E.map(p => nu(oriLieu(c, p)))).size; mal.proches += E.filter(p => tt.some(q => d(p, q) < 60)).length; mal.arrivees += d(ARR[c].p, o.arrivee.p) < 60 ? 1 : 0; });
    ok(!mal.communes && !mal.doubles, "🔒 essais des 12 mois : 6 énigmes différentes, aucune de la vraie course", mal); ok(!mal.proches && !mal.arrivees, "🔒 essais des 12 mois : rien à moins de 60 m d'une vraie balise ou d'une vraie arrivée", mal); }
  console.log("   « un peu plus loin » :", l2, "· énigmes identiques dans une même course :", doubles); }
console.log(nko ? nko + " NON" : "Tout est OUI"); process.exit(nko ? 1 : 0);
