/* Test (05/12/2026) · 🫧 LE PETIT JEU D'OCTOBRE 2027 : « La bulle de Violette » (univers « La Chocolaterie »), sur la base commune (js/23-pj.js).
   Le pari « jusqu'où j'ose » : garder le doigt appuyé gonfle la bulle, le lever l'encaisse ; éclatée ou trop petite = −1 ❤️.
   Fausses données uniquement : le serveur Google est intercepté et répond avec le VRAI code du serveur (app_scripts/versus).
   Serveur local ouvert : python3 -m http.server 8771 &  puis  node outils-tests/tpj-octobre.js   (PORT=…, SERVEUR=…, CAPTURES=…)
   SEUL=fluidite : seulement la mesure de fluidité (à relancer sur une machine au calme : d'autres tests en même temps la faussent).
   APERCU=1 : refait aussi l'image floutée de la carte avant l'ouverture (img/pj/bulle.webp, 320 × 200, une vraie bulle en train de gonfler).
   Vérifie (oui/non) : copie exacte au serveur, entiers seulement, calendrier ; rien avant le 8/10 ; joué en entier par un pilote, rejoué et
   accepté ; triches refusées ; animations réduites ; fluidité (processeur ×4) ; aperçu admin ; robots (débutant, moyen, bon, humain parfait) ;
   rien ne se recouvre ; 0 erreur JS. Captures : /tmp/versus-captures/bulle/ */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium, firefox } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const SEUL = process.env.SEUL || "", PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const SRV = process.env.SERVEUR || process.env.APP_SCRIPTS || path.join(__dirname, "..", "..", "app_scripts");
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "bulle-v4");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const lit = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8"), litS = f => fs.readFileSync(path.join(SRV, f), "utf8");
const ko = [], ok = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); if (!c) ko.push(m); };
const bloc = (s, n) => { const a = s.indexOf("/* <<" + n), b = s.indexOf("/* " + n + ">> */"); return a < 0 || b < 0 ? null : s.slice(a, b); };
const sansCommentaires = s => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'])\/\/.*$/gm, "$1");

/* ---------- le vrai serveur, dans node (le faux Apps Script de outils/tester-semaine.js ; les robots de outils/tester-pj-octobre.js) ---------- */
const TS = litS("outils/tester-semaine.js"), TO = litS("outils/tester-pj-octobre.js"), ROBOTS = bloc(TO, "ROBOTS-BULLE").replace(/^\/\* <<ROBOTS-BULLE[^\n]*\n/, "/*\n");
function serveur() {
  const src = TS.slice(TS.indexOf("const CLES"), TS.indexOf("\nlet ko"));
  return new Function("vm", "fs", "path", "D", "require", src + "\nconst sb = monde();\n" + ROBOTS + "\nreturn { sb, botBulle, BOT_BULLE };")(vm, fs, path, path.join(SRV, "versus"), require);
}
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 125, genere: "2027-01-09T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202611, 1000, 0.01), ligne(202612, 1010, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202611, 0.01], [202612, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
async function ouvrir(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: o.dsf || 2, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light", reducedMotion: o.reduit ? "reduce" : "no-preference", hasTouch: o.tactile !== false }), p = await ctx.newPage(), err = [], req = [];
  p.on("pageerror", e => err.push(e.message + " @ " + String(e.stack || "").split("\n").slice(1, 3).join(" ").trim())); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  const X = o.X; let reel = Date.now();
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "semaine") { req.push(c); X.sb.avance((Date.now() - reel) / 1000); reel = Date.now();
      const rep = X.sb.doPost({ postData: { contents: JSON.stringify(c) } }); if (o.reponses) o.reponses.push({ c, rep });
      return r.fulfill({ contentType: "application/json", body: JSON.stringify(rep) }); }
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : c.action === "mj" ? { ok: true, ouvert: false } : c.action === "avent" ? { ok: true, ouvert: false, repart: 1 } : donnees(o.session)) }); });
  await p.addInitScript(([adminOn, cle]) => { for (const k of ["cle:" + cle, "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    for (let m = 202701; m <= 202712; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); } localStorage.setItem("versus.gpVu.2027", "202712"); localStorage.setItem("versus.baVu.2027", "999999"); localStorage.setItem("versus.baVu.2026", "999999");
    if (adminOn) sessionStorage.setItem("versus.adminOn", "1"); }, [!!o.adminOn, o.cle || "c"]);
  await require("./avant-ouverture.js")(p); await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 });
  await p.waitForTimeout(1200);
  await p.evaluate(() => document.querySelectorAll(".tuto, .revel, .regles, .bulle-portrait, .ba, .nvs").forEach(x => x.remove()));
  if (!o.admin) { await p.evaluate(async ms => { SEM_DECAL = ms - Date.now(); await chargerSemaine(0); }, X.sb.vsSemMs_()); await p.waitForTimeout(300); }
  return { ctx, p, err, req };
}
const jouerVisible = p => p.evaluate(() => { const v = document.querySelector(".sem-ov .avj-voile"), b = v && v.querySelector("[data-semj='go']"); if (!b) return false; const rv = v.getBoundingClientRect(), rb = b.getBoundingClientRect(); return rb.top >= rv.top && rb.bottom <= rv.bottom && v.scrollTop === 0 && rb.bottom <= innerHeight; });
const podium = async p => { await p.evaluate(() => { document.querySelectorAll(".revel, .regles, .tuto, .bulle-portrait, .ba, .nvs").forEach(x => x.remove()); try { ETAT.podium = "gp"; GP_ETAPE = null; garder(); } catch (e) { } montrerVue("trophees"); rendreTrophees(); }); await p.waitForTimeout(900); };
const debordement = p => p.evaluate(() => { const l = []; if (document.documentElement.scrollWidth > innerWidth + 1) l.push("page " + document.documentElement.scrollWidth);
  document.querySelectorAll(".sem-bloc *, .sem-ov *").forEach(e => { const r = e.getBoundingClientRect(); if (r.width && (r.right > innerWidth + 1 || r.left < -1)) l.push(e.className || e.tagName); }); return l.slice(0, 6); });
