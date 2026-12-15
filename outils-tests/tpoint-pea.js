/* Test (11/12/2026, Théo) · « 📍 point PEA » (Fortuneo) : AFFICHAGE SEULEMENT, sur le modèle du point Linxea.
   On note ce qu'affiche le courtier : le solde, et pour chaque ligne (facultatif) sa valeur et son PRU. Le PRU est vérifié pendant la frappe.
   Vérifié ici (oui/non) :
   - proposé si le fichier a un PEA (data.pointPEA) ; désactivé par défaut (sauf parDefaut : Kévin) ; Oui / Non dans ⚙️ Réglages › 👤 Moi (11/12) ;
   - compact (11/12) : une ligne courte sous chaque titre, le bloc replié qu'on déplie ; vit à côté du point Linxea sans le gêner ;
   - « 📍 Chez Fortuneo : X € au JJ/MM · estimé aujourd'hui Y € » ; sous chaque ligne : valeur chez Fortuneo, ✓ / ⚠ / « à revérifier » du PRU ;
   - les totaux, lignes, PRU et plus-values de Moi ne bougent pas ;
   - saisie : date = aujourd'hui, valeur Moi, verdict du PRU en direct, refus des fautes de frappe, envoi { action: "pointPEA", point } et rien d'autre ;
   - effacer : deux touchers ; serveur pas encore à jour : message gentil ;
   - point Linxea : verdict du prix de revient pendant la frappe (11/12/2026) ;
   - 0 erreur JS ; pas de débordement à 390 px ; captures 390 px clair et sombre (CAPTURES=dossier).
   Aucune vraie donnée : serveurs Google interceptés, chiffres inventés.
   Lancer depuis la racine du dépôt : python3 -m http.server 8771 &  puis  node outils-tests/tpoint-pea.js */
const path = require("path"), fs = require("fs"), { chromium } = require("playwright");
const PORT = process.env.PORT || 8771, CAP = process.env.CAPTURES || "/tmp";
const ko = [], ok = (c, t) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t); };

const versus = { ok: true, genere: "2026-12-10T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA"], personnes: [{ nom: "Testeur", rows: [] }],
  marche: { indices: [], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null,
  objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: false, personnes: [] }, lignes: {}, premierMillion: null,
  session: { role: "perso", nom: "Testeur" }, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {} };
