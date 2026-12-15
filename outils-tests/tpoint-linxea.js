/* Test (10/12/2026, Théo, pour Kévin) · « 📍 point Linxea » : AFFICHAGE SEULEMENT.
   Moi valorise l'assurance-vie au cours du jour, Linxea à la valeur de part de J-1/J-2. On note de temps en temps ce qu'affiche Linxea :
   le solde total, la valeur de chaque fonds et (facultatif) sa plus-value. Moi affiche « 📍 Chez Linxea : X € au JJ/MM · estimé aujourd'hui Y € »
   sous le contrat, « Linxea : X € au JJ/MM · estimé ≈ … » sous chaque fonds (valeur Moi du jour + (Linxea − Moi au point)),
   et compare les prix de revient (valeur Linxea − plus-value Linxea) avec ceux de Moi (tolérance 1 €).
   Vérifié ici (oui/non) :
   - proposé si le fichier a l'enveloppe Linxea (data.pointLinxea) ; désactivé par défaut sauf parDefaut (Kévin) ; Oui / Non dans ⚙️ Réglages › 👤 Moi (11/12) ; rien pour une autre enveloppe ;
   - compact (11/12) : une ligne courte sous chaque fonds, bloc replié qu'on déplie ;
   - calculs du total et de chaque fonds ; ✓ / ⚠ / « à revérifier » des prix de revient ;
   - les totaux, lignes, PRU et plus-values affichés ne bougent pas ;
   - saisie : date par défaut = hier, valeur Moi lue dans l'historique (week-end → vendredi), fonds au prorata, total vide = somme des fonds,
     envoi { action: "pointAV", point: { env, date, total, moiTotal, fonds: { CODE: { linxea, moi, pv, cout } } } } et rien d'autre ;
   - serveur pas encore à jour (« Action inconnue ») : message gentil ; effacer : deux touchers, { point: null } ;
   - 0 erreur JS ; pas de débordement à 390 px ; captures 390 px clair et sombre (CAPTURES=dossier), avec un ⚠.
   Aucune vraie donnée : serveurs Google interceptés, chiffres inventés.
   Lancer depuis la racine du dépôt : python3 -m http.server 8885 &  puis  PORT=8885 node outils-tests/tpoint-linxea.js */
const path = require("path"), fs = require("fs"), { chromium } = require("playwright");
const PORT = process.env.PORT || 8771, CAP = process.env.CAPTURES || "/tmp";
const ko = [], ok = (c, t) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t); };

/* ---------- fausses données ---------- */
const versus = { ok: true, genere: "2026-12-10T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA"], personnes: [{ nom: "Testeur", rows: [] }],
  marche: { indices: [], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null,
  objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: false, personnes: [] }, lignes: {}, premierMillion: null,
  session: { role: "perso", nom: "Testeur" }, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {} };
