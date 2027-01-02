/* Test (05/12/2026) · 🎲 LE PETIT JEU DE FÉVRIER 2027 (univers « L'école des sorciers »), sur la base commune (js/23-pj.js, js/pj/<id>.js).
   🪄 Les sortilèges (le petit jeu de février, du 16 à la fin du mois : tracer un signe d'un seul trait ; Théo, 05/12/2026 : un seul petit jeu par mois)
   · ✨ Le vif d'or (garder le doigt sur une cible) : EN RÉSERVE (hors calendrier), son code reste testé en entier en le plaçant pour le test en juin 2027.
   Fausses données uniquement : le serveur Google est intercepté et répond avec le VRAI code du serveur (app_scripts/versus, chargé dans node
   avec un faux Apps Script, comme outils/tester-semaine.js) : l'appli et le serveur sont d'accord, partie par partie.
   Serveur local ouvert : python3 -m http.server 8771 &  puis  node outils-tests/tpj-fevrier.js
   (PORT=… autre port ; SERVEUR=… le dossier app_scripts, par défaut ../app_scripts ; CAPTURES=… le dossier des captures)
   Vérifie (oui/non) :
   0. les moteurs sont des COPIES EXACTES au serveur ; ni sin, cos, exp, pow, racine, hasard, heure ; le calendrier de février identique ;
      règles courtes (≤ 150 caractères), aucun nom protégé ; jamais le rouge pur contre le vert pur.
   1. rien de jouable ni de chargé avant le 8/2 (réglage 🎁 surprise à false : annoncé avec son nom ; à true : ni nom ni icône), puis 🪄 seul
      jusqu'à la fin du mois ; la carte à 390 px en clair et en sombre.
   2. chaque jeu joué EN ENTIER par un pilote automatique qui touche l'écran comme un joueur (traits dessinés au doigt ; doigt qui suit le vif
      et se lève devant un cognard), envoyé au serveur, REJOUÉ et accepté avec le même score ; « ▶ Jouer » visible sans défiler ; captures.
   3. triches refusées (score + 3, geste retouché) ; Firefox rejoue les mêmes parties que le serveur (même score, même milliseconde).
   4. fluidité : processeur ×4, course du mois lancée et mise en pause : médiane ≤ 34 ms par image.
   5. l'aperçu admin : onglet février, jouable (et ✨ le vif d'or de la réserve), rien n'est envoyé.
   6. la difficulté : durées de robots débutant / moyen / bon (les mêmes robots que outils/tester-semaine.js).
   0 erreur JS partout. Captures (×2) : /tmp/versus-captures/pj-fevrier/ */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium, firefox } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const SRV = process.env.SERVEUR || path.join(__dirname, "..", "..", "app_scripts");
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "pj-fevrier");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const lit = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8"), litS = f => fs.readFileSync(path.join(SRV, f), "utf8");
const ko = [], ok = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); if (!c) ko.push(m); };
const bloc = (s, n) => { const a = s.indexOf("/* <<" + n), b = s.indexOf("/* " + n + ">> */"); return a < 0 || b < 0 ? null : s.slice(a, b); };
const sansCommentaires = s => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'])\/\/.*$/gm, "$1");

/* ---------- le vrai serveur, dans node (faux Apps Script et robots, extraits de outils/tester-semaine.js) ---------- */
const TS = litS("outils/tester-semaine.js");
function serveur() {
  const src = TS.slice(TS.indexOf("const CLES"), TS.indexOf("\nlet ko")), robots = TS.slice(TS.indexOf("function hasard("), TS.indexOf("const BOT ="));
  return new Function("vm", "fs", "path", "D", "require", src + "\nconst sb = monde();\n" + robots + "\nreturn { sb, botSortileges, botVif, botBoucle, traitHumain, traitForme, SRT_SIGNE, hasard };")(vm, fs, path, path.join(SRV, "versus"), require);
}
/** le dessinateur des robots (traitHumain + hasard), pour le pilote DANS la page */
/** un jeu de la réserve placé dans un mois pour le test (le faux serveur ; l'appli : ouvrir(…, { reserve })) */
const reserveS = (X, mois, jeu) => vm.runInContext("VS_SEM_JEUX[" + mois + "] = " + JSON.stringify(jeu) + ";", X.sb);
const DESSINATEUR = TS.slice(TS.indexOf("function hasard("), TS.indexOf("const gauss")) + TS.slice(TS.indexOf("function traitHumain("), TS.indexOf("/** 🪄 un sorcier"));

/* ---------- l'appli à 390 px, le serveur intercepté ---------- */
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 125, genere: "2027-01-09T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202611, 1000, 0.01), ligne(202612, 1010, 0.004 + i / 1000)] })),   // comme janvier : des mois déjà passés pour l'horloge (réelle) du téléphone, sinon la course du mois ne part pas
  marche: { indices: ["S&P 500"], mois: [[202611, 0.01], [202612, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
async function ouvrir(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: o.dsf || 2, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light", hasTouch: o.tactile !== false }), p = await ctx.newPage(), err = [], req = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  const X = o.X; let reel = Date.now();
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "semaine") { req.push(c);
      X.sb.avance((Date.now() - reel) / 1000); reel = Date.now();   // l'horloge du faux serveur suit le temps réel (la durée réelle d'une partie est vérifiée)
      const rep = X.sb.doPost({ postData: { contents: JSON.stringify(c) } }); if (o.reponses) o.reponses.push({ c, rep });
      return r.fulfill({ contentType: "application/json", body: JSON.stringify(rep) }); }
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : c.action === "mj" ? { ok: true, ouvert: false } : c.action === "avent" ? { ok: true, ouvert: false, repart: 1 } : donnees(o.session)) }); });
  await p.addInitScript(([adminOn, cle]) => { for (const k of ["cle:" + cle, "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    for (let m = 202701; m <= 202712; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); } localStorage.setItem("versus.gpVu.2027", "202712"); localStorage.setItem("versus.baVu.2027", "999999"); localStorage.setItem("versus.baVu.2026", "999999");
    if (adminOn) sessionStorage.setItem("versus.adminOn", "1"); }, [!!o.adminOn, o.cle || "c"]);
  await require("./avant-ouverture.js")(p); await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 });
  await p.waitForTimeout(1200);
  await p.evaluate(() => document.querySelectorAll(".tuto, .revel, .regles, .bulle-portrait, .ba, .nvs").forEach(x => x.remove()));
  if (o.reserve) { reserveS(X, ...o.reserve); await p.evaluate(([m, j]) => { SEM_JEUX[m] = j; }, o.reserve); }   // un jeu de la réserve placé pour le test
  await p.addScriptTag({ content: DESSINATEUR + "\nwindow.traitHumain = traitHumain; window.traitForme = traitForme; window.hasardPilote = hasard;" });
  if (!o.admin) { await p.evaluate(async ms => { SEM_DECAL = ms - Date.now(); await chargerSemaine(0); }, X.sb.vsSemMs_()); await p.waitForTimeout(300); }
  return { ctx, p, err, req };
}
const jouerVisible = p => p.evaluate(() => { const v = document.querySelector(".sem-ov .avj-voile"), b = v && v.querySelector("[data-semj='go']"); if (!b) return false; const rv = v.getBoundingClientRect(), rb = b.getBoundingClientRect(); return rb.top >= rv.top && rb.bottom <= rv.bottom && v.scrollTop === 0 && rb.bottom <= innerHeight; });
const podium = async p => { await p.evaluate(() => { document.querySelectorAll(".revel, .regles, .tuto, .bulle-portrait, .ba, .nvs").forEach(x => x.remove()); try { ETAT.podium = "gp"; GP_ETAPE = null; garder(); } catch (e) { } montrerVue("trophees"); rendreTrophees(); }); await p.waitForTimeout(900); };
const debordement = p => p.evaluate(() => { const l = []; if (document.documentElement.scrollWidth > innerWidth + 1) l.push("page " + document.documentElement.scrollWidth);
  document.querySelectorAll(".sem-bloc *, .sem-ov *").forEach(e => { const r = e.getBoundingClientRect(); if (r.width && (r.right > innerWidth + 1 || r.left < -1)) l.push(e.className || e.tagName); }); return l.slice(0, 6); });
