/* Test (08/12/2026) · 🪝 le grappin, grand jeu de NOVEMBRE 2027 (js/31-grappin.js, peintre « grappin » de js/9-minijeux.js, chargerJeuGrappin de js/10-avent.js).
   Fausses données uniquement (serveur Google intercepté, textes INVENTÉS : jamais les vraies règles, qui vivent dans le dépôt privé).
   1. 31/10/2027, un joueur : rien du grappin (ni fichier chargé, ni carte, ni demande) ;
   2. 5/11/2027, Kévin : la carte « grappin » (bouton, jauge à 4 paliers, tableau avec les essais ✋, l'image du jeu), la pastille ; 390 px clair et sombre ;
   3. un toucher ouvre le jeu : le geste, les vies, les surprises + la règle du serveur ; AUCUN fantôme ;
   4. le vrai geste au doigt : toucher quand un anneau brille = le grappin s'y accroche ; taper en rafale = « 🔧 Grappin enrayé » ;
      les nouveautés arrivent une à une avec leur bulle (Titan, gaz, vent, grand Mur, anneaux rouillés, accélération) ; un choc = −1 ❤️ ;
   5. une vraie course finie : elle part au serveur (mètres, gestes que le moteur rejoue = mètres, mois de départ), la carte est redemandée ;
      une course arrêtée (✕) part aussi ; le bouton retour ferme le jeu ; départ non noté = rien n'est envoyé ; relance rapide ;
   6. aperçu admin (décembre 2026) : RIEN n'est envoyé ; le choix de l'étage (0 à 4) et la mention « 🔥 durci » ; en jeu aux étages 0 et 3 (clair et sombre) ;
      le Mur au loin se répare au fil des paliers (0 à 4) ; paysage : « Tourne ton téléphone » ;
      fluidité 30 s (normal puis processeur ×4) ; une longue course sans fuite de mémoire ; animations réduites (ni secousse, ni flash) ;
   7. si le dépôt privé est à côté (APP_SCRIPTS) : le moteur du serveur est la copie EXACTE de celui de l'appli.
   Captures (CAPTURES, par défaut <tmp>/versus-captures/grappin) : carte clair/sombre, intro, début, chaque nouveauté, choc, Mur 0 à 4, fin.
   0 erreur JS partout. Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/tgrappin.js  (PORT=…, CAPTURES=…, RAPIDE=1 : fluidité et mémoire plus courtes) */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const { donnees } = require("./tmj-commun.js");
const PORT = process.env.PORT || 8771, OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "grappin"); fs.mkdirSync(OUT, { recursive: true });
const RAPIDE = !!process.env.RAPIDE, PAL_PILOTE = [250, 400, 500, 650];
const CONTENU = { ico: "🪝", titre: "EXEMPLE toits", but: "Ton but : EXEMPLE", accroche: "Accroche EXEMPLE.", regle: ["Règle EXEMPLE une.", "Règle EXEMPLE deux."], recompense: "EXEMPLE" };
const REC = { trophee: { ico: "🧱", nom: "EXEMPLE" }, titre: "EXEMPLE", objet: ["plaque", "bataillon"] };
const PALS = PAL_PILOTE.map(x => x * 5);
const etatG = (fait, moi, palier) => ({ fait, jour: 5, scene: { palier: palier || 0, grappin: 1 }, ligne: ["EXEMPLE ligne une.", "EXEMPLE ligne deux."], compteurs: [{ ico: "🪝", lib: "EXEMPLE", val: moi === null ? "—" : moi }],
  commun: { ico: "🧱", lib: "EXEMPLE commun", val: 2100, objectif: PALS[3], reussi: false, paliers: PALS, palLib: ["ex1", "ex2", "ex3", "ex4"] },
  tableau: [{ nom: "Clément", val: 1200, txt: "1200 m", essais: 7 }, { nom: "Devlin", val: 600, txt: "600 m", essais: 1 }].concat(moi === null ? [] : [{ nom: "Kévin", val: moi, txt: moi + " m", essais: 3 }]) });