// une ligne : plus-value = 10 % de la valeur → prix de revient = 90 % de la valeur
const L = (code, nom, valeur) => ({ code, nom, valeur, cours: 10, qte: valeur / 10, pru: 9 * 0.1 * 10, pv: valeur * 0.1, pvPct: 0.111, pct: 0.004, jour: valeur * 0.004, poids: 0.25 });
// relevés quotidiens inventés de l'assurance-vie (colonne v_av) : jours de semaine du 1er au 9 déc. 2026
const AV = { 20261201: 12100, 20261202: 12150, 20261203: 12180, 20261204: 12220, 20261207: 12260, 20261208: 12300, 20261209: 12345.67 };
const COLS = ["d", "v", "a", "ip", "isp", "inq", "pea", "cto", "av", "cr", "v_pea", "a_pea", "v_cto", "a_cto", "v_av", "a_av", "v_cr", "a_cr"];
const AV_ENV = "AV Linxea Avenir 2", VAL_PEA = 5000;
const FONDS = [["WLD", "MSCI World", 6000], ["XAD1", "Or", 2400], ["EMKT", "Émergents", 2500], ["MSE", "Euro Stoxx 50", 1500]], VAL_AV = 12400;
function moiDe(o) {
  o = o || {};
  const avNom = o.avNom || AV_ENV;
  return { ok: true, version: 14, genere: "2026-12-10T10:00:00", majTexte: "", versusLie: true, anomalies: "", rappel: "", marches: "",
    synthese: { valeur: VAL_AV + VAL_PEA, apports: 16000, gain: 1400, epargne: 0, jour: 50, jourPct: 0.003, latente: 1400, latentePct: 0.1 },
    indices: [], enveloppes: [{ nom: "PEA Fortuneo", type: "env", valeur: VAL_PEA, gain: 400, gainPct: 0.08, twr: 0.08 }, { nom: avNom, type: "env", valeur: VAL_AV, gain: 1000, gainPct: 0.09, twr: 0.09 }, { nom: "Portefeuille", type: "total", valeur: VAL_AV + VAL_PEA }],
    fiscalite: [], epargne: [], supports: [], histoAV: null, immo: [], versus: null, frais: [], moisParMois: [],
    groupes: [{ env: "PEA Fortuneo", total: { valeur: VAL_PEA, jour: 20, pct: 0.004, pv: 400, pvPct: 0.087 }, lignes: [L("ESE", "S&P 500", VAL_PEA)] },
      { env: avNom, total: { valeur: VAL_AV, jour: 30, pct: 0.0024, pv: 1240, pvPct: 0.111 }, lignes: FONDS.map(f => L(f[0], f[1], f[2])) }],
    perfLignes: {}, historique: { cols: COLS, rows: Object.keys(AV).map(d => { const r = COLS.map(() => null); r[0] = +d; r[1] = AV[d] + 4900; r[2] = 16000; r[3] = 100; r[14] = AV[d]; r[15] = 11000; r[10] = 4900; r[11] = 5000; return r; }) },
    cibles: null, objectif: null, pointLinxea: o.actif === false ? undefined : { enveloppe: AV_ENV, parDefaut: !!o.parDefaut }, pointAV: o.point === undefined ? null : o.point,
    parametres: { rappels: [], taux: {}, fondsEuros: {}, artema: { suivi: false }, appart: null }, prets: null, alertes: [], ref: { enveloppes: [], types: [], actifs: [], cours: {}, detenu: [], journal: [], raccourcis: [] }, signal: null };
}
// point du 9/12 : WLD prix de revient identique (✓), XAD1 écart de 25 € (⚠), EMKT sans plus-value (pas de contrôle), MSE non saisi
const POINT = { env: AV_ENV, date: "2026-12-09", total: 12302.4, moiTotal: 12345.67, saisi: "2026-12-10",
  fonds: { WLD: { linxea: 5980, moi: 5974, pv: 580, cout: 5400 }, XAD1: { linxea: 2390, moi: 2389.6, pv: 205, cout: 2160 }, EMKT: { linxea: 2490, moi: 2489.5, pv: null, cout: 2250 } } };

async function ouvrir(b, o) {
  o = o || {};
  const moi = moiDe(o), posts = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message));
  await p.clock.setFixedTime(new Date("2026-12-10T10:00:00"));
  await p.route("https://script.google.com/**", r => {
    const req = r.request(); let corps = null; try { corps = JSON.parse(req.postData() || "null"); } catch (e) { corps = null; }
    if (/FAUXMOI/.test(req.url()) && corps && corps.action === "pointAV") {
      posts.push(corps);
      if (o.ancien) return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: false, erreur: "format", message: "Action inconnue." }) });
      moi.pointAV = corps.point ? Object.assign({ saisi: "2026-12-10" }, corps.point) : null;   // le faux fichier garde le point, comme les Propriétés du script
      return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, message: corps.point ? "Point enregistré." : "Point effacé.", pointAV: moi.pointAV }) });
    }
    r.fulfill({ contentType: "application/json", body: JSON.stringify(/FAUXMOI/.test(req.url()) ? moi : versus) });
  });
  await p.addInitScript(pref => { localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1");
    localStorage.setItem("versus.moi.api", "https://script.google.com/macros/s/FAUXMOI/exec"); localStorage.setItem("versus.moi.cle", "x");
    if (pref && pref !== "defaut" && !localStorage.getItem("versus.moi.pref")) localStorage.setItem("versus.moi.pref", JSON.stringify(pref));
    localStorage.setItem("versus.etat", JSON.stringify({ ouverture: "moi" })); }, o.pref || { pointLx: true });   // 11/12 : activé sur l'appareil (sauf o.pref = "defaut" : on suit le fichier)
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForTimeout(3000);
  await p.evaluate(() => document.querySelectorAll(".tuto, .bulle-portrait, .revel").forEach(x => x.remove()));   // surprises du jeu (date figée) : hors sujet ici
  return { ctx, p, err, posts };
}
/* 15/12/2026 (Moi compact) : le PRU n'est plus sur la ligne de la liste mais dans son détail (Quantité × PRU) : on ouvre le détail, on le lit, on le referme */
const pruDetail = (p, sel) => p.evaluate(s => { const el = document.querySelector(s); if (!el) return ""; if (!el.querySelector(".m-ligne-det")) el.click(); const d = el.querySelector(".m-ligne-det"), t = d ? d.textContent.replace(/\s+/g, " ") : ""; if (d) el.click(); return t; }, sel);
const txt = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); return e ? e.innerText.replace(/\s+/g, " ").trim() : null; }, sel);
const envLx = '#v-moi [data-env-nom="' + AV_ENV + '"]', ligne = c => envLx + ' .m-l[data-code="' + c + '"]';
async function deplier(p) { await p.evaluate(s => { const e = document.querySelector(s); if (e && !e.classList.contains("ouvert")) e.querySelector(".nv-h").click(); }, envLx); await p.waitForTimeout(300); }
const debord = p => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
const n = s => String(s || "").replace(/[  ]/g, " ");

