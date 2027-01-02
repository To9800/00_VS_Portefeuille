/* Test (05/12/2026) · ⛵ LE PETIT JEU DE SEPTEMBRE 2027 (univers « L'Odyssée ») : « Les courants d'Éole », sur la base commune (js/23-pj.js, js/pj/courants.js).
   Tourner des tuiles de mer d'un quart de tour pour relier le navire d'Ulysse (à gauche) au port d'Ithaque (à droite) avant la tempête.
   Fausses données uniquement : le serveur Google est intercepté et répond avec le VRAI code du serveur (app_scripts/versus), dans node.
   Serveur local ouvert : python3 -m http.server 8771 &  puis  node outils-tests/tpj-septembre.js   (PORT=…, SERVEUR=…, CAPTURES=…)
   Vérifie (oui/non) : copie exacte au serveur, entiers seulement ; calendrier ; rien avant le 8/9 ; le jeu joué en entier par un pilote, rejoué et
   accepté ; triches refusées ; le doigt = la tuile dessinée ; animations réduites ; Firefox ; fluidité (processeur ×4) ; aperçu admin ; durées
   des robots (ceux de outils/tester-pj-septembre.js, repris tels quels) ; 0 erreur JS.
   Captures (début, en plein jeu, fin ; clair + sombre) : /tmp/versus-captures/courants/ */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium, firefox } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const SRV = process.env.SERVEUR || process.env.APP_SCRIPTS || path.join(__dirname, "..", "..", "app_scripts");
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "courants");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const lit = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8"), litS = f => fs.readFileSync(path.join(SRV, f), "utf8");
const ko = [], ok = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); if (!c) ko.push(m); };
const bloc = (s, n) => { const a = s.indexOf("/* <<" + n), b = s.indexOf("/* " + n + ">> */"); return a < 0 || b < 0 ? null : s.slice(a, b); };
const S = n => !process.env.SECTIONS || process.env.SECTIONS.split(",").includes(String(n));   // SECTIONS=4,5 : seulement ces parties (mise au point)
const sansCommentaires = s => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'])\/\/.*$/gm, "$1");

/* ---------- le vrai serveur, dans node (faux Apps Script de outils/tester-semaine.js) ; les robots de outils/tester-pj-septembre.js ---------- */
const TS = litS("outils/tester-semaine.js"), TP = litS("outils/tester-pj-septembre.js");
const ROBOTS = TP.slice(TP.indexOf("/* <<ROBOTS-COURANTS"), TP.indexOf("/* ROBOTS-COURANTS>> */"));
function serveur() {
  const src = TS.slice(TS.indexOf("const CLES"), TS.indexOf("\nlet ko"));
  return new Function("vm", "fs", "path", "D", "require", src + "\nconst sb = monde();\n" + ROBOTS + "\nreturn { sb, botCourants, BOT_COURANTS };")(vm, fs, path, path.join(SRV, "versus"), require);
}

