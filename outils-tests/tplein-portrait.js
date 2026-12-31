/* Test v21.50 (Théo, 01/12/2026) · plein écran de la course en PORTRAIT ou en paysage : bouton 📱/▭ dans la barre (Android, rotation pilotable),
   choix gardé sur l appareil, rien sur iPhone (pas de rotation pilotable : on tourne le téléphone). Fausses données ; node outils-tests/tplein-portrait.js (PORT=…). */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "plein-portrait");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
/** écuries INVENTÉES : Kévin a déjà enregistré des objets de 2027 (ils ne doivent pas apparaître en décembre) */
const ECURIES = { "Kévin": { equip: { livree: "ver", casque: "anneau", finition: "feuilledor", trainee: "sabre", numero: 44 } }, "Clément": { equip: { casque: "damier", fond: "damier", pilote: "casque", numero: 3 } } };
const donnees = session => ({ ok: true, version: 91, genere: "2026-12-02T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202611, 1000, 0.01), ligne(202612, 1010, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202611, 0.01], [202612, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: ECURIES, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
async function page(b, o) {
  const ctx = o.ctx || await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light", reducedMotion: o.reduit ? "reduce" : "no-preference" });
  const p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error") err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : c.action === "ecurie" ? { ok: true } : c.action === "tickets" ? { ok: true } : donnees(o.session)) }); });
  if (!o.ctx) await p.addInitScript(() => { if (sessionStorage.getItem("init")) return; sessionStorage.setItem("init", "1");
    ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.saison1"].forEach(k => localStorage.setItem(k, "1")); localStorage.setItem("versus.apercuVu26", "1"); localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.gpVu.2026", "202612"); });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 });
  return { ctx, p, err };
}
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d))); };
  for (const android of [true, false]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
    await ctx.addInitScript(a => { window.__locks = []; if (!sessionStorage.getItem("init")) { sessionStorage.setItem("init", "1"); ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.saison1", "versus.q3dAffichette"].forEach(k => localStorage.setItem(k, "1")); localStorage.setItem("versus.apercuVu26", "1"); localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.gpVu.2026", "202612"); } try { Element.prototype.requestFullscreen = function () { return Promise.resolve(); }; } catch (e) { }
      if (a) { try { Object.defineProperty(screen.orientation, "lock", { configurable: true, value: s => { window.__locks.push(s); return Promise.resolve(); } }); } catch (e) { } }
      else { try { Object.defineProperty(screen.orientation, "lock", { configurable: true, value: undefined }); } catch (e) { } } }, android);
    const { p, err } = await page(b, { ctx, quand: "2027-01-10T10:00:00", session: { role: "perso", nom: "Kévin" } });
    await p.evaluate(() => { ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.saison1", "versus.q3dAffichette"].forEach(k => localStorage.setItem(k, "1")); localStorage.setItem("versus.apercuVu26", "1"); localStorage.setItem("versus.cle", "x"); });
    await p.reload(); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes); await p.waitForTimeout(2000);
    const ouvrir = () => p.evaluate(async () => { document.querySelectorAll(".revel,.regles,.tuto,.ba,.ecu-rev").forEach(x => x.remove()); ETAT.podium = "gp"; garder(); allerA("trophees"); rendreTrophees(); await new Promise(r => setTimeout(r, 1500));
      document.querySelectorAll(".revel,.regles,.tuto,.ba,.ecu-rev").forEach(x => x.remove()); ouvrirPleinGP(saisonCourante()); await new Promise(r => setTimeout(r, 1000)); document.querySelectorAll(".tuto").forEach(x => x.remove()); const s = document.querySelector(".gpp-sens"), t = document.querySelector(".gpp-tourne");
      return { vu: !!s && !s.hidden && getComputedStyle(s).display !== "none", txt: s && s.textContent, locks: window.__locks.slice(), tourne: !!t && !t.hidden }; });
    if (android) {
      let r = await ouvrir();
      ok(r.vu && r.txt === "📱 Portrait" && r.locks[r.locks.length - 1] === "landscape", "Android : par défaut paysage, bouton 📱 « Passer en portrait » visible", r);
      await p.click(".gpp-sens"); await p.waitForTimeout(500);
      r = await p.evaluate(() => ({ locks: window.__locks.slice(), txt: document.querySelector(".gpp-sens").textContent, pref: localStorage.getItem("versus.pleinSens"), tourne: !document.querySelector(".gpp-tourne").hidden }));
      ok(r.locks[r.locks.length - 1] === "portrait" && r.txt === "↔️ Paysage" && r.pref === "portrait" && !r.tourne, "un toucher : l'écran passe en portrait, choix gardé, pas de « tourne ton téléphone »", r);
      await p.screenshot({ path: DOSSIER + "/portrait-plein.png" });
      await p.evaluate(() => { const h = document.querySelector('.gpp-bar [data-gpv="poursuite"]'); if (h) h.click(); }); await p.waitForTimeout(2500); await p.screenshot({ path: DOSSIER + "/portrait-helico.png" });
      await p.evaluate(() => fermerPleinGP()); await p.waitForTimeout(400);
      r = await ouvrir();
      ok(r.locks[r.locks.length - 1] === "portrait" && r.txt === "↔️ Paysage" && !r.tourne, "en rouvrant : directement en portrait (choix retenu)", r);
      ok(await p.evaluate(() => document.querySelector(".gp-plein canvas, .gp-plein svg") && document.querySelector(".gp-plein").getBoundingClientRect().height >= 800), "la piste occupe l'écran en portrait");
      await p.click(".gpp-sens"); await p.waitForTimeout(400);
      ok(await p.evaluate(() => window.__locks[window.__locks.length - 1] === "landscape" && localStorage.getItem("versus.pleinSens") === "paysage"), "re-toucher : retour en paysage");
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "390 px : rien ne déborde");
    } else {
      const r = await ouvrir();
      ok(!r.vu, "iPhone (rotation non pilotable) : pas de bouton, on tourne le téléphone comme avant", r);
    }
    ok(!err.length, (android ? "Android" : "iPhone") + " : 0 erreur JS", err.slice(0, 3));
    await ctx.close();
  }
  await b.close(); console.log(ko.length ? "\n" + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
