/* Test (16/12/2026) · 🌀 les incursions de la 4e semaine des grands jeux 2027 (js/42-incursions.js, js/incursions/<aaaamm>.js, un appel dans chaque grand jeu).
   Fausses données uniquement (serveur Google intercepté, textes INVENTÉS « EXEMPLE » : jamais les vraies règles).
   Pour chacun des 11 mois (janvier → novembre 2027), oui/non :
   1. un joueur, le 21 à 23 h 59 (Paris) : le jeu s'ouvre sans rien de l'incursion (ni phrase, ni ligne de règle, ni décor, ni fichier chargé) ;
   2. un joueur, le 22 à 0 h 01 : la phrase « 🌀 Une faille s'est ouverte » sur l'écran d'entrée, la ligne des règles sur la carte, le décor dessiné,
      seul le fichier du mois chargé ;
   3. le 1er du mois suivant à 0 h 01 : plus rien (ni fichier, ni ligne de règle, ni phrase) ;
   4. score et graine identiques avec et sans incursion : la même partie de robot (simulation du moteur, même graine) donne le même résultat ; pendant
      une vraie partie avec incursion, chaque dessin du décor laisse l'état du jeu intact et ne tire aucun nombre au hasard ; aucune demande de plus au serveur ;
   5. 0 erreur JS ;
   6. fluidité (processeur ralenti ×4) : aucune image de plus de 50 ms en plus avec l'incursion, images/s et définition tenues.
   Et : l'interrupteur « 🌀 Incursion » de l'aperçu (admin seulement ; un joueur ne peut pas l'allumer, même en forçant).
   Lancer depuis la racine : python3 -m http.server 8771 &  puis  PORT=8771 node outils-tests/tincursions.js
   (MOIS=202701,202705 : seulement ces mois ; RAPIDE=1 : fluidité plus courte ; CAPTURES=dossier : captures 390 px ×2, clair et sombre) */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const { donnees } = require("./tmj-commun.js");
const PORT = process.env.PORT || 8771, RAPIDE = !!process.env.RAPIDE, CAPT = process.env.CAPTURES || "";
if (CAPT) fs.mkdirSync(CAPT, { recursive: true });
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); };
/* mois : [id du jeu, univers, bouton de la carte, plein écran, départ, accès au jeu (test), chargerJeu…, ouvrir…, drapeau de l'aperçu, robot (simulation), pilote en direct] */
const JEUX = {
  202701: ["ver", "silverstone", "[data-mj-ver]", ".ver-ov", ".ver-go", "__VER", "chargerJeuVer", "ouvrirVer", "__VER_C", () => window.__VER_SIM("bon", 40), null],
  202702: ["hibou", "djeddah", "[data-mj-hibou]", ".hib-ov", ".hib-go", "__HIB", "chargerJeuHibou", "ouvrirHibou", "__HIBOU_C", () => window.__HIB_SIM("bon", 7, 50), ["__HIB_PILOTE", "bon"]],
  202703: ["croquet", "melbourne", "[data-mj-croquet]", ".cq-ov", ".cq-go", "__CQ", "chargerJeuCroquet", "ouvrirCroquet", "__CROQUET_C", () => window.__CQ_SIM("humain", 7, 3), ["__CQ_PILOTE", "humain"]],
  202704: ["anneau", "suzuka", "[data-mj-anneau]", ".an-ov", ".an-go", "__AN", "chargerJeuAnneau", "ouvrirAnneau", "__ANNEAU_C", () => window.__AN_PILOTES.simuler(window.__AN_MOTEUR.M, "moyen", 7, 3600), ["__AN_PILOTE", "moyen"]],
  202705: ["montagnes", "miami", "[data-mj-montagnes]", ".mt-ov", ".mt-go", "__MT", "chargerJeuMontagnes", "ouvrirMontagnes", "__MONTAGNES_C", () => window.__MT_SIM("exact", 7, 60), ["__MT_PILOTE", "exact"]],
  202706: ["croiseur", "montreal", "[data-mj-croiseur]", ".cr-ov", ".cr-go", "__CR", "chargerJeuCroiseur", "ouvrirCroiseur", "__CROISEUR_C", () => window.__CR_SIM("bon", 7, 60), ["__CR_PILOTE", "bon"]],
  202707: ["coupdefeu", "bahrein", "[data-mj-coupdefeu]", ".cf-ov", ".cf-go", "__CF", "chargerJeuCoupDeFeu", "ouvrirCoupDeFeu", "__CF_C", () => window.__CF_SIM("bon", 7, 60), ["__CF_PILOTE", "bon"]],
  202708: ["fuite", "spa", "[data-mj-fuite]", ".fu-ov", ".fu-go", "__FU", "chargerJeuFuite", "ouvrirFuite", "__FU_C", () => window.__FU_SIM("bon", 7, 60), ["__FU_PILOTE", "bon"]],
  202709: ["traversee", "lasvegas", "[data-mj-traversee]", ".tr-ov", ".tr-go", "__TR", "chargerJeuTraversee", "ouvrirTraversee", "__TR_C", () => window.__TR_SIM("bon", 7, 60), ["__TR_PILOTE", "bon"]],
  202710: ["chocolaterie", "singapour", "[data-mj-cho]", ".cho-ov", ".cho-go", "__CHO", "chargerJeuChocolaterie", "ouvrirChocolaterie", "__CHO_C", () => window.__CHO_SIM("bon", 7, 60), ["__CHO_PILOTE", "bon"]],
  202711: ["grappin", "interlagos", "[data-mj-grappin]", ".grp-ov", ".grp-go", "__GRP", "chargerJeuGrappin", "ouvrirGrappin", "__GRP_C", () => window.__GRP_SIM("bon", 7, 60), ["__GRP_PILOTE", "bon"]] };
