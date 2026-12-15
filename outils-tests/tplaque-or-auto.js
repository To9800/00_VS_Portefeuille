/* Test v23.75 (Théo, 15/12/2026 : « mets la plaque dorée automatiquement, que si elles sont dorées ») :
   un pilote SANS plaque portée qui a gagné une plaque dorée la porte toute seule ; une plaque choisie reste ; une plaque argent ne se met jamais toute seule.
   Fausse fouille de Noël (Kévin 1er, définitif ; Clément 2e). Lancer : PORT=… node outils-tests/tplaque-or-auto.js */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "ecurie-plus");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const lignes = (n, i) => n === "Nicolas" ? [ligne(202612, 1000, 0)] : [ligne(202611, 1000, 0.01), ligne(202612, 1010, 0.004 + i / 1000)];
const donnees = (session, ecurie) => ({ ok: true, version: 107, genere: "2026-12-02T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: lignes(n, i) })),
  marche: { indices: ["S&P 500"], mois: [[202611, 0.01], [202612, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: ecurie || {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const ko = [], ok = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c || d === undefined ? "" : "  →  " + JSON.stringify(d))); if (!c) ko.push(m); };
const TRES = { ok: true, total: 2, trouves: [], tresors: [{ circuit: "abudhabi", mois: 12, chrono: true, final: true, fige: true, chercheurs: [{ nom: "Kévin", j: 20261216, s: 80, pa: 1 }, { nom: "Clément", j: 20261216, s: 314, pa: 1 }] }] };
(async () => {
  const b = await chromium.launch();
  for (const sombre of [false, true]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", colorScheme: sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [];
    p.on("pageerror", e => err.push(e.message));
    await p.clock.setFixedTime(new Date("2026-12-20T10:00:00"));
    const ecu = { "Clément": { equip: { plaque: "chercheur" } }, "Devlin": { equip: { plaque: "aucune" } }, "Kévin": { equip: { casque: "damier" } } };
    await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
      r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tresors" ? TRES : c.action === "tickets" || c.action === "avent" ? { ok: true } : donnees({ role: "perso", nom: "Théo" }, ecu)) }); });
    await p.addInitScript(() => { ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.saison1", "versus.ecurieTeaser", "versus.q3dAffichette", "versus.portraitOu"].forEach(k => localStorage.setItem(k, "1")); localStorage.setItem("versus.cle", "x"); });
    await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 });
    await p.waitForFunction(() => typeof chercheursNoel === "function" && (typeof TRESORS !== "undefined" && TRESORS ? true : (chargerTresors(), false)), null, { timeout: 15000 }).catch(() => {});
    await p.waitForTimeout(1500);
    const r = await p.evaluate(() => ({ k: equipDe("Kévin").plaque, kAuto: !!equipDe("Kévin").plaqueAuto, c: equipDe("Clément").plaque, d: equipDe("Devlin").plaque, t: equipDe("Théo").plaque,
      or1: plaqueEstOr("chercheuror"), or2: plaqueEstOr("chercheur"), or3: plaqueEstOr("hiverdore"), kh: plaqueDe("Kévin") }));
    const s = sombre ? " (sombre)" : "";
    ok(r.k === "chercheuror" && r.kAuto, "Kévin (aucune plaque choisie, 1er définitif) porte tout seul le Chercheur de Noël DORÉ" + s, r);
    ok(/Chercheur de Noël/.test(r.kh), "la plaque dorée de Kévin s'affiche à côté de son nom" + s, r.kh.slice(0, 120));
    ok(r.c === "chercheur", "Clément garde la plaque qu'il a choisie (argent)" + s, r);
    ok(r.d === "aucune" && r.t === "aucune", "Devlin et Théo, sans plaque dorée, n'ont rien d'ajouté (jamais une plaque argent toute seule)" + s, r);
    ok(r.or1 && !r.or2 && r.or3, "seules les plaques en or comptent (Chercheur doré, Hiver doré ; pas l'argent)" + s, r);
    ok(!err.length, "0 erreur JS" + s, err);
    await ctx.close();
  }
  await b.close(); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
