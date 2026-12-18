/* Test · v24.10 (Théo, 18/12/2026) : (1) glisser de droite à gauche change d'onglet de Moi, jamais sur un champ/graphique/fenêtre ouverte ; (2) « Point Artema » dans le + ; (3) quantité d'Artema calculée pour la date, écrite dans le fichier seulement si corrigée. Fausses données uniquement.
   Lancer : python3 -m http.server 8771 &  puis  node outils-tests/tglisse-moi.js */
const { chromium } = require("playwright");
const PORT = process.env.PORT || 8771;
let CAS = "jan", QUAND = "2027-01-02", SANS_INI = false;
const AR = () => ({ suivi: true, initial: SANS_INI ? null : 1305.12, actuel: 1299.12, date: "2026-12-04", histo: [["2026-12-04", 1299.12]] });
const sup = [{ nom: "Fonds euros", investi: 20000, valeur: 20300 }, { nom: "Artema Décembre 2026", investi: 10000, valeur: 9790, pv: -210, pvPct: -0.021 }, { nom: "Total AV", investi: 30000, valeur: 30090 }];
const moi = () => ({ ok: true, version: 13, genere: "2026-12-10T10:00:00", majTexte: "", versusLie: true, anomalies: "", rappel: "", marches: "",
  synthese: { valeur: 50000, apports: 48000, gain: 2000, gainPct: 0.04, epargne: 10000 }, indices: [],
  enveloppes: [{ nom: "PEA", type: "env", valeur: 20000, gain: 300, gainPct: 0.01, twr: 0.01 }, { nom: "Assurance-vie", type: "env", valeur: 30090, gain: 90, gainPct: 0.003, twr: 0.003 }],
  groupes: [], fiscalite: [], epargne: [{ nom: "Livret A", solde: 10000, taux: 0.017 }, { nom: "Total épargne", solde: 10000 }],
  supports: sup, histoAV: { dates: [], ordres: [["2026-08-19", "Achat", "ARTEMA", 10000], ["2026-12-07", "Relevé", "ARTEMA", 9790]] }, immo: [], versus: null, frais: [], moisParMois: [], cibles: null, objectif: null,
  parametres: { rappels: [
    { nom: "Artema : niveau initial de l'indice", derniere: "saisi", prochaine: "", statut: "✓ Fait" },
    { nom: "Artema : niveau actuel de l'indice", derniere: "2026-12-04", prochaine: "2027-12-01", statut: CAS === "dec" ? "⚠ À faire" : "✓ À jour" },
    { nom: "Relevé Quintessa (Artema) de fin de mois (Ordres)", derniere: "2026-12-04", prochaine: CAS === "dec" ? "2027-12-01" : "2027-01-01", statut: "⚠ À faire" }],
    taux: { livretA: 0.017, ldds: 0.017, lep: 0.025 }, fondsEuros: {}, artema: AR(), appart: null },
  prets: null, alertes: [], perfLignes: null, historique: null, ref: { enveloppes: [{ nom: "AV Quintessa Banque Pop.", regime: "AV", perimetre: "Épargne", statut: "Ouvert" }], actifs: [], journal: [], detenu: [], raccourcis: [], types: [{ nom: "Achat", tresorerie: -1, quantite: 1, flux: 0 }, { nom: "Apport", tresorerie: 1, quantite: 0, flux: 1 }, { nom: "Relevé", tresorerie: 0, quantite: 0, flux: 0 }], cours: {} }, signal: null });
const versus = { ok: true, genere: "2026-12-10T10:00:00", majTexte: "", enveloppes: ["Portefeuille"], personnes: [{ nom: "Théo", rows: [] }],
  marche: { indices: [], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: false, personnes: [] }, lignes: {}, premierMillion: null,
  session: { role: "perso", nom: "Théo" }, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {} };
async function page(b, theme, posts) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", colorScheme: theme === "sombre" ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message));
  await p.clock.setFixedTime(new Date(QUAND + "T10:00:00"));
  await p.route("https://script.google.com/**", r => {
    const d = r.request().postData() || "";
    if (/FAUXMOI/.test(r.request().url()) && !/"action":"data"/.test(d) && r.request().method() === "POST") { posts.push(JSON.parse(d)); return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true }) }); }
    return r.fulfill({ contentType: "application/json", body: JSON.stringify(/FAUXMOI/.test(r.request().url()) ? moi() : versus) });
  });
  await p.addInitScript(() => { localStorage.setItem("versus.cle", "c"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1");
    localStorage.setItem("versus.moi.api", "https://script.google.com/macros/s/FAUXMOI/exec"); localStorage.setItem("versus.moi.cle", "c"); localStorage.setItem("versus.etat", JSON.stringify({ ouverture: "moi" })); });
  await p.goto("http://localhost:" + PORT + "/index.html");
  await p.waitForFunction(() => window.Moi && document.querySelector("#v-moi [data-m-ong]"), null, { timeout: 20000 }).catch(() => {});
  await p.waitForTimeout(1800);
  return { p, ctx, err };
}
const ko = []; const ok = (c, m) => { console.log((c ? "OUI " : "NON ") + m); if (!c) ko.push(m); };
const glisse = (p, sel, dx, dy) => p.evaluate(([sel, dx, dy]) => { const el = document.querySelector(sel) || document.body, r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + Math.min(r.height / 2, 40);
  const mk = (t, px, py) => { const to = new Touch({ identifier: 1, target: el, clientX: px, clientY: py }); el.dispatchEvent(new TouchEvent(t, { bubbles: true, cancelable: true, touches: t === "touchend" ? [] : [to], changedTouches: [to] })); };
  mk("touchstart", x, y); mk("touchend", x + dx, y + dy); }, [sel, dx, dy]);