const MOIS = (process.env.MOIS ? process.env.MOIS.split(",") : Object.keys(JEUX)).map(Number);
const NOM_MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const CONTENU = t => ({ ico: "🎲", titre: "EXEMPLE " + t, but: "Ton but : EXEMPLE", ensemble: "Ensemble : EXEMPLE", accroche: "Accroche EXEMPLE.", regle: ["Règle EXEMPLE une.", "Règle EXEMPLE deux."], recompense: "EXEMPLE" });
const ETAT = { fait: false, jour: 22, scene: {}, ligne: ["EXEMPLE ligne une."], compteurs: [{ ico: "⏱️", lib: "EXEMPLE", val: "—" }],
  commun: { ico: "🤝", lib: "EXEMPLE commun", val: 125, objectif: 600, reussi: false, paliers: [200, 400, 600] }, tableau: [{ nom: "Clément", val: 70, txt: "EXEMPLE 70" }] };
const REC = { trophee: { ico: "🎲", nom: "EXEMPLE" }, titre: "EXEMPLE", objet: ["plaque", "epice"] };
/** un instant donné à l'heure de Paris (aaaa, mm, jj, hh, mn) → Date (heure d'hiver ou d'été, comme à Paris) */
function paris(a, m, j, h, mn) {
  const f = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", hour12: false, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
  for (const dec of [1, 2]) { const t = new Date(Date.UTC(a, m - 1, j, h - dec, mn)), p = {}; f.formatToParts(t).forEach(x => { p[x.type] = x.value; });
    if (+p.year === a && +p.month === m && +p.day === j && +p.hour % 24 === h && +p.minute === mn) return t; }
  throw new Error("heure de Paris introuvable");
}
const suivant = m => m % 100 === 12 ? m + 89 : m + 1;
async function ouvrir(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: o.dpr || 1, serviceWorkers: "block", hasTouch: true, colorScheme: o.sombre ? "dark" : "light", reducedMotion: o.reduit ? "reduce" : "no-preference" });
  const p = await ctx.newPage(), err = [], req = [], fichiers = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  p.on("request", r => { const u = r.url(); if (/\/js\/incursions\//.test(u)) fichiers.push(u.replace(/^.*\/js\//, "js/").replace(/\?.*$/, "")); });
  await p.clock.setFixedTime(o.quand);
  const M = o.mois, J = JEUX[M];
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"), rep = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    req.push(c.action + (c.op ? ":" + c.op : ""));
    if (c.action === "mj") {
      if (c.op === "apercu") { const A = JEUX[c.mois]; if (!A) return rep({ ok: false, message: "EXEMPLE pas prêt." });
        return rep({ ok: true, mois: c.mois, id: A[0], univers: A[1], type: A[0], contenu: CONTENU(A[0]), recompense: REC, apercu: true, jour: c.jour || 1, fin: 31, etat: ETAT }); }
      if (o.joueur && J) return rep({ ok: true, ouvert: true, aujourdhui: o.jour, calendrier: [{ mois: M, ouvert: true, id: J[0], univers: J[1], ico: "🎲", titre: "EXEMPLE" }],
        courant: { mois: M, id: J[0], univers: J[1], type: J[0], contenu: CONTENU(J[0]), recompense: REC, etat: ETAT }, finis: [] });
      return rep({ ok: true, ouvert: false }); }
    if (Object.values(JEUX).some(A => A[0] === c.action || (A[0] === "chocolaterie" && c.action === "cho"))) return rep({ ok: true, ouvert: !!o.joueur, mois: M, coups: [], parties: [], tableau: [], fantomes: [], record: 0 });
    if (c.action === "tresors") return rep({ ok: true, tresors: [], trouves: [], total: 0 });
    rep(["tickets", "avent", "bug", "mouchard", "semaine", "jeux", "awards", "voteNoel", "photo"].includes(c.action) ? { ok: true, ouvert: false } : donnees(o.session || { role: "admin" }, o.jusqua || 202611)); });
  await p.addInitScript(([adminOn, inc]) => { ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.q3dAffichette", "versus.ecurieTeaser", "versus.saison1", "versus.portraitOu", "versus.avent2027Vu"].forEach(k => localStorage.setItem(k, "1"));
    for (let m = 202612; m <= 202712; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjFin." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); }
    localStorage.setItem("versus.gpVu.2027", "202712"); localStorage.setItem("versus.baVu.2027", "202712"); localStorage.setItem("versus.exclVus", "[]"); localStorage.setItem("versus.cle", "x");
    ["VER", "MT", "CQ", "HIB", "AN", "CR", "CF", "FU", "TR", "CHO", "GRP"].forEach(k => { window[k + "_SON_OFF"] = true; });
    if (adminOn) sessionStorage.setItem("versus.adminOn", "1"); if (inc) sessionStorage.setItem("versus.incAp", "1");
    window.__IMG = []; window.__IMGT = []; let der = 0; const boucle = t => { if (der) { window.__IMG.push(t - der); window.__IMGT.push(t); } der = t; requestAnimationFrame(boucle); }; requestAnimationFrame(boucle); }, [!!o.adminOn, !!o.inc]);
  await p.goto("http://localhost:" + PORT + "/index.html");
  await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes && typeof SOURCE !== "undefined" && SOURCE === "api", null, { timeout: 20000 });
  await p.waitForTimeout(1200);
  await p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles, .ba, .nvs, .ere-voile, .av-ov").forEach(x => x.remove()));
  return { ctx, p, err, req, fichiers };
}
/** un joueur : le jeu du mois s'ouvre comme au toucher du bouton de sa carte (le serveur dit que c'est le grand jeu du mois) */
async function jeuJoueur(p, M) {
  const J = JEUX[M];
  await p.waitForFunction(M => typeof MJ !== "undefined" && MJ && MJ.courant && MJ.courant.mois === M, M, { timeout: 15000 });
  await p.evaluate(([ch, ov, drap]) => new Promise(res => window[ch](() => { window[drap] = MJ.courant; window[ov](); res(); })), [J[6], J[7], J[8]]);
  await p.waitForSelector(J[3] + " " + J[4], { timeout: 15000 }); await p.waitForTimeout(900);
}
/** l'admin : l'aperçu du mois, puis le jeu (rien n'est envoyé) */
async function jeuApercu(p, M) {
  const J = JEUX[M];
  await p.evaluate(m => apercuMJ(m), M); await p.waitForSelector(".mj-apercu .mj-ap-carte .mj-carte " + J[2], { timeout: 10000 });
  await p.evaluate(s => document.querySelector(".mj-apercu " + s).scrollIntoView({ block: "center" }), J[2]);
  await p.click(".mj-apercu " + J[2]); await p.waitForSelector(J[3] + " " + J[4], { timeout: 15000 });
  await p.evaluate(ov => { const b = document.querySelector(ov + " .gj-ap-jeu"); if (b) b.remove(); }, J[3]);
  await p.waitForTimeout(600);
}
async function demarrer(p, M) {
  const J = JEUX[M];
  await p.click(J[3] + " " + J[4]);
  if (M === 202704) await p.addScriptTag({ path: path.join(__dirname, "anneau-pilotes.js") });
  if (J[10]) await p.evaluate(([f, n]) => { try { window[f](n, 7); } catch (e) { } }, J[10]);
  else if (M === 202701) await p.evaluate(() => { const J = __VER(); J.auto = S => [195 + Math.sin(S.dist / 300) * 90, 470]; });
}
/** ce que montre l'écran : la phrase, la ligne des règles (carte du mois), le décor (fichier, dessin) */
const vu = (p, M) => p.evaluate(M => ({ phrase: (document.querySelector(".inc-accueil") || {}).textContent || "", regle: typeof coqueMJ === "function" && typeof MJ !== "undefined" && MJ && MJ.courant ? /inc-regle/.test(coqueMJ(MJ.courant, MJ.courant.etat, {})) : null,
  active: incursionActive(M), visible: incursionVisible(M), charge: !!(window.INCURSIONS && window.INCURSIONS[M]), page: /faille s'est ouverte|un autre monde fait irruption/.test(document.body.innerHTML) }), M);

(async () => {
  const b = await chromium.launch();
  const joueur = { role: "perso", nom: "Kévin" }, GO = {};
  for (const M of MOIS) {
    const a = Math.floor(M / 100), m = M % 100, S = suivant(M), N = "« " + JEUX[M][0] + " » (" + NOM_MOIS[m - 1] + ") · ";
    /* 1. le 21 à 23 h 59 */
    { const o = await ouvrir(b, { mois: M, joueur: true, session: joueur, jusqua: m > 1 ? M - 1 : 202612, jour: M * 100 + 21, quand: paris(a, m, 21, 23, 59) });
      await jeuJoueur(o.p, M); const v = await vu(o.p, M);
      GO[M] = await o.p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }, JEUX[M][3] + " " + JEUX[M][4]);
      ok(!v.phrase && v.regle === false && !v.active && !v.visible && !v.charge && !v.page && !o.fichiers.length, N + "le 21 à 23 h 59 : rien (ni phrase, ni ligne de règle, ni décor, ni fichier chargé)", Object.assign(v, { fichiers: o.fichiers }));
      ok(!o.err.length, N + "le 21 : 0 erreur JS", o.err.slice(0, 3)); await o.ctx.close(); }
    /* 2. le 22 à 0 h 01 */
    { const o = await ouvrir(b, { mois: M, joueur: true, session: joueur, jusqua: m > 1 ? M - 1 : 202612, jour: M * 100 + 22, quand: paris(a, m, 22, 0, 1) });
      await jeuJoueur(o.p, M); await o.p.waitForSelector(".inc-accueil", { timeout: 8000 }).catch(() => null);
      const go = await o.p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return { haut: Math.round(r.top), bas: Math.round(r.bottom), h: innerHeight }; }, JEUX[M][3] + " " + JEUX[M][4]);
      ok(!GO[M] || (go.haut >= 0 && go.bas <= go.h), N + "le 22 : la phrase ne pousse pas le bouton de départ hors de l'écran (390 × 844)", go);
      const v = await vu(o.p, M), ph = await o.p.evaluate(() => { const e = document.querySelector(".inc-accueil"); if (!e) return null; const r = e.getBoundingClientRect(), c = getComputedStyle(e); return { h: Math.round(r.height), dedans: r.left >= 0 && r.right <= innerWidth, taille: parseFloat(c.fontSize) }; });
      const dessin = await o.p.evaluate(([M, k]) => new Promise(res => { const I = INCURSIONS[M], cle = I.ile ? "ile" : "dessiner", f = I[cle]; let n = 0; I[cle] = function () { n++; return f.apply(this, arguments); };
        setTimeout(() => { I[cle] = f; res(n); }, 1500); }), [M, JEUX[M][5]]);
      let n = dessin;
      if (!n) { await demarrer(o.p, M); n = await o.p.evaluate(([M]) => new Promise(res => { const I = INCURSIONS[M], cle = I.ile ? "ile" : "dessiner", f = I[cle]; let k = 0; I[cle] = function () { k++; return f.apply(this, arguments); }; if (M === 202709 && window.__TR_ILE) window.__TR_ILE(1); setTimeout(() => { I[cle] = f; res(k); }, 2500); }), [M]); }
      ok(/Une faille s'est ouverte/.test(v.phrase) && /Décor seulement : ton score n'est pas touché/.test(v.phrase) && ph && ph.dedans && ph.taille >= 13 && v.regle === true && v.active && v.charge && n > 0 && o.fichiers.join() === "js/incursions/" + M + ".js",
        N + "le 22 à 0 h 01 : « 🌀 Une faille s'est ouverte : … » sur l'écran d'entrée, la ligne des règles sur la carte, le décor dessiné (" + n + " fois), seul son fichier chargé", Object.assign(v, { ph, n, fichiers: o.fichiers }));
      ok(!o.err.length, N + "le 22 : 0 erreur JS", o.err.slice(0, 3)); await o.ctx.close(); }
    /* 3. le 1er du mois suivant à 0 h 01 */
    { const o = await ouvrir(b, { mois: S <= 202711 ? S : M, joueur: S <= 202711, session: joueur, jusqua: M, jour: S * 100 + 1, quand: paris(Math.floor(S / 100), S % 100, 1, 0, 1) });
      if (S <= 202711) await jeuJoueur(o.p, S);
      const v = await o.p.evaluate(([M, S]) => ({ active: incursionActive(M), visible: incursionVisible(M), regle: !!incLigneRegle(M), suivant: incursionVisible(S), phrase: !!document.querySelector(".inc-accueil"), charge: Object.keys(window.INCURSIONS || {}) }), [M, S]);
      ok(!v.active && !v.visible && !v.regle && !v.suivant && !v.phrase && !v.charge.length && !o.fichiers.length, N + "le 1er du mois suivant à 0 h 01 : plus rien (ni fichier, ni phrase, ni ligne de règle)" + (S <= 202711 ? " ; le jeu suivant s'ouvre sans incursion" : ""), Object.assign(v, { fichiers: o.fichiers }));
      ok(!o.err.length, N + "le 1er du mois suivant : 0 erreur JS", o.err.slice(0, 3)); await o.ctx.close(); }
    /* 4. score et graine identiques avec et sans incursion ; 6. fluidité ×4 (aperçu admin : rien n'est envoyé) */
    const R = {};
    for (const inc of [false, true]) {
      const o = await ouvrir(b, { mois: M, adminOn: true, inc, quand: new Date("2026-12-16T10:00:00+01:00") });
      await jeuApercu(o.p, M);
      await demarrer(o.p, M); if (M === 202709) await o.p.evaluate(() => window.__TR_ILE && window.__TR_ILE(1));
      await o.p.waitForTimeout(1500);
      // pendant la vraie partie : chaque dessin du décor laisse l'état du jeu intact et ne tire aucun nombre au hasard
      const garde = inc ? await o.p.evaluate(([M, k]) => new Promise(res => { const I = INCURSIONS[M], cle = I.ile ? "ile" : "dessiner", f = I[cle], R0 = Math.random; let n = 0, change = 0, hasard = 0;
        const em = (v, d) => { if (v === null || typeof v !== "object") return typeof v === "function" ? "f" : String(v); if (d > 3) return "…"; if (ArrayBuffer.isView(v)) return Array.prototype.join.call(v, ","); const ks = Object.keys(v); return "{" + ks.map(x => x + ":" + em(v[x], d + 1)).join(",") + "}"; };
        I[cle] = function () { const J = window[k](), E = J && (J.S || J.E), avant = E ? em(E, 0) : ""; let h = 0; Math.random = function () { h++; return R0.apply(this, arguments); };
          try { return f.apply(this, arguments); } finally { Math.random = R0; hasard += h; if (E && em(E, 0) !== avant) change++; n++; } };
        setTimeout(() => { I[cle] = f; res({ n, change, hasard }); }, 2000); }), [M, JEUX[M][5]]) : null;
      if (garde) ok(garde.n > 10 && !garde.change && !garde.hasard, N + "pendant une vraie partie, le décor (" + garde.n + " dessins) ne touche jamais l'état du jeu (score, vies, graine…) et ne tire aucun nombre au hasard", garde);
      // fluidité, processeur ralenti ×4 : dans la MÊME partie, l'incursion allumée puis éteinte, en alternance (la machine de test est partagée et bruitée :
      // l'alternance compare à charge égale) ; et ce que coûte le décor lui-même à chaque image
      let f = null;
      if (inc) { const cdp = await o.ctx.newCDPSession(o.p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
        f = await o.p.evaluate(async ([M, k, n]) => { const I = INCURSIONS[M], cle = I.ile ? "ile" : "dessiner", d = I[cle], cout = [];
          const quand = []; I[cle] = function () { const t = performance.now(); try { return d.apply(this, arguments); } finally { const c = performance.now() - t; cout.push(c); quand.push([t, c]); } };
          const B = { on: [], off: [] }, lentes = [], attendre = ms => new Promise(r => setTimeout(r, ms));
          for (let i = 0; i < n; i++) { const on = i % 2 === 0; if (on) sessionStorage.setItem("versus.incAp", "1"); else sessionStorage.removeItem("versus.incAp"); INC_VU.t = 0;
            await attendre(120); window.__IMG.length = 0; window.__IMGT.length = 0; await attendre(900);
            if (on) for (let j = 1; j < window.__IMG.length; j++) { const dt = window.__IMG[j], fin = window.__IMGT[j]; if (dt <= 50) continue;   // une image lente : quelle part revient au décor ?
              const part = quand.filter(q => q[0] > fin - dt && q[0] <= fin).reduce((a, q) => a + q[1], 0); lentes.push(+part.toFixed(1)); }
            B[on ? "on" : "off"].push(...window.__IMG.slice(1)); }
          sessionStorage.setItem("versus.incAp", "1"); INC_VU.t = 0; I[cle] = d;
          const st = v => { const s = v.reduce((a, b) => a + b, 0) / 1000, t = v.slice().sort((a, b) => a - b); return { images: v.length, ips: +(v.length / s).toFixed(1), lents: v.filter(x => x > 50).length, pire: Math.round(t[t.length - 1] || 0), p95: +(t[Math.floor(t.length * .95)] || 0).toFixed(1) }; };
          const J = window[k]();
          return { on: st(B.on), off: st(B.off), qual: J && J.qual, partDecorDansLesLentes: lentes, decor: cout.length ? { n: cout.length, moy: +(cout.reduce((a, b) => a + b, 0) / cout.length).toFixed(3), max: +Math.max(...cout).toFixed(1) } : null }; }, [M, JEUX[M][5], RAPIDE ? 8 : 14]);
        await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 }); }
      // le même robot (simulation du moteur, même graine), avec et sans le décor chargé
      if (M === 202704 && !(await o.p.evaluate(() => !!window.__AN_PILOTES))) await o.p.addScriptTag({ path: path.join(__dirname, "anneau-pilotes.js") });
      const sim = await o.p.evaluate(`(${JEUX[M][9].toString()})()`).then(r => JSON.stringify(r)).catch(e => "erreur : " + e.message);
      const req = o.req.filter(q => Object.values(JEUX).some(A => q.split(":")[0] === A[0] || q.split(":")[0] === "cho"));   // un envoi au sujet d'un jeu (départ, partie, geste…)
      // (la mémoire et le mouchard partent à leur rythme, sans rapport avec le jeu)
      R[inc ? "on" : "off"] = { f, sim, req: [...new Set(o.req.filter(q => !/^(memoire|mouchard|journal)/.test(q)))].sort().join(), err: o.err.slice(), charge: await o.p.evaluate(M => !!(window.INCURSIONS || {})[M], M), envoi: req };
      await o.ctx.close();
    }
    ok(R.off.sim === R.on.sim && R.on.sim.length > 20 && !/^erreur/.test(R.on.sim) && R.on.charge && !R.off.charge, N + "la même partie de robot (même graine) donne exactement le même résultat avec et sans l'incursion", { off: R.off.sim.slice(0, 120), on: R.on.sim.slice(0, 120) });
    ok(R.off.req === R.on.req && !R.on.envoi.length, N + "aucune demande de plus au serveur avec l'incursion (aperçu : rien n'est envoyé)", { off: R.off.req, on: R.on.req });
    ok(!R.off.err.length && !R.on.err.length, N + "aperçu avec et sans incursion : 0 erreur JS", R.on.err.concat(R.off.err).slice(0, 3));
    const F = R.on.f, fo = F.off, fi = F.on;
    // OUI si le décor coûte moins de 0,5 ms par image (3 % d'une image à 60 i/s), jamais plus de 8 ms, et qu'il n'est pour rien dans les images lentes (moins de 5 ms de chacune)
    ok(F.decor && F.decor.n > 30 && F.decor.moy <= .5 && F.decor.max <= 8 && F.partDecorDansLesLentes.every(x => x < 5) && fi.ips >= fo.ips - 8,
      N + "fluidité ×4 (même partie, incursion allumée/éteinte en alternance) : éteinte " + fo.ips + " i/s, " + fo.lents + " image(s) > 50 ms · allumée " + fi.ips + " i/s, " + fi.lents + " > 50 ms (part du décor : " + (F.partDecorDansLesLentes.length ? Math.max(...F.partDecorDansLesLentes) + " ms au plus" : "aucune") + ") ; le décor coûte " + (F.decor ? F.decor.moy + " ms par image (pire " + F.decor.max + " ms)" : "?"), F);
  }
  /* captures (390 px, ×2, clair et sombre) : l'écran d'entrée avec la phrase, puis le jeu avec l'incursion */
  if (CAPT) for (const M of MOIS) for (const sombre of [false, true]) {
    const o = await ouvrir(b, { mois: M, adminOn: true, inc: true, sombre, dpr: 2, quand: new Date("2026-12-16T10:00:00+01:00") }), suf = sombre ? "-sombre" : "";
    await jeuApercu(o.p, M); await o.p.waitForTimeout(500); await o.p.screenshot({ path: path.join(CAPT, M + suf + "-entree.png") });
    await demarrer(o.p, M); if (M === 202709) await o.p.evaluate(() => window.__TR_ILE && window.__TR_ILE(1));
    await o.p.waitForTimeout(+(process.env.ATTENTE || 3500)); await o.p.screenshot({ path: path.join(CAPT, M + suf + "-jeu.png") });
    if (o.err.length) ok(false, "captures " + M + suf + " : 0 erreur JS", o.err.slice(0, 3)); await o.ctx.close(); }
  /* l'interrupteur de l'aperçu : admin seulement ; un joueur ne peut pas l'allumer, même en forçant */
  { const o = await ouvrir(b, { mois: 202701, adminOn: true, quand: new Date("2026-12-16T10:00:00+01:00") });
    await o.p.evaluate(() => apercuMJ()); await o.p.waitForSelector(".mj-apercu [data-gj-inc]", { timeout: 8000 });
    const t0 = await o.p.evaluate(() => [document.querySelector(".mj-apercu [data-gj-inc]").textContent, incursionVisible(202703)]);
    await o.p.click(".mj-apercu [data-gj-inc]"); await o.p.waitForTimeout(200);
    const t1 = await o.p.evaluate(() => [document.querySelector(".mj-apercu [data-gj-inc]").textContent, document.querySelector(".mj-apercu [data-gj-inc]").getAttribute("aria-pressed"), incursionVisible(202703), incursionVisible(202712), incursionVisible(202612)]);
    ok(/selon la date/.test(t0[0]) && !t0[1] && /montrée/.test(t1[0]) && t1[1] === "true" && t1[2] && !t1[3] && !t1[4], "admin : l'interrupteur « 🌀 Incursion » de l'aperçu des grands jeux la montre en avance (jamais en décembre ni avant 2027)", { t0, t1 });
    if (CAPT) { await o.p.screenshot({ path: path.join(CAPT, "0-apercu-interrupteur.png") }); }
    ok(!o.err.length, "admin : 0 erreur JS", o.err.slice(0, 3)); await o.ctx.close(); }
  { const o = await ouvrir(b, { mois: 202701, joueur: true, adminOn: true, inc: true, session: { role: "perso", nom: "Kévin" }, jusqua: 202612, jour: 20270110, quand: paris(2027, 1, 10, 12, 0) });
    const v = await o.p.evaluate(() => ({ ap: incApercu(), bascule: incBasculer(), visible: incursionVisible(202701), bouton: incBoutonApercu() }));
    ok(!v.ap && !v.bascule && !v.visible && !v.bouton && !o.fichiers.length, "un joueur (même en posant les clés de l'admin) : ni interrupteur, ni incursion avant le 22, ni fichier", v);
    await o.ctx.close(); }
  await b.close(); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
