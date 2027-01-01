/* Test commun (05/12/2026) · 🎭 LES HABILLAGES DE MAI À AOÛT 2027 : un petit jeu de la réserve revient avec un NOUVEAU DÉCOR, le MÊME moteur.
   Utilisé par tpj-mai.js (🏹 l'arc des Na'vi = les flèches), tpj-juin.js (⚔️ le sabre lancé = l'embuscade), tpj-juillet.js (🎂 la pièce montée
   = le château de cartes), tpj-aout.js (🔦 la lueur dans le noir = le vif). Même modèle que tpj-avril.js. Fausses données uniquement : le serveur
   Google est intercepté et répond avec le VRAI code du serveur (app_scripts/versus), dans node.
   Le pilote automatique (dans la page) est celui du test du jeu d'origine (tpj-avril, tpj-janvier, tpj-mars, tpj-fevrier), repris tel quel.
   Vérifie (oui/non) : moteur du jeu d'origine (copie exacte au serveur, aucun moteur propre à l'habillage), calendrier identique appli / serveur ;
   rien avant le 8 ; la carte et l'intro à 390 px en clair et en sombre ; une partie jouée en entier par le pilote dans chaque thème, rejouée et
   acceptée par le serveur ; triches refusées ; cibles aussi lisibles que dans le jeu d'origine ; animations réduites ; Firefox ; fluidité
   (processeur ×4) ; aperçu admin ; rythme des robots et robot « humain parfait » ; 0 erreur JS.
   Captures (début, milieu, fin, en clair et en sombre) : /tmp/versus-captures/skins/ (CAPTURES=…) */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium, firefox } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const SRV = process.env.SERVEUR || process.env.APP_SCRIPTS || path.join(__dirname, "..", "..", "app_scripts");
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "skins");
const lit = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8"), litS = f => fs.readFileSync(path.join(SRV, f), "utf8");
const bloc = (s, n) => { const a = s.indexOf("/* <<" + n), b = s.indexOf("/* " + n + ">> */"); return a < 0 || b < 0 ? null : s.slice(a, b); };
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];

/** les jeux d'origine : leur fichier, leur moteur, le test d'où vient leur pilote, leurs robots (outils/tester-semaine.js) */
const BASES = {
  // 🥕 (25/12/2026) un jeu à lui, pas un habillage (base = lui-même) : mêmes contrôles, sauf ceux qui comparent à un jeu d'origine
  panier: { fichier: "js/pj/panier.js", serveur: "versus/PJ_Panier.js", bloc: "MOTEUR-PANIER", fab: "pjMoteurPanier_", test: "pilote-panier.js", bot: "botPanier1", robots: ["outils/tester-pj-panier.js", "ROBOTS-PANIER"],
    niv: [{ sig: 20, reac: 520, vent: .9, voit: .6 }, { sig: 14, reac: 400, vent: .6, voit: .85 }, { sig: 9, reac: 300, vent: .35, voit: .96 }], parfait: { sig: 0, reac: 250, vent: 0, voit: 1 },
    pilote: { stop: 45, sig: 8, seed: 5 }, court: { stop: 5, sig: 5, seed: 1 }, fluide: { stop: 60, sig: 3, seed: 2 }, cible: "" },
  fleches: { fichier: "js/pj/fleches.js", serveur: "versus/PJ_Fleches.js", bloc: "MOTEUR-FLECHES", fab: "pjMoteurFleches_", test: "tpj-avril.js", bot: "botFleches",
    niv: [{ sig: 70, reac: 500, reac2: 350 }, { sig: 36, reac: 400, reac2: 300 }, { sig: 14, reac: 260, reac2: 250 }], parfait: { sig: 0, reac: 250, reac2: 250 },
    pilote: { jeu: "fleches", stop: 50, reac: 350, reac2: 280, sig: 18, seed: 9 }, court: { jeu: "fleches", stop: 6, reac: 300, reac2: 250, sig: 20, err: .01, seed: 1 }, fluide: { jeu: "fleches", stop: 40, reac: 300, reac2: 250, sig: 15, err: .01, seed: 2 },
    cible: `const M = PJ_JEUX.fleches.moteur(), E = M.nouvelle(pjGraine_("fleches", "lisible", "", false)); let t = 0; while (!E.l.length && t < 60000) M.avancer(E, t += 50); const o = E.l[0]; (S.ennemi || flechesEnnemi)(c, o, 160, 200, 0);` },
  embuscade: { fichier: "js/pj/embuscade.js", serveur: "versus/PJ_Embuscade.js", bloc: "MOTEUR-EMBUSCADE", fab: "pjMoteurEmbuscade_", test: "tpj-janvier.js", bot: "botEmbuscade",
    niv: [{ tau: 180, vent: .7, reac: 700, doigt: 14 }, { tau: 90, vent: .4, reac: 450, doigt: 8 }, { tau: 55, vent: .25, reac: 320, doigt: 6 }], parfait: { tau: 1, vent: .01, reac: 250, doigt: 1 },
    pilote: { jeu: "embuscade", stop: 40, bruit: 120, marques: [] }, court: { jeu: "embuscade", stop: 3, bruit: 0, marques: [] }, fluide: { jeu: "embuscade", stop: 40, bruit: 40, marques: [] },
    cible: `(S.cible || embOrni)(c, 160, 200, 1, 0, false);` },
  cartes: { fichier: "js/pj/cartes.js", serveur: "versus/PJ_Cartes.js", bloc: "MOTEUR-CARTES", fab: "pjMoteurCartes_", test: "tpj-mars.js", bot: "botCartes",
    niv: [{ sig: 80, reac: 700, vent: .7, lapse: .1 }, { sig: 40, reac: 450, vent: .4, lapse: .04 }, { sig: 20, reac: 350, vent: .2, lapse: .015 }], parfait: { sig: 10, reac: 250, vent: .01, lapse: 0 },
    pilote: { jeu: "cartes", stop: 45, reac: 400, sig: 30, vent: .3, seed: 5 }, court: { jeu: "cartes", stop: 6, reac: 300, sig: 25, vent: .2, err: .01, seed: 1 }, fluide: { jeu: "cartes", stop: 40, reac: 300, sig: 20, vent: .2, err: .01, seed: 2 },
    cible: `(S.carte || cartesCarte)(c, 110, 210, 200, false, false);` },
  vif: { fichier: "js/pj/vif.js", serveur: "versus/PJ_Vif.js", bloc: "MOTEUR-VIF", fab: "pjMoteurVif_", test: "tpj-fevrier.js", bot: "botVif",
    niv: [{ lag: 350, tau: 260, bruit: 9, esq: .35 }, { lag: 220, tau: 150, bruit: 6, esq: .7 }, { lag: 150, tau: 100, bruit: 4, esq: .88 }], parfait: { lag: 250, tau: 100, bruit: 2, esq: 1 },
    pilote: { jeu: "vif", stop: 45, lag: 150, tau: 90, esq: .9, seed: 6 }, court: { jeu: "vif", stop: 4, reac: 300, vit: 1, lag: 150, tau: 100, esq: 1, seed: 1 }, fluide: { jeu: "vif", stop: 40, reac: 300, vit: .9, lag: 120, tau: 80, esq: 1, seed: 2 },
    cible: `(S.cible || vifVif)(c, 130, 200, 0, 1, false); (S.cognard || vifCognard)(c, 200, 200, 0);` } };

