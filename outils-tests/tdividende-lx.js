/* v24.23 (Théo, 22/12/2026) · dividende réinvesti par Linxea, repéré par le « point Linxea » : proposé, pré-rempli, jamais écrit sans validation.
   Faux chiffres, serveurs Google interceptés. PORT=8771 node outils-tests/tdividende-lx.js */
const { chromium } = require("playwright"), path = require("path"), PORT = process.env.PORT || 8771, CAP = process.env.CAPTURES || "/tmp";
let nko = 0; const ok = (c, t, x) => { if (!c) nko++; console.log((c ? "OUI " : "NON ") + t + (c || x === undefined ? "" : " → " + JSON.stringify(x))); };
const ENV = "Assurance-vie", L = (code, nom, valeur) => ({ code, nom, valeur, cours: 400, qte: valeur / 400, pru: 360, pv: valeur * .1, pvPct: .11, pct: 0, jour: 0, poids: .5 });
const versus = { ok: true, genere: "2026-12-22T10:00:00", majTexte: "", enveloppes: ["Portefeuille"], personnes: [{ nom: "Testeur", rows: [] }], marche: { indices: [], mois: [], resume: [], dateComparaison: null, tauxSansRisque: .03, libelleDepuis: "" }, marchesMoi: null,
  objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: false, personnes: [] }, lignes: {}, premierMillion: null, session: { role: "perso", nom: "Testeur" }, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {} };
const T = (nom, t, q, f) => ({ nom, tresorerie: t, quantite: q, flux: f });
// coutLx = prix de revient chez Linxea (Moi : 3 600 pour WLD, 1 800 pour MSE)
const moi = (coutLx, coutNote) => ({ ok: true, version: 15, genere: "2026-12-22T10:00:00", majTexte: "", versusLie: true, anomalies: "", rappel: "", marches: "", synthese: { valeur: 6000, apports: 5400, gain: 600, epargne: 0, jour: 0, jourPct: 0, latente: 600, latentePct: .1 },
  indices: [], enveloppes: [{ nom: ENV, type: "env", valeur: 6000, gain: 600, gainPct: .1, twr: .1 }, { nom: "Portefeuille", type: "total", valeur: 6000 }], fiscalite: [], epargne: [], supports: [], histoAV: null, immo: [], versus: null, frais: [], moisParMois: [],
  groupes: [{ env: ENV, total: { valeur: 6000, jour: 0, pct: 0, pv: 600, pvPct: .11 }, lignes: [L("WLD", "Amundi MSCI World II", 4000), L("MSE", "Euro Stoxx 50", 2000)] }], perfLignes: {}, historique: null, cibles: null, objectif: null,
  pointLinxea: { enveloppe: ENV, parDefaut: true }, pointAV: { env: ENV, date: "2026-12-21", total: 6040, moiTotal: 6000, fonds: { WLD: { linxea: 4040, moi: 4000, pv: 4040 - coutLx, cout: coutNote || 3600 }, MSE: { linxea: 2000, moi: 2000, pv: 200, cout: 1800 } } },
  parametres: { rappels: [], taux: {}, fondsEuros: {}, artema: { suivi: false }, appart: null }, prets: null, alertes: [], signal: null,
  ref: { enveloppes: [{ nom: ENV, regime: "AV", perimetre: "Portefeuille", statut: "Ouvert" }], types: [T("Achat", -1, 1, 0), T("Vente", 1, -1, 0), T("Apport", 1, 0, 1), T("Intérêts", 1, 0, 0), T("Frais en parts", 0, -1, 0)],
    actifs: [{ code: "WLD", nom: "Amundi MSCI World II", isin: "FR0010315770" }, { code: "MSE", nom: "Euro Stoxx 50" }], cours: { WLD: 400, MSE: 400 }, detenu: [{ env: ENV, code: "WLD", qte: 10, pru: 360 }, { env: ENV, code: "MSE", qte: 5, pru: 360 }], journal: [], raccourcis: [] } });