/* ---------- l'appli à 390 px, le serveur intercepté ---------- */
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
    if (c.action === "semaine") { req.push(c);
      X.sb.avance((Date.now() - reel) / 1000); reel = Date.now();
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

/** 🤖 le pilote automatique, DANS la page : il regarde l'écran (la grille), « voit » la solution après voir ms par tuile, puis touche les tuiles
    du chemin dans l'ordre (reac ms entre deux touchers), au centre de la tuile DESSINÉE ; après stop s, il ne touche plus rien (la tempête
    finit la partie). Il note : un toucher qui n'a pas tourné la tuile visée (le doigt ≠ le dessin), une bulle ou un mot posés sur la grille. */
const piloter = (p, o) => p.evaluate(o => new Promise(fin => {
  const ov = document.querySelector(".sem-ov"), h = ov.jeu, cv = ov.querySelector("canvas"), M = h.moteur(), viol = [];
  const ev = (type, x, y) => { const b = cv.getBoundingClientRect(); cv.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, clientX: b.left + x * b.width / 320, clientY: b.top + y * b.height / 400, pointerType: "touch", pointerId: 7, isPrimary: true })); };
  let G0 = null, gb = -1, pret = 0, prochain = 0;
  function image() {
    if (!ov.isConnected || !cv.isConnected) return fin({ arrete: true, score: -1, viol });
    let G = null; try { G = h.etat(); } catch (e) { G = null; }
    if (G0 && G !== G0) return fin({ arrete: true, score: -1, viol });
    if (!G || !G.E) return requestAnimationFrame(image); if (G.enJeu) G0 = G;
    if (G.fin) return fin({ score: G.E.score, fin: G.E.fin, gestes: G.gestes.length, vies: G.E.vies, viol: viol.slice(0, 5), E: { grilles: G.E.n, tours: G.E.tours, bonus: G.E.bonus, ratees: G.E.ratees } });
    if (G.enJeu) { const E = G.E, g = E.g, t = E.t;
      const L = courantsGeo(g); if (L.y0 + L.h + 6 > 352 || L.x0 - 34 < 0 || L.x0 + L.w + 34 > 320 || L.y0 - 6 < 86) viol.push({ geo: L });
      if (g.b !== gb && t >= g.Ta) { gb = g.b; let vues = 0; for (const x of g.f) if (x !== 1) vues++; pret = t + o.voir * vues; prochain = pret; }
      if (!E.finA && g.b === gb && t >= prochain && t < o.stop * 1000) {
        const k = g.chemin.find(q => M.tours(g.m[q], g.sol[q]) > 0);
        if (k !== undefined) { const av = g.m[k], y = Math.floor(k / g.C), x = k - y * g.C, n0 = E.tours;
          ev("pointerdown", L.x0 + x * L.s + L.s / 2, L.y0 + y * L.s + L.s / 2); ev("pointerup", L.x0 + x * L.s + L.s / 2, L.y0 + y * L.s + L.s / 2);
          if (E.tours !== n0 + 1 || (E.g === g && g.m[k] !== M.tourne(av) && g.f[k] !== 2)) viol.push({ doigt: k, av, ap: g.m[k] });
          prochain = t + o.reac; } } }
    requestAnimationFrame(image);
  }
  requestAnimationFrame(image);
}), o);
/** ⏩ pour les captures : la partie avancée d'un coup (grilles reliées par la solution) jusqu'à un moment fort */
const avancerVers = (p, o) => p.evaluate(o => { const G = document.querySelector(".sem-ov").jeu.etat(), E = G.E, M = G.M || document.querySelector(".sem-ov").jeu.moteur();
  let t = E.t;
  while (E.n < o.n && !E.finA) { const g = E.g; t = Math.max(t, g.Ta); for (const q of g.chemin) { let s = 0; while (E.g === g && M.tours(g.m[q], g.sol[q]) && s++ < 8) { M.geste(E, [t, q]); t += 120; } if (E.g !== g) break; } }
  if (o.vies) E.vies = o.vies;
  const g = E.g;
  if (o.quand === "debut") t = g.Ta + 200;
  else if (o.quand === "milieu") { t = Math.max(t, g.Ta) + 300; const l = g.chemin.filter(q => g.f[q] !== 2 && M.tours(g.m[q], g.sol[q])); for (let i = 0; i < Math.ceil(l.length / 2); i++) { const q = l[i]; while (M.tours(g.m[q], g.sol[q]) && E.g === g) { M.geste(E, [t, q]); t += 120; } } t += 400; }
  else if (o.quand === "traversee") { t = Math.max(t, g.Ta); for (const q of g.chemin) { while (E.g === g && M.tours(g.m[q], g.sol[q])) { M.geste(E, [t, q]); t += 120; } if (E.g !== g) break; } t += 700; }
  else if (o.quand === "tempete") { M.avancer(E, g.Tf); t = g.Tf + 250; }
  else if (o.quand === "presque") { t = g.Ta + Math.round((g.Tf - g.Ta) * .8); }
  M.avancer(E, t); E.t = Math.max(E.t, t); G.t = E.t / 1000; G.E.ev = G.E.ev.filter(e => e.k === "grille" || e.k === "relie" || e.k === "tempete"); return true; }, o);
