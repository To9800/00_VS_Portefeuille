/* Test v24.14 · alerte « serveur en retard » : l'admin la voit si le serveur (VS_VERSION) est plus ancien que celui attendu par l'appli (version.js › serveur) ; jamais un joueur. Fausses données. */
const { chromium } = require("playwright");
const PORT = process.env.PORT || 8771;
let VERS = +(require("fs").readFileSync(require("path").join(__dirname, "..", "version.js"), "utf8").match(/serveur: (\d+)/)[1]);   // la version attendue par l'appli (version.js), plus en dur
const versus = sess => ({ ok: true, version: VERS, genere: "2026-11-24T10:00:00", majTexte: "", enveloppes: ["PEA"], personnes: [{ nom: "Théo", rows: [] }, { nom: "Devlin", rows: [] }],
  marche: { indices: [], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, heure: 19, personnes: ["Théo", "Devlin"] }, lignes: {}, premierMillion: null,
  session: sess, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
(async () => {
  const b = await chromium.launch(), ko = [], ok = (c, t) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t); };
  for (const [role, vers, attendu, nom] of [["admin", VERS, false, "admin, serveur à jour"], ["admin", 190, true, "admin, serveur en retard"], ["joueur", 190, false, "joueur, serveur en retard (rien à voir)"]]) {
    VERS = vers;
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" }), p = await ctx.newPage(), err = [];
    p.on("pageerror", e => err.push(e.message));
    await p.route("https://script.google.com/**", r => r.fulfill({ contentType: "application/json", body: JSON.stringify(versus({ role: role })) }));
    await p.addInitScript(() => { localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1"); });
    await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForTimeout(3000);
    const r = await p.evaluate(() => { const x = document.querySelector("#srv-band"); return { vu: !!x && !x.hidden && x.offsetParent !== null, t: x ? x.innerText : "", deb: x ? x.getBoundingClientRect().right > innerWidth + 1 : false }; });
    ok(r.vu === attendu, nom + " : bandeau " + (attendu ? "visible" : "caché") + (r.t ? " « " + r.t + " »" : ""));
    if (attendu) { ok(/V190/.test(r.t) && new RegExp("V" + VERS).test(r.t), "le texte donne les deux versions"); ok(!r.deb, "le bandeau ne déborde pas"); await p.evaluate(() => document.querySelectorAll(".tuto, .voile, .revel, .bulle-portrait, [role=dialog]").forEach(x => x.remove())); await p.screenshot({ path: "/tmp/claude-0/s/402738215886/scratchpad/srv-alerte.png" }); }
    ok(!err.length, "0 erreur JS (" + nom + ") " + err.slice(0, 2).join(" | "));
    await ctx.close();
  }
  await b.close(); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI");
})();
