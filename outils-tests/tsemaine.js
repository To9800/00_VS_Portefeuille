/* Test (04/12/2026, V139, formule 2027 « fouille + 2 petits jeux » validée par Théo) · 🎯 LES PETITS JEUX DU MOIS : le calendrier et la carte
   (js/17-semaine.js), autour des jeux eux-mêmes (testés par tpj-janvier.js). Remplace le test des « 3 petits jeux de la semaine » (V129).
   Fausses données uniquement : le serveur Google est intercepté ; les réponses « semaine » viennent du VRAI code du serveur (app_scripts/versus,
   chargé dans node avec un faux Apps Script), avec des pannes simulées (pas de réseau, serveur occupé, départ refusé).
   Serveur local ouvert : python3 -m http.server 8771 &  puis  node outils-tests/tsemaine.js   (PORT=…, SERVEUR=… dossier app_scripts, CAPTURES=…)
   Vérifie (oui/non) : les jours (Théo, 05/12/2026 : n°1 du 8 à la fin du mois, n°2 du 16 à la fin du mois, les deux ouverts ensemble du 16
   à la fin ; heure de Paris, 5 min de tolérance après minuit pour les parties déjà parties) ; avant l'ouverture, le nom, l'icône et l'IMAGE
   FLOUTÉE (img/pj/<id>.webp, sans charger le jeu) avec « 🔒 ouvre le 8 / le 16 » ; le 20, deux « ▶ Jouer » et un jeton pour chacun ;
   rien avant le 1/1/2027 ; un téléphone à la date avancée ne montre rien sans l'heure du serveur ; un mois sans jeu construit
   n'affiche rien de cassé ; du 1er au 7 du mois suivant, les deux petits jeux finis restent visibles ; « Jouer » sans réseau = entraînement qui le dit ;
   départ refusé = pas de partie ; serveur occupé à l'envoi = la partie attend et repart seule ; l'Avent n'est pas touché ; 0 erreur JS. */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const SRV = process.env.SERVEUR || path.join(__dirname, "..", "..", "app_scripts");
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "semaine");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const ko = [], ok = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); if (!c) ko.push(m); };
const TS = fs.readFileSync(path.join(SRV, "outils/tester-semaine.js"), "utf8");
function serveur() {
  const src = TS.slice(TS.indexOf("const CLES"), TS.indexOf("\nlet ko"));
  return new Function("vm", "fs", "path", "D", "require", src + "\nreturn monde();")(vm, fs, path, path.join(SRV, "versus"), require);
}
const paris = t => Date.parse(t.replace(" ", "T") + ":00+01:00");
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 125, genere: "2027-01-09T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202611, 1000, 0.01), ligne(202612, 1010, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202611, 0.01], [202612, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
/** o.quand : l'heure du serveur ; o.decal : l'écart d'horloge déjà connu du téléphone (null = aucun : l'heure n'est pas confirmée) ; o.panne : { etat, debut, partie, occupe } */
async function ouvrir(b, o) {
  const sb = o.sb || serveur(); sb.quand(o.quand);
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [], req = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  if (o.telephone) await p.clock.setFixedTime(new Date(paris(o.telephone)));   // un téléphone dont la date est réglée à la main (pas de partie jouée dans ce cas)
  const P = o.panne || {}; let reel = Date.now();
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "semaine") { req.push(c);
      if (P[c.op] === "reseau") return r.abort();
      if (P[c.op] === "refus") return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: false, erreur: "ferme", message: "Aucun petit jeu n'est ouvert en ce moment." }) });
      if (P[c.op] === "occupe" && P.n !== 0) { P.n = (P.n || 1) - 1; return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: false, erreur: "occupe", message: "Le fichier est occupé, réessaie dans un instant." }) }); }
      sb.avance((Date.now() - reel) / 1000); reel = Date.now();
      return r.fulfill({ contentType: "application/json", body: JSON.stringify(sb.doPost({ postData: { contents: JSON.stringify(c) } })) }); }
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : c.action === "mj" ? { ok: true, ouvert: false } : c.action === "avent" ? { ok: true, ouvert: false, repart: 1 } : donnees(o.session || { role: "perso", nom: "Clément" })) }); });
  await p.addInitScript(cle => { for (const k of ["cle:" + cle, "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    for (let m = 202701; m <= 202712; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); } localStorage.setItem("versus.gpVu.2027", "202712"); localStorage.setItem("versus.baVu.2027", "999999"); localStorage.setItem("versus.baVu.2026", "999999"); }, o.cle || "c");   // jamais la bande-annonce par-dessus
  await require("./avant-ouverture.js")(p); await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 });
  await p.waitForTimeout(1000); await p.evaluate(() => document.querySelectorAll(".tuto, .revel, .regles, .bulle-portrait, .ba, .nvs").forEach(x => x.remove()));
  if (o.decal !== null) { await p.evaluate(async ms => { SEM_DECAL = ms - Date.now(); await chargerSemaine(0); }, sb.vsSemMs_()); await p.waitForTimeout(300); }
  await p.evaluate(() => { try { ETAT.podium = "gp"; GP_ETAPE = null; garder(); } catch (e) { } montrerVue("trophees"); rendreTrophees(); }); await p.waitForTimeout(700);
  return { ctx, p, err, req, sb };
}
/** les images floutées de la carte : { src, charge (image arrivée), flou (px du filtre), txt (le 🔒 par-dessus) } */
const flou = p => p.evaluate(() => [...document.querySelectorAll(".sem-bloc .sem-flou")].map(z => { const i = z.querySelector("img"), f = i ? getComputedStyle(i).filter : "";
  return { src: i ? i.getAttribute("src") : "", charge: !!(i && i.complete && i.naturalWidth > 0), flou: +((f.match(/blur\(([\d.]+)px/) || [])[1] || 0), txt: (z.querySelector(".sem-flou-c") || {}).textContent || "" }; }));
/** les fichiers de jeu chargés (js/pj/<id>.js) */
const pjCharges = p => p.evaluate(() => [...document.scripts].map(s => s.src).filter(u => /js\/pj\//.test(u)).map(u => u.split("/").pop().split("?")[0]));
/** avant une capture : rien par-dessus la carte (bande-annonce, fenêtres d'annonce arrivées après l'ouverture) */
const degager = p => p.evaluate(() => { document.querySelectorAll(".tuto, .revel, .regles, .bulle-portrait, .ba, .nvs").forEach(x => x.remove()); const el = document.querySelector(".sem-bloc"); if (el) el.scrollIntoView({ block: "center" }); }).then(() => p.waitForTimeout(250));
const attendreImages = p => p.waitForFunction(() => [...document.querySelectorAll(".sem-flou img")].every(i => i.complete), null, { timeout: 5000 }).catch(() => { });
const carte = p => p.evaluate(() => { const el = document.querySelector(".sem-bloc"); return el ? [...el.querySelectorAll(".sem-l li")].map(li => ({ cl: li.className, t: li.innerText.replace(/\s+/g, " "), jouer: !!li.querySelector("[data-sem-jouer]") })) : null; });

(async () => {
  /* 0 · l'Avent n'est pas touché ; les anciens jeux ne sont plus chargés */
  { const src = fs.readFileSync(path.join(__dirname, "..", "js", "17-semaine.js"), "utf8") + fs.readFileSync(path.join(__dirname, "..", "js", "23-pj.js"), "utf8");
    ok(!/JEUX_AVENT\s*\[[^\]]+\]\s*\.\s*\w+\s*=|JEUX_AVENT\.\w+\s*=|(^|[^.\w])AVENT\s*=|versus\.avent/.test(src), "les petits jeux ne modifient ni JEUX_AVENT, ni AVENT, ni la mémoire de l'Avent (versus.avent*)"); }
  const b = await chromium.launch();

  /* 1 · les jours, calculés par l'appli (heure de Paris), comme le serveur */
  { const { ctx, p, err } = await ouvrir(b, { quand: "2027-01-05 10:00" });
    const d = await p.evaluate(P => { const at = (cle, k) => semEtatDe(semDeCle(cle), P[k]);
      return { jours: [1, 2].map(s => { const S = semDe(202701, s); return [S.debut, S.fin, S.jeu]; }), fev: [semDe(202702, 1).fin, semDe(202702, 2).fin, semDe(202702, 1).jeu], avr: semDe(202704, 2).fin,
        a: at("202701-1", "a"), b: at("202701-1", "b"), c: at("202701-1", "c"), d: at("202701-1", "d"), e: at("202701-1", "e"), f: at("202701-2", "f0"), f1: at("202701-2", "f1"), g: at("202701-2", "g"), h: at("202701-2", "h") }; },
      { a: paris("2027-01-07 23:59"), b: paris("2027-01-08 00:00"), c: paris("2027-01-31 23:59"), d: paris("2027-02-01 00:04"), e: paris("2027-02-01 00:06"), f0: paris("2027-01-15 23:59"), f1: paris("2027-01-16 00:00"), g: paris("2027-01-31 23:59"), h: paris("2027-02-01 00:06") });
    ok(JSON.stringify(d.jours) === JSON.stringify([[20270108, 20270131, "marteleurs"], [20270116, 20270131, "embuscade"]]), "janvier : 🥁 les marteleurs du 8 au 31, 🗡️ l'embuscade du 16 au 31", d.jours);
    ok(d.fev[0] === 20270228 && d.fev[1] === 20270228 && d.fev[2] === "sortileges" && d.avr === 20270430, "février : n°1 (🪄 les sortilèges) et n°2 jusqu'au 28 ; avril : jusqu'au 30", d);
    ok(d.a === "avenir" && d.b === "ouvert" && d.c === "ouvert" && d.d === "ouvert" && d.e === "fini", "n°1 : à venir le 7 à 23 h 59, ouvert le 8 à 0 h, encore le 31 à 23 h 59 et le 1er février à 0 h 04 (tolérance), fini à 0 h 06", d);
    ok(d.f === "avenir" && d.f1 === "ouvert" && d.g === "ouvert" && d.h === "fini", "n°2 : à venir le 15 à 23 h 59, ouvert le 16 à 0 h et le 31 à 23 h 59, fini le 1er février à 0 h 06", d);
    const jj = await p.evaluate(([a, b]) => { const d0 = SEM_DECAL, r = {}; SEM_DECAL = a - Date.now(); r.m16 = semJouable("202701-1"); r.e16 = semJouable("202701-2");
      SEM_DECAL = b - Date.now(); r.m = semJouable("202701-1"); r.e = semJouable("202701-2"); r.em = semEtatDe(semDeCle("202701-1")); SEM_DECAL = d0; return r; }, [paris("2027-01-16 00:00"), paris("2027-02-01 00:03")]);
    ok(jj.m16 && jj.e16, "le 16 à 0 h : les deux petits jeux sont jouables en même temps", jj);
    ok(jj.em === "ouvert" && !jj.m && !jj.e, "le 1er février à 0 h 03 : les petits jeux de janvier reçoivent encore les parties déjà parties, mais aucune NOUVELLE partie n'y démarre", jj);
    const c = await carte(p);
    ok(c && c.length === 2 && c.every(l => /sem-avenir/.test(l.cl) && !l.jouer) && /ouvre le vendredi 8 janvier/.test(c[0].t) && /ouvre le samedi 16 janvier/.test(c[1].t), "le 5 janvier (la fouille) : la carte annonce les 2 petits jeux et leur jour d'ouverture (le 8, le 16)", c);
    await attendreImages(p); const fl = await flou(p);
    ok(fl.length === 2 && fl[0].src === "img/pj/marteleurs.webp" && fl[1].src === "img/pj/embuscade.webp" && fl.every(x => x.charge && x.flou >= 8) && /🔒 ouvre le 8$/.test(fl[0].txt) && /🔒 ouvre le 16$/.test(fl[1].txt), "le 5 janvier : chaque petit jeu à venir montre son image FLOUTÉE (flou de " + (fl[0] || {}).flou + " px), avec « 🔒 ouvre le 8 » et « 🔒 ouvre le 16 »", fl);
    ok(!(await pjCharges(p)).length, "le 5 janvier : aucun fichier de jeu chargé (js/pj/…) : l'aperçu est une image fixe", await pjCharges(p));
    ok(c && /marteleurs/i.test(c[0].t) && /embuscade/i.test(c[1].t) && !/surprise/i.test(c.map(l => l.t).join(" ")), "le 5 janvier (réglage 🎁 surprise à false, comme avant) : les 2 petits jeux à venir montrent leur nom", c);
    await p.evaluate(() => ouvrirSemaine("202701-1")); await p.waitForSelector(".sem-ov [data-semj='go']", { timeout: 8000 });
    await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(300);
    const f0 = await p.evaluate(() => ({ m: (document.querySelector(".sem-ov .avj-pause") || {}).innerText, en: (document.querySelector(".sem-ov").jeu.etat() || {}).enJeu }));
    ok(/ouvre le vendredi 8 janvier/.test(f0.m || "") && !f0.en, "pas encore ouvert : « Jouer » ne démarre rien (" + f0.m + ")", f0);
    await p.evaluate(() => fermerSemaine()); await p.waitForTimeout(300);
    // 🎁 le même jour, réglage « surprise » à true : ni nom ni icône, ne s'ouvre pas
    await p.evaluate(() => { SEM_SURPRISE = true; [...document.scripts].filter(s => /js\/pj\//.test(s.src)).forEach(s => s.remove()); majVuesSemaine(); }); await p.waitForTimeout(200);
    const cs = await carte(p);
    ok(cs && cs.length === 2 && cs.every(l => /Petit jeu surprise/.test(l.t) && /🎁/.test(l.t) && !/marteleurs|embuscade/i.test(l.t) && !l.jouer), "le 5 janvier (surprise à true) : les 2 petits jeux à venir sont des surprises (🎁, ni nom ni icône du jeu)", cs);
    ok(!(await flou(p)).length, "surprise à true : pas d'image floutée non plus (elle trahirait le jeu)");
    const f = await p.evaluate(() => ({ ov: !!ouvrirSemaine("202701-1") }));
    ok(!f.ov, "surprise à true : le petit jeu à venir ne s'ouvre pas, même en forçant", f);
    await p.evaluate(() => { SEM_SURPRISE = false; });
    ok(!err.length, "le 5 janvier : 0 erreur JS", err); await ctx.close(); }

  /* 1 bis · le 5, le 10 et le 20 du mois, en clair et en sombre (captures pour Théo) : avant l'ouverture, l'image floutée ; le 10, le n°1 jouable et
     le n°2 flouté (« ouvre le 16 ») ; le 20, les DEUX jouables en même temps, un jeton pour chacun */
  for (const sombre of [false, true]) { const tag = sombre ? "sombre" : "clair";
    for (const [jour, quand] of [["5", "2027-01-05 10:00"], ["10", "2027-01-10 10:00"], ["20", "2027-01-20 10:00"]]) {
      const { ctx, p, err, req } = await ouvrir(b, { quand, sombre });
      await attendreImages(p); const c = await carte(p), fl = await flou(p), charges = await pjCharges(p);
      if (jour === "5") ok(c.length === 2 && !c.some(l => l.jouer) && fl.length === 2 && !charges.length, "le 5 (" + tag + ") : 2 petits jeux à venir, floutés, aucun jeu chargé", { c, fl, charges });
      if (jour === "10") ok(c.length === 2 && c[0].jouer && /sem-ouvert/.test(c[0].cl) && !c[1].jouer && /sem-avenir/.test(c[1].cl) && fl.length === 1 && fl[0].src === "img/pj/embuscade.webp" && /ouvre le 16$/.test(fl[0].txt) && charges.indexOf("embuscade.js") < 0,
        "le 10 (" + tag + ") : 🥁 n°1 jouable ; 🗡️ n°2 flouté « 🔒 ouvre le 16 », son fichier pas chargé", { c, fl, charges });
      if (jour === "20") {
        ok(c.length === 2 && c.every(l => l.jouer && /sem-ouvert/.test(l.cl)) && !fl.length && /du ven\. 8 janv\. au dim\. 31 janv\./.test(c[0].t) && /du sam\. 16 janv\. au dim\. 31 janv\./.test(c[1].t), "le 20 (" + tag + ") : les DEUX petits jeux ouverts, chacun son « ▶ Jouer » (du 8 au 31, du 16 au 31)", c);
        if (!sombre) for (const [cle, jeu] of [["202701-2", "embuscade"], ["202701-1", "marteleurs"]]) {
          await p.click("[data-sem-jouer='" + cle + "']"); await p.waitForSelector(".sem-ov [data-semj='go']", { timeout: 8000 }); await p.click(".sem-ov [data-semj='go']");
          await p.waitForFunction(() => { const G = document.querySelector(".sem-ov").jeu.etat(); return G && G.enJeu; }, null, { timeout: 15000 });
          const G = await p.evaluate(() => document.querySelector(".sem-ov").jeu.etat().depart), d = req.filter(x => x.op === "debut").pop();
          ok(G && G.ok && d && d.jeu === jeu, "le 20 : « Jouer » sur " + jeu + " → un jeton de départ du bon petit jeu (" + cle + ")", { G, d });
          await p.evaluate(() => fermerSemaine()); await p.waitForTimeout(300); } }
      await degager(p);
      await p.locator(".sem-bloc").screenshot({ path: DOSSIER + "/carte-le-" + jour + "-" + tag + ".png" });
      if (jour === "10") await p.locator(".sem-bloc .sem-avenir").screenshot({ path: DOSSIER + "/apercu-flou-" + tag + ".png" });
      ok(!err.length, "le " + jour + " (" + tag + ") : 0 erreur JS", err); await ctx.close(); } }

  /* 2 · avant le 1/1/2027 : rien ; un téléphone à la date avancée, sans l'heure du serveur : rien */
  { const { ctx, p, err, req } = await ouvrir(b, { quand: "2026-12-31 23:50", decal: null });
    const r = await p.evaluate(() => ({ bloc: !!document.querySelector(".sem-bloc"), vis: semVisible(), ov: !!ouvrirSemaine("202701-1") }));
    ok(!r.bloc && !r.vis && !r.ov && !req.length, "le 31/12/2026 : aucune carte, aucun petit jeu même en forçant, rien demandé au serveur", { r, req: req.length });
    ok(!err.length, "31/12 : 0 erreur JS", err); await ctx.close(); }
  { const { ctx, p, err } = await ouvrir(b, { quand: "2026-12-10 10:00", telephone: "2027-01-10 10:00", decal: null });
    await p.evaluate(() => { rendreTrophees(); }); await p.waitForTimeout(600);
    const r = await p.evaluate(() => ({ bloc: !!document.querySelector(".sem-bloc"), vis: semVisible() }));
    ok(!r.bloc && !r.vis, "un téléphone réglé au 10 janvier alors que le serveur dit le 10 décembre : aucune carte (l'heure du serveur fait foi)", r);
    ok(!err.length, "téléphone avancé : 0 erreur JS", err); await ctx.close(); }

  /* 3 · du 1er au 7 février : le n°2 de janvier (fini) reste visible ; février n'a pas encore de jeu : rien de cassé */
  { const sb = serveur(); sb.quand("2027-01-25 10:00"); sb.PROPS["VS_SEM_202701-2"] = JSON.stringify({ Kévin: [40, 1], Théo: [31, 2] }); sb.PROPS["VS_SEM_202701-1"] = JSON.stringify({ Théo: [400, 1], Clément: [200, 2] });
    const { ctx, p, err } = await ouvrir(b, { sb, quand: "2027-02-03 10:00" });
    const c = await carte(p);
    ok(c && c.length === 4 && /marteleurs/i.test(c[0].t) && /Fini · 🥇 Théo/.test(c[0].t) && /embuscade/i.test(c[1].t) && c.slice(0, 2).every(l => /de janvier/.test(l.t) && !l.jouer) && /Fini · 🥇 Kévin/.test(c[1].t), "le 3 février : les DEUX petits jeux de janvier, finis, restent affichés (🥇 Théo, 🥇 Kévin)", c);
    ok(c && c.slice(2).every(l => /sem-avenir/.test(l.cl) && !l.jouer) && /sortilèges/i.test(c[2].t) && /vif d'or/i.test(c[3].t) && /ouvre le lundi 8 février/.test(c[2].t) && /ouvre le mardi 16 février/.test(c[3].t), "le 3 février (surprise à false) : les 2 petits jeux de février annoncés avec leur nom (ouvrent le 8 et le 16), pas jouables", c);
    ok((await p.evaluate(() => semSemaines().map(S => S.cle).join())) === "202701-1,202701-2,202702-1,202702-2", "la carte du 3 février : les 2 de janvier, puis les 2 de février");
    await attendreImages(p); const fl = await flou(p); ok(fl.length === 2 && fl[0].src === "img/pj/sortileges.webp" && fl[1].src === "img/pj/vif.webp" && fl.every(x => x.charge && x.flou >= 8), "le 3 février : images floutées des sortilèges et du vif d'or ; rien de flou pour les jeux finis", fl);
    ok(!(await pjCharges(p)).length, "le 3 février : aucun fichier de jeu chargé", await pjCharges(p));
    await degager(p); await p.locator(".sem-bloc").screenshot({ path: DOSSIER + "/carte-3-fevrier-annonce.png" });
    await p.evaluate(() => { SEM_SURPRISE = true; majVuesSemaine(); }); await p.waitForTimeout(200);
    const cs = await carte(p);
    ok(cs && cs.length === 4 && cs.slice(2).every(l => /sem-avenir/.test(l.cl) && /Petit jeu surprise/.test(l.t) && !l.jouer && !/sortil|vif/i.test(l.t)) && /ouvre le lundi 8 février/.test(cs[2].t), "le 3 février (surprise à true) : les 2 petits jeux de février sont des surprises, sans leur nom", cs);
    const r = await p.evaluate(() => ({ a: ouvrirSemaine("202702-1"), pj: [...document.scripts].some(s => /js\/pj\//.test(s.src)) }));
    ok(r.a === null && !r.pj, "surprise à true : un petit jeu de février à venir ne s'ouvre pas et rien n'est chargé (js/pj/…)", r);
    await degager(p); await p.locator(".sem-bloc").screenshot({ path: DOSSIER + "/carte-3-fevrier.png" });
    ok(!err.length, "3 février : 0 erreur JS", err); await ctx.close(); }

  /* 4 · « Jouer » sans réseau : entraînement qui le dit (rien n'est envoyé) ; départ refusé : pas de partie */
  { const { ctx, p, err, req } = await ouvrir(b, { quand: "2027-01-10 10:00", panne: { debut: "reseau" } });
    await p.click("[data-sem-jouer='202701-1']"); await p.waitForSelector(".sem-ov [data-semj='go']", { timeout: 8000 });
    await p.click(".sem-ov [data-semj='go']"); await p.waitForFunction(() => { const G = document.querySelector(".sem-ov").jeu.etat(); return G && G.enJeu; }, null, { timeout: 25000 });
    await p.waitForTimeout(400); await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/entrainement-sans-reseau.png" });
    const G = await p.evaluate(() => { const G = document.querySelector(".sem-ov").jeu.etat(); return { dep: G.depart, en: G.enJeu }; });
    ok(G.en && G.dep && !G.dep.ok, "sans réseau au départ : la partie se joue quand même, en entraînement (bandeau « 📴 Entraînement : ne compte pas »)", G);
    await p.evaluate(() => { const G = document.querySelector(".sem-ov").jeu.etat(); G.E.vies = 1; }); await p.waitForFunction(() => document.querySelector(".sem-ov").jeu.etat().fin, null, { timeout: 30000 });
    const fin = await p.evaluate(() => (document.querySelector(".sem-ov .sem-envoi") || {}).innerText || "");
    ok(/entraînement/.test(fin) && !req.some(c => c.op === "partie"), "fin de l'entraînement : « c'était un entraînement, ne compte pas » ; rien n'est envoyé", { fin, req: req.map(c => c.op) });
    ok(!err.length, "sans réseau : 0 erreur JS", err); await ctx.close(); }
  { const { ctx, p, err } = await ouvrir(b, { quand: "2027-01-10 10:00", panne: { debut: "refus" } });   // le serveur refuse le départ
    await p.evaluate(() => ouvrirSemaine("202701-1")); await p.waitForSelector(".sem-ov [data-semj='go']", { timeout: 8000 });
    await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(800);
    const r = await p.evaluate(() => ({ m: (document.querySelector(".sem-ov .avj-pause") || {}).innerText || "", en: !!(document.querySelector(".sem-ov").jeu.etat() || {}).enJeu }));
    ok(!r.en && /⚠️/.test(r.m), "départ refusé par le serveur : pas de partie, le message du serveur est affiché (" + r.m + ")", r);
    ok(!err.length, "départ refusé : 0 erreur JS", err); await ctx.close(); }

  /* 5 · serveur occupé à l'envoi : la partie attend et repart toute seule, acceptée */
  { const { ctx, p, err, req, sb } = await ouvrir(b, { quand: "2027-01-10 10:00", panne: { partie: "occupe", n: 1 } });
    await p.evaluate(() => ouvrirSemaine("202701-1")); await p.waitForSelector(".sem-ov [data-semj='go']", { timeout: 8000 });
    await p.click(".sem-ov [data-semj='go']"); await p.waitForFunction(() => { const G = document.querySelector(".sem-ov").jeu.etat(); return G && G.enJeu; }, null, { timeout: 8000 });
    await p.waitForFunction(() => document.querySelector(".sem-ov").jeu.etat().fin, null, { timeout: 40000 });   // sans toucher : les marteleurs passent, 3 erreurs
    await p.waitForFunction(() => !/Envoi au serveur/.test((document.querySelector(".sem-ov .sem-envoi") || {}).innerText || ""), null, { timeout: 15000 }).catch(() => { });
    const t1 = await p.evaluate(() => (document.querySelector(".sem-ov .sem-envoi") || {}).innerText || "");
    ok(/occupé/.test(t1), "serveur occupé : « ta partie repart toute seule dans un instant »", t1);
    for (let k = 0; k < 40 && req.filter(c => c.op === "partie").length < 2; k++) await p.waitForTimeout(500);   // la relance part 5 s plus tard
    const n = req.filter(c => c.op === "partie").length, M = JSON.parse(sb.PROPS["VS_SEM_202701-1"] || "{}");
    ok(n === 2 && M["Clément"] && M["Clément"][0] === 0, "la partie est repartie seule (2 envois) et le serveur l'a acceptée (0 point : on n'a pas tapé)", { n, M });
    ok(!err.length, "serveur occupé : 0 erreur JS", err); await ctx.close(); }

  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
