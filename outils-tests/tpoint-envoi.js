/* Test · 30/12/2026 (Théo : « fais pareil pour le Point PEA et les réglages ») : point PEA, point Linxea et réglages se ferment tout de suite,
   l'envoi continue derrière, une écriture à la fois ; un refus rend la saisie. Serveurs interceptés, chiffres inventés.
   Lancer : python3 -m http.server 8771 &  puis  node outils-tests/tpoint-envoi.js */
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
    parametres: { rappels: [{ nom: "Taux des livrets (bloc ci-contre)", derniere: "2026-08-01", prochaine: "2027-02-01", statut: "✓ À jour" }, { nom: "Valeur de l'appartement (fixe)", derniere: "prix", prochaine: "", statut: "—" }], taux: { date: "2026-08-01", livretA: .017, ldds: .017, lep: .025 }, fondsEuros: {}, artema: { suivi: false }, appart: { prix: 200000 } }, prets: null, alertes: [], ref: { enveloppes: [], types: [], actifs: [], cours: {}, detenu: [], journal: [], raccourcis: [] }, signal: null };
}
// point du 9/12 : ESE même PRU (✓), GOLD PRU différent (⚠), LQQ non saisi
const POINT = { env: PEA_ENV, date: "2026-12-09", total: 4980, moiTotal: 4990, saisi: "2026-12-10",
  lignes: { ESE: { val: 2990, moi: 2994, pru: 9, pruMoi: 9 }, GOLD: { val: 1495, moi: 1497, pru: 9.5, pruMoi: 9 } } };

async function ouvrir(b, o) {
  o = o || {};
  const moi = moiDe(o), posts = [], E = { n: 0, max: 0 };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message));
  await p.clock.install({ time: new Date("2026-12-10T10:00:00") }); await p.clock.resume();
  await p.route("https://script.google.com/**", async r => {
    const req = r.request(); let corps = null; try { corps = JSON.parse(req.postData() || "null"); } catch (e) { corps = null; }
    if (/FAUXMOI/.test(req.url()) && corps && corps.action !== "data" && req.method() === "POST") { posts.push(corps); E.n++; E.max = Math.max(E.max, E.n); const x = await o.rep(corps, posts.length, moi); E.n--; return r.fulfill({ contentType: "application/json", body: JSON.stringify(x) }).catch(() => {}); }
    r.fulfill({ contentType: "application/json", body: JSON.stringify(/FAUXMOI/.test(req.url()) ? moi : versus) });
  });
  // par défaut les deux points sont ACTIVÉS sur l'appareil (o.pref === "defaut" : aucun choix fait, on suit le fichier)
  await p.addInitScript(pref => { if (pref) localStorage.setItem("versus.moi.pref", JSON.stringify({ pointLx: true, pointPea: true })); localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1");
    localStorage.setItem("versus.moi.api", "https://script.google.com/macros/s/FAUXMOI/exec"); localStorage.setItem("versus.moi.cle", "x");
    localStorage.setItem("versus.etat", JSON.stringify({ ouverture: "moi" })); }, o.pref !== "defaut");
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForTimeout(3000);
  await p.evaluate(() => document.querySelectorAll(".tuto, .bulle-portrait, .revel").forEach(x => x.remove()));
  return { E, ctx, p, err, posts };
}
/* 15/12/2026 (Moi compact) : le PRU n'est plus sur la ligne de la liste mais dans son détail (Quantité × PRU) : on ouvre le détail, on le lit, on le referme */
const pruDetail = (p, sel) => p.evaluate(s => { const el = document.querySelector(s); if (!el) return ""; if (!el.querySelector(".m-ligne-det")) el.click(); const d = el.querySelector(".m-ligne-det"), t = d ? d.textContent.replace(/\s+/g, " ") : ""; if (d) el.click(); return t; }, sel);
const txt = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); return e ? e.innerText.replace(/\s+/g, " ").trim() : null; }, sel);
const envPe = '#v-moi [data-env-nom="' + PEA_ENV + '"]', envAv = '#v-moi [data-env-nom="' + AV_ENV + '"]', ligne = c => envPe + ' .m-l[data-code="' + c + '"]';
const deplierPoints = p => p.evaluate(() => document.querySelectorAll("#v-moi details.lx-pli").forEach(d => { d.open = true; }));
async function deplier(p, sel) { await p.evaluate(s => { const e = document.querySelector(s); if (e && !e.classList.contains("ouvert")) e.querySelector(".nv-h").click(); }, sel || envPe); await p.waitForTimeout(300); }
const debord = p => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
const n = s => String(s || "").replace(/[  ]/g, " ");