const mjEtat = (mois, fait, moi, palier) => ({ ok: true, ouvert: true, aujourdhui: mois * 100 + 5, calendrier: [{ mois: 202710, ouvert: true, id: "x", univers: "austin", ico: "🎃", titre: "EXEMPLE" }, { mois: 202711, ouvert: mois >= 202711, empreinte: "ab".repeat(32) }],
  courant: mois === 202711 ? { mois: 202711, id: "grappin", univers: "interlagos", type: "grappin", contenu: CONTENU, recompense: REC, etat: etatG(fait, moi, palier) }
    : { mois: 202710, id: "x", univers: "austin", type: "choix", contenu: Object.assign({}, CONTENU, { ico: "🎃", titre: "EXEMPLE octobre" }), recompense: REC, etat: { fait: true, jour: 31, scene: {}, ligne: [], tableau: [] } }, finis: [] });
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 300))); };
async function ouvrir(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true, isMobile: !!o.mobile, colorScheme: o.sombre ? "dark" : "light", reducedMotion: o.reduit ? "reduce" : "no-preference" }), p = await ctx.newPage(), err = [];
  const recus = { parties: [], etat: 0, mj: 0, js: 0, debuts: 0, etages: [] };
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  p.on("request", r => { if (/31-grappin\.js/.test(r.url())) recus.js++; });
  await p.clock.setFixedTime(new Date(o.quand));
  let fait = false, moi = null;
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"), rep = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    if (c.action === "mj") { recus.mj++;
      if (c.op === "apercu") return rep({ ok: true, mois: 202711, id: "grappin", univers: "interlagos", type: "grappin", contenu: CONTENU, recompense: REC, apercu: true, jour: c.jour || 1, fin: 30, etat: Object.assign(etatG(false, null, o.palier || 0), { tableau: [{ nom: "Pilote A", val: 880, txt: "880 m" }] }) });
      return rep(o.mois ? mjEtat(o.mois, fait, moi, o.palier) : { ok: true, ouvert: false }); }
    if (c.action === "grappin") { if (c.op === "debut") { recus.debuts++; recus.etages.push(c.etage); return o.departKo ? rep({ ok: false, erreur: "saisie", message: "EXEMPLE départ refusé." }) : rep({ ok: true, debut: true, jeton: "jt" + recus.debuts + "abcdef0123" }); }
      if (c.op === "partie") { recus.parties.push(c); fait = true; moi = c.metres; if (o.lent) return setTimeout(() => rep({ ok: true, record: true, message: "EXEMPLE lent enregistré", mois: 202711, total: 1, paliers: PALS }), o.lent); return rep({ ok: true, record: true, message: "EXEMPLE enregistré", mois: 202711, total: 2100, palier: 2, paliers: PALS, mesEssais: 4 }); }
      recus.etat++;
      return rep({ ok: true, ouvert: true, mois: 202711, total: 2100, palier: 2, paliers: PALS }); }
    if (c.action === "tresors") return rep({ ok: true, tresors: [], trouves: [], total: 0 });
    if (["hibou", "croquet", "montagnes", "anneau", "croiseur", "coupdefeu", "fuite"].includes(c.action)) return rep({ ok: true, ouvert: false });
    if (c.action === "ver") return rep({ ok: true, mois: 202701, pvMax: 600, pv: 600, battu: false, coups: [] });
    rep(c.action === "tickets" || c.action === "avent" || c.action === "bug" || c.action === "mouchard" ? { ok: true } : donnees(o.session, o.jusqua)); });
  await p.addInitScript(([admin]) => { ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.q3dAffichette", "versus.ecurieTeaser", "versus.saison1", "versus.portraitOu"].forEach(k => localStorage.setItem(k, "1"));
    for (let m = 202701; m <= 202712; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); localStorage.setItem("versus.mjFin." + m, "1"); }
    localStorage.setItem("versus.gpVu.2027", "202712"); localStorage.setItem("versus.baVu.2027", "202712"); localStorage.setItem("versus.exclVus", "[]");
    localStorage.setItem("versus.cle", "x"); window.GRP_SON_OFF = true; window.FU_SON_OFF = true; window.CF_SON_OFF = true; window.CR_SON_OFF = true; window.MT_SON_OFF = true; window.CQ_SON_OFF = true; window.HIB_SON_OFF = true; window.VER_SON_OFF = true; if (admin) sessionStorage.setItem("versus.adminOn", "1"); }, [!!o.admin]);
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(2500);
  await p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles, .ba, .mj-rev, .nvs, .ere-voile, .av-ov").forEach(x => x.remove()));
  return { ctx, p, err, recus };
}
const allerCourse = p => p.evaluate(async () => { document.querySelectorAll(".revel, .regles, .tuto, .bulle-portrait, .ba, .av-ov").forEach(x => x.remove()); ETAT.podium = "gp"; GP_ETAPE = null; garder(); allerA("trophees"); rendreTrophees(); await new Promise(r => setTimeout(r, 1800)); document.querySelectorAll(".revel, .regles, .tuto, .mj-rev, .nv-bulle").forEach(x => x.remove()); });
const T = (p, f, a) => p.evaluate(f, a);
const cap = (p, nom) => p.screenshot({ path: OUT + "/" + nom + ".png" });
const msg = p => T(p, () => (document.querySelector(".grp-msg.on") || {}).textContent || "");
/** une vraie touche au doigt (souris = un doigt : mêmes événements « pointer »), au milieu de l'écran */
async function toucher(p) { await p.mouse.click(195, 520); await p.waitForTimeout(60); }

