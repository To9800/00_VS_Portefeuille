/* Test (05/12/2026) · 🎲 LE PETIT JEU DE MARS 2027 (univers « Le pays des merveilles »), sur la base commune (js/23-pj.js, js/pj/<id>.js).
   🎩 Le chat sous les tasses (le petit jeu de mars, du 16 à la fin du mois : suivre des yeux, puis toucher ; Théo, 05/12/2026 : un seul petit jeu
   par mois) · 🃏 Le château de cartes (toucher pour lâcher la carte qui se balance) : EN RÉSERVE (hors calendrier), son code reste testé en entier
   en le plaçant pour le test en juillet 2027. Fausses données uniquement : le serveur Google est intercepté et répond avec le VRAI code du serveur
   (app_scripts/versus, chargé dans node avec un faux Apps Script, comme outils/tester-semaine.js).
   Serveur local ouvert : python3 -m http.server 8771 &  puis  node outils-tests/tpj-mars.js
   (PORT=… autre port ; SERVEUR=… le dossier app_scripts, par défaut ../app_scripts ; CAPTURES=… le dossier des captures)
   Vérifie (oui/non) :
   0. les moteurs sont des COPIES EXACTES au serveur ; ni sin, cos, exp, pow, racine, hasard, heure ; le calendrier de mars identique ;
      règles courtes (≤ 150 caractères), en « tu », aucun nom protégé ; jamais le rouge pur contre le vert pur.
   1. rien de jouable ni de chargé avant le 8/3 (surprise à false : annoncé ; à true : ni nom ni icône), puis 🎩 seul jusqu'à la fin du mois ;
      la carte à 390 px en clair et en sombre.
   2. chaque jeu joué EN ENTIER par un pilote automatique qui touche l'écran comme un joueur, envoyé au serveur, REJOUÉ et accepté avec le
      même score ; « ▶ Jouer » visible sans défiler ; textes et bulles jamais sur la cible ni hors de la toile ; captures.
   3. triches refusées (score + 3, geste retouché) ; Firefox rejoue les mêmes parties que le serveur (même score, même milliseconde).
   4. fluidité : processeur ×4, course du mois lancée et mise en pause : médiane ≤ 34 ms par image.
   5. l'aperçu admin : onglet mars (et 🃏 de la réserve), jouables, rien n'est envoyé ; captures des moments forts (vent, carte de la Reine, sourire).
   6. la difficulté : durées de robots débutant / moyen / bon (les robots de outils/tester-semaine.js).
   0 erreur JS partout. Captures (×2) : /tmp/versus-captures/pj-mars/ */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium, firefox } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const SRV = process.env.SERVEUR || path.join(__dirname, "..", "..", "app_scripts");
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "pj-mars");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const lit = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8"), litS = f => fs.readFileSync(path.join(SRV, f), "utf8");
const ko = [], ok = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); if (!c) ko.push(m); };
const bloc = (s, n) => { const a = s.indexOf("/* <<" + n), b = s.indexOf("/* " + n + ">> */"); return a < 0 || b < 0 ? null : s.slice(a, b); };
const sansCommentaires = s => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'])\/\/.*$/gm, "$1");

/* ---------- le vrai serveur, dans node (faux Apps Script et robots, extraits de outils/tester-semaine.js) ---------- */
const TS = litS("outils/tester-semaine.js");
function serveur() {
  const src = TS.slice(TS.indexOf("const CLES"), TS.indexOf("\nlet ko")), robots = TS.slice(TS.indexOf("function hasard("), TS.indexOf("const BOT ="));
  return new Function("vm", "fs", "path", "D", "require", src + "\nconst sb = monde();\n" + robots + "\nreturn { sb, botCartes, botTasses, hasard };")(vm, fs, path, path.join(SRV, "versus"), require);
}
/** le hasard des robots, pour le pilote DANS la page */
const DESSINATEUR = TS.slice(TS.indexOf("function hasard("), TS.indexOf("/** 🥁 un joueur"));

/* ---------- l'appli à 390 px, le serveur intercepté ---------- */
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 125, genere: "2027-01-09T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202611, 1000, 0.01), ligne(202612, 1010, 0.004 + i / 1000)] })),   // comme janvier : des mois déjà passés pour l'horloge (réelle) du téléphone, sinon la course du mois ne part pas
  marche: { indices: ["S&P 500"], mois: [[202611, 0.01], [202612, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
/** un jeu de la réserve placé dans un mois pour le test (le faux serveur ; l'appli : ouvrir(…, { reserve })) */
const reserveS = (X, mois, jeu) => vm.runInContext("VS_SEM_JEUX[" + mois + "] = " + JSON.stringify(jeu) + ";", X.sb);
async function ouvrir(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: o.dsf || 2, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light", hasTouch: o.tactile !== false }), p = await ctx.newPage(), err = [], req = [];
  p.on("pageerror", e => err.push(e.message + " @ " + String(e.stack || "").split("\n").slice(1, 3).join(" ").trim())); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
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
  await p.addScriptTag({ content: DESSINATEUR + "\nwindow.hasardPilote = hasard; window.gaussPilote = gauss;" });
  if (!o.admin) { await p.evaluate(async ms => { SEM_DECAL = ms - Date.now(); await chargerSemaine(0); }, X.sb.vsSemMs_()); await p.waitForTimeout(300); }
  return { ctx, p, err, req };
}
const jouerVisible = p => p.evaluate(() => { const v = document.querySelector(".sem-ov .avj-voile"), b = v && v.querySelector("[data-semj='go']"); if (!b) return false; const rv = v.getBoundingClientRect(), rb = b.getBoundingClientRect(); return rb.top >= rv.top && rb.bottom <= rv.bottom && v.scrollTop === 0 && rb.bottom <= innerHeight; });
const podium = async p => { await p.evaluate(() => { document.querySelectorAll(".revel, .regles, .tuto, .bulle-portrait, .ba, .nvs").forEach(x => x.remove()); try { ETAT.podium = "gp"; GP_ETAPE = null; garder(); } catch (e) { } montrerVue("trophees"); rendreTrophees(); }); await p.waitForTimeout(900); };
const debordement = p => p.evaluate(() => { const l = []; if (document.documentElement.scrollWidth > innerWidth + 1) l.push("page " + document.documentElement.scrollWidth);
  document.querySelectorAll(".sem-bloc *, .sem-ov *").forEach(e => { const r = e.getBoundingClientRect(); if (r.width && (r.right > innerWidth + 1 || r.left < -1)) l.push(e.className || e.tagName); }); return l.slice(0, 6); });
const carte = p => p.evaluate(() => { const el = document.querySelector(".sem-bloc"); return el ? [...el.querySelectorAll(".sem-l li")].map(li => ({ t: li.innerText.replace(/\s+/g, " "), jouer: !!li.querySelector("[data-sem-jouer]") })) : null; });

/** 🤖 le pilote automatique, DANS la page : il regarde l'écran (l'état du jeu) et touche la toile comme un joueur.
    Château de cartes : il vise le milieu de l'étage du dessus (vent estimé à ±vent %), lâche avec une erreur d'environ sig ms ; la carte de la
    Reine, il attend de la voir de face ; après stop s, il lâche la carte au plus loin (la partie finit). Chat sous les tasses : il suit la tasse
    (il la perd parfois : err), voit le sourire, touche reac à reac + 300 ms après l'arrêt ; après stop s, il touche une mauvaise tasse.
    Il note aussi tout texte ou bulle posé sur la cible ou hors de la toile (viol). */
const piloter = (p, o) => p.evaluate(o => new Promise(fin => {
  const ov = document.querySelector(".sem-ov"), h = ov.jeu, cv = ov.querySelector("canvas"), M = h.moteur(), r = hasardPilote(o.seed || 3), viol = [];
  const ev = (type, x, y) => { const b = cv.getBoundingClientRect(); cv.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, clientX: b.left + x * b.width / 320, clientY: b.top + y * b.height / 400, pointerType: "touch", pointerId: 7, isPrimary: true })); };
  let plan = null, G0 = null;
  function image() {
    // la fenêtre fermée (fermerSemaine) ou une autre partie : le pilote s'arrête tout de suite (jamais de toucher dans le vide)
    if (!ov.isConnected || !cv.isConnected) return fin({ arrete: true, score: -1, fin: 0, gestes: 0, vies: -1, viol: viol.slice(0, 5), E: {} });
    let G = null; try { G = h.etat(); } catch (e) { G = null; }
    if (G0 && G !== G0) return fin({ arrete: true, score: -1, fin: 0, gestes: 0, vies: -1, viol: viol.slice(0, 5), E: {} });
    if (!G || !G.E) return requestAnimationFrame(image); if (G.enJeu) G0 = G;
    if (G.fin) return fin({ score: G.E.score, fin: G.E.fin, gestes: G.gestes.length, vies: G.E.vies, viol: viol.slice(0, 5), E: o.jeu === "cartes" ? { n: G.E.n, parfaits: G.E.parfaits, royales: G.E.royales } : { trouves: G.E.trouves, k: (G.E.prec || G.E.m).k + 1 } });
    if (G.enJeu) { const E = G.E, t = E.t, joue = t < o.stop * 1000, V = G.V;
      if (o.jeu === "cartes") {
        if (V.msg && G.horloge - V.msg.h < .8) { const haut = PJC.TABLE_Y - E.n * PJC.FH + V.cam, y = Math.min(386, haut + 30), l = V.msg.txt.length * 7.6 + 22; if (y - 12 < haut + PJC.FH || y + 12 > 400 || l > 316) viol.push({ msg: V.msg.txt, y, haut }); }
        if (!E.chute && t >= E.tc) {
          if (!plan || plan.cle !== E.tc) {
            const t0 = Math.max(t, E.tc + o.reac), mid = (E.a + E.b) / 2, rn = M.reine(E.n), ve = E.vent * (1 + gaussPilote(r) * o.vent);
            let best = null, proche = null, loin = null, prev = M.x(E, t0) + ve - mid;
            for (let u = t0 + 1; u < t0 + E.P * (rn ? 6 : 2.2); u++) { const d = M.x(E, u) + ve - mid;
              if ((d >= 0) !== (prev >= 0)) { const f = rn ? M.face(E, u) : 1; if (!best || f > best.f + .05) { best = { t: u, f }; if (!rn || f > .95) break; } }
              if (!proche || Math.abs(d) < proche.d) proche = { t: u, d: Math.abs(d) }; if (!loin || Math.abs(d) > loin.d) loin = { t: u, d: Math.abs(d) }; prev = d; }
            best = !joue ? loin : best || proche; plan = { cle: E.tc, t: best.t + gaussPilote(r) * o.sig };
          }
          if (t >= plan.t - 8) { ev("pointerdown", 160, 300); ev("pointerup", 160, 300); plan.t = Infinity; }
        }
      } else {
        const m = E.m;
        if (V.msg && G.horloge - V.msg.h < 1) { const rv = E.rep && E.prec && E.t < E.rep.t + 1100, S = tassesEtat(rv ? E.prec : m, rv ? E.prec.Tc : E.t); if (S.l.some(q => q.y + 6 > 336)) viol.push({ msg: V.msg.txt, y: Math.max(...S.l.map(q => q.y)) }); }
        if (!E.finA && t >= m.Tc && (!plan || plan.T0 !== m.T0)) {
          const N = m.N, x = Math.pow(420 / m.D, 2.5) * (1 + (N - 3) * .25);
          let b = m.mode === 0 ? m.depart : m.mode === 1 ? (r() < .97 ? m.depart : Math.floor(r() * N)) : -1;
          for (let s = 0; s < m.pas.length; s++) { const P = m.pas[s];
            if (m.mode === 2 && s === Math.floor(m.pas.length / 2)) { if (r() < .95) b = P.avant.indexOf(m.chat); else if (b < 0) b = Math.floor(r() * N); }
            if (b < 0) continue; const dbl = P.paires.length > 1;
            for (const q of P.paires) if (q[0] === b || q[1] === b) { if (r() >= o.err * x * (dbl ? 1.5 : 1)) b = q[0] === b ? q[1] : q[0]; break; } }
          if (b < 0) b = Math.floor(r() * N); if (!joue) b = (m.place + 1) % N;
          plan = { T0: m.T0, t: m.Tc + o.reac + r() * 300, b, fait: false };
        }
        if (plan && plan.T0 === m.T0 && !plan.fait && t >= plan.t) { plan.fait = true; const P = tassesPlaces(m.N); ev("pointerdown", P.x[plan.b], PJT.Y - 20); ev("pointerup", P.x[plan.b], PJT.Y - 20); }
      } }
    requestAnimationFrame(image);
  }
  requestAnimationFrame(image);
}), o);
/** ⏩ pour les captures de l'aperçu : la partie avancée d'un coup (poses parfaites / bonnes tasses) jusqu'à un moment fort */
const avancerVers = (p, o) => p.evaluate(o => { const G = document.querySelector(".sem-ov").jeu.etat(), E = G.E, M = G.M || document.querySelector(".sem-ov").jeu.moteur();
  if (o.jeu === "cartes") { while (E.n < o.n && !E.fini) { let b = E.tc, bd = 1e9; for (let u = E.tc; u < E.tc + 4000; u++) { const d = Math.abs(M.x(E, u) + E.vent - (E.a + E.b) / 2) + (M.reine(E.n) ? (1 - M.face(E, u)) * 300 : 0); if (d < bd) { bd = d; b = u; } }
      M.geste(E, [b + (o.decal || 0)]); M.avancer(E, b + (o.decal || 0) + M.CHUTE); }
    const t = E.tc + (o.dans || 400); E.t = t; G.t = t / 1000; }
  else { while (E.m.k < o.k && !E.finA) { const t = E.m.Tc + 5; M.avancer(E, t); M.geste(E, [t, E.m.place]); }
    const m = E.m, tri = m.pas.find(x => x.paires.length > 2), vg = m.pas.slice().reverse().find(x => (x.peintes || []).length >= (o.toutes ? m.N : 2));
    const db = m.pas.find(x => x.paires.length > 1) || m.pas[1], t = o.quand === "triple" && tri ? tri.t0 + Math.round(tri.d / 2) : o.quand === "vague" && vg ? vg.t0 + vg.d + Math.round(vg.rep * .75) : o.quand === "indice" ? m.th + Math.min(250, m.ind - 80) : o.quand === "montre" ? m.T0 + 500 : o.quand === "double" ? db.t0 + Math.round(db.d / 2) : m.Tm + Math.round(m.pas[0].d * 1.5); E.t = t; G.t = t / 1000;
    if (o.fige) { const T = G.t; Object.defineProperty(G, "t", { get: () => T, set: () => { }, configurable: true }); } }   // 📸 l'image figée à cet instant (un échange ne dure que 0,28 s : sinon la capture arrive trop tard)
  return true; }, o);

