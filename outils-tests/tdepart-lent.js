/* Test v24.31 (23/12/2026) · ⏱️ départ LENT : le serveur note le départ quand la demande lui arrive. Nicolas : 26 manches de « Où est le cadeau ? » refusées
   (« trop rapide pour le temps écoulé »). Un vrai record ne doit plus jamais se perdre pour ça ; un score inventé reste refusé. Fausses données.
   python3 -m http.server 8771 &  puis  node outils-tests/tdepart-lent.js */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "depart-lent"); fs.mkdirSync(DOSSIER, { recursive: true });
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = () => ({ ok: true, version: 87, genere: "2026-12-23T12:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session: { role: "perso", nom: "Nicolas" }, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); };

/** une page : S.etat = "ok" | "panne" (réseau coupé) | "muet" (la réponse n'arrive qu'au « lacher ») ; S.debut = demandes de jeton ; S.max = questions d'état en même temps (au plus) */
async function page(b, sombre) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", colorScheme: sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.install({ time: new Date("2026-12-23T11:00:00+01:00") }); await p.clock.resume();
  const S = { corps: [], scores: [], etat: "ok", debut: 0, enCours: 0, max: 0, lectures: 0, muets: [] };
  const etatOk = () => ({ ok: true, repart: 1, ouvert: true, cases: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], mes: {}, classements: {} });
  await p.route("https://script.google.com/**", async r => {
    const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "avent" && c.op === "debut") { S.debut++; S.corps.push(c); if (S.occupe) { S.occupe = false; return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: false, erreur: "occupe" }) }); } if (S.lenteur) await new Promise(f => setTimeout(f, S.lenteur)); S.t0 = Date.now() - (c.retard || 0) * 1000; return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, jeton: "j" + S.debut }) }); }
    if (c.action === "avent" && c.op === "etat") {
      S.lectures++; S.enCours++; S.max = Math.max(S.max, S.enCours); const fin = () => { S.enCours--; };
      if (S.etat === "panne") { await new Promise(x => setTimeout(x, 300)); fin(); return r.abort(); }
      if (S.etat === "muet") return S.muets.push(() => { fin(); r.fulfill({ contentType: "application/json", body: JSON.stringify(etatOk()) }).catch(() => { }); });
      fin(); return r.fulfill({ contentType: "application/json", body: JSON.stringify(etatOk()) });
    }
    if (c.op === "score" || c.op === "partie") { const e = (Date.now() - S.t0) / 1000, non = e + S.marge < c.duree; S.scores.push({ s: c.score, e, d: c.duree, non });   // comme Avent.js / Semaine.js : temps écoulé depuis l'ARRIVÉE du départ
      return r.fulfill({ contentType: "application/json", body: JSON.stringify(non ? { ok: false, erreur: "saisie", message: "Score trop rapide pour le temps écoulé depuis le départ : il ne compte pas." } : { ok: true, repart: 1, ouvert: true, mes: { gobelets: c.score }, classements: {}, garde: c.score }) }); }
    if (c.action === "avent" || c.action === "aventCase") return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, accepte: true, ouvert: true, repart: 1, mes: {} }) });
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : c.action === "demarrage" ? { ok: false, erreur: "inconnue", message: "Action inconnue" } : donnees()) });
  });
  await p.addInitScript(() => { if (localStorage.getItem("versus.cle")) return; localStorage.setItem("versus.cle", "n"); localStorage.setItem("versus.podMode", "jeux"); localStorage.setItem("versus.jxOnglet", "jouer");
    for (const k of ["aventRepart", "q3dAffichette", "tuto1", "lutinVu", "bullePortrait", "chauffe1", "saison1", "ecurieTeaser", "aventVies"]) localStorage.setItem("versus." + k, "1");
    localStorage.setItem("versus.avent", JSON.stringify([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])); window.VER_SON_OFF = true; });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes && SOURCE === "api", null, { timeout: 20000 }); await p.waitForTimeout(800);
  await p.evaluate(() => document.querySelectorAll(".tuto, .revel, .bulle-portrait, .ba, .nvs, .ann-ov, .nv-bulle").forEach(x => x.remove()));
  return { ctx, p, err, S };
}
/** ouvre la case 12 (course des bonshommes) alors que l'état des jeux de Noël n'est pas arrivé */
async function caseBonshommes(p) {
  await p.evaluate(() => { AVENT_SRV = null; document.querySelectorAll(".av-case").forEach(x => { if (x.jeu) x.jeu.stop(); x.remove(); }); ouvrirCaseAvent(12); });
  await p.waitForSelector(".av-case [data-avj='go']", { timeout: 5000 });
}
const lire = p => p.evaluate(() => { const c = document.querySelector(".av-case"), v = c && c.querySelector(".avj-voile"), m = v && v.querySelector(".avj-pause"), g = c && c.jeu && c.jeu.etat ? c.jeu.etat() : null;
  return { msg: m ? m.textContent : "", reessai: !!(m && m.querySelector(".avj-reessai")), cache: !!(v && v.hidden), enJeu: !!(g && g.enJeu) }; });
