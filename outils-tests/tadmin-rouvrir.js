/* Test v23.10 (Théo, 12/12/2026 : « quand j'active le mode admin, ça me renvoie sur un autre onglet ; je dois revenir à chaque fois sur l'admin »).
   Admin (fausses données, https://script.google.com/** intercepté, serveur volontairement LENT : 9 s) : Réglages › 🛠️ Admin › Allumé →
   après le rechargement, le bloc admin est rouvert TOUT DE SUITE (copie locale), et il y reste quand les données du serveur arrivent.
   Lancer : python3 -m http.server 8771 &  puis  node outils-tests/tadmin-rouvrir.js */
const { chromium } = require("playwright");
const versus = { ok: true, genere: "2026-12-12T10:00:00", majTexte: "", enveloppes: ["Portefeuille"], personnes: [{ nom: "Théo", rows: [] }, { nom: "Kévin", rows: [] }],
  marche: { indices: [], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: false, personnes: [] }, lignes: {}, premierMillion: null,
  session: { role: "admin" }, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {} };
const ko = [], ok = (c, t) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t); };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"), json = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    if (c.action === "demarrage") return setTimeout(() => json({ ok: true, demarrage: true, parts: { data: versus } }), globalThis.LENT ? 9000 : 0); if (0) return json({ ok: true, demarrage: true, parts: { data: versus } }); if (c.action === "data") return json(versus); return json({ ok: true }); });
  await p.addInitScript(() => { if (sessionStorage.getItem("i")) return; sessionStorage.setItem("i", 1); localStorage.setItem("versus.cle", "code-admin"); localStorage.setItem("versus.api", "https://script.google.com/macros/s/FAUX/exec"); localStorage.setItem("versus.tuto1", "1"); });
  await p.goto("http://localhost:" + (process.env.PORT || 8771) + "/index.html"); await p.waitForTimeout(4000);
  const etat = () => p.evaluate(() => ({ hash: location.hash, regl: !document.getElementById("reglages").hidden, adm: typeof adminActif === "function" && adminActif(), onglet: localStorage.getItem("versus.admOnglet"), ouvert: [...document.querySelectorAll("#regl-adm .adm-pan")].filter(x => x.open).map(x => x.dataset.rub), y: Math.round((document.getElementById("regl-adm") || {getBoundingClientRect(){return{top:-1}}}).getBoundingClientRect().top) }));

  await p.evaluate(() => ouvrirReglages("regl-adm")); await p.waitForTimeout(800);

  globalThis.LENT = 1; await p.evaluate(() => document.querySelector(`[data-admin-on="1"]`).click()); await p.waitForTimeout(1500); console.log("1,5 s après (serveur lent)", await etat());
  await p.waitForTimeout(12000);
  const e2 = await etat(); ok(e2.regl && e2.adm, "données du serveur arrivées : toujours sur le bloc admin, rien ne saute");
  ok(!err.length, "0 erreur JS " + JSON.stringify(err));
  await b.close(); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
