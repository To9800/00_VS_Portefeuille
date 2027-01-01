/* Test (15/12/2026, décisions de Théo du 15/12, 8 h) · 🎚️ Qui compte dans les objectifs communs des grands jeux 2027 (js/admin.js, js/9-minijeux.js, js/12-ver.js ;
   serveur : versus/QuiCompte.js + vsMjParticipation_ de versus/MiniJeux.js). Vérifie (oui/non) :
   1. le calcul : un pilote éteint → objectif à 4 ; un seul pilote sous 10 % retiré tout seul ; jamais moins de 3 qui comptent ; trophée commun gardé
      seulement par ceux qui ont leurs 10 % ; rien ne tombe avant le 8 (plafond en 8 jours, Théo 15/12, 8 h 30) ;
      avec APP_SCRIPTS=…/app_scripts : l'appli (MJ.quiCompte reçu du serveur) calcule EXACTEMENT comme le serveur (propriété VS_QUI_COMPTE) ;
      garde-fou : seuls js/9-minijeux.js et js/admin.js parlent de « qui compte » (ni la Bourse, ni le classement des jeux, ni les votes…) ;
   2. Réglages › 🛠️ Admin › 🎚️ Qui compte (Théo, « Le réel ») : une ligne par pilote, un interrupteur 🎮, « ⏸️ éteint depuis le … », jamais moins de 3,
      le serveur a le dernier mot (vrai QuiCompte.js en mémoire si APP_SCRIPTS est donné) ; 390 px clair et sombre, captures ;
   3. un joueur (Kévin) : pas d'écran Qui compte, aucune demande « quiCompte » envoyée ;
   4. la carte d'un grand jeu « 🎚️ Objectif compté sans Kévin (4 pilotes comptés) » (en cours et réussi : « 🏆 Trophée pour ceux qui ont leurs 10 %. »),
      le trophée du monde pour Kévin (éteint mais a joué) et pas pour Nicolas (pas joué) ; le Baron compté sans Kévin, pas avant le 8 ; captures.
   Fausses données uniquement (serveur Google intercepté, textes inventés). Lancer : python3 -m http.server 8898 &  puis
   PORT=8898 APP_SCRIPTS=/home/user/app_scripts CAPTURES=… node outils-tests/tqui-compte.js */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), vm = require("vm");
const { donnees } = require("./tmj-commun.js");
const PORT = process.env.PORT || 8771, OUT = process.env.CAPTURES || "/tmp/versus-captures/qui-compte", SRV = process.env.APP_SCRIPTS; fs.mkdirSync(OUT, { recursive: true });
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"], RACINE = path.join(__dirname, "..");
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); };

/* ---------- 1. le calcul ---------- */
const src = fs.readFileSync(path.join(RACINE, "js", "9-minijeux.js"), "utf8");
const bout = nom => { const m = src.match(new RegExp("^(function " + nom + "\\(|const " + nom + " =).*$", "m")); if (!m) throw new Error(nom + " introuvable"); return m[0]; };
const A = vm.createContext({ MJ: null }); vm.runInContext(["MJ_PART_PCT", "MJ_PARIS", "aujParisMJ", "MJ_VRAI_MOIS", "vraiParMJ", "vraiMoyMJ", "vraiTexteMJ", "plafondMJ", "jourPlafondMJ", "quiCompteMJ", "MJ_QC_VU", "qcSourceMJ", "eteintsMoisMJ", "joueMJ", "participationMJ", "nbPartMJ", "participationTextesMJ"].map(bout).join("\n") +
  "\n;this.P = participationMJ; this.T = participationTextesMJ; this.E = eteintsMoisMJ; this.poser = (q, h) => { MJ = q ? { quiCompte: q, quiCompteHist: h || [] } : null; };", A);
