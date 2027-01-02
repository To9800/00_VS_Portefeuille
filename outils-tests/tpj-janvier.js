/* Test (04/12/2026, V139 ; un seul petit jeu par mois le 05/12/2026) · 🎲 LE PETIT JEU DE JANVIER 2027 et la BASE COMMUNE des petits jeux (js/23-pj.js, js/pj/<id>.js).
   🥁 Les marteleurs (petit jeu de janvier, du 16 à la fin du mois ; Théo, 05/12/2026) · 🗡️ L'embuscade Fremen : EN RÉSERVE (hors calendrier),
   son code reste testé en entier en la plaçant pour le test en mai 2027 (appli et serveur), comme outils/tester-semaine.js.
   Fausses données uniquement : le serveur Google est intercepté et répond avec le VRAI code du serveur (app_scripts/versus, chargé dans node
   avec un faux Apps Script, comme outils/tester-semaine.js) : c'est la preuve que l'appli et le serveur sont d'accord, partie par partie.
   Serveur local ouvert : python3 -m http.server 8771 &  puis  node outils-tests/tpj-janvier.js
   (PORT=… autre port ; SERVEUR=… le dossier app_scripts, par défaut ../app_scripts ; CAPTURES=… le dossier des captures)
   Vérifie (oui/non) :
   0. le moteur de chaque jeu et la base commune sont des COPIES EXACTES dans le serveur ; ni sin, cos, exp, pow… (même calcul partout) ;
      le calendrier (SEM_JEUX, SEM_JOURS) identique dans l'appli et le serveur ; les jeux chargés à la demande (pas au démarrage).
   1. la carte « 🎲 Le petit jeu du mois » : le 5 janvier « ouvre le 16 », le 20 jouable (8 au 31), 5 · 3 · 2 · 1 points ; 390 px clair et sombre.
   2. chaque jeu joué EN ENTIER par un pilote automatique (il touche l'écran comme un joueur), envoyé au serveur, REJOUÉ par le serveur et
      accepté avec le même score ; le fantôme du 1er (sa courbe de score) ; captures de l'intro et de deux moments de jeu.
   3. un score trafiqué dans l'appli : refusé par le serveur ; une partie rejouée dans Firefox donne le même score dans le serveur.
   4. l'aperçu admin : jouable, rien n'est envoyé ; un onglet par mois prêt (janvier → novembre).
   5. la montée de la difficulté (tempo, fenêtre, cadence) et les durées de robots moyens et bons.
   0 erreur JS partout. */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium, firefox } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const SRV = process.env.SERVEUR || path.join(__dirname, "..", "..", "app_scripts");
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "pj-janvier");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const lit = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8"), litS = f => fs.readFileSync(path.join(SRV, f), "utf8");
const ko = [], ok = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); if (!c) ko.push(m); };
const bloc = (s, n) => { const a = s.indexOf("/* <<" + n), b = s.indexOf("/* " + n + ">> */"); return a < 0 || b < 0 ? null : s.slice(a, b); };
const sansCommentaires = s => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'])\/\/.*$/gm, "$1");

/* ---------- le vrai serveur, dans node (faux Apps Script, extrait de outils/tester-semaine.js) ---------- */
const TS = litS("outils/tester-semaine.js");
function serveur() {
  const src = TS.slice(TS.indexOf("const CLES"), TS.indexOf("\nlet ko"));
  const robots = TS.slice(TS.indexOf("function hasard("), TS.indexOf("const BOT ="));
  const D = path.join(SRV, "versus");
  const f = new Function("vm", "fs", "path", "D", "require", src + "\nconst sb = monde();\n" + robots + "\nreturn { sb, botMarteleurs, botEmbuscade };");
  return f(vm, fs, path, D, require);
}
/** un jeu de la réserve placé dans un mois pour le test (le faux serveur ; l'appli : ouvrir(…, { reserve })) */
const reserveS = (X, mois, jeu) => vm.runInContext("VS_SEM_JEUX[" + mois + "] = " + JSON.stringify(jeu) + ";", X.sb);

