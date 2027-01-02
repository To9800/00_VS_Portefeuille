/* Test v24.61 (30/12/2026, Théo) · MSCI ACWI dans les Marchés de Moi : 2e pastille, courbe allumée par défaut, présente sur toutes les périodes ;
   chez quelqu'un qui avait déjà choisi ses courbes, elle s'allume UNE fois puis son choix est respecté. Cours inventés. PORT=8901 CAPTURES=dossier */
const { chromium } = require("playwright");
const NOMS = ["S&P 500", "MSCI ACWI", "MSCI Monde", "Nasdaq-100", "Nasdaq ×2", "Euro Stoxx 50", "Stoxx 600", "Émergents", "Or", "Or couvert €", "Nasdaq ×3", "Bitcoin", "Ethereum", "Semi-conducteurs", "Semis ×3"];
const ORDRE = NOMS.filter(n => n !== "MSCI ACWI").concat("MSCI ACWI");   // le serveur met l'ACWI en dernier dans les courbes (les couleurs des autres ne bougent pas)
const marchesMoi = { jour: NOMS.map((n, i) => ({ nom: n, pct: (i - 6) / 1000, heure: "24/11 17:35" })), series: ORDRE.map(n => ({ nom: n, v: [100, 101, 102] })), semaines: ["2026-11-06", "2026-11-13", "2026-11-20"] };
const JJ = []; for (let t = Date.UTC(2025, 5, 30); t <= Date.UTC(2026, 10, 24); t += 864e5) { const j = new Date(t).getUTCDay(); if (j && j < 6) JJ.push(new Date(t).toISOString().slice(0, 10)); }
marchesMoi.jour.forEach(x => { x.heure = "24/11 17:35"; });
marchesMoi.quot = { d: JJ.map(x => +x.replace(/-/g, "")), s: ORDRE.map((n, k) => { let v = 100; return { nom: n, v: JJ.map((x, i) => v = +(v * (1 + Math.sin(i * (.31 + k * .043)) * .006 + ((k * 3) % 5) * .0002)).toFixed(4)) }; }) };
const versus = { ok: true, genere: "2026-11-24T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie"], personnes: [{ nom: "Théo", rows: [] }],
  marche: { indices: [], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: false, personnes: [] }, lignes: {}, premierMillion: null,
  session: { role: "perso", nom: "Théo" }, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {} };
const moi = { ok: true, version: 13, genere: "2026-11-24T10:00:00", majTexte: "", versusLie: true, anomalies: "", rappel: "", marches: "", synthese: { valeur: 1000, apports: 900, gain: 100, epargne: 0 },
  indices: [], enveloppes: [], groupes: [], fiscalite: [], epargne: [], supports: [], histoAV: null, immo: [], versus: null, frais: [], moisParMois: [],
  cibles: null, objectif: null, parametres: { rappels: [], taux: {}, fondsEuros: {}, artema: { suivi: false }, appart: null }, prets: null, alertes: [], perfLignes: { "PEA Test|DCAM": { ticker: "EPA:DCAM", seanceDu: "2026-11-24" } }, historique: null, ref: { enveloppes: [], actifs: [], journal: [] }, signal: null };
Object.assign(moi, { synthese: { valeur: 1000, apports: 900, gain: 100, epargne: 0, jour: 1, jourPct: 0.001, latente: 100, latentePct: 0.11 }, enveloppes: [{ nom: "PEA Test", type: "env", valeur: 1000 }, { nom: "Total", type: "total", valeur: 1000 }],
  groupes: [{ env: "PEA Test", total: { valeur: 1000, jour: 1, pct: 0.001, pv: 100, pvPct: 0.11 }, lignes: [{ code: "DCAM", nom: "Monde", valeur: 1000, cours: 10, qte: 100, pru: 9, pv: 100, pvPct: 0.11, pct: 0.001, jour: 1, poids: 1 }] }],
  historique: { cols: ["d", "v", "a", "ip"], rows: JJ.map((d, i) => [+d.replace(/-/g, ""), 1000, 900, +(100 + i * .05 + Math.sin(i / 9) * 2).toFixed(3)]) } });
