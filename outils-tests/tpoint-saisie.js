/* v24.23 (Théo, 22/12/2026) · point Linxea : le clavier ne se ferme plus et rien ne s'efface (retour dans l'appli, données neuves, zoom iPhone, appli fermée). Faux chiffres. */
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
  const o = await ouvrir(moi(3600)), p = o.p, env = '#v-moi [data-env-nom="' + ENV + '"]';
  const etat = () => p.evaluate(() => { const i = document.querySelector("#lx-v0"); return { v: i && i.value, meme: i === window.__i, foc: document.activeElement === i }; });
  await p.evaluate(() => { document.querySelector('[data-pt-pli="lx"]').open = true; document.querySelector("[data-lx-ouvrir]").click(); }); await p.waitForTimeout(400);
  await p.click("#lx-v0"); await p.evaluate(() => { window.__i = document.querySelector("#lx-v0"); }); await p.fill("#lx-v0", "4 012,34");
  await p.setViewportSize({ width: 372, height: 500 }); await p.waitForTimeout(500); let e = await etat();
  ok(e.meme && e.foc && e.v === "4 012,34", "zoom de l'iPhone / clavier : la case garde le curseur et le chiffre", e);
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(400);
  await p.evaluate(() => { document.dispatchEvent(new Event("visibilitychange")); window.Moi.rafraichir(true); }); await p.waitForTimeout(1500); e = await etat();
  ok(e.meme && e.foc && e.v === "4 012,34", "retour dans l'appli + données relues : rien ne bouge", e);
  await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(900); e = await etat();
  ok(e.meme && e.v === "4 012,34", "curseur sorti de la case : le chiffre reste", e);
  await p.reload(); await p.waitForTimeout(3000); e = await etat();
  ok(e.v === "4 012,34", "appli fermée puis rouverte : le point se rouvre avec le chiffre tapé", e);
  await p.evaluate(() => document.querySelector("[data-lx-annuler]").click()); await p.waitForTimeout(300); await p.reload(); await p.waitForTimeout(3000);
  ok(!(await p.$("#lx-v0")), "Annuler : oublié pour de bon"); ok(!o.err.length, "0 erreur JS", o.err);
  await b.close(); console.log(nko ? nko + " NON" : "tout OUI"); process.exit(nko ? 1 : 0);
})();
