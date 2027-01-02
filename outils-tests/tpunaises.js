/* Test v21.40 · punaises des onglets de Moi (Théo, 01/12) : une 📌 sur chaque onglet repliable ; épinglé = s'ouvre toujours déplié à l'ouverture de l'appli,
   sinon replié ; toucher la punaise ne referme pas l'onglet ; le titre ouvre/ferme toujours ; téléphone et ordinateur. Fausses données (reprises de tcourbe-interactive.js).
   Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/tpunaises.js  (PORT=…, CAPTURES=…) */
const { chromium } = require("playwright");
const PORT = process.env.PORT || 8771, CAP = process.env.CAPTURES || require("os").tmpdir();
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d))); };
const iso = t => new Date(t).toISOString().slice(0, 10), num = d => +d.replace(/-/g, "");
/* calendrier de l'Historique imité (mensuel, puis quotidien) */
const MENS = ["2025-10-31", "2025-11-30", "2025-12-31", "2026-01-31", "2026-02-28", "2026-03-26", "2026-03-31", "2026-04-30", "2026-05-31", "2026-06-30", "2026-07-31",
  "2026-08-06", "2026-08-07", "2026-08-14", "2026-08-31", "2026-09-30"];
const QUOT = []; for (let t = Date.parse("2026-10-28T00:00:00Z"); iso(t) <= "2026-11-25"; t += 864e5) { const j = new Date(t).getUTCDay(); if (j > 0 && j < 6) QUOT.push(iso(t)); }
const H = MENS.concat(QUOT);
const ip = H.map((d, i) => Math.round((100 + i * 0.7 + (i % 3) * 0.4) * 100) / 100);
/* marchés : clôtures quotidiennes inventées sur 18 mois */
const MK = []; for (let t = Date.parse("2025-06-02T00:00:00Z"); iso(t) <= "2026-11-25"; t += 864e5) { const j = new Date(t).getUTCDay(); if (j > 0 && j < 6) MK.push(iso(t)); }
const serie = (b, a) => MK.map((d, i) => Math.round(b * (1 + a * i) * 100) / 100);
const MOIS14 = [202510, 202511, 202512, 202601, 202602, 202603, 202604, 202605, 202606, 202607, 202608, 202609, 202610];
const versus = { ok: true, genere: "2026-11-25T19:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie"], personnes: ["Clément", "Théo", "Kévin", "Devlin", "Nicolas"].map((n, j) => ({ nom: n, rows: MOIS14.map((k, i) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, 1000 + i * 10, 0, 0, null, null, null, null], [50, 1000 + i * 10, 0, Math.sin(i + j) * .02, 0].concat(Array(20).fill(0))]) })),
  marche: { indices: [], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: { jour: [{ nom: "S&P 500", pct: 0.002, heure: "25/11 17:35" }, { nom: "Nasdaq-100", pct: 0.003, heure: "25/11 17:35" }, { nom: "Or non couvert", pct: 0.004, heure: "25/11 17:35" }],
    series: [{ nom: "S&P 500", v: [1, 1] }, { nom: "Nasdaq-100", v: [1, 1] }, { nom: "Or non couvert", v: [1, 1] }], semaines: ["2026-11-13", "2026-11-20"],
    /* v21.15 : l'or (coté à New York) n'a pas coté le 24/11 (jour férié imité) */
    quot: { d: MK.map(num), s: [{ nom: "S&P 500", v: serie(500, 0.0004) }, { nom: "Nasdaq-100", v: serie(400, 0.0006) }, { nom: "Or non couvert", v: serie(200, 0.0003).map((v, i) => MK[i] === "2026-11-24" ? 0 : v) }] } },
  objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: false, personnes: [] }, lignes: {}, premierMillion: null,
  session: { role: "perso", nom: "Clément" }, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {} };
