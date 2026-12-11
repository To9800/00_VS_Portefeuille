/* Test (Théo, 11/12/2026) · « Tout afficher » (aperçu admin) : la page Course s'ouvre sur JANVIER, plus sur décembre.
   Faux serveur (aucune vraie donnée : https://script.google.com/** intercepté). Lancer : python3 -m http.server 8771 & node outils-tests/tcourse-apercu-janvier.js */
const { chromium } = require("playwright");
const PORT = process.env.PORT || 8771, KS = [202511, 202512, 202601, 202602, 202603, 202604, 202605, 202606, 202607, 202608, 202609, 202610, 202611];
const fausses = (session, genere) => ({ ok: true, version: 187, genere, majTexte: "", enveloppes: ["PEA"], personnes: ["Théo", "Kévin", "Clément", "Devlin"].map((nom, i) => { let v = 1000; return { nom, rows: KS.map((k, j) => { const r = ((i + j) % 5 - 2) / 100; v = Math.round(v * (1 + r)); return [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, v, 0, 0, null, null, null, null], [50, v, 0, r, 0].concat(Array(20).fill(0))]; }) }; }),
  marche: { indices: ["S&P 500"], mois: KS.map(k => [k, 0.01]), resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null,
  session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
(async () => {
  const b = await chromium.launch(), ko = [], ok = (c, t) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t); };
  for (const [admin, apercu] of [[true, true], [true, false]]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" }), p = await ctx.newPage(), err = [];
    p.on("pageerror", e => err.push(e.message));
    await p.clock.install({ time: new Date("2026-12-11T10:00:00") });
    await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
      if (c.action && c.action !== "data") return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true }) });
      r.fulfill({ contentType: "application/json", body: JSON.stringify(fausses({ role: "admin" }, "2026-12-11T10:00:00")) }); });
    await p.addInitScript(a => { localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1"); sessionStorage.setItem("versus.adminOn", "1"); localStorage.setItem("versus.apercuSaison", a ? "1" : "0"); }, apercu);
    await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1200);
    const r = await p.evaluate(async () => { montrerVue("trophees"); ETAT.podium = "gp"; garder(); rendreTrophees(); await new Promise(r => setTimeout(r, 800));
      const y = yCourseGP(saisonCourante()), et = etapesGP(y), i = etapeParDefaut(et, y);
      return { ap: apercuSaison(), k: et[i] && et[i].k, n: et.length }; });
    if (apercu) ok(r.ap && r.k % 100 === 1 && r.n > 6, "Tout afficher : la page Course s'ouvre sur janvier (étape " + r.k + " sur " + r.n + ")");
    else ok(!r.ap, "mode « Le réel » : pas d'aperçu, règle habituelle inchangée (étape " + r.k + ")");
    ok(!err.length, (apercu ? "Tout afficher" : "Le réel") + " · 0 erreur JS " + JSON.stringify(err));
    await ctx.close();
  }
  await b.close(); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
