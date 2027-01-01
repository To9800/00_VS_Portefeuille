/* Test (02/12/2026) · 🦩 le croquet de la Reine, mini-jeu de MARS 2027 (js/14-croquet.js, peintre « croquet » de js/9-minijeux.js, chargerJeuCroquet de js/10-avent.js).
   Fausses données uniquement (serveur Google intercepté, textes INVENTÉS : jamais les vraies règles, qui vivent dans le dépôt privé).
   1. 28/02/2027, un joueur : rien du croquet (ni fichier chargé, ni carte) ;
   2. 5/03/2027, Kévin : la carte « croquet » (bouton, jauge à paliers, tableau), la pastille ; 390 px clair et sombre ;
   3. un toucher ouvre le jeu : règles de base + règle du serveur, fantômes des amis (jamais le mien) dessinés en pointillés sur le trou ;
   4. la fronde au doigt (vraie glissade) : visée, flamant, barre de force, puis passage d'arceau ; ×2 d'un coup ; vie perdue (coup raté, roses) ;
      le Chat rend une vie ; montée de la difficulté (arceau qui danse, soldats, arceau qui saute pendant la visée, hérisson qui se déroule,
      brouillard, arceaux plus étroits sans fin, Chat de plus en plus rare) ;
   5. une vraie partie finie : elle part au serveur (points, coups rejoués = points, fantôme au bon format), la carte est redemandée ;
      une partie arrêtée en cours (✕) part aussi ; le bouton retour ferme le jeu ;
   6. aperçu admin (décembre 2026) : fantômes inventés, RIEN n'est envoyé ; paysage : « Tourne ton téléphone » ; fluidité 30 s (normal puis processeur ×4) ;
   7. si le dépôt privé est à côté (APP_SCRIPTS) : les règles du serveur (arceaux par trou, trous du Chat) sont celles de l'appli.
   0 erreur JS partout. Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/tcroquet.js  (PORT=…, CAPTURES=…, FINAL=dossier des 3 captures) */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const { donnees } = require("./tmj-commun.js"), verifierChoixFantomes = require("./fantomes-choix.js");
const PORT = process.env.PORT || 8771, OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "croquet"); fs.mkdirSync(OUT, { recursive: true });
const FINAL = process.env.FINAL || OUT; fs.mkdirSync(FINAL, { recursive: true });
const CONTENU = { ico: "🦩", titre: "EXEMPLE croquet", but: "Ton but : EXEMPLE", accroche: "Accroche EXEMPLE.", regle: ["Règle EXEMPLE une.", "Règle EXEMPLE deux."], recompense: "EXEMPLE" };
const REC = { trophee: { ico: "😸", nom: "EXEMPLE" }, titre: "EXEMPLE", objet: ["plaque", "cheshire"] };
const etatCq = (fait, moi, palier) => ({ fait, jour: 5, scene: { a: 3, b: 0, palier: palier || 0, croquet: 1 }, ligne: ["EXEMPLE ligne une.", "EXEMPLE ligne deux."], compteurs: [{ ico: "⭐", lib: "EXEMPLE", val: moi === null ? "—" : moi }],
  commun: { ico: "🦩", lib: "EXEMPLE commun", val: 130, objectif: 400, reussi: false, paliers: [100, 225, 400], palLib: ["ex1", "ex2", "ex3"] },
  tableau: [{ nom: "Clément", val: 70, txt: "70 EXEMPLE" }, { nom: "Devlin", val: 60, txt: "60 EXEMPLE" }].concat(moi === null ? [] : [{ nom: "Kévin", val: moi, txt: moi + " EXEMPLE" }]) });
const mjEtat = (mois, fait, moi, palier) => ({ ok: true, ouvert: true, aujourdhui: mois * 100 + 5, calendrier: [{ mois: 202702, ouvert: true, id: "x", univers: "djeddah", ico: "🦉", titre: "EXEMPLE" }, { mois: 202703, ouvert: mois >= 202703, empreinte: "ab".repeat(32) }],
  courant: mois === 202703 ? { mois: 202703, id: "croquet", univers: "melbourne", type: "croquet", contenu: CONTENU, recompense: REC, etat: etatCq(fait, moi, palier) }
    : { mois: 202702, id: "x", univers: "djeddah", type: "choix", contenu: Object.assign({}, CONTENU, { ico: "🦉", titre: "EXEMPLE février" }), recompense: REC, etat: { fait: true, jour: 28, scene: {}, ligne: [], tableau: [] } }, finis: [] });
