/* Test (05/12/2026, Théo : par équité) · 💻 / 📱 L'APPAREIL DU RECORD des jeux de 2027, à côté du score (comme les jeux de Noël 2026).
   💻 = ordinateur, à la souris (« o ») · 📱 = téléphone ou tablette, au doigt (« t ») ; ancien record sans appareil : rien d'affiché.
   Fausses données uniquement : le serveur Google est intercepté et répond avec le VRAI code du serveur (app_scripts/versus, faux Apps Script,
   le monde de outils/tester-semaine.js + Appareil.js). Serveur local : python3 -m http.server 8797 &  puis  PORT=8797 node outils-tests/tappareil-2027.js
   (SERVEUR=… le dossier app_scripts ; CAPTURES=… le dossier des captures, par défaut /tmp/versus-captures/appareil-2027)
   Vérifie (oui/non) :
   1. un navigateur à la souris dit « o », un téléphone (écran tactile) dit « t » (appareilJeu) ; htmlAppareil : 💻, 📱, rien pour le reste.
   2. 🎲 petit jeu (🥁 marteleurs, janvier) joué EN VRAI dans l'appli : à la souris → envoyé « o », gardé « o » par le serveur, 💻 au classement ;
      au doigt → « t », 📱 ; une valeur farfelue envoyée (« zz ») est ignorée par le serveur (pas d'icône) ; un ancien record sans appareil : rien, 0 erreur.
   3. 🦩 grand jeu (croquet, mars) : le tableau du mini-jeu montre 💻 / 📱 à côté du score, rien pour l'ancien record ; les 5 grands jeux envoient l'appareil.
   4. 🗝️ la fouille (trésor de janvier) : trouvé dans l'appli à la souris → « o » envoyé et gardé, 💻 dans le classement du trésor ; au doigt → 📱.
   5. 390 px clair et sombre : rien ne déborde ; 0 erreur JS ; captures (classement d'un petit jeu, d'un grand jeu, de la fouille). */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const PORT = process.env.PORT || 8797, URL = "http://localhost:" + PORT + "/index.html";
const SRV = process.env.SERVEUR || path.join(__dirname, "..", "..", "app_scripts");
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "appareil-2027");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const lit = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8"), litS = f => fs.readFileSync(path.join(SRV, f), "utf8");
const ko = [], ok = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); if (!c) ko.push(m); };

/* ---------- le vrai serveur, dans node (le monde de outils/tester-semaine.js, plus l'appareil du record) ---------- */
function serveur() {
  const TS = litS("outils/tester-semaine.js");
  let src = TS.slice(TS.indexOf("const CLES"), TS.indexOf("\nlet ko"));
  src = src.replace('"Semaine.js", "JeuxSaison.js"]', '"Semaine.js", "JeuxSaison.js", "Appareil.js"]');
  if (!/Appareil\.js/.test(src)) throw new Error("le monde de tester-semaine.js n'a pas pu être repris (liste des fichiers changée ?)");
  return new Function("vm", "fs", "path", "D", "require", src + "\nreturn monde();")(vm, fs, path, path.join(SRV, "versus"), require);
}
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"], CLE = { "Kévin": "k", "Clément": "c", "Devlin": "d", "Théo": "t", "Nicolas": "n" };
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 125, genere: "2027-01-09T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202611, 1000, 0.01), ligne(202612, 1010, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202611, 0.01], [202612, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
/** l'heure du faux serveur, partout (petits jeux, mini-jeux, trésors) : « 2027-01-20 10:00 » à Paris */
function quand(sb, t) { sb.quand(t); const ms = sb.vsSemMs_(), j = sb.vsSemJour_(ms);
  vm.runInContext("VS_TRESORS_MAINTENANT = " + ms + "; VS_TRESORS_AUJ_J = " + j + "; VS_TRESORS_AUJ_K = " + Math.floor(j / 100) + "; VS_MJ_CACHE_ = null;", sb); }