(async () => {
  fs.mkdirSync(CAP, { recursive: true });
  const b = await chromium.launch();

  /* 1. un point existe : affichage, calculs, contrôles des prix de revient, totaux inchangés, captures */
  for (const sombre of [false, true]) {
    const { ctx, p, err } = await ouvrir(b, { point: POINT, sombre });
    const nom = sombre ? "sombre" : "clair";
    await deplier(p);
    if (!sombre) {
      const res = n(await txt(p, envLx + " .lx-res"));
      ok(/Chez Linxea : 12 302 € au 09\/12/.test(res) && /estimé aujourd'hui 12 357 €/.test(res), "sous le total : « 📍 Chez Linxea : 12 302 € au 09/12 · estimé aujourd'hui 12 357 € » = 12 400 + (12 302,40 − 12 345,67) (" + res + ")");
      const som = n(await txt(p, envLx + " details.lx-pli > summary"));
      ok(/Point Linxea du 09\/12/.test(som) && /1 ✓ 1 ⚠/.test(som) && !(await p.evaluate(s => document.querySelector(s).open, envLx + " details.lx-pli")), "compact : bloc replié « 📍 Point Linxea du 09/12 … 1 ✓ 1 ⚠ » (" + som + ")");
      await p.click(envLx + " details.lx-pli > summary"); await p.waitForTimeout(150);
      const bloc = n(await txt(p, envLx + " .lx-pt"));
      ok(/Solde chez Linxea 12 302,40 €/.test(bloc) && /Suivi par Moi ce jour-là 12 345,67 €/.test(bloc) && /écart normal de −43 € \(−0,4 %\)/.test(bloc), "bloc : solde Linxea, valeur Moi du jour, « écart normal de −43 € (−0,4 %) »");
      ok(/Prix de revient des fonds 1 ✓ · 1 ⚠/.test(bloc), "bloc : résumé des prix de revient « 1 ✓ · 1 ⚠ »");
      ok(/ne change rien à tes ordres ni à tes totaux/.test(bloc), "le bloc dit que ce n'est qu'un repère");
      const w = n(await txt(p, ligne("WLD"))), x = n(await txt(p, ligne("XAD1"))), e = n(await txt(p, ligne("EMKT"))), m = n(await txt(p, ligne("MSE")));
      ok(/📍 Linxea 5 980 € → ≈ 6 006 €/.test(w), "WLD (compact) : « 📍 Linxea 5 980 € → ≈ 6 006 € » (6 000 + 5 980 − 5 974) (" + w.slice(0, 200) + ")");
      ok(/· ✓ prix de revient/.test(w), "WLD : ✓ prix de revient (5 980 − 580 = 5 400 = Moi)");
      ok(/⚠ prix de revient : écart 25 €/.test(x), "XAD1 (compact) : « ⚠ prix de revient : écart 25 € » (" + x.slice(0, 200) + ")");
      ok(/prix de revient différent de Linxea \(écart de 25 € : Moi 2 160 €, Linxea 2 185 €\) : vérifie tes ordres/.test(n(await p.getAttribute(ligne("XAD1") + " .lx-f", "title"))), "XAD1 : le texte complet reste au toucher long (title)");
      ok(/📍 Linxea 2 490 €/.test(e) && !/prix de revient/.test(e), "EMKT : valeur Linxea, sans contrôle (plus-value non saisie)");
      ok(!/Linxea/.test(m), "MSE : rien (fonds non saisi dans le point)");
      ok(/6 000/.test(w) && / × 9,00/.test(n(await pruDetail(p, ligne("WLD")))) && /\+600 €/.test(w), "WLD : valeur, PRU (dans son détail) et plus-value de Moi inchangés");
      const tete = n(await txt(p, envLx + " .nv-h")), tot = n(await txt(p, "#v-moi .nv-tot"));
      ok(/12 400 €/.test(tete) && !/12 357/.test(tete), "valeur de l'enveloppe inchangée (12 400 €)");
      ok(/17 400 €/.test(tot), "total Portefeuille inchangé (17 400 €)");
      ok(!(await debord(p)), "pas de débordement à 390 px (clair)");
    } else ok(!(await debord(p)), "pas de débordement à 390 px (sombre)");
    await p.setViewportSize({ width: 390, height: 1700 });   // capture : tout le bloc d'un coup (largeur téléphone inchangée)
    await p.evaluate(s => { document.querySelector(s).scrollIntoView({ block: "center" }); }, envLx); await p.waitForTimeout(400);
    await (await p.$(envLx)).screenshot({ path: path.join(CAP, "point-linxea-" + nom + ".png") });
    ok(!err.length, "0 erreur JS (point affiché, " + nom + ") " + JSON.stringify(err));
    await ctx.close();
  }

  /* 2. ordres modifiés depuis le point (prix de revient de Moi ≠ celui noté au point) : « à revérifier », pas de faux ⚠ */
  {
    const pt = JSON.parse(JSON.stringify(POINT)); pt.fonds.WLD.cout = 5000;
    const { ctx, p, err } = await ouvrir(b, { point: pt });
    await deplier(p);
    const w = n(await txt(p, ligne("WLD")));
    ok(/prix de revient à revérifier/.test(w) && !/✓|⚠/.test(w), "ordres changés depuis le point : « prix de revient à revérifier », ni ✓ ni ⚠");
    ok(!err.length, "0 erreur JS (ordres changés) " + JSON.stringify(err));
    await ctx.close();
  }

  /* 3. pas encore de point : saisie (date d'hier, valeur Moi lue dans l'historique, fonds au prorata, total = somme), envoi, effacement */
  {
    const { ctx, p, err, posts } = await ouvrir(b, { point: null });
    ok(!(await p.$(envLx + " .lx-res")) && !(await p.$(envLx + " .lx-f")), "sans point : rien sous l'en-tête ni sous les fonds");
    await deplier(p);
    ok(/Faire un point Linxea/.test(await txt(p, envLx + " .lx-pt")), "sans point : bouton « 📍 Faire un point Linxea »");
    await p.click(envLx + " [data-lx-ouvrir]"); await p.waitForTimeout(300);
    ok((await p.inputValue("#lx-date")) === "2026-12-09", "date proposée = hier (9 déc.)");
    ok(/12 345,67 €/.test(n(await txt(p, "#lx-moi"))), "« Valeur suivie par Moi ce jour-là » lue dans l'historique (12 345,67 €)");
    const cases = await p.evaluate(() => [...document.querySelectorAll(".lx-fd .lx-fn b")].map(x => x.textContent).join(","));
    ok(cases === "WLD,XAD1,EMKT,MSE", "une case par fonds détenu, avec son nom (" + cases + ")");
    await p.fill("#lx-date", "2026-12-06"); await p.dispatchEvent("#lx-date", "change"); await p.waitForTimeout(100);
    ok(/12 220,00 €/.test(n(await txt(p, "#lx-moi"))), "dimanche 6 déc. → relevé du vendredi 4 déc. (12 220,00 €)");
    await p.fill("#lx-date", "2026-11-01"); await p.dispatchEvent("#lx-date", "change"); await p.waitForTimeout(100);
    ok(/pas de relevé/.test(n(await txt(p, "#lx-moi"))), "date sans relevé : message clair, pas de chiffre inventé");
    await p.fill("#lx-date", "2026-12-09"); await p.dispatchEvent("#lx-date", "change");
    await p.fill("#lx-v0", "598"); await p.click(envLx + ' [data-lx-form] button[type="submit"]'); await p.waitForTimeout(200);
    ok(/WLD .*faute de frappe/.test(n(await txt(p, envLx + " .lx-form .alerte"))) && !posts.length, "valeur de fonds absurde (598 € au lieu de ~6 000) : refusée avant l'envoi");
    await p.fill("#lx-v0", "5 980"); await p.fill("#lx-pv0", "580"); await p.fill("#lx-v1", "2390,5"); await p.fill("#lx-v2", "2490"); await p.fill("#lx-v3", "1495");
    await p.click(envLx + ' [data-lx-form] button[type="submit"]'); await p.waitForTimeout(1500);
    const c = posts[0] || {}, pt = c.point || {}, f = pt.fonds || {};
    ok(c.action === "pointAV" && pt.env === AV_ENV && pt.date === "2026-12-09" && pt.total === 12355.5 && pt.moiTotal === 12345.67, "envoi : total vide = somme des fonds (12 355,50), moiTotal 12 345,67 (" + JSON.stringify(pt).slice(0, 160) + ")");
    ok(f.WLD && f.WLD.linxea === 5980 && f.WLD.pv === 580 && f.WLD.cout === 5400 && f.WLD.moi === 5973.71 && f.XAD1.pv === null && f.MSE.linxea === 1495, "fonds : { linxea, moi (au prorata : 6 000 × 12 345,67 / 12 400 = 5 973,71), pv, cout }");
    ok(Object.keys(c).sort().join(",") === "action,cle,point", "rien d'autre n'est envoyé (pas d'ordre, pas de total du portefeuille)");
    const res = n(await txt(p, envLx + " .lx-res"));
    ok(/Chez Linxea : 12 356 € au 09\/12/.test(res), "après enregistrement : le point s'affiche (" + res + ")");
    ok(/✓ prix de revient/.test(n(await txt(p, ligne("WLD")))), "après enregistrement : WLD ✓");
    await deplier(p); await p.click(envLx + " details.lx-pli > summary"); await p.waitForTimeout(150);
    await p.click(envLx + " [data-lx-effacer]"); await p.waitForTimeout(150);
    ok(posts.length === 1, "effacer : le 1er toucher demande confirmation, rien n'est envoyé");
    await p.click(envLx + " [data-lx-effacer]"); await p.waitForTimeout(1500);
    ok(posts.length === 2 && posts[1].point === null, "effacer : 2e toucher → { action: pointAV, point: null }");
    ok(!(await p.$(envLx + " .lx-res")), "après effacement : plus rien");
    ok(!err.length, "0 erreur JS (saisie, effacement) " + JSON.stringify(err));
    await ctx.close();
  }

  /* 4. fichier activé mais serveur pas encore à jour (« Action inconnue ») */
  {
    const { ctx, p, err, posts } = await ouvrir(b, { point: null, ancien: true });
    await deplier(p);
    await p.click(envLx + " [data-lx-ouvrir]"); await p.waitForTimeout(200);
    await p.fill("#lx-montant", "12300"); await p.click(envLx + ' [data-lx-form] button[type="submit"]'); await p.waitForTimeout(1200);
    const m = n(await txt(p, envLx + " .alerte"));
    ok(posts.length === 1 && /pas encore la mise à jour/.test(m) && /arrive très bientôt/.test(m), "serveur pas à jour : « … elle arrive très bientôt. Rien n'a été changé. »");
    ok(!err.length, "0 erreur JS (serveur pas à jour) " + JSON.stringify(err));
    await ctx.close();
  }

  /* 5. réservé : fichier qui ne l'active pas (tous sauf Kévin) → rien, même avec un point stocké ; autre enveloppe → rien */
  {
    const { ctx, p, err } = await ouvrir(b, { point: POINT, actif: false });
    await p.evaluate(() => document.querySelectorAll("#v-moi .nv-h").forEach(h => h.click())); await p.waitForTimeout(300);
    ok(!(await p.$("#v-moi .lx-res, #v-moi .lx-pt, #v-moi .lx-f")), "fichier sans « pointLinxea » : aucune trace du point Linxea");
    await p.evaluate(() => window.Moi.ouvrirMaj()); await p.waitForTimeout(500);
    ok(!(await p.$("[data-lx-pref]")), "Mon fichier : plus d'interrupteur (rangé dans les Réglages)");
    ok((await p.evaluate(() => window.Moi.points().length)) === 0, "Réglages : aucun point proposé");
    ok(!err.length, "0 erreur JS (non activé) " + JSON.stringify(err));
    await ctx.close();
  }
  {
    const { ctx, p, err } = await ouvrir(b, { point: POINT, avNom: "PER Autre" });
    await p.evaluate(() => document.querySelectorAll("#v-moi .nv-h").forEach(h => h.click())); await p.waitForTimeout(300);
    ok(!(await p.$("#v-moi .lx-res, #v-moi .lx-pt, #v-moi .lx-f")), "enveloppe qui n'est pas une assurance-vie Linxea : rien");
    ok((await p.evaluate(() => window.Moi.points().length)) === 0, "pas d'enveloppe Linxea : rien à régler dans les Réglages");
    ok(!err.length, "0 erreur JS (autre enveloppe) " + JSON.stringify(err));
    await ctx.close();
  }

  /* 6. désactivé par défaut ; Oui / Non dans ⚙️ Réglages › 👤 Moi ; activé d'office avec parDefaut (Kévin) */
  {
    const { ctx, p, err } = await ouvrir(b, { point: POINT, pref: "defaut" });
    await deplier(p);
    ok(!(await p.$("#v-moi .lx-res, #v-moi .lx-pt, #v-moi .lx-f")), "aucun choix fait : rien (désactivé par défaut)");
    await p.evaluate(() => ouvrirReglages()); await p.waitForTimeout(500); await p.click("#rg-t-profil"); await p.waitForTimeout(300);
    ok(/Point Linxea/.test(n(await txt(p, "#rg-points"))), "Réglages › 👤 Moi : « 📍 Points de contrôle · Point Linxea »");
    await p.click('#rg-points [data-pt-k="lx"][data-pt-v="1"]'); await p.waitForTimeout(300);
    await p.evaluate(() => { document.getElementById("reglages").hidden = true; }); await deplier(p);
    ok(!!(await p.$("#v-moi .lx-res")), "Oui → le point revient sous l'assurance-vie");
    ok(!err.length, "0 erreur JS (Réglages) " + JSON.stringify(err));
    await ctx.close();
  }
  {
    const { ctx, p, err } = await ouvrir(b, { point: POINT, pref: "defaut", parDefaut: true });
    ok(!!(await p.$("#v-moi .lx-res")), "parDefaut (Kévin) : affiché d'office");
    ok(!err.length, "0 erreur JS (parDefaut) " + JSON.stringify(err));
    await ctx.close();
  }

  /* 7. 🔔 cloche (11/12) : XAD1 ne colle plus → alerte orange (capture) */
  for (const sombre of [false, true]) {
    const { ctx, p, err } = await ouvrir(b, { point: POINT, sombre });
    await p.click("#btn-notif"); await p.waitForTimeout(400);
    const t = n(await txt(p, "#corps-notifs"));
    if (!sombre) ok(/Point Linxea : prix de revient à vérifier/.test(t) && /XAD1 ne colle plus \(point du 09\/12\)/.test(t), "cloche : « 📍 Point Linxea : prix de revient à vérifier · XAD1 ne colle plus » (" + t.slice(0, 160) + ")");
    await p.screenshot({ path: path.join(CAP, "point-cloche-" + (sombre ? "sombre" : "clair") + ".png") });
    ok(!err.length, "0 erreur JS (cloche) " + JSON.stringify(err));
    await ctx.close();
  }

  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI. Captures : " + CAP);
  process.exit(ko.length ? 1 : 0);
})();
