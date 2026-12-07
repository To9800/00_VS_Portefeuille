/* Test (03/12/2026, v21.82, serveur V131) · ⏱️ le temps de jeu (Théo) : chaque partie ajoute sa durée réelle de jeu (G.t, pauses exclues)
   au compteur d'essais déjà envoyé ; le serveur le cumule par mois, jeu et pilote et le renvoie dans l'état (temps, tempsDepuis).
   Avec le VRAI versus/Avent.js et versus/Essais.js branchés à la place de Google (SRV=…/app_scripts/versus), fausses données uniquement :
   1. un record part avec « essais » et « temps » ; une partie sans record part seule (essaisSeuls) avec son temps ; le serveur cumule ;
   2. hors connexion : 2 parties attendent (n = 2, tps = 30 s), puis partent ENSEMBLE une seule fois au retour du réseau (pas de double compte) ;
   3. un record en attente emmène les parties d'avant et leur temps ;
   4. une partie de plus de 15 min est plafonnée à 15 min dès l'appareil ;
   5. refus définitif (« saisie ») : essais ET temps retirés de la file, rien de compté ;
   5 bis. une file d'avant v21.82 (sans durée) part sans temps et le serveur l'estime ;
   6. l'état reçu est gardé (AVENT_SRV.temps, tempsEstime, tempsDepuis) ; tempsJeuAvent() est juste (avec le serveur, et en calcul pur avec
      d'autres pilotes, mes parties en attente, égalité, données abîmées) ; rien de nouveau n'est affiché ;
   0 erreur JS.
   Serveur local ouvert : python3 -m http.server 8771 &  puis  node outils-tests/ttemps.js   (PORT=… ; SRV=…) */
const { chromium } = require("playwright");
const vm = require("vm"), fs = require("fs"), path = require("path");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const SRV = process.env.SRV || path.join(__dirname, "../../app_scripts/versus");
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 87, genere: "2026-12-05T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const ko = [], ok = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 500))); if (!c) ko.push(m); };
const T_PAGE = "2026-12-23T09:00:00", T0 = Date.parse(T_PAGE + "+01:00");

/** le vrai serveur de l'Avent + le vrai compteur d'essais dans un faux Apps Script (feuille et propriétés en mémoire) */
function serveur() {
  if (!fs.existsSync(path.join(SRV, "Avent.js")) || !fs.existsSync(path.join(SRV, "Essais.js"))) return null;
  const feuilles = {}, PROPS = { VS_AVENT_REPART: "1" }, debut = Date.now();
  const F = nom => { const t = feuilles[nom]; return { getLastRow: () => t.length, getRange: (r, c, n, m) => ({ getValues: () => t.slice(r - 1, r - 1 + n).map(l => Array.from({ length: m }, (_, k) => l[c - 1 + k] === undefined ? "" : l[c - 1 + k])),
    setValues(v) { t[r - 1] = v[0].slice(); return this; }, setFontWeight() { return this; }, setNumberFormat() { return this; } }), appendRow: l => t.push(l.slice()), setFrozenRows() { }, hideSheet() { } }; };
  class FausseDate extends Date { constructor(...a) { if (a.length) super(...a); else super(FausseDate.now()); } static now() { return T0 + (Date.now() - debut); } }
  const sb = { console, JSON, Math, Date: FausseDate, feuilles, PROPS, VS_AVENT_MIN: 600, VS_AVENT_AUJ_J: 20261223,
    Utilities: { formatDate: () => "2026-12-23 09:00:00", getUuid: () => require("crypto").randomUUID() },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => PROPS[k] === undefined ? null : PROPS[k], setProperty: (k, v) => { PROPS[k] = String(v); } }) },
    SpreadsheetApp: { getActive: () => ({ getSheetByName: n => feuilles[n] ? F(n) : null, insertSheet: n => { feuilles[n] = [[]]; return F(n); } }) },
    vsErreur_: (code, m) => { const e = new Error(m); e.code = code; return e; }, vsPersonnes_: () => NOMS.slice(), vsTresorJoueur_: () => "Clément" };
  vm.createContext(sb);
  for (const f of ["Essais.js", "Avent.js"]) vm.runInContext(fs.readFileSync(path.join(SRV, f), "utf8"), sb, { filename: f });
  feuilles.Avent = [["Jour", "Nom", "Jeu", "Score", "Heure", "Ms", "Appareil"]].concat(Array.from({ length: 23 }, (_, i) => [20261201 + i, "Clément", "case", i + 1, "x"]));
  sb.appel = c => { try { const S = { role: "perso", nom: "Clément" };
      if (sb.refuse && sb.refuse(c)) return { ok: false, erreur: "saisie", message: "Score impossible pour ce jeu." };
      const r = c.action === "aventCase" ? sb.vsAventOuvrir_(c, S) : c.op === "debut" ? sb.vsAventDebut_(c, S, FausseDate.now()) : c.op === "score" ? sb.vsAventScore_(c, S) : sb.vsAventEtat_(S);
      return Object.assign({ ok: true }, r); } catch (e) { return { ok: false, erreur: e.code || "?", message: e.message }; } };
  // le compteur au serveur : [essais, horloge, secondes]
  sb.compteur = jeu => ((JSON.parse(PROPS.VS_ESS_202612 || "{}")[jeu] || {})["Clément"]) || [0, 0];
  return sb;
}