const L = (code, nom, valeur) => ({ code, nom, valeur, cours: 10, qte: valeur / 10, pru: 9, pv: valeur * 0.1, pvPct: 0.11, pct: 0.001, jour: valeur * 0.001, poids: 0.33 });
const moi = { ok: true, version: 14, genere: "2026-11-25T19:00:00", majTexte: "", versusLie: true, anomalies: "", rappel: "", marches: "",
  synthese: { valeur: 3000, apports: 2700, gain: 300, epargne: 0, jour: 3, jourPct: 0.001, latente: 300, latentePct: 0.11 },
  indices: [], enveloppes: [{ nom: "PEA Test", type: "env", valeur: 1000 }, { nom: "AV Linxea Test", type: "env", valeur: 1000 }, { nom: "AV Quintessa Test", type: "env", valeur: 1000 }, { nom: "Total", type: "total", valeur: 3000 }],
  fiscalite: [], epargne: [], supports: [], histoAV: null, immo: [], versus: null, frais: [], moisParMois: [],
  groupes: [{ env: "PEA Test", total: { valeur: 1000, jour: 1, pct: 0.001, pv: 100, pvPct: 0.11 }, lignes: [L("DCAM", "Monde", 1000)] },
    { env: "AV Linxea Test", total: { valeur: 1000, jour: 1, pct: 0.001, pv: 100, pvPct: 0.11 }, lignes: [L("UC1", "UC Monde", 1000)] },
    { env: "AV Quintessa Test", total: { valeur: 1000, jour: 1, pct: 0.001, pv: 100, pvPct: 0.11 }, lignes: [L("ARTEMA", "Artema", 1000)] }],
  perfLignes: { "PEA Test|DCAM": { ticker: "EPA:DCAM", seanceDu: "2026-11-25" } },
  historique: { cols: ["d", "v", "a", "ip", "isp", "inq", "pea", "cto", "av", "cr"], rows: H.map((d, i) => [num(d), 3000, 2700, ip[i], null, null, ip[i], null, ip[i], null]) },
  cibles: null, objectif: null, parametres: { rappels: [], taux: {}, fondsEuros: {}, artema: { suivi: true }, appart: null }, prets: null, alertes: [], ref: { enveloppes: [], actifs: [], journal: [] }, signal: null };