const { P, T } = A;
const bons = { "Théo": 98, "Kévin": 98, "Clément": 98, "Devlin": 98, "Nicolas": 98 };
{ const p0 = P(bons, NOMS, 98, 202702, 31, []), p1 = P(bons, NOMS, 98, 202702, 31, ["Kévin"]), t1 = T(p1, 202702);
  ok(p0.objectif === 490 && p0.qui.length === 5 && p1.objectif === 392 && p1.qui.join() === "Théo,Clément,Devlin,Nicolas" && p1.total === 392 && p1.reussi && t1.sans === "🎚️ Objectif compté sans Kévin (4 pilotes comptés).",
    "Kévin éteint : l'objectif se calcule à 4 (392 au lieu de 490), « 🎚️ Objectif compté sans Kévin (4 pilotes comptés). »", [p1.objectif, t1.sans]); }
{ const p = P({ "Théo": 200, "Kévin": 200, "Clément": 200, "Devlin": 5, "Nicolas": 3 }, NOMS, 98, 202702, 31, []);
  ok(p.dispense === "Nicolas" && p.qui.length === 4 && p.manque.map(x => x.nom).join() === "Devlin" && !p.reussi, "deux pilotes sous 10 % : UN SEUL retiré tout seul (le plus bas, Nicolas) ; Devlin reste compté et bloque", [p.dispense, p.manque]); }
{ const p = P({ "Théo": 200, "Kévin": 0, "Clément": 200, "Devlin": 0, "Nicolas": 3 }, NOMS, 98, 202702, 31, ["Kévin", "Devlin"]), q = P(bons, NOMS, 98, 202702, 31, ["Kévin", "Devlin", "Théo"]);
  ok(p.qui.length === 3 && p.dispense === "" && p.manque.map(x => x.nom).join() === "Nicolas" && q.qui.length === 3 && q.qui.indexOf("Théo") >= 0 && q.eteints.join() === "Kévin,Devlin",
    "jamais moins de 3 : 2 éteints → plus de retrait automatique (Nicolas sous 10 % reste compté) ; un 3e éteint est ignoré", [p.qui, q.qui]); }
{ const p = P({ "Théo": 120, "Kévin": 60, "Clément": 120, "Devlin": 120 }, NOMS, 98, 202702, 31, ["Kévin"]), s = P({ "Théo": 120, "Clément": 120, "Devlin": 120 }, NOMS, 98, 202702, 31, ["Kévin"]);
  ok(p.reussi && p.sans.join() === "Kévin,Nicolas" && p.sansTrophee.join() === "Nicolas" && s.sansTrophee.join() === "Kévin,Nicolas",
    "trophée commun : Kévin éteint mais avec ses 10 % le garde ; Nicolas (pas joué) non ; Kévin éteint sans avoir joué non plus", [p.sansTrophee, s.sansTrophee]); }
{ const g = P({ "Théo": 120, "Kévin": 120, "Clément": 120, "Devlin": 120, "Nicolas": 0 }, NOMS, 98, 202702, 31, []), b = P({ "Théo": 120, "Kévin": 120, "Clément": 120, "Devlin": 120, "Nicolas": 0 }, NOMS, 98, 202701, 31, [], { zeroPasJoue: true });
  ok(!g.absents.length && g.sansTrophee.join() === "Nicolas" && b.absents.join() === "Nicolas", "arbitre : les 5 ont joué, Nicolas a fait 0 → il a joué, mais sans ses 10 % pas de trophée (v24.80) ; seul le Baron (tous listés, 0 = pas couru) dit « pas couru »", [g.sansTrophee, b.sansTrophee]); }
{ let tot = 0, avant = 0; for (let j = 0; j <= 7; j++) for (const et of [[], ["Kévin"], ["Kévin", "Devlin"]]) for (const v of [98, 150, 500, 99999]) { const o = {}; NOMS.forEach(n => { o[n] = v; }); tot++; if (P(o, NOMS, 98, 202702, j, et).reussi) avant++; }
  ok(!avant && P({ "Théo": 999, "Kévin": 999, "Clément": 999, "Devlin": 999, "Nicolas": 999 }, NOMS, 98, 202702, 8, ["Kévin", "Devlin"]).reussi, "rien avant le 8 : même avec des éteints et des scores énormes, jamais réussi du 1er au 7 (" + tot + " cas) ; le 8, oui", avant); }
{ A.poser({ "Kévin": 20270203, "Devlin": 20270115, "Inconnu": "x" }); const e1 = A.E(202701), e2 = A.E(202702), e0 = A.E(202612); A.poser(null);
  ok(e1.join() === "Devlin" && e2.join() === "Devlin,Kévin" && !e0.length, "un pilote compte jusqu'au mois où on l'éteint : Devlin (éteint le 15/01) dès janvier, Kévin (3/02) dès février ; rien en 2026", [e1, e2]);
  A.poser({}, [["Kévin", 20271115, 20280105]]); const h = [A.E(202710), A.E(202711), A.E(202712), A.E(202801)].map(x => x.join()); A.poser(null);
  ok(h.join("|") === "|Kévin|Kévin|", "rallumé le 05/01/2028 après une extinction le 15/11/2027 : novembre et décembre restent comptés sans lui, janvier avec", h); }
{ const lus = fs.readdirSync(path.join(RACINE, "js")).filter(f => /\.js$/.test(f)).concat(["moi.js", "moteur.js", "piste.js"]).filter(f => { const t = fs.readFileSync(f.indexOf("/") < 0 && fs.existsSync(path.join(RACINE, "js", f)) ? path.join(RACINE, "js", f) : path.join(RACINE, f), "utf8"); return /quiCompte|eteintsMoisMJ|quiCompteMJ|qc-zone|qcRegler/.test(t); });
  ok(lus.sort().join() === "9-minijeux.js,admin.js", "garde-fou : seuls js/9-minijeux.js et js/admin.js parlent de « qui compte » (le Baron, js/12-ver.js, passe par participationMJ) (Bourse, classement des jeux, votes, photo, fouille, coffre, Coupe : intouchés)", lus); }

