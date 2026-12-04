/* Test (Théo et Clément, 04/12/2026 : « quand on rouvre l'appli, le Podium met 10 secondes à arriver ») · ⚡ l'ouverture en ~1 seconde.
   Fausses données uniquement (serveur Google intercepté) ; une 1re visite remplit les copies du téléphone, puis on rouvre l'appli
   avec un serveur LENT (8 s, comme un réveil d'Apps Script) et on regarde ce qui est déjà là au bout de 1,5 s :
   A. admin, 3/12/2026, 🎮 Jeux › 🏆 Classement : les onglets du Podium ET le classement de Noël de la bande (pas « les scores arrivent ») ;
   B. joueur (Clément), 🏁 Bourse : les onglets Course / Stand / Écurie / Trophées et le contenu ;
   C. admin, 12/1/2027, 🎮 Jeux › 🏆 Classement : le classement des jeux de la saison (copie), pas « Chargement » ;
   D. quand le serveur répond enfin, ses nouveaux chiffres remplacent la copie (le score qui a changé s'affiche) ;
   E. 0 erreur JS.
   Serveur local ouvert : python3 -m http.server 8771 &  puis  node outils-tests/touverture.js   (PORT=…) */
const { chromium } = require("playwright");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html", NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = (session, genere) => ({ ok: true, version: 108, genere, majTexte: "", enveloppes: ["Portefeuille"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const avent = kevin => ({ ok: true, ouvert: true, repart: 1, aujourdhui: 20261203, maintenant: Date.parse("2026-12-03T09:00:00Z"), fige: false, cases: [1, 2, 3], mes: {},
  classements: { cadeaux: [{ nom: "Kévin", score: kevin, essais: 23 }, { nom: "Théo", score: 175, essais: 14 }, { nom: "Clément", score: 160, essais: 9 }],
    renne: [{ nom: "Clément", score: 34, essais: 11 }, { nom: "Théo", score: 31, essais: 17 }] },
  roi: [{ nom: "Kévin", or: 1, jeux: 2 }, { nom: "Clément", or: 1, jeux: 2 }, { nom: "Théo", or: 0, jeux: 2 }], mesEssais: {} });
const jeux = pts => ({ ok: true, ouvert: true, saison: 2027, aujourdhui: 20270112, fini: false, champions: [], mois: [],
  classement: [{ nom: "Devlin", pts, victoires: 2, grand: 10, rang: 1, exaequo: false }, { nom: "Kévin", pts: 6, victoires: 0, grand: 6, rang: 2, exaequo: false }] });
