/* Captures (09/12/2026, sur le modèle de capt-cartes-2028.js) · 🗺️ cartes 2029 : chaque carte (390 px), portraits et tour d'essai à 2,9 s, pour les planches du directeur artistique.
   Fausses données (serveur Google intercepté). PORT=9025 OUT=dossier SOMBRE=1 node outils-tests/capt-cartes-2029.js */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const { donnees } = require("./tmj-commun.js");
const PORT = process.env.PORT || 9025, OUT = process.env.OUT || "/tmp/capt29", SOMBRE = !!process.env.SOMBRE; fs.mkdirSync(OUT, { recursive: true });
const IDS = ["cubes29", "jouets29", "labyrinthe29", "savane29", "olympie29", "herisson29", "lune29", "ocean29", "disco29", "cirque29", "londres29", "dragons29"];
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", hasTouch: true, colorScheme: SOMBRE ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message));
  await p.clock.setFixedTime(new Date("2026-12-08T10:00:00"));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"), rep = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    rep(["mj", "tresors", "tickets", "avent", "bug", "mouchard", "semaine", "jeux", "awards", "voteNoel", "photo", "enquete", "coffre"].includes(c.action) ? { ok: true, ouvert: false, tresors: [], trouves: [] } : donnees({ role: "admin" }, 202611)); });
  await p.addInitScript(() => { ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.q3dAffichette", "versus.ecurieTeaser", "versus.saison1", "versus.portraitOu"].forEach(k => localStorage.setItem(k, "1"));
    localStorage.setItem("versus.cle", "x"); sessionStorage.setItem("versus.adminOn", "1"); Math.random = () => .42; });
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes && SOURCE === "api", null, { timeout: 20000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles, .ba, .nvs, .ere-voile, .av-ov").forEach(x => x.remove()));
  await p.evaluate(() => ouvrirCartes2028("cubes29")); await p.waitForSelector(".c28-gal .cg-scene svg.p2-svg"); await p.waitForTimeout(800);
  for (const id of IDS) {
    await p.click('.c28-gal [data-c28="' + id + '"]'); await p.waitForTimeout(900);
    await p.evaluate(() => { document.querySelector(".c28-gal .rg-c").scrollTop = 0; });
    await p.screenshot({ path: path.join(OUT, id + "-haut.png") });
    await p.evaluate(() => document.querySelector(".c28-gal .cg-scene").scrollIntoView({ block: "center" }));
    await (await p.$(".c28-gal .cg-scene")).screenshot({ path: path.join(OUT, id + ".png") });
    const z = await p.evaluate(() => { const R = [...document.querySelectorAll(".c28-gal foreignObject")].map(f => f.getBoundingClientRect()); if (!R.length) return null;
      const x0 = Math.min(...R.map(r => r.left)) - 14, y0 = Math.min(...R.map(r => r.top)) - 26, x1 = Math.max(...R.map(r => r.right)) + 14, y1 = Math.max(...R.map(r => r.bottom)) + 6;
      return { x: Math.max(0, x0), y: Math.max(0, y0), width: Math.min(390, x1) - Math.max(0, x0), height: y1 - Math.max(0, y0), d: Math.round(R[0].width) }; });
    if (z) { await p.screenshot({ path: path.join(OUT, id + "-portraits.png"), clip: { x: z.x, y: z.y, width: z.width, height: z.height } }); console.log(id, "portrait", z.d, "px"); }
    await p.click(".c28-gal [data-c28-essai]");
    await p.waitForTimeout(2900);
    await (await p.$(".c28-gal .cg-scene")).screenshot({ path: path.join(OUT, id + "-course.png") });
  }
  const m = await p.evaluate(() => { const f = document.querySelector(".c28-gal .p2-portrait"); const r = f.getBoundingClientRect(); return { portrait: Math.round(r.width) }; });
  console.log(JSON.stringify(m), err.length ? err : "0 erreur");
  await b.close();
})();