/* le vrai serveur en mémoire (si APP_SCRIPTS) : MiniJeux.js + QuiCompte.js, fausses propriétés */
let S = null;
if (SRV) {
  const props = {}, F = () => ({ getProperty: k => props[k] === undefined ? null : props[k], setProperty: (k, v) => { props[k] = String(v); }, deleteProperty: k => { delete props[k]; } });
  S = vm.createContext({ PropertiesService: { getScriptProperties: F }, LockService: { getScriptLock: () => ({ tryLock: () => true, hasLock: () => false, releaseLock: () => {} }) }, CacheService: { getScriptCache: () => ({ get: () => null, put: () => {}, remove: () => {} }) }, Utilities: {}, SpreadsheetApp: {}, console, props });
  vm.runInContext(fs.readFileSync(path.join(SRV, "versus", "MiniJeux.js"), "utf8"), S);
  vm.runInContext(fs.readFileSync(path.join(SRV, "versus", "QuiCompte.js"), "utf8"), S);
  vm.runInContext("function vsPersonnes_() { return " + JSON.stringify(NOMS) + "; } function vsErreur_(c, m) { const e = new Error(m); e.code = c; return e; } function vsMjGeneration_() { return 1; } var VS_MJ_AUJ_J = 20261215;" +
    "\n;this.f = vsMjParticipation_; this.g = vsMjParticipationTextes_; this.h = vsMjParticipationCommun_; this.act = vsQcAction_; this.oublier = vsQcOublier_; this.poser = (o, h) => { props.VS_QUI_COMPTE = JSON.stringify(o || {}); props.VS_QUI_COMPTE_HIST = JSON.stringify(h || []); vsQcOublier_(); };", S);
  let diff = [], n = 0, r = 11; const alea = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (let e = 0; e < 4000; e++) {
    const carte = {}, hist = []; NOMS.forEach(x => { if (alea() < 0.3) carte[x] = [20261210, 20270103, 20270115, 20270203, 20270520][Math.floor(alea() * 5)]; if (alea() < 0.25) { const d = [20261205, 20270110, 20270125, 20270301][Math.floor(alea() * 4)]; hist.push([x, d, d + [5, 100, 300, 9000][Math.floor(alea() * 4)]]); } });
    const mois = [202612, 202701, 202702, 202705][e % 4], jour = [0, 1, 7, 8, 9, 10, 20, 31][Math.floor(alea() * 8)], par = [6, 45, 98, 970][Math.floor(alea() * 4)], o = {};
    NOMS.forEach(x => { const u = alea(); if (u < 0.15) return; o[x] = u < 0.35 ? 0 : Math.floor(alea() * par * (u < 0.6 ? 0.3 : 2)); });
    A.poser(carte, hist); S.poser(carte, hist); n++;
    const z = e % 3 === 0 ? { zeroPasJoue: true } : undefined, a = JSON.stringify([P(o, NOMS, par, mois, jour, undefined, z), T(P(o, NOMS, par, mois, jour, undefined, z), mois)]), b = JSON.stringify([S.f(o, NOMS, par, mois, jour, undefined, z), S.g(S.f(o, NOMS, par, mois, jour, undefined, z), mois)]);
    if (a !== b) diff.push([carte, o, par, mois, jour, a, b]);
  }
  A.poser(null); S.poser({});
  ok(!diff.length, "appli = serveur : avec la liste « qui compte » reçue du serveur, participationMJ donne EXACTEMENT vsMjParticipation_ (" + n + " cas tirés au hasard : éteints, extinctions passées, mois, jours, scores, Baron)", diff.slice(0, 1));
} else console.log("   (APP_SCRIPTS non fourni : comparaison avec le serveur sautée ; faux serveur simplifié pour l'écran admin)");

/* ---------- le faux serveur de l'action « quiCompte » (le vrai QuiCompte.js si APP_SCRIPTS) ---------- */
let QC = {}; const posts = [];
function repQC(c) {
  if (S) { S.poser(QC); try { const x = S.act(c); QC = JSON.parse(S.props.VS_QUI_COMPTE || "{}"); return Object.assign({ ok: true }, JSON.parse(JSON.stringify(x))); } catch (e) { return { ok: false, message: e.message }; } }
  if (c.op === "regler") { if (c.compte) delete QC[c.nom]; else if (!QC[c.nom]) { if (NOMS.length - Object.keys(QC).length - 1 < 3) return { ok: false, message: "Il faut toujours au moins 3 pilotes qui comptent." }; QC[c.nom] = 20261215; } }
  return { ok: true, quiCompte: { joueurs: NOMS.map(n => QC[n] ? { nom: n, compte: false, depuis: QC[n] } : { nom: n, compte: true }), min: 3, seuil: 10 } };
}