const carte = p => p.evaluate(() => { const el = document.querySelector(".sem-bloc"); return el ? [...el.querySelectorAll(".sem-l li")].map(li => ({ t: li.innerText.replace(/\s+/g, " "), jouer: !!li.querySelector("[data-sem-jouer]") })) : null; });

/** 🤖 le pilote automatique, DANS la page : il regarde l'écran (l'état du jeu) et touche la toile comme un joueur (pointerdown / move / up).
    Sortilèges : il trace (à la main, avec un tremblement) le signe du spectre le plus proche des remparts. Vif d'or : son doigt suit le vif
    (56 px dessous), avec un temps de retard, et se lève quand un cognard annoncé passera près. Il joue jusqu'à `stop` s, puis laisse filer. */
const piloter = (p, o) => p.evaluate(o => new Promise(fin => {
  const ov = document.querySelector(".sem-ov"), h = ov.jeu, cv = ov.querySelector("canvas"), M = h.moteur(), r = hasardPilote(o.seed || 3);
  const ev = (type, x, y) => { const b = cv.getBoundingClientRect(); cv.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, clientX: b.left + x * b.width / 320, clientY: b.top + y * b.height / 400, pointerType: "touch", pointerId: 7, isPrimary: true })); };
  let trait = null, pause = 0, pose = false, fx = 160, fy = 246; const vus = {}, DUR = [560, 620, 400, 660, 900];
  function image() {
    const G = h.etat(); if (!G) return requestAnimationFrame(image);
    if (G.fin) { if (trait || pose) ev("pointerup", fx, fy); return fin({ score: G.E.score, fin: G.E.fin, gestes: G.gestes.length, vies: G.E.vies, E: o.jeu === "vif" ? { captures: G.E.captures, chocs: G.E.chocs } : { gardiens: G.E.gardiens } }); }
    if (G.enJeu) { const E = G.E, t = E.t, joue = t < o.stop * 1000;
      if (o.jeu === "sortileges") {
        if (trait) { const k = Math.min(trait.pts.length, 1 + Math.floor((t - trait.t0) / trait.dur * trait.pts.length));
          while (trait.i < k) { const q = trait.pts[trait.i++]; ev("pointermove", q[0], q[1]); }
          if (trait.i >= trait.pts.length) { const q = trait.pts[trait.pts.length - 1]; ev("pointerup", q[0], q[1]); trait = null; pause = t + 100 + r() * 120; } }
        else if (joue && t >= pause) { let c = null; for (const s of E.spectres) { if (s.mort >= 0) continue; const vu = s.m && s.i === 0 && t >= s.m.t ? s.m.t : s.t0; if (t - vu < o.reac) continue; if (!c || s.t0 + s.d < c.t0 + c.d) c = s; }
          if (c) { const k = M.signe(c, t), pts = (k === 1 && o.zig ? traitForme(o.zig, r, 1) : traitHumain(k, r, 1)).map(q => [q[0], q[1] - 30]); trait = { pts, i: 1, t0: t, dur: DUR[k] * o.vit }; ev("pointerdown", pts[0][0], pts[0][1]); } } }
      else {
        const P = M.vif(E, Math.max(0, t - o.lag)), a = Math.min(1, 16 / o.tau); fx += (P.x - fx) * a; fy += (P.y + 56 - fy) * a;
        let danger = false; for (const c of E.cog) { if (t < c.ts + o.lag) continue; if (vus[c.id] === undefined) vus[c.id] = r() < o.esq; if (!vus[c.id]) continue;
          for (let d = 0; d <= 500; d += 50) { const q = M.cognard(c, t + d); if (q && (q.x - fx) ** 2 + (q.y - 56 - fy) ** 2 < (M.RC + 18) ** 2) { danger = true; break; } } }
        const veut = joue && !danger;
        if (veut && !pose) { ev("pointerdown", fx, fy); pose = true; } else if (!veut && pose) { ev("pointerup", fx, fy); pose = false; } else if (pose) ev("pointermove", fx, fy); } }
    requestAnimationFrame(image);
  }
  requestAnimationFrame(image);
}), o);

