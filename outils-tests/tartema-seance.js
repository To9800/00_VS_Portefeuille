/* (base reprise de tartema-decalage.js) Test (11/12/2026, Théo : « je suis moins en négatif alors que l'indice a baissé ») · la valeur d'une part, publiée SANS date et avec retard,
   est rangée à la séance d'avant (week-ends sautés) : courbe, tableau « Mes points » (petite date « séance du »), « depuis le ».
   Ce qui est saisi ne change pas. Aucune vraie donnée : serveur Google intercepté, chiffres inventés.
   Lancer : python3 -m http.server 8771 &  puis  node outils-tests/tartema-decalage.js  (CAPTURES=dossier pour les images) */
const { chromium } = require("playwright");
const PORT = process.env.PORT || 8771;
let CAS = "dec", QUAND = "2026-12-12", SANS_INI = false, GEN = null, SE11 = "";
const AR = () => ({ suivi: true, initial: 1305.12, actuel: 1268.31, date: "2026-12-11", histo: [["2026-12-04", 1305.12], ["2026-12-07", 1290], ["2026-12-10", 1299.39], ["2026-12-11", 1268.31]].concat(SE11 ? [SE11] : []) });
const sup = [{ nom: "Fonds euros", investi: 20000, valeur: 20300 }, { nom: "Artema Décembre 2026", investi: 10000, valeur: 9790, pv: -210, pvPct: -0.021 }, { nom: "Total AV", investi: 30000, valeur: 30090 }];
const moi = () => ({ ok: true, version: 13, genere: "2026-12-10T10:00:00", majTexte: "", versusLie: true, anomalies: "", rappel: "", marches: "",
  synthese: { valeur: 50000, apports: 48000, gain: 2000, gainPct: 0.04, epargne: 10000 }, indices: [],
  enveloppes: [{ nom: "PEA", type: "env", valeur: 20000, gain: 300, gainPct: 0.01, twr: 0.01 }, { nom: "Assurance-vie", type: "env", valeur: 30090, gain: 90, gainPct: 0.003, twr: 0.003 }],
  groupes: [], fiscalite: [], epargne: [{ nom: "Livret A", solde: 10000, taux: 0.017 }, { nom: "Total épargne", solde: 10000 }],
  supports: sup, histoAV: { dates: [], ordres: GEN ? GEN.ordres : [["2026-08-19", "Achat", "ARTEMA", 10000], ["2026-08-31", "Relevé", "ARTEMA", 9990], ["2026-09-30", "Relevé", "ARTEMA", 10000], ["2026-12-07", "Relevé", "ARTEMA", 9800], ["2026-12-10", "Relevé", "ARTEMA", 9805], ["2026-12-11", "Relevé", "ARTEMA", 9900], ["2026-12-12", "Relevé", "ARTEMA", 9720]] }, immo: [], versus: null, frais: [], moisParMois: [], cibles: null, objectif: null,
  parametres: { rappels: [
    { nom: "Artema : niveau initial de l'indice", derniere: "saisi", prochaine: "", statut: "✓ Fait" },
    { nom: "Artema : niveau actuel de l'indice", derniere: "2026-12-04", prochaine: "2027-12-01", statut: CAS === "dec" ? "⚠ À faire" : "✓ À jour" },
    { nom: "Relevé Quintessa (Artema) de fin de mois (Ordres)", derniere: "2026-12-04", prochaine: CAS === "dec" ? "2027-12-01" : "2027-01-01", statut: "⚠ À faire" }],
    taux: { livretA: 0.017, ldds: 0.017, lep: 0.025 }, fondsEuros: {}, artema: AR(), appart: null },
  prets: null, alertes: [], perfLignes: null, historique: null, ref: { enveloppes: [{ nom: "AV Quintessa Banque Pop." }], actifs: [], journal: [] }, signal: null });
const versus = { ok: true, genere: "2026-12-10T10:00:00", majTexte: "", enveloppes: ["Portefeuille"], personnes: [{ nom: "Théo", rows: [] }],
  marche: { indices: [], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: false, personnes: [] }, lignes: {}, premierMillion: null,
  session: { role: "perso", nom: "Théo" }, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {} };
