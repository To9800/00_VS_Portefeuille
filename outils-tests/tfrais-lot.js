/* v24.23 (Théo, 22/12/2026) · page « Frais de gestion » Linxea collée → un récapitulatif, un bouton, un seul envoi ; jamais deux fois. Faux chiffres. */
const { chromium } = require("playwright"), path = require("path"), PORT = process.env.PORT || 8771, CAP = process.env.CAPTURES || "/tmp";
let nko = 0; const ok = (c, t, x) => { if (!c) nko++; console.log((c ? "OUI " : "NON ") + t + (c || x === undefined ? "" : " → " + JSON.stringify(x))); };
const ENV = "AV Linxea Spirit 2", L = (code, nom, valeur) => ({ code, nom, valeur, cours: 400, qte: valeur / 400, pru: 360, pv: valeur * .1, pvPct: .11, pct: 0, jour: 0, poids: .5 });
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
    actifs: [{ code: "WLD", nom: "Amundi Physical Gold ETC" }, { code: "MSE", nom: "BNP Easy MSCI ACWI" }, { code: "ESE", nom: "S&P 500" }], cours: { WLD: 400, MSE: 400 }, detenu: [{ env: ENV, code: "WLD", qte: 10, pru: 360 }, { env: ENV, code: "MSE", qte: 5, pru: 360 }], journal: [], raccourcis: [] } });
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
  const G = require("fs").readFileSync(path.join(__dirname, "timport-avis.js"), "utf8").match(/const G1 = ("(?:[^"\\]|\\.)*")/), G1 = JSON.parse(G[1]).replace(/2099/g, "2026");
  const coller = async (data, sombre, suite) => {
    const o = await ouvrir(data, sombre), p = o.p;
    await p.evaluate(() => window.Moi.saisir()); await p.waitForTimeout(500); await p.evaluate(() => document.querySelectorAll(".tuto, .guide").forEach(x => x.remove()));
    await p.evaluate(() => document.querySelector("#f-imp").click()); await p.waitForTimeout(200); await p.evaluate(() => document.querySelectorAll(".tuto, .guide").forEach(x => x.remove())); await p.click("#f-imp-coller"); await p.fill("#f-imp-txt", G1); await p.click("#f-imp-lire"); await p.waitForTimeout(400);
    await suite(o, () => p.evaluate(() => { const z = document.querySelector(".m-lot"); return z ? z.innerText.replace(/\s+/g, " ") : document.querySelector("#m-saisie").innerText; })); await o.ctx.close();
  };
  const theme = sombre => coller(moi(3600), sombre, async ({ p, err, posts }, txt) => {
    const q = sombre ? "sombre" : "clair", t = await txt();
    ok(await p.inputValue("#f-lot-0") === "WLD" && await p.inputValue("#f-lot-1") === "MSE" && /Total : 9,00/.test(t), q + " · les 2 supports reconnus par leur nom, total 9,00 €", t);
    await p.screenshot({ path: path.join(CAP, "frais-lot-" + q + ".png") }); ok(!posts.length, q + " · rien d'envoyé avant le bouton");
    await p.click("#f-lot-ok"); await p.waitForTimeout(1200); const o = (posts[0] || {}).ordres || [];
    ok(posts.length === 1 && o.length === 2 && o.every(x => x.type === "Frais en parts" && x.enveloppe === ENV && x.date === "2026-12-11") && o[0].quantite === .04 && o[1].quantite === .4 && o[1].montant === 4, q + " · un seul envoi avec les 2 lignes", posts);
    ok(await p.evaluate(() => document.querySelector("#m-saisie").hidden), q + " · la feuille se referme"); ok(!err.length, q + " · 0 erreur JS", err); });
  const j = (a, m) => ({ ligne: 5, date: "2026-12-11", enveloppe: ENV, type: "Frais en parts", actif: a, quantite: 1, montant: m, frais: null });
  const d1 = moi(3600); d1.ref.journal = [j("WLD", 5), j("MSE", 4)];
  const d2 = moi(3600); d2.ref.journal = [j("WLD", 5)];
  const d3 = moi(3600); d3.fraisAuto = ENV; const d4 = moi(3600); d4.fraisAuto = ENV; d4.version = 16;
  const d5 = moi(3600); d5.ref.actifs[1].nom = "Autre chose";
  await Promise.all([theme(false), theme(true),
    coller(d1, false, async (o, txt) => ok(/déjà dans ton journal : rien/.test(await txt()), "déjà saisis : rien à ajouter", await txt())),
    coller(d2, false, async (o, txt) => ok(!(await o.p.$("#f-lot-1")) && /1 déjà dans ton journal/.test(await txt()), "un des deux déjà saisi : seul l'autre reste", await txt())),
    coller(d3, false, async (o, txt) => ok(await o.p.isDisabled("#f-lot-ok") && /deux fois/.test(await txt()), "frais automatiques + ancien fichier : bloqué, avec la raison", await txt())),
    coller(d4, false, async (o, txt) => ok(await o.p.isEnabled("#f-lot-ok") && /seront remplacés/.test(await txt()), "frais automatiques + fichier V16 : permis, estimations remplacées", await txt())),
    coller(d5, false, async (o, txt) => { ok(await o.p.isDisabled("#f-lot-ok") && /Choisis à quoi/.test(await txt()), "support inconnu : bouton bloqué tant qu'il n'est pas choisi", await txt());
      await o.p.selectOption("#f-lot-1", "MSE"); await o.p.waitForTimeout(200); ok(await o.p.isEnabled("#f-lot-ok"), "support choisi : bouton actif"); })]);
  const col = (nom, v) => [nom, "Date de valeur:", "Valeur de part:", "Nombre de parts:", "Montant:", "Frais (€):"].concat(v).join("\n\n");   // copie du téléphone
  const G1T = col("Amundi Physical Gold ETC C 55,56 %", ["11/12/2026", "125,00 €", "0,04000", "5,00 €", "5,00 €"]) + "\n\n" + col("BNP Paribas Easy MSCI ACWI UCITS ETF EUR Acc 44,44%", ["11/12/2026", "10,00 €", "0,40000", "4,00 €", "4,00 €"]);
  // v24.24 · page collée dans « Comparer avec mon relevé » ; case ouverte d'office depuis « Frais en parts »
  await Promise.all([(async () => { const o = await ouvrir(moi(3600)), p = o.p; await p.evaluate(() => window.Moi.saisir()); await p.waitForTimeout(600);
      const c = s => p.evaluate(x => { document.querySelectorAll(".tuto, .guide").forEach(y => y.remove()); document.querySelector(x).click(); }, s);
      await c("#f-imp"); await c("#f-cmp"); await c("#f-cmp-coller"); await p.fill("#f-cmp-txt", G1); await c("#f-cmp-lire"); await p.waitForTimeout(400);
      ok(!!(await p.$(".m-lot")) && !o.posts.length && !o.err.length, "page collée dans « Comparer » : récapitulatif des frais, rien d'envoyé", o.err);
      await p.evaluate(() => window.Moi.saisir()); await p.waitForTimeout(400); await c("#f-imp"); await c("#f-cmp"); await c("#f-cmp-coller"); await p.fill("#f-cmp-txt", "bonjour"); await c("#f-cmp-lire"); await p.waitForTimeout(300);
      ok(/évaluation de portefeuille/.test(await p.evaluate(() => document.querySelector(".m-imp-msg").textContent)), "texte quelconque dans « Comparer » : message d'avant"); await o.ctx.close(); })(),
    ...[false, true].map(async sombre => { const o = await ouvrir(moi(3600), sombre), p = o.p; await p.evaluate(e => window.Moi.saisir({ type: "Frais en parts", env: e }), ENV); await p.waitForTimeout(700);
      const c = s => p.evaluate(x => { document.querySelectorAll(".tuto, .guide").forEach(y => y.remove()); document.querySelector(x).click(); }, s);
      await c("#f-imp"); await p.waitForTimeout(300); ok(await p.isVisible("#f-imp-txt") && !(await p.$("#f-qte")) && !(await p.$("#f-cmp")), "« Frais en parts » › Importer : la case à coller, seule à l'écran");
      await p.screenshot({ path: path.join(CAP, "frais-coller-" + (sombre ? "sombre" : "clair") + ".png") });
      await p.fill("#f-imp-txt", "rien"); await c("#f-imp-lire"); await p.waitForTimeout(200); ok(!!(await p.$(".m-imp-msg")), "texte illisible : message");
      await p.fill("#f-imp-txt", G1T); await c("#f-imp-lire"); await p.waitForTimeout(300); ok(await p.isEnabled("#f-lot-ok") && !o.err.length, "puis la bonne page : récapitulatif", o.err); await o.ctx.close(); })]);
  await b.close(); console.log(nko ? nko + " NON" : "tout OUI"); process.exit(nko ? 1 : 0);
})();
