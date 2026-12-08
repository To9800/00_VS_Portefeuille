/* Test (08/12/2026) · 🚀 l'assaut du croiseur, grand jeu de JUIN 2027 (js/26-croiseur.js, peintre « croiseur » de js/9-minijeux.js, chargerJeuCroiseur de js/10-avent.js).
   Fausses données uniquement (serveur Google intercepté, textes INVENTÉS : jamais les vraies règles, qui vivent dans le dépôt privé).
   1. 31/05/2027, un joueur : rien du croiseur (ni fichier chargé, ni carte, ni demande) ;
   2. 5/06/2027, Kévin : la carte « croiseur » (bouton, jauge à 4 blindages, tableau avec les essais ✋), la pastille ; 390 px clair et sombre ;
   3. un toucher ouvre le jeu : règles de base + règle du serveur, choix des fantômes (jamais le mien parmi les autres) ;
   4. le vrai geste à la souris (comme le doigt) : glisser = le chasseur suit le MOUVEMENT ; il tire tout seul ; une phase nouvelle toutes les 22 s
      avec sa bulle ; touché = −1 ❤️ et la cause ; tourelle détruite +25 ;
   5. une vraie partie finie : elle part au serveur (points, gestes que le moteur rejoue = points, mois de départ, variante 0), la carte est redemandée ;
      une partie arrêtée (✕) part aussi ; le bouton retour ferme le jeu ; départ non noté = rien n'est envoyé ; relance rapide ;
   6. aperçu admin (décembre 2026) : fantômes inventés, RIEN n'est envoyé ; les 4 couleurs des blindages ; 🎭 immersion et 🪱 vers des sables (cases à cocher,
      éteints par défaut) ; paysage : « Tourne ton téléphone » ; fluidité 30 s (normal puis processeur ×4) ; une longue partie sans fuite de mémoire ;
   7. si le dépôt privé est à côté (APP_SCRIPTS) : le moteur du serveur est la copie EXACTE de celui de l'appli.
   Captures (CAPTURES, par défaut <tmp>/versus-captures/croiseur) : carte clair/sombre, intro, début, chaque phase, surcharge, blindages, fin, immersion, vers.
   0 erreur JS partout. Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/tcroiseur.js  (PORT=…, CAPTURES=…, RAPIDE=1 : fluidité et mémoire plus courtes) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const { donnees } = require("./tmj-commun.js"), verifierChoixFantomes = require("./fantomes-choix.js");
const PORT = process.env.PORT || 8771, OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "croiseur"); fs.mkdirSync(OUT, { recursive: true });
const RAPIDE = !!process.env.RAPIDE;
const CONTENU = { ico: "🚀", titre: "EXEMPLE croiseur", but: "Ton but : EXEMPLE", accroche: "Accroche EXEMPLE.", regle: ["Règle EXEMPLE une.", "Règle EXEMPLE deux."], recompense: "EXEMPLE" };
const REC = { trophee: { ico: "💥", nom: "EXEMPLE" }, titre: "EXEMPLE", objet: ["plaque", "kyber"] };
const PALS = [1750, 3250, 4750, 6500];
const etatCr = (fait, moi, palier) => ({ fait, jour: 5, scene: { a: 2, b: palier >= 4 ? 1 : 0, palier: palier || 0, croiseur: 1 }, ligne: ["EXEMPLE ligne une.", "EXEMPLE ligne deux."], compteurs: [{ ico: "⭐", lib: "EXEMPLE", val: moi === null ? "—" : moi }],
  commun: { ico: "💥", lib: "EXEMPLE commun", val: 2100, objectif: 6500, reussi: false, paliers: PALS, palLib: ["ex1", "ex2", "ex3", "ex4"] },
  tableau: [{ nom: "Clément", val: 1200, txt: "1200 EXEMPLE", essais: 7 }, { nom: "Devlin", val: 600, txt: "600 EXEMPLE", essais: 1 }].concat(moi === null ? [] : [{ nom: "Kévin", val: moi, txt: moi + " EXEMPLE", essais: 3 }]) });
const mjEtat = (mois, fait, moi, palier) => ({ ok: true, ouvert: true, aujourdhui: mois * 100 + 5, calendrier: [{ mois: 202705, ouvert: true, id: "x", univers: "miami", ico: "🪨", titre: "EXEMPLE" }, { mois: 202706, ouvert: mois >= 202706, empreinte: "ab".repeat(32) }],
  courant: mois === 202706 ? { mois: 202706, id: "croiseur", univers: "montreal", type: "croiseur", contenu: CONTENU, recompense: REC, etat: etatCr(fait, moi, palier) }
    : { mois: 202705, id: "x", univers: "miami", type: "choix", contenu: Object.assign({}, CONTENU, { ico: "🪨", titre: "EXEMPLE mai" }), recompense: REC, etat: { fait: true, jour: 31, scene: {}, ligne: [], tableau: [] } }, finis: [] });
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 300))); };
let FANT = null;
const MON = () => { const k = FANT.find(f => f.nom === "Kévin"), c = FANT.find(f => f.nom === "Clément"); return { n: Math.min(k.n, c.n - 1), d: k.d, f: k.f }; };
async function ouvrir(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true, isMobile: !!o.mobile, colorScheme: o.sombre ? "dark" : "light", reducedMotion: o.reduit ? "reduce" : "no-preference" }), p = await ctx.newPage(), err = [];
  const recus = { parties: [], etat: 0, fant: 0, mj: 0, js: 0, debuts: 0 };
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  p.on("request", r => { if (/26-croiseur\.js/.test(r.url())) recus.js++; });
  await p.clock.setFixedTime(new Date(o.quand));
  let fait = false, moi = null;
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"), rep = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    if (c.action === "mj") { recus.mj++;
      if (c.op === "apercu") return rep({ ok: true, mois: 202706, id: "croiseur", univers: "montreal", type: "croiseur", contenu: CONTENU, recompense: REC, apercu: true, jour: c.jour || 1, fin: 30, etat: Object.assign(etatCr(false, null, o.palier || 0), { tableau: [{ nom: "Pilote A", val: 880, txt: "880 EXEMPLE" }] }) });
      return rep(o.mois ? mjEtat(o.mois, fait, moi, o.palier) : { ok: true, ouvert: false }); }
    if (c.action === "croiseur") { if (c.op === "debut") { recus.debuts++; return o.departKo ? rep({ ok: false, erreur: "saisie", message: "EXEMPLE départ refusé." }) : rep({ ok: true, debut: true, jeton: "jt" + recus.debuts }); }
      if (c.op === "partie") { recus.parties.push(c); fait = true; moi = c.points; if (o.lent) return setTimeout(() => rep({ ok: true, record: true, message: "EXEMPLE lent enregistré", mois: 202706, total: 1, paliers: PALS }), o.lent); return rep({ ok: true, record: true, message: "EXEMPLE enregistré", mois: 202706, total: 2100, paliers: PALS, mesEssais: 4 }); }
      recus.etat++; if (c.fantomes) recus.fant++;
      return rep({ ok: true, ouvert: true, mois: 202706, meilleurs: [{ nom: "Clément", n: 1200 }], total: 2100, palier: 1, paliers: PALS, fantomes: c.fantomes ? FANT : undefined, monFantome: c.fantomes ? MON() : undefined }); }
    if (c.action === "tresors") return rep({ ok: true, tresors: [], trouves: [], total: 0 });
    if (c.action === "hibou" || c.action === "croquet" || c.action === "montagnes" || c.action === "anneau") return rep({ ok: true, ouvert: false });
    if (c.action === "ver") return rep({ ok: true, mois: 202701, pvMax: 600, pv: 600, battu: false, coups: [] });
    rep(c.action === "tickets" || c.action === "avent" || c.action === "bug" || c.action === "mouchard" ? { ok: true } : donnees(o.session, o.jusqua)); });
  await p.addInitScript(([admin]) => { ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.q3dAffichette", "versus.ecurieTeaser", "versus.saison1", "versus.portraitOu"].forEach(k => localStorage.setItem(k, "1"));
    for (let m = 202701; m <= 202712; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); localStorage.setItem("versus.mjFin." + m, "1"); }
    localStorage.setItem("versus.gpVu.2027", "202712"); localStorage.setItem("versus.baVu.2027", "202712"); localStorage.setItem("versus.exclVus", "[]");
    localStorage.setItem("versus.cle", "x"); window.CR_SON_OFF = true; window.MT_SON_OFF = true; window.CQ_SON_OFF = true; window.HIB_SON_OFF = true; window.VER_SON_OFF = true; if (admin) sessionStorage.setItem("versus.adminOn", "1"); }, [!!o.admin]);
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(2500);
  await p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles, .ba, .mj-rev, .nvs, .ere-voile, .av-ov").forEach(x => x.remove()));
  return { ctx, p, err, recus };
}
const allerCourse = p => p.evaluate(async () => { document.querySelectorAll(".revel, .regles, .tuto, .bulle-portrait, .ba, .av-ov").forEach(x => x.remove()); ETAT.podium = "gp"; GP_ETAPE = null; garder(); allerA("trophees"); rendreTrophees(); await new Promise(r => setTimeout(r, 1800)); document.querySelectorAll(".revel, .regles, .tuto, .bulle-portrait, .ba, .av-ov").forEach(x => x.remove()); });
const T = (p, f, a) => p.evaluate(f, a);
/** une capture d'écran du jeu, avec un nom parlant */
const cap = (p, nom) => p.screenshot({ path: OUT + "/" + nom + ".png" });
/** en pleine partie : saute au temps « sec » (pilote sans faute, partie marquée « de test » : jamais envoyée), puis laisse jouer le pilote « parfait » « ms » millisecondes */
async function aller(p, sec, ms, pal, inv) {
  await T(p, ([sec, pal, inv]) => { const J = __CR(); if (pal !== undefined && pal !== null) { J.palier = pal; J.couches = {}; J.lut = {}; } __CR_ALLER(sec); __CR_PILOTE("parfait", 3); J.S.inv = inv || 0; }, [sec, pal, inv]);
  await p.waitForTimeout(ms);
}