async function page(b, theme, posts) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", locale: "fr-FR", colorScheme: theme === "sombre" ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message));
  await p.clock.setFixedTime(new Date(QUAND + "T10:00:00"));
  await p.route("https://script.google.com/**", r => {
    const d = r.request().postData() || "";
    if (/FAUXMOI/.test(r.request().url()) && !/"action":"data"/.test(d) && r.request().method() === "POST") { posts.push(JSON.parse(d)); return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true }) }); }
    return r.fulfill({ contentType: "application/json", body: JSON.stringify(/FAUXMOI/.test(r.request().url()) ? moi() : versus) });
  });
  await p.addInitScript(() => { localStorage.setItem("versus.cle", "c"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1"); localStorage.setItem("versus.bullePortrait", "1");
    localStorage.setItem("versus.moi.api", "https://script.google.com/macros/s/FAUXMOI/exec"); localStorage.setItem("versus.moi.cle", "c"); localStorage.setItem("versus.etat", JSON.stringify({ ouverture: "moi" })); });
  await p.goto("http://localhost:" + PORT + "/index.html");
  await p.waitForFunction(() => window.Moi && document.querySelector("#v-moi [data-m-ong]"), null, { timeout: 20000 }).catch(() => {});
  await p.waitForTimeout(1800);
  return { p, ctx, err };
}
function genere() {
  const jours = []; for (let d = new Date("2027-01-25T12:00:00"); jours.length < 20; d.setDate(d.getDate() + 1)) if (d.getDay() % 6) jours.push(d.toISOString().slice(0, 10));
  const c = {}; let v = 1290; jours.forEach((d, i) => { v = v * (1 + Math.sin(i * 2.3) * 0.012 + (i % 3 - 1) * 0.006); c[d] = Math.round(v * 100) / 100; });
  const saisies = jours.slice(4, 16), histo = [["2026-12-04", 1305.12]], ordres = [["2026-08-19", "Achat", "ARTEMA", 10000]];
  saisies.forEach(d => { const i = jours.indexOf(d); histo.push([d, c[jours[i - 1]]]); ordres.push([d, "Relevé", "ARTEMA", Math.round(10000 * c[jours[i - 2]] / 1305.12)]); });
  const der = saisies[saisies.length - 1];
  return { ar: { suivi: true, initial: 1305.12, actuel: histo[histo.length - 1][1], date: der, histo }, ordres, quand: der };
}
const path = require("path"), DOSSIER = process.env.CAPTURES || "";

/* Test (12/12/2026, Théo) · Point Artema plus clair :
   1) les points d'avant le 10/12 ne s'affichent plus (31/08, 30/09, 07/12), le fichier n'est pas touché ;
   2) le niveau de l'indice se note avec la date « au … » écrite par Natixis (un samedi, ce n'est pas la veille) : envoyée au serveur ;
   3) renoter un niveau déjà connu pour la même date → avertissement « inutile de le renoter » ;
   4) une date « au … » enregistrée par le serveur (3e valeur) est celle affichée sous l'indice dans « Mes points ».
   Lancer : python3 -m http.server 8771 &  puis  node outils-tests/tartema-seance.js  (CAPTURES=dossier pour les images) */
