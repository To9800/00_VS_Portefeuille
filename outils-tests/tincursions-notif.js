/* Test (16/12/2026, Théo : « Oui tout ») · 🌀 le message du 22 et le 🌀 de la carte du grand jeu (js/42-incursions.js, phrases dans js/incursions/<aaaamm>.js).
   Fausses données uniquement (serveur Google intercepté ; textes des jeux INVENTÉS « EXEMPLE »). Oui/non :
   1. un joueur, le 21 à 23 h 59 (Paris) : ni message, ni 🌀 sur la carte, ni fichier du mois chargé ;
   2. le 22 à 0 h 01 : le message glisse en haut avec la phrase du mois (≤ 90 caractères, jamais la phrase de l'écran d'entrée), et le 🌀 est
      sur la carte du grand jeu dans 🎮 Jeux › Jouer ; il part seul (~6 s) ; rien ne déborde à 390 et 360 px, zones à toucher ≥ 40 px,
      il ne touche ni la barre du bas ni le bouton + ;
   3. une seule fois : rechargement → plus de message (versus.incVu) ; le toucher mène à 🎮 Jeux › Jouer, carte du grand jeu à l'écran ;
   4. « vu une fois = vu partout » : vu sur l'appareil A → pas de message sur l'appareil B (faux serveur qui exécute le VRAI Memoire.js) ;
      une partie lancée sur A → plus de 🌀 sur B ;
   5. le 🌀 disparaît après une partie lancée (bouton de départ du jeu) et ne revient pas au rechargement ;
   6. le 1er du mois suivant à 0 h 01 : rien ; décembre 2027 et janvier 2028 le 22 : rien ;
   7. une fenêtre ouverte (tuto, règles) : le message attend qu'elle soit fermée ;
   8. admin : interrupteur « 🌀 Incursion » allumé → le message (rien de noté pour de vrai) ; « 🌀 Le message du 22 (exemple) » dans l'aperçu ;
      un joueur ne peut pas l'allumer ;
   9. animations réduites : ni glissement ni clignotement ; 0 erreur JS.
   Captures 390 px clair + sombre (message + carte avec 🌀) de 3 mois : CAPTURES=dossier.
   Lancer depuis la racine : python3 -m http.server 18994 &  puis  PORT=18994 node outils-tests/tincursions-notif.js  (APP_SCRIPTS=dossier du dépôt serveur) */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), vm = require("vm");
const { donnees } = require("./tmj-commun.js");
const PORT = process.env.PORT || 8771, CAPT = process.env.CAPTURES || "", AS = process.env.APP_SCRIPTS || "/home/user/app_scripts";
if (CAPT) fs.mkdirSync(CAPT, { recursive: true });
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 500))); };
const JEUX = { 202701: ["ver", "silverstone", "[data-mj-ver]", ".ver-ov", ".ver-go", "chargerJeuVer", "ouvrirVer", "__VER_C"],
  202702: ["hibou", "djeddah", "[data-mj-hibou]", ".hib-ov", ".hib-go", "chargerJeuHibou", "ouvrirHibou", "__HIBOU_C"],
  202703: ["croquet", "melbourne", "[data-mj-croquet]", ".cq-ov", ".cq-go", "chargerJeuCroquet", "ouvrirCroquet", "__CROQUET_C"],
  202704: ["anneau", "suzuka", "[data-mj-anneau]", ".an-ov", ".an-go", "chargerJeuAnneau", "ouvrirAnneau", "__ANNEAU_C"],
  202705: ["montagnes", "miami", "[data-mj-montagnes]", ".mt-ov", ".mt-go", "chargerJeuMontagnes", "ouvrirMontagnes", "__MONTAGNES_C"],
  202706: ["croiseur", "montreal", "[data-mj-croiseur]", ".cr-ov", ".cr-go", "chargerJeuCroiseur", "ouvrirCroiseur", "__CROISEUR_C"],
  202707: ["coupdefeu", "bahrein", "[data-mj-coupdefeu]", ".cf-ov", ".cf-go", "chargerJeuCoupDeFeu", "ouvrirCoupDeFeu", "__CF_C"],
  202708: ["fuite", "spa", "[data-mj-fuite]", ".fu-ov", ".fu-go", "chargerJeuFuite", "ouvrirFuite", "__FU_C"],
  202709: ["traversee", "lasvegas", "[data-mj-traversee]", ".tr-ov", ".tr-go", "chargerJeuTraversee", "ouvrirTraversee", "__TR_C"],
  202710: ["chocolaterie", "singapour", "[data-mj-cho]", ".cho-ov", ".cho-go", "chargerJeuChocolaterie", "ouvrirChocolaterie", "__CHO_C"],
  202711: ["grappin", "interlagos", "[data-mj-grappin]", ".grp-ov", ".grp-go", "chargerJeuGrappin", "ouvrirGrappin", "__GRP_C"] };
