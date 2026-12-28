/* Test (28/12/2026, Théo : « ça met un mois de décalage ») · toucher un mois ouvre LA carte de ce mois, pour les 12 mois :
   les boutons du coffre et preparerCarteGP (enquête, photo, fouille, orientation), en « Tout afficher » (admin), à une date simulée et pour un joueur en décembre 2027.
   PORT=8901 node outils-tests/tcarte-du-mois.js */
const { chromium } = require("playwright"), PORT = process.env.PORT || 8901;
const donnees = (q, role) => ({ ok: true, version: 999, genere: q, majTexte: "", enveloppes: ["PEA"], personnes: ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"].map(nom => ({ nom, rows: [] })),
  marche: { indices: ["S&P 500"], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null,
  session: { role, nom: "Théo" }, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
let nko = 0; const ok = (c, t, d) => { if (!c) nko++; console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : " → " + JSON.stringify(d))); };
async function essai(b, nom, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: "block" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); await p.clock.install({ time: new Date(o.quand) });
  await p.route("https://script.google.com/**", r => { let c = {}; try { c = JSON.parse(r.request().postData() || "{}"); } catch (e) { } r.fulfill({ contentType: "application/json", body: JSON.stringify(/^(coffre|tresor|ticket|mj|avent|jeux|semaine|demarrage|awards|vote|enquete|orientation|photo|failles)/.test(c.action || "") ? { ok: true } : donnees(o.quand, o.role)) }); });
  await p.addInitScript(a => { ["versus.cle", "versus.q3dAffichette", "versus.tuto1", "versus.tresorAide", "versus.saison1"].forEach(k => localStorage.setItem(k, "1")); if (a) { sessionStorage.setItem("versus.adminOn", "1"); localStorage.setItem("versus.apercuSaison", "1"); } }, !!o.tout);
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 }); await p.waitForTimeout(1000);
  const r = await p.evaluate(async o => { document.querySelectorAll(".revel, .regles, .tuto, .nvs, .ba, .av-ov").forEach(x => x._fermer ? x._fermer() : x.remove());
    // de vraies performances de janvier à novembre (saison réelle ou simulée) seulement si demandé : la saison affichée a alors une étape « Départ »
    if (o.resultats) { const f0 = championnat; championnat = function (y) { const c = f0(y); if (c.mois.length || y !== saisonCourante()) return c; return Object.assign({}, c, { mois: Array.from({ length: 11 }, (_, i) => ({ k: y * 100 + i + 1, cumul: {}, l: [], ordre: [], res: [] })) }); }; }
    const lu = []; const lire = () => { const e = etapeCourse(); return circuitDe(e.etapes[e.i].k); }, dessin = rendreTrophees, r = { apercu: apercuSaison(), saison: saisonCourante(), depart: etapesGP(yCourseGP(saisonCourante()))[0].k === null, coffre: [], jeux: [] };
    if (o.resultats) { rendreTrophees = () => { }; }   // résultats fabriqués : on ne dessine pas, on regarde quelle manche serait montrée
    COFFRE_AP = coffreExemple(false); coffreApBase(COFFRE_AP, "ouvert"); COFFRE_AP.C.lance = COFFRE_AP.C.actif = true; COFFRE_AP.C.depuis = Date.now();
    for (let m = 0; m < 12; m++) { coffreAllerCarte(CAL_GP[m]); const pi = document.getElementById("gp-piste"); r.coffre.push([CAL_GP[m], lire(), o.resultats ? null : pi && pi.dataset.circuit]); }
    COFFRE_AP = null; COFFRE_MODE = false; const fin = o.tout ? 12 : new Date().getMonth() + 1;
    for (let m = 1; m <= fin; m++) { preparerCarteGP(202700 + m); r.jeux.push([CAL_GP[m - 1], lire()]); }
    return r; }, o);
  const faux = l => l.filter(x => x.slice(1).some(z => z !== null && z !== x[0]));
  if (o.tout) ok(r.apercu, nom + " · bien en « Tout afficher »", r); if (o.resultats) ok(r.depart, nom + " · la saison affichée a son étape « Départ » (le cas du décalage)", r.saison);
  ok(r.coffre.length === 12 && !faux(r.coffre).length, nom + " · coffre : chacun des 12 boutons ouvre sa carte", faux(r.coffre)); ok(r.jeux.length >= 12 && !faux(r.jeux).length, nom + " · enquête, photo, fouille, orientation : la carte du mois demandé", faux(r.jeux));
  ok(!err.length, nom + " · 0 erreur JS", err.slice(0, 3)); await ctx.close();
}
(async () => { const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  for (const [n, o] of [["Tout afficher", { quand: "2026-12-28T14:54:00", role: "admin", tout: true, resultats: true }], ["Tout afficher, dessiné", { quand: "2026-12-28T14:54:00", role: "admin", tout: true }], ["joueur le 21/12/2027", { quand: "2027-12-21T10:00:00", role: "joueur" }], ["joueur le 21/12/2027, 11 manches courues", { quand: "2027-12-21T10:00:00", role: "joueur", resultats: true }]]) await essai(b, n, o).catch(e => ok(false, n + " : arrêt", e.message.slice(0, 300)));
  await b.close(); console.log(nko ? nko + " NON" : "Tout est OUI"); process.exit(nko ? 1 : 0); })();