(async () => {
  const b = await chromium.launch();
  const ouvrir = async (data, sombre) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", colorScheme: sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [], posts = [];
    p.on("pageerror", e => err.push(e.message)); await p.clock.setFixedTime(new Date("2026-12-22T10:00:00"));
    await p.route("https://script.google.com/**", r => { const q = r.request(); let c = null; try { c = JSON.parse(q.postData() || "null"); } catch (e) {}
      if (/FAUXMOI/.test(q.url()) && c && (c.action === "ordre" || c.ordre)) { posts.push(c); return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, message: "Enregistré." }) }); }
      r.fulfill({ contentType: "application/json", body: JSON.stringify(/FAUXMOI/.test(q.url()) ? data : versus) }); });
    await p.addInitScript(() => { for (const [k, v] of [["versus.cle", "x"], ["versus.q3dAffichette", "1"], ["versus.tuto1", "1"], ["versus.moi.api", "https://script.google.com/macros/s/FAUXMOI/exec"], ["versus.moi.cle", "x"], ["versus.etat", '{"ouverture":"moi"}']]) localStorage.setItem(k, v); });
    await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForTimeout(3000);
    await p.evaluate(s => { document.querySelectorAll(".tuto, .bulle-portrait, .revel").forEach(x => x.remove()); const e = document.querySelector(s); if (e && !e.classList.contains("ouvert")) e.querySelector(".nv-h").click(); }, '#v-moi [data-env-nom="' + ENV + '"]'); await p.waitForTimeout(500);
    return { ctx, p, err, posts };
  };
  const theme = async sombre => {
    const { ctx, p, err, posts } = await ouvrir(moi(3640), sombre), quoi = sombre ? "sombre" : "clair";
    const t = await p.evaluate(() => [...document.querySelectorAll(".lx-div")].map(x => x.textContent.replace(/\s+/g, " ")));
    ok(t.length === 1 && /WLD.*40,00/.test(t[0]), quoi + " · un seul fonds proposé : WLD, 40,00 €", t);
    if (!t.length) { await p.screenshot({ path: path.join(CAP, "div-ko.png") }); await ctx.close(); return; }
    await p.evaluate(() => document.querySelector(".lx-div").scrollIntoView({ block: "center" })); await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(CAP, "dividende-1-" + quoi + ".png") });
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), quoi + " · rien ne déborde à 390 px");
    await p.click("[data-lx-div]"); await p.waitForTimeout(900);
    ok(!posts.length, quoi + " · toucher le bouton n'écrit rien");
    await p.evaluate(() => document.querySelectorAll(".tuto").forEach(x => x.remove()));
    await p.screenshot({ path: path.join(CAP, "dividende-2-" + quoi + ".png") });
    for (let i = 0; i < 2; i++) { const x = await p.$("#m-saisie button[type=submit], #f-envoyer, #f-ok"); if (!x) { ok(false, quoi + " · bouton d'enregistrement " + (i + 1), await p.evaluate(() => document.querySelector("#m-saisie").innerText.slice(0, 900) + " ## " + [...document.querySelectorAll("#m-saisie button")].map(b => b.id).join(","))); break; }
      await x.click(); await p.waitForTimeout(1900); if (!i) await p.screenshot({ path: path.join(CAP, "dividende-3-" + quoi + ".png") }); }
    const o = posts.flatMap(x => x.ordres || []);
    ok(o.length === 2 && o[0].type === "Intérêts" && +o[0].montant === 40 && o[1].type === "Achat" && o[1].actif === "WLD" && Math.abs(o[1].quantite - .1) < 1e-9 && +o[1].montant === 40, quoi + " · deux envois : dividende 40 € puis achat de 0,1 part", posts);
    ok(!o.some(x => x.type === "Apport" || x.apport || x.montantApport), quoi + " · jamais compté comme un versement", posts);
    ok(!err.length, quoi + " · 0 erreur JS", err); await ctx.close();
  };
  const rien = async ([nom, d]) => {
    const { ctx, p, err } = await ouvrir(d); ok(!!(await p.$(".lx-pt")) && !(await p.$(".lx-div")) && !err.length, nom + " : rien de proposé"); await ctx.close();
  };
  // 23/12/2026 : dividende réinvesti dont seul l'achat des parts a été noté → espèces négatives ; la cloche propose le dividende (jamais un « Apport »)
  const NEG = "⚠ Espèces négatives sur " + ENV + " (-30 €) : un achat a été saisi sans le virement qui le finance → dans Ordres, ajoute une ligne « Apport » sur cette enveloppe";
  const oubli = async ([nom, cash, achat, attendu, sombre, autre]) => {
    const d = moi(3600); d.anomalies = NEG + (autre ? "     ▸ Autre chose à voir" : ""); d.groupes[0].lignes.push({ code: "", nom: "Espèces", especes: true, valeur: cash });
    d.ref.journal = [{ ligne: 9, date: "2026-12-08", enveloppe: ENV, type: "Achat", actif: "WLD", quantite: .05, montant: achat, frais: null }];
    const { ctx, p, err, posts } = await ouvrir(d, sombre); await p.evaluate(() => { const c = [...document.querySelectorAll("button")].find(x => /notif/i.test(x.id + x.getAttribute("aria-label"))); c.click(); }); await p.waitForTimeout(600);
    const t = await p.evaluate(() => document.querySelector("#corps-notifs").innerText); 
    if (!attendu) { ok(/Anomalie dans tes saisies/.test(t) && /Apport/.test(t) && !(await p.$("[data-notif-div]")), nom + " : l'alerte habituelle", t.slice(0, 300)); await ctx.close(); return; }
    ok(/Un dividende à noter/.test(t) && /20,37/.test(t) && !/Apport/.test(t) && /Autre chose/.test(t) === !!autre, nom + " : la cloche propose le dividende, plus l'« Apport »", t.slice(0, 400));
    await p.screenshot({ path: path.join(CAP, "dividende-oublie-" + (sombre ? "sombre" : "clair") + ".png") });
    await p.click("[data-notif-div]"); await p.waitForTimeout(900); await p.evaluate(() => document.querySelectorAll(".tuto").forEach(x => x.remove())); ok(!posts.length, nom + " : toucher le bouton n'écrit rien");
    await p.screenshot({ path: path.join(CAP, "dividende-oublie-2-" + (sombre ? "sombre" : "clair") + ".png") });
    const x = await p.$("#m-saisie button[type=submit], #f-envoyer, #f-ok"); if (x) { await x.click(); await p.waitForTimeout(1900); } const o = posts.flatMap(z => z.ordres || (z.ordre ? [z.ordre] : []));
    ok(o.length === 1 && o[0].type === "Intérêts" && +o[0].montant === 20.37 && o[0].enveloppe === ENV && String(o[0].date).startsWith("2026-12-08") && !err.length, nom + " : un seul envoi, le dividende du 08/12", { posts, err, t: x ? "" : await p.evaluate(() => document.querySelector("#m-saisie").innerText.slice(0, 500)) }); await ctx.close();
  };
  await Promise.all([["dividende oublié (clair)", -20.37, 20.37, true, false], ["dividende oublié (sombre, 2 anomalies)", -20.37, 20.37, true, true, true], ["achat d'un autre montant", -20.37, 55, false, false]].map(oubli));
  await Promise.all([theme(false), theme(true), ...[["même prix de revient", moi(3600)], ["écart trop grand pour un dividende (300 €)", moi(3900)], ["Moi au-dessus de Linxea", moi(3560)], ["déjà corrigé à la main depuis le point", moi(3640, 3560)]].map(rien)]);
  await b.close(); console.log(nko ? nko + " NON" : "tout OUI"); process.exit(nko ? 1 : 0);
})();