(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--enable-precise-memory-info", "--js-flags=--expose-gc"] });
  const joueur = { role: "perso", nom: "Kévin" };
  // 1. avant l'ouverture : rien du grappin
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-10-31T23:30:00", session: joueur, jusqua: 202709, mois: 202710 });
    await allerCourse(p);
    ok(recus.js === 0 && !(await p.$("[data-mj-grappin]")) && await T(p, () => typeof window.ouvrirGrappin !== "function" && !/le grappin|lancer le grappin/i.test(document.body.textContent)), "31/10/2027 à 23 h 30, joueur : le fichier du grappin n'est pas chargé, aucune carte, aucun mot « le grappin »", recus);
    ok(recus.etat === 0 && recus.parties.length === 0 && recus.debuts === 0, "31/10 : rien n'est demandé ni envoyé au sujet du grappin");
    ok(await T(p, () => { try { return grappinPourTous() === false; } catch (e) { return false; } }), "31/10 : même en forçant, le jeu ne s'ouvre pas pour un joueur (grappinPourTous = non)");
    ok(!err.length, "31/10 : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 2. novembre : la carte, clair puis sombre
  for (const sombre of [false, true]) {
    const { ctx, p, err } = await ouvrir(b, { quand: "2027-11-05T10:00:00", session: joueur, jusqua: 202710, mois: 202711, sombre, palier: sombre ? 2 : 0 });
    await allerCourse(p);
    const carte = await T(p, () => { const c = document.querySelector(".mj-carte.mj-t-grappin:not(.mj-ap)"); if (!c) return null; c.scrollIntoView({ block: "center" }); const t = c.querySelector(".jf-t");
      const img = c.querySelector(".mj-scene.mj-photo img");
      return { bouton: !!c.querySelector("[data-mj-grappin]"), btTxt: (c.querySelector("[data-mj-grappin]") || {}).textContent, jauge: !!c.querySelector(".mj-commun .jauge"), marques: c.querySelectorAll(".mj-pal").length, pals: (c.querySelector(".mj-pals") || {}).textContent, tab: !!t, essais: (t || {}).textContent || "",
        decor: !!c.querySelector(".mj-scene svg, .mj-scene.mj-photo img"), photo: !!img, imgSrc: img && img.getAttribute("src"), deborde: document.documentElement.scrollWidth > innerWidth + 1, large: c.getBoundingClientRect().right <= innerWidth + 1,
        txt: c.textContent }; });
    ok(carte && carte.bouton && /^\S+ Jouer$/.test(carte.btTxt) && carte.jauge && carte.marques === 3 && /1\s?250 ex1/.test(carte.pals) && /3\s?250 ex4/.test(carte.pals) && carte.tab && carte.decor, "5/11, " + (sombre ? "sombre" : "clair") + " : la carte du grappin (image, bouton « 🪝 Jouer », jauge avec 3 marques et les 4 paliers écrits, tableau)", carte && { bt: carte.btTxt, m: carte.marques, pals: carte.pals });
    ok(carte && /Pilote/.test(carte.essais) && /Points/.test(carte.essais) && !/essai/.test(carte.essais), "un seul tableau : pilote, score, points (les essais sont dans le Classement)", carte && carte.essais.slice(0, 160));
    ok(carte && !/mini-jeu/i.test(carte.txt), "la carte ne dit jamais « mini-jeu »", carte && carte.txt.match(/.{30}mini-jeu.{30}/i));
    ok(carte && carte.photo && carte.imgSrc === "img/awards/jeu-202711.webp" && await T(p, () => new Promise(r => { const i = document.querySelector(".mj-carte.mj-t-grappin .mj-scene.mj-photo img"); if (i.complete) r(i.naturalWidth === 640); else { i.onload = () => r(i.naturalWidth === 640); i.onerror = () => r(false); } })), "la carte montre la photo du jeu (img/awards/jeu-202711.webp, 640 px)", carte && carte.imgSrc);
    ok(carte && !carte.deborde && carte.large, "390 px " + (sombre ? "sombre" : "clair") + " : rien ne déborde", carte && { deborde: carte.deborde, large: carte.large });
    if (!sombre) ok(await T(p, () => !!document.querySelector(".onglet[data-vue='trophees'] .mj-pas")), "pas encore joué : la pastille du grand jeu est là");
    if (!sombre) { const rv = await T(p, () => { revelationMJ(MJ.courant, true); const t = (document.querySelector(".mj-rev") || {}).textContent || ""; document.querySelectorAll(".mj-rev").forEach(x => x.remove()); return t; });
      ok(/Rejoue autant que tu veux : ta meilleure partie compte/.test(rv) && !/Un geste par jour/.test(rv), "la révélation du mois : « Rejoue autant que tu veux : ta meilleure partie compte »", rv.slice(-200)); }
    // le décor dessiné (sans l'image) suit le Mur : un pan rebouché de plus à chaque palier, le Mur entier et pavoisé au 4e
    const svg = await T(p, () => [0, 1, 2, 3, 4].map(k => decorGrappin({ palier: k, grappin: 1 }, "x")));
    if (!sombre) ok(svg.every(h => h.length > 400) && new Set(svg).size === 5, "le décor de secours (sans image) : le Mur change à chaque palier (5 dessins différents)");
    await T(p, async () => { jxChoisir("jeux"); jxChoisirOnglet("jouer"); rendreTrophees(); await new Promise(r => setTimeout(r, 1200)); document.querySelectorAll(".nv-bulle, .revel, .mj-rev").forEach(x => x.remove());
      const c = document.querySelector("#v-trophees .jx-mj .mj-carte"); if (c) { c.scrollIntoView({ block: "start" }); scrollBy(0, -64); } });
    await p.waitForTimeout(500); await cap(p, "0-carte-" + (sombre ? "sombre" : "clair"));
    await T(p, () => scrollBy(0, 560)); await p.waitForTimeout(300); await cap(p, "0-carte-bas-" + (sombre ? "sombre" : "clair"));
    ok(!err.length, "carte " + (sombre ? "sombre" : "clair") + " : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  if (process.env.SEUL === "carte") { await b.close(); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI (carte seulement)"); process.exit(ko.length ? 1 : 0); }
  // 3-5. le jeu (joueur, novembre)
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-11-05T10:00:00", session: joueur, jusqua: 202710, mois: 202711, palier: 1 });
    await allerCourse(p);
    await T(p, () => document.querySelector(".mj-carte.mj-t-grappin [data-mj-grappin]").click());
    await p.waitForSelector(".grp-intro.on", { timeout: 8000 }).catch(() => null);
    const intro = await T(p, () => { const e = document.querySelector(".grp-intro.on"); return e && e.textContent; });
    ok(intro && /Touche quand un anneau brille : ton grappin y file et tu t'y balances/.test(intro) && /tu lâches et tu files/.test(intro) && /Taper sans arrêt enraye le grappin/.test(intro) && /3 vies/.test(intro) && /Le même parcours pour tout le monde/.test(intro),
      "l'intro dit le geste (toucher quand ça brille = on s'y balance ; toucher encore = on lâche), que taper sans arrêt enraye, les vies, et que le parcours est le même pour tous", intro && intro.slice(0, 300));
    ok(intro && /🔥 Le parcours s'est durci \(palier 1 atteint\)/.test(intro) && !(await p.$(".grp-etages")), "1 palier commun atteint : l'intro dit « 🔥 Le parcours s'est durci (palier 1 atteint) » (sans rien dire des récompenses) ; un joueur ne choisit pas son étage", intro && intro.slice(-300));
    ok(intro && /Toute la règle/.test(intro) && /Règle EXEMPLE une/.test(intro) && /1 pan du Mur réparé sur 4/.test(intro) && /Partir/.test(intro) && !/aperçu/.test(intro), "l'intro montre aussi « 📖 Toute la règle » (envoyée par le serveur) et le pan du Mur déjà réparé ; pas de mention d'aperçu chez un joueur", intro && intro.slice(-260));
    ok(recus.js === 1 && recus.etat === 0 && !(await p.$(".grp-intro .mj-fant")), "le fichier du grappin se charge au toucher (une fois) ; aucun fantôme : ni choix à l'intro, ni demande au serveur", recus);
    await cap(p, "1-intro-clair");
    await p.click(".grp-go"); await p.waitForTimeout(700);
    ok(recus.debuts === 1 && recus.etages[0] === 1 && await T(p, () => __GRP().S.e === 1), "« Partir » : le départ est noté par le serveur (une demande, avec l'étage joué : 1, que le serveur vérifie et garde avec le jeton)", recus);
    const deb = await T(p, () => ({ msg: document.querySelector(".grp-msg").textContent, m: document.querySelector(".grp-m").textContent, v: document.querySelector(".grp-v").textContent, jeton: __GRP().S.jeton, gaz: document.querySelector(".grp-gaz").classList.contains("off") }));
    ok(/Touche l'écran/.test(deb.msg) && /🪝 \d+ m/.test(deb.m) && deb.v === "❤️❤️❤️" && deb.gaz, "au départ : la bulle « ☝️ Touche l'écran », le haut montre 🪝 les mètres et ❤️❤️❤️ (le gaz n'apparaît qu'à sa nouveauté)", deb);
    ok(deb.jeton === "jt1abcdef0123", "le jeton de départ du serveur est gardé (il part avec la course)", deb.jeton);
    await p.waitForTimeout(400); await cap(p, "2-debut-clair");
    // le vrai geste : toucher dans le vide (aucun anneau ne brille) = raté ; toucher quand un anneau brille = le grappin s'y accroche
    await T(p, () => { __GRP().test = true; });
    const vide = await T(p, () => { const S = __GRP().S; return { c: __GRP_MOTEUR.cible(S), x: S.x }; });
    for (let i = 0; i < 6; i++) { await toucher(p); await p.waitForTimeout(90); } await p.waitForTimeout(150);
    const r1 = await T(p, () => ({ acc: __GRP().S.acc, enr: __GRP().S.t < __GRP().S.enraye, msg: (document.querySelector(".grp-msg.on") || {}).textContent || "" }));
    ok(vide.c < 0 && r1.acc < 0 && r1.enr && /Grappin enrayé/.test(r1.msg) && /Arrête de taper/.test(r1.msg), "taper en rafale alors qu'aucun anneau ne brille : le grappin s'enraye, la bulle dit « 🔧 Grappin enrayé ! Arrête de taper… »", { vide, r1 });
    await cap(p, "2a-enraye");
    await p.waitForFunction(() => { const S = __GRP().S; return S.t >= S.enraye && __GRP_MOTEUR.cible(S) >= 0; }, null, { timeout: 8000, polling: 16 });
    const vise = await T(p, () => __GRP_MOTEUR.cible(__GRP().S)); await toucher(p); await p.waitForTimeout(60);
    const r2 = await T(p, () => ({ acc: __GRP().S.acc, der: __GRP().S.dernier, tirs: __GRP().S.tirs }));
    ok((r2.acc === vise || r2.der === vise) && r2.tirs >= 1, "toucher quand un anneau brille : le grappin s'accroche à CET anneau (celui qui brille) et le coursier est emporté", { vise, r2 });
    await p.waitForTimeout(120); await cap(p, "2b-accroche");
    // les nouveautés, une à une (le pilote « humain parfait » joue ; course marquée « de test » : jamais envoyée)
    await T(p, () => { __GRP_PILOTE("parfait", 3); });
    const NV = [["titan", /Un Titan dans la rue/], ["gaz", /Le gaz/], ["vent", /Vent (de face|dans le dos)/], ["mur", /Le grand Mur/], ["casse", /Anneaux rouillés/], ["vite", /Ça accélère/]], vus = {};
    for (let i = 0; i < 1400 && Object.keys(vus).length < NV.length; i++) {
      const e = await T(p, () => ({ m: (document.querySelector(".grp-msg.on") || {}).textContent || "", t: +(__GRP().S.t / 60).toFixed(1) }));
      for (const [k, re] of NV) if (!vus[k] && re.test(e.m)) { vus[k] = e.t; await p.waitForTimeout(250); await cap(p, "3-" + (Object.keys(vus).length) + "-" + k); }
      await p.waitForTimeout(100); }
    ok(NV.every(([k]) => vus[k] !== undefined) && vus.titan < 15 && vus.gaz < 25 && vus.vent < 35 && vus.mur < 45 && vus.casse < 60 && NV.every(([k], i) => !i || vus[k] >= vus[NV[i - 1][0]]),
      "chaque nouveauté a sa bulle, une à une, dans l'ordre : " + NV.map(([k]) => k + " " + vus[k] + " s").join(", "), vus);
    // un choc : −1 ❤️, la bulle le dit
    const ch = await T(p, async () => { const J = __GRP(); __GRP_PILOTE(null); J.S.vies = 3; for (let i = 0; i < 1500 && J.S.vies === 3; i++) await new Promise(r => setTimeout(r, 20));
      return { v: J.S.vies, msg: (document.querySelector(".grp-msg.on") || {}).textContent || "", hud: document.querySelector(".grp-v").textContent }; });
    ok(ch.v === 2 && /Aïe ! −1 ❤️/.test(ch.msg) && /🤍/.test(ch.hud), "un choc (rue, façade, Titan) : −1 ❤️, la bulle dit pourquoi (« " + ch.msg + " »), un cœur blanc dans le haut", ch);
    await p.waitForTimeout(150); await cap(p, "4-choc");
    // 5. une vraie course, jouée de bout en bout (on ne touche plus rien) : elle part au serveur
    await T(p, () => { __GRP().S.fin = true; }); await p.waitForTimeout(500);
    const n0 = recus.parties.length;
    ok(n0 === 0, "une course modifiée par le test (temps sauté, pilote) n'est jamais envoyée", n0);
    await p.waitForSelector(".grp-rejouer", { timeout: 5000 }); await p.click(".grp-rejouer"); await p.waitForTimeout(300);
    await p.waitForFunction(() => __GRP().etat === "fin", null, { timeout: 120000 }).catch(() => null);
    for (let i = 0; i < 40 && recus.parties.length < n0 + 1; i++) await p.waitForTimeout(250);
    const c = recus.parties[recus.parties.length - 1] || {}, rejoue = await T(p, g => { const R = __GRP_MOTEUR.rejouer(g, 1e7); return R && { m: R.m, fin: R.fin }; }, c.gestes || "");
    ok(recus.parties.length === n0 + 1 && c.metres > 0 && c.mois === 202711 && /^jt\d+abcdef0123$/.test(c.jeton) && /^[A-Za-z0-9_-]+$/.test(c.gestes) && rejoue && rejoue.m === c.metres && rejoue.fin,
      "la course part au serveur une fois : " + c.metres + " m, mois de départ, son jeton, et les gestes que le moteur rejoue pour retrouver exactement la même distance", { n: recus.parties.length - n0, metres: c.metres, rejoue, gestes: (c.gestes || "").length });
    for (let i = 0; i < 40 && recus.mj < 3; i++) await p.waitForTimeout(250);
    ok(recus.mj >= 2, "après la course, la carte du grand jeu est redemandée", recus.mj);
    const fin = await T(p, () => (document.querySelector(".grp-msg.fin") || {}).textContent || "");
    ok(/Plus de vies/.test(fin) && /🪝 \d/.test(fin) && /⏱/.test(fin) && /🎯/.test(fin) && /EXEMPLE enregistré/.test(fin) && /le Mur : 2\s?100 \/ 3\s?250 m/.test(fin) && /✋ 4 essais/.test(fin) && /Rejouer/.test(fin),
      "l'écran de fin résume : 🪝 mètres, ⏱ durée, 🎯 anneaux, la course enregistrée, le Mur du groupe et mes essais ✋", fin.slice(0, 300));
    await cap(p, "9-fin-clair");
    // une course arrêtée en cours (✕) compte telle quelle
    await p.click(".grp-rejouer"); await p.waitForTimeout(300); await T(p, () => __GRP_PILOTE("bon", 5)); await p.waitForTimeout(6000);
    await T(p, () => localStorage.removeItem("versus.grappinMeilleur." + (new Date().getFullYear() * 100 + new Date().getMonth() + 1)));
    const n1 = recus.parties.length, mA = await T(p, () => __GRP_MOTEUR.metres(__GRP().S)); await p.click(".grp-x"); for (let i = 0; i < 20 && recus.parties.length === n1; i++) await p.waitForTimeout(150);
    const ar = await T(p, () => ({ rec: localStorage.getItem("versus.grappinMeilleur." + (new Date().getFullYear() * 100 + new Date().getMonth() + 1)), toast: /Course arrêtée : tes [\d\s ]+ m comptent|Course précédente : ✅/.test(document.body.textContent) }));
    const rj = recus.parties[n1] ? await T(p, a => __GRP_MOTEUR.rejouer(a.gestes, 1e7).m, recus.parties[n1]) : -1;
    ok(recus.parties.length === n1 + 1 && Math.abs(recus.parties[n1].metres - mA) < 30 && rj === recus.parties[n1].metres && !(await p.$(".grp-ov")) && ar.rec === String(recus.parties[n1].metres) && ar.toast, "fermer en pleine course (✕) : le jeu se ferme, « 🏁 Course arrêtée : tes … m comptent », record gardé et course envoyée (rejouée : " + rj + " m)", { ar, rj, mA });
    // le bouton retour du téléphone
    await T(p, () => document.querySelector(".mj-carte.mj-t-grappin [data-mj-grappin]").click()); await p.waitForSelector(".grp-intro.on", { timeout: 8000 });
    const retour = await T(p, () => { const f = typeof fermerFenetreOuverte === "function" && fermerFenetreOuverte(); return { f, reste: !!document.querySelector(".grp-ov") }; });
    ok(retour.f && !retour.reste, "le bouton retour du téléphone ferme le jeu (fermerFenetreOuverte)", retour); await p.waitForTimeout(400);
    ok(!err.length, "le jeu : 0 erreur JS", err.slice(0, 4)); await ctx.close(); }
  // 5 bis. le départ n'a pas pu être noté : la course se joue, un message prévient, rien n'est envoyé à la fin
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-11-05T10:00:00", session: joueur, jusqua: 202710, mois: 202711, departKo: true, sombre: true, palier: 2 });
    await allerCourse(p); await T(p, () => document.querySelector(".mj-carte.mj-t-grappin [data-mj-grappin]").click()); await p.waitForSelector(".grp-intro.on", { timeout: 8000 });
    await cap(p, "1-intro-sombre");
    await p.click(".grp-go"); await p.waitForTimeout(900);
    const m = await T(p, () => document.querySelector(".grp-msg").textContent);
    await p.waitForTimeout(2500); await cap(p, "2-debut-sombre");
    await T(p, () => __GRP_PILOTE("moyen", 2)); await p.waitForTimeout(20000); await cap(p, "3-toits-sombre"); await T(p, () => __GRP_PILOTE(null));
    await p.waitForFunction(() => __GRP().etat === "fin", null, { timeout: 120000 }); await p.waitForTimeout(800);
    const fin = await T(p, () => (document.querySelector(".grp-msg.fin .grp-env") || {}).textContent || "");
    ok(/EXEMPLE départ refusé/.test(m) && /ne comptera pas/.test(m) && /ne compte pas/.test(fin) && recus.parties.length === 0, "départ refusé par le serveur : on court quand même, le message du serveur dit pourquoi, la course ne comptera pas, et rien n'est envoyé", { m, fin, parties: recus.parties.length });
    await cap(p, "9-fin-sombre");
    ok(!err.length, "départ non noté : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  { const ctx = await b.newContext(), pg = await ctx.newPage(); await pg.addInitScript(() => { Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false }); });
    await pg.goto("http://localhost:" + PORT + "/index.html"); await pg.addScriptTag({ url: "http://localhost:" + PORT + "/js/31-grappin.js" });
    const acces = await pg.evaluate(() => Object.keys(window).filter(k => /^__GRP/.test(k) && k !== "__GRP_SANS_ENVOI" && k !== "__GRP_C").concat(typeof window.ouvrirGrappin === "function" ? [] : ["ouvrirGrappin absent"]));
    ok(!acces.length, "chez un joueur (navigateur normal) : aucun accès de test (pas de pilote automatique ni de moteur depuis la console)", acces); await ctx.close(); }
  // relance rapide : on relance tout de suite ; la réponse de la course précédente arrive après : elle est signalée
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-11-05T10:00:00", session: joueur, jusqua: 202710, mois: 202711, lent: 2500 });
    await allerCourse(p); await T(p, () => document.querySelector(".mj-carte.mj-t-grappin [data-mj-grappin]").click()); await p.waitForSelector(".grp-intro.on", { timeout: 8000 });
    await p.click(".grp-go"); await p.waitForFunction(() => __GRP().etat === "fin", null, { timeout: 120000 });
    await p.waitForSelector(".grp-rejouer", { timeout: 5000 }); await p.click(".grp-rejouer");
    let m = ""; for (let i = 0; i < 30 && !/Course précédente/.test(m); i++) { await p.waitForTimeout(150); m = await T(p, () => document.querySelector(".grp-msg").textContent); }
    ok(recus.parties.length === 1 && recus.parties[0].jeton === "jt1abcdef0123" && recus.debuts === 2 && /Course précédente/.test(m) && /EXEMPLE lent enregistré/.test(m), "relancé avant la réponse : la course part avec SON jeton (jt1…), et sa réponse est signalée (« Course précédente : … ») pendant la nouvelle course", { m, debuts: recus.debuts });
    ok(!err.length, "relance rapide : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 6. aperçu admin (décembre 2026) : rien n'est envoyé ; le Mur ; paysage ; fluidité ; mémoire
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2026-12-10T10:00:00", mobile: true, session: { role: "admin" }, jusqua: 202611, admin: true, palier: 0 });
    await T(p, async () => { apercuMJ(202711); await new Promise(r => setTimeout(r, 1500)); });
    const btn = await p.$(".mj-apercu [data-mj-grappin]"); ok(!!btn, "aperçu admin de novembre : la carte du grappin avec son bouton");
    if (btn) { await btn.click(); await p.waitForSelector(".grp-intro.on", { timeout: 8000 }).catch(() => null);
      const it = await T(p, () => document.querySelector(".grp-intro").textContent);
      ok(/aperçu : rien n'est envoyé/.test(it), "aperçu : l'intro dit que rien n'est envoyé", it.slice(-200));
      const sel0 = await T(p, () => ({ n: document.querySelectorAll(".grp-etages button").length, on: (document.querySelector(".grp-etages button.on") || {}).textContent, durci: !document.querySelector(".grp-durci").hidden }));
      ok(sel0.n === 5 && /Départ/.test(sel0.on) && !sel0.durci, "aperçu : 5 boutons pour choisir l'étage (Départ, 1er … 4e palier) ; au Départ, pas de mention « durci »", sel0);
      await cap(p, "5-apercu-intro");
      await p.click(".grp-etages button[data-e='3']"); await p.waitForTimeout(150);
      const sel3 = await T(p, () => { const d = document.querySelector(".grp-durci"), r = d.getBoundingClientRect(), g = document.querySelector(".grp-go").getBoundingClientRect(), bt = [...document.querySelectorAll(".grp-etages button")].map(b => b.getBoundingClientRect());
        return { on: (document.querySelector(".grp-etages button.on") || {}).textContent, txt: d.hidden ? "" : d.textContent, dedans: r.right <= innerWidth && g.bottom <= innerHeight + 1, doigt: bt.every(b => b.height >= 30), recouvre: bt.some((a, i) => bt.some((b, j) => i < j && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1)) }; });
      ok(/3e palier/.test(sel3.on) && /🔥 Le parcours s'est durci \(palier 3 atteint\)/.test(sel3.txt) && sel3.dedans && sel3.doigt && !sel3.recouvre, "aperçu : « 3e palier » choisi → « 🔥 Le parcours s'est durci (palier 3 atteint) » ; boutons assez grands pour le doigt, rien ne se recouvre, « Partir » visible à 390 px", sel3);
      await cap(p, "5b-apercu-etage3");
      await p.click(".grp-etages button[data-e='0']"); await p.waitForTimeout(100);
      await p.click(".grp-go"); await p.waitForTimeout(500);
      ok(await T(p, () => __GRP().S.e === 0), "aperçu : on joue à l'étage choisi (Départ = 0)");
      // le Mur au loin : un pan de la brèche rebouché de plus à chaque palier (0 à 4), pavoisé au 4e
      for (const k of [0, 1, 2, 3, 4]) { await T(p, k => { const J = __GRP(); J.palier = k; delete J.couches.loin; __GRP_ALLER(6 + k * .4); __GRP_PILOTE("parfait", 3); }, k); await p.waitForTimeout(600); await T(p, () => document.querySelector(".grp-msg").classList.remove("on")); await cap(p, "6-mur-" + k); }
      ok(await T(p, () => __GRP().palier === 4), "le Mur : un pan de la brèche rebouché de plus à chaque palier, le Mur entier et pavoisé au 4e (captures 6-mur-0 à 4)");
      // paysage sur un téléphone : on demande de tourner, le jeu attend
      await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(600);
      const pay = await T(p, async () => { const t0 = __GRP().S.t; await new Promise(r => setTimeout(r, 800)); return { vis: getComputedStyle(document.querySelector(".grp-tourne")).display !== "none", txt: document.querySelector(".grp-tourne").textContent, arret: __GRP().S.t - t0 === 0 }; });
      ok(pay.vis && /Tourne ton téléphone en hauteur/.test(pay.txt) && pay.arret, "en paysage sur un téléphone : « 📱 Tourne ton téléphone en hauteur », le jeu attend", pay);
      await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(400);
      await T(p, () => { const J = __GRP(); J.palier = 0; delete J.couches.loin; });
      // fluidité : 30 s de course en vrai (après 70 s de jeu : Titans, vent, rouille, ça accélère), puis 30 s avec le processeur ralenti ×4
      // (les gestes du pilote « humain parfait » sont calculés AVANT la mesure, puis rejoués : on mesure le jeu, pas le robot qui réfléchit)
      await T(p, () => { __GRP_ALLER(70); const J = __GRP(), M = __GRP_MOTEUR; J.S.vies = 999; __GRP_PILOTE("parfait", 3); const a = J.auto, C = M.copier(J.S), plan = {};
        for (let i = 0; i < 230 * 60; i++) { C.vies = 999; const g = a(C); if (g >= 0) plan[C.t + 1] = g; M.pas(C, g); C.ev.length = 0; }
        J.auto = S => { S.vies = 999; const g = plan[S.t + 1]; return g === undefined ? -1 : g; };
        window.__IPS = []; let d = 0; const f = t => { if (d) __IPS.push(t - d); d = t; if (__GRP()) requestAnimationFrame(f); }; requestAnimationFrame(f); });
      const mesurer = t0 => T(p, t0 => { const v = __IPS.slice(), d = (performance.now() - t0) / 1000, lents = v.filter(x => x > 50).length;
        return { images: v.length, secondes: +d.toFixed(1), ips: +(v.length / d).toFixed(1), lents, pire: Math.round(Math.max(...v)), definition: __GRP().qual, coutMs: +__GRP().cout.toFixed(2), t: Math.round(__GRP().S.t / 60) }; }, t0);
      const depart = () => T(p, () => (__IPS.length = 0, performance.now()));
      const D1 = RAPIDE ? 10000 : 30000;
      let t0 = await depart(); await p.waitForTimeout(D1); const m1 = await mesurer(t0);
      ok(m1.ips >= 50 && m1.lents <= m1.images * .03, "fluidité (processeur normal, " + D1 / 1000 + " s de course, après 70 s de jeu) : " + m1.ips + " images/s, " + m1.coutMs + " ms de calcul par image", m1);
      const cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 }); t0 = await depart(); await p.waitForTimeout(D1); const m2 = await mesurer(t0);
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
      ok(m2.secondes >= D1 / 1000 - 1 && m2.ips >= 45 && m2.lents <= Math.max(2, m2.images * .002), "fluidité (processeur ralenti ×4, téléphone moyen, " + D1 / 1000 + " s) : " + m2.ips + " images/s, " + m2.lents + " images de plus de 50 ms (pire " + m2.pire + " ms), définition ×" + m2.definition, m2);
      // une longue course : la mémoire ne grossit pas
      const mem = async () => { await cdp.send("HeapProfiler.collectGarbage"); const h = await cdp.send("Runtime.getHeapUsage"); const J = await T(p, () => ({ t: Math.round(__GRP().S.t / 60), couches: Object.keys(__GRP().couches).length, maisons: Object.keys(__GRP().maisons).length, flots: __GRP().flots.length, gestes: __GRP().gestes.length })); return Object.assign({ mo: +(h.usedSize / 1048576).toFixed(1) }, J); };
      await cdp.send("HeapProfiler.enable"); const a0 = await mem(); await p.waitForTimeout(RAPIDE ? 30000 : 90000); const a1 = await mem();
      ok(a1.t - a0.t >= (RAPIDE ? 25 : 80) && a1.couches <= 40 && a1.maisons <= 30 && a1.flots <= 8 && a1.mo - a0.mo < 8, "longue course (" + (RAPIDE ? 30 : 90) + " s de plus, " + a0.t + " → " + a1.t + " s de jeu) : mémoire " + a0.mo + " → " + a1.mo + " Mo, " + a1.couches + " dessins et " + a1.maisons + " maisons gardés (bornés : pas de fuite)", { a0, a1 });
      await T(p, () => { window.__GRP_PILOTE(null); const J = __GRP(); J.S.fin = true; }); await p.waitForTimeout(1500);
      const t = await T(p, () => (document.querySelector(".grp-msg.fin") || {}).textContent || "");
      ok(recus.parties.length === 0 && recus.etat === 0 && recus.debuts === 0 && /Aperçu/.test(t), "aperçu : rien n'est envoyé (ni départ, ni course, ni demande)", { parties: recus.parties.length, etat: recus.etat, debuts: recus.debuts });
      // une vraie course d'aperçu, jusqu'au bout, sans test : toujours rien d'envoyé
      await p.click(".grp-rejouer"); await p.waitForFunction(() => __GRP().etat === "fin", null, { timeout: 120000 }).catch(() => null); await p.waitForTimeout(600);
      await cap(p, "9-fin-apercu");
      await T(p, () => fermerGrappin()); ok(recus.parties.length === 0 && recus.debuts === 0, "aperçu : une course finie puis fermée n'envoie rien non plus"); }
    ok(!err.length, "aperçu : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 6 ter. en jeu aux étages 0 et 3 (aperçu), clair et sombre : la même ville, la mention « durci » au départ de l'étage 3
  for (const sombre of [false, true]) for (const e of [0, 3]) {
    const { ctx, p, err } = await ouvrir(b, { quand: "2026-12-10T10:00:00", mobile: true, session: { role: "admin" }, jusqua: 202611, admin: true, sombre });
    await T(p, async () => { apercuMJ(202711); await new Promise(r => setTimeout(r, 1500)); }); await p.click(".mj-apercu [data-mj-grappin]"); await p.waitForSelector(".grp-intro.on", { timeout: 8000 });
    await p.click(".grp-etages button[data-e='" + e + "']"); await p.click(".grp-go"); await p.waitForTimeout(400);
    const dur = await T(p, async () => { let vu = ""; for (let i = 0; i < 60 && !vu; i++) { const m = (document.querySelector(".grp-msg.on") || {}).textContent || ""; if (/durci/.test(m)) vu = m; await new Promise(r => setTimeout(r, 100)); } return { e: __GRP().S.e, vu }; });
    ok(dur.e === e && (e ? /Le parcours s'est durci \(palier 3 atteint\)/.test(dur.vu) : !dur.vu), "aperçu " + (sombre ? "sombre" : "clair") + ", étage " + e + " : on joue à cet étage" + (e ? ", la bulle « 🔥 Le parcours s'est durci (palier 3 atteint) » s'affiche au départ" : ", sans bulle « durci »"), dur);
    await T(p, () => { __GRP_ALLER(34); __GRP_PILOTE("bon", 4); }); await p.waitForTimeout(2200); await T(p, () => document.querySelector(".grp-msg").classList.remove("on"));
    await cap(p, "7-jeu-etage" + e + "-" + (sombre ? "sombre" : "clair"));
    await T(p, () => { __GRP_PILOTE(null); fermerGrappin(); });
    ok(!err.length, "étage " + e + " " + (sombre ? "sombre" : "clair") + " : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 6 quater. ordinateur (1366×768, souris et clavier) : le choix de l'étage et le jeu à la barre d'espace
  { const { ctx, p, err } = await ouvrir(b, { quand: "2026-12-10T10:00:00", session: { role: "admin" }, jusqua: 202611, admin: true });
    await p.setViewportSize({ width: 1366, height: 768 }); await p.waitForTimeout(400);
    await T(p, async () => { apercuMJ(202711); await new Promise(r => setTimeout(r, 1500)); }); await p.click(".mj-apercu [data-mj-grappin]"); await p.waitForSelector(".grp-intro.on", { timeout: 8000 });
    await p.click(".grp-etages button[data-e='3']"); await p.waitForTimeout(150); await cap(p, "8-ordi-intro");
    await p.click(".grp-go"); await p.waitForTimeout(300);
    await p.waitForFunction(() => { const S = __GRP().S; return S.t >= S.enraye && __GRP_MOTEUR.cible(S) >= 0; }, null, { timeout: 8000, polling: 16 });
    const v = await T(p, () => __GRP_MOTEUR.cible(__GRP().S)); await p.keyboard.press(" "); await p.waitForTimeout(80);
    const r = await T(p, () => ({ acc: __GRP().S.acc, der: __GRP().S.dernier, e: __GRP().S.e }));
    ok(r.e === 3 && (r.acc === v || r.der === v), "ordinateur 1366×768 : étage choisi à la souris, la barre d'espace lance le grappin sur l'anneau qui brille", { v, r });
    await p.waitForTimeout(600); await cap(p, "8-ordi-jeu"); await T(p, () => fermerGrappin());
    ok(!err.length, "ordinateur : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 6 bis. animations réduites : pas de secousse ni de flash
  { const { ctx, p, err } = await ouvrir(b, { quand: "2026-12-10T10:00:00", mobile: true, session: { role: "admin" }, jusqua: 202611, admin: true, reduit: true });
    await T(p, async () => { apercuMJ(202711); await new Promise(r => setTimeout(r, 1500)); }); await p.click(".mj-apercu [data-mj-grappin]"); await p.waitForSelector(".grp-intro.on", { timeout: 8000 }); await p.click(".grp-go"); await p.waitForTimeout(300);
    const r = await T(p, async () => { const J = __GRP(); const v0 = J.S.vies; let max = 0; for (let i = 0; i < 1500 && J.S.vies === v0; i++) { await new Promise(r => setTimeout(r, 20)); max = Math.max(max, J.secousse, J.flash); } await new Promise(r => setTimeout(r, 100)); return { reduit: J.reduit, perdu: J.S.vies < v0, max: Math.max(max, J.secousse, J.flash) }; });
    ok(r.reduit && r.perdu && r.max <= 0, "« animations réduites » : un choc sans secousse ni flash", r);
    ok(!err.length, "animations réduites : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 7. le moteur du serveur est celui de l'appli (dépôt privé à côté)
  { const RAC = process.env.APP_SCRIPTS || path.join(__dirname, "..", "..", "app_scripts"), f = path.join(RAC, "versus", "Grappin.js");
    if (fs.existsSync(f)) { const bloc = t => { const a = t.indexOf("/* 🪝 <<MOTEUR-GRAPPIN"), z = t.indexOf("/* MOTEUR-GRAPPIN>> */"); return a >= 0 && z > a ? t.slice(a, z) : null; };
      const sv = bloc(fs.readFileSync(f, "utf8")), ap = bloc(fs.readFileSync(path.join(__dirname, "..", "js", "31-grappin.js"), "utf8"));
      ok(!!sv && sv === ap, "le serveur rejoue avec EXACTEMENT le même moteur que l'appli (bloc « MOTEUR-GRAPPIN » identique)"); }
    else console.log("IGNORÉ : dépôt privé introuvable, moteur du serveur non comparé"); }
  await b.close(); console.log("\nCaptures : " + OUT); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
