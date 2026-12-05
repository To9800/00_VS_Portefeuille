/* Test (05/12/2026) · 🔎 L'enquête des cartes 3D (js/24-enquete.js ; serveur app_scripts/versus/Enquete.js, V146).
   Fausses données uniquement : le serveur Google est intercepté, avec des questions INVENTÉES par ce test (jamais les vraies).
   Serveur local ouvert : python3 -m http.server 8884 &  puis  PORT=8884 node outils-tests/tenquete.js   (CAPTURES=… pour les captures)
   Vérifie : ni les vraies questions ni leurs réponses dans l'appli (dépôt public) ; le 21/12 la case 22 reste fermée ; le 22/12 la case 22
   (à la place de la blague des rennes) ouvre l'enquête : rien avant « Commencer », puis 5 questions, choix → Valider → 🔒 définitive ;
   jamais la correction avant la 5e réponse ; « Voir la carte 3D » ferme la case et ouvre la piste en 3D (Visite), la pastille garde
   le chrono et rouvre la case ; à la fin ✅/❌ + bonne réponse, le classement en direct, la phrase « reviendra en 2027 », aucun « rejouer » ;
   la case rouverte montre pareil ; le score rejoint le roi de Noël ; l'exemple admin (questions inventées, rien envoyé) ; la carte
   🔎 de 2027 (🔒 avant le 16) ; rien d'autre sur 2027 ; 0 erreur JS ; 390 px clair et sombre sans débordement. */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const PORT = process.env.PORT || 8884, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "enquete");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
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
/** faux Enquete.js : même forme de réponse que vsEnqVue_ (avant l'ouverture : rien ; questions seulement après « debut » ; correction seulement une fois fini) */
function fauxEnq(o, c) {
  const E = o.enq, j = +o.quand.slice(0, 10).replace(/-/g, ""), ms = Date.parse(o.quand) + E.tic * 1000; E.tic += 7; E.envois.push(c);
  const D = E.D, nom = o.session.nom || "Théo";
  if (c.op === "debut") { if (j < E.ouvre) return { ok: false, erreur: "pasEncore", message: "pas encore" }; if (!D[nom]) D[nom] = { d: ms, r: [null, null, null, null, null] }; }
  if (c.op === "repondre") { const x = D[nom]; if (!x) return { ok: false, erreur: "saisie", message: "Ouvre d'abord" }; if (x.r[c.q]) return Object.assign({ ok: true, deja: true, message: "Tu as déjà répondu" }, etat()); x.r[c.q] = [c.choix, ms]; }
  return Object.assign({ ok: true }, etat());
  function etat() {
    const v = { id: E.id, ouvre: E.ouvre, ferme: E.ferme, n: 5, choix: 5, ouverte: j >= E.ouvre && j <= E.ferme, finie: j > E.ferme }; if (E.avent) v.avent = "enquete";
    if (j >= E.ouvre) { v.titre = "Titre de test"; v.carte = "carte de test"; v.circuit = "abudhabi";
      const x = D[nom]; if (x) { const fini = x.r.every(Boolean), b = x.r.filter((a, k) => a && a[0] === FAUX[k].bonne).length; v.moi = { debut: x.d, reponses: x.r.map(a => a ? a[0] : null) };
        if (fini) Object.assign(v.moi, { fini: true, bonnes: b, s: Math.round((Math.max(...x.r.map(a => a[1])) - x.d) / 1000) });
        v.questions = FAUX.map(Q => ({ q: Q.q, choix: Q.choix.slice() })); if (fini) v.correction = FAUX.map(Q => Q.bonne); }
      v.classement = [{ nom: "Kévin", bonnes: 5, s: 140, app: "t" }, { nom: "Devlin", bonnes: 4, s: 95 }].concat(x && v.moi.fini ? [{ nom, bonnes: v.moi.bonnes, s: v.moi.s, app: "t" }] : []).sort((a, b) => b.bonnes - a.bonnes || a.s - b.s);
      v.joueurs = v.classement.length; }
    return { maintenant: ms, aujourdhui: j, enquetes: [v] };
  }
}
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand));
  o.enq = o.enq || { id: o.id || 202612, ouvre: o.ouvre || 20261222, ferme: o.ferme || 20261224, avent: (o.id || 202612) === 202612, D: {}, tic: 0, envois: [] };
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "enquete") return r.fulfill({ contentType: "application/json", body: JSON.stringify(fauxEnq(o, c)) });
    if (c.action === "aventCase") return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, accepte: true, ouvert: true, repart: 1, cases: (o.ouvertes || []).concat([c.jour]), mes: {}, classements: {}, nouveaux: o.inactive ? [] : [22] }) });
    if (c.action === "avent") return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, repart: 1, ouvert: true, cases: o.ouvertes || [], mes: {}, classements: {}, nouveaux: o.inactive ? [] : [22] }) });
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : donnees(o.session)) }); });
  await p.addInitScript(f => { localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.podMode", "jeux"); localStorage.setItem("versus.jxOnglet", "jouer");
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
  // 0 · 🔒 les vraies questions et réponses ne sont nulle part dans l'appli (dépôt public) ; on lit le serveur sans rien afficher
  { let vraies = []; try { const ctx = {}; vm.runInNewContext(fs.readFileSync(path.join(S, "versus/Enquete.js"), "utf8") + "\n;this.L = VS_ENQUETES;", ctx);
      ctx.L.forEach(E => E.questions.forEach(Q => { vraies.push(Q.q); Q.choix.filter(c => c.length >= 14).forEach(c => vraies.push(c)); })); } catch (e) { vraies = null; }
    if (vraies === null) console.log("(dépôt serveur absent : vérification du secret sautée)");
    else { const fichiers = []; const tour = d => fs.readdirSync(d, { withFileTypes: true }).forEach(f => { const x = path.join(d, f.name); if (f.isDirectory()) { if (!/^(\.git|node_modules|img|archives)$/.test(f.name)) tour(x); } else if (/\.(js|html|css|md|json|webmanifest)$/.test(f.name)) fichiers.push(x); }); tour(R);
      const fuites = fichiers.filter(f => { const t = fs.readFileSync(f, "utf8"); return vraies.some(q => t.includes(q)); }).map(f => path.relative(R, f));
      ok(vraies.length >= 5 && !fuites.length, "🔒 aucune vraie question ni aucun choix long de l'enquête dans le dépôt public (" + vraies.length + " textes vérifiés) " + JSON.stringify(fuites)); } }
  const b = await chromium.launch();
  // 1 · le 21/12 : la case 22 reste fermée, le serveur n'a rien dit
  { const { ctx, p, err } = await page(b, { quand: "2026-12-21T09:00:00", session: JOUEUR, ouvertes: [21] });
    const r = await p.evaluate(() => { ouvrirCaseAvent(22); return { c: !!document.querySelector(".av-case"), ouv: caseOuvrable(22), cas: CASES_AVENT[22].jeu, titre: titreCase(22) }; });
    ok(!r.c && !r.ouv && r.cas === "enquete" && /enquête/i.test(r.titre), "21/12 · la case 22 (l'enquête, à la place de la blague des rennes) reste fermée " + JSON.stringify(r));
    ok(!err.length, "21/12 · 0 erreur JS " + JSON.stringify(err)); await ctx.close(); }
  // 1 bis · 🆕 case 22 pas encore validée par Théo (VS_AVENT_NOUVEAU_22 absent) : le joueur garde la blague des rennes, l'admin ne voit que l'exemple inventé
  { const o = { quand: "2026-12-22T09:00:00", session: JOUEUR, ouvertes: [21], inactive: true }, { ctx, p, err } = await page(b, o);
    await p.evaluate(() => chargerAvent(true)); await p.waitForTimeout(600);
    await p.evaluate(() => ouvrirAvent()); await p.waitForTimeout(400); await p.click('.av-c[data-av="22"]'); await p.waitForTimeout(1600);
    const t = await p.evaluate(corpsCase);
    ok(/blague des rennes/i.test(t) && !/enquête/i.test(t) && !o.enq.envois.length, "case 22 pas encore validée : le joueur voit toujours la blague des rennes, rien n'est demandé à l'enquête");
    ok(!err.length, "0 erreur JS " + JSON.stringify(err)); await ctx.close(); }
  for (const q of ["2026-12-12T09:00:00", "2026-12-22T09:00:00"]) { const o = { quand: q, session: ADMIN, admin: true, ouvertes: [21], inactive: true }, { ctx, p, err } = await page(b, o);
    await p.evaluate(() => chargerAvent(true)); await p.waitForTimeout(600);
    await p.evaluate(() => { if (!caseOuvrable(22)) AVENT_APERCU = true; ouvrirCaseAvent(22); }); await p.waitForTimeout(1400);   // avant le 22 : l'aperçu admin de l'Avent
    let t = await p.evaluate(corpsCase); if (process.env.DBG) console.log("DBA", t.slice(0, 400), await p.evaluate(() => { try { return JSON.stringify({ adm: estAdmin(), ap: aventApercu(), ouv: caseOuvrable(22) }); } catch (e) { return e.message; } }));
    if (/Commencer/.test(t)) { await p.click("[data-enq-go]"); await p.waitForTimeout(300); t = await p.evaluate(corpsCase); }
    ok(/Enquête de Noël/i.test(t) && /inventée/.test(t) && !/Question de test/.test(t) && !o.enq.envois.some(c => c.op === "debut" || c.op === "repondre"), q.slice(0, 10) + " · admin, case pas encore validée : la nouvelle case avec l'EXEMPLE inventé seulement, jamais les vraies questions");
    if (q.startsWith("2026-12-12")) await p.screenshot({ path: DOSSIER + "/0-admin-exemple-case22.png" });
    ok(!err.length, q.slice(0, 10) + " · 0 erreur JS " + JSON.stringify(err)); await ctx.close(); }
  // 2 · le 22/12, Clément, clair puis sombre : tout le parcours
  for (const sombre of [false, true]) {
    const tag = sombre ? " (sombre)" : " (clair)", sfx = sombre ? "-sombre" : "", o = { quand: "2026-12-22T09:00:00", session: JOUEUR, sombre, ouvertes: [21] };
    const { ctx, p, err } = await page(b, o);
    await p.evaluate(() => chargerAvent(true)); await p.waitForTimeout(600);
    await p.evaluate(() => ouvrirAvent()); await p.waitForTimeout(400); await p.click('.av-c[data-av="22"]'); await p.waitForTimeout(1600);
    let t = await p.evaluate(corpsCase); if (process.env.DBG) console.log("DBG", await p.evaluate(() => JSON.stringify({ nv: aventVu() && aventVu().nouveaux, srv: !!AVENT_SRV })));
    ok(/Enquête de Noël/i.test(t) && /Commencer l'enquête/.test(t) && !/Question de test/.test(t) && /5 questions/.test(t), "22/12 · la case s'ouvre sur la règle et « Commencer » : aucune question avant le départ du chrono" + tag);
    ok(!o.enq.envois.some(c => c.op === "debut"), "22/12 · ouvrir la case ne lance pas le chrono tout seul" + tag);
    await p.screenshot({ path: DOSSIER + "/1-regle" + sfx + ".png" });
    await p.click("[data-enq-go]"); await p.waitForTimeout(700);
    t = await p.evaluate(corpsCase);
    const d = await p.evaluate(() => ({ q: document.querySelectorAll(".enq-q > li").length, ch: document.querySelectorAll(".enq-q > li:first-child .enq-ch .btn").length, cor: !!document.querySelector(".enq-cor") }));
    ok(d.q === 5 && d.ch === 5 && !d.cor && /0\/5 répondue/.test(t) && /Voir la carte 3D/.test(t), "après « Commencer » : 5 questions de 5 choix, le chrono, « Voir la carte 3D », pas de correction " + JSON.stringify(d) + tag);
    await p.screenshot({ path: DOSSIER + "/2-questions" + sfx + ".png" });
    await p.click('[data-enq-c="0,0"]'); await p.waitForTimeout(150);
    ok(!o.enq.envois.some(c => c.op === "repondre"), "un toucher sur un choix ne l'envoie pas encore (il faut valider)" + tag);
    await p.click("[data-enq-ok]"); await p.waitForTimeout(600);
    const r1 = await p.evaluate(() => ({ lock: !!document.querySelector(".enq-q > li:first-child .enq-ok"), dis: [...document.querySelectorAll('.enq-q > li:first-child .enq-ch .btn')].every(x => x.disabled), cor: !!document.querySelector(".enq-cor"), t: document.querySelector(".enq-barre").textContent }));
    ok(r1.lock && r1.dis && !r1.cor && /1\/5/.test(r1.t), "« Valider » : réponse 🔒 définitive (choix grisés), 1/5, toujours pas de correction " + JSON.stringify(r1) + tag);
    await p.screenshot({ path: DOSSIER + "/3-reponse" + sfx + ".png" });
    // 🗺️ la carte, puis la pastille
    await p.click("[data-enq-carte]"); await p.waitForTimeout(900);
    await p.evaluate(() => document.querySelectorAll(".revel, .tuto").forEach(x => x.remove()));   // une annonce du jour, fermée d'abord
    const c1 = await p.evaluate(() => ({ cas: !!document.querySelector(".av-case"), pill: (document.querySelector(".enq-pill") || {}).textContent || "", piste: !!document.querySelector("#gp-piste"), vue: vueActive(), gp2d: ETAT.gp2d, v3: ETAT.gpVue3 }));
    ok(!c1.cas && /Enquête · 1\/5/.test(c1.pill) && c1.piste && c1.gp2d === "0" && c1.v3 === "visite", "« Voir la carte 3D » : la case se ferme, la piste s'ouvre en 3D (Visite), la pastille garde 1/5 et le chrono " + JSON.stringify(c1) + tag);
    { const db = await p.evaluate(deborde); ok(!db.length, "390 px : la pastille ne déborde pas " + JSON.stringify(db) + tag); }
    await p.screenshot({ path: DOSSIER + "/4-carte-pastille" + sfx + ".png" });
    await p.evaluate(() => document.querySelectorAll(".revel, .tuto").forEach(x => x.remove()));   // une annonce du jour, fermée d'abord
    await p.click(".enq-pill"); await p.waitForTimeout(1600);
    const r2 = await p.evaluate(() => ({ cas: !!document.querySelector(".av-case .enq"), lock: !!document.querySelector(".enq-q > li:first-child .enq-ok"), go: !!document.querySelector("[data-enq-go]"), pill: !!document.querySelector(".enq-pill") }));
    ok(r2.cas && r2.lock && !r2.go && !r2.pill, "la pastille rouvre la case : la 1re réponse est toujours là, le chrono n'est pas reparti " + JSON.stringify(r2) + tag);
    ok(o.enq.envois.filter(c => c.op === "debut").length === 1, "un seul départ de chrono envoyé au serveur" + tag);
    for (let k = 1; k < 5; k++) { await p.click('[data-enq-c="' + k + "," + (k === 3 ? 0 : k) + '"]'); await p.waitForTimeout(100); await p.click("[data-enq-ok]"); await p.waitForTimeout(500);
      if (k < 4) { const c = await p.evaluate(() => !!document.querySelector(".enq-cor")); if (c) ok(false, "correction montrée avant la fin (question " + (k + 1) + ")" + tag); } }
    t = await p.evaluate(corpsCase);
    const f = await p.evaluate(() => ({ ok: document.querySelectorAll(".enq-cor li.ok").length, ko: document.querySelectorAll(".enq-cor li.ko").length, bonne: (document.querySelector(".enq-cor li.ko .enq-bonne") || {}).textContent || "",
      clas: document.querySelectorAll(".enq .av-clas-l li").length, moi: (document.querySelector(".enq .av-clas-l li.moi") || {}).textContent || "", rec: recordsAvent().enquete,
      boutons: [...document.querySelectorAll(".av-case button")].map(x => x.textContent).join(" | ") }));
    ok(f.ok === 4 && f.ko === 1 && /bonne réponse : Lettre D/.test(f.bonne), "fin : ✅ ×4, ❌ ×1 avec la bonne réponse à côté " + JSON.stringify(f) + tag);
    ok(/4\/5/.test(t) && f.clas === 3 && /Clément/.test(f.moi) && /Classement en direct/i.test(t), "fin : le résultat et le classement en direct (bonnes réponses puis temps), moi surligné " + tag);
    ok(t.includes("🔎 Ce type d'enquête reviendra chaque mois de 2027, sur la carte du mois.") && !/(Dune|Château|Goûter|Anneau|Pandora|Multivers|silverstone|djeddah)/i.test(t), "fin : la phrase « reviendra chaque mois de 2027 », et rien d'autre sur 2027" + tag);
    ok(!/rejou/i.test(f.boutons) && !/rejou/i.test(t), "fin : aucun bouton « rejouer » " + JSON.stringify(f.boutons) + tag);
    ok(typeof f.rec === "number" && Math.ceil(f.rec / 1e6) === 4, "le score rejoint les records de Noël (le roi le compte comme un jeu) " + f.rec + tag);
    await p.screenshot({ path: DOSSIER + "/5-fin" + sfx + ".png", fullPage: false });
    await p.evaluate(() => { const c = document.querySelector(".av-case .av-corps"); if (c) c.parentElement.parentElement.scrollTop = 99999; }); await p.waitForTimeout(200);
    await p.screenshot({ path: DOSSIER + "/6-fin-classement-phrase" + sfx + ".png" });
    { const db = await p.evaluate(deborde); ok(!db.length, "390 px : l'écran de fin ne déborde pas " + JSON.stringify(db) + tag); }
    // la case rouverte
    await p.evaluate(() => { document.querySelectorAll(".av-case").forEach(x => x.remove()); ouvrirCaseAvent(22); }); await p.waitForTimeout(1200);
    const g = await p.evaluate(() => ({ ok: document.querySelectorAll(".enq-cor li.ok").length, ko: document.querySelectorAll(".enq-cor li.ko").length, clas: document.querySelectorAll(".enq .av-clas-l li").length, go: !!document.querySelector("[data-enq-go]"), ch: document.querySelectorAll(".enq-ch .btn").length }));
    ok(g.ok === 4 && g.ko === 1 && g.clas === 3 && !g.go && !g.ch, "la case rouverte : mêmes ✅/❌, le classement à jour, rien à rejouer " + JSON.stringify(g) + tag);
    await p.screenshot({ path: DOSSIER + "/7-case-rouverte" + sfx + ".png" });
    ok(!err.length, "22/12 · 0 erreur JS " + JSON.stringify(err) + tag);
    await ctx.close();
  }
  // 3 · 🛠️ l'exemple de l'admin : 2 questions inventées, joué sur l'appareil, rien d'envoyé ; refusé à un joueur
  for (const sombre of [false, true]) {
    const tag = sombre ? " (sombre)" : " (clair)", o = { quand: "2026-12-10T09:00:00", session: ADMIN, admin: true, sombre };
    const { ctx, p, err } = await page(b, o);
    await p.evaluate(() => enqExemple()); await p.waitForTimeout(300);
    let t = await p.evaluate(corpsCase);
    ok(/Exemple/i.test(t) && /admin seul/i.test(t), "exemple admin : la fenêtre s'ouvre" + tag);
    await p.click("[data-enq-go]"); await p.waitForTimeout(200);
    const q = await p.evaluate(() => [...document.querySelectorAll(".enq-q > li > p")].map(x => x.textContent));
    ok(q.length === 2 && q.every(x => /inventée/.test(x)), "exemple : 2 questions, marquées « inventée »" + tag);
    await p.screenshot({ path: DOSSIER + "/exemple-questions" + (sombre ? "-sombre" : "") + ".png" });
    await p.click('[data-enq-c="0,1"]'); await p.click("[data-enq-ok]"); await p.waitForTimeout(150); await p.click('[data-enq-c="1,0"]'); await p.click("[data-enq-ok]"); await p.waitForTimeout(200);
    const f = await p.evaluate(() => ({ ok: document.querySelectorAll(".enq-cor li.ok").length, ko: document.querySelectorAll(".enq-cor li.ko").length, rec: recordsAvent().enquete }));
    ok(f.ok === 1 && f.ko === 1 && f.rec === undefined, "exemple : la correction ✅/❌, rien dans les records " + JSON.stringify(f) + tag);
    ok(!o.enq.envois.some(c => c.op === "debut" || c.op === "repondre"), "exemple : rien n'est envoyé au serveur" + tag);
    await p.screenshot({ path: DOSSIER + "/exemple-fin" + (sombre ? "-sombre" : "") + ".png" });
    ok(!err.length, "exemple · 0 erreur JS " + JSON.stringify(err) + tag); await ctx.close();
  }
  { const { ctx, p } = await page(b, { quand: "2026-12-10T09:00:00", session: JOUEUR });
    const r = await p.evaluate(() => { enqExemple(); return !!document.querySelector(".enq-ov"); }); ok(!r, "exemple : refusé à un joueur"); await ctx.close(); }
  // 4 · 🎮 2027 : la carte 🔎 de 🎮 Jouer, 🔒 avant le 16, ouverte ensuite
  for (const [q, ouvert] of [["2027-01-10T09:00:00", false], ["2027-01-16T09:00:00", true]]) {
    const o = { quand: q, session: JOUEUR, id: 202701, ouvre: 20270116, ferme: 20270131 };
    const { ctx, p, err } = await page(b, o);
    await p.evaluate(() => { try { jxChoisir("jeux"); jxChoisirOnglet("jouer"); rendreTrophees(); } catch (e) { } }); await p.waitForTimeout(1500);
    const r = await p.evaluate(() => { const s = [...document.querySelectorAll(".jxf")].find(x => /enquête/i.test(x.textContent)); return s ? { t: s.textContent, b: !!s.querySelector("[data-jxenq]") } : null; });
    ok(r && (ouvert ? r.b && !/🔒/.test(r.t) : /🔒 ouvre le 16/.test(r.t) && !r.b), q.slice(0, 10) + " · carte « 🔎 L'enquête du mois » " + (ouvert ? "ouverte, bouton « Enquêter »" : "verrouillée jusqu'au 16") + " " + JSON.stringify(r && r.t.slice(0, 160)));
    if (ouvert && r && r.b) { await p.click("[data-jxenq]"); await p.waitForTimeout(500); const t = await p.evaluate(corpsCase); ok(/Commencer/.test(t) && !/Question de test/.test(t), "2027 · la fenêtre de l'enquête s'ouvre sur « Commencer »"); }
    ok(!err.length, q.slice(0, 10) + " · 0 erreur JS " + JSON.stringify(err)); await ctx.close();
  }
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