const carte = p => p.evaluate(() => { const el = document.querySelector(".sem-bloc"); return el ? [...el.querySelectorAll(".sem-l li")].map(li => ({ t: li.innerText.replace(/\s+/g, " "), jouer: !!li.querySelector("[data-sem-jouer]") })) : null; });

/** la carte « 🎲 Le petit jeu du mois » en capture : amenée à l'écran ; un décor posé par-dessus (fixe) est caché le temps de la photo (signalé) */
const capCarte = async (p, f) => { const cache = await p.evaluate(() => { const el = document.querySelector(".sem-bloc"); el.scrollIntoView({ block: "center" }); const r = el.getBoundingClientRect(), l = [];
    for (let i = 0; i < 6; i++) { const x = document.elementFromPoint(r.left + r.width / 2, r.top + 10 + i * Math.max(1, r.height - 20) / 5); if (x && !el.contains(x)) { let y = x; while (y.parentElement && y.parentElement !== document.body) y = y.parentElement; if (!y.dataset.capCache) { y.dataset.capCache = y.style.visibility || "-"; y.style.visibility = "hidden"; l.push(y.className || y.tagName); } } }
    return l; });
  if (cache.length) console.log("INFO capture de la carte : décor par-dessus caché le temps de la photo : " + cache.join(", "));
  await p.locator(".sem-bloc").screenshot({ path: f });
  await p.evaluate(() => document.querySelectorAll("[data-cap-cache]").forEach(y => { y.style.visibility = y.dataset.capCache === "-" ? "" : y.dataset.capCache; delete y.dataset.capCache; })); };
/** 🤖 le pilote automatique, DANS la page : il regarde la bulle (taille, rides, tremblement : ce qu'on voit) et pose / lève le doigt sur la
    toile comme un joueur : doigt posé « appui » ms après l'arrivée de la boule, levé « reac » ms après avoir VU les rides (avec un écart
    au hasard sig). Après stop s, il garde le doigt (la bulle éclate : la partie finit). Il note tout ce qui se recouvre (viol) : le mot du
    résultat sur une bulle, une bulle d'aide sur la bulle, la bulle sur le score, les cœurs, l'ouvrier ou hors de la toile. */
const piloter = (p, o) => p.evaluate(o => new Promise(fin => {
  const ov = document.querySelector(".sem-ov"), h = ov.jeu, cv = ov.querySelector("canvas"), M = h.moteur(), viol = []; let a = (o.seed || 3) >>> 0;
  const r = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const ev = (type, x, y) => { const b = cv.getBoundingClientRect(); cv.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, clientX: b.left + x * b.width / 320, clientY: b.top + y * b.height / 400, pointerType: "touch", pointerId: 7, isPrimary: true })); };
  let G0 = null, vu = -1, lever = -1, bn = -1, pose = false;
  function image() {
    if (!ov.isConnected || !cv.isConnected) return fin({ arrete: true, score: -1, fin: 0, viol: viol.slice(0, 5), E: {} });
    let G = null; try { G = h.etat(); } catch (e) { G = null; }
    if (G0 && G !== G0) return fin({ arrete: true, score: -1, fin: 0, viol: viol.slice(0, 5), E: {} });
    if (!G || !G.E) return requestAnimationFrame(image); if (G.enJeu) G0 = G;
    if (G.fin) { if (pose) ev("pointerup", 160, 200); return fin({ score: G.E.score, fin: G.E.fin, gestes: G.gestes.length, vies: G.E.vies, viol: viol.slice(0, 5), E: { bulles: G.E.bulles, bonus: G.E.bonus, eclats: G.E.eclats, petites: G.E.petites } }); }
    if (G.enJeu) { const E = G.E, B = E.b, t = E.t, joue = t < o.stop * 1000;
      if (B.n !== bn) { bn = B.n; vu = -1; lever = -1; }
      const s = M.taille(B, t), R = 14 + s / 10, haut = 334 - 2 * R;
      if (!B.fin && B.tp >= 0 && t >= B.tp) {
        if (haut < 40 || R > 150) viol.push({ quoi: "bulle sur le score", haut });
        if (B.n <= 1 && E.bulles === 0 && haut < 108) viol.push({ quoi: "bulle sur l'aide", haut });
        if (G.V.msg && G.horloge >= G.V.msg.h && G.horloge - G.V.msg.h < 1 && haut < 226 && s > 0) viol.push({ quoi: "mot sur la bulle", msg: G.V.msg.txt, haut });
        const dx = 276 - 160, dy = 330 - (334 - R); if (Math.sqrt(dx * dx + dy * dy) < R + 17) viol.push({ quoi: "bulle sur l'ouvrier", R }); }
      if (G.V.msg && G.V.envol && G.horloge >= G.V.msg.h && G.horloge - G.V.msg.h < 1) viol.push({ quoi: "mot sur la bulle qui s'envole", msg: G.V.msg.txt });
      if (!B.fin && !pose && B.tp < 0 && t >= B.T0 + o.appui) { ev("pointerdown", 100 + r() * 120, 150 + r() * 150); pose = true; }
      if (!B.fin && B.tp >= 0 && vu < 0 && s >= B.sR) { vu = t; lever = t + o.reac + (o.sig ? (r() * 2 - 1) * o.sig : 0); }
      if (pose && ((lever >= 0 && t >= lever && joue) || B.fin)) { ev("pointerup", 160, 200); pose = false; }
    }
    requestAnimationFrame(image);
  }
  requestAnimationFrame(image);
}), o);
/** ⏸️ fige l'instant du jeu (l'horloge des dessins continue : tremblement, ouvrier) ; libre() le relâche */
const figer = p => p.evaluate(() => { const M = document.querySelector(".sem-ov").jeu.moteur(); if (!M.__av) { M.__av = M.avancer; M.avancer = () => { }; } });
const libre = p => p.evaluate(() => { const M = document.querySelector(".sem-ov").jeu.moteur(); if (M.__av) { M.avancer = M.__av; delete M.__av; } });
/** ⏩ pour les captures : la partie avancée d'un coup (chaque bulle levée 0,43 s après les rides) jusqu'à la bulle n, puis un moment de
    cette bulle : arrive (la boule monte), cercle (encore dans le cercle), pale, ride, tremble, boum (juste après l'éclatement), bonus (encaissée ✨) */