const res = []; const dire = (ok, t) => { res.push(ok); console.log((ok ? "OUI " : "NON ") + t); };
async function scene(b, { date, session, mode, onglet, attendre, apresDate, aventKo, roi }) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message));
  await p.clock.setFixedTime(new Date(date));
  let lent = false;
  await p.route("https://script.google.com/**", async r => {
    const c = JSON.parse(r.request().postData() || "{}"); await new Promise(z => setTimeout(z, lent ? 8000 : 200));
    const d = donnees(session, date), J = jeux(lent ? 31 : 22);
    let A = avent(lent ? 260 : 212); if (lent && aventKo) A = { ok: false, erreur: "serveur", message: "panne" }; if (lent && roi) A = Object.assign(A, { fige: true, gagnants: { roi, etoiles: {} } });
    const body = c.action === "demarrage" ? { ok: true, demarrage: true, parts: { data: d, tresors: { ok: true, tresors: [], trouves: [], total: 0 }, tickets: { ok: true, ouvert: false }, avent: A, mj: { ok: true, ouvert: false }, semaine: { ok: true, ouvert: false } } }
      : c.action === "jeux" ? J : c.action === "avent" ? A : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : /^(semaine|tickets|mj|ver|awards)$/.test(c.action) ? { ok: true, ouvert: false } : d;
    try { await r.fulfill({ contentType: "application/json", body: JSON.stringify(body) }); } catch (e) { /* page fermée */ }
  });
  await p.addInitScript(([m, o, adm]) => { ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.saison1", "versus.q3dAffichette", "versus.ecurieTeaser", "versus.baVu.2026", "versus.baVu.2027", "versus.awAnnonce.2027"].forEach(k => localStorage.setItem(k, "1"));
    localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.podMode", m); localStorage.setItem("versus.jxOnglet", o); localStorage.setItem("versus.vue", "trophees");
    if (adm) sessionStorage.setItem("versus.adminOn", "1"); window.VER_SON_OFF = true; }, [mode, onglet, session.role === "admin"]);
  await p.goto(URL + "#trophees"); await p.waitForTimeout(4000);   // 1re visite : les copies se remplissent
  await p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles, .ba, .nvs, .bulle-portrait").forEach(x => x.remove()));
  if (apresDate) await p.clock.setFixedTime(new Date(apresDate));
  lent = true; await p.reload(); await p.waitForTimeout(aventKo ? 3000 : 1500);
  const t = async () => (await p.evaluate(() => (document.querySelector("#v-trophees") || {}).innerText || "")).replace(/\s+/g, " ");
  const a = { texte: await t(), onglets: await p.evaluate(() => [...document.querySelectorAll("#v-trophees .jx-tabs [data-jxo], #v-trophees .saison .pod-tabs [data-pod]")].map(x => x.textContent.trim())) };
  a.rang = await p.evaluate(() => { try { return htmlClassementAvent("cadeaux"); } catch (e) { return "?" + e.message; } });
  a.roi = await p.evaluate(() => { try { const r = rangRoiAvent(); return (r && r.long || "") + " | " + courseRoiAvent(true).filter(x => x.jeux).map(x => x.nom).join(); } catch (e) { return "?" + e.message; } });
  let apres = ""; if (attendre) { await p.waitForTimeout(9000); apres = await t(); }
  await ctx.close(); return { a, apres, err };
}
(async () => {
  const b = await chromium.launch(), err = [];
  const A = await scene(b, { date: "2026-12-03T10:00:00", session: { role: "admin" }, mode: "jeux", onglet: "classement", attendre: true });
  err.push(...A.err);
  dire(A.a.onglets.join(",").includes("Jouer") && A.a.onglets.join(",").includes("Classement"), "A · à 1,5 s (serveur lent de 8 s), admin 🎮 Jeux : les sous-onglets sont là (" + A.a.onglets.join(", ") + ")");
  dire(/Kévin/.test(A.a.texte) && /212/.test(A.a.texte) && !/arrivent/.test(A.a.texte), "A · à 1,5 s : le classement de Noël de la bande est déjà affiché (copie : Kévin 212), pas « les scores arrivent »");
  dire(/260/.test(A.apres) && !/212/.test(A.apres), "D · quand le serveur répond : le nouveau score (Kévin 260) remplace la copie");
  const B = await scene(b, { date: "2026-12-03T10:00:00", session: { role: "perso", nom: "Clément" }, mode: "bourse", onglet: "jouer" });
  err.push(...B.err);
  dire(/COURSE/.test(B.a.texte) && /STAND/.test(B.a.texte) && /ÉCURIE/.test(B.a.texte) && /CLÉMENT/.test(B.a.texte) && B.a.texte.length > 300, "B · à 1,5 s, joueur 🏁 Bourse (décembre) : Course, Stand, Écurie et le classement des pilotes sont là");
  const C = await scene(b, { date: "2027-01-12T10:00:00", session: { role: "admin" }, mode: "jeux", onglet: "classement", attendre: true });
  err.push(...C.err);
  dire(/Devlin/.test(C.a.texte) && /22/.test(C.a.texte) && !/Chargement du classement/.test(C.a.texte), "C · à 1,5 s, janvier 2027 : le classement des jeux de la saison est déjà là (copie : Devlin 22 pts)");
  dire(/31/.test(C.apres), "D · janvier 2027 : la réponse du serveur (Devlin 31 pts) remplace la copie");
  // relecture jeu-code-donnees (04/12) : jamais un faux roi le 25/12 avec la copie du 24 ; jamais une copie périmée « en direct » quand l'Avent est en panne
  const R = await scene(b, { date: "2026-12-24T20:00:00", apresDate: "2026-12-25T10:00:00", session: { role: "perso", nom: "Devlin" }, mode: "bourse", onglet: "jouer", attendre: true, roi: "Clément" });
  err.push(...R.err);
  dire(!/Roi de Noël[^.]{0,40}Kévin|🥇 ?Kévin/.test(R.a.texte) && !/Kévin/.test(R.a.roi), "F · le 25/12, copie prise le 24 au soir, serveur lent : aucun faux roi (Kévin) affiché avant la réponse");
  const K = await scene(b, { date: "2026-12-03T10:00:00", apresDate: "2026-12-04T10:00:00", session: { role: "admin" }, mode: "jeux", onglet: "classement", aventKo: true });
  err.push(...K.err);
  dire(!/212/.test(K.a.texte) && !/Ton rang|1er sur 1/.test(K.a.rang), "G · partie Avent en panne : la copie d'hier n'est pas montrée « en direct », jamais « Ton rang » ni « 1er sur 1 »");
  dire(!err.length, "E · 0 erreur JS" + (err.length ? " : " + err.slice(0, 3).join(" | ") : ""));
  await b.close();
  console.log(res.every(Boolean) ? "Tout est OUI" : res.filter(x => !x).length + " NON"); process.exit(res.every(Boolean) ? 0 : 1);
})();