(async () => {
  /* ================= 0 · copies exactes, calendrier, textes ================= */
  const app = { c: lit("js/pj/cartes.js"), t: lit("js/pj/tasses.js"), base: lit("js/23-pj.js"), sem: lit("js/17-semaine.js") }, srv = { c: litS("versus/PJ_Cartes.js"), t: litS("versus/PJ_Tasses.js"), sem: litS("versus/Semaine.js") };
  ok(bloc(app.c, "MOTEUR-CARTES") && bloc(app.c, "MOTEUR-CARTES") === bloc(srv.c, "MOTEUR-CARTES"), "🃏 le moteur du château de cartes est une copie EXACTE dans le serveur (versus/PJ_Cartes.js)");
  ok(bloc(app.t, "MOTEUR-TASSES") && bloc(app.t, "MOTEUR-TASSES") === bloc(srv.t, "MOTEUR-TASSES"), "🎩 le moteur du chat sous les tasses est une copie EXACTE dans le serveur (versus/PJ_Tasses.js)");
  ok(bloc(app.base, "PJ-COMMUN") === bloc(srv.sem, "PJ-COMMUN"), "la base commune reste une copie exacte (Semaine.js)");
  const moteurs = sansCommentaires(bloc(app.c, "MOTEUR-CARTES") + "\n" + bloc(app.t, "MOTEUR-TASSES"));
  ok(!/Math\.(sin|cos|tan|atan2?|exp|pow|hypot|log|sqrt|cbrt|random)\b|\*\*|Date\.now|performance\./.test(moteurs), "moteurs : ni sin, cos, exp, pow, racine, hasard du système ni heure (le même calcul sur tous les téléphones et au serveur)");
  const jeuxA = (app.sem.match(/const SEM_JEUX = ([^;]+);/) || [])[1].replace(/["'\s]/g, ""), jeuxS = (srv.sem.match(/const VS_SEM_JEUX = ([^;]+);/) || [])[1].replace(/["'\s]/g, "");
  ok(jeuxA === jeuxS && /202703:tasses[,}]/.test(jeuxA) && !/cartes/.test(jeuxA), "calendrier identique appli / serveur : mars 2027 = 🎩 le chat sous les tasses (un seul petit jeu) ; 🃏 le château de cartes en réserve (hors calendrier)", { jeuxA, jeuxS });
  ok(/EN RÉSERVE/.test(app.c.split("\n")[0]) && /EN RÉSERVE/.test(srv.c.split("\n").slice(0, 4).join(" ")), "🃏 le château de cartes est gardé en réserve (code appli et serveur intacts, marqués « EN RÉSERVE »)");
  ok(/pjEnregistrer\("cartes"/.test(app.c) && /pjEnregistrer\("tasses"/.test(app.t) && /VS_PJ\.cartes\s*=/.test(srv.c) && /VS_PJ\.tasses\s*=/.test(srv.t), "chaque jeu s'enregistre (appli : pjEnregistrer, serveur : VS_PJ)");
  ok(!/js\/pj\//.test(lit("index.html")), "les jeux de mars ne sont pas dans index.html : chargés à la demande seulement");
  ok(!/#(?:f00|ff0000|0f0|00ff00)\b/i.test(app.c + app.t), "couleurs : jamais le rouge pur contre le vert pur ; réussi / raté se distinguent aussi par la forme et le texte (✓ ✗ ★)");
  const tout = app.c + app.t + srv.c + srv.t;
  ok(!/Alice|Cheshire|Wonderland|Lapin blanc|Chapelier fou|Mad Hatter|Disney|Reine de c(œ|oe)ur/i.test(tout), "aucun nom de personnage ou de lieu protégé (la Reine, le chat, le goûter : des noms génériques)");
  ok(/cartes: \{ nom: "Le château de cartes", ico: "🃏"/.test(app.base) && /tasses: \{ nom: "Le chat sous les tasses", ico: "🎩"/.test(app.base), "catalogue (PJ_CAT) : 🃏 Le château de cartes, 🎩 Le chat sous les tasses");

  /* ================= le monde ================= */
  // 🃏 le château de cartes (réserve) se joue pour le test en juillet (202707-1) ; sa difficulté se mesure sur sa graine de référence « 202703-1 » (celle de son réglage)
  const X = serveur(), sb = X.sb, G1 = sb.pjGraine_("cartes", "202707-1", "", false), G1ref = sb.pjGraine_("cartes", "202703-1", "", false), G2 = sb.pjGraine_("tasses", "202703-1", "", false);
  const b = await chromium.launch();

  /* ================= 1 · rien avant le 8 : annoncés (surprise à false) ou surprises (à true), rien de chargé ================= */
  sb.quand("2027-03-03 10:00");
  { const { ctx, p, err, req } = await ouvrir(b, { X, session: { role: "perso", nom: "Clément" } });
    await podium(p);
    const c0 = await carte(p), pj0 = await p.evaluate(() => [...document.scripts].filter(s => /js\/pj\//.test(s.src)).length);
    ok(c0 && c0.length === 2 && /sortilèges/i.test(c0[0].t) && /chat sous les tasses/i.test(c0[1].t) && /ouvre le lundi 8 mars/.test(c0[1].t) && !/cartes/i.test(c0.map(l => l.t).join(" ")) && c0.every(l => !l.jouer) && !pj0,
      "le 3 mars (réglage 🎁 surprise à false) : 🪄 février (fini) puis 🎩 le petit jeu de mars annoncé avec son nom et « 🔒 ouvre le … », pas jouable, rien de chargé", c0);
    await p.locator(".sem-bloc").screenshot({ path: DOSSIER + "/0-carte-3-mars-annonce.png" });
    sb.surprise(true); await p.evaluate(async () => { SEM_SURPRISE = true; await chargerSemaine(0); majVuesSemaine(); }); await p.waitForTimeout(300);
    const c = await carte(p), r = await p.evaluate(() => ({ ov: !!ouvrirSemaine("202703-1"), pj: [...document.scripts].filter(s => /js\/pj\//.test(s.src)).length, txt: document.body.innerText }));
    ok(c && c.length === 2 && /Petit jeu surprise/.test(c[1].t) && !c[1].jouer && !/cartes|tasses|🃏|🎩/i.test(c.map(l => l.t).join(" ")), "le 3 mars (surprise à true) : le petit jeu de mars est une surprise 🎁 (ni nom ni icône)", c);
    ok(!r.ov && !r.pj && !/château de cartes|chat sous les tasses/i.test(r.txt), "le 3 mars (surprise à true) : il ne s'ouvre pas (même en forçant), aucun fichier js/pj/ chargé, son nom n'est nulle part à l'écran", { ov: r.ov, pj: r.pj });
    ok(!req.some(x => /cartes|tasses/.test(JSON.stringify(x))), "le 3 mars : rien n'est demandé au serveur sur ces jeux");
    await p.locator(".sem-bloc").screenshot({ path: DOSSIER + "/0-carte-3-mars-surprises.png" }); sb.surprise(false);
    ok(!err.length, "3 mars : 0 erreur JS", err); await ctx.close(); }

  sb.quand("2027-03-17 10:00");

  /* ================= 1 bis · le 9 mars : la carte, 390 px clair et sombre ================= */
  for (const sombre of [false, true]) {
    const { ctx, p, err } = await ouvrir(b, { X, session: { role: "perso", nom: "Clément" }, sombre });
    await podium(p);
    if (sombre) { sb.surprise(true); await p.evaluate(async () => { SEM_SURPRISE = true; await chargerSemaine(0); majVuesSemaine(); }); await p.waitForTimeout(300); }
    const c = await carte(p);
    ok(c && c.length === 1 && /chat sous les tasses/i.test(c[0].t) && !/n°|cartes|surprise/i.test(c[0].t) && /du lun\. 8 mars au mer\. 31 mars/.test(c[0].t) && c[0].jouer,
      "le 9 mars (" + (sombre ? "sombre, surprise à true" : "clair, surprise à false") + ") : une seule ligne, 🎩 le chat sous les tasses jouable (du 16 à la fin du mois)", c);
    sb.surprise(false);
    ok(!(await debordement(p)).length, "carte 390 px " + (sombre ? "sombre" : "clair") + " : rien ne déborde", await debordement(p));
    await p.locator(".sem-bloc").screenshot({ path: DOSSIER + "/1-carte-9-mars-" + (sombre ? "sombre" : "clair") + ".png" });
    ok(!err.length, "carte (" + (sombre ? "sombre" : "clair") + ") : 0 erreur JS", err); await ctx.close();
  }

  /* ================= 2 · 🎩 le chat sous les tasses (le petit jeu de mars, le 20 mars), joué en entier ================= */
  sb.quand("2027-03-16 09:00");
  { const pk = X.botTasses(G2, { err: .04, sourire: .95, indice: .85, seed: 4 });
    const d = sb.post("k", { action: "semaine", op: "debut", jeu: "tasses" }); sb.avance(Math.ceil(pk.fin / 1000) + 2);
    const r = sb.post("k", { action: "semaine", op: "partie", jeu: "tasses", jeton: d.jeton, score: pk.score, duree: Math.round(pk.fin / 10) / 100, trace: sb.pjCoder_(pk.g, 2) });
    ok(r.ok, "(préparation) Kévin : une partie honnête du chat sous les tasses (" + pk.score + " trouvailles)", r); }
  sb.quand("2027-03-20 18:00");
  let traceT = null;
  for (const sombre of [true, false]) {
    const reponses = [], { ctx, p, err } = await ouvrir(b, { X, session: { role: "perso", nom: "Clément" }, reponses, sombre });
    await podium(p);
    const c = await carte(p);
    ok(c && c.length === 1 && /chat sous les tasses/i.test(c[0].t) && c[0].jouer, "le 20 mars : une seule ligne, 🎩 le chat sous les tasses se joue", c);
    await p.click("[data-sem-jouer='202703-1']"); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
    const intro = await p.evaluate(() => ({ h: document.querySelector(".sem-ov .sem-k").innerText, regles: [...document.querySelectorAll(".sem-ov .pj-regles li")].map(x => x.innerText) }));
    ok(/Petit jeu de mars/i.test(intro.h) && !/n°/.test(intro.h) && intro.regles.length >= 3 && intro.regles.length <= 5 && intro.regles.every(r => r.length <= 150 && !/\bvous\b/i.test(r)), "intro du chat sous les tasses (" + (sombre ? "sombre" : "clair") + ") : « Petit jeu de mars », " + intro.regles.length + " règles courtes, en « tu »", intro);
    ok(!(await debordement(p)).length, "intro à 390 px : rien ne déborde");
    ok(await jouerVisible(p), "intro (chat sous les tasses) : « ▶ Jouer » visible sans faire défiler");
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/3-tasses-1-intro-" + (sombre ? "sombre" : "clair") + ".png" });
    if (!sombre) { ok(!err.length, "chat sous les tasses (clair) : 0 erreur JS", err); await ctx.close(); continue; }
    await p.click(".sem-ov [data-semj='go']");
    await p.waitForFunction(() => { const G = document.querySelector(".sem-ov").jeu.etat(); return G && G.enJeu; }, null, { timeout: 8000 });
    await p.waitForTimeout(900); await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/3-tasses-2-le-chat.png" });
    const pil = piloter(p, { jeu: "tasses", stop: 50, reac: 450, err: .02, seed: 9 });
    await p.waitForFunction(() => { const E = document.querySelector(".sem-ov").jeu.etat().E, m = E.m; return m.k >= 1 && E.t > m.Tm + m.D * .4 && E.t < m.Tc; }, null, { timeout: 30000 }).catch(() => { });
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/3-tasses-3-melange.png" });
    await p.waitForFunction(() => { const E = document.querySelector(".sem-ov").jeu.etat().E; return E.rep && E.t - E.rep.t < 600 && E.t - E.rep.t > 200; }, null, { timeout: 30000 }).catch(() => { });
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/3-tasses-4-trouve.png" });
    const pt = await pil;
    ok(!pt.viol.length, "chat sous les tasses : le mot (✓, ✗) toujours sous la table, jamais sur une tasse", pt.viol);
    // 🎩 05/12/2026 : tasses plus dures dès la 1re manche (manches plus longues) → moins de trouvailles en 50 s, c'est voulu
    ok(pt.fin > 50000 && pt.vies === 0 && pt.score >= 3, "partie finie après " + (pt.fin / 1000).toFixed(1) + " s (le pilote se trompe exprès à 50 s) : " + pt.score + " trouvailles, jusqu'à la manche " + pt.E.k + ", " + pt.gestes + " touchers", pt);
    await p.waitForFunction(() => /record|enregistré|reste/i.test((document.querySelector(".sem-ov .sem-envoi") || {}).innerText || ""), null, { timeout: 15000 }).catch(() => { });
    const env = reponses.filter(x => x.c.op === "partie").pop(); traceT = env && env.c;
    ok(env && env.rep.ok && env.c.score === pt.score, "chat sous les tasses : rejoué par le serveur (mêmes touchers) et accepté avec le même score (" + pt.score + ", " + (env ? env.c.trace.length : 0) + " caractères de gestes)", env && env.rep.message);
    const finTxt = await p.evaluate(() => document.querySelector(".sem-ov .avj-voile").innerText.replace(/\s+/g, " "));
    ok(/trouvailles?/.test(finTxt) && /manche/.test(finTxt) && /Rejouer/.test(finTxt), "écran de fin : trouvailles, manche atteinte, 🔁 Rejouer", finTxt);
    ok(!(await debordement(p)).length, "écran de fin (sombre) à 390 px : rien ne déborde");
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/3-tasses-5-fin.png" });
    const d = sb.post("c", { action: "semaine", op: "debut", jeu: "tasses" }); sb.avance(Math.ceil(env.c.duree) + 2);
    const tr = sb.post("c", { action: "semaine", op: "partie", jeu: "tasses", jeton: d.jeton, score: env.c.score + 3, duree: env.c.duree, trace: env.c.trace });
    ok(!tr.ok && /rejouée/.test(tr.message), "la même partie avec 3 trouvailles de plus : refusée par le serveur", tr);
    const g = sb.pjLire_(env.c.trace, 2, 9000).map((x, k) => k === 2 ? [x[0], (x[1] + 1) % 3] : x);
    const d2 = sb.post("c", { action: "semaine", op: "debut", jeu: "tasses" }); sb.avance(Math.ceil(env.c.duree) + 2);
    const tr2 = sb.post("c", { action: "semaine", op: "partie", jeu: "tasses", jeton: d2.jeton, score: env.c.score, duree: env.c.duree, trace: sb.pjCoder_(g, 2) });
    ok(!tr2.ok, "la même partie avec une autre tasse touchée (même score annoncé) : refusée", tr2);
    ok(!err.length, "chat sous les tasses : 0 erreur JS", err); await ctx.close();
  }

  /* ================= 2 bis · 🃏 le château de cartes (EN RÉSERVE : placé pour le test en juillet 2027, appli et serveur), joué en entier ================= */
  reserveS(X, 202707, "cartes");
  sb.quand("2027-07-16 09:00");
  { const pk = X.botCartes(G1, { sig: 40, reac: 450, vent: .4, lapse: .04, seed: 4 });
    const d = sb.post("k", { action: "semaine", op: "debut", jeu: "cartes" }); sb.avance(Math.ceil(pk.fin / 1000) + 2);
    const r = sb.post("k", { action: "semaine", op: "partie", jeu: "cartes", jeton: d.jeton, score: pk.score, duree: Math.round(pk.fin / 10) / 100, trace: sb.pjCoder_(pk.g, 1) });
    ok(r.ok, "(préparation) Kévin : une partie honnête du château de cartes (" + pk.score + " étages) au serveur", r); }
  sb.quand("2027-07-17 10:00");
  let traceC = null;
  for (const sombre of [false, true]) {
    const reponses = [], { ctx, p, err, req } = await ouvrir(b, { X, session: { role: "perso", nom: "Clément" }, reponses, sombre, reserve: [202707, "cartes"] });
    await podium(p);
    await p.click("[data-sem-jouer='202707-1']"); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
    const charges = await p.evaluate(() => [...document.scripts].filter(s => /js\/pj\//.test(s.src)).map(s => s.src.replace(/^.*\/js/, "js")));
    ok(charges.length === 1 && /^js\/pj\/cartes\.js\?v=/.test(charges[0]), "le jeu est chargé à la demande (js/pj/cartes.js), et lui seul", charges);
    await p.waitForFunction(() => { const z = document.querySelector(".sem-ov .avj-fant"); return z && !z.hidden && /Aucun/.test(z.innerText); }, null, { timeout: 5000 }).catch(() => { });
    const intro = await p.evaluate(() => { const v = document.querySelector(".sem-ov .avj-voile"); return { h: document.querySelector(".sem-ov .sem-k").innerText, regles: [...v.querySelectorAll(".pj-regles li")].map(x => x.innerText), f: v.querySelector(".avj-fant").innerText.replace(/\s+/g, " "), fh: v.querySelector(".avj-fant").hidden }; });
    ok(/Petit jeu de juillet/i.test(intro.h) && intro.regles.length >= 3 && intro.regles.length <= 5 && intro.regles.every(r => r.length <= 150) && intro.regles.every(r => !/\bvous\b/i.test(r)), "intro (" + (sombre ? "sombre" : "clair") + ") : « Petit jeu de juillet », " + intro.regles.length + " règles courtes (≤ 150 caractères), en « tu »", intro);
    if (!sombre) ok(!intro.fh && /Kévin/.test(intro.f) && /Aucun/.test(intro.f), "intro : le choix des fantômes (👑 Kévin · Aucun…)", intro.f);
    ok(!(await debordement(p)).length, "intro à 390 px : rien ne déborde", await debordement(p));
    ok(await jouerVisible(p), "intro : « ▶ Jouer » visible sans faire défiler");
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/2-cartes-1-intro-" + (sombre ? "sombre" : "clair") + ".png" });
    if (sombre) { ok(!err.length, "château de cartes (sombre) : 0 erreur JS", err); await ctx.close(); continue; }
    await p.click(".sem-ov [data-semj='go']");
    await p.waitForFunction(() => { const G = document.querySelector(".sem-ov").jeu.etat(); return G && G.enJeu; }, null, { timeout: 8000 });
    ok(req.some(c => c.op === "debut" && c.jeu === "cartes"), "« Jouer » demande d'abord un jeton de départ au serveur");
    await p.waitForTimeout(700); await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/2-cartes-2-depart.png" });
    const pil = piloter(p, { jeu: "cartes", stop: 45, reac: 400, sig: 30, vent: .3, seed: 5 });
    await p.waitForFunction(() => { const G = document.querySelector(".sem-ov").jeu.etat(); return G.E.n >= 6 && G.E.chute; }, null, { timeout: 40000 }).catch(() => { });
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/2-cartes-3-chute.png" });
    const m1 = await p.evaluate(() => { const E = document.querySelector(".sem-ov").jeu.etat().E; return { n: E.n, score: E.score, parfaits: E.parfaits, vies: E.vies }; });
    await p.waitForFunction(() => { const G = document.querySelector(".sem-ov").jeu.etat(); return G.E.n >= 14 && !G.E.chute; }, null, { timeout: 60000 }).catch(() => { });
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/2-cartes-4-vent.png" });
    const pc = await pil;
    ok(m1.n >= 6 && m1.vies >= 2, "le pilote lâche les cartes au doigt : " + m1.n + " étages (" + m1.parfaits + " parfaits)", m1);
    ok(pc.fin > 45000 && pc.vies === 0 && pc.score >= 20, "partie finie après " + (pc.fin / 1000).toFixed(1) + " s (le pilote lâche au plus loin à 45 s) : " + pc.score + " étages comptés, " + pc.E.parfaits + " parfaits, " + pc.E.royales + " royales, " + pc.gestes + " touchers", pc);
    ok(!pc.viol.length, "château de cartes : les mots (★, ✓, ✗) toujours sous l'étage du dessus, dans la toile ; jamais sur la carte ni sur l'étage visé", pc.viol);
    await p.waitForFunction(() => /record|enregistré|reste/i.test((document.querySelector(".sem-ov .sem-envoi") || {}).innerText || ""), null, { timeout: 15000 }).catch(() => { });
    const env = reponses.filter(x => x.c.op === "partie").pop(); traceC = env && env.c;
    ok(env && env.rep.ok && env.c.score === pc.score && env.rep.semaines.some(w => w.cle === "202707-1" && w.classement.some(x => x.nom === "Clément" && x.score === pc.score)), "envoyée au serveur, REJOUÉE (mêmes instants des touchers) et acceptée avec le même score (" + pc.score + ")", env && { c: { score: env.c.score, duree: env.c.duree, n: (env.c.trace || "").length }, rep: env.rep.message || env.rep });
    const finTxt = await p.evaluate(() => document.querySelector(".sem-ov .avj-voile").innerText.replace(/\s+/g, " "));
    ok(/Plus de vies/.test(finTxt) && /étages?/i.test(finTxt) && /parfaite/.test(finTxt) && /Rejouer/.test(finTxt) && /✅/.test(finTxt), "écran de fin : le score, le bilan (étages, parfaites, royales), le mot du serveur, 🔁 Rejouer", finTxt);
    ok(!(await debordement(p)).length, "écran de fin à 390 px : rien ne déborde");
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/2-cartes-5-fin.png" });
    const d = sb.post("c", { action: "semaine", op: "debut", jeu: "cartes" }); sb.avance(Math.ceil(env.c.duree) + 2);
    const tr = sb.post("c", { action: "semaine", op: "partie", jeu: "cartes", jeton: d.jeton, score: env.c.score + 3, duree: env.c.duree, trace: env.c.trace });
    ok(!tr.ok && /rejouée/.test(tr.message), "la même partie avec 3 étages de plus : refusée par le serveur", tr);
    const g0 = sb.pjLire_(env.c.trace, 1, 9000); let g = null;   // un toucher décalé, choisi pour que la partie rejouée change (un décalage sans effet n'est pas une triche)
    for (let k = 4; k < g0.length - 1 && !g; k++) for (const dec of [40, 70, 110]) { const h = g0.map((x, i) => i === k ? [Math.min(x[0] + dec, g0[k + 1][0] - 1)] : x), R = sb.pjRejouer_(sb.VS_PJ.cartes.moteur, G1, h, 900000); if (R.score !== env.c.score) { g = h; break; } }
    ok(!!g, "(préparation) un toucher décalé de quelques dizaines de ms change la partie rejouée");
    const d2 = sb.post("c", { action: "semaine", op: "debut", jeu: "cartes" }); sb.avance(Math.ceil(env.c.duree) + 2);
    const tr2 = sb.post("c", { action: "semaine", op: "partie", jeu: "cartes", jeton: d2.jeton, score: env.c.score, duree: env.c.duree, trace: sb.pjCoder_(g, 1) });
    ok(!tr2.ok, "la même partie avec un toucher retardé de quelques dizaines de ms (même score annoncé) : refusée", tr2);
    ok(!err.length, "château de cartes : 0 erreur JS", err); await ctx.close();
  }

  /* ================= 2 ter · ⏸️ une partie laissée en pause plus de 1 h 55 : finie proprement, rien d'envoyé (le serveur refuserait le départ) ================= */
  { const reponses = [], { ctx, p, err, req } = await ouvrir(b, { X, session: { role: "perso", nom: "Clément" }, reponses, reserve: [202707, "cartes"] });
    await podium(p);
    await p.click("[data-sem-jouer='202707-1']"); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
    await p.click(".sem-ov [data-semj='go']");
    await p.waitForFunction(() => { const G = document.querySelector(".sem-ov").jeu.etat(); return G && G.enJeu; }, null, { timeout: 8000 });
    await p.waitForTimeout(1500); const n0 = req.filter(c => c.op === "partie").length, rec0 = await p.evaluate(() => localStorage.getItem("versus.semRecords"));
    // l'appli passe en arrière-plan, et revient 1 h 56 plus tard (l'heure de départ notée est reculée d'autant)
    await p.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); document.dispatchEvent(new Event("visibilitychange")); });
    await p.waitForTimeout(300);
    await p.evaluate(() => { const G = document.querySelector(".sem-ov").jeu.etat(); G.parti -= 116 * 60 * 1000; delete document.hidden; document.dispatchEvent(new Event("visibilitychange")); });
    await p.waitForTimeout(600);
    const r = await p.evaluate(() => { const G = document.querySelector(".sem-ov").jeu.etat(), v = document.querySelector(".sem-ov .avj-voile"); return { fin: G.fin, enJeu: G.enJeu, voile: !v.hidden, txt: v.innerText.replace(/\s+/g, " "), rec: localStorage.getItem("versus.semRecords") }; });
    await p.waitForTimeout(800);
    ok(r.fin && !r.enJeu && r.voile && /⏸️/.test(r.txt) && /Partie trop longue en pause : elle ne compte pas, relance-la/.test(r.txt) && /Rejouer/.test(r.txt) && req.filter(c => c.op === "partie").length === n0 && r.rec === rec0,
      "⏸️ partie laissée en pause plus de 1 h 55 : au retour, elle finit proprement (« Partie trop longue en pause : elle ne compte pas, relance-la », 🔁 Rejouer), rien d'envoyé ni gardé", r);
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/2-cartes-6-pause-trop-longue.png" });
    await p.click(".sem-ov [data-semj='go']");
    const re = await p.waitForFunction(() => { const G = document.querySelector(".sem-ov").jeu.etat(); return G && G.enJeu && !G.fin; }, null, { timeout: 8000 }).then(() => true).catch(() => false);
    ok(re && req.filter(c => c.op === "debut" && c.jeu === "cartes").length >= 2, "⏸️ puis 🔁 Rejouer : une nouvelle partie part (nouveau départ demandé au serveur)");
    ok(!err.length, "⏸️ pause trop longue : 0 erreur JS", err); await ctx.close(); }

  /* ================= 3 · Firefox : même moteur, même score que le serveur ================= */
  { let fb = null; try { fb = await firefox.launch(); } catch (e) { fb = null; }
    if (!fb) console.log("INFO Firefox n'est pas installé sur cette machine : vérification Firefox sautée (à refaire là où il l'est)");
    else { const ctx = await fb.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(), err = []; p.on("pageerror", e => err.push(e.message));
      await p.setContent("<!doctype html><meta charset=utf-8><body></body>");
      await p.addScriptTag({ content: bloc(app.base, "PJ-COMMUN") + "\n" + bloc(app.c, "MOTEUR-CARTES") + "\n" + bloc(app.t, "MOTEUR-TASSES") + "\nwindow.R=pjRejouer_;window.L=pjLire_;window.GR=pjGraine_;window.MC=pjMoteurCartes_;window.MT=pjMoteurTasses_;" });
      const ff = await p.evaluate(([tc, tt]) => { const a = R(MC, GR("cartes", "202707-1", "", false), L(tc, 1, 9000), 900000), b = R(MT, GR("tasses", "202703-1", "", false), L(tt, 2, 9000), 900000); return { c: [a.score, a.fin], t: [b.score, b.fin] }; }, [traceC ? traceC.trace : "", traceT ? traceT.trace : ""]);
      const sC = sb.pjRejouer_(sb.VS_PJ.cartes.moteur, G1, sb.pjLire_(traceC ? traceC.trace : "", 1, 9000), 900000), sT = sb.pjRejouer_(sb.VS_PJ.tasses.moteur, G2, sb.pjLire_(traceT ? traceT.trace : "", 2, 9000), 900000);
      ok(traceC && traceT && ff.c[0] === sC.score && ff.c[1] === sC.fin && ff.t[0] === sT.score && ff.t[1] === sT.fin, "Firefox et le serveur rejouent les parties du pilote : même score, même milliseconde (cartes " + ff.c.join(" étages, fin ") + " ms ; tasses " + ff.t.join(" trouvailles, fin ") + " ms)", { ff, srv: { c: [sC.score, sC.fin], t: [sT.score, sT.fin] } });
      ok(!err.length, "Firefox : 0 erreur JS", err); await ctx.close(); await fb.close(); } }

  /* ================= 4 · fluidité : la course du mois roule, processeur ralenti ×4 ================= */
  { sb.quand("2027-03-17 10:00");
    const { ctx, p, err } = await ouvrir(b, { X, session: { role: "admin" }, adminOn: true, admin: true, cle: "t", dsf: 1, tactile: false, reserve: [202707, "cartes"] });
    await p.evaluate(() => { try { ETAT.podium = "gp"; garder(); } catch (e) { } montrerVue("trophees"); rendreTrophees(); }); await p.waitForTimeout(1500);
    await p.evaluate(() => lancerDemo()); await p.waitForSelector(".gc-att [data-gc-go]", { timeout: 15000 }).catch(() => { });
    await p.evaluate(() => { const m = document.querySelector(".gc-att [data-gc-mode='2d']"); if (m) m.click(); }); await p.waitForTimeout(300);
    await p.evaluate(() => { const g = document.querySelector(".gc-att [data-gc-go='ici']"); if (g) g.click(); }); await p.waitForFunction(() => GP_INST && GP_INST.api.enCours(), null, { timeout: 20000 }).catch(() => { });
    ok(await p.evaluate(() => !!(GP_INST && GP_INST.api.enCours() && !enPauseGP())), "(préparation) la course du mois roule sur le Podium");
    const cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    for (const [cle, jeu] of [["202707-1", "cartes"], ["202703-1", "tasses"]]) {
      await p.evaluate(c => ouvrirSemaine(c, { apercu: true }), cle); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 15000 });
      const pause = await p.evaluate(() => ({ gp: enPauseGP(), cache: document.body.classList.contains("sem-ouvert") }));
      await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(300);
      if (jeu === "tasses") { await avancerVers(p, { jeu, k: 16, quand: "double" }); }   // le plus chargé : 6 tasses, deux échanges à la fois
      else await avancerVers(p, { jeu, n: 30, dans: 200 });
      await p.evaluate(() => { window.__IMG = []; let d = 0; const f = t => { if (d) __IMG.push(t - d); d = t; if (window.__IMG.length < 100000 && document.querySelector(".sem-ov")) requestAnimationFrame(f); }; requestAnimationFrame(f); });
      const pil = piloter(p, { jeu, stop: 30, reac: 300, sig: 20, vent: .2, err: .01, seed: 2 });
      await p.waitForTimeout(9000);
      const m = await p.evaluate(() => { const v = __IMG.slice().sort((a, b) => a - b); return { images: v.length, mediane: Math.round(v[v.length >> 1] * 10) / 10, p90: Math.round(v[Math.floor(v.length * .9)]) }; });
      ok(pause.gp && pause.cache && m.mediane <= 34, jeu + " (processeur ×4, course du mois lancée, partie avancée au plus chargé) : la course se met en pause, la page derrière est cachée ; " + m.mediane + " ms par image en médiane (90 % sous " + m.p90 + " ms)", { pause, m });
      await p.evaluate(() => fermerSemaine()); await Promise.race([pil.catch(() => { }), p.waitForTimeout(3000)]); await p.waitForTimeout(400);   // le pilote s'arrête dès que la fenêtre se ferme
      const apres = await p.evaluate(() => ({ cache: document.body.classList.contains("sem-ouvert"), gp: enPauseGP() }));
      ok(!apres.cache && !apres.gp, jeu + " fermé : la page revient et la course reprend", apres);
    }
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    ok(!err.length, "fluidité : 0 erreur JS", err); await ctx.close(); }

  /* ================= 5 · l'aperçu admin (décembre 2026) : mars jouable, rien n'est envoyé ; les moments forts en captures ================= */
  for (const sombre of [false, true]) { sb.quand("2026-12-10 12:00");
    const { ctx, p, err, req } = await ouvrir(b, { X, session: { role: "admin" }, adminOn: true, admin: true, cle: "t", sombre, reserve: [202707, "cartes"] });
    await p.evaluate(() => { ouvrirReglages("regl-adm"); const d = document.getElementById("adm-apercus"); if (d) d.open = true;
      const t = document.querySelector("#adm-apercus [data-basem]"), g = t && t.closest("details.adm-groupe"); if (g) g.open = true; }); await p.waitForTimeout(300);   // v22.71 : la tuile est rangée dans le groupe « 🎮 Jeux 2027 », replié en décembre 2026
    await p.click("#adm-apercus [data-basem]"); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
    const mois = await p.evaluate(() => [...document.querySelectorAll(".sem-ov .sem-mois [data-sem-tab]")].map(x => x.innerText + "=" + x.dataset.semTab));
    ok(mois.includes("mars=202703-1"), "l'aperçu montre les mois prêts, mars compris", mois);
    await p.evaluate(() => document.querySelector('[data-sem-tab="202703-1"]').click()); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
    const a = await p.evaluate(() => { const ov = document.querySelector(".sem-ov"); return { tabs: ov.querySelectorAll(".sem-tabs").length, h: ov.querySelector(".sem-k").textContent, jeu: ov.querySelector("h3").innerText, clas: ov.querySelector(".sem-clas").innerText }; });
    ok(!a.tabs && /Petit jeu de mars · aperçu/i.test(a.h) && /chat sous les tasses/i.test(a.jeu) && /Pilote A/.test(a.clas), "aperçu de mars (" + (sombre ? "sombre" : "clair") + ") : 🎩 le chat sous les tasses seul (plus d'onglets n°1 / n°2), classement INVENTÉ", a);
    if (!sombre) await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/4-apercu-admin-mars.png" });
    const S = sombre ? "-sombre" : "";
    // les moments forts (partie avancée d'un coup ; l'aperçu n'envoie rien)
    const moments = [["202707-1", { jeu: "cartes", n: 13, dans: 500 }, "5-cartes-vent"], ["202707-1", { jeu: "cartes", n: 19, dans: 900 }, "5-cartes-reine"], ["202707-1", { jeu: "cartes", n: 19, dans: 900, face: true }, "5-cartes-reine-de-face"], ["202707-1", { jeu: "cartes", n: 34, decal: 12, dans: 600 }, "5-cartes-etroit"],
      ["202703-1", { jeu: "tasses", k: 0, quand: "melange" }, "5-tasses-manche-1"], ["202703-1", { jeu: "tasses", k: 4, quand: "montre" }, "5-tasses-sourire-depart"], ["202703-1", { jeu: "tasses", k: 8, quand: "double" }, "5-tasses-6-double"], ["202703-1", { jeu: "tasses", k: 10, quand: "indice" }, "5-tasses-sourire-melange"],
      ["202703-1", { jeu: "tasses", k: 9, quand: "triple", fige: true }, "5-tasses-manche-10-trois-echanges"], ["202703-1", { jeu: "tasses", k: 14, quand: "vague", toutes: true, fige: true }, "5-tasses-manche-15-toutes-repeintes"],
      ["202703-1", { jeu: "tasses", k: 17, quand: "double", fige: true }, "5-tasses-manche-18-ca-accelere"], ["202703-1", { jeu: "tasses", k: 22, quand: "indice", fige: true }, "5-tasses-manche-23-sourire-eclair"],
      ["202703-1", { jeu: "tasses", k: 24, quand: "triple", fige: true }, "5-tasses-manche-25-trois-echanges"]];   // Théo, 08/12/2026 : la montée continue après la 17e
    { // 😺 dès la manche 7 (plus rien au départ) : le sourire dessiné pendant la pause est AU-DESSUS de la tasse où se trouve le chat à cet instant
      const l = [];
      for (const k of [6, 7, 9, 11, 14, 19]) {
        await p.evaluate(c => ouvrirSemaine(c, { apercu: true }), "202703-1"); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
        await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(100);
        await avancerVers(p, { jeu: "tasses", k, quand: "melange" });
        l.push(await p.evaluate(() => { const G = document.querySelector(".sem-ov").jeu.etat(), E = G.E, m = E.m, h = Math.floor(m.pas.length / 4);
          // la place du chat juste avant l'arrêt : son départ, puis les échanges 0 … h−1 appliqués un à un (sans regarder m.pas[h].avant)
          let ici = m.depart; for (let s = 0; s < h; s++) for (const q of m.pas[s].paires) { if (q[0] === ici) { ici = q[1]; break; } if (q[1] === ici) { ici = q[0]; break; } }
          const vus = [], av = window.tassesChat; window.tassesChat = function (c, x, y, a, seul) { vus.push({ x, seul }); return av.apply(this, arguments); };
          const cv = document.createElement("canvas").getContext("2d"), t0 = E.t; E.t = m.th + Math.floor(m.ind / 2); G.V.msg = null;
          try { PJ_JEUX.tasses.dessin(G, cv, 0); } finally { window.tassesChat = av; E.t = t0; }
          const P = tassesPlaces(m.N), s = vus.filter(v => v.seul);
          return { k: m.k, mode: m.mode, h, pause: m.pas[h].t0 - m.th === m.ind && m.ind >= 350, ind: m.ind, ici, dessine: s.length === 1 ? P.x.findIndex(x => Math.abs(x - s[0].x) < .5) : -2, n: s.length }; }));
        await p.evaluate(() => fermerSemaine()); await p.waitForTimeout(150);
      }
      ok(l.every(v => v.mode === 2 && v.pause && v.n === 1 && v.dessine === v.ici), "😺 manches 7, 8, 10, 12, 15, 20 (" + (sombre ? "sombre" : "clair") + ") : pendant la pause, le sourire est dessiné au-dessus de la tasse où est le chat à cet instant (échange n° ⌊K/4⌋), et la pause dure le temps du sourire (≥ 0,35 s)", l); }
    { // 🎨 (équilibre, 15/12/2026) une repeinture ne se trahit JAMAIS à l'avance : plus d'étincelle ✨ sur la tasse qui va changer (ni pendant l'arrêt,
      // ni après) ; la bulle de la 2e manche prévient sans ✨ ; on dessine chaque image de l'arrêt (20 ms) et on note tout texte posé sur la toile
      const l = [];
      for (const k of [1, 2, 6, 9, 14]) {
        await p.evaluate(c => ouvrirSemaine(c, { apercu: true }), "202703-1"); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
        await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(100);
        await avancerVers(p, { jeu: "tasses", k, quand: "melange" });
        l.push(await p.evaluate(() => { const G = document.querySelector(".sem-ov").jeu.etat(), E = G.E, m = E.m, txt = new Set(), av = window.avTexte; let images = 0, arrets = 0;
          window.avTexte = function (c, t) { txt.add(String(t)); return av.apply(this, arguments); };
          const cv = document.createElement("canvas").getContext("2d"), t0 = E.t;
          try { for (const ps of m.pas) if (ps.rep && (ps.peintes || []).length) { arrets++; for (let u = ps.t0; u < ps.t0 + ps.d + ps.rep + 40; u += 20) { E.t = u; G.V.msg = null; PJ_JEUX.tasses.dessin(G, cv, 0); images++; } } }
          finally { window.avTexte = av; E.t = t0; }
          const l = [...txt]; return { k: m.k, arrets, images, etincelle: l.filter(x => /✨/.test(x)), bulle: l.filter(x => /changent de couleur/.test(x)) }; }));
        await p.evaluate(() => fermerSemaine()); await p.waitForTimeout(150);
      }
      ok(l.every(v => v.arrets > 0 && v.images > 20 && !v.etincelle.length) && l[0].bulle.length === 1 && l[0].bulle[0] === "Des tasses changent de couleur :",
        "🎨 tasses repeintes (" + (sombre ? "sombre" : "clair") + ", manches 2, 3, 7, 10, 15 ; " + l.reduce((a, v) => a + v.images, 0) + " images de leurs arrêts) : plus aucune étincelle ✨ ne montre la tasse qui va changer ; la bulle « Des tasses changent de couleur » reste, sans ✨", l); }
    for (const [cle, o, nom] of moments) {
      await p.evaluate(c => ouvrirSemaine(c, { apercu: true }), cle); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
      await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(200);
      await Promise.race([avancerVers(p, o), new Promise((x, ko) => setTimeout(() => ko(new Error("moment « " + nom + " » : bloqué")), 20000))]); await p.evaluate(() => { const G = document.querySelector(".sem-ov").jeu.etat(); G.V.msg = null; }); await p.waitForTimeout(o.jeu === "cartes" ? 450 : 60);
      if (o.fige) { await p.waitForTimeout(80); await p.evaluate(() => { document.querySelector(".sem-ov").jeu.etat().V.msg = null; }); await p.waitForTimeout(80); }
      if (o.face) { await p.evaluate(() => { const G = document.querySelector(".sem-ov").jeu.etat(), E = G.E, M = G.M; let u = Math.ceil(E.t); while (M.face(E, u) < .99) u++; E.t = u - 40; G.t = E.t / 1000; }); await p.waitForTimeout(40); }   // 👑 pile au moment « de face »
      await p.locator(".sem-ov canvas").screenshot({ path: DOSSIER + "/" + nom + S + ".png" });
    }
    if (!sombre) { // 👁️ À L'ÉCRAN (Théo, 06/12/2026 : « un cut ») : les manches 11 à 14 jouées en vrai dans la page, chaque image DESSINÉE notée
      // (tassesEtat appelé par le dessin) ; le suiveur « tasse la plus proche de l'image d'avant » ne perd jamais le chat
      await p.evaluate(c => ouvrirSemaine(c, { apercu: true }), "202703-1"); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
      await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(200);
      const R = await p.evaluate(([K0, K1]) => new Promise(fin => {
        const ov = document.querySelector(".sem-ov"), cv = ov.querySelector("canvas"), G = ov.jeu.etat(), E = G.E, M = ov.jeu.moteur();
        while (E.m.k < K0 && !E.finA) { const t = E.m.Tc + 5; M.avancer(E, t); M.geste(E, [t, E.m.place]); }
        E.rep = null; E.prec = null; G.t = E.m.T0 / 1000; E.t = E.m.T0;
        const im = [], av = window.tassesEtat; let fait = -1;
        window.tassesEtat = function (m, t) { const S = av.apply(this, arguments); if (t >= m.Tm && t <= m.Tc) im.push({ k: m.k, t, chat: m.chat, Tm: m.Tm, th: m.mode === 2 ? m.th : 0, gap: S.P.gap, l: S.l.map(q => [q.id, q.x, q.y - 23 * q.s, q.col, q.z]) }); return S; };
        const ev = (type, x, y) => { const b = cv.getBoundingClientRect(); cv.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, clientX: b.left + x * b.width / 320, clientY: b.top + y * b.height / 400, pointerType: "touch", pointerId: 7, isPrimary: true })); };
        (function image() { const m = E.m; if (m.k > K1 || E.finA) { window.tassesEtat = av; return fin(im); }
          if (E.t >= m.Tc + 250 && fait !== m.T0) { fait = m.T0; const P = tassesPlaces(m.N); ev("pointerdown", P.x[m.place], PJT.Y - 20); ev("pointerup", P.x[m.place], PJT.Y - 20); }
          requestAnimationFrame(image); })(); }), [10, 13]);
      const res = {}; let prev = null, suivi = null;
      for (const f of R) { const r = res[f.k] = res[f.k] || { manche: f.k + 1, images: 0, perdu: false, maxEcart: 0, coul: 0 }, c = f.l.find(q => q[0] === f.chat); r.images++;
        if (prev && prev.k === f.k) { const pc = prev.l.find(q => q[0] === f.chat); r.maxEcart = Math.max(r.maxEcart, Math.round(Math.hypot(c[1] - pc[1], c[2] - pc[2]) / f.gap * 100) / 100); if (pc[3] !== c[3] && (f.l.some(q => q[4]) || prev.l.some(q => q[4]))) r.coul++; }
        if (!prev || prev.k !== f.k) suivi = null;
        if (f.t >= (f.th || f.Tm)) { if (!suivi) suivi = [c[1], c[2]]; else { let b = null, bd = 1e9; for (const q of f.l) { const e = Math.hypot(q[1] - suivi[0], q[2] - suivi[1]); if (e < bd) { bd = e; b = q; } } if (b[0] !== f.chat) r.perdu = true; suivi = [b[1], b[2]]; } }
        prev = f; }
      const lr = Object.values(res); console.log("   👁️ à l'écran : " + JSON.stringify(lr));
      ok(lr.length === 4 && lr.every(r => !r.perdu && r.images > 200 && r.maxEcart <= .4 && !r.coul), "👁️ à l'écran (vraie page, 390 px), manches 11 à 14 : chaque image dessinée suivie, le suiveur « tasse la plus proche » ne perd jamais le chat, la tasse du chat avance ≤ 0,4 écart par image, jamais de couleur changée en mouvement", lr);
      await p.evaluate(() => fermerSemaine()); await p.waitForTimeout(150); }
    if (!sombre) for (const [cle, jeu] of [["202707-1", "cartes"], ["202703-1", "tasses"]]) {
      await p.evaluate(c => ouvrirSemaine(c, { apercu: true }), cle); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
      await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(150);
      const r = await piloter(p, { jeu, stop: 6, reac: 300, sig: 25, vent: .2, err: .01, seed: 1 });
      const fin = await p.evaluate(() => (document.querySelector(".sem-ov .sem-envoi") || {}).innerText || "");
      ok(r.fin > 0 && /Aperçu : rien n'est envoyé/.test(fin), "aperçu · " + jeu + " : jouable jusqu'au bout, « rien n'est envoyé ni gardé »", { r, fin });
    }
    const loc = await p.evaluate(() => ({ r: localStorage.getItem("versus.semRecords"), f: localStorage.getItem("versus.semFantomes"), q: localStorage.getItem("versus.semFile") }));
    ok(!req.length && !loc.r && !loc.f && !loc.q, "aperçu admin (" + (sombre ? "sombre" : "clair") + ") : AUCUNE requête « semaine », rien gardé sur l'appareil", { req: req.length, loc });
    ok(!err.length, "aperçu admin (" + (sombre ? "sombre" : "clair") + ") : 0 erreur JS", err); await ctx.close(); }
  await b.close();

  /* ================= 6 · la difficulté monte (20 parties de robots par niveau, les robots de outils/tester-semaine.js) ================= */
  { const MC = sb.VS_PJ.cartes.moteur(), MT = sb.VS_PJ.tasses.moteur();
    console.log("   château de cartes · ms d'un aller aux étages 0, 20, 40, 60 : " + [0, 20, 40, 60].map(n => MC.demi(n)).join(", ") + " · largeur : " + [0, 20, 40, 60].map(n => MC.pleine(n)).join(", "));
    console.log("   chat sous les tasses · manches 1, 6, 11, 16, 21 : tasses " + [0, 5, 10, 15, 20].map(k => MT.nbTasses(k)).join(", ") + " · échanges " + [0, 5, 10, 15, 20].map(k => MT.nbEch(k)).join(", ") + " · ms par échange " + [0, 5, 10, 15, 20].map(k => MT.duree(k)).join(", "));
    { // l'étage de 3 px et une carte de 3 px décalée de 6 px : elle ne touche pas le château → elle tombe (jamais « parfait »)
    const E = MC.nouvelle(G1); E.ev = []; E.a = 158.5; E.b = 161.5; E.w = 3; E.vent = 0; let u = E.tc; while (Math.abs(Math.round(MC.x(E, u) * 2) / 2 - 166) > .01 && u < E.tc + 5000) u++;
      MC.geste(E, [u]); MC.avancer(E, u + MC.CHUTE); const ev = E.ev.filter(e => e.k === "pose" || e.k === "tombe");
      ok(ev.length === 1 && ev[0].k === "tombe" && E.vies === 2 && E.parfaits === 0 && E.n === 0 && E.b - E.a === 3, "château de cartes : un étage de 3 px, une carte de 3 px décalée de 6 px (elle ne le touche pas) : elle tombe (−1 vie), jamais « parfait »", { ev, vies: E.vies, a: E.a, b: E.b }); }
    { // 🎩 les mélanges : deux tasses d'échanges différents ne se croisent jamais, et jamais deux tasses de la même couleur sur la table
      const manches = (gr, nb) => { const E = MT.nouvelle(gr), l = []; E.ev = null; for (let k = 0; k < nb && !E.fini; k++) { l.push(E.m); MT.avancer(E, E.m.Tc); MT.geste(E, [E.m.Tc + 300 + (k % 7), E.m.place]); } return l; };
      const croise = m => { let n = 0; for (const p of m.pas) if (p.paires.length > 1) for (let u = 0; u <= 1.0001; u += .05) {
          const xs = p.paires.map(q => [q[0] + (q[1] - q[0]) * u, q[1] + (q[0] - q[1]) * u]);   // les deux tasses de chaque échange (en places)
          for (let i = 0; i < xs.length; i++) for (let j = i + 1; j < xs.length; j++) for (const x of xs[i]) for (const y of xs[j]) if (Math.abs(x - y) < .99) n++; } return n; };
      const memeCoul = m => m.pas.reduce((n, p) => n + (new Set(p.coul.slice(0, m.N)).size < m.N ? 1 : 0), 0) + (new Set(m.coul).size < m.N ? 1 : 0);
      let nm = 0, nd = 0, nc = 0, nx = 0, rep = 0; const vraie = manches(G2, 30);
      for (let i = 0; i < 300; i++) for (const m of manches("essai·" + i, 30)) { nm++; nd += m.pas.filter(p => p.paires.length > 1).length; nx += croise(m); nc += memeCoul(m); rep += m.pas.filter(p => p.repeinte >= 0).length; }
      ok(nd > 1000 && nx === 0 && vraie.every(m => croise(m) === 0), "chat sous les tasses : sur 300 parties inventées (" + nm + " manches, " + nd + " doubles échanges) et la vraie partie de mars, deux tasses de deux échanges différents ne sont jamais au même endroit au même instant (2e échange toujours tout d'un côté du 1er)", { nx, nd });
      ok(rep > 1000 && nc === 0 && vraie.every(m => memeCoul(m) === 0) && MT.COULEURS === 8, "chat sous les tasses : 8 couleurs, une tasse repeinte prend toujours une couleur absente : jamais deux tasses de la même couleur sur la table (" + rep + " tasses repeintes vérifiées)", { nc, rep });
      const v12 = vraie[11]; ok(v12 && croise(v12) === 0 && memeCoul(v12) === 0, "la vraie partie de mars (202703-1), manche 12 : plus de croisement ni de couleur en double", v12 && v12.pas.map(p => p.paires)); }
    ok(MC.demi(0) > 2 * MC.demi(70) && MC.pleine(0) > 1.5 * MC.pleine(80) && MT.duree(0) > 1.6 * MT.duree(20) && MT.nbTasses(20) === 7 && MT.nbEch(20) >= 3 * MT.nbEch(0), "la montée : la carte se balance de plus en plus vite et rapetisse ; plus de tasses, plus d'échanges, plus vifs");
    { // 🎩 Théo (05/12/2026) : « il ne faut pas que le jeu commence à devenir intéressant à partir de 30 s » : la 1re manche est déjà vraiment mélangée
      const m1 = []; for (let i = 0; i < 200; i++) { const E = MT.nouvelle("essai·" + i); m1.push(E.m); }
      const loin = m1.filter(m => m.pas.some(p => Math.abs(p.paires[0][0] - p.paires[0][1]) > 1)).length, bouge = m1.filter(m => m.place !== m.depart).length;
      const E = MT.nouvelle(G2); E.ev = null; let t30 = 0; while (E.m.T0 < 30000) { MT.geste(E, [E.m.Tc + 700, E.m.place]); } t30 = E.m.k;
      ok(MT.nbTasses(0) >= 4 && MT.nbEch(0) >= 5 && MT.duree(0) <= 500 && loin >= 150 && bouge >= 140 && t30 >= 4 && MT.mode(t30) >= 1,
        "tasses : dès la 1re manche, " + MT.nbTasses(0) + " tasses et " + MT.nbEch(0) + " échanges de " + MT.duree(0) + " ms entre n'importe quelles tasses (" + loin + "/200 manches 1 ont un échange par-dessus une tasse ; le chat change de place dans " + bouge + "/200) ; à 30 s de jeu parfait, déjà la manche " + (t30 + 1) + " (le sourire seul)", { loin, bouge, t30 }); }
    { // 🔥 la montée (Théo, 06/12/2026 : « trop facile sur les 10 premières manches, impossible dès la 12e ; jusqu'à 30, 40 avec beaucoup de difficulté, mais faisable pour l'œil »)
      const pal = [0, 2, 4, 9, 11, 14, 17, 19, 24, 29, 39, 44].map(k => ({ manche: k + 1, tasses: MT.nbTasses(k), echanges: MT.nbEch(k), ms: MT.duree(k), doubles: MT.doubles(k), triples: MT.triples(k), peintures: MT.peintures(k), vagues: MT.vague(k), toutes: MT.toutes(k), sourire: MT.mode(k) === 2 ? MT.indice(k) : 0 }));
      console.log("   chat sous les tasses · la montée : " + JSON.stringify(pal));
      const P = MT.PALIERS, d = k => MT.nbTasses(k) * 1000 + MT.nbEch(k) * 10 + MT.doubles(k) + MT.triples(k) + MT.peintures(k) + MT.vague(k) + MT.toutes(k) + MT.mode(k) * 100 - MT.duree(k) - MT.indice(k) / 10;   // la difficulté d'une manche (pour vérifier qu'elle ne baisse jamais)
      let monte = true, nouveaute = 0, sansFin = 0; for (let k = 1; k < 45; k++) { if (d(k) < d(k - 1)) monte = false; if (k >= 2 && k <= 12 && d(k) > d(k - 1)) nouveaute++; if (k >= 17 && d(k) > d(k - 1)) sansFin++; }
      ok(P.doubles === 2 && P.sourire === 3 && P.triples === 4 && P.rien === 5 && P.vague === 6 && P.sept === 8 && P.toutes === 9 && P.vif === 17 && P.eclair === 22 && monte && nouveaute === 11 && sansFin === 28 && MT.nbEch(44) > MT.nbEch(34) && MT.nbEch(34) > MT.nbEch(24) && MT.nbEch(24) > MT.nbEch(16)
        && [...Array(60).keys()].every(k => MT.duree(k) >= (k < 17 ? 280 : 240) && MT.indice(k) >= 300 && MT.vitesse(k) <= 780),
        "tasses, la montée : dès la 3e manche deux échanges à la fois, 4e le sourire seul, 5e trois échanges, 6e plus rien au départ, 7e vagues de couleurs, 9e sept tasses, 10e toutes repeintes ; plus dure à CHAQUE manche de la 3e à la 13e, puis encore à CHAQUE manche de la 18e à la 45e (Théo, 08/12/2026 : « je suis déjà à 21, c'est toujours la même chose » : un échange de plus par manche, sans plafond ; bulles ⚡ à la 18e et 😼 à la 23e), jamais plus facile ; jamais un échange < 0,28 s (0,24 s après la 17e), un sourire < 0,3 s, une tasse > 780 px/s", pal);
      // un très bon joueur ne joue pas sans fin : jeu parfait (0,7 s pour toucher) jusqu'à la 40e manche
      const E0 = MT.nouvelle(G2); E0.ev = null; while (E0.m.k < 39) { const t = E0.m.Tc + 700; MT.avancer(E0, t); MT.geste(E0, [t, E0.m.place]); }
      const t40 = Math.round(E0.m.T0 / 1000), t30 = (() => { const E = MT.nouvelle(G2); E.ev = null; while (E.m.k < 29) { const t = E.m.Tc + 700; MT.avancer(E, t); MT.geste(E, [t, E.m.place]); } return Math.round(E.m.T0 / 1000); })();
      ok(t30 < 330 && t40 < 540, "tasses : même sans jamais se tromper, la 30e manche arrive à " + t30 + " s et la 40e à " + t40 + " s (une très longue partie reste sous 9 min)", { t30, t40 }); }
    { // 👁️ SUIVI À L'ŒIL, image par image (Théo, 06/12/2026 : « j'ai l'impression qu'il y a un cut ») : les positions DESSINÉES (tassesEtat, la vraie
      // fonction de dessin), une image toutes les 16,7 ms (60 i/s) puis toutes les 34 ms (un téléphone à 30 i/s, ou un à-coup : pasMax) ; un
      // suiveur qui ne regarde QUE la tasse la plus proche de celle qu'il suivait à l'image d'avant retrouve toujours le chat, jusqu'à la 45e manche
      const ctxD = { window: {}, Math, JSON, console, PJ_JEUX: { tasses: {} }, pjEnregistrer: () => { } }; vm.createContext(ctxD);
      vm.runInContext(bloc(app.base, "PJ-COMMUN") + "\n" + app.t.replace(/^"use strict";/m, "") + "\nthis.EtatT = tassesEtat;", ctxD);
      const H = 46, ctr = q => [q.x, q.y - H * q.s / 2], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
      const v = { manches: 0, images: 0, perdu: [], saut60: 0, saut34: 0, coulEnMvt: 0, doublon: 0, court: 0, vif: 0, tri: 0, toutes: 0 };
      for (let g = 0; g < 30; g++) { const E = MT.nouvelle("oeil·" + g); E.ev = null;
        for (let k = 0; k < 45 && !E.fini; k++) { const m = E.m; v.manches++;
          for (const p of m.pas) { if (p.d < (k < 17 ? 280 : 240)) v.court++; for (const q of p.paires) if (1.5 * Math.abs(q[0] - q[1]) * 300 / m.N / p.d * 1000 > 781) v.vif++; if (p.paires.length > 2) v.tri++; if (p.peintes.length >= m.N) v.toutes++; }
          for (const pasI of [1000 / 60, 34]) { let suivi = null, prev = null, lost = false; const t0 = m.mode === 2 ? m.th + 1 : m.Tm;
            for (let t = m.Tm; ; t = Math.min(m.Tc, t + pasI)) { const S = ctxD.EtatT(m, t), c = S.l.find(q => q.id === m.chat); v.images++;
              if (new Set(S.l.map(q => q.col)).size < m.N) v.doublon++;
              if (prev) { const pc = prev.l.find(q => q.id === m.chat), dp = dist(ctr(pc), ctr(c)) / S.P.gap; if (pasI < 20 && dp > .35) v.saut60++; if (pasI > 20 && dp > .65) v.saut34++;
                if (pc.col !== c.col && (S.l.some(q => q.z) || prev.l.some(q => q.z))) v.coulEnMvt++; }
              if (t >= t0) { if (!suivi) suivi = ctr(c); else { let b = null, bd = 1e9; for (const q of S.l) { const e = dist(ctr(q), suivi); if (e < bd) { bd = e; b = q; } } if (b.id !== m.chat) lost = true; suivi = ctr(b); } }
              prev = S; if (t >= m.Tc) break; }
            if (lost && v.perdu.length < 5) v.perdu.push({ g, manche: k + 1, pas: Math.round(pasI) }); }
          const tt = m.Tc + 400 + (k * 37 + g) % 300; MT.avancer(E, tt); MT.geste(E, [tt, m.place]); } }
      ok(!v.perdu.length && !v.saut60 && !v.saut34 && !v.coulEnMvt && !v.doublon && !v.court && !v.vif && v.tri > 2000 && v.toutes > 300,
        "👁️ suivi à l'œil, images dessinées : 30 parties × 45 manches (" + v.images + " images, à 60 i/s et à 30 i/s) : le suiveur « tasse la plus proche » ne perd JAMAIS le chat ; la tasse du chat avance au plus 0,35 écart par image à 60 i/s (0,65 à 30 i/s) ; jamais de couleur qui change pendant un mouvement ; jamais deux tasses de même couleur ; chaque échange ≥ 0,28 s (0,24 s après la 17e) et ≤ 780 px/s (" + v.tri + " pas à trois échanges, " + v.toutes + " repeintures de toutes les tasses)", v); }
    const st = (bot, gr, o) => { const l = []; for (let s = 1; s <= 60; s++) l.push(bot(gr, Object.assign({ seed: s }, o)).fin / 1000); l.sort((a, b) => a - b); return Math.round(l[30]); };
    const d = { cDeb: st(X.botCartes, G1ref, { sig: 80, reac: 700, vent: .7, lapse: .1 }), cMoy: st(X.botCartes, G1ref, { sig: 40, reac: 450, vent: .4, lapse: .04 }), cBon: st(X.botCartes, G1ref, { sig: 20, reac: 350, vent: .2, lapse: .015 }),
      tDeb: st(X.botTasses, G2, { err: .12, sourire: .85, indice: .7 }), tMoy: st(X.botTasses, G2, { err: .04, sourire: .95, indice: .85 }), tBon: st(X.botTasses, G2, { err: .008, sourire: .99, indice: .98 }) };
    console.log("   durées médianes (s) sur 60 parties (chaque partie est différente) : château de cartes débutant " + d.cDeb + ", moyen " + d.cMoy + ", bon " + d.cBon + " · chat sous les tasses débutant " + d.tDeb + ", moyen " + d.tMoy + ", bon " + d.tBon);
    const R = (a, b, c) => a >= 28 && a <= 50 && b >= 48 && b <= 70 && c >= 82 && c <= 122;   // rythme demandé par Théo (05/12/2026) : ~30-40 s, ~50-65 s, ~85-110 s (tolérance 28-50, 48-70, 82-122)
    ok(R(d.cDeb, d.cMoy, d.cBon) && R(d.tDeb, d.tMoy, d.tBon), "durées : un débutant tient ~30-40 s, un moyen ~50-65 s, un bon ~85-110 s, dans les deux jeux", d); 
    { // 🔥 Théo (08/12/2026 : « j'arrive pas à perdre… je suis déjà à 21 ») : même un œil presque parfait finit par perdre, rarement au-delà de la 40e
      const mk = o => { const l = []; for (let s = 1; s <= 40; s++) { const r = X.botTasses(s % 2 ? G2 : G2 + "·" + s, Object.assign({ seed: s }, o)); l.push((r.E.prec || r.E.m).k + 1); } l.sort((a, b) => a - b); return { med: l[20], p90: l[36], max: l[39], au40: l.filter(x => x > 40).length }; };
      const ex = mk({ err: .003, sourire: 1, indice: .995 }), oe = mk({ err: .0012, sourire: 1, indice: 1, reac: 250 });
      console.log("   chat sous les tasses · manche de perte (40 parties) : excellent " + JSON.stringify(ex) + " · œil presque parfait " + JSON.stringify(oe));
      ok(ex.med >= 15 && ex.med <= 24 && ex.max <= 40 && oe.med >= 22 && oe.med <= 32 && oe.au40 <= 4, "tasses : un robot excellent perd vers la " + ex.med + "e manche (médiane), un œil presque parfait vers la " + oe.med + "e, au-delà de la 40e " + oe.au40 + " fois sur 40", { ex, oe }); } }

  console.log("\nCaptures : " + DOSSIER);
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
