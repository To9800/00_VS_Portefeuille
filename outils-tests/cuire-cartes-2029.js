// 09/12/2026 · « cuit » le fond des cartes 2D de 2029 (js/cartes-2029.js) en images WebP : img/cartes/<id>.webp, et écrit img/cartes/cartes-2029.js.
// À relancer après toute retouche d'une carte 2029 :  node outils-tests/cuire-cartes-2029.js   (depuis la racine du dépôt)
// Séparé de cuire-cartes.js (2026-2027) : on ne recuit jamais les cartes des autres, et la liste 2029 n'est chargée que par l'aperçu admin
// (ouvrirCartes2028(null, 2029), galerie commune) ; sans elle, la carte se dessine sur place (plus lent, même rendu).
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process"), { chromium } = require("playwright");
const racine = path.resolve(__dirname, ".."), dest = path.join(racine, "img/cartes"); fs.mkdirSync(dest, { recursive: true });
const src = fs.readFileSync(path.join(racine, "piste.js"), "utf8").replace("window.Piste = {", "window.__P = { echantillonner, zones, TRACES, PEINTS };\n  window.Piste = {");
global.window = { matchMedia: () => ({ matches: true }) }; eval(src); eval(fs.readFileSync(path.join(racine, "js/cartes-2029.js"), "utf8"));
const { echantillonner, zones, TRACES, PEINTS } = window.__P;
const hache = t => { let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return h.toString(36); };
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1620, height: 1080 } })).newPage(), liste = {};
  for (const id of Object.keys(TRACES)) {
    const def = TRACES[id]; if (def.an !== 2029 || !PEINTS[def.peint]) continue;
    const T = echantillonner(def), C = PEINTS[def.peint].peindre(T, zones(T), def), svg = path.join(dest, "_tmp29.svg"), png = path.join(dest, "_tmp29.png");
    fs.writeFileSync(svg, C.fond.replace('width="1080" height="720"', 'width="1620" height="1080"'));
    await p.goto("file://" + svg); await p.waitForTimeout(150); await p.screenshot({ path: png });
    execFileSync("python3", ["-c", "import sys;from PIL import Image;Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2],'WEBP',quality=80,method=6)", png, path.join(dest, def.peint + ".webp")]);
    liste[def.peint] = hache(C.fond); console.log(def.peint.padEnd(11), Math.round(fs.statSync(path.join(dest, def.peint + ".webp")).size / 1024) + " Ko (vectoriel : " + Math.round(C.fond.length / 1024) + " Ko)");
  }
  ["_tmp29.svg", "_tmp29.png"].forEach(f => { try { fs.unlinkSync(path.join(dest, f)); } catch (e) { } });
  fs.writeFileSync(path.join(dest, "cartes-2029.js"), "/* GÉNÉRÉ par outils-tests/cuire-cartes-2029.js : fonds des cartes 2029 cuits en WebP (clé → empreinte du dessin). Chargé seulement par l'aperçu admin. */\n" +
    "self.CARTES_CUITES = Object.assign(self.CARTES_CUITES || {}, " + JSON.stringify(liste) + ");\n");
  await b.close();
})();