const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const pt = (x, y) => { const X = Math.round(x / 360 * 511), Y = Math.round(y / 600 * 511); return B64[X >> 3] + B64[((X & 7) << 3) | (Y >> 6)] + B64[Y & 63]; };
const FANT_C = [pt(180, 520) + pt(150, 300) + pt(120, 120), pt(180, 530) + pt(200, 200)].join("."), FANT_K = pt(100, 500) + pt(100, 100);
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 300))); };
const decoupe = c => { const o = []; for (let i = 0; i < c.length; i += 3) o.push([B64.indexOf(c[i]), B64.indexOf(c[i + 1]), B64.indexOf(c[i + 2])]); return o; };
async function ouvrir(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true, isMobile: !!o.mobile, colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  const recus = { parties: [], cqEtat: 0, fant: 0, mj: 0, js: 0, debuts: 0 };
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  p.on("request", r => { if (/14-croquet\.js/.test(r.url())) recus.js++; });
  await p.clock.setFixedTime(new Date(o.quand));
  let fait = false, moi = null;
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"), rep = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    if (c.action === "mj") { recus.mj++;
      if (c.op === "apercu") return rep({ ok: true, mois: 202703, id: "croquet", univers: "melbourne", type: "croquet", contenu: CONTENU, recompense: REC, apercu: true, jour: c.jour || 1, fin: 31, etat: Object.assign(etatCq(false, null, 2), { tableau: [{ nom: "Pilote A", val: 88, txt: "88 EXEMPLE" }] }) });
      return rep(o.mois ? mjEtat(o.mois, fait, moi, o.palier) : { ok: true, ouvert: false }); }
    if (c.action === "croquet") { if (c.op === "debut") { recus.debuts++; return o.departKo ? rep({ ok: false, erreur: "reseau", message: "EXEMPLE" }) : rep({ ok: true, debut: true, id: "depart" + recus.debuts }); }
      if (c.op === "partie") { recus.parties.push(c); fait = true; moi = c.points; return rep({ ok: true, record: true, message: "EXEMPLE enregistré", mois: 202703, ouvert: true, total: 130 + c.points, palier: 1, paliers: [100, 225, 400], meilleurs: [] }); }
      recus.cqEtat++; if (c.fantomes) recus.fant++;
      return rep({ ok: true, ouvert: true, mois: 202703, meilleurs: [{ nom: "Clément", n: 70 }], total: 130, palier: 1, paliers: [100, 225, 400],
        fantomes: c.fantomes ? [{ nom: "Clément", n: 70, f: FANT_C }, { nom: "Kévin", n: 50, f: FANT_K }] : undefined, monFantome: c.fantomes ? { n: 50, f: FANT_K } : undefined }); }
    if (c.action === "tresors") return rep({ ok: true, tresors: [], trouves: [], total: 0 });
    if (c.action === "hibou") return rep({ ok: true, ouvert: false });
    if (c.action === "ver") return rep({ ok: true, mois: 202701, pvMax: 600, pv: 600, battu: false, coups: [] });
    rep(c.action === "tickets" || c.action === "avent" || c.action === "bug" || c.action === "mouchard" ? { ok: true } : donnees(o.session, o.jusqua)); });
  await p.addInitScript(([admin]) => { ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.q3dAffichette", "versus.ecurieTeaser", "versus.saison1", "versus.portraitOu"].forEach(k => localStorage.setItem(k, "1"));
    for (let m = 202701; m <= 202712; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); localStorage.setItem("versus.mjFin." + m, "1"); }
    localStorage.setItem("versus.gpVu.2027", "202712"); localStorage.setItem("versus.baVu.2027", "202712"); localStorage.setItem("versus.exclVus", "[]");
    localStorage.setItem("versus.cle", "x"); window.CQ_SON_OFF = true; window.HIB_SON_OFF = true; window.VER_SON_OFF = true; if (admin) sessionStorage.setItem("versus.adminOn", "1"); }, [!!o.admin]);
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(2500);
  await p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles, .ba, .mj-rev, .nvs, .ere-voile, .av-ov").forEach(x => x.remove()));
  return { ctx, p, err, recus };
}
const allerCourse = p => p.evaluate(async () => { document.querySelectorAll(".revel, .regles, .tuto, .bulle-portrait, .ba, .av-ov").forEach(x => x.remove()); ETAT.podium = "gp"; GP_ETAPE = null; garder(); allerA("trophees"); rendreTrophees(); await new Promise(r => setTimeout(r, 1800)); document.querySelectorAll(".revel, .regles, .tuto, .ba, .mj-rev").forEach(x => x.remove()); });
const attendreArret = p => p.waitForFunction(() => { const S = __CQ().S; return S && !S.roule; }, null, { timeout: 15000 });
const attendreTrou = (p, n) => p.waitForFunction(n => { const S = __CQ().S; return S && S.trou === n && S.trans <= 0 && !S.roule; }, n, { timeout: 15000 });
/** vise le centre d'un point du terrain (coordonnées du jeu) avec une force qui y va et un peu plus */
const tirerVers = (p, x, y, plus) => p.evaluate(([x, y, plus]) => { const S = __CQ().S, d = Math.hypot(x - S.b.x, y - S.b.y); return __CQ_TIRER(Math.atan2(y - S.b.y, x - S.b.x), Math.min(1, (d + plus) * 1.1 / 820)); }, [x, y, plus]);

