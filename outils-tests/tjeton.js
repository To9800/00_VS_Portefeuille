/* Test (03/12/2026, v21.81, serveur V130) · 🔁 jeton de départ fiable (Devlin a perdu un record de 200 cadeaux faute de réseau au toucher de « Jouer »).
   Avec le VRAI versus/Avent.js et versus/Mouchard.js branchés à la place de Google (SRV=…/app_scripts/versus), fausses données uniquement :
   1. jeton absent au départ (réseau coupé), puis réessai réussi : la demande tardive porte « retard » (secondes depuis « Jouer »), le serveur note
      le jeton à son arrivée − retard, le record part avec ce jeton et compte ; le bandeau (sous le cadre du jeu) passe à « ✅ Réseau retrouvé ».
   2. jamais de jeton : bandeau visible sur l'écran de fin, score gardé (en file, record affiché) ; à 30 min la demande tardive repart ; au-delà de 2 h (Théo, 03/12), il part sans jeton, refusé,
      gardé sur le téléphone, et le refus est envoyé au mouchard (jeu, score de jeu, code, message, essais de jeton ratés).
   3. serveur d'avant V130 (ignore « retard ») : le jeton tardif arrive, l'appli attend que le temps réel couvre la partie, puis le record compte.
   4. une partie avec réseau : jamais de bandeau ; une seule demande de jeton (pas de réessai inutile).
   5. 🩺 Santé de l'appli (admin) : un refus s'affiche lisiblement (🚫 score refusé).
   6. (relecture jeu-code-donnees) partie très courte finie avant l'échec de la 1re demande : bandeau ajouté ensuite, demande tardive, record compté.
   7. (relecture jeu-joueur) 360 et 390 px, cadeaux et luge, écran de fin le plus chargé : rien ne se recouvre, médaille et « Rejouer » visibles sans défiler.
   8. appli fermée puis rouverte : 50 min après « Jouer », la demande tardive repart et le record compte ; 2 h 30 après, refusé, gardé, noté.
   Captures 390 px (×2) clair et sombre du bandeau, et de la page Santé : CAPTURES=… (défaut : dossier temporaire).
   Serveur local ouvert : python3 -m http.server 8771 &  puis  node outils-tests/tjeton.js   (PORT=… ; SRV=…) */
const { chromium } = require("playwright");
const vm = require("vm"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const SRV = process.env.SRV || path.join(__dirname, "../../app_scripts/versus");
const OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "jeton"); fs.mkdirSync(OUT, { recursive: true });
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 87, genere: "2026-12-05T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const ko = [], ok = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 500))); if (!c) ko.push(m); };
const T_PAGE = "2026-12-23T09:00:00", T0 = Date.parse(T_PAGE + "+01:00");