(async () => {
  /* ================= 0 · copies exactes, calendrier, textes ================= */
  const app = { s: lit("js/pj/sortileges.js"), v: lit("js/pj/vif.js"), c: lit("js/23-pj.js"), sem: lit("js/17-semaine.js") }, srv = { s: litS("versus/PJ_Sortileges.js"), v: litS("versus/PJ_Vif.js"), sem: litS("versus/Semaine.js") };
  ok(bloc(app.s, "MOTEUR-SORTILEGES") && bloc(app.s, "MOTEUR-SORTILEGES") === bloc(srv.s, "MOTEUR-SORTILEGES"), "🪄 le moteur des sortilèges (reconnaissance des signes comprise) est une copie EXACTE dans le serveur (versus/PJ_Sortileges.js)");
  ok(bloc(app.v, "MOTEUR-VIF") && bloc(app.v, "MOTEUR-VIF") === bloc(srv.v, "MOTEUR-VIF"), "✨ le moteur du vif d'or est une copie EXACTE dans le serveur (versus/PJ_Vif.js)");
  ok(bloc(app.c, "PJ-COMMUN") === bloc(srv.sem, "PJ-COMMUN"), "la base commune reste une copie exacte (Semaine.js)");
  const moteurs = sansCommentaires(bloc(app.s, "MOTEUR-SORTILEGES") + "\n" + bloc(app.v, "MOTEUR-VIF"));
  ok(!/Math\.(sin|cos|tan|atan2?|exp|pow|hypot|log|sqrt|cbrt|random)\b|\*\*|Date\.now|performance\./.test(moteurs), "moteurs : ni sin, cos, exp, pow, racine, hasard du système ni heure (le même calcul sur tous les téléphones et au serveur)");
  const jeuxA = (app.sem.match(/const SEM_JEUX = ([^;]+);/) || [])[1].replace(/["'\s]/g, ""), jeuxS = (srv.sem.match(/const VS_SEM_JEUX = ([^;]+);/) || [])[1].replace(/["'\s]/g, "");
  ok(jeuxA === jeuxS && /202702:sortileges[,}]/.test(jeuxA) && !/vif/.test(jeuxA), "calendrier identique appli / serveur : février 2027 = 🪄 les sortilèges (un seul petit jeu) ; ✨ le vif d'or en réserve (hors calendrier)", { jeuxA, jeuxS });
  ok(/EN RÉSERVE/.test(app.v.split("\n")[0]) && /EN RÉSERVE/.test(srv.v.split("\n").slice(0, 4).join(" ")), "✨ le vif d'or est gardé en réserve (code appli et serveur intacts, marqués « EN RÉSERVE »)");
  const surA = (app.sem.match(/let SEM_SURPRISE = (true|false);/) || [])[1], surS = (srv.sem.match(/let VS_SEM_SURPRISE = (true|false);/) || [])[1];
  ok(surA && surA === surS, "🎁 le réglage « surprise » a la même valeur dans l'appli et le serveur (SEM_SURPRISE = VS_SEM_SURPRISE = " + surA + ")", { surA, surS });
  const chA = (app.c.match(/sortileges: \{[^}]*champs: (\d+)/) || [])[1], chS = (srv.s.match(/VS_PJ\.sortileges = \{[^}]*champs: (\d+)/) || [])[1], cvA = (app.c.match(/vif: \{[^}]*champs: (\d+)/) || [])[1], cvS = (srv.v.match(/VS_PJ\.vif = \{[^}]*champs: (\d+)/) || [])[1];
  ok(chA && chA === chS && cvA === cvS, "nombre de valeurs par geste identique appli / serveur (sortilèges " + chA + ", vif d'or " + cvA + ")", { chA, chS, cvA, cvS });
  ok(/pjEnregistrer\("sortileges"/.test(app.s) && /pjEnregistrer\("vif"/.test(app.v) && /VS_PJ\.sortileges\s*=/.test(srv.s) && /VS_PJ\.vif\s*=/.test(srv.v), "chaque jeu s'enregistre (appli : pjEnregistrer, serveur : VS_PJ)");
  ok(!/js\/pj\//.test(lit("index.html")), "les jeux de février ne sont pas dans index.html : chargés à la demande seulement");
  ok(!/#(?:f00|ff0000|0f0|00ff00)\b/i.test(app.s + app.v), "couleurs : jamais le rouge pur contre le vert pur ; réussi / raté se distinguent aussi par la forme et le texte (✓ ✗ ★)");
  const tout = app.s + app.v + srv.s + srv.v;
  ok(!/Harry|Potter|Poudlard|Hogwarts|Quidditch|Détraqueur|Detraqueur|Dementor|Patronus|Dumbledore|Voldemort|Gryffondor|Serpentard|Poufsouffle|Serdaigle|Hermione|Weasley|Rogue|Hagrid/i.test(tout), "aucun nom de personnage, de lieu ou de sort protégé (spectres, gardien de lumière, château : des noms génériques)");
  ok(/sortileges|vif/.test(bloc(app.c, "PJ-COMMUN") ? app.c : "") && /sortileges: \{ nom: "Les sortilèges", ico: "🪄"/.test(app.c) && /vif: \{ nom: "Le vif d'or", ico: "✨"/.test(app.c), "catalogue (PJ_CAT) : 🪄 Les sortilèges, ✨ Le vif d'or");

  /* ================= le monde : Kévin a déjà joué (parties honnêtes de robots, au serveur) ================= */
  // ✨ le vif d'or (réserve) se joue pour le test en juin (202706-1) ; sa difficulté se mesure sur sa graine de référence « 202702-2 » (celle de son réglage, le 05/12/2026)
  const X = serveur(), sb = X.sb, G1 = sb.pjGraine_("sortileges", "202702-1", "", false), G2 = sb.pjGraine_("vif", "202706-1", "", false), G2ref = sb.pjGraine_("vif", "202702-2", "", false);
  const b = await chromium.launch();

  /* ================= 1 · rien avant le 8 : annoncés (surprise à false) ou surprises (à true), rien de chargé ================= */
  sb.quand("2027-02-03 10:00");
  { const { ctx, p, err, req } = await ouvrir(b, { X, session: { role: "perso", nom: "Clément" } });
    await podium(p);
    const c0 = await carte(p), pj0 = await p.evaluate(() => [...document.scripts].filter(s => /js\/pj\//.test(s.src)).length);
    ok(c0 && c0.length === 2 && /marteleurs/i.test(c0[0].t) && /sortilèges/i.test(c0[1].t) && /ouvre le lundi 8 février/.test(c0[1].t) && !/vif d'or/i.test(c0.map(l => l.t).join(" ")) && c0.every(l => !l.jouer) && !pj0,
      "le 3 février (réglage 🎁 surprise à false, comme avant) : 🥁 janvier (fini) puis 🪄 le petit jeu de février annoncé avec son nom et « 🔒 ouvre le … », pas jouable, rien de chargé", c0);
    await p.locator(".sem-bloc").screenshot({ path: DOSSIER + "/0-carte-3-fevrier-annonce.png" });
    // 🎁 réglage « surprise » à true, des deux côtés
    sb.surprise(true); await p.evaluate(async () => { SEM_SURPRISE = true; await chargerSemaine(0); majVuesSemaine(); }); await p.waitForTimeout(300);
    const c = await carte(p), r = await p.evaluate(() => ({ ov: !!ouvrirSemaine("202702-1"), pj: [...document.scripts].filter(s => /js\/pj\//.test(s.src)).length, txt: document.body.innerText }));
    ok(c && c.length === 2 && /Petit jeu surprise/.test(c[1].t) && !c[1].jouer && !/sortil|vif d.or|🪄|✨/i.test(c.map(l => l.t).join(" ")), "le 3 février (surprise à true) : le petit jeu de février est une surprise 🎁 (ni nom ni icône)", c);
    ok(!r.ov && !r.pj && !/sortilèges|vif d'or/i.test(r.txt), "le 3 février (surprise à true) : il ne s'ouvre pas (même en forçant), aucun fichier js/pj/ chargé, son nom n'est nulle part à l'écran", { ov: r.ov, pj: r.pj });
    ok(!req.some(x => /sortil|vif/.test(JSON.stringify(x))), "le 3 février : rien n'est demandé au serveur sur ces jeux");
    await p.locator(".sem-bloc").screenshot({ path: DOSSIER + "/0-carte-3-fevrier-surprises.png" }); sb.surprise(false);
    ok(!err.length, "3 février : 0 erreur JS", err); await ctx.close(); }

  sb.quand("2027-02-14 09:00");
  { const pk = X.botSortileges(G1, { vit: 1.3, niv: 1, reac: 550, seed: 4, stop: 35000 });
    const d = sb.post("k", { action: "semaine", op: "debut", jeu: "sortileges" }); sb.avance(Math.ceil(pk.fin / 1000) + 2);
    const r = sb.post("k", { action: "semaine", op: "partie", jeu: "sortileges", jeton: d.jeton, score: pk.score, duree: Math.round(pk.fin / 10) / 100, trace: sb.pjCoder_(pk.g, 13) });
    ok(r.ok, "(préparation) Kévin : une partie honnête des sortilèges (" + pk.score + " sorts) au serveur", r); }
  sb.quand("2027-02-15 10:00");

  /* ================= 1 bis · le 9 février : la carte, 390 px clair et sombre ================= */
  for (const sombre of [false, true]) {
    const { ctx, p, err } = await ouvrir(b, { X, session: { role: "perso", nom: "Clément" }, sombre });
    await podium(p);
    if (sombre) { sb.surprise(true); await p.evaluate(async () => { SEM_SURPRISE = true; await chargerSemaine(0); majVuesSemaine(); }); await p.waitForTimeout(300); }   // en sombre : le réglage 🎁 surprise à true (sans effet sur un jeu ouvert)
    const c = await carte(p);
    ok(c && c.length === 1 && /sortilèges/i.test(c[0].t) && !/n°|vif|surprise/i.test(c[0].t) && /du lun\. 8 févr\. au dim\. 28 févr\./.test(c[0].t) && c[0].jouer,
      "le 9 février (" + (sombre ? "sombre, surprise à true" : "clair, surprise à false") + ") : une seule ligne, 🪄 les sortilèges jouables (du 16 à la fin du mois)", c);
    sb.surprise(false);
    ok(!(await debordement(p)).length, "carte 390 px " + (sombre ? "sombre" : "clair") + " : rien ne déborde", await debordement(p));
    await p.locator(".sem-bloc").screenshot({ path: DOSSIER + "/1-carte-9-fevrier-" + (sombre ? "sombre" : "clair") + ".png" });
    ok(!err.length, "carte (" + (sombre ? "sombre" : "clair") + ") : 0 erreur JS", err); await ctx.close();
  }

  /* ================= 2 · 🪄 les sortilèges, joués en entier par le pilote, rejoués par le serveur ================= */
  let traceS = null;
  for (const sombre of [false, true]) {
    const reponses = [], { ctx, p, err, req } = await ouvrir(b, { X, session: { role: "perso", nom: "Clément" }, reponses, sombre });
    await podium(p);
    await p.click("[data-sem-jouer='202702-1']"); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
    const charges = await p.evaluate(() => [...document.scripts].filter(s => /js\/pj\//.test(s.src)).map(s => s.src.replace(/^.*\/js/, "js")));
    ok(charges.length === 1 && /^js\/pj\/sortileges\.js\?v=/.test(charges[0]), "le jeu est chargé à la demande (js/pj/sortileges.js), et lui seul", charges);
    await p.waitForFunction(() => { const z = document.querySelector(".sem-ov .avj-fant"); return z && !z.hidden && /Aucun/.test(z.innerText); }, null, { timeout: 5000 }).catch(() => { });   // les fantômes arrivent du serveur un peu après
    const intro = await p.evaluate(() => { const v = document.querySelector(".sem-ov .avj-voile"); return { h: document.querySelector(".sem-ov .sem-k").innerText, regles: [...v.querySelectorAll(".pj-regles li")].map(x => x.innerText), f: v.querySelector(".avj-fant").innerText.replace(/\s+/g, " "), fh: v.querySelector(".avj-fant").hidden }; });
    ok(/Petit jeu de février/i.test(intro.h) && !/n°/.test(intro.h) && intro.regles.length >= 3 && intro.regles.length <= 5 && intro.regles.every(r => r.length <= 150) && intro.regles.every(r => !/\bvous\b/i.test(r)), "intro (" + (sombre ? "sombre" : "clair") + ") : « Petit jeu de février », " + intro.regles.length + " règles courtes (≤ 150 caractères), en « tu »", intro);
    if (!sombre) ok(!intro.fh && /Kévin/.test(intro.f) && /Aucun/.test(intro.f), "intro : le choix des fantômes (👑 Kévin · Aucun…)", intro.f);
    else ok(!/Kévin/.test(intro.f), "intro (autre téléphone, Clément 1er sans record sur ce téléphone) : pas de fantôme de Kévin à montrer", intro.f);
    ok(!(await debordement(p)).length, "intro à 390 px : rien ne déborde", await debordement(p));
    ok(await jouerVisible(p), "intro : « ▶ Jouer » visible sans faire défiler");
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/2-sortileges-1-intro-" + (sombre ? "sombre" : "clair") + ".png" });
    if (sombre) { ok(!err.length, "sortilèges (sombre) : 0 erreur JS", err); await ctx.close(); continue; }
    await p.click(".sem-ov [data-semj='go']");
    await p.waitForFunction(() => { const G = document.querySelector(".sem-ov").jeu.etat(); return G && G.enJeu; }, null, { timeout: 8000 });
    ok(req.some(c => c.op === "debut" && c.jeu === "sortileges"), "« Jouer » demande d'abord un jeton de départ au serveur");
    const pil = piloter(p, { jeu: "sortileges", stop: 62, reac: 450, vit: 1.1, seed: 5, zig: "zigzag3" });   // ses éclairs : des zigzags à 3 pointes
    await p.waitForFunction(() => { const G = document.querySelector(".sem-ov").jeu.etat(); return G.E.t > 9000 && G.V.trait && G.V.trait.length > 12; }, null, { timeout: 30000 }); await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/2-sortileges-2-trait-9s.png" });
    const m1 = await p.evaluate(() => { const E = document.querySelector(".sem-ov").jeu.etat().E; return { score: E.score, rates: E.rates, vies: E.vies }; });
    const zz = await p.waitForFunction(() => { const G = document.querySelector(".sem-ov").jeu.etat(), m = G.V.msg; return m && /Éclair/.test(m.txt) && G.horloge - m.h < .3 && G.V.vieux; }, null, { timeout: 40000 }).then(() => true).catch(() => false);
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/2-sortileges-3-zigzag-reconnu.png" });
    ok(zz, "un zigzag à 3 pointes tracé au doigt est lu « ⚡ Éclair » (capture)");
    await p.waitForFunction(() => { const G = document.querySelector(".sem-ov").jeu.etat(); return G.E.t > 56000 && G.E.spectres.some(s => s.mort < 0 && s.g.length > 1); }, null, { timeout: 60000 }).catch(() => { });
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/2-sortileges-4-deux-signes.png" });
    const ps = await pil;
    ok(m1.score >= 3, "le pilote trace les signes au doigt : à 9 s, " + m1.score + " sorts réussis (" + m1.rates + " ratés)", m1);
    ok(ps.fin > 60000 && ps.vies === 0 && ps.score >= 25, "partie finie après " + (ps.fin / 1000).toFixed(1) + " s (le pilote arrête de tracer à 62 s) : " + ps.score + " sorts, " + ps.E.gardiens + " fois le gardien, " + ps.gestes + " traits", ps);
    await p.waitForFunction(() => /record|enregistré|reste/i.test((document.querySelector(".sem-ov .sem-envoi") || {}).innerText || ""), null, { timeout: 15000 }).catch(() => { });
    const env = reponses.filter(x => x.c.op === "partie").pop(); traceS = env && env.c;
    ok(env && env.rep.ok && env.c.score === ps.score && env.rep.semaines.some(w => w.cle === "202702-1" && w.classement.some(x => x.nom === "Clément" && x.score === ps.score)), "envoyée au serveur, REJOUÉE (le serveur reconnaît chaque trait avec le même moteur) et acceptée avec le même score (" + ps.score + ")", env && { c: { score: env.c.score, duree: env.c.duree, n: (env.c.trace || "").length }, rep: env.rep.message || env.rep });
    const finTxt = await p.evaluate(() => document.querySelector(".sem-ov .avj-voile").innerText.replace(/\s+/g, " "));
    ok(/Plus de vies/.test(finTxt) && /sorts? réussis?/.test(finTxt) && /gardien/.test(finTxt) && /Rejouer/.test(finTxt) && /✅/.test(finTxt), "écran de fin : le score, le bilan (sorts, série, gardiens), le mot du serveur, 🔁 Rejouer", finTxt);
    ok(!(await debordement(p)).length, "écran de fin à 390 px : rien ne déborde");
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/2-sortileges-5-fin.png" });
    const d = sb.post("c", { action: "semaine", op: "debut", jeu: "sortileges" }); sb.avance(Math.ceil(env.c.duree) + 2);
    const tr = sb.post("c", { action: "semaine", op: "partie", jeu: "sortileges", jeton: d.jeton, score: env.c.score + 3, duree: env.c.duree, trace: env.c.trace });
    ok(!tr.ok && /rejouée/.test(tr.message), "la même partie avec 3 sorts de plus : refusée par le serveur", tr);
    const g = sb.pjLire_(env.c.trace, 13, 9000), i = g.findIndex((x, k) => k > 3); g[i] = [g[i][0]].concat(Array(12).fill(0));   // un trait remplacé par une ligne droite
    const d2 = sb.post("c", { action: "semaine", op: "debut", jeu: "sortileges" }); sb.avance(Math.ceil(env.c.duree) + 2);
    const tr2 = sb.post("c", { action: "semaine", op: "partie", jeu: "sortileges", jeton: d2.jeton, score: env.c.score, duree: env.c.duree, trace: sb.pjCoder_(g, 13) });
    ok(!tr2.ok, "la même partie avec un trait retouché (même score annoncé) : refusée", tr2);
    ok(!err.length, "sortilèges : 0 erreur JS", err); await ctx.close();
  }

  /* ================= 2 bis · ✨ le vif d'or (EN RÉSERVE : placé pour le test en juin 2027, appli et serveur), joué en entier ================= */
  reserveS(X, 202706, "vif");
  sb.quand("2027-06-16 09:00");
  { const pk = X.botVif(G2, { lag: 200, tau: 140, bruit: 5, esq: .8, seed: 4, stop: 40000 });
    const d = sb.post("k", { action: "semaine", op: "debut", jeu: "vif" }); sb.avance(Math.ceil(pk.fin / 1000) + 2);
    const r = sb.post("k", { action: "semaine", op: "partie", jeu: "vif", jeton: d.jeton, score: pk.score, duree: Math.round(pk.fin / 10) / 100, trace: sb.pjCoder_(pk.g, 2) });
    ok(r.ok, "(préparation) Kévin : une partie honnête du vif d'or (" + pk.score + " points)", r); }
  sb.quand("2027-06-20 18:00");
  let traceV = null;
  for (const sombre of [true, false]) {
    const reponses = [], { ctx, p, err } = await ouvrir(b, { X, session: { role: "perso", nom: "Clément" }, reponses, sombre, reserve: [202706, "vif"] });
    await podium(p);
    const c = await carte(p);
    ok(c && c.length === 1 && /vif d'or/i.test(c[0].t) && c[0].jouer, "le 20 juin (vif d'or placé pour le test) : une seule ligne, ✨ le vif d'or se joue", c);
    await p.click("[data-sem-jouer='202706-1']"); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
    const intro = await p.evaluate(() => ({ h: document.querySelector(".sem-ov .sem-k").innerText, regles: [...document.querySelectorAll(".sem-ov .pj-regles li")].map(x => x.innerText) }));
    ok(/Petit jeu de juin/i.test(intro.h) && intro.regles.length >= 3 && intro.regles.length <= 5 && intro.regles.every(r => r.length <= 150), "intro du vif d'or (" + (sombre ? "sombre" : "clair") + ") : « Petit jeu de juin », " + intro.regles.length + " règles courtes", intro);
    ok(!(await debordement(p)).length, "intro à 390 px : rien ne déborde");
    ok(await jouerVisible(p), "intro (vif d'or) : « ▶ Jouer » visible sans faire défiler");
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/3-vif-1-intro-" + (sombre ? "sombre" : "clair") + ".png" });
    if (!sombre) { ok(!err.length, "vif d'or (clair) : 0 erreur JS", err); await ctx.close(); continue; }
    await p.click(".sem-ov [data-semj='go']");
    await p.waitForFunction(() => { const G = document.querySelector(".sem-ov").jeu.etat(); return G && G.enJeu; }, null, { timeout: 8000 });
    const pil = piloter(p, { jeu: "vif", stop: 45, lag: 150, tau: 90, esq: .9, seed: 6 });
    await p.waitForFunction(() => { const G = document.querySelector(".sem-ov").jeu.etat(); return G.E.t > 7000 && G.E.colle; }, null, { timeout: 30000 }); await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/3-vif-2-colle.png" });
    const m1 = await p.evaluate(() => { const E = document.querySelector(".sem-ov").jeu.etat().E; return { score: E.score, colles: E.colles, jauge: E.jauge }; });
    await p.waitForFunction(() => { const E = document.querySelector(".sem-ov").jeu.etat().E; return E.cog.some(c => E.t >= c.ts && E.t < c.te); }, null, { timeout: 30000 }).catch(() => { });
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/3-vif-3-cognard-annonce.png" });
    await p.waitForFunction(() => { const E = document.querySelector(".sem-ov").jeu.etat().E; return E.t > 40000 && !E.vis; }, null, { timeout: 40000 }).catch(() => { });
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/3-vif-4-disparu.png" });
    const pv = await pil;
    ok(m1.colles > 60, "le pilote garde le filet sur le vif : à 7 s, " + m1.colles + " pas collés (" + m1.score + " points)", m1);
    ok(pv.fin > 45000 && pv.vies === 0 && pv.E.captures >= 1, "partie finie après " + (pv.fin / 1000).toFixed(1) + " s (le pilote lâche à 45 s) : " + pv.score + " points, " + pv.E.captures + " captures, " + pv.E.chocs + " cognards pris, " + pv.gestes + " positions notées", pv);
    await p.waitForFunction(() => /record|enregistré|reste/i.test((document.querySelector(".sem-ov .sem-envoi") || {}).innerText || ""), null, { timeout: 15000 }).catch(() => { });
    const env = reponses.filter(x => x.c.op === "partie").pop(); traceV = env && env.c;
    ok(env && env.rep.ok && env.c.score === pv.score, "vif d'or : rejoué par le serveur (mêmes positions du doigt) et accepté avec le même score (" + pv.score + ", " + (env ? env.c.trace.length : 0) + " caractères de gestes)", env && env.rep.message);
    const finTxt = await p.evaluate(() => document.querySelector(".sem-ov .avj-voile").innerText.replace(/\s+/g, " "));
    ok(/collé au vif/.test(finTxt) && /capture/.test(finTxt) && /Rejouer/.test(finTxt), "écran de fin : temps collé, captures, 🔁 Rejouer", finTxt);
    ok(!(await debordement(p)).length, "écran de fin (sombre) à 390 px : rien ne déborde");
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/3-vif-5-fin.png" });
    const d = sb.post("c", { action: "semaine", op: "debut", jeu: "vif" }); sb.avance(Math.ceil(env.c.duree) + 2);
    const tr = sb.post("c", { action: "semaine", op: "partie", jeu: "vif", jeton: d.jeton, score: env.c.score + 3, duree: env.c.duree, trace: env.c.trace });
    ok(!tr.ok && /rejouée/.test(tr.message), "la même partie avec 3 points de plus : refusée par le serveur", tr);
    const g = sb.pjLire_(env.c.trace, 2, 9000).map((x, k) => k >= 30 && k < 50 && x[1] !== 4095 ? [x[0], (x[1] + 64 * 12) % 4032] : x);
    const d2 = sb.post("c", { action: "semaine", op: "debut", jeu: "vif" }); sb.avance(Math.ceil(env.c.duree) + 2);
    const tr2 = sb.post("c", { action: "semaine", op: "partie", jeu: "vif", jeton: d2.jeton, score: env.c.score, duree: env.c.duree, trace: sb.pjCoder_(g, 2) });
    ok(!tr2.ok, "la même partie avec le doigt décalé de 60 px pendant 2 s (même score annoncé) : refusée", tr2);
    ok(!err.length, "vif d'or : 0 erreur JS", err); await ctx.close();
  }

  /* ================= 3 · Firefox : même moteur, même score que le serveur ================= */
  { let fb = null; try { fb = await firefox.launch(); } catch (e) { fb = null; }
    if (!fb) console.log("INFO Firefox n'est pas installé sur cette machine : vérification Firefox sautée (à refaire là où il l'est)");
    else { const ctx = await fb.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(), err = []; p.on("pageerror", e => err.push(e.message));
      await p.setContent("<!doctype html><meta charset=utf-8><body></body>");
      await p.addScriptTag({ content: bloc(app.c, "PJ-COMMUN") + "\n" + bloc(app.s, "MOTEUR-SORTILEGES") + "\n" + bloc(app.v, "MOTEUR-VIF") + "\nwindow.R=pjRejouer_;window.L=pjLire_;window.GR=pjGraine_;window.MS=pjMoteurSortileges_;window.MV=pjMoteurVif_;" });
      const ff = await p.evaluate(([ts, tv]) => { const a = R(MS, GR("sortileges", "202702-1", "", false), L(ts, 13, 9000), 900000), b = R(MV, GR("vif", "202706-1", "", false), L(tv, 2, 9000), 900000); return { s: [a.score, a.fin], v: [b.score, b.fin] }; }, [traceS ? traceS.trace : "", traceV ? traceV.trace : ""]);
      const sS = sb.pjRejouer_(sb.VS_PJ.sortileges.moteur, G1, sb.pjLire_(traceS ? traceS.trace : "", 13, 9000), 900000), sV = sb.pjRejouer_(sb.VS_PJ.vif.moteur, G2, sb.pjLire_(traceV ? traceV.trace : "", 2, 9000), 900000);
      ok(traceS && traceV && ff.s[0] === sS.score && ff.s[1] === sS.fin && ff.v[0] === sV.score && ff.v[1] === sV.fin, "Firefox et le serveur rejouent les parties du pilote : même score, même milliseconde (sortilèges " + ff.s.join(" sorts, fin ") + " ms ; vif d'or " + ff.v.join(" points, fin ") + " ms)", { ff, srv: { s: [sS.score, sS.fin], v: [sV.score, sV.fin] } });
      ok(!err.length, "Firefox : 0 erreur JS", err); await ctx.close(); await fb.close(); } }

  /* ================= 4 · fluidité : la course du mois roule, processeur ralenti ×4 ================= */
  { sb.quand("2027-02-15 10:00");
    const { ctx, p, err } = await ouvrir(b, { X, session: { role: "admin" }, adminOn: true, admin: true, cle: "t", dsf: 1, tactile: false, reserve: [202706, "vif"] });   // comme janvier : sur un écran tactile simulé, l'appli passe en mode « repos » et la course ne part pas
    await p.evaluate(() => { try { ETAT.podium = "gp"; garder(); } catch (e) { } montrerVue("trophees"); rendreTrophees(); }); await p.waitForTimeout(1500);
    await p.evaluate(() => lancerDemo()); await p.waitForSelector(".gc-att [data-gc-go]", { timeout: 15000 }).catch(() => { });
    await p.evaluate(() => { const m = document.querySelector(".gc-att [data-gc-mode='2d']"); if (m) m.click(); }); await p.waitForTimeout(300);
    await p.evaluate(() => { const g = document.querySelector(".gc-att [data-gc-go='ici']"); if (g) g.click(); }); await p.waitForFunction(() => GP_INST && GP_INST.api.enCours(), null, { timeout: 20000 }).catch(() => { });
    ok(await p.evaluate(() => !!(GP_INST && GP_INST.api.enCours() && !enPauseGP())), "(préparation) la course du mois roule sur le Podium", await p.evaluate(() => ({ inst: !!GP_INST, cours: !!(GP_INST && GP_INST.api.enCours()), pause: enPauseGP(), demo: typeof GP_DEMO !== "undefined" && GP_DEMO, att: !!document.querySelector(".gc-att"), vue: document.body.className })));
    const cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    for (const [cle, jeu] of [["202702-1", "sortileges"], ["202706-1", "vif"]]) {
      await p.evaluate(c => ouvrirSemaine(c, { apercu: true }), cle); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 15000 });
      const pause = await p.evaluate(() => ({ gp: enPauseGP(), cache: document.body.classList.contains("sem-ouvert") }));
      await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(300);
      await p.evaluate(() => { window.__IMG = []; let d = 0; const f = t => { if (d) __IMG.push(t - d); d = t; if (window.__IMG.length < 100000 && document.querySelector(".sem-ov")) requestAnimationFrame(f); }; requestAnimationFrame(f); });
      const pil = piloter(p, { jeu, stop: 12, reac: 300, vit: .9, lag: 120, tau: 80, esq: 1, seed: 2 });
      await p.waitForTimeout(9000);
      const m = await p.evaluate(() => { const v = __IMG.slice().sort((a, b) => a - b); return { images: v.length, mediane: Math.round(v[v.length >> 1] * 10) / 10, p90: Math.round(v[Math.floor(v.length * .9)]) }; });
      ok(pause.gp && pause.cache && m.mediane <= 34, jeu + " (processeur ×4, course du mois lancée) : la course se met en pause, la page derrière est cachée ; " + m.mediane + " ms par image en médiane (90 % sous " + m.p90 + " ms)", { pause, m });
      pil.catch(() => { }); await p.evaluate(() => fermerSemaine()); await p.waitForTimeout(400);
      const apres = await p.evaluate(() => ({ cache: document.body.classList.contains("sem-ouvert"), gp: enPauseGP() }));
      ok(!apres.cache && !apres.gp, jeu + " fermé : la page revient et la course reprend", apres);
    }
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    ok(!err.length, "fluidité : 0 erreur JS", err); await ctx.close(); }

  /* ================= 5 · l'aperçu admin (décembre 2026) : février jouable, rien n'est envoyé ================= */
  { sb.quand("2026-12-10 12:00");
    const { ctx, p, err, req } = await ouvrir(b, { X, session: { role: "admin" }, adminOn: true, admin: true, cle: "t" });
    await p.evaluate(() => { ouvrirReglages("regl-adm"); const d = document.getElementById("adm-apercus"); if (d) d.open = true;
      const t = document.querySelector("#adm-apercus [data-basem]"), g = t && t.closest("details.adm-groupe"); if (g) g.open = true; }); await p.waitForTimeout(300);   // v22.71 : la tuile est rangée dans le groupe « 🎮 Jeux 2027 » (replié en décembre 2026)
    await p.click("#adm-apercus [data-basem]"); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
    const mois = await p.evaluate(() => [...document.querySelectorAll(".sem-ov .sem-mois [data-sem-tab]")].map(x => x.innerText + "=" + x.dataset.semTab));
    ok(mois.join().startsWith("janv.=202701-1,févr.=202702-1"), "l'aperçu montre les mois prêts : janvier et février (puis les suivants, mars…)", mois);
    await p.evaluate(() => document.querySelector('[data-sem-tab="202702-1"]').click()); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
    const a = await p.evaluate(() => { const ov = document.querySelector(".sem-ov"); return { tabs: ov.querySelectorAll(".sem-tabs").length, h: ov.querySelector(".sem-k").textContent, jeu: ov.querySelector("h3").innerText, clas: ov.querySelector(".sem-clas").innerText }; });
    ok(!a.tabs && /Petit jeu de février · aperçu/i.test(a.h) && /sortilèges/i.test(a.jeu) && /Pilote A/.test(a.clas), "aperçu de février : 🪄 les sortilèges seuls (plus d'onglets n°1 / n°2), classement INVENTÉ", a);
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/4-apercu-admin-fevrier.png" });
    for (const [cle, jeu] of [["202702-1", "sortileges"], ["202706-1", "vif"]]) {
      if (jeu === "vif") await p.evaluate(() => { SEM_JEUX[202706] = "vif"; ouvrirSemaine("202706-1", { apercu: true }); });   // la réserve : placée pour le test
      else await p.evaluate(c => { const t = document.querySelector('[data-sem-tab="' + c + '"]'); if (t) t.click(); }, cle);
      await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
      await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(150);
      if (jeu === "sortileges") {   // 🛡️ le garde-fou de la trace (23-pj.js) : au-delà de 59 800 caractères (🔓 15/12/2026 : avant 8 800), un geste n'est ni joué ni noté
        const gf = await p.evaluate(() => { const G = document.querySelector(".sem-ov").jeu.etat(), v = Array(12).fill(0), n0 = G.gestes.length, r0 = G.E.rates;
          G.taille = 59790; const a = G.noter(v), n1 = G.gestes.length, r1 = G.E.rates; G.taille = 59700; const b = G.noter(v), n2 = G.gestes.length;
          G.taille = 0;
          return { plein: a === false && n1 === n0 && r1 === r0, place: b !== false && n2 === n0 + 1, bornes: [PJ_TRACE_GARDE, PJ_TRACE_MAX] }; });
        ok(gf.plein && gf.place && gf.bornes[0] === 59800 && gf.bornes[1] === 60000, "🛡️ garde-fou : trace presque pleine (59 790 + 26 > 59 800) → le geste n'est ni joué ni noté ; avec de la place, il l'est (serveur : 60 000)", gf);
      }
      if (jeu === "vif") {   // 🔓 15/12/2026 : le doigt ne « gèle » plus après 5 min 30 (trace de 8 800 caractères avant)
        const gq = await p.evaluate(() => { const G = document.querySelector(".sem-ov").jeu.etat(), n0 = G.gestes.length;
          G.taille = 8800; const a = G.noter([1234]), n1 = G.gestes.length; G.taille = 23488; const b = G.noter([2345]), n2 = G.gestes.length;
          G.taille = 59797; const c = G.noter([1456]), n3 = G.gestes.length; G.taille = 0;
          return { a: a !== false && n1 === n0 + 1, b: b !== false && n2 === n0 + 2, c: c === false && n3 === n2 }; });
        ok(gq.a && gq.b && gq.c, "🔓 vif d'or : à 8 800 caractères (où le doigt « gelait » vers 5 min 30) puis à 23 488 (la trace d'une partie de 15 min, robot de outils/tester-semaine.js section 15 ter), les gestes sont encore joués et notés ; à 59 797 seulement (+ 4 caractères > 59 800), plus rien", gq); }
      const r = await piloter(p, { jeu, stop: 4, reac: 300, vit: 1, lag: 150, tau: 100, esq: 1, seed: 1 });
      const fin = await p.evaluate(() => (document.querySelector(".sem-ov .sem-envoi") || {}).innerText || "");
      ok(r.fin > 0 && /Aperçu : rien n'est envoyé/.test(fin), "aperçu · " + jeu + " : jouable jusqu'au bout, « rien n'est envoyé ni gardé »", { r, fin });
    }
    const loc = await p.evaluate(() => ({ r: localStorage.getItem("versus.semRecords"), f: localStorage.getItem("versus.semFantomes"), q: localStorage.getItem("versus.semFile") }));
    ok(!req.length && !loc.r && !loc.f && !loc.q, "aperçu admin : AUCUNE requête « semaine », rien gardé sur l'appareil", { req: req.length, loc });
    ok(!err.length, "aperçu admin : 0 erreur JS", err); await ctx.close(); }
  await b.close();

  /* ================= 6 · la difficulté monte (20 parties de robots par niveau, les robots de outils/tester-semaine.js) ================= */
  { const M = sb.VS_PJ.sortileges.moteur(), V = sb.VS_PJ.vif.moteur();
    console.log("   sortilèges · ms entre deux spectres à 0, 30, 60, 120 s : " + [0, 30, 60, 120].map(s => M.intervalle(s * 1000)).join(", ") + " · descente : " + [0, 30, 60, 120].map(s => M.descente(s * 1000)).join(", "));
    ok(M.intervalle(0) > 3 * M.intervalle(120000) && M.descente(0) >= 1.5 * M.descente(150000) && M.descente(600000) >= 3600, "sortilèges : les spectres arrivent de plus en plus souvent (×3) et de plus en plus vite (×1,5), sans jamais descendre en moins de 3,6 s (le signe reste lisible)");
    const st = (bot, gr, o) => { const l = []; for (let s = 1; s <= 60; s++) l.push(bot(gr, Object.assign({ seed: s }, o)).fin / 1000); l.sort((a, b) => a - b); return Math.round(l[30]); };
    const d = { sDeb: st(X.botSortileges, G1, { vit: 2, niv: 2, reac: 1000, faux: .1 }), sMoy: st(X.botSortileges, G1, { vit: 1.3, niv: 2, reac: 550, faux: .04 }), sBon: st(X.botSortileges, G1, { vit: .95, niv: 1, reac: 350, faux: .02 }),
      vDeb: st(X.botVif, G2ref, { lag: 350, tau: 260, bruit: 9, esq: .35 }), vMoy: st(X.botVif, G2ref, { lag: 220, tau: 150, bruit: 6, esq: .7 }), vBon: st(X.botVif, G2ref, { lag: 150, tau: 100, bruit: 4, esq: .88 }) };
    console.log("   durées médianes (s) sur 60 parties (chaque partie est différente) : sortilèges débutant " + d.sDeb + ", moyen " + d.sMoy + ", bon " + d.sBon + " · vif d'or débutant " + d.vDeb + ", moyen " + d.vMoy + ", bon " + d.vBon);
    // ✍️ les formes difficiles, lues par le moteur de l'APPLI (js/pj/sortileges.js), à 3 niveaux de tremblement
    const MA = new Function("pjAlea_", bloc(lit("js/pj/sortileges.js"), "MOTEUR-SORTILEGES") + "\nreturn pjMoteurSortileges_();")(sb.pjAlea_), lu = {};
    for (const f of ["zigzag3", "zigzag4", "W", "Z", "vague2", "arche", "spirale15", "zigzag2", "V", "vague"]) { let bon = 0, n = 0;
      for (let nv = 0; nv < 3; nv++) for (let i = 0; i < 150; i++) { const c = MA.coder(X.traitForme(f, X.hasard(31337 * nv + i * 13 + f.length), nv)); if (!c) continue; n++; if (MA.reconnaitre(MA.lire([0].concat(c))) === X.SRT_SIGNE[f]) bon++; }
      lu[f] = Math.round(1000 * bon / n) / 10; }
    console.log("   lecture par l'appli (%) : " + Object.keys(lu).map(f => f + " " + lu[f]).join(" · "));
    ok(Object.values(lu).every(v => v >= 95), "l'appli lit bien les formes difficiles : zigzag à 3-4 pointes et W = éclair, Z tremblé = éclair, ∿ à 1-2 bosses = vague, spirale d'1,5 tour = spirale (≥ 95 % chacune)", lu);
    const sc = (bot, o) => { const l = []; for (let k = 1; k <= 20; k++) l.push(bot(G1, Object.assign({ seed: k }, o)).score); l.sort((a, b) => a - b); return l[10]; };
    const boucle = sc(X.botBoucle, { vit: 1, niv: 1 }), moyen = sc(X.botSortileges, { vit: 1.3, niv: 2, reac: 550, faux: .04 });
    console.log("   🔁 les 5 signes en boucle sans viser : " + boucle + " sorts (médiane) ; joueur moyen : " + moyen);
    ok(boucle * 2 <= moyen, "tracer les 5 signes en boucle sans viser ne paie pas (" + boucle + " sorts contre " + moyen + ")", { boucle, moyen });
    const R = (a, b, c) => a >= 28 && a <= 50 && b >= 48 && b <= 70 && c >= 82 && c <= 122;   // rythme demandé par Théo (05/12/2026) : ~30-40 s, ~50-65 s, ~85-110 s (tolérance 28-50, 48-70, 82-122)
    ok(R(d.sDeb, d.sMoy, d.sBon) && R(d.vDeb, d.vMoy, d.vBon), "durées : un débutant tient ~30-40 s, un moyen ~50-65 s, un bon ~85-110 s, dans les deux jeux", d); }

  console.log("\nCaptures : " + DOSSIER);
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