const SERVIS = ["semaine", "mj", "croquet", "tresors", "tresorDepart", "tresorTrouve", "tresorArret"];
async function ouvrir(b, o) {
  const opt = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" };
  if (o.doigt) Object.assign(opt, { hasTouch: true, isMobile: true });
  const ctx = await b.newContext(opt), p = await ctx.newPage(), err = [], req = [], sb = o.sb; let reel = Date.now();
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (SERVIS.includes(c.action)) { if (o.trafic) o.trafic(c); req.push(JSON.parse(JSON.stringify(c)));
      sb.avance((Date.now() - reel) / 1000); reel = Date.now();   // l'horloge du faux serveur suit le temps réel (la durée réelle d'une partie est vérifiée)
      vm.runInContext("VS_TRESORS_MAINTENANT = " + sb.vsSemMs_() + ";", sb);
      return r.fulfill({ contentType: "application/json", body: JSON.stringify(sb.doPost({ postData: { contents: JSON.stringify(c) } })) }); }
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "avent" ? { ok: true, ouvert: false, repart: 1 } : donnees(o.session)) }); });
  await p.addInitScript(cle => { for (const k of ["cle:" + cle, "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    for (let m = 202701; m <= 202712; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); } localStorage.setItem("versus.gpVu.2027", "202712"); localStorage.setItem("versus.baVu.2027", "999999"); localStorage.setItem("versus.baVu.2026", "999999"); }, CLE[o.session.nom]);
  await require("./avant-ouverture.js")(p); await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 });
  await p.waitForTimeout(1200);
  await p.evaluate(() => document.querySelectorAll(".tuto, .revel, .regles, .bulle-portrait, .ba, .nvs").forEach(x => x.remove()));
  await p.evaluate(async ms => { SEM_DECAL = ms - Date.now(); await chargerSemaine(0); }, sb.vsSemMs_()); await p.waitForTimeout(300);
  return { ctx, p, err, req };
}
const podium = async p => { await p.evaluate(() => { document.querySelectorAll(".revel, .regles, .tuto, .bulle-portrait, .ba, .nvs").forEach(x => x.remove()); try { ETAT.podium = "gp"; GP_ETAPE = null; garder(); } catch (e) { } montrerVue("trophees"); rendreTrophees(); }); await p.waitForTimeout(900); };
const deborde = (p, sel) => p.evaluate(sel => { const l = []; if (document.documentElement.scrollWidth > innerWidth + 1) l.push("page " + document.documentElement.scrollWidth);
  document.querySelectorAll(sel).forEach(e => { const r = e.getBoundingClientRect(); if (r.width && (r.right > innerWidth + 1 || r.left < -1)) l.push(e.className || e.tagName); }); return l.slice(0, 6); }, sel);
/** une partie de 🥁 marteleurs jouée dans l'appli sans toucher la toile (elle finit seule, en ~5 s, plus de vies) ; renvoie l'envoi « partie » */
async function jouerPetitJeu(p, req) {
  await p.evaluate(() => ouvrirSemaine("202701-1")); await p.waitForSelector(".sem-ov [data-semj='go']", { timeout: 15000 });
  await p.click(".sem-ov [data-semj='go']");
  await p.waitForFunction(() => /record|enregistré|reste/i.test((document.querySelector(".sem-ov .sem-envoi") || {}).innerText || ""), null, { timeout: 30000 });
  await p.waitForTimeout(300);
  return req.filter(c => c.action === "semaine" && c.op === "partie").pop();
}
/** les lignes d'un classement : [{ nom, ico }] (ico = 💻, 📱 ou "") */
const lignes = (p, sel) => p.evaluate(sel => [...document.querySelectorAll(sel)].map(li => { const i = li.querySelector(".av-app"); return { t: li.innerText.replace(/\s+/g, " "), ico: i ? i.textContent : "", titre: i ? i.title : "" }; }), sel);
const de = (L, nom) => L.find(x => x.t.includes(nom)) || { ico: "?" };

(async () => {
  const sb = serveur(); quand(sb, "2027-01-20 10:00");
  const b = await chromium.launch();

  /* ================= 1 · ce que dit chaque appareil ================= */
  for (const doigt of [false, true]) {
    const ctx = await b.newContext(Object.assign({ viewport: { width: 390, height: 844 } }, doigt ? { hasTouch: true, isMobile: true } : {})), p = await ctx.newPage();
    await p.goto("http://localhost:" + PORT + "/version.js").catch(() => { });
    await p.setContent("<script>" + lit("js/10-avent.js").split("function appareilJeu()")[1].split("function htmlClassementAvent")[0].replace(/^/, "function appareilJeu()") + "</script>");
    const r = await p.evaluate(() => ({ a: appareilJeu(), o: htmlAppareil("o"), t: htmlAppareil("t"), x: htmlAppareil("x") + htmlAppareil("") + htmlAppareil(undefined) + htmlAppareil("O") }));
    ok(r.a === (doigt ? "t" : "o"), (doigt ? "écran tactile (téléphone, tablette) : « t »" : "souris (ordinateur) : « o »"), r.a);
    if (!doigt) ok(/💻/.test(r.o) && /à la souris/.test(r.o) && /📱/.test(r.t) && /au doigt/.test(r.t) && r.x === "", "htmlAppareil : 💻 (ordinateur, à la souris), 📱 (téléphone ou tablette, au doigt), rien pour une valeur inconnue ou absente", r);
    await ctx.close();
  }

  /* ================= 2 · 🎲 le petit jeu : joué en vrai, à la souris puis au doigt ================= */
  { const { ctx, p, err, req } = await ouvrir(b, { sb, session: { role: "perso", nom: "Kévin" } });
    const env = await jouerPetitJeu(p, req), A = () => JSON.parse(sb.PROPS["VS_APP_sem_202701-1"] || "{}");
    ok(env && env.app === "o", "Kévin joue à la souris : la partie part avec « app: o »", env && { app: env.app, score: env.score });
    ok(A()["Kévin"] === "o", "le serveur garde « o » avec son record", A());
    ok(!err.length, "partie à la souris : 0 erreur JS", err); await ctx.close(); }
  { const { ctx, p, err, req } = await ouvrir(b, { sb, session: { role: "perso", nom: "Clément" }, doigt: true });
    const env = await jouerPetitJeu(p, req), A = () => JSON.parse(sb.PROPS["VS_APP_sem_202701-1"] || "{}");
    ok(env && env.app === "t" && A()["Clément"] === "t", "Clément joue au doigt (téléphone) : « app: t » envoyé et gardé", { env: env && env.app, A: A() });
    ok(!err.length, "partie au doigt : 0 erreur JS", err); await ctx.close(); }
  { const { ctx, p, err, req } = await ouvrir(b, { sb, session: { role: "perso", nom: "Devlin" }, trafic: c => { if (c.op === "partie") c.app = "zz"; } });
    const env = await jouerPetitJeu(p, req), A = () => JSON.parse(sb.PROPS["VS_APP_sem_202701-1"] || "{}");
    ok(env && env.app === "zz" && !("Devlin" in A()), "une valeur farfelue (« zz ») envoyée : la partie compte, le serveur ignore l'appareil", { A: A() });
    ok(!err.length, "valeur farfelue : 0 erreur JS", err); await ctx.close(); }
  // un ancien record, d'avant l'appareil (Nicolas) : seulement [score, ms]
  { const M = JSON.parse(sb.PROPS["VS_SEM_202701-1"]); M["Nicolas"] = [0, 1]; sb.PROPS["VS_SEM_202701-1"] = JSON.stringify(M); }
  for (const sombre of [false, true]) {
    const { ctx, p, err } = await ouvrir(b, { sb, session: { role: "perso", nom: "Théo" }, sombre });
    await p.evaluate(() => ouvrirSemaine("202701-1")); await p.waitForSelector(".sem-ov .sem-clas-l li", { timeout: 15000 }); await p.waitForTimeout(300);
    const L = await lignes(p, ".sem-ov .sem-clas-l li");
    ok(de(L, "Kévin").ico === "💻" && de(L, "Clément").ico === "📱" && de(L, "Devlin").ico === "" && de(L, "Nicolas").ico === "" && /à la souris/.test(de(L, "Kévin").titre),
      "classement du petit jeu (" + (sombre ? "sombre" : "clair") + ") : Kévin 💻, Clément 📱, Devlin (farfelu) et Nicolas (ancien record) sans icône", L);
    ok(L.every(x => /💻|📱/.test(x.t) ? /(💻|📱)\s*\d/.test(x.t) : true), "l'icône est juste avant le score", L.map(x => x.t));
    ok(!(await deborde(p, ".sem-ov *")).length, "390 px (" + (sombre ? "sombre" : "clair") + ") : rien ne déborde", await deborde(p, ".sem-ov *"));
    await p.evaluate(() => { const c = document.querySelector(".sem-ov .sem-clas"); if (c) c.scrollIntoView({ block: "center" }); });
    await p.locator(".sem-ov .sem-clas").screenshot({ path: DOSSIER + "/petit-jeu-classement-" + (sombre ? "sombre" : "clair") + ".png" });
    ok(!err.length, "classement du petit jeu : 0 erreur JS", err); await ctx.close();
  }

  /* ================= 3 · 🦩 le grand jeu (croquet, mars) : le tableau du mini-jeu ================= */
  quand(sb, "2027-03-05 10:00");
  sb.PROPS.VS_CQ_202703 = JSON.stringify({ "Kévin": 42, "Clément": 30, "Nicolas": 12 });   // Nicolas : un ancien record, sans appareil
  sb.vsAppNoter_("croquet", 202703, "Kévin", { app: "o" }); sb.vsAppNoter_("croquet", 202703, "Clément", { app: "t" });
  for (const sombre of [false, true]) {
    const { ctx, p, err } = await ouvrir(b, { sb, session: { role: "perso", nom: "Théo" }, sombre });
    // la carte du mini-jeu vit sous la piste du circuit du mois (page Course) : ici, la MÊME carte (MJ_PEINTRES, coqueMJ) posée seule en haut de la page
    await p.evaluate(async () => { AVENT_DECAL = SEM_DECAL; await chargerMJ(true); const C = MJ && MJ.courant; if (!C) return; document.querySelectorAll("body *").forEach(x => { if (getComputedStyle(x).position === "fixed") x.style.display = "none"; }); document.querySelectorAll(".vue, .tabs, header, nav").forEach(x => x.style.display = "none");
      const z = document.createElement("div"); z.className = "app tappareil"; z.style.padding = "8px 16px"; z.innerHTML = MJ_PEINTRES[C.type].carte(C, C.etat, {}); document.body.prepend(z); });
    await p.waitForSelector(".tappareil .mj-tab", { timeout: 15000 });
    await p.evaluate(() => { const d = document.querySelector(".tappareil .mj-tab"); d.open = true; d.scrollIntoView({ block: "center" }); }); await p.waitForTimeout(300);
    const L = await lignes(p, ".tappareil .mj-tab li");
    ok(de(L, "Kévin").ico === "💻" && de(L, "Clément").ico === "📱" && de(L, "Nicolas").ico === "" && de(L, "Devlin").ico === "",
      "tableau du croquet (" + (sombre ? "sombre" : "clair") + ") : Kévin 💻, Clément 📱, Nicolas (ancien record) et Devlin (pas joué) sans icône", L);
    ok(/💻\s*42/.test(de(L, "Kévin").t), "l'icône est juste avant le score (💻 42)", de(L, "Kévin").t);
    ok(!(await deborde(p, ".tappareil .mj-tab *")).length, "390 px (" + (sombre ? "sombre" : "clair") + ") : rien ne déborde", await deborde(p, ".tappareil .mj-tab *"));
    await p.locator(".tappareil .mj-tab").screenshot({ path: DOSSIER + "/grand-jeu-tableau-" + (sombre ? "sombre" : "clair") + ".png" });
    ok(!err.length, "tableau du grand jeu : 0 erreur JS", err); await ctx.close();
  }
  for (const [f, act] of [["js/12-ver.js", "ver"], ["js/13-hibou.js", "hibou"], ["js/14-croquet.js", "croquet"], ["js/15-anneau.js", "anneau"], ["js/16-montagnes.js", "montagnes"], ["js/26-croiseur.js", "croiseur"], ["js/27-coup-de-feu.js", "coupdefeu"], ["js/28-fuite.js", "fuite"], ["js/29-traversee.js", "traversee"], ["js/29-chocolaterie.js", "chocolaterie"], ["js/31-grappin.js", "grappin"]]) {
    const s = lit(f), i = s.indexOf('action: "' + act + '", op: "' + (act === "ver" ? "coup" : "partie") + '"'), bout = i < 0 ? "" : s.slice(i, s.indexOf("\n", i));
    ok(/app: typeof appareilJeu === "function" \? appareilJeu\(\) : ""/.test(bout), f + " : la partie part avec l'appareil (app)", bout.slice(0, 160));
  }

  /* ================= 4 · 🗝️ la fouille (trésor de janvier) : trouvé dans l'appli ================= */
  quand(sb, "2027-01-20 10:00");
  for (const [nom, doigt] of [["Kévin", false], ["Clément", true]]) {
    sb.post(CLE[nom], { action: "tresorDepart", circuit: "silverstone" });   // la recherche lancée (comme « 🗝️ Je lance ma recherche »)
    sb.avance(90); vm.runInContext("VS_TRESORS_MAINTENANT = " + sb.vsSemMs_() + ";", sb);
    const { ctx, p, err, req } = await ouvrir(b, { sb, session: { role: "perso", nom }, doigt });
    await p.evaluate(async () => { TRESORS = null; TRESORS_T = 0; await chargerTresors(); });
    const r = await p.evaluate(async () => { const t = TRESORS.l.find(x => x.circuit === "silverstone"); if (!t || !t.depuis) return { pas: true, t };
      const pi = document.createElement("div"), bt = document.createElement("button"); pi.style.position = "relative"; pi.appendChild(bt); document.body.appendChild(pi);
      TRESOR_EL = { pris: false, pi }; try { await trouverTresor(t, bt); } catch (e) { return { e: String(e) }; } return { ok: true }; });
    await p.waitForTimeout(800);
    const env = req.filter(c => c.action === "tresorTrouve").pop(), A = JSON.parse(sb.PROPS.VS_APP_tresor_silverstone || "{}");
    ok(r.ok && env && env.app === (doigt ? "t" : "o") && A[nom] === (doigt ? "t" : "o"), nom + " trouve le trésor " + (doigt ? "au doigt : « t »" : "à la souris : « o »") + " envoyé et gardé", { r, app: env && env.app, A });
    ok(!err.filter(e => !/WebGL|three/i.test(e)).length, "trouvaille : 0 erreur JS", err); await ctx.close();
  }
  for (const sombre of [false, true]) {
    const { ctx, p, err } = await ouvrir(b, { sb, session: { role: "perso", nom: "Théo" }, sombre });
    await p.evaluate(async () => { TRESORS = null; TRESORS_T = 0; await chargerTresors(); ouvrirClassementTresor("silverstone"); }); await p.waitForSelector(".tc-b .tc-l li", { timeout: 10000 });
    const L = await lignes(p, ".tc-b .tc-l li");
    ok(de(L, "Kévin").ico === "💻" && de(L, "Clément").ico === "📱" && L.length === 2, "classement du trésor (" + (sombre ? "sombre" : "clair") + ") : Kévin 💻, Clément 📱, à côté de leur temps", L);
    ok(!(await deborde(p, ".tc-b *")).length, "390 px (" + (sombre ? "sombre" : "clair") + ") : rien ne déborde", await deborde(p, ".tc-b *"));
    await p.locator(".tc-b .rg-c").screenshot({ path: DOSSIER + "/fouille-classement-" + (sombre ? "sombre" : "clair") + ".png" });
    ok(!err.length, "classement du trésor : 0 erreur JS", err); await ctx.close();
  }
  // un ancien trouveur sans appareil (Devlin, appli d'avant) : rien d'affiché, aucune erreur
  { sb.post("d", { action: "tresorDepart", circuit: "silverstone" }); sb.avance(60); vm.runInContext("VS_TRESORS_MAINTENANT = " + sb.vsSemMs_() + ";", sb); const t = (sb.post("d", { action: "tresors", chrono: 1 }).tresors || []).find(x => x.circuit === "silverstone");
    sb.post("d", { action: "tresorTrouve", circuit: "silverstone", jeton: t && t.depuis });
    const { ctx, p, err } = await ouvrir(b, { sb, session: { role: "perso", nom: "Théo" } });
    await p.evaluate(async () => { TRESORS = null; TRESORS_T = 0; await chargerTresors(); ouvrirClassementTresor("silverstone"); }); await p.waitForSelector(".tc-b .tc-l li", { timeout: 10000 });
    const L = await lignes(p, ".tc-b .tc-l li");
    ok(L.length === 3 && de(L, "Devlin").ico === "" && de(L, "Kévin").ico === "💻", "trouvaille sans appareil (Devlin) : pas d'icône, les autres gardent la leur", L);
    ok(!err.length, "0 erreur JS", err); await ctx.close(); }

  await b.close();
  console.log("\nCaptures : " + DOSSIER);
  console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
