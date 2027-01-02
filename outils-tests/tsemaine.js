/* Test (04/12/2026, V139 ; 05/12/2026 : UN petit jeu par mois, décision de Théo) · 🎲 LE PETIT JEU DU MOIS : le calendrier et la carte
   (js/17-semaine.js), autour des jeux eux-mêmes (testés par tpj-janvier.js…). Remplace le test des « 3 petits jeux de la semaine » (V129).
   Fausses données uniquement : le serveur Google est intercepté ; les réponses « semaine » viennent du VRAI code du serveur (app_scripts/versus,
   chargé dans node avec un faux Apps Script), avec des pannes simulées (pas de réseau, serveur occupé, départ refusé).
   Serveur local ouvert : python3 -m http.server 8771 &  puis  node outils-tests/tsemaine.js   (PORT=…, SERVEUR=… dossier app_scripts, CAPTURES=…)
   Vérifie (oui/non) : le calendrier (Théo, 05/12/2026 : un seul petit jeu par mois, du 16 à la fin du mois (la fouille, elle, le 16) ; marteleurs, sortilèges, tasses,
   pont ; les 4 autres en réserve) ; heure de Paris, 5 min de tolérance après minuit pour les parties déjà parties ; avant l'ouverture, le nom,
   l'icône et l'IMAGE FLOUTÉE (img/pj/<id>.webp, sans charger le jeu) avec « 🔒 ouvre le 16 » ; du 1er au 7, le petit jeu du mois d'avant
   (fini) reste visible au-dessus ; le 10 et le 20, une seule ligne, « ▶ Jouer » et un jeton du bon jeu ; captures le 5, le 10 et le 20 (clair, sombre),
   rien ne déborde à 390 px ; rien avant le 1/1/2027 ; un téléphone à la date avancée ne montre rien sans l'heure du serveur ; « Jouer » sans
   réseau = entraînement qui le dit ; départ refusé = pas de partie ; serveur occupé à l'envoi = la partie attend et repart seule ; l'Avent
   n'est pas touché ; 0 erreur JS. */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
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
/** ce qui dépasse de la carte ou de la page à 390 px (l'image floutée, rognée par son cadre, ne compte pas) */
const deborde = p => p.evaluate(() => { const el = document.querySelector(".sem-bloc"); if (!el) return ["pas de carte"]; const R = el.getBoundingClientRect();
  return [...el.querySelectorAll("*")].filter(x => !x.closest(".sem-flou img") && x.getBoundingClientRect().width && (x.getBoundingClientRect().right > R.right + 1 || x.getBoundingClientRect().left < R.left - 1)).map(x => x.className || x.tagName)
    .concat(document.documentElement.scrollWidth > window.innerWidth ? ["la page défile de côté"] : []); });
const carte = p => p.evaluate(() => { const el = document.querySelector(".sem-bloc"); return el ? [...el.querySelectorAll(".sem-l li")].map(li => ({ cl: li.className, t: li.innerText.replace(/\s+/g, " "), jouer: !!li.querySelector("[data-sem-jouer]") })) : null; });