(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--enable-precise-memory-info", "--js-flags=--expose-gc"] });
  const joueur = { role: "perso", nom: "Kévin" };
  // les fantômes du faux serveur : de vraies parties jouées par les pilotes automatiques (Clément, Devlin) + une de Kévin (que l'appli doit ignorer parmi les autres)
  { const pg = await (await b.newContext()).newPage(); await pg.goto("http://localhost:" + PORT + "/index.html"); await pg.addScriptTag({ url: "http://localhost:" + PORT + "/js/26-croiseur.js" });
    FANT = await pg.evaluate(() => [["Clément", "bon", 9], ["Devlin", "debutant", 4], ["Kévin", "moyen", 2]].map(([nom, niv, g]) => { const s = __CR_SIM(niv, g, 120); return { nom, n: s.pts, d: Math.round(s.duree * 10) / 10, f: s.fant }; }));
    await pg.context().close(); }
  // 1. avant l'ouverture : rien du croiseur
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-05-31T23:30:00", session: joueur, jusqua: 202704, mois: 202705 });
    await allerCourse(p);
    ok(recus.js === 0 && !(await p.$("[data-mj-croiseur]")) && await T(p, () => typeof window.ouvrirCroiseur !== "function" && !/croiseur/i.test(document.body.textContent)), "31/05/2027 à 23 h 30, joueur : le fichier du croiseur n'est pas chargé, aucune carte, aucun mot « croiseur »", recus);
    ok(recus.etat === 0 && recus.parties.length === 0 && recus.debuts === 0, "31/05 : rien n'est demandé ni envoyé au sujet du croiseur");
    ok(await T(p, () => { try { return croiseurPourTous() === false; } catch (e) { return false; } }), "31/05 : même en forçant, le jeu ne s'ouvre pas pour un joueur (croiseurPourTous = non)");
    ok(!err.length, "31/05 : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 2. juin : la carte, clair puis sombre
  for (const sombre of [false, true]) {
    const { ctx, p, err } = await ouvrir(b, { quand: "2027-06-05T10:00:00", session: joueur, jusqua: 202705, mois: 202706, sombre, palier: sombre ? 2 : 0 });
    await allerCourse(p);
    const carte = await T(p, () => { const c = document.querySelector(".mj-carte.mj-t-croiseur:not(.mj-ap)"); if (!c) return null; c.scrollIntoView({ block: "center" }); const t = c.querySelector(".mj-tab"); if (t) t.open = true;
      const img = c.querySelector(".mj-scene.mj-photo img");
      return { bouton: !!c.querySelector("[data-mj-croiseur]"), btTxt: (c.querySelector("[data-mj-croiseur]") || {}).textContent, jauge: !!c.querySelector(".mj-commun .jauge"), marques: c.querySelectorAll(".mj-pal").length, pals: (c.querySelector(".mj-pals") || {}).textContent, tab: !!t, essais: (t || {}).textContent || "",
        decor: !!c.querySelector(".mj-scene svg, .mj-scene.mj-photo img"), photo: !!img, imgSrc: img && img.getAttribute("src"), deborde: document.documentElement.scrollWidth > innerWidth + 1, large: c.getBoundingClientRect().right <= innerWidth + 1 }; });
    ok(carte && carte.bouton && /Attaquer le croiseur/.test(carte.btTxt) && carte.jauge && carte.marques === 3 && /1\s?750 ex1/.test(carte.pals) && /6\s?500 ex4/.test(carte.pals) && carte.tab && carte.decor, "5/06, " + (sombre ? "sombre" : "clair") + " : la carte du croiseur (décor, bouton « 🚀 Attaquer le croiseur », jauge avec 3 marques + la liste des 4 blindages nommés, tableau)", carte);
    ok(carte && /7 essais/.test(carte.essais) && /1 essai/.test(carte.essais), "le tableau affiche les essais ✋ (« 7 essais », « 1 essai »)", carte && carte.essais.slice(0, 160));
    ok(carte && carte.photo && carte.imgSrc === "img/awards/jeu-202706.webp" && await T(p, () => new Promise(r => { const i = document.querySelector(".mj-carte.mj-t-croiseur .mj-scene.mj-photo img"); if (i.complete) r(i.naturalWidth === 640); else { i.onload = () => r(i.naturalWidth === 640); i.onerror = () => r(false); } })), "la carte montre la vraie image du jeu (img/awards/jeu-202706.webp, 640 × 400, la même que les Awards)", carte && carte.imgSrc);
    ok(carte && !carte.deborde && carte.large, "390 px " + (sombre ? "sombre" : "clair") + " : rien ne déborde", carte);
    if (!sombre) ok(await T(p, () => !!document.querySelector(".onglet[data-vue='trophees'] .mj-pas")), "pas encore joué : la pastille du mini-jeu est là");
    if (!sombre) { const rv = await T(p, () => { revelationMJ(MJ.courant, true); const t = (document.querySelector(".mj-rev") || {}).textContent || ""; document.querySelectorAll(".mj-rev").forEach(x => x.remove()); return t; });
      ok(/Rejoue autant que tu veux : ta meilleure partie compte/.test(rv) && !/Un geste par jour/.test(rv), "la révélation du mois : « Rejoue autant que tu veux : ta meilleure partie compte »", rv.slice(-200)); }
    // le décor dessiné (sans l'image) suit les blindages : la couleur du croiseur change
    const svg = await T(p, () => [0, 1, 2, 3, 4].map(k => { const h = decorCroiseur({ palier: k, croiseur: 1 }, "x"); return h.length > 400 ? (h.match(/#[0-9A-Fa-f]{6}/g) || []).join("") : ""; }));
    if (!sombre) ok(svg.every(Boolean) && new Set(svg).size === 5, "le décor de secours (sans image) : le croiseur change de couleur à chaque blindage (5 dessins différents)");
    // la capture comme le joueur la voit : Podium › 🎮 Jeux › Jouer, la carte du mois en haut
    await T(p, async () => { jxChoisir("jeux"); jxChoisirOnglet("jouer"); rendreTrophees(); await new Promise(r => setTimeout(r, 1200)); document.querySelectorAll(".nv-bulle, .revel, .mj-rev").forEach(x => x.remove());
      const c = document.querySelector("#v-trophees .jx-mj .mj-carte"); if (c) { c.scrollIntoView({ block: "start" }); scrollBy(0, -64); } });
    await p.waitForTimeout(500); await cap(p, "0-carte-" + (sombre ? "sombre" : "clair"));
    await T(p, () => scrollBy(0, 560)); await p.waitForTimeout(300); await cap(p, "0-carte-bas-" + (sombre ? "sombre" : "clair"));
    ok(!err.length, "carte " + (sombre ? "sombre" : "clair") + " : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  if (process.env.SEUL === "carte") { await b.close(); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI (carte seulement)"); process.exit(ko.length ? 1 : 0); }
  // 3-5. le jeu (joueur, juin)
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-06-05T10:00:00", session: joueur, jusqua: 202705, mois: 202706 });
    await allerCourse(p);
    await T(p, () => document.querySelector(".mj-carte.mj-t-croiseur [data-mj-croiseur]").click());
    await p.waitForSelector(".cr-intro.on", { timeout: 8000 }).catch(() => null);
    const intro = await T(p, () => { const e = document.querySelector(".cr-intro.on"); return e && e.textContent; });
    ok(intro && /Glisse le doigt n'importe où/.test(intro) && /tire tout seul/.test(intro) && /cœur blanc/.test(intro) && /3 boucliers/.test(intro) && /22 secondes/.test(intro) && /même pour tous/.test(intro), "l'intro dit toujours le geste, la zone qui compte (le cœur blanc), les points et le rythme", intro && intro.slice(0, 300));
    ok(intro && /Règle EXEMPLE une/.test(intro) && /Décoller/.test(intro) && !/Aperçu \(à valider\)/.test(intro), "l'intro montre aussi la règle envoyée par le serveur ; pas de cases d'essai chez un joueur", intro && intro.slice(0, 120));
    ok(recus.js === 1 && recus.fant >= 1, "le fichier du croiseur se charge au toucher (une fois) et les fantômes sont demandés au serveur", recus);
    await verifierChoixFantomes(p, ok, { jeu: "croiseur", intro: ".cr-intro.on", hook: "__CR_FANT", premier: "Clément" });
    await cap(p, "1-intro-clair");
    await p.click(".cr-go"); await p.waitForTimeout(700);
    ok(recus.debuts === 1, "« Décoller » : le départ est noté par le serveur (une demande)", recus.debuts);
    const amis = await T(p, () => __CR().amis.map(a => (a.moi ? "toi" : a.nom)));
    ok(amis.length === 2 && amis.includes("toi") && amis.includes("Clément") && !amis.includes("Kévin"), "les fantômes (« Les 2 ») : mon record (envoyé à part) et Clément, le 1er ; jamais mon fantôme parmi les autres", amis);
    const deb = await T(p, () => ({ msg: document.querySelector(".cr-msg").textContent, hud: document.querySelector(".cr-hud").textContent, x: __CR().S.x / 16 }));
    ok(/Glisse le doigt pour piloter/.test(deb.msg) && /éventail/.test(deb.msg) && /💥 \d/.test(deb.hud) && /1\/6/.test(deb.hud) && /❤️❤️❤️/.test(deb.hud), "au départ : la bulle « 👆 Glisse le doigt pour piloter » avec la 1re arme (🔫 éventail), le haut de l'écran montre 💥 points, 🔫 1/6, ❤️❤️❤️", deb);
    await p.waitForTimeout(600); await cap(p, "2-debut-clair");
    // le vrai geste à la souris : on pose le doigt n'importe où (en bas à gauche), on glisse de 90 px vers la droite : le chasseur suit le mouvement
    const cv = await (await p.$(".cr-cv")).boundingBox(); const x0 = await T(p, () => __CR().S.x / 16);
    await p.mouse.move(cv.x + 60, cv.y + cv.height - 120); await p.mouse.down(); await p.mouse.move(cv.x + 150, cv.y + cv.height - 120, { steps: 6 }); await p.waitForTimeout(700);
    const g1 = await T(p, () => ({ x: __CR().S.x / 16, v: __CR().voulue.slice(), coque: __CR().S.coque, pts: __CR().S.pts }));
    await p.mouse.up();
    ok(g1.x > x0 + 60 && Math.abs(g1.v[0] - Math.min(346, x0 + 90 / await T(p, () => __CR().s))) < 3, "glisser de 90 px vers la droite (le doigt posé loin du chasseur) : le chasseur suit le MOUVEMENT (" + Math.round(x0) + " → " + Math.round(g1.x) + "), sans sauter sous le doigt", { x0, g1 });
    ok(g1.coque > 0 && g1.pts > 0, "il tire tout seul : ses tirs touchent la coque (" + g1.coque + " tirs, " + g1.pts + " points)", g1);
    // les phases : une arme nouvelle toutes les 22 s, chacune avec sa bulle (pilote parfait ; partie marquée « de test », jamais envoyée)
    const PH = [[22, "Bombes", "3-bombes"], [44, "Lasers", "4-lasers"], [66, "Mines", "5-mines"], [88, "Chasseurs", "6-chasseurs"], [110, "Tout à la fois", "7-tout"]];
    for (const [t, nom, fic] of PH) {
      await aller(p, t - .4, 1100);
      const s = await T(p, () => ({ msg: document.querySelector(".cr-msg").textContent, ph: document.querySelector(".cr-ph").textContent, n: __CR().S.phase, la: __CR().S.la.length, bo: __CR().S.bo.length, mi: __CR().S.mi.length, ch: __CR().S.ch.length }));
      ok(s.n >= 2 && /\d\/6/.test(s.ph) && new RegExp(nom.split(" ")[0], "i").test(s.msg), "à " + t + " s : la phase « " + nom + " » arrive avec sa bulle (« " + s.msg.slice(0, 70) + " »)", s);
      await p.waitForTimeout(t === 44 ? 900 : t === 88 ? 1400 : 1200); await cap(p, fic);
    }
    await aller(p, 158.6, 1200, null, 400); /* (invulnérable le temps de lire la bulle) */ const su = await T(p, () => ({ msg: document.querySelector(".cr-msg").textContent, ph: document.querySelector(".cr-ph").textContent, tour: __CR().S.tour, prog: document.querySelector(".cr-prog").className }));
    ok(su.tour === 1 && /Surcharge 1/.test(su.ph) && /Surcharge 1/.test(su.msg) && /sur/.test(su.prog), "à 2 min 39, la partition finie : la surcharge (« ⚠️ Surcharge 1 : le croiseur tire de plus en plus vite ! »), la barre passe au rouge", su);
    await p.waitForTimeout(1500); await cap(p, "8-surcharge");
    // touché : −1 ❤️, la cause est dite
    const tch = await T(p, async () => { const J = __CR(); __CR_PILOTE(null); J.S.inv = 0; J.S.vies = 3; const v0 = J.S.vies;
      const S = J.S; S.x = 180 * 16; S.y = 560 * 16; J.voulue = [180, 560];
      for (let i = 0; i < 400 && J.S.vies === v0; i++) await new Promise(r => setTimeout(r, 20));
      return { v: J.S.vies, msg: document.querySelector(".cr-msg").textContent, hud: document.querySelector(".cr-v").textContent }; });
    ok(tch.v === 2 && /−1 ❤️/.test(tch.msg) && /(bombe|laser|mine|chasseur|Touché)/i.test(tch.msg) && /🤍/.test(tch.hud), "touché : −1 ❤️, la bulle dit ce qui t'a eu (« " + tch.msg + " »), un cœur blanc dans le haut", tch);
    await p.waitForTimeout(150); await cap(p, "9-touche");
    // 5. une vraie partie, jouée de bout en bout (on ne bouge plus : 3 boucliers perdus vite) : elle part au serveur
    await T(p, () => { const J = __CR(); J.S.fin = true; }); await p.waitForTimeout(500);
    const n0 = recus.parties.length;
    ok(n0 === 0, "une partie modifiée par le test (temps sauté) n'est jamais envoyée", n0);
    await p.waitForSelector(".cr-rejouer", { timeout: 5000 }); await p.click(".cr-rejouer"); await p.waitForTimeout(300);
    await p.waitForFunction(() => __CR().etat === "fin", null, { timeout: 60000 }).catch(() => null);
    for (let i = 0; i < 40 && recus.parties.length < n0 + 1; i++) await p.waitForTimeout(250);
    const c = recus.parties[recus.parties.length - 1] || {}, rejoue = await T(p, ([g, v]) => { const R = __CR_MOTEUR.rejouer(g, 1e7, v); return R && { pts: R.pts, fin: R.fin }; }, [c.gestes || "", c.variante]);
    ok(recus.parties.length === n0 + 1 && c.points > 0 && c.mois === 202706 && /^jt\d+$/.test(c.jeton) && c.variante === 0 && /^[A-Za-z0-9_-]+$/.test(c.gestes) && rejoue && rejoue.pts === c.points && rejoue.fin,
      "la partie part au serveur une fois : " + c.points + " points, mois de départ, sans les vers (variante 0), les gestes que le moteur rejoue pour retrouver exactement le même score", { n: recus.parties.length - n0, points: c.points, rejoue, gestes: (c.gestes || "").length });
    for (let i = 0; i < 40 && recus.mj < 3; i++) await p.waitForTimeout(250);
    ok(recus.mj >= 2, "après la partie, la carte du mini-jeu est redemandée", recus.mj);
    const fin = await T(p, () => (document.querySelector(".cr-msg.fin") || {}).textContent || "");
    ok(/Plus de boucliers/.test(fin) && /💥 \d/.test(fin) && /⏱/.test(fin) && /phase \d sur 6/.test(fin) && /🎯 \d+ tourelle/.test(fin) && /✨ \d+ frôlé/.test(fin) && /EXEMPLE enregistré/.test(fin) && /coque : 2\s?100 \/ 6\s?500/.test(fin) && /✋ 4 essais/.test(fin) && /Rejouer/.test(fin),
      "l'écran de fin résume : 💥 points, ⏱ durée, la phase atteinte, 🎯 tourelles · ✨ frôlés, la partie enregistrée, la coque du groupe et mes essais ✋", fin.slice(0, 300));
    await cap(p, "10-fin-clair");
    // une partie arrêtée en cours (✕) compte telle quelle
    await p.click(".cr-rejouer"); await p.waitForTimeout(300); await T(p, () => __CR_PILOTE("bon", 5)); await p.waitForTimeout(4000);
    await T(p, () => localStorage.removeItem("versus.croiseurMeilleur." + (new Date().getFullYear() * 100 + new Date().getMonth() + 1)));
    const n1 = recus.parties.length, ptsA = await T(p, () => __CR().S.pts); await p.click(".cr-x"); for (let i = 0; i < 20 && recus.parties.length === n1; i++) await p.waitForTimeout(150);
    const ar = await T(p, () => ({ rec: localStorage.getItem("versus.croiseurMeilleur." + (new Date().getFullYear() * 100 + new Date().getMonth() + 1)), toast: /Partie arrêtée : tes [\d\s]+ points? comptent|Partie précédente : ✅/.test(document.body.textContent) }));
    const rj = recus.parties[n1] ? await T(p, a => __CR_MOTEUR.rejouer(a, 1e7, 0).pts, recus.parties[n1].gestes) : -1;
    ok(recus.parties.length === n1 + 1 && Math.abs(recus.parties[n1].points - ptsA) < 40 && rj === recus.parties[n1].points && !(await p.$(".cr-ov")) && ar.rec === String(recus.parties[n1].points) && ar.toast, "fermer en pleine partie (✕) : le jeu se ferme, « 🏁 Partie arrêtée : tes points comptent », record gardé et partie envoyée (rejouée : " + rj + ")", { ar, rj, ptsA });
    // le bouton retour du téléphone
    await T(p, () => document.querySelector(".mj-carte.mj-t-croiseur [data-mj-croiseur]").click()); await p.waitForSelector(".cr-intro.on", { timeout: 8000 });
    const retour = await T(p, () => { const f = typeof fermerFenetreOuverte === "function" && fermerFenetreOuverte(); return { f, reste: !!document.querySelector(".cr-ov") }; });
    ok(retour.f && !retour.reste, "le bouton retour du téléphone ferme le jeu (fermerFenetreOuverte)", retour); await p.waitForTimeout(400);
    ok(!err.length, "le jeu : 0 erreur JS", err.slice(0, 4)); await ctx.close(); }
  // 5 bis. le départ n'a pas pu être noté : la partie se joue, un message prévient, rien n'est envoyé à la fin
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-06-05T10:00:00", session: joueur, jusqua: 202705, mois: 202706, departKo: true, sombre: true });
    await allerCourse(p); await T(p, () => document.querySelector(".mj-carte.mj-t-croiseur [data-mj-croiseur]").click()); await p.waitForSelector(".cr-intro.on", { timeout: 8000 });
    await cap(p, "1-intro-sombre");
    await p.click(".cr-go"); await p.waitForTimeout(900);
    const m = await T(p, () => document.querySelector(".cr-msg").textContent);
    await p.waitForTimeout(500); await cap(p, "2-debut-sombre");
    await p.waitForFunction(() => __CR().etat === "fin", null, { timeout: 60000 }); await p.waitForTimeout(800);
    const fin = await T(p, () => (document.querySelector(".cr-msg.fin .cr-env") || {}).textContent || "");
    ok(/EXEMPLE départ refusé/.test(m) && /ne comptera pas/.test(m) && /ne compte pas/.test(fin) && recus.parties.length === 0, "départ refusé par le serveur : on joue quand même, le message du serveur dit pourquoi, la partie ne comptera pas, et rien n'est envoyé", { m, fin, parties: recus.parties.length });
    await cap(p, "10-fin-sombre");
    ok(!err.length, "départ non noté : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  { const ctx = await b.newContext(), pg = await ctx.newPage(); await pg.addInitScript(() => { Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false }); });
    await pg.goto("http://localhost:" + PORT + "/index.html"); await pg.addScriptTag({ url: "http://localhost:" + PORT + "/js/26-croiseur.js" });
    const acces = await pg.evaluate(() => Object.keys(window).filter(k => /^__CR/.test(k) && k !== "__CROISEUR_SANS_ENVOI" && k !== "__CROISEUR_C").concat(typeof window.ouvrirCroiseur === "function" ? [] : ["ouvrirCroiseur absent"]));
    ok(!acces.length, "chez un joueur (navigateur normal) : aucun accès de test (pas de pilote automatique ni de moteur depuis la console)", acces); await ctx.close(); }
  // A (appli) : on relance tout de suite ; la réponse de la partie précédente arrive après : elle est signalée
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-06-05T10:00:00", session: joueur, jusqua: 202705, mois: 202706, lent: 2500 });
    await allerCourse(p); await T(p, () => document.querySelector(".mj-carte.mj-t-croiseur [data-mj-croiseur]").click()); await p.waitForSelector(".cr-intro.on", { timeout: 8000 });
    await p.click(".cr-go"); await p.waitForFunction(() => __CR().etat === "fin", null, { timeout: 60000 });
    await p.waitForSelector(".cr-rejouer", { timeout: 5000 }); await p.click(".cr-rejouer"); await p.waitForTimeout(3000);
    const m = await T(p, () => document.querySelector(".cr-msg").textContent);
    ok(recus.parties.length === 1 && recus.parties[0].jeton === "jt1" && recus.debuts === 2 && /Partie précédente/.test(m) && /EXEMPLE lent enregistré/.test(m), "relancé avant la réponse : la partie part avec SON jeton (jt1), et sa réponse est signalée (« Partie précédente : … ») pendant la nouvelle partie", { m, debuts: recus.debuts });
    ok(!err.length, "relance rapide : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 6. aperçu admin (décembre 2026) : rien n'est envoyé ; blindages ; immersion ; vers ; paysage ; fluidité ; mémoire
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2026-12-10T10:00:00", mobile: true, session: { role: "admin" }, jusqua: 202611, admin: true, palier: 0 });
    await T(p, async () => { apercuMJ(202706); await new Promise(r => setTimeout(r, 1500)); });
    const btn = await p.$(".mj-apercu [data-mj-croiseur]"); ok(!!btn, "aperçu admin de juin : la carte du croiseur avec son bouton");
    if (btn) { await btn.click(); await p.waitForSelector(".cr-intro.on", { timeout: 8000 }).catch(() => null);
      const it = await T(p, () => document.querySelector(".cr-intro").textContent);
      ok(/aperçu : rien n'est envoyé/.test(it) && /commandant masqué/.test(it) && /vers des sables/.test(it), "aperçu : l'intro dit que rien n'est envoyé, et propose d'essayer 🎭 le commandant masqué et 🪱 les vers des sables (éteints par défaut)", it.slice(-200));
      ok(await T(p, () => __CR_DRAPEAUX.CR_IMMERSION === false && __CR_DRAPEAUX.CR_INCURSION === false && !document.querySelector("[data-cr-imm]").checked && !document.querySelector("[data-cr-inc]").checked), "🎭 immersion et 🪱 vers des sables : éteints (en attente de Théo)");
      await cap(p, "11-apercu-intro");
      await p.click(".cr-go"); await p.waitForTimeout(500);
      const am = await T(p, () => __CR().amis.map(a => (a.or ? "1er:" : "") + a.nom)); ok(am.length === 1 && /^1er:Pilote [ABC]$/.test(am[0]), "aperçu : le fantôme est le 1er des pilotes inventés (joués par les pilotes automatiques)", am);
      ok(await T(p, () => __CR().S.var === 0), "aperçu, case non cochée : pas de vers");
      // les 4 blindages : la couleur du croiseur pour tous (palier 1 à 4)
      for (const k of [1, 2, 3, 4]) { await aller(p, 70 + k * 9, 900, k); await T(p, () => document.querySelector(".cr-msg").classList.remove("on")); await cap(p, "12-blindage-" + k); }
      ok(await T(p, () => __CR().palier === 4), "les blindages : le croiseur change de couleur (captures 12-blindage-1 à 4)");
      // paysage sur un téléphone : on demande de tourner, le jeu attend
      await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(600);
      const pay = await T(p, async () => { const t0 = __CR().S.t; await new Promise(r => setTimeout(r, 800)); return { vis: getComputedStyle(document.querySelector(".cr-tourne")).display !== "none", txt: document.querySelector(".cr-tourne").textContent, arret: __CR().S.t - t0 === 0 }; });
      ok(pay.vis && /Tourne ton téléphone en hauteur/.test(pay.txt) && pay.arret, "en paysage sur un téléphone : « 📱 Tourne ton téléphone en hauteur », le jeu attend", pay);
      await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(400);
      await T(p, () => { __CR().palier = 0; __CR().couches = {}; __CR().lut = {}; });
      // fluidité : 30 s de jeu en vrai (phase « tout à la fois » puis surcharge), puis 30 s avec le processeur ralenti ×4 ; le doigt est un geste
      // très simple (un va-et-vient) pour ne mesurer que le jeu lui-même (le pilote automatique calcule beaucoup : il fausserait la mesure)
      await T(p, () => { __CR_ALLER(108); const J = __CR(); J.S.vies = 999; J.sansGarde = true; J.auto = S => [Math.round(180 + 110 * Math.sin(S.t / 70)), 540]; window.__IPS = []; let d = 0; const f = t => { if (d) __IPS.push(t - d); d = t; if (__CR()) requestAnimationFrame(f); }; requestAnimationFrame(f); });
      const mesurer = t0 => T(p, t0 => { const v = __IPS.slice(), d = (performance.now() - t0) / 1000, lents = v.filter(x => x > 50).length;
        return { images: v.length, secondes: +d.toFixed(1), ips: +(v.length / d).toFixed(1), lents, pire: Math.round(Math.max(...v)), definition: __CR().qual, coutMs: +__CR().cout.toFixed(2), t: Math.round(__CR().S.t / 60) }; }, t0);
      const depart = () => T(p, () => (__IPS.length = 0, performance.now()));
      const D1 = RAPIDE ? 10000 : 30000;
      let t0 = await depart(); await p.waitForTimeout(D1); const m1 = await mesurer(t0);
      ok(m1.ips >= 50 && m1.lents <= m1.images * .03, "fluidité (processeur normal, " + D1 / 1000 + " s de jeu, phases 6 puis surcharge) : " + m1.ips + " images/s, " + m1.coutMs + " ms de calcul par image", m1);
      const cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 }); t0 = await depart(); await p.waitForTimeout(D1); const m2 = await mesurer(t0);
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
      ok(m2.secondes >= D1 / 1000 - 1 && m2.ips >= 45 && m2.lents <= Math.max(2, m2.images * .002), "fluidité (processeur ralenti ×4, téléphone moyen, " + D1 / 1000 + " s) : " + m2.ips + " images/s, " + m2.lents + " images de plus de 50 ms (pire " + m2.pire + " ms), définition ×" + m2.definition, m2);
      // une longue partie : la mémoire ne grossit pas
      const mem = async () => { await cdp.send("HeapProfiler.collectGarbage"); const h = await cdp.send("Runtime.getHeapUsage"); const J = await T(p, () => ({ t: Math.round(__CR().S.t / 60), lut: Object.keys(__CR().lut).length, couches: Object.keys(__CR().couches).length, tr: __CR().S.tr.length })); return Object.assign({ mo: +(h.usedSize / 1048576).toFixed(1) }, J); };
      await cdp.send("HeapProfiler.enable"); const a0 = await mem(); await p.waitForTimeout(RAPIDE ? 30000 : 90000); const a1 = await mem();
      ok(a1.t - a0.t >= (RAPIDE ? 25 : 80) && a1.lut <= 40 && a1.couches <= 12 && a1.mo - a0.mo < 8, "longue partie (" + (RAPIDE ? 30 : 90) + " s de plus, " + a0.t + " → " + a1.t + " s de jeu) : mémoire " + a0.mo + " → " + a1.mo + " Mo, " + a1.lut + " dessins gardés (pas de fuite)", { a0, a1 });
      await T(p, () => { window.__CR_PILOTE(null); const J = __CR(); J.S.fin = true; }); await p.waitForTimeout(1500);
      const t = await T(p, () => (document.querySelector(".cr-msg.fin") || {}).textContent || "");
      ok(recus.parties.length === 0 && recus.etat === 0 && recus.debuts === 0 && /Aperçu/.test(t), "aperçu : rien n'est envoyé (ni départ, ni score, ni demande de fantômes)", { parties: recus.parties.length, etat: recus.etat, debuts: recus.debuts });
      // 🎭 l'immersion (à valider) : le commandant masqué parle à chaque phase
      await p.click(".cr-rejouer"); await p.waitForTimeout(200);
      await T(p, () => { __CR_IMM(true, false); }); await aller(p, 43.6, 1000);
      const imm = await T(p, () => (document.querySelector(".cr-msg") || {}).innerHTML || "");
      ok(/cr-cmd/.test(imm) && /Allumez les rayons/.test(imm), "🎭 immersion cochée : le commandant masqué parle à chaque phase (« Assez joué. Allumez les rayons. »)", imm.slice(0, 200));
      await cap(p, "13-immersion");
      // 🪱 les vers des sables (à valider) : la planète de sable, les vers avalent les tirs
      await T(p, () => { __CR_IMM(false, true); const J = __CR(); J.S.fin = true; }); await p.waitForTimeout(400); await p.click(".cr-rejouer"); await p.waitForTimeout(200);
      ok(await T(p, () => __CR().S.var === 1), "🪱 vers des sables cochés (aperçu) : la partie se joue avec les vers");
      await aller(p, 15.9, 1500); const vers = await T(p, () => ({ v: __CR().S.ve.length }));
      await cap(p, "14-vers-des-sables");
      ok(vers.v >= 1, "🪱 un ver des sables surgit et traverse l'écran", vers);
      await T(p, () => fermerCroiseur()); ok(recus.parties.length === 0, "aperçu : fermer n'envoie rien non plus"); }
    ok(!err.length, "aperçu : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 6 bis. animations réduites : pas de secousse ni de flash
  { const { ctx, p, err } = await ouvrir(b, { quand: "2026-12-10T10:00:00", mobile: true, session: { role: "admin" }, jusqua: 202611, admin: true, reduit: true });
    await T(p, async () => { apercuMJ(202706); await new Promise(r => setTimeout(r, 1500)); }); await p.click(".mj-apercu [data-mj-croiseur]"); await p.waitForSelector(".cr-intro.on", { timeout: 8000 }); await p.click(".cr-go"); await p.waitForTimeout(300);
    const r = await T(p, async () => { const J = __CR(); J.S.inv = 0; const v0 = J.S.vies; let max = 0; for (let i = 0; i < 400 && J.S.vies === v0; i++) { await new Promise(r => setTimeout(r, 20)); max = Math.max(max, J.secousse, J.flash); } await new Promise(r => setTimeout(r, 100)); return { reduit: J.reduit, touche: J.S.vies < v0, max: Math.max(max, J.secousse, J.flash) }; });
    ok(r.reduit && r.touche && r.max <= 0, "« animations réduites » : touché sans secousse ni flash", r);
    ok(!err.length, "animations réduites : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 7. le moteur du serveur est celui de l'appli (dépôt privé à côté)
  { const RAC = process.env.APP_SCRIPTS || path.join(__dirname, "..", "..", "app_scripts"), f = path.join(RAC, "versus", "Croiseur.js");
    if (fs.existsSync(f)) { const bloc = t => { const a = t.indexOf("/* 🚀 <<MOTEUR-CROISEUR"), z = t.indexOf("/* MOTEUR-CROISEUR>> */"); return a >= 0 && z > a ? t.slice(a, z) : null; };
      const sv = bloc(fs.readFileSync(f, "utf8")), ap = bloc(fs.readFileSync(path.join(__dirname, "..", "js", "26-croiseur.js"), "utf8"));
      ok(!!sv && sv === ap, "le serveur rejoue avec EXACTEMENT le même moteur que l'appli (bloc « MOTEUR-CROISEUR » identique)"); }
    else console.log("IGNORÉ : dépôt privé introuvable, moteur du serveur non comparé"); }
  await b.close(); console.log("\nCaptures : " + OUT); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