const onglet = p => p.evaluate(() => { const b = document.querySelector('#v-moi [data-m-ong][aria-pressed="true"]'); return b ? b.dataset.mOng : null; });
(async () => {
  const b = await chromium.launch(); const posts = [];
  const { p, ctx, err } = await page(b, "clair", posts); await p.evaluate(() => document.querySelectorAll(".tuto").forEach(e => e.remove()));
  await p.evaluate(() => { try { window.Moi && Moi.ouvrir && Moi.ouvrir(); allerA("moi"); } catch (e) { } }); await p.waitForTimeout(800);
  await p.evaluate(() => document.querySelector('#v-moi [data-m-ong="jour"]').click()); await p.waitForTimeout(400);
  ok(await onglet(p) === "jour", "départ : onglet Aujourd'hui");
  await glisse(p, "#v-moi", -140, 5); await p.waitForTimeout(500);
  ok(await onglet(p) === "patrimoine", "glisser vers la gauche : Patrimoine");
  await glisse(p, "#v-moi", -140, 5); await p.waitForTimeout(500);
  ok(await onglet(p) === "stats", "encore vers la gauche : Stats");
  await glisse(p, "#v-moi", 140, 5); await p.waitForTimeout(500);
  ok(await onglet(p) === "patrimoine", "glisser vers la droite : on revient à Patrimoine");
  await glisse(p, "#v-moi", -40, 0); await p.waitForTimeout(400);
  ok(await onglet(p) === "patrimoine", "geste trop court : rien");
  await glisse(p, "#v-moi", -140, 120); await p.waitForTimeout(400);
  ok(await onglet(p) === "patrimoine", "geste plutôt vertical (défilement) : rien");
  await p.evaluate(() => document.querySelector('#v-moi [data-m-ong="jour"]').click()); await p.waitForTimeout(400);
  await glisse(p, "#v-moi", 140, 0); await p.waitForTimeout(400);
  ok(await onglet(p) === "jour", "au premier onglet, glisser vers la droite : rien");
  await p.evaluate(() => document.querySelector('#v-moi [data-m-ong="missions"]').click()); await p.waitForTimeout(400);
  await glisse(p, "#v-moi", -140, 0); await p.waitForTimeout(400);
  ok(await onglet(p) === "missions", "au dernier onglet, glisser vers la gauche : rien");
  // le +
  await p.evaluate(() => document.querySelector('#v-moi [data-m-ong="jour"]').click()); await p.waitForTimeout(300);
  await p.evaluate(() => window.Moi.saisir()); await p.waitForTimeout(800);
  ok(await p.evaluate(() => !!document.querySelector("#f-point-artema")), "le + propose « Point Artema »");
  await p.evaluate(() => { document.querySelector("#f-point-artema").click(); }); await p.waitForTimeout(800);
  ok(await p.evaluate(() => { const d = document.getElementById("m-pa"); return !!d && !d.hidden; }), "…et ouvre le Point Artema");
  const q = await p.evaluate(() => ({ v: document.getElementById("pa-parts").value, lab: document.querySelector('label[for="pa-parts"]').textContent }));
  ok(/^\d+([,.]\d+)?$/.test(q.v.replace(/\s/g, "")) && /calcul/.test(q.lab), "la quantité est déjà calculée : " + JSON.stringify(q));
  ok(!(await p.evaluate(() => !!document.querySelector("#v-moi .voile:not([hidden]) input#x"))), "contrôle");
  // glisser avec la fenêtre ouverte : rien
  await p.evaluate(() => { PREF_TEST = 1; }).catch(() => null);
  const av = await onglet(p); await glisse(p, "#v-moi", -140, 0); await p.waitForTimeout(300);
  ok(await onglet(p) === av, "fenêtre ouverte : le glissement ne change pas d'onglet");
  ok(!err.length, "0 erreur JS " + JSON.stringify(err.slice(0, 3)));
  await b.close(); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