async function page(b, srv) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", hasTouch: true }), p = await ctx.newPage(), err = [], envois = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource|ERR_FAILED/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(T_PAGE));
  const session = { role: "perso", nom: "Clément" };
  await p.route("https://script.google.com/**", async r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "bug" || c.action === "mouchard") return r.fulfill({ contentType: "application/json", body: '{"ok":true}' });
    if (c.action === "avent" || c.action === "aventCase") {
      if (srv.bloque && srv.bloque(c)) return r.abort("internetdisconnected");   // réseau coupé pour cette demande
      envois.push(c);   // seulement ce qui ARRIVE au serveur
      return r.fulfill({ contentType: "application/json", body: JSON.stringify(srv.appel(c)) }); }
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : donnees(session)) }); });
  await p.addInitScript(() => { window.__MOUCHARD_TEST = true; for (const k of ["versus.q3dAffichette", "versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.saison1", "versus.ecurieTeaser", "versus.aventVies", "versus.lutinVu"]) localStorage.setItem(k, "1");
    localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.aventRepart", "1"); localStorage.setItem("versus.avent", JSON.stringify(Array.from({ length: 23 }, (_, i) => i + 1))); });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(800);
  await p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles, .ba, .mj-rev, .nvs, .ere-voile, .fc-voile, .bulle-portrait").forEach(x => x.remove()));
  return { ctx, p, err, envois };
}
const fermer = p => p.evaluate(() => document.querySelectorAll(".av-case, .av-ov").forEach(x => { if (x.jeu) x.jeu.stop(); x.remove(); }));
const ouvrirPile = async p => { await fermer(p); await p.evaluate(() => { ouvrirAvent(); ouvrirCaseAvent(4); }); await p.waitForTimeout(1200); };
/** une partie de « La pile de cadeaux » : score s, durée de jeu t (secondes, G.t) */
const jouer = async (p, s, t) => { await p.click(".av-case [data-avj='go']"); await p.waitForTimeout(700);
  await p.evaluate(a => { const G = document.querySelector(".av-case").jeu.etat(); G.score = a.s; G.t = a.t; G.finir(); }, { s, t }); await p.waitForTimeout(900); };
const file = p => p.evaluate(() => fileEssaisAvent().pile || null);
async function attendre(f, ms) { const t = Date.now(); while (Date.now() - t < ms) { if (await f()) return true; await new Promise(r => setTimeout(r, 200)); } return false; }

(async () => {
  const b = await chromium.launch();
  const srv = serveur();
  if (!srv) { ok(false, "serveur : versus/Avent.js ou Essais.js introuvable (SRV=" + SRV + ")"); process.exit(1); }
  const { ctx, p, err, envois } = await page(b, srv);
  const scores = () => envois.filter(c => c.op === "score" && c.jeu === "pile");
  await ouvrirPile(p);

  // ---------- 1 · record puis partie sans record ----------
  await jouer(p, 5, 12.34);
  await attendre(async () => srv.compteur("pile")[0] === 1, 8000);
  let e = scores().pop() || {};
  ok(!e.essaisSeuls && e.essais === 1 && e.temps === 12.3 && e.essaisT === 1 && e.duree === 12.34, "1 · le record part avec essais: 1, temps: 12,3 s (G.t au dixième), essaisT: 1", e);
  ok(srv.compteur("pile")[2] === 12.3 && !(await file(p)), "1 · au serveur : 1 essai, 12,3 s ; plus rien en file sur l'appareil", { c: srv.compteur("pile"), f: await file(p) });
  await jouer(p, 1, 30);
  await attendre(async () => srv.compteur("pile")[0] === 2, 8000);
  e = scores().pop() || {};
  ok(e.essaisSeuls === 1 && e.essais === 1 && e.temps === 30, "1 · une partie sans record part seule (essaisSeuls) avec temps: 30", e);
  ok(srv.compteur("pile")[2] === 42.3 && !(await file(p)), "1 · au serveur : cumul 42,3 s", srv.compteur("pile"));

  // ---------- 2 · hors connexion : gardé, puis envoyé une seule fois ----------
  srv.bloque = c => c.op === "score";
  const n0 = scores().length;
  await jouer(p, 2, 10); await jouer(p, 3, 20); await p.waitForTimeout(500);
  let f = await file(p);
  ok(f && f.n === 2 && f.tps === 30 && srv.compteur("pile")[0] === 2 && srv.compteur("pile")[2] === 42.3, "2 · sans réseau : 2 parties et 30 s attendent sur l'appareil, rien de compté", { f, c: srv.compteur("pile") });
  const tlocal = await p.evaluate(() => tempsJeuAvent());
  ok(tlocal.moi.total === 72.3 && tlocal.moi.parJeu.pile === 72.3, "2 · tempsJeuAvent : mes parties en attente comptent déjà dans « Ton temps » (42,3 + 30)", tlocal);
  srv.bloque = null;
  await p.evaluate(() => envoyerFileAvent());
  await attendre(async () => srv.compteur("pile")[0] === 4, 8000);
  await p.evaluate(() => envoyerFileAvent()); await p.waitForTimeout(800);   // un 2e déclenchement ne renvoie rien
  const parties = scores().slice(n0);
  ok(parties.length === 1 && parties[0].essais === 2 && parties[0].temps === 30 && parties[0].essaisT === 2, "2 · au retour du réseau : UN envoi, essais: 2, temps: 30, essaisT: 2", parties);
  ok(srv.compteur("pile")[0] === 4 && srv.compteur("pile")[2] === 72.3 && !(await file(p)), "2 · au serveur : 4 essais, 72,3 s ; file vide (jamais deux fois)", srv.compteur("pile"));

  // ---------- 3 · un record en attente emmène les parties d'avant ----------
  srv.bloque = c => c.op === "score";
  await jouer(p, 0, 7.5); await jouer(p, 9, 8.25); await p.waitForTimeout(400);
  f = await file(p);
  ok(f && f.n === 2 && f.tps === 15.8 && (await p.evaluate(() => fileAvent().pile || null)), "3 · sans réseau : un record (9) et 2 parties (15,8 s) attendent", f);
  const n1 = scores().length; srv.bloque = null;
  await p.evaluate(() => envoyerFileAvent());
  await attendre(async () => srv.compteur("pile")[0] === 6, 8000); await p.waitForTimeout(500);
  const p3 = scores().slice(n1);
  ok(p3.length === 1 && !p3[0].essaisSeuls && p3[0].score === 9 && p3[0].essais === 2 && p3[0].temps === 15.8, "3 · le record part avec essais: 2 et temps: 15,8 (un seul envoi)", p3);
  ok(srv.compteur("pile")[2] === 88.1 && !(await file(p)), "3 · au serveur : 88,1 s ; file vide", srv.compteur("pile"));

  // ---------- 4 · une partie de plus de 15 min : plafonnée dès l'appareil ----------
  srv.bloque = c => c.op === "score";
  await jouer(p, 1, 2000); f = await file(p);
  ok(f && f.tps === 900, "4 · une partie annoncée à 2 000 s compte 900 s (15 min) au plus", f);
  srv.bloque = null; await p.evaluate(() => envoyerFileAvent()); await attendre(async () => srv.compteur("pile")[0] === 7, 8000);
  ok(srv.compteur("pile")[2] === 988.1, "4 · au serveur : +900 s", srv.compteur("pile"));

  // ---------- 5 · refus définitif : essais et temps retirés ----------
  srv.refuse = c => c.op === "score";
  await jouer(p, 1, 25); await p.waitForTimeout(1500);
  ok(!(await file(p)) && srv.compteur("pile")[0] === 7 && srv.compteur("pile")[2] === 988.1, "5 · refus « saisie » : essais et temps retirés de la file, rien de compté", { f: await file(p), c: srv.compteur("pile") });
  srv.refuse = null;

  // ---------- 5 bis · une file d'avant v21.82 (parties sans durée) : part sans temps, le serveur l'estime ----------
  await p.evaluate(() => { stock.set("versus.aventEssais", JSON.stringify({ pile: { n: 3, s: 1 } })); envoyerFileAvent(); });
  await attendre(async () => srv.compteur("pile")[0] === 10, 8000); await p.waitForTimeout(400);
  e = scores().pop() || {};
  ok(e.essaisSeuls === 1 && e.essais === 3 && e.temps === undefined && e.essaisT === undefined && !(await file(p)), "5 bis · file d'avant (3 parties sans durée) : part sans « temps » ni « essaisT », file vidée", e);
  ok(srv.compteur("pile")[0] === 10 && srv.compteur("pile")[2] === 988.1 && srv.compteur("pile")[3] === 7, "5 bis · au serveur : 10 essais dont 7 chronométrés, 988,1 s mesurées", srv.compteur("pile"));

  // ---------- 6 · état gardé et tempsJeuAvent() ----------
  await p.evaluate(async () => recevoirAvent(await posterAdmin({ action: "avent", op: "etat" })));
  const st = await p.evaluate(() => ({ t: AVENT_SRV.temps, d: AVENT_SRV.tempsDepuis, e: AVENT_SRV.tempsEstime, r: tempsJeuAvent() }));
  ok(st.t && st.t.pile && st.t.pile["Clément"] === 988.1 && typeof st.d === "number" && st.d >= T0 && st.d < T0 + 600e3, "6 · AVENT_SRV.temps { pile: { Clément: 988,1 } } et tempsDepuis (ms) gardés", st);
  const est = Math.round(3 * Math.min(988.1 / 7, 3 * 40) * 10) / 10, tot = Math.round((988.1 + est) * 10) / 10;
  ok(st.e && st.e.pile && st.e.pile["Clément"] === est, "6 · AVENT_SRV.tempsEstime : 3 parties sans durée × moyenne mesurée (988,1 / 7 = 141 s, plafonnée à 3 × 40 s pour la pile) = " + est + " s", st.e);
  ok(st.r.moi.total === tot && st.r.moi.estime === est && st.r.moi.parJeu.pile === tot && st.r.moi.parJeuEstime.pile === est && st.r.bande === tot && st.r.bandeEstime === est && st.r.acharne && st.r.acharne.nom === "Clément" && st.r.depuis === st.d,
    "6 · tempsJeuAvent() avec le serveur : moi " + tot + " s dont " + est + " estimées, bande pareil, acharné Clément", st.r);
  const pur = await p.evaluate(() => [
    tempsJeuAvent({ temps: { pile: { "Clément": 100, "Kévin": 50.25 }, cadeaux: { "Kévin": 80, "Devlin": 10 }, inconnu: { "Kévin": 999 } }, tempsEstime: { pile: { "Clément": 40, "Devlin": 200 }, inconnu: { "Clément": 5 } }, tempsDepuis: 1797000000000 }, { pile: { n: 2, tps: 20, nt: 2 }, luge: { n: 1, tps: 5.5, nt: 1 } }, "Clément"),
    tempsJeuAvent({ temps: { pile: { "Kévin": 30, "Devlin": 30 } } }, {}, "Clément"),
    tempsJeuAvent(null, {}, "Clément"),
    tempsJeuAvent({ temps: { pile: { "Kévin": "abc", "Devlin": -5, "Théo": null }, cadeaux: "x" }, tempsDepuis: "n" }, { pile: { n: 1, tps: "zz" } }, "Clément")]);
  ok(JSON.stringify(pur[0]) === JSON.stringify({ moi: { total: 165.5, estime: 40, parJeu: { pile: 160, luge: 5.5 }, parJeuEstime: { pile: 40 } }, bande: 505.8, bandeEstime: 240, acharne: { nom: "Devlin", total: 210, estime: 200 }, depuis: 1797000000000,
    tous: { "Clément": 165.5, "Kévin": 130.3, "Devlin": 210 }, jeux: { pile: { "Clément": 160, "Kévin": 50.3, "Devlin": 200 }, cadeaux: { "Kévin": 80, "Devlin": 10 }, luge: { "Clément": 5.5 } } })   /* 🔁⏱️ (06/12) + le temps de chacun, en tout et jeu par jeu */,
    "6 · calcul pur : moi 100 mesurées + 40 estimées + 20 et 5,5 en attente = 165,5 dont 40 estimées ; bande 505,8 dont 240 estimées ; acharné Devlin 210 (dont 200 estimées) ; jeu inconnu ignoré", pur[0]);
  ok(pur[1].acharne.nom === "Devlin" && pur[1].moi.total === 0 && pur[1].bande === 60 && pur[1].depuis === null, "6 · égalité : départagée par l'ordre alphabétique (Devlin) ; moi 0 ; depuis null", pur[1]);
  const vide = JSON.stringify({ moi: { total: 0, estime: 0, parJeu: {}, parJeuEstime: {} }, bande: 0, bandeEstime: 0, acharne: null, depuis: null, tous: {}, jeux: {} });
  ok(JSON.stringify(pur[2]) === vide, "6 · sans serveur : tout à 0, acharné null", pur[2]);
  ok(JSON.stringify(pur[3]) === vide, "6 · données abîmées : ignorées, jamais d'erreur", pur[3]);
  ok(!(await p.evaluate(() => /⏱️/.test(document.body.innerText))), "6 · rien de nouveau n'est affiché (pas de ⏱️ à l'écran)");

  await fermer(p);
  ok(!err.length, "0 erreur JS", err);
  await ctx.close(); await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI");
  process.exit(ko.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