// une ligne : PRU 9 €, cours 10 € → plus-value = 10 % de la valeur
const L = (code, nom, valeur) => ({ code, nom, valeur, cours: 10, qte: valeur / 10, pru: 9, pv: valeur * 0.1, pvPct: 0.111, pct: 0.004, jour: valeur * 0.004, poids: 0.25 });
const PEA_ENV = "PEA Fortuneo", AV_ENV = "AV Linxea Spirit 2", VAL_PEA = 5000, VAL_AV = 6000;
const LIGNES = [["ESE", "S&P 500", 3000], ["GOLD", "Amundi Physical Gold", 1500], ["LQQ", "Nasdaq ×2", 500]];
// relevés quotidiens inventés (colonnes v_pea et v_av) du 1er au 9 déc. 2026
const PEA = { 20261201: 4900, 20261202: 4920, 20261203: 4950, 20261204: 4960, 20261207: 4970, 20261208: 4980, 20261209: 4990 };
const COLS = ["d", "v", "a", "ip", "isp", "inq", "pea", "cto", "av", "cr", "v_pea", "a_pea", "v_cto", "a_cto", "v_av", "a_av", "v_cr", "a_cr"];
function moiDe(o) {
  o = o || {};
  return { ok: true, version: 14, genere: "2026-12-10T10:00:00", majTexte: "", versusLie: true, anomalies: "", rappel: "", marches: "",
    synthese: { valeur: VAL_AV + VAL_PEA, apports: 10000, gain: 1000, epargne: 0, jour: 40, jourPct: 0.003, latente: 1000, latentePct: 0.1 },
    indices: [], enveloppes: [{ nom: PEA_ENV, type: "env", valeur: VAL_PEA, gain: 500, gainPct: 0.1, twr: 0.1 }, { nom: AV_ENV, type: "env", valeur: VAL_AV, gain: 600, gainPct: 0.1, twr: 0.1 }, { nom: "Portefeuille", type: "total", valeur: VAL_AV + VAL_PEA, gain: 1100, gainPct: 0.1, twr: 0.1 }],
    fiscalite: [], epargne: [], supports: [], histoAV: null, immo: [], versus: null, frais: [], moisParMois: [],
    groupes: [{ env: o.peaNom || PEA_ENV, total: { valeur: VAL_PEA, jour: 20, pct: 0.004, pv: 500, pvPct: 0.111 }, lignes: LIGNES.map(f => L(f[0], f[1], f[2])) },
      { env: AV_ENV, total: { valeur: VAL_AV, jour: 20, pct: 0.004, pv: 600, pvPct: 0.111 }, lignes: [L("WLD", "MSCI World", VAL_AV)] }],
    perfLignes: {}, historique: { cols: COLS, rows: Object.keys(PEA).map(d => { const r = COLS.map(() => null); r[0] = +d; r[1] = PEA[d] + 6000; r[2] = 10000; r[3] = 100; r[10] = PEA[d]; r[11] = 4500; r[14] = 6000; r[15] = 5400; return r; }) },
    cibles: null, objectif: null, pointLinxea: { enveloppe: AV_ENV, parDefaut: false }, pointAV: null,
    pointPEA: o.actif === false ? undefined : { enveloppe: null, courtier: o.courtier === undefined ? "Fortuneo" : o.courtier, parDefaut: !!o.parDefaut }, pointPEApt: o.point === undefined ? null : o.point,
    parametres: { rappels: [], taux: {}, fondsEuros: {}, artema: { suivi: false }, appart: null }, prets: null, alertes: [], ref: { enveloppes: [], types: [], actifs: [], cours: {}, detenu: [], journal: [], raccourcis: [] }, signal: null };
}
// point du 9/12 : ESE même PRU (✓), GOLD PRU différent (⚠), LQQ non saisi
const POINT = { env: PEA_ENV, date: "2026-12-09", total: 4980, moiTotal: 4990, saisi: "2026-12-10",
  lignes: { ESE: { val: 2990, moi: 2994, pru: 9, pruMoi: 9 }, GOLD: { val: 1495, moi: 1497, pru: 9.5, pruMoi: 9 } } };

