/* Test v24.17 · 🌊 mode fluide auto + relevé des saccades (js/mouchard.js, partie 5). Fausses données.
   1. un appareil qui suit : rien n'est marqué, la classe « calme » n'apparaît jamais ;
   2. un appareil qui saccade (80 ms de retard à chaque défilement) : marqué « lent », puis « calme » pendant le défilement et retirée après, un souci « lent » part au mouchard avec le détail ;
   3. un jeu ouvert (.gp-plein) : la classe « calme » ne se pose pas. */
const { chromium } = require("playwright");
const PORT = process.env.PORT || 8771;
const versus = sess => ({ ok: true, version: 195, genere: "2026-11-24T10:00:00", majTexte: "", enveloppes: ["PEA"], personnes: [{ nom: "Théo", rows: [] }, { nom: "Devlin", rows: [] }],
  marche: { indices: [], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, heure: 19, personnes: ["Théo", "Devlin"] }, lignes: {}, premierMillion: null,
  session: sess, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
(async () => {
  const b = await chromium.launch(), ko = [], ok = (c, t) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t); };
  async function ouvrir(lent) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" }), p = await ctx.newPage(), envois = [], err = [];
    p.on("pageerror", e => err.push(e.message));
    await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"); if (c.action === "bug") envois.push(c); r.fulfill({ contentType: "application/json", body: JSON.stringify(versus({ role: "perso", nom: "Théo" })) }); });
    await p.addInitScript(() => { localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1"); window.__MOUCHARD_TEST = true; });
    await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForTimeout(2500);
    await p.evaluate(lent => { document.querySelectorAll(".tuto, .bulle-portrait, .voile").forEach(x => x.remove()); allerA("trophees"); window.scrollTo(0, 0);
      if (lent) document.addEventListener("scroll", () => { const t = performance.now(); while (performance.now() - t < 80); }, { passive: true }); }, lent);
    await p.waitForTimeout(800);
    return { p, ctx, envois, err };
  }
  const geste = p => p.evaluate(async () => { const t0 = performance.now(); let y = 0, vu = false; const H = document.documentElement.scrollHeight - innerHeight;
    while (performance.now() - t0 < 1800) { y = (y + 22) % Math.max(60, H); window.scrollTo(0, y); await new Promise(r => requestAnimationFrame(r)); if (document.documentElement.classList.contains("calme")) vu = true; }
    return vu; });
  // 1. appareil qui suit
  { const { p, ctx, err } = await ouvrir(false); let vu = false;
    for (let i = 0; i < 5; i++) { if (await geste(p)) vu = true; await p.waitForTimeout(600); }
    const r = await p.evaluate(() => ({ cle: localStorage.getItem("versus.fluide"), calme: document.documentElement.classList.contains("calme") }));
    ok(!r.cle && !vu && !r.calme, "appareil qui suit : pas marqué, jamais de classe « calme » " + JSON.stringify(r));
    ok(!err.length, "0 erreur JS (appareil qui suit)"); await ctx.close(); }
  // 2. appareil qui saccade
  { const { p, ctx, envois, err } = await ouvrir(true); let vu = false;
    for (let i = 0; i < 6; i++) { if (await geste(p)) vu = true; await p.waitForTimeout(600); }
    const r = await p.evaluate(() => { Mouchard.envoyer(); return { cle: localStorage.getItem("versus.fluide"), calme: document.documentElement.classList.contains("calme"), actif: Mouchard.fluideActif(), ver: document.querySelector("#version-app") ? document.querySelector("#version-app").innerText : "" }; });
    await p.waitForTimeout(700);
    ok(!!r.cle && r.actif, "appareil qui saccade : marqué « lent » pour 7 jours");
    ok(vu, "la classe « calme » se pose pendant le défilement");
    ok(!(await p.evaluate(() => document.documentElement.classList.contains("calme"))), "la classe « calme » est retirée après le défilement");
    const lents = envois.flatMap(e => e.items || []).filter(i => i.type === "lent");
    ok(lents.length >= 1 && /défilement/.test(lents[0].ecran) && /images\/s/.test(lents[0].detail) && /animations/.test(lents[0].detail), "un souci « lent » part au mouchard avec le détail " + JSON.stringify(lents[0] || null));
    ok(!envois.some(e => /\d{3,}\s?€/.test(JSON.stringify(e))), "aucun montant dans l'envoi");
    await p.evaluate(() => { document.querySelectorAll("#version-app").forEach(x => x.id = "x"); majVersion && majVersion(); });
    // 3. un jeu ouvert : jamais calmé
    await p.evaluate(() => { const d = document.createElement("div"); d.className = "gp-plein"; d.style.cssText = "position:fixed;left:0;top:0;width:1px;height:1px"; document.body.appendChild(d); });
    const vuJeu = await geste(p);
    ok(!vuJeu, "jeu ouvert : la classe « calme » ne se pose pas");
    ok(!err.length, "0 erreur JS (appareil qui saccade) " + err.slice(0, 2).join(" | ")); await ctx.close(); }
  await b.close(); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI");
})();
