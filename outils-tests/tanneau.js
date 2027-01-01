/* Test (02/12/2026) · 💍 l'Anneau invisible, mini-jeu d'AVRIL 2027 (js/15-anneau.js, peintre « anneau » de js/9-minijeux.js, chargerJeuAnneau de js/10-avent.js).
   Fausses données uniquement (serveur Google intercepté, textes INVENTÉS : jamais les vraies règles, qui vivent dans le dépôt privé).
   1. 31/03/2027 à 23 h 30, un joueur : rien de l'Anneau (ni fichier chargé, ni carte) ;
   2. 5/04/2027, Kévin : la carte « anneau » (décor, bouton, jauge à paliers, tableau), la pastille ; 390 px clair et sombre ;
   3. un toucher ouvre le jeu : règles de base + règle du serveur ; « Partir » : départ noté ; fantômes des amis (jamais le mien) : silhouette + drapeau ;
   4. le doigt posé = l'Anneau (invisible), levé = ôté ; la jauge d'ombre monte puis redescend ; une fiole la fait baisser ;
      le faisceau : annoncé (l'Œil s'allume, le rayon se voit) avant de toucher ; sans l'Anneau, il coûte une vie ; les gardes : « ! » avant le demi-tour ;
      les séquences dans l'ordre (bandeau de chaque tronçon) ; le pont ralentit celui qui porte l'Anneau ; le marais : la brume se voit toujours, les spectres
      seulement avec l'Anneau, et ils prennent une vie à qui le porte près d'eux ; la tempête ;
   5. une vraie marche finie : elle part au serveur (distance, actions que le moteur rejoue pour retrouver exactement la distance — aussi avec le moteur du
      serveur si le dépôt privé est à côté), la carte est redemandée ; une marche arrêtée en cours (✕) part aussi ; le bouton retour ferme le jeu ;
   5 bis. départ non noté : on joue, un message prévient, rien n'est envoyé ; aucun accès de test chez un joueur ;
   6. aperçu admin (décembre 2026) : fantômes inventés, RIEN n'est envoyé ; paysage : « Tourne ton téléphone » ; fluidité 30 s (normal puis processeur ×4).
   0 erreur JS partout. Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/tanneau.js  (PORT=…, CAPTURES=…, FINAL=dossier des 3 captures) */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const { donnees } = require("./tmj-commun.js"), verifierChoixFantomes = require("./fantomes-choix.js");
const PORT = process.env.PORT || 8771, OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "anneau"); fs.mkdirSync(OUT, { recursive: true });
const FINAL = process.env.FINAL || OUT; fs.mkdirSync(FINAL, { recursive: true });
const CONTENU = { ico: "💍", titre: "EXEMPLE anneau", but: "Ton but : EXEMPLE", accroche: "Accroche EXEMPLE.", regle: ["Règle EXEMPLE une.", "Règle EXEMPLE deux."], recompense: "EXEMPLE" };
const REC = { trophee: { ico: "🌋", nom: "EXEMPLE" }, titre: "EXEMPLE", objet: ["plaque", "precieux"] };
const etatAn = (fait, moi, palier) => ({ fait, jour: 5, scene: { anneau: 1, palier: palier || 0 }, ligne: ["EXEMPLE ligne une.", "EXEMPLE ligne deux."], compteurs: [{ ico: "👣", lib: "EXEMPLE", val: moi === null ? "—" : moi }],
  commun: { ico: "🌋", lib: "EXEMPLE commun", val: 3000, objectif: 12000, reussi: false, paliers: [5000, 9000, 12000], palLib: ["ex1", "ex2", "ex3"] },
  tableau: [{ nom: "Clément", val: 900, txt: "900 m", essais: 4 }, { nom: "Devlin", val: 300, txt: "300 m", essais: 1 }].concat(moi === null ? [] : [{ nom: "Kévin", val: moi, txt: moi + " m" }]) });
const mjEtat = (mois, fait, moi, palier) => ({ ok: true, ouvert: true, aujourdhui: mois * 100 + 5, calendrier: [{ mois: 202703, ouvert: true, id: "x", univers: "melbourne", ico: "🦩", titre: "EXEMPLE" }, { mois: 202704, ouvert: mois >= 202704, empreinte: "ab".repeat(32) }],
  courant: mois === 202704 ? { mois: 202704, id: "x", univers: "suzuka", type: "anneau", contenu: CONTENU, recompense: REC, etat: etatAn(fait, moi, palier) }
    : { mois: 202703, id: "x", univers: "melbourne", type: "choix", contenu: Object.assign({}, CONTENU, { ico: "🦩", titre: "EXEMPLE mars" }), recompense: REC, etat: { fait: true, jour: 31, scene: {}, ligne: [], tableau: [] } }, finis: [] });
