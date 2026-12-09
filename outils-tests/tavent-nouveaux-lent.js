/* 09/12/2026 (Théo : « pourquoi les potins de l'Atelier aujourd'hui ? ») : tant que le serveur de l'Avent n'a pas répondu, un joueur doit voir les nouvelles cases
   ouvertes à tous par défaut (9 orientation, 13 photo, 18 aurore, 22 enquête), pas l'ancien contenu. Lancer : PORT=… node outils-tests/tavent-nouveaux-lent.js (AVANT=<ancien 10-avent.js> pour rejouer le bug) */
const { chromium } = require("playwright");
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const CLES = ["noel", "dunes", "chateau", "terrier", "anneau", "pandora", "etoiles", "ratatouille", "envers", "odyssee", "chocolat", "titans", "multivers"];
const SEL = CLES.map(k => ".t-acc-" + k).join(", ");
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [0, val, 0, r, 0].concat(Array(20).fill(0))];
function donnees(session, ecurie) {
  const personnes = NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 1000 + i, 0.01), ligne(202611, 1010 + i * 3, 0.01 + i / 200)] }));
  return { ok: true, version: 87, genere: "2026-11-25T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie"], personnes,
    marche: { indices: ["S&P 500"], mois: [[202610, 0.004, 0.005], [202611, 0.004, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
    marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
    liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} };
}

(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" }); const p = await ctx.newPage(); const err = [];
  p.on("pageerror", e => err.push(e.message)); await p.clock.setFixedTime(new Date("2026-12-09T15:10:00"));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"); if (c.action === "avent") return; /* l'Avent ne répond jamais (serveur lent) */
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : c.action === "tickets" ? { ok: true, ouvert: false } : donnees({ role: "perso", nom: "Nicolas" }, {})) }); });
  await p.addInitScript(() => { localStorage.setItem("versus.cle", "x"); });
  if (process.env.AVANT) await p.route("**/js/10-avent.js*", r => r.fulfill({ contentType: "application/javascript", body: require("fs").readFileSync(process.env.AVANT, "utf8") }));
  await p.goto("http://localhost:" + (process.env.PORT || 8771) + "/index.html"); await p.waitForTimeout(3000);
  const r = await p.evaluate(() => [ titreCase(9), titreCase(13), titreCase(18), titreCase(22), caseAvent(9).type]);
  const bon = r[0] === "La course d'orientation" && r[1] === "Le concours photo de Noël" && r[2] === "Suis l'aurore" && r[3] === "L'enquête de l'Atelier" && !err.length;
  console.log((bon ? "OUI" : "NON") + " serveur de l'Avent pas encore répondu (joueur, 9/12) : les cases 9, 13, 18, 22 montrent les nouveaux jeux, pas l'ancien contenu " + JSON.stringify(r) + (err.length ? " erreurs " + err[0] : ""));
  console.log(bon ? "\nTout est OUI" : "\n1 NON"); await b.close(); process.exit(bon ? 0 : 1); })();
