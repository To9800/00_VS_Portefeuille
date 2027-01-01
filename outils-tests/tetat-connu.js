/* Test (15/12/2026) · ⚡ « DERNIER ÉTAT CONNU TOUT DE SUITE », PARTOUT (Théo, 13/12 : « pour tous les jeux… et pour tout, en fait, toute l'application »)
   et 📸 le concours photo plus rapide (Noël et 2027 : la PREMIÈRE ouverture ne doit plus attendre le serveur).
   Mesure, écran par écran, le temps d'ouverture sur un téléphone simulé MODESTE (processeur ×4 plus lent, 390 px) avec un serveur LENT
   (chaque réponse arrive après 3 s, DELAI=ms pour changer) :
     1. « hier » (3 h avant) : une première visite, serveur rapide, qui passe par tous les écrans (l'appareil garde ce qu'il a vu) ;
     2. « maintenant » : l'appli rouverte, puis UN écran, mesuré du toucher jusqu'à ce qu'il soit vraiment là (plus de « Chargement… »,
        « … arrivent… », « Connexion au serveur… »). Chaque écran est mesuré sur une ouverture neuve de l'appli (comme un joueur qui ouvre
        l'appli et va droit à cet écran).
   Le faux serveur est le VRAI moteur du serveur (app_scripts/versus, chargé dans un faux Apps Script, comme tphoto-mois.js) : seules les données
   du classement sont inventées (fausses données, jamais les vraies). Jamais un montant : seuls des scores et des % circulent.
   Vérifie aussi : rien de ce que l'appli garde sur l'appareil ne contient un montant d'un autre joueur ni le thème d'un concours avant son jour ;
   0 erreur JS. Tableau AVANT/APRÈS si AVANT=port (origin/main servi à part).
   Lancer depuis la racine : python3 -m http.server 8941 &  puis  PORT=8941 SRV=<app_scripts>/versus node outils-tests/tetat-connu.js
   (AVANT=8942 pour comparer ; SEUL=motif pour ne mesurer que certains écrans ; CAPTURES=dossier) */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const PORT = process.env.PORT || 8941, AVANT = process.env.AVANT, DELAI = +(process.env.DELAI || 3000), CPU = +(process.env.CPU || 4), SEUL = process.env.SEUL ? new RegExp(process.env.SEUL, "i") : null;
const SRV = process.env.SRV || "/home/user/app_scripts/versus";
const OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "etat-connu"); fs.mkdirSync(OUT, { recursive: true });
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"], CLES = { t: "Théo", k: "Kévin", c: "Clément", d: "Devlin", n: "Nicolas" };
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); };

/* ---------- le vrai serveur, dans un faux Apps Script (le même que tphoto-mois.js) ---------- */
function serveur() {
  const feuilles = {}, PROPS = {}, CACHE = {}, HORLOGE = { ms: Date.parse("2026-12-15T09:00:00Z") };
  const F = nom => { const t = feuilles[nom]; return {
    getLastRow: () => t.length, getLastColumn: () => Math.max(1, ...t.map(l => (l || []).length)), getName: () => nom,
    getRange: (r, c, n, m) => ({ getValues: () => Array.from({ length: n || 1 }, (_, i) => Array.from({ length: m || 1 }, (_, k) => { const l = t[r - 1 + i] || []; const v = l[c - 1 + k]; return v === undefined ? "" : v; })),
      getValue() { return this.getValues()[0][0]; }, getDisplayValues() { return this.getValues().map(l => l.map(String)); },
      setValues(v) { v.forEach((l, i) => { const L = t[r - 1 + i] = t[r - 1 + i] || []; l.forEach((x, k) => { L[c - 1 + k] = x; }); }); return this; },
      setValue(v) { return this.setValues([[v]]); }, setFontWeight() { return this; }, setNumberFormat() { return this; } }),
    appendRow: l => { t.push(l.slice()); }, setFrozenRows() { }, hideSheet() { }, deleteRows() { throw new Error("jamais de suppression"); } }; };
  const pad = n => String(n).padStart(2, "0");
  class FausseDate extends Date { constructor(...a) { if (a.length) super(...a); else super(HORLOGE.ms); } static now() { return HORLOGE.ms; } }
  const sb = { console, JSON, Math, Date: FausseDate, Uint8Array, Set, PROPS,
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => PROPS[k] === undefined ? null : PROPS[k], getProperties: () => Object.assign({}, PROPS), setProperty: (k, v) => { PROPS[k] = String(v); }, setProperties: o => { Object.keys(o).forEach(k => { PROPS[k] = String(o[k]); }); }, deleteProperty: k => { delete PROPS[k]; }, getKeys: () => Object.keys(PROPS) }) },
    Utilities: { formatDate: (d, tz, f) => { const x = new Date(d.getTime() + 3600e3); return f.replace("yyyy", x.getUTCFullYear()).replace("MM", pad(x.getUTCMonth() + 1)).replace("dd", pad(x.getUTCDate())).replace("HH", pad(x.getUTCHours())).replace("mm", pad(x.getUTCMinutes())).replace("ss", pad(x.getUTCSeconds())); },
      getUuid: () => require("crypto").randomUUID(), computeDigest: (a, s) => Array.from(require("crypto").createHash("sha256").update(String(s), "utf8").digest()).map(b => b > 127 ? b - 256 : b), DigestAlgorithm: { SHA_256: "sha256" }, Charset: { UTF_8: "utf8" } },
    SpreadsheetApp: { flush() { }, getActive: () => ({ getSpreadsheetTimeZone: () => "Europe/Paris", getSheets: () => NOMS.map(n => ({ getName: () => "Data " + n })), getSheetByName: n => feuilles[n] ? F(n) : null, insertSheet: n => { feuilles[n] = []; return F(n); } }) },
    LockService: { getScriptLock: () => ({ tryLock() { return true; }, waitLock() { }, releaseLock() { }, hasLock() { return false; } }) },
    CacheService: { getScriptCache: () => ({ get: k => CACHE[k] === undefined ? null : CACHE[k], getAll: l => { const o = {}; l.forEach(k => { if (CACHE[k] !== undefined) o[k] = CACHE[k]; }); return o; }, put: (k, v) => { CACHE[k] = String(v); }, putAll: o => { Object.keys(o).forEach(k => { CACHE[k] = String(o[k]); }); }, remove: k => { delete CACHE[k]; } }) },
    MailApp: { sendEmail() { } }, ContentService: { MimeType: { JSON: "json" }, createTextOutput: t => ({ setMimeType() { return JSON.parse(t); } }) } };
  vm.createContext(sb);
  const fichiers = fs.readdirSync(SRV).filter(f => /\.js$/.test(f)).sort((a, b) => a === "API.js" ? -1 : b === "API.js" ? 1 : a.localeCompare(b));
  for (const f of fichiers) vm.runInContext(fs.readFileSync(path.join(SRV, f), "utf8"), sb, { filename: f });
  vm.runInContext("vsVerifierCle_ = c => { const n = " + JSON.stringify(CLES) + "[c]; if (!n) throw vsErreur_('cle', 'Clé inconnue'); return n === 'Théo' ? { role: 'admin' } : { role: 'perso', nom: n }; }; vsPersonnes_ = () => " + JSON.stringify(NOMS) + ";", sb);
  sb.DONNEES = "{}"; vm.runInContext("vsLectureTexte_ = () => DONNEES;", sb);   // le classement : des données inventées (le reste = le vrai moteur)
  /** l'heure de Paris (hiver, UTC+1) : « 2027-01-08 10:00 » */
  sb.quand = paris => { const ms = Date.parse(paris.replace(" ", "T") + ":00+01:00"), x = new Date(ms + 3600e3), j = x.getUTCFullYear() * 10000 + (x.getUTCMonth() + 1) * 100 + x.getUTCDate(); HORLOGE.ms = ms; sb.J = j;
    vm.runInContext("VS_AVENT_AUJ_J = " + j + "; VS_AVENT_MIN = " + (x.getUTCHours() * 60 + x.getUTCMinutes()) + ";", sb); };
  sb.post = (cle, corps) => { const r = sb.doPost({ postData: { contents: JSON.stringify(Object.assign({ cle }, corps)) } }); delete r.srvMs; return r; };
  sb.jeux = () => { const j = sb.J, fin = Math.min(Math.floor(j / 100), 202712), mois = [];
    for (let m = 202701; m <= fin; m++) mois.push(sb.vsJxMoisCalcul_({ mois: m, grand: null, petits: [], chasse: null, enquete: null, photo: sb.vsPhotoMoisLu_(m, j) }, NOMS));
    return { ok: true, ouvert: true, saison: 2027, aujourdhui: j, mois, jours: {}, classement: sb.vsJxSaisonCalcul_(mois, NOMS), fini: false, champions: [] }; };
  return sb;
}

