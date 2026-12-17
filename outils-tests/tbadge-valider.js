/* Test (10/12/2026, Théo : « un badge rouge sur l'onglet Admin quand une chose est à valider aujourd'hui ») ·
   admin en « Le réel » : point rouge sur ⚙️ et « N à valider » sur 🗓️ Échéancier quand un sujet en cours aujourd'hui n'est pas validé ;
   rien quand tout est validé, rien pour un joueur, rien en « vue joueur ». Fausses données, script.google.com intercepté.
   PORT=… node outils-tests/tbadge-valider.js */
const { chromium } = require("playwright");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html", DOSSIER = process.env.CAPT || "/tmp/versus-captures/badge-valider";
require("fs").mkdirSync(DOSSIER, { recursive: true });
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 87, genere: "2026-12-10T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const ko = [], ok = (c, m, x) => { console.log((c ? "OUI " : "NON ") + m + (x !== undefined && !c ? " " + JSON.stringify(x) : "")); if (!c) ko.push(m); };
async function page(b, { session, quand, valides, vueJ, schema, bugs7 }) {
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: schema || "dark", serviceWorkers: "block" })).newPage(), err = [];
  p.on("pageerror", e => err.push(e.message));
  await p.clock.install({ time: new Date(quand) }); await p.clock.resume();
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "valider" ? { ok: true, valides, bugs7: bugs7 || 0 } : c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : ["avent", "aventCase", "mj", "ver", "journal"].includes(c.action) ? { ok: true } : donnees(session)) }); });
  await p.addInitScript(v => { for (const k of ["cle:x", "tuto1:1", "aventVies:1", "aventRepart:1", "lutinVu:1"]) { const [a, w] = k.split(":"); localStorage.setItem("versus." + a, w); }
    if (v) { sessionStorage.setItem("versus.adminOn", "1"); localStorage.setItem("versus.vueJoueur", "1"); } }, !!vueJ);
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 });
  await p.waitForTimeout(1500);
  const etat = () => p.evaluate(() => { const g = document.querySelector("#btn-reglages .regl-pastille"), b = document.querySelector('[data-adm-onglet="echeancier"] .adm-badge');
    const s7 = document.querySelector('[data-adm-onglet="sante"] .adm-bug7'); return { bug7: s7 ? s7.textContent : "", point: !!g, visible: g ? g.getBoundingClientRect().width > 6 : false, onglet: b ? b.textContent : "", sujets: typeof echAValiderAuj === "function" ? echAValiderAuj() : null }; });
  return { p, err, etat };
}
(async () => {
  const b = await chromium.launch();
  /* 17/12/2026 : Théo a tout validé dans la table (« pour éviter d'avoir 66 chantiers ») → avec la vraie table, aucun point rouge, même en décembre 2027 */
  { const { p, err, etat } = await page(b, { session: { role: "admin" }, quand: "2027-12-05T10:00:00", valides: {} });
    const e = await etat(); ok(!e.point && !e.onglet && e.sujets && !e.sujets.length, "vraie table (tout validé le 17/12/2026) : 05/12/2027, aucun point rouge", e); ok(!err.length, "0 erreur JS (vraie table)", err); await p.context().close(); }
  /* le mécanisme, avec un sujet remis « à valider » pour l'essai (les Failles, en cours le 05/12/2027) */
  { const { p, err, etat } = await page(b, { session: { role: "admin" }, quand: "2027-12-05T10:00:00", valides: {} });
    await p.evaluate(() => { ECH_ETATS.failles[1] = "à valider"; majBadgeValider(); });
    let e = await etat(); ok(e.point && e.visible && e.sujets && e.sujets.includes("failles"), "05/12/2027, admin en « Le réel » : point rouge sur ⚙️ (les Failles, en cours, pas validées)", e);
    await p.evaluate(() => { document.querySelectorAll(".tuto, .nvs, .av-ov, .revel, .ba, .mj-rev").forEach(x => x.remove()); document.getElementById("btn-reglages").click(); }); await p.waitForTimeout(900);
    await p.evaluate(() => { const d = document.querySelector("#regl-adm"); if (d && d.tagName === "DETAILS") d.open = true; const s = document.querySelector('[data-adm-onglet="echeancier"]'); if (s) s.scrollIntoView({ block: "center" }); if (typeof majBadgeValider === "function") majBadgeValider(); }); await p.waitForTimeout(400);
    e = await etat(); ok(/^\d+$/.test(e.onglet), "le sous-onglet 🗓️ Échéancier porte une pastille rouge avec le nombre à valider (" + e.onglet + ")", e);
    await p.screenshot({ path: DOSSIER + "/1-admin-a-valider.png" });
    // il touche 👍 Je valide sur chaque sujet : le serveur répond « validé » → le badge s'éteint
    await p.evaluate(async () => { ECH_VAL.v = {}; for (const k of echAValiderAuj()) ECH_VAL.v[k] = "2027-12-05"; majBadgeValider(); });
    e = await etat(); ok(!e.point && !e.onglet, "tout validé : plus de point rouge ni de « à valider »", e);
    ok(!err.length, "0 erreur JS (admin)", err); await p.context().close(); }
  { const { p, err, etat } = await page(b, { session: { role: "admin" }, quand: "2026-12-10T10:00:00", valides: {} });
    const e = await etat(); ok(!e.point, "10/12/2026 : tout ce qui se passe aujourd'hui est validé → pas de point rouge", e); ok(!err.length, "0 erreur JS (aujourd'hui)", err); await p.context().close(); }
  { const { p, err, etat } = await page(b, { session: { role: "admin" }, quand: "2026-12-10T10:00:00", valides: {}, bugs7: 2 });
    let e = await etat(); ok(!e.point, "10/12/2026, 2 signalements de joueurs cette semaine : PAS de point rouge sur ⚙️ (Théo, 12/12 : le mail suffit)", e);
    await p.evaluate(() => { document.querySelectorAll(".tuto, .nvs, .av-ov, .revel, .ba, .mj-rev").forEach(x => x.remove()); document.getElementById("btn-reglages").click(); }); await p.waitForTimeout(900);
    await p.evaluate(() => { const d = document.querySelector("#regl-adm"); if (d && d.tagName === "DETAILS") d.open = true; const s = document.querySelector('[data-adm-onglet="sante"]'); if (s) s.scrollIntoView({ block: "center" }); }); await p.waitForTimeout(400);
    e = await etat(); ok(e.bug7 === "🐞 2", "le bouton 🩺 Santé porte « 🐞 2 »", e);
    const deb = await p.evaluate(() => { const r = document.querySelector(".adm-onglets"); return [...r.querySelectorAll("button")].some(b => b.scrollWidth > b.clientWidth + 1) || r.scrollWidth > r.clientWidth + 1; });
    ok(!deb, "les 4 sous-onglets tiennent toujours sans couper ni déborder", deb);
    await p.screenshot({ path: DOSSIER + "/2-sante-bugs7.png" });
    ok(!err.length, "0 erreur JS (signalements)", err); await p.context().close(); }
  { const { p, err, etat } = await page(b, { session: { role: "admin" }, quand: "2026-12-10T10:00:00", valides: {}, bugs7: 0 });
    const e = await etat(); ok(!e.point && !e.bug7, "aucun signalement à faire cette semaine : ni point ni 🐞", e); await p.context().close(); }
  { const { p, err, etat } = await page(b, { session: { role: "perso", nom: "Clément" }, quand: "2027-12-05T10:00:00", valides: {} });
    const e = await etat(); ok(!e.point, "un joueur (Clément) : jamais de point rouge", e); ok(!err.length, "0 erreur JS (joueur)", err); await p.context().close(); }
  { const { p, err, etat } = await page(b, { session: { role: "admin" }, quand: "2027-12-05T10:00:00", valides: {}, vueJ: true });
    const e = await etat(); ok(!e.point, "admin en « vue joueur » : pas de point rouge", e); ok(!err.length, "0 erreur JS (vue joueur)", err); await p.context().close(); }
  await b.close(); console.log("Captures : " + DOSSIER + (ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI")); process.exit(ko.length ? 1 : 0);
})();
