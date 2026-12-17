/* Test v21.47 (Théo, 01/12 · « les histoires de la saison ») · onglet Mois : le mur des records (plus gros mois, avance sur l'indice, séries, victoires d'affilée,
   remontée) et les duels serrés (3 mois de suite à moins de 0,5 point) ; un record qui change est annoncé une fois ; % et places seulement ; 390 px, 0 erreur.
   Fausses données. Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/trecords.js  (PORT=…, CAPTURES=…) */
const { chromium } = require("playwright"); const os = require("os"), path = require("path"), OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "records"); require("fs").mkdirSync(OUT, { recursive: true });
const PORT = process.env.PORT || 8771, NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const KS = [202606, 202607, 202608, 202609, 202610, 202611];
const R = { "Théo": [.02, .03, .01, .02, .01, .015], "Kévin": [.05, -.01, .02, .021, .012, .017], "Clément": [-.01, .01, .04, .01, -.02, .03], "Devlin": [.01, .02, .015, .025, .013, .016], "Nicolas": [0, .005, -.005, .0, .03, -.01] };
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = extra => ({ ok: true, version: 108, genere: "2026-12-02T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA"], personnes: NOMS.map(n => ({ nom: n, rows: [ligne(202605, 1000, 0)].concat(KS.map((k, i) => ligne(k, 1000 + i * 10, R[n][i] + (extra && k === 202611 && n === "Nicolas" ? .1 : 0)))) })),
  marche: { indices: ["S&P 500"], mois: KS.map(k => [k, .01]), resume: [], dateComparaison: null, tauxSansRisque: .03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session: { role: "perso", nom: "Kévin" }, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d))); };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" }), p = await ctx.newPage(), err = []; let extra = false;
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error") err.push(m.text()); });
  await p.clock.setFixedTime(new Date("2026-12-02T10:00:00"));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"); r.fulfill({ contentType: "application/json", body: JSON.stringify(["tresors"].includes(c.action) ? { ok: true, tresors: [], trouves: [], total: 0 } : ["mj", "ver", "tickets", "avent"].includes(c.action) ? { ok: true } : donnees(extra)) }); });
  await p.addInitScript(() => { ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.saison1", "versus.q3dAffichette", "versus.ecurieTeaser", "versus.portraitOu"].forEach(k => localStorage.setItem(k, "1")); localStorage.setItem("versus.cle", "x"); });
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1200);
  await p.evaluate(() => { document.querySelectorAll(".revel, .tuto, .regles, .ba, .nvs").forEach(x => x.remove()); ETAT.per = "tout"; garder(); allerA("mois"); }); await p.waitForTimeout(800);
  const lire = () => p.evaluate(() => [...document.querySelectorAll("#v-mois .rec")].map(r => r.innerText.replace(/\s+/g, " ")).concat([...document.querySelectorAll("#v-mois .duel-s")].map(d => d.innerText)));
  const L = await lire(); console.log(L.join("\n"));
  ok(L.some(t => /Plus gros mois/.test(t) && /Kévin/.test(t) && /5,0/.test(t)), "🚀 plus gros mois : Kévin +5,0 % (juin)");
  ok(L.some(t => /série de mois positifs/.test(t) && /Théo · 6 mois/.test(t)), "🔥 plus longue série de mois positifs : Théo, 6 mois");
  ok(L.some(t => /sans finir dernier/.test(t)), "🛡️ plus longue série sans finir dernier");
  ok(L.some(t => /remontée/.test(t)), "⤴️ plus belle remontée en un mois");
  ok(L.some(t => /Duel/.test(t) && /Kévin/.test(t) && /Devlin/.test(t)), "⚔️ duel serré Kévin – Devlin (3 mois à moins de 0,5 point)");
  ok(!L.join(" ").match(/\d[\d\s]* €/), "aucun montant");
  await p.screenshot({ path: OUT + "/records.png", fullPage: true });
  extra = true; await p.reload(); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes && D.personnes.find(x => x.nom === "Nicolas").rows.some(r => r[3][3] > .09), null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(800);
  await p.evaluate(() => { document.querySelectorAll(".revel, .tuto, .regles, .ba, .nvs").forEach(x => x.remove()); ETAT.per = "tout"; garder(); allerA("mois"); }); await p.waitForTimeout(1200);
  const n = await p.evaluate(() => ({ recs: [...document.querySelectorAll("#v-mois .rec")].map(r => r.innerText.replace(/\s+/g, " ")), neuf: document.querySelectorAll("#v-mois .rec.neuf, #v-mois .rec-n").length, toast: (document.querySelector(".toast") || {}).innerText || "" }));
  ok(n.recs.some(t => /Plus gros mois/i.test(t) && /Nicolas/.test(t)) && !n.neuf && !/Nouveau record/.test(n.toast), "Nicolas fait +10,5 % en novembre : le record « plus gros mois » change, sans étiquette « nouveau » ni annonce (Théo, 17/12/2026)", n);
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "390 px : pas de débordement");
  ok(!err.length, "0 erreur JS", err.slice(0, 3));
  await b.close(); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