(async () => {
  /* 0 · l'Avent n'est pas touché ; les anciens jeux ne sont plus chargés */
  { const src = fs.readFileSync(path.join(__dirname, "..", "js", "17-semaine.js"), "utf8") + fs.readFileSync(path.join(__dirname, "..", "js", "23-pj.js"), "utf8");
    ok(!/JEUX_AVENT\s*\[[^\]]+\]\s*\.\s*\w+\s*=|JEUX_AVENT\.\w+\s*=|(^|[^.\w])AVENT\s*=|versus\.avent/.test(src), "les petits jeux ne modifient ni JEUX_AVENT, ni AVENT, ni la mémoire de l'Avent (versus.avent*)"); }
  const b = await chromium.launch();

  /* 1 · les jours, calculés par l'appli (heure de Paris), comme le serveur */
  { const { ctx, p, err } = await ouvrir(b, { quand: "2027-01-05 10:00" });
    const d = await p.evaluate(P => { const at = k => semEtatDe(semDeCle("202701-1"), P[k]), S = semDe(202701);
      return { jan: [S.debut, S.fin, S.jeu, S.cle], cal: JSON.stringify(SEM_JEUX), fev: semDe(202702).fin, avr: semDe(202704).fin, res: ["embuscade", "vif", "cartes", "fleches"].every(id => PJ_CAT[id] && !Object.values(SEM_JEUX).includes(id)) && ["fleches", "embuscade", "cartes", "vif"].every((b, i) => PJ_CAT[SEM_JEUX[202705 + i]].base === b),
        a: at("a"), b: at("b"), c: at("c"), d: at("d"), e: at("e") }; },
      { a: paris("2027-01-15 23:59"), b: paris("2027-01-16 00:00"), c: paris("2027-01-31 23:59"), d: paris("2027-02-01 00:04"), e: paris("2027-02-01 00:06") });
    ok(JSON.stringify(d.jan) === JSON.stringify([20270108, 20270131, "marteleurs", "202701-1"]), "janvier : 🥁 les marteleurs du 16 au 31, le seul petit jeu du mois (clé 202701-1)", d.jan);
    ok(d.cal === '{"202701":"marteleurs","202702":"sortileges","202703":"tasses","202704":"pont","202705":"arcnavi","202706":"sabrelance","202707":"piecemontee","202708":"lueur","202709":"courants","202710":"bulle","202711":"nuque"}' && d.fev === 20270228 && d.avr === 20270430, "calendrier (le même que le serveur) : marteleurs, sortilèges, tasses, pont, puis les 4 habillages de mai à août (arc des Na'vi, sabre lancé, pièce montée, lueur), puis courants d'Éole, bulle de Violette, nuque du Titan, jusqu'au dernier jour du mois (28 février, 30 avril)", d);
    ok(d.res, "embuscade, vif d'or, château de cartes et flèches : hors calendrier sous leur nom, gardés en réserve (PJ_CAT) ; ils reviennent de mai à août habillés (PJ_CAT[id].base)", d.res);
    ok(d.a === "avenir" && d.b === "ouvert" && d.c === "ouvert" && d.d === "ouvert" && d.e === "fini", "à venir le 7 à 23 h 59, ouvert le 8 à 0 h, encore le 31 à 23 h 59 et le 1er février à 0 h 04 (tolérance), fini à 0 h 06", d);
    const jj = await p.evaluate(([a, b, c]) => { const d0 = SEM_DECAL, r = {}; SEM_DECAL = a - Date.now(); r.j7 = semJouable("202701-1"); SEM_DECAL = b - Date.now(); r.j8 = semJouable("202701-1");
      SEM_DECAL = c - Date.now(); r.m = semJouable("202701-1"); r.em = semEtatDe(semDeCle("202701-1")); SEM_DECAL = d0; return r; }, [paris("2027-01-15 23:59"), paris("2027-01-16 00:00"), paris("2027-02-01 00:03")]);
    ok(!jj.j7 && jj.j8, "jouable à partir du 16 à 0 h, pas avant", jj);
    ok(jj.em === "ouvert" && !jj.m, "le 1er février à 0 h 03 : le petit jeu de janvier reçoit encore les parties déjà parties, mais aucune NOUVELLE partie n'y démarre", jj);
    const c = await carte(p);
    ok(c && c.length === 1 && /sem-avenir/.test(c[0].cl) && !c[0].jouer && /ouvre le vendredi 8 janvier/.test(c[0].t), "le 5 janvier : la carte annonce LE petit jeu du mois et son jour d'ouverture (le 8)", c);
    await attendreImages(p); const fl = await flou(p);
    ok(fl.length === 1 && fl[0].src === "img/pj/marteleurs.webp" && fl[0].charge && fl[0].flou >= 8 && /🔒 ouvre le 16$/.test(fl[0].txt), "le 5 janvier : le petit jeu à venir montre son image FLOUTÉE (flou de " + (fl[0] || {}).flou + " px), avec « 🔒 ouvre le 16 »", fl);
    ok(!(await pjCharges(p)).length, "le 5 janvier : aucun fichier de jeu chargé (js/pj/…) : l'aperçu est une image fixe", await pjCharges(p));
    ok(c && /marteleurs/i.test(c[0].t) && !/surprise|embuscade|n°/i.test(c[0].t), "le 5 janvier (réglage 🎁 surprise à false, comme avant) : le petit jeu à venir montre son nom (sans « n°1 / n°2 »)", c);
    await p.evaluate(() => ouvrirSemaine("202701-1")); await p.waitForSelector(".sem-ov [data-semj='go']", { timeout: 8000 });
    const tete = await p.evaluate(() => (document.querySelector(".sem-ov .sem-k") || {}).textContent || "");
    ok(/Petit jeu de janvier/.test(tete) && !/n°/.test(tete), "la fenêtre du jeu : « 🎲 Petit jeu de janvier »", tete);
    await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(300);
    const f0 = await p.evaluate(() => ({ m: (document.querySelector(".sem-ov .avj-pause") || {}).innerText, en: (document.querySelector(".sem-ov").jeu.etat() || {}).enJeu }));
    ok(/ouvre le vendredi 8 janvier/.test(f0.m || "") && !f0.en, "pas encore ouvert : « Jouer » ne démarre rien (" + f0.m + ")", f0);
    await p.evaluate(() => fermerSemaine()); await p.waitForTimeout(300);
    // 🎁 le même jour, réglage « surprise » à true : ni nom ni icône, ne s'ouvre pas
    await p.evaluate(() => { SEM_SURPRISE = true; [...document.scripts].filter(s => /js\/pj\//.test(s.src)).forEach(s => s.remove()); majVuesSemaine(); }); await p.waitForTimeout(200);
    const cs = await carte(p);
    ok(cs && cs.length === 1 && /Petit jeu surprise/.test(cs[0].t) && /🎁/.test(cs[0].t) && !/marteleurs/i.test(cs[0].t) && !cs[0].jouer, "le 5 janvier (surprise à true) : le petit jeu à venir est une surprise (🎁, ni nom ni icône du jeu)", cs);
    ok(!(await flou(p)).length, "surprise à true : pas d'image floutée non plus (elle trahirait le jeu)");
    const f = await p.evaluate(() => ({ ov: !!ouvrirSemaine("202701-1") }));
    ok(!f.ov, "surprise à true : le petit jeu à venir ne s'ouvre pas, même en forçant", f);
    await p.evaluate(() => { SEM_SURPRISE = false; });
    ok(!err.length, "le 5 janvier : 0 erreur JS", err); await ctx.close(); }

  /* 1 bis · le 5, le 10 et le 20 mars 2027, en clair et en sombre (captures pour Théo) : le 5, le petit jeu de février (fini) au-dessus,
     puis celui de mars flouté « 🔒 ouvre le 16 » ; le 10 et le 20, une seule ligne, « ▶ Jouer » et un jeton du bon jeu ; rien ne déborde à 390 px */
  for (const sombre of [false, true]) { const tag = sombre ? "sombre" : "clair";
    for (const [jour, quand] of [["5", "2027-03-05 10:00"], ["10", "2027-03-18 10:00"], ["20", "2027-03-20 10:00"]]) {
      const sb = serveur(); sb.quand("2027-02-20 10:00"); sb.PROPS["VS_SEM_202702-1"] = JSON.stringify({ Kévin: [43, 1], Théo: [31, 2], Devlin: [12, 3] });
      const { ctx, p, err, req } = await ouvrir(b, { sb, quand, sombre });
      await attendreImages(p); const c = await carte(p), fl = await flou(p), charges = await pjCharges(p);
      if (jour === "5") ok(c && c.length === 2 && /sem-fini/.test(c[0].cl) && /sortilèges/i.test(c[0].t) && /Le petit jeu de février/.test(c[0].t) && /Fini · 🥇 Kévin/.test(c[0].t) && !c[0].jouer
        && /sem-avenir/.test(c[1].cl) && /chat sous les tasses/i.test(c[1].t) && /ouvre le lundi 8 mars/.test(c[1].t) && !c[1].jouer && fl.length === 1 && fl[0].src === "img/pj/tasses.webp" && /ouvre le 16$/.test(fl[0].txt) && fl[0].charge && !charges.length,
        "le " + jour + " mars (" + tag + ") : 🪄 le petit jeu de février, fini (🥇 Kévin), au-dessus ; 🎩 celui de mars flouté « 🔒 ouvre le 16 », aucun jeu chargé", { c, fl, charges });
      if (jour !== "5") ok(c && c.length === 1 && c[0].jouer && /sem-ouvert/.test(c[0].cl) && !fl.length && /chat sous les tasses/i.test(c[0].t) && /du lun\. 8 mars au mer\. 31 mars/.test(c[0].t) && !/février|n°/.test(c[0].t), "le " + jour + " mars (" + tag + ") : une seule ligne, 🎩 le petit jeu de mars ouvert avec son « ▶ Jouer » (du 16 au 31)", c);
      if (jour === "20") {
        if (!sombre) { await p.click("[data-sem-jouer='202703-1']"); await p.waitForSelector(".sem-ov [data-semj='go']", { timeout: 8000 }); await p.click(".sem-ov [data-semj='go']");
          await p.waitForFunction(() => { const G = document.querySelector(".sem-ov").jeu.etat(); return G && G.enJeu; }, null, { timeout: 15000 });
          const G = await p.evaluate(() => document.querySelector(".sem-ov").jeu.etat().depart), d = req.filter(x => x.op === "debut").pop();
          ok(G && G.ok && d && d.jeu === "tasses", "le 20 mars : « Jouer » → un jeton de départ du chat sous les tasses (202703-1)", { G, d });
          await p.evaluate(() => fermerSemaine()); await p.waitForTimeout(300); } }
      await degager(p);
      const db = await deborde(p); ok(!db.length, "le " + jour + " mars (" + tag + ") : rien ne déborde à 390 px", db);
      await p.locator(".sem-bloc").screenshot({ path: DOSSIER + "/carte-le-" + jour + "-" + tag + ".png" });
      if (jour === "5") await p.locator(".sem-bloc .sem-avenir").screenshot({ path: DOSSIER + "/apercu-flou-" + tag + ".png" });
      ok(!err.length, "le " + jour + " mars (" + tag + ") : 0 erreur JS", err); await ctx.close(); } }

  /* 2 · avant le 1/1/2027 : rien ; un téléphone à la date avancée, sans l'heure du serveur : rien */
  { const { ctx, p, err, req } = await ouvrir(b, { quand: "2026-12-31 23:50", decal: null });
    const r = await p.evaluate(() => ({ bloc: !!document.querySelector(".sem-bloc"), vis: semVisible(), ov: !!ouvrirSemaine("202701-1") }));
    ok(!r.bloc && !r.vis && !r.ov && !req.length, "le 31/12/2026 : aucune carte, aucun petit jeu même en forçant, rien demandé au serveur", { r, req: req.length });
    ok(!err.length, "31/12 : 0 erreur JS", err); await ctx.close(); }
  { const { ctx, p, err } = await ouvrir(b, { quand: "2026-12-10 10:00", telephone: "2027-01-18 10:00", decal: null });
    await p.evaluate(() => { rendreTrophees(); }); await p.waitForTimeout(600);
    const r = await p.evaluate(() => ({ bloc: !!document.querySelector(".sem-bloc"), vis: semVisible() }));
    ok(!r.bloc && !r.vis, "un téléphone réglé au 10 janvier alors que le serveur dit le 10 décembre : aucune carte (l'heure du serveur fait foi)", r);
    ok(!err.length, "téléphone avancé : 0 erreur JS", err); await ctx.close(); }

  /* 3 · du 1er au 7 février : le petit jeu de janvier (fini) reste visible au-dessus de celui de février (à venir) ; dès le 8, une seule ligne */
  { const sb = serveur(); sb.quand("2027-01-25 10:00"); sb.PROPS["VS_SEM_202701-1"] = JSON.stringify({ Théo: [400, 1], Clément: [200, 2] });
    const { ctx, p, err } = await ouvrir(b, { sb, quand: "2027-02-03 10:00" });
    const c = await carte(p);
    ok(c && c.length === 2 && /marteleurs/i.test(c[0].t) && /Fini · 🥇 Théo/.test(c[0].t) && /Le petit jeu de janvier/.test(c[0].t) && !c[0].jouer, "le 3 février : le petit jeu de janvier, fini, reste affiché (🥇 Théo)", c);
    ok(c && /sem-avenir/.test(c[1].cl) && !c[1].jouer && /sortilèges/i.test(c[1].t) && /ouvre le lundi 8 février/.test(c[1].t), "le 3 février (surprise à false) : le petit jeu de février annoncé avec son nom (ouvre le 16), pas jouable", c);
    ok((await p.evaluate(() => semSemaines().map(S => S.cle).join())) === "202701-1,202702-1", "la carte du 3 février : celui de janvier, puis celui de février");
    await attendreImages(p); const fl = await flou(p); ok(fl.length === 1 && fl[0].src === "img/pj/sortileges.webp" && fl[0].charge && fl[0].flou >= 8, "le 3 février : l'image floutée des sortilèges ; rien de flou pour le jeu fini", fl);
    ok(!(await pjCharges(p)).length, "le 3 février : aucun fichier de jeu chargé", await pjCharges(p));
    await degager(p); await p.locator(".sem-bloc").screenshot({ path: DOSSIER + "/carte-3-fevrier-annonce.png" });
    await p.evaluate(() => { SEM_SURPRISE = true; majVuesSemaine(); }); await p.waitForTimeout(200);
    const cs = await carte(p);
    ok(cs && cs.length === 2 && /sem-avenir/.test(cs[1].cl) && /Petit jeu surprise/.test(cs[1].t) && !cs[1].jouer && !/sortil/i.test(cs[1].t) && /ouvre le lundi 8 février/.test(cs[1].t), "le 3 février (surprise à true) : le petit jeu de février est une surprise, sans son nom", cs);
    const r = await p.evaluate(() => ({ a: ouvrirSemaine("202702-1"), pj: [...document.scripts].some(s => /js\/pj\//.test(s.src)) }));
    ok(r.a === null && !r.pj, "surprise à true : le petit jeu de février à venir ne s'ouvre pas et rien n'est chargé (js/pj/…)", r);
    await degager(p); await p.locator(".sem-bloc").screenshot({ path: DOSSIER + "/carte-3-fevrier.png" });
    ok(!err.length, "3 février : 0 erreur JS", err); await ctx.close(); }
  { const sb = serveur(); sb.quand("2027-01-25 10:00"); sb.PROPS["VS_SEM_202701-1"] = JSON.stringify({ Théo: [400, 1] });
    const { ctx, p, err } = await ouvrir(b, { sb, quand: "2027-02-14 00:30" });
    const c = await carte(p);
    ok(c && c.length === 1 && c[0].jouer && /sortilèges/i.test(c[0].t) && !/janvier/.test(c[0].t), "le 8 février à 0 h 30 : une seule ligne, 🪄 les sortilèges jouables (janvier disparaît)", c);
    ok(!err.length, "8 février : 0 erreur JS", err); await ctx.close(); }

  /* 4 · « Jouer » sans réseau : entraînement qui le dit (rien n'est envoyé) ; départ refusé : pas de partie */
  { const { ctx, p, err, req } = await ouvrir(b, { quand: "2027-01-20 10:00", panne: { debut: "reseau" } });
    await p.click("[data-sem-jouer='202701-1']"); await p.waitForSelector(".sem-ov [data-semj='go']", { timeout: 8000 });
    await p.click(".sem-ov [data-semj='go']"); await p.waitForFunction(() => { const G = document.querySelector(".sem-ov").jeu.etat(); return G && G.enJeu; }, null, { timeout: 25000 });
    await p.waitForTimeout(400); await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/entrainement-sans-reseau.png" });
    const G = await p.evaluate(() => { const G = document.querySelector(".sem-ov").jeu.etat(); return { dep: G.depart, en: G.enJeu }; });
    ok(G.en && G.dep && !G.dep.ok, "sans réseau au départ : la partie se joue quand même, en entraînement (bandeau « 📴 Entraînement : ne compte pas »)", G);
    await p.evaluate(() => { const G = document.querySelector(".sem-ov").jeu.etat(); G.E.vies = 1; }); await p.waitForFunction(() => document.querySelector(".sem-ov").jeu.etat().fin, null, { timeout: 30000 });
    const fin = await p.evaluate(() => (document.querySelector(".sem-ov .sem-envoi") || {}).innerText || "");
    ok(/entraînement/.test(fin) && !req.some(c => c.op === "partie"), "fin de l'entraînement : « c'était un entraînement, ne compte pas » ; rien n'est envoyé", { fin, req: req.map(c => c.op) });
    ok(!err.length, "sans réseau : 0 erreur JS", err); await ctx.close(); }
  { const { ctx, p, err } = await ouvrir(b, { quand: "2027-01-20 10:00", panne: { debut: "refus" } });   // le serveur refuse le départ
    await p.evaluate(() => ouvrirSemaine("202701-1")); await p.waitForSelector(".sem-ov [data-semj='go']", { timeout: 8000 });
    await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(800);
    const r = await p.evaluate(() => ({ m: (document.querySelector(".sem-ov .avj-pause") || {}).innerText || "", en: !!(document.querySelector(".sem-ov").jeu.etat() || {}).enJeu }));
    ok(!r.en && /⚠️/.test(r.m), "départ refusé par le serveur : pas de partie, le message du serveur est affiché (" + r.m + ")", r);
    ok(!err.length, "départ refusé : 0 erreur JS", err); await ctx.close(); }

  /* 5 · serveur occupé à l'envoi : la partie attend et repart toute seule, acceptée */
  { const { ctx, p, err, req, sb } = await ouvrir(b, { quand: "2027-01-20 10:00", panne: { partie: "occupe", n: 1 } });
    await p.evaluate(() => ouvrirSemaine("202701-1")); await p.waitForSelector(".sem-ov [data-semj='go']", { timeout: 8000 });
    await p.click(".sem-ov [data-semj='go']"); await p.waitForFunction(() => { const G = document.querySelector(".sem-ov").jeu.etat(); return G && G.enJeu; }, null, { timeout: 8000 });
    await p.waitForFunction(() => document.querySelector(".sem-ov").jeu.etat().fin, null, { timeout: 40000 });   // sans toucher : les marteleurs passent, 3 erreurs
    await p.waitForFunction(() => !/Envoi au serveur/.test((document.querySelector(".sem-ov .sem-envoi") || {}).innerText || ""), null, { timeout: 15000 }).catch(() => { });
    const t1 = await p.evaluate(() => (document.querySelector(".sem-ov .sem-envoi") || {}).innerText || "");
    ok(/occupé/.test(t1) || /enregistré/.test(t1), "serveur occupé une fois : la partie est renvoyée en silence (14/12/2026, posterAdmin) ou « ta partie repart toute seule dans un instant »", t1);
    for (let k = 0; k < 40 && req.filter(c => c.op === "partie").length < 2; k++) await p.waitForTimeout(500);   // la relance part 5 s plus tard
    const n = req.filter(c => c.op === "partie").length, M = JSON.parse(sb.PROPS["VS_SEM_202701-1"] || "{}");
    ok(n === 2 && M["Clément"] && M["Clément"][0] === 0, "la partie est repartie seule (2 envois) et le serveur l'a acceptée (0 point : on n'a pas tapé)", { n, M });
    ok(!err.length, "serveur occupé : 0 erreur JS", err); await ctx.close(); }

  /* 9 · ⏱️ le départage au temps (Théo, 12/12/2026) : à score égal, le plus rapide passe devant ; le temps se lit dans le classement
     (« 118 dalles · ⏱️ 2 min 05 »), au dixième quand la seconde ne suffit pas ; un ancien score (sans temps) reste lisible, après */
  for (const sombre of [false, true]) {
    const sb = serveur(); sb.quand("2027-04-20 12:00");
    sb.PROPS["VS_SEM_202704-1"] = JSON.stringify({ "Théo": [118, paris("2027-04-18 09:00"), 125300], "Kévin": [118, paris("2027-04-17 09:00"), 131800], "Devlin": [118, paris("2027-04-20 09:00"), 125400],
      "Clément": [74, paris("2027-04-19 09:00"), 90100], "Nicolas": [74, paris("2027-04-16 09:00")] });
    const { ctx, p, err } = await ouvrir(b, { quand: "2027-04-20 12:00", sb, sombre });
    await p.evaluate(() => ouvrirSemaine("202704-1")); await p.waitForSelector(".sem-ov .sem-clas-l li", { timeout: 15000 }); await p.waitForTimeout(400);
    const L = await p.evaluate(() => [...document.querySelectorAll(".sem-ov .sem-clas-l li")].map(li => li.innerText.replace(/\s+/g, " ").trim())), h = await p.evaluate(() => document.querySelector(".sem-ov .sem-clas-h").innerText);
    ok(L.length === 5 && /Théo.*118 dalles · ⏱️ 2 min 05,3/.test(L[0]) && /Devlin.*118 dalles · ⏱️ 2 min 05,4/.test(L[1]) && /Kévin.*118 dalles · ⏱️ 2 min 12(?!,)/.test(L[2]) && /Clément.*74 dalles/.test(L[3]) && /Nicolas.*74 dalles/.test(L[4]) && !/⏱️/.test(L[4]) && /⏱️ 1 min 30/.test(L[3]),
      "classement (" + (sombre ? "sombre" : "clair") + ") : à 118 dalles, Théo (2 min 05,3) devant Devlin (2 min 05,4, au dixième : même seconde) devant Kévin (2 min 12, arrivé le premier) ; à 74, Clément (1 min 30) devant Nicolas (ancien score sans temps, toujours lu)", L);
    const RGs = await p.evaluate(() => { const d = document.createElement("div"); d.innerHTML = rgDepartages(202704); return d.textContent; });   // la page reste en décembre : la ligne d'avril, directement
    ok(!/plus rapide|premier arrivé/.test(h) && /🌉 [^·]+ : à score égal, le plus rapide à l'atteindre passe devant/.test(RGs), "✂️ (Théo, 16/12/2026) l'en-tête du classement ne répète plus la règle ; « à score égal, le plus rapide passe devant » est dans 📖 Règles › Ce mois-ci", [h, RGs.slice(0, 400)]);
    const deb = await p.evaluate(() => { const el = document.querySelector(".sem-ov .sem-clas"), R = el.getBoundingClientRect(); return [...el.querySelectorAll("*")].filter(x => x.getBoundingClientRect().width && x.getBoundingClientRect().right > R.right + 1).map(x => x.className || x.tagName).concat(document.documentElement.scrollWidth > window.innerWidth ? ["la page défile de côté"] : []); });
    ok(!deb.length, "classement avec départage à 390 px (" + (sombre ? "sombre" : "clair") + ") : rien ne déborde", deb);
    await p.evaluate(() => { const z = document.querySelector(".sem-ov .sem-clas"); z.scrollIntoView({ block: "center" }); }); await p.waitForTimeout(200);
    await p.locator(".sem-ov .sem-clas").screenshot({ path: DOSSIER + "/9-departage-" + (sombre ? "sombre" : "clair") + ".png" });
    ok(!err.length, "départage (" + (sombre ? "sombre" : "clair") + ") : 0 erreur JS", err); await ctx.close(); }

  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
