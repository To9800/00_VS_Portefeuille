/* Test v24.17 · fuites en changeant d'onglet du Podium : après N tours, le nombre d'éléments, d'animations, de toiles, de minuteurs et d'images demandées ne doit pas grossir. Fausses données. */
const { chromium } = require("playwright");
const PORT = process.env.PORT || 8771, TOURS = Number(process.argv[2]) || 12;
const versus = sess => ({ ok: true, version: 195, genere: "2026-11-24T10:00:00", majTexte: "", enveloppes: ["PEA"], personnes: [{ nom: "Théo", rows: [] }, { nom: "Devlin", rows: [] }],
  marche: { indices: [], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, heure: 19, personnes: ["Théo", "Devlin"] }, lignes: {}, premierMillion: null,
  session: sess, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
(async () => {
  const b = await chromium.launch(), ko = [], ok = (c, t) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message));
  await p.route("https://script.google.com/**", r => r.fulfill({ contentType: "application/json", body: JSON.stringify(versus({ role: "perso", nom: "Théo" })) }));
  await p.addInitScript(() => { localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1");
    window.__raf = 0; window.__rafOn = new Set(); const R = window.requestAnimationFrame, C = window.cancelAnimationFrame;
    window.requestAnimationFrame = f => { const id = R(t => { window.__rafOn.delete(id); f(t); }); window.__rafOn.add(id); return id; }; window.cancelAnimationFrame = id => { window.__rafOn.delete(id); C(id); };
    window.__iv = new Set(); const SI = window.setInterval, CI = window.clearInterval; window.setInterval = (f, m, ...a) => { const id = SI(f, m, ...a); window.__iv.add(id); return id; }; window.clearInterval = id => { window.__iv.delete(id); CI(id); };
    window.__ev = 0; const AE = EventTarget.prototype.addEventListener; EventTarget.prototype.addEventListener = function (t, f, o) { if (this === document || this === window || this === document.body || this === document.documentElement) window.__ev++; return AE.call(this, t, f, o); }; });
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForTimeout(2500);
  await p.evaluate(() => { document.querySelectorAll(".tuto, .bulle-portrait, .voile").forEach(x => x.remove()); allerA("trophees"); });
  await p.waitForTimeout(1500);
  const onglets = await p.evaluate(() => [...document.querySelectorAll("#v-trophees [data-pod]")].map(x => x.dataset.pod));
  console.log("onglets : " + onglets.join(", "));
  const mesure = () => p.evaluate(() => ({ noeuds: document.querySelectorAll("*").length, anim: document.getAnimations().length, toiles: document.querySelectorAll("canvas").length, raf: window.__rafOn.size, interv: window.__iv.size, ecouteurs: window.__ev, tas: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e5) / 10 : null }));
  const tour = async () => { for (const o of onglets) { await p.evaluate(o => { const x = document.querySelector('#v-trophees [data-pod="' + o + '"]'); if (x) x.click(); }, o); await p.waitForTimeout(350); } };
  await tour(); await tour(); const a = await mesure(); console.log("après 2 tours  : " + JSON.stringify(a));
  for (let i = 0; i < TOURS; i++) await tour();
  const z = await mesure(); console.log("après " + (TOURS + 2) + " tours : " + JSON.stringify(z));
  ok(z.noeuds - a.noeuds < 50, "éléments de la page : pas de croissance (" + a.noeuds + " → " + z.noeuds + ")");
  ok(z.anim - a.anim < 5, "animations : pas de croissance (" + a.anim + " → " + z.anim + ")");
  ok(z.toiles - a.toiles < 2, "toiles : pas de croissance (" + a.toiles + " → " + z.toiles + ")");
  ok(z.raf - a.raf < 3, "boucles d'images en attente : pas de croissance (" + a.raf + " → " + z.raf + ")");
  ok(z.interv - a.interv < 3, "minuteurs : pas de croissance (" + a.interv + " → " + z.interv + ")");
  ok(z.ecouteurs - a.ecouteurs < 200 * TOURS / 4, "écouteurs ajoutés sur la page (document/window) : " + (z.ecouteurs - a.ecouteurs) + " sur " + TOURS + " tours");
  ok(!err.length, "0 erreur JS " + err.slice(0, 2).join(" | "));
  await b.close(); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI");
})();
