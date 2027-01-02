/* Test v21.46 (idées de Kévin, via Théo) · Moi › Patrimoine › Si tout était retiré › 🏛️ La part de l'État : aujourd'hui et après la date allégée (PEA 5 ans,
   assurance-vie 8 ans, règles 2026), le temps écoulé, ce qu'on garde en attendant, l'assurance-vie après 8 ans (retrait sans impôt sur le revenu), le garde-fou
   d'un retrait avant la date ; mode discret sans montant ; 390 px. Fausses données. Lancer : python3 -m http.server 8771 &  puis  node outils-tests/timpots.js */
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
moi.synthese.financier = 30000; moi.fiscalite = [{ nom: "PEA Test", anciennete: "2 ans", apports: 10000, valeur: 12000, impot: 628, gainNet: 1372, fiscal: "15/03/2029" }, { nom: "AV Linxea Test", anciennete: "3 ans", apports: 20000, valeur: 30000, impot: 3000, gainNet: 7000, fiscal: "01/02/2030" }, { nom: "AV Quintessa Test", anciennete: "9 ans", apports: 12000, valeur: 20000, impot: 1676, gainNet: 6324, fiscal: "01/01/2020" }, { nom: "Portefeuille", apports: 42000, valeur: 62000, impot: 5304, gainNet: 14696, fiscal: "—" }]; moi.epargne = [{ nom: "Livret A", solde: 10000, taux: 0.017 }];
(async () => {
  const b = await chromium.launch();
  const { p, ctx, err } = await ouvrir(b, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await p.evaluate(() => { const t = document.querySelector('[data-m-ong="patrimoine"]'); if (t) t.click(); }); await p.waitForTimeout(500);
  await p.evaluate(() => { const d = document.querySelector('details[data-acc="m-fis"]'); if (d) { d.open = true; d.scrollIntoView({ block: "start" }); } }); await p.waitForTimeout(300);
  const lire = () => p.evaluate(() => { const z = document.querySelector(".fi"); return z ? { t: z.innerText.replace(/\s+/g, " "), env: z.querySelectorAll(".fi-e").length, barres: z.querySelectorAll(".fi-b").length, att: z.querySelectorAll(".fi-att").length } : null; });
  let e = await lire();
  ok(e && e.env === 3, "la part de l'État : PEA, 2 assurances-vie (pas la ligne Portefeuille)", e && e.env);
  ok(e && e.barres === 5 && e.att === 2, "aujourd'hui + après la date pour le PEA et l'AV pas encore allégés (5 barres, 2 jauges de temps)", e);
  ok(/628/.test(e.t) && /372/.test(e.t), "PEA : aujourd'hui 628 € (chiffre du fichier), après le 15/03/2029 : 18,6 % des 2 000 € de gains = 372 €", e.t.slice(0, 400));
  ok(/allégé dans/.test(e.t) && /15\/03\/2029/.test(e.t), "le compte à rebours jusqu'à la date allégée", "");
  ok(/tu gardes/.test(e.t) && /978/.test(e.t), "en attendant : tu gardes 256 (PEA) + 722 (AV : abattement de 4 600 € partagé avec l\'autre contrat) = 978 € de plus", e.t.match(/tu gardes[^.]*/));
  ok(/tu peux retirer jusqu'à 11[\s  ]?500/.test(e.t) && /À partir du 01\/02\/2030/.test(e.t), "AV après 8 ans : 11 500 € par an sans impôt sur le revenu (4 600 × 20 000 / 8 000) ; AV avant 8 ans : « à partir du »", e.t.match(/(tu peux|À partir)[^.]*/g));
  const g = await p.evaluate(() => [Moi.__ix.gardeFouRetrait("PEA Test", 6000), Moi.__ix.gardeFouRetrait("AV Quintessa Test", 1000), Moi.__ix.gardeFouRetrait("AV Linxea Test", 3000)]);
  ok(g[0] && Math.round(g[0].plus) === 128 && g[0].pea && g[0].date === "2029-03-15" && g[1] === null && g[2] && Math.round(g[2].plus) === 128,
    "garde-fou : retrait de 6 000 € du PEA (1 000 € de gains) → 128 € d'impôt en plus avant le 15/03/2029 (et clôture du plan) ; AV déjà allégée → rien ; AV 3 000 € (1 000 € de gains) → 128 €", g);
  await p.screenshot({ path: CAP + "/impots-390.png" });
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "390 px : pas de débordement");
  await p.evaluate(() => { ETAT.discret = "oui"; Moi.rendre(); }); await p.waitForTimeout(400);
  await p.evaluate(() => { const d = document.querySelector('details[data-acc="m-fis"]'); if (d) d.open = true; });
  e = await lire(); ok(!e || !/€/.test(e.t.replace(/4 600 €|9 200 €/g, "")), "mode discret : aucun montant (seulement des %)", e && e.t.slice(0, 300));
  ok(!err.length, "0 erreur JS", err); await ctx.close();
  await b.close(); console.log("== timpots", ko.length ? "NON=" + ko.length : "tout OUI"); process.exit(ko.length ? 1 : 0);
})();
