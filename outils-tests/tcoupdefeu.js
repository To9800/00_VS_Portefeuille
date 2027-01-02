/* Test (08/12/2026) · 🍳 le coup de feu, grand jeu de JUILLET 2027 (js/27-coup-de-feu.js, peintre « coupdefeu » de js/9-minijeux.js, chargerJeuCoupDeFeu de js/10-avent.js).
   Fausses données uniquement (serveur Google intercepté, textes INVENTÉS : jamais les vraies règles, qui vivent dans le dépôt privé).
   1. 30/06/2027, un joueur : rien du coup de feu (ni fichier chargé, ni carte, ni demande) ;
   2. 5/07/2027, Kévin : la carte « coupdefeu » (bouton, jauge à 4 paliers, tableau avec les essais ✋, l'image du jeu), la pastille ; 390 px clair et sombre ;
   3. un toucher ouvre le jeu : règles de base + règle du serveur ; AUCUN fantôme (Théo, 05/12/2026 : plus de fantômes dans les nouveaux jeux) ;
   4. le vrai geste au doigt : toucher les bacs dans l'ordre puis le ticket = le plat est servi ; un mauvais bac = l'assiette part à la poubelle ;
      chaque service apporte son pays et sa nouveauté avec sa bulle (poêle et tickets dorés, planche, client pressé, coup de feu) ;
      un client qui part = −1 ❤️ ; la plaque du guide suit les paliers communs ;
   5. une vraie partie finie : elle part au serveur (points, gestes que le moteur rejoue AVEC LE JETON = points, mois de départ, variante 0), la carte est redemandée ;
      une partie arrêtée (✕) part aussi ; le bouton retour ferme le jeu ; départ non noté = rien n'est envoyé ; relance rapide ;
   6. aperçu admin (décembre 2026) : RIEN n'est envoyé ; 🎭 chef grincheux et 🫖 thé fou (cases à cocher, éteints par défaut) ;
      paysage : « Tourne ton téléphone » ; fluidité 30 s (normal puis processeur ×4) ; une longue partie sans fuite de mémoire ; animations réduites ;
   7. si le dépôt privé est à côté (APP_SCRIPTS) : le moteur du serveur est la copie EXACTE de celui de l'appli.
   Captures (CAPTURES, par défaut <tmp>/versus-captures/coup-de-feu) : carte clair/sombre, intro, début, chaque service, palier, fin, immersion, thé fou.
   0 erreur JS partout. Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/tcoupdefeu.js  (PORT=…, CAPTURES=…, RAPIDE=1 : fluidité et mémoire plus courtes) */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const { donnees } = require("./tmj-commun.js");
const PORT = process.env.PORT || 8771, OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "coup-de-feu"); fs.mkdirSync(OUT, { recursive: true });
const RAPIDE = !!process.env.RAPIDE;
const CONTENU = { ico: "🍳", titre: "EXEMPLE cuisine", but: "Ton but : EXEMPLE", accroche: "Accroche EXEMPLE.", regle: ["Règle EXEMPLE une.", "Règle EXEMPLE deux."], recompense: "EXEMPLE" };
const REC = { trophee: { ico: "⭐", nom: "EXEMPLE" }, titre: "EXEMPLE", objet: ["plaque", "toquedor"] };
const PALS = [1500, 3000, 4500, 6500];
const etatCf = (fait, moi, palier) => ({ fait, jour: 5, scene: { a: 2, b: palier >= 4 ? 1 : 0, palier: palier || 0, coupdefeu: 1 }, ligne: ["EXEMPLE ligne une.", "EXEMPLE ligne deux."], compteurs: [{ ico: "⭐", lib: "EXEMPLE", val: moi === null ? "—" : moi }],
  commun: { ico: "⭐", lib: "EXEMPLE commun", val: 2100, objectif: 6500, reussi: false, paliers: PALS, palLib: ["ex1", "ex2", "ex3", "ex4"] },
  tableau: [{ nom: "Clément", val: 1200, txt: "1200 EXEMPLE", essais: 7 }, { nom: "Devlin", val: 600, txt: "600 EXEMPLE", essais: 1 }].concat(moi === null ? [] : [{ nom: "Kévin", val: moi, txt: moi + " EXEMPLE", essais: 3 }]) });