(async () => {
  const b = await chromium.launch(), ko = [], ok = (c, t) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t); };
  for (const theme of ["clair", "sombre"]) {
    SE11 = ""; const posts = [];
    const { p, ctx, err } = await page(b, theme, posts);
    const ouvrirArt = async () => { await p.evaluate(() => { document.querySelectorAll('.revel').forEach(e => e.remove()); const t = document.querySelector('#v-moi [data-m-ong="patrimoine"]'); if (t) t.click(); }); await p.waitForTimeout(600);
      await p.evaluate(() => { const a = document.querySelector('#v-moi [data-m-aller="artema"]'); if (a) a.click(); });
      await p.waitForFunction(() => document.querySelector(".art-journal"), null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(400);
      return p.evaluate(() => { document.querySelectorAll(".art-journal").forEach(d => d.open = true); return { rows: [...document.querySelectorAll(".art-jt tr")].slice(1).map(tr => tr.innerText.replace(/\s+/g, " ")), aide: (document.querySelector(".art-journal") || {}).innerText || "" }; }); };
    const r = await ouvrirArt();
    ok(r.rows.length === 3 && /^12\/12/.test(r.rows[0]) && /^10\/12/.test(r.rows[2]), theme + " · Mes points : seulement 12/12, 11/12, 10/12 (" + r.rows.map(x => x.slice(0, 5)).join(" ") + ")");
    ok(!r.rows.some(x => /^(07\/12|30\/09|31\/08)/.test(x)), theme + " · les points du 31/08, 30/09 et 07/12 sont masqués");
    ok(/1\s?268,31 séance 10\/12/.test(r.rows[1] || ""), theme + " · l'indice noté le 11/12 reste à la séance du 10/12 (" + (r.rows[1] || "") + ")");
    if (DOSSIER) { await p.evaluate(() => { const j = document.querySelector(".art-journal"); if (j) j.scrollIntoView({ block: "start" }); }); await p.waitForTimeout(300); await p.screenshot({ path: path.join(DOSSIER, "artema-points-" + theme + ".png") }); }
    // le formulaire, un samedi : la date proposée est la séance d'avant (11/12), on la corrige en 10/12 comme sur Natixis
    await p.evaluate(() => { const x = document.querySelector("[data-art-point]"); if (x) x.click(); }); await p.waitForSelector("#pa-seance", { timeout: 8000 }).catch(() => {});
    const f0 = await p.evaluate(() => ({ se: ($f = id => document.getElementById(id), $f("pa-seance") || {}).value, aide: (document.querySelector("#pa-niveau") || {}).parentNode ? document.querySelector("#pa-niveau").parentNode.innerText : "", lab: (document.querySelector('label[for="pa-seance"]') || {}).innerText || "" }));
    ok(f0.se === "2026-12-11" && /Natixis/.test(f0.lab), theme + " · case « Niveau au » proposée au 11/12, à corriger d'après Natixis (" + f0.se + ")");
    ok(/au 10\/12\/2026 \(noté le 11\/12\/2026\)/.test(f0.aide) && /Ne le renote que si/.test(f0.aide), theme + " · dernier niveau : « au 10/12 (noté le 11/12) » (" + f0.aide.split("\n")[0] + ")");
    const tape = async (id, v) => { await p.fill("#" + id, v); await p.dispatchEvent("#" + id, "input"); await p.waitForTimeout(150); };
    await tape("pa-niveau", "1268,31"); await tape("pa-seance", "2026-12-10");
    const f1 = await p.evaluate(() => (document.getElementById("pa-alertes") || {}).innerText || "");
    ok(/déjà le niveau au 10\/12\/2026/.test(f1) && /inutile de le renoter/.test(f1), theme + " · même date que la dernière fois → « inutile de le renoter » (" + f1.replace(/\n/g, " ") + ")");
    if (DOSSIER) await p.screenshot({ path: path.join(DOSSIER, "artema-deja-" + theme + ".png") });
    await tape("pa-niveau", "1270,5"); await tape("pa-seance", "2026-12-11");
    const f2 = await p.evaluate(() => ({ al: (document.getElementById("pa-alertes") || {}).innerText || "", ph: (document.getElementById("pa-phrase") || {}).innerText || "" }));
    ok(!/renoter/.test(f2.al) && /au 11\/12\/2026 \(date de Natixis\)/.test(f2.ph), theme + " · nouvelle date : plus d'avertissement, phrase « au 11/12 (date de Natixis) » (" + f2.ph + ")");
    await tape("pa-seance", "2026-12-12");
    const f3 = await p.evaluate(() => (document.getElementById("pa-alertes") || {}).innerText || "");
    ok(/Pas de bourse le 12\/12\/2026/.test(f3), theme + " · un samedi en date « au » → « Pas de bourse » (" + f3.replace(/\n/g, " ") + ")");
    await tape("pa-seance", "2026-12-11");
    if (DOSSIER) { await p.evaluate(() => { const f = document.querySelector("#m-pa .feuille"); if (f) f.scrollTop = 9999; }); await p.waitForTimeout(200); await p.screenshot({ path: path.join(DOSSIER, "artema-saisie-" + theme + ".png") }); }
    await p.click("#pa-envoyer"); await p.waitForTimeout(400);
    if (await p.$("#pa-envoyer.arme")) { await p.click("#pa-envoyer"); }
    await p.waitForTimeout(1200);
    const pa = posts.find(x => x.action === "artema");
    ok(pa && pa.seance === "2026-12-11" && pa.date === "2026-12-12" && Math.abs(pa.niveau - 1270.5) < 1e-6, theme + " · envoyé au fichier : niveau, jour de saisie ET date « au » (" + JSON.stringify(pa || null) + ")");
    ok(err.length === 0, theme + " · 0 erreur JS " + JSON.stringify(err));
    await ctx.close();
    // une date « au » enregistrée par le serveur (3e valeur) est bien utilisée
    SE11 = ["2026-12-12", 1270.5, "2026-12-09"];
    const q = await page(b, theme, []); const pp = q.p;
    const r2 = await (async () => { await pp.evaluate(() => { document.querySelectorAll('.revel').forEach(e => e.remove()); const t = document.querySelector('#v-moi [data-m-ong="patrimoine"]'); if (t) t.click(); }); await pp.waitForTimeout(600);
      await pp.evaluate(() => { const a = document.querySelector('#v-moi [data-m-aller="artema"]'); if (a) a.click(); }); await pp.waitForFunction(() => document.querySelector(".art-journal"), null, { timeout: 15000 }).catch(() => {});
      await pp.waitForTimeout(400);
      return pp.evaluate(() => { document.querySelectorAll(".art-journal").forEach(d => d.open = true); return [...document.querySelectorAll(".art-jt tr")].slice(1).map(tr => tr.innerText.replace(/\s+/g, " ")); }); })();
    ok(/^12\/12.*1\s?270,5\d? séance 09\/12/.test(r2[0] || ""), theme + " · date « au » du fichier affichée sous l'indice (" + (r2[0] || "") + ")");
    ok(q.err.length === 0, theme + " · 0 erreur JS (date du fichier) " + JSON.stringify(q.err));
    await q.ctx.close();
  }
  await b.close();
  console.log(ko.length ? "\n❌ " + ko.length + " contrôle(s) NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