async function ouvrir(b, opt) {
  const ctx = await b.newContext(Object.assign({ serviceWorkers: "block" }, opt)), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message));
  await p.clock.setFixedTime(new Date("2026-11-25T20:00:00"));
  await p.route("https://script.google.com/**", r => r.fulfill({ contentType: "application/json", body: JSON.stringify(/FAUXMOI/.test(r.request().url()) ? moi : versus) }));
  await p.addInitScript(() => { try { localStorage.setItem("versus.moi.mkDt", "1"); } catch (e) { /* rien */ } }); await p.addInitScript(() => { localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1"); localStorage.setItem("versus.moi.api", "https://script.google.com/macros/s/FAUXMOI/exec"); localStorage.setItem("versus.moi.cle", "x"); localStorage.setItem("versus.etat", JSON.stringify({ ouverture: "moi" })); });
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForTimeout(3500);
  await p.evaluate(() => document.querySelectorAll(".tuto, .bulle-portrait, .m-folle").forEach(x => x.remove()));
  await p.evaluate(() => { const bt = document.querySelector('.m-per-flot [data-per="1a"]'); if (bt) bt.click(); }); await p.waitForTimeout(500);
  await p.evaluate(() => { const s = document.querySelector("#m-mk-panneau svg[data-cmk]"); if (s) s.scrollIntoView({ block: "center" }); }); await p.waitForTimeout(300);
  return { p, ctx, err };
}
const etat = p => p.evaluate(() => { const s = document.querySelector("#m-mk-panneau svg[data-cmk]"), t = document.querySelector("#m-mk-panneau .m-mk-tip"); if (!s) return null; const tx = [...s.querySelectorAll(":scope > text")].map(x => x.textContent);
  return { tip: t && !t.hidden ? t.innerText.replace(/\s+/g, " ") : "", x: s.querySelector(".mk-x").getAttribute("visibility"), pts: s.querySelectorAll(".mk-pts circle").length, debut: tx[tx.length - 2], fin: tx[tx.length - 1], zoom: !!document.querySelector("#m-mk-panneau .m-mk-dz") }; });
(async () => {
  const b = await chromium.launch();
  for (const opt of [{ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, { viewport: { width: 1440, height: 900 } }]) {
    const tag = opt.isMobile ? " (téléphone)" : " (ordinateur)";
    const { p, ctx, err } = await ouvrir(b, opt);
    await p.evaluate(() => { const t = document.querySelector('[data-m-ong="patrimoine"]'); if (t) t.click(); }); await p.waitForTimeout(600);
    const n = await p.evaluate(() => document.querySelectorAll("details.acc > summary .acc-pin").length); ok(n >= 1 && n === await p.evaluate(() => document.querySelectorAll("details.acc[data-acc] > summary.a-pin").length), "une punaise sur chaque onglet repliable du Patrimoine" + tag, n);
    ok(await p.evaluate(() => !document.querySelector("[data-patri-acc]")), "l'ancien bouton « Courbes dépliées par défaut » a disparu" + tag);
    const id = await p.evaluate(() => { const b = [...document.querySelectorAll(".acc-pin")].find(x => x.getAttribute("aria-pressed") === "false"); return b && b.dataset.pin; });
    ok(!!id, "au moins un onglet non épinglé au départ" + tag, id);
    const sel = '.acc-pin[data-pin="' + id + '"]';
    await p.evaluate(s => document.querySelector(s).scrollIntoView({ block: "center" }), sel);
    if (opt.isMobile) await p.tap(sel); else await p.click(sel); await p.waitForTimeout(300);
    let e = await p.evaluate(s => { const b = document.querySelector(s); return { on: b.getAttribute("aria-pressed"), open: b.closest("details").open, pref: JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /moi.*pref|pref/i.test(k) && /epingle/.test(localStorage.getItem(k))) || "{}") || "{}") }; }, sel);
    ok(e.on === "true" && e.open, "épingler : la punaise s'allume et l'onglet s'ouvre" + tag, e);
    await p.screenshot({ path: CAP + "/punaise" + (opt.isMobile ? "-tel" : "-ordi") + ".png" });
    // fermer à la main puis recharger : épinglé = rouvert
    await p.evaluate(s => { document.querySelector(s).closest("details").open = false; }, sel);
    await p.reload(); await p.waitForTimeout(3500); await p.evaluate(() => document.querySelectorAll(".tuto, .bulle-portrait, .m-folle").forEach(x => x.remove()));
    await p.evaluate(() => { const t = document.querySelector('[data-m-ong="patrimoine"]'); if (t) t.click(); }); await p.waitForTimeout(600);
    e = await p.evaluate(s => { const b = document.querySelector(s); return b && { on: b.getAttribute("aria-pressed"), open: b.closest("details").open }; }, sel);
    ok(e && e.on === "true" && e.open, "à la réouverture de l'appli, l'onglet épinglé est déplié" + tag, e);
    // désépingler : le toucher sur la punaise ne referme pas l'onglet, et au rechargement il est replié
    if (opt.isMobile) await p.tap(sel); else await p.click(sel); await p.waitForTimeout(300);
    e = await p.evaluate(s => { const b = document.querySelector(s); return { on: b.getAttribute("aria-pressed"), open: b.closest("details").open }; }, sel);
    ok(e.on === "false" && e.open, "désépingler : la punaise s'éteint sans refermer l'onglet" + tag, e);
    await p.reload(); await p.waitForTimeout(3500); await p.evaluate(() => document.querySelectorAll(".tuto, .bulle-portrait, .m-folle").forEach(x => x.remove()));
    await p.evaluate(() => { const t = document.querySelector('[data-m-ong="patrimoine"]'); if (t) t.click(); }); await p.waitForTimeout(600);
    e = await p.evaluate(s => { const b = document.querySelector(s); return b && { on: b.getAttribute("aria-pressed"), open: b.closest("details").open }; }, sel);
    ok(e && e.on === "false" && !e.open, "désépinglé : replié à la réouverture" + tag, e);
    // un clic sur le titre ouvre/ferme toujours
    const av = await p.evaluate(s => document.querySelector(s).closest("details").open, sel);
    await p.evaluate(s => document.querySelector(s).closest("details").querySelector("summary .t").click(), sel); await p.waitForTimeout(200);
    ok(await p.evaluate(o => document.querySelector(o.s).closest("details").open !== o.av, { s: sel, av }), "toucher le titre ouvre et ferme toujours" + tag);
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "pas de débordement" + tag);
    ok(!err.length, "0 erreur JS" + tag, err); await ctx.close();
  }
  await b.close(); console.log("== tpunaises", ko.length ? "NON=" + ko.length : "tout OUI"); process.exit(ko.length ? 1 : 0);
})();