const mjEtat = (mois, fait, moi, palier) => ({ ok: true, ouvert: true, aujourdhui: mois * 100 + 5, calendrier: [{ mois: 202706, ouvert: true, id: "x", univers: "montreal", ico: "🚀", titre: "EXEMPLE" }, { mois: 202707, ouvert: mois >= 202707, empreinte: "ab".repeat(32) }],
  courant: mois === 202707 ? { mois: 202707, id: "coupdefeu", univers: "bahrein", type: "coupdefeu", contenu: CONTENU, recompense: REC, etat: etatCf(fait, moi, palier) }
    : { mois: 202706, id: "x", univers: "montreal", type: "choix", contenu: Object.assign({}, CONTENU, { ico: "🚀", titre: "EXEMPLE juin" }), recompense: REC, etat: { fait: true, jour: 30, scene: {}, ligne: [], tableau: [] } }, finis: [] });
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 300))); };
async function ouvrir(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true, isMobile: !!o.mobile, colorScheme: o.sombre ? "dark" : "light", reducedMotion: o.reduit ? "reduce" : "no-preference" }), p = await ctx.newPage(), err = [];
  const recus = { parties: [], etat: 0, fant: 0, mj: 0, js: 0, debuts: 0 };
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  p.on("request", r => { if (/27-coup-de-feu\.js/.test(r.url())) recus.js++; });
  await p.clock.setFixedTime(new Date(o.quand));
  let fait = false, moi = null;
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"), rep = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    if (c.action === "mj") { recus.mj++;
      if (c.op === "apercu") return rep({ ok: true, mois: 202707, id: "coupdefeu", univers: "bahrein", type: "coupdefeu", contenu: CONTENU, recompense: REC, apercu: true, jour: c.jour || 1, fin: 31, etat: Object.assign(etatCf(false, null, o.palier || 0), { tableau: [{ nom: "Pilote A", val: 880, txt: "880 EXEMPLE" }] }) });
      return rep(o.mois ? mjEtat(o.mois, fait, moi, o.palier) : { ok: true, ouvert: false }); }
    if (c.action === "coupdefeu") { if (c.op === "debut") { recus.debuts++; return o.departKo ? rep({ ok: false, erreur: "saisie", message: "EXEMPLE départ refusé." }) : rep({ ok: true, debut: true, jeton: "jt" + recus.debuts + "abcdef0123" }); }
      if (c.op === "partie") { recus.parties.push(c); fait = true; moi = c.points; if (o.lent) return setTimeout(() => rep({ ok: true, record: true, message: "EXEMPLE lent enregistré", mois: 202707, total: 1, paliers: PALS }), o.lent); return rep({ ok: true, record: true, message: "EXEMPLE enregistré", mois: 202707, total: 2100, paliers: PALS, mesEssais: 4 }); }
      recus.etat++;
      return rep({ ok: true, ouvert: true, mois: 202707, meilleurs: [{ nom: "Clément", n: 1200 }], total: 2100, palier: 1, paliers: PALS }); }
    if (c.action === "tresors") return rep({ ok: true, tresors: [], trouves: [], total: 0 });
    if (["hibou", "croquet", "montagnes", "anneau", "croiseur"].includes(c.action)) return rep({ ok: true, ouvert: false });
    if (c.action === "ver") return rep({ ok: true, mois: 202701, pvMax: 600, pv: 600, battu: false, coups: [] });
    rep(c.action === "tickets" || c.action === "avent" || c.action === "bug" || c.action === "mouchard" ? { ok: true } : donnees(o.session, o.jusqua)); });
  await p.addInitScript(([admin]) => { ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.q3dAffichette", "versus.ecurieTeaser", "versus.saison1", "versus.portraitOu"].forEach(k => localStorage.setItem(k, "1"));
    for (let m = 202701; m <= 202712; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); localStorage.setItem("versus.mjFin." + m, "1"); }
    localStorage.setItem("versus.gpVu.2027", "202712"); localStorage.setItem("versus.baVu.2027", "202712"); localStorage.setItem("versus.exclVus", "[]");
    localStorage.setItem("versus.cle", "x"); window.CF_SON_OFF = true; window.CR_SON_OFF = true; window.MT_SON_OFF = true; window.CQ_SON_OFF = true; window.HIB_SON_OFF = true; window.VER_SON_OFF = true; if (admin) sessionStorage.setItem("versus.adminOn", "1"); }, [!!o.admin]);
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(2500);
  await p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles, .ba, .mj-rev, .nvs, .ere-voile, .av-ov").forEach(x => x.remove()));
  return { ctx, p, err, recus };
}
const allerCourse = p => p.evaluate(async () => { document.querySelectorAll(".revel, .regles, .tuto, .bulle-portrait, .ba, .av-ov").forEach(x => x.remove()); ETAT.podium = "gp"; GP_ETAPE = null; garder(); allerA("trophees"); rendreTrophees(); await new Promise(r => setTimeout(r, 1800)); document.querySelectorAll(".revel, .regles, .tuto, .bulle-portrait, .ba, .av-ov").forEach(x => x.remove()); });
const T = (p, f, a) => p.evaluate(f, a);
const cap = (p, nom) => p.screenshot({ path: OUT + "/" + nom + ".png" });
/** en pleine partie : saute au temps « sec » (pilote sans faute, partie marquée « de test » : jamais envoyée), puis laisse jouer le pilote « parfait » « ms » millisecondes */
async function aller(p, sec, ms, pal) {
  await T(p, ([sec, pal]) => { const J = __CF(); if (pal !== undefined && pal !== null) { J.palier = pal; J.couches = {}; J.lut = {}; } __CF_ALLER(sec); __CF_PILOTE("parfait", 3); }, [sec, pal]);
  await p.waitForTimeout(ms);
}
/** avance (pilote sans faute) jusqu'à la pause qui suit le service n − 1 : le service n commence dans moins de 2 s */
async function avantService(p, n) {
  return T(p, n => { const J = __CF(); __CF_PILOTE(null); for (let k = 0; k < 600; k++) { const S = J.S; if (S.svc === n - 1 && S.pause > 0 || S.svc >= n || S.fin) break; __CF_ALLER(S.t / 60 + .25); } __CF_PILOTE("parfait", 3); return { svc: J.S.svc, t: Math.round(J.S.t / 60) }; }, n);
}
/** l'endroit à toucher sur l'écran pour un point du terrain (gx, gy) */
const ecran = (p, gx, gy) => T(p, ([gx, gy]) => { const J = __CF(), r = document.querySelector(".cf-cv").getBoundingClientRect(); return { x: r.left + J.ox + gx * J.s, y: r.top + J.oy + gy * J.s }; }, [gx, gy]);
async function toucher(p, gx, gy) { const e = await ecran(p, gx, gy); await p.mouse.click(e.x, e.y); await p.waitForTimeout(120); }
const G = () => ({ bac: k => [6 + k * 72 + 32, 458 + 85], tk: j => [6 + j * 88 + 42, 16 + 74], ass: [180, 340] });

