/* Test (02/12/2026, décision de Théo) · 🎄 Avent : un VRAI score à 3 vies refusé par un serveur pas encore à jour (ancien plafond : « Score impossible pour ce jeu »)
   n'est plus effacé : il reste en file chez le pilote, repart toutes les 20 min, et compte dès que le serveur est mis à jour. Les autres refus (« saisie » d'une autre sorte)
   effacent toujours le score. Fausses données uniquement (serveur Google intercepté).
   Serveur local ouvert : python3 -m http.server 8771 &  puis  node outils-tests/tavent-plafond.js   (PORT=… pour un autre port) */
const { chromium } = require("playwright");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 87, genere: "2026-12-02T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const ko = [], ok = (c, m) => { console.log((c ? "OUI " : "NON ") + m); if (!c) ko.push(m); };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.install({ time: new Date("2026-12-02T13:45:00") });
  const S = { plafond: 120, envois: [] };
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "aventCase") return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, accepte: true, ouvert: true, mes: {} }) });
    if (c.action === "avent") { if (c.op === "score") S.envois.push(c);
      const rep = c.op !== "score" ? { ok: true, ouvert: true, mes: {} } : c.jeu === "pile" ? { ok: false, erreur: "saisie", message: "Jeu inconnu." }
        : c.score > S.plafond ? { ok: false, erreur: "saisie", message: "Score impossible pour ce jeu." } : { ok: true, ouvert: true, mes: { [c.jeu]: c.score }, message: "Record de Noël enregistré." };
      return r.fulfill({ contentType: "application/json", body: JSON.stringify(rep) }); }
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : donnees({ role: "perso", nom: "Clément" })) }); });
  await p.addInitScript(() => { for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1"]) { const [a, v] = k.split(":"); localStorage.setItem("versus." + a, v); }
    localStorage.setItem("versus.avent", JSON.stringify([1, 2])); });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.clock.runFor(3000);
  // 1 · le 131 de Clément part et l'ancien serveur le refuse (plafond 120)
  await p.evaluate(() => { const R = recordsAvent(); R.cadeaux = 131; stock.set("versus.aventRecords", JSON.stringify(R)); mettreEnFileAvent("cadeaux", 131); });   // comme à la fin d'une partie (ligne « if (mieux …) »)
  for (let k = 0; k < 20 && !(await p.evaluate(() => (fileAvent().cadeaux || {}).apres > 0)); k++) await p.clock.runFor(500);
  let e = await p.evaluate(() => ({ f: fileAvent().cadeaux || null, r: recordsAvent().cadeaux }));
  ok(S.envois.some(c => c.jeu === "cadeaux" && c.score === 131), "le 131 est bien envoyé au serveur");
  ok(e.f && e.f.s === 131 && e.f.apres > 0, "refusé par l'ancien plafond : il RESTE en file, avec une relance plus tard " + JSON.stringify(e.f));
  ok(e.r === 131, "il reste affiché comme record chez le pilote (⏳ en route) " + e.r);
  // 2 · pendant 20 min, pas de rafale d'envois
  const n1 = S.envois.length; await p.clock.runFor(10 * 60000);
  ok(S.envois.length === n1, "aucun renvoi avant 20 min (" + (S.envois.length - n1) + " envoi)");
  // 3 · le serveur est mis à jour (plafond relevé) : au renvoi suivant, le 131 compte
  S.plafond = 10000; await p.clock.runFor(11 * 60000); await p.clock.runFor(2000);
  e = await p.evaluate(() => ({ f: fileAvent().cadeaux || null, r: recordsAvent().cadeaux }));
  ok(S.envois.filter(c => c.jeu === "cadeaux" && c.score === 131).length >= 2 && !e.f, "après la mise à jour du serveur, le 131 repart tout seul et compte (file vide) " + JSON.stringify(e));
  // 4 · un autre refus « saisie » (jeu inconnu) efface toujours le score (rien ne reste coincé)
  await p.evaluate(() => { const f = fileAvent(); f.pile = { s: 50, apres: 0, app: "t" }; stock.set("versus.aventFile", JSON.stringify(f)); envoyerFileAvent(); }); await p.clock.runFor(2000);
  e = await p.evaluate(() => fileAvent().pile || null);
  ok(!e, "un autre refus (« Jeu inconnu ») retire toujours le score de la file " + JSON.stringify(e));
  ok(!err.length, "0 erreur JS " + JSON.stringify(err));
  await b.close(); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