const avancerVers = (p, o) => p.evaluate(o => { const ov = document.querySelector(".sem-ov"), G = ov.jeu.etat(), E = G.E, M = ov.jeu.moteur(), av = M.__av || M.avancer;
  const ev0 = []; let garde = 0;
  while (!E.fini && garde++ < 400) { const B = E.b; if (B.fin) { av(E, B.tNext); continue; } if (B.n >= o.n && (o.f === undefined || B.f === o.f || garde > 300)) break;
    M.geste(E, [Math.max(E.t, B.T0 + 300), 1]); M.geste(E, [B.tp + M.duree(B, B.sR) + 430, 0]); av(E, E.b.tNext); }
  if (o.vies) E.vies = o.vies;
  const B = E.b, T = x => B.tp + M.duree(B, x);
  if (o.quand !== "arrive" && o.quand !== "palier") M.geste(E, [Math.max(E.t, B.tPret), 1]);
  let t = o.quand === "arrive" ? B.T0 + 350 : o.quand === "palier" ? B.T0 + 900 : o.quand === "cercle" ? T(B.C * .6) : o.quand === "pale" ? T(Math.floor((B.sP + B.sR) / 2)) : o.quand === "ride" ? T(B.sR) + 60 : o.quand === "tremble" ? T(B.sT) + 20 : o.quand === "boum" ? B.tp + B.hb + 180 : B.tp + 1;
  if (o.quand === "bonus") { M.geste(E, [T(B.sT) + 10, 0]); t = T(B.sT) + 160; }
  av(E, t); E.t = Math.max(E.t, t); G.t = E.t / 1000; G.V.vus = G.V.vus || {}; if (o.aideMyr === false) G.V.vus.myr = true;
  const l = E.ev || []; E.ev = l.filter(e => e.t >= t - 400 || (e.k === "bulle" && e.n === E.b.n)); return { n: E.b.n, f: E.b.f, s: M.taille(E.b, E.t), sR: E.b.sR, sT: E.b.sT, sp: E.b.sp, mys: E.b.mys, acc: E.b.acc }; }, o);