(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--enable-precise-memory-info", "--js-flags=--expose-gc"] });
  const joueur = { role: "perso", nom: "Kévin" };
  // 1. avant l'ouverture : rien du coup de feu
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-06-30T23:30:00", session: joueur, jusqua: 202705, mois: 202706 });
    await allerCourse(p);
    ok(recus.js === 0 && !(await p.$("[data-mj-coupdefeu]")) && await T(p, () => typeof window.ouvrirCoupDeFeu !== "function" && !/coup de feu/i.test(document.body.textContent)), "30/06/2027 à 23 h 30, joueur : le fichier du coup de feu n'est pas chargé, aucune carte, aucun mot « coup de feu »", recus);
    ok(recus.etat === 0 && recus.parties.length === 0 && recus.debuts === 0, "30/06 : rien n'est demandé ni envoyé au sujet du coup de feu");
    ok(await T(p, () => { try { return coupdefeuPourTous() === false; } catch (e) { return false; } }), "30/06 : même en forçant, le jeu ne s'ouvre pas pour un joueur (coupdefeuPourTous = non)");
    ok(!err.length, "30/06 : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 2. juillet : la carte, clair puis sombre
  for (const sombre of [false, true]) {
    const { ctx, p, err } = await ouvrir(b, { quand: "2027-07-05T10:00:00", session: joueur, jusqua: 202706, mois: 202707, sombre, palier: sombre ? 2 : 0 });
    await allerCourse(p);
    const carte = await T(p, () => { const c = document.querySelector(".mj-carte.mj-t-coupdefeu:not(.mj-ap)"); if (!c) return null; c.scrollIntoView({ block: "center" }); const t = c.querySelector(".jf-t");
      const img = c.querySelector(".mj-scene.mj-photo img");
      return { bouton: !!c.querySelector("[data-mj-coupdefeu]"), btTxt: (c.querySelector("[data-mj-coupdefeu]") || {}).textContent, jauge: !!c.querySelector(".mj-commun .jauge"), marques: c.querySelectorAll(".mj-pal").length, pals: (c.querySelector(".mj-pals") || {}).textContent, tab: !!t, essais: (t || {}).textContent || "",
        decor: !!c.querySelector(".mj-scene svg, .mj-scene.mj-photo img"), photo: !!img, imgSrc: img && img.getAttribute("src"), deborde: document.documentElement.scrollWidth > innerWidth + 1, large: c.getBoundingClientRect().right <= innerWidth + 1,
        txt: c.textContent }; });
    ok(carte && carte.bouton && /^\S+ Jouer$/.test(carte.btTxt) && carte.jauge && carte.marques === 3 && /1\s?500 ex1/.test(carte.pals) && /6\s?500 ex4/.test(carte.pals) && carte.tab && carte.decor, "5/07, " + (sombre ? "sombre" : "clair") + " : la carte du coup de feu (image, bouton « 🍳 Jouer », jauge avec 3 marques + la liste des 4 paliers nommés, tableau)", carte && Object.assign({}, carte, { txt: undefined }));
    ok(carte && /Pilote/.test(carte.essais) && /Points/.test(carte.essais) && !/essai/.test(carte.essais), "un seul tableau : pilote, score, points (les essais sont dans le Classement)", carte && carte.essais.slice(0, 160));
    ok(carte && !/mini-jeu/i.test(carte.txt), "la carte ne dit jamais « mini-jeu »", carte && carte.txt.match(/.{30}mini-jeu.{30}/i));
    ok(carte && carte.photo && carte.imgSrc === "img/awards/jeu-202707.webp" && await T(p, () => new Promise(r => { const i = document.querySelector(".mj-carte.mj-t-coupdefeu .mj-scene.mj-photo img"); if (i.complete) r(i.naturalWidth === 640); else { i.onload = () => r(i.naturalWidth === 640); i.onerror = () => r(false); } })), "la carte montre la vraie image du jeu (img/awards/jeu-202707.webp, 640 × 400, la même que les Awards)", carte && carte.imgSrc);
    ok(carte && !carte.deborde && carte.large, "390 px " + (sombre ? "sombre" : "clair") + " : rien ne déborde", carte && { deborde: carte.deborde, large: carte.large });
    if (!sombre) ok(await T(p, () => !!document.querySelector(".onglet[data-vue='trophees'] .mj-pas")), "pas encore joué : la pastille du grand jeu est là");
    if (!sombre) { const rv = await T(p, () => { revelationMJ(MJ.courant, true); const t = (document.querySelector(".mj-rev") || {}).textContent || ""; document.querySelectorAll(".mj-rev").forEach(x => x.remove()); return t; });
      ok(/Rejoue autant que tu veux : ta meilleure partie compte/.test(rv) && !/Un geste par jour/.test(rv), "la révélation du mois : « Rejoue autant que tu veux : ta meilleure partie compte »", rv.slice(-200)); }
    // le décor dessiné (sans l'image) suit le guide : une étoile de plus à chaque palier, la toque d'or au 4e
    const svg = await T(p, () => [0, 1, 2, 3, 4].map(k => decorCoupDeFeu({ palier: k, coupdefeu: 1 }, "x")));
    if (!sombre) ok(svg.every(h => h.length > 400) && new Set(svg).size === 5, "le décor de secours (sans image) : la plaque du guide change à chaque palier (5 dessins différents)");
    await T(p, async () => { jxChoisir("jeux"); jxChoisirOnglet("jouer"); rendreTrophees(); await new Promise(r => setTimeout(r, 1200)); document.querySelectorAll(".nv-bulle, .revel, .mj-rev").forEach(x => x.remove());
      const c = document.querySelector("#v-trophees .jx-mj .mj-carte"); if (c) { c.scrollIntoView({ block: "start" }); scrollBy(0, -64); } });
    await p.waitForTimeout(500); await cap(p, "0-carte-" + (sombre ? "sombre" : "clair"));
    await T(p, () => scrollBy(0, 560)); await p.waitForTimeout(300); await cap(p, "0-carte-bas-" + (sombre ? "sombre" : "clair"));
    ok(!err.length, "carte " + (sombre ? "sombre" : "clair") + " : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  if (process.env.SEUL === "carte") { await b.close(); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI (carte seulement)"); process.exit(ko.length ? 1 : 0); }
  // 3-5. le jeu (joueur, juillet)
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-07-05T10:00:00", session: joueur, jusqua: 202706, mois: 202707, palier: 1 });
    await allerCourse(p);
    await T(p, () => document.querySelector(".mj-carte.mj-t-coupdefeu [data-mj-coupdefeu]").click());
    await p.waitForSelector(".cf-intro.on", { timeout: 8000 }).catch(() => null);
    const intro = await T(p, () => { const e = document.querySelector(".cf-intro.on"); return e && e.textContent; });
    ok(intro && /Touche les bacs dans l'ordre du ticket/.test(intro) && /puis touche le ticket/.test(intro) && /3 vies/.test(intro) && /Un pays par service/.test(intro) && /Chaque partie est différente/.test(intro), "l'intro dit le geste (les bacs dans l'ordre, puis le ticket), les vies, les services et que chaque partie est différente", intro && intro.slice(0, 300));
    ok(intro && /Règle EXEMPLE une/.test(intro) && /Ouvrir la cuisine/.test(intro) && !/Aperçu \(à valider\)/.test(intro) && /1 étoile au guide/.test(intro), "l'intro montre aussi la règle envoyée par le serveur et l'étoile déjà gagnée ; pas de cases d'essai chez un joueur", intro && intro.slice(-200));
    ok(recus.js === 1 && recus.etat === 0 && !(await p.$(".cf-intro .mj-fant")), "le fichier du coup de feu se charge au toucher (une fois) ; aucun fantôme : ni choix à l'intro, ni demande au serveur", recus);
    await cap(p, "1-intro-clair");
    await p.click(".cf-go"); await p.waitForTimeout(700);
    ok(recus.debuts === 1, "« Ouvrir la cuisine » : le départ est noté par le serveur (une demande)", recus.debuts);
    const deb = await T(p, () => ({ msg: document.querySelector(".cf-msg").textContent, hud: document.querySelector(".cf-hud").textContent, graine: __CF().S.jeton }));
    ok(/Touche les bacs dans l'ordre du ticket/.test(deb.msg) && /🍽️ 0/.test(deb.hud) && /1er service/.test(deb.hud) && /❤️❤️❤️/.test(deb.hud), "au départ : la bulle « 👆 Touche les bacs dans l'ordre du ticket », le haut montre 🍽️ points, 🇫🇷 1er service, ❤️❤️❤️", deb);
    ok(deb.graine === "jt1abcdef0123", "le jeton du serveur est la graine des commandes de cette partie", deb.graine);
    await p.waitForTimeout(500); await cap(p, "2-debut-clair");
    // le vrai geste : la 1re commande est la même pour tous (🍅 puis 🥒 : bacs 1 et 2) ; un mauvais bac d'abord : l'assiette part à la poubelle
    await p.waitForFunction(() => { const S = __CF().S; return S.places[0] && S.t >= S.bloque; }, null, { timeout: 8000 });
    const c0 = await T(p, () => ({ r: __CF().S.places[0].r.slice(), tous: [].concat(...__CF().S.places.filter(Boolean).map(c => c.r)), bacs: __CF_MOTEUR.bacs(__CF().S) }));
    const k0 = c0.bacs.indexOf(c0.r[0]), k1 = c0.bacs.indexOf(c0.r[1]), faux = [0, 1, 2, 3, 4].find(k => c0.tous.indexOf(c0.bacs[k]) < 0);
    await toucher(p, ...G().bac(faux)); await p.waitForTimeout(150);
    const f1 = await T(p, () => ({ msg: document.querySelector(".cf-msg").textContent, ass: __CF().S.ass.length, jetes: __CF().S.jetes }));
    ok(f1.ass === 0 && f1.jetes === 1 && /poubelle/.test(f1.msg), "un bac qui n'est dans aucune commande : l'assiette part à la poubelle (« 🗑️ Pas dans cette commande… »)", f1);
    await p.waitForTimeout(700);   // (après une assiette jetée, la cuisine attend une demi-seconde)
    await toucher(p, ...G().bac(k0)); const a1 = await T(p, () => __CF().S.ass.slice());
    await toucher(p, ...G().bac(k1)); const a2 = await T(p, () => __CF().S.ass.slice());
    await p.waitForTimeout(100); await cap(p, "2b-assiette");
    ok(a1.join() === String(c0.r[0]) && a2.join() === c0.r.slice(0, 2).join(), "toucher le bac dessiné : l'ingrédient va sur l'assiette, dans l'ordre (" + a2.join(",") + ")", { a1, a2, r: c0.r });
    await toucher(p, ...G().tk(0)); await p.waitForTimeout(250);
    const sv = await T(p, () => ({ servis: __CF().S.servis, pts: __CF().S.pts, ass: __CF().S.ass.length }));
    ok(sv.servis === 1 && sv.pts >= 20 && sv.ass === 0, "toucher le ticket : le plat est servi (+" + sv.pts + " points), l'assiette est libre", sv);
    // 🐭 le petit chef : on n'hésite pas → il reste caché ; on hésite plus de 2 s → il sort et montre la suite (bac en or), sans rien coûter
    const r0 = await T(p, () => ({ rat: __CF().ratT || 0, pts: __CF().S.pts }));
    await p.waitForFunction(() => __CF().ratT >= 1 || __CF().S.fin, null, { timeout: 8000 }).catch(() => null);
    const r1 = await T(p, () => ({ rat: __CF().ratT, pts: __CF().S.pts, msg: document.querySelector(".cf-msg").textContent, t: Math.round((__CF().S.t - __CF().derGeste) / 6) / 10 }));
    ok(r0.rat === 0 && r1.rat >= 1 && r1.pts === r0.pts && r1.t >= 2 && /petit chef caché sous ta toque/.test(r1.msg), "🐭 on hésite (" + r1.t + " s sans geste) : le petit chef caché sous la toque sort et montre la suite (« " + r1.msg + " »), sans enlever de points", { r0, r1 });
    await cap(p, "2c-petit-chef");
    // la cible = ce qu'on touche vraiment : chaque bac et chaque ticket dessinés renvoient leur geste ; le vide entre deux bacs, rien
    const cib = await T(p, () => { const S = __CF().S; return { bacs: [0, 1, 2, 3, 4].map(k => __CF_CIBLE({ x: 6 + k * 72 + 32, y: 540 })), entre: __CF_CIBLE({ x: 6 + 72 - 4, y: 540 }), mur: __CF_CIBLE({ x: 180, y: 210 }) }; });
    ok(cib.bacs.join() === "0,1,2,3,4" && cib.entre === -1 && cib.mur === -1, "le toucher correspond au dessin : chaque bac répond, le vide entre deux bacs et le mur ne font rien", cib);
    // les services : un pays et une nouveauté chacun, avec sa bulle (pilote parfait ; partie marquée « de test », jamais envoyée)
    const SV = [[1, /poêle/, /2e service/, "3-poele"], [2, /planche/, /3e service/, "4-planche"], [3, /client pressé/, /4e service/, "5-presse"], [4, /coup de feu/, /5e service/, "6-coup-de-feu"]];
    for (const [n, nouv, svc, fic] of SV) {
      const av = await avantService(p, n); await p.waitForTimeout(2400);
      const s1 = await T(p, () => ({ msg: document.querySelector(".cf-msg").textContent, hud: document.querySelector(".cf-svc").textContent, svc: __CF().S.svc }));
      await p.waitForTimeout(1600);
      const s2 = await T(p, () => ({ msg: document.querySelector(".cf-msg").textContent }));
      ok(s1.svc === n && svc.test(s1.hud) && (svc.test(s1.msg) || nouv.test(s1.msg)) && nouv.test(s1.msg + " " + s2.msg), "à " + av.t + " s : le " + (n + 1) + "e service arrive avec son pays et sa nouveauté (« " + s2.msg.slice(0, 70) + " »)", { av, s1, s2 });
      await p.waitForTimeout(1400); await cap(p, fic);
    }
    // les tickets dorés : le plat d'un AUTRE pilote, jamais le mien
    const dor = await T(p, () => { __CF_PILOTE(null); const J = __CF(); let n = 0; for (let k = 0; k < 200 && !J.S.places.some(c => c && c.dore); k++) __CF_ALLER(J.S.t / 60 + .5); const c = J.S.places.find(x => x && x.dore); return c ? { ami: c.ami, prenoms: J.prenoms } : null; });
    ok(dor && dor.ami && dor.ami !== "Kévin" && !dor.prenoms.includes("Kévin"), "un ticket doré porte le prénom d'un autre pilote (« ★ " + (dor && dor.ami) + " »), jamais le mien", dor);
    // un client qui attend trop s'en va : −1 ❤️, la bulle le dit
    const tch = await T(p, async () => { const J = __CF(); __CF_PILOTE(null); J.S.vies = 3; const v0 = J.S.vies;
      for (let i = 0; i < 1500 && J.S.vies === v0; i++) await new Promise(r => setTimeout(r, 20));
      return { v: J.S.vies, msg: document.querySelector(".cf-msg").textContent, hud: document.querySelector(".cf-v").textContent }; });
    ok(tch.v === 2 && /client est parti/.test(tch.msg) && /−1 ❤️/.test(tch.msg) && /🤍/.test(tch.hud), "un client qui attend trop s'en va : −1 ❤️, la bulle le dit (« " + tch.msg + " »), un cœur blanc dans le haut", tch);
    await p.waitForTimeout(150); await cap(p, "7-client-parti");
    // 5. une vraie partie, jouée de bout en bout (on ne touche plus rien : 3 clients partis) : elle part au serveur
    await T(p, () => { const J = __CF(); J.S.fin = true; }); await p.waitForTimeout(500);
    const n0 = recus.parties.length;
    ok(n0 === 0, "une partie modifiée par le test (temps sauté) n'est jamais envoyée", n0);
    await p.waitForSelector(".cf-rejouer", { timeout: 5000 }); await p.click(".cf-rejouer"); await p.waitForTimeout(300);
    await p.waitForFunction(() => __CF().etat === "fin", null, { timeout: 90000 }).catch(() => null);
    for (let i = 0; i < 40 && recus.parties.length < n0 + 1; i++) await p.waitForTimeout(250);
    const c = recus.parties[recus.parties.length - 1] || {}, rejoue = await T(p, ([g, v, j]) => { const R = __CF_MOTEUR.rejouer(g, 1e7, v, j); return R && { pts: R.pts, fin: R.fin, sansGraine: R.sansGraine }; }, [c.gestes || "", c.variante, c.jeton]);
    ok(recus.parties.length === n0 + 1 && c.points >= 0 && c.mois === 202707 && /^jt\d+abcdef0123$/.test(c.jeton) && c.variante === 0 && /^[A-Za-z0-9_-]+$/.test(c.gestes) && rejoue && rejoue.pts === c.points && rejoue.fin && !rejoue.sansGraine,
      "la partie part au serveur une fois : " + c.points + " points, mois de départ, sans le thé fou (variante 0), les gestes que le moteur rejoue AVEC SON JETON pour retrouver exactement le même score", { n: recus.parties.length - n0, points: c.points, rejoue, gestes: (c.gestes || "").length });
    for (let i = 0; i < 40 && recus.mj < 3; i++) await p.waitForTimeout(250);
    ok(recus.mj >= 2, "après la partie, la carte du grand jeu est redemandée", recus.mj);
    const fin = await T(p, () => (document.querySelector(".cf-msg.fin") || {}).textContent || "");
    ok(/Trois clients partis/.test(fin) && /🍽️ \d/.test(fin) && /⏱/.test(fin) && /service/.test(fin) && /plats? servis?/.test(fin) && /EXEMPLE enregistré/.test(fin) && /guide : 2\s?100 \/ 6\s?500/.test(fin) && /✋ 4 essais/.test(fin) && /Rejouer/.test(fin),
      "l'écran de fin résume : 🍽️ points, ⏱ durée, le service atteint, les plats servis, la partie enregistrée, le guide du groupe et mes essais ✋", fin.slice(0, 300));
    await cap(p, "10-fin-clair");
    // une partie arrêtée en cours (✕) compte telle quelle
    await p.click(".cf-rejouer"); await p.waitForTimeout(300); await T(p, () => __CF_PILOTE("bon", 5)); await p.waitForTimeout(6000);
    await T(p, () => localStorage.removeItem("versus.coupdefeuMeilleur." + (new Date().getFullYear() * 100 + new Date().getMonth() + 1)));
    const n1 = recus.parties.length, ptsA = await T(p, () => __CF().S.pts); await p.click(".cf-x"); for (let i = 0; i < 20 && recus.parties.length === n1; i++) await p.waitForTimeout(150);
    const ar = await T(p, () => ({ rec: localStorage.getItem("versus.coupdefeuMeilleur." + (new Date().getFullYear() * 100 + new Date().getMonth() + 1)), toast: /Partie arrêtée : tes [\d\s]+ points? comptent|Partie précédente : ✅/.test(document.body.textContent) }));
    const rj = recus.parties[n1] ? await T(p, a => __CF_MOTEUR.rejouer(a.gestes, 1e7, 0, a.jeton).pts, recus.parties[n1]) : -1;
    ok(recus.parties.length === n1 + 1 && Math.abs(recus.parties[n1].points - ptsA) < 120 && rj === recus.parties[n1].points && !(await p.$(".cf-ov")) && ar.rec === String(recus.parties[n1].points) && ar.toast, "fermer en pleine partie (✕) : le jeu se ferme, « 🏁 Partie arrêtée : tes points comptent », record gardé et partie envoyée (rejouée : " + rj + ")", { ar, rj, ptsA });
    // le bouton retour du téléphone
    await T(p, () => document.querySelector(".mj-carte.mj-t-coupdefeu [data-mj-coupdefeu]").click()); await p.waitForSelector(".cf-intro.on", { timeout: 8000 });
    const retour = await T(p, () => { const f = typeof fermerFenetreOuverte === "function" && fermerFenetreOuverte(); return { f, reste: !!document.querySelector(".cf-ov") }; });
    ok(retour.f && !retour.reste, "le bouton retour du téléphone ferme le jeu (fermerFenetreOuverte)", retour); await p.waitForTimeout(400);
    ok(!err.length, "le jeu : 0 erreur JS", err.slice(0, 4)); await ctx.close(); }
  // 5 bis. le départ n'a pas pu être noté : la partie se joue, un message prévient, rien n'est envoyé à la fin
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-07-05T10:00:00", session: joueur, jusqua: 202706, mois: 202707, departKo: true, sombre: true, palier: 2 });
    await allerCourse(p); await T(p, () => document.querySelector(".mj-carte.mj-t-coupdefeu [data-mj-coupdefeu]").click()); await p.waitForSelector(".cf-intro.on", { timeout: 8000 });
    await cap(p, "1-intro-sombre");
    await p.click(".cf-go"); await p.waitForTimeout(900);
    const m = await T(p, () => document.querySelector(".cf-msg").textContent);
    await p.waitForTimeout(1500); await cap(p, "2-debut-sombre");
    await p.waitForFunction(() => __CF().etat === "fin", null, { timeout: 90000 }); await p.waitForTimeout(800);
    const fin = await T(p, () => (document.querySelector(".cf-msg.fin .cf-env") || {}).textContent || "");
    ok(/EXEMPLE départ refusé/.test(m) && /ne comptera pas/.test(m) && /ne compte pas/.test(fin) && recus.parties.length === 0, "départ refusé par le serveur : on joue quand même, le message du serveur dit pourquoi, la partie ne comptera pas, et rien n'est envoyé", { m, fin, parties: recus.parties.length });
    await cap(p, "10-fin-sombre");
    ok(!err.length, "départ non noté : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  { const ctx = await b.newContext(), pg = await ctx.newPage(); await pg.addInitScript(() => { Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false }); });
    await pg.goto("http://localhost:" + PORT + "/index.html"); await pg.addScriptTag({ url: "http://localhost:" + PORT + "/js/27-coup-de-feu.js" });
    const acces = await pg.evaluate(() => Object.keys(window).filter(k => /^__CF/.test(k) && k !== "__CF_SANS_ENVOI" && k !== "__CF_C").concat(typeof window.ouvrirCoupDeFeu === "function" ? [] : ["ouvrirCoupDeFeu absent"]));
    ok(!acces.length, "chez un joueur (navigateur normal) : aucun accès de test (pas de pilote automatique ni de moteur depuis la console)", acces); await ctx.close(); }
  // relance rapide : on relance tout de suite ; la réponse de la partie précédente arrive après : elle est signalée
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-07-05T10:00:00", session: joueur, jusqua: 202706, mois: 202707, lent: 2500 });
    await allerCourse(p); await T(p, () => document.querySelector(".mj-carte.mj-t-coupdefeu [data-mj-coupdefeu]").click()); await p.waitForSelector(".cf-intro.on", { timeout: 8000 });
    await p.click(".cf-go"); await p.waitForFunction(() => __CF().etat === "fin", null, { timeout: 90000 });
    await p.waitForSelector(".cf-rejouer", { timeout: 5000 }); await p.click(".cf-rejouer"); await p.waitForTimeout(3000);
    const m = await T(p, () => document.querySelector(".cf-msg").textContent);
    ok(recus.parties.length === 1 && recus.parties[0].jeton === "jt1abcdef0123" && recus.debuts === 2 && /Partie précédente/.test(m) && /EXEMPLE lent enregistré/.test(m), "relancé avant la réponse : la partie part avec SON jeton (jt1…), et sa réponse est signalée (« Partie précédente : … ») pendant la nouvelle partie", { m, debuts: recus.debuts });
    ok(!err.length, "relance rapide : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 5 ter. allumés (Théo, 08/12) : le 5 juillet, le chef grincheux mais pas le thé fou ; le 25 juillet, le thé fou (variante 1 annoncée au serveur)
  for (const [quand, v] of [["2027-07-05T10:00:00", 0], ["2027-07-25T10:00:00", 1]]) {
    const { ctx, p, err, recus } = await ouvrir(b, { quand, session: joueur, jusqua: 202706, mois: 202707, sombre: v === 1 });
    await allerCourse(p); await T(p, () => document.querySelector(".mj-carte.mj-t-coupdefeu [data-mj-coupdefeu]").click()); await p.waitForSelector(".cf-intro.on", { timeout: 8000 });
    ok(await T(p, () => !document.querySelector("[data-cf-imm]") && !document.querySelector("[data-cf-inc]")), quand.slice(0, 10) + " : le joueur n'a pas de cases à cocher (seulement l'aperçu admin)");
    await p.click(".cf-go"); await p.waitForTimeout(800);
    const e = await T(p, () => ({ imm: __CF().imm, v: __CF().S.var }));
    ok(e.imm === true && e.v === v, quand.slice(0, 10) + " : 🎭 le chef grincheux est là ; 🫖 thé fou " + (v ? "servi (à partir du 22)" : "pas encore (il arrive le 22)"), e);
    if (v) { await T(p, () => { __CF_ALLER(28); }); await p.waitForTimeout(2500);
      ok(await T(p, () => __CF().S.pays === 6), "25 juillet : le 2e service est la cuisine du thé fou");
      await T(p, () => { __CF_ALLER(34); __CF_PILOTE("parfait", 3); }); await p.waitForTimeout(1200); await cap(p, "15-joueur-the-fou-25-juillet"); await T(p, () => __CF_PILOTE(null));
      await T(p, () => { __CF().S.fin = true; }); await p.waitForSelector(".cf-rejouer", { timeout: 5000 }); await p.click(".cf-rejouer"); await p.waitForTimeout(300);
      ok(await T(p, () => __CF().S.var === 1), "25 juillet, « Rejouer » : toujours le thé fou");
      await p.waitForFunction(() => __CF().etat === "fin", null, { timeout: 120000 }).catch(() => null);
      for (let i = 0; i < 40 && !recus.parties.length; i++) await p.waitForTimeout(250);
      const c = recus.parties[recus.parties.length - 1] || {};
      ok(c.variante === 1 && await T(p, ([g, j, pts]) => __CF_MOTEUR.rejouer(g, 1e7, 1, j).pts === pts, [c.gestes, c.jeton, c.points]), "25 juillet : la partie part au serveur avec le thé fou (variante 1) et le moteur la rejoue au même score", { variante: c.variante, points: c.points }); }
    ok(!err.length, quand.slice(0, 10) + " : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 6. aperçu admin (décembre 2026) : rien n'est envoyé ; paliers ; immersion ; thé fou ; paysage ; fluidité ; mémoire
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2026-12-10T10:00:00", mobile: true, session: { role: "admin" }, jusqua: 202611, admin: true, palier: 0 });
    await T(p, async () => { apercuMJ(202707); await new Promise(r => setTimeout(r, 1500)); });
    const btn = await p.$(".mj-apercu [data-mj-coupdefeu]"); ok(!!btn, "aperçu admin de juillet : la carte du coup de feu avec son bouton");
    if (btn) { await btn.click(); await p.waitForSelector(".cf-intro.on", { timeout: 8000 }).catch(() => null);
      const it = await T(p, () => document.querySelector(".cf-intro").textContent);
      ok(/aperçu : rien n'est envoyé/.test(it) && /chef grincheux/.test(it) && /thé fou/.test(it), "aperçu : l'intro dit que rien n'est envoyé, et propose d'essayer 🎭 le chef grincheux et 🫖 le thé fou", it.slice(-200));
      ok(await T(p, () => __CF_DRAPEAUX.CF_IMMERSION === true && __CF_DRAPEAUX.CF_INCURSION === true && document.querySelector("[data-cf-imm]").checked && !document.querySelector("[data-cf-inc]").checked), "🎭 chef grincheux et 🫖 thé fou : allumés (oui de Théo, 08/12) ; dans l'aperçu, le chef grincheux est coché, le thé fou se coche à la main");
      await cap(p, "11-apercu-intro");
      await p.click(".cf-go"); await p.waitForTimeout(500);
      ok(await T(p, () => __CF().S.var === 0), "aperçu, case non cochée : pas de thé fou");
      // les paliers du guide : la plaque se remplit pour tous (palier 0 à 4)
      for (const k of [0, 1, 2, 3, 4]) { await aller(p, 30 + k * 4, 700, k); await T(p, () => document.querySelector(".cf-msg").classList.remove("on")); await cap(p, "12-guide-" + k); }
      ok(await T(p, () => __CF().palier === 4), "le guide : la plaque gagne une étoile à chaque palier, la toque d'or au 4e (captures 12-guide-0 à 4)");
      // paysage sur un téléphone : on demande de tourner, le jeu attend
      await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(600);
      const pay = await T(p, async () => { const t0 = __CF().S.t; await new Promise(r => setTimeout(r, 800)); return { vis: getComputedStyle(document.querySelector(".cf-tourne")).display !== "none", txt: document.querySelector(".cf-tourne").textContent, arret: __CF().S.t - t0 === 0 }; });
      ok(pay.vis && /Tourne ton téléphone en hauteur/.test(pay.txt) && pay.arret, "en paysage sur un téléphone : « 📱 Tourne ton téléphone en hauteur », le jeu attend", pay);
      await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(400);
      await T(p, () => { const J = __CF(); J.palier = 0; J.couches = {}; J.lut = {}; });
      // fluidité : 30 s de jeu en vrai (5e service et plus, 4 tickets), puis 30 s avec le processeur ralenti ×4 ; le pilote parfait joue (son calcul est léger)
      await T(p, () => { __CF_ALLER(104); const J = __CF(); J.S.vies = 999; __CF_PILOTE("parfait", 3); window.__IPS = []; let d = 0; const f = t => { if (d) __IPS.push(t - d); d = t; if (__CF()) requestAnimationFrame(f); }; requestAnimationFrame(f); });
      const mesurer = t0 => T(p, t0 => { const v = __IPS.slice(), d = (performance.now() - t0) / 1000, lents = v.filter(x => x > 50).length;
        return { images: v.length, secondes: +d.toFixed(1), ips: +(v.length / d).toFixed(1), lents, pire: Math.round(Math.max(...v)), definition: __CF().qual, coutMs: +__CF().cout.toFixed(2), t: Math.round(__CF().S.t / 60), tickets: __CF().S.places.filter(Boolean).length }; }, t0);
      const depart = () => T(p, () => (__IPS.length = 0, performance.now()));
      const D1 = RAPIDE ? 10000 : 30000;
      let t0 = await depart(); await p.waitForTimeout(D1); const m1 = await mesurer(t0);
      ok(m1.ips >= 50 && m1.lents <= m1.images * .03, "fluidité (processeur normal, " + D1 / 1000 + " s de jeu, 5e service et plus) : " + m1.ips + " images/s, " + m1.coutMs + " ms de calcul par image", m1);
      const cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 }); t0 = await depart(); await p.waitForTimeout(D1); const m2 = await mesurer(t0);
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
      ok(m2.secondes >= D1 / 1000 - 1 && m2.ips >= 45 && m2.lents <= Math.max(2, m2.images * .002), "fluidité (processeur ralenti ×4, téléphone moyen, " + D1 / 1000 + " s) : " + m2.ips + " images/s, " + m2.lents + " images de plus de 50 ms (pire " + m2.pire + " ms), définition ×" + m2.definition, m2);
      // une longue partie : la mémoire ne grossit pas
      const mem = async () => { await cdp.send("HeapProfiler.collectGarbage"); const h = await cdp.send("Runtime.getHeapUsage"); const J = await T(p, () => ({ t: Math.round(__CF().S.t / 60), lut: Object.keys(__CF().lut).length, couches: Object.keys(__CF().couches).length, tk: Object.keys(__CF().tk).length })); return Object.assign({ mo: +(h.usedSize / 1048576).toFixed(1) }, J); };
      await cdp.send("HeapProfiler.enable"); const a0 = await mem(); await p.waitForTimeout(RAPIDE ? 30000 : 90000); const a1 = await mem();
      ok(a1.t - a0.t >= (RAPIDE ? 25 : 80) && a1.lut <= 200 && a1.couches <= 20 && a1.tk <= 40 && a1.mo - a0.mo < 8, "longue partie (" + (RAPIDE ? 30 : 90) + " s de plus, " + a0.t + " → " + a1.t + " s de jeu) : mémoire " + a0.mo + " → " + a1.mo + " Mo, " + a1.lut + " dessins d'ingrédients et " + a1.tk + " tickets gardés (bornés : les tickets repartent de zéro à chaque service ; pas de fuite)", { a0, a1 });
      await T(p, () => { window.__CF_PILOTE(null); const J = __CF(); J.S.fin = true; }); await p.waitForTimeout(1500);
      const t = await T(p, () => (document.querySelector(".cf-msg.fin") || {}).textContent || "");
      ok(recus.parties.length === 0 && recus.etat === 0 && recus.debuts === 0 && /Aperçu/.test(t), "aperçu : rien n'est envoyé (ni départ, ni score, ni demande de fantômes)", { parties: recus.parties.length, etat: recus.etat, debuts: recus.debuts });
      // 🎭 l'immersion (à valider) : le chef grincheux note chaque plat
      await p.click(".cf-rejouer"); await p.waitForTimeout(200);
      await T(p, () => { __CF_IMM(true, false); }); await aller(p, 8, 200);
      await p.waitForFunction(() => /cf-cmd/.test((document.querySelector(".cf-msg") || {}).innerHTML || ""), null, { timeout: 15000 }).catch(() => null);
      const imm = await T(p, () => (document.querySelector(".cf-msg") || {}).innerHTML || "");
      ok(/cf-cmd/.test(imm) && /«/.test(imm), "🎭 immersion cochée : le chef grincheux note chaque plat servi (« … »)", imm.slice(0, 200));
      await p.waitForTimeout(300); await cap(p, "13-chef-grincheux");
      // 🐭 le petit chef caché sous la toque, en sombre : après 2 s d'hésitation, il montre le prochain bac
      await p.emulateMedia({ colorScheme: "dark" }); await T(p, () => { __CF_PILOTE(null); }); await p.waitForTimeout(4200); await cap(p, "13b-petit-chef-sombre"); await p.emulateMedia({ colorScheme: "light" });
      // 🫖 le thé fou (à valider) : un service de plus, le chapelier commande dans le désordre, les gâteaux « mange-moi »
      await T(p, () => { __CF_IMM(false, true); const J = __CF(); J.S.fin = true; }); await p.waitForTimeout(400); await p.click(".cf-rejouer"); await p.waitForTimeout(200);
      ok(await T(p, () => __CF().S.var === 1), "🫖 thé fou coché (aperçu) : la partie se joue avec le thé fou");
      const the = await avantService(p, 1); await p.waitForTimeout(2600);
      const th = await T(p, () => ({ pays: __CF().S.pays, msg: document.querySelector(".cf-msg").textContent, hud: document.querySelector(".cf-svc").textContent }));
      ok(/🫖/.test(th.hud) && /thé fou/.test(th.msg + th.hud) || /chapelier/.test(th.msg), "🫖 le 2e service est celui du thé fou, le chapelier commande dans le désordre", { the, th });
      await cap(p, "14-the-fou");
      await p.waitForTimeout(5000); await cap(p, "14b-the-fou");
      await T(p, () => fermerCoupDeFeu()); ok(recus.parties.length === 0, "aperçu : fermer n'envoie rien non plus"); }
    ok(!err.length, "aperçu : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 6 bis. animations réduites : pas de secousse ni de flash
  { const { ctx, p, err } = await ouvrir(b, { quand: "2026-12-10T10:00:00", mobile: true, session: { role: "admin" }, jusqua: 202611, admin: true, reduit: true });
    await T(p, async () => { apercuMJ(202707); await new Promise(r => setTimeout(r, 1500)); }); await p.click(".mj-apercu [data-mj-coupdefeu]"); await p.waitForSelector(".cf-intro.on", { timeout: 8000 }); await p.click(".cf-go"); await p.waitForTimeout(300);
    const r = await T(p, async () => { const J = __CF(); const v0 = J.S.vies; let max = 0; for (let i = 0; i < 1500 && J.S.vies === v0; i++) { await new Promise(r => setTimeout(r, 20)); max = Math.max(max, J.secousse, J.flash); } await new Promise(r => setTimeout(r, 100)); return { reduit: J.reduit, perdu: J.S.vies < v0, max: Math.max(max, J.secousse, J.flash) }; });
    ok(r.reduit && r.perdu && r.max <= 0, "« animations réduites » : un client part sans secousse ni flash", r);
    ok(!err.length, "animations réduites : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 7. le moteur du serveur est celui de l'appli (dépôt privé à côté)
  { const RAC = process.env.APP_SCRIPTS || path.join(__dirname, "..", "..", "app_scripts"), f = path.join(RAC, "versus", "CoupDeFeu.js");
    if (fs.existsSync(f)) { const bloc = t => { const a = t.indexOf("/* 🍳 <<MOTEUR-COUPDEFEU"), z = t.indexOf("/* MOTEUR-COUPDEFEU>> */"); return a >= 0 && z > a ? t.slice(a, z) : null; };
      const sv = bloc(fs.readFileSync(f, "utf8")), ap = bloc(fs.readFileSync(path.join(__dirname, "..", "js", "27-coup-de-feu.js"), "utf8"));
      ok(!!sv && sv === ap, "le serveur rejoue avec EXACTEMENT le même moteur que l'appli (bloc « MOTEUR-COUPDEFEU » identique)"); }
    else console.log("IGNORÉ : dépôt privé introuvable, moteur du serveur non comparé"); }
  await b.close(); console.log("\nCaptures : " + OUT); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