const graine = "pj·courants·202709-1";
/** le contraste (WCAG) entre deux couleurs #rrggbb */
const contraste = (a, b) => { const L = h => { const c = [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }; const x = L(a), y = L(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };

(async () => {
  /* ================= 0 · copie exacte, calendrier, textes, couleurs ================= */
  const app = { c: lit("js/pj/courants.js"), base: lit("js/23-pj.js"), sem: lit("js/17-semaine.js") }, srv = { c: litS("versus/PJ_Courants.js"), sem: litS("versus/Semaine.js") };
  ok(bloc(app.c, "MOTEUR-COURANTS") && bloc(app.c, "MOTEUR-COURANTS") === bloc(srv.c, "MOTEUR-COURANTS"), "⛵ le moteur des courants est une copie EXACTE dans le serveur (versus/PJ_Courants.js)");
  ok(bloc(app.base, "PJ-COMMUN") === bloc(srv.sem, "PJ-COMMUN"), "la base commune reste une copie exacte (Semaine.js)");
  ok(!/Math\.(sin|cos|tan|atan2?|exp|pow|hypot|log|sqrt|cbrt|random)\b|\*\*|Date\.now|performance\.|\d\.\d/.test(sansCommentaires(bloc(app.c, "MOTEUR-COURANTS"))), "moteur : que des entiers (aucun nombre à virgule), ni sin, cos, exp, pow, racine, hasard du système ni heure");
  const jA = (app.sem.match(/const SEM_JEUX = ([^;]+);/) || [])[1].replace(/["'\s]/g, ""), jS = (srv.sem.match(/const VS_SEM_JEUX = ([^;]+);/) || [])[1].replace(/["'\s]/g, "");
  ok(jA === jS && /202709:courants[,}]/.test(jA), "calendrier identique appli / serveur : septembre 2027 = ⛵ les courants d'Éole", { jA, jS });
  ok(/pjEnregistrer\("courants"/.test(app.c) && /VS_PJ\.courants\s*=/.test(srv.c) && /courants: \{ nom: "Les courants d'Éole", ico: "⛵", unite: "points", champs: 2/.test(app.base), "le jeu s'enregistre (appli : pjEnregistrer, serveur : VS_PJ) ; catalogue (PJ_CAT) : ⛵ Les courants d'Éole, en points, 2 champs (instant, tuile)");
  ok(!/js\/pj\//.test(lit("index.html")), "le jeu n'est pas dans index.html : chargé à la demande seulement");
  ok(!/#(?:f00|ff0000|0f0|00ff00)\b/i.test(app.c) && !/vibrer|pjVibrer/.test(app.c), "couleurs : jamais le rouge pur contre le vert pur ; aucune vibration (relié / tempête : texte et icône ✓ ⛈️)");
  { const sinus = app.c.split("\n").filter(l => /Math\.(sin|cos)/.test(l));
    ok(sinus.length && sinus.every(l => (l.match(/Math\.(sin|cos)/g) || []).length === (l.match(/reduit \? [^:]+: [^;]*?Math\.(sin|cos)/g) || []).length) && /const a0 = reduit \? 0 :/.test(app.c), "animations réduites : chaque balancement (navire, spirale des tourbillons) est coupé", sinus.length); }
  { // contrastes (la même toile en clair et en sombre) : courant doré / pâle sur la tuile, tuile sur la mer, mots sur leur bulle
    const c = [["#FFC93C", "#1E6A9A"], ["#BFE3F5", "#1E6A9A"], ["#FFC93C", "#18557F"], ["#BFE3F5", "#18557F"], ["#9AA1A8", "#123E5E"], ["#FFE27A", "#1A1A1A"], ["#FFF3DA", "#1A1A1A"], ["#FFB27A", "#1A1A1A"], ["#8FD0FF", "#3B3358"], ["#FFB04A", "#3B3358"]].map(([a, b]) => contraste(a, b));
    ok(c.every(v => v >= 3), "contraste : courant doré et courant pâle sur leur tuile, écueil, mots sur leur bulle, barre de la tempête : tous ≥ 3 (de " + Math.min(...c).toFixed(1) + " à " + Math.max(...c).toFixed(1) + ")", c.map(v => v.toFixed(1)));
    ok(contraste("#FFC93C", "#BFE3F5") < 1.6 ? /dore \? "#FFF1C2"/.test(app.c) : true, "doré / pâle : la différence se voit aussi sans les couleurs (fil plus clair, port qui brille, anneau du tourbillon apaisé)"); }
  { const regle = (app.c.match(/regles: \[([\s\S]*?)\]/) || [])[1] || "", avant = app.c.split("pjEnregistrer")[0];
    ok(/quart de tour/.test(regle) && /quart de tour/.test(avant) && /courant doré/i.test(regle) && /courant doré/i.test(avant) && /tempête/.test(regle) && /tempête/.test(avant) && /écueils/.test(regle) && /écueils/i.test(avant) && /tourbillons/.test(regle) && /Tourbillon/.test(avant),
      "les mêmes mots dans les règles et les bulles (« quart de tour », « courant doré », « tempête », « écueils », « tourbillons »)"); }

  /* ================= le monde ================= */
  const X = serveur(), sb = X.sb, G1 = sb.pjGraine_("courants", "202709-1", "", false);
  const b = await chromium.launch();

  /* ================= 1 · rien avant le 8 : annoncé (surprise à false) ou surprise (à true), rien de chargé ================= */
  sb.quand("2027-09-03 10:00");
  if (S(1)) { const { ctx, p, err, req } = await ouvrir(b, { X, session: { role: "perso", nom: "Clément" } });
    await podium(p);
    const c0 = await carte(p), pj0 = await p.evaluate(() => [...document.scripts].filter(s => /js\/pj\//.test(s.src)).length);
    ok(c0 && c0.length === 2 && /courants d'Éole/i.test(c0[1].t) && /ouvre le mercredi 8 septembre/.test(c0[1].t) && c0.every(l => !l.jouer) && !pj0,
      "le 3 septembre (surprise à false) : le petit jeu d'août (fini) puis ⛵ celui de septembre annoncé avec son nom et « 🔒 ouvre le … », pas jouable, rien de chargé", c0);
    await p.locator(".sem-bloc").screenshot({ path: DOSSIER + "/0-carte-3-septembre-annonce.png" });
    const flou = await p.evaluate(() => { const i = document.querySelector(".sem-bloc .sem-flou img"); return i ? i.getAttribute("src") : null; });
    ok(flou === "img/pj/courants.webp" && fs.existsSync(path.join(__dirname, "..", "img/pj/courants.webp")), "avant le 8 : son image floutée (img/pj/courants.webp) existe et s'affiche", flou);
    sb.surprise(true); await p.evaluate(async () => { SEM_SURPRISE = true; await chargerSemaine(0); majVuesSemaine(); }); await p.waitForTimeout(300);
    const c = await carte(p), r = await p.evaluate(() => ({ ov: !!ouvrirSemaine("202709-1"), pj: [...document.scripts].filter(s => /js\/pj\//.test(s.src)).length, txt: document.body.innerText }));
    ok(c && /Petit jeu surprise/.test(c[c.length - 1].t) && !/courants|Éole|⛵/i.test(c.map(l => l.t).join(" ")) && !r.ov && !r.pj && !/courants d'Éole/i.test(r.txt), "le 3 septembre (surprise à true) : une surprise 🎁 (ni nom ni icône), ne s'ouvre pas, rien de chargé", { c, ov: r.ov, pj: r.pj });
    ok(!req.some(x => /courants/.test(JSON.stringify(x))), "le 3 septembre : rien n'est demandé au serveur sur ce jeu");
    sb.surprise(false); ok(!err.length, "3 septembre : 0 erreur JS", err); await ctx.close(); }
  sb.quand("2027-09-16 09:00");
  { const pk = X.botCourants(sb.VS_PJ.courants.moteur(), G1, Object.assign({ seed: 4 }, X.BOT_COURANTS.bon));
    const d = sb.post("k", { action: "semaine", op: "debut", jeu: "courants" }); sb.avance(Math.ceil(pk.fin / 1000) + 2);
    const r = sb.post("k", { action: "semaine", op: "partie", jeu: "courants", jeton: d.jeton, score: pk.score, duree: Math.round(pk.fin / 10) / 100, trace: sb.pjCoder_(pk.g, 2) });
    ok(r.ok, "(préparation) Kévin : une partie honnête (" + pk.score + " points) au serveur", r); }
  sb.quand("2027-09-17 10:00");

  /* ================= 1 bis · le 9 septembre : la carte, 390 px clair et sombre ================= */
  if (S(1)) for (const sombre of [false, true]) {
    const { ctx, p, err } = await ouvrir(b, { X, session: { role: "perso", nom: "Clément" }, sombre });
    await podium(p);
    const c = await carte(p);
    ok(c && c.length === 1 && /courants d'Éole/i.test(c[0].t) && /du mer\. 8 sept\. au jeu\. 30 sept\./.test(c[0].t) && c[0].jouer, "le 9 septembre (" + (sombre ? "sombre" : "clair") + ") : une seule ligne, ⛵ les courants d'Éole jouables (du 16 à la fin du mois)", c);
    ok(!(await debordement(p)).length, "carte 390 px " + (sombre ? "sombre" : "clair") + " : rien ne déborde", await debordement(p));
    await p.locator(".sem-bloc").screenshot({ path: DOSSIER + "/1-carte-9-septembre-" + (sombre ? "sombre" : "clair") + ".png" });
    ok(!err.length, "carte (" + (sombre ? "sombre" : "clair") + ") : 0 erreur JS", err); await ctx.close(); }

  /* ================= 2 · joué en entier par le pilote, rejoué par le serveur ================= */
  let trace = null;
  if (S(2)) for (const sombre of [false, true]) {
    const reponses = [], { ctx, p, err, req } = await ouvrir(b, { X, session: { role: "perso", nom: "Clément" }, reponses, sombre });
    await podium(p);
    await p.click("[data-sem-jouer='202709-1']"); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
    const charges = await p.evaluate(() => [...document.scripts].filter(s => /js\/pj\//.test(s.src)).map(s => s.src.replace(/^.*\/js/, "js")));
    ok(charges.length === 1 && /^js\/pj\/courants\.js\?v=/.test(charges[0]), "le jeu est chargé à la demande (js/pj/courants.js), et lui seul", charges);
    await p.waitForFunction(() => { const z = document.querySelector(".sem-ov .avj-fant"); return z && !z.hidden && /Aucun/.test(z.innerText); }, null, { timeout: 5000 }).catch(() => { });
    const intro = await p.evaluate(() => { const v = document.querySelector(".sem-ov .avj-voile"); return { h: document.querySelector(".sem-ov .sem-k").innerText, regles: [...v.querySelectorAll(".pj-regles li")].map(x => x.innerText), f: v.querySelector(".avj-fant").innerText.replace(/\s+/g, " ") }; });
    ok(/Petit jeu de septembre/i.test(intro.h) && intro.regles.length === 4 && intro.regles.every(r => r.length <= 150 && !/\bvous\b/i.test(r)) && intro.regles.some(r => /−1 ❤️/.test(r)), "intro (" + (sombre ? "sombre" : "clair") + ") : « Petit jeu de septembre », 4 règles courtes (≤ 150 caractères), en « tu », « −1 ❤️ » écrit", intro);
    if (!sombre) ok(/Kévin/.test(intro.f) && /Aucun/.test(intro.f), "intro : le choix des fantômes (👑 Kévin · Aucun…)", intro.f);
    ok(!(await debordement(p)).length, "intro à 390 px : rien ne déborde", await debordement(p));
    ok(await jouerVisible(p), "intro : « ▶ Jouer » visible sans faire défiler");
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/2-intro-" + (sombre ? "sombre" : "clair") + ".png" });
    await p.click(".sem-ov [data-semj='go']");
    await p.waitForFunction(() => { const G = document.querySelector(".sem-ov").jeu.etat(); return G && G.enJeu; }, null, { timeout: 8000 });
    ok(req.some(c => c.op === "debut" && c.jeu === "courants"), "« Jouer » demande d'abord un jeton de départ au serveur");
    const pil = piloter(p, { voir: sombre ? 600 : 450, reac: sombre ? 330 : 260, stop: sombre ? 30 : 50 });
    await p.waitForTimeout(900); await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/3-debut-" + (sombre ? "sombre" : "clair") + ".png" });
    await p.waitForFunction(() => { const E = document.querySelector(".sem-ov").jeu.etat().E; return E.n >= 2 && E.t > E.g.Ta + 1500; }, null, { timeout: 40000 }).catch(() => { });
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/4-en-jeu-" + (sombre ? "sombre" : "clair") + ".png" });
    const pp = await pil;
    ok(pp.vies === 0 && pp.E.grilles >= (sombre ? 2 : 3) && pp.fin > (sombre ? 30000 : 50000), "partie finie après " + (pp.fin / 1000).toFixed(1) + " s (le pilote ne touche plus rien après " + (sombre ? 30 : 50) + " s) : " + pp.score + " points, " + pp.E.grilles + " grilles reliées, " + pp.E.tours + " quarts de tour, " + pp.gestes + " touchers", pp);
    ok(!pp.viol.length, "le doigt tourne toujours la tuile dessinée dessous ; la grille, le navire et Ithaque tiennent dans la toile, sous la barre de la tempête et au-dessus des bulles", pp.viol);
    await p.waitForFunction(() => /record|enregistré|reste/i.test((document.querySelector(".sem-ov .sem-envoi") || {}).innerText || ""), null, { timeout: 15000 }).catch(() => { });
    const env = reponses.filter(x => x.c.op === "partie").pop(); if (!sombre) trace = env && env.c;
    ok(env && env.rep.ok && env.c.score === pp.score, "envoyée au serveur, REJOUÉE (mêmes touchers) et acceptée avec le même score (" + pp.score + ", " + (env ? env.c.trace.length : 0) + " caractères de gestes)", env && env.rep.message);
    const finTxt = await p.evaluate(() => document.querySelector(".sem-ov .avj-voile").innerText.replace(/\s+/g, " "));
    ok(/Plus de vies/.test(finTxt) && /grilles? reliées?/.test(finTxt) && /bonus/.test(finTxt) && /🔄 \d+ tours?/.test(finTxt) && /Rejouer/.test(finTxt), "écran de fin : le score, le bilan (⛵ grilles reliées · ⏱️ bonus · 🔄 tours), 🔁 Rejouer", finTxt);
    ok(!(await debordement(p)).length, "écran de fin à 390 px : rien ne déborde");
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/5-fin-" + (sombre ? "sombre" : "clair") + ".png" });
    if (!sombre) {
      const d = sb.post("c", { action: "semaine", op: "debut", jeu: "courants" }); sb.avance(Math.ceil(env.c.duree) + 2);
      const tr = sb.post("c", { action: "semaine", op: "partie", jeu: "courants", jeton: d.jeton, score: env.c.score + 3, duree: env.c.duree, trace: env.c.trace });
      ok(!tr.ok && /rejouée|impossible/.test(tr.message), "la même partie avec 3 points de plus : refusée par le serveur", tr);
      const g = sb.pjLire_(env.c.trace, 2, 9000).map((x, k) => k === 1 ? [x[0], (x[1] + 1) % 9] : x);
      const d2 = sb.post("c", { action: "semaine", op: "debut", jeu: "courants" }); sb.avance(Math.ceil(env.c.duree) + 2);
      const tr2 = sb.post("c", { action: "semaine", op: "partie", jeu: "courants", jeton: d2.jeton, score: env.c.score, duree: env.c.duree, trace: sb.pjCoder_(g, 2) });
      ok(!tr2.ok, "la même partie avec une autre tuile touchée (même score annoncé) : refusée", tr2); }
    ok(!err.length, "partie (" + (sombre ? "sombre" : "clair") + ") : 0 erreur JS", err); await ctx.close();
  }

  /* ================= 2 bis · animations réduites : rien ne tourne ni ne balance, sans désavantage ================= */
  if (S(2)) { sb.quand("2027-09-20 18:00");
    for (const sombre of [false, true]) {
      const { ctx, p, err } = await ouvrir(b, { X, session: { role: "admin" }, adminOn: true, admin: true, cle: "t", reduit: true, sombre });
      await p.evaluate(() => ouvrirSemaine("202709-1", { apercu: true })); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 }); await p.waitForTimeout(400);
      const img = () => p.evaluate(() => { const v = document.querySelector(".sem-ov .avj-voile"); v.hidden = true; const d = document.querySelector(".sem-ov canvas").toDataURL(); return d.length + ":" + d.slice(-400); });
      const a = await img(); await p.waitForTimeout(700); const b2 = await img();
      ok((await p.evaluate(() => reduit)) && a === b2, "animations réduites (" + (sombre ? "sombre" : "clair") + ") : l'écran d'accueil ne bouge pas");
      await p.evaluate(() => { document.querySelector(".sem-ov .avj-voile").hidden = false; }); await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(300);
      await avancerVers(p, { n: 5, quand: "debut" });
      const fixe = await p.evaluate(() => { const G = document.querySelector(".sem-ov").jeu.etat(), o = document.createElement("canvas"); o.width = 320; o.height = 400; const c = o.getContext("2d"), r = [], m0 = G.V.msg; G.V.msg = null; G.V.dernier = 0;
        for (const hh of [1, 1.37, 2.9]) { const h0 = G.horloge; G.horloge = hh; c.clearRect(0, 0, 320, 400); courantsDessin(G, c, 0); G.horloge = h0; r.push(Array.from(c.getImageData(0, 90, 320, 260).data).join()); } G.V.msg = m0; return { same: r[0] === r[1] && r[1] === r[2], tourb: G.E.g.f.some(x => x === 2) }; });
      ok(fixe.same && fixe.tourb, "animations réduites (" + (sombre ? "sombre" : "clair") + ") : la grille avec un 🌀 tourbillon, le navire et Ithaque restent fixes (même image à des instants différents)", fixe);
      await p.locator(".sem-ov canvas").screenshot({ path: DOSSIER + "/6-reduit-tourbillon" + (sombre ? "-sombre" : "") + ".png" });
      ok(!err.length, "animations réduites : 0 erreur JS", err); await ctx.close(); } }

  /* ================= 3 · Firefox : même moteur, même score que le serveur ================= */
  if (S(3)) { let fb = null; try { fb = await firefox.launch(); } catch (e) { fb = null; }
    if (!fb) console.log("INFO Firefox n'est pas installé sur cette machine : vérification Firefox sautée (à refaire là où il l'est)");
    else { const ctx = await fb.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(), err = []; p.on("pageerror", e => err.push(e.message));
      await p.setContent("<!doctype html><meta charset=utf-8><body></body>");
      await p.addScriptTag({ content: bloc(app.base, "PJ-COMMUN") + "\n" + bloc(app.c, "MOTEUR-COURANTS") + "\nwindow.R=pjRejouer_;window.L=pjLire_;window.MC=pjMoteurCourants_;" });
      const ff = await p.evaluate(([tc, gr]) => { const a = R(MC, gr, L(tc, 2, 9000), 900000); return [a.score, a.fin]; }, [trace ? trace.trace : "", G1]);
      const sC = sb.pjRejouer_(sb.VS_PJ.courants.moteur, G1, sb.pjLire_(trace ? trace.trace : "", 2, 9000), 900000);
      ok(trace && ff[0] === sC.score && ff[1] === sC.fin, "Firefox et le serveur rejouent la partie du pilote : même score, même milliseconde", { ff, srv: [sC.score, sC.fin] });
      ok(!err.length, "Firefox : 0 erreur JS", err); await ctx.close(); await fb.close(); } }

  /* ================= 4 · fluidité : la course du mois roule, processeur ralenti ×4 ================= */
  if (S(4)) { sb.quand("2027-09-17 10:00");
    const { ctx, p, err } = await ouvrir(b, { X, session: { role: "admin" }, adminOn: true, admin: true, cle: "t", dsf: 1, tactile: false });
    await p.evaluate(() => { try { ETAT.podium = "gp"; garder(); } catch (e) { } montrerVue("trophees"); rendreTrophees(); }); await p.waitForTimeout(1500);
    await p.evaluate(() => lancerDemo()); await p.waitForSelector(".gc-att [data-gc-go]", { timeout: 15000 }).catch(() => { });
    await p.evaluate(() => { const m = document.querySelector(".gc-att [data-gc-mode='2d']"); if (m) m.click(); }); await p.waitForTimeout(300);
    await p.evaluate(() => { const g = document.querySelector(".gc-att [data-gc-go='ici']"); if (g) g.click(); }); await p.waitForFunction(() => GP_INST && GP_INST.api.enCours(), null, { timeout: 20000 }).catch(() => { });
    ok(await p.evaluate(() => !!(GP_INST && GP_INST.api.enCours() && !enPauseGP())), "(préparation) la course du mois roule sur le Podium");
    const cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await p.evaluate(() => ouvrirSemaine("202709-1", { apercu: true })); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 15000 });
    const pause = await p.evaluate(() => ({ gp: enPauseGP(), cache: document.body.classList.contains("sem-ouvert") }));
    await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(300);
    await avancerVers(p, { n: 8, quand: "debut" });   // le plus chargé : 5 × 5, écueils, 2 tourbillons qui tournent
    await p.evaluate(() => { window.__IMG = []; let d = 0; const f = t => { if (d) __IMG.push(t - d); d = t; if (window.__IMG.length < 100000 && document.querySelector(".sem-ov")) requestAnimationFrame(f); }; requestAnimationFrame(f); });
    const pil = piloter(p, { voir: 300, reac: 220, stop: 30 });
    await p.waitForTimeout(9000);
    const m = await p.evaluate(() => { const v = __IMG.slice().sort((a, b) => a - b); return { images: v.length, mediane: Math.round(v[v.length >> 1] * 10) / 10, p90: Math.round(v[Math.floor(v.length * .9)]), pire: Math.round(v[v.length - 1]) }; });
    ok(pause.gp && pause.cache && m.mediane <= 34 && m.p90 <= 50, "processeur ×4, course du mois lancée, partie avancée au plus chargé (5 × 5, écueils, tourbillons) : la course se met en pause, la page derrière est cachée ; " + m.mediane + " ms par image en médiane (90 % sous " + m.p90 + " ms, pire " + m.pire + " ms)", { pause, m });
    await p.evaluate(() => fermerSemaine()); await Promise.race([pil.catch(() => { }), p.waitForTimeout(3000)]); await p.waitForTimeout(400);
    const apres = await p.evaluate(() => ({ cache: document.body.classList.contains("sem-ouvert"), gp: enPauseGP() }));
    ok(!apres.cache && !apres.gp, "fermé : la page revient et la course reprend", apres);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    ok(!err.length, "fluidité : 0 erreur JS", err); await ctx.close(); }

  /* ================= 5 · l'aperçu admin (décembre 2026) : septembre jouable, rien n'est envoyé ; les moments forts en captures ================= */
  if (S(5)) for (const sombre of [false, true]) { sb.quand("2026-12-10 12:00");
    const { ctx, p, err, req } = await ouvrir(b, { X, session: { role: "admin" }, adminOn: true, admin: true, cle: "t", sombre });
    await p.evaluate(() => { ouvrirReglages("regl-adm"); const d = document.getElementById("adm-apercus"); if (d) d.open = true;
      const t = document.querySelector("#adm-apercus [data-basem]"), g = t && t.closest("details.adm-groupe"); if (g) g.open = true; }); await p.waitForTimeout(300);   // v22.71 : la tuile est rangée dans le groupe « 🎮 Jeux 2027 » (replié en décembre 2026)
    await p.click("#adm-apercus [data-basem]"); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
    const mois = await p.evaluate(() => [...document.querySelectorAll(".sem-ov .sem-mois [data-sem-tab]")].map(x => x.innerText + "=" + x.dataset.semTab));
    ok(mois.some(x => /=202709-1$/.test(x)), "l'aperçu montre les mois prêts, septembre compris", mois);
    await p.evaluate(() => document.querySelector('[data-sem-tab="202709-1"]').click()); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
    const a = await p.evaluate(() => { const ov = document.querySelector(".sem-ov"); return { h: ov.querySelector(".sem-k").textContent, jeu: ov.querySelector("h3").innerText, clas: ov.querySelector(".sem-clas").innerText }; });
    ok(/Petit jeu de septembre · aperçu/i.test(a.h) && /courants d'Éole/i.test(a.jeu) && /Pilote A/.test(a.clas), "aperçu de septembre (" + (sombre ? "sombre" : "clair") + ") : ⛵ les courants d'Éole, classement INVENTÉ", a);
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/7-apercu-admin" + (sombre ? "-sombre" : "") + ".png" });
    if (!sombre) { await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(150);
      const r = await piloter(p, { voir: 300, reac: 250, stop: 6 });
      const fin = await p.evaluate(() => (document.querySelector(".sem-ov .sem-envoi") || {}).innerText || "");
      ok(r.fin > 0 && /Aperçu : rien n'est envoyé/.test(fin), "aperçu : jouable jusqu'au bout, « rien n'est envoyé ni gardé »", { r, fin }); }
    const S = sombre ? "-sombre" : "";
    const moments = [[{ n: 0, quand: "debut" }, "8-grille1"], [{ n: 0, quand: "milieu" }, "8-grille1-milieu"], [{ n: 0, quand: "traversee" }, "8-traversee"], [{ n: 2, quand: "debut" }, "8-ecueils"],
      [{ n: 4, quand: "debut" }, "8-tourbillon"], [{ n: 7, quand: "milieu" }, "8-grille8-milieu"], [{ n: 6, quand: "presque" }, "8-tempete-proche"], [{ n: 3, quand: "tempete" }, "8-tempete"], [{ n: 5, quand: "debut", vies: 1 }, "8-dernier-coeur"]];
    for (const [o, nom] of moments) {
      await p.evaluate(() => ouvrirSemaine("202709-1", { apercu: true })); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
      await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(200);
      await Promise.race([avancerVers(p, o), new Promise((x, k) => setTimeout(() => k(new Error("moment « " + nom + " » : bloqué")), 20000))]);
      if (o.vies) await p.evaluate(() => { const G = document.querySelector(".sem-ov").jeu.etat(); G.V.dernier = G.horloge; });
      await p.waitForTimeout(o.quand === "traversee" ? 30 : 120);
      await p.locator(".sem-ov canvas").screenshot({ path: DOSSIER + "/" + nom + S + ".png" });
    }
    const loc = await p.evaluate(() => ({ r: localStorage.getItem("versus.semRecords"), f: localStorage.getItem("versus.semFantomes"), q: localStorage.getItem("versus.semFile") }));
    ok(!req.length && !loc.r && !loc.f && !loc.q, "aperçu admin (" + (sombre ? "sombre" : "clair") + ") : AUCUNE requête « semaine », rien gardé sur l'appareil", { req: req.length, loc });
    ok(!err.length, "aperçu admin (" + (sombre ? "sombre" : "clair") + ") : 0 erreur JS", err); await ctx.close(); }
  await b.close();

  /* ================= 6 · la difficulté et les robots (ceux de outils/tester-pj-septembre.js) ================= */
  if (S(6)) { const M = sb.VS_PJ.courants.moteur(), med = l => l.slice().sort((a, b) => a - b)[10];
    const st = o => { const d = [], n = []; for (let s = 1; s <= 20; s++) { const q = X.botCourants(M, G1 + (s > 1 ? "·" + s : ""), Object.assign({ seed: s }, o)); d.push(q.fin / 1000); n.push(q.E.n); } return { d: Math.round(med(d)), n: med(n) }; };
    const d = { deb: st(X.BOT_COURANTS.debutant), moy: st(X.BOT_COURANTS.moyen), bon: st(X.BOT_COURANTS.bon) };
    ok(d.deb.d >= 35 && d.deb.d <= 50 && d.moy.d >= 55 && d.moy.d <= 75 && d.bon.d >= 90 && d.bon.d <= 150, "durées (médiane sur 20 parties) : débutant " + d.deb.d + " s (" + d.deb.n + " grille), moyen " + d.moy.d + " s (" + d.moy.n + "), bon " + d.bon.d + " s (" + d.bon.n + ") ; visé 35-50 / 55-75 / 90-150", d);
    let pertes = 0; const fins = []; for (let s = 1; s <= 20; s++) { const q = X.botCourants(M, G1 + "·p" + s, Object.assign({ seed: s }, X.BOT_COURANTS.parfait)); pertes += q.pertes.filter(x => x.Tf <= M.CALME).length; fins.push(Math.round(q.fin / 1000)); }
    fins.sort((a, b) => a - b);
    ok(!pertes, "humain parfait (0,25 s pour voir chaque tuile, un quart de tour par 0,18 s) : aucune vie perdue avant 3 min, sur 20 parties (jamais de grille impossible ni de temps trop court)", pertes);
    ok(fins[0] >= 230 && fins[19] <= 300, "puis la tempête accélère : même le parfait sombre entre " + fins[0] + " et " + fins[19] + " s (visé 4-5 min)", fins);
    const q = X.botCourants(M, G1, Object.assign({ seed: 1 }, X.BOT_COURANTS.debutant));
    ok(q.premPerte > 10000, "un débutant a le temps de comprendre : sa 1re vie perdue arrive après " + Math.round(q.premPerte / 1000) + " s (1re grille 3 × 3 : 2 tuiles à tourner une fois)", q.premPerte); }

  console.log("\nCaptures : " + DOSSIER);
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI");
  process.exit(ko.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