async function attendre(p, f, max) { const t = Date.now(); while (Date.now() - t < max) { const r = await lire(p); if (f(r)) return r; await p.waitForTimeout(100); } return await lire(p); }
const deborde = () => [...document.querySelectorAll(".av-case *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).map(e => e.className).slice(0, 5);


(async () => { const b = await chromium.launch();
  const cas = async (nom, o, f) => { const { ctx, p, err, S } = await page(b, false); Object.assign(S, { marge: .5, t0: Date.now() }, o); await f(p, S, nom); ok(!err.length, nom + " : 0 erreur JS", err.slice(0, 3)); await ctx.close(); };
  /** une vraie partie de d secondes : le départ demandé au début, le score envoyé à la fin */
  const jouer = (p, d) => p.evaluate(async d => { const G = { pid: avPid(), tj: Date.now() }; demanderJetonAvent("gobelets", G); await new Promise(f => setTimeout(f, d * 1000)); mettreEnFileAvent("gobelets", 2699816, "", { pid: G.pid, j: G.jeton, d }); }, d);
  await Promise.all([
    cas("départ rapide", {}, async (p, S, n) => { const t = Date.now(); await jouer(p, 3); await p.waitForTimeout(1200); ok(S.scores.length === 1 && !S.scores[0].non && Date.now() - t < 6000, n + " : envoyé tout de suite, compté", S.scores); }),
    cas("départ lent (9 s)", { lenteur: 9000, marge: 4.5 }, async (p, S, n) => { await jouer(p, 12); await p.waitForTimeout(7500); ok(S.scores.length === 1 && !S.scores[0].non, n + " : l'envoi attend, compté du premier coup", S.scores); }),
    cas("refusé quand même", {}, async (p, S, n) => { S.marge = -8; await jouer(p, 3); await p.waitForTimeout(1500); const f = await p.evaluate(() => ({ f: fileAvent().gobelets, g: aventGardes().gobelets })); ok(S.scores.length === 1 && S.scores[0].non && f.f && f.f.te === 1 && f.g === undefined, n + " : le record reste en file, pas abandonné", { f, s: S.scores });
      await p.waitForTimeout(31500); const g = await p.evaluate(() => ({ f: fileAvent().gobelets || null, r: recordsAvent().gobelets })); ok(S.scores.length === 2 && !S.scores[1].non && !g.f, n + " : renvoyé 30 s après, compté", { g, s: S.scores }); }),
    cas("serveur occupé au départ", { occupe: true }, async (p, S, n) => { await jouer(p, 3); await p.waitForTimeout(1200); ok(S.corps.length >= 2 && S.corps[1].retard >= 0 && S.scores.length === 1 && !S.scores[0].non, n + " : le 2e essai dit son retard", { c: S.corps, s: S.scores }); }),
    cas("score inventé", { marge: -1e6 }, async (p, S, n) => { await p.evaluate(() => { mettreEnFileAvent("gobelets", 9999816, "", { pid: "x", j: "faux", d: 9 }); }); await p.waitForTimeout(800);
      for (let i = 0; i < 6; i++) { await p.evaluate(() => { const f = fileAvent(); if (f.gobelets) { delete f.gobelets.apres; stock.set("versus.aventFile", JSON.stringify(f)); envoyerFileAvent(); } }); await p.waitForTimeout(500); }
      const g = await p.evaluate(() => ({ f: fileAvent().gobelets || null, g: aventGardes().gobelets })); ok(S.scores.length === 5 && !g.f && g.g === 9999816, n + " : 5 envois au plus, puis refusé pour de bon", { g, n: S.scores.length }); }),
    cas("jeux de 2027", { lenteur: 7000, marge: 3.5 }, async (p, S, n) => { const r = await p.evaluate(async () => { const t = Date.now(), d = posterAdmin({ action: "croquet", op: "debut" }, 15000); await new Promise(f => setTimeout(f, 8000)); const j = await d; return posterAdmin({ action: "croquet", op: "partie", depart: j.jeton, duree: (Date.now() - t) / 1000 }, 15000); }); ok(r.ok && S.scores.length === 1, n + " : même attente, compté", { r, s: S.scores }); })]);
  await b.close(); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0); })();
