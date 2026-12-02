/* Test (02/12/2026, signalé par Devlin) · 🎄 Avent : un objet raté (cadeau qui tombe à côté, flocon, lutin, cheminée) coûte toujours une vie,
   même pendant l'invincibilité d'1 s qui suit un choc (avant : on laissait filer des cadeaux gratuitement juste après une vie perdue).
   Seuls deux ratés dans le même instant (0,15 s, une double chute) n'en coûtent qu'une ; un choc pendant l'invincibilité reste gratuit (inchangé).
   Fausses données. Serveur local : python3 -m http.server 8771 &  puis  node outils-tests/tavent-rate.js   (PORT=…) */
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
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" })).newPage(), err = [];
  p.on("pageerror", e => err.push(e.message));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "avent" || c.action === "aventCase" ? { ok: true, repart: 1, ouvert: true, mes: {} } : c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : donnees({ role: "perso", nom: "Devlin" })) }); });
  await p.addInitScript(() => { for (const k of ["cle:x", "tuto1:1", "aventVies:1", "aventRepart:1", "lutinVu:1"]) { const [a, v] = k.split(":"); localStorage.setItem("versus." + a, v); } });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 });
  const r = await p.evaluate(() => { const h = jeuAvent(document.createElement("div"), "cadeaux"); h.stop(); h.demarrer(); const G = h.etat(); G.son = () => { };
    const v0 = G.vies; G.perdre(); const v1 = G.vies, inv = G.inv;          // un choc : -1 vie, invincible 1 s
    G.t += .3; G.perdre(); const v2 = G.vies;                                 // un 2e choc pendant l'invincibilité : gratuit (inchangé)
    G.perdre(true); const v3 = G.vies;                                        // un cadeau raté pendant l'invincibilité : coûte une vie
    G.t += .05; G.perdre(true); const v4 = G.vies;                            // un 2e cadeau raté dans le même instant (double chute) : pas de 2e vie
    return { v0, v1, inv, v2, v3, v4, fin: G.fin }; });
  ok(r.v1 === r.v0 - 1 && r.inv > 0, "un choc coûte une vie et rend invincible 1 s " + JSON.stringify(r));
  ok(r.v2 === r.v1, "un 2e choc pendant l'invincibilité reste gratuit (inchangé)");
  ok(r.v3 === r.v2 - 1, "un cadeau raté pendant l'invincibilité coûte une vie (Devlin, 02/12)");
  ok(r.v4 === r.v3 || r.fin, "deux ratés dans le même instant (double chute) n'en coûtent qu'une");
  ok(!err.length, "0 erreur JS " + JSON.stringify(err));
  await b.close(); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
