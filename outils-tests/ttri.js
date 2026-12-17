/* Test 01/12/2026 (Théo : « le MWR, c'est le TRI ») · Moi › Stats › Contre le marché : 3 courbes (tes placements TWR, ton argent TRI, UN marché choisi),
   zone verte/rouge entre TRI et TWR, verdict, légende qu'on touche, aide « ? », toutes les périodes, chaque compte, « effet des dates » de la bande Depuis le début, profil simple,
   plus de « MWR » nulle part dans Moi. Données INVENTÉES, serveur Google intercepté.
   Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/ttri.js  (PORT=…, CAPTURES=…) */
const { chromium } = require("playwright");
const PORT = process.env.PORT || 8771, CAP = process.env.CAPTURES || require("os").tmpdir();
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d))); };
const iso = t => new Date(t).toISOString().slice(0, 10), num = d => +d.replace(/-/g, "");
/* deux ans de séances (du 1/11/2024 au 25/11/2026) */
const J = []; for (let t = Date.parse("2024-11-01T00:00:00Z"); iso(t) <= "2026-11-25"; t += 864e5) { const j = new Date(t).getUTCDay(); if (j > 0 && j < 6) J.push(iso(t)); }
const N = J.length, MIL = Math.floor(N / 2);
/* un compte : prix de la part (indice) jour par jour + versements { indice du jour: montant } → valeur, versé cumulé, indice de performance */
function compte(prix, vers) {
  let parts = 0, a = 0; const v = [], A = [], ip = [];
  prix.forEach((p, i) => { const f = vers[i] || 0; parts += f / p; a += f; v.push(Math.round(parts * p * 100) / 100); A.push(a); ip.push(Math.round(p / prix[0] * 10000) / 100); });
  return { v, a: A, ip };
}
/* prix : « creux » = baisse jusqu'au milieu puis forte hausse ; « sommet » = hausse jusqu'au milieu puis baisse ; « regulier » = +8 % par an */
const PRIX = {
  creux: J.map((d, i) => i <= MIL ? 100 - 20 * i / MIL : 80 + 60 * (i - MIL) / (N - 1 - MIL)),
  sommet: J.map((d, i) => i <= MIL ? 100 + 40 * i / MIL : 140 - 30 * (i - MIL) / (N - 1 - MIL)),
  regulier: J.map((d, i) => 100 * Math.pow(1.08, i / 252))
};
/* trois fichiers inventés : « bons » versements (au creux), « mauvais » (au sommet), « sans » versement */
function fichier(cas) {
  const pea = cas === "bons" ? compte(PRIX.creux, { 0: 1000, [MIL]: 5000 }) : cas === "mauvais" ? compte(PRIX.sommet, { 0: 1000, [MIL]: 5000 }) : compte(PRIX.creux, { 0: 3000 });
  const av = compte(PRIX.regulier, cas === "sans" ? { 0: 2000 } : { 0: 2000, 100: 500, 300: 500 });
  // total : indice chaîné jour par jour, versements neutralisés (comme le fichier)
  const v = pea.v.map((x, i) => x + av.v[i]), a = pea.a.map((x, i) => x + av.a[i]), ip = [100];
  for (let i = 1; i < N; i++) { const f = a[i] - a[i - 1]; ip.push(ip[i - 1] * (v[i] - f) / v[i - 1]); }
  const isp = J.map((d, i) => Math.round(100 * Math.pow(1.1, i / 252) * 100) / 100), inq = J.map((d, i) => Math.round(100 * (1 + .3 * Math.sin(i / 90)) * 100) / 100);
  const cols = ["d", "v", "a", "ip", "isp", "inq", "pea", "cto", "av", "cr", "v_pea", "a_pea", "v_av", "a_av"];
  const rows = J.map((d, i) => [num(d), Math.round(v[i]), Math.round(a[i]), Math.round(ip[i] * 100) / 100, isp[i], inq[i], pea.ip[i], 100 + i * .01, av.ip[i], null, Math.round(pea.v[i]), pea.a[i], Math.round(av.v[i]), av.a[i]]);
  const L = (code, nom, valeur) => ({ code, nom, valeur, cours: 10, qte: valeur / 10, pru: 9, pv: valeur * 0.1, pvPct: 0.11, pct: 0.001, jour: valeur * 0.001, poids: 0.33 });
  const vf = rows[rows.length - 1][1], af = rows[rows.length - 1][2];
  return { ok: true, version: 14, genere: "2026-11-25T19:00:00", majTexte: "", versusLie: true, anomalies: "", rappel: "", marches: "",
    synthese: { valeur: vf, apports: af, gain: vf - af, epargne: 0, jour: 3, jourPct: 0.001, latente: vf - af, latentePct: (vf - af) / af, mwr: 0.42, twr: ip[N - 1] / 100 - 1, sp500: 0.2 },
    indices: [], enveloppes: [{ nom: "PEA Test", type: "env", valeur: pea.v[N - 1], twr: pea.ip[N - 1] / 100 - 1, mwr: 0.42 }, { nom: "AV Linxea Test", type: "env", valeur: av.v[N - 1], mwr: 0.42 },
      { nom: "CTO Test", type: "env", valeur: 100, mwr: 0.42 }, { nom: "Portefeuille", type: "total", valeur: vf, twr: ip[N - 1] / 100 - 1, mwr: 0.42, m1: 0.01, ytd: 0.05, a1: 0.1 }],
    fiscalite: [], epargne: [], supports: [], histoAV: null, immo: [], versus: null, frais: [], moisParMois: [],
    groupes: [{ env: "PEA Test", total: { valeur: 1000, jour: 1, pct: 0.001, pv: 100, pvPct: 0.11 }, lignes: [L("DCAM", "Monde", 1000)] },
      { env: "AV Linxea Test", total: { valeur: 1000, jour: 1, pct: 0.001, pv: 100, pvPct: 0.11 }, lignes: [L("UC1", "UC Monde", 1000)] }],
    perfLignes: {}, historique: { cols, rows },
    cibles: null, objectif: null, parametres: { rappels: [], taux: {}, fondsEuros: {}, artema: { suivi: false }, appart: null }, prets: null, alertes: [], ref: { enveloppes: [], actifs: [], journal: [] }, signal: null };
}
const MK = []; for (let t = Date.parse("2024-10-01T00:00:00Z"); iso(t) <= "2026-11-25"; t += 864e5) { const j = new Date(t).getUTCDay(); if (j > 0 && j < 6) MK.push(iso(t)); }
const serie = (b, a) => MK.map((d, i) => Math.round(b * (1 + a * i) * 100) / 100);
const MOIS14 = [202510, 202511, 202512, 202601, 202602, 202603, 202604, 202605, 202606, 202607, 202608, 202609, 202610];
const versus = { ok: true, genere: "2026-11-25T19:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie"], personnes: ["Clément", "Théo", "Kévin", "Devlin", "Nicolas"].map((n, j) => ({ nom: n, rows: MOIS14.map((k, i) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, 1000 + i * 10, 0, 0, null, null, null, null], [50, 1000 + i * 10, 0, Math.sin(i + j) * .02, 0].concat(Array(20).fill(0))]) })),
  marche: { indices: [], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: { jour: [{ nom: "S&P 500", pct: 0.002, heure: "25/11 17:35" }, { nom: "Nasdaq-100", pct: 0.003, heure: "25/11 17:35" }, { nom: "Or", pct: 0.004, heure: "25/11 17:35" }],
    series: [{ nom: "S&P 500", v: [1, 1] }, { nom: "Nasdaq-100", v: [1, 1] }, { nom: "Or", v: [1, 1] }], semaines: ["2026-11-13", "2026-11-20"],
    quot: { d: MK.map(num), s: [{ nom: "S&P 500", v: serie(500, 0.0004) }, { nom: "Nasdaq-100", v: serie(400, 0.0006) }, { nom: "Or", v: serie(200, 0.0003) }] } },
  objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: false, personnes: [] }, lignes: {}, premierMillion: null,
  session: { role: "perso", nom: "Clément" }, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {} };
