/* Test v24.92 (02/01/2027, Théo : « je préfère largement la carte ») · 🗺️ la carte des marchés de Moi : tous les points, étiquettes sans chevauchement ni débordement,
   un toucher = la fiche et la courbe, une autre période déplace les points, le repli des chiffres se retient. Cours inventés. PORT=8901 CAPTURES=dossier */
const { chromium } = require("playwright");
const NOMS = ["S&P 500", "MSCI ACWI", "MSCI Monde", "Nasdaq-100", "Nasdaq ×2", "CAC 40", "Euro Stoxx 50", "Stoxx 600", "Émergents", "Or", "Or couvert €", "Nasdaq ×3", "Bitcoin", "Ethereum", "Semi-conducteurs", "Semis ×3"];
const VOL = [.17, .15, .14, .22, .44, .15, .16, .135, .18, .16, .165, .66, .48, .68, .36, 1.0], FIN = [.11, .12, .10, .17, .28, .07, .09, .08, .16, .31, .36, .33, -.21, -.34, .42, .8];
const JJ = []; for (let t = Date.UTC(2025, 5, 30); t <= Date.UTC(2026, 11, 31); t += 864e5) { const j = new Date(t).getUTCDay(); if (j && j < 6) JJ.push(+new Date(t).toISOString().slice(0, 10).replace(/-/g, "")); }
const alea = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const cours = (vol, fin, g) => { const r = alea(g * 7919 + 13), n = JJ.length, b = JJ.map(() => (r() + r() + r() - 1.5) * 2 * vol / Math.sqrt(252)); b[0] = 0; const s = b.reduce((a, x) => a + x, 0), d = (Math.log(1 + fin) * 1.5 - s) / n; let v = 100; return b.map(x => v = +(v * Math.exp(x + d)).toFixed(4)); };
const marchesMoi = { jour: NOMS.map((n, i) => ({ nom: n, pct: (i % 5 - 2) / 200, heure: "31/12 17:35" })), series: NOMS.map(n => ({ nom: n, v: [100, 101, 102] })), semaines: ["2026-12-18", "2026-12-25", "2027-01-01"],
  quot: { d: JJ, s: NOMS.map((n, i) => ({ nom: n, v: cours(VOL[i], FIN[i], i + 1) })) } };
const versus = { ok: true, genere: "2027-01-02T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie"], personnes: [{ nom: "Théo", rows: [] }],
  marche: { indices: [], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: false, personnes: [] }, lignes: {}, premierMillion: null, session: { role: "perso", nom: "Théo" }, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {} };
const pf = cours(.19, .14, 77);
const moi = { ok: true, version: 13, genere: "2027-01-02T10:00:00", majTexte: "Cours du 02/01/2027 à 13:38", versusLie: true, anomalies: "", rappel: "", marches: "", indices: [], fiscalite: [], epargne: [], supports: [], histoAV: null, immo: [], versus: null, frais: [], moisParMois: [],
  cibles: null, objectif: null, parametres: { rappels: [], taux: {}, fondsEuros: {}, artema: { suivi: false }, appart: null }, prets: null, alertes: [], perfLignes: { "PEA Test|DCAM": { ticker: "EPA:DCAM", seanceDu: "2026-12-31" } }, ref: { enveloppes: [], actifs: [], journal: [] }, signal: null,
  synthese: { valeur: 1000, apports: 900, gain: 100, epargne: 0, jour: 1, jourPct: 0.004, latente: 100, latentePct: 0.11 }, enveloppes: [{ nom: "PEA Test", type: "env", valeur: 1000 }, { nom: "Total", type: "total", valeur: 1000, vol: .19, sharpe: .7 }],
  groupes: [{ env: "PEA Test", total: { valeur: 1000, jour: 1, pct: 0.004, pv: 100, pvPct: 0.11 }, lignes: [{ code: "DCAM", nom: "Monde", valeur: 1000, cours: 10, qte: 100, pru: 9, pv: 100, pvPct: 0.11, pct: 0.004, jour: 1, poids: 1 }] }],
  historique: { cols: ["d", "v", "a", "ip"], rows: JJ.map((d, i) => [d, 1000, 900, pf[i]]) } };
