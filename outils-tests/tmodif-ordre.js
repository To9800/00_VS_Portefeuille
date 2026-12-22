/* Test (Théo, 21/12/2026 : « possibilité de Modifier l'ensemble des ordres ») · ✏️ Modifier un ordre enregistré, depuis Moi › + › Historique.
   1. SERVEUR (vrai code de portefeuille-epargne/commun/API.js, faux Apps Script, faux onglet Ordres inventé) : modifierOrdre_
      - même jour : la ligne est réécrite sur place, rien d'autre ne bouge ; un ordre importé du fichier (pas « saisi ici ») se modifie aussi ;
      - autre jour : la nouvelle version est rangée à sa date et l'ancienne retirée (même nombre de lignes, jamais deux fois, jamais zéro fois) ;
      - un achat réduit sous une vente qui vient après : refusé, rien n'est écrit ; ordre déjà changé ailleurs : refusé ;
      - « saisi ici » le reste sous sa nouvelle forme (toujours supprimable 7 jours).
   2. APPLI (Playwright, Google intercepté, fausses données) : fichier V15 → « Modifier » sur chaque ordre (même importé) ; formulaire sur place
      (date, parts, montant, frais) ; « Enregistrer » envoie l'ordre d'origine + la version corrigée ; montant vide → message, rien d'envoyé ;
      « Annuler » referme ; fichier V14 (pas encore mis à jour) → pas de bouton ; 0 erreur JS, 390 px, clair et sombre.
   Lancer : python3 -m http.server 8771 &  puis  node outils-tests/tmodif-ordre.js   (CAPTURES=dossier pour les captures) */
const fs = require("fs"), path = require("path"), vm = require("vm");
const PORT = process.env.PORT || 8771, RACINE = process.env.APP_SCRIPTS || path.join(__dirname, "..", "..", "app_scripts");
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d))); };