/** le vrai serveur de l'Avent dans un faux Apps Script : feuille en mémoire, jetons dans de fausses propriétés, horloge réelle à partir du 23/12 9 h */
function serveur() {
  if (!fs.existsSync(path.join(SRV, "Avent.js"))) return null;
  const feuilles = {}, PROPS = { VS_AVENT_REPART: "1" }, debut = Date.now();
  const F = nom => { const t = feuilles[nom]; return { getLastRow: () => t.length, getRange: (r, c, n, m) => ({ getValues: () => t.slice(r - 1, r - 1 + n).map(l => Array.from({ length: m }, (_, k) => l[c - 1 + k] === undefined ? "" : l[c - 1 + k])),
    setValues(v) { t[r - 1] = v[0].slice(); return this; }, setFontWeight() { return this; }, setNumberFormat() { return this; } }), appendRow: l => t.push(l.slice()), setFrozenRows() { }, hideSheet() { } }; };
  class FausseDate extends Date { constructor(...a) { if (a.length) super(...a); else super(FausseDate.now()); } static now() { return T0 + (Date.now() - debut); } }
  const sb = { console, JSON, Math, Date: FausseDate, feuilles, PROPS, VS_AVENT_MIN: 600, VS_AVENT_AUJ_J: 20261223,
    Utilities: { formatDate: () => "2026-12-23 09:00:00", getUuid: () => require("crypto").randomUUID() },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => PROPS[k] === undefined ? null : PROPS[k], setProperty: (k, v) => { PROPS[k] = String(v); } }) },
    SpreadsheetApp: { getActive: () => ({ getSheetByName: n => feuilles[n] ? F(n) : null, insertSheet: n => { feuilles[n] = [[]]; return F(n); } }) },
    vsErreur_: (code, m) => { const e = new Error(m); e.code = code; return e; }, vsPersonnes_: () => NOMS.slice(), vsTresorJoueur_: () => "Clément" };
  vm.createContext(sb); vm.runInContext(fs.readFileSync(path.join(SRV, "Avent.js"), "utf8"), sb, { filename: "Avent.js" });
  feuilles.Avent = [["Jour", "Nom", "Jeu", "Score", "Heure", "Ms", "Appareil"]].concat(Array.from({ length: 23 }, (_, i) => [20261201 + i, "Clément", "case", i + 1, "x"]));
  sb.maintenant = () => FausseDate.now();
  sb.appel = c => { try { const S = { role: "perso", nom: "Clément" };
      if (sb.ancien && c.op === "debut") { c = Object.assign({}, c); delete c.retard; }   // serveur d'avant V130 : « retard » ignoré
      const r = c.action === "aventCase" ? sb.vsAventOuvrir_(c, S) : c.op === "debut" ? sb.vsAventDebut_(c, S, FausseDate.now()) : c.op === "score" ? sb.vsAventScore_(c, S) : sb.vsAventEtat_(S);
      const o = Object.assign({ ok: true }, r); if (sb.ancien && c.op === "debut") delete o.retard; return o; } catch (e) { return { ok: false, erreur: e.code || "?", message: e.message }; } };
  return sb;
}
const MOUCH = { ok: true, soucis: [
  { jour: "2026-12-03", heure: "18:31", nom: "Devlin", version: "21.81", type: "refus", ecran: "avent · cadeaux", detail: "cadeaux · score 200 · partie 141 s · refus « jeton » : Ce score n'a pas de départ connu du serveur (partie lancée sans réseau, ou appli pas à jour) : il reste sur ton téléphone. Ferme et rouvre l'appli, puis rejoue. · départ sans jeton (7 essais ratés, plus de 15 min)", appareil: "Android 14 · Firefox 133 · 8 cœurs", fois: 1 },
  { jour: "2026-12-03", heure: "17:02", nom: "Kévin", version: "21.80", type: "lent", ecran: "course 3D", detail: "21 images/s · 18 % de saccades · 0 gel sur 20 s", appareil: "Android 13 · Chrome 131 · 8 cœurs", fois: 2 }] };

async function page(b, opts = {}) {
  const ctx = await b.newContext({ viewport: { width: opts.largeur || 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", hasTouch: true, colorScheme: opts.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [], envois = [], bugs = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource|ERR_FAILED/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(T_PAGE));
  const session = opts.admin ? { role: "admin" } : { role: "perso", nom: "Clément" };
  await p.route("https://script.google.com/**", async r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "bug") { bugs.push(c); return r.fulfill({ contentType: "application/json", body: '{"ok":true}' }); }
    if (c.action === "mouchard") return r.fulfill({ contentType: "application/json", body: JSON.stringify(MOUCH) });
    if (c.action === "avent" || c.action === "aventCase") { envois.push(c);
      if (opts.srv && opts.srv.lent && opts.srv.lent(c)) { await new Promise(z => setTimeout(z, 3000)); return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: false, erreur: "occupe", message: "Le fichier est occupé" }) }); }   // réponse en erreur après 3 s
      if (opts.srv && opts.srv.bloque && opts.srv.bloque(c)) return r.abort("internetdisconnected");   // réseau coupé pour cette demande
      const rep = opts.srv ? opts.srv.appel(c) : { ok: true, accepte: true, ouvert: true, mes: {}, repart: 1 };
      return r.fulfill({ contentType: "application/json", body: JSON.stringify(rep) }); }
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : donnees(session)) }); });
  await p.addInitScript(a => { window.__MOUCHARD_TEST = true; for (const k of ["versus.q3dAffichette", "versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.saison1", "versus.ecurieTeaser", "versus.aventVies", "versus.lutinVu"]) localStorage.setItem(k, "1");
    localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.aventRepart", "1"); localStorage.setItem("versus.avent", JSON.stringify(Array.from({ length: 23 }, (_, i) => i + 1)));
    if (a.file) localStorage.setItem("versus.aventFile", JSON.stringify(a.file)); if (a.records) localStorage.setItem("versus.aventRecords", JSON.stringify(a.records)); if (a.gardes) localStorage.setItem("versus.aventGardes", JSON.stringify(a.gardes));
    if (a.admin) sessionStorage.setItem("versus.adminOn", "1"); }, { admin: !!opts.admin, records: opts.records, gardes: opts.gardes, file: opts.file });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(800);
  await nettoyer(p);
  return { ctx, p, err, envois, bugs };
}
const nettoyer = p => p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles, .ba, .mj-rev, .nvs, .ere-voile, .fc-voile, .bulle-portrait").forEach(x => x.remove()));
const fermer = p => p.evaluate(() => document.querySelectorAll(".av-case, .av-ov").forEach(x => { if (x.jeu) x.jeu.stop(); x.remove(); }));
const ouvrirPile = async p => { await fermer(p); await p.evaluate(() => { ouvrirAvent(); ouvrirCaseAvent(4); }); await p.waitForTimeout(1200); };
const G_ = p => p.evaluate(() => { const c = document.querySelector(".av-case"), G = c && c.jeu && c.jeu.etat(); return G ? { pid: G.pid, jeton: G.jeton, tj: G.tj, fin: G.fin } : null; });
const finir = (p, score) => p.evaluate(s => { const c = document.querySelector(".av-case"), G = c.jeu.etat(); G.score = s; G.finir(); }, score);
const avancer = (p, s) => p.clock.setFixedTime(new Date(Date.parse(T_PAGE) + s * 1000));
async function attendre(f, ms) { const t = Date.now(); while (Date.now() - t < ms) { if (await f()) return true; await new Promise(r => setTimeout(r, 250)); } return false; }