(async () => {
  const b = await chromium.launch(), ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : " " + JSON.stringify(d))); };
  const COUL = "#E21CC0", trait = p => p.evaluate(c => !!document.querySelector('#m-mk-panneau svg path[stroke="' + c + '"]'), COUL);
  await Promise.all([["clair", false, null], ["sombre", true, null], ["courbes déjà choisies", false, ["S&P 500", "Or"]]].map(async ([cas, sombre, vis]) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", colorScheme: sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [];
    p.on("pageerror", e => err.push(e.message)); await p.clock.setFixedTime(new Date("2026-11-24T20:00:00"));
    await p.route("https://script.google.com/**", r => r.fulfill({ contentType: "application/json", body: JSON.stringify(/FAUXMOI/.test(r.request().url()) ? moi : versus) }));
    await p.addInitScript(() => { try { localStorage.setItem("versus.moi.mkDt", "1"); } catch (e) { /* rien */ } }); await p.addInitScript(v => { const L = localStorage; L.setItem("versus.cle", "x"); L.setItem("versus.q3dAffichette", "1"); L.setItem("versus.tuto1", "1"); L.setItem("versus.moi.api", "https://script.google.com/macros/s/FAUXMOI/exec"); L.setItem("versus.moi.cle", "x"); L.setItem("versus.etat", JSON.stringify({ ouverture: "moi" }));
      if (v && !L.getItem("versus.moi.pref")) L.setItem("versus.moi.pref", JSON.stringify({ mkVis: v })); }, vis);
    const ouvrir = async () => { await p.goto("http://localhost:" + (process.env.PORT || 8771) + "/index.html"); await p.waitForSelector("#m-mk-panneau svg", { timeout: 15000 }); await p.evaluate(() => document.querySelectorAll(".tuto, .bulle-portrait").forEach(x => x.remove())); };
    await ouvrir();
    const E = await p.evaluate(() => { const c = [...document.querySelectorAll(".m-mk-chips [data-mk-cache]")]; return { noms: c.map(x => x.dataset.mkCache), on: c.filter(x => x.classList.contains("on")).map(x => x.dataset.mkCache) }; });
    ok(E.noms[0] === "MSCI ACWI" && E.on.includes("MSCI ACWI"), cas + " : 1re pastille (v25.04, du plus large au plus précis), courbe allumée", E);
    if (vis) ok(E.on.join() === "MSCI ACWI,S&P 500,Or", cas + " : ses autres choix gardés", E.on);
    const trou = await p.evaluate(() => { const c = [...document.querySelectorAll(".m-mk-chips > *")].map(x => x.getBoundingClientRect()), d = c[c.length - 1], z = document.querySelector(".m-mk-chips").getBoundingClientRect(); return z.right - d.right; });
    ok(trou < 3, cas + " : pas de case vide au bout des pastilles", trou);
    const pers = await p.evaluate(() => [...document.querySelectorAll(".m-per-flot [data-per]")].map(x => x.dataset.per));
    for (const k of pers) { await p.evaluate(k => document.querySelector('.m-per-flot [data-per="' + k + '"]').click(), k); await p.waitForTimeout(350);
      const t = await p.evaluate(() => (document.querySelector('[data-mk-cache="MSCI ACWI"] b') || {}).textContent || ""); ok(await trait(p) && /%/.test(t), cas + " · " + k + " : courbe et % de l'ACWI", t); }
    if (!vis) { await p.evaluate(() => { const x = document.querySelector('.m-per-flot [data-per="1a"]'); if (x) x.click(); }); await p.waitForTimeout(500); await p.addStyleTag({ content: ".bulle-portrait, .m-per-flot { visibility: hidden !important }" }); const z = p.locator(".m-mk"); await z.scrollIntoViewIfNeeded(); await z.screenshot({ path: (process.env.CAPTURES || "/tmp") + "/acwi-" + cas + ".png" }); }
    else { await p.evaluate(() => document.querySelector('[data-mk-cache="MSCI ACWI"]').click()); await p.waitForTimeout(300); await ouvrir(); ok(!(await trait(p)), cas + " : éteinte par la personne, elle reste éteinte au retour"); }
    ok(pers.length >= 6, cas + " : 6 périodes ou plus", pers); ok(!err.length, cas + " : 0 erreur JS", err); await ctx.close();
  }));
  await b.close(); process.exit(ko.length ? 1 : 0);
})();
