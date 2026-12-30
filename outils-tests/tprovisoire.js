/* Test v21.39 (Théo, 01/12) · le chiffre de l'indice du mois en cours est « provisoire » tant que le mois n'est pas fini (le 30/11 : −2,2 % le jour, −0,8 % le soir).
   Le 30/11 : verdict « 🎯 S&P 500 … provisoire » et « pour l'instant », case du tableau Mois marquée ; le 30/11 dès 19 h (v24.65 : le Sheet prend le cours du jour) et le 1/12 : plus aucune mention. Fausses données.
   Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/tprovisoire.js  (PORT=…) */
const { chromium } = require("playwright");
const PORT = process.env.PORT || 8771, NOMS = ["Théo", "Kévin", "Clément", "Devlin"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = { ok: true, version: 105, genere: "2026-11-30T15:00:00", majTexte: "", enveloppes: ["Portefeuille"], personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, .01), ligne(202611, 1000, -.014 - i * .002)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, .002], [202611, -.022]], resume: [], dateComparaison: null, tauxSansRisque: .03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {},
  pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session: { role: "perso", nom: "Théo" }, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} };
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d))); };
(async () => { const b = await chromium.launch();
  for (const [date, prov] of [["2026-11-30T15:00:00+01:00", true], ["2026-11-30T18:30:00+01:00", true], ["2026-11-30T19:30:00+01:00", false], ["2026-12-01T09:00:00+01:00", false]]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: "Europe/Paris", serviceWorkers: "block" }), p = await ctx.newPage(), err = []; p.on("pageerror", e => err.push(e.message));
    await p.clock.setFixedTime(new Date(date));
    await p.route("https://script.google.com/**", r => r.fulfill({ contentType: "application/json", body: JSON.stringify(donnees) }));
    await p.addInitScript(() => { ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.q3dAffichette", "versus.ecurieTeaser"].forEach(k => localStorage.setItem(k, "1")); localStorage.setItem("versus.cle", "x"); });
    await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1500);
    await p.evaluate(() => { document.querySelectorAll(".revel, .tuto, .regles, .ba, .av-ov").forEach(x => x.remove()); allerA("classement"); }); await p.waitForTimeout(800);
    const v = await p.evaluate(() => (document.querySelector(".vp-idx") || {}).innerText || "");
    await p.evaluate(() => allerA("mois")); await p.waitForTimeout(800);
    const c = await p.evaluate(() => document.querySelectorAll("#v-mois table.grille td.idx-prov-c").length);
    const tag = date.slice(0, 16);
    ok(prov ? /provisoire/.test(v) && /pour l.instant/.test(v) : !/provisoire|pour l.instant/.test(v) && v !== "", tag + " : verdict « " + v.replace(/\s+/g, " ") + " »");
    ok(prov ? c === 1 : c === 0, tag + " : case de l'indice du mois en cours " + (prov ? "marquée provisoire" : "normale") + " (" + c + ")");
    ok(!err.length, tag + " : 0 erreur JS", err); await ctx.close(); }
  await b.close(); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0); })();
