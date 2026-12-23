/* Test v24.29 (Théo, 23/12/2026 : « le défilement des fois saccade ») · un vrai geste du doigt (événements tactiles du navigateur, pas scrollTo), fausses données.
   Vérifie ce qui faisait saccader : têtes qui se remettent à bouger en entrant à l'écran, bulle de la courbe redessinée, décor de la piste réveillé par un geste
   de défilement, voitures et décor qui repartent entre deux coups de pouce, bouton « Pause » qui pousse la page. Affiche aussi les images/s (processeur ÷4), pour information.
   Usage : python3 -m http.server 8771 &  puis  node outils-tests/tdefil-doigt.js   (PORT=…) */
const { chromium } = require("playwright"); const PORT = process.env.PORT || 8771, ko = [];
const ok = (c, t, d) => { console.log((c ? "OUI " : "NON ") + t + (c ? "" : "  →  " + JSON.stringify(d))); if (!c) ko.push(t); };
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"], L = (k, i) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, 1000, 0, 0, null, null, null, null], [50, 1000, 0, .004 + i / 1000, 0].concat(Array(20).fill(0))];
const donnees = { ok: true, version: 9999, genere: "2026-12-23T10:00:00", majTexte: "", enveloppes: ["PEA"], personnes: NOMS.map((nom, i) => ({ nom, rows: [202606, 202607, 202608, 202609, 202610, 202611].map(k => L(k, i)) })),
  marche: { indices: ["S&P 500"], mois: [[202610, .01], [202611, .005]], resume: [], dateComparaison: null, tauxSansRisque: .03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session: { role: "perso", nom: "Théo" }, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, serviceWorkers: "block" }), p = await ctx.newPage(), err = []; p.on("pageerror", e => err.push(e.message));
  await p.route("https://script.google.com/**", r => { const a = JSON.parse(r.request().postData() || "{}").action || "";
    r.fulfill({ contentType: "application/json", body: JSON.stringify(/^avent/.test(a) ? { ok: false } : a === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : ["tickets", "mj", "semaine"].includes(a) ? { ok: true, ouvert: false } : donnees) }); });
  await p.addInitScript(() => { const D0 = Date, e = D0.parse("2026-12-23T09:00:00Z") - D0.now(); window.Date = class extends D0 { constructor(...a) { a.length ? super(...a) : super(D0.now() + e); } static now() { return D0.now() + e; } };   // la date avance (l'éveil du décor en dépend)
    for (const [k, v] of Object.entries({ cle: "x", q3dAffichette: "1", tuto1: "1", bullePortrait: "1", chauffe1: "1", saison1: "1", ecurieTeaser: "1", aventVies: "1", exclVus: "[]", podMode: "bourse" })) localStorage.setItem("versus." + k, v); });
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(2000);
  await p.addStyleTag({ content: ".tuto, .revel, .bulle-portrait, .ba, .nvs, .av-ov, .ecu-rev { display: none !important; }" });
  const cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const T = (type, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x: 195, y }] });
  const geste = async (y0, y1, ms, garder) => { await T("touchStart", y0); const t0 = Date.now(); let q; while ((q = (Date.now() - t0) / ms) < 1) { await T("touchMove", y0 + (y1 - y0) * q); await new Promise(r => setTimeout(r, 14)); } await T("touchMove", y1); if (!garder) await T("touchEnd"); };
  const aller = async v => { await p.evaluate(v => { if (v !== "classement") { jxChoisir("bourse"); ETAT.podium = v; allerA("trophees"); rendreTrophees(); } else allerA(v); scrollTo(0, 0); }, v); };
  const mesure = () => p.evaluate(() => { window.__m = { d: [], l: 0, s: -1e9, tetes: 0, max: 0, y: scrollY }; const m = window.__m; if (!window.__ec) { window.__ec = true; addEventListener("scroll", () => { if (window.__m) window.__m.s = performance.now(); }, { passive: true }); }
    const t = n => { if (window.__m !== m) return; if (m.l && n - m.s < 200) m.d.push(n - m.l); m.l = n; requestAnimationFrame(t); }; requestAnimationFrame(t);
    const iv = setInterval(() => { if (window.__m !== m) { clearInterval(iv); return; } if (BATTERIE.defile()) m.max = Math.max(m.max, document.getAnimations().filter(a => a.playState === "running" && a.effect.target.closest(".tete")).length); }, 60); });
  const bilan = nom => p.evaluate(() => { const m = window.__m; window.__m = null; const s = m.d.reduce((a, x) => a + x, 0); return { ips: Math.round(1000 * m.d.length / s), lentes: Math.round(100 * m.d.filter(x => x > 34).length / m.d.length), max: m.max, dy: Math.round(scrollY - m.y) }; }).then(r => { console.log("    " + nom + " : " + r.ips + " images/s, " + r.lentes + " % d'images lentes (page défilée de " + r.dy + " px)"); return r; });

  await aller("classement"); await p.waitForTimeout(1200); await mesure(); for (let k = 0; k < 4; k++) await geste(700, 180, 400); const c = await bilan("Classement");
  ok(c.dy > 600, "Classement : la page défile vraiment sous le doigt", c); ok(c.max === 0, "Classement : aucune tête ne se remet à bouger pendant le défilement", c);
  await p.waitForTimeout(1400); ok(await p.evaluate(() => !BATTERIE.defile() && ![...document.querySelectorAll(".tete.hors-ecran")].some(t => { const r = t.getBoundingClientRect(); return r.width && r.top > 80 && r.bottom < innerHeight - 80; })), "geste fini : les têtes visibles rebougent");

  // la courbe : un geste qui défile ne dessine pas la bulle ; un doigt posé la montre
  const y = await p.evaluate(() => { const h = [...document.querySelectorAll("#v-classement .hit")].find(x => x.getBoundingClientRect().width); if (!h) return null; h.closest("svg").scrollIntoView({ block: "center" }); const r = h.getBoundingClientRect(), t = h.closest(".chart-box").querySelector(".tip"); window.__t = 0; new MutationObserver(() => window.__t++).observe(t, { childList: true }); return r.top + r.height / 2; });
  ok(y !== null, "une courbe est sur la page", y); await p.waitForTimeout(1300);
  await geste(y, y - 250, 250); await p.waitForTimeout(250); const n = await p.evaluate(() => window.__t); ok(n <= 1, "défiler en partant de la courbe : sa bulle n'est pas redessinée en boucle", n);
  const y2 = await p.evaluate(() => { const h = [...document.querySelectorAll("#v-classement .hit")].find(x => x.getBoundingClientRect().width); h.closest("svg").scrollIntoView({ block: "center" }); const r = h.getBoundingClientRect(); return r.top + r.height / 2; }); await p.waitForTimeout(300);
  await T("touchStart", y2); await p.waitForTimeout(500); ok(await p.evaluate(() => [...document.querySelectorAll("#v-classement .tip")].some(t => !t.hidden && t.textContent.length > 3)), "doigt posé sur la courbe : la bulle s'affiche"); await T("touchEnd"); await p.waitForTimeout(1200);

  // la course
  await aller("gp"); const h0 = []; for (let k = 0; k < 25; k++) { h0.push(await p.evaluate(() => (document.querySelector(".gp-h") || {}).offsetHeight || 0)); await p.waitForTimeout(100); }
  ok(new Set(h0.slice(5)).size === 1, "course : la page ne saute pas quand les voitures partent ou arrivent", [...new Set(h0)]);
  await p.waitForTimeout(9000); const yp = await p.evaluate(() => { const r = document.getElementById("gp-piste").getBoundingClientRect(); return r.top + r.height / 2; });
  const actif = () => p.evaluate(() => { const s = document.querySelector("svg.p2-svg"); return !!s && !s.animationsPaused(); });
  ok(!(await actif()), "le décor de la piste dort après 5 s"); await mesure(); await geste(yp, yp - 300, 350); await p.waitForTimeout(400); const a1 = await actif(); await geste(600, 450, 250); await p.waitForTimeout(1500); await bilan("Course");
  ok(!a1 && !(await actif()), "défiler en partant de la piste ne réveille pas son décor", a1);
  await p.evaluate(() => { scrollTo(0, 0); }); await p.waitForTimeout(1500); await T("touchStart", yp); await p.waitForTimeout(60); await T("touchEnd"); await p.waitForTimeout(500); ok(await actif(), "un simple toucher sur la piste la réveille toujours");
  await aller("ecurie"); await p.waitForTimeout(2500); await mesure(); for (let k = 0; k < 3; k++) await geste(700, 200, 400); await bilan("Écurie");
  ok(!err.length, "0 erreur JS", err); await b.close(); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