function serveur() {
  const API = fs.readFileSync(path.join(RACINE, "portefeuille-epargne", "commun", "API.js"), "utf8");
  const p2 = n => String(n).padStart(2, "0"), jour = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const fichier = { lignes: [
    [jour("2026-03-01"), "PEA Test", "Apport", "", "", 1000, ""],
    [jour("2026-03-02"), "PEA Test", "Achat", "DCAM", 100, 550, 1.5],
    [jour("2026-05-10"), "PEA Test", "Achat", "DCAM", 50, 300, ""],
    [jour("2026-06-15"), "PEA Test", "Vente", "DCAM", 120, 800, 2],
    [jour("2026-09-01"), "PEA Test", "Apport", "", "", 200, ""]] };
  const props = {};
  const feuille = {
    getLastRow: () => fichier.lignes.length + 1,
    getRange: (r, c, n, m) => ({
      getValues: () => { const out = []; for (let i = 0; i < n; i++) out.push((fichier.lignes[r - 2 + i] || ["", "", "", "", "", "", ""]).slice(c - 1, c - 1 + m)); return out; },
      setValues: v => { v.forEach((l, i) => { fichier.lignes[r - 2 + i] = l.slice(); }); } }),
    deleteRow: r => { fichier.lignes.splice(r - 2, 1); }
  };
  const ss = { getSpreadsheetTimeZone: () => "Europe/Paris", getSheetByName: n => n === "Ordres" ? feuille : null };
  const ctx = vm.createContext({ console, JSON, Math, Date, Number, String, Set, Array, Object, isFinite,
    SpreadsheetApp: { getActive: () => ss },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => props[k] || null, setProperty: (k, v) => { props[k] = v; }, deleteProperty: k => { delete props[k]; } }) },
    Utilities: { formatDate: (d, tz, f) => f === "dd/MM/yyyy" ? p2(d.getDate()) + "/" + p2(d.getMonth() + 1) + "/" + d.getFullYear() : d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()),
      parseDate: s => jour(s) } });
  vm.runInContext(API, ctx, { filename: "API.js" });
  // le référentiel (onglet Paramètres) et l'insertion rangée par date sont remplacés par des versions simples ; tout le reste est le vrai code
  ctx.__lignes = fichier.lignes;
  vm.runInContext(`noterSaisiePropre_ = () => {}; verifierColonnesOrdres_ = () => {}; onglet_ = (ss, n) => ss.getSheetByName(n);
    lireReferentiel_ = () => ({ enveloppes: [{ nom: "PEA Test", statut: "Ouvert", perimetre: "Portefeuille" }],
      types: [{ nom: "Achat", tresorerie: -1, quantite: 1 }, { nom: "Vente", tresorerie: 1, quantite: -1 }, { nom: "Apport", tresorerie: 1, quantite: 0 }],
      actifs: [{ code: "DCAM" }], cours: { DCAM: 6 } });
    insererLigne_ = (f, v) => { const L = __lignes; let i = L.findIndex(l => l[0] > v[0]); if (i < 0) i = L.length; L.splice(i, 0, v); return i + 2; };`, ctx);
  const sig = l => vm.runInContext("signature_(" + JSON.stringify([l[0].getFullYear() + "-" + p2(l[0].getMonth() + 1) + "-" + p2(l[0].getDate())].concat(l.slice(1))) + ")", ctx);
  const o = (ligne, l) => ({ ligne, date: l[0].getFullYear() + "-" + p2(l[0].getMonth() + 1) + "-" + p2(l[0].getDate()), enveloppe: l[1], type: l[2], actif: l[3], quantite: l[4] === "" ? null : l[4], montant: l[5], frais: l[6] === "" ? null : l[6] });
  const modif = (a, n) => vm.runInContext("modifierOrdre_(" + JSON.stringify(a) + "," + JSON.stringify(n) + ")", ctx);
  // 1. même jour : sur place
  props.saisies_app = JSON.stringify([{ s: sig(fichier.lignes[1]), t: Date.now() }]);
  const a1 = o(3, fichier.lignes[1]), avant = JSON.stringify(fichier.lignes.map((l, i) => i === 1 ? null : l));
  let r = modif(a1, { date: "2026-03-02", quantite: 100, montant: 555.5, frais: 1.5 });
  ok(fichier.lignes[1][5] === 555.5 && fichier.lignes[1][4] === 100 && JSON.stringify(fichier.lignes.map((l, i) => i === 1 ? null : l)) === avant && /ligne 3/.test(r.message),
    "Serveur · même jour : réécrit sur place (ligne 3), rien d'autre ne bouge", r);
  ok(JSON.parse(props.saisies_app)[0].s === sig(fichier.lignes[1]), "Serveur · « saisi ici » suit la nouvelle version (toujours supprimable 7 jours)");
  // 2. ordre importé (pas saisi ici), autre jour : rangé à sa date, l'ancien retiré
  const n0 = fichier.lignes.length, a2 = o(4, fichier.lignes[2]);
  r = modif(a2, { date: "2026-02-20", quantite: 50, montant: 300, frais: null });
  ok(fichier.lignes.length === n0 && fichier.lignes[0][5] === 300 && +fichier.lignes[0][0] === +jour("2026-02-20") && !fichier.lignes.some(l => +l[0] === +jour("2026-05-10")),
    "Serveur · ordre importé du fichier, déplacé au 20/02 : rangé à sa date, l'ancien retiré (même nombre de lignes)", fichier.lignes.map(l => l[5]));
  r = modif(o(2, fichier.lignes[0]), { date: "2026-06-01", quantite: 50, montant: 300, frais: null });
  ok(fichier.lignes.length === n0 && fichier.lignes.filter(l => l[5] === 300).length === 1 && +fichier.lignes[2][0] === +jour("2026-06-01"),
    "Serveur · déplacé vers plus tard (au-dessous de l'ancienne place) : une seule fois, bien rangé", fichier.lignes.map(l => l[5]));
  // 3. achat réduit sous la vente du 15/06 (achats 100 + 50 au 01/06) → achat du 02/03 à 50 < vente 120 : refus
  const instant = JSON.stringify(fichier.lignes);
  let refus = ""; try { modif(o(3, fichier.lignes[1]), { date: "2026-03-02", quantite: 50, montant: 280, frais: 1.5 }); } catch (e) { refus = e.message; }
  ok(/vendrait plus de parts/.test(refus) && JSON.stringify(fichier.lignes) === instant, "Serveur · achat réduit sous une vente qui suit : refusé, rien n'est écrit", refus);
  // 4. ordre déjà changé ailleurs
  refus = ""; try { modif(Object.assign(o(3, fichier.lignes[1]), { montant: 999 }), { date: "2026-03-02", quantite: 100, montant: 500, frais: null }); } catch (e) { refus = e.message; }
  ok(/introuvable/.test(refus) && JSON.stringify(fichier.lignes) === instant, "Serveur · ordre déjà modifié ailleurs : refusé, rien n'est écrit", refus);
  // 5. montant faux
  refus = ""; try { modif(o(3, fichier.lignes[1]), { date: "2026-03-02", quantite: 100, montant: -5, frais: null }); } catch (e) { refus = e.message; }
  ok(/positif/.test(refus) && JSON.stringify(fichier.lignes) === instant, "Serveur · montant négatif : refusé comme à la saisie", refus);
}