/* ---------- 2, 3, 4. à l'écran ---------- */
const CONTENU = { ico: "🦉", titre: "EXEMPLE jeu", but: "Ton but : EXEMPLE", ensemble: "Ensemble : EXEMPLE", accroche: "Accroche EXEMPLE.", regle: ["Règle EXEMPLE une."], recompense: "EXEMPLE" };
const REC = { trophee: { ico: "🦉", nom: "EXEMPLE" }, titre: "EXEMPLE", objet: null };
/** le « commun » d'une carte, comme le serveur l'envoie (vsMjParticipationCommun_ si APP_SCRIPTS, sinon le même calcul côté appli) */
function commun(apports, carte, jour) {
  const base = { ico: "🦉", lib: "Commun EXEMPLE (points)", palLib: ["un", "deux", "trophée pour ceux qui ont joué"] };
  let Q, k; if (S) { S.poser(carte); Q = S.f(apports, NOMS, 100, 202702, jour); k = S.h(Object.assign(base, { val: Math.min(Q.total, Q.objectif), objectif: Q.objectif, reussi: Q.reussi, paliers: [Math.round(Q.objectif * .4), Math.round(Q.objectif * .75), Q.objectif] }), Q, 202702); S.poser({}); return JSON.parse(JSON.stringify(k)); }
  A.poser(carte); Q = P(apports, NOMS, 100, 202702, jour); const t = T(Q, 202702); A.poser(null);
  return Object.assign(base, { val: Math.min(Q.total, Q.objectif), objectif: Q.objectif, reussi: Q.reussi, paliers: [Math.round(Q.objectif * .4), Math.round(Q.objectif * .75), Q.objectif] }, Q.reussi ? { sans: t.sans, sansTrophee: Q.sansTrophee } :
    { regle: t.regle, part: t.part, manque: t.manque, sans: t.sans, sansTrophee: Q.sansTrophee, mini: Q.mini, plafond: Q.plafond, plafondMax: Q.plafondMax, parts: NOMS.map(n => ({ nom: n, v: Math.min(Q.brut[n], Q.plafondMax), c: Q.compte[n], ok: Q.qui.indexOf(n) < 0 || Q.brut[n] * 100 >= 10 * Q.objectif, hors: Q.qui.indexOf(n) < 0 })) });
}
const mjEtat = (mois, etat, qc) => ({ ok: true, ouvert: true, aujourdhui: mois * 100 + 20, quiCompte: qc || {}, calendrier: [{ mois, ouvert: true, id: "essai", univers: mois === 202701 ? "silverstone" : "djeddah", ico: "🦉", titre: "EXEMPLE" }],
  courant: etat ? { mois, id: "essai", univers: mois === 202701 ? "silverstone" : "djeddah", type: mois === 202701 ? "ver" : "formulaire", contenu: CONTENU, recompense: REC, etat } : null, finis: [] });
