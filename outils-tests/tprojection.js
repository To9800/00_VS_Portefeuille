/* Test v21.45 (demande de Kévin, via Théo) · Moi › Patrimoine › Projection : année au choix (raccourcis + curseur jusqu'en 2080), versement en plus jusqu'à
   2 000 €/mois (curseur au pas de 10 € et montant tapé), objectif (ligne 🎯 et date pour chaque scénario), euros d'aujourd'hui (inflation 2 %), réglages gardés
   sur l'appareil ; 390 px sans débordement, 0 erreur. Fausses données (reprises de tcourbe-interactive.js).
   Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/tprojection.js  (PORT=…, CAPTURES=…) */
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
moi.synthese.financier = 30000; moi.epargne = [{ nom: "Livret A", solde: 10000, taux: 0.017 }];
(async () => {
  const b = await chromium.launch();
  const { p, ctx, err } = await ouvrir(b, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const ouvrirProj = async () => { await p.evaluate(() => { const t = document.querySelector('[data-m-ong="patrimoine"]'); if (t) t.click(); }); await p.waitForTimeout(500);
    await p.evaluate(() => { const d = document.querySelector('details[data-acc="m-proj"]'); if (d && !d.open) d.open = true; if (d) d.scrollIntoView({ block: "start" }); }); await p.waitForTimeout(300); };
  await ouvrirProj();
  const lire = () => p.evaluate(() => { const z = document.querySelector(".m-proj"); if (!z) return null; const t = [...z.querySelectorAll(".pj-t b")].map(x => x.textContent);
    return { tuiles: t, chips: [...z.querySelectorAll("[data-pj-h]")].map(x => x.textContent), h: (z.querySelector("#pj-h-v") || {}).textContent, plusN: (z.querySelector("#pj-plus-n") || {}).value, plusMax: (z.querySelector("#pj-plus") || {}).max,
      obj: (z.querySelector("#pj-obj-t") || {}).innerText, ligne: !!z.querySelector(".pj-svg .obj"), reel: (z.querySelector("[data-pj-reel]") || {}).getAttribute && z.querySelector("[data-pj-reel]").getAttribute("aria-pressed"), mil: (z.querySelector("#pj-mil") || {}).innerText }; });
  let e = await lire(); ok(!!e, "la Projection s'affiche", e);
  ok(e && e.chips.includes("2030") && e.chips.includes("2050") && e.plusMax === "2000", "raccourcis 2030 · 2034 · 2040 · 2050, curseur du versement jusqu'à 2 000 €", e);
  const t0 = e.tuiles[1];
  await p.evaluate(() => { const r = document.querySelector("#pj-h"); r.value = "2045"; r.dispatchEvent(new Event("input", { bubbles: true })); r.dispatchEvent(new Event("change", { bubbles: true })); }); await p.waitForTimeout(250);
  e = await lire(); ok(e.h === "2045" && e.tuiles[1] !== t0, "année au choix : 2045 au curseur, les montants suivent", e.h + " " + e.tuiles.join(" / "));
  await p.fill("#pj-plus-n", "1500"); await p.waitForTimeout(250);
  e = await lire(); const sl = await p.evaluate(() => document.querySelector("#pj-plus").value);
  ok(sl === "1500" && /1[\s  ]?500/.test(await p.evaluate(() => document.querySelector("#pj-plus-t").innerText)), "montant tapé : 1 500 €/mois, le curseur et la phrase suivent", sl);
  await p.evaluate(() => { document.activeElement.blur(); const r = document.querySelector("#pj-plus"); r.value = "37"; r.dispatchEvent(new Event("input", { bubbles: true })); }); await p.waitForTimeout(200);
  ok(await p.evaluate(() => document.querySelector("#pj-plus-n").value) === "40", "curseur au pas de 10 € (37 → 40)");
  await p.fill("#pj-obj", "100000"); await p.waitForTimeout(250); e = await lire();
  ok(e.ligne && /🎯 100/.test(e.obj) && /central/.test(e.obj) && /prudent/.test(e.obj), "objectif 100 000 € : ligne 🎯 sur la courbe, date pour chaque scénario", e.obj);
  await p.screenshot({ path: CAP + "/proj-objectif.png", fullPage: false });
  const avant = e.tuiles[1]; await p.click("[data-pj-reel]"); await p.waitForTimeout(250); e = await lire();
  const n = s => +String(s).replace(/[^\d,]/g, "").replace(",", ".");
  ok(e.reel === "true" && n(e.tuiles[1]) < n(avant) && /euros d'aujourd'hui/.test(e.mil + e.obj), "euros d'aujourd'hui : les montants baissent (inflation retirée) et c'est écrit", avant + " → " + e.tuiles[1]);
  await p.reload(); await p.waitForTimeout(3500); await p.evaluate(() => document.querySelectorAll(".tuto, .bulle-portrait, .m-folle").forEach(x => x.remove())); await ouvrirProj();
  e = await lire(); ok(e.h === "2045" && e.plusN === "40" && e.reel === "true" && /100/.test(e.obj), "réglages gardés sur l'appareil après rechargement", e);
  await p.click("#pj-raz"); await p.waitForTimeout(250); e = await lire();
  ok(e.plusN === "0" && e.h === "2045" && /100/.test(e.obj), "↺ fichier : remet le versement et le rendement, garde l'année et l'objectif", e);
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "390 px : pas de débordement");
  await p.screenshot({ path: CAP + "/proj-390.png" });
  ok(!err.length, "0 erreur JS", err); await ctx.close();
  await b.close(); console.log("== tprojection", ko.length ? "NON=" + ko.length : "tout OUI"); process.exit(ko.length ? 1 : 0);
})();