/* ---------- l'appli à 390 px, le serveur intercepté ---------- */
const paris = t => Date.parse(t.replace(" ", "T") + ":00+01:00");
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 125, genere: "2027-01-09T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202611, 1000, 0.01), ligne(202612, 1010, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202611, 0.01], [202612, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
async function ouvrir(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: o.dsf || 2, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [], req = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  // l'heure du téléphone n'est PAS truquée : l'appli prend celle du serveur (« maintenant », SEM_DECAL) ; une horloge figée figerait aussi les images (requestAnimationFrame)
  const X = o.X; let reel = Date.now(); if (o.reserve) reserveS(X, ...o.reserve);
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "semaine") { req.push(c); if (o.trafic) o.trafic(c);
      X.sb.avance((Date.now() - reel) / 1000); reel = Date.now();   // l'horloge du faux serveur suit le temps réel écoulé (la durée réelle d'une partie est vérifiée)
      const rep = X.sb.doPost({ postData: { contents: JSON.stringify(c) } }); if (o.reponses) o.reponses.push({ c, rep });
      return r.fulfill({ contentType: "application/json", body: JSON.stringify(rep) }); }
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : c.action === "mj" ? { ok: true, ouvert: false } : c.action === "avent" ? { ok: true, ouvert: false, repart: 1 } : donnees(o.session)) }); });
  await p.addInitScript(([adminOn, cle]) => { for (const k of ["cle:" + cle, "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    for (let m = 202701; m <= 202712; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); } localStorage.setItem("versus.gpVu.2027", "202712"); localStorage.setItem("versus.baVu.2027", "999999"); localStorage.setItem("versus.baVu.2026", "999999");   // jamais la bande-annonce par-dessus
    if (adminOn) sessionStorage.setItem("versus.adminOn", "1"); }, [!!o.adminOn, o.cle || "c"]);
  await require("./avant-ouverture.js")(p); await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 });
  await p.waitForTimeout(1200);
  await p.evaluate(() => document.querySelectorAll(".tuto, .revel, .regles, .bulle-portrait, .ba, .nvs").forEach(x => x.remove()));
  if (o.reserve) await p.evaluate(([m, j]) => { SEM_JEUX[m] = j; }, o.reserve);   // un jeu de la réserve placé pour le test (aussi au faux serveur)
  if (!o.admin) { await p.evaluate(async ms => { SEM_DECAL = ms - Date.now(); await chargerSemaine(0); }, X.sb.vsSemMs_()); await p.waitForTimeout(300); }   // l'écart d'horloge déjà connu, puis l'heure confirmée par le serveur
  return { ctx, p, err, req };
}
/** « ▶ Jouer » visible dans la toile, sans faire défiler */
const jouerVisible = p => p.evaluate(() => { const v = document.querySelector(".sem-ov .avj-voile"), b = v && v.querySelector("[data-semj='go']"); if (!b) return false; const rv = v.getBoundingClientRect(), rb = b.getBoundingClientRect(); return rb.top >= rv.top && rb.bottom <= rv.bottom && v.scrollTop === 0; });
const podium = async p => { await p.evaluate(() => { document.querySelectorAll(".revel, .regles, .tuto, .bulle-portrait, .ba, .nvs").forEach(x => x.remove()); try { ETAT.podium = "gp"; GP_ETAPE = null; garder(); } catch (e) { } montrerVue("trophees"); rendreTrophees(); }); await p.waitForTimeout(900); };
const debordement = p => p.evaluate(() => { const l = []; if (document.documentElement.scrollWidth > innerWidth + 1) l.push("page " + document.documentElement.scrollWidth);
  document.querySelectorAll(".sem-bloc *, .sem-ov *").forEach(e => { const r = e.getBoundingClientRect(); if (r.width && (r.right > innerWidth + 1 || r.left < -1)) l.push(e.className || e.tagName); }); return l.slice(0, 6); });

/** 🤖 le pilote automatique, DANS la page : il regarde l'écran (l'état du jeu) et touche la toile comme un joueur (pointerdown) ;
    il joue jusqu'à `stop` secondes, puis laisse filer (la partie finit toute seule) ; captures demandées à certains instants */
const piloter = (p, o) => p.evaluate(o => new Promise(fin => {
  const ov = document.querySelector(".sem-ov"), h = ov.jeu, cv = ov.querySelector("canvas"), M = h.moteur(); let dernier = null, vu = {}, k = 0; const marques = [];
  const hsh = n => { let a = (n * 2654435761) >>> 0; a ^= a >>> 13; return ((a * 1274126177) >>> 0) / 4294967296 - .5; };   // le « bruit » du joueur, fixe par marteleur
  const tape = (x, y) => { const r = cv.getBoundingClientRect(); cv.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true, clientX: r.left + x * r.width / 320, clientY: r.top + y * r.height / 400, pointerType: "touch", isPrimary: true })); };
  function image() {
    const G = h.etat(); if (!G) return requestAnimationFrame(image);
    if (G.fin) return fin({ score: G.E.score, fin: G.E.fin, gestes: G.gestes.length, marques, vies: G.E.vies });
    if (G.enJeu) { const E = G.E, cur = G.t * 1000 + (G.ts ? performance.now() - G.ts : 0);
      o.marques.forEach(s => { if (!marques.includes(s) && E.t >= s * 1000) marques.push(s); });
      if (cur < o.stop * 1000) {
        if (o.jeu === "marteleurs") { let i = E.i; while (i < E.notes.length && E.notes[i].r) i++; const n = E.notes[i];
          if (n && n !== dernier && cur >= n.t + 35 + hsh(i) * o.bruit) { dernier = n; tape(160, 250); } }
        else if (E.t - E.dernierTir >= M.RECHARGE + 20) { for (const b of E.ornis) { if (b.mort >= 0 || vu[b.id] || E.w - b.t0 < 300) continue;
          const q = M.pos(b, E.w + M.VOL + 25 + hsh(++k) * o.bruit); if (!q || q.u < .1 || q.u > .9 || q.y > M.PLAFOND_Y || q.x < 5 || q.x > 315) continue;
          vu[b.id] = 1; tape(q.x - M.vent(E, E.w) * M.VOL / 1000, q.y); break; } } } }
    requestAnimationFrame(image);
  }
  requestAnimationFrame(image);
}), o);

