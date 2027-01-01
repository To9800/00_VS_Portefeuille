/* Test (05/12/2026) · 🔎 L'enquête des cartes 3D (js/24-enquete.js ; serveur app_scripts/versus/Enquete.js, V146).
   Fausses données uniquement : le serveur Google est intercepté, avec des questions INVENTÉES par ce test (jamais les vraies).
   Serveur local ouvert : python3 -m http.server 8884 &  puis  PORT=8884 node outils-tests/tenquete.js   (CAPTURES=… pour les captures)
   Vérifie : ni les vraies questions ni leurs réponses dans l'appli (dépôt public) ; le 21/12 la case 22 reste fermée ; le 22/12 la case 22
   (à la place de la blague des rennes) : la règle et « Lancer » ; puis UNE question à la fois, dans la carte 3D en plein écran, pause seulement entre deux ;
   jamais la correction avant la 5e réponse ; ⏸️ pause : rien n'est demandé au serveur ; appli rouverte en pleine question : la même
   question (chrono non relancé) ; à la fin ✅/❌ + bonne réponse, le classement en direct, la phrase « reviendra en 2027 », aucun « rejouer » ;
   la case rouverte montre pareil ; le score rejoint le roi de Noël ; l'exemple admin (questions inventées, rien envoyé) ; la carte
   🔎 de 2027 (🔒 avant le 12) ; rien d'autre sur 2027 ; 0 erreur JS ; 390 px clair et sombre sans débordement.
   08/12 · le panneau de la carte : couché (844×390) sur le côté droit sans cacher le centre de la carte ; debout (390×844) bandeau en bas ;
   replié = barre fine (🔎 Q2/5, chrono, A B C D E, ✓ Valider, « Revoir la question »), répondre depuis la barre, l'état gardé d'une question
   à l'autre ; nombre de questions lu de v.n (essai à 3). Captures du panneau : CAPTURES_PANNEAU=… (sinon dans le dossier des captures). */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const PORT = process.env.PORT || 8884, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "enquete"), DOSSIER_P = process.env.CAPTURES_PANNEAU || DOSSIER, DOSSIER_N = process.env.CAPTURES_NET || DOSSIER;
try { [DOSSIER, DOSSIER_P, DOSSIER_N].forEach(d => fs.mkdirSync(d, { recursive: true })); } catch (e) { /* déjà là */ }
const R = path.join(__dirname, ".."), S = process.env.APP_SCRIPTS || path.join(R, "..", "app_scripts");
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 87, genere: "2026-12-22T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const JOUEUR = { role: "perso", nom: "Clément" }, ADMIN = { role: "admin" };
/* les questions INVENTÉES du faux serveur (rien à voir avec la carte : c'est un test) */
const FAUX = [0, 1, 2, 3, 4].map(k => ({ q: "Question de test n° " + (k + 1) + " : quelle lettre est la bonne ?", choix: ["Lettre A", "Lettre B", "Lettre C", "Lettre D", "Lettre E"], bonne: k % 5 }));
/** faux Enquete.js (déroulé du 05/12) : une question à la fois, son texte seulement une fois lancée, n+1 refusée avant la réponse à la n,
    temps = somme des questions ; la correction seulement une fois fini */