async function ouvrir(b, o) {
  o = o || {};
  const moi = moiDe(o), posts = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message));
  await p.clock.setFixedTime(new Date("2026-12-10T10:00:00"));
  await p.route("https://script.google.com/**", r => {
    const req = r.request(); let corps = null; try { corps = JSON.parse(req.postData() || "null"); } catch (e) { corps = null; }
    if (/FAUXMOI/.test(req.url()) && corps && corps.action === "pointPEA") {
      posts.push(corps);
      if (o.ancien) return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: false, erreur: "format", message: "Action inconnue." }) });
      moi.pointPEApt = corps.point ? Object.assign({ saisi: "2026-12-10" }, corps.point) : null;
      return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, message: corps.point ? "Point enregistré." : "Point effacé.", pointPEApt: moi.pointPEApt }) });
    }
    r.fulfill({ contentType: "application/json", body: JSON.stringify(/FAUXMOI/.test(req.url()) ? moi : versus) });
  });
  // par défaut les deux points sont ACTIVÉS sur l'appareil (o.pref === "defaut" : aucun choix fait, on suit le fichier)
  await p.addInitScript(pref => { if (pref) localStorage.setItem("versus.moi.pref", JSON.stringify({ pointLx: true, pointPea: true })); localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1");
    localStorage.setItem("versus.moi.api", "https://script.google.com/macros/s/FAUXMOI/exec"); localStorage.setItem("versus.moi.cle", "x");
    localStorage.setItem("versus.etat", JSON.stringify({ ouverture: "moi" })); }, o.pref !== "defaut");
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForTimeout(3000);
  await p.evaluate(() => document.querySelectorAll(".tuto, .bulle-portrait, .revel").forEach(x => x.remove()));
  return { ctx, p, err, posts };
}
/* 15/12/2026 (Moi compact) : le PRU n'est plus sur la ligne de la liste mais dans son détail (Quantité × PRU) : on ouvre le détail, on le lit, on le referme */
const pruDetail = (p, sel) => p.evaluate(s => { const el = document.querySelector(s); if (!el) return ""; if (!el.querySelector(".m-ligne-det")) el.click(); const d = el.querySelector(".m-ligne-det"), t = d ? d.textContent.replace(/\s+/g, " ") : ""; if (d) el.click(); return t; }, sel);
const txt = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); return e ? e.innerText.replace(/\s+/g, " ").trim() : null; }, sel);
const envPe = '#v-moi [data-env-nom="' + PEA_ENV + '"]', envAv = '#v-moi [data-env-nom="' + AV_ENV + '"]', ligne = c => envPe + ' .m-l[data-code="' + c + '"]';
const deplierPoints = p => p.evaluate(() => document.querySelectorAll("#v-moi details.lx-pli").forEach(d => { d.open = true; }));
async function deplier(p, sel) { await p.evaluate(s => { const e = document.querySelector(s); if (e && !e.classList.contains("ouvert")) e.querySelector(".nv-h").click(); }, sel || envPe); await p.waitForTimeout(300); }
const debord = p => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
const n = s => String(s || "").replace(/[  ]/g, " ");

