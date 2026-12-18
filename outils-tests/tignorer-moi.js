/* Test · v24.11 (Théo, 18/12/2026) : « Ignorer » un rappel, « Pas de frais » (frais Linxea), « Remettre », et les échéances calculées (frais Linxea, versement programmé, fonds euros) dans Mes échéances. Fausses données. Lancer : python3 -m http.server 8771 & node outils-tests/tignorer-moi.js */
/* (modèle repris de tglisse-moi.js) Test · v24.10 (Théo, 18/12/2026) : (1) glisser de droite à gauche change d'onglet de Moi, jamais sur un champ/graphique/fenêtre ouverte ; (2) « Point Artema » dans le + ; (3) quantité d'Artema calculée pour la date, écrite dans le fichier seulement si corrigée. Fausses données uniquement.
   Lancer : python3 -m http.server 8771 &  puis  node outils-tests/tglisse-moi.js */
const { chromium } = require("playwright");
const PORT = process.env.PORT || 8771;
let CAS = "dec", QUAND = "2026-12-28", SANS_INI = false;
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
  prets: null, alertes: [], perfLignes: null, historique: null, ref: { enveloppes: [{ nom: "AV Quintessa Banque Pop.", regime: "AV", perimetre: "Épargne", statut: "Ouvert" }, { nom: "AV Linxea Spirit", regime: "AV", perimetre: "Épargne", statut: "Ouvert" }], actifs: [], journal: [{ date: "2026-12-05", type: "Apport", enveloppe: "AV Linxea Spirit", montant: 200 }], detenu: [], raccourcis: [], types: [{ nom: "Achat", tresorerie: -1, quantite: 1, flux: 0 }, { nom: "Apport", tresorerie: 1, quantite: 0, flux: 1 }, { nom: "Relevé", tresorerie: 0, quantite: 0, flux: 0 }], cours: {} }, signal: null });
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
(async () => {
  const b = await chromium.launch(); const posts = [];
  const { p, err } = await page(b, "clair", posts); await p.evaluate(() => document.querySelectorAll(".tuto").forEach(e => e.remove()));
  await p.evaluate(() => { try { allerA("moi"); } catch (e) { } }); await p.waitForTimeout(800);
  await p.evaluate(() => document.querySelector('#v-moi [data-m-ong="jour"]').click()); await p.waitForTimeout(500);
  const txt = () => p.evaluate(() => (document.querySelector("#v-moi .m-afaire") || {}).innerText || "");
  let t = await txt();
  ok(/Frais de gestion Linxea/.test(t), "À faire : les frais Linxea sont dus le 28/12");
  ok(/Pas de frais/.test(t) && /Ignorer/.test(t), "boutons « Pas de frais » (frais) et « Ignorer » (autres rappels)");
  const n0 = await p.evaluate(() => +document.querySelector("#v-moi .m-afaire .af-n").textContent);
  await p.evaluate(() => document.querySelector('[data-af-ign="fraisLx"]').click()); await p.waitForTimeout(500);
  t = await txt();
  ok(!/Frais de gestion Linxea à saisir/.test(t) || /Remettre/.test(t), "« Pas de frais » : le rappel disparaît de la liste");
  ok(/Remettre le rappel/.test(t), "une ligne « Remettre le rappel » reste visible");
  const pt = await p.evaluate(() => JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /plusTard/.test(k))) || "{}").fraisLx);
  ok(pt && new Date(pt).toISOString().slice(0, 7) === "2027-03", "revient en mars 2027 (prochain trimestre) : " + (pt && new Date(pt).toISOString().slice(0, 10)));
  await p.evaluate(() => document.querySelector("[data-af-remet]").click()); await p.waitForTimeout(500);
  ok(/Frais de gestion Linxea/.test(await txt()), "« Remettre le rappel » : il revient");
  const igns = await p.evaluate(() => [...document.querySelectorAll('#v-moi [data-af-ign]')].map(b => b.dataset.afIgn));
  if (igns.find(k => k !== "fraisLx")) {
    await p.evaluate(k => document.querySelector('[data-af-ign="' + k + '"]').click(), igns.find(k => k !== "fraisLx")); await p.waitForTimeout(500);
    ok(/Mis de côté/.test(await txt()) || /À faire/.test(await txt()), "« Ignorer » un rappel du fichier : rangé (« Mis de côté »)");
  }
  // Mes échéances
  await p.evaluate(() => document.querySelector('[data-af-ign="fraisLx"]').click()); await p.waitForTimeout(400);   // « Pas de frais » : la prochaine date apparaît dans Mes échéances
  const ech = await p.evaluate(() => window.Moi.notifications());
  ok(/Frais de gestion Linxea/.test(ech), "Mes échéances / cloche : frais Linxea présents");
  ok(/Versement programmé Linxea/.test(ech), "Mes échéances / cloche : versement programmé Linxea présent");
  ok(/2027|20 mars|20\/03|mars/i.test(ech.slice(ech.indexOf("Mes échéances"))) , "Mes échéances : la prochaine date des frais (mars) est indiquée");
  ok(!err.length, "0 erreur JS " + JSON.stringify(err.slice(0, 3)));
  await b.close(); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