const CONTENU = t => ({ ico: "🎲", titre: "EXEMPLE " + t, but: "Ton but : EXEMPLE", ensemble: "Ensemble : EXEMPLE", accroche: "Accroche EXEMPLE.", regle: ["Règle EXEMPLE une.", "Règle EXEMPLE deux."], recompense: "EXEMPLE" });
const ETAT = { fait: false, jour: 22, scene: {}, ligne: ["EXEMPLE ligne une."], compteurs: [{ ico: "⏱️", lib: "EXEMPLE", val: "—" }],
  commun: { ico: "🤝", lib: "EXEMPLE commun", val: 125, objectif: 600, reussi: false, paliers: [200, 400, 600] }, tableau: [{ nom: "Clément", val: 70, txt: "EXEMPLE 70" }] };
const REC = { trophee: { ico: "🎲", nom: "EXEMPLE" }, titre: "EXEMPLE", objet: ["plaque", "epice"] };
function paris(a, m, j, h, mn) {
  const f = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", hour12: false, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
  for (const dec of [1, 2]) { const t = new Date(Date.UTC(a, m - 1, j, h - dec, mn)), p = {}; f.formatToParts(t).forEach(x => { p[x.type] = x.value; });
    if (+p.year === a && +p.month === m && +p.day === j && +p.hour % 24 === h && +p.minute === mn) return t; }
  throw new Error("heure de Paris introuvable");
}
/* le faux serveur de la mémoire : le VRAI Memoire.js (dépôt privé), avec de fausses propriétés */
const PROPS = {};
let MEMOK = false; const sb = { JSON, Math, Date, Object, Array, String, Number, isFinite, console, VS_ADMIN_JOUEUR: "Théo", vsAujourdhui_: () => 20270122,
  vsErreur_: (code, m) => Object.assign(new Error(m), { code }),
  PropertiesService: { getScriptProperties: () => ({ getProperty: k => PROPS[k] === undefined ? null : PROPS[k], setProperty: (k, v) => { PROPS[k] = String(v); } }) },
  LockService: { getScriptLock: () => ({ waitLock() { }, releaseLock() { } }) } };
try { vm.createContext(sb); vm.runInContext(fs.readFileSync(path.join(AS, "versus/Memoire.js"), "utf8"), sb); MEMOK = typeof sb.vsMemoireAction_ === "function"; } catch (e) { MEMOK = false; }
/** SEUL=mois,toucher,partie,memoire,rien,fenetre,admin,reduit : seulement ces parties */
const FAIRE = x => !process.env.SEUL || process.env.SEUL.split(",").includes(x);
const KEVIN = { role: "perso", nom: "Kévin" }, ADMIN = { role: "admin" };