const deg = t => t > 0 ? Math.max(20, Math.round((100 - t) * 5)) : 0;
const nettoyer = p => p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles, .ba, .mj-rev, .nvs, .ere-voile, .fc-voile, .bulle-portrait, .av-ov").forEach(x => x.remove()));
async function ouvrir(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true, colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"), rep = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    if (c.action === "quiCompte") { posts.push(Object.assign({ qui: o.session.nom || "admin" }, c)); return rep(o.session.role === "admin" ? repQC(c) : { ok: false, message: "Réservé à l'admin." }); }
    if (c.action === "mj" && o.mjDelai) return void setTimeout(() => rep(c.op === "etat" ? mjEtat(o.mois, o.etat, o.qc) : { ok: true }).catch(() => {}), o.mjDelai);   // la réponse « mj » en retard
    if (c.action === "mj") return rep(c.op === "etat" ? mjEtat(o.mois, o.etat, o.qc) : { ok: true });
    if (c.action === "ver") return rep({ ok: true, ouvert: true, mois: 202701, pvMax: 480, pv: 0, battu: false, mesEssais: 3, coups: NOMS.map(n => ({ nom: n, t: (o.coups || {})[n] || null, d: deg((o.coups || {})[n] || 0), essais: (o.coups || {})[n] ? 2 : 0 })) });
    if (c.action === "tresors") return rep({ ok: true, tresors: [], trouves: [], total: 0 });
    if (["hibou", "croquet", "anneau", "montagnes", "croiseur", "coupdefeu", "fuite", "traversee", "chocolaterie", "grappin", "semaine"].includes(c.action)) return rep({ ok: true, ouvert: false });
    if (c.action === "mouchard") return rep({ ok: true, soucis: [], signalements: [], mails: {}, vitesse: { jours: [], types7: [] } });
    rep(c.action === "tickets" || c.action === "avent" || c.action === "bug" ? { ok: true } : donnees(o.session, o.jusqua || 202612)); });
  await p.addInitScript(a => { if (sessionStorage.getItem("init")) return; sessionStorage.setItem("init", "1");
    ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.q3dAffichette", "versus.ecurieTeaser", "versus.saison1", "versus.portraitOu", "versus.chauffeFete2026"].forEach(k => localStorage.setItem(k, "1"));
    for (let m = 202701; m <= 202712; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjFin." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); }
    localStorage.setItem("versus.gpVu.2027", "202712"); localStorage.setItem("versus.baVu.2026", "1"); localStorage.setItem("versus.baVu.2027", "202712"); localStorage.setItem("versus.exclVus", "[]"); localStorage.setItem("versus.cle", "x");
    if (a.admin) sessionStorage.setItem("versus.adminOn", "1"); if (a.qcVu) localStorage.setItem("versus.qcVu", JSON.stringify(a.qcVu)); if (a.memoire) localStorage.setItem("versus.mjEtat", JSON.stringify({ nom: "Théo", rep: a.memoire })); window.VER_SON_OFF = true; }, { admin: o.session.role === "admin", qcVu: o.qcVu || null, memoire: o.memoire || null });
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(2000); await nettoyer(p);
  return { ctx, p, err };
}
const deborde = sel => `[...document.querySelectorAll(${JSON.stringify(sel)})].filter(x => { const r = x.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).map(x => x.className + "").slice(0, 5)`;
const lignesQC = p => p.evaluate(() => [...document.querySelectorAll("#qc-zone .qc-l")].map(l => { const b = l.querySelector(".qc-sw"); return { t: l.innerText.replace(/\s+/g, " ").trim(), on: b.getAttribute("aria-checked"), dis: b.disabled, h: Math.round(b.getBoundingClientRect().height), w: Math.round(b.getBoundingClientRect().width) }; }));
const clic = async (p, nom) => { await p.click('#qc-zone .qc-sw[data-qc-nom="' + nom + '"]'); await p.waitForTimeout(500); };
(async () => {
  const b = await chromium.launch();
  for (const sombre of [false, true]) {
    const tag = sombre ? " (sombre)" : " (clair)", sfx = sombre ? "-sombre" : "-clair";
    /* 2 · l'admin */
    { QC = {}; posts.length = 0; const { ctx, p, err } = await ouvrir(b, { quand: "2026-12-15T10:00:00", session: { role: "admin" }, sombre });
      await p.evaluate(() => { ouvrirReglages("regl-adm"); }); await p.waitForTimeout(600); await nettoyer(p);
      const og = await p.evaluate(() => { const v = [...document.querySelectorAll("#regl-adm [data-adm-onglet]")].filter(x => !x.hidden), q = document.querySelector('#regl-adm [data-adm-onglet="quicompte"]');
        return { n: v.length, q: q ? { t: q.innerText.replace(/\s+/g, " "), vis: !q.hidden } : null, lignes: new Set(v.map(x => Math.round(x.getBoundingClientRect().top))).size, coupe: v.some(x => x.scrollWidth > x.clientWidth + 1), deb: v.some(x => x.getBoundingClientRect().right > innerWidth) }; });
      ok(og.q && og.q.vis && /🎚️/.test(og.q.t) && /Qui compte/.test(og.q.t) && og.n === 5 && og.lignes === 2 && !og.coupe && !og.deb, "admin : le 5e onglet « 🎚️ Qui compte » est là ; les 5 tiennent sur 2 lignes à 390 px, sans couper un nom" + tag, og);
      await p.evaluate(() => admOnglet("quicompte", true)); await p.waitForSelector("#qc-zone .qc-l", { timeout: 8000 }).catch(() => null); await p.waitForTimeout(300);
      let L = await lignesQC(p);
      ok(L.length === 5 && L.every(x => x.on === "true" && !x.dis && /🎮 compte/.test(x.t) && x.h >= 30 && x.w >= 44) && posts.some(x => x.action === "quiCompte" && !x.op), "une ligne par pilote, chacun « 🎮 compte », interrupteur assez grand pour le doigt ; lu sur le serveur" + tag, L);
      await clic(p, "Kévin"); L = await lignesQC(p);
      const pk = posts.filter(x => x.op === "regler").pop(), mk = await p.evaluate(() => typeof MJ !== "undefined" && MJ ? MJ.quiCompte : "pas de MJ"), vu = await p.evaluate(() => JSON.parse(localStorage.getItem("versus.qcVu") || "null"));
      ok(vu && vu.E && vu.E["Kévin"] === 20261215 && Array.isArray(vu.H), "après le réglage, le dernier « qui compte » gardé sur le téléphone est à jour (versus.qcVu)" + tag, vu);
      ok(pk && pk.nom === "Kévin" && pk.compte === false && L[1].on === "false" && /⏸️ éteint depuis le 15\/12\/2026/.test(L[1].t) && L.filter(x => x.on === "true").length === 4 && QC["Kévin"] === 20261215,
        "🎮 de Kévin touché : le serveur l'enregistre (éteint depuis le 15/12/2026), la ligne le montre" + tag, [pk, L[1], mk]);
      await clic(p, "Devlin"); L = await lignesQC(p);
      const note = await p.evaluate(() => (document.querySelector("#qc-zone .qc-note") || {}).innerText || "");
      ok(L.filter(x => x.on === "true").length === 3 && L.filter(x => x.on === "true").every(x => x.dis) && L.filter(x => x.on === "false").every(x => !x.dis) && /rallumes-en un d'abord/.test(note),
        "jamais moins de 3 : avec Kévin et Devlin éteints, les 3 autres interrupteurs sont bloqués (« rallumes-en un d'abord »), les éteints se rallument" + tag, [L, note]);
      const blq = await p.evaluate(() => { const on = document.querySelector('#qc-zone .qc-sw[aria-checked="true"]'), ac = document.createElement("i"); ac.style.background = "var(--accent)"; document.body.appendChild(ac); const ref = getComputedStyle(ac).backgroundColor; ac.remove();
        const cs = getComputedStyle(on); return { dis: on.disabled, fond: cs.backgroundColor, ref, op: cs.opacity, rond: getComputedStyle(on, "::after").opacity, cur: cs.cursor }; });
      ok(L.filter(x => x.on === "true").every(x => /🎮 compte · 🔒 minimum atteint/.test(x.t)) && L.filter(x => x.on === "false").every(x => !/minimum atteint/.test(x.t)) && blq.dis && blq.fond === blq.ref && +blq.op === 1 && +blq.rond < 1 && blq.cur === "not-allowed",
        "bloqué : « 🎮 compte · 🔒 minimum atteint » sous le nom, l'interrupteur garde la couleur « allumé » (seul le rond est atténué) : il ne semble pas éteint" + tag, blq);
      await p.evaluate(() => { const z = document.querySelector("#qc-zone"); z.scrollIntoView({ block: "start" }); document.querySelector("#reglages").scrollBy(0, -90); }); await p.waitForTimeout(300);
      await p.addStyleTag({ content: "#toast { visibility: hidden !important; }" }).then(async h => { await p.screenshot({ path: OUT + "/admin-qui-compte" + sfx + ".png" }); await h.evaluate(x => x.remove()); });
      const deb = await p.evaluate(deborde("#regl-adm *"));
      const lis = await p.evaluate(() => { const x = document.querySelector("#qc-zone .qc-pas"), cs = x && getComputedStyle(x); return cs ? [cs.color, cs.backgroundColor] : null; });
      ok(!deb.length && lis && lis[0] !== lis[1], "390 px : rien ne déborde, le badge « éteint depuis » est lisible" + tag, [deb, lis]);
      await p.evaluate(() => qcRegler("Théo", false)); await p.waitForTimeout(500); L = await lignesQC(p);
      ok(L[0].on === "true" && !QC["Théo"] && L.filter(x => x.on === "true").length === 3, "même en forçant (bouton contourné), le serveur refuse d'en éteindre un 3e : Théo compte toujours" + tag, L[0]);
      await clic(p, "Kévin"); L = await lignesQC(p);
      ok(L[1].on === "true" && !QC["Kévin"] && QC["Devlin"] && L.filter(x => x.on === "true").length === 4 && L.filter(x => x.on === "true").every(x => !x.dis), "Kévin rallumé : il compte de nouveau, les interrupteurs se débloquent" + tag, L);
      ok(!err.length, "admin : 0 erreur JS" + tag, err); await ctx.close(); }
    /* 3 · un joueur */
    { posts.length = 0; const { ctx, p, err } = await ouvrir(b, { quand: "2026-12-15T10:00:00", session: { role: "perso", nom: "Kévin" }, sombre });
      await p.evaluate(() => { try { ouvrirReglages(); } catch (e) { document.querySelector("#reglages").hidden = false; } }); await p.waitForTimeout(600);
      const j = await p.evaluate(async () => { const avant = { adm: !!document.querySelector("#regl-adm"), zone: !!document.querySelector("#qc-zone"), txt: /Qui compte/.test(document.body.innerText) };
        if (typeof qcOuvrir === "function") await qcOuvrir(); if (typeof qcRegler === "function") await qcRegler("Nicolas", false); return avant; });
      ok(!j.adm && !j.zone && !j.txt && !posts.length, "joueur (Kévin) : pas de bloc admin ni d'écran « Qui compte », et rien n'est demandé au serveur même en appelant les fonctions" + tag, [j, posts]);
      ok(!err.length, "joueur : 0 erreur JS" + tag, err); await ctx.close(); }
    /* 4 · la carte d'un grand jeu (février 2027, le 20) : Kévin éteint le 3/02 */
    { const qc = { "Kévin": 20270203 }, k = commun({ "Théo": 130, "Kévin": 60, "Clément": 90, "Devlin": 50, "Nicolas": 45 }, qc, 20);
      const { ctx, p, err } = await ouvrir(b, { quand: "2027-02-20T10:00:00", mois: 202702, jusqua: 202701, qc, session: { role: "perso", nom: "Théo" }, sombre,
        etat: { fait: false, jour: 20, ligne: ["EXEMPLE ligne une."], compteurs: [{ ico: "🦉", lib: "EXEMPLE", val: 3 }], options: [{ id: "a", ico: "🅰️", lib: "Option A", sous: "effet EXEMPLE" }], commun: k, tableau: NOMS.map((n, i) => ({ nom: n, val: 9 - i, txt: (9 - i) + " EXEMPLE" })), scene: {} } });
      await p.evaluate(async () => { stock.set("versus.podMode", "jeux"); ETAT.podium = "gp"; GP_ETAPE = null; garder(); allerA("trophees"); rendreTrophees(); await new Promise(r => setTimeout(r, 1500)); }); await nettoyer(p);
      const c = await p.$(".mj-carte .mj-commun"), t = c ? await c.innerText() : "";
      const pk = await p.evaluate(() => [...document.querySelectorAll(".mj-carte .mj-parts li")].map(l => l.innerText.replace(/\s+/g, " ")));
      ok(k.objectif === 400 && /310 \/ 400/.test(t) && t.includes("🎚️ Objectif compté sans Kévin (4 pilotes comptés).") && /Kévin hors calcul/.test(pk.join("|")) && !/Kévin encore/.test(pk.join("|")),
        "carte (20/02) : objectif à 4 pilotes (400, pas 500), « 🎚️ Objectif compté sans Kévin (4 pilotes comptés). », la barre de Kévin dit « hors calcul »" + tag, [t, pk]);
      if (c) { await c.evaluate(x => x.scrollIntoView({ block: "center" })); await p.waitForTimeout(300); await p.screenshot({ path: OUT + "/carte-compte-sans" + sfx + ".png" }); }
      const deb = await p.evaluate(deborde(".mj-carte *")); ok(!err.length && !deb.length, "carte : 0 erreur JS, rien ne déborde à 390 px" + tag, [err, deb]); await ctx.close(); }
    { const qc = { "Kévin": 20270203 }, k = commun({ "Théo": 130, "Kévin": 60, "Clément": 120, "Devlin": 110 }, qc, 20);
      const { ctx, p, err } = await ouvrir(b, { quand: "2027-02-20T10:00:00", mois: 202702, jusqua: 202701, qc, session: { role: "perso", nom: "Théo" }, sombre,
        etat: { fait: false, jour: 20, ligne: ["EXEMPLE ligne une."], compteurs: [], options: [{ id: "a", ico: "🅰️", lib: "Option A", sous: "effet EXEMPLE" }], commun: k, tableau: [], scene: {} } });
      await p.evaluate(async () => { stock.set("versus.podMode", "jeux"); ETAT.podium = "gp"; GP_ETAPE = null; garder(); allerA("trophees"); rendreTrophees(); await new Promise(r => setTimeout(r, 1500)); }); await nettoyer(p);
      const t = await p.evaluate(() => (document.querySelector(".mj-carte .mj-commun") || {}).innerText || "");
      const tr = await p.evaluate(() => ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"].map(n => { const e = etatMiniJeu("djeddah", n); return e ? n + ":" + e.gagne : n + ":?"; }).join() + " | " + (etatMiniJeu("djeddah", "Théo") || {}).pourTous);
      ok(k.reussi && k.objectif === 300 && /✅ réussi !/.test(t) && /🏆 Trophée pour ceux qui ont leurs 10\s%\./.test(t) && t.includes("🎚️ Objectif compté sans Kévin et Nicolas (3 pilotes comptés).") && /Kévin:true/.test(tr) && /Nicolas:false/.test(tr) && /Théo:true/.test(tr),
        "réussi (Kévin éteint, Nicolas pas joué donc retiré, 3 comptés) : « ✅ réussi ! » et « 🏆 Trophée pour ceux qui ont leurs 10 %. » ; Kévin (a joué) a le trophée du monde, Nicolas (pas joué) non" + tag, [t, tr]);
      const c = await p.$(".mj-carte .mj-commun"); if (c) { await c.evaluate(x => x.scrollIntoView({ block: "center" })); await p.waitForTimeout(300); await p.screenshot({ path: OUT + "/carte-reussie-compte-sans" + sfx + ".png" }); }
      ok(!err.length, "carte réussie : 0 erreur JS" + tag, err); await ctx.close(); }
    /* 4 bis · le Baron (janvier 2027), Kévin éteint le 3/01 ; tous à 70 s (150 dégâts) : le 7 il tient, le 25 il tombe (560, pas 700) */
    for (const [quand, tombe] of [["2027-01-07T10:00:00", false], ["2027-01-25T10:00:00", true]]) {
      const { ctx, p, err } = await ouvrir(b, { quand, mois: 202701, qc: { "Kévin": 20270103 }, session: { role: "perso", nom: "Théo" }, sombre, coups: { "Théo": 70, "Kévin": 70, "Clément": 70, "Devlin": 70, "Nicolas": 70 },
        etat: { fait: true, jour: +quand.slice(8, 10), ligne: ["EXEMPLE"], compteurs: [], commun: { ico: "👹", lib: "EXEMPLE", val: 560, objectif: 560, reussi: tombe }, tableau: [], scene: {} } });
      await p.evaluate(async () => { stock.set("versus.podMode", "jeux"); ETAT.podium = "gp"; GP_ETAPE = null; garder(); allerA("trophees"); rendreTrophees(); await new Promise(r => setTimeout(r, 1500)); }); await nettoyer(p);
      await p.waitForSelector(".vb-entree", { timeout: 8000 }).catch(() => null); await p.waitForTimeout(1000);
      const e = await p.evaluate(() => { ouvrirCoupsBaron(); const o = document.querySelector(".vb-ov"), t = o.querySelector(".vb").innerText; o.remove(); return t; });   // v24.76 : le détail est dans la fiche du Baron
      if (tombe) ok(/vaincu/.test(e) && /Objectif compté sans Kévin \(4 pilotes comptés\)/.test(e), "Baron le 25 : compté sans Kévin (4 pilotes, 560), vaincu" + tag, e);
      else { ok(!/vaincu/.test(e) && /\b200 \/ 800\b/.test(e) && /Objectif compté sans Kévin \(4 pilotes comptés\)/.test(e) && /Il ne peut pas tomber avant le 10/.test(e), "Baron le 7 : 4 × 150 = 600 dégâts, il reste 200 / 800 : il ne peut pas tomber avant le 10" + tag, e);
        const ent = await p.$(".ver-bloc"); if (ent) { await ent.scrollIntoViewIfNeeded(); await ent.screenshot({ path: OUT + "/baron-compte-sans-le-7" + sfx + ".png" }); } }
      ok(!err.length, "Baron : 0 erreur JS" + tag, err); await ctx.close(); }
  }
  /* bonus (arbitre, 15/12) : avant la réponse « mj » (l'état du jour gardé sur le téléphone, d'avant « qui compte »), le Baron prend le dernier « qui compte »
     gardé sur le téléphone (versus.qcVu) : 560, pas 700 un instant */
  for (const vu of [true, false]) {
    const etat = { fait: true, jour: 7, ligne: ["EXEMPLE"], compteurs: [], commun: { ico: "👹", lib: "EXEMPLE", val: 0, objectif: 560, reussi: false }, tableau: [], scene: {} }, memoire = Object.assign(mjEtat(202701, etat), { aujourdhui: 20270107 }); delete memoire.quiCompte;
    const { ctx, p, err } = await ouvrir(b, { quand: "2027-01-07T10:00:00", mois: 202701, qc: { "Kévin": 20270103 }, mjDelai: 30000, memoire, qcVu: vu ? { E: { "Kévin": 20270103 }, H: [] } : null, session: { role: "perso", nom: "Théo" },
      coups: { "Théo": 70, "Kévin": 70, "Clément": 70, "Devlin": 70, "Nicolas": 70 }, etat });
    await p.evaluate(async () => { allerA("trophees"); ETAT.podium = "defis"; garder(); rendreTrophees(); await new Promise(r => setTimeout(r, 1500)); }); await nettoyer(p);
    const e = await p.evaluate(() => { return { max: String(etatBaronVer().pvMax), mj: typeof MJ !== "undefined" && !!MJ && !!MJ.quiCompte, t: (() => { ouvrirCoupsBaron(); const o = document.querySelector(".vb-ov"), t = o.innerText; o.remove(); return t; })().replace(/\s+/g, " ").slice(0, 500) }; });
    if (vu) ok(!e.mj && e.max === "800" && /compté sans Kévin/.test(e.t), "réponse « mj » pas encore arrivée : le Baron est déjà compté sans Kévin (560) grâce au dernier « qui compte » gardé", e);
    else ok(!e.mj && e.max === "1000", "(témoin) sans rien de gardé, en attendant la réponse : 700", e);
    ok(!err.length, "0 erreur JS (réponse en retard)", err); await ctx.close();
  }
  await b.close();
  console.log("Captures : " + OUT); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI."); process.exit(ko.length ? 1 : 0);
})();