/** le contraste (WCAG) entre deux couleurs #rrggbb */
const contraste = (a, b) => { const L = h => { const c = [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }; const x = L(a), y = L(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };

(async () => {
  /* ================= 0 · copie exacte, calendrier, textes, couleurs ================= */
  const app = { j: lit("js/pj/bulle.js"), base: lit("js/23-pj.js"), sem: lit("js/17-semaine.js") }, srv = { j: litS("versus/PJ_Bulle.js"), sem: litS("versus/Semaine.js") };
  ok(bloc(app.j, "MOTEUR-BULLE") && bloc(app.j, "MOTEUR-BULLE") === bloc(srv.j, "MOTEUR-BULLE"), "🫧 le moteur de la bulle est une copie EXACTE dans le serveur (versus/PJ_Bulle.js)");
  ok(bloc(app.base, "PJ-COMMUN") === bloc(srv.sem, "PJ-COMMUN"), "la base commune reste une copie exacte (Semaine.js)");
  ok(!/Math\.(sin|cos|tan|atan2?|exp|pow|hypot|log|sqrt|cbrt|random)\b|\*\*|Date\.now|performance\.|\d\.\d/.test(sansCommentaires(bloc(app.j, "MOTEUR-BULLE"))), "moteur : que des entiers (aucun nombre à virgule), ni sin, cos, exp, pow, racine, hasard du système ni heure");
  const jeuxA = (app.sem.match(/const SEM_JEUX = ([^;]+);/) || [])[1].replace(/["'\s]/g, ""), jeuxS = (srv.sem.match(/const VS_SEM_JEUX = ([^;]+);/) || [])[1].replace(/["'\s]/g, "");
  ok(jeuxA === jeuxS && /202710:bulle[,}]/.test(jeuxA), "calendrier identique appli / serveur : octobre 2027 = 🫧 la bulle de Violette", { jeuxA, jeuxS });
  ok(/bulle: \{ nom: "La bulle de Violette", ico: "🫧", unite: "points", champs: 2/.test(app.base) && /VS_PJ\.bulle = \{ nom: 'La bulle de Violette', ico: '🫧', champs: 2/.test(srv.j), "catalogue (PJ_CAT) et serveur (VS_PJ.bulle) : 🫧 La bulle de Violette, 2 champs (instant, doigt posé 1 / levé 0)");
  ok(!/js\/pj\//.test(lit("index.html")), "le jeu n'est pas dans index.html : chargé à la demande seulement");
  ok(!/#(?:f00|ff0000|0f0|00ff00)\b/i.test(app.j) && !/pjVibrer/.test(app.j), "couleurs : jamais le rouge pur contre le vert pur ; aucune vibration (réussi / raté : forme et texte ✓ ✨ 💥 😝)");
  const regles = (app.j.match(/regles: \[([\s\S]*?)\],\n/) || [])[1] || "", avant = app.j.split("pjEnregistrer(\"bulle\"")[0];
  ok(/pâlit, se ride, puis tremble/.test(regles) && /pâlit, se ride, puis tremble/.test(avant) && /cercle pointillé/.test(regles) && /cercle pointillé/.test(avant) && /myrtille/.test(regles) && /Myrtille/.test(avant) && /Garde le doigt appuyé/.test(regles) && /Garde le doigt appuyé/.test(avant),
    "les mêmes mots dans les règles et les bulles d'aide (« Garde le doigt appuyé », « cercle pointillé », « pâlit, se ride, puis tremble », myrtille)");
  ok(/BULLE_PARFUMS[\s\S]*?ico: "🍓", nom: "FRAISE"[\s\S]*?ico: "🍋", nom: "CITRON"[\s\S]*?ico: "🫐", nom: "MYRTILLE"/.test(app.j) && /avTexte\(c, P\.ico \+ " " \+ P\.nom/.test(app.j), "parfums : jamais la couleur seule (le fruit et le mot sont écrits sur la machine)");
  { const c = [["#FFE27A", "#000000"], ["#BFE6FF", "#000000"], ["#FFB27A", "#000000"], ["#2A1238", "#FF6FAE"], ["#2A1238", "#FFD84A"], ["#2A1238", "#7C86FF"], ["#FF6FAE", "#2A1238"], ["#FFD84A", "#2A1238"], ["#7C86FF", "#2A1238"], ["#FFF3DA", "#2A1238"]].map(([a, b]) => contraste(a, b));
    ok(c.every(v => v >= 3), "contraste (la même toile en clair et en sombre) : mots sur leur bulle, « +N » sur la bulle, parfum dans la fenêtre de la machine : tous ≥ 3 (de " + Math.min(...c).toFixed(1) + " à " + Math.max(...c).toFixed(1) + ")", c.map(v => v.toFixed(1))); }

  const X = serveur(), sb = X.sb, GR = sb.pjGraine_("bulle", "202710-1", "", false);
  const b = await chromium.launch();

  if (!SEUL) {
  /* ================= 1 · le 3 octobre : annoncé (« 🔒 ouvre le 16 »), rien de chargé ================= */
  sb.quand("2027-10-03 10:00");
  { const { ctx, p, err, req } = await ouvrir(b, { X, session: { role: "perso", nom: "Clément" } });
    await podium(p);
    const c0 = await carte(p), pj0 = await p.evaluate(() => [...document.scripts].filter(s => /js\/pj\//.test(s.src)).length), l = c0 && c0.find(x => /bulle de Violette/.test(x.t));
    ok(l && /ouvre le vendredi 8 octobre/.test(l.t) && !l.jouer && !pj0, "le 3 octobre : 🫧 la bulle de Violette annoncée avec son nom et « 🔒 ouvre le vendredi 8 octobre », pas jouable, rien de chargé", c0);
    await capCarte(p, DOSSIER + "/0-carte-3-octobre.png");
    ok(!req.some(x => /bulle/.test(JSON.stringify(x))), "le 3 octobre : rien n'est demandé au serveur sur ce jeu");
    ok(!err.length, "3 octobre : 0 erreur JS", err); await ctx.close(); }

  sb.quand("2027-10-16 09:00");
  { const pk = X.botBulle(sb.VS_PJ.bulle.moteur(), GR, Object.assign({ seed: 4 }, X.BOT_BULLE.moyen));
    const d = sb.post("k", { action: "semaine", op: "debut", jeu: "bulle" }); sb.avance(Math.ceil(pk.fin / 1000) + 2);
    const r = sb.post("k", { action: "semaine", op: "partie", jeu: "bulle", jeton: d.jeton, score: pk.score, duree: Math.round(pk.fin / 10) / 100, trace: sb.pjCoder_(pk.g, 2) });
    ok(r.ok, "(préparation) Kévin : une partie honnête (" + pk.score + " points) au serveur", r); }
  sb.quand("2027-10-17 10:00");

  /* ================= 2 · le 9 octobre : la carte, l'intro, 390 px clair et sombre ; une partie entière jouée par le pilote ================= */
  let trace = null;
  for (const sombre of [false, true]) {
    const reponses = [], { ctx, p, err, req } = await ouvrir(b, { X, session: { role: "perso", nom: "Clément" }, reponses, sombre });
    await podium(p);
    const c = await carte(p);
    ok(c && c.length === 1 && /bulle de Violette/.test(c[0].t) && /du ven\. 8 oct\. au dim\. 31 oct\./.test(c[0].t) && c[0].jouer, "le 9 octobre (" + (sombre ? "sombre" : "clair") + ") : une seule ligne, 🫧 la bulle jouable du 16 à la fin du mois", c);
    ok(!(await debordement(p)).length, "carte 390 px " + (sombre ? "sombre" : "clair") + " : rien ne déborde", await debordement(p));
    await capCarte(p, DOSSIER + "/1-carte-9-octobre-" + (sombre ? "sombre" : "clair") + ".png");
    await p.click("[data-sem-jouer='202710-1']"); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
    const charges = await p.evaluate(() => [...document.scripts].filter(s => /js\/pj\//.test(s.src)).map(s => s.src.replace(/^.*\/js/, "js")));
    ok(charges.length === 1 && /^js\/pj\/bulle\.js\?v=/.test(charges[0]), "le jeu est chargé à la demande (js/pj/bulle.js), et lui seul", charges);
    await p.waitForFunction(() => { const z = document.querySelector(".sem-ov .avj-fant"); return z && !z.hidden; }, null, { timeout: 5000 }).catch(() => { });
    const intro = await p.evaluate(() => { const v = document.querySelector(".sem-ov .avj-voile"); return { h: document.querySelector(".sem-ov .sem-k").innerText, regles: [...v.querySelectorAll(".pj-regles li")].map(x => x.innerText), f: (v.querySelector(".avj-fant") || {}).innerText || "" }; });
    ok(/Petit jeu d'octobre/i.test(intro.h) && intro.regles.length === 4 && intro.regles.every(r => r.length <= 150 && !/\bvous\b/i.test(r)) && intro.regles.some(r => /−1 ❤️/.test(r)), "intro (" + (sombre ? "sombre" : "clair") + ") : « Petit jeu d'octobre », 4 règles courtes (≤ 150 caractères), en « tu », « −1 ❤️ » écrit", intro);
    if (!sombre) ok(/Kévin/.test(intro.f), "intro : le choix des fantômes (👑 Kévin…)", intro.f);
    ok(!(await debordement(p)).length, "intro à 390 px : rien ne déborde", await debordement(p));
    ok(await jouerVisible(p), "intro : « ▶ Jouer » visible sans faire défiler");
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/2-intro-" + (sombre ? "sombre" : "clair") + ".png" });
    if (sombre) { ok(!err.length, "intro (sombre) : 0 erreur JS", err); await ctx.close(); continue; }
    await p.click(".sem-ov [data-semj='go']");
    await p.waitForFunction(() => { const G = document.querySelector(".sem-ov").jeu.etat(); return G && G.enJeu; }, null, { timeout: 8000 });
    ok(req.some(c => c.op === "debut" && c.jeu === "bulle"), "« Jouer » demande d'abord un jeton de départ au serveur");
    const pil = piloter(p, { stop: 50, appui: 430, reac: 430, sig: 0, seed: 5 });
    await p.waitForFunction(() => { const E = document.querySelector(".sem-ov").jeu.etat().E, B = E.b; return E.n === 1 && B.tp < 0 && E.t > B.T0 + 300; }, null, { timeout: 15000 }).catch(() => { });
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/3-debut-aide.png" });
    await p.waitForFunction(() => { const ov = document.querySelector(".sem-ov"), E = ov.jeu.etat().E, B = E.b, M = ov.jeu.moteur(); return E.n >= 3 && !B.fin && B.tp >= 0 && M.taille(B, E.t) >= B.sR; }, null, { timeout: 30000 }).catch(() => { });
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/3-en-jeu-rides.png" });
    const pp = await pil;
    ok(pp.fin > 50000 && pp.vies === 0 && pp.E.bulles >= 15 && pp.E.eclats + pp.E.petites === 3, "partie finie après " + (pp.fin / 1000).toFixed(1) + " s (le pilote, 0,43 s après les rides, garde le doigt exprès dès 50 s) : " + pp.score + " points, " + pp.E.bulles + " bulles, ✨ " + pp.E.bonus + ", 💥 " + pp.E.eclats + ", " + pp.gestes + " gestes", pp);
    ok(!pp.viol.length, "rien ne se recouvre pendant la partie : la bulle jamais sur le score, les cœurs, l'ouvrier ni la bulle d'aide ; le mot du résultat jamais sur une bulle", pp.viol);
    await p.waitForFunction(() => /record|enregistré|reste/i.test((document.querySelector(".sem-ov .sem-envoi") || {}).innerText || ""), null, { timeout: 15000 }).catch(() => { });
    const env = reponses.filter(x => x.c.op === "partie").pop(); trace = env && env.c;
    ok(env && env.rep.ok && env.c.score === pp.score, "envoyée au serveur, REJOUÉE (mêmes gestes) et acceptée avec le même score (" + pp.score + ", " + (env ? env.c.trace.length : 0) + " caractères de gestes)", env && env.rep.message);
    const finTxt = await p.evaluate(() => document.querySelector(".sem-ov .avj-voile").innerText.replace(/\s+/g, " "));
    ok(/Plus de vies/.test(finTxt) && /bulles? encaissées?/.test(finTxt) && /juste avant l'éclatement/.test(finTxt) && /éclatée/.test(finTxt) && /Rejouer/.test(finTxt), "écran de fin : le score, le bilan (🫧 bulles encaissées · ✨ juste avant l'éclatement · 💥 éclatées), 🔁 Rejouer", finTxt);
    ok(!(await debordement(p)).length, "écran de fin à 390 px : rien ne déborde");
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/4-fin.png" });
    const d = sb.post("c", { action: "semaine", op: "debut", jeu: "bulle" }); sb.avance(Math.ceil(env.c.duree) + 2);
    const tr = sb.post("c", { action: "semaine", op: "partie", jeu: "bulle", jeton: d.jeton, score: env.c.score + 3, duree: env.c.duree, trace: env.c.trace });
    ok(!tr.ok && /rejouée|impossible/.test(tr.message), "la même partie avec 3 points de plus : refusée par le serveur", tr);
    const g0 = sb.pjLire_(env.c.trace, 2, 9000); let g = null;
    for (let k = 3; k < g0.length - 1 && !g; k++) if (g0[k][1] === 0) { const h = g0.map((x, i) => i === k ? [Math.min(x[0] + 70, g0[k + 1][0] - 1), 0] : x); if (sb.pjRejouer_(sb.VS_PJ.bulle.moteur, GR, h, 900000).score !== env.c.score) g = h; }
    const d2 = sb.post("c", { action: "semaine", op: "debut", jeu: "bulle" }); sb.avance(Math.ceil(env.c.duree) + 2);
    const tr2 = sb.post("c", { action: "semaine", op: "partie", jeu: "bulle", jeton: d2.jeton, score: env.c.score, duree: env.c.duree, trace: sb.pjCoder_(g || g0, 2) });
    ok(g && !tr2.ok, "la même partie avec un doigt levé 70 ms plus tard (même score annoncé) : refusée", tr2);
    ok(!err.length, "partie : 0 erreur JS", err); await ctx.close();
  }

  /* ================= 3 · animations réduites : l'accueil ne bouge pas ; le tremblement se montre sans mouvement ================= */
  sb.quand("2027-10-20 18:00");
  for (const sombre of [false, true]) {
    const { ctx, p, err } = await ouvrir(b, { X, session: { role: "admin" }, adminOn: true, admin: true, cle: "t", reduit: true, sombre });
    await p.evaluate(() => ouvrirSemaine("202710-1", { apercu: true })); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 }); await p.waitForTimeout(400);
    const img = () => p.evaluate(() => { const v = document.querySelector(".sem-ov .avj-voile"); v.hidden = true; const d = document.querySelector(".sem-ov canvas").toDataURL(); return d.length + ":" + d.slice(-400); });
    const a = await img(); await p.waitForTimeout(700); const b2 = await img();
    ok(await p.evaluate(() => reduit) && a === b2, "animations réduites (" + (sombre ? "sombre" : "clair") + ") : l'écran d'accueil ne bouge pas", { same: a === b2 });
    await p.evaluate(() => { document.querySelector(".sem-ov .avj-voile").hidden = false; }); await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(300);
    await avancerVers(p, { n: 4, quand: "tremble", f: 0 }); await figer(p); await p.waitForTimeout(120);
    const zone = () => p.evaluate(() => { const t = document.querySelector(".sem-ov canvas"), k = t.width / 320; return Array.from(t.getContext("2d").getImageData(0, 70 * k, t.width, 330 * k).data.filter((v, i) => i % 16 === 0)).join(); });   // sous la bulle des fantômes (elle suit l'horloge de la partie)
    const x = await zone(); await p.waitForTimeout(300); const y = await zone();
    ok(x === y, "animations réduites (" + (sombre ? "sombre" : "clair") + ") : la bulle qui tremble et l'ouvrier qui grimace restent fixes (les marques ≈ du tremblement se voient)");
    await p.locator(".sem-ov canvas").screenshot({ path: DOSSIER + "/5-reduit-tremble" + (sombre ? "-sombre" : "") + ".png" }); await libre(p);
    const srcs = app.j.split("pjEnregistrer(\"bulle\"")[0].split("\n").filter(l => /Math\.(sin|cos)\(h/.test(l));
    ok(srcs.length && srcs.every(l => /reduit/.test(l)), "chaque mouvement du décor (Math.sin(h…)) est coupé si animations réduites", srcs);
    ok(!err.length, "animations réduites : 0 erreur JS", err); await ctx.close(); }

  /* ================= 4 · Firefox : même moteur, même score que le serveur ================= */
  { let fb = null; try { fb = await firefox.launch(); } catch (e) { fb = null; }
    if (!fb) console.log("INFO Firefox n'est pas installé sur cette machine : vérification Firefox sautée (à refaire là où il l'est)");
    else { const ctx = await fb.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(), err = []; p.on("pageerror", e => err.push(e.message));
      await p.setContent("<!doctype html><meta charset=utf-8><body></body>");
      await p.addScriptTag({ content: bloc(app.base, "PJ-COMMUN") + "\n" + bloc(app.j, "MOTEUR-BULLE") + "\nwindow.R=pjRejouer_;window.L=pjLire_;window.GR=pjGraine_;window.MB=pjMoteurBulle_;" });
      const ff = await p.evaluate(tp => { const a = R(MB, GR("bulle", "202710-1", "", false), L(tp, 2, 9000), 900000); return [a.score, a.fin]; }, trace ? trace.trace : "");
      const s = sb.pjRejouer_(sb.VS_PJ.bulle.moteur, GR, sb.pjLire_(trace ? trace.trace : "", 2, 9000), 900000);
      ok(trace && ff[0] === s.score && ff[1] === s.fin, "Firefox et le serveur rejouent la partie du pilote : même score, même milliseconde", { ff, srv: [s.score, s.fin] });
      ok(!err.length, "Firefox : 0 erreur JS", err); await ctx.close(); await fb.close(); } }

  } // fin de SEUL
  /* ================= 5 · fluidité : la course du mois roule, processeur ralenti ×4, la bulle au plus chargé ================= */
  { sb.quand("2027-10-17 10:00");
    const { ctx, p, err } = await ouvrir(b, { X, session: { role: "admin" }, adminOn: true, admin: true, cle: "t", dsf: 1, tactile: false });
    await p.evaluate(() => { try { ETAT.podium = "gp"; garder(); } catch (e) { } montrerVue("trophees"); rendreTrophees(); }); await p.waitForTimeout(1500);
    await p.evaluate(() => lancerDemo()); await p.waitForSelector(".gc-att [data-gc-go]", { timeout: 15000 }).catch(() => { });
    await p.evaluate(() => { const m = document.querySelector(".gc-att [data-gc-mode='2d']"); if (m) m.click(); }); await p.waitForTimeout(300);
    await p.evaluate(() => { const g = document.querySelector(".gc-att [data-gc-go='ici']"); if (g) g.click(); }); await p.waitForFunction(() => GP_INST && GP_INST.api.enCours(), null, { timeout: 20000 }).catch(() => { });
    const roule = await p.evaluate(() => !!(GP_INST && GP_INST.api.enCours() && !enPauseGP()));
    const cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await p.evaluate(() => ouvrirSemaine("202710-1", { apercu: true })); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 15000 });
    const pause = await p.evaluate(() => ({ gp: enPauseGP(), cache: document.body.classList.contains("sem-ouvert") }));
    await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(300);
    await avancerVers(p, { n: 14, quand: "arrive" });
    await p.evaluate(() => { window.__IMG = []; let d = 0; const f = t => { if (d) __IMG.push(t - d); d = t; if (window.__IMG.length < 100000 && document.querySelector(".sem-ov")) requestAnimationFrame(f); }; requestAnimationFrame(f); });
    const pil = piloter(p, { stop: 30, appui: 300, reac: 300, sig: 60, seed: 2 });
    await p.waitForTimeout(9000);
    const m = await p.evaluate(() => { const v = __IMG.slice().sort((a, b) => a - b), G = document.querySelector(".sem-ov").jeu.etat(), c = document.createElement("canvas").getContext("2d"), d = document.querySelector(".sem-ov").jeu.def(); let t0 = performance.now(); for (let i = 0; i < 60; i++) d.dessin(G, c, .016);
      return { images: v.length, mediane: Math.round(v[v.length >> 1] * 10) / 10, p90: Math.round(v[Math.floor(v.length * .9)]), pire: Math.round(v[v.length - 1]), lentes: v.filter(x => x > 50).length, dessin: Math.round((performance.now() - t0) / 60 * 100) / 100 }; });
    ok(roule && pause.gp && pause.cache && m.mediane <= 34 && m.p90 <= 50, "processeur ×4, course du mois lancée, bulles rapides (éclats, envol, tremblement) : la course se met en pause, la page derrière est cachée ; " + m.mediane + " ms par image en médiane, 90 % sous " + m.p90 + " ms (pire " + m.pire + " ms, " + m.lentes + " image(s) sur " + m.images + " au-dessus de 50 ms) ; le dessin du jeu seul : " + m.dessin + " ms par image", { roule, pause, m });
    await p.evaluate(() => fermerSemaine()); await Promise.race([pil.catch(() => { }), p.waitForTimeout(3000)]); await p.waitForTimeout(400);
    const apres = await p.evaluate(() => ({ cache: document.body.classList.contains("sem-ouvert"), gp: enPauseGP() }));
    ok(!apres.cache && !apres.gp, "jeu fermé : la page revient et la course reprend", apres);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    ok(!err.length, "fluidité : 0 erreur JS", err); await ctx.close(); }

  if (!SEUL) {
  /* ================= 6 · l'aperçu admin (décembre 2026) : octobre jouable, rien n'est envoyé ; les moments forts en captures ================= */
  for (const sombre of [false, true]) { sb.quand("2026-12-10 12:00");
    const { ctx, p, err, req } = await ouvrir(b, { X, session: { role: "admin" }, adminOn: true, admin: true, cle: "t", sombre });
    await p.evaluate(() => { ouvrirReglages("regl-adm"); const d = document.getElementById("adm-apercus"); if (d) d.open = true;
      const t = document.querySelector("#adm-apercus [data-basem]"), g = t && t.closest("details.adm-groupe"); if (g) g.open = true; }); await p.waitForTimeout(300);   // v22.71 : la tuile est rangée dans le groupe « 🎮 Jeux 2027 » (replié en décembre 2026)
    await p.click("#adm-apercus [data-basem]"); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
    const mois = await p.evaluate(() => [...document.querySelectorAll(".sem-ov .sem-mois [data-sem-tab]")].map(x => x.innerText + "=" + x.dataset.semTab));
    ok(mois.includes("oct.=202710-1"), "l'aperçu montre les mois prêts, octobre compris", mois);
    await p.evaluate(() => document.querySelector('[data-sem-tab="202710-1"]').click()); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
    const a = await p.evaluate(() => { const ov = document.querySelector(".sem-ov"); return { h: ov.querySelector(".sem-k").textContent, jeu: ov.querySelector("h3").innerText, clas: ov.querySelector(".sem-clas").innerText }; });
    ok(/Petit jeu d'octobre · aperçu/i.test(a.h) && /bulle de Violette/i.test(a.jeu) && /Pilote C/.test(a.clas), "aperçu d'octobre (" + (sombre ? "sombre" : "clair") + ") : 🫧 la bulle, classement INVENTÉ", a);
    if (!sombre) { await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/6-apercu-admin.png" });
      await p.evaluate(() => ouvrirSemaine("202710-1", { apercu: true })); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
      await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(150);
      const r = await piloter(p, { stop: 6, appui: 400, reac: 450, sig: 0, seed: 1 });
      const fin = await p.evaluate(() => (document.querySelector(".sem-ov .sem-envoi") || {}).innerText || "");
      ok(r.fin > 0 && /Aperçu : rien n'est envoyé/.test(fin), "aperçu : jouable jusqu'au bout, « rien n'est envoyé ni gardé »", { r, fin }); }
    const S = sombre ? "-sombre" : "";
    const moments = [[{ n: 0, quand: "arrive" }, "7-arrive"], [{ n: 0, quand: "cercle" }, "7-dans-le-cercle"], [{ n: 0, quand: "pale" }, "7-elle-palit"], [{ n: 0, quand: "ride" }, "7-elle-se-ride"], [{ n: 0, quand: "tremble" }, "7-elle-tremble"],
      [{ n: 1, quand: "bonus" }, "7-bonus"], [{ n: 2, quand: "boum", vies: 2 }, "7-eclatee"], [{ n: 3, quand: "cercle", f: 2 }, "7-myrtille-aide"], [{ n: 3, quand: "ride", f: 2, aideMyr: false }, "7-myrtille-ride"],
      [{ n: 7, quand: "palier", aideMyr: false }, "8-palier-3-cercle-dore"], [{ n: 7, quand: "ride", aideMyr: false }, "8-cercle-dore-en-jeu"],
      [{ n: 11, quand: "palier", aideMyr: false }, "8-palier-4-bulle-parfaite"], [{ n: 11, quand: "pale", aideMyr: false }, "8-bulle-parfaite-attends"], [{ n: 11, quand: "tremble", aideMyr: false }, "8-bulle-parfaite-tremble"],
      [{ n: 19, quand: "palier", aideMyr: false }, "8-palier-6-mystere"], [{ n: 19, quand: "cercle", aideMyr: false }, "8-mystere-en-jeu"],
      [{ n: 23, quand: "palier", aideMyr: false }, "9-palier-7-bulle-eclair"], [{ n: 23, quand: "cercle", aideMyr: false }, "9-bulle-eclair-avant-cercle"], [{ n: 23, quand: "ride", aideMyr: false }, "9-bulle-eclair-lancee"], [{ n: 20, quand: "tremble", f: 0, aideMyr: false }, "7-bulle-21-tremble-discret"], [{ n: 30, quand: "ride", f: 0, aideMyr: false, vies: 1 }, "7-bulle-31-grosse"]];
    const vus = {};
    for (const [o, nom] of moments) {
      await p.evaluate(() => ouvrirSemaine("202710-1", { apercu: true })); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
      await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(200);
      vus[nom] = await Promise.race([avancerVers(p, o), new Promise((x, ko) => setTimeout(() => ko(new Error("moment « " + nom + " » : bloqué")), 20000))]); await figer(p); await p.waitForTimeout(o.quand === "bonus" ? 450 : 120);   // le mot du bonus arrive une fois la bulle envolée
      await p.locator(".sem-ov canvas").screenshot({ path: DOSSIER + "/" + nom + S + ".png" }); await libre(p);
    }
    ok(vus["7-elle-se-ride"].s >= vus["7-elle-se-ride"].sR && vus["7-elle-tremble"].s >= vus["7-elle-tremble"].sT && vus["7-myrtille-aide"].f === 2 && vus["7-bulle-31-grosse"].n >= 30 && vus["8-cercle-dore-en-jeu"].sp === 1 && vus["8-bulle-parfaite-tremble"].sp === 2 && vus["8-mystere-en-jeu"].mys && vus["9-bulle-eclair-lancee"].acc, "captures des moments forts : la bulle qui pâlit, se ride, tremble ; ✨ bonus ; 💥 éclatée ; 🫐 myrtille ; une bulle tardive", vus);
    if (process.env.APERCU && !sombre) { // 🖼️ l'image floutée de la carte (avant le 8) : une vraie bulle en train de gonfler, le milieu de la toile en webp
      await p.evaluate(() => ouvrirSemaine("202710-1", { apercu: true })); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 }); await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(200);
      await avancerVers(p, { n: 5, quand: "pale", f: 0, aideMyr: false }); await figer(p); await p.waitForTimeout(150);
      const url = await p.evaluate(() => { const t = document.querySelector(".sem-ov canvas"), c = document.createElement("canvas"); c.width = 320; c.height = 200; c.getContext("2d").drawImage(t, 0, t.height * .25, t.width, t.height * .5, 0, 0, 320, 200); return c.toDataURL("image/webp", .5); });
      const buf = Buffer.from(url.split(",")[1], "base64"); fs.writeFileSync(path.join(__dirname, "..", "img", "pj", "bulle.webp"), buf); console.log("🖼️  img/pj/bulle.webp · " + Math.round(buf.length / 1024) + " Ko"); await libre(p); }
    const loc = await p.evaluate(() => ({ r: localStorage.getItem("versus.semRecords"), f: localStorage.getItem("versus.semFantomes"), q: localStorage.getItem("versus.semFile") }));
    ok(!req.length && !loc.r && !loc.f && !loc.q, "aperçu admin (" + (sombre ? "sombre" : "clair") + ") : AUCUNE requête « semaine », rien gardé sur l'appareil", { req: req.length, loc });
    ok(!err.length, "aperçu admin (" + (sombre ? "sombre" : "clair") + ") : 0 erreur JS", err); await ctx.close(); }
  await b.close();
  ok(fs.existsSync(path.join(__dirname, "..", "img", "pj", "bulle.webp")), "l'image floutée de la carte existe (img/pj/bulle.webp ; APERCU=1 pour la refaire)");

  } // fin de SEUL
  /* ================= 7 · les robots : durées, humain parfait, le meilleur finit par perdre ================= */
  { const MB = () => sb.VS_PJ.bulle.moteur(), st = o => { const l = [], sc = []; for (let s = 1; s <= 60; s++) { const q = X.botBulle(MB(), GR, Object.assign({ seed: s }, o)); l.push(q.fini ? q.fin / 1000 : 1e9); sc.push(q.score); } l.sort((a, c) => a - c); sc.sort((a, c) => a - c); return { d: Math.round(l[30]), s: sc[30], dmax: Math.round(l[59]) }; };
    const d = { debutant: st(X.BOT_BULLE.debutant), moyen: st(X.BOT_BULLE.moyen), bon: st(X.BOT_BULLE.bon), prudent: st(X.BOT_BULLE.prudent) };
    ok(d.debutant.d >= 35 && d.debutant.d <= 50 && d.moyen.d >= 55 && d.moyen.d <= 75 && d.bon.d >= 90 && d.bon.d <= 150, "durées médianes sur 60 parties : débutant " + d.debutant.d + " s, moyen " + d.moyen.d + " s, bon " + d.bon.d + " s (visé 35-50, 55-75, 90-150)", d);
    ok(d.prudent.dmax < 300 && d.prudent.s * 2 <= d.bon.s && d.prudent.s < d.moyen.s, "le prudent (lève le doigt 0,12 s après la sortie du cercle) : " + d.prudent.s + " points en médiane, moins que le moyen (" + d.moyen.s + ") et moins de la moitié du bon (" + d.bon.s + ") ; il finit toujours par perdre (au plus " + d.prudent.dmax + " s)", d);
    let pp = 1e9; const fins = []; for (let k = 0; k < 30; k++) { const q = X.botBulle(MB(), k ? "pj·bulle·essai·" + k : GR, X.BOT_BULLE.parfait); pp = Math.min(pp, q.premPerte); fins.push(Math.round(q.fin / 1000)); }
    ok(pp > 45000 && fins.every(f => f > 0 && f < 200), "humain parfait (0,25 s pour voir + 0,18 s pour lever le doigt, 30 graines) : aucune vie perdue avant " + Math.round(pp / 1000) + " s ; il finit quand même par perdre (" + Math.min(...fins) + " à " + Math.max(...fins) + " s)", { pp, fins }); }

  console.log("\nCaptures : " + DOSSIER);
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI");
  process.exit(ko.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