const pause = ms => new Promise(f => setTimeout(f, ms)), bulle = p => p.evaluate(() => (document.getElementById("toast") || {}).innerText || "");
const REFUS = { ok: false, erreur: "saisie", message: "Refus d'essai." };
const taux = async (p, la) => { await p.evaluate(() => window.Moi.ouvrirMaj()); await p.waitForTimeout(400); await p.click('[data-rap="taux"]'); await p.fill("#r-date", "2027-02-01"); await p.fill("#r-la", la); await p.click('form[data-form="taux"] button[type="submit"]'); };
const cas = {
  async pea(b, sombre) {
    let refuse = false; const nom = sombre ? "sombre" : "clair";
    const { E, ctx, p, err, posts } = await ouvrir(b, { point: null, sombre, rep: async (c, n, moi) => { await pause(1500); if (refuse) return REFUS; moi.pointPEApt = c.point; return { ok: true, message: "Point enregistré.", pointPEApt: c.point }; } });
    await deplier(p); await p.click(envPe + " [data-pe-ouvrir]"); await p.waitForTimeout(200); await p.fill("#pe-montant", "5010");
    await p.click(envPe + ' [data-pe-form] button[type="submit"]'); await p.waitForTimeout(300);
    ok(!(await p.$("[data-pe-form]")) && /5 010 €/.test(n(await txt(p, envPe + " .lx-res"))) && /envoi à ton fichier/.test(await bulle(p)), nom + " · point PEA : fermé tout de suite, le solde déjà affiché");
    await p.screenshot({ path: path.join(CAP, "pea-envoi-" + nom + ".png") }); await p.waitForTimeout(2200);
    ok(/Point enregistré/.test(await bulle(p)) && await p.evaluate(() => !Object.keys(localStorage).some(k => /ptBrouillon/.test(k))), nom + " · … puis confirmé, plus rien en attente");
    refuse = true; await deplier(p).catch(() => {}); if (!(await p.$(envPe + " [data-pe-ouvrir]"))) await deplier(p);
    await p.evaluate(e => { const d = document.querySelector(e + " details.lx-pli"); if (d) d.open = true; }, envPe); await p.click(envPe + " [data-pe-ouvrir]"); await p.waitForTimeout(200); await p.fill("#pe-montant", "5022"); await p.fill("#pe-pru0", "9,1");
    await p.click(envPe + ' [data-pe-form] button[type="submit"]'); await p.waitForTimeout(2200);
    ok(await p.$("[data-pe-form]") && await p.inputValue("#pe-montant") === "5022" && await p.inputValue("#pe-pru0") === "9,1" && /Refus d'essai.*Tes chiffres sont gardés/.test(n(await txt(p, envPe + " .lx-form .alerte"))), nom + " · refusé : le formulaire revient avec les chiffres tapés");
    await p.screenshot({ path: path.join(CAP, "pea-refus-" + nom + ".png") });
    await p.click("[data-pe-annuler]"); await p.waitForTimeout(200); ok(/5 010 €/.test(n(await txt(p, envPe + " .lx-res"))), nom + " · … et l'ancien point est toujours là");
    ok(!err.length, nom + " · 0 erreur JS (PEA) " + err); await ctx.close();
  },
  async reglages(b, sombre) {
    let refuse = false; const nom = sombre ? "sombre" : "clair";
    const { E, ctx, p, err, posts } = await ouvrir(b, { point: null, sombre, rep: async (c, k, moi) => { await pause(1200); if (refuse) return REFUS; if (c.action === "taux") moi.parametres.taux = { date: c.date, livretA: c.livretA, ldds: c.ldds, lep: c.lep }; if (c.action === "alertes") moi.alertes = c.alertes; if (c.action === "appart") moi.parametres.appart = { prix: c.prix }; return { ok: true, message: "Enregistré." }; } });
    await taux(p, "1,5"); await p.waitForTimeout(250);
    ok(!(await p.$('form[data-form="taux"]')) && /Livret A 1,50/.test(n(await txt(p, '[data-reg="taux"]'))) && /Taux des livrets : envoi/.test(await bulle(p)), nom + " · taux : refermé tout de suite, la nouvelle valeur affichée");
    await p.screenshot({ path: path.join(CAP, "taux-envoi-" + nom + ".png") });
    await p.click('[data-rap="appart"]'); await p.fill("#r-prix", "210000"); await p.click('form[data-form="appart"] button[type="submit"]'); await p.waitForTimeout(3600);
    ok(posts.map(x => x.action).join() === "taux,appart" && E.max === 1, nom + " · deux réglages à la suite : envoyés l'un après l'autre, jamais ensemble (" + posts.map(x => x.action).join() + ")");
    ok(/210 000 €/.test(n(await txt(p, '[data-reg="appart"]'))) && /1,50/.test(n(await txt(p, '[data-reg="taux"]'))), nom + " · les deux valeurs restent après la relecture");
    refuse = true; await p.click('[data-rap="taux"]'); await p.fill("#r-date", "2027-02-01"); await p.fill("#r-la", "1,4"); await p.click('form[data-form="taux"] button[type="submit"]'); await p.waitForTimeout(2200);
    ok(await p.inputValue("#r-la") === "1,4" && /Refus d'essai/.test(n(await txt(p, 'form[data-form="taux"] .alerte'))) && /1,50/.test(n(await txt(p, '[data-reg="taux"]'))), nom + " · refusé : le réglage se rouvre avec ta saisie, l'ancienne valeur revient");
    await p.screenshot({ path: path.join(CAP, "taux-refus-" + nom + ".png") });
    ok(await p.evaluate(() => !Object.keys(localStorage).some(k => /regAttente/.test(k))), nom + " · plus rien en attente"); ok(!err.length, nom + " · 0 erreur JS (réglages) " + err); await ctx.close();
  },
  async ferme(b) {
    const { ctx, p, err } = await ouvrir(b, { point: null, rep: async () => { await pause(1000); return REFUS; } });
    await taux(p, "1,5"); await p.waitForTimeout(150); await p.evaluate(() => { document.getElementById("m-saisie").hidden = true; }); await p.waitForTimeout(1700);
    ok(/Taux des livrets : pas enregistré/.test(await bulle(p)) && !(await p.evaluate(() => { const z = document.getElementById("m-saisie"); return !z.hidden; })), "fenêtre fermée avant le refus : un message le dit, rien ne s'ouvre tout seul (" + (await bulle(p)).split("\n")[0] + ")");
    ok(!err.length, "0 erreur JS (fermé) " + err); await ctx.close();
  } };
(async () => {
  const b = await chromium.launch();
  await Promise.all([cas.pea(b, false), cas.reglages(b, false), cas.ferme(b)]); await Promise.all([cas.pea(b, true), cas.reglages(b, true)]);
  await b.close(); console.log(ko.length ? "❌ " + ko.length + " NON" : "Tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