async function ouvrir(b, cas, opt, ctx0) {
  const ctx = ctx0 || await b.newContext(Object.assign({ serviceWorkers: "block", viewport: { width: 390, height: 844 } }, opt)), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message + " @ " + (e.stack||"").split("\n").slice(1,3).join(" ")));
  await p.clock.setFixedTime(new Date("2026-11-25T20:00:00"));
  const moi = fichier(cas);
  await p.route("https://script.google.com/**", r => r.fulfill({ contentType: "application/json", body: JSON.stringify(/FAUXMOI/.test(r.request().url()) ? moi : versus) }));
  if (!ctx0) await p.addInitScript(() => { if (sessionStorage.getItem("t-init")) return; sessionStorage.setItem("t-init", "1"); localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1"); localStorage.setItem("versus.moi.api", "https://script.google.com/macros/s/FAUXMOI/exec"); localStorage.setItem("versus.moi.cle", "x"); localStorage.setItem("versus.etat", JSON.stringify({ ouverture: "moi" })); });
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForTimeout(3500);
  await p.evaluate(() => document.querySelectorAll(".tuto, .bulle-portrait, .m-folle").forEach(x => x.remove()));
  return { p, ctx, err };
}
const stats = async p => { await p.evaluate(() => { const t = document.querySelector('[data-m-ong="stats"]'); if (t) t.click(); }); await p.waitForTimeout(700); await p.evaluate(() => document.querySelectorAll(".tuto, .bulle-portrait, .m-folle").forEach(x => x.remove())); };
const clic = async (p, sel) => { await p.evaluate(s => { const b = document.querySelector(s); if (b) b.click(); }, sel); await p.waitForTimeout(450); };
/* l'état du graphique « Contre le marché » */
const lire = p => p.evaluate(() => {
  const g = document.querySelector("#g-moi svg"); if (!g) return null;
  const courbes = [...g.querySelectorAll('g[clip-path] > path[fill="none"]:not(.fx)')];
  const se = document.getElementById("m-idx-courbe"), v = document.querySelector(".m-trx-v"), rien = document.querySelector(".m-trx-rien"), leg = document.querySelector("[data-trx-leg]");
  return { n: courbes.length, d: courbes.map(c => c.getAttribute("d").slice(-40)), zones: [...g.querySelectorAll("path.g-zone")].map(z => z.classList.contains("up") ? "up" : "down"),
    verdict: v ? v.innerText : "", rien: rien ? rien.innerText : "", idx: se ? se.value : null, opts: se ? [...se.options].map(o => o.value) : [], leg: leg ? leg.getAttribute("aria-pressed") : null,
    resume: (document.getElementById("m-resume") || {}).innerText || "", ecart: (document.getElementById("m-ecart") || {}).innerText || "",
    fins: [...g.querySelectorAll("text")].filter(t => /font-weight:600/.test(t.getAttribute("style") || "")).map(t => { const b = t.getBBox(); return { t: t.textContent, d: b.x + b.width, y: b.y, h: b.height }; }),
    larg: g.viewBox.baseVal.width, q: !!document.querySelector("[data-trx-q]") };
});
const nb = t => +String(t).replace(/[^\d,−+-]/g, "").replace(",", ".").replace("−", "-");
/* le verdict concorde à l'œil : l'écart = TRI affiché − TWR affiché (les deux chiffres du haut, les mêmes qu'au bout des courbes) */
const concorde = e => { const m = e.ecart.replace(/\s/g, " ").match(/Placements \(TWR\) ([−+]?[\d,]+) %.*ton argent \(TRI\) ([−+]?[\d,]+) %/); const v = e.verdict.match(/([−+]?[\d,]+) points?/);
  if (!m || !v) return { ok: /Aucun/.test(e.verdict), m: !!m, v: e.verdict };
  const att = Math.round((nb(m[2]) - nb(m[1])) * 10) / 10, lu = nb(v[1]), aux = e.fins.map(f => f.t.replace(/\s/g, " "));
  return { ok: Math.abs(att - lu) < 1e-9 && aux.some(t => t.startsWith(m[1])) && aux.some(t => t.startsWith(m[2])), att, lu, aux }; };
(async () => {
  const b = await chromium.launch();
  /* ---------- 1. calculs (XIRR connu, Dietz, robustesse) ---------- */
  {
    const { p, ctx, err } = await ouvrir(b, "bons");
    const r = await p.evaluate(() => { const { triXirr, triDietz, triSerie } = Moi.__ix, T = (s) => Date.parse(s + "T12:00:00Z");
      const a = triXirr([{ t: T("2025-01-01"), v: -1000 }, { t: T("2026-01-01"), v: 1100 }]);
      const b2 = triXirr([{ t: T("2025-01-01"), v: -1000 }, { t: T("2025-07-02"), v: -1000 }, { t: T("2026-01-01"), v: 2300 }]);
      const dz = triDietz(1000, [{ t: T("2025-01-16"), a: 1000 }], 2200, T("2025-01-01"), T("2025-01-31"));
      const petit = triXirr([{ t: T("2025-01-01"), v: -0.2 }, { t: T("2026-01-01"), v: 0.3 }]);
      const court = triXirr([{ t: T("2025-01-01"), v: -1000 }, { t: T("2025-01-01"), v: 1100 }]);
      const fou = triXirr([{ t: T("2025-01-01"), v: -1000 }, { t: T("2025-01-03"), v: 3000 }]);
      const dur = triXirr([{ t: T("2025-01-01"), v: -1000 }, { t: T("2025-01-31"), v: 1500 }, { t: T("2025-02-01"), v: -1 }]);
      const vide = triSerie([[20250101, 0.3, 0.3, 100], [20250301, 0.4, 0.3, 120]], { v: 1, a: 2, i: 3 });
      const illisible = triSerie([[20250101, 1000, 1000, 100], ["n'importe", 5, 5, 5], [20251231, 1100, 1000, 110]], { v: 1, a: 2, i: 3 });
      const sansV = triSerie([[20250101, 1000, 1000, 100]], { v: -1, a: 2, i: 3 });
      return { a: a.r, b2: b2.r, dz, petit, court, fou, dur: dur.r, vide, illisible: illisible.fin, sansV };
    });
    ok(Math.abs(r.a - 0.10) < 1e-6, "XIRR connu : 1 000 € placés, 1 100 € un an plus tard = 10 % par an", r.a);
    const vb = -1000 * Math.pow(1 + r.b2, 0) - 1000 * Math.pow(1 + r.b2, -182 / 365) + 2300 * Math.pow(1 + r.b2, -365 / 365);
    ok(Math.abs(vb) < 1e-6, "XIRR à deux versements : la valeur actuelle des flux vaut bien 0 (" + (r.b2 * 100).toFixed(2) + " %)", vb);
    ok(Math.abs(r.dz - 200 / 1500) < 1e-3, "Dietz modifiée connue : 1 000 € + 1 000 € à mi-période, 2 200 € à la fin = 13,3 % sur la période", r.dz);
    ok(r.petit.r === null && /petits/.test(r.petit.pourquoi), "flux minuscules (moins de 1 €) : aucun taux, et on dit pourquoi", r.petit);
    ok(r.court.r === null && /court/.test(r.court.pourquoi), "durée nulle : aucun taux, et on dit pourquoi", r.court);
    ok(r.fou.r === null && !!r.fou.pourquoi, "×3 en deux jours (taux par an absurde) : aucun résultat, une raison", r.fou);
    ok(r.dur !== null && isFinite(r.dur) && Math.abs(-1000 + 1500 * Math.pow(1 + r.dur, -30 / 365) - Math.pow(1 + r.dur, -31 / 365)) < 1e-6, "+50 % en un mois : taux très élevé mais juste (" + Math.round(r.dur * 100) + " % par an)", r.dur);
    ok(!!r.vide.pourquoi, "courbe avec des montants minuscules : rien d'affiché, une raison", r.vide);
    ok(r.illisible && Math.abs(r.illisible.tri - 0.10) < 0.002 && Math.abs(r.illisible.e) < 0.002, "une date illisible est ignorée (le calcul reste juste : +10 %, écart 0)", r.illisible);
    ok(!!r.sansV.pourquoi, "compte sans colonne de valeur : rien, une raison", r.sansV);
    ok(!err.length, "calculs : 0 erreur JS", err); await ctx.close();
  }
  /* ---------- 2. bons, mauvais, sans versement ---------- */
  const res = {};
  for (const cas of ["bons", "mauvais", "sans"]) {
    const { p, ctx, err } = await ouvrir(b, cas);
    await stats(p); await clic(p, '[data-m-mode="base"]'); await clic(p, '[data-m-per="tout"]');
    const e = await lire(p), T = await p.evaluate(() => { const t = Moi.__ix.triDebut(null); return t && t.fin; });
    res[cas] = { e, T };
    if (cas === "bons") {
      ok(T && T.tri > T.twr + 0.01, "bons versements (au creux, avant la hausse) : TRI > TWR (" + (T.tri * 100).toFixed(1) + " % contre " + (T.twr * 100).toFixed(1) + " %)", T);
      ok(/bien tombés/.test(e.verdict) && /\+\d/.test(e.verdict) && /sur la période/.test(e.verdict) && /par an/.test(e.verdict), "bons : verdict positif, en points sur la période, et par an (période de plus d'un an) : « " + e.verdict + " »", e.verdict);
      ok(e.zones.includes("up"), "bons : la zone entre TRI et TWR est verte (au moins en partie)", e.zones);
    } else if (cas === "mauvais") {
      ok(T && T.tri < T.twr - 0.01, "mauvais versements (au sommet) : TRI < TWR (" + (T.tri * 100).toFixed(1) + " % contre " + (T.twr * 100).toFixed(1) + " %)", T);
      ok(/mauvais moments/.test(e.verdict) && /−\d/.test(e.verdict), "mauvais : verdict négatif : « " + e.verdict + " »", e.verdict);
      ok(e.zones.includes("down"), "mauvais : la zone est rouge (au moins en partie)", e.zones);
    } else {
      ok(T && Math.abs(T.tri - T.twr) < 0.001, "sans versement : TRI ≈ TWR à 0,1 point près (" + ((T.tri - T.twr) * 100).toFixed(3) + " pt)", T);
      ok(/Aucun versement/.test(e.verdict), "sans versement : le verdict le dit (« " + e.verdict + " »)", e.verdict);
    }
    ok(e.n === 3, cas + " : exactement 3 courbes (TWR, TRI, un marché)", e.n);
    const cc = concorde(e); ok(cc.ok, cas + " : l'écart du verdict = TRI affiché − TWR affiché (au bout des courbes et en haut)", cc);
    ok(!/\bpts?\b/.test(e.verdict + e.ecart + e.resume), cas + " : « points » en toutes lettres (jamais « pts »)", e.ecart);
    // bande Depuis le début : « effet des dates » = TRI affiché − TWR affiché (même calcul que la courbe)
    await p.evaluate(() => { const t = document.querySelector('[data-m-ong="jour"]'); if (t) t.click(); }); await p.waitForTimeout(500);
    const bd = await p.evaluate(() => { const c = document.querySelector('.m-debut [data-def="tri"]'), w = document.querySelector('.m-debut [data-def="twr"]'), sm = c && c.querySelector("small"), b = c && c.querySelector("b");
      return c ? { lab: c.querySelector(".lab").innerText, v: b.innerText, twr: w.querySelector("b").innerText, s: sm.innerText.replace(/\s+/g, " "), coupe: sm.scrollWidth > sm.clientWidth + 1 || b.scrollWidth > b.clientWidth + 1 || c.scrollHeight > c.clientHeight + 1, txt: document.getElementById("v-moi").innerText } : null; });
    const attB = bd ? Math.round((nb(bd.v) - nb(bd.twr)) * 10) / 10 : null, luB = bd ? (bd.s.match(/📅 ([−+]?[\d,]+)\s?pts/) || [])[1] : null;
    ok(bd && /^TRI/.test(bd.lab) && luB !== undefined && Math.abs(nb(luB || "x") - attB) < 1e-9, cas + " : bande Depuis le début : « effet des dates » = TRI − TWR affichés (" + (bd && bd.v) + " − " + (bd && bd.twr) + " = " + attB + " points)", bd && bd.s);
    ok(bd && !/\/an/.test(bd.s) && !bd.coupe, cas + " : la case TRI tient à 390 px, courte (pas de « /an » dans la case)", bd && { s: bd.s, coupe: bd.coupe });
    ok(bd && !/timing/.test(bd.txt) && (bd.txt.match(/\bpts?\b/g) || []).length <= 1, cas + " : plus de « timing » ; « pts » seulement dans la case TRI (📅, une ligne : choix de Théo 02/12)");
    ok(!err.length, cas + " : 0 erreur JS", err); await ctx.close();
  }
  /* ---------- 2 bis. profil simple : 1 000 € versés mi-janvier, 1 050 € fin janvier, 1 100 € fin février → TRI +10 % (et plus +4,8 %) ---------- */
  {
    const ctx = await b.newContext({ serviceWorkers: "block", viewport: { width: 390, height: 844 } }), p = await ctx.newPage(), err = [];
    p.on("pageerror", e => err.push(e.message));
    await p.clock.setFixedTime(new Date("2026-03-05T20:00:00"));
    const c = (verse, val, gain, r, cum) => [verse, val, gain, r, cum, verse, val, gain, r, cum].concat(Array(15).fill(0));
    const vsS = JSON.parse(JSON.stringify(versus));
    vsS.personnes = [{ nom: "Kévin", rows: [[202601, "2026-01-31", [0, 1050, 0, 0, null, null, null, null], c(1000, 1050, 50, 0.1, 1000)], [202602, "2026-02-28", [0, 1100, 0, 0, null, null, null, null], c(0, 1100, 50, 50 / 1050, 1000)]] }, { nom: "Théo", rows: [] }];
    vsS.enveloppes = ["Portefeuille", "PEA", "Assurance vie"]; vsS.session = { role: "perso", nom: "Kévin" };
    const simple = { ok: true, profil: "simple", genere: "2026-03-05T19:00:00", reglages: { personne: "Kévin" }, comptes: [], soldes: [], joursModif: 7 };
    await p.route("https://script.google.com/**", r => r.fulfill({ contentType: "application/json", body: JSON.stringify(/FAUXMOI/.test(r.request().url()) ? simple : vsS) }));
    await p.addInitScript(() => { localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1"); localStorage.setItem("versus.moi.api", "https://script.google.com/macros/s/FAUXMOI/exec"); localStorage.setItem("versus.moi.cle", "x"); localStorage.setItem("versus.etat", JSON.stringify({ ouverture: "moi" })); });
    await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForTimeout(3500);
    const T = await p.evaluate(() => { const t = Moi.__ix.triDebut(null); return t && (t.pourquoi ? t : t.fin); });
    ok(T && Math.abs(T.tri - 0.10) < 0.001 && Math.abs(T.twr - (1.1 * 1100 / 1050 - 1)) < 0.001, "profil simple : 1 000 € mi-janvier, 1 050 € fin janvier, 1 100 € fin février : TRI +10,0 % (avant : +4,8 %), TWR compte aussi janvier", T);
    const bd = await p.evaluate(() => { const c = document.querySelector('.m-debut [data-def="tri"]'); return c ? c.innerText.replace(/\s+/g, " ") : ""; });
    ok(/TON ARGENT/i.test(bd) && !/TRI|TWR/.test(bd) && /\+10,0 %/.test(bd) && /📅/.test(bd), "profil simple : la bande montre « Ton argent » +10,0 % (sans le sigle TRI, check-up 17/12/2026) et l'effet des dates (« " + bd + " »)", bd);
    ok(!err.length, "profil simple : 0 erreur JS", err); await ctx.close();
  }
  /* ---------- 3. périodes, légende, aide, marché choisi, comptes, bulle, captures ---------- */
  for (const sombre of [false, true]) {
    const tag = sombre ? "sombre" : "clair";
    const { p, ctx, err } = await ouvrir(b, "bons", { colorScheme: sombre ? "dark" : "light", hasTouch: true, isMobile: true });
    await stats(p); await clic(p, '[data-m-mode="base"]');
    if (!sombre) {
      for (const [per, lib] of [["1m", "1 mois"], ["3m", "3 mois"], ["6m", "6 mois"], ["ytd", "YTD"], ["1a", "1 an"], ["tout", "Tout"]]) {
        await clic(p, '[data-m-per="' + per + '"]'); await p.waitForTimeout(800); const e = await lire(p);   // la courbe se dévoile en 0,95 s
        const unAn = per === "1a" || per === "tout";
        const coupe = e.fins.filter(f => f.d > e.larg + 0.5), chev = e.fins.slice().sort((a, b) => a.y - b.y).some((f, i, l) => i && f.y < l[i - 1].y + l[i - 1].h - 1);
        ok(e.fins.length === 3 && !coupe.length && !chev, "période " + lib + " : les 3 étiquettes au bout des courbes sont entières et ne se chevauchent pas (" + e.fins.map(f => f.t).join(" · ") + ")", { coupe, larg: e.larg, fins: e.fins });
        ok(concorde(e).ok, "période " + lib + " : écart du verdict = TRI − TWR affichés", concorde(e));
        ok(e.n === 3 && e.verdict && /sur la période/.test(e.verdict) === !!(/point/.test(e.verdict)) && (unAn ? /par an/.test(e.verdict) || /Aucun/.test(e.verdict) : !/par an/.test(e.verdict)),
          "période " + lib + " : 3 courbes, verdict en points sur la période" + (unAn ? " + par an" : " (pas de « par an » sous un an)") + " : « " + e.verdict + " »", e);
      }
      await clic(p, '[data-m-per="1a"]');
      const a = await lire(p); await clic(p, "[data-trx-leg]"); const c = await lire(p); await clic(p, "[data-trx-leg]"); const d = await lire(p);
      ok(a.leg === "true" && c.leg === "false" && c.n === 2 && !c.zones.length && d.n === 3 && d.zones.length, "légende « 💶 Ton argent (TRI) » : un toucher cache la courbe et la zone, un autre la remet", { a: a.n, c: c.n, d: d.n });
      const h0 = await p.evaluate(() => document.getElementById("m-trx-aide").hidden); await clic(p, "[data-trx-q]");
      const h1 = await p.evaluate(() => { const a = document.getElementById("m-trx-aide"); return { cache: a.hidden, t: a.innerText }; });
      ok(h0 && !h1.cache && /TWR = ce que tes placements ont fait/.test(h1.t) && /TRI = ce que TON argent/.test(h1.t) && /bien tombés/.test(h1.t) && /La zone verte \(ou rouge\)/.test(h1.t) && /TWR est sans l'effet de tes versements, le TRI avec/.test(h1.t) && /Exemple/.test(h1.t) && !/€/.test(h1.t) && !/par an/.test(h1.t), "aide « ? » : 3 phrases simples + un exemple chiffré (en %, aucun €)", h1.t.slice(0, 120));
      // marché choisi
      ok(a.idx === "S&P 500" && a.opts.length >= 3 && a.opts.includes("Nasdaq-100") && a.opts.includes("Or non couvert"), "liste des marchés : S&P 500 par défaut, tous les marchés de Moi proposés (" + a.opts.join(", ") + ")", a);
      const avant = await lire(p);
      await p.selectOption("#m-idx-courbe", "Nasdaq-100"); await p.waitForTimeout(450); const nq = await lire(p);
      ok(nq.idx === "Nasdaq-100" && nq.n === 3 && nq.d[2] !== avant.d[2] && /Nasdaq-100/.test(nq.ecart) && /^Du .* au .*, en % cumulés depuis le début de la période\.$/.test(nq.resume.trim()), "changer de marché (Nasdaq-100) redessine la ligne ; toujours 3 courbes ; la phrase du haut nomme le marché ; le résumé ne répète plus les %", { r: nq.resume.slice(0, 160) });
      // bulle du curseur : les trois valeurs + l'écart, le marché nommé
      const s = await p.$("#g-moi svg"); await s.scrollIntoViewIfNeeded(); const bb = await s.boundingBox();
      await p.evaluate(([x, y]) => { const h = document.querySelector("#g-moi svg .hit"); h.dispatchEvent(new PointerEvent("pointerdown", { clientX: x, clientY: y, bubbles: true, pointerType: "touch" })); }, [bb.x + bb.width * .7, bb.y + bb.height * .5]); await p.waitForTimeout(200);   // le doigt posé (le toucher lâché referme la bulle)
      const tip = await p.evaluate(() => { const t = document.querySelector("#g-moi .tip"); return t && !t.hidden ? t.innerText.replace(/\s+/g, " ") : ""; });
      ok(/Ton argent \(TRI\)/.test(tip) && /Tes placements \(TWR\)/.test(tip) && /Nasdaq-100/.test(tip) && /écart ton argent − tes placements : [−+]?[\d,]+ points?/.test(tip) && !/\bpts?\b/.test(tip), "bulle du curseur : TRI, TWR, le marché choisi et l'écart en mots simples (« " + tip.slice(0, 120) + " »)", tip);
      // comptes : PEA, assurance-vie (les deux ont leurs versements datés), CTO (pas de versements datés : une ligne qui dit pourquoi)
      for (const [k, lib] of [["pea", "PEA"], ["av", "assurance-vie"]]) { await clic(p, '[data-m-compte="' + k + '"]'); const e = await lire(p); ok(e.n === 3 && e.verdict && !e.rien, "compte " + lib + " : la courbe TRI et son verdict (« " + e.verdict + " »)", e); }
      await clic(p, '[data-m-compte="cto"]'); const cto = await lire(p);
      ok(cto.n === 2 && /versements datés/.test(cto.rien) && !cto.q, "compte CTO sans versements datés : pas de courbe TRI, une ligne dit pourquoi (« " + cto.rien + " »), pas de « ? » seul", cto);
      await clic(p, '[data-m-compte=""]');
      // Performances : TRI à la place du MWR
      await p.evaluate(() => { const d = document.querySelector('details[data-acc="m-perf"]'); if (d) { d.open = true; d.querySelectorAll("tr.m-pf-r").forEach(r => r.click()); } }); await p.waitForTimeout(300);
      const perf = await p.evaluate(() => { const d = document.querySelector('details[data-acc="m-perf"]'); if (!d) return ""; d.querySelectorAll("details.m-sav").forEach(x => x.open = true); return d.innerText; });   // 15/12/2026 : l'aide est dans « À savoir »
      ok(/TRI/.test(perf) && !/MWR/.test(perf) && !/42,0/.test(perf) && /ton argent, versements compris, en % depuis le début/.test(perf) && !/par an/.test(perf), "Performances : « TRI » (calculé, pas l'ancien chiffre du fichier ; « — » pour le CTO sans versements datés), plus de « MWR »", perf.slice(0, 200));
      // mode discret : que des %, rien en €
      await p.evaluate(() => { ETAT.discret = "oui"; Moi.rendre(); }); await p.waitForTimeout(500);
      const disc = await p.evaluate(() => { const z = document.getElementById("m-courbe-box"), a = document.getElementById("m-trx-aide"); if (a) a.hidden = false; return z ? z.innerText + " " + (document.getElementById("m-resume") || {}).innerText : ""; });
      ok(disc && /TRI/.test(disc) && !/€/.test(disc), "mode discret : la courbe, le verdict et l'aide restent (des %), aucun €", disc.slice(0, 100));
      await p.evaluate(() => { ETAT.discret = "non"; Moi.rendre(); }); await p.waitForTimeout(400);
      // MWR : plus nulle part dans Moi (Aujourd'hui, Stats, aides)
      const txt = [];
      for (const o of ["jour", "stats", "patrimoine"]) { await p.evaluate(o => { const t = document.querySelector('[data-m-ong="' + o + '"]'); if (t) t.click(); }, o); await p.waitForTimeout(400); txt.push(await p.evaluate(() => { const v = document.getElementById("v-moi"); v.querySelectorAll("details").forEach(d => d.open = true); return v.innerText + " " + v.innerHTML; })); }
      await p.evaluate(() => { const t = document.querySelector('[data-m-ong="jour"]'); if (t) t.click(); }); await p.waitForTimeout(400);
      await clic(p, '.m-debut [data-def="tri"]'); const def = await p.evaluate(() => { const d = document.querySelector(".m-def-l"); return d ? d.innerText : ""; });
      ok(!txt.some(t => /MWR|timing/.test(t)) && /TRI \(taux de rendement interne\)/.test(def) && /Effet des dates/.test(def), "« MWR » n'apparaît plus dans Moi ; l'aide du TRI s'ouvre (« " + def.slice(0, 60) + "… »)", def);
      ok(await p.evaluate(() => !/MWR/.test(document.body.innerHTML.replace(/<script[\s\S]*?<\/script>/g, ""))), "« MWR » n'apparaît plus dans la page (réglages des aides compris)");
      // le marché choisi est gardé après rechargement
      await p.reload(); await p.waitForTimeout(3500); await p.evaluate(() => document.querySelectorAll(".tuto, .bulle-portrait, .m-folle").forEach(x => x.remove()));
      await stats(p); const re = await lire(p);
      ok(re && re.idx === "Nasdaq-100" && re.n === 3, "après rechargement : le marché choisi (Nasdaq-100) est gardé, toujours 3 courbes", re && { idx: re.idx, n: re.n });
      await p.selectOption("#m-idx-courbe", "S&P 500"); await p.waitForTimeout(400);
    }
    // captures à 390 px : 1 mois (étiquettes entières), la bande Depuis le début
    await clic(p, '[data-m-per="1m"]'); await p.waitForTimeout(900);
    await p.evaluate(() => { const z = document.querySelector("[data-m-per]"); z.scrollIntoView({ block: "start" }); scrollBy(0, -120); }); await p.waitForTimeout(300);
    await p.screenshot({ path: CAP + "/tri-390-1m-" + tag + ".png" });
    await p.evaluate(() => { const t = document.querySelector('[data-m-ong="jour"]'); if (t) t.click(); }); await p.waitForTimeout(600);
    await p.evaluate(() => { document.querySelectorAll(".tuto, .bulle-portrait, .m-folle").forEach(x => x.remove()); const d = document.querySelector('.m-debut [data-def="tri"]'); if (d) { d.click(); document.querySelector(".m-debut").scrollIntoView({ block: "center" }); } }); await p.waitForTimeout(300);
    await p.screenshot({ path: CAP + "/tri-390-debut-" + tag + ".png" });
    await p.evaluate(() => { const t = document.querySelector('[data-m-ong="stats"]'); if (t) t.click(); }); await p.waitForTimeout(600);
    // capture à 390 px
    await clic(p, '[data-m-per="tout"]'); await p.waitForTimeout(900);
    await p.evaluate(() => { const z = document.querySelector("[data-m-per]"); z.scrollIntoView({ block: "start" }); scrollBy(0, -120); }); await p.waitForTimeout(400);
    const lisible = await p.evaluate(() => { const v = document.querySelector(".m-trx-v"), cs = v && getComputedStyle(v), bg = getComputedStyle(document.body).backgroundColor; return { c: cs && cs.color, bg, fs: cs && parseFloat(cs.fontSize) }; });
    ok(lisible.fs >= 12 && lisible.c !== lisible.bg, tag + " : verdict lisible (" + lisible.fs + " px, " + lisible.c + " sur " + lisible.bg + ")", lisible);
    await p.screenshot({ path: CAP + "/tri-390-" + tag + ".png" });
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), tag + " : pas de débordement à 390 px");
    ok(!err.length, tag + " : 0 erreur JS", err); await ctx.close();
  }
  await b.close(); console.log("captures : " + CAP + "/tri-390-clair.png, " + CAP + "/tri-390-sombre.png");
  console.log("== ttri", ko.length ? "NON=" + ko.length : "tout OUI"); process.exit(ko.length ? 1 : 0);
})();