const ordre = (ligne, date, type, actif, q, m, app, frais) => ({ ligne, date, enveloppe: "PEA Test", type, actif: actif || "", quantite: q === undefined ? null : q, montant: m, frais: frais || null, app: !!app });
function moi(version) {
  const ref = { enveloppes: [{ nom: "PEA Test", regime: "PEA", perimetre: "Portefeuille", statut: "Ouvert" }],
    types: [{ nom: "Achat", tresorerie: -1, quantite: 1, flux: 0 }, { nom: "Vente", tresorerie: 1, quantite: -1, flux: 0 }, { nom: "Apport", tresorerie: 1, quantite: 0, flux: 1 }],
    actifs: [{ code: "DCAM", nom: "Monde" }], cours: { DCAM: 5.5 }, detenu: [{ env: "PEA Test", code: "DCAM", qte: 300, pru: 5 }],
    journal: [ordre(12, "2026-11-20", "Achat", "DCAM", 10, 55.5, true, 0.2), ordre(11, "2026-11-20", "Apport", "", undefined, 60, true), ordre(10, "2026-10-02", "Achat", "DCAM", 20, 110), ordre(9, "2026-09-01", "Apport", "", undefined, 1000)],
    raccourcis: [], journalSuite: 0 };   // comme le vrai fichier : la version est à la racine, pas dans ref
  return { ok: true, version, genere: "2026-11-25T10:00:00", majTexte: "", versusLie: false, anomalies: "", rappel: "", marches: "",
    synthese: { valeur: 2000, apports: 1800, gain: 200, gainPct: 0.1 }, indices: [], enveloppes: [{ nom: "PEA Test", type: "env", valeur: 1700, gain: 0, gainPct: 0, twr: 0 }],
    groupes: [], fiscalite: [], epargne: [], supports: [], histoAV: null, immo: [], versus: null, frais: [], moisParMois: [], cibles: null, objectif: null,
    parametres: { rappels: [] }, prets: null, alertes: [], perfLignes: null, historique: null, signal: null, ref };
}
const versus = { ok: true, genere: "2026-11-25T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie"], personnes: [{ nom: "Devlin", rows: [] }],
  marche: { indices: [], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: false, personnes: [] }, lignes: {}, premierMillion: null,
  session: { role: "perso", nom: "Devlin" }, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {} };

