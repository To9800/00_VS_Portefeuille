/* Test v23.9 (Théo, 11/12/2026) · 🎭 le 1er de chaque mois, tout le monde repasse à l'accessoire du nouveau mois.
   Un choix (« aucun » ou un accessoire déjà sorti) ne vaut que pour le mois où il a été fait (accMois, donné par le serveur V188).
   Anciens choix sans accMois = décembre 2026. Fausses données, https://script.google.com/** intercepté.
   Lancer : python3 -m http.server 8771 &  puis  node outils-tests/taccessoire-mois.js */
const { chromium } = require("playwright"), PORT = process.env.PORT || 8771;
const versus = { ok: true, genere: "2026-12-12T10:00:00", majTexte: "", enveloppes: ["Portefeuille"], personnes: [{ nom: "Théo", rows: [] }, { nom: "Kévin", rows: [] }],
  marche: { indices: [], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: { "Kévin": { equip: { accessoire: "aucun" } }, "Théo": { equip: { accessoire: "aucun", accMois: 202612 } } }, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: false, personnes: [] }, lignes: {}, premierMillion: null,
  session: { role: "perso", nom: "Kévin" }, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {} };
async function ouvrir(b, quand, ecurie) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message));
  await p.clock.install({ time: new Date(quand) });
  const d = Object.assign({}, versus, { ecurie });
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"), json = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    if (c.action === "demarrage") return json({ ok: true, demarrage: true, parts: { data: d } }); if (c.action === "data") return json(d); return json({ ok: true }); });
  await p.addInitScript(() => { localStorage.setItem("versus.cle", "code-kevin"); localStorage.setItem("versus.api", "https://script.google.com/macros/s/FAUX/exec"); localStorage.setItem("versus.tuto1", "1"); });
  await p.goto("http://localhost:" + PORT + "/index.html");
  await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 }).catch(() => {});
  await p.waitForTimeout(1200);
  return { ctx, p, err };
}
(async () => {
  const b = await chromium.launch(), ko = [], ok = (c, t) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t); };
  const ec = { "Kévin": { equip: { accessoire: "aucun" } }, "Théo": { equip: { accessoire: "aucun", accMois: 202612 } }, "Nicolas": { equip: { accessoire: "noel", accMois: 202701 } } };
  const dec = await ouvrir(b, "2026-12-20T10:00:00", ec);
  ok(await dec.p.evaluate(() => equipDe("Kévin").accessoire) === "aucun", "décembre : l'ancien choix de Kévin (sans mois) est gardé jusqu'au 31/12");
  ok(await dec.p.evaluate(() => equipDe("Théo").accessoire) === "aucun", "décembre : le choix fait en décembre est gardé");
  const jan = await ouvrir(b, "2027-01-01T08:00:00", ec);
  ok(await jan.p.evaluate(() => equipDe("Kévin").accessoire) === "" && await jan.p.evaluate(() => equipDe("Théo").accessoire) === "", "1er janvier : tout le monde repasse à l'accessoire du mois");
  ok(await jan.p.evaluate(() => equipDe("Nicolas").accessoire) === "noel", "un choix refait en janvier vaut pour janvier");
  const fev = await ouvrir(b, "2027-02-01T08:00:00", ec);
  ok(await fev.p.evaluate(() => equipDe("Nicolas").accessoire) === "", "1er février : le choix de janvier repasse à l'accessoire du mois");
  ok(!dec.err.length && !jan.err.length && !fev.err.length, "0 erreur JS " + JSON.stringify(dec.err.concat(jan.err, fev.err)));
  await b.close(); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