(async () => {
  fs.mkdirSync(CAP, { recursive: true });
  const b = await chromium.launch();

  /* 1. un point existe : affichage, contrôles des PRU, chiffres de Moi inchangés, captures */
  for (const sombre of [false, true]) {
    const { ctx, p, err } = await ouvrir(b, { point: POINT, sombre });
    const nom = sombre ? "sombre" : "clair";
    await deplier(p);
    if (!sombre) {
      const res = n(await txt(p, envPe + " .lx-res"));
      ok(/Chez Fortuneo : 4 980 € au 09\/12/.test(res) && /estimé aujourd'hui 4 990 €/.test(res), "sous le PEA : « 📍 Chez Fortuneo : 4 980 € au 09/12 · estimé aujourd'hui 4 990 € » = 5 000 + (4 980 − 4 990) (" + res + ")");
      const som = n(await txt(p, envPe + " details.lx-pli > summary"));
      ok(/Point Fortuneo du 09\/12 écart −10 € · PRU 1 ✓ 1 ⚠/.test(som) && !(await p.evaluate(s => document.querySelector(s).open, envPe + " details.lx-pli")), "compact : bloc replié « 📍 Point Fortuneo du 09/12 · écart −10 € · PRU 1 ✓ 1 ⚠ » (" + som + ")");
      await p.click(envPe + " details.lx-pli > summary"); await p.waitForTimeout(150);
      const bloc = n(await txt(p, envPe + " .lx-pt"));
      ok(/Solde chez Fortuneo 4 980,00 €/.test(bloc) && /Suivi par Moi ce jour-là 4 990,00 €/.test(bloc) && /Écart de −10 €/.test(bloc), "bloc : solde Fortuneo, valeur Moi ce jour-là, « Écart de −10 € » (" + bloc.slice(0, 160) + ")");
      ok(/PRU des lignes 1 ✓ · 1 ⚠/.test(bloc), "bloc : résumé des PRU « 1 ✓ · 1 ⚠ »");
      ok(/ne change rien à tes ordres ni à tes totaux/.test(bloc), "le bloc dit que ce n'est qu'un repère");
      const e = n(await txt(p, ligne("ESE"))), g = n(await txt(p, ligne("GOLD"))), q = n(await txt(p, ligne("LQQ")));
      ok(/📍 Fortuneo 2 990 € → ≈ 2 996 € · ✓ PRU/.test(e), "ESE (compact) : « 📍 Fortuneo 2 990 € → ≈ 2 996 € · ✓ PRU » (3 000 + 2 990 − 2 994) (" + e.slice(0, 200) + ")");
      ok(/⚠ PRU 9,50 € \(Moi 9,00 €\)/.test(g), "GOLD (compact) : « ⚠ PRU 9,50 € (Moi 9,00 €) » (" + g.slice(0, 220) + ")");
      const tit = await p.getAttribute(ligne("GOLD") + " .lx-f", "title");
      ok(/PRU différent de Fortuneo \(Moi 9,00 €, Fortuneo 9,50 €\) : vérifie tes ordres/.test(n(tit)), "GOLD : le texte complet reste au toucher long (title)");
      ok(!/Fortuneo/.test(q), "LQQ : rien (ligne non saisie dans le point)");
      ok(/3 000/.test(e) && / × 9,00/.test(n(await pruDetail(p, ligne("ESE")))) && /\+300 €/.test(e), "ESE : valeur, PRU (dans son détail) et plus-value de Moi inchangés");
      const tete = n(await txt(p, envPe + " .nv-h")), tot = n(await txt(p, "#v-moi .nv-tot"));
      ok(/5 000 €/.test(tete) && !/4 990/.test(tete), "valeur du PEA inchangée (5 000 €)");
      ok(/11 000 €/.test(tot), "total Portefeuille inchangé (11 000 €)");
      ok(!(await p.$(envAv + " .lx-res")), "l'assurance-vie n'a rien du point PEA (et pas de point Linxea)");
      ok(!(await debord(p)), "pas de débordement à 390 px (clair)");
    } else ok(!(await debord(p)), "pas de débordement à 390 px (sombre)");
    await p.setViewportSize({ width: 390, height: 1500 });
    await p.evaluate(s => { document.querySelector(s).scrollIntoView({ block: "center" }); }, envPe); await p.waitForTimeout(400);
    await (await p.$(envPe)).screenshot({ path: path.join(CAP, "point-pea-" + nom + ".png") });
    ok(!err.length, "0 erreur JS (point affiché, " + nom + ") " + JSON.stringify(err));
    await ctx.close();
  }

  /* 2. ordres modifiés depuis le point (PRU de Moi ≠ celui noté) : « à revérifier », ni ✓ ni ⚠ */
  {
    const pt = JSON.parse(JSON.stringify(POINT)); pt.lignes.ESE.pruMoi = 8.5;
    const { ctx, p, err } = await ouvrir(b, { point: pt });
    await deplier(p);
    const e = n(await txt(p, ligne("ESE")));
    ok(/PRU à revérifier/.test(e) && !/✓|⚠/.test(e), "ordres changés depuis le point : « PRU à revérifier », ni ✓ ni ⚠");
    ok(!err.length, "0 erreur JS (ordres changés) " + JSON.stringify(err));
    await ctx.close();
  }

  /* 3. saisie : date du jour, valeur Moi, PRU vérifié en direct, refus, envoi, effacement ; capture du formulaire */
  for (const sombre of [false, true]) {
    const { ctx, p, err, posts } = await ouvrir(b, { point: null, sombre });
    const nom = sombre ? "sombre" : "clair";
    await deplier(p);
    if (!sombre) {
      ok(!(await p.$(envPe + " .lx-res")), "sans point : rien sous l'en-tête");
      ok(/Faire un point Fortuneo/.test(await txt(p, envPe + " .lx-pt")), "sans point : bouton « 📍 Faire un point Fortuneo »");
    }
    await p.click(envPe + " [data-pe-ouvrir]"); await p.waitForTimeout(300);
    if (!sombre) {
      ok((await p.inputValue("#pe-date")) === "2026-12-10", "date proposée = aujourd'hui (10 déc. : le PEA suit la bourse du jour)");
      ok(/5 000,00 €/.test(n(await txt(p, "#pe-moi"))), "« Valeur suivie par Moi ce jour-là » = valeur actuelle (5 000,00 €)");
      await p.fill("#pe-date", "2026-12-06"); await p.dispatchEvent("#pe-date", "change"); await p.waitForTimeout(100);
      ok(/4 960,00 €/.test(n(await txt(p, "#pe-moi"))), "dimanche 6 déc. → relevé du PEA du vendredi 4 déc. (4 960,00 €)");
      await p.fill("#pe-date", "2026-12-10"); await p.dispatchEvent("#pe-date", "change");
      const cases = await p.evaluate(() => [...document.querySelectorAll("[data-pe-form] .lx-fd .lx-fn b")].map(x => x.textContent).join(","));
      ok(cases === "ESE,GOLD,LQQ", "une ligne par titre détenu (" + cases + ")");
      await p.type("#pe-pru0", "9"); await p.waitForTimeout(100);
      ok(/✓ même PRU que Moi/.test(n(await txt(p, "#pe-dir0"))), "PRU tapé 9 : « ✓ même PRU que Moi » tout de suite");
      await p.type("#pe-pru1", "9,5"); await p.waitForTimeout(100);
      ok(/⚠ Moi a 9,00 € : vérifie tes ordres/.test(n(await txt(p, "#pe-dir1"))), "PRU tapé 9,5 : « ⚠ Moi a 9,00 € » tout de suite");
      await p.fill("#pe-pru2", "abc"); await p.dispatchEvent("#pe-pru2", "input"); await p.waitForTimeout(100);
      ok(/PRU illisible/.test(n(await txt(p, "#pe-dir2"))), "PRU illisible : signalé tout de suite");
      await p.fill("#pe-pru2", ""); await p.dispatchEvent("#pe-pru2", "input");
      ok(!n(await txt(p, "#pe-dir2")), "PRU effacé : plus de verdict");
      await p.click(envPe + ' [data-pe-form] button[type="submit"]'); await p.waitForTimeout(200);
      ok(/Saisis le solde affiché par Fortuneo/.test(n(await txt(p, envPe + " .lx-form .alerte"))) && !posts.length, "ni solde ni toutes les valeurs : demande le solde, rien n'est envoyé");
      await p.fill("#pe-v0", "301"); await p.fill("#pe-montant", "5010"); await p.click(envPe + ' [data-pe-form] button[type="submit"]'); await p.waitForTimeout(200);
      ok(/ESE .*faute de frappe/.test(n(await txt(p, envPe + " .lx-form .alerte"))) && !posts.length, "valeur absurde (301 € au lieu de ~3 000) : refusée avant l'envoi");
      await p.fill("#pe-v0", "3 010");
    } else {
      await p.type("#pe-pru0", "9"); await p.type("#pe-pru1", "9,5"); await p.fill("#pe-v0", "3 010"); await p.fill("#pe-montant", "5010");
    }
    await p.setViewportSize({ width: 390, height: 1500 });
    await (await p.$(envPe)).screenshot({ path: path.join(CAP, "point-pea-saisie-" + nom + ".png") });
    if (!sombre) {
      await p.click(envPe + ' [data-pe-form] button[type="submit"]'); await p.waitForTimeout(1500);
      const c = posts[0] || {}, pt = c.point || {}, l = pt.lignes || {};
      ok(c.action === "pointPEA" && pt.env === PEA_ENV && pt.date === "2026-12-10" && pt.total === 5010 && pt.moiTotal === 5000, "envoi : { action: pointPEA, env, date du jour, total 5 010, moiTotal 5 000 } (" + JSON.stringify(pt).slice(0, 160) + ")");
      ok(l.ESE && l.ESE.val === 3010 && l.ESE.moi === 3000 && l.ESE.pru === 9 && l.ESE.pruMoi === 9 && l.GOLD && l.GOLD.val === null && l.GOLD.pru === 9.5 && !l.LQQ, "lignes : ESE { val, moi, pru, pruMoi }, GOLD PRU seul, LQQ absente");
      ok(Object.keys(c).sort().join(",") === "action,cle,point", "rien d'autre n'est envoyé (pas d'ordre, pas de PRU modifié)");
      ok(/Chez Fortuneo : 5 010 € au 10\/12/.test(n(await txt(p, envPe + " .lx-res"))), "après enregistrement : le point s'affiche");
      ok(/⚠ PRU 9,50/.test(n(await txt(p, ligne("GOLD")))), "après enregistrement : GOLD ⚠");
      ok(/ × 9,00/.test(n(await pruDetail(p, ligne("GOLD")))), "le PRU de Moi n'a pas changé (9,00, dans le détail de la ligne)");
      await deplier(p); await p.click(envPe + " details.lx-pli > summary"); await p.waitForTimeout(150);
      await p.click(envPe + " [data-pe-effacer]"); await p.waitForTimeout(150);
      ok(posts.length === 1, "effacer : le 1er toucher demande confirmation");
      await p.click(envPe + " [data-pe-effacer]"); await p.waitForTimeout(1500);
      ok(posts.length === 2 && posts[1].point === null && !(await p.$(envPe + " .lx-res")), "effacer : 2e toucher → { point: null }, plus rien");
    }
    ok(!(await debord(p)), "pas de débordement à 390 px (saisie, " + nom + ")");
    ok(!err.length, "0 erreur JS (saisie, " + nom + ") " + JSON.stringify(err));
    await ctx.close();
  }

  /* 4. serveur pas encore à jour */
  {
    const { ctx, p, err, posts } = await ouvrir(b, { point: null, ancien: true });
    await deplier(p);
    await p.click(envPe + " [data-pe-ouvrir]"); await p.waitForTimeout(200);
    await p.fill("#pe-montant", "5010"); await p.click(envPe + ' [data-pe-form] button[type="submit"]'); await p.waitForTimeout(1200);
    ok(posts.length === 1 && /pas encore la mise à jour pour le point PEA/.test(n(await txt(p, envPe + " .alerte"))), "serveur pas à jour : message gentil, rien n'a changé");
    ok(!err.length, "0 erreur JS (serveur pas à jour) " + JSON.stringify(err));
    await ctx.close();
  }

  /* 5. pas de « pointPEA » dans le fichier → rien, ni dans Moi ni dans les Réglages */
  {
    const { ctx, p, err } = await ouvrir(b, { point: POINT, actif: false });
    await deplier(p);
    ok(!(await p.$(envPe + " .lx-res, " + envPe + " .lx-pt, " + envPe + " .lx-f")), "fichier sans « pointPEA » : aucune trace sous le PEA");
    const pts = await p.evaluate(() => window.Moi.points().map(x => x.k).join(","));
    ok(pts === "lx", "Réglages : seul le point Linxea est proposé (" + pts + ")");
    await p.evaluate(() => window.Moi.ouvrirMaj()); await p.waitForTimeout(500);
    ok(!(await p.$("[data-pe-pref], [data-lx-pref]")), "Mon fichier : plus d'interrupteur (rangé dans les Réglages)");
    ok(!err.length, "0 erreur JS (non activé) " + JSON.stringify(err));
    await ctx.close();
  }

  /* 6. désactivé par défaut ; Oui / Non dans ⚙️ Réglages › 👤 Moi ; activé d'office si parDefaut (Kévin) */
  {
    const { ctx, p, err } = await ouvrir(b, { point: POINT, pref: "defaut" });
    await deplier(p); await deplier(p, envAv);
    ok(!(await p.$(envPe + " .lx-res, " + envPe + " .lx-pt, " + envPe + " .lx-f")) && !(await p.$(envAv + " .lx-pt")), "aucun choix fait : rien sous le PEA ni sous l'assurance-vie (désactivé par défaut)");
    await p.evaluate(() => ouvrirReglages()); await p.waitForTimeout(500);
    await p.click("#rg-t-profil"); await p.waitForTimeout(300);   // les blocs des Réglages sont repliés à l'ouverture
    const t = n(await txt(p, "#regl-profil #rg-points"));
    ok(/Points de contrôle/.test(t) && /Point Linxea/.test(t) && /Point PEA Fortuneo/.test(t), "Réglages › 👤 Moi : « 📍 Points de contrôle » avec Point Linxea et Point PEA Fortuneo (" + t.slice(0, 160) + ")");
    const etat = () => p.evaluate(() => [...document.querySelectorAll("#rg-points [data-pt-k]")].map(b => b.dataset.ptK + b.dataset.ptV + "=" + b.getAttribute("aria-pressed")).join(","));
    ok((await etat()) === "lx1=false,lx0=true,pe1=false,pe0=true", "les deux sur « Non » au départ (" + (await etat()) + ")");
    await p.click('#rg-points [data-pt-k="pe"][data-pt-v="1"]'); await p.waitForTimeout(300);
    ok((await etat()) === "lx1=false,lx0=true,pe1=true,pe0=false", "toucher « Oui » du PEA : Oui allumé");
    ok(JSON.parse(await p.evaluate(() => localStorage.getItem("versus.moi.pref"))).pointPea === true, "choix gardé sur l'appareil");
    await p.evaluate(() => { document.getElementById("reglages").hidden = true; }); await deplier(p);
    ok(!!(await p.$(envPe + " .lx-res")) && !(await p.$(envAv + " .lx-pt")), "Oui → le point PEA apparaît sous le PEA ; Linxea reste éteint");
    await p.evaluate(() => ouvrirReglages()); await p.waitForTimeout(300); await p.click("#rg-t-profil"); await p.waitForTimeout(300);
    await p.click('#rg-points [data-pt-k="pe"][data-pt-v="0"]'); await p.waitForTimeout(300);
    await p.evaluate(() => { document.getElementById("reglages").hidden = true; });
    ok(!(await p.$(envPe + " .lx-res")), "Non → il disparaît");
    ok(!(await debord(p)), "pas de débordement à 390 px (Réglages)");
    ok(!err.length, "0 erreur JS (Réglages) " + JSON.stringify(err));
    await p.evaluate(() => ouvrirReglages()); await p.waitForTimeout(300); await p.click("#rg-t-profil"); await p.waitForTimeout(300);
    await p.evaluate(() => document.querySelector("#rg-points").scrollIntoView({ block: "center" })); await p.waitForTimeout(200);
    await p.screenshot({ path: path.join(CAP, "point-reglages-clair.png") });
    await ctx.close();
  }
  {
    const { ctx, p, err } = await ouvrir(b, { point: POINT, pref: "defaut", parDefaut: true });
    await deplier(p);
    ok(!!(await p.$(envPe + " .lx-res")), "fichier avec parDefaut (Kévin) : activé d'office sans rien toucher");
    ok(!err.length, "0 erreur JS (parDefaut) " + JSON.stringify(err));
    await ctx.close();
  }
  {
    const { ctx, p } = await ouvrir(b, { point: null, courtier: null, peaNom: "PEA Boursorama" });
    const nm = await p.evaluate(() => window.Moi.points().map(x => x.nom).join(","));
    ok(nm === "Point Linxea,Point PEA Boursorama", "sans courtier dans le réglage : le nom vient de l'enveloppe « PEA Boursorama » (" + nm + ")");
    await ctx.close();
  }

  /* 8. 🔔 cloche : un PRU qui ne colle plus → alerte orange, « Voir » ouvre le point, « Plus tard » la cache ; point éteint → rien */
  {
    const { ctx, p, err } = await ouvrir(b, { point: POINT });
    await p.waitForTimeout(500);
    ok(await p.evaluate(() => !document.getElementById("btn-notif").hidden && document.getElementById("point-notif").className === "orange"), "cloche : pastille orange");
    await p.click("#btn-notif"); await p.waitForTimeout(300);
    const t = n(await txt(p, "#corps-notifs"));
    ok(/Point Fortuneo : PRU à vérifier/.test(t) && /GOLD ne colle plus \(point du 09\/12\)/.test(t) && !/ESE ne/.test(t), "cloche : « 📍 Point Fortuneo : PRU à vérifier · GOLD ne colle plus (point du 09/12) » (" + t.slice(0, 200) + ")");
    ok(!/\d €/.test((t.match(/Point Fortuneo[^]*?refais le point/) || [""])[0]), "aucun montant dans l'alerte");
    await p.evaluate(() => { location.hash = "classement"; }); await p.waitForTimeout(300);
    await p.click("#btn-notif"); await p.waitForTimeout(200);
    await p.click('[data-notif-pt="pe"]'); await p.waitForTimeout(800);
    ok(await p.evaluate(s => { const e = document.querySelector(s); return !!e && e.classList.contains("ouvert") && !!e.querySelector("details.lx-pli[open]") && document.getElementById("notifs").hidden; }, envPe),
      "« Voir » : cloche fermée, Moi ouvert sur le PEA, bloc du point déplié");
    await p.click("#btn-notif"); await p.waitForTimeout(200);
    await p.click('[data-notif-tard="pointPea"]'); await p.waitForTimeout(300);
    ok(!/PRU à vérifier/.test(n(await txt(p, "#corps-notifs"))), "« Plus tard » : l'alerte disparaît jusqu'à demain");
    ok(!err.length, "0 erreur JS (cloche) " + JSON.stringify(err));
    await ctx.close();
  }
  {
    const { ctx, p, err } = await ouvrir(b, { point: POINT, pref: "defaut" });
    await p.click("#btn-notif"); await p.waitForTimeout(300);
    ok(!/PRU à vérifier/.test(n(await txt(p, "#corps-notifs"))), "point éteint (par défaut) : pas d'alerte dans la cloche");
    ok(!err.length, "0 erreur JS (cloche, point éteint) " + JSON.stringify(err));
    await ctx.close();
  }

  /* 7. point Linxea : verdict du prix de revient pendant la frappe */
  {
    const { ctx, p, err } = await ouvrir(b, { point: null });
    await deplier(p, envAv);
    await p.click(envAv + " [data-lx-ouvrir]"); await p.waitForTimeout(300);
    await p.fill("#lx-pv0", "600"); await p.dispatchEvent("#lx-pv0", "input"); await p.waitForTimeout(100);
    ok(/Tape aussi la valeur/.test(n(await txt(p, "#lx-dir0"))), "Linxea : plus-value sans valeur → « Tape aussi la valeur du fonds »");
    await p.fill("#lx-v0", "6 000"); await p.dispatchEvent("#lx-v0", "input"); await p.waitForTimeout(100);
    ok(/✓ même prix de revient que Moi/.test(n(await txt(p, "#lx-dir0"))), "Linxea : 6 000 − 600 = 5 400 = Moi → ✓ tout de suite");
    await p.fill("#lx-pv0", "620"); await p.dispatchEvent("#lx-pv0", "input"); await p.waitForTimeout(100);
    ok(/⚠ écart de 20 € avec le prix de revient de Moi \(5 400 €\)/.test(n(await txt(p, "#lx-dir0"))), "Linxea : plus-value 620 → « ⚠ écart de 20 € » tout de suite");
    ok(!err.length, "0 erreur JS (Linxea en direct) " + JSON.stringify(err));
    await ctx.close();
  }

  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI. Captures : " + CAP);
  process.exit(ko.length ? 1 : 0);
})();