(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const joueur = { role: "perso", nom: "Kévin" };
  // 1. avant l'ouverture : rien du croquet
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-02-28T23:30:00", session: joueur, jusqua: 202701, mois: 202702 });
    await allerCourse(p);
    ok(recus.js === 0 && !(await p.$("[data-mj-croquet]")) && await p.evaluate(() => typeof window.ouvrirCroquet !== "function" && !document.body.textContent.includes("Entrer dans le jardin")), "28/02/2027 à 23 h 30, joueur : le fichier du croquet n'est pas chargé, aucune carte ni bouton", recus);
    ok(recus.cqEtat === 0 && recus.parties.length === 0, "28/02 : rien n'est demandé ni envoyé au sujet du croquet");
    ok(!err.length, "28/02 : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 2. mars : la carte, clair puis sombre
  for (const sombre of [false, true]) {
    const { ctx, p, err } = await ouvrir(b, { quand: "2027-03-05T10:00:00", session: joueur, jusqua: 202702, mois: 202703, sombre, palier: sombre ? 2 : 0 });
    await allerCourse(p);
    const carte = await p.evaluate(() => { const c = document.querySelector(".mj-carte.mj-t-croquet:not(.mj-ap)"); if (!c) return null; c.scrollIntoView({ block: "center" });
      return { bouton: !!c.querySelector("[data-mj-croquet]"), jauge: !!c.querySelector(".mj-commun .jauge"), marques: c.querySelectorAll(".mj-pal").length, pals: (c.querySelector(".mj-pals") || {}).textContent, tab: !!c.querySelector(".mj-tab"),
        decor: !!c.querySelector(".mj-scene svg, .mj-scene.mj-photo img")   /* v22.18 : la vraie image du jeu remplace le décor dessiné */, deborde: document.documentElement.scrollWidth > innerWidth + 1, large: c.getBoundingClientRect().right <= innerWidth + 1 }; });
    ok(carte && carte.bouton && carte.jauge && carte.marques === 2 && /100 ex1/.test(carte.pals) && /400 ex3/.test(carte.pals) && carte.tab && carte.decor, "5/03, " + (sombre ? "sombre" : "clair") + " : la carte du croquet (décor du jardin, bouton, jauge avec 2 marques de paliers + la liste nommée, tableau)", carte);
    ok(carte && !carte.deborde && carte.large, "390 px " + (sombre ? "sombre" : "clair") + " : rien ne déborde", carte);
    if (!sombre) ok(await p.evaluate(() => !!document.querySelector(".onglet[data-vue='trophees'] .mj-pas")), "pas encore joué : la pastille du mini-jeu est là");
    await p.waitForTimeout(400); await p.screenshot({ path: OUT + "/0-carte-" + (sombre ? "sombre" : "clair") + ".png" });
    if (!sombre) await p.screenshot({ path: FINAL + "/1-carte-du-mois-390.png" });
    ok(!err.length, "carte " + (sombre ? "sombre" : "clair") + " : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 3-5. le jeu (joueur, mars)
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-03-05T10:00:00", session: joueur, jusqua: 202702, mois: 202703 });
    await allerCourse(p);
    await p.evaluate(() => document.querySelector(".mj-carte.mj-t-croquet [data-mj-croquet]").click());
    await p.waitForSelector(".cq-intro.on", { timeout: 8000 }).catch(() => null);
    const intro = await p.evaluate(() => { const e = document.querySelector(".cq-intro.on"); return e && e.textContent; });
    ok(intro && /tire vers l'arrière/.test(intro) && /arceaux/.test(intro) && /3 vies/.test(intro) && /Fais rouler ton hérisson sur le Chat : il te rend une vie/.test(intro) && /4 points/.test(intro) && /revient d'où il est parti/.test(intro) && /soldats font rebondir/.test(intro), "l'intro montre toujours le geste et les points (×2 = 4, ×3 = 9, vies, Chat)", intro && intro.slice(0, 200));
    ok(intro && /Règle EXEMPLE une/.test(intro) && /Jouer/.test(intro), "un toucher : le jeu s'ouvre, l'intro montre aussi la règle envoyée par le serveur", intro && intro.slice(0, 120));
    ok(recus.js === 1 && recus.fant >= 1, "le fichier du croquet se charge au toucher (une fois) et les fantômes sont demandés au serveur", recus);
    await verifierChoixFantomes(p, ok, { jeu: "croquet", intro: ".cq-intro.on", hook: "__CQ_TRACE", premier: "Clément" });
    await p.click(".cq-go"); await p.waitForTimeout(700);
    ok(recus.debuts === 1, "« Jouer » : le départ est noté par le serveur (une demande)", recus.debuts);
    const amis = await p.evaluate(() => __CQ().amis.map(a => (a.moi ? "moi:" : "") + a.nom));
    ok(amis.join() === "moi:toi,Clément", "les fantômes (« Les 2 ») : mon record (envoyé à part) et Clément, le 1er ; jamais mon fantôme parmi les autres (Kévin), même si le serveur l'envoyait", amis);
    ok(await p.evaluate(() => !!__CQ().couches.fant && __CQ().fantK === "f1|2"), "trou 1 : mon meilleur coup et celui de Clément sont tracés en pointillés");
    ok(await p.evaluate(() => /Trou 1/.test(document.querySelector(".cq-msg").textContent) && /mes oreilles et mes moustaches/.test(document.querySelector(".cq-msg").textContent) && !!document.querySelector(".cq-msg.lapin img")), "le Lapin blanc annonce le trou (bulle avec son portrait, sa vraie réplique du livre)");
    // la fronde avec la souris (comme le doigt) : on pose, on tire vers le bas, on lâche
    const cv = await (await p.$(".cq-cv")).boundingBox(), J0 = await p.evaluate(() => ({ ox: __CQ().ox, oy: __CQ().oy, s: __CQ().s }));
    const bx = cv.x + J0.ox + 180 * J0.s, by = cv.y + J0.oy + 470 * J0.s;
    await p.mouse.move(bx, by); await p.mouse.down(); await p.mouse.move(bx, by + 40, { steps: 4 }); await p.mouse.move(bx, by + 72, { steps: 4 }); await p.waitForTimeout(250);
    const vise = await p.evaluate(() => ({ vise: !!__CQ().S.vise, doigt: !!__CQ().doigt }));
    await p.screenshot({ path: OUT + "/1-fronde.png" }); await p.screenshot({ path: FINAL + "/2-la-fronde-et-les-fantomes-390.png" });
    ok(vise.vise && vise.doigt, "la fronde : le doigt posé puis tiré vers l'arrière, la flèche, le flamant et la barre de force s'affichent", vise);
    await p.mouse.up(); await p.waitForTimeout(100);
    ok(await p.evaluate(() => __CQ().S.roule), "on lâche : le hérisson part (vers le haut, à l'opposé du doigt)");
    await attendreArret(p);
    let st = await p.evaluate(() => { const S = __CQ().S; return { pts: S.pts, vies: S.vies, trou: S.trou, ok: S.A.every(a => a.ok), j: S.journal.filter(j => j[0] === "coup").pop() }; });
    ok(st.j && st.j[2] === 1 && st.pts === 2 && st.vies === 3 && st.ok, "passage d'arceau : 1 arceau = 1 point + 1 « coup de maître » (aucune haie touchée)", st);
    await attendreTrou(p, 2);
    // ×2 : les deux arceaux du trou 2 d'un seul coup
    await tirerVers(p, 180, 200, 40); await attendreArret(p);
    st = await p.evaluate(() => { const S = __CQ().S; return { pts: S.pts, j: S.journal.filter(j => j[0] === "coup").pop(), msg: document.querySelector(".cq-msg").textContent, reine: document.querySelector(".cq-reine").textContent }; });
    ok(st.j[2] === 2 && st.j[3] === 5 && st.pts === 7 && /×2/.test(st.msg) && /Coup de maître/.test(st.msg), "×n : 2 arceaux d'un coup = 2 × 2 = 4, +1 coup de maître (message « ×2 »)", st);
    await attendreTrou(p, 3);
    // trou 3 : l'arceau danse ; un coup raté coûte une vie, la Reine crie
    const danse = await p.evaluate(async () => { const a = __CQ().S.A.find(x => x.bouge), x0 = a.x; await new Promise(r => setTimeout(r, 500)); return { bouge: a.bouge, x0, x1: a.x }; });
    ok(danse.bouge > 0 && Math.abs(danse.x1 - danse.x0) > 1, "trou 3 : un arceau danse de gauche à droite", danse);
    await p.evaluate(() => __CQ_TIRER(0, .12)); await attendreArret(p);
    st = await p.evaluate(() => ({ vies: __CQ().S.vies, hud: document.querySelector(".cq-v").textContent, reine: document.querySelector(".cq-reine.on") ? document.querySelector(".cq-reine").textContent : "" }));
    ok(st.vies === 2 && /🤍/.test(st.hud) && /👑/.test(st.reine) && !/ [!?»]/.test(st.reine), "un coup qui ne passe aucun arceau : une vie en moins, et la Reine crie dans sa bulle", st);
    // le Chat (trou 3) : il rend la vie perdue
    const chat = await p.evaluate(() => { const S = __CQ().S, c = S.H.chat; S.b.x = c.x; S.b.y = c.y + 70; return c; });   // le hérisson posé juste sous le sourire (test)
    await tirerVers(p, chat.x, chat.y, 15); await attendreArret(p);
    st = await p.evaluate(() => { const S = __CQ().S, j = S.journal.filter(j => j[0] === "coup").pop(); return { vies: S.vies, chat: j[5], n: j[2], pris: S.chatPris }; });
    ok(st.pris && st.chat === 1 && st.vies === (st.n > 0 ? 3 : 2), "le sourire du Chat : il rend une vie (coup " + (st.n > 0 ? "réussi : 3 vies" : "raté : la vie rendue compense") + ")", st);
    await p.screenshot({ path: OUT + "/2-chat.png" });
    // les roses (trou 1, revenu en test) : une vie en moins, le hérisson revient d'où il est parti
    await p.evaluate(() => { __CQ_ALLER(1); __CQ().S.vies = 3; }); await attendreTrou(p, 1);
    const avantR = await p.evaluate(() => ({ v: __CQ().S.vies, x: __CQ().S.b.x, y: __CQ().S.b.y }));
    await tirerVers(p, 70, 430, 10); await attendreArret(p);
    st = await p.evaluate(() => { const S = __CQ().S, j = S.journal.filter(j => j[0] === "coup").pop(); return { v: S.vies, rose: j[4], x: S.b.x, y: S.b.y }; });
    const msgR = await p.evaluate(() => document.querySelector(".cq-msg").textContent);
    ok(/revient d'où il est parti, et ce coup ne compte pas/.test(msgR), "roses : le message dit que le hérisson revient et que le coup ne compte pas", msgR);
    ok(st.rose === 1 && st.v === avantR.v - 1 && Math.abs(st.x - avantR.x) < 1 && Math.abs(st.y - avantR.y) < 1, "un hérisson dans les roses : une vie en moins, il revient d'où il est parti", { avant: avantR, apres: st });
    // la difficulté qui monte
    const dif = await p.evaluate(() => { const T = __CQ_TROU; return { sold5: T(5).soldats.length, saute6: T(6).A.some(a => a.saute), der8: T(8).deroule, der9: T(9).deroule, brume11: T(11).brume, brume12: T(12).brume, brume40: T(40).brume,
      l9: Math.min(...T(9).A.map(a => a.l)), roses11: T(11).roses.length, roses41: T(41).roses.length, l25: Math.min(...T(25).A.map(a => a.l)), l45: Math.min(...T(45).A.map(a => a.l)), l80: Math.min(...T(80).A.map(a => a.l)),
      sold30: T(30).soldats.length, roses10: T(10).roses.length, roses40: T(40).roses.length, bouge10: T(10).A.filter(a => a.bouge).length, bouge35: T(35).A.filter(a => a.bouge).length, chats: __CQ_CHATS }; });
    const ecarts = dif.chats.slice(1).map((c, i) => c - dif.chats[i]);
    ok(dif.sold5 >= 1 && dif.saute6 && !dif.der8 && dif.der9 && !dif.brume11 && dif.brume12 > dif.brume40, "les nouveautés arrivent au bon trou : soldats au 5, arceau sauteur au 6, hérisson qui se déroule au 9, brouillard au 12 (de plus en plus serré)", dif);
    ok(dif.l9 > dif.l25 && dif.l25 > dif.l45 && dif.l80 >= 40 && dif.sold30 > dif.sold5 && dif.roses41 > dif.roses11 && dif.bouge35 > dif.bouge10, "sans fin et toujours plus dur : arceaux plus étroits (" + dif.l9 + " → " + dif.l25 + " → " + dif.l45 + ", jamais moins de 40), plus de soldats, de roses et d'arceaux mobiles", dif);
    ok(ecarts.every((e, i) => i === 0 || e >= ecarts[i - 1]) && dif.chats[dif.chats.length - 1] < 40, "le Chat de plus en plus rare (trous " + dif.chats.join(", ") + ", plus du tout après)", dif.chats);
    // l'arceau qui saute pendant la visée (trou 6) : on garde le doigt posé
    await p.evaluate(() => { __CQ_ALLER(6); __CQ().S.vies = 3; }); await attendreTrou(p, 6);
    const x6 = await p.evaluate(() => __CQ().S.A.find(a => a.saute).x);   // la position DESSINÉE et jouée (pas seulement x0)
    await p.mouse.move(bx, by); await p.mouse.down(); await p.mouse.move(bx, by + 30, { steps: 3 }); await p.waitForTimeout(1100);
    const s6 = await p.evaluate(() => ({ x: __CQ().S.A.find(a => a.saute).x, x0: __CQ().S.A.find(a => a.saute).x0, reine: document.querySelector(".cq-reine").textContent }));
    await p.mouse.move(bx, by + 4); await p.mouse.up();
    ok(Math.abs(s6.x - x6) > 50 && Math.abs(s6.x - s6.x0) < 1 && /arceau a bougé/.test(s6.reine), "trou 6 : pendant qu'on vise, un arceau saute ailleurs (« Qu'on lui coupe la tête ! L'arceau a bougé ! »)", { avant: x6, apres: s6 });
    ok(await p.evaluate(() => !__CQ().S.roule && !__CQ().S.vise), "un doigt lâché presque sans tirer n'envoie rien (on peut reviser)");
    await p.evaluate(() => __CQ_ALLER(9)); await attendreTrou(p, 9);
    await p.evaluate(() => __CQ_TIRER(-Math.PI / 2, .97)); await attendreArret(p);
    ok(await p.evaluate(() => __CQ().S.journal.some(j => j[0] === "deroule" && j[1] === 9)), "trou 9 : frappé trop fort, le hérisson se déroule (il part de travers)");
    await p.evaluate(() => { __CQ_ALLER(14); }); await attendreTrou(p, 14); await p.waitForTimeout(400);
    await p.evaluate(() => { const S = __CQ().S; S.vise = { t: 0 }; __CQ().doigt = { x0: 200, y0: 400, x: 230, y: 470 }; });
    await p.waitForTimeout(200); await p.screenshot({ path: OUT + "/3-brouillard.png" });
    await p.evaluate(() => { __CQ().doigt = null; __CQ().S.vise = null; });
    // 5. une vraie partie, jouée de bout en bout : elle part au serveur
    await p.evaluate(() => { const J = __CQ(); J.etat = "jeu"; }); await p.evaluate(() => { document.querySelector(".cq-msg").className = "cq-msg"; });
    await p.evaluate(() => { const J = __CQ(); J.S.fini = true; }); await p.waitForTimeout(300);   // la partie « en test » (trous sautés) se termine : elle n'est pas comptée ci-dessous
    const nParties0 = recus.parties.length;
    await p.waitForSelector(".cq-rejouer", { timeout: 5000 }); await p.click(".cq-rejouer"); await p.waitForTimeout(300);
    await attendreTrou(p, 1); await tirerVers(p, 180, 250, 30); await attendreArret(p); await attendreTrou(p, 2);
    await tirerVers(p, 180, 200, 40); await attendreArret(p); await attendreTrou(p, 3);
    for (let i = 0; i < 3; i++) { await p.evaluate(() => __CQ_TIRER(0, .1)); await p.waitForFunction(() => !__CQ().S.roule || __CQ().etat === "fin", null, { timeout: 15000 }); }
    await p.waitForFunction(() => __CQ().etat === "fin", null, { timeout: 8000 });
    for (let i = 0; i < 40 && recus.parties.length < nParties0 + 1; i++) await p.waitForTimeout(250);
    const c = recus.parties[recus.parties.length - 1] || {}, rejoue = await p.evaluate(c => __CQ_TRACE.rejouer(c), decoupe(c.coups || ""));
    const fd = await p.evaluate(f => (__CQ_TRACE.decoder(f) || []).map(s => s ? s.length / 2 : 0), c.fantome || "");
    ok(recus.parties.length === nParties0 + 1 && c.points === 7 && c.mois === 202703 && /^[A-Za-z0-9_-]+$/.test(c.coups) && c.coups.length === 15 && rejoue === 7,
      "la partie part au serveur une fois : 7 points, mois de départ, 5 coups (15 caractères) que le serveur rejoue pour retrouver exactement 7", { n: recus.parties.length - nParties0, points: c.points, coups: c.coups, rejoue });
    ok(/^depart\d+$/.test(c.depart || "") && c.depart === "depart" + recus.debuts, "la partie rend l'identifiant de SON départ (« " + c.depart + " ») : relancer vite n'écrase plus la partie qui part", c.depart);
    ok(fd.length === 2 && fd.every(n => n >= 2 && n <= 16) && /^[A-Za-z0-9_.-]+$/.test(c.fantome), "le fantôme envoyé : le meilleur coup des trous 1 et 2 (2 à 16 positions chacun)", fd);
    for (let i = 0; i < 40 && recus.mj < 3; i++) await p.waitForTimeout(250);
    ok(recus.mj >= 2, "après la partie, la carte du mini-jeu est redemandée", recus.mj);
    const fin = await p.evaluate(() => (document.querySelector(".cq-msg.fin") || {}).textContent || "");
    ok(/EXEMPLE enregistré/.test(fin) && /\/ 400 points/.test(fin) && /⭐ 7/.test(fin) && /trou 3/.test(fin), "l'écran de fin : le score, le trou atteint, la partie enregistrée et où en est le groupe", fin.slice(0, 200));
    await p.screenshot({ path: OUT + "/4-fin.png" });
    // une partie arrêtée en cours (✕) compte telle quelle
    await p.click(".cq-rejouer"); await attendreTrou(p, 1); await tirerVers(p, 180, 250, 30); await attendreArret(p);
    await p.evaluate(() => localStorage.removeItem("versus.croquetMeilleur." + (new Date().getFullYear() * 100 + new Date().getMonth() + 1)));
    const n1 = recus.parties.length; await p.click(".cq-x"); for (let i = 0; i < 20 && recus.parties.length === n1; i++) await p.waitForTimeout(150);
    const arret = await p.evaluate(() => ({ rec: localStorage.getItem("versus.croquetMeilleur." + (new Date().getFullYear() * 100 + new Date().getMonth() + 1)), toast: document.body.textContent.includes("Partie arrêtée : tes 2 points comptent") }));
    ok(recus.parties.length === n1 + 1 && recus.parties[n1].points === 2 && !(await p.$(".cq-ov")) && arret.rec === "2" && arret.toast, "fermer en pleine partie (✕) : le jeu se ferme, « 🏁 Partie arrêtée : tes 2 points comptent », record gardé sur l'appareil et partie envoyée", { partie: recus.parties[n1], arret });
    // le bouton retour du téléphone
    await p.evaluate(() => document.querySelector(".mj-carte.mj-t-croquet [data-mj-croquet]").click()); await p.waitForSelector(".cq-intro.on", { timeout: 8000 });
    const retour = await p.evaluate(() => { const f = typeof fermerFenetreOuverte === "function" && fermerFenetreOuverte(); return { f, reste: !!document.querySelector(".cq-ov") }; });
    ok(retour.f && !retour.reste, "le bouton retour du téléphone ferme le jeu (fermerFenetreOuverte)", retour); await p.waitForTimeout(400);
    ok(!err.length, "le jeu : 0 erreur JS", err.slice(0, 4)); await ctx.close(); }
  // 5 bis. le départ n'a pas pu être noté : la partie se joue, un message prévient, rien n'est envoyé à la fin
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-03-05T10:00:00", session: joueur, jusqua: 202702, mois: 202703, departKo: true });
    await allerCourse(p); await p.evaluate(() => document.querySelector(".mj-carte.mj-t-croquet [data-mj-croquet]").click()); await p.waitForSelector(".cq-intro.on", { timeout: 8000 });
    await p.click(".cq-go"); await p.waitForTimeout(900);
    const m = await p.evaluate(() => document.querySelector(".cq-msg").textContent);
    await attendreTrou(p, 1); for (let i = 0; i < 3; i++) { await p.evaluate(() => __CQ_TIRER(0, .1)); await p.waitForFunction(() => !__CQ().S.roule || __CQ().etat === "fin", null, { timeout: 15000 }); }
    await p.waitForFunction(() => __CQ().etat === "fin", null, { timeout: 8000 }); await p.waitForTimeout(800);
    const fin = await p.evaluate(() => (document.querySelector(".cq-msg.fin .cq-env") || {}).textContent || "");
    ok(/ne comptera pas/.test(m) && /ne compte pas/.test(fin) && recus.parties.length === 0, "départ non noté (pas de réseau) : on joue quand même, un message dit que la partie ne comptera pas, et rien n'est envoyé", { m, fin, parties: recus.parties.length });
    ok(!err.length, "départ non noté : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  { const ctx = await b.newContext(), pg = await ctx.newPage(); await pg.addInitScript(() => { Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false }); });
    await pg.goto("http://localhost:" + PORT + "/index.html"); await pg.addScriptTag({ url: "http://localhost:" + PORT + "/js/14-croquet.js" });
    const acces = await pg.evaluate(() => ["__CQ", "__CQ_PILOTE", "__CQ_TIRER", "__CQ_MOTEUR", "__CQ_ALLER", "__CQ_SIM", "__CQ_TRACE"].filter(k => k in window).concat(typeof window.ouvrirCroquet === "function" ? [] : ["ouvrirCroquet absent"]));
    ok(!acces.length, "chez un joueur (navigateur normal) : aucun accès de test (pas de pilote automatique ni de tir commandé depuis la console)", acces); await ctx.close(); }
  // la porte de test : __CQ_TEST posé depuis la console, navigateur normal, adresse publique (pas localhost) → aucun accès ; sur localhost (contrôle) → accès
  for (const [hote, attendu] of [["http://versus-jeu.example", false], ["http://localhost:" + PORT, true]]) {
    const ctx = await b.newContext(), pg = await ctx.newPage();
    await ctx.route("http://versus-jeu.example/**", r => { const f = new URL(r.request().url()).pathname.replace(/^\//, "") || "vide.html"; if (f === "vide.html") return r.fulfill({ contentType: "text/html", body: "<!doctype html><title>x</title>" });
      return r.fulfill({ contentType: "application/javascript", body: fs.readFileSync(path.join(__dirname, "..", f), "utf8") }); });
    await pg.addInitScript(() => { Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false }); window.__CQ_TEST = true; });
    await pg.goto(hote + "/vide.html"); await pg.addScriptTag({ url: hote + "/js/14-croquet.js" });
    const acces = await pg.evaluate(() => ["__CQ", "__CQ_PILOTE", "__CQ_TIRER", "__CQ_MOTEUR", "__CQ_ALLER", "__CQ_SIM", "__CQ_TRACE"].filter(k => k in window));
    ok(attendu ? acces.length > 0 : !acces.length, attendu ? "contrôle : sur localhost, __CQ_TEST ouvre bien les accès de test (pour les tests)" : "__CQ_TEST posé depuis la console, navigateur normal, adresse publique : aucun accès de test (pas de pilote automatique)", { hote, acces }); await ctx.close(); }
  // 6. aperçu admin (décembre 2026) : rien n'est envoyé ; paysage ; fluidité
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2026-12-10T10:00:00", mobile: true, session: { role: "admin" }, jusqua: 202611, admin: true });
    await p.evaluate(async () => { apercuMJ(202703); await new Promise(r => setTimeout(r, 1500)); });
    const btn = await p.$(".mj-apercu [data-mj-croquet]"); ok(!!btn, "aperçu admin de mars : la carte du croquet avec son bouton");
    if (btn) { await btn.click(); await p.waitForSelector(".cq-intro.on", { timeout: 8000 }).catch(() => null); await p.click(".cq-go"); await p.waitForTimeout(500);
      const am = await p.evaluate(() => __CQ().amis.map(a => (a.or ? "1er:" : "") + a.nom)); ok(am.length === 1 && /^1er:Pilote [ABC]$/.test(am[0]), "aperçu : le fantôme est le 1er des pilotes inventés (joués par les pilotes automatiques) ; pas encore de record à moi", am);
      ok(await p.evaluate(() => __CQ().palier === 2 && /data:image/.test(document.querySelector(".cq-rq").src)), "palier 2 (aperçu) : la couronne est tombée de la tête de la Reine, dans le décor de tous");
      // paysage sur un téléphone : on demande de tourner, le jeu attend
      await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(600);
      const pay = await p.evaluate(async () => { const t0 = __CQ().S.t; await new Promise(r => setTimeout(r, 800)); return { vis: getComputedStyle(document.querySelector(".cq-tourne")).display !== "none", txt: document.querySelector(".cq-tourne").textContent, arret: __CQ().S.t - t0 < .05 }; });
      ok(pay.vis && /Tourne ton téléphone en hauteur/.test(pay.txt) && pay.arret, "en paysage sur un téléphone : « 📱 Tourne ton téléphone en hauteur », le jeu attend", pay);
      await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(400);
      // fluidité : le pilote automatique joue en vrai pendant 30 s, puis 30 s avec le processeur ralenti ×4 (un téléphone moyen)
      await p.evaluate(() => { __CQ().S.vies = 99; window.__CQ_PILOTE("moyen", 3); window.__IPS = []; let d = 0; const f = t => { if (d) __IPS.push(t - d); d = t; if (__CQ()) requestAnimationFrame(f); }; requestAnimationFrame(f); });
      const mesurer = t0 => p.evaluate(t0 => { const v = __IPS.slice(), d = (performance.now() - t0) / 1000, lents = v.filter(x => x > 50).length;
        return { images: v.length, secondes: +d.toFixed(1), ips: +(v.length / d).toFixed(1), lents, pire: Math.round(Math.max(...v)), definition: __CQ().qual, coutMs: +__CQ().cout.toFixed(2), trou: __CQ().S.trou, coups: __CQ().S.coups.length }; }, t0);
      const depart = () => p.evaluate(() => (__IPS.length = 0, performance.now()));
      let t0 = await depart(); await p.waitForTimeout(30000); const m1 = await mesurer(t0);
      ok(m1.ips >= 50 && m1.lents <= m1.images * .03 && m1.coups >= 4, "fluidité (processeur normal, 30 s de jeu) : " + m1.ips + " images/s, " + m1.coutMs + " ms de calcul par image, " + m1.coups + " coups joués", m1);
      const cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 }); t0 = await depart(); await p.waitForTimeout(30000); const m2 = await mesurer(t0);
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
      ok(m2.secondes >= 29 && m2.ips >= 30 && m2.lents <= m2.images * .1, "fluidité (processeur ralenti ×4, téléphone moyen, 30 s) : " + m2.ips + " images/s, " + m2.lents + " images de plus de 50 ms (pire " + m2.pire + " ms), définition ×" + m2.definition, m2);
      // une très longue partie (Théo, 02/12 : sans limite) : 90 trous traversés, puis le trou 110 joué en vrai (arceaux et soldats rapides, brouillard serré)
      const tas = async () => { await cdp.send("HeapProfiler.collectGarbage"); return (await cdp.send("Runtime.getHeapUsage")).usedSize; };
      await p.evaluate(() => { window.__CQ_PILOTE(null); const J = __CQ(); J.qual = 1; J.taille(); }); const mem0 = await tas();
      for (let n = 20; n <= 110; n++) { await p.evaluate(n => { const S = __CQ().S; S.roule = false; S.vise = null; __CQ_ALLER(n); S.vies = 99; }, n); await p.waitForTimeout(35); }
      await p.evaluate(() => { window.__CQ_PILOTE("moyen", 5); }); t0 = await depart(); await p.waitForTimeout(process.env.RAPIDE ? 6000 : 15000); const m3 = await mesurer(t0);
      const mem1 = await tas(), nc = await p.evaluate(() => Object.keys(__CQ().couches).length);
      ok(m3.trou >= 110 && m3.ips >= 50 && m3.lents <= m3.images * .03, "très longue partie, trou " + m3.trou + " (brouillard serré, arceaux et soldats rapides) : " + m3.ips + " images/s, " + m3.coutMs + " ms de calcul par image", m3);
      ok(nc < 15 && mem1 - mem0 < 15e6, "pas de fuite de mémoire après 90 trous : " + nc + " dessins en réserve (ceux des trous passés sont oubliés), mémoire " + (mem0 / 1e6).toFixed(1) + " → " + (mem1 / 1e6).toFixed(1) + " Mo", { nc, mem0, mem1 });
      // capture d'un trou lointain : brouillard, soldats, la Reine sans couronne
      await p.evaluate(() => { window.__CQ_PILOTE(null); const J = __CQ(); J.qual = 1; J.taille(); J.S.roule = false; J.S.vise = null; __CQ_ALLER(17); J.S.vies = 2; }); await p.waitForFunction(() => __CQ().S.trou === 17 && !__CQ().S.roule && __CQ().S.trans <= 0, null, { timeout: 15000 });
      await p.evaluate(() => { const J = __CQ(); J.S.vise = { t: 0 }; J.doigt = { x0: 200, y0: 300, x: 210, y: 385 }; const r = document.querySelector(".cq-reine"); r.querySelector("span").textContent = "👑 « Qu'on lui coupe la tête ! »"; r.classList.add("on"); J.reineT = 99; });
      await p.waitForTimeout(500); await p.screenshot({ path: FINAL + "/3-trou-17-brouillard-de-the-390.png" }); await p.screenshot({ path: OUT + "/5-trou-17.png" });
      await p.evaluate(() => { const J = __CQ(); J.doigt = null; J.S.vise = null; J.S.fini = true; }); await p.waitForTimeout(1500);
      const t = await p.evaluate(() => (document.querySelector(".cq-msg.fin") || {}).textContent || "");
      ok(recus.parties.length === 0 && recus.cqEtat === 0 && recus.debuts === 0 && /Aperçu/.test(t), "aperçu : rien n'est envoyé (ni départ, ni score, ni demande de fantômes)", { parties: recus.parties.length, etat: recus.cqEtat, debuts: recus.debuts });
      await p.evaluate(() => fermerCroquet()); ok(recus.parties.length === 0, "aperçu : fermer n'envoie rien non plus"); }
    ok(!err.length, "aperçu : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 7. les règles du serveur sont celles de l'appli (dépôt privé à côté)
  { const RAC = process.env.APP_SCRIPTS || path.join(__dirname, "..", "..", "app_scripts"), f = path.join(RAC, "versus", "Croquet.js");
    if (fs.existsSync(f)) { const src = fs.readFileSync(f, "utf8"), nb = JSON.parse((/VS_CQ_NB = (\[[^\]]+\])/.exec(src) || [])[1] || "null"), ch = JSON.parse((/VS_CQ_CHATS = (\[[^\]]+\])/.exec(src) || [])[1] || "null");
      const pg = await (await b.newContext()).newPage(); await pg.goto("http://localhost:" + PORT + "/index.html"); await pg.addScriptTag({ url: "http://localhost:" + PORT + "/js/14-croquet.js" });
      const app = await pg.evaluate(() => ({ nb: [0, 1, 2, 3, 4, 5, 6, 7, 8].map(n => n ? __CQ_NB(n) : 0), n9: [9, 30, 60].map(n => __CQ_NB(n)), ch: __CQ_CHATS }));
      ok(nb && JSON.stringify(nb) === JSON.stringify(app.nb) && app.n9.every(x => x === 3) && /n <= 8 \? VS_CQ_NB\[n\] : 3/.test(src) && JSON.stringify(ch) === JSON.stringify(app.ch), "le serveur rejoue avec les mêmes règles que l'appli (arceaux par trou, trous du Chat)", { serveur: [nb, ch], appli: app }); }
    else console.log("IGNORÉ : dépôt privé introuvable, règles du serveur non comparées"); }
  await b.close(); console.log("\nCaptures : " + OUT + (FINAL !== OUT ? " et " + FINAL : "")); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