/* ---------- les données du classement (inventées) : Kévin voit les autres en % seulement (serveur : « prive », montants remis à l'échelle) ---------- */
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = (genere, jusqua, session) => ({ ok: true, version: 88, genere, majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, prive: n !== "Kévin" || undefined, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)].concat(jusqua >= 202612 ? [ligne(202612, 1010, 0.002 + i / 1000)] : []) })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005], [202612, 0.003]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session: session || { role: "perso", nom: "Kévin" }, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });

/* ---------- les écrans mesurés ----------
   aller : ce que fait le joueur (dans la page) ; zone : où regarder ; il faut : un élément qui prouve que l'écran est là */
const PAS_PRET = "Chargement|arrivent…|arrive…|arrivent bientôt|Connexion au serveur|Connexion…|Le serveur répond|Le jeu arrive|Je demande au serveur";
const PODIUM = (mode, quoi) => 'stock.set("versus.podMode", "' + mode + '"); ' + (quoi ? quoi + "; " : "") + 'garder(); if (vueActive() === "trophees") rendreTrophees(); else allerA("trophees");';
const ECRANS = [
  // 15 décembre 2026 (calendrier de l'Avent, concours photo de Noël en phase photo)
  { j: "dec", nom: "Ouverture › Classement", aller: "", zone: "#v-classement", faut: ".tour, table, .cl-l, li" , texte: "Clément" },
  { j: "dec", nom: "Mois", aller: 'allerA("mois")', zone: "#v-mois", faut: "*" },
  { j: "dec", nom: "Podium › 🏁 Bourse › Course", aller: PODIUM("bourse", 'ETAT.podium = "gp"'), zone: "#v-trophees", faut: ".saison .s-corps *" },
  { j: "dec", nom: "Podium › 🏁 Bourse › Stand", aller: PODIUM("bourse", 'ETAT.podium = "stand"'), zone: "#v-trophees", faut: ".saison .s-corps *" },
  { j: "dec", nom: "Podium › 🏁 Bourse › Écurie", aller: PODIUM("bourse", 'ETAT.podium = "ecurie"'), zone: "#v-trophees", faut: ".saison .s-corps *" },
  { j: "dec", nom: "🎮 Jeux › Jouer", aller: PODIUM("jeux", 'stock.set("versus.jxOnglet", "jouer")'), zone: "#v-trophees", faut: ".jx-page *" },
  { j: "dec", nom: "🎮 Jeux › Classement (roi de Noël)", aller: PODIUM("jeux", 'stock.set("versus.jxOnglet", "classement")'), zone: "#v-trophees", faut: ".jx-page *" },
  { j: "dec", nom: "🎮 Jeux › Stats", aller: PODIUM("jeux", 'stock.set("versus.jxOnglet", "stats")'), zone: "#v-trophees", faut: ".jx-page *" },
  { j: "dec", nom: "🎮 Jeux › Butin", aller: PODIUM("jeux", 'stock.set("versus.jxOnglet", "objets")'), zone: "#v-trophees", faut: ".jx-page *" },
  { j: "dec", nom: "🗄️ Vitrine", aller: PODIUM("vitrine"), zone: "#v-trophees", faut: "*" },
  { j: "dec", nom: "🎄 Avent › le calendrier", aller: "ouvrirAvent()", zone: ".av-ov", faut: ".av-grille .av-c" },
  { j: "dec", nom: "🎄 Avent › case du jour (15, un jeu)", aller: "ouvrirCaseAvent(15)", zone: ".av-case", faut: ".av-jeu *", clas: true },
  { j: "dec", nom: "🎄 Avent › case d'avant (12, un jeu)", aller: "ouvrirCaseAvent(12)", zone: ".av-case", faut: ".av-jeu *", clas: true },
  { j: "dec", nom: "📸 Avent › case 13 (concours photo de Noël)", aller: "ouvrirCaseAvent(13)", zone: ".av-case .ph-zone", faut: ".ph-t, .ph-banniere, .ph-quand, .ph-etape, button, p" },
  { j: "dec", nom: "👤 Moi (sans fichier relié)", aller: 'allerA("moi")', zone: "#v-moi", faut: "*" },
  // 10 janvier 2027 (grand jeu, petit jeu, concours photo du mois en phase photo)
  { j: "jan", nom: "2027 · Ouverture › Classement", aller: "", zone: "#v-classement", faut: ".tour, table, li", texte: "Clément" },
  { j: "jan", nom: "2027 · 🎮 Jeux › Jouer (cartes du mois)", aller: PODIUM("jeux", 'stock.set("versus.jxOnglet", "jouer")'), zone: "#v-trophees", faut: ".ph-jxf", cartes: true },
  { j: "jan", nom: "2027 · 📸 Concours photo du mois", aller: "photoOuvrir2027()", zone: ".ph-ov .ph-zone", faut: ".ph-t, .ph-banniere, .ph-quand, .ph-etape, button, p" },
  { j: "jan", nom: "2027 · 🎮 Jeux › Classement (saison)", aller: PODIUM("jeux", 'stock.set("versus.jxOnglet", "classement")'), zone: "#v-trophees", faut: ".jx-page *" },
  { j: "jan", nom: "2027 · 🎮 Jeux › Stats", aller: PODIUM("jeux", 'stock.set("versus.jxOnglet", "stats")'), zone: "#v-trophees", faut: ".jx-page *" },
  { j: "jan", nom: "2027 · 🏁 Bourse › Course", aller: PODIUM("bourse", 'ETAT.podium = "gp"'), zone: "#v-trophees", faut: ".saison .s-corps *" },
  // 26 décembre 2026 (vote de Noël)
  { j: "vote", nom: "🗳️ Vote de Noël", aller: "ouvrirVoteNoel()", zone: ".vn-ov .vn-corps", faut: "button, p" }
];
const JOURS = { dec: { quand: "2026-12-15 19:00", hier: "2026-12-15 16:00", jusqua: 202612, ouvertes: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14] },
  jan: { quand: "2027-01-10 19:00", hier: "2027-01-10 16:00", jusqua: 202612, ouvertes: [] },
  vote: { quand: "2026-12-26 19:00", hier: "2026-12-26 16:00", jusqua: 202612, ouvertes: [] } };