async function appli(b, theme, version) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", colorScheme: theme }), p = await ctx.newPage(), err = [], envois = [];
  p.on("pageerror", e => err.push(e.message));
  await p.clock.setFixedTime(new Date("2026-11-25T10:00:00"));
  await p.route("https://script.google.com/**", r => {
    const c = JSON.parse(r.request().postData() || "{}"), estMoi = /FAUXMOI/.test(r.request().url());
    if (estMoi && c.action && c.action !== "data") envois.push(c);
    let corps = estMoi ? moi(version) : versus;
    if (estMoi && c.action === "modifier") corps = { ok: true, message: "Ordre modifié (ligne " + c.ordre.ligne + ")." };
    r.fulfill({ contentType: "application/json", body: JSON.stringify(corps) });
  });
  await p.addInitScript(() => { localStorage.setItem("versus.cle", "cle-de-test"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1");
    localStorage.setItem("versus.moi.api", "https://script.google.com/macros/s/FAUXMOI/exec"); localStorage.setItem("versus.moi.cle", "cle-de-test"); localStorage.setItem("versus.etat", JSON.stringify({ ouverture: "moi" })); });
  await p.goto("http://localhost:" + PORT + "/index.html");
  await p.waitForFunction(() => window.Moi && document.querySelector("#v-moi [data-m-ong]"), null, { timeout: 20000 }).catch(() => {});
  await p.waitForTimeout(800);
  await p.evaluate(() => Moi.saisir()); await p.waitForTimeout(400); await p.evaluate(() => document.querySelectorAll(".tuto").forEach(x => x.remove()));
  await p.click('[data-m-pane="journal"]'); await p.waitForTimeout(300);
  const quoi = "fichier V" + version + " · " + theme;
  const nb = await p.evaluate(() => document.querySelectorAll("#m-pane-journal [data-modif]").length);
  if (version < 15) { ok(nb === 0, quoi + " · fichier pas encore mis à jour : pas de « Modifier », rien ne casse", nb); ok(!err.length, quoi + " · 0 erreur JS", err); await ctx.close(); return; }
  ok(nb === 4, quoi + " · « Modifier » sur chaque ordre, même ceux importés du fichier", nb);
  // l'achat importé du 02/10 (3e ligne)
  await p.click('#m-pane-journal [data-modif="2"]'); await p.waitForTimeout(250);
  const f = await p.evaluate(() => { const m = document.querySelector(".jmod"); const v = n => (m.querySelector('[name="' + n + '"]') || {}).value; return m && { date: v("date"), qte: v("qte"), montant: v("montant"), frais: v("frais"), h: [...m.querySelectorAll("input,button.btn")].map(x => x.getBoundingClientRect().height) }; });
  ok(f && f.date === "2026-10-02" && f.qte === "20" && f.montant === "110" && f.frais === "" && f.h.every(h => h >= 44), quoi + " · formulaire sur place, déjà rempli (date, parts, montant, frais), zones ≥ 44 px", f);
  if (process.env.CAPTURES) { await p.evaluate(() => document.querySelector(".jmod").scrollIntoView({ block: "center" })); await p.waitForTimeout(150); await p.screenshot({ path: process.env.CAPTURES + "/modifier-" + theme + ".png" }); }
  await p.fill('.jmod [name="montant"]', ""); await p.click("[data-modif-ok]"); await p.waitForTimeout(200);
  ok(!envois.some(c => c.action === "modifier") && await p.evaluate(() => !document.querySelector(".jmod-err").hidden), quoi + " · montant vide : message, rien d'envoyé");
  await p.fill('.jmod [name="montant"]', "112,40"); await p.fill('.jmod [name="frais"]', "0,5"); await p.fill('.jmod [name="date"]', "2026-10-03");
  await p.click("[data-modif-ok]"); await p.waitForTimeout(1200);
  const e = envois.filter(c => c.action === "modifier");
  ok(e.length === 1 && e[0].ordre.ligne === 10 && e[0].ordre.montant === 110 && e[0].nouveau.montant === 112.4 && e[0].nouveau.frais === 0.5 && e[0].nouveau.quantite === 20 && e[0].nouveau.date === "2026-10-03",
    quoi + " · « Enregistrer » envoie l'ordre d'origine (ligne 10) et sa version corrigée", e.map(x => x.nouveau));
  ok(await p.evaluate(() => !document.querySelector(".jmod")), quoi + " · après l'envoi, le formulaire se referme");
  await p.click('#m-pane-journal [data-modif="3"]'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => !document.querySelector('.jmod [name="qte"]')), quoi + " · un versement n'a pas de champ « Parts »");
  await p.click("[data-modif-non]"); await p.waitForTimeout(200);
  ok(await p.evaluate(() => !document.querySelector(".jmod")), quoi + " · « Annuler » referme sans rien envoyer");
  const larg = await p.evaluate(() => document.documentElement.scrollWidth); ok(larg <= 390, quoi + " · lisible à 390 px", larg);
  ok(!err.length, quoi + " · 0 erreur JS", err.slice(0, 3));
  await ctx.close();
}

(async () => {
  try { serveur(); } catch (e) { ok(false, "Serveur · test lancé (" + e.message + ")"); }
  const { chromium } = require("playwright");
  const b = await chromium.launch();
  for (const theme of ["light", "dark"]) await appli(b, theme, 15);
  await appli(b, "light", 14);
  await b.close();
  console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI");
  process.exit(ko.length ? 1 : 0);
})();
