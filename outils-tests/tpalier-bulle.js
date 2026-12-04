/* Test (04/12/2026, Théo : « affiché pendant une seconde, j'avais pas compris ») · Moi : la bulle d'un palier SANS objet.
   Elle dit clairement « Pas d'objet à ce palier » et le prochain objet ; elle RESTE jusqu'à la croix ; « Voir » ouvre Missions sur la famille du palier.
   Fausses données (serveurs Google interceptés). Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/tpalier-bulle.js  (PORT=…) */
const { chromium } = require("playwright");
const PORT = process.env.PORT || 8771;
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d))); };
/* historique inventé : séances de semaine d'août à mi-novembre ; +3 % le 06/10 puis −3 % le 08/10 (Montagnes russes), remontée de +3,5 % le 09/10 (Phénix) */
const iso = t => new Date(t).toISOString().slice(0, 10), num = d => +d.replace(/-/g, "");
const J = []; for (let t = Date.parse("2026-08-03T00:00:00Z"); iso(t) <= "2026-11-13"; t += 864e5) { const j = new Date(t).getUTCDay(); if (j > 0 && j < 6) J.push(iso(t)); }
const ip = []; { let v = 100; J.forEach((d, i) => { if (i) v *= d === "2026-10-06" ? 1.03 : d === "2026-10-08" ? 0.97 : d === "2026-10-09" ? 1.035 : i % 2 ? 1.004 : 0.998; ip.push(Math.round(v * 100) / 100); }); }
const moi = { ok: true, version: 14, genere: "2026-11-19T10:00:00", majTexte: "", versusLie: true, anomalies: "", rappel: "", marches: "",
  synthese: { valeur: 10000, apports: 9000, gain: 1000, gainPct: 0.11 }, indices: [], enveloppes: [{ nom: "PEA Test", type: "env", valeur: 10000, gain: 0, gainPct: 0, twr: 0 }],
  groupes: [], fiscalite: [], epargne: [], supports: [], histoAV: null, immo: [], versus: null, frais: [], moisParMois: [], cibles: null, objectif: null,
  parametres: { rappels: [] }, prets: null, alertes: [], perfLignes: null, signal: null,
  historique: { cols: ["d", "v", "a", "ip"], rows: J.map((d, i) => [num(d), 10000, 9000, ip[i]]) },
  ref: { enveloppes: [], types: [], actifs: [], cours: {}, detenu: [], journal: [], raccourcis: [] } };
const versus = { ok: true, genere: "2026-11-19T10:00:00", majTexte: "", enveloppes: ["PEA"], personnes: [{ nom: "Test", rows: [] }],
  marche: { indices: [], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: false, personnes: [] }, lignes: {}, premierMillion: null,
  session: { role: "perso", nom: "Test" }, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {} };
const ev = d => [{ k: "feu", d, p: -0.031, sens: -1, niv: 1, fort: false, folle: true }, { k: "krach", d, p: -0.035 }, { k: "crypto", d, p: -0.12 }];
(async () => {
  const b = await chromium.launch(), err = [];
  for (const sombre of [false, true]) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", timezoneId: "Europe/Paris", colorScheme: sombre ? "dark" : "light" });
  await ctx.addInitScript(() => { localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1");
    localStorage.setItem("versus.moi.api", "https://script.google.com/macros/s/FAUXMOI/exec"); localStorage.setItem("versus.moi.cle", "x"); localStorage.setItem("versus.etat", JSON.stringify({ ouverture: "moi" })); });
  await ctx.route("https://script.google.com/**", r => r.fulfill({ contentType: "application/json", body: JSON.stringify(/FAUXMOI/.test(r.request().url()) ? moi : versus) }));
  await ctx.route("**/moi.js*", async r => { const rep = await r.fetch(), t = await rep.text();
    r.fulfill({ response: rep, body: t.replace(/\}\)\(\);\s*$/, "window.__T = { toastPalier, PREF: () => PREF };\n})();\n") }); });
  const p = await ctx.newPage(); p.on("pageerror", e => err.push(e.message));
  await p.goto("http://localhost:" + PORT + "/index.html");
  await p.waitForFunction(() => window.__T && window.Moi && document.querySelector("#v-moi .m-hero"), null, { timeout: 20000 }).catch(() => {});
  await p.waitForTimeout(600);
  await p.evaluate(() => window.__T.toastPalier({ groupe: "vente", titre: "3 mois sans vendre", court: "3M", id: "vente3-2026-08-01", atteint: true }));
  await p.waitForTimeout(300);
  const t0 = await p.evaluate(() => { const e = document.querySelector("#toast"); return { vis: !e.hidden, t: e.querySelector(".tst-t").textContent, a: (e.querySelector(".tst-a") || {}).textContent, x: !!e.querySelector(".tst-x"),
    deb: [...e.querySelectorAll("*")].some(x => { const r = x.getBoundingClientRect(); return r.right > innerWidth + 1 || r.left < -1; }) }; });
  await p.screenshot({ path: (process.env.CAPTURES || "/tmp") + "/palier-bulle-" + (sombre ? "sombre" : "clair") + ".png" });
  ok(t0.vis && /^✓ Palier franchi : 3 mois sans vendre\. Pas d'objet à ce palier\./.test(t0.t) && t0.a === "Voir" && t0.x && !t0.deb, "la bulle dit « Pas d'objet à ce palier », avec « Voir » et la croix, sans déborder" + (sombre ? " (sombre)" : " (clair)"), t0);
  await p.waitForTimeout(9000);
  ok(await p.evaluate(() => !document.querySelector("#toast").hidden), "elle est toujours là 9 s plus tard (elle ne se ferme plus toute seule)");
  await p.evaluate(() => document.querySelector("#toast .tst-x").click()); await p.waitForTimeout(200);
  ok(await p.evaluate(() => document.querySelector("#toast").hidden), "la croix la ferme");
  await p.evaluate(() => window.__T.toastPalier({ groupe: "vente", titre: "3 mois sans vendre", court: "3M", id: "vente3-2026-08-01", atteint: true }));
  await p.waitForTimeout(200); await p.evaluate(() => document.querySelector("#toast .tst-a").click()); await p.waitForTimeout(700);
  const v = await p.evaluate(() => ({ onglet: window.__T.PREF().onglet, cache: document.querySelector("#toast").hidden }));
  ok(v.onglet === "missions" && v.cache, "« Voir » ferme la bulle et ouvre Missions", v);
  await p.evaluate(() => toast("Message ordinaire")); await p.waitForTimeout(5200);
  ok(await p.evaluate(() => document.querySelector("#toast").hidden), "une bulle ordinaire se ferme toujours toute seule (rien d'autre ne change)");
  await ctx.close(); }
  ok(!err.length, "0 erreur JS", err);
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