(async () => {
  const b = await chromium.launch(), ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : " " + JSON.stringify(d))); };
  await Promise.all([["sombre", 390], ["clair", 360]].map(async ([th, L]) => {
    const ctx = await b.newContext({ viewport: { width: L, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", hasTouch: true, colorScheme: th === "sombre" ? "dark" : "light" }), p = await ctx.newPage(), err = [], q = th + " " + L;
    p.on("pageerror", e => err.push(e.message)); await p.clock.setFixedTime(new Date("2027-01-02T10:00:00"));
    await p.route("https://script.google.com/**", r => r.fulfill({ contentType: "application/json", body: JSON.stringify(/FAUXMOI/.test(r.request().url()) ? moi : versus) }));
    await p.addInitScript(() => { const S = localStorage; S.setItem("versus.cle", "x"); S.setItem("versus.q3dAffichette", "1"); S.setItem("versus.tuto1", "1"); S.setItem("versus.moi.api", "https://script.google.com/macros/s/FAUXMOI/exec"); S.setItem("versus.moi.cle", "x"); S.setItem("versus.etat", JSON.stringify({ ouverture: "moi" }));
      new MutationObserver(() => document.querySelectorAll(".tuto, .nvs, .revel, .bulle-portrait").forEach(x => x.remove())).observe(document, { childList: true, subtree: true }); });
    const ouvrir = async () => { await p.goto("http://localhost:" + (process.env.PORT || 8771) + "/index.html"); await p.waitForSelector("svg.m-mkc", { timeout: 15000 }); await p.waitForTimeout(500); };
    await ouvrir();
    const ordre = await p.evaluate(() => { const y = s => document.querySelector(s).getBoundingClientRect().top, T = [...document.querySelectorAll(".m-mk-chips .m-mk-th")].map(x => x.textContent); return { o: y(".m-mk-chips") < y(".m-mk-panneau") && y(".m-mk-panneau") < y("svg.m-mkc"), T }; });
    ok(ordre.o && ordre.T.join("|") === "🌍Indices|⚡Levier|🪙Or, crypto", q + " : pastilles par thème, puis courbes, puis la carte", ordre);
    let avant = "";
    for (const k of ["jour", "1m", "6m", "1a"]) {
      await p.evaluate(k => { const x = document.querySelector('.m-per-flot [data-per="' + k + '"]'); if (x) x.click(); }, k); await p.waitForTimeout(350);
      const r = await p.evaluate(() => { const s = document.querySelector("svg.m-mkc"), z = s.getBoundingClientRect(), T = [...s.querySelectorAll("text")].filter(x => x.textContent).map(x => ({ t: x.textContent, r: x.getBoundingClientRect() })), c = [];
        T.forEach((a, i) => { if (a.r.left < z.left - 1 || a.r.right > z.right + 1 || a.r.top < z.top - 1 || a.r.bottom > z.bottom + 1) c.push("dehors " + a.t); T.forEach((d, j) => { if (j > i && a.r.left < d.r.right - 1 && d.r.left < a.r.right - 1 && a.r.top < d.r.bottom - 3 && d.r.top < a.r.bottom - 3) c.push(a.t + " × " + d.t); }); });
        return { n: s.querySelectorAll("g[data-mk-pt]").length, lab: s.querySelectorAll("g text").length, c, pos: [...s.querySelectorAll("circle:not(.t)")].map(x => x.getAttribute("cy")).join(), mot: document.querySelector("#m-mkc-f").innerText, l: document.documentElement.scrollWidth }; });
      ok(r.n === 17, q + " · " + k + " : les 16 marchés et moi", r.n); ok(!r.c.length, q + " · " + k + " : aucune étiquette ne se chevauche ni ne sort", r.c);
      ok(r.lab >= 11, q + " · " + k + " : presque tous les noms sont écrits (" + r.lab + "/17)"); ok(r.pos !== avant, q + " · " + k + " : les points suivent la période"); ok(/S&P 500/.test(r.mot) && r.l <= L, q + " · " + k + " : phrase de comparaison, rien ne déborde", r.mot); avant = r.pos;
      if (process.env.CAPTURES) { await p.addStyleTag({ content: ".m-per-flot, .bulle-portrait, nav, header, .m-onglets, .m-sous, [role=tablist] { visibility: hidden !important }" }); await p.locator(".m-mk").screenshot({ path: process.env.CAPTURES + "/carte-" + th + "-" + k + ".png" }); }
    }
    for (const k of ["5j", "1m", "6m", "ytd", "1a", "tout"]) {   // v25.02 (Théo) : sous le montant, une seule ligne
      await p.evaluate(k => document.querySelector('.m-per-flot [data-per="' + k + '"]').click(), k); await p.waitForTimeout(300);
      const l = await p.evaluate(() => { const e = document.querySelector(".m-jour-1"); return e && { t: e.textContent, h: e.getBoundingClientRect().height, n: e.parentElement.children.length }; });
      ok(l && l.h < 24 && l.n === 2 && /^\d\d\/\d\d(\/\d\d)? → \d\d\/\d\d · cours 02\/01, 13 h 38 · hors versements/.test(l.t), q + " · " + k + " : une seule ligne sous le montant", l);
      if (process.env.CAPTURES && k === "tout") { await p.evaluate(() => { const e = document.querySelector(".m-jour-1").parentElement.parentElement; scrollTo(0, e.getBoundingClientRect().top + scrollY - 150); }); await p.waitForTimeout(400); await p.screenshot({ path: process.env.CAPTURES + "/haut-" + th + ".png", clip: { x: 0, y: 130, width: L, height: 420 } }); } }
    await p.evaluate(() => document.querySelector("svg.m-mkc").scrollIntoView({ block: "center" })); await p.waitForTimeout(150);
    const c = await p.evaluate(() => { const r = document.querySelector('g[data-mk-pt="Bitcoin"] circle:not(.t)').getBoundingClientRect(); return [r.left + 9, r.top + 9]; });
    await p.touchscreen.tap(c[0], c[1]); await p.waitForTimeout(300);
    const f = await p.evaluate(() => ({ t: document.querySelector("#m-mkc-f").innerText, n: document.querySelectorAll("#m-mkc-f svg path").length, on: (document.querySelector("g.on") || { dataset: {} }).dataset.mkPt }));
    ok(f.on === "Bitcoin" && /Bitcoin/.test(f.t) && /volatilité \d+/.test(f.t) && f.n === 2, q + " : toucher Bitcoin → son %, sa volatilité, sa courbe et la mienne", f);
    if (process.env.CAPTURES) await p.locator(".m-mk").screenshot({ path: process.env.CAPTURES + "/carte-" + th + "-touche.png" });
    await p.evaluate(() => document.querySelector("#m-mkc-f .lien").click()); ok(await p.evaluate(() => !document.querySelector("g.on") && !document.querySelector("#m-mkc-f svg")), q + " : ✕ Fermer revient à la phrase");
    const g = await p.evaluate(() => [...document.querySelectorAll("svg.m-mkc .gra text")].map(x => x.textContent)); ok(g.includes("0") && g.filter(x => / %$/.test(x)).length >= 3 && g.filter(x => /^[+−]/.test(x)).length >= 2, q + " : des échelles sur les deux axes", g);
    await p.evaluate(() => { const b = document.querySelector("[data-mk-plus]"); if (b && b.getAttribute("aria-expanded") === "false") b.click(); }); await p.waitForTimeout(300);
    const par = await p.evaluate(() => { const o = {}; let k = ""; [...document.querySelector(".m-mk-chips").children].forEach(x => { if (x.matches(".m-mk-th")) k = x.textContent.replace(/^[^A-Z]+/, ""); else if (x.dataset.mkCache) (o[k] = o[k] || []).push(x.dataset.mkCache); }); return o; });
    ok((par.Indices || []).length === 9 && (par.Levier || []).length === 3 && (par["Or, crypto"] || []).length === 4, q + " : chaque marché dans son thème", par);
    ok(!err.length, q + " : 0 erreur JS", err); await ctx.close();
  }));
  await b.close(); process.exit(ko.length ? 1 : 0);
})();
