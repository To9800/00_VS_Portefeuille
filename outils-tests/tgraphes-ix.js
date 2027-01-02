/* Test v21.43 (Théo, 01/12 : « il faut les rendre tous interactifs ») · les petits graphiques de Moi réagissent au doigt et à la souris :
   Risque (baisses), Prêt année par année, Projection, courbe d'un support d'assurance-vie : ligne verticale + pastilles + bulle (date et valeurs),
   au toucher (téléphone) et au survol (ordinateur) ; toucher ailleurs ou quitter le graphique la referme ; mode discret : aucun montant dans la bulle du prêt.
   Fausses données (reprises de tcourbe-interactive.js). Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/tgraphes-ix.js  (PORT=…, CAPTURES=…) */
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
  const poser = p => p.evaluate(() => { const { svgBaisses, svgProjection, courbeAV, dessinerPret, isoJour } = Moi.__ix;
    const z = document.createElement("div"); z.id = "zone-ix"; z.className = "moi"; z.style.cssText = "padding:16px;max-width:420px;position:relative;z-index:50;background:var(--bg)"; document.body.prepend(z);
    const rows = [], dd = []; for (let i = 0; i < 60; i++) { const d = new Date(2026, 8, 1 + i); rows.push([d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate()]); dd.push(-Math.abs(Math.sin(i / 9)) * .08); }
    const B = { dd, pire: Math.min(...dd), iPic: 5, iCreux: dd.indexOf(Math.min(...dd)), iRetour: 40, actuel: dd[59] };
    const mens = []; for (let k = 0; k <= 36; k++) { const d = new Date(2026, 6 + k, 1); mens.push([isoJour(d), 200000 - k * 700, k ? 450 : 0]); }
    Moi.__ix.prets({ mensuel: mens });
    const ser = (a, r) => Array.from({ length: 25 }, (_, k) => a * Math.pow(1 + r / 12, k) + 100 * k);
    const P = { n: 24, h: 2028, v: 3000, cp: 100, c: 100, plus: 0, fin: "2028-12-31", regle: false, sc: [{ s: ser(3000, .02) }, { s: ser(3000, .05) }, { s: ser(3000, .08) }] }; P.sc[1].fin = P.sc[1].s[24];
    const S = { dates: Array.from({ length: 12 }, (_, i) => isoJour(new Date(2026, i, 28))), s: { x: { nom: "Support test", val: Array.from({ length: 12 }, (_, i) => 1000 + i * 120), verse: Array.from({ length: 12 }, (_, i) => 1000 + i * 100) } } };
    z.innerHTML = '<div id="t-risque">' + svgBaisses(rows, B) + '</div><div class="chart-box pret-an" id="g-pret"></div><div id="t-proj">' + svgProjection(P) + '</div><div id="t-av">' + courbeAV(S, "x") + "</div>";
    dessinerPret(); scrollTo(0, 0);
    return ["#t-risque", "#g-pret", "#t-proj", "#t-av"].map(s => !!document.querySelector(s + " svg[data-ix]"));
  });
  const lire = p => p.evaluate(() => { const t = document.getElementById("m-ix-tip"); return { tip: t && !t.hidden ? t.innerText.replace(/\s+/g, " ") : "", lignes: [...document.querySelectorAll("svg[data-ix] .ix-g")].filter(g => g.getAttribute("visibility") === "visible").length }; });
  const NOMS = { "#t-risque": [/sous le plus haut|au plus haut/, "Risque"], "#g-pret": [/capital remboursé/, "Prêt"], "#t-proj": [/central/, "Projection"], "#t-av": [/valeur.*versé/, "Support d'assurance-vie"] };
  for (const [opt, tag] of [[{ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, "téléphone"], [{ viewport: { width: 1440, height: 900 } }, "ordinateur"]]) {
    const { p, ctx, err } = await ouvrir(b, opt);
    const pose = await poser(p); if (process.env.DBG) console.log(await p.evaluate(() => ["#t-risque", "#g-pret", "#t-proj", "#t-av"].map(q => { const e = document.querySelector(q + " svg[data-ix]"), r = e.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width * .6, r.top + r.height * .5); return q + " " + Math.round(r.top) + "/" + Math.round(r.height) + " " + (h && (h.closest("svg") ? h.closest("svg").parentNode.id : h.tagName + "." + h.className)); }))); ok(pose.every(Boolean), tag + " : les 4 graphiques sont interactifs (data-ix)", pose);
    for (const sel of Object.keys(NOMS)) {
      const s = await p.$(sel + " svg[data-ix]"); if (!s) continue; await s.scrollIntoViewIfNeeded(); const r = await s.boundingBox();
      if (opt.isMobile) await p.touchscreen.tap(r.x + r.width * .6, r.y + r.height * .5); else await p.mouse.move(r.x + r.width * .6, r.y + r.height * .5);
      await p.waitForTimeout(150); const e = await lire(p);
      ok(e.lignes === 1 && NOMS[sel][0].test(e.tip), tag + " : " + NOMS[sel][1] + " : " + (opt.isMobile ? "un toucher" : "le survol") + " montre la ligne et la bulle (« " + e.tip.slice(0, 70) + " »)", e);
      if (sel === "#t-proj") await p.screenshot({ path: CAP + "/ix-proj-" + tag + ".png" });
      if (opt.isMobile) { const avant = e.tip; await p.touchscreen.tap(r.x + r.width * .2, r.y + r.height * .5); await p.waitForTimeout(150); const e2 = await lire(p); ok(e2.tip && e2.tip !== avant, tag + " : " + NOMS[sel][1] + " : un autre toucher change de point", e2.tip.slice(0, 60)); }
    }
    if (opt.isMobile) { await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(100); await p.touchscreen.tap(380, 6); await p.waitForTimeout(150); const e = await lire(p); ok(!e.tip && !e.lignes, tag + " : toucher ailleurs referme la bulle", e); }
    else { await p.mouse.move(5, 5); await p.waitForTimeout(150); const e = await lire(p); ok(!e.tip && !e.lignes, tag + " : la souris qui sort referme la bulle", e); }
    // mode discret : le prêt sans montant
    await p.evaluate(() => { ETAT.discret = "oui"; Moi.__ix.dessinerPret(); }); const s = await p.$("#g-pret svg[data-ix]"); await s.scrollIntoViewIfNeeded(); const r = await s.boundingBox();
    if (opt.isMobile) await p.touchscreen.tap(r.x + r.width * .5, r.y + r.height * .5); else await p.mouse.move(r.x + r.width * .5, r.y + r.height * .5); await p.waitForTimeout(150);
    const d = await lire(p); ok(/masqués/.test(d.tip) && !/€/.test(d.tip), tag + " : mode discret : la bulle du prêt ne montre aucun montant", d.tip);
    // relecture : AV en mode discret, redessin pendant la bulle, bulle au bord à 360 px, Moi redessiné
    const av = await p.evaluate(() => { const { courbeAV, isoJour } = Moi.__ix, S = { dates: Array.from({ length: 12 }, (_, i) => isoJour(new Date(2026, i, 28))), s: { x: { nom: "T", val: Array.from({ length: 12 }, (_, i) => 1000 + i * 120), verse: Array.from({ length: 12 }, (_, i) => 1000 + i * 100) } } };
      document.getElementById("t-av").innerHTML = courbeAV(S, "x"); return true; });
    const sa = await p.$("#t-av svg[data-ix]"); await sa.scrollIntoViewIfNeeded(); const ra = await sa.boundingBox();
    if (opt.isMobile) await p.touchscreen.tap(ra.x + ra.width * .98, ra.y + ra.height * .5); else await p.mouse.move(ra.x + ra.width * .98, ra.y + ra.height * .5); await p.waitForTimeout(150);
    const da = await lire(p); ok(/masqués/.test(da.tip) && !/€/.test(da.tip), tag + " : mode discret : la bulle d'un support d'assurance-vie ne montre aucun montant", da.tip);
    const bord = await p.evaluate(() => { const r = document.getElementById("m-ix-tip").getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; }); ok(bord, tag + " : au bord droit du graphique, la bulle reste dans l'écran");
    await p.evaluate(() => { Moi.__ix.dessinerPret(); document.getElementById("t-risque").innerHTML = ""; Moi.rendre(); }); await p.waitForTimeout(200);
    if (!opt.isMobile) await p.mouse.move(30, 300);
    ok(!(await lire(p)).tip, tag + " : Moi redessiné : plus de bulle oubliée (et aucune erreur avec un graphique retiré)");
    await p.evaluate(() => { ETAT.discret = "non"; });
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), tag + " : pas de débordement");
    ok(!err.length, tag + " : 0 erreur JS", err); await ctx.close();
  }
  await b.close(); console.log("== tgraphes-ix", ko.length ? "NON=" + ko.length : "tout OUI"); process.exit(ko.length ? 1 : 0);
})();
