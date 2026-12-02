/* Test (02/12/2026, décision de Théo) · 🎄 Avent V121 : « tous les scores à 0, on repart sur de bonnes bases ». Le serveur envoie l'heure de sa remise à zéro (« repart ») :
   l'appli oublie alors ses records, sa file et ses essais d'avant (une seule fois, les cases ouvertes restent), puis envoie « repart » avec chaque score.
   Un refus « repart » relit l'état du serveur (au plus toutes les 30 s, jamais en boucle). Fausses données uniquement (serveur Google intercepté).
   Serveur local ouvert : python3 -m http.server 8771 &  puis  node outils-tests/tavent-repart.js   (PORT=… pour un autre port) */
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
  await p.clock.install({ time: new Date("2026-12-03T19:00:00") });
  const RP = 1796300000000, S = { repart: 0, envois: [], etats: 0 };   // repart 0 = ancien serveur (pas encore mis en ligne)
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "aventCase") return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, accepte: true, ouvert: true, mes: {} }) });
    if (c.action === "avent") { let rep;
      if (c.op !== "score") { S.etats++; rep = Object.assign({ ok: true, ouvert: true, mes: {}, cases: [1, 2, 3], mesEssais: {} }, S.repart ? { repart: S.repart } : {}); }
      else { S.envois.push(c); rep = S.repart && c.repart !== S.repart ? { ok: false, erreur: "repart", message: "Les scores de Noël ont été remis à zéro." } : { ok: true, ouvert: true, mes: { [c.jeu]: c.score }, repart: S.repart || undefined }; }
      return r.fulfill({ contentType: "application/json", body: JSON.stringify(rep) }); }
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : donnees({ role: "perso", nom: "Kévin" })) }); });
  await p.addInitScript(() => { for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1", "aventVies:1"]) { const [a, v] = k.split(":"); localStorage.setItem("versus." + a, v); }
    if (!localStorage.getItem("versus.avent")) { localStorage.setItem("versus.avent", JSON.stringify([1, 2, 3]));
      localStorage.setItem("versus.aventRecords", JSON.stringify({ cadeaux: 117 })); localStorage.setItem("versus.aventFile", JSON.stringify({ renne: { s: 150, apres: 0, app: "t", vies: 1 } }));
      localStorage.setItem("versus.aventEssais", JSON.stringify({ cadeaux: { n: 4, s: 12 } })); } });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.clock.runFor(4000);
  // 1 · ancien serveur (pas de « repart ») : rien n'est oublié, l'envoi porte repart: 0
  let e = await p.evaluate(() => ({ R: recordsAvent(), F: fileAvent(), E: fileEssaisAvent(), rp: aventRepart() }));
  ok(e.R.cadeaux === 117 && S.envois.some(c => c.jeu === "renne" && c.repart === 0), "ancien serveur : records gardés, l'envoi porte repart: 0 (sans effet chez lui) " + JSON.stringify(e));
  await p.evaluate(() => chargerAvent(true)); await p.clock.runFor(2000);
  { await p.evaluate(() => { ouvrirAvent(); ouvrirCaseAvent(2); }); await p.clock.runFor(1500); await p.click(".av-case [data-avj='go']"); await p.clock.runFor(500);
    const z = await p.evaluate(() => { const m = document.querySelector(".av-case .avj-pause"), v = document.querySelector(".av-case .avj-voile"); return { m: m ? m.textContent : "", cache: v ? v.hidden : null }; });
    ok(/en pause/.test(z.m) && z.cache === false, "ancien serveur (pas de remise à zéro) : « Jouer » affiche la pause, la partie ne démarre pas " + JSON.stringify(z));
    await p.evaluate(() => document.querySelectorAll(".av-case").forEach(x => { if (x.jeu) x.jeu.stop(); x.remove(); })); }
  // 2 · le serveur est mis en ligne (remise à zéro) : à la lecture de l'état, l'appli oublie tout ce qui date d'avant
  S.repart = RP; await p.evaluate(() => { const f = fileAvent(); f.renne = { s: 150, apres: 0, app: "t", vies: 1 }; stock.set("versus.aventFile", JSON.stringify(f)); }); const n0 = S.envois.length;
  await p.evaluate(() => envoyerFileAvent()); await p.clock.runFor(3000);
  e = await p.evaluate(() => ({ R: recordsAvent(), F: fileAvent(), E: fileEssaisAvent(), rp: aventRepart(), cases: aventOuvertes() }));
  ok(S.envois.slice(n0).some(c => c.repart === 0) && e.rp === RP, "un envoi refusé « repart » relit l'état du serveur, qui donne l'heure de la remise à zéro " + e.rp);
  ok(!Object.keys(e.R).length && !Object.keys(e.F).length && !Object.keys(e.E).length, "records, file d'envoi et essais d'avant sont oubliés " + JSON.stringify(e));
  ok(e.cases.join() === "1,2,3", "les cases ouvertes restent " + e.cases);
  // 3 · pas de boucle : 2 min sans rien à envoyer → au plus quelques lectures d'état
  const et0 = S.etats; await p.clock.runFor(120000);
  ok(S.etats - et0 <= 3, "pas de rafale de lectures d'état après la remise à zéro (" + (S.etats - et0) + " en 2 min)");
  // 4 · un nouveau score part avec le bon « repart » et compte
  await p.evaluate(() => { const R = recordsAvent(); R.cadeaux = 40; stock.set("versus.aventRecords", JSON.stringify(R)); mettreEnFileAvent("cadeaux", 40); }); await p.clock.runFor(3000);
  const der = S.envois[S.envois.length - 1]; e = await p.evaluate(() => ({ F: fileAvent(), R: recordsAvent() }));
  ok(der && der.jeu === "cadeaux" && der.score === 40 && der.repart === RP && !e.F.cadeaux && e.R.cadeaux === 40, "nouveau score après la remise à zéro : envoyé avec repart, accepté, gardé " + JSON.stringify({ der, e }));
  { await p.evaluate(() => { ouvrirAvent(); ouvrirCaseAvent(2); }); await p.clock.runFor(1500); await p.click(".av-case [data-avj='go']"); await p.clock.runFor(500);
    const z = await p.evaluate(() => { const m = document.querySelector(".av-case .avj-pause"), v = document.querySelector(".av-case .avj-voile"); return { m: !!m, cache: v ? v.hidden : null }; });
    ok(!z.m && z.cache === true, "serveur à jour (remise à zéro faite) : la pause est levée toute seule, la partie démarre " + JSON.stringify(z));
    await p.evaluate(() => document.querySelectorAll(".av-case").forEach(x => { if (x.jeu) x.jeu.stop(); x.remove(); })); }
  // 5 · la remise à zéro n'a lieu qu'une fois : un état qui redonne le même « repart » ne réefface rien
  await p.evaluate(() => chargerAvent(true)); await p.clock.runFor(2000);
  e = await p.evaluate(() => recordsAvent());
  ok(e.cadeaux === 40, "le même « repart » relu plus tard n'efface pas les nouveaux records " + JSON.stringify(e));
  ok(!err.length, "0 erreur JS " + JSON.stringify(err));
  await b.close(); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