const FANT = n => "N".repeat(n);   // 13 m par tranche de 2 s
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 300))); };
async function ouvrir(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true, isMobile: !!o.mobile, colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  const recus = { parties: [], anEtat: 0, fant: 0, mj: 0, js: 0, debuts: 0 };
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  p.on("request", r => { if (/15-anneau\.js/.test(r.url())) recus.js++; });
  await p.clock.setFixedTime(new Date(o.quand));
  let fait = false, moi = null;
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"), rep = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    if (c.action === "mj") { recus.mj++;
      if (c.op === "apercu") return rep({ ok: true, mois: 202704, id: "x", univers: "suzuka", type: "anneau", contenu: CONTENU, recompense: REC, apercu: true, jour: c.jour || 1, fin: 30, etat: Object.assign(etatAn(false, null, 2), { tableau: [{ nom: "Pilote A", val: 880, txt: "880 m" }] }) });
      return rep(o.mois ? mjEtat(o.mois, fait, moi, o.palier) : { ok: true, ouvert: false }); }
    if (c.action === "anneau") { if (c.op === "debut") { recus.debuts++; return o.departKo ? rep({ ok: false, erreur: "reseau", message: "EXEMPLE" }) : rep({ ok: true, debut: true, depart: "dep" + recus.debuts }); }
      if (c.op === "partie") { recus.parties.push(c); fait = true; moi = c.m; return rep({ ok: true, record: true, message: "EXEMPLE enregistré", mois: 202704, ouvert: true, total: 3000 + c.m, palier: 0, paliers: [5000, 9000, 12000], meilleurs: [], mesEssais: 7 }); }
      recus.anEtat++; if (c.fantomes) recus.fant++;
      return rep({ ok: true, ouvert: true, mois: 202704, meilleurs: [{ nom: "Clément", n: 900 }], total: 3000, palier: 0, paliers: [5000, 9000, 12000],
        fantomes: c.fantomes ? [{ nom: "Clément", m: 900, f: FANT(70) }, { nom: "Kévin", m: 500, f: FANT(40) }, { nom: "Devlin", m: 60, f: FANT(5) }] : undefined, monFantome: c.fantomes ? { m: 500, f: FANT(40) } : undefined }); }
    if (c.action === "tresors") return rep({ ok: true, tresors: [], trouves: [], total: 0 });
    if (c.action === "hibou" || c.action === "croquet") return rep({ ok: true, ouvert: false });
    if (c.action === "ver") return rep({ ok: true, mois: 202701, pvMax: 600, pv: 600, battu: false, coups: [] });
    rep(c.action === "tickets" || c.action === "avent" || c.action === "bug" || c.action === "mouchard" ? { ok: true } : donnees(o.session, o.jusqua)); });
  await p.addInitScript(([admin]) => { ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.q3dAffichette", "versus.ecurieTeaser", "versus.saison1", "versus.portraitOu"].forEach(k => localStorage.setItem(k, "1"));
    for (let m = 202701; m <= 202712; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); localStorage.setItem("versus.mjFin." + m, "1"); }
    localStorage.setItem("versus.gpVu.2027", "202712"); localStorage.setItem("versus.baVu.2027", "202712"); localStorage.setItem("versus.exclVus", "[]");
    localStorage.setItem("versus.cle", "x"); window.AN_SON_OFF = true; window.CQ_SON_OFF = true; window.HIB_SON_OFF = true; window.VER_SON_OFF = true; if (admin) sessionStorage.setItem("versus.adminOn", "1"); }, [!!o.admin]);
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(2500);
  await p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles, .ba, .mj-rev, .nvs, .ere-voile, .av-ov").forEach(x => x.remove()));
  return { ctx, p, err, recus };
}
const allerCourse = p => p.evaluate(async () => { document.querySelectorAll(".revel, .regles, .tuto, .bulle-portrait, .ba, .av-ov").forEach(x => x.remove()); ETAT.podium = "gp"; GP_ETAPE = null; garder(); allerA("trophees"); rendreTrophees(); await new Promise(r => setTimeout(r, 1800)); document.querySelectorAll(".revel, .regles, .tuto, .ba, .mj-rev").forEach(x => x.remove()); });
const E = p => p.evaluate(() => { const J = __AN(), E = J.E; return E ? { n: E.n, x: E.x, vies: E.vies, ombre: E.ombre, anneau: E.anneau, seg: E.seg, n0: E.n0, perdu: E.perdu.slice(), pris: E.pris, etat: J.etat } : { etat: J.etat }; });
const attendre = (p, f, arg, ms) => p.waitForFunction(f, arg, { timeout: ms || 15000 });

