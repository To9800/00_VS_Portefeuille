/* Test (Théo, 16/12/2026 : « c est uniquement quand on affiche la 24e case qu on a les deux cosmétiques ») · le souvenir de Noël (plaque Hiver 2026 + traînée Flocons) :
   pas avant le 24 ; le 24, seulement une fois la 24e case ouverte ; pour la vitrine des autres pilotes, dès le 25 ; la plaque dorée reste celle du serveur (24/24).
   Fausses données (https://script.google.com/** intercepté). Lancer : python3 -m http.server 8771 &  puis  PORT=8771 node outils-tests/tsouvenir24.js */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8895, URL = "http://localhost:" + PORT + "/index.html";
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 87, genere: "2026-12-10T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const SRV_JOURNAL = { ok: true, version: 170, jauge: null, mouchard: { n: 0, types: {} }, journal: [] };
let ko = 0; const ok = (c, t, d) => { console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 500))); if (!c) ko++; };
const CAPT = process.env.CAPTURES || ""; if (CAPT) fs.mkdirSync(CAPT, { recursive: true });
let QUAND = "2026-12-24T09:00:00Z";
async function page(b, sombre) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: CAPT ? 2 : 1, serviceWorkers: "block", colorScheme: sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(QUAND));
  await p.route("https://script.google.com/**", r => { const c = r.request().postData() || ""; r.fulfill({ contentType: "application/json", body: JSON.stringify(/"action":"tresors"/.test(c) ? { ok: true, tresors: [], trouves: [], total: 0 } : /"action":"avent"/.test(c) ? { ok: true, ouvert: true, cases: [], classements: {}, roi: [], mes: {}, historique: { courant: null, archives: [] } } : /"action":"(tickets|mj|semaine|jeux|awards|photo|voteNoel)"/.test(c) ? { ok: true, ouvert: false } : donnees({ role: "perso", nom: "Kévin" })) }); });
  await p.addInitScript(s => { for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    localStorage.setItem("versus.api", "https://script.google.com/macros/s/faux/exec"); localStorage.setItem("versus.theme", s ? "sombre" : "clair"); }, sombre);
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 }); await p.waitForTimeout(1500);
  return { ctx, p, err };
}
const nettoyer = p => p.evaluate(() => document.querySelectorAll(".revel, .ba, .nvs, .pg-aff, .tuto, .regles, .bulle-portrait, .av-ov").forEach(x => x.remove()));
const vitrine = (p, o) => p.evaluate(async o => { jxChoisir("bourse"); ETAT.podium = "defis"; VIT_ONGLET = o; garder(); montrerVue("trophees"); rendreTrophees(); await new Promise(r => setTimeout(r, 500)); }, o);
const butin = (p, s) => p.evaluate(async s => { jxChoisir("jeux"); jxChoisirOnglet("objets"); JX_OBJ.sous = s; montrerVue("trophees"); rendreTrophees(); await new Promise(r => setTimeout(r, 600)); }, s);
const vu = p => p.evaluate(() => { const moi = moiVrai(), autre = D.personnes.map(x => x.nom).find(n => n !== moi), m = debloques(moi), a = debloques(autre);
  return { moi, autre, plaque: m.has("plaque.hiver26"), trainee: m.has("trainee.flocons"), autreP: a.has("plaque.hiver26"), dore: m.has("plaque.hiverdore") }; });
(async () => {
  const b = await chromium.launch();
  for (const [q, nom, attendu] of [["2026-12-23T22:00:00Z", "23/12", { plaque: false, autreP: false }], ["2026-12-24T09:00:00Z", "24/12", { plaque: false, autreP: false }]]) {
    QUAND = q; const { ctx, p, err } = await page(b, false); const v = await vu(p);
    ok(v.plaque === attendu.plaque && v.trainee === attendu.plaque && v.autreP === attendu.autreP && !v.dore, nom + " : pas de souvenir tant que la 24e case n'est pas ouverte (ni pour les autres)", v);
    if (nom === "24/12") { await p.evaluate(() => { marquerOuverte(24); }); const w = await vu(p);
      ok(w.plaque && w.trainee && !w.autreP && !w.dore, "24/12 : la 24e case ouverte → plaque Hiver 2026 + Flocons à moi ; pas encore dans la vitrine des autres ; pas de dorée sans le serveur", w); }
    ok(!err.length, nom + " : 0 erreur JS", err); await ctx.close(); }
  QUAND = "2026-12-25T09:00:00Z"; { const { ctx, p, err } = await page(b, false); const v = await vu(p);
    ok(v.plaque && v.autreP, "25/12 : tout le monde l'a, même sans avoir ouvert la case 24 (elle ne se rouvre plus)", v); ok(!err.length, "25/12 : 0 erreur JS", err); await ctx.close(); }
  // relecture du 16/12 : le 24, ce qu'un pilote porte déjà (accepté par le serveur) fait foi : 2e téléphone avant la réponse de l'Avent, voiture d'un autre
  QUAND = "2026-12-24T09:00:00Z"; { const { ctx, p, err } = await page(b, false); const v = await p.evaluate(() => { const moi = moiVrai(), autre = D.personnes.map(x => x.nom).find(n => n !== moi);
      D.ecurie = D.ecurie || {}; const sans = { moi: souvenirOuvert(moi), autre: souvenirOuvert(autre) };
      D.ecurie[moi] = Object.assign({}, D.ecurie[moi], { equip: Object.assign({}, (D.ecurie[moi] || {}).equip, { trainee: "flocons" }) });
      D.ecurie[autre] = Object.assign({}, D.ecurie[autre], { equip: Object.assign({}, (D.ecurie[autre] || {}).equip, { plaque: "hiver26" }) });
      return { sans, moi: souvenirOuvert(moi), autre: souvenirOuvert(autre), case24: aventOuvertes().includes(24) }; });
    ok(!v.sans.moi && !v.sans.autre && v.moi && v.autre && !v.case24, "24/12 : sans la case 24 sur ce téléphone, un souvenir déjà porté reste (moi et un autre pilote) ; rien sinon", v); ok(!err.length, "24/12 porté : 0 erreur JS", err); await ctx.close(); }
  // v24.34 (Théo, 24/12 : Devlin « 2/4 ») : un autre pilote aux 24 cases sur 24 (liste « dores » du serveur) a le souvenir complet, sans rien porter ; un autre non
  { QUAND = "2026-12-24T11:00:00Z"; const { ctx, p, err } = await page(b, false); const v = await p.evaluate(() => { const l = D.personnes.map(x => x.nom).filter(n => n !== moiVrai()); aventDores = () => [l[0]];
      const n = x => ["plaque.hiver26", "trainee.flocons", "plaque.hiverdore"].filter(k => debloques(x).has(k)).length; return [n(l[0]), n(l[1])]; });
    ok(v[0] === 3 && v[1] === 0 && !err.length, "24/12 : 24 cases sur 24 chez un autre pilote → Hiver 2026, Flocons et la dorée ; rien chez qui n'a pas ouvert la 24", v); await ctx.close(); }
  QUAND = "2027-02-05T09:00:00Z"; { const { ctx, p } = await page(b, false); const v = await p.evaluate(() => ({ j: saisonJouee(), m: debloques(moiVrai()).has("plaque.hiver26") }));
    ok(!v.j || v.m, "saison 2027 jouée : tout le monde l'a", v); await ctx.close(); }
  await b.close(); console.log(ko ? "\n" + ko + " NON" : "\nTout est OUI"); process.exit(ko ? 1 : 0);
})();
