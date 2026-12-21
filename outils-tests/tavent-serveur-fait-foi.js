/* Test v24.19 · le serveur fait foi pour mon record de l'Avent : si l'admin corrige un score dans le Sheet (20 → 13), mon téléphone s'aligne (« Ton record » et classement),
   sauf si un envoi est en attente, et jamais pour les jeux de manches. Fausses données. */
const { chromium } = require("playwright");
const PORT = process.env.PORT || 8771;
const versus = sess => ({ ok: true, version: 195, genere: "2026-11-24T10:00:00", majTexte: "", enveloppes: ["PEA"], personnes: [{ nom: "Théo", rows: [] }, { nom: "Devlin", rows: [] }],
  marche: { indices: [], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, heure: 19, personnes: ["Théo", "Devlin"] }, lignes: {}, premierMillion: null,
  session: sess, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
(async () => {
  const b = await chromium.launch(), ko = [], ok = (c, t) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message));
  await p.clock.setFixedTime(new Date("2026-12-21T14:00:00"));
  await p.route("https://script.google.com/**", r => r.fulfill({ contentType: "application/json", body: JSON.stringify(versus({ role: "perso", nom: "Théo" })) }));
  await p.addInitScript(() => { localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1"); });
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes && typeof recevoirAvent === "function"); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => { const rep = mes => ({ ok: true, ouvert: true, cases: [14], mes: mes, classements: { guirlande: [{ nom: "Devlin", score: 19 }, { nom: "Clément", score: 13 }, { nom: "Théo", score: Object.values(mes)[0] || 13 }] }, maintenant: Date.now() }); const out = {}; stock.set("versus.aventRecords", JSON.stringify({ guirlande: 20, rennes: 2099825 })); stock.set("versus.aventFile", "{}");
    recevoirAvent(rep({ guirlande: 13, rennes: 1999800 })); const R = recordsAvent(); out.garde = R.guirlande; out.rennes = R.rennes;
    stock.set("versus.aventRecords", JSON.stringify({ guirlande: 20 })); stock.set("versus.aventFile", JSON.stringify({ guirlande: { s: 20 } }));
    recevoirAvent(rep({ guirlande: 13 })); out.attente = recordsAvent().guirlande;
    stock.set("versus.aventFile", "{}"); stock.set("versus.aventRecords", JSON.stringify({ guirlande: 10 })); recevoirAvent(rep({ guirlande: 13 })); out.monte = recordsAvent().guirlande; return out; });
  ok(r.garde === 13, "record local 20, serveur 13 et rien en attente : mon téléphone passe à 13 (" + r.garde + ")");
  ok(r.rennes === 2099825, "jeu de manches (rennes) : jamais réaligné (" + r.rennes + ")");
  ok(r.attente === 20, "un envoi en attente : mon record local est gardé (" + r.attente + ")");
  ok(r.monte === 13, "record local plus bas que le serveur : il monte toujours (" + r.monte + ")");
  ok(!err.length, "0 erreur JS " + err.slice(0, 2).join(" | "));
  await b.close(); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI");
})();