(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const joueur = { role: "perso", nom: "Kévin" };
  // 1. avant l'ouverture : rien de l'Anneau
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-03-31T23:30:00", session: joueur, jusqua: 202702, mois: 202703 });
    await allerCourse(p);
    ok(recus.js === 0 && !(await p.$("[data-mj-anneau]")) && await p.evaluate(() => typeof window.ouvrirAnneau !== "function" && !document.body.textContent.includes("Partir avec l'Anneau")), "31/03/2027 à 23 h 30, joueur : le fichier de l'Anneau n'est pas chargé, aucune carte ni bouton", recus);
    ok(recus.anEtat === 0 && recus.parties.length === 0 && recus.debuts === 0, "31/03 : rien n'est demandé ni envoyé au sujet de l'Anneau");
    ok(!err.length, "31/03 : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 2. avril : la carte, clair puis sombre
  for (const sombre of [false, true]) {
    const { ctx, p, err } = await ouvrir(b, { quand: "2027-04-05T10:00:00", session: joueur, jusqua: 202703, mois: 202704, sombre, palier: sombre ? 2 : 0 });
    await allerCourse(p);
    const carte = await p.evaluate(() => { const c = document.querySelector(".mj-carte.mj-t-anneau:not(.mj-ap)"); if (!c) return null; c.scrollIntoView({ block: "center" });
      return { bouton: !!c.querySelector("[data-mj-anneau]"), jauge: !!c.querySelector(".mj-commun .jauge"), marques: c.querySelectorAll(".mj-pal").length, pals: (c.querySelector(".mj-pals") || {}).textContent, tab: !!c.querySelector(".mj-tab"),
        decor: !!c.querySelector(".mj-scene svg, .mj-scene.mj-photo img")   /* v22.18 : la vraie image du jeu remplace le décor dessiné */, essais: /4 essais/.test(c.textContent), deborde: document.documentElement.scrollWidth > innerWidth + 1, large: c.getBoundingClientRect().right <= innerWidth + 1 }; });
    ok(carte && carte.bouton && carte.jauge && carte.marques === 2 && /5.000 ex1/.test(carte.pals) && /12.000 ex3/.test(carte.pals) && carte.tab && carte.decor && carte.essais, "5/04, " + (sombre ? "sombre" : "clair") + " : la carte de l'Anneau (décor, bouton, jauge avec 2 marques de paliers + la liste nommée, tableau avec ✋ essais)", carte);
    ok(carte && !carte.deborde && carte.large, "390 px " + (sombre ? "sombre" : "clair") + " : rien ne déborde", carte);
    if (!sombre) ok(await p.evaluate(() => !!document.querySelector(".onglet[data-vue='trophees'] .mj-pas")), "pas encore parti : la pastille du mini-jeu est là");
    await p.waitForTimeout(400); await p.screenshot({ path: OUT + "/0-carte-" + (sombre ? "sombre" : "clair") + ".png" });
    if (!sombre) await p.screenshot({ path: FINAL + "/1-carte-du-mois-390.png" });
    ok(!err.length, "carte " + (sombre ? "sombre" : "clair") + " : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 3-5. le jeu (joueur, avril)
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-04-05T10:00:00", session: joueur, jusqua: 202703, mois: 202704 });
    await allerCourse(p);
    await p.evaluate(() => document.querySelector(".mj-carte.mj-t-anneau [data-mj-anneau]").click());
    await p.waitForSelector(".an-intro.on", { timeout: 8000 }).catch(() => null);
    const intro = await p.evaluate(() => { const e = document.querySelector(".an-intro.on"); return e && e.textContent; });
    ok(intro && /Garde le doigt posé/.test(intro) && /invisible/.test(intro) && /ombre monte/.test(intro) && /fioles/.test(intro) && /spectre/.test(intro) && /« ! »/.test(intro) && /3 ❤️/.test(intro), "l'intro montre toujours le geste et les dangers (Œil, gardes et leur « ! », ombre, fioles, spectres, 3 vies)", intro && intro.slice(0, 200));
    ok(intro && /Règle EXEMPLE une/.test(intro) && /Partir/.test(intro), "un toucher : le jeu s'ouvre, l'intro montre aussi la règle envoyée par le serveur");
    ok(recus.js === 1 && recus.fant >= 1, "le fichier de l'Anneau se charge au toucher (une fois) et les fantômes sont demandés au serveur", recus);
    await verifierChoixFantomes(p, ok, { jeu: "anneau", intro: ".an-intro.on", hook: "__AN_FANT", premier: "Clément" });
    await p.click(".an-go"); await p.waitForTimeout(700);
    ok(recus.debuts === 1, "« Partir » : le départ est noté par le serveur (une demande)", recus.debuts);
    const amis = await p.evaluate(() => __AN().amis.map(a => (a.moi ? "moi:" : "") + a.nom));
    ok(amis.join() === "moi:toi,Clément", "les fantômes (« Les 2 ») : mon record (envoyé à part) et Clément, le 1er ; jamais mon fantôme parmi les autres (Kévin), même si le serveur l'envoyait", amis);
    ok(await p.evaluate(() => /plaine de cendres/.test(document.querySelector(".an-msg").textContent) && document.querySelector(".an-aide.on")), "le départ : le bandeau « La plaine de cendres » et l'aide « Garde le doigt posé »");
    await p.screenshot({ path: OUT + "/0-depart.png" });
    { const bord = await p.evaluate(() => { const J = __AN(), c = J.cv, r = c.getBoundingClientRect(), x = c.getContext("2d"), y = Math.round(c.height * .82); return [2, 10, 30].map(px => Array.from(x.getImageData(Math.round(px * c.width / r.width), y, 1, 1).data)); });   // (08/12) le sol est recopié dans la toile du jeu (une seule toile à l'écran) : on lit la toile, à 82 % de la hauteur (sur le sol, au-dessus du premier plan)
      ok(bord.every(([r, g, b, a]) => a > 200 && r + g + b > 20 && !(r > 120 && g < 60)), "au départ, le sol continue à gauche (pas de bande vide avant 0 m)", bord); }
    await p.waitForTimeout(1200);
    ok(await p.evaluate(() => __AN().vu.fantomes >= 1), "la silhouette pâle d'un ami marche à côté de moi");
    // le doigt posé : l'Anneau ; levé : ôté ; la jauge d'ombre monte puis redescend
    const box = await (await p.$(".an-cv")).boundingBox(), cx = box.x + box.width / 2, cy = box.y + box.height * .6;
    await p.evaluate(() => { const J = __AN(), E = J.E, S = __AN_MOTEUR.M.segment(E.seg), fx = S.fioles.filter(f => f > E.x - 1 && f < E.x + 25).pop(); J.E.inv = 9999; if (fx) E.x = fx + .5; });   // (test) aucune vie perdue pendant ces essais du doigt ; pas de fiole juste devant (05/12 : tronçons de 150 m, plus serrés)
    await p.mouse.move(cx, cy); await p.mouse.down(); await p.waitForTimeout(900);
    const pose = await p.evaluate(() => ({ an: __AN().E.anneau, ombre: __AN().E.ombre, porte: document.querySelector(".an-ov").classList.contains("porte"), larg: document.querySelector(".an-ombre i").style.width }));
    await p.mouse.up(); await p.waitForTimeout(300);
    const leve = await p.evaluate(() => ({ an: __AN().E.anneau, ombre: __AN().E.ombre }));
    await p.waitForTimeout(800); const apres = await p.evaluate(() => __AN().E.ombre);
    ok(pose.an && pose.porte && pose.ombre > .08 && parseFloat(pose.larg) > 5 && !leve.an && leve.ombre < pose.ombre && apres <= leve.ombre, "doigt posé : l'Anneau est passé (le monde s'assombrit), la jauge d'ombre monte ; doigt levé : il est ôté et l'ombre redescend", { pose, leve, apres });
    await p.screenshot({ path: OUT + "/1-plaine.png" });
    // une fiole fait baisser l'ombre
    const fiole = await p.evaluate(async () => { const J = __AN(), E = J.E, M = __AN_MOTEUR.M, S = M.segment(E.seg), fx = S.fioles.find(f => f > E.x + 3); E.ombre = .8; E.x = fx - 1.5; const p0 = E.pris;
      await new Promise(r => setTimeout(r, 500)); return { avant: .8, apres: E.ombre, pris: E.pris - p0, msg: document.querySelector(".an-msg").textContent }; });
    ok(fiole.pris === 1 && fiole.apres < .5 && /Fiole de lumière/.test(fiole.msg), "une fiole de lumière ramassée : l'ombre recule (0,80 → " + fiole.apres.toFixed(2) + ")", fiole);
    // le faisceau : annoncé (l'Œil s'allume, le rayon se voit) avant de toucher ; sans l'Anneau, il coûte une vie
    await p.evaluate(() => { const J = __AN(), E = J.E; E.inv = 0; E.ombre = 0; });
    const f1 = await p.evaluate(() => { const J = __AN(), E = J.E, M = __AN_MOTEUR.M, S = M.segment(E.seg), t = E.n - E.n0; const f = S.F.find(f => f.o > t + 20);   /* 05/12 : tronçons de 150 m : le voyageur est placé là où le faisceau passe avant la fin du tronçon, sans fiole sur le chemin */ if (f) { const dist = (f.a + 40 - t) / 60 * 13, libre = x => x + dist < S.x1 && !S.fioles.some(q => q > x && q <= x + dist); const x = [E.x, S.x0 + 1].concat(S.fioles.map(q => q + .5)).find(libre); if (x !== undefined) E.x = x; } return f ? { o: f.o, a: f.a, t, seg: E.seg } : null; });
    await attendre(p, f => { const E = __AN().E; return E.n - E.n0 >= f.o + 4; }, f1);
    const annonce = await p.evaluate(() => ({ faisceaux: __AN().vu.faisceaux, vies: __AN().E.vies }));
    await attendre(p, f => { const E = __AN().E; return E.n - E.n0 > f.a + 30 || E.seg !== f.seg; }, f1);
    const vu = await E(p), msgVu = await p.evaluate(() => document.querySelector(".an-msg").textContent);
    ok(f1 && (f1.a - f1.o) / 60 >= .42 && annonce.faisceaux >= 1 && annonce.vies === 3, "le faisceau s'annonce : l'Œil s'allume et son rayon se voit " + (f1 ? ((f1.a - f1.o) / 60).toFixed(2) : "?") + " s avant de toucher le voyageur", { f1, annonce });
    ok(vu.vies === 2 && vu.perdu[0][0] === "oeil" && /L'Œil t'a vu/.test(msgVu) && /−1 ❤️/.test(msgVu) && await p.evaluate(() => /🖤/.test(document.querySelector(".an-v").textContent)), "à découvert dans le faisceau : −1 ❤️ (« L'Œil t'a vu »)", { vu, msgVu });
    // l'ombre pleine : une vie, l'Anneau tombe, et on dit comment le remettre (la bulle d'aide revient)
    await p.evaluate(() => { const E = __AN().E; E.inv = 0; E.ombre = .995; }); await p.mouse.move(cx, cy); await p.mouse.down();
    await attendre(p, () => __AN().E.perdu.some(x => x[0] === "ombre"), null, 8000).catch(() => null);
    const om = await p.evaluate(() => ({ perdu: __AN().E.perdu.map(x => x[0]), anneau: __AN().E.anneau, msg: document.querySelector(".an-msg").textContent, aide: !!document.querySelector(".an-aide.on") }));
    await p.mouse.up(); await p.evaluate(() => { __AN().E.inv = 9999; __AN().E.vies = 2; });   // (test) on rend la vie prise par l'ombre
    ok(om.perdu.includes("ombre") && !om.anneau && /Lève le doigt et repose-le pour le remettre/.test(om.msg) && om.aide, "ombre pleine : −1 ❤️, l'Anneau tombe, le message dit « lève le doigt et repose-le » et la bulle d'aide revient", om);
    const pos = await p.evaluate(() => { const m = document.querySelector(".an-msg").getBoundingClientRect(), J = __AN(); return { haut: Math.round(m.top), oeil: Math.round((96 + 30) * J.s), h: innerHeight }; });
    ok(pos.haut > pos.h / 2 && pos.haut > pos.oeil, "pendant la marche, les bandeaux s'affichent en bas : l'Œil et son faisceau restent visibles", pos);
    // les séquences dans l'ordre : chaque tronçon a son bandeau
    const bandeaux = [];
    for (let i = 1; i <= 6; i++) { await p.evaluate(i => { __AN_ALLER(i); __AN().E.inv = 9999; }, i); await p.waitForTimeout(150); bandeaux.push(await p.evaluate(() => document.querySelector(".an-msg").textContent.split("·")[0].trim())); }
    ok(/camp des gardes/.test(bandeaux[0]) && /pont sur la lave/.test(bandeaux[1]) && /marais des spectres/.test(bandeaux[2]) && /double regard/.test(bandeaux[3]) && /tempête de cendres/.test(bandeaux[4]) && /plaine/.test(bandeaux[5]), "les séquences dans l'ordre, chacune annoncée : " + bandeaux.join(" → "), bandeaux);
    ok(await p.evaluate(() => /2e passage, plus dur/.test(document.querySelector(".an-msg").textContent)), "après la tempête, tout recommence « plus dur » (2e passage)");
    // les gardes : le « ! » avant le demi-tour
    await p.evaluate(() => { __AN_ALLER(1); __AN().E.inv = 9999; });
    const garde = await p.evaluate(async () => { const J = __AN(), E = J.E, S = __AN_MOTEUR.M.segment(1), g = S.G[0]; E.x = g.x - 26; let vu = 0, alerte = 0, gardes = 0;
      for (let k = 0; k < 40; k++) { await new Promise(r => setTimeout(r, 50)); E.x = g.x - 26; gardes = Math.max(gardes, J.vu.gardes); alerte = Math.max(alerte, J.vu.alertes); } return { gardes, alerte, lg: g.lg / 60 }; });
    ok(garde.gardes >= 1 && garde.alerte >= 1 && garde.lg >= .42, "le camp : les gardes et leur lanterne ; un « ! » s'affiche " + garde.lg.toFixed(2) + " s avant chaque demi-tour", garde);
    await p.screenshot({ path: OUT + "/2-camp.png" });
    // le pont : avec l'Anneau, on avance moins vite
    await p.evaluate(() => { __AN_ALLER(2); __AN().E.inv = 9999; });
    const vit = async on => { if (on) await p.mouse.down(); else await p.mouse.up(); await p.waitForTimeout(150); const a = await E(p); await p.waitForTimeout(500); const c = await E(p); return (c.x - a.x) / ((c.n - a.n) / 60); };
    await p.mouse.move(cx, cy); const v0 = await vit(false), v1 = await vit(true); await p.mouse.up();
    ok(v1 < v0 * .7 && v1 > v0 * .4, "le pont sur la lave : avec l'Anneau on avance moins vite (" + v0.toFixed(1) + " → " + v1.toFixed(1) + " m/s)");
    await p.screenshot({ path: OUT + "/3-pont.png" });
    // le marais : la brume trahit le spectre ; on ne voit les spectres qu'avec l'Anneau ; ils prennent une vie à qui le porte près d'eux
    await p.evaluate(() => { __AN_ALLER(3); const J = __AN(), E = J.E, S = __AN_MOTEUR.M.segment(3); E.x = S.P[0].x - 20; E.inv = 9999; });
    await p.waitForTimeout(200); const sans = await p.evaluate(() => ({ brumes: __AN().vu.brumes, spectres: __AN().vu.spectres }));
    await p.mouse.down(); await p.waitForTimeout(200); const avec = await p.evaluate(() => ({ brumes: __AN().vu.brumes, spectres: __AN().vu.spectres }));
    await p.screenshot({ path: OUT + "/4-marais-anneau.png" });
    ok(sans.brumes >= 1 && sans.spectres === 0 && avec.spectres >= 1, "le marais : la brume qui frissonne se voit toujours ; les spectres n'apparaissent QU'avec l'Anneau", { sans, avec });
    await p.evaluate(() => { const E = __AN().E; E.inv = 0; E.ombre = 0; }); const v2 = (await E(p)).vies;
    await attendre(p, v => __AN().E.vies < v || __AN().E.x > __AN_MOTEUR.M.segment(3).P[0].x + 8, v2); await p.mouse.up();
    const sp = await E(p), msgSp = await p.evaluate(() => document.querySelector(".an-msg").textContent);
    ok(sp.vies === v2 - 1 && sp.perdu[sp.perdu.length - 1][0] === "spectre" && /spectre/.test(msgSp), "porter l'Anneau tout près d'un spectre : −1 ❤️ (« Un spectre t'a saisi »)", { sp: sp.perdu, msgSp });
    // la tempête de cendres : moins de visibilité, les annonces restent
    await p.evaluate(() => { __AN_ALLER(11); __AN().E.inv = 9999; __AN().E.vies = 3; const S = __AN_MOTEUR.M.segment(11); __AN().E.x = S.G[0].x - 14; }); await p.waitForTimeout(300);
    ok(await p.evaluate(() => document.querySelector(".an-ov").classList.contains("tempete") && getComputedStyle(document.querySelector(".an-brume")).display !== "none"), "la tempête : le voile de cendre est posé (par le navigateur, pas redessiné à chaque image)");
    await p.screenshot({ path: OUT + "/5-tempete-garde.png" });
    // 5. une vraie marche, jouée de bout en bout sans jamais l'Anneau : elle part au serveur
    await p.evaluate(() => { const J = __AN(); J.E.fini = true; }); await p.waitForTimeout(300);   // la marche « en test » (tronçons sautés) se termine : elle n'est pas envoyée
    const nParties0 = recus.parties.length;
    ok(nParties0 === 0, "une marche « sautée » (accès de test) n'est jamais envoyée", nParties0);
    await p.waitForSelector(".an-rejouer", { timeout: 5000 }); await p.click(".an-rejouer"); await p.waitForTimeout(300);
    await p.evaluate(() => { const J = __AN(); J.auto = E => { const M = __AN_MOTEUR.M, S = M.segment(E.seg); return E.n > 120 && E.n < 300 && !M.spectre(S, E.x); }; });   // un peu d'Anneau au début, puis plus du tout
    await attendre(p, () => __AN().etat === "fin", null, 60000);
    for (let i = 0; i < 40 && recus.parties.length < nParties0 + 1; i++) await p.waitForTimeout(250);
    const c = recus.parties[recus.parties.length - 1] || {}, rejoue = await p.evaluate(c => { const M = __AN_MOTEUR.M, R = M.rejouer(M.decoder(c.actions), c.fin); return R && R.m; }, c);
    const fin = await E(p);
    ok(/^dep\d+$/.test(c.depart || ""), "la marche rend l'identifiant de SON départ (le serveur garde plusieurs départs récents : un « Partir » de plus n'écrase pas la marche en cours)", c.depart);
    ok(recus.parties.length === nParties0 + 1 && c.m === Math.floor(fin.x) && c.mois === 202704 && /^[A-Za-z0-9_-]+$/.test(c.actions) && c.actions.length === 6 && c.fin === fin.n && rejoue === c.m,
      "la marche part au serveur une fois : " + c.m + " m, mois de départ, 2 moments de l'Anneau (6 caractères), et le moteur rejoue exactement " + rejoue + " m", { m: c.m, actions: c.actions, fin: c.fin, rejoue });
    { const RAC = process.env.APP_SCRIPTS || path.join(__dirname, "..", "..", "app_scripts"), f = path.join(RAC, "versus", "Anneau.js");
      if (fs.existsSync(f)) { const src = fs.readFileSync(f, "utf8"), a = src.indexOf("  /* ANNEAU-MOTEUR-DEBUT"), z = src.indexOf("/* ANNEAU-MOTEUR-FIN */");
        const Ms = new Function(src.slice(a, z) + "\nreturn vsAnMoteur_();")(), R = Ms.rejouer(Ms.decoder(c.actions), c.fin);
        ok(R && R.m === c.m, "le moteur du SERVEUR (dépôt privé) rejoue la même marche : " + (R && R.m) + " m");
        const app = fs.readFileSync(path.join(__dirname, "..", "js", "15-anneau.js"), "utf8");
        ok(src.slice(a, z) === app.slice(app.indexOf("  /* ANNEAU-MOTEUR-DEBUT"), app.indexOf("/* ANNEAU-MOTEUR-FIN */")), "le bloc moteur du serveur est la copie exacte de celui de l'appli"); }
      else console.log("IGNORÉ : dépôt privé introuvable, moteur du serveur non comparé"); }
    for (let i = 0; i < 40 && recus.mj < 3; i++) await p.waitForTimeout(250);
    ok(recus.mj >= 2, "après la marche, la carte du mini-jeu est redemandée", recus.mj);
    const txtFin = await p.evaluate(() => (document.querySelector(".an-msg.fin") || {}).textContent || "");
    ok(/EXEMPLE enregistré/.test(txtFin) && /\/ 12.000 m/.test(txtFin) && /🖤 Plus de vies/.test(txtFin) && /✋ 7 essais ce mois-ci/.test(txtFin) && new RegExp("👣 " + c.m + " m").test(txtFin), "l'écran de fin : la distance, le tronçon, la marche enregistrée, où en est le groupe, mes essais", txtFin.slice(0, 240));
    await p.screenshot({ path: OUT + "/6-fin.png" });
    // une marche arrêtée en cours (✕) compte telle quelle
    await p.click(".an-rejouer"); await p.evaluate(() => { __AN().auto = null; }); await p.waitForTimeout(1500);
    await p.evaluate(() => localStorage.removeItem("versus.anneauMeilleur." + (new Date().getFullYear() * 100 + new Date().getMonth() + 1) + ".r2"));
    const n1 = recus.parties.length; await p.click(".an-x"); for (let i = 0; i < 20 && recus.parties.length === n1; i++) await p.waitForTimeout(150);
    const arret = await p.evaluate(() => ({ rec: localStorage.getItem("versus.anneauMeilleur." + (new Date().getFullYear() * 100 + new Date().getMonth() + 1) + ".r2"), toast: /Marche arrêtée : tes \d+ m comptent/.test(document.body.textContent) }));
    ok(recus.parties.length === n1 + 1 && recus.parties[n1].m > 0 && !(await p.$(".an-ov")) && arret.rec === String(recus.parties[n1].m) && arret.toast, "fermer en pleine marche (✕) : le jeu se ferme, « 🏁 Marche arrêtée : tes … m comptent », record gardé sur l'appareil et marche envoyée", { partie: recus.parties[n1] && recus.parties[n1].m, arret });
    // le bouton retour du téléphone
    await p.evaluate(() => document.querySelector(".mj-carte.mj-t-anneau [data-mj-anneau]").click()); await p.waitForSelector(".an-intro.on", { timeout: 8000 });
    const retour = await p.evaluate(() => { const f = typeof fermerFenetreOuverte === "function" && fermerFenetreOuverte(); return { f, reste: !!document.querySelector(".an-ov") }; });
    ok(retour.f && !retour.reste, "le bouton retour du téléphone ferme le jeu (fermerFenetreOuverte)", retour); await p.waitForTimeout(400);
    ok(!err.length, "le jeu : 0 erreur JS", err.slice(0, 4)); await ctx.close(); }
  // 5 bis. le départ n'a pas pu être noté
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-04-05T10:00:00", session: joueur, jusqua: 202703, mois: 202704, departKo: true });
    await allerCourse(p); await p.evaluate(() => document.querySelector(".mj-carte.mj-t-anneau [data-mj-anneau]").click()); await p.waitForSelector(".an-intro.on", { timeout: 8000 });
    await p.click(".an-go"); await p.waitForTimeout(900);
    const m = await p.evaluate(() => document.querySelector(".an-msg").textContent);
    await attendre(p, () => __AN().etat === "fin", null, 60000); await p.waitForTimeout(800);
    const fin = await p.evaluate(() => (document.querySelector(".an-msg.fin .an-env") || {}).textContent || "");
    ok(/ne comptera pas/.test(m) && /ne compte pas/.test(fin) && recus.parties.length === 0, "départ non noté (pas de réseau) : on marche quand même, un message dit que la marche ne comptera pas, et rien n'est envoyé", { m, fin, parties: recus.parties.length });
    ok(!err.length, "départ non noté : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  { const ctx = await b.newContext(), pg = await ctx.newPage(); await pg.addInitScript(() => { Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false }); });
    await pg.goto("http://localhost:" + PORT + "/index.html"); await pg.addScriptTag({ url: "http://localhost:" + PORT + "/js/15-anneau.js" });
    const acces = await pg.evaluate(() => ["__AN", "__AN_PILOTE", "__AN_MOTEUR", "__AN_ALLER", "__AN_AUTO"].filter(k => k in window).concat(typeof window.ouvrirAnneau === "function" ? [] : ["ouvrirAnneau absent"]));
    ok(!acces.length, "chez un joueur (navigateur normal) : aucun accès de test (pas de pilote automatique ni de saut de tronçon depuis la console)", acces); await ctx.close(); }
  { const ctx = await b.newContext(), pg = await ctx.newPage(); await pg.addInitScript(() => { window.__AN_TEST = true; });   // __AN_TEST posé AVANT le chargement, sur une adresse qui n'est pas ce poste
    await pg.goto("http://127.0.0.2:" + PORT + "/index.html"); await pg.addScriptTag({ url: "http://127.0.0.2:" + PORT + "/js/15-anneau.js" });
    const acces = await pg.evaluate(() => ({ hote: location.hostname, accès: ["__AN", "__AN_PILOTE", "__AN_MOTEUR", "__AN_ALLER", "__AN_AUTO"].filter(k => k in window), jeu: typeof window.ouvrirAnneau === "function" }));
    ok(acces.jeu && !acces.accès.length, "__AN_TEST posé à la console sur une autre adresse (" + acces.hote + ") : aucun accès de test, __AN_PILOTE n'existe pas", acces); await ctx.close(); }
  { const src = fs.readFileSync(path.join(__dirname, "..", "js", "15-anneau.js"), "utf8");
    ok(!/NIVEAUX|function pilote|function simuler/.test(src), "les pilotes automatiques ne sont pas dans le fichier livré (seulement dans outils-tests/anneau-pilotes.js)"); }
  // 6. aperçu admin (décembre 2026) : rien n'est envoyé ; paysage ; fluidité
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2026-12-10T10:00:00", mobile: true, session: { role: "admin" }, jusqua: 202611, admin: true });
    await p.evaluate(async () => { apercuMJ(202704); await new Promise(r => setTimeout(r, 1500)); });
    const btn = await p.$(".mj-apercu [data-mj-anneau]"); ok(!!btn, "aperçu admin d'avril : la carte de l'Anneau avec son bouton");
    if (btn) { await btn.click(); await p.waitForSelector(".an-intro.on", { timeout: 8000 }).catch(() => null);
      ok(await p.evaluate(() => /aperçu : rien n'est envoyé/.test(document.querySelector(".an-intro").textContent)), "aperçu : l'intro le dit (rien n'est envoyé)");
      await p.click(".an-go"); await p.waitForTimeout(500);
      const am = await p.evaluate(() => __AN().amis.map(a => (a.or ? "1er:" : "") + a.nom)); ok(am.join() === "1er:Pilote A", "aperçu : le fantôme est le 1er des pilotes inventés (joués par les pilotes automatiques) ; pas encore de record à moi", am);
      ok(await p.evaluate(() => __AN().palier === 2), "palier 2 (aperçu) : l'Œil fêlé dans le jeu de tous");
      await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(600);
      const pay = await p.evaluate(async () => { const n0 = __AN().E.n; await new Promise(r => setTimeout(r, 800)); return { vis: getComputedStyle(document.querySelector(".an-tourne")).display !== "none", txt: document.querySelector(".an-tourne").textContent, arret: __AN().E.n - n0 < 3 }; });
      ok(pay.vis && /Tourne ton téléphone en hauteur/.test(pay.txt) && pay.arret, "en paysage sur un téléphone : « 📱 Tourne ton téléphone en hauteur », le jeu attend", pay);
      await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(400);
      // fluidité : le pilote « humain parfait » marche en vrai pendant 30 s, puis 30 s avec le processeur ralenti ×4 (un téléphone moyen)
      await p.addScriptTag({ url: "http://localhost:" + PORT + "/outils-tests/anneau-pilotes.js" });   // les pilotes : injectés par le test seulement
      await p.evaluate(() => { __AN().E.vies = 99; window.__AN_PILOTE("parfait", 3); window.__IPS = []; let d = 0; const f = t => { if (d) __IPS.push(t - d); d = t; if (__AN()) requestAnimationFrame(f); }; requestAnimationFrame(f); });
      const mesurer = t0 => p.evaluate(t0 => { const v = __IPS.slice(), d = (performance.now() - t0) / 1000, lents = v.filter(x => x > 50).length;
        return { images: v.length, secondes: +d.toFixed(1), ips: +(v.length / d).toFixed(1), lents, pire: Math.round(Math.max(...v)), definition: __AN().qual, coutMs: +__AN().cout.toFixed(2), m: Math.floor(__AN().E.x), seg: __AN().E.seg }; }, t0);
      const depart = () => p.evaluate(() => (__IPS.length = 0, performance.now()));
      let t0 = await depart(); await p.waitForTimeout(30000); const m1 = await mesurer(t0);
      ok(m1.ips >= 50 && m1.lents <= m1.images * .03 && m1.m > 300, "fluidité (processeur normal, 30 s de marche) : " + m1.ips + " images/s, " + m1.coutMs + " ms de calcul par image, " + m1.m + " m parcourus", m1);
      const cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 }); t0 = await depart(); await p.waitForTimeout(30000); const m2 = await mesurer(t0);
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
      ok(m2.secondes >= 29 && m2.ips >= 45 && m2.lents <= m2.images * .08, "fluidité (processeur ralenti ×4, téléphone moyen, 30 s) : " + m2.ips + " images/s, " + m2.lents + " images de plus de 50 ms (pire " + m2.pire + " ms), définition ×" + m2.definition, m2);
      // captures finales : la plaine sous le faisceau, avec la silhouette et le drapeau d'un ami ; le marais avec l'Anneau (spectres)
      await p.evaluate(() => { window.__AN_PILOTE(null); const J = __AN(); J.qual = 1; J.taille(); __AN_ALLER(0); J.E.n = 150; J.E.n0 = 0; J.E.x = 22; J.E.inv = 9999; J.E.vies = 2; J.E.ombre = .35; });   // (capture) au début de la plaine, avec les silhouettes des amis
      await p.waitForFunction(() => __AN().vu && __AN().vu.faisceaux >= 1, null, { timeout: 15000 }).catch(() => null);
      await p.evaluate(() => { document.querySelector(".an-msg").classList.remove("on"); });
      ok(await p.evaluate(() => __AN().vu.fantomes >= 1 && __AN().vu.faisceaux >= 1), "la plaine : le faisceau de l'Œil et les silhouettes pâles des amis à l'écran");
      await p.screenshot({ path: FINAL + "/2-plaine-faisceau-et-fantomes-390.png" });
      await p.evaluate(() => { __AN_ALLER(9); const J = __AN(), S = __AN_MOTEUR.M.segment(9); J.E.x = S.P[1].x - 12; J.E.inv = 9999; J.doigt = true; J.E.ombre = .55; });
      await p.waitForTimeout(450); await p.evaluate(() => { document.querySelector(".an-msg").classList.remove("on"); });
      await p.screenshot({ path: FINAL + "/3-marais-des-spectres-avec-l-anneau-390.png" });
      await p.evaluate(() => { const J = __AN(); J.doigt = false; J.E.fini = true; }); await p.waitForTimeout(1500);
      const t = await p.evaluate(() => (document.querySelector(".an-msg.fin") || {}).textContent || "");
      ok(recus.parties.length === 0 && recus.anEtat === 0 && recus.debuts === 0 && /Aperçu/.test(t), "aperçu : rien n'est envoyé (ni départ, ni marche, ni demande de fantômes)", { parties: recus.parties.length, etat: recus.anEtat, debuts: recus.debuts });
      await p.evaluate(() => fermerAnneau()); ok(recus.parties.length === 0, "aperçu : fermer n'envoie rien non plus"); }
    ok(!err.length, "aperçu : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  await b.close(); console.log("\nCaptures : " + OUT + (FINAL !== OUT ? " et " + FINAL : "")); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