(async () => {
  /* ================= 0 · copies exactes, calendrier, chargement à la demande ================= */
  const app = { m: lit("js/pj/marteleurs.js"), e: lit("js/pj/embuscade.js"), c: lit("js/23-pj.js"), s: lit("js/17-semaine.js") }, srv = { m: litS("versus/PJ_Marteleurs.js"), e: litS("versus/PJ_Embuscade.js"), s: litS("versus/Semaine.js") };
  ok(bloc(app.m, "MOTEUR-MARTELEURS") && bloc(app.m, "MOTEUR-MARTELEURS") === bloc(srv.m, "MOTEUR-MARTELEURS"), "🥁 le moteur des marteleurs est une copie EXACTE dans le serveur (versus/PJ_Marteleurs.js)");
  ok(bloc(app.e, "MOTEUR-EMBUSCADE") && bloc(app.e, "MOTEUR-EMBUSCADE") === bloc(srv.e, "MOTEUR-EMBUSCADE"), "🗡️ le moteur de l'embuscade est une copie EXACTE dans le serveur (versus/PJ_Embuscade.js)");
  ok(bloc(app.c, "PJ-COMMUN") && bloc(app.c, "PJ-COMMUN") === bloc(srv.s, "PJ-COMMUN"), "la base commune (hasard, gestes, partie rejouée, courbe du fantôme) est une copie EXACTE dans le serveur (Semaine.js)");
  const moteurs = sansCommentaires([bloc(app.m, "MOTEUR-MARTELEURS"), bloc(app.e, "MOTEUR-EMBUSCADE"), bloc(app.c, "PJ-COMMUN")].join("\n"));
  ok(!/Math\.(sin|cos|tan|atan2?|exp|pow|hypot|log|sqrt|cbrt|random)\b|\*\*|Date\.now|performance\./.test(moteurs), "moteurs : ni sin, cos, exp, pow, racine, hasard du système ni heure (le même calcul sur tous les téléphones et au serveur)");
  const jeuxA = (app.s.match(/const SEM_JEUX = ([^;]+);/) || [])[1], jeuxS = (srv.s.match(/const VS_SEM_JEUX = ([^;]+);/) || [])[1];
  const joursA = (app.s.match(/const SEM_JOURS = ([^;]+);/) || [])[1], joursS = (srv.s.match(/const VS_SEM_JOURS = ([^;]+);/) || [])[1];
  const jA = (jeuxA || "").replace(/["'\s]/g, "");
  ok(jeuxA && jeuxS && jA === jeuxS.replace(/["'\s]/g, "") && joursA.replace(/\s/g, "") === joursS.replace(/\s/g, "") && /202701:marteleurs[,}]/.test(jA) && !/embuscade/.test(jA) && joursA.replace(/\s/g, "") === "[16,31]",
    "calendrier identique appli / serveur : janvier 2027 = marteleurs (un seul petit jeu), l'embuscade en réserve (hors calendrier) ; jours " + joursA, { jeuxA, jeuxS, joursA, joursS });
  ok(/pjEnregistrer\("embuscade"/.test(app.e) && /embuscade:\s*\{/.test(app.c) && /EN RÉSERVE/.test(app.e.split("\n")[0]) && /EN RÉSERVE/.test(srv.e.split("\n").slice(0, 4).join(" ")), "🗡️ l'embuscade est gardée en réserve (code appli et serveur intacts, marqués « EN RÉSERVE »)");
  const idx = lit("index.html"), sw = lit("sw.js");
  ok(/js\/23-pj\.js/.test(idx) && !/21-petits-jeux/.test(idx) && !/js\/pj\//.test(idx) && /23-pj/.test(sw), "index.html charge la base (js/23-pj.js), pas les 33 anciens petits jeux ; chaque jeu (js/pj/<id>.js) n'est chargé qu'à la demande");
  ok(["marteleurs", "embuscade"].every(id => new RegExp('pjEnregistrer\\("' + id + '"').test(lit("js/pj/" + id + ".js"))) && /VS_PJ\.marteleurs\s*=/.test(srv.m) && /VS_PJ\.embuscade\s*=/.test(srv.e), "chaque jeu s'enregistre (appli : pjEnregistrer, serveur : VS_PJ)");
  ok(!/#(?:f00|ff0000|0f0|00ff00)\b/i.test(app.m + app.e), "couleurs : jamais le rouge pur contre le vert pur (daltoniens) ; juste / raté se distinguent aussi par la forme (★ ✓ ✗)");
  ok(/tambour|battement/i.test(app.m) && !/SONS\.(vibrer|jouer)\(/.test(bloc(app.m, "MOTEUR-MARTELEURS")), "marteleurs : le moteur ne dépend jamais du son (le battement se voit : tambour qui pulse, lignes de mesure)");

  /* ================= le monde : Kévin a déjà joué aux marteleurs (partie honnête d'un robot, au serveur) ================= */
  const X = serveur(), sb = X.sb;
  sb.quand("2027-01-15 23:58");
  { const d = sb.post("k", { action: "semaine", op: "debut", jeu: "marteleurs" });
    ok(!d.ok, "le 7 janvier à 23 h 58, le serveur refuse un jeton de départ des marteleurs (ouverts le 8)", d); }
  sb.quand("2027-01-16 09:00");
  { const pk = X.botMarteleurs(sb.pjGraine_("marteleurs", "202701-1", "", false), { sig: 30, pente: .2, seed: 4, stop: 30000 });
    const d = sb.post("k", { action: "semaine", op: "debut", jeu: "marteleurs" }); sb.avance(Math.ceil(pk.fin / 1000) + 2);
    const r = sb.post("k", { action: "semaine", op: "partie", jeu: "marteleurs", jeton: d.jeton, score: pk.score, duree: Math.round(pk.fin / 10) / 100, trace: sb.pjCoder_(pk.g, 1) });
    ok(r.ok, "(préparation) Kévin : une partie honnête des marteleurs (" + pk.score + " points) au serveur", r); }
  sb.quand("2027-01-20 10:00");

  const b = await chromium.launch();
  /* ================= 1 · la carte du Podium, 390 px clair et sombre : le 5 (ouvre le 16) et le 20 (jouable) ================= */
  for (const [jour, sombre] of [["2027-01-05 10:00", false], ["2027-01-20 10:00", false], ["2027-01-20 10:00", true]]) {
    sb.quand(jour); const le20 = /-20 /.test(jour), nomC = (le20 ? "le 20" : "le 5") + " janvier (" + (sombre ? "sombre" : "clair") + ")";
    const { ctx, p, err } = await ouvrir(b, { quand: jour, X, session: { role: "perso", nom: "Clément" }, sombre });
    await podium(p);
    const c = await p.evaluate(() => { const el = document.querySelector(".sem-bloc"); return el ? { h: el.querySelector(".sem-bh").innerText.replace(/\s+/g, " "), l: [...el.querySelectorAll(".sem-l li")].map(li => ({ t: li.innerText.replace(/\s+/g, " "), jouer: !!li.querySelector("[data-sem-jouer]") })) } : null; });
    ok(c && /petit jeu du mois/i.test(c.h) && /rejouable à l'infini/.test(c.h) && /🎮 5·3·2·1/.test(c.h) && c.l.length === 1 && /marteleurs/i.test(c.l[0].t) && /du ven\. 8 janv\. au dim\. 31 janv\./.test(c.l[0].t) &&
      (le20 ? c.l[0].jouer && !/ouvre le/.test(c.l[0].t) : !c.l[0].jouer && /ouvre le 16/.test(c.l[0].t)) && !/embuscade|n°2/i.test(c.l[0].t),
      nomC + " : la carte montre le SEUL petit jeu du mois, 🥁 les marteleurs (du 16 au 31), " + (le20 ? "jouable" : "« ouvre le 16 »"), c);
    ok(!c || !/petits jeux|n°1|n°2|2 meilleurs|semaine/i.test(c.h + c.l.map(x => x.t).join(" ")), "la carte ne parle plus de « petits jeux » au pluriel, de « n°1 / n°2 », de « 2 meilleurs » ni de « semaine »", c);
    ok(!(await debordement(p)).length, nomC + ", 390 px : rien ne déborde", await debordement(p));
    await p.locator(".sem-bloc").screenshot({ path: DOSSIER + "/carte-podium-" + (le20 ? "20" : "5") + "-" + (sombre ? "sombre" : "clair") + ".png" });
    const bar = await p.evaluate(() => { try { const t = typeof htmlJxsBareme === "function" ? htmlJxsBareme() : document.body.innerText; return t; } catch (e) { return ""; } });
    ok(!/2 meilleurs/.test(bar), "nulle part le barème « 2 meilleurs sur 3 »");
    ok(!err.length, "carte, " + nomC + " : 0 erreur JS", err); await ctx.close();
  }
  sb.quand("2027-01-20 10:00");

  /* ================= 2 · 🥁 les marteleurs, joués en entier par le pilote automatique, rejoués par le serveur ================= */
  let partieM = null;
  { const reponses = [], { ctx, p, err, req } = await ouvrir(b, { quand: "2027-01-20 10:00", X, session: { role: "perso", nom: "Clément" }, reponses });
    await podium(p);
    const avant = await p.evaluate(() => [...document.scripts].some(s => /js\/pj\//.test(s.src)));
    await p.click("[data-sem-jouer='202701-1']"); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
    const apres = await p.evaluate(() => [...document.scripts].filter(s => /js\/pj\//.test(s.src)).map(s => s.src.replace(/^.*\/js/, "js")));
    ok(apres.some(s => /^js\/pj\/marteleurs\.js\?v=/.test(s)), "le jeu est chargé à la demande (js/pj/marteleurs.js?v=…), avec le numéro de version", { avant, apres });
    const intro = await p.evaluate(() => { const v = document.querySelector(".sem-ov .avj-voile"); return { h: document.querySelector(".sem-ov .sem-k").innerText, regles: [...v.querySelectorAll(".pj-regles li")].map(x => x.innerText), fant: !v.querySelector(".avj-fant").hidden, f: v.querySelector(".avj-fant").innerText.replace(/\s+/g, " "), btn: v.querySelector("[data-semj='go']").innerText }; });
    ok(/Petit jeu de janvier/i.test(intro.h) && !/n°/.test(intro.h) && intro.regles.length >= 3 && intro.regles.length <= 5 && intro.regles.every(r => r.length <= 150) && /Jouer/.test(intro.btn), "intro : « Petit jeu de janvier », " + intro.regles.length + " règles courtes, bouton ▶ Jouer", intro);
    ok(intro.fant && /Kévin/.test(intro.f) && /Aucun/.test(intro.f), "intro : le choix des fantômes (👑 Kévin le 1er · Aucun…)", intro.f);
    ok(!(await debordement(p)).length, "intro à 390 px : rien ne déborde", await debordement(p));
    ok(await jouerVisible(p), "intro : « ▶ Jouer » visible sans faire défiler");
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/marteleurs-1-intro.png" });
    await p.click(".sem-ov [data-semj='go']");
    await p.waitForFunction(() => { const G = document.querySelector(".sem-ov").jeu.etat(); return G && G.enJeu; }, null, { timeout: 8000 });
    ok(req.some(c => c.op === "debut" && c.jeu === "marteleurs"), "« Jouer » demande d'abord un jeton de départ au serveur");
    // deux moments de jeu : capturés pendant que le pilote joue
    const pil = piloter(p, { jeu: "marteleurs", stop: 34, bruit: 70, marques: [] });
    await p.waitForFunction(() => document.querySelector(".sem-ov").jeu.etat().E.t > 9000, null, { timeout: 30000 }); await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/marteleurs-2-jeu-9s.png" });
    const m1 = await p.evaluate(() => { const E = document.querySelector(".sem-ov").jeu.etat().E; return { score: E.score, vies: E.vies, justes: E.justes }; });
    await p.waitForFunction(() => document.querySelector(".sem-ov").jeu.etat().E.t > 24000, null, { timeout: 30000 }); await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/marteleurs-3-jeu-24s.png" });
    partieM = await pil;
    ok(m1.justes >= 6 && m1.score > 0, "le pilote tape en rythme : à 9 s, " + m1.justes + " coups justes, " + m1.score + " points", m1);
    ok(partieM.fin > 30000 && partieM.fin < 60000 && partieM.vies === 0, "partie finie : plus de vies après " + (partieM.fin / 1000).toFixed(1) + " s (le pilote s'arrête à 34 s), " + partieM.score + " points, " + partieM.gestes + " coups", partieM);
    await p.waitForFunction(() => /record|enregistré|reste/i.test((document.querySelector(".sem-ov .sem-envoi") || {}).innerText || ""), null, { timeout: 15000 }).catch(() => { });
    const env = reponses.filter(x => x.c.op === "partie").pop();
    ok(env && env.rep.ok && env.c.score === partieM.score && env.rep.semaines[0].classement.some(x => x.nom === "Clément" && x.score === partieM.score), "envoyée au serveur, REJOUÉE par le serveur (même moteur) et acceptée avec le même score (" + partieM.score + ")", env && { c: { score: env.c.score, duree: env.c.duree, n: (env.c.trace || "").length }, rep: env.rep.message || env.rep });
    const finTxt = await p.evaluate(() => document.querySelector(".sem-ov .avj-voile").innerText.replace(/\s+/g, " "));
    ok(/Plus de vies/.test(finTxt) && /parfait/.test(finTxt) && /Rejouer/.test(finTxt) && /✅/.test(finTxt), "écran de fin : le score, le bilan (parfaits, série), le mot du serveur, 🔁 Rejouer", finTxt);
    ok(!(await debordement(p)).length, "écran de fin à 390 px : rien ne déborde");
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/marteleurs-4-fin.png" });
    // un 2e essai : mon fantôme (mon record rejoué depuis mes gestes gardés) et celui du 1er
    const fant = await p.evaluate(() => pjFantomesPartie("marteleurs", "202701-1").map(f => ({ moi: !!f.moi, nom: f.nom || "", n: f.tr.length, der: f.tr[f.tr.length - 1] })));
    ok(fant.some(f => f.moi && f.der === partieM.score) && fant.some(f => f.nom === "Kévin" && f.n > 10), "fantômes : le mien (rejoué depuis mes gestes, finit à " + partieM.score + ") et 👑 Kévin (sa courbe envoyée par le serveur)", fant);
    // l'appli refuse elle-même d'envoyer un score hors limites ; le serveur refuse un score trafiqué
    const d = sb.post("c", { action: "semaine", op: "debut", jeu: "marteleurs" }); sb.avance(60);
    const tr = sb.post("c", { action: "semaine", op: "partie", jeu: "marteleurs", jeton: d.jeton, score: env.c.score + 3, duree: env.c.duree, trace: env.c.trace });
    ok(!tr.ok && /rejouée/.test(tr.message), "la même partie avec 3 points de plus : refusée par le serveur", tr);
    ok(!err.length, "marteleurs : 0 erreur JS", err); await ctx.close();
  }

  /* ================= 2 bis · 🗡️ l'embuscade (EN RÉSERVE : placée pour le test en mai 2027, appli et serveur), jouée en entier ================= */
  reserveS(X, 202705, "embuscade");
  sb.quand("2027-05-16 09:00");
  { const pk = X.botEmbuscade(sb.pjGraine_("embuscade", "202705-1", "", false), { tau: 60, seed: 4, stop: 30000 });
    const d = sb.post("k", { action: "semaine", op: "debut", jeu: "embuscade" }); sb.avance(Math.ceil(pk.fin / 1000) + 2);
    const r = sb.post("k", { action: "semaine", op: "partie", jeu: "embuscade", jeton: d.jeton, score: pk.score, duree: Math.round(pk.fin / 10) / 100, trace: sb.pjCoder_(pk.g, 3) });
    ok(r.ok, "(préparation) Kévin : une partie honnête de l'embuscade (" + pk.score + " points)", r); }
  sb.quand("2027-05-20 18:00");
  let gestesE = null;
  { const reponses = [], { ctx, p, err } = await ouvrir(b, { quand: "2027-05-20 18:00", X, session: { role: "perso", nom: "Clément" }, reponses, sombre: true, reserve: [202705, "embuscade"] });
    await podium(p);
    const c = await p.evaluate(() => [...document.querySelectorAll(".sem-l li")].map(li => li.innerText.replace(/\s+/g, " ")));
    const jj = await p.evaluate(() => [...document.querySelectorAll(".sem-l li")].map(li => !!li.querySelector("[data-sem-jouer]")));
    ok(c.length === 1 && /embuscade/i.test(c[0]) && jj[0], "le 20 mai (embuscade placée pour le test) : la carte montre une seule ligne, jouable", { c, jj });
    await p.click("[data-sem-jouer='202705-1']"); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
    const intro = await p.evaluate(() => ({ h: document.querySelector(".sem-ov .sem-k").innerText, regles: [...document.querySelectorAll(".sem-ov .pj-regles li")].map(x => x.innerText) }));
    ok(/Petit jeu de mai/i.test(intro.h) && intro.regles.length >= 3 && intro.regles.length <= 5 && intro.regles.every(r => r.length <= 150), "intro de l'embuscade : « Petit jeu de mai », " + intro.regles.length + " règles courtes", intro);
    ok(!(await debordement(p)).length, "intro (sombre) à 390 px : rien ne déborde");
    ok(await jouerVisible(p), "intro (embuscade) : « ▶ Jouer » visible sans faire défiler");
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/embuscade-1-intro.png" });
    await p.click(".sem-ov [data-semj='go']");
    await p.waitForFunction(() => { const G = document.querySelector(".sem-ov").jeu.etat(); return G && G.enJeu; }, null, { timeout: 8000 });
    const pil = piloter(p, { jeu: "embuscade", stop: 40, bruit: 120, marques: [] });
    await p.waitForFunction(() => { const E = document.querySelector(".sem-ov").jeu.etat().E; return E.t > 7000 && E.couteaux.length > 0; }, null, { timeout: 30000 }); await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/embuscade-2-jeu-tir.png" });
    await p.waitForFunction(() => { const E = document.querySelector(".sem-ov").jeu.etat().E; return E.t > 26000 && E.lent > E.t; }, null, { timeout: 40000 }).catch(() => { });
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/embuscade-3-jeu-ralenti.png" });
    const pe = await pil;
    const E = await p.evaluate(() => { const E = document.querySelector(".sem-ov").jeu.etat().E; return { abattus: E.abattus, coeurs: E.coeurs }; });
    ok(pe.fin > 40000 && pe.fin < 90000 && pe.vies === 0 && E.abattus >= 15 && E.coeurs >= 1, "partie finie après " + (pe.fin / 1000).toFixed(1) + " s (le pilote s'arrête à 40 s) : " + E.abattus + " abattus dont " + E.coeurs + " en plein cœur, " + pe.score + " points", { pe, E });
    await p.waitForFunction(() => /record|enregistré|reste/i.test((document.querySelector(".sem-ov .sem-envoi") || {}).innerText || ""), null, { timeout: 15000 }).catch(() => { });
    const env = reponses.filter(x => x.c.op === "partie").pop(); gestesE = env && env.c;
    ok(env && env.rep.ok && env.c.score === pe.score, "embuscade : rejouée par le serveur et acceptée avec le même score (" + pe.score + ", " + (env ? env.c.trace.length / 6 : 0) + " tirs)", env && env.rep.message);
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/embuscade-4-fin.png" });
    ok(!err.length, "embuscade : 0 erreur JS", err); await ctx.close();
  }

  /* ================= 3 · Firefox (le téléphone de Théo) : même moteur, même score que le serveur ================= */
  { let fb = null; try { fb = await firefox.launch(); } catch (e) { fb = null; }
    if (!fb) console.log("INFO Firefox n'est pas installé sur cette machine : vérification Firefox sautée (à refaire là où il l'est)");
    else { const ctx = await fb.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(), err = []; p.on("pageerror", e => err.push(e.message));
      await p.route("https://script.google.com/**", r => r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: false, erreur: "reseau" }) }));
      await p.setContent("<!doctype html><meta charset=utf-8><body></body>");
      for (const f of ["js/23-pj.js"]) await p.addScriptTag({ content: "var reduit=false,AV_MUET=false;function esc(s){return s}function avRond(){}function avTexte(){}function avCoeur(){}function avBorne(v,a,b){return Math.max(a,Math.min(b,v))}var SONS={actif:()=>false};" + bloc(lit(f), "PJ-COMMUN") + "\nwindow.pjAlea_=pjAlea_;window.pjGraine_=pjGraine_;window.pjCoder_=pjCoder_;window.pjLire_=pjLire_;window.pjRejouer_=pjRejouer_;" });
      await p.addScriptTag({ content: bloc(app.m, "MOTEUR-MARTELEURS") + "\n" + bloc(app.e, "MOTEUR-EMBUSCADE") + "\nwindow.MM=pjMoteurMarteleurs_;window.ME=pjMoteurEmbuscade_;" });
      const ff = await p.evaluate(([tm, te]) => { const a = pjRejouer_(MM, pjGraine_("marteleurs", "202701-1", "", false), pjLire_(tm, 1, 9000), 900000), e = pjRejouer_(ME, pjGraine_("embuscade", "202705-1", "", false), pjLire_(te, 3, 9000), 900000); return { m: [a.score, a.fin], e: [e.score, e.fin] }; }, ["", gestesE ? gestesE.trace : ""]);
      const mS = sb.pjRejouer_(sb.VS_PJ.marteleurs.moteur, sb.pjGraine_("marteleurs", "202701-1", "", false), [], 900000), eS = gestesE ? sb.pjRejouer_(sb.VS_PJ.embuscade.moteur, sb.pjGraine_("embuscade", "202705-1", "", false), sb.pjLire_(gestesE.trace, 3, 9000), 900000) : null;
      ok(ff.m[0] === mS.score && ff.m[1] === mS.fin && eS && ff.e[0] === eS.score && ff.e[1] === eS.fin, "Firefox et le serveur rejouent la même partie de l'embuscade (celle du pilote) et une partie sans toucher des marteleurs : même score, même milliseconde (embuscade : " + ff.e.join(" pts, fin ") + " ms)", { ff, serveur: { m: [mS.score, mS.fin], e: eS && [eS.score, eS.fin] } });
      // une partie de robot jouée DANS Firefox, rejouée par le serveur
      const rob = await p.evaluate(() => { const M = MM(), E = M.nouvelle(pjGraine_("marteleurs", "202701-1", "", false)); E.ev = null; const g = []; let k = 0;
        while (!E.fini && E.t < 600000) { let i = E.i; while (i < E.notes.length && E.notes[i].r) i++; const n = E.notes[i]; if (!n) { M.avancer(E, E.t + 100); continue; }
          const t = Math.max(Math.ceil(E.t), n.t + 30 + ((k++ * 37) % 61) - 30 + (E.t > 45000 ? 120 : 0)); M.geste(E, [t]); g.push([t]); }
        return { s: E.score, f: E.fin, tr: pjCoder_(g, 1) }; });
      const rs = sb.pjRejouer_(sb.VS_PJ.marteleurs.moteur, sb.pjGraine_("marteleurs", "202701-1", "", false), sb.pjLire_(rob.tr, 1, 9000), rob.f + 300);
      ok(rob.f > 0 && rs.fini && rs.score === rob.s && rs.fin === rob.f, "une partie des marteleurs calculée dans Firefox (" + rob.s + " points) : le serveur trouve le même score et la même fin", { ff: [rob.s, rob.f], srv: [rs.score, rs.fin] });
      ok(!err.length, "Firefox : 0 erreur JS", err); await ctx.close(); await fb.close(); } }

  /* ================= 3 bis · fluidité : le 9/1, la course du mois roule sur le Podium, processeur ralenti ×4 ================= */
  { const { ctx, p, err } = await ouvrir(b, { quand: "2027-01-17 10:00", X, session: { role: "admin" }, adminOn: true, admin: true, cle: "t", dsf: 1, reserve: [202705, "embuscade"] });
    await p.evaluate(() => { try { ETAT.podium = "gp"; garder(); } catch (e) { } montrerVue("trophees"); rendreTrophees(); }); await p.waitForTimeout(1500);
    await p.evaluate(() => lancerDemo()); await p.waitForSelector(".gc-att [data-gc-go]", { timeout: 15000 }).catch(() => { });
    await p.evaluate(() => { const m = document.querySelector(".gc-att [data-gc-mode='2d']"); if (m) m.click(); }); await p.waitForTimeout(300);   // la salle d'attente de la grande course : 2D, ici
    await p.evaluate(() => { const g = document.querySelector(".gc-att [data-gc-go='ici']"); if (g) g.click(); }); await p.waitForFunction(() => GP_INST && GP_INST.api.enCours(), null, { timeout: 20000 }).catch(() => { });
    const roule = await p.evaluate(() => !!(GP_INST && GP_INST.api.enCours() && !enPauseGP()));
    ok(roule, "(préparation) la course du mois roule sur le Podium");
    const cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    for (const [cle, jeu] of [["202701-1", "marteleurs"], ["202705-1", "embuscade"]]) {
      await p.evaluate(c => ouvrirSemaine(c, { apercu: true }), cle); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 15000 });
      const pause = await p.evaluate(() => ({ gp: enPauseGP(), cache: document.body.classList.contains("sem-ouvert"), visible: getComputedStyle(document.querySelector("main") || document.body.firstElementChild).display }));
      await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(300);
      await p.evaluate(() => { window.__IMG = []; let d = 0; const f = t => { if (d) __IMG.push(t - d); d = t; if (window.__IMG.length < 100000 && document.querySelector(".sem-ov")) requestAnimationFrame(f); }; requestAnimationFrame(f); });
      const pil = piloter(p, { jeu, stop: 9, bruit: 40, marques: [] });
      await p.waitForTimeout(8000);
      const m = await p.evaluate(() => { const v = __IMG.slice().sort((a, b) => a - b); return { images: v.length, mediane: Math.round(v[v.length >> 1] * 10) / 10, p90: Math.round(v[Math.floor(v.length * .9)]) }; });
      ok(pause.gp && pause.cache && m.mediane <= 34, jeu + " (processeur ×4, course du mois lancée) : la course se met en pause, la page derrière est cachée ; " + m.mediane + " ms par image en médiane (" + Math.round(1000 / m.mediane) + " images/s, 90 % sous " + m.p90 + " ms)", { pause, m });
      pil.catch(() => { }); await p.evaluate(() => fermerSemaine()); await p.waitForTimeout(400);
      const apres = await p.evaluate(() => ({ cache: document.body.classList.contains("sem-ouvert"), gp: enPauseGP() }));
      ok(!apres.cache && !apres.gp, jeu + " fermé : la page revient et la course reprend", apres);
    }
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    ok(!err.length, "fluidité : 0 erreur JS", err); await ctx.close(); }

  /* ================= 4 · l'aperçu admin : jouable, rien n'est envoyé ================= */
  { const { ctx, p, err, req } = await ouvrir(b, { quand: "2026-12-10 12:00", X, session: { role: "admin" }, adminOn: true, admin: true, cle: "t" });
    await p.evaluate(() => { ouvrirReglages("regl-adm"); const d = document.getElementById("adm-apercus"); if (d) d.open = true;
      const t = document.querySelector("#adm-apercus [data-basem]"), g = t && t.closest("details.adm-groupe"); if (g) g.open = true; }); await p.waitForTimeout(300);   // v22.71 : la tuile est rangée dans le groupe « 🎮 Jeux 2027 » (replié en décembre 2026)
    const tuile = await p.evaluate(() => { const t = document.querySelector("[data-basem]"); return t ? t.innerText.replace(/\s+/g, " ") : null; });
    ok(!!tuile && /Les petits jeux de 2027/.test(tuile) && !/36/.test(tuile), "🛠️ Admin › Aperçus : la tuile s'appelle « Les petits jeux de 2027 » (" + tuile + ")");
    await p.click("#adm-apercus [data-basem]"); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
    const a = await p.evaluate(() => { const ov = document.querySelector(".sem-ov"); return { tabs: [...ov.querySelectorAll("[data-sem-tab]")].map(x => x.innerText.trim()), h: ov.querySelector(".sem-k").textContent, jeu: ov.querySelector("h3").innerText, clas: ov.querySelector(".sem-clas").innerText }; });
    ok(a.tabs.join() === "janv.,févr.,mars,avr.,mai,juin,juil.,août,sept.,oct.,nov." && /Petit jeu de janvier · aperçu/i.test(a.h) && /marteleurs/i.test(a.jeu) && /Pilote A/.test(a.clas), "l'aperçu s'ouvre sur 🥁 les marteleurs (janvier), un onglet par mois prêt (janvier → novembre) et un classement INVENTÉ", a);
    for (const [cle, jeu] of [["202701-1", "marteleurs"], ["202705-1", "embuscade"]]) {
      if (jeu === "embuscade") await p.evaluate(() => { SEM_JEUX[202705] = "embuscade"; ouvrirSemaine("202705-1", { apercu: true }); });   // la réserve : placée pour le test
      else await p.evaluate(c => { const t = document.querySelector('[data-sem-tab="' + c + '"]'); if (t) t.click(); }, cle);
      await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
      await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(150);
      const r = await piloter(p, { jeu, stop: 3, bruit: 0, marques: [] });
      const fin = await p.evaluate(() => (document.querySelector(".sem-ov .sem-envoi") || {}).innerText || "");
      ok(r.fin > 0 && /Aperçu : rien n'est envoyé/.test(fin), "aperçu · " + jeu + " : jouable jusqu'au bout, « rien n'est envoyé ni gardé »", { r, fin });
    }
    if (true) { await p.evaluate(() => { const t = document.querySelector('[data-sem-tab="202701-1"]'); if (t) t.click(); }); await p.waitForTimeout(400);
      await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/apercu-admin-onglets.png" });
      await p.evaluate(() => { delete SEM_JEUX[202705]; }); }
    const loc = await p.evaluate(() => ({ r: localStorage.getItem("versus.semRecords"), f: localStorage.getItem("versus.semFantomes"), q: localStorage.getItem("versus.semFile") }));
    ok(!req.length && !loc.r && !loc.f && !loc.q, "aperçu admin : AUCUNE requête « semaine », rien gardé sur l'appareil", { req: req.length, loc });
    ok(!err.length, "aperçu admin : 0 erreur JS", err); await ctx.close();
  }
  await b.close();

  /* ================= 5 · la difficulté monte (mesurée sur les moteurs, et sur 20 parties de robots par niveau) ================= */
  { const M = sb.VS_PJ.marteleurs.moteur(), Mt = [0, 30, 60, 120, 200].map(s => Math.round(60000 / (2 * M.croche(s * 1000))));
    console.log("   marteleurs · battements par minute à 0, 30, 60, 120, 200 s : " + Mt.join(", ") + " · niveaux des motifs : " + [0, 20, 45, 80].map(s => M.niveau(s * 1000)).join(", "));
    ok(Mt.every((v, i) => !i || v >= Mt[i - 1]) && Mt[0] <= 90 && Mt[4] >= 150, "marteleurs : le tempo monte (" + Mt[0] + " → " + Mt[4] + " battements par minute) et les motifs se compliquent (4 niveaux)");
    // la difficulté de l'embuscade (en réserve) se mesure sur sa graine de référence « 202701-2 » (celle de son réglage, le 05/12/2026)
    const E = sb.VS_PJ.embuscade.moteur(), ge0 = sb.pjGraine_("embuscade", "202701-2", "", false);
    const n30 = E.max(ge0, 30000) / 2, n120 = (E.max(ge0, 120000) - E.max(ge0, 90000)) / 2;   // max = 2 points par ornithoptère parti
    console.log("   embuscade · ornithoptères : " + n30 + " pendant les 30 premières s, " + n120 + " entre 90 et 120 s");
    ok(n120 > 2 * n30, "embuscade : la cadence monte (" + n30 + " ornithoptères les 30 premières secondes, " + n120 + " entre 1 min 30 et 2 min)", { n30, n120 });
    const st = (bot, gr, o) => { const l = []; for (let s = 1; s <= 60; s++) l.push(bot(gr, Object.assign({ seed: s }, o)).fin / 1000); l.sort((a, b) => a - b); return Math.round(l[30]); };
    const gm = sb.pjGraine_("marteleurs", "202701-1", "", false), ge = sb.pjGraine_("embuscade", "202701-2", "", false);
    const d = { mDeb: st(X.botMarteleurs, gm, { sig: 80 }), mMoy: st(X.botMarteleurs, gm, { sig: 32, pente: .5 }), mBon: st(X.botMarteleurs, gm, { sig: 22, pente: .35 }),
      eDeb: st(X.botEmbuscade, ge, { tau: 180, vent: .7, reac: 700, doigt: 14 }), eMoy: st(X.botEmbuscade, ge, { tau: 90, vent: .4, reac: 450, doigt: 8 }), eBon: st(X.botEmbuscade, ge, { tau: 55, vent: .25, reac: 320, doigt: 6 }) };
    console.log("   durées médianes (s) sur 60 parties (chaque partie est différente) : marteleurs débutant " + d.mDeb + ", moyen " + d.mMoy + ", bon " + d.mBon + " · embuscade débutant " + d.eDeb + ", moyen " + d.eMoy + ", bon " + d.eBon);
    const R = (a, b, c) => a >= 28 && a <= 50 && b >= 48 && b <= 70 && c >= 82 && c <= 122;   // rythme demandé par Théo (05/12/2026) : ~30-40 s, ~50-65 s, ~85-110 s
    const RS = (a, b, c) => a >= 28 && a <= 50 && b >= 55 && b <= 80 && c >= 110 && c <= 160;   // l'embuscade (moteur du sabre lancé), rééquilibrée (Théo, 12/12/2026)
    ok(R(d.mDeb, d.mMoy, d.mBon) && RS(d.eDeb, d.eMoy, d.eBon), "durées : marteleurs débutant ~30-40 s, moyen ~50-65 s, bon ~85-110 s ; embuscade (équilibre du 12/12/2026) débutant ~30-50 s, moyen ~55-80 s, bon ~1 min 50-2 min 40", d);
    /* 🗡️ « si le couteau touche À L'ÉCRAN l'ornithoptère, il est abattu » : les vrais dessins tracés sur une fausse toile, à chaque milliseconde */
    const C = lit("js/23-pj.js"), T = require("./embuscade-touche.js")(app.e, C.slice(C.indexOf("/* <<PJ-COMMUN"), C.indexOf("/* PJ-COMMUN>> */")), { parties: 3, pas: 1 }), Z = sb.VS_PJ.embuscade.moteur().ZONE;
    console.log("   embuscade · touche à l'écran : " + T.tirs + " lancers, " + T.abattus + " abattus, " + T.nonComptes + " couteau(x) posé(s) sur un ornithoptère sans l'abattre · dessin " + JSON.stringify(T.boite) + " · zone " + JSON.stringify(Z));
    ok(T.tirs >= 500 && T.nonComptes === 0 && T.perdus === 0, "embuscade : sur " + T.tirs + " lancers (débutant, moyen, bon et au hasard), AUCUN couteau ne recouvre à l'écran un ornithoptère sans l'abattre", T);
    ok(Z.av >= T.boite.av && Z.ar >= T.boite.ar && Z.bas >= T.boite.bas && Z.haut >= T.boite.haut && Z.k >= 12, "embuscade : la zone de touche contient tout le dessin de l'ornithoptère (ailes comprises), agrandie de la taille du couteau", { Z, boite: T.boite }); }

  console.log("\nCaptures : " + DOSSIER);
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
