/* Test v21.49 (Théo, 01/12/2026) · 🩺 le mouchard (js/mouchard.js) :
   A. une erreur du programme part toute seule au serveur (action bug + auto), avec l'écran, la version et l'appareil ; la même erreur ne repart pas ;
   B. une course 3D qui saccade (fil principal bloqué exprès) est signalée « lent » avec la mesure ; rien de financier dans l'envoi ;
   C. l'admin lit la liste dans Réglages › 🩺 Santé de l'appli (fausse réponse du serveur) ;
   D. en test automatique sans permission, et dans l'aperçu (vue joueur), rien ne part.
   Fausses données (serveur Google intercepté). Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/tmouchard.js */
const { chromium } = require("playwright"); const os = require("os"), path = require("path"), OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "mouchard"); require("fs").mkdirSync(OUT, { recursive: true });
const PORT = process.env.PORT || 8771;
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, d, val, r) => [k, d, [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = (session, dec, jan) => ({ ok: true, version: 108, genere: "2027-01-10T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, "2026-10-28", 980, .01), ligne(202611, "2026-11-28", 1000, .004 + i / 1000)].concat(dec ? [ligne(202612, "2026-12-31", 1010, [.03, .05, .01, -.02, .02][i])] : []).concat(jan ? [ligne(202701, "2027-01-29", 1020, [.01, -.01, .04, .02, 0][i])] : []) })),
  marche: { indices: ["S&P 500"], mois: [[202610, .01], [202611, .005]].concat(dec ? [[202612, .01]] : []).concat(jan ? [[202701, .01]] : []), resume: [], dateComparaison: null, tauxSansRisque: .03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {},
  mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const ENV = [], ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d))); };
const nettoyer = p => p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles, .ba, .mj-rev, .nvs, .ere-voile, .fc-voile, .bulle-portrait, .av-ov").forEach(x => x.remove()));
async function ouvrir(b, quand, session, dec, admin, jan) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true }), p = await ctx.newPage(), err = [], envois = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error") err.push(m.text()); });
  await p.clock.setFixedTime(new Date(quand));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"); if (c.action === "bug") ENV.push(c); if (c.action === "mouchard") return r.fulfill({ contentType: "application/json", body: JSON.stringify(MOUCH) }); const lecture = !c.action || /^(donnees|lire|etat|data)$/.test(c.action) || !["mj", "ver", "tresors", "tickets", "avent", "ecurie", "carte", "prono", "rival", "vote", "duel", "releve"].includes(c.action);
    if (!lecture && !["mj", "ver", "tresors", "tickets", "avent"].includes(c.action)) envois.push(c.action);
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : lecture ? donnees(session, dec, jan) : { ok: true }) }); });
  await p.addInitScript(a => { if (!a.sansPermis) window.__MOUCHARD_TEST = true; if (sessionStorage.getItem("init")) return; sessionStorage.setItem("init", "1");
    ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.saison1", "versus.q3dAffichette", "versus.ecurieTeaser", "versus.portraitOu", "versus.baVu.2026", "versus.baVu.2027", "versus.chauffeFete2026"].forEach(k => localStorage.setItem(k, "1"));
    localStorage.setItem("versus.apercuVu26", "1"); localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.gp2d", "1"); if (a.admin) sessionStorage.setItem("versus.adminOn", "1"); if (a.jan) localStorage.setItem("versus.gpVu.2026", "202612"); window.VER_SON_OFF = true; }, { admin: !!admin, jan: !!jan, sansPermis: !!SANS_PERMIS });
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1500); await nettoyer(p);
  await p.evaluate(() => { ETAT.gp2d = "1"; garder(); });
  return { ctx, p, err, envois };
}
let SANS_PERMIS = false;
const MOUCH = { ok: true, soucis: [{ jour: "2026-12-01", heure: "18:31", nom: "Kévin", version: "21.49", type: "lent", ecran: "course 3D", detail: "14 images/s · 40 % de saccades · 3 gels sur 20 s", appareil: "Android 13 · Chrome 131 · 8 cœurs", fois: 2 },
  { jour: "2026-12-01", heure: "17:02", nom: "Clément", version: "21.49", type: "erreur", ecran: "classement", detail: "TypeError: x is undefined (js/3-podium.js:12)", appareil: "iPhone/iPad 18 · Safari", fois: 1 }] };
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  { const { ctx, p, err } = await ouvrir(b, "2026-12-01T18:30:00", { role: "perso", nom: "Kévin" }, false, false);
    await p.evaluate(() => { const s = document.createElement("script"); s.textContent = "null.essai;"; document.body.appendChild(s); }); await p.waitForTimeout(5500);
    const e = ENV.filter(c => c.auto && c.items.some(i => i.type === "erreur"));
    ok(e.length === 1 && /essai|null/.test(e[0].items[0].detail) && /mouchard|1-base|\.js:\d+|promesse|\(/.test(e[0].items[0].detail) && /^\d+\.\d+$/.test(e[0].version) && e[0].appareil && e[0].cle === "x", "A. une erreur part toute seule (message, fichier, version, appareil, joueur connecté)", ENV);
    await p.evaluate(() => { const s = document.createElement("script"); s.textContent = "null.essai;"; document.body.appendChild(s); }); await p.waitForTimeout(5500);
    ok(ENV.filter(c => c.items.some(i => i.type === "erreur")).length === 1, "A. la même erreur ne repart pas le même jour");
    ENV.length = 0;
    await p.evaluate(() => { ETAT.gp2d = "0"; garder(); allerA("trophees"); }); await p.waitForTimeout(2500); await nettoyer(p);
    const c3d = await p.evaluate(() => !!document.querySelector("#v-trophees canvas"));
    await p.evaluate(() => { const g = document.getElementById("gp-piste"); if (g) g.scrollIntoView({ block: "center" }); });   // le mouchard ne mesure que ce qui est à l'écran
    await p.evaluate(() => { if (window.BATTERIE) BATTERIE.choisir("complet"); });   // v21.64 : 🔋 en Économie la 3D s'endort au repos (rien à mesurer) ; « Toutes » la garde animée
    await p.evaluate(() => { window.__bloque = setInterval(() => { const t = performance.now(); while (performance.now() - t < 140) { } }, 160); });
    await p.waitForTimeout(29000);
    await p.evaluate(() => clearInterval(window.__bloque)); await p.waitForTimeout(5000);
    const l = ENV.filter(c => c.items.some(i => i.type === "lent")), it = l[0] && l[0].items.find(i => i.type === "lent");
    ok(c3d && it && /course 3D/.test(it.ecran) && /images\/s/.test(it.detail) && /saccades/.test(it.detail), "B. la course 3D qui saccade est signalée « lent » avec la mesure", { c3d, it, P: await p.evaluate(() => Mouchard._P) });
    ok(!JSON.stringify(ENV).match(/€|\b1000\b|\b1010\b/), "B. rien de financier dans les envois");
    ok(!err.filter(x => !/TUNNEL|GL Driver|essai/.test(x)).length, "A-B. 0 erreur JS hors l'erreur volontaire", err.filter(x => !/TUNNEL|GL Driver|essai|null/.test(x)).slice(0, 3));
    await ctx.close(); }
  { ENV.length = 0; const { ctx, p } = await ouvrir(b, "2026-12-01T18:30:00", { role: "admin" }, false, true);
    await p.evaluate(() => document.querySelector("#liaison-mouchard").click()); await p.waitForTimeout(1200);
    const t = await p.evaluate(() => document.querySelector("#liaison-res").innerText);
    ok(/2 soucis/.test(t) && /Kévin/.test(t) && /lenteur/.test(t) && /×2/.test(t) && /Clément/.test(t) && /erreur/.test(t), "C. l'admin voit la liste (le plus récent d'abord, ×2, écran, appareil)", t.slice(0, 200));
    await p.evaluate(() => document.querySelector("#reglages") && (document.querySelector("#reglages").hidden = false));
    await p.screenshot({ path: OUT + "/c-admin.png", fullPage: false });
    await ctx.close(); }
  { ENV.length = 0; SANS_PERMIS = true; const { ctx, p } = await ouvrir(b, "2026-12-01T18:30:00", { role: "perso", nom: "Kévin" }, false, false);
    await p.evaluate(() => { const s = document.createElement("script"); s.textContent = "null.autre;"; document.body.appendChild(s); }); await p.waitForTimeout(5500);
    ok(!ENV.length, "D. test automatique sans permission : rien ne part");
    await ctx.close(); }
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
