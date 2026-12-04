/* Outil (Théo, 04/12/2026) · 🏆 VERSUS AWARDS : les photos fixes des cartes (2D et 🚁 Hélico 3D) pour les duels du vote du 15/12/2027.
   Des photos plutôt que la 3D en direct : deux cartes côte à côte, dix duels de suite, sans faire chauffer le téléphone.
   Prend chaque circuit de la galerie admin (ouvrirCircuits2027), en 2D puis en 3D, et écrit img/awards/<circuit>-2d.webp et -3d.webp (960 × 600).
   À relancer si une carte change avant décembre 2027. Fausses données (serveur Google intercepté).
   Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/photos-awards.js  (PORT=…) */
const { chromium } = require("playwright"); const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const PORT = process.env.PORT || 8771, OUT = path.join(__dirname, "..", "img", "awards"), TMP = path.join(require("os").tmpdir(), "versus-awards"); fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(TMP, { recursive: true });
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, d, val, r) => [k, d, [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = { ok: true, version: 108, genere: "2026-12-04T10:00:00", majTexte: "", enveloppes: ["Portefeuille"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202611, "2026-11-28", 1000, .004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202611, .005]], resume: [], dateComparaison: null, tauxSansRisque: .03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [],
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null,
  session: { role: "admin", nom: "Théo" }, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} };
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const ctx = await b.newContext({ viewport: { width: 1000, height: 900 }, serviceWorkers: "block" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message));
  await p.clock.setFixedTime(new Date("2026-12-04T10:00:00"));
  await p.route("https://script.google.com/**", r => r.fulfill({ contentType: "application/json", body: JSON.stringify(donnees) }));
  await p.addInitScript(() => { ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.saison1", "versus.q3dAffichette", "versus.ecurieTeaser"].forEach(k => localStorage.setItem(k, "1"));
    localStorage.setItem("versus.cle", "x"); sessionStorage.setItem("versus.adminOn", "1"); window.VER_SON_OFF = true; });
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes && window.Piste, null, { timeout: 20000 }); await p.waitForTimeout(1500);
  await p.addStyleTag({ content: ".circ-gal .cg-scene{width:960px!important;height:600px!important;max-width:none!important} .circ-gal .rg-c{max-width:none!important;width:1000px!important} .cg-rendu{width:960px!important;height:600px!important}" });
  const liste = await p.evaluate(() => ["abudhabi"].concat(CAL_GP));
  for (const ci of liste) for (const vue of ["2d", "3d"]) {
    await p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles, .ba, .mj-rev, .nvs, .bulle-portrait, .av-ov").forEach(x => x.remove()));
    await p.evaluate(([ci, vue]) => { ouvrirCircuits2027(ci); const o = document.querySelector(".circ-gal"); o.querySelector('[data-cgv="' + vue + '"]').click(); }, [ci, vue]);
    await p.waitForTimeout(vue === "3d" ? 9000 : 2500);
    const el = await p.$(".circ-gal .cg-scene"), png = path.join(TMP, ci + "-" + vue + ".png");
    await el.screenshot({ path: png });
    execFileSync("python3", ["-I", "-c", "import sys;from PIL import Image;Image.open(sys.argv[1]).convert('RGB').resize((960,600)).save(sys.argv[2],'WEBP',quality=78,method=6)", png, path.join(OUT, ci + "-" + vue + ".webp")]);
    console.log("✓ " + ci + " " + vue + " (" + Math.round(fs.statSync(path.join(OUT, ci + "-" + vue + ".webp")).size / 1024) + " Ko)");
    await p.evaluate(() => { const x = document.querySelector(".circ-gal .rg-x"); if (x) x.click(); });
  }
  console.log(err.length ? "⚠ erreurs : " + err.slice(0, 3).join(" | ") : "0 erreur JS"); await b.close();
})();
