/* Test v21.34 · courbes interactives (Théo, 01/12) : Moi › Aujourd'hui › Marchés : au doigt (téléphone) et au survol (ordinateur), la date et la valeur
   de chaque courbe ; à la souris (version ordinateur) : molette = zoom, glisser = se déplacer, double-clic et « ↺ Toute la période » = retour.
   Fausses données (reprises de tcourbe-pf.js). Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/tcourbe-interactive.js  (PORT=…, CAPTURES=…) */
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
  // 1. téléphone : un toucher sur la courbe montre la date et les valeurs
  { const { p, ctx, err } = await ouvrir(b, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const s = await p.$("#m-mk-panneau svg[data-cmk]"); ok(!!s, "téléphone : la courbe des Marchés est interactive");
    if (s) { const r = await s.boundingBox(); await p.touchscreen.tap(r.x + r.width * .6, r.y + r.height * .4); await p.waitForTimeout(200); const e = await etat(p);
      ok(e.tip && /%/.test(e.tip) && e.x === "visible" && e.pts > 0, "téléphone : un toucher sur la courbe montre la date et le % de chaque courbe", e); await p.screenshot({ path: CAP + "/courbe-tel.png" });
      const tm = await p.evaluate(() => getComputedStyle(document.querySelector("#m-mk-panneau svg[data-cmk]")).touchAction); ok(tm === "pan-y", "téléphone : la page défile toujours au doigt (glisser vertical)", tm);
      await p.touchscreen.tap(20, 300); await p.waitForTimeout(200); const e2 = await etat(p); ok(!e2.tip && e2.x === "hidden", "téléphone : toucher ailleurs referme la bulle", e2); }
    ok(!err.length, "téléphone : 0 erreur JS", err); await ctx.close(); }
  // 2. ordinateur : survol, molette, glisser, double-clic
  { const { p, ctx, err } = await ouvrir(b, { viewport: { width: 1440, height: 900 } });
    const s = await p.$("#m-mk-panneau svg[data-cmk]"); ok(!!s, "ordinateur : la courbe des Marchés est interactive");
    if (s) { const r = await s.boundingBox(), cx = r.x + r.width * .7, cy = r.y + r.height * .4;
      await p.mouse.move(cx, cy); await p.waitForTimeout(150); let e = await etat(p); ok(e.tip && e.x === "visible", "ordinateur : au survol, la date et les valeurs s'affichent", e);
      const e0 = e; await p.mouse.wheel(0, -300); await p.waitForTimeout(300); e = await etat(p); ok(e.zoom && (e.debut !== e0.debut || e.fin !== e0.fin), "ordinateur : la molette zoome (dates des bords changées, « ↺ Toute la période » visible)", { avant: [e0.debut, e0.fin], apres: [e.debut, e.fin] });
      await p.screenshot({ path: CAP + "/courbe-ordi-zoom.png" });
      const zb = await p.evaluate(() => (document.querySelector("#m-mk-panneau .m-mk-zb") || {}).textContent || ""); ok(/base 100 au \d\d\/\d\d/.test(zb), "ordinateur : au zoom, la nouvelle base est écrite (les % se lisent depuis le début de la fenêtre)", zb);
      const z1 = e; const s2 = await p.$("#m-mk-panneau svg[data-cmk]"), r2 = await s2.boundingBox(); await p.mouse.move(r2.x + r2.width * .5, r2.y + r2.height * .5); await p.mouse.down(); await p.mouse.move(r2.x + r2.width * .8, r2.y + r2.height * .5, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(300);
      e = await etat(p); ok(e.zoom && (e.debut !== z1.debut), "ordinateur : glisser déplace la fenêtre dans le temps", { avant: [z1.debut, z1.fin], apres: [e.debut, e.fin] });
      const s3 = await p.$("#m-mk-panneau svg[data-cmk]"), r3 = await s3.boundingBox(); await p.mouse.dblclick(r3.x + r3.width * .5, r3.y + r3.height * .5); await p.waitForTimeout(300); e = await etat(p);
      ok(!e.zoom && e.debut === e0.debut && e.fin === e0.fin, "ordinateur : double-clic = retour à toute la période", e);
      await p.mouse.move(r3.x + r3.width * .5, r3.y + r3.height * .5); await p.mouse.wheel(0, -300); await p.waitForTimeout(300); await p.click("#m-mk-panneau .m-mk-dz"); await p.waitForTimeout(300); e = await etat(p);
      ok(!e.zoom && e.debut === e0.debut, "ordinateur : le bouton « ↺ Toute la période » ramène tout", e);
      const y0 = await p.evaluate(() => scrollY), bas = await p.evaluate(() => scrollY >= document.documentElement.scrollHeight - innerHeight - 4); await p.mouse.move(600, 300); await p.mouse.wheel(0, bas || y0 > 0 ? -300 : 300); await p.waitForTimeout(300); const y1 = await p.evaluate(() => scrollY); ok(y1 !== y0, "ordinateur : hors de la courbe, la molette fait toujours défiler la page", { y0, y1 }); }
    // les courbes du jeu (Classement) : même zoom à la souris
    await p.evaluate(() => { allerA("classement"); }); await p.waitForTimeout(1200);
    const cb = await p.evaluate(() => { const s = document.querySelector(".chart.zoomable"); if (!s) return null; s.scrollIntoView({ block: "center" }); return s.closest(".chart-box").id; });
    if (cb) { const bx = await p.$("#" + cb + " svg"), r = await bx.boundingBox(), lab = () => p.evaluate(id => [...document.querySelectorAll("#" + id + " svg > text")].filter(t => t.getAttribute("y") > 100).map(t => t.textContent).join(" "), cb);
      const l0 = await lab(); await p.mouse.move(r.x + r.width * .6, r.y + r.height * .5); await p.mouse.wheel(0, -400); await p.waitForTimeout(300); const l1 = await lab(), dz = await p.$("#" + cb + " .g-dz");
      ok(!!dz && l1 !== l0, "jeu : la molette zoome sur une courbe du Classement (« ↺ Tout » visible)", { l0, l1 }); await p.screenshot({ path: CAP + "/courbe-jeu-zoom.png" });
      await p.mouse.down(); await p.mouse.move(r.x + r.width * .85, r.y + r.height * .5, { steps: 10 }); await p.mouse.up(); await p.waitForTimeout(200); const l2 = await lab(); ok(l2 !== l1, "jeu : glisser déplace la période", { l1, l2 });
      await p.mouse.dblclick(r.x + r.width * .5, r.y + r.height * .5); await p.waitForTimeout(300); ok((await lab()) === l0 && !(await p.$("#" + cb + " .g-dz")), "jeu : double-clic = toute la période"); }
    else ok(false, "jeu : une courbe du Classement est zoomable à la souris");
    ok(!err.length, "ordinateur : 0 erreur JS", err); await ctx.close(); }
  await b.close();
  console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
