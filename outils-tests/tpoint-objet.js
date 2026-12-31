/* Test (v23.93, Théo, 16/12/2026 : « Oui vas-y ») · ✨ un objet gagné attend : point sur « 🏁 Bourse » (depuis 🎮 Jeux / 🗄️ Vitrine) et compteur sur l'onglet Écurie,
   même avec la Vitrine ouverte à tous ; tout s'efface une fois l'Écurie vue (même après rechargement). Objets des jeux seuls : pas de point sur 🏁 Bourse (ils ont le leur dans 🎮 Jeux › Butin).
   Fausses données uniquement (serveur Google intercepté). python3 -m http.server 8771 &  puis  node outils-tests/tpoint-objet.js (PORT=…, CAPTURES=…) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "point-objet");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
/** Nicolas n'a PAS joué la chauffe (premier relevé en décembre : son mois ne compte pas) */
const lignes = (n, i) => n === "Nicolas" ? [ligne(202612, 1000, 0)] : [ligne(202611, 1000, 0.01), ligne(202612, 1010, 0.004 + i / 1000)];
const donnees = (session, ecurie, exclusifs) => ({ ok: true, version: 91, genere: "2026-12-02T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: lignes(n, i) })),
  marche: { indices: ["S&P 500"], mois: [[202611, 0.01], [202612, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: ecurie || {}, exclusifs: exclusifs || {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const TRESORS = { ok: true, tresors: [{ circuit: "abudhabi", saison: 2026, mois: 12, chercheurs: [{ nom: "Kévin", j: 20261205 }, { nom: "Clément", j: 20261207 }] }], trouves: [], total: 0 };
async function page(b, o) {
  const ctx = o.ctx || await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" });
  const p = await ctx.newPage(), err = [], envois = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error") err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand));
  const S = o.serveur || { ecurie: {} };
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "ecurie") { envois.push(c.equip); S.ecurie[c.personne] = { equip: c.equip }; return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, ecurie: S.ecurie }) }); }
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tresors" ? TRESORS : c.action === "tickets" || c.action === "avent" ? { ok: true } : donnees(o.session, S.ecurie, o.exclusifs)) }); });
  await p.addInitScript(() => { if (sessionStorage.getItem("init")) return; sessionStorage.setItem("init", "1");
    ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.saison1", "versus.ecurieTeaser", "versus.exclVus"].forEach(k => localStorage.setItem(k, k === "versus.exclVus" ? "[]" : "1")); localStorage.setItem("versus.apercuVu26", "1"); localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.gpVu.2026", "202612"); });
await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 });
  await p.evaluate(async () => { if (typeof chargerTresors === "function") { TRESORS = null; TRESORS_T = 0; try { await chargerTresors(); } catch (e) { } } });
  return { ctx, p, err, envois, S };
}
const lirePoints = p => p.evaluate(async mode => { document.querySelectorAll(".ecu-rev, .revel, .regles, .tuto, .bulle-portrait, .ba, .av-ov, .av-case, .ere-voile, .mj-rev, .nv-bulle").forEach(x => x.remove());
  const r = {}; for (const m of ["jeux", "bourse"]) { try { stock.set("versus.podMode", m); } catch (e) { } ETAT.podium = "gp"; ECU = null; ECU_NOUV = null; garder(); allerA("trophees"); rendreTrophees(); await new Promise(z => setTimeout(z, 350));
    r[m] = { bourse: !!document.querySelector('.jx-switch [data-jx="bourse"] .jx-vnv'), mode: typeof jxMode === "function" ? jxMode() : "", ecu: (document.querySelector('[data-pod="ecurie"] .ecu-nb') || {}).textContent || "", vit: typeof vitOn === "function" && vitOn(), vitNv: !!document.querySelector('.jx-switch [data-jx="vitrine"] .jx-vnv') }; }
  return r; });
(async () => {
  const b = await chromium.launch(), ko = [], ok = (c, t) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t); };
  for (const sombre of [false, true]) { const tag = sombre ? " (sombre)" : " (clair)";
    // 1 · 2 janvier 2027 : Kévin a joué la chauffe → plaque « Recrue 2026 » gagnée (un objet de la Bourse), pas encore vue
    { const { ctx, p, err } = await page(b, { quand: "2027-01-02T10:00:00", sombre, session: { role: "perso", nom: "Kévin" } });
      const n = await p.evaluate(() => nouveauxEcurie("Kévin").filter(k => { const [s, i] = k.split("."); return familleItem(s, i) !== "jeux"; }).length);
      const a = await lirePoints(p);
      ok(n > 0 && a.jeux.mode === "jeux" && a.jeux.bourse, "depuis 🎮 Jeux : ✨ sur « 🏁 Bourse » (un objet de la Bourse attend) " + JSON.stringify(a.jeux) + tag);
      ok(Object.values(a).every(x => !x.vitNv), "✨ un seul (Théo, 16/12/2026) : jamais de ✨ sur 🗄️ Vitrine " + JSON.stringify(a));
      ok(a.bourse.mode === "bourse" && !a.bourse.bourse && /^\d+$/.test(a.bourse.ecu) && a.bourse.vit, "dans 🏁 Bourse : pas de ✨ sur le bouton où l'on est, compteur sur l'onglet Écurie, Vitrine ouverte " + JSON.stringify(a.bourse) + tag);
      await p.evaluate(async () => { const z = document.querySelector('.jx-switch'); if (z) z.scrollIntoView({ block: "start" }); });
      await p.screenshot({ path: path.join(DOSSIER, "1-onglet-ecurie" + (sombre ? "-sombre" : "-clair") + ".png") });
      await p.evaluate(async () => { try { stock.set("versus.podMode", "jeux"); } catch (e) { } rendreTrophees(); await new Promise(z => setTimeout(z, 300)); const z = document.querySelector('.jx-switch'); if (z) z.scrollIntoView({ block: "start" }); });
      await p.screenshot({ path: path.join(DOSSIER, "2-bouton-bourse" + (sombre ? "-sombre" : "-clair") + ".png") });
      // on ouvre l'Écurie, puis on revient : plus rien
      await p.evaluate(async () => { try { stock.set("versus.podMode", "bourse"); } catch (e) { } ETAT.podium = "ecurie"; ECU = null; ECU_NOUV = null; garder(); rendreTrophees(); await new Promise(z => setTimeout(z, 500)); });
      await p.reload(); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 });
      const c = await lirePoints(p);
      ok(!c.jeux.bourse && !c.bourse.ecu, "Écurie vue : plus de ✨ sur « 🏁 Bourse » ni de compteur sur l'onglet Écurie (même après rechargement) " + JSON.stringify(c) + tag);
      ok(!err.length, "0 erreur JS " + JSON.stringify(err.slice(0, 3)) + tag); await ctx.close(); }
    // 2 · 15 décembre 2026 : seulement des objets des jeux (plaques Chercheur) → compteur sur l'Écurie, mais pas de ✨ sur « 🏁 Bourse »
    { const { ctx, p, err } = await page(b, { quand: "2026-12-15T10:00:00", sombre, session: { role: "perso", nom: "Kévin" } });
      const a = await lirePoints(p);
      ok(!a.jeux.bourse && a.bourse.ecu === "2", "objets des jeux seuls : pas de ✨ sur « 🏁 Bourse », compteur 2 sur l'onglet Écurie " + JSON.stringify(a) + tag);
      ok(!err.length, "0 erreur JS " + JSON.stringify(err.slice(0, 3)) + tag); await ctx.close(); } }
  await b.close(); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
