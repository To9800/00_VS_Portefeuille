/* Test (01/12/2026) · 🪱 l'épreuve du ver en VRAIE 3D (circuit de Dune, à l'aube) : s'ouvre pour l'admin, le ver jaillit, la course part, rochers, épice,
   bombardements, boucliers, tempête, marteleur, arrivée avec le Baron, fermeture propre, 0 erreur. Captures dans CAPTURES. Fausses données.
   Lancer depuis la racine : python3 -m http.server 8794 &  puis  PORT=8794 node outils-tests/tver3d.js */
const { chromium } = require("playwright"); const os = require("os"), path = require("path"), OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "ver3d"); require("fs").mkdirSync(OUT, { recursive: true });
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"], ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = { ok: true, version: 105, genere: "2026-12-02T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA"], personnes: NOMS.map(n => ({ nom: n, rows: [ligne(202610, 990, .01), ligne(202611, 1000, .004)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, .01], [202611, .005]], resume: [], dateComparaison: null, tauxSansRisque: .03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {},
  pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session: { role: "admin" }, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} };
const ko = [], ok = (c, t) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t); };
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error") err.push(m.text()); });
  await p.clock.setFixedTime(new Date("2026-12-02T10:00:00"));
  const coupsRecus = []; const baron = () => ({ ok: true, mois: 202612, pvMax: 600, pv: 600 - 125 - 110, battu: false, coups: [{ nom: "Théo", t: coupsRecus.length ? Math.min(...coupsRecus) : null, d: 0 }, { nom: "Kévin", t: 75, d: 125 }, { nom: "Clément", t: 78, d: 110 }, { nom: "Devlin", t: null, d: 0 }, { nom: "Nicolas", t: null, d: 0 }] });
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"); if (c.action === "ver") { if (c.op === "coup") coupsRecus.push(c.temps); return r.fulfill({ contentType: "application/json", body: JSON.stringify(baron()) }); } r.fulfill({ contentType: "application/json", body: JSON.stringify(["avent", "aventCase", "tickets", "tresors", "mj"].includes(c.action) ? { ok: true, ouvert: true, mes: {}, tresors: [], trouves: [], total: 0 } : donnees) }); });
  await p.addInitScript(() => { ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.q3dAffichette", "versus.ecurieTeaser"].forEach(k => localStorage.setItem(k, "1")); localStorage.setItem("versus.cle", "x"); sessionStorage.setItem("versus.adminOn", "1"); window.VER_SON_OFF = true; });
  await p.goto("http://localhost:" + (process.env.PORT || 8794) + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1200);
  await p.evaluate(() => { document.querySelectorAll(".revel, .tuto, .regles, .ba").forEach(x => x.remove()); allerA("trophees"); }); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.setItem("versus.verFantome.202612", JSON.stringify({ p: Array.from({ length: 400 }, (_, i) => [45 + i * 8, 6]), i: [5, 10, 15], t: 80 })));   // un faux record : le fantôme doit rouler à côté
  await p.evaluate(() => ouvrirVer()); const tourne = await p.waitForSelector(".ver-tourne.on", { timeout: 6000 }).catch(() => null); ok(!!tourne, "téléphone à la verticale : « Tourne ton téléphone » s’affiche, rien ne part"); await p.screenshot({ path: OUT + "/0-tourne.png" }); if (tourne) await p.click(".ver-tourne button"); await p.waitForTimeout(1600);
  const etat = () => p.evaluate(() => { const J = __VER(); return J ? { mode3d: !!J.mode3d, etat: J.etat, s: Math.round(J.s), u: +J.u.toFixed(1), chrono: +J.chrono.toFixed(1), L: Math.round(J.L || 0), ips: J.ips.length ? Math.round(J.ips.length / J.ips.reduce((a, x) => a + x, 0)) : 0 } : null; });
  const e0 = await etat(); ok(e0 && e0.mode3d && e0.etat === "depart", "admin : l'épreuve s'ouvre en VRAIE 3D sur Dune, le ver jaillit " + JSON.stringify(e0)); await p.screenshot({ path: OUT + "/1-depart.png" });
  await p.waitForFunction(() => __VER() && __VER().etat === "course", null, { timeout: 60000 });   // machine de test sans carte graphique : ~4 images/s (le jeu ralentit le temps sous 20 images/s) await p.waitForTimeout(2500);
  const fa = await p.evaluate(() => { const J = __VER(); return { fant: !!J.fant }; });
  ok(fa.fant, "ton record a un fantôme : il est chargé pour la course");
  const e1 = await etat(); ok(e1.etat === "course" && e1.s > 45, "après 3 · 2 · 1, la course part (le ver avance) " + JSON.stringify(e1)); await p.screenshot({ path: OUT + "/2-course.png" });
  const aller = async (nom, f) => { await p.evaluate(f); await p.waitForTimeout(1800); console.log(nom, JSON.stringify(await etat())); await p.screenshot({ path: OUT + "/" + nom + ".png" }); };
  await aller("3-rocher", () => { const J = __VER(), r = J.P.rocs.find(o => o.s > J.s + 60); J.s = r.s - 45; J.u = r.u; J.cible = r.u; J.vu = 0; J.hist = []; });
  await aller("4-epice", () => { const J = __VER(), q = J.P.epice.find(o => o.s > J.s + 40); J.s = q.s - 30; J.u = q.u; J.cible = q.u; J.vu = 0; J.hist = []; });
  await aller("5-bombes", () => { const J = __VER(), b = J.P.bombes[0]; J.s = b.s - 70; J.u = 0; J.cible = 0; J.vu = 0; J.hist = []; });
  await aller("6-bouclier", () => { const J = __VER(), b = J.P.boucliers[0]; J.s = b.s - 55; J.u = 0; J.cible = 0; J.vu = 0; J.hist = []; });
  await aller("7-tempete", () => { const J = __VER(); J.s = J.L * .63 + 45; J.hist = []; });
  await aller("8-plonge", () => { const J = __VER(); J.recharge = 0; J.plonge = 0; J.plonger(); });
  await aller("9-marteleur", () => { const J = __VER(), m = J.P.marteleurs[0]; J.s = m.s - 40; J.u = m.u; J.cible = m.u; J.vu = 0; J.hist = []; });
  await p.evaluate(() => { const J = __VER(); J.s = J.arrivee - 8; }); await p.waitForFunction(() => __VER() && __VER().etat === "fin", null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(1200);
  const e2 = await etat(), fin = await p.evaluate(() => (document.querySelector(".ver-msg.fin") || {}).textContent || ""); ok(e2.etat === "fin" && /sietch/i.test(fin) && /Baron/.test(fin), "le tour fini : arrivée au sietch, chrono et coup au Baron");
  await p.waitForTimeout(800); const fin2 = await p.evaluate(() => (document.querySelector(".ver-msg.fin") || {}).textContent || "");
  ok(coupsRecus.length === 1 && coupsRecus[0] > 0, "le chrono part au serveur, une seule fois (" + JSON.stringify(coupsRecus) + ")");
  ok(/En direct/.test(fin2) && !/inventés/.test(fin2), "le Baron est « en direct » : les vrais coups du groupe, plus de coups inventés"); await p.screenshot({ path: OUT + "/10-arrivee.png" });
  await p.evaluate(() => fermerVer()); await p.waitForTimeout(400);
  ok(await p.evaluate(() => !document.querySelector(".ver-ov") && !__VER() && !document.querySelector(".ver-3d canvas")), "« Fermer » : la 3D est libérée, plus rien à l'écran");
  ok(!err.length, "0 erreur JS " + JSON.stringify(err.slice(0, 5)));
  await b.close(); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
