/* Outil (09/12/2026) · 🖼️ L'IMAGE DU TROPHÉE « Le Fléau vaincu » (🎁 À gagner du combat final, montrée floue) : img/failles/fleau.webp (320 × 200)
   Une vraie partie du combat (aperçu admin, fausses données, rien n'est envoyé) : le moteur avance jusqu'au « regard » (40 s, bandes rouges),
   la partie finit, l'écran de fin est caché le temps de la photo (sans compteurs) ; haut de la toile (le masque, sa fissure, les éclats).
   Usage (serveur local ouvert : python3 -m http.server 9041 &) : PORT=9041 node outils-tests/image-fleau.js */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), { execFileSync } = require("child_process"), os = require("os");
const PORT = process.env.PORT || 9041, SORTIE = path.join(__dirname, "..", "img", "failles", "fleau.webp");
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const donnees = { ok: true, version: 170, genere: "2026-12-09T21:00:00", majTexte: "", enveloppes: ["PEA"], personnes: NOMS.map(nom => ({ nom, rows: [] })),
  marche: { indices: ["S&P 500"], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null,
  session: { role: "admin", nom: "Théo" }, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block" }), p = await ctx.newPage();
  await p.clock.install({ time: new Date("2026-12-09T21:00:00") });
  await p.route("https://script.google.com/**", r => { let c = {}; try { c = JSON.parse(r.request().postData() || "{}"); } catch (e) { }
    r.fulfill({ contentType: "application/json", body: JSON.stringify(["failles", "faillesEvt", "faillesFin", "tickets", "mj", "avent", "jeux", "semaine", "demarrage", "tresors", "coffre"].includes(c.action) ? { ok: true, ouvert: false } : donnees) }); });
  await p.addInitScript(() => { for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "tresorAide:1", "saison1:1"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); } sessionStorage.setItem("versus.adminOn", "1"); });
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 }); await p.waitForTimeout(800);
  await p.evaluate(() => document.querySelectorAll(".revel, .regles, .tuto, .nvs, .ba, .bulle-portrait, .av-ov, .mj-rev").forEach(x => x.remove()));
  await p.evaluate(() => new Promise(ok => chargerFailles(ok))); await p.evaluate(() => { FAF_AP = "combat"; apercuFailles(); }); await p.waitForSelector(".faf-bandeau");
  await p.evaluate(() => document.querySelector('[data-faf="combat"]').click()); await p.waitForSelector(".faf-case canvas");
  await p.evaluate(() => document.querySelector('.faf-case [data-fafj="go"]').click()); await p.waitForTimeout(400);
  // le moteur avance jusqu'au regard (le héros sous le masque, sans perdre de vie), puis un instant de vraie partie, et la fin
  await p.evaluate(() => { const S = document.querySelector(".faf-case").jeu.etat().S; S.v = 99; for (let i = 0; i < 41 * 60; i++) { S.hx = S.bx; S.tx = S.bx; FINALE_MOTEUR.pas(S); S.eff.length = 0; } S.v = 1; S.inv = 0; });
  await p.waitForTimeout(500);
  await p.evaluate(() => document.querySelector(".faf-case").jeu.avancer(20000)); await p.waitForTimeout(600);
  await p.evaluate(() => { const v = document.querySelector(".faf-case .avj-voile"); if (v) v.style.visibility = "hidden"; const S = document.querySelector(".faf-case").jeu.etat().S; S.bx = 1600; });   // le masque au milieu
  await p.waitForTimeout(300);
  const box = await (await p.$(".faf-case canvas")).boundingBox(), png = path.join(os.tmpdir(), "fleau-" + process.pid + ".png");
  await p.screenshot({ path: png, clip: { x: box.x, y: box.y, width: box.width, height: box.height / 2 } });
  execFileSync("python3", ["-I", "-c", "import sys;from PIL import Image;Image.open(sys.argv[1]).convert('RGB').resize((320,200),Image.LANCZOS).save(sys.argv[2],'WEBP',quality=50,method=6)", png, SORTIE]);
  fs.unlinkSync(png); console.log("✓ " + SORTIE + " (" + Math.round(fs.statSync(SORTIE).size / 1024) + " Ko)");
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
