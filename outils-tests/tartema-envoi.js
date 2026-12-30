/* Test · 30/12/2026 (Théo : « pourquoi l'enregistrement est très long ? » / « Le fichier est occupé ») · le Point Artema part en un envoi,
   la fenêtre se ferme tout de suite, l'appli réessaie toute seule, et une saisie refusée n'est jamais perdue. Aucune vraie donnée.
   Lancer : python3 -m http.server 8771 &  puis  node outils-tests/tartema-envoi.js */
const { chromium } = require("playwright");
const PORT = process.env.PORT || 8771;
let VERSION = 18, CAS = "jan", QUAND = "2027-01-02", SANS_INI = false;
const AR = () => ({ suivi: true, initial: SANS_INI ? null : 1305.12, actuel: 1299.12, date: "2026-12-04", histo: [["2026-12-04", 1299.12]] });
const sup = [{ nom: "Fonds euros", investi: 20000, valeur: 20300 }, { nom: "Artema Décembre 2026", investi: 10000, valeur: 9790, pv: -210, pvPct: -0.021 }, { nom: "Total AV", investi: 30000, valeur: 30090 }];
const moi = () => ({ ok: true, version: VERSION, genere: "2026-12-10T10:00:00", majTexte: "", versusLie: true, anomalies: "", rappel: "", marches: "",
  synthese: { valeur: 50000, apports: 48000, gain: 2000, gainPct: 0.04, epargne: 10000 }, indices: [],
  enveloppes: [{ nom: "PEA", type: "env", valeur: 20000, gain: 300, gainPct: 0.01, twr: 0.01 }, { nom: "Assurance-vie", type: "env", valeur: 30090, gain: 90, gainPct: 0.003, twr: 0.003 }],
  groupes: [], fiscalite: [], epargne: [{ nom: "Livret A", solde: 10000, taux: 0.017 }, { nom: "Total épargne", solde: 10000 }],
  supports: sup, histoAV: { dates: [], ordres: [["2026-08-19", "Achat", "ARTEMA", 10000], ["2026-12-07", "Relevé", "ARTEMA", 9790]] }, immo: [], versus: null, frais: [], moisParMois: [], cibles: null, objectif: null,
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

const path = require("path"), DOSSIER = process.env.CAPTURES || "";
const ATT = { ecrit: null };
async function page(b, theme, rep, avant) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", colorScheme: theme === "sombre" ? "dark" : "light", deviceScaleFactor: 2 }), p = await ctx.newPage(), err = [], posts = [], E = { n: 0, max: 0 };
  p.on("pageerror", e => err.push(e.message));
  await p.route("https://script.google.com/**", async r => {
    const u = r.request().url(), d = r.request().postData() || "", J = o => r.fulfill({ contentType: "application/json", body: JSON.stringify(o) }).catch(() => {});
    if (/FAUXMOI/.test(u) && !/"action":"data"/.test(d) && r.request().method() === "POST") { const c = JSON.parse(d); posts.push(c); E.n++; E.max = Math.max(E.max, E.n); const x = await rep(c, posts.length); E.n--; return J(x); }
    return J(/FAUXMOI/.test(u) ? (ATT.ecrit ? ATT.ecrit(moi()) : moi()) : versus);
  });
  await p.addInitScript(x => { localStorage.setItem("versus.cle", "c"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1");
    localStorage.setItem("versus.moi.api", "https://script.google.com/macros/s/FAUXMOI/exec"); localStorage.setItem("versus.moi.cle", "c"); localStorage.setItem("versus.etat", JSON.stringify({ ouverture: "moi" }));
    if (x && !sessionStorage.getItem("mis")) { sessionStorage.setItem("mis", "1"); localStorage.setItem("versus.moi.paAttente.moi", JSON.stringify(x)); localStorage.setItem("versus.moi.paAttente.Théo", JSON.stringify(x)); } }, avant || null);
  const t = new Date(QUAND + "T10:00:00"); await p.clock.install({ time: t }); await p.clock.resume();
  await p.goto("http://localhost:" + PORT + "/index.html");
  await p.waitForFunction(() => window.Moi && document.querySelector("#v-moi [data-m-ong]"), null, { timeout: 20000 }).catch(() => {});
  await p.addStyleTag({ content: ".tuto{display:none!important}" });   // la fenêtre « Ce mois-ci » du 1er du mois n'est pas le sujet
  await p.waitForTimeout(1500);
  return { p, ctx, err, posts, E };
}
const pause = ms => new Promise(f => setTimeout(f, ms));
const vue = p => p.evaluate(() => ({ ouvert: !!(document.getElementById("m-pa") && !document.getElementById("m-pa").hidden), toast: (document.getElementById("toast") || {}).innerText || "", al: (document.getElementById("pa-alertes") || {}).innerText || "", v: (document.getElementById("pa-valeur") || {}).value, n: (document.getElementById("pa-niveau") || {}).value, q: (document.getElementById("pa-parts") || {}).value }));
async function saisir(p) {
  await p.evaluate(() => document.querySelector("#v-moi [data-af-faire]").click()); await p.waitForSelector("#pa-valeur");
  await p.fill("#pa-valeur", "97,84"); await p.fill("#pa-parts", "100,2"); await p.fill("#pa-niveau", "1310,5"); await p.fill("#pa-seance", "2026-12-31");
}
async function envoyer(p) { await p.click("#pa-envoyer"); await p.waitForTimeout(80); const reste = await p.evaluate(() => { const d = document.getElementById("m-pa"); return !d.hidden; }); if (reste) await p.click("#pa-envoyer"); }
(async () => {
  const b = await chromium.launch(), ko = [], ok = (c, t) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t); };
  for (const theme of ["clair", "sombre"]) {
    QUAND = "2027-01-02"; VERSION = 18; ATT.ecrit = null;
    let { p, ctx, err, posts, E } = await page(b, theme, async () => { await pause(3000); return { ok: true, message: "ok" }; });
    await saisir(p); await envoyer(p); await p.waitForTimeout(200); let v = await vue(p);
    ok(!v.ouvert && /envoi à ton fichier/.test(v.toast), theme + " · la fenêtre se ferme tout de suite, l'envoi continue derrière (" + v.toast + ")");
    if (DOSSIER) await p.screenshot({ path: path.join(DOSSIER, "artema-envoi-" + theme + ".png") });
    await p.waitForTimeout(3600); v = await vue(p); const c = posts[0] || {};
    ok(posts.length === 1 && c.action === "pointArtema" && c.parts === 100.2 && c.niveau === 1310.5 && c.seance === "2026-12-31" && Math.abs(c.montant - 9803.57) < .006, theme + " · UN seul envoi avec tout : parts, valeur, niveau, date (" + JSON.stringify(posts.map(x => x.action)) + ")");
    ok(/enregistré : valeur et niveau/.test(v.toast), theme + " · confirmation claire (" + v.toast + ")");
    if (DOSSIER) await p.screenshot({ path: path.join(DOSSIER, "artema-ok-" + theme + ".png") });
    ok(await p.evaluate(() => !Object.keys(localStorage).some(k => /paAttente/.test(k))), theme + " · plus rien en attente"); ok(!err.length, theme + " · 0 erreur JS " + err); await ctx.close();

    ({ p, ctx, err, posts, E } = await page(b, theme, async (x, n) => n < 3 ? { ok: false, erreur: "occupe", message: "Le fichier est occupé, réessaie dans un instant." } : { ok: true }));
    await saisir(p); await envoyer(p); await p.waitForTimeout(6500); v = await vue(p);
    ok(posts.length === 3 && !v.ouvert && /enregistré/.test(v.toast) && E.max === 1, theme + " · fichier occupé 2 fois : l'appli réessaie seule et y arrive (" + posts.length + " essais)"); await ctx.close();

    ({ p, ctx, err, posts, E } = await page(b, theme, async () => ({ ok: false, erreur: "occupe", message: "Le fichier est occupé, réessaie dans un instant." })));
    await saisir(p); await envoyer(p); await p.waitForTimeout(6500); v = await vue(p);
    ok(v.ouvert && v.v === "97,84" && v.n === "1310,5" && v.q === "100,2" && /Pas encore enregistré/.test(v.al), theme + " · toujours occupé : la fenêtre revient remplie, avec l'explication (" + v.al.replace(/\n/g, " ") + ")");
    if (DOSSIER) await p.screenshot({ path: path.join(DOSSIER, "artema-refus-" + theme + ".png") });
    ok(!err.length, theme + " · 0 erreur JS (refus) " + err); await ctx.close();
  }
  VERSION = 17; let { p, ctx, posts, E, err } = await page(b, "clair", async () => { await pause(400); return { ok: true }; });
  await saisir(p); await envoyer(p); await p.waitForTimeout(2500);
  ok(posts.map(x => x.quoi || x.action).join() === "parts,ordre,actuel" && E.max === 1, "fichier pas encore à jour (V17) : l'un après l'autre, jamais deux en même temps (" + posts.map(x => x.quoi || x.action).join() + ")"); await ctx.close();
  VERSION = 18; const P = { date: "2027-01-02", enveloppe: "AV Quintessa Banque Pop.", parts: null, montant: 9803.57, niveau: 1310.5, seance: "2026-12-31", forcer: false }, X = { adr: "https://script.google.com/macros/s/FAUXMOI/exec", t: Date.parse("2027-01-02T08:55:00"), P };
  ({ p, ctx, posts, E, err } = await page(b, "clair", async () => ({ ok: true }), X)); await p.waitForTimeout(1500);
  ok(posts.length === 1 && posts[0].montant === 9803.57 && posts[0].niveau === 1310.5, "appli fermée pendant l'envoi : il repart tout seul à l'ouverture suivante, une fois (" + posts.length + ")"); await ctx.close();
  ATT.ecrit = m => { m.histoAV.ordres.push(["2027-01-02", "Relevé", "ARTEMA", 9803.57]); return m; };
  ({ p, ctx, posts, E, err } = await page(b, "clair", async () => ({ ok: true }), X)); await p.waitForTimeout(1500);
  ok(posts.length === 1 && posts[0].montant === null && posts[0].niveau === 1310.5, "valeur déjà passée : seul le niveau repart"); await ctx.close();
  ATT.ecrit = m => { m.histoAV.ordres.push(["2027-01-02", "Relevé", "ARTEMA", 9900]); return m; };
  ({ p, ctx, posts, E, err } = await page(b, "clair", async () => ({ ok: true }), X)); await p.waitForTimeout(1500); const v = await vue(p);
  ok(!posts.length && /peut-être pas parti/.test(v.toast), "un autre chiffre est noté ce jour-là : rien n'est écrasé, Théo décide (" + v.toast + ")"); ok(!err.length, "0 erreur JS (reprise) " + err); await ctx.close();
  await b.close(); console.log(ko.length ? "❌ " + ko.length + " NON" : "Tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