/** o : { quand (Date), mois (aaaamm du grand jeu servi), session, adminOn, inc (interrupteur), sombre, reduit, largeur, ls, memoire (faux serveur mémoire), fenetre (une fenêtre ouverte au départ) } */
async function ouvrir(b, o) {
  const ctx = await b.newContext({ viewport: { width: o.largeur || 390, height: 844 }, deviceScaleFactor: o.dpr || 1, serviceWorkers: "block", hasTouch: true,
    colorScheme: o.sombre ? "dark" : "light", reducedMotion: o.reduit ? "reduce" : "no-preference" });
  const p = await ctx.newPage(), err = [], fichiers = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  p.on("request", r => { const u = r.url(); if (/\/js\/incursions\//.test(u)) fichiers.push(u.replace(/^.*\/js\//, "js/").replace(/\?.*$/, "")); });
  await p.clock.setFixedTime(o.quand);
  const M = o.mois, J = JEUX[M], jusqua = M && M % 100 > 1 ? M - 1 : 202612, session = o.session || KEVIN;
  const data = () => donnees(session, jusqua);
  await p.route("https://script.google.com/**", r => { let c = {}; try { c = JSON.parse(r.request().postData() || "{}"); } catch (e) { }
    const rep = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    if (c.action === "memoire") return rep(o.memoire && MEMOK ? Object.assign({ ok: true }, sb.vsMemoireAction_(c, KEVIN)) : { ok: true, memoire: {} });
    if (c.action === "demarrage") { if (!o.memoire || !MEMOK) return rep({ ok: false }); return rep({ ok: true, demarrage: true, parts: { data: data(), memoire: Object.assign({ ok: true }, sb.vsMemoirePartie_(KEVIN)) } }); }
    if (c.action === "mj") {
      if (c.op === "apercu") { const A = JEUX[c.mois]; if (!A) return rep({ ok: false, message: "EXEMPLE pas prêt." });
        return rep({ ok: true, mois: c.mois, id: A[0], univers: A[1], type: A[0], contenu: CONTENU(A[0]), recompense: REC, apercu: true, jour: c.jour || 1, fin: 31, etat: ETAT }); }
      if (J) return rep({ ok: true, ouvert: true, aujourdhui: Math.floor(+o.jour || M * 100 + 22), calendrier: [{ mois: M, ouvert: true, id: J[0], univers: J[1], ico: "🎲", titre: "EXEMPLE" }],
        courant: { mois: M, id: J[0], univers: J[1], type: J[0], contenu: CONTENU(J[0]), recompense: REC, etat: ETAT }, finis: [] });
      return rep({ ok: true, ouvert: false }); }
    if (Object.values(JEUX).some(A => A[0] === c.action || (A[0] === "chocolaterie" && c.action === "cho"))) return rep({ ok: true, ouvert: true, mois: M, coups: [], parties: [], tableau: [], fantomes: [], record: 0 });
    if (c.action === "tresors") return rep({ ok: true, tresors: [], trouves: [], total: 0 });
    if (c.action === "photo") return rep({ ok: false, message: "EXEMPLE : pas de concours dans ce test" });
    rep(["tickets", "avent", "aventCase", "bug", "mouchard", "semaine", "jeux", "awards", "voteNoel", "enquete", "orientation"].includes(c.action) ? { ok: true, ouvert: false } : data()); });
  await p.addInitScript(([f, ls]) => { if (sessionStorage.getItem("t.init")) return; sessionStorage.setItem("t.init", "1");
    for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "chauffeFete:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]", "portraitOu:1",
      "podMode:bourse", "jxOnglet:jouer", "revele:1", "deJanvier:1", "accVu:1", "avent2027Vu:1"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    for (let m = 202612; m <= 202812; m = m % 100 === 12 ? m + 89 : m + 1) { for (const c of ["piegeMois", "mjRev", "mjFin", "annonce", "annonceVue", "nouveaute", "bilanJeux", "ouvreVu"]) localStorage.setItem("versus." + c + "." + m, c === "ouvreVu" ? "31" : "1"); }
    for (const a of [2026, 2027, 2028]) { localStorage.setItem("versus.apercuVu26", "1"); localStorage.setItem("versus.gpVu." + a, "999999"); localStorage.setItem("versus.baVu." + a, "999999"); localStorage.setItem("versus.tonAnneeVu." + a, "1"); }
    localStorage.setItem("versus.titresVu", "2028-202812");
    ["VER", "MT", "CQ", "HIB", "AN", "CR", "CF", "FU", "TR", "CHO", "GRP"].forEach(k => { window[k + "_SON_OFF"] = true; });
    if (f.adminOn) sessionStorage.setItem("versus.adminOn", "1"); if (f.inc) sessionStorage.setItem("versus.incAp", "1");
    Object.keys(ls || {}).forEach(k => localStorage.setItem(k, ls[k])); }, [{ adminOn: !!o.adminOn, inc: !!o.inc }, Object.assign(o.memoire ? { "versus.api": "https://script.google.com/macros/s/FAUX/exec", "versus.cle": "code-kevin" } : {}, o.ls || {})]);
  if (o.fenetre) await p.addInitScript(() => { const t = setInterval(() => { if (!document.body) return; clearInterval(t); const w = document.createElement("div"); w.className = "regles test-fenetre";
    w.style.cssText = "position:fixed;inset:0;background:#0008;z-index:90"; w.textContent = "FENÊTRE (test)"; document.body.appendChild(w); }, 20); });
  await p.goto("http://localhost:" + PORT + "/index.html");
  await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 });
  return { ctx, p, err, fichiers };
}
const nettoyer = p => p.evaluate(() => document.querySelectorAll(".tuto, .bulle-portrait, .nvs, .nv-bulle, .revel, .ba, .av-ov").forEach(x => x.remove()));
/** attend le message (jusqu'à ms) */
async function message(p, ms) {
  const t0 = Date.now();
  while (Date.now() - t0 < (ms || 9000)) { await nettoyer(p); if (await lireMsg(p)) { await p.waitForTimeout(500); return lireMsg(p); } await p.waitForTimeout(250); }
  return null;
}
const lireMsg = p => p.evaluate(() => { const n = document.querySelector(".inc-notif"); if (!n) return null; const r = n.getBoundingClientRect();
  const deb = [n, ...n.querySelectorAll("*")].filter(e => { const q = e.getBoundingClientRect(); return q.width && (q.right > innerWidth + 1 || q.left < -1); }).map(e => e.className || e.tagName);
  const bt = [...n.querySelectorAll("button")].map(x => { const q = x.getBoundingClientRect(); return Math.round(Math.min(q.width, q.height)); });
  const bas = [...document.querySelectorAll("nav, .tabbar, .tabs-bas, .fab, .btn-plus, [class*='plus']")].filter(x => { const s = getComputedStyle(x); return s.position === "fixed" && x.getClientRects().length; })
    .map(x => x.getBoundingClientRect()).filter(q => q.top < r.bottom && q.bottom > r.top && q.left < r.right && q.right > r.left).length;
  return { txt: (n.querySelector(".in-p") || {}).textContent || "", tout: n.innerText.replace(/\s+/g, " "), haut: Math.round(r.top), bas: Math.round(r.bottom), h: innerHeight, deb, bt, chevauche: bas,
    taille: parseFloat(getComputedStyle(n.querySelector(".in-p")).fontSize), anim: getComputedStyle(n).animationName }; });
/** 🎮 Jeux › Jouer : la carte du grand jeu et son 🌀 */
async function jouer(p, M) {
  await p.evaluate(() => { jxChoisir("jeux"); jxChoisirOnglet("jouer"); allerA("trophees"); });
  await p.waitForFunction(M => !!document.querySelector('#v-trophees .mj-carte[data-mois="' + M + '"], #v-trophees .jxf-grand'), M, { timeout: 12000 }).catch(() => null);
  await p.waitForTimeout(400);
  return p.evaluate(M => { const c = document.querySelector('#v-trophees .mj-carte[data-mois="' + M + '"], #v-trophees .jxf-grand'); const pu = c && c.querySelector(".inc-puce");
    return { carte: !!c, puce: !!pu, anim: pu ? getComputedStyle(pu).animationName : "", toutes: document.querySelectorAll(".inc-puce").length }; }, M);
}
const vu = p => p.evaluate(() => ({ incVu: localStorage.getItem("versus.incVu"), joue: localStorage.getItem("versus.incJoueVus") }));
const capture = async (p, nom) => { if (CAPT) await p.screenshot({ path: path.join(CAPT, nom + ".png") }); };

(async () => {
  const b = await chromium.launch(), NOM = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre"];
  const MOIS = (process.env.MOIS ? process.env.MOIS.split(",").map(Number) : Object.keys(JEUX).map(Number));
  const CAPS = [202701, 202706, 202710];
  /* 1-3 · chaque mois : le 21 rien ; le 22 le message + le 🌀 ; une seule fois ; le 1er du mois suivant rien */
  for (const M of FAIRE("mois") ? MOIS : []) {
    const a = Math.floor(M / 100), m = M % 100, N = NOM[m - 1] + " · ";
    { const o = await ouvrir(b, { mois: M, quand: paris(a, m, 21, 23, 59), jour: M * 100 + 21 });
      const e = await message(o.p, 7500), c = await jouer(o.p, M);
      ok(!e && c.carte && !c.puce && !o.fichiers.length, N + "le 21 à 23 h 59 : ni message, ni 🌀 sur la carte, ni fichier du mois", { e, c, f: o.fichiers });
      ok(!o.err.length, N + "le 21 : 0 erreur JS", o.err.slice(0, 3)); await o.ctx.close(); }
    for (const sombre of (CAPS.includes(M) ? [false, true] : [false])) {
      const o = await ouvrir(b, { mois: M, quand: paris(a, m, 22, 0, 1), sombre });
      const e = await message(o.p, 9000);
      const phrase = await o.p.evaluate(M => window.INCURSIONS && window.INCURSIONS[M] ? [window.INCURSIONS[M].notif, window.INCURSIONS[M].phrase] : null, M);
      if (!sombre) {
        ok(!!e && !!phrase && e.txt === phrase[0] && [...("🌀 " + phrase[0])].length <= 90 && e.txt !== phrase[1] && o.fichiers.every(f => f === "js/incursions/" + M + ".js"),
          N + "le 22 à 0 h 01 : le message avec la phrase du mois (« " + (phrase ? phrase[0] : "?") + " »)", { e, phrase, f: o.fichiers });
        ok(!!e && e.haut >= 0 && e.bas < 200 && !e.deb.length && e.bt.every(x => x >= 40) && !e.chevauche && e.taille >= 14, N + "en haut, rien ne déborde (390 px), zones à toucher ≥ 40 px, ni barre du bas ni bouton +, texte ≥ 14 px", e);
      }
      if (CAPS.includes(M)) await capture(o.p, "message-" + M + (sombre ? "-sombre" : "-clair"));
      const t0 = Date.now(); await o.p.waitForFunction(() => !document.querySelector(".inc-notif"), null, { timeout: 9000 }).catch(() => null);
      if (!sombre) ok(Date.now() - t0 < 8500 && !(await lireMsg(o.p)), N + "le message part tout seul (~6 s)");
      const c = await jouer(o.p, M);
      if (!sombre) ok(c.carte && c.puce && c.anim === "incClin" && c.toutes === 1, N + "le 🌀 clignote doucement sur la carte du grand jeu (🎮 Jeux › Jouer)", c);
      if (CAPS.includes(M)) { await o.p.evaluate(M => { const c = document.querySelector('#v-trophees .mj-carte[data-mois="' + M + '"]'); if (c) c.scrollIntoView({ block: "start" }); window.scrollBy(0, -70); }, M);
        await o.p.waitForTimeout(300); await capture(o.p, "carte-" + M + (sombre ? "-sombre" : "-clair")); }
      if (!sombre) {
        const v = await vu(o.p); ok(JSON.parse(v.incVu || "[]").includes(M), N + "noté « vu » (versus.incVu)", v);
        await o.p.reload(); await o.p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 });
        ok(!(await message(o.p, 7000)), N + "une seule fois : au rechargement, plus de message");
      }
      ok(!o.err.length, N + "le 22" + (sombre ? " (sombre)" : "") + " : 0 erreur JS", o.err.slice(0, 3)); await o.ctx.close();
    }
    { const S = m === 12 ? M + 89 : M + 1, o = await ouvrir(b, { mois: S <= 202711 ? S : 0, quand: paris(Math.floor(S / 100), S % 100, 1, 0, 1), ls: {} });
      const e = await message(o.p, 7000), f = await o.p.evaluate(() => document.querySelectorAll(".inc-puce").length);
      ok(!e && !f && !o.fichiers.length, N + "le 1er du mois suivant à 0 h 01 : rien", { e, f, fichiers: o.fichiers }); await o.ctx.close(); }
  }
  /* 3 bis · le toucher mène à 🎮 Jeux › Jouer, carte du grand jeu à l'écran ; 360 px */
  if (FAIRE("toucher")) { const o = await ouvrir(b, { mois: 202705, quand: paris(2027, 5, 23, 18, 30), largeur: 360 });
    const e = await message(o.p, 9000);
    ok(!!e && !e.deb.length && e.bt.every(x => x >= 40), "360 px : le message tient dans l'écran, zones à toucher ≥ 40 px", e);
    await o.p.click(".inc-notif .in-go"); await o.p.waitForTimeout(1300);
    const r = await o.p.evaluate(() => { const c = document.querySelector('#v-trophees .mj-carte[data-mois="202705"]'), q = c ? c.getBoundingClientRect() : null;
      return { vue: vueActive(), onglet: jxOnglet(), mode: jxMode(), carte: !!c, visible: !!q && q.top < innerHeight && q.bottom > 0, msg: !!document.querySelector(".inc-notif") }; });
    ok(r.vue === "trophees" && r.onglet === "jouer" && r.mode === "jeux" && r.visible && !r.msg, "toucher le message → 🎮 Jeux › Jouer, la carte du grand jeu à l'écran", r);
    ok(!o.err.length, "toucher : 0 erreur JS", o.err.slice(0, 3)); await o.ctx.close(); }
  /* 5 · le 🌀 disparaît après une partie lancée */
  for (const M of FAIRE("partie") ? [202701, 202708] : []) {
    const a = Math.floor(M / 100), m = M % 100, J = JEUX[M], o = await ouvrir(b, { mois: M, quand: paris(a, m, 24, 20, 0) });
    await message(o.p, 9000); await o.p.waitForFunction(() => !document.querySelector(".inc-notif"), null, { timeout: 9000 }).catch(() => null);
    const c0 = await jouer(o.p, M);
    await o.p.evaluate(s => document.querySelector("#v-trophees " + s).scrollIntoView({ block: "center" }), J[2]); await o.p.click("#v-trophees " + J[2]);
    await o.p.waitForSelector(J[3] + " " + J[4], { timeout: 15000 }); await o.p.waitForTimeout(500); await o.p.click(J[3] + " " + J[4]); await o.p.waitForTimeout(800);
    const v = await vu(o.p), reste = await o.p.evaluate(() => document.querySelectorAll(".inc-puce").length);
    await o.p.reload(); await o.p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 }); const c1 = await jouer(o.p, M);
    ok(c0.puce && JSON.parse(v.joue || "[]").includes(M) && !reste && c1.carte && !c1.puce, NOM[m - 1] + " · le 🌀 disparaît après une partie lancée, et ne revient pas", { c0, v, reste, c1 });
    ok(!o.err.length, NOM[m - 1] + " · partie : 0 erreur JS", o.err.slice(0, 3)); await o.ctx.close(); }
  /* 4 · deux appareils, un faux serveur mémoire (le vrai Memoire.js) */
  if (!FAIRE("memoire")) { /* rien */ } else if (!MEMOK) ok(false, "mémoire : Memoire.js introuvable (APP_SCRIPTS)", AS);
  else {
    const q = paris(2027, 3, 22, 9, 0), A = await ouvrir(b, { mois: 202703, quand: q, memoire: true });
    const eA = await message(A.p, 9000); await A.p.waitForFunction(() => !document.querySelector(".inc-notif"), null, { timeout: 9000 }).catch(() => null);
    await jouer(A.p, 202703); await A.p.evaluate(() => document.querySelector("#v-trophees [data-mj-croquet]").scrollIntoView({ block: "center" })); await A.p.click("#v-trophees [data-mj-croquet]");
    await A.p.waitForSelector(".cq-ov .cq-go", { timeout: 15000 }); await A.p.click(".cq-ov .cq-go"); await A.p.waitForTimeout(500);
    await A.p.evaluate(async () => { for (let i = 0; i < 100 && MEM_EN_COURS; i++) await new Promise(r => setTimeout(r, 100)); await memEchanger(true); });
    const srv = JSON.parse(PROPS["VS_MEM_Kévin"] || "{}");
    ok(!!eA && srv["versus.incVu"] && /202703/.test(srv["versus.incVu"][0]) && srv["versus.incJoueVus"] && /202703/.test(srv["versus.incJoueVus"][0]), "appareil A : message vu et partie lancée partent au serveur (mémoire 🧠, type « vu »)", { eA: !!eA, incVu: srv["versus.incVu"], joue: srv["versus.incJoueVus"] });
    const B = await ouvrir(b, { mois: 202703, quand: q, memoire: true });
    const eB = await message(B.p, 8000), cB = await jouer(B.p, 202703), vB = await vu(B.p);
    ok(!eB && cB.carte && !cB.puce && /202703/.test(vB.incVu || ""), "appareil B (neuf) : ni message ni 🌀 (vu une fois = vu partout)", { eB, cB, vB });
    ok(!A.err.length && !B.err.length, "deux appareils : 0 erreur JS", A.err.concat(B.err).slice(0, 3)); await A.ctx.close(); await B.ctx.close();
  }
  /* 6 · décembre 2027 et janvier 2028 le 22 : rien */
  for (const [a, m] of FAIRE("rien") ? [[2027, 12], [2028, 1]] : []) {
    const o = await ouvrir(b, { mois: 0, quand: paris(a, m, 22, 0, 1) });
    const e = await message(o.p, 7000), f = await o.p.evaluate(() => document.querySelectorAll(".inc-puce").length);
    ok(!e && !f && !o.fichiers.length, m + "/" + a + " le 22 : rien (ni message, ni 🌀, ni fichier)", { e, f, fichiers: o.fichiers });
    ok(!o.err.length, m + "/" + a + " : 0 erreur JS", o.err.slice(0, 3)); await o.ctx.close(); }
  /* 7 · une fenêtre ouverte : le message attend */
  if (FAIRE("fenetre")) { const o = await ouvrir(b, { mois: 202702, quand: paris(2027, 2, 22, 8, 0), fenetre: true });
    await o.p.waitForTimeout(7000); const avant = await lireMsg(o.p);
    await o.p.evaluate(() => document.querySelectorAll(".test-fenetre").forEach(x => x.remove())); const apres = await message(o.p, 6000);
    ok(!avant && !!apres, "une fenêtre ouverte : le message attend qu'elle soit fermée, puis arrive", { avant, apres: !!apres });
    ok(!o.err.length, "fenêtre : 0 erreur JS", o.err.slice(0, 3)); await o.ctx.close(); }
  /* 8 · admin : interrupteur allumé (décembre 2026 → janvier avant le 22) ; l'exemple dans l'aperçu ; un joueur ne peut rien allumer */
  if (FAIRE("admin")) { const o = await ouvrir(b, { mois: 202701, quand: paris(2027, 1, 10, 9, 0), session: ADMIN, adminOn: true, inc: true });
    const e = await message(o.p, 9000), v = await vu(o.p);
    ok(!!e && /faille s.est ouverte : une épave de vaisseau/.test(e.txt) && !v.incVu, "admin, interrupteur allumé (10 janvier) : le message, rien n'est noté pour de vrai", { e, v });
    await o.p.waitForFunction(() => !document.querySelector(".inc-notif"), null, { timeout: 9000 }).catch(() => null);
    await o.p.evaluate(() => apercuMJ(202706)); await o.p.waitForSelector(".mj-apercu [data-inc-msg]", { timeout: 10000 }).catch(() => null);
    await o.p.click(".mj-apercu [data-inc-msg]"); const ex = await message(o.p, 4000);
    ok(!!ex && /ascenseur de verre/.test(ex.txt) && /Aperçu admin/.test(ex.tout), "aperçu des grands jeux (juin ouvert) : « 🌀 Le message du 22 (exemple) » montre celui de juin", ex);
    ok(!o.err.length, "admin : 0 erreur JS", o.err.slice(0, 3)); await o.ctx.close(); }
  if (FAIRE("admin")) { const o = await ouvrir(b, { mois: 202701, quand: paris(2027, 1, 10, 9, 0), inc: true });
    const e = await message(o.p, 7000), f = await o.p.evaluate(() => [document.querySelectorAll(".inc-puce").length, typeof incBoutonMessage === "function" ? incBoutonMessage() : "x"]);
    ok(!e && !f[0] && f[1] === "" && !o.fichiers.length, "un joueur qui force l'interrupteur (10 janvier) : rien", { e, f, fichiers: o.fichiers }); await o.ctx.close(); }
  /* 9 · animations réduites */
  if (FAIRE("reduit")) { const o = await ouvrir(b, { mois: 202709, quand: paris(2027, 9, 22, 7, 0), reduit: true });
    const e = await message(o.p, 9000); await o.p.waitForFunction(() => !document.querySelector(".inc-notif"), null, { timeout: 9000 }).catch(() => null); const c = await jouer(o.p, 202709);
    ok(!!e && e.anim === "none" && c.puce && c.anim === "none", "animations réduites : ni glissement ni clignotement", { e, c });
    ok(!o.err.length, "animations réduites : 0 erreur JS", o.err.slice(0, 3)); await o.ctx.close(); }
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI");
  process.exit(ko.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