/** le serveur se souvient des cases ouvertes par chacun, chaque jour (la case du jour seulement) */
function preparerServeur(S, J) {
  const fin = Math.min(J.quand < "2026-12-25" ? +J.quand.slice(8, 10) - 1 : 24, 24);
  for (let d = 1; d <= fin; d++) { S.quand("2026-12-" + String(d).padStart(2, "0") + " 09:00"); for (const c of ["k", "c", "d"]) { try { S.post(c, { action: "aventCase", jour: d }); } catch (e) { } } }
}
const msParis = q => Date.parse(q.replace(" ", "T") + ":00+01:00");

/** une ouverture de l'appli : o.delai (ms avant chaque réponse), o.quand (heure de Paris), o.cpu (×) ; le contexte garde l'appareil d'une ouverture à l'autre */
async function ouvrir(ctx, port, S, o) {
  S.quand(o.quand); S.DONNEES = JSON.stringify(donnees(o.quand.replace(" ", "T") + ":00", o.jusqua, o.session));
  const p = await ctx.newPage(), err = [], req = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource|WebGL|GPU stall|GL Driver|GroupMarkerNotSet/.test(m.text())) err.push(m.text()); });
  await p.clock.install({ time: new Date(msParis(o.quand)) }); await p.clock.resume();
  await p.route("https://script.google.com/**", async r => {
    let c = {}; try { c = JSON.parse(r.request().postData() || "{}"); } catch (e) { }
    const e = { a: (c.action || "?") + (c.op ? ":" + c.op : ""), t: Date.now() }; req.push(e);
    if (o.panne || (o.panneHisto && e.a === "avent:historique")) return r.abort();   // réseau coupé (panneHisto : l'historique des jeux seul)
    let rep;
    try { const c2 = Object.assign({}, c); delete c2.cle; rep = c.action === "jeux" ? S.jeux() : S.post(CLES[c.cle] ? c.cle : "k", c2); } catch (x) { rep = { ok: false, message: String(x && x.message) }; }
    if (o.delai) await new Promise(x => setTimeout(x, o.delai));
    r.fulfill({ contentType: "application/json", body: JSON.stringify(rep) }).catch(() => { });
  });
  if (o.cpu > 1) { const cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: o.cpu }); }
  const t0 = Date.now();
  await p.goto("http://localhost:" + port + "/index.html");
  return { p, err, req, t0 };
}
/** l'écran est-il là ? (dans la page) */
function pret([zone, faut, texte, pasPret, clas, cartes]) {
  const z = document.querySelector(zone); if (!z || !z.offsetParent && getComputedStyle(z).position !== "fixed") return false;
  if (!z.querySelector(faut)) return false;
  const t = z.innerText || ""; if (texte && !t.includes(texte)) return false;   // le texte VISIBLE (pas les onglets cachés)
  if (new RegExp(pasPret).test(t)) return false;
  if (clas) { const c = z.querySelector(".av-clas"); if (c && /arrive|⏳/.test(c.textContent)) return false; }
  if (cartes) { const c = z.querySelector(".ph-jxf"); if (!c || /Chargement/.test(c.textContent)) return false; }
  return true;
}
const sec = ms => ms === undefined || ms === null ? "—" : ms >= 15000 ? "> 15 s" : (ms / 1000).toFixed(1).replace(".", ",") + " s";
async function enlever(p) { await p.evaluate(() => document.querySelectorAll(".tuto, .revel, .regles:not(.vn-ov), .bulle-portrait, .ba, .nvs, .f1-ov, .ann-ov, .nv-bulle").forEach(x => x.remove())).catch(() => { }); }
/** la page « réveillée » (D là, copie ou serveur) */
async function attendreD(p, max) { const t = Date.now(); while (Date.now() - t < max) { if (await p.evaluate(() => typeof D !== "undefined" && !!D && !!D.personnes).catch(() => false)) return Date.now() - t; await p.waitForTimeout(40); } return null; }
async function stocker(ctx, J) {
  await ctx.addInitScript(([ouvertes]) => {
    if (localStorage.getItem("versus.cle")) return;   // seulement la première fois : l'appareil garde ensuite ce qu'il a vu
    for (const k of ["tuto1", "bullePortrait", "chauffe1", "chauffeFete", "saison1", "q3dAffichette", "ecurieTeaser", "aventVies", "aventRepart", "ecuBandeau", "lutinVu", "portraitOu", "accVu", "gpVu.2027", "baVu.2027"]) localStorage.setItem("versus." + k, k.startsWith("gpVu") || k.startsWith("baVu") ? "202712" : "1");
    for (let m = 202701; m <= 202712; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); localStorage.setItem("versus.mjFin." + m, "1"); }
    localStorage.setItem("versus.cle", "k"); localStorage.setItem("versus.vue", "classement"); localStorage.setItem("versus.exclVus", "[]"); localStorage.setItem("versus.avent", JSON.stringify(ouvertes));
    window.VER_SON_OFF = true;
  }, [J.ouvertes]);
}
/** la visite d'« hier » : serveur rapide, tous les écrans du jour, puis on ferme */
async function visiteHier(ctx, port, S, cle, J, tous) {
  const V = await ouvrir(ctx, port, S, { quand: J.hier, jusqua: J.jusqua, delai: 60, cpu: 1 });
  await V.p.waitForFunction(() => typeof SOURCE !== "undefined" && SOURCE === "api", null, { timeout: 20000 }).catch(() => { });
  await V.p.waitForTimeout(1500); await enlever(V.p);
  for (const E of ECRANS.filter(x => tous && x.j === cle && x.aller)) {
    await V.p.evaluate(a => { document.querySelectorAll(".av-case, .av-ov, .ph-ov, .vn-ov").forEach(x => x.fermer ? x.fermer() : x._fermer ? x._fermer() : x.remove()); try { new Function(a)(); } catch (e) { } }, E.aller).catch(() => { });
    await V.p.waitForTimeout(1600); await enlever(V.p);
  }
  await V.p.evaluate(() => { document.querySelectorAll(".av-case, .av-ov, .ph-ov, .vn-ov").forEach(x => x.remove()); allerA("classement"); }).catch(() => { });
  await V.p.waitForTimeout(800);
  const err = V.err.slice(); await V.p.close(); return err;
}
/** mesure un écran sur une ouverture neuve de l'appli (serveur lent, processeur lent) : ms (du toucher à l'écran prêt), ou null au-delà de 15 s */
async function mesurer(ctx, port, S, E, J) {
  const V = await ouvrir(ctx, port, S, { quand: J.quand, jusqua: J.jusqua, delai: DELAI, cpu: CPU });
  const dD = await attendreD(V.p, 20000);
  let ms = null;
  if (!E.aller) {   // l'ouverture elle-même : du chargement de la page au classement à l'écran
    const t = Date.now(); while (Date.now() - t < 15000) { if (await V.p.evaluate(pret, [E.zone, E.faut, E.texte || "", PAS_PRET, !!E.clas, !!E.cartes]).catch(() => false)) { ms = Date.now() - V.t0; break; } await V.p.waitForTimeout(30); }
  } else {
    await V.p.waitForTimeout(300); await enlever(V.p);
    const t = Date.now();
    await V.p.evaluate(a => { try { new Function(a)(); } catch (e) { console.error("aller : " + e.message); } }, E.aller);
    if (process.env.CAPT) {   // la capture de l'écran 0,7 s après le toucher (le serveur, lui, répond en 3 s) : ce que voit le joueur pendant l'attente
      await V.p.waitForTimeout(700); const nom = (process.env.ETIQ || "") + "-" + E.nom.replace(/[^\wÀ-ÿ]+/g, "-").replace(/^-|-$/g, "") + (process.env.SOMBRE ? "-sombre" : "-clair") + ".png";
      await V.p.screenshot({ path: path.join(OUT, nom) }).catch(() => { }); }
    if (process.env.VOIR) { await V.p.waitForTimeout(+process.env.VOIR); console.log("    [" + process.env.VOIR + " ms] " + await V.p.evaluate(z => { const e = document.querySelector(z); return e ? (e.innerText || "").replace(/\s+/g, " ").slice(0, 900) : "(absent)"; }, E.zone).catch(() => "?")); }
    while (Date.now() - t < 15000) { if (await V.p.evaluate(pret, [E.zone, E.faut, E.texte || "", PAS_PRET, !!E.clas, !!E.cartes]).catch(() => false)) { ms = Date.now() - t; break; } await V.p.waitForTimeout(30); }
  }
  const vu = ms === null ? await V.p.evaluate(z => { const e = document.querySelector(z); return e ? (e.textContent || "").replace(/\s+/g, " ").slice(0, 300) : "(absent)"; }, E.zone).catch(() => "?") : "";
  const r = { ms, dD, vu, err: V.err.slice(), req: V.req.map(x => x.a), p: V.p };
  return r;
}
(async () => {
  if (!fs.existsSync(path.join(SRV, "Demarrage.js"))) { console.log("NON serveur introuvable (SRV=" + SRV + ")"); process.exit(1); }
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const vers = [["APRÈS", PORT]].concat(AVANT ? [["AVANT", AVANT]] : []), TAB = {}, ERR = {};
  /* deux façons d'arriver sur un écran : « 1re » = l'appli a déjà été ouverte hier, mais pas cet écran (rien de lui sur l'appareil) ;
     « revu » = l'écran a déjà été ouvert hier (sa dernière copie est sur l'appareil) */
  const MODES = (process.env.MODES || "1re,revu").split(","), versions = [];
  vers.forEach(([v, port]) => MODES.forEach(m => versions.push([v + " " + m, port, m === "revu"])));
  for (const [nomV, port, tous] of versions) {
    for (const cle of Object.keys(JOURS)) {
      const J = JOURS[cle], L = ECRANS.filter(x => x.j === cle && (!SEUL || SEUL.test(x.nom))); if (!L.length) continue;
      for (const E of L) {
        const S = serveur(); preparerServeur(S, J);
        const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", timezoneId: "Europe/Paris", colorScheme: process.env.SOMBRE ? "dark" : "light" });
        await stocker(ctx, J);
        const e1 = await visiteHier(ctx, port, S, cle, J, tous);
        const M = await mesurer(ctx, port, S, E, J);
        (TAB[E.nom] = TAB[E.nom] || {})[nomV] = M.ms;
        ERR[nomV] = (ERR[nomV] || []).concat(e1, M.err);
        console.log("  " + nomV + " · " + E.nom + " : " + sec(M.ms) + (M.vu ? "  [à l'écran : " + M.vu + "]" : "") + (process.env.REQ ? "  " + M.req.join(",") : ""));
        await M.p.close(); await ctx.close();
      }
    }
  }
  /* ---------- 🔒 ce que l'appareil garde (APRÈS seulement) ---------- */
  if (!SEUL || process.env.CONTROLES) {
    const lireTout = p => p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return o; });
    // 1. Kévin, 10 janvier 2027 : chaque copie est à son nom, sans montant, et sans le moindre « € »
    { const J = JOURS.jan, S = serveur(); preparerServeur(S, J); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", timezoneId: "Europe/Paris" }); await stocker(ctx, J);
      await visiteHier(ctx, PORT, S, "jan", J, true); const V = await ouvrir(ctx, PORT, S, { quand: J.quand, jusqua: J.jusqua, delai: 50, cpu: 1 }); await V.p.waitForTimeout(5000);
      const st = await lireTout(V.p), ec = Object.keys(st).filter(k => k.startsWith("versus.ec.") || k === "versus.photoEtat");
      const L = ec.map(k => { try { return [k, JSON.parse(st[k])]; } catch (e) { return [k, null]; } });
      ok(ec.length >= 3, "copies gardées sur l'appareil : " + ec.join(", "), ec);
      ok(L.every(([, o]) => o && o.qui === "Kévin"), "chaque copie est au nom du joueur (Kévin)", L.map(([k, o]) => k + ":" + (o && o.qui)));
      ok(L.every(([k]) => !/€|"(valeur|montant|versements?|patrimoine|investi)"/.test(st[k])), "aucune copie ne contient un montant (ni « € », ni valeur, montant, versement…)");
      ok(!/"maintenant":/.test(ec.map(k => st[k]).join("")), "l'heure du serveur n'est jamais gardée dans une copie");
      await V.p.close(); await ctx.close(); }
    // 2. 7 janvier 2027 (veille du concours) : rien n'est demandé au concours à l'ouverture, aucun thème gardé
    { const J = { quand: "2027-01-07 19:00", hier: "2027-01-07 16:00", jusqua: 202612, ouvertes: [] }, S = serveur(); preparerServeur(S, J); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", timezoneId: "Europe/Paris" }); await stocker(ctx, J);
      const V = await ouvrir(ctx, PORT, S, { quand: J.quand, jusqua: J.jusqua, delai: 50, cpu: 1 }); await V.p.waitForTimeout(5000);
      const st = await lireTout(V.p);
      ok(!V.req.some(x => x.a === "photo:etat"), "7/01 (veille du concours) : rien n'est demandé au concours à l'ouverture", V.req.map(x => x.a));
      ok(!/"theme":"[^"]/.test(JSON.stringify(st)), "7/01 : aucun thème de concours sur l'appareil");
      ok(!V.err.length, "7/01 : 0 erreur JS", V.err.slice(0, 3));
      await V.p.close(); await ctx.close(); }
    // 3. 8 janvier 2027 : l'état du concours est demandé dès l'ouverture, EN MÊME TEMPS que la grande question (pas après)
    { const J = { quand: "2027-01-08 19:00", hier: "2027-01-08 16:00", jusqua: 202612, ouvertes: [] }, S = serveur(); preparerServeur(S, J); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", timezoneId: "Europe/Paris" }); await stocker(ctx, J);
      const V = await ouvrir(ctx, PORT, S, { quand: J.quand, jusqua: J.jusqua, delai: DELAI, cpu: 1 }); await V.p.waitForTimeout(DELAI + 2500);
      const d = V.req.find(x => x.a === "demarrage"), ph = V.req.filter(x => x.a === "photo:etat");
      ok(d && ph.length === 1 && Math.abs(ph[0].t - d.t) < 1500, "8/01 : le concours est préparé à l'ouverture, en même temps que la grande question, une seule fois", V.req.map(x => x.a + "@" + (x.t - V.t0)));
      await V.p.close(); await ctx.close(); }
    // 4. admin en date simulée : rien n'est gardé (ni copie, ni concours)
    { const J = JOURS.jan, S = serveur(); preparerServeur(S, J); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", timezoneId: "Europe/Paris" });
      await ctx.addInitScript(() => { if (localStorage.getItem("versus.cle")) return; localStorage.setItem("versus.cle", "t"); localStorage.setItem("versus.tuto1", "1"); localStorage.setItem("versus.dateSim", "2027-01-10"); sessionStorage.setItem("versus.adminOn", "1"); });
      const V = await ouvrir(ctx, PORT, S, { quand: J.quand, jusqua: J.jusqua, delai: 50, cpu: 1, session: { role: "admin" } }); await V.p.waitForTimeout(4000);
      await V.p.evaluate(() => { try { stock.set("versus.podMode", "jeux"); stock.set("versus.jxOnglet", "stats"); allerA("trophees"); rendreTrophees(); } catch (e) { } }); await V.p.waitForTimeout(2000);
      const st = await lireTout(V.p), sim = await V.p.evaluate(() => simulation());
      ok(sim && !Object.keys(st).some(k => k.startsWith("versus.ec.")), "admin en date simulée : aucune copie gardée", { sim, cles: Object.keys(st).filter(k => k.startsWith("versus.ec.")) });
      await V.p.close(); await ctx.close(); }
  }
  /* ---------- 🔒 relecture du 15/12 : appareil partagé, vieilles réponses, zone fermée, orientation, modes admin, périodes, stockage ---------- */
  if (!SEUL || process.env.CONTROLES) {
    const CP = p => p.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith("versus.ec.") || k === "versus.photoEtat").sort());
    const lect = p => p.evaluate(async () => { for (const c of [{ action: "voteNoel", op: "etat" }, { action: "awards", op: "etat" }, { action: "avent", op: "historique" }, { action: "semaine", op: "etat" }]) await posterAdmin(c).catch(() => null); try { PH_PRE.t = 0; await photoCharger(true); } catch (e) { } });
    const ctxN = async J => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", timezoneId: "Europe/Paris" }); await stocker(ctx, J); return ctx; };
    // 5. appareil partagé : Kévin « Oublier la clé » → tout part ; puis Nicolas tape SA clé pendant une panne → rien de Kévin (vote, jeton photo)
    { const J = JOURS.vote, S = serveur(); preparerServeur(S, J); const ctx = await ctxN(J);
      const V = await ouvrir(ctx, PORT, S, { quand: J.quand, jusqua: J.jusqua, delai: 50, cpu: 1 }); await V.p.waitForTimeout(4000); await lect(V.p); await V.p.waitForTimeout(500);
      const avant = await CP(V.p), tok = await V.p.evaluate(() => { const P = photoConnu(); return P && P.moi && P.moi.tok || null; });
      await V.p.evaluate(() => document.querySelector("#oublier-cle").click()); const apres = await CP(V.p); await V.p.close();
      ok(avant.includes("versus.ec.voteNoel:etat") && avant.includes("versus.photoEtat") && !apres.length, "appareil partagé : « Oublier la clé » efface toutes les copies (vote, photo…)", { avant, apres });
      const W = await ouvrir(ctx, PORT, S, { quand: "2026-12-26 19:02", jusqua: J.jusqua, panne: true, cpu: 1 }); await W.p.waitForTimeout(1500);
      await W.p.evaluate(() => { stock.set(CLES.cle, "n"); const e = document.querySelector("#ecran-cle"); if (e) e.hidden = true; charger(true); }); await W.p.waitForTimeout(4000); await W.p.close();
      const X = await ouvrir(ctx, PORT, S, { quand: "2026-12-26 19:04", jusqua: J.jusqua, panne: true, cpu: 1 }); await X.p.waitForTimeout(2500);
      const r = await X.p.evaluate(t => ({ moi: typeof D !== "undefined" && D ? moiVrai() : null, vote: !!(VNS.srv && VNS.srv.monVote), aw: !!(AWS.srv && AWS.srv.monVote), tok: (() => { const P = photoConnu(); return P && P.moi && P.moi.tok || null; })(), lu: ["voteNoel:etat", "awards:etat", "semaine:etat"].some(k => !!ecLire(k)) }), tok);
      ok(!r.vote && !r.aw && !r.tok && !r.lu, "appareil partagé + panne : Nicolas ne reçoit ni le vote ni le jeton photo de Kévin", { tokKevin: tok, r }); await X.p.close(); await ctx.close(); }
    // 5b. même chose sans « Oublier » : la clé de l'appareil change (autre joueur) → les copies de Kévin ne sont plus lues, et sont effacées
    { const J = JOURS.vote, S = serveur(); preparerServeur(S, J); const ctx = await ctxN(J);
      const V = await ouvrir(ctx, PORT, S, { quand: J.quand, jusqua: J.jusqua, delai: 50, cpu: 1 }); await V.p.waitForTimeout(4000); await lect(V.p); const avant = await CP(V.p);
      await V.p.evaluate(() => localStorage.setItem("versus.cle", "n")); await V.p.close();
      const X = await ouvrir(ctx, PORT, S, { quand: "2026-12-26 19:04", jusqua: J.jusqua, panne: true, cpu: 1 }); await X.p.waitForTimeout(2500);
      const r = await X.p.evaluate(() => ({ vote: !!(VNS.srv && VNS.srv.monVote), tok: (() => { const P = photoConnu(); return P && P.moi && P.moi.tok || null; })(), copies: Object.keys(localStorage).filter(k => k.startsWith("versus.ec.") || k === "versus.photoEtat") }));
      ok(avant.length >= 3 && !r.vote && !r.tok && !r.copies.length, "clé changée sur l'appareil (panne) : copies de l'autre joueur ignorées et effacées", { avant, r }); await X.p.close(); await ctx.close(); }
    // 6. une vieille partie de la grande question ne passe jamais par-dessus une lecture fraîche (rafraîchissement du classement) ; après mon vote, la copie dit « tu as voté »
    { const J = JOURS.vote, S = serveur(); preparerServeur(S, J); const ctx = await ctxN(J);
      const V = await ouvrir(ctx, PORT, S, { quand: J.quand, jusqua: J.jusqua, delai: 50, cpu: 1 }); await V.p.waitForTimeout(4500);
      const r = await V.p.evaluate(async () => { const avait = !!DEM_PARTS; if (DEM_PARTS) DEM_PARTS.voteNoel = Object.assign({}, DEM_PARTS.voteNoel || {}, { ok: true, visible: true, VIEUX: 1 });
        await posterAdmin({ action: "voteNoel", op: "etat" }); distribuerDemarrage(); await charger(true).catch(() => { }); await new Promise(x => setTimeout(x, 2500));
        const a = localStorage.getItem("versus.ec.voteNoel:etat") || "";
        ecApresEnvoi({ action: "voteNoel", op: "voter" }, { ok: true, voteNoel: { visible: true, ouvert: true, monVote: { d: [["a", "b", "a"]], r: [] } } });
        ecGarder("voteNoel:etat", { ok: true, visible: true, ouvert: true, monVote: null }, Date.now() - 5000);   // une lecture partie AVANT mon vote, qui répond après
        const o = JSON.parse(localStorage.getItem("versus.ec.voteNoel:etat") || "null");
        return { avait, vieux: /VIEUX/.test(a), garde: !!a, voteGarde: !!(o && o.r.monVote) }; });
      ok(r.garde && !r.vieux, "rafraîchissement du classement : la vieille partie de l'ouverture ne remplace pas la copie fraîche", r);
      ok(r.voteGarde, "après mon vote : la copie garde « tu as voté » (une réponse demandée avant le vote est ignorée)", r); await V.p.close();
      const W = await ouvrir(ctx, PORT, S, { quand: "2026-12-26 19:05", jusqua: J.jusqua, delai: DELAI, cpu: 1 }); await W.p.waitForTimeout(1500);
      const rv = await W.p.evaluate(() => ({ seme: !!(VNS.srv && VNS.srv.monVote), lu: !!(ecLire("voteNoel:etat") || {}).monVote, permis: ecPermis(), semes: Object.keys(EC_SEMES), copie: (localStorage.getItem("versus.ec.voteNoel:etat") || "").slice(0, 160) }));
      ok(rv.seme, "réouverture (serveur lent) : « tu as voté » tout de suite", rv); await W.p.close(); await ctx.close(); }
    // 7. fenêtre du concours fermée avant la réponse : la zone détachée n'est plus redessinée
    { const J = JOURS.dec, S = serveur(); preparerServeur(S, J); const ctx = await ctxN(J);
      const V = await ouvrir(ctx, PORT, S, { quand: J.quand, jusqua: J.jusqua, delai: 800, cpu: 1 }); await V.p.waitForTimeout(5000);
      const r = await V.p.evaluate(async () => { PHOTO = null; localStorage.removeItem("versus.photoEtat"); const z = document.createElement("div"); photoMonter(z); const h0 = z.innerHTML; await new Promise(x => setTimeout(x, 3500)); return { h0: h0.length, h1: z.innerHTML.length, rendu: !!z.querySelector(".ph-t, .ph-banniere, .ph-quand") }; });
      ok(r.h0 === r.h1 && !r.rendu, "zone photo fermée avant la réponse : rien n'est redessiné dedans", r); await V.p.close(); await ctx.close(); }
    // 8. la course d'orientation est gardée ; 9. copies IGNORÉES (pas seulement non gardées) en admin, en date simulée, en vue joueur
    { const J = JOURS.jan, S = serveur(); preparerServeur(S, J); const ctx = await ctxN(J);
      const V = await ouvrir(ctx, PORT, S, { quand: J.quand, jusqua: J.jusqua, delai: 50, cpu: 1 }); await V.p.waitForTimeout(4000);
      const o = await V.p.evaluate(async () => { const r = await posterAdmin({ action: "orientation", op: "etat" }); return { ok: r && r.ok, copie: !!localStorage.getItem("versus.ec.orientation:etat") }; });
      ok(o.ok && o.copie, "la course d'orientation (orientation:etat) est gardée", o); await V.p.close(); await ctx.close(); }
    { const J = JOURS.jan, S = serveur(); preparerServeur(S, J); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", timezoneId: "Europe/Paris" });
      await ctx.addInitScript(() => { if (localStorage.getItem("versus.cle")) return; localStorage.setItem("versus.cle", "t"); localStorage.setItem("versus.tuto1", "1"); window.VER_SON_OFF = true; });
      const V = await ouvrir(ctx, PORT, S, { quand: J.quand, jusqua: J.jusqua, delai: 50, cpu: 1, session: { role: "admin" } }); await V.p.waitForTimeout(4000);
      await V.p.evaluate(() => { sessionStorage.removeItem("versus.adminOn"); try { if (typeof apercuPose === "function" && apercuPose() && typeof basculerAdmin === "function") basculerAdmin(false); } catch (e) { } });
      const n0 = await V.p.evaluate(async () => { const t = Date.now(); ["voteNoel:etat", "awards:etat", "semaine:etat", "enquete:etat"].forEach(k => ecGarder(k, { ok: true, visible: true, semaines: [], enquetes: [], monVote: { d: [] } })); PHOTO = { mois: 202701, moi: { tok: "TOK-T" } }; PHOTO_T = t; phGarder(); return Object.keys(localStorage).filter(k => k.startsWith("versus.ec.") || k === "versus.photoEtat").length; });
      await V.p.close();
      for (const [nom, init] of [["mode admin allumé", () => sessionStorage.setItem("versus.adminOn", "1")], ["date simulée", () => { sessionStorage.setItem("versus.adminOn", "1"); localStorage.setItem("versus.dateSim", "2027-01-10"); }], ["vue joueur", () => { sessionStorage.setItem("versus.adminOn", "1"); localStorage.setItem("versus.vueJoueur", "1"); }]]) {
        const W = await ouvrir(ctx, PORT, S, { quand: J.quand, jusqua: J.jusqua, delai: 50, cpu: 1, session: { role: "admin" } });
        await W.p.evaluate(init); await W.p.reload(); await W.p.waitForTimeout(3000);
        const r = await W.p.evaluate(() => ({ permis: ecPermis(), lu: ["voteNoel:etat", "awards:etat", "semaine:etat", "enquete:etat"].filter(k => !!ecLire(k)), photo: (() => { try { const P = photoConnu(); return P && P.moi && P.moi.tok || null; } catch (e) { return "?"; } })() }));
        ok(n0 >= 4 && !r.permis && !r.lu.length && r.photo !== "TOK-T", nom + " : les copies sont ignorées (ni remises, ni lues)", Object.assign({ copies: n0 }, r));
        await W.p.evaluate(() => { sessionStorage.removeItem("versus.adminOn"); localStorage.removeItem("versus.dateSim"); localStorage.removeItem("versus.vueJoueur"); }); await W.p.close(); }
      await ctx.close(); }
    // 10. périodes (jour, mois, 3 jours), autre version, autre clé ; 11. stockage plein et copies trop grosses
    { const J = { quand: "2027-01-31 19:00", hier: "2027-01-31 16:00", jusqua: 202612, ouvertes: [] }, S = serveur(); preparerServeur(S, J); const ctx = await ctxN(J);
      const V = await ouvrir(ctx, PORT, S, { quand: J.quand, jusqua: J.jusqua, delai: 50, cpu: 1 }); await V.p.waitForTimeout(4000);
      const K = ["voteNoel:etat", "awards:etat", "avent:historique", "semaine:etat", "ver:etat", "enquete:etat", "orientation:etat"];
      await V.p.evaluate(K => K.forEach(k => ecGarder(k, { ok: true, visible: true, coups: [], mois: 202701, semaines: [], enquetes: [], courses: [], historique: { courant: null, archives: [] } })), K);
      const lire = async q => { await V.p.clock.setSystemTime(new Date(msParis(q))); return V.p.evaluate(K => K.filter(k => !!ecLire(k)), K); };
      const a = await lire("2027-01-31 23:59"), j1 = await lire("2027-02-01 00:01"), d3 = await lire("2027-02-03 18:59"), d3b = await lire("2027-02-03 19:01"), recul = await lire("2027-01-31 18:00");
      ok(a.length === K.length, "même jour : toutes les copies lisibles", a);
      ok(!j1.includes("enquete:etat") && !j1.includes("semaine:etat") && !j1.includes("ver:etat") && !j1.includes("orientation:etat") && j1.includes("voteNoel:etat"), "le lendemain (1er du mois) : jour et mois oubliés, le reste gardé", j1);
      ok(d3.includes("voteNoel:etat") && !d3b.length, "au bout de 3 jours : tout oublié", { d3, d3b });
      ok(!recul.length, "horloge reculée : aucune copie lue", recul);
      await V.p.clock.setSystemTime(new Date(msParis("2027-01-31 19:30")));
      const v = await V.p.evaluate(() => { const k = "versus.ec.awards:etat", o = JSON.parse(localStorage.getItem(k)); const bon = !!ecLire("awards:etat");
        localStorage.setItem(k, JSON.stringify(Object.assign({}, o, { v: "0.1" }))); const autreV = !!ecLire("awards:etat");
        localStorage.setItem(k, JSON.stringify(Object.assign({}, o, { c: "123" }))); const autreC = !!ecLire("awards:etat"); return { bon, autreV, autreC }; });
      ok(v.bon && !v.autreV && !v.autreC, "une copie d'une autre version de l'appli, ou d'une autre clé, est ignorée", v);
      const vh = await V.p.evaluate(() => { const k = "versus.ec.avent:historique", o = JSON.parse(localStorage.getItem(k)); if (!o) return null; const bon = !!ecLire("avent:historique");
        localStorage.setItem(k, JSON.stringify(Object.assign({}, o, { v: "0.1" }))); const autreV = !!ecLire("avent:historique");
        localStorage.setItem(k, JSON.stringify(Object.assign({}, o, { c: "123" }))); const autreC = !!ecLire("avent:historique"); return { bon, autreV, autreC }; });
      ok(vh && vh.bon && vh.autreV && !vh.autreC, "⏱️ les courbes (historique) gardent leur copie après une mise à jour de l'appli, mais jamais celle d'une autre clé", vh);
      const e = await V.p.evaluate(async () => { const s = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new DOMException("plein", "QuotaExceededError"); }; let r, x = ""; try { r = await posterAdmin({ action: "awards", op: "etat" }); await photoCharger(true); } catch (er) { x = String(er); } Storage.prototype.setItem = s; return { ok: !!(r && r.ok), x }; });
      ok(e.ok && !e.x, "téléphone plein : la lecture répond quand même, sans erreur", e);
      const g = await V.p.evaluate(() => { const ar = Array.from({ length: 40 }, (_, i) => ({ mois: 202700 - i, jeux: [] }));
        ecGarder("avent:historique", { ok: true, historique: { courant: null, archives: ar } }); const h = JSON.parse(localStorage.getItem("versus.ec.avent:historique"));
        ecGarder("awards:etat", { ok: true, gros: "x".repeat(250000) }); return { archives: h.r.historique.archives.length, premier: h.r.historique.archives[0].mois, gros: localStorage.getItem("versus.ec.awards:etat") }; });
      ok(g.archives === 12 && g.premier === 202700 && g.gros === null, "stockage borné jusqu'en 2050 : 12 mois d'historique au plus ; une copie trop grosse n'est pas gardée (l'ancienne est effacée)", g);
      ok(!V.err.length, "périodes et stockage : 0 erreur JS", V.err.slice(0, 3)); await V.p.close(); await ctx.close(); }
  }
  /* ---------- 📊 15/12 · 🎮 Jeux › Stats de décembre : l'historique se précharge en silence après l'ouverture (js/etat-connu.js, ecPrechargerHisto) ---------- */
  if (!SEUL || process.env.CONTROLES || SEUL.test("🎮 Jeux › Stats")) {
    const st = TAB["🎮 Jeux › Stats"] && TAB["🎮 Jeux › Stats"]["APRÈS 1re"];
    if (st !== undefined) ok(st !== null && st < 1000, "🎮 Jeux › Stats (décembre), première ouverture du jour : moins d'1 s (" + sec(st) + ")", st);
    const J = JOURS.dec, S = serveur(); preparerServeur(S, J);
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", timezoneId: "Europe/Paris" }); await stocker(ctx, J);
    const V = await ouvrir(ctx, PORT, S, { quand: J.hier, jusqua: J.jusqua, delai: 400, cpu: 1 }); await V.p.waitForTimeout(5000);
    const d = V.req.find(x => x.a === "demarrage"), h = V.req.filter(x => x.a === "avent:historique"), cp = await V.p.evaluate(() => !!localStorage.getItem("versus.ec.avent:historique"));
    ok(d && h.length === 1 && h[0].t > d.t + 400 && cp, "📊 l'historique des jeux est demandé une fois, APRÈS la grande question (jamais pendant), et gardé sur l'appareil", V.req.map(x => x.a + "@" + (x.t - V.t0)));
    await V.p.close();
    const W = await ouvrir(ctx, PORT, S, { quand: "2026-12-15 16:10", jusqua: J.jusqua, delai: 400, cpu: 1 }); await W.p.waitForTimeout(5000);
    ok(!W.req.some(x => x.a === "avent:historique"), "📊 rouverte 10 min après : copie fraîche, rien n'est redemandé", W.req.map(x => x.a));
    await W.p.close(); await ctx.close();
    // relecture 15/12 : un préchargement RATÉ ne compte pas comme un échec : l'ouverture des Stats juste après redemande aussitôt
    const ctx2 = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", timezoneId: "Europe/Paris" }); await stocker(ctx2, J);
    const o2 = { quand: J.quand, jusqua: J.jusqua, delai: 400, cpu: 1, panneHisto: true }, X = await ouvrir(ctx2, PORT, S, o2); await X.p.waitForTimeout(10000);
    const avantS = X.req.filter(x => x.a === "avent:historique").length; o2.panneHisto = false;
    await enlever(X.p); const tS = Date.now(); await X.p.evaluate(a => new Function(a)(), PODIUM("jeux", 'stock.set("versus.jxOnglet", "stats")')); await X.p.waitForTimeout(1500);
    const apresS = X.req.filter(x => x.a === "avent:historique" && x.t >= tS);
    ok(avantS >= 1 && apresS.length >= 1 && apresS[0].t - tS < 1000, "📊 préchargement raté (historique en panne), puis ouverture des Stats : une demande part aussitôt", { avantS, apres: apresS.map(x => x.t - tS) });
    ok(!V.err.length && !W.err.length && !X.err.length, "📊 préchargement : 0 erreur JS", V.err.concat(W.err, X.err).slice(0, 3)); await X.p.close(); await ctx2.close();
  }
  console.log("\n| Écran | " + versions.map(v => v[0]).join(" | ") + " |\n|---|" + versions.map(() => "---").join("|") + "|");
  Object.keys(TAB).forEach(n => console.log("| " + n + " | " + versions.map(v => sec(TAB[n][v[0]])).join(" | ") + " |"));
  for (const [nomV] of versions) ok(!(ERR[nomV] || []).length, nomV + " : 0 erreur JS", (ERR[nomV] || []).slice(0, 4));
  fs.writeFileSync(path.join(OUT, "mesures.json"), JSON.stringify(TAB, null, 1));
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI");
  process.exit(ko.length ? 1 : 0);
})();
