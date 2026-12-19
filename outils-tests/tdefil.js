/* Test v24.17 · fluidité du défilement : images perdues et images longues pendant qu'on fait défiler (processeur ×4), par écran. Fausses données.
   Usage : node outils-tests/tdefil.js [css-à-injecter]  (le CSS sert à comparer : par ex. "*{backdrop-filter:none!important}"). */
const { chromium } = require("playwright");
const PORT = process.env.PORT || 8771, CSS = process.argv[2] || "";
const versus = sess => ({ ok: true, version: 195, genere: "2026-11-24T10:00:00", majTexte: "", enveloppes: ["PEA"], personnes: [{ nom: "Théo", rows: [] }, { nom: "Devlin", rows: [] }],
  marche: { indices: [], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, heure: 19, personnes: ["Théo", "Devlin"] }, lignes: {}, premierMillion: null,
  session: sess, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
(async () => {
  const b = await chromium.launch(), sortie = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, serviceWorkers: "block" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message));
  await p.route("https://script.google.com/**", r => r.fulfill({ contentType: "application/json", body: JSON.stringify(versus({ role: "perso", nom: "Théo" })) }));
  await p.addInitScript(() => { localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1"); });
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForTimeout(2500);
  if (CSS) await p.addStyleTag({ content: CSS });
  const cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 }); await cdp.send("Performance.enable");
  for (const v of ["classement", "mois", "trophees", "moi", "fiche"]) {
    await p.evaluate(v => { document.querySelectorAll(".tuto, .bulle-portrait, .voile").forEach(x => x.remove()); try { allerA(v); } catch (e) { } window.scrollTo(0, 0); }, v);
    await p.waitForTimeout(1200);
    const m0 = await cdp.send("Performance.getMetrics"); const r = await p.evaluate(async () => {
      const H = document.documentElement.scrollHeight - innerHeight, d = []; let last = performance.now(), stop = false;
      const tick = t => { d.push(t - last); last = t; if (!stop) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
      const t0 = performance.now(); let y = 0, dir = 1;
      while (performance.now() - t0 < 2500) { y += dir * 22; if (y > H) { y = H; dir = -1; } if (y < 0) { y = 0; dir = 1; } window.scrollTo(0, y); await new Promise(r => requestAnimationFrame(r)); }
      stop = true; d.sort((a, b) => a - b); const q = f => Math.round(d[Math.min(d.length - 1, Math.floor(d.length * f))]);
      return { H: Math.round(H), n: d.length, med: q(0.5), p95: q(0.95), max: q(0.999), lentes: d.filter(x => x > 33).length };
    });
    const m1 = await cdp.send("Performance.getMetrics"), g = (m, k) => m.metrics.find(x => x.name === k).value, dd = k => Math.round((g(m1, k) - g(m0, k)) * 1000);
    r.ms = { script: dd("ScriptDuration"), style: dd("RecalcStyleDuration"), layout: dd("LayoutDuration"), tache: dd("TaskDuration") };
    sortie.push(v + " : " + JSON.stringify(r)); console.log(v + " : " + JSON.stringify(r));
  }
  console.log(err.length ? "ERREURS " + err.slice(0, 2).join(" | ") : "0 erreur JS"); await b.close();
})();