module.exports = async function testerHabillage(H) {
  const PROPRE = H.id === H.base, B = BASES[H.base], ko = [], ok = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); if (!c) ko.push(m); };
  try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
  const cle = H.mois + "-1", an = Math.floor(H.mois / 100), mm = H.mois % 100, jj = an + "-" + String(mm).padStart(2, "0"), nomMois = MOIS[mm - 1], deMois = /^[aeiouyéèâ]/i.test(nomMois) ? "d'" + nomMois : "de " + nomMois;

  /* ---------- le vrai serveur, dans node (faux Apps Script et robots, extraits de outils/tester-semaine.js) ---------- */
  const TS = litS("outils/tester-semaine.js");
  const src = TS.slice(TS.indexOf("const CLES"), TS.indexOf("\nlet ko")), robots = TS.slice(TS.indexOf("function hasard("), TS.indexOf("const BOT ="));
  const X = new Function("vm", "fs", "path", "D", "require", src + "\nconst sb = monde();\n" + robots + (B.robots ? "\n" + (t => t.slice(t.indexOf("function hasardP("), t.indexOf("/* " + B.robots[1] + ">> */")))(litS(B.robots[0])) + "\nconst botPanier1 = (g, o) => botPanier(sb.VS_PJ.panier.moteur(), g, Object.assign({ max: o.lim }, o, o.lim ? { max: o.lim } : {}));" : "") + "\nreturn { sb, bot: " + B.bot + " };")(vm, fs, path, path.join(SRV, "versus"), require), sb = X.sb;
  const DESSINATEUR = TS.slice(TS.indexOf("function hasard("), TS.indexOf("/** 🥁 un joueur")) + TS.slice(TS.indexOf("function traitHumain("), TS.indexOf("/** 🪄 un sorcier"));
  /* ---------- le pilote du jeu d'origine, repris de son test (le même code, à la lettre) ---------- */
  const TB = lit("outils-tests/" + B.test), i0 = TB.indexOf("const piloter = "), i1 = TB.indexOf("}), o);", i0) + 7;
  const piloter = eval("(" + TB.slice(i0 + 16, i1 - 1) + ")");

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
    let reel = Date.now();
    await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
      if (c.action === "semaine") { req.push(c);
        sb.avance((Date.now() - reel) / 1000); reel = Date.now();   // l'horloge du faux serveur suit le temps réel (la durée réelle d'une partie est vérifiée)
        const rep = sb.doPost({ postData: { contents: JSON.stringify(c) } }); if (o.reponses) o.reponses.push({ c, rep });
        return r.fulfill({ contentType: "application/json", body: JSON.stringify(rep) }); }
      r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : c.action === "mj" ? { ok: true, ouvert: false } : c.action === "avent" ? { ok: true, ouvert: false, repart: 1 } : donnees(o.session)) }); });
    await p.addInitScript(([adminOn, cle]) => { for (const k of ["cle:" + cle, "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
      for (let m = 202701; m <= 202712; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); } localStorage.setItem("versus.gpVu.2027", "202712"); localStorage.setItem("versus.baVu.2027", "999999"); localStorage.setItem("versus.baVu.2026", "999999");
      if (adminOn) sessionStorage.setItem("versus.adminOn", "1"); }, [!!o.adminOn, o.cle || "c"]);
    await require("./avant-ouverture.js")(p); await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 });
    await p.waitForTimeout(1200);
    await p.evaluate(() => document.querySelectorAll(".tuto, .revel, .regles, .bulle-portrait, .ba, .nvs").forEach(x => x.remove()));
    await p.addScriptTag({ content: DESSINATEUR + "\nwindow.hasardPilote = hasard; window.gaussPilote = gauss; window.traitHumain = traitHumain; window.traitForme = traitForme;" });
    if (!o.admin) { await p.evaluate(async ms => { SEM_DECAL = ms - Date.now(); await chargerSemaine(0); }, sb.vsSemMs_()); await p.waitForTimeout(300); }
    return { ctx, p, err, req };
  }
  const jouerVisible = p => p.evaluate(() => { const v = document.querySelector(".sem-ov .avj-voile"), b = v && v.querySelector("[data-semj='go']"); if (!b) return false; const rv = v.getBoundingClientRect(), rb = b.getBoundingClientRect(); return rb.top >= rv.top && rb.bottom <= rv.bottom && v.scrollTop === 0 && rb.bottom <= innerHeight; });
  const podium = async p => { await p.evaluate(() => { document.querySelectorAll(".revel, .regles, .tuto, .bulle-portrait, .ba, .nvs").forEach(x => x.remove()); try { ETAT.podium = "gp"; GP_ETAPE = null; garder(); } catch (e) { } montrerVue("trophees"); rendreTrophees(); }); await p.waitForTimeout(900); };
  const debordement = p => p.evaluate(() => { const l = []; if (document.documentElement.scrollWidth > innerWidth + 1) l.push("page " + document.documentElement.scrollWidth);
    document.querySelectorAll(".sem-bloc *, .sem-ov *").forEach(e => { const r = e.getBoundingClientRect(); if (r.width && (r.right > innerWidth + 1 || r.left < -1) && !e.closest(".sem-mois")) l.push(e.className || e.tagName); }); return l.slice(0, 6); });   // les onglets des mois (aperçu admin) défilent de côté : voulu
  const carte = p => p.evaluate(() => { const el = document.querySelector(".sem-bloc"); return el ? [...el.querySelectorAll(".sem-l li")].map(li => ({ t: li.innerText.replace(/\s+/g, " "), jouer: !!li.querySelector("[data-sem-jouer]") })) : null; });
  const pjCharges = p => p.evaluate(() => [...document.scripts].filter(s => /js\/pj\//.test(s.src)).map(s => s.src.replace(/.*js\/pj\//, "").replace(/\?.*/, "")));

  const app = { s: lit("js/pj/" + H.id + ".js"), b: lit(B.fichier), base: lit("js/23-pj.js"), sem: lit("js/17-semaine.js") }, srv = { b: litS(B.serveur), sem: litS("versus/Semaine.js") };
  const G = sb.pjGraine_(H.id, cle, "", false), DEF = sb.VS_PJ[H.id], DEFB = sb.VS_PJ[H.base];

  /* ================= 0 · le même moteur, le calendrier, les textes ================= */
  ok(bloc(app.b, B.bloc) && bloc(app.b, B.bloc) === bloc(srv.b, B.bloc), H.ico + " " + H.nom + " : le moteur " + (PROPRE ? "" : "du jeu d'origine (" + H.base + ") ") + "est toujours une copie EXACTE dans le serveur (" + B.serveur + ")");
  if (PROPRE) ok(/pjEnregistrer\("/.test(app.s) && app.s.includes('pjEnregistrer("' + H.id + '"') && DEF && DEF.champs === 2 && DEF.traceMax === 60000 && !DEF.base, H.nom + " : un jeu à lui, enregistré dans l'appli et au serveur");
  if (!PROPRE) ok(!/\/\* <<MOTEUR/.test(app.s) && !/function pjMoteur/.test(app.s) && /pjHabiller\("/.test(app.s) && app.s.includes('pjHabiller("' + H.id + '", "' + H.base + '"'), H.nom + " : un habillage seulement (js/pj/" + H.id + ".js n'a AUCUN moteur à lui : pjHabiller(\"" + H.id + "\", \"" + H.base + "\", …))");
  if (!PROPRE) ok(DEF && DEF.base === H.base && DEF.champs === DEFB.champs && DEF.traceMax === DEFB.traceMax && DEF.max === DEFB.max && DEF.moteur().nouvelle && String(DEF.moteur) !== "" && JSON.stringify(Object.keys(DEF.moteur())) === JSON.stringify(Object.keys(DEFB.moteur())),
    "serveur : VS_PJ." + H.id + " = le moteur " + H.base + ", mêmes champs, même limite de trace, même plafond", DEF && { base: DEF.base, champs: DEF.champs });
  ok(bloc(app.base, "PJ-COMMUN") === bloc(srv.sem, "PJ-COMMUN"), "la base commune reste une copie exacte (Semaine.js)");
  const jeuxA = (app.sem.match(/const SEM_JEUX = ([^;]+);/) || [])[1].replace(/["'\s]/g, ""), jeuxS = (srv.sem.match(/const VS_SEM_JEUX = ([^;]+);/) || [])[1].replace(/["'\s]/g, "");
  ok(jeuxA === jeuxS && new RegExp(H.mois + ":" + H.id + "[,}]").test(jeuxA) && (PROPRE ? !/piecemontee/.test(jeuxA) : !new RegExp(":" + H.base + "[,}]").test(jeuxA)), "calendrier identique appli / serveur : " + nomMois + " " + an + " = " + H.ico + " " + H.nom + " (un seul petit jeu) ; " + (PROPRE ? "la pièce montée" : H.base) + " reste en réserve", { jeuxA, jeuxS });
  ok(!/js\/pj\//.test(lit("index.html")), "l'habillage n'est pas dans index.html : chargé à la demande (avec son jeu d'origine)");
  { const def = new RegExp(H.id + ": \\{ nom: \"" + H.nom.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\", ico: \"" + H.ico + "\"" + (PROPRE ? "" : "[^\\n]*base: \"" + H.base + "\""));
    ok(def.test(app.base), "catalogue (PJ_CAT) : " + H.ico + " " + H.nom + ", base « " + H.base + " »"); }

  const b = await chromium.launch();
  /* ================= 1 · rien avant le 8 ; le 8 à 9 h, il s'ouvre ================= */
  sb.quand(jj + "-07 10:00");
  { const { ctx, p, err, req } = await ouvrir(b, { session: { role: "perso", nom: "Clément" } });
    await podium(p);
    const c = await carte(p), pj = await pjCharges(p), ov = false;   // (forcer ouvrirSemaine à la console n'est pas un chemin de joueur : le serveur refuse de toute façon le départ avant le 8, vérifié plus bas et dans outils/tester-semaine.js)
    const j8 = JOURS[new Date(Date.UTC(an, mm - 1, 8)).getUTCDay()], ligneJ = (c || []).filter(l => l.t.includes(H.nom))[0];
    ok(ligneJ && /ouvre le/.test(ligneJ.t) && new RegExp(j8 + " 8 " + nomMois).test(ligneJ.t) && !ligneJ.jouer && !ov && !pj.length, "le 7 " + nomMois + " : " + H.ico + " " + H.nom + " annoncé (« 🔒 ouvre le " + j8 + " 8 " + nomMois + " »), pas jouable, rien de chargé", { c, pj });
    ok(!req.some(x => x.jeu === H.id || x.jeu === H.base), "le 7 : rien n'est demandé au serveur sur ce jeu");
    const d7 = sb.post("k", { action: "semaine", op: "debut", jeu: H.id }); ok(!d7.ok, "le 7 : le serveur refuse le départ d'une partie", d7);
    ok(!err.length, "le 7 : 0 erreur JS", err); await ctx.close(); }
  sb.quand(jj + "-08 09:00");
  { const pk = X.bot(G, Object.assign({ seed: 4 }, B.niv[1]));
    const d = sb.post("k", { action: "semaine", op: "debut", jeu: H.id }); sb.avance(Math.ceil(pk.fin / 1000) + 2);
    const r = sb.post("k", { action: "semaine", op: "partie", jeu: H.id, jeton: d.jeton, score: pk.score, duree: Math.round(pk.fin / 10) / 100, trace: sb.pjCoder_(pk.g, DEF.champs) });
    ok(d.ok && r.ok, "le 8 à 9 h : ouvert ; (préparation) Kévin y fait une partie honnête (" + pk.score + ", robot moyen) acceptée par le serveur", r); }

  /* ================= 2 · le 20 : la carte, l'intro, une partie entière par le pilote (clair puis sombre), rejouée par le serveur ================= */
  sb.quand(jj + "-20 18:00");
  let traceJ = null;
  for (const sombre of [false, true]) {
    const th = sombre ? "sombre" : "clair", reponses = [], { ctx, p, err } = await ouvrir(b, { session: { role: "perso", nom: "Clément" }, reponses, sombre });
    await podium(p);
    const c = await carte(p);
    ok(c && c.length === 1 && c[0].t.includes(H.nom) && c[0].jouer && !(await debordement(p)).length, "le 20 " + nomMois + " (" + th + ") : la carte du Podium montre une seule ligne, " + H.ico + " " + H.nom + ", jouable ; rien ne déborde à 390 px", c);
    if (!sombre) await p.locator(".sem-bloc").screenshot({ path: DOSSIER + "/" + H.id + "-0-carte-" + th + ".png" });
    await p.click("[data-sem-jouer='" + cle + "']"); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
    const intro = await p.evaluate(() => ({ h: document.querySelector(".sem-ov .sem-k").innerText, jeu: document.querySelector(".sem-ov h3").innerText, regles: [...document.querySelectorAll(".sem-ov .pj-regles li")].map(x => x.innerText) }));
    const pj = await pjCharges(p);
    ok(new RegExp("Petit jeu " + deMois, "i").test(intro.h) && intro.jeu.toLowerCase().includes(H.nom.toLowerCase()) && intro.regles.length === 4 && intro.regles.every(r => r.length <= 150 && !/\bvous\b/i.test(r)) && intro.regles.some(r => /❤️|vie/.test(r)),
      "intro (" + th + ") : « Petit jeu " + deMois + " », " + H.nom + ", 4 règles courtes (≤ 150 signes), en « tu », la vie perdue écrite", intro);
    ok(pj.join() === (PROPRE ? "" : H.base + ".js,") + H.id + ".js", "chargé à la demande : le jeu d'origine puis l'habillage (" + pj.join(", ") + ")", pj);
    ok(!(await debordement(p)).length && await jouerVisible(p), "intro (" + th + ") à 390 px : rien ne déborde, « ▶ Jouer » visible sans faire défiler");
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/" + H.id + "-1-debut-" + th + ".png" });
    await p.click(".sem-ov [data-semj='go']");
    await p.waitForFunction(() => { const G = document.querySelector(".sem-ov").jeu.etat(); return G && G.enJeu; }, null, { timeout: 8000 });
    const sk = await p.evaluate(() => { const G = document.querySelector(".sem-ov").jeu.etat(); return Object.keys(G.skin || {}).sort().join(); });
    if (!PROPRE) ok(sk.split(",").length >= 3 && sk.includes("fond") && sk.includes("txt"), "en jeu : l'habillage est bien celui dessiné (décor, dessins et mots : " + sk + ")", sk);
    const pil = piloter(p, B.pilote);
    await p.waitForFunction(() => { const E = document.querySelector(".sem-ov").jeu.etat().E; return E.t > 14000; }, null, { timeout: 40000 }).catch(() => { });
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/" + H.id + "-2-milieu-" + th + ".png" });
    const pt = await pil;
    ok(pt.fin > B.pilote.stop * 1000 && pt.vies === 0 && pt.score > 0 && !(pt.viol || []).length, "partie finie après " + (pt.fin / 1000).toFixed(1) + " s (le pilote du jeu d'origine s'arrête à " + B.pilote.stop + " s) : " + pt.score + " " + H.unite + ", " + pt.gestes + " gestes" + (pt.viol ? " ; jamais un mot posé sur une cible" : ""), pt);
    await p.waitForFunction(() => /record|enregistré|reste/i.test((document.querySelector(".sem-ov .sem-envoi") || {}).innerText || ""), null, { timeout: 15000 }).catch(() => { });
    const env = reponses.filter(x => x.c.op === "partie").pop(); if (sombre) traceJ = env && env.c;
    ok(env && env.c.jeu === H.id && env.rep.ok && env.c.score === pt.score, H.nom + " (" + th + ") : rejoué par le serveur avec le moteur " + H.base + " et accepté avec le même score (" + pt.score + ", " + (env ? env.c.trace.length : 0) + " caractères de gestes)", env && env.rep.message);
    const finTxt = await p.evaluate(() => document.querySelector(".sem-ov .avj-voile").innerText.replace(/\s+/g, " "));
    ok(H.fin.test(finTxt) && /Rejouer/.test(finTxt) && !(await debordement(p)).length, "écran de fin (" + th + ") : le bilan avec les mots de l'habillage, 🔁 Rejouer, rien ne déborde", finTxt);
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/" + H.id + "-3-fin-" + th + ".png" });
    ok(!err.length, H.nom + " (" + th + ") : 0 erreur JS", err); await ctx.close();
  }
  { // les triches : 3 de plus, la même partie annoncée pour le jeu d'origine, un geste décalé
    const env = traceJ, d = sb.post("c", { action: "semaine", op: "debut", jeu: H.id }); sb.avance(Math.ceil(env.duree) + 2);
    const tr = sb.post("c", { action: "semaine", op: "partie", jeu: H.id, jeton: d.jeton, score: env.score + (PROPRE ? 1 : 3), duree: env.duree, trace: env.trace });
    ok(!tr.ok && /rejouée/.test(tr.message), "la même partie avec " + (PROPRE ? 1 : 3) + " de plus : refusée par le serveur", tr);
    const d2 = sb.post("c", { action: "semaine", op: "debut", jeu: PROPRE ? "piecemontee" : H.base });
    ok(!d2.ok, "la même partie envoyée pour le jeu d'origine (" + (PROPRE ? "ou pour la pièce montée" : H.base) + ", pas au calendrier) : départ refusé", d2);
    const g0 = sb.pjLire_(env.trace, DEF.champs, DEF.traceMax); let g = null;
    for (let k = 2; k < g0.length - 1 && !g; k++) for (const dec of [40, 80, 160]) { const h = g0.map((x, i) => i === k ? [Math.min(x[0] + dec, g0[k + 1][0] - 1)].concat(x.slice(1)) : x); if (sb.pjRejouer_(DEF.moteur, G, h, 900000).score !== env.score) { g = h; break; } }
    const d3 = sb.post("c", { action: "semaine", op: "debut", jeu: H.id }); sb.avance(Math.ceil(env.duree) + 2);
    const tr3 = sb.post("c", { action: "semaine", op: "partie", jeu: H.id, jeton: d3.jeton, score: env.score, duree: env.duree, trace: sb.pjCoder_(g || g0, DEF.champs) });
    ok(g && !tr3.ok, "la même partie avec un geste décalé de quelques dizaines de ms (même score annoncé) : refusée", tr3);
    const w = sb.post("k", { action: "semaine", op: "etat" }).semaines.filter(x => x.cle === cle)[0], noms = (w.classement || []).map(x => x.nom);
    ok(noms.includes("Kévin") && noms.includes("Clément") && sb.post("k", { action: "semaine", op: "etat" }).semaines.every(x => x.cle === cle || !(x.classement || []).some(y => y.nom === "Clément")), "le classement de " + nomMois + " (" + cle + ") est à part : Kévin et Clément y sont, Clément n'apparaît dans aucun autre mois", noms); }

  /* ================= 3 · les cibles aussi lisibles que dans le jeu d'origine (même place, sur leur décor) ================= */
  if (PROPRE) { const { ctx, p, err } = await ouvrir(b, { session: { role: "admin" }, adminOn: true, admin: true, cle: "t" });
    await p.evaluate(c => ouvrirSemaine(c, { apercu: true }), cle); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
    const L = await p.evaluate(() => { const G = { W: 320, H: 400 }, f = pnFond(G), l = []; for (const o of [0, 1, 2, 3, 4, 5].map(sorte => ({ sorte })).concat([{ botte: true, sorte: 0 }, { chef: true, sorte: 0 }])) for (const y of [120, 250]) { const c = document.createElement("canvas"); c.width = 320; c.height = 400; const x = c.getContext("2d"); x.drawImage(f, 0, 0, 320, 400); const A = x.getImageData(0, 0, 320, 400).data; pnObjet(x, 160, y, o, 0); const Z = x.getImageData(0, 0, 320, 400).data; let n = 0, s = 0; for (let i = 0; i < A.length; i += 4) { const d = Math.abs(A[i] - Z[i]) + Math.abs(A[i + 1] - Z[i + 1]) + Math.abs(A[i + 2] - Z[i + 2]); if (d > 30) { n++; s += d; } } l.push({ o: o.botte ? "botte" : o.chef ? "chef" : o.sorte, y, px: n, ecart: Math.round(s / n) }); } return l; });
    ok(L.every(x => x.px >= 250 && x.ecart >= 90), "lisibles : les 6 ingrédients, celui du chef et la botte se détachent du décor (au moins " + Math.min(...L.map(x => x.px)) + " points, écart de couleur " + Math.min(...L.map(x => x.ecart)) + " au moins)", L);
    ok(!err.length, "lisibilité : 0 erreur JS", err); await ctx.close(); }
  else { const { ctx, p, err } = await ouvrir(b, { session: { role: "admin" }, adminOn: true, admin: true, cle: "t" });
    await p.evaluate(c => ouvrirSemaine(c, { apercu: true }), cle); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
    const L = await p.evaluate(([id, base, code]) => { const mesure = S => {
      const G = { W: 320, H: 400, V: {}, E: {}, couleur: "#E0B23C", horloge: 0, skin: S }, fond = document.createElement("canvas"); fond.width = 320; fond.height = 400; const cf = fond.getContext("2d");
      const f = S.fond || window[{ fleches: "flechesFond", embuscade: "embFond", cartes: "cartesFond", vif: "vifFond" }[base]], r = f(G, cf); if (r && r.getContext) cf.drawImage(r, 0, 0, 320, 400);
      const o = document.createElement("canvas"); o.width = 320; o.height = 400; const c = o.getContext("2d"); c.drawImage(fond, 0, 0); new Function("c", "S", "G", code)(c, S, G);
      const A = cf.getImageData(0, 0, 320, 400).data, Bd = c.getImageData(0, 0, 320, 400).data; let n = 0, s = 0;
      for (let i = 0; i < A.length; i += 4) { const d = Math.abs(A[i] - Bd[i]) + Math.abs(A[i + 1] - Bd[i + 1]) + Math.abs(A[i + 2] - Bd[i + 2]); if (d > 30) { n++; s += d; } }
      return { px: n, ecart: n ? Math.round(s / n) : 0 }; };
      return { origine: mesure(PJ_JEUX[base].skin || {}), habillage: mesure(PJ_JEUX[id].skin || {}) }; }, [H.id, H.base, B.cible]);
    ok(L.habillage.px >= .75 * L.origine.px && L.habillage.ecart >= .75 * L.origine.ecart, "cibles lisibles : sur son décor, la cible de l'habillage couvre " + L.habillage.px + " points (le jeu d'origine " + L.origine.px + ") et se détache autant (écart de couleur moyen " + L.habillage.ecart + " contre " + L.origine.ecart + ")", L);
    if (H.base === "embuscade") {
      const C = lit("js/23-pj.js"), T = require("./embuscade-touche.js")(app.b, C.slice(C.indexOf("/* <<PJ-COMMUN"), C.indexOf("/* PJ-COMMUN>> */")), { parties: 3, pas: 1, habillage: app.s, dessins: H.dessins, graine: G }), Z = DEFB.moteur().ZONE;
      ok(T.tirs >= 500 && T.nonComptes === 0 && T.perdus === 0, H.nom + " : sur " + T.tirs + " lancers, AUCUN " + H.mots.couteau + " ne recouvre à l'écran un " + H.mots.cible + " sans l'abattre (les vrais dessins)", T);
      ok(Z.av >= T.boite.av && Z.ar >= T.boite.ar && Z.bas >= T.boite.bas && Z.haut >= T.boite.haut, H.nom + " : la zone de touche du moteur contient tout le dessin du " + H.mots.cible + " " + JSON.stringify(T.boite), { Z, boite: T.boite }); }
    ok(!err.length, "lisibilité : 0 erreur JS", err); await ctx.close(); }

  /* ================= 4 · animations réduites : l'écran d'accueil ne bouge pas ================= */
  for (const sombre of [false, true]) {
    const { ctx, p, err } = await ouvrir(b, { session: { role: "admin" }, adminOn: true, admin: true, cle: "t", reduit: true, sombre });
    await p.evaluate(c => ouvrirSemaine(c, { apercu: true }), cle); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 }); await p.waitForTimeout(400);
    const img = () => p.evaluate(() => { const v = document.querySelector(".sem-ov .avj-voile"); v.hidden = true; const d = document.querySelector(".sem-ov canvas").toDataURL(); return d.length + ":" + d.slice(-400); });
    const a = await img(); await p.waitForTimeout(700); const b2 = await img(); await p.waitForTimeout(500); const c = await img();
    ok(await p.evaluate(() => reduit) && a === b2 && b2 === c, H.nom + " (animations réduites, " + (sombre ? "sombre" : "clair") + ") : l'écran d'accueil ne bouge pas (rien ne tourne ni ne clignote)");
    const lignes = app.s.split("\n").filter(l => /Math\.(sin|cos)\(h/.test(l));
    if (!sombre) ok(lignes.every(l => /reduit \?/.test(l)), H.nom + " : chaque oscillation de ses dessins est coupée si animations réduites (" + lignes.length + " ligne(s))", lignes);
    ok(!err.length, "animations réduites : 0 erreur JS", err); await ctx.close(); }

  /* ================= 5 · Firefox : même moteur, même score que le serveur ================= */
  { let fb = null; try { fb = await firefox.launch(); } catch (e) { fb = null; }
    if (!fb) console.log("INFO Firefox n'est pas installé sur cette machine : vérification Firefox sautée (à refaire là où il l'est)");
    else { const ctx = await fb.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(), err = []; p.on("pageerror", e => err.push(e.message));
      await p.setContent("<!doctype html><meta charset=utf-8><body></body>");
      await p.addScriptTag({ content: bloc(app.base, "PJ-COMMUN") + "\n" + bloc(app.b, B.bloc) + "\nwindow.R=pjRejouer_;window.L=pjLire_;window.GR=pjGraine_;window.MB=" + B.fab + ";" });
      const ff = await p.evaluate(([id, cle, tr, ch, mx]) => { const a = R(MB, GR(id, cle, "", false), L(tr, ch, mx), 900000); return [a.score, a.fin]; }, [H.id, cle, traceJ ? traceJ.trace : "", DEF.champs, DEF.traceMax]);
      const s = sb.pjRejouer_(DEF.moteur, G, sb.pjLire_(traceJ ? traceJ.trace : "", DEF.champs, DEF.traceMax), 900000);
      ok(traceJ && ff[0] === s.score && ff[1] === s.fin, "Firefox et le serveur rejouent la partie du pilote : même score, même milliseconde", { ff, srv: [s.score, s.fin] });
      ok(!err.length, "Firefox : 0 erreur JS", err); await ctx.close(); await fb.close(); } }

  /* ================= 6 · fluidité : la course du mois roule, processeur ralenti ×4, partie avancée ================= */
  { sb.quand(jj + "-09 10:00");
    const { ctx, p, err } = await ouvrir(b, { session: { role: "admin" }, adminOn: true, admin: true, cle: "t", dsf: 1, tactile: false });
    await p.evaluate(() => { try { ETAT.podium = "gp"; garder(); } catch (e) { } montrerVue("trophees"); rendreTrophees(); }); await p.waitForTimeout(1500);
    await p.evaluate(() => lancerDemo()); await p.waitForSelector(".gc-att [data-gc-go]", { timeout: 15000 }).catch(() => { });
    await p.evaluate(() => { const m = document.querySelector(".gc-att [data-gc-mode='2d']"); if (m) m.click(); }); await p.waitForTimeout(300);
    await p.evaluate(() => { const g = document.querySelector(".gc-att [data-gc-go='ici']"); if (g) g.click(); }); await p.waitForFunction(() => GP_INST && GP_INST.api.enCours(), null, { timeout: 20000 }).catch(() => { });
    ok(await p.evaluate(() => !!(GP_INST && GP_INST.api.enCours() && !enPauseGP())), "(préparation) la course du mois roule sur le Podium");
    const cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await p.evaluate(c => ouvrirSemaine(c, { apercu: true }), cle); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 15000 });
    const pause = await p.evaluate(() => ({ gp: enPauseGP(), cache: document.body.classList.contains("sem-ouvert") }));
    await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(300);
    const pil = piloter(p, B.fluide);
    await p.waitForFunction(() => { const G = document.querySelector(".sem-ov").jeu.etat(); return G.E && G.E.t > 12000; }, null, { timeout: 60000 }).catch(() => { });
    await p.evaluate(() => { window.__IMG = []; let d = 0; const f = t => { if (d) __IMG.push(t - d); d = t; if (window.__IMG.length < 100000 && document.querySelector(".sem-ov")) requestAnimationFrame(f); }; requestAnimationFrame(f); });
    await p.waitForTimeout(9000);
    const m = await p.evaluate(() => { const v = __IMG.slice().sort((a, b) => a - b); return { images: v.length, mediane: Math.round(v[v.length >> 1] * 10) / 10, p90: Math.round(v[Math.floor(v.length * .9)]) }; });
    const t = await p.evaluate(() => Math.round(document.querySelector(".sem-ov").jeu.etat().E.t / 1000));
    ok(pause.gp && pause.cache && m.mediane <= 34, H.nom + " (processeur ×4, course du mois lancée, partie à " + t + " s) : la course se met en pause, la page derrière est cachée ; " + m.mediane + " ms par image en médiane (90 % sous " + m.p90 + " ms)", { pause, m });
    await p.evaluate(() => fermerSemaine()); await Promise.race([pil.catch(() => { }), p.waitForTimeout(3000)]); await p.waitForTimeout(400);
    const apres = await p.evaluate(() => ({ cache: document.body.classList.contains("sem-ouvert"), gp: enPauseGP() }));
    ok(!apres.cache && !apres.gp, H.nom + " fermé : la page revient et la course reprend", apres);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    ok(!err.length, "fluidité : 0 erreur JS", err); await ctx.close(); }

  /* ================= 7 · l'aperçu admin (décembre 2026) : le mois est prêt, jouable, rien n'est envoyé ================= */
  for (const sombre of [false, true]) { sb.quand("2026-12-10 12:00");
    const { ctx, p, err, req } = await ouvrir(b, { session: { role: "admin" }, adminOn: true, admin: true, cle: "t", sombre });
    await p.evaluate(() => { ouvrirReglages("regl-adm"); const d = document.getElementById("adm-apercus"); if (d) d.open = true;
      const t = document.querySelector("#adm-apercus [data-basem]"), g = t && t.closest("details.adm-groupe"); if (g) g.open = true; }); await p.waitForTimeout(300);   // v22.71 : la tuile est rangée dans le groupe « 🎮 Jeux 2027 » (replié en décembre 2026)
    await p.click("#adm-apercus [data-basem]"); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
    const mois = await p.evaluate(() => [...document.querySelectorAll(".sem-ov .sem-mois [data-sem-tab]")].map(x => x.innerText + "=" + x.dataset.semTab));
    const dbm = await debordement(p);
    ok(mois.some(x => x.endsWith("=" + cle)) && !dbm.length, "l'aperçu montre les mois prêts, " + nomMois + " compris (" + mois.length + " onglets, rien ne déborde à 390 px)", { mois, dbm });
    await p.evaluate(c => document.querySelector('[data-sem-tab="' + c + '"]').click(), cle); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
    const vis = await p.evaluate(() => { const m = document.querySelector(".sem-ov .sem-mois"), b = m && m.querySelector('[aria-pressed="true"]'); if (!m || !b) return null; const rm = m.getBoundingClientRect(), rb = b.getBoundingClientRect(); return { rang: rm.right <= innerWidth + 1 && rm.left >= -1, vu: rb.left >= rm.left - 1 && rb.right <= rm.right + 1, mois: b.innerText }; });
    ok(vis && vis.rang && vis.vu, "aperçu : la rangée des mois tient dans l'écran (elle défile de côté) et l'onglet choisi (" + (vis && vis.mois) + ") y est visible en entier", vis);
    const a = await p.evaluate(() => { const ov = document.querySelector(".sem-ov"); return { h: ov.querySelector(".sem-k").textContent, jeu: ov.querySelector("h3").innerText, clas: ov.querySelector(".sem-clas").innerText }; });
    ok(new RegExp("Petit jeu " + deMois + " · aperçu", "i").test(a.h) && a.jeu.toLowerCase().includes(H.nom.toLowerCase()) && /Pilote A/.test(a.clas), "aperçu " + deMois + " (" + (sombre ? "sombre" : "clair") + ") : " + H.ico + " " + H.nom + ", classement INVENTÉ", a);
    await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(150);
    const r = await piloter(p, B.court);
    const fin = await p.evaluate(() => (document.querySelector(".sem-ov .sem-envoi") || {}).innerText || "");
    ok(r.fin > 0 && /Aperçu : rien n'est envoyé/.test(fin), "aperçu · " + H.nom + " : jouable jusqu'au bout, « rien n'est envoyé ni gardé »", { r: { score: r.score, fin: r.fin }, fin });
    const loc = await p.evaluate(() => ({ r: localStorage.getItem("versus.semRecords"), f: localStorage.getItem("versus.semFantomes"), q: localStorage.getItem("versus.semFile") }));
    ok(!req.length && !loc.r && !loc.f && !loc.q, "aperçu admin (" + (sombre ? "sombre" : "clair") + ") : AUCUNE requête « semaine », rien gardé sur l'appareil", { req: req.length, loc });
    ok(!err.length, "aperçu admin (" + (sombre ? "sombre" : "clair") + ") : 0 erreur JS", err); await ctx.close(); }
  await b.close();

  /* ================= 8 · le rythme du jeu d'origine (20 parties de robots par niveau) et le robot « humain parfait » ================= */
  { const st = o => { const l = []; for (let s = 1; s <= 60; s++) l.push(X.bot(G, Object.assign({ seed: s }, o)).fin / 1000); l.sort((a, b) => a - b); return Math.round(l[30]); };
    const d = { deb: st(B.niv[0]), moy: st(B.niv[1]), bon: st(B.niv[2]) }, maxMoy = H.moyMax || 70;
    console.log("   durées médianes (s) sur 60 parties (chaque partie est différente), graine " + deMois + " : débutant " + d.deb + ", moyen " + d.moy + ", bon " + d.bon);
    // H.rythme (facultatif) : [débutant min, max, moyen min, max, bon min, max] en s, quand le jeu a été rééquilibré (le sabre lancé : 12/12/2026, puis 15/12/2026 sans palier)
    const Ry = H.rythme || [28, 50, 48, maxMoy, 82, 122];
    ok(d.deb >= Ry[0] && d.deb <= Ry[1] && d.moy >= Ry[2] && d.moy <= Ry[3] && d.bon >= Ry[4] && d.bon <= Ry[5], H.rythme ? "rythme (équilibre propre au jeu) : un débutant ~" + Ry[0] + "-" + Ry[1] + " s, un moyen ~" + Ry[2] + "-" + Ry[3] + " s, un bon ~" + Ry[4] + "-" + Ry[5] + " s" : "rythme du jeu d'origine gardé : un débutant ~30-50 s, un moyen ~50-" + (maxMoy === 70 ? "65" : maxMoy) + " s, un bon ~85-120 s", d);
    // l'humain parfait (réaction 0,25 s, sans erreur) : rien d'impossible au début (aucune vie perdue avant 45 s), mais il finit par perdre
    const v0 = DEF.moteur().nouvelle(G).vies, perte = [], fins = [];
    for (let s = 1; s <= 5; s++) {
      const q = X.bot(G, Object.assign({ seed: s, ev: true }, B.parfait)), a = H.base === "fleches" ? null : X.bot(G, Object.assign({ seed: s, lim: 45000 }, B.parfait));
      const premiere = H.base === "fleches" ? ((q.E.ev || []).filter(e => e.k === "rempart")[0] || { t: 1e9 }).t : a.E.vies < v0 ? 0 : 1e9;
      if (premiere < 45000) perte.push(s); fins.push(q.fini ? Math.round(q.fin / 1000) : -1); }
    ok(!perte.length && fins.every(f => f > 45), "robot « humain parfait » (réaction 0,25 s, sans erreur) : aucune vie perdue avant 45 s, sur 5 parties ; il finit quand même par perdre (après " + fins.join(", ") + " s)", { perte, fins }); }

  console.log("\nCaptures : " + DOSSIER);
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI");
  return ko.length;
};
