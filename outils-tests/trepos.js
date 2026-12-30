/* Test (02/12/2026, Devlin : « l'appli bouffe énormément de batterie ») · 🔋 le mode repos (js/repos.js).
   Mesure le travail du processeur (Performance.getMetrics › TaskDuration) sur la page de la course : actif, puis après 10 s sans toucher (repos),
   puis après un toucher (tout repart, sauf la piste 2D qui ne repart que touchée elle-même : v21.64, voir aussi tbatterie.js). Une piste 2D sortie de l'écran est en pause ; une case de l'Avent ouverte (un jeu) n'est jamais mise au repos.
   Fausses données uniquement. Serveur local ouvert : python3 -m http.server 8771 &  puis  node outils-tests/trepos.js   (PORT=… pour un autre port) */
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
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", isMobile: true, hasTouch: true }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "avent" || c.action === "aventCase") return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, repart: 1, accepte: true, ouvert: true, cases: [1, 2], mes: {}, classements: {} }) });
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : donnees({ role: "perso", nom: "Devlin" })) }); });
  await p.addInitScript(() => { for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "aventRepart:1"]) { const [a, v] = k.split(":"); localStorage.setItem("versus." + a, v); } localStorage.setItem("versus.avent", "[1,2]"); });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 });
  await p.evaluate(() => { try { allerA("trophees"); } catch (e) { } }); await p.waitForTimeout(2000);
  const cdp = await ctx.newCDPSession(p); await cdp.send("Performance.enable");
  const cpu = async ms => { const m = async () => (await cdp.send("Performance.getMetrics")).metrics.find(x => x.name === "TaskDuration").value; const a = await m(); await p.waitForTimeout(ms); return Math.round((await m() - a) / (ms / 1000) * 100); };
  const etat = () => p.evaluate(() => ({ repos: document.body.classList.contains("repos"), svg: [...document.querySelectorAll("svg.p2-svg")].map(s => s.animationsPaused()) }));
  const nSvg = await p.evaluate(() => document.querySelectorAll("svg.p2-svg").length);
  // v24.65 : pendant une course en 2D le décor est figé, même touché ; on vérifie, puis on attend l'arrivée
  if (await p.evaluate(() => !!(GP_INST && GP_INST.api.type === "2d" && GP_INST.api.enCours()))) { await p.evaluate(() => ["touchstart", "touchend"].forEach(t => document.querySelector("svg.p2-svg").dispatchEvent(new Event(t, { bubbles: true })))); await p.waitForTimeout(300);
    const r = await p.evaluate(() => ({ roule: GP_INST.api.enCours(), fige: document.querySelector("svg.p2-svg").animationsPaused() })); ok(!r.roule || r.fige, "course en cours : décor figé, même touché (v24.65) " + JSON.stringify(r)); }
  await p.waitForFunction(() => !(GP_INST && GP_INST.api.enCours()), null, { timeout: 90000 }); await p.waitForTimeout(300);
  await p.evaluate(() => ["touchstart", "touchend"].forEach(t => document.querySelector("svg.p2-svg").dispatchEvent(new Event(t, { bubbles: true }))));   // 02/12 : repos à 5 s, la mesure « active » part d'un toucher SUR la piste
  const actif = await cpu(3500); let e = await etat();
  ok(nSvg > 0 && !e.repos && e.svg.every(x => !x), "page de la course, on vient de toucher : animations en marche (" + actif + " % du processeur) " + JSON.stringify(e));
  await p.waitForTimeout(6000); await p.waitForFunction(() => document.body.classList.contains("repos"), null, { timeout: 20000 }).catch(() => null);   // v21.64 : le délai repart de la fin d'une course (course en direct à l'arrivée)
  e = await etat(); const repos = await cpu(8000);
  ok(e.repos && e.svg.every(x => x), "5 s sans toucher : mode repos (piste 2D et têtes en pause) " + JSON.stringify(e));
  ok(repos <= Math.max(5, actif * 0.15), "au repos, le processeur ne travaille presque plus : " + repos + " % (contre " + actif + " %)");
  await p.evaluate(() => document.dispatchEvent(new Event("touchstart"))); await p.waitForTimeout(300); e = await etat();
  ok(!e.repos && e.svg.every(x => x), "un toucher ailleurs : le reste repart aussitôt, mais pas la piste (v21.64, 🔋 Économie) " + JSON.stringify(e));
  await p.evaluate(() => ["touchstart", "touchend"].forEach(t => document.querySelector("svg.p2-svg").dispatchEvent(new Event(t, { bubbles: true })))); await p.waitForTimeout(300); e = await etat();
  ok(!e.repos && e.svg.every(x => !x), "un toucher sur la piste : elle repart aussitôt (v21.64) " + JSON.stringify(e));
  // une piste sortie de l'écran est en pause même sans repos
  await p.evaluate(() => { const s = document.querySelector("svg.p2-svg"); if (!s) return; window.scrollTo(0, s.getBoundingClientRect().bottom + scrollY + 50); }); await p.waitForTimeout(2600);
  e = await p.evaluate(() => { const s = document.querySelector("svg.p2-svg"); if (!s) return { absente: true }; const r = s.getBoundingClientRect(); return { hors: r.bottom < 0 || r.top > innerHeight, p: s.animationsPaused(), repos: document.body.classList.contains("repos") }; });
  ok(!e.hors || (e.p && !e.repos), "piste 2D sortie de l'écran : en pause tout de suite (sans attendre le repos) " + JSON.stringify(e));
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(2600);
  // un jeu ouvert (case de l'Avent) n'est jamais mis au repos
  await p.evaluate(() => { ouvrirAvent(); ouvrirCaseAvent(2); }); await p.waitForTimeout(15000); e = await etat();
  ok(!e.repos, "une case de l'Avent ouverte (un jeu) : jamais de repos, même 15 s sans toucher " + JSON.stringify(e));
  ok(!err.length, "0 erreur JS " + JSON.stringify(err));
  await b.close(); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