function fauxEnq(o, c) {
  const E = o.enq, j = +o.quand.slice(0, 10).replace(/-/g, ""), ms = Date.parse(o.quand) + E.tic * 1000; E.tic += 7; E.envois.push(c);
  const D = E.D, nom = o.session.nom || "Théo", cour = x => x.q.findIndex((d, i) => d && !x.r[i]), NQ = E.nq || 5;
  if (c.op === "debut") { if (j < E.ouvre) return { ok: false, erreur: "pasEncore", message: "pas encore" }; const x = D[nom] = D[nom] || { d: ms, q: Array(NQ).fill(0), r: Array(NQ).fill(null) };
    if (cour(x) < 0) { const k = x.r.indexOf(null); if (k >= 0) x.q[k] = ms; } }
  if (c.op === "repondre") { const x = D[nom]; if (!x) return { ok: false, erreur: "saisie", message: "Lance d'abord" }; if (x.r[c.q]) return Object.assign({ ok: true, deja: true, message: "Tu as déjà répondu" }, etat());
    if (cour(x) !== c.q) { E.refus = (E.refus || 0) + 1; return { ok: false, erreur: "saisie", message: "Cette question n'est pas en cours." }; } x.r[c.q] = [c.choix, ms]; }
  return Object.assign({ ok: true }, etat());
  function etat() {
    const v = { id: E.id, ouvre: E.ouvre, ferme: E.ferme, n: NQ, choix: 5, ouverte: j >= E.ouvre && j <= E.ferme, finie: j > E.ferme }; if (E.avent) v.avent = "enquete";
    if (j >= E.ouvre) { v.titre = "Titre de test"; v.carte = "carte de test"; v.circuit = o.id === 202701 ? "silverstone" : "abudhabi";
      const x = D[nom]; let fini = false;
      if (x) { const n = x.r.filter(Boolean).length, temps = Math.round(x.r.reduce((t, a, k) => t + (a ? a[1] - x.q[k] : 0), 0) / 1000), k = cour(x); fini = n === NQ;
        v.moi = { debut: x.d, n, temps }; if (k >= 0) v.moi.question = { i: k, q: FAUX[k].q, choix: FAUX[k].choix.slice(), depuis: x.q[k] };
        if (fini) { Object.assign(v.moi, { fini: true, bonnes: x.r.filter((a, i) => a[0] === FAUX[i].bonne).length, s: temps, reponses: x.r.map(a => a[0]) }); v.questions = FAUX.slice(0, NQ).map(Q => ({ q: Q.q, choix: Q.choix.slice() })); v.correction = FAUX.slice(0, NQ).map(Q => Q.bonne); } }
      v.classement = [{ nom: "Kévin", bonnes: NQ, s: 140, app: "t" }, { nom: "Devlin", bonnes: NQ - 1, s: 95 }].concat(fini ? [{ nom, bonnes: v.moi.bonnes, s: v.moi.s, app: "t" }] : []).sort((a, b) => b.bonnes - a.bonnes || a.s - b.s);
      v.joueurs = v.classement.length; }
    return { maintenant: ms, aujourdhui: j, enquetes: [v] };
  }
}
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: o.w || 390, height: o.h || 844 }, deviceScaleFactor: o.dsf || 1, hasTouch: !!o.dsf, isMobile: !!o.dsf, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand));
  o.enq = o.enq || { id: o.id || 202612, ouvre: o.ouvre || 20261222, ferme: o.ferme || 20261224, avent: (o.id || 202612) === 202612, D: {}, tic: 0, envois: [], nq: o.nq || 5 };   // 🔢 22/12 : 5 partout
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "enquete") return r.fulfill({ contentType: "application/json", body: JSON.stringify(fauxEnq(o, c)) });
    if (c.action === "aventCase") return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, accepte: true, ouvert: true, repart: 1, cases: (o.ouvertes || []).concat([c.jour]), mes: {}, classements: {}, nouveaux: o.inactive ? [] : [22] }) });
    if (c.action === "avent") return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, repart: 1, ouvert: true, cases: o.ouvertes || [], mes: {}, classements: {}, nouveaux: o.inactive ? [] : [22] }) });
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : donnees(o.session)) }); });
  await p.addInitScript(f => { localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.ecurieTeaser", "1"); localStorage.setItem("versus.podMode", "jeux"); localStorage.setItem("versus.jxOnglet", "jouer");
    if (f.ouvertes) localStorage.setItem("versus.avent", JSON.stringify(f.ouvertes)); if (f.admin) sessionStorage.setItem("versus.adminOn", "1"); }, { ouvertes: o.ouvertes, admin: o.admin });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1200);
  await p.evaluate(() => document.querySelectorAll(".tuto, .revel").forEach(x => x.remove()));
  await p.evaluate(() => { try { allerA("trophees"); } catch (e) { } }); await p.waitForTimeout(300);
  return { ctx, p, err };
}
const deborde = () => [...document.querySelectorAll(".av-case *, .enq-pill")].filter(e => !e.closest(".av-neige")).filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).map(e => e.className).slice(0, 5);
const corpsCase = () => { const c = document.querySelector(".av-case"); return c ? c.innerText : ""; };
(async () => {
  const ko = [], ok = (c, t) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t); };
  /** ⏩ attend que le panneau montre ce texte (décompte de 3 s ; le minuteur part à la réponse du serveur, l'heure exacte varie avec la charge de la 3D) */
  const attendreJeu = (p, re, ms) => p.waitForFunction(src => { const d = document.querySelector("[data-enq-debout]"); if (d) d.click(); const j = document.querySelector(".enq-jeu"); return !!j && new RegExp(src).test(j.innerText); }, re.source, { timeout: ms || 6000, polling: 50 }).then(() => true, () => false);
  // 0 · 🔒 les vraies questions et réponses ne sont nulle part dans l'appli (dépôt public) ; on lit le serveur sans rien afficher
  { let vraies = []; try { const ctx = {}; vm.runInNewContext(fs.readFileSync(path.join(S, "versus/Enquete.js"), "utf8") + "\n;this.L = VS_ENQUETES;", ctx);
      ctx.L.forEach(E => E.questions.forEach(Q => { vraies.push(Q.q); Q.choix.filter(c => c.length >= 14).forEach(c => vraies.push(c)); })); } catch (e) { vraies = null; }
    if (vraies === null) console.log("(dépôt serveur absent : vérification du secret sautée)");
    else { const fichiers = []; const tour = d => fs.readdirSync(d, { withFileTypes: true }).forEach(f => { const x = path.join(d, f.name); if (f.isDirectory()) { if (!/^(\.git|node_modules|img|archives)$/.test(f.name)) tour(x); } else if (/\.(js|html|css|md|json|webmanifest)$/.test(f.name)) fichiers.push(x); }); tour(R);
      const fuites = fichiers.filter(f => { const t = fs.readFileSync(f, "utf8"); return vraies.some(q => t.includes(q)); }).map(f => path.relative(R, f));
      ok(vraies.length >= 5 && !fuites.length, "🔒 aucune vraie question ni aucun choix long de l'enquête dans le dépôt public (" + vraies.length + " textes vérifiés) " + JSON.stringify(fuites)); } }
  const b = await chromium.launch();
  // en parallèle : node tenquete.js debut|clair|sombre|couche|debout|exemple|2027 (sans mot : tout)
  const PART = process.argv[2], si = n => !PART || PART === n, tons = (a, b) => (si(a) ? [false] : []).concat(si(b) ? [true] : []);
  // 1 · le 21/12 : la case 22 reste fermée, le serveur n'a rien dit
  if (si("debut")) { const { ctx, p, err } = await page(b, { quand: "2026-12-21T09:00:00", session: JOUEUR, ouvertes: [21] });
    const r = await p.evaluate(() => { ouvrirCaseAvent(22); return { c: !!document.querySelector(".av-case"), ouv: caseOuvrable(22), cas: CASES_AVENT[22].jeu, titre: titreCase(22) }; });
    ok(!r.c && !r.ouv && r.cas === "enquete" && /enquête/i.test(r.titre), "21/12 · la case 22 (l'enquête, à la place de la blague des rennes) reste fermée " + JSON.stringify(r));
    ok(!err.length, "21/12 · 0 erreur JS " + JSON.stringify(err)); await ctx.close(); }
  // 1 bis · 🆕 case 22 pas encore validée par Théo (VS_AVENT_NOUVEAU_22 absent) : le joueur garde la blague des rennes, l'admin ne voit que l'exemple inventé
  if (si("debut")) { const o = { quand: "2026-12-22T09:00:00", session: JOUEUR, ouvertes: [21], inactive: true }, { ctx, p, err } = await page(b, o);
    await p.evaluate(() => chargerAvent(true)); await p.waitForTimeout(600);
    await p.evaluate(() => ouvrirAvent()); await p.waitForTimeout(400); await p.click('.av-c[data-av="22"]'); await p.waitForTimeout(1600);
    await p.waitForFunction(() => /blague des rennes|enquête/i.test((document.querySelector(".av-case") || {}).innerText || ""), null, { timeout: 8000 }).catch(() => { });   // la case se remplit (lent sous charge)
    const t = await p.evaluate(corpsCase);
    // (seule une lecture « etat » peut partir, 5 s après l'ouverture, pour retrouver une question en cours : js/24-enquete.js ; elle ne lance rien et ne donne aucune question)
    ok(/blague des rennes/i.test(t) && !/enquête/i.test(t) && !o.enq.envois.some(c => c.op !== "etat"), "case 22 pas encore validée : le joueur voit toujours la blague des rennes, rien n'est lancé à l'enquête (au plus une lecture d'état) " + JSON.stringify({ t: t.slice(0, 60), envois: o.enq.envois.map(c => c.op) }));
    ok(!err.length, "0 erreur JS " + JSON.stringify(err)); await ctx.close(); }
  if (si("debut")) for (const q of ["2026-12-12T09:00:00", "2026-12-22T09:00:00"]) { const o = { quand: q, session: ADMIN, admin: true, ouvertes: [21], inactive: true }, { ctx, p, err } = await page(b, o);
    await p.evaluate(() => chargerAvent(true)); await p.waitForTimeout(600);
    await p.evaluate(() => { if (!caseOuvrable(22)) AVENT_APERCU = true; ouvrirCaseAvent(22); });   // avant le 22 : l'aperçu admin de l'Avent
    await p.waitForFunction(() => /Lancer/.test((document.querySelector(".av-case") || {}).innerText || ""), null, { timeout: 8000 }).catch(() => { });   // la case se remplit (plus ou moins vite sous charge)
    let t = await p.evaluate(corpsCase);
    const avant = t; if (/Lancer/.test(t)) { await p.click("[data-enq-go]"); await attendreJeu(p, /inventée/, 8000); await p.waitForTimeout(300); t = await p.evaluate(() => (document.querySelector(".enq-jeu") || {}).innerText || ""); }
    ok(/Enquête de Noël/i.test(avant) && /inventée/.test(t) && !/Question de test/.test(t) && !o.enq.envois.some(c => c.op === "debut" || c.op === "repondre"), q.slice(0, 10) + " · admin, case pas encore validée : la nouvelle case avec l'EXEMPLE inventé seulement, jamais les vraies questions");
    if (q.startsWith("2026-12-12")) await p.screenshot({ path: DOSSIER + "/0-admin-exemple-case22.png" });
    ok(!err.length, q.slice(0, 10) + " · 0 erreur JS " + JSON.stringify(err)); await ctx.close(); }
  // 2 · le 22/12, Clément, clair puis sombre : le nouveau déroulé (une question à la fois, dans la carte 3D en plein écran)
  const jeu = () => { const j = document.querySelector(".enq-jeu"); return j ? { t: j.innerText, plein: !!j.closest(".gp-plein"), ch: j.querySelectorAll(".enq-ch [data-enq-c]").length, pause: !!j.querySelector("[data-enq-pause]"), suite: !!j.querySelector("[data-enq-suite]"), x: !!j.querySelector(".av-x, .gpp-x") } : null; };
  const repondre = async (p, i) => { await p.click('.enq-jeu [data-enq-c$=",' + i + '"]'); await p.waitForTimeout(100); await p.click(".enq-jeu [data-enq-ok]"); await p.waitForTimeout(600); };
  const fermerAnnonces = p => p.evaluate(() => document.querySelectorAll(".revel, .tuto").forEach(x => x.remove()));
  /** l'affichette « Ce mois-ci » (js/5-plateau.js, ouvrirPiegeDuMois) s'ouvre toute seule, un peu après l'ouverture de l'appli (le 1er écran d'un mois) :
   *  on la guette ~2,5 s et on la ferme par son bouton « Compris 🏁 » avant de toucher quoi que ce soit (sinon elle prend le clic) */
  const fermerAffichette = async p => { for (let i = 0; i < 10; i++) { const b = await p.$('.tuto[aria-label="Ce mois-ci"] [data-pg="ok"]'); if (b) { await b.click().catch(() => { }); await p.waitForTimeout(600); } else await p.waitForTimeout(250); } await fermerAnnonces(p); };
  for (const sombre of tons("clair", "sombre")) {
    const tag = sombre ? " (sombre)" : " (clair)", sfx = sombre ? "-sombre" : "", o = { quand: "2026-12-22T09:00:00", session: JOUEUR, sombre, ouvertes: [21] };
    const { ctx, p, err } = await page(b, o);
    await p.evaluate(() => chargerAvent(true)); await p.waitForTimeout(600);
    await p.evaluate(() => ouvrirAvent()); await p.waitForTimeout(400); await p.click('.av-c[data-av="22"]'); await p.waitForTimeout(1600);
    let t = await p.evaluate(corpsCase);
    ok(/Enquête de Noël/i.test(t) && /Lancer l'enquête/.test(t) && !/Question de test/.test(t) && /une à une/.test(t) && t.includes("🔎 Ce type d'enquête reviendra chaque mois de 2027, sur la carte du mois."), "22/12 · la case : la règle (questions une à une, sur la carte 3D), la phrase sur 2027 et « Lancer l'enquête » ; aucune question" + tag);
    ok(!o.enq.envois.some(c => c.op === "debut"), "22/12 · ouvrir la case ne lance rien" + tag);
    await p.screenshot({ path: DOSSIER + "/1-case-avant" + sfx + ".png" });
    await p.click("[data-enq-go]"); await p.waitForTimeout(400);   // ⚠️ v22.27 : la confirmation « Une seule tentative » d'abord
    const conf = await p.evaluate(() => { const c = document.querySelector(".une-conf"); return c ? c.innerText : ""; });
    ok(/Une seule tentative/i.test(conf) && /définitive/.test(conf) && /pas entre deux réunions/.test(conf), "22/12 · « Lancer » ouvre d'abord la confirmation « ⚠️ Une seule tentative »" + tag, conf.slice(0, 200));
    await p.screenshot({ path: DOSSIER + "/1b-confirmation" + sfx + ".png" });
    await p.click('.une-conf [data-uc="non"]'); await p.waitForTimeout(400);
    ok(!o.enq.envois.some(c => c.op === "debut") && !(await p.evaluate(() => !!document.querySelector(".une-conf"))), "22/12 · « Plus tard » : rien n'est lancé" + tag);
    await p.click("[data-enq-go]"); await p.waitForTimeout(400); await p.click('.une-conf [data-uc="oui"]'); await p.waitForTimeout(1500); await fermerAnnonces(p);
    await p.waitForFunction(() => { const j = document.querySelector(".enq-jeu"); return !!j && !!j.closest(".gp-plein") && /Question 1\//.test(j.innerText); }, null, { timeout: 10000 }).catch(() => { }); await fermerAnnonces(p);   // la carte 3D met plus ou moins de temps à s'ouvrir
    let j1 = await p.evaluate(jeu);
    const n1 = await p.evaluate(() => ({ cas: !!document.querySelector(".av-case"), qs: (document.body.innerText.match(/Question de test n° \d/g) || []), gp2d: ETAT.gp2d, v3: ETAT.gpVue3, plein: !!document.querySelector(".gp-plein") }));
    ok(j1 && /Question 1\/5/.test(j1.t) && j1.ch === 5 && !j1.pause && !j1.suite && !n1.cas && n1.qs.join() === "Question de test n° 1" && n1.gp2d === "0" && n1.v3 === "visite",
      "« Lancer » : la case se ferme, la carte 3D (Visite) s'ouvre, la question 1 SEULE par-dessus, 5 choix, aucun bouton Pause " + JSON.stringify(Object.assign({}, n1, { j: j1 && j1.t.slice(0, 60) })) + tag);
    ok(n1.plein && j1.plein, "la question s'affiche dans la carte 3D en plein écran" + tag);
    { const db = await p.evaluate(() => [...document.querySelectorAll(".enq-jeu *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).length); ok(!db, "390 px : le panneau de la question ne déborde pas" + tag); }
    await p.screenshot({ path: DOSSIER + "/2-question-3d" + sfx + ".png" });
    await p.click('.enq-jeu [data-enq-c="0,2"]'); await p.waitForTimeout(100);
    ok(!o.enq.envois.some(c => c.op === "repondre"), "un toucher sur un choix ne l'envoie pas encore (il faut valider)" + tag);
    await p.click('.enq-jeu [data-enq-c="0,0"]'); await p.click(".enq-jeu [data-enq-ok]"); await attendreJeu(p, /Réponse enregistrée · 1\/5/, 3000);
    const j2 = await p.evaluate(jeu);
    ok(j2 && /Réponse enregistrée · 1\/5/.test(j2.t) && /Question 2 dans 3/.test(j2.t) && j2.pause && !j2.suite && !j2.ch && !/Question de test/.test(j2.t), "réponse validée : « Question 2 dans 3… » avec « ⏸️ Pause », aucune question visible " + JSON.stringify(j2 && j2.t.slice(0, 80)) + tag);
    await p.screenshot({ path: DOSSIER + "/3-entre-deux-pause" + sfx + ".png" });
    const avantPause = o.enq.envois.length;
    // le décompte avance d'un cran par seconde : on attend « 2… » (au plus 2,5 s), sans jamais voir la question 2 avant
    const t2 = Date.now(), vu2 = await attendreJeu(p, /Question 2 dans 2/, 2500), dt2 = Date.now() - t2, j2b = await p.evaluate(jeu);
    ok(vu2 && j2b && /Question 2 dans 2/.test(j2b.t) && !j2b.ch && j2b.pause, "le décompte avance (3… 2…), la question 2 n'est pas encore là (" + dt2 + " ms d'attente)" + tag);
    ok(!o.enq.D.Clément.q[1], "pendant le décompte, aucun chrono : la question 2 n'est pas encore partie du serveur" + tag);
    const pauseTouchee = await p.evaluate(() => { const x = document.querySelector(".enq-jeu [data-enq-pause]"); if (x) x.click(); return !!x; }); await p.waitForTimeout(3500);   // le panneau se redessine chaque seconde : on touche le bouton dans la page (un clic Playwright le voit « instable »)
    const pz = await p.evaluate(() => ({ jeu: !!document.querySelector(".enq-jeu"), pill: (document.querySelector(".enq-pill") || {}).textContent || "" }));
    ok(pauseTouchee && !pz.jeu && /en pause · 1\/5/.test(pz.pill) && o.enq.envois.length === avantPause, "⏸️ Pause pendant le décompte : il s'arrête (rien après 3,5 s), la pastille « en pause » reste, rien n'est demandé au serveur" + tag);
    await p.click(".enq-pill"); await attendreJeu(p, /Question 2\/5/, 8000); await fermerAnnonces(p);
    const j3 = await p.evaluate(jeu);
    ok(j3 && /Question 2\/5/.test(j3.t) && j3.ch === 5 && !j3.pause, "Reprendre : la question 2 s'affiche (son chrono part au serveur)" + tag);
    // l'appli fermée en pleine question 2, puis rouverte : on retrouve la même question
    await p.reload(); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await fermerAnnonces(p);
    await p.waitForFunction(() => !!document.querySelector(".enq-pill"), null, { timeout: 15000 }).catch(() => { });
    const pr = await p.evaluate(() => (document.querySelector(".enq-pill") || {}).textContent || "");
    ok(/Question 2 en cours/.test(pr), "appli fermée en pleine question 2 puis rouverte : « Question 2 en cours · Reprendre » " + JSON.stringify(pr) + tag);
    const dq = o.enq.D.Clément.q[1]; await p.click(".enq-pill"); await attendreJeu(p, /Question 2\/5/, 8000); await fermerAnnonces(p);
    const j4 = await p.evaluate(jeu);
    ok(j4 && /Question 2\/5/.test(j4.t) && o.enq.D.Clément.q[1] === dq && !o.enq.D.Clément.q[2], "on retrouve la même question 2, sans relancer son chrono ni ouvrir la 3" + tag);
    await repondre(p, 1);
    for (let k = 2; k < 5; k++) { const t0 = Date.now(); await attendreJeu(p, new RegExp("Question " + (k + 1) + "/5"), 7000); const attente = Date.now() - t0 + 600, jj = await p.evaluate(jeu);   // + 600 ms : l'attente déjà faite dans repondre()
      if (jj && attente < 2400) ok(false, "question " + (k + 1) + " : arrivée trop tôt (" + attente + " ms, décompte de 3 s)" + tag);
      if (!(jj && new RegExp("Question " + (k + 1) + "/5").test(jj.t) && !jj.pause)) ok(false, "question " + (k + 1) + " seule après le décompte de 3 s " + JSON.stringify(jj) + tag);
      else if (k === 2) ok(true, "sans rien toucher, la question suivante s'affiche seule au bout de 3 s" + tag);
      await repondre(p, k === 3 ? 0 : k); }
    ok(!o.enq.refus, "jamais de réponse refusée par le serveur (l'appli ne répond qu'à la question en cours)" + tag);
    await p.waitForTimeout(1200);
    t = await p.evaluate(corpsCase);
    const f = await p.evaluate(() => ({ jeu: !!document.querySelector(".enq-jeu"), plein: !!document.querySelector(".gp-plein"), ok: document.querySelectorAll(".enq-cor li.ok").length, ko: document.querySelectorAll(".enq-cor li.ko").length, bonne: (document.querySelector(".enq-cor li.ko .enq-bonne") || {}).textContent || "",
      clas: document.querySelectorAll(".enq .av-clas-l li").length, moi: (document.querySelector(".enq .av-clas-l li.moi") || {}).textContent || "", rec: recordsAvent().enquete, boutons: [...document.querySelectorAll(".av-case button")].map(x => x.textContent).join(" | ") }));
    ok(!f.jeu && !f.plein && f.ok === 4 && f.ko === 1 && /bonne réponse : Lettre D/.test(f.bonne), "après la 5e réponse : le plein écran se ferme, la case montre ✅ ×4, ❌ ×1 avec la bonne réponse " + JSON.stringify(f) + tag);
    ok(/4\/5/.test(t) && f.clas === 3 && /Clément/.test(f.moi) && /Classement en direct/i.test(t), "fin : le résultat et le classement en direct, moi surligné" + tag);
    ok(t.includes("🔎 Ce type d'enquête reviendra chaque mois de 2027, sur la carte du mois.") && !/(Dune|Château|Goûter|Anneau|Pandora|Multivers|silverstone|djeddah)/i.test(t), "fin : la phrase sur 2027, rien d'autre sur 2027" + tag);
    ok(!/rejou|Lancer|Question suivante/i.test(f.boutons), "fin : ni « rejouer » ni « Lancer » " + JSON.stringify(f.boutons) + tag);
    ok(typeof f.rec === "number" && Math.ceil(f.rec / 1e6) === 4, "le score rejoint les records de Noël (le roi le compte comme un jeu) " + f.rec + tag);
    await p.screenshot({ path: DOSSIER + "/4-fin" + sfx + ".png" }); await p.screenshot({ path: DOSSIER_N + "/enquete-fin" + sfx + ".png" });
    { const n = await p.evaluate(() => ({ net: !!document.querySelector(".gp-plein.net"), x: [...document.querySelectorAll(".av-case .av-x")].some(e => e.getClientRects().length > 0) })); ok(!n.net && n.x, "🧹 fin : plus d'écran net, la case de fin a son ✕ pour revenir " + JSON.stringify(n) + tag); }
    await p.evaluate(() => { const c = document.querySelector(".av-case"); if (c) c.scrollTop = 99999; }); await p.waitForTimeout(200);
    await p.screenshot({ path: DOSSIER + "/5-fin-classement" + sfx + ".png" });
    { const db = await p.evaluate(deborde); ok(!db.length, "390 px : l'écran de fin ne déborde pas " + JSON.stringify(db) + tag); }
    await p.evaluate(() => { document.querySelectorAll(".av-case").forEach(x => x.remove()); ouvrirCaseAvent(22); }); await p.waitForTimeout(1200);
    const g = await p.evaluate(() => ({ ok: document.querySelectorAll(".enq-cor li.ok").length, ko: document.querySelectorAll(".enq-cor li.ko").length, clas: document.querySelectorAll(".enq .av-clas-l li").length, go: !!document.querySelector("[data-enq-go]") }));
    ok(g.ok === 4 && g.ko === 1 && g.clas === 3 && !g.go, "la case rouverte : figée, mêmes ✅/❌, le classement à jour, rien à rejouer " + JSON.stringify(g) + tag);
    ok(!err.length, "22/12 · 0 erreur JS " + JSON.stringify(err) + tag);
    await ctx.close();
  }
  // 2 bis · 🗺️ le panneau de la carte (08/12) : couché sur le côté droit, debout en bandeau ; replié = barre fine, réponse depuis la barre
  const geo = () => { const j = document.querySelector(".enq-jeu"); if (!j) return null; const r = j.getBoundingClientRect(), W = innerWidth, H = innerHeight;
    const dans = (x, y) => { const e = document.elementFromPoint(x, y); return !!(e && e.closest(".enq-jeu")); };
    const bar = document.querySelector(".gp-plein .gpp-bar"), rb = bar ? bar.getBoundingClientRect() : null;
    const ok = j.querySelector("[data-enq-ok]"), ro = ok ? ok.getBoundingClientRect() : null;
    const hors = [...j.querySelectorAll("*")].filter(e => { const q = e.getBoundingClientRect(); return q.width && (q.right > W + 1 || q.left < -1 || q.bottom > H + 1); }).length;
    return { W, H, l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), b: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height), plie: j.classList.contains("plie"),
      centre: dans(W / 2, H / 2) || dans(W * 0.4, H * 0.45), barre: !!(rb && rb.width && r.left < rb.right && r.right > rb.left && r.top < rb.bottom && r.bottom > rb.top),
      okVu: !!(ro && ro.width && ro.top >= 0 && ro.bottom <= H + 1), hors, t2: j.innerText, lettres: [...j.querySelectorAll(".enq-jl [data-enq-c]")].map(x => x.textContent.trim()).join(""),
      pref: [...j.querySelectorAll(".enq-ch [data-enq-c] .enq-jlet")].map(x => x.textContent.trim()).join(" "), q: !!j.querySelector(".enq-jq") }; };
  /** 🧹 écran net (08/12) : pendant une question, ni barre du haut ni ✕, ni pastilles des pilotes, ni ligne d'état ; la carte reçoit les gestes */
  const net = () => { const P = typeof GP_PLEIN !== "undefined" && GP_PLEIN, o = P && P.o, vu = s => [...(o ? o.querySelectorAll(s) : [])].some(e => e.getClientRects().length > 0);
    const e = document.elementFromPoint(innerWidth * 0.3, innerHeight * 0.5);
    return o ? { net: o.classList.contains("net"), barre: vu(".gpp-bar"), x: vu(".gpp-fermer"), pastilles: vu(".gp-tags3"), etat: vu(".gp-st"), carte: !!(e && e.closest(".gp-scene")), mode: GP_INST && GP_INST.api.mode() } : null; };
  for (const [nom, w, h] of [["paysage", 844, 390], ["portrait", 390, 844]].filter(x => si(x[0] === "paysage" ? "couche" : "debout"))) for (const sombre of [false, true]) {
    const nq = nom === "portrait" && sombre ? 3 : 5, tag = " (" + nom + " " + w + "×" + h + (sombre ? ", sombre" : ", clair") + (nq !== 5 ? ", " + nq + " questions" : "") + ")", sfx = "-" + (sombre ? "sombre" : "clair");
    const o = { quand: "2026-12-22T09:00:00", session: JOUEUR, sombre, ouvertes: [21], w, h, dsf: 2, nq };
    const { ctx, p, err } = await page(b, o);
    await p.evaluate(() => chargerAvent(true)); await p.waitForTimeout(600);
    await p.evaluate(() => ouvrirCaseAvent(22)); await p.waitForTimeout(1500);
    await p.click("[data-enq-go]"); await p.waitForTimeout(400); await p.click('.une-conf [data-uc="oui"]'); await attendreJeu(p, /Question 1/, 30000); await fermerAnnonces(p);
    await p.click('.enq-jeu [data-enq-c="0,2"]'); await p.waitForTimeout(250);
    let g = await p.evaluate(geo);
    ok(g && !g.plie && g.q && g.pref === "A. B. C. D. E." && new RegExp("Question 1/" + nq).test(g.t2) && /Replier/.test(g.t2), "déplié : la question complète, les choix préfixés A. B. C. D. E., « Replier », « Question 1/" + nq + " » " + JSON.stringify(g && { pref: g.pref, t: g.t2.slice(0, 40) }) + tag);
    if (nom === "paysage") ok(g && g.l >= g.W / 2 && g.w <= 345 && !g.centre && !g.barre && g.okVu && !g.hors, "couché : le panneau est sur le côté droit (≤ 340 px), le centre de la carte reste libre, sous la barre des vues, « Valider » visible " + JSON.stringify(g && { l: g.l, w: g.w, t: g.t, b: g.b, centre: g.centre, barre: g.barre }) + tag);
    else ok(g && g.l <= 0 && g.r >= g.W && g.b >= g.H - 1 && g.h <= g.H / 2 + 1 && !g.barre && g.okVu && !g.hors && !g.centre, "debout : bandeau compact en bas (≤ la moitié de l'écran), le centre de la carte reste libre, « Valider » visible " + JSON.stringify(g && { t: g.t, h: g.h, centre: g.centre }) + tag);
    await p.screenshot({ path: DOSSIER_P + "/" + nom + "-deplie" + sfx + ".png" });
    { const n = await p.evaluate(net); ok(n && n.net && !n.barre && !n.x && !n.pastilles && !n.etat && n.carte && n.mode === "helico", "🧹 écran net pendant la question : ni barre du haut ni ✕, ni pastilles des pilotes, ni ligne d'état ; la carte (Visite, libre) reçoit les gestes " + JSON.stringify(n) + tag); }
    if (nom === "paysage") await p.screenshot({ path: DOSSIER_N + "/enquete-paysage-deplie" + sfx + ".png" });
    // replier
    await p.click('.enq-jeu [data-enq-plie="1"]'); await p.waitForTimeout(250);
    g = await p.evaluate(geo);
    ok(g && g.plie && !g.q && g.lettres === "ABCDE" && new RegExp("Q1/" + nq).test(g.t2) && /⏱️/.test(g.t2) && /Revoir la question/.test(g.t2) && /Valider C/.test(g.t2) && !g.centre && !g.barre && g.okVu && !g.hors && g.h <= (nom === "paysage" ? 64 : 130),
      "replié : une barre fine « 🔎 Q1/" + nq + " », le chrono, A B C D E (le choix gardé : « Valider C »), « Revoir la question », sans la question " + JSON.stringify(g && { h: g.h, l: g.l, lettres: g.lettres, t: g.t2.replace(/\n/g, " ") }) + tag);
    const envoisAvant = o.enq.envois.filter(c => c.op === "repondre").length;
    await p.click('.enq-jeu .enq-jl [data-enq-c="0,1"]'); await p.waitForTimeout(250);
    g = await p.evaluate(geo);
    ok(g && /Valider B/.test(g.t2) && o.enq.envois.filter(c => c.op === "repondre").length === envoisAvant && (await p.evaluate(() => document.querySelector('.enq-jl [data-enq-c="0,1"]').getAttribute("aria-pressed"))) === "true", "replié : toucher « B » le sélectionne sans rien envoyer" + tag);
    await p.screenshot({ path: DOSSIER_P + "/" + nom + "-replie" + sfx + ".png" });
    if (nom === "paysage") await p.screenshot({ path: DOSSIER_N + "/enquete-paysage-replie" + sfx + ".png" });
    { const n = await p.evaluate(net); ok(n && n.net && !n.barre && !n.x && n.carte, "🧹 replié aussi : écran net, la carte reçoit les gestes" + tag); }
    await p.click(".enq-jeu [data-enq-ok]"); await p.waitForTimeout(600);
    const env = o.enq.envois.filter(c => c.op === "repondre");
    ok(env.length === envoisAvant + 1 && env[env.length - 1].q === 0 && env[env.length - 1].choix === 1 && o.enq.D.Clément.r[0] && o.enq.D.Clément.r[0][0] === 1, "replié : « ✓ Valider » envoie la réponse B à la question 1 (définitive)" + tag);
    const j2 = await p.evaluate(jeu);
    ok(j2 && new RegExp("Réponse enregistrée · 1/" + nq).test(j2.t) && /Question 2 dans/.test(j2.t) && j2.pause, "après la réponse depuis la barre : le décompte et « ⏸️ Pause » (pause seulement entre deux questions)" + tag);
    { const n = await p.evaluate(net); ok(n && !n.net && n.barre && n.x, "🧹 entre deux questions : la barre du haut et son ✕ reviennent " + JSON.stringify(n) + tag); }
    if (nom === "paysage") await p.screenshot({ path: DOSSIER_N + "/enquete-paysage-entre-deux" + sfx + ".png" });
    await attendreJeu(p, new RegExp("Q2/" + nq), 7000); await p.waitForTimeout(200); await fermerAnnonces(p);   // fin du décompte de 3 s (plus ou moins vite sous charge)
    g = await p.evaluate(geo);
    ok(g && g.plie && new RegExp("Q2/" + nq).test(g.t2) && g.lettres === "ABCDE" && /✓ Valider/.test(g.t2) && !/Valider [A-E]/.test(g.t2), "la question 2 arrive seule, toujours repliée (l'état est gardé), aucun choix présélectionné " + JSON.stringify(g && g.t2.replace(/\n/g, " ")) + tag);
    ok(!(await p.evaluate(() => !!document.querySelector(".enq-jeu [data-enq-pause]"))), "pendant la question, aucune pause possible (même repliée)" + tag);
    { const n = await p.evaluate(net); ok(n && n.net && !n.barre && !n.x, "🧹 question 2 : de nouveau l'écran net" + tag); }
    // déplier : la question 2 complète
    await p.click('.enq-jeu [data-enq-plie="0"]'); await p.waitForTimeout(250);
    g = await p.evaluate(geo);
    ok(g && !g.plie && g.q && /Question de test n° 2/.test(g.t2) && g.pref === "A. B. C. D. E." && (await p.evaluate(() => localStorage.getItem("versus.enqPlie"))) === "0", "« Revoir la question » redéplie : la question 2 complète, A. B. C. D. E." + tag);
    ok(!err.length, "panneau · 0 erreur JS " + JSON.stringify(err) + tag);
    await ctx.close();
  }
  // le nombre de questions n'est jamais écrit en dur dans le panneau
  { const src = fs.readFileSync(path.join(R, "js/24-enquete.js"), "utf8"), a = src.indexOf("function enqDessinerJeu"), z = src.indexOf("function enqClicJeu"), corps = src.slice(a, z);
    ok(a > 0 && z > a && !/["']\/5|5 choix|Les 5/.test(corps), "le panneau lit le nombre de questions et de choix (v.n, q.choix), aucun « 5 » écrit en dur"); }
  // 3 · 🛠️ l'exemple de l'admin : même déroulé, 2 questions inventées, rien n'est envoyé ; refusé à un joueur
  for (const sombre of si("exemple") ? [false, true] : []) {
    const tag = sombre ? " (sombre)" : " (clair)", o = { quand: "2026-12-10T09:00:00", session: ADMIN, admin: true, sombre };
    const { ctx, p, err } = await page(b, o);
    await p.evaluate(() => enqExemple()); await p.waitForTimeout(300);
    let t = await p.evaluate(corpsCase);
    ok(/Exemple/i.test(t) && /admin seul/i.test(t) && /Lancer/.test(t) && !/inventée/.test(t), "exemple admin : la fenêtre (règle + « Lancer »), aucune question" + tag);
    await p.click("[data-enq-go]"); await attendreJeu(p, /Question 1/, 30000); await fermerAnnonces(p);
    const j1 = await p.evaluate(jeu);
    ok(j1 && /Question 1\/2/.test(j1.t) && /inventée/.test(j1.t) && !j1.pause, "exemple : la question 1 inventée, sur la carte, sans pause" + tag);
    await repondre(p, 1);
    const j2 = await p.evaluate(jeu); ok(j2 && j2.pause && /Question 2 dans 3/.test(j2.t), "exemple : entre deux questions, décompte et « Pause »" + tag);
    await attendreJeu(p, /Question 2\/2/, 7000); await repondre(p, 0); await p.waitForTimeout(800);
    const f = await p.evaluate(() => ({ ok: document.querySelectorAll(".enq-cor li.ok").length, ko: document.querySelectorAll(".enq-cor li.ko").length, rec: recordsAvent().enquete }));
    ok(f.ok === 1 && f.ko === 1 && f.rec === undefined, "exemple : la correction ✅/❌, rien dans les records " + JSON.stringify(f) + tag);
    ok(!o.enq.envois.some(c => c.op === "debut" || c.op === "repondre"), "exemple : rien n'est envoyé au serveur" + tag);
    await p.screenshot({ path: DOSSIER + "/exemple-fin" + (sombre ? "-sombre" : "") + ".png" });
    ok(!err.length, "exemple · 0 erreur JS " + JSON.stringify(err) + tag); await ctx.close();
  }
  if (si("exemple")) { const { ctx, p } = await page(b, { quand: "2026-12-10T09:00:00", session: JOUEUR });
    const r = await p.evaluate(() => { enqExemple(); return !!document.querySelector(".enq-ov"); }); ok(!r, "exemple : refusé à un joueur"); await ctx.close(); }
  // 4 · 🎮 2027 : la carte 🔎 de 🎮 Jouer, 🔒 avant le 12, ouverte ensuite
  if (si("2027")) for (const [q, ouvert] of [["2027-01-11T09:00:00", false], ["2027-01-12T09:00:00", true]]) {
    const o = { quand: q, session: JOUEUR, id: 202701, ouvre: 20270112, ferme: 20270131 };
    const { ctx, p, err } = await page(b, o);
    await p.evaluate(() => { try { jxChoisir("jeux"); jxChoisirOnglet("jouer"); rendreTrophees(); } catch (e) { } }); await p.waitForTimeout(1500); await p.addStyleTag({ content: ".bulle-portrait { display: none !important; }" });
    const r = await p.evaluate(() => { const s = [...document.querySelectorAll(".jxf:not(.jxf-fouille)")].find(x => /enquête/i.test(x.textContent)); return s ? { t: s.textContent, b: !!s.querySelector("[data-jxenq]") } : null; });
    ok(r && (ouvert ? r.b && !/🔒/.test(r.t) : /🔒 ouvre le 12/.test(r.t) && !r.b), q.slice(0, 10) + " · carte « 🔎 L'enquête du mois » " + (ouvert ? "ouverte, bouton « Enquêter »" : "verrouillée jusqu'au 12") + " " + JSON.stringify(r && r.t.slice(0, 160)));
    ok(r && /5 questions sur la carte 3D/.test(r.t) && !/3 questions/.test(r.t) && (!ouvert || /5 questions t'attendent/.test(r.t)), q.slice(0, 10) + " · 🔢 la carte 2027 annonce 5 questions " + JSON.stringify(r && r.t.slice(0, 200)));
    if (ouvert && r && r.b) { await fermerAffichette(p); await p.click("[data-jxenq]"); await p.waitForTimeout(500); const t = await p.evaluate(corpsCase); ok(/Lancer l'enquête/.test(t) && !/Question de test/.test(t), "2027 · la fenêtre de l'enquête s'ouvre sur la règle et « Lancer »");
      ok(/5 questions sur des détails de la carte 3D/.test(t) && !/3 questions/.test(t), "2027 · 🔢 la règle de la fenêtre dit « 5 questions »");
      await p.screenshot({ path: DOSSIER + "/2027-fenetre-3-questions.png" });
      await p.click("[data-enq-go]"); await p.waitForTimeout(400); const c = await p.$('.une-conf [data-uc="oui"]'); if (c) { await c.click(); } await attendreJeu(p, /Question 1/, 30000); await fermerAnnonces(p);
      for (let k = 0; k < 5; k++) { const jj = await p.evaluate(jeu); if (!(jj && /Question \d\/5/.test(jj.t))) { ok(false, "2027 · question " + (k + 1) + "/5 attendue " + JSON.stringify(jj && jj.t.slice(0, 80))); break; } await repondre(p, k); if (k < 4) await attendreJeu(p, new RegExp("Question " + (k + 2) + "/5"), 7000); }
      await p.waitForTimeout(1200);
      const f = await p.evaluate(() => ({ ok: document.querySelectorAll(".enq-cor li.ok").length, ko: document.querySelectorAll(".enq-cor li.ko").length, t: (document.querySelector(".av-case") || {}).innerText || "" }));
      ok(f.ok + f.ko === 5 && /\/5/.test(f.t) && !/\/3/.test(f.t) && o.enq.envois.filter(c => c.op === "repondre").length === 5, "2027 · après 5 réponses c'est fini : correction de 5 questions, « …/5 » " + JSON.stringify({ ok: f.ok, ko: f.ko }));
      await p.screenshot({ path: DOSSIER + "/2027-fin-3-questions.png" }); }
    ok(!err.length, q.slice(0, 10) + " · 0 erreur JS " + JSON.stringify(err)); await ctx.close();
  }
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