(async () => {
  const b = await chromium.launch(), toutesErr = [];
  const srv = serveur();
  if (!srv) { ok(false, "serveur : versus/Avent.js introuvable (SRV=" + SRV + ")"); process.exit(1); }
  const ecrits = () => srv.feuilles.Avent.filter(l => l[2] !== "case" && l[1] === "Clément").map(l => [l[2], l[3]]);
  const jetons = () => JSON.parse(srv.PROPS.VS_AVENT_JETONS_Clément || "{}");

  // ---------- 1 · jeton absent au départ, puis réessai réussi ----------
  for (const sombre of [false, true]) {
    const tag = sombre ? " (sombre)" : " (clair)";
    const { ctx, p, err, envois } = await page(b, { srv, sombre });
    srv.bloque = c => c.op === "debut";   // réseau coupé pour les demandes de jeton
    await ouvrirPile(p); await p.click(".av-case [data-avj='go']"); await p.waitForTimeout(1500);
    const g1 = await G_(p);
    ok(g1 && g1.jeton === "" && !g1.fin && typeof g1.tj === "number", "1 · réseau coupé au toucher de « Jouer » : pas de jeton, la partie continue" + tag, g1);
    await avancer(p, 40);   // 40 s de jeu (horloge du téléphone)
    const score = sombre ? 14 : 12; await finir(p, score); await p.waitForTimeout(600);
    const ban = await p.evaluate(() => { const x = document.querySelector(".av-case .avj-jeton"); if (!x) return null; const r = x.getBoundingClientRect(), v = document.querySelector(".av-case .avj").getBoundingClientRect(), bt = document.querySelector(".av-case [data-avj='go']").getBoundingClientRect();
      return { t: x.textContent, dedans: r.top >= v.bottom - .5 && r.left >= 0 && r.right <= innerWidth, recouvre: r.bottom > bt.top && r.top < bt.bottom, btDedans: bt.bottom <= v.bottom + 1, coul: getComputedStyle(x).color }; });
    ok(ban && /^📶 Pas de réseau au départ : on réessaie tout seul pendant 2 h\. Sans réseau d'ici là, ce record ne comptera pas\.$/.test(ban.t), "1 · fin de partie sans jeton (record) : bandeau « 📶 Pas de réseau au départ… »" + tag, ban);
    ok(ban && ban.dedans && !ban.recouvre && ban.btDedans, "1 · 390 px : le bandeau est juste sous le cadre du jeu, ne recouvre rien, « Rejouer » dans le cadre" + tag, ban);
    await p.locator(".av-case").screenshot({ path: OUT + "/bandeau" + (sombre ? "-sombre" : "-clair") + ".png" });
    if (!sombre) await p.screenshot({ path: OUT + "/bandeau-ecran-clair.png" }); else await p.screenshot({ path: OUT + "/bandeau-ecran-sombre.png" });
    const f1 = await p.evaluate(() => fileAvent().pile);
    ok(f1 && f1.s === score && f1.j === "" && typeof f1.tj === "number" && !envois.some(c => c.op === "score" && c.score === score), "1 · le record attend en file (sans jeton), rien d'envoyé sans jeton" + tag, f1);
    srv.bloque = null;   // le réseau revient
    const arrive = await attendre(async () => ecrits().some(l => l[0] === "pile" && l[1] === score), 15000);
    const tard = envois.filter(c => c.op === "debut" && c.retard !== undefined), dern = tard[tard.length - 1] || {};
    ok(tard.length >= 1 && dern.retard >= 39.5 && dern.retard <= 41, "1 · réessai en silence : la demande tardive porte « retard » ≈ 40 s (temps depuis « Jouer »)" + tag, tard.map(c => c.retard));
    const sc = envois.filter(c => c.op === "score" && c.jeu === "pile" && c.score === score).pop() || {};
    const h = (jetons()[sc.jeton] || null);   // servi, donc effacé : on vérifie l'heure via le record accepté
    ok(arrive && typeof sc.jeton === "string" && sc.jeton.length === 16 && !(await p.evaluate(() => fileAvent().pile)) && h === null, "1 · le record part avec ce jeton et compte (écrit au serveur, file vide, jeton servi)" + tag, { arrive, sc: sc.jeton, ecrits: ecrits() });
    const ban2 = await p.evaluate(() => { const x = document.querySelector(".av-case .avj-jeton"); return x ? { t: x.textContent, ok: x.classList.contains("ok") } : null; });
    ok(ban2 && ban2.ok && ban2.t === "✅ Réseau retrouvé : ton record est envoyé.", "1 · le bandeau se rassure : « ✅ Réseau retrouvé : ton record est envoyé. »" + tag, ban2);
    if (!sombre) await p.locator(".av-case").screenshot({ path: OUT + "/bandeau-retrouve-clair.png" });
    await fermer(p); toutesErr.push(...err); await ctx.close();
  }
  // l'heure du jeton tardif, vue au serveur : arrivée − retard (contrôle direct)
  { const t = srv.maintenant(); const r = srv.appel({ action: "avent", op: "debut", jeu: "boules", retard: 40 }); const x = jetons()[r.jeton];
    ok(r.ok && r.retard === 40 && x && Math.abs(x[0] - (t - 40000)) < 1000, "1 · au serveur : jeton tardif noté à son heure d'arrivée − 40 s", { r, x, t }); }

  // ---------- 2 · jamais de jeton : bandeau, score gardé ; après 15 min, refus noté dans le mouchard ----------
  { const { ctx, p, err, envois, bugs } = await page(b, { srv });
    srv.bloque = c => c.op === "debut";
    await ouvrirPile(p); await p.click(".av-case [data-avj='go']"); await p.waitForTimeout(1500);
    await avancer(p, 20); await finir(p, 20); await p.waitForTimeout(6500);   // un réessai (5 s) raté de plus
    const v = await p.evaluate(() => ({ ban: !!document.querySelector(".av-case .avj-jeton:not(.ok)"), f: fileAvent().pile, r: recordsAvent().pile, rec: document.querySelector(".av-case .avj-rec").textContent }));
    ok(v.ban && v.f && v.f.s === 20 && v.r === 20 && /Nouveau record/.test(v.rec), "2 · jamais de jeton : bandeau visible, le score reste gardé (en file, record affiché)", v);
    ok(!envois.some(c => c.op === "score" && c.score === 20), "2 · tant qu'un jeton peut encore venir (moins de 2 h), le record n'est pas gâché (pas envoyé sans jeton)");
    const nDeb = envois.filter(c => c.op === "debut").length; ok(nDeb >= 3, "2 · la demande de jeton est refaite en silence (" + nDeb + " demandes)", nDeb);
    await avancer(p, 30 * 60); await p.evaluate(() => envoyerFileAvent()); await p.waitForTimeout(1500);
    ok(!envois.some(c => c.op === "score" && c.score === 20) && envois.some(c => c.op === "debut" && c.retard >= 1799 && c.retard <= 1801), "2 · 30 min après : toujours en attente, la demande tardive repart (retard 1 800 s)", envois.filter(c => c.retard !== undefined).map(c => c.retard));
    await avancer(p, 2 * 3600 + 60); await p.evaluate(() => envoyerFileAvent());
    await attendre(async () => bugs.length > 0, 9000);
    const refus = envois.filter(c => c.op === "score" && c.score === 20).pop() || {}, g = await p.evaluate(() => ({ g: aventGardes().pile, f: fileAvent().pile, txt: (document.querySelector(".av-case .avj-rec") || {}).textContent }));
    ok(refus.score === 20 && !refus.jeton && !ecrits().some(l => l[0] === "pile" && l[1] === 20) && g.g === 20 && !g.f, "2 · après 2 h : parti sans jeton, refusé (« jeton »), gardé sur le téléphone, plus renvoyé", { refus, g });
    const it = bugs.flatMap(x => x.items || []).find(x => x.type === "refus") || {};
    ok(/^pile · score 20 · partie \d+ s · refus « jeton » : Ce score n'a pas de départ/.test(it.detail || "") && /départ sans jeton \(\d+ essais ratés, plus de 2 h\)$/.test(it.detail || "") && it.ecran === "avent · pile", "2 · le refus part au mouchard : jeu, score de jeu, durée, code, message, essais de jeton ratés", it);
    ok(!/€/.test(JSON.stringify(bugs)), "2 · jamais un montant dans l'envoi au mouchard");
    { const nEss = +((/sans jeton \((\d+) essais/.exec(it.detail || "") || [])[1]); ok(nEss >= 3 && nEss === envois.filter(c => c.op === "debut").length, "2 · nombre d'essais ratés juste (" + nEss + " = demandes de jeton faites, toutes coupées)", [nEss, envois.filter(c => c.op === "debut").length, it.detail]); }
    // le vrai serveur du mouchard garde ce refus tel quel (chiffres de jeu non masqués) : outils/tester-mouchard.js (côté serveur)
    await fermer(p); toutesErr.push(...err); await ctx.close(); }

  // ---------- 3 · serveur d'avant V130 (ignore « retard ») ----------
  { const { ctx, p, err, envois } = await page(b, { srv });
    srv.ancien = true; let n = 0; srv.bloque = c => c.op === "debut" && n++ < 1;   // seule la 1re demande échoue
    await ouvrirPile(p); await p.click(".av-case [data-avj='go']"); await p.waitForTimeout(1200);
    await finir(p, 30); await p.waitForTimeout(7000);   // réessai réussi (jeton sans « retard » renvoyé)
    const f = await p.evaluate(() => fileAvent().pile);
    ok(f && typeof f.j === "string" && f.j.length === 16 && f.jsr === 1 && !envois.some(c => c.op === "score" && c.score === 30), "3 · serveur d'avant : le jeton tardif arrive ; le record attend que le temps réel couvre la partie", f);
    await avancer(p, 30); const arrive = await attendre(async () => ecrits().some(l => l[0] === "pile" && l[1] === 30), 9000);
    ok(arrive && !(await p.evaluate(() => fileAvent().pile)), "3 · puis il part et compte (pas de refus « trop rapide »)", ecrits());
    srv.ancien = false; srv.bloque = null; await fermer(p); toutesErr.push(...err); await ctx.close(); }

  // ---------- 4 · avec réseau : pas de bandeau, une seule demande ----------
  { const { ctx, p, err, envois } = await page(b, { srv });
    await ouvrirPile(p); const n0 = envois.filter(c => c.op === "debut").length; await p.click(".av-case [data-avj='go']"); await p.waitForTimeout(1200);
    await avancer(p, 30); await finir(p, 40); await p.waitForTimeout(6500);
    const v = await p.evaluate(() => ({ ban: !!document.querySelector(".av-case .avj-jeton"), f: fileAvent().pile }));
    ok(!v.ban && !v.f && ecrits().some(l => l[0] === "pile" && l[1] === 40) && envois.filter(c => c.op === "debut").length - n0 === 1 && !envois.some(c => c.retard !== undefined && c.op === "debut" && c.jeu === "pile" && envois.indexOf(c) > n0),
      "4 · avec réseau : pas de bandeau, une seule demande de jeton (sans « retard »), record compté", { v, n: envois.filter(c => c.op === "debut").length - n0 });
    await fermer(p); toutesErr.push(...err); await ctx.close(); }

  // ---------- 9 · (v21.85, 03/12, Devlin sur iPhone) « Jouer » touché pendant que l'appli affiche encore sa mémoire (SOURCE « cache ») ----------
  { const { ctx, p, err, envois } = await page(b, { srv });
    await ouvrirPile(p); const n0 = envois.length;
    await p.evaluate(() => { SOURCE = "cache"; });   // ouverture en cours, ou réseau perdu un instant
    await p.click(".av-case [data-avj='go']"); await p.waitForTimeout(1500);
    const g = await G_(p);
    ok(g && g.jeton === "" && typeof g.tj === "number", "9 · appli encore sur sa mémoire au toucher de « Jouer » : la partie part « sans jeton », pas oubliée", g);
    await avancer(p, 30); await p.waitForTimeout(7000);
    const tard = envois.slice(n0).filter(c => c.op === "debut" && c.retard !== undefined);
    ok(tard.length >= 1 && tard[0].retard >= 1, "9 · la demande de jeton est faite quand même, en retard (avant : aucune demande, record refusé « 0 essai raté »)", envois.slice(n0));
    await p.evaluate(() => { SOURCE = "api"; }); await finir(p, 45); await p.waitForTimeout(6500);
    const sc = envois.slice(n0).filter(c => c.op === "score" && c.score === 45).pop() || {};
    ok(typeof sc.jeton === "string" && sc.jeton.length === 16 && ecrits().some(l => l[0] === "pile" && l[1] === 45) && !(await p.evaluate(() => fileAvent().pile)),
      "9 · le record part avec son jeton et compte", { sc, e: ecrits() });
    await fermer(p); toutesErr.push(...err); await ctx.close(); }
  // ---------- 9b · ancien record en file sans aucune trace de jeton (j absent), réseau revenu : le jeton est redemandé avant l'envoi ----------
  { const { ctx, p, err, envois } = await page(b, { srv });
    await ouvrirPile(p); const n0 = envois.length;
    await p.evaluate(() => { const f = fileAvent(); f.pile = { s: 46, pid: "pid-vieux-9b", tj: Date.now() - 600000, d: 60, app: appareilJeu() }; stock.set("versus.aventFile", JSON.stringify(f)); envoyerFileAvent(); });
    await p.waitForTimeout(8000);
    const tard = envois.slice(n0).filter(c => c.op === "debut" && c.retard !== undefined), sc = envois.slice(n0).filter(c => c.op === "score" && c.score === 46).pop() || {};
    ok(tard.length === 1 && Math.abs(tard[0].retard - 600) <= 5 && typeof sc.jeton === "string" && sc.jeton.length === 16 && ecrits().some(l => l[0] === "pile" && l[1] === 46),
      "9b · record en file sans aucune demande de jeton (10 min après « Jouer ») : jeton redemandé avec retard ≈ 600 s, puis compté", { tard, sc, e: ecrits() });
    await fermer(p); toutesErr.push(...err); await ctx.close(); }
  // ---------- 6 · (relecture jeu-code-donnees) partie très courte finie AVANT l'échec de la 1re demande (réponse en erreur après 3 s) ----------
  { const { ctx, p, err, envois } = await page(b, { srv });
    let nEchecs = 0; srv.lent = c => c.op === "debut" && nEchecs++ < 2;   // v24.31 : les 2 premières demandes échouent (la 2e porte déjà son retard)
    await ouvrirPile(p); const n0 = envois.length; await p.click(".av-case [data-avj='go']"); await p.waitForTimeout(300);
    { const at = await p.evaluate(() => { const b = document.querySelector(".av-case [data-avj='go']"); return { t: b ? b.textContent : null, enJeu: !!document.querySelector(".av-case").jeu.etat().enJeu }; });
      ok(at.t === "⏳ Connexion…" && !at.enJeu, "6 · v21.86 : jeton demandé avant la partie, « ⏳ Connexion… » sur le bouton, la partie attend", at); }
    await p.waitForTimeout(3000);
    ok(await p.evaluate(() => !!document.querySelector(".av-case").jeu.etat().enJeu), "6 · v21.86 : pas de réponse en 3 s, la partie démarre quand même");
    await avancer(p, 8); await p.evaluate(() => { const G = document.querySelector(".av-case").jeu.etat(); G.score = 50; G.t = 8; G.finir(); }); await p.waitForTimeout(600);
    const avant = await p.evaluate(() => ({ ban: !!document.querySelector(".av-case .avj-jeton"), j: (fileAvent().pile || {}).j }));
    ok(!avant.ban && avant.j === undefined, "6 · partie de 8 s finie avant la réponse du 1er jeton : pas encore de bandeau (jeton en route)", avant);
    await attendre(() => p.evaluate(() => !!document.querySelector(".av-case .avj-jeton")), 9000);   // 3 s « occupé », un réessai, encore 3 s
    const apres = await p.evaluate(() => { const x = document.querySelector(".av-case .avj-jeton"); return { ban: x ? x.textContent : null, rec: document.querySelector(".av-case .avj-rec").textContent }; });
    ok(apres.ban && /Pas de réseau au départ|Réseau retrouvé/.test(apres.ban) && !/Il compte au classement/.test(apres.rec), "6 · la 1re demande échoue après la fin : le bandeau apparaît sur l'écran de fin encore affiché (déjà passé au vert si la demande tardive a aussitôt réussi)", apres);
    srv.lent = null;
    const arrive = await attendre(async () => ecrits().some(l => l[0] === "pile" && l[1] === 50), 15000);
    const tard = envois.slice(n0).filter(c => c.op === "debut" && c.retard !== undefined), sc = envois.slice(n0).filter(c => c.op === "score" && c.score === 50);
    ok(arrive && tard.length >= 1 && tard[tard.length - 1].retard >= 8 && sc.length && sc.every(c => typeof c.jeton === "string" && c.jeton.length === 16), "6 · une demande avec retard part, puis le record est compté (jamais envoyé sans jeton)", { arrive, retards: tard.map(c => c.retard), sc: sc.map(c => !!c.jeton) });
    await fermer(p); toutesErr.push(...err); await ctx.close(); }

  // ---------- 8 · appli fermée puis rouverte : dans les 2 h, la demande tardive repart ; au-delà, le record part sans jeton (refusé, gardé) ----------
  for (const [min, compte] of [[50, true], [150, false]]) {
    const tj = Date.parse(T_PAGE) - min * 60000, sc0 = compte ? 70 : 90;
    const { ctx, p, err, envois, bugs } = await page(b, { srv, file: { pile: { s: sc0, apres: 0, app: "t", pid: "rouv" + min, j: "", d: 30, tj, ej: 3 } }, records: { pile: sc0 } });
    const fin = await attendre(async () => envois.some(c => c.op === "score" && c.score === sc0), 12000); await p.waitForTimeout(1200);
    const tard = envois.filter(c => c.op === "debut" && c.retard !== undefined), sc = envois.filter(c => c.op === "score" && c.score === sc0).pop() || {};
    if (compte) ok(fin && tard.length === 1 && Math.abs(tard[0].retard - 3000) <= 2 && typeof sc.jeton === "string" && sc.jeton.length === 16 && ecrits().some(l => l[0] === "pile" && l[1] === sc0),
      "8 · appli rouverte 50 min après « Jouer » : la demande tardive repart (retard 3 000 s), le record compte", { tard: tard.map(c => c.retard), jeton: sc.jeton, ecrits: ecrits() });
    else { await attendre(async () => bugs.length > 0, 8000); const it = bugs.flatMap(x => x.items || []).find(x => x.type === "refus") || {};
      ok(fin && !tard.length && !sc.jeton && (await p.evaluate(() => aventGardes().pile)) === sc0 && /départ sans jeton \(3 essais ratés, plus de 2 h\)/.test(it.detail || ""),
        "8 · rouverte 2 h 30 après : plus de demande, le record part sans jeton, refusé, gardé sur le téléphone, noté au mouchard", { tard: tard.length, it }); }
    toutesErr.push(...err); await ctx.close(); }

  // ---------- 7 · (relecture jeu-joueur) mise en page de l'écran de fin le plus chargé : fantômes + plus de vies + gardé + bandeau ----------
  for (const largeur of [360, 390]) for (const [jeu, cas, sc0, rec, gar] of [["cadeaux", 2, 180, 150, 200], ["luge", 19, 1800, 1500, 2400]]) for (const sombre of [false, true]) {
    const tag = " (" + jeu + ", " + largeur + " px, " + (sombre ? "sombre" : "clair") + ")";
    const { ctx, p, err } = await page(b, { srv, sombre, largeur, records: { [jeu]: rec }, gardes: { [jeu]: gar } });
    srv.bloque = c => c.op === "debut";
    await fermer(p); await p.evaluate(n => { ouvrirAvent(); ouvrirCaseAvent(n); }, cas); await p.waitForTimeout(1200);
    await p.click(".av-case [data-avj='go']"); await p.waitForTimeout(1500); await avancer(p, 150);
    await p.evaluate(s => { const G = document.querySelector(".av-case").jeu.etat(); G.score = s; G.t = 141; if (G.J && G.J.vies) G.msg = "💔 Plus de vies ! Tu as tenu 2 min 21 s."; G.finir(); }, sc0);
    await p.waitForTimeout(500);
    await p.evaluate(() => { const z = document.querySelector(".av-case .avj-fant"); avFantChoix(z, [{ tr: [1], moi: true }, { tr: [1], nom: "Nicolas", or: true }], () => { }); });
    await p.waitForTimeout(200);
    const m = await p.evaluate(() => { const v = document.querySelector(".av-case .avj-voile"), a = document.querySelector(".av-case .avj").getBoundingClientRect();
      const kids = [...v.children].filter(e => !e.hidden && e.getBoundingClientRect().height > 0), R = kids.map(e => e.getBoundingClientRect());
      let chev = 0; for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) if (R[i].bottom > R[j].top + .5 && R[j].bottom > R[i].top + .5 && R[i].right > R[j].left && R[j].right > R[i].left) chev++;
      const go = v.querySelector("[data-avj='go']"); const g = go.getBoundingClientRect(), cx = g.left + g.width / 2, cy = g.top + g.height / 2, el = document.elementFromPoint(cx, cy);
      const ban = document.querySelector(".av-case .avj-jeton"), bb = ban && ban.getBoundingClientRect();
      return { chev, n: kids.length, jeton: !!ban && bb.top >= a.bottom - .5, ico: (() => { const i = v.querySelector(".avj-ico").getBoundingClientRect(); return i.top >= a.top - .5; })(), fant: !!v.querySelector(".avj-fant:not([hidden])"), garde: /Gardé sur ton téléphone/.test(v.textContent), vies: /Plus de vies/.test(v.textContent),
        goDedans: g.top >= a.top - .5 && g.bottom <= a.bottom + .5 && g.left >= a.left && g.right <= a.right, touche: !!(el && el.closest("[data-avj='go']")), defile: v.scrollHeight > v.clientHeight + 1 }; });
    ok(m.jeton && m.fant && m.garde && (jeu !== "cadeaux" || m.vies), "7 · cas le plus chargé réuni (bandeau sous le cadre, fantômes, gardé" + (jeu === "cadeaux" ? ", plus de vies" : "") + ")" + tag, m);
    ok(m.chev === 0, "7 · rien ne se recouvre sur l'écran de fin" + tag, m);
    ok(m.goDedans && m.touche && m.ico && !m.defile, "7 · « Rejouer » et la médaille entièrement visibles, « Rejouer » touchable, sans défiler" + tag, m);
    if (!sombre || largeur === 360) await p.evaluate(() => document.querySelector(".av-case .avj").scrollIntoView({ block: "start" })); await p.screenshot({ path: OUT + "/charge-" + jeu + "-" + largeur + (sombre ? "-sombre" : "-clair") + ".png" });
    srv.bloque = null; await fermer(p); toutesErr.push(...err); await ctx.close(); }

  // ---------- 5 · 🩺 Santé de l'appli : un refus lisible ----------
  for (const sombre of [false, true]) {
    const { ctx, p, err } = await page(b, { admin: true, sombre });
    await p.evaluate(() => { const r = document.querySelector("#reglages"); if (r) r.hidden = false; document.querySelector("#liaison-mouchard").click(); }); await p.waitForTimeout(1200);
    const t = await p.evaluate(() => { const r = document.querySelector("#liaison-res"); let d = r.closest("details"); while (d) { d.open = true; d = d.parentElement && d.parentElement.closest("details"); }
      r.scrollIntoView({ block: "start" }); return r.innerText; });
    ok(/score refusé/.test(t) && /Devlin/.test(t) && /cadeaux · score 200/.test(t) && /7 essais ratés/.test(t) && /🚫/.test(t), "5 · Santé de l'appli : le refus s'affiche (🚫 score refusé, jeu, score, raison, essais)" + (sombre ? " (sombre)" : " (clair)"),
      [t.slice(0, 300), await p.evaluate(() => ({ n: document.querySelectorAll("#liaison-mouchard").length, adm: !!document.querySelector("#regl-adm"), dans: !!(document.querySelector("#liaison-mouchard") || { closest() { } }).closest("#regl-adm"), tc: (document.querySelector("#liaison-res") || {}).textContent }))]);
    const deb = await p.evaluate(() => [...document.querySelectorAll("#liaison-res *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > innerWidth + 1; }).length);
    ok(!deb, "5 · 390 px : rien ne déborde" + (sombre ? " (sombre)" : " (clair)"), deb);
    await nettoyer(p); await p.waitForTimeout(300); await p.screenshot({ path: OUT + "/sante" + (sombre ? "-sombre" : "-clair") + ".png" });
    toutesErr.push(...err); await ctx.close(); }

  ok(!toutesErr.length, "0 erreur JS", toutesErr);
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
