/* Test (08/12/2026) · 🍬 la chaîne de la chocolaterie, grand jeu d'OCTOBRE 2027 (js/29-chocolaterie.js, peintre « chocolaterie » de js/9-minijeux.js, chargerJeuChocolaterie de js/10-avent.js).
   Fausses données uniquement (serveur Google intercepté, textes INVENTÉS : jamais les vraies règles, qui vivent dans le dépôt privé).
   1. 30/09/2027, un joueur : rien de la chaîne (ni fichier chargé, ni carte, ni demande) ;
   2. 5/10/2027, Kévin : la carte « chocolaterie » (bouton, jauge à 4 paliers, tableau avec les essais ✋, l'image du jeu), la pastille ; 390 px clair et sombre ;
   3. un toucher ouvre le jeu : le geste, les vies, les surprises + la règle du serveur ; AUCUN fantôme ;
   4. les vrais gestes au doigt : toucher un aiguillage le fait basculer (celui du haut, puis ceux de gauche et de droite quand ils arrivent), toucher ailleurs = l'astuce ;
      les nouveautés arrivent une à une avec leur bulle (3e boîte, 4e boîte, nouvelle commande, bloc de chocolat, bonbon doré, bonbon emballé, gros bloc, vague) ;
      un bloc de chocolat sur un aiguillage se casse au doigt (un toucher par carreau), puis l'aiguillage bascule ; une mauvaise boîte = −1 ❤️ ;
   5. une vraie partie finie : elle part au serveur (bonbons, gestes que le moteur rejoue AVEC LE JETON = bonbons, mois de départ), la carte est redemandée ;
      une partie arrêtée (✕) part aussi ; le bouton retour ferme le jeu ; départ non noté = rien n'est envoyé ; relance rapide ;
   6. aperçu admin (décembre 2026) : RIEN n'est envoyé ; la vitrine se remplit au fil des paliers (0 à 4) ; paysage : « Tourne ton téléphone » ;
      fluidité 30 s (normal puis processeur ×4) ; une longue partie sans fuite de mémoire ; animations réduites (ni secousse, ni flash) ;
   7. si le dépôt privé est à côté (APP_SCRIPTS) : le moteur du serveur est la copie EXACTE de celui de l'appli.
   Captures (CAPTURES, par défaut <tmp>/versus-captures/chocolaterie) : carte clair/sombre, intro, début, chaque nouveauté, erreur, vitrine 0 à 4, fin.
   8. ordinateur 1366 × 768 : la bulle de départ tient entre le haut et la machine (elle la recouvrait de 13 px avant le 09/12/2026).
   0 erreur JS partout. Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/tchocolaterie.js  (PORT=…, CAPTURES=…, RAPIDE=1 : fluidité et mémoire plus courtes) */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const { donnees } = require("./tmj-commun.js");
const PORT = process.env.PORT || 8771, OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "chocolaterie"); fs.mkdirSync(OUT, { recursive: true });
const RAPIDE = !!process.env.RAPIDE;
const CONTENU = { ico: "🍬", titre: "EXEMPLE atelier", but: "Ton but : EXEMPLE", accroche: "Accroche EXEMPLE.", regle: ["Règle EXEMPLE une.", "Règle EXEMPLE deux."], recompense: "EXEMPLE" };
const REC = { trophee: { ico: "🍫", nom: "EXEMPLE" }, titre: "EXEMPLE", objet: ["plaque", "chocolat"] };
const PALS = [175, 300, 475, 700];
const etatCho = (fait, moi, palier) => ({ fait, jour: 5, scene: { palier: palier || 0, chocolaterie: 1 }, ligne: ["EXEMPLE ligne une.", "EXEMPLE ligne deux."], compteurs: [{ ico: "🍬", lib: "EXEMPLE", val: moi === null ? "—" : moi }],
  commun: { ico: "🍫", lib: "EXEMPLE commun", val: 320, objectif: 700, reussi: false, paliers: PALS, palLib: ["ex1", "ex2", "ex3", "ex4"] },
  tableau: [{ nom: "Clément", val: 120, txt: "120 bonbons", essais: 7 }, { nom: "Devlin", val: 60, txt: "60 bonbons", essais: 1 }].concat(moi === null ? [] : [{ nom: "Kévin", val: moi, txt: moi + " bonbons", essais: 3 }]) });
const mjEtat = (mois, fait, moi, palier) => ({ ok: true, ouvert: true, aujourdhui: mois * 100 + 5, calendrier: [{ mois: 202709, ouvert: true, id: "x", univers: "lasvegas", ico: "⛵", titre: "EXEMPLE" }, { mois: 202710, ouvert: mois >= 202710, empreinte: "ab".repeat(32) }],
  courant: mois === 202710 ? { mois: 202710, id: "chocolaterie", univers: "singapour", type: "chocolaterie", contenu: CONTENU, recompense: REC, etat: etatCho(fait, moi, palier) }
    : { mois: 202709, id: "x", univers: "lasvegas", type: "choix", contenu: Object.assign({}, CONTENU, { ico: "⛵", titre: "EXEMPLE septembre" }), recompense: REC, etat: { fait: true, jour: 30, scene: {}, ligne: [], tableau: [] } }, finis: [] });
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 300))); };
async function ouvrir(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true, isMobile: !!o.mobile, colorScheme: o.sombre ? "dark" : "light", reducedMotion: o.reduit ? "reduce" : "no-preference" }), p = await ctx.newPage(), err = [];
  const recus = { parties: [], etat: 0, mj: 0, js: 0, debuts: 0 };
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  p.on("request", r => { if (/29-chocolaterie\.js/.test(r.url())) recus.js++; });
  await p.clock.setFixedTime(new Date(o.quand));
  let fait = false, moi = null;
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"), rep = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    if (c.action === "mj") { recus.mj++;
      if (c.op === "apercu") return rep({ ok: true, mois: 202710, id: "chocolaterie", univers: "singapour", type: "chocolaterie", contenu: CONTENU, recompense: REC, apercu: true, jour: c.jour || 1, fin: 31, etat: Object.assign(etatCho(false, null, o.palier || 0), { tableau: [{ nom: "Pilote A", val: 88, txt: "88 bonbons" }] }) });
      return rep(o.mois ? mjEtat(o.mois, fait, moi, o.palier) : { ok: true, ouvert: false }); }
    if (c.action === "chocolaterie") { if (c.op === "debut") { recus.debuts++; return o.departKo ? rep({ ok: false, erreur: "saisie", message: "EXEMPLE départ refusé." }) : rep({ ok: true, debut: true, jeton: "jt" + recus.debuts + "abcdef0123" }); }
      if (c.op === "partie") { recus.parties.push(c); fait = true; moi = c.bonbons; if (o.lent) return setTimeout(() => rep({ ok: true, record: true, message: "EXEMPLE lent enregistré", mois: 202710, total: 1, paliers: PALS }), o.lent); return rep({ ok: true, record: true, message: "EXEMPLE enregistré", mois: 202710, total: 320, paliers: PALS, mesEssais: 4 }); }
      recus.etat++;
      return rep({ ok: true, ouvert: true, mois: 202710, total: 320, palier: 2, paliers: PALS }); }
    if (c.action === "tresors") return rep({ ok: true, tresors: [], trouves: [], total: 0 });
    if (["hibou", "croquet", "montagnes", "anneau", "croiseur", "coupdefeu", "fuite"].includes(c.action)) return rep({ ok: true, ouvert: false });
    if (c.action === "ver") return rep({ ok: true, mois: 202701, pvMax: 600, pv: 600, battu: false, coups: [] });
    rep(c.action === "tickets" || c.action === "avent" || c.action === "bug" || c.action === "mouchard" ? { ok: true } : donnees(o.session, o.jusqua)); });
  await p.addInitScript(([admin]) => { ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.q3dAffichette", "versus.ecurieTeaser", "versus.saison1", "versus.portraitOu"].forEach(k => localStorage.setItem(k, "1"));
    for (let m = 202701; m <= 202712; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); localStorage.setItem("versus.mjFin." + m, "1"); }
    localStorage.setItem("versus.gpVu.2027", "202712"); localStorage.setItem("versus.baVu.2027", "202712"); localStorage.setItem("versus.exclVus", "[]");
    localStorage.setItem("versus.cle", "x"); window.CHO_SON_OFF = true; window.FU_SON_OFF = true; window.CF_SON_OFF = true; window.CR_SON_OFF = true; window.MT_SON_OFF = true; window.CQ_SON_OFF = true; window.HIB_SON_OFF = true; window.VER_SON_OFF = true; if (admin) sessionStorage.setItem("versus.adminOn", "1"); }, [!!o.admin]);
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(2500);
  await p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles, .ba, .mj-rev, .nvs, .ere-voile, .av-ov").forEach(x => x.remove()));
  return { ctx, p, err, recus };
}
const allerCourse = p => p.evaluate(async () => { document.querySelectorAll(".revel, .regles, .tuto, .bulle-portrait, .ba, .av-ov").forEach(x => x.remove()); ETAT.podium = "gp"; GP_ETAPE = null; garder(); allerA("trophees"); rendreTrophees(); await new Promise(r => setTimeout(r, 1800)); document.querySelectorAll(".revel, .regles, .tuto, .bulle-portrait, .ba, .av-ov").forEach(x => x.remove()); });
const T = (p, f, a) => p.evaluate(f, a);
const cap = (p, nom) => p.screenshot({ path: OUT + "/" + nom + ".png" });
const msg = p => T(p, () => (document.querySelector(".cho-msg.on") || {}).textContent || "");
/** où est un aiguillage à l'écran (0 = celui du haut, 1 = gauche, 2 = droite) */
const ecran = (p, a) => T(p, a => { const J = __CHO(), P = __CHO_GEO.SW_POS[a], r = J.cv.getBoundingClientRect(); return [r.left + J.ox + P[0] * J.s, r.top + J.oy + P[1] * J.s]; }, a);
/** un vrai toucher au doigt (souris = un doigt : mêmes événements « pointer ») */
async function toucher(p, xy) { await p.mouse.move(xy[0], xy[1]); await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(120); }

(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--enable-precise-memory-info", "--js-flags=--expose-gc"] });
  const joueur = { role: "perso", nom: "Kévin" };
  // 1. avant l'ouverture : rien de la chaîne
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-09-30T23:30:00", session: joueur, jusqua: 202708, mois: 202709 });
    await allerCourse(p);
    ok(recus.js === 0 && !(await p.$("[data-mj-cho]")) && await T(p, () => typeof window.ouvrirChocolaterie !== "function" && !/la chaîne de la chocolaterie|lancer la chaîne/i.test(document.body.textContent)), "30/09/2027 à 23 h 30, joueur : le fichier de la chaîne n'est pas chargé, aucune carte, aucun mot « la chaîne de la chocolaterie »", recus);
    ok(recus.etat === 0 && recus.parties.length === 0 && recus.debuts === 0, "30/09 : rien n'est demandé ni envoyé au sujet de la chaîne");
    ok(await T(p, () => { try { return chocolateriePourTous() === false; } catch (e) { return false; } }), "30/09 : même en forçant, le jeu ne s'ouvre pas pour un joueur (chocolateriePourTous = non)");
    ok(!err.length, "30/09 : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 2. octobre : la carte, clair puis sombre
  for (const sombre of [false, true]) {
    const { ctx, p, err } = await ouvrir(b, { quand: "2027-10-05T10:00:00", session: joueur, jusqua: 202709, mois: 202710, sombre, palier: sombre ? 2 : 0 });
    await allerCourse(p);
    const carte = await T(p, () => { const c = document.querySelector(".mj-carte.mj-t-chocolaterie:not(.mj-ap)"); if (!c) return null; c.scrollIntoView({ block: "center" }); const t = c.querySelector(".jf-t");
      const img = c.querySelector(".mj-scene.mj-photo img");
      return { bouton: !!c.querySelector("[data-mj-cho]"), btTxt: (c.querySelector("[data-mj-cho]") || {}).textContent, jauge: !!c.querySelector(".mj-commun .jauge"), marques: c.querySelectorAll(".mj-pal").length, pals: (c.querySelector(".mj-pals") || {}).textContent, tab: !!t, essais: (t || {}).textContent || "",
        decor: !!c.querySelector(".mj-scene svg, .mj-scene.mj-photo img"), photo: !!img, imgSrc: img && img.getAttribute("src"), deborde: document.documentElement.scrollWidth > innerWidth + 1, large: c.getBoundingClientRect().right <= innerWidth + 1,
        txt: c.textContent }; });
    ok(carte && carte.bouton && /^\S+ Jouer$/.test(carte.btTxt) && carte.jauge && carte.marques === 3 && /175 ex1/.test(carte.pals) && /700 ex4/.test(carte.pals) && carte.tab && carte.decor, "5/10, " + (sombre ? "sombre" : "clair") + " : la carte de la chaîne (image, bouton « 🍬 Jouer », jauge avec 3 marques + la liste des 4 paliers nommés, tableau)", carte && Object.assign({}, carte, { txt: undefined }));
    ok(carte && /Pilote/.test(carte.essais) && /Points/.test(carte.essais) && !/essai/.test(carte.essais), "un seul tableau : pilote, score, points (les essais sont dans le Classement)", carte && carte.essais.slice(0, 160));
    ok(carte && !/mini-jeu/i.test(carte.txt), "la carte ne dit jamais « mini-jeu »", carte && carte.txt.match(/.{30}mini-jeu.{30}/i));
    ok(carte && carte.photo && carte.imgSrc === "img/awards/jeu-202710.webp" && await T(p, () => new Promise(r => { const i = document.querySelector(".mj-carte.mj-t-chocolaterie .mj-scene.mj-photo img"); if (i.complete) r(i.naturalWidth === 640); else { i.onload = () => r(i.naturalWidth === 640); i.onerror = () => r(false); } })), "la carte montre la vraie image du jeu (img/awards/jeu-202710.webp, 640 × 400, la même que les Awards)", carte && carte.imgSrc);
    ok(carte && !carte.deborde && carte.large, "390 px " + (sombre ? "sombre" : "clair") + " : rien ne déborde", carte && { deborde: carte.deborde, large: carte.large });
    if (!sombre) ok(await T(p, () => !!document.querySelector(".onglet[data-vue='trophees'] .mj-pas")), "pas encore joué : la pastille du grand jeu est là");
    if (!sombre) { const rv = await T(p, () => { revelationMJ(MJ.courant, true); const t = (document.querySelector(".mj-rev") || {}).textContent || ""; document.querySelectorAll(".mj-rev").forEach(x => x.remove()); return t; });
      ok(/Rejoue autant que tu veux : ta meilleure partie compte/.test(rv) && !/Un geste par jour/.test(rv), "la révélation du mois : « Rejoue autant que tu veux : ta meilleure partie compte »", rv.slice(-200)); }
    // le décor dessiné (sans l'image) suit la vitrine : une étagère de plus à chaque palier, guirlande au 4e
    const svg = await T(p, () => [0, 1, 2, 3, 4].map(k => decorChocolaterie({ palier: k, chocolaterie: 1 }, "x")));
    if (!sombre) ok(svg.every(h => h.length > 400) && new Set(svg).size === 5, "le décor de secours (sans image) : la vitrine change à chaque palier (5 dessins différents)");
    // le monde de la Chocolaterie (Trophées › Mondes) suit le grand jeu ; le ticket d'or reste là pour l'admin
    if (!sombre) { const mo = await T(p, () => { const e = etatMiniJeu("singapour", "Kévin"); return e && { etat: e.etat, pr: e.progression, titre: e.titre, objet: e.objet }; });
      ok(mo && mo.etat === "en-cours" && mo.pr && mo.pr.c === 700 && mo.objet && mo.objet.join() === "plaque,chocolat", "Trophées › Mondes : la Chocolaterie suit l'objectif commun du grand jeu (320 / 700) et sa plaque d'octobre", mo); }
    await T(p, async () => { jxChoisir("jeux"); jxChoisirOnglet("jouer"); rendreTrophees(); await new Promise(r => setTimeout(r, 1200)); document.querySelectorAll(".nv-bulle, .revel, .mj-rev").forEach(x => x.remove());
      const c = document.querySelector("#v-trophees .jx-mj .mj-carte"); if (c) { c.scrollIntoView({ block: "start" }); scrollBy(0, -64); } });
    await p.waitForTimeout(500); await cap(p, "0-carte-" + (sombre ? "sombre" : "clair"));
    await T(p, () => scrollBy(0, 560)); await p.waitForTimeout(300); await cap(p, "0-carte-bas-" + (sombre ? "sombre" : "clair"));
    ok(!err.length, "carte " + (sombre ? "sombre" : "clair") + " : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  if (process.env.SEUL === "carte") { await b.close(); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI (carte seulement)"); process.exit(ko.length ? 1 : 0); }
  // 3-5. le jeu (joueur, octobre)
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-10-05T10:00:00", session: joueur, jusqua: 202709, mois: 202710, palier: 1 });
    await allerCourse(p);
    await T(p, () => document.querySelector(".mj-carte.mj-t-chocolaterie [data-mj-cho]").click());
    await p.waitForSelector(".cho-intro.on", { timeout: 8000 }).catch(() => null);
    const intro = await T(p, () => { const e = document.querySelector(".cho-intro.on"); return e && e.textContent; });
    ok(intro && /Touche un aiguillage/.test(intro) && /boîte de sa couleur/.test(intro) && /chemin doré/.test(intro) && /3 vies/.test(intro) && /Chaque partie est différente/.test(intro),
      "l'intro dit le geste (toucher un aiguillage), le but (la boîte de sa couleur), le chemin doré, les vies, et que chaque partie est différente", intro && intro.slice(0, 300));
    ok(intro && /Toute la règle/.test(intro) && /Règle EXEMPLE une/.test(intro) && /1 étagère de la vitrine remplie sur 4/.test(intro) && /Lancer la chaîne/.test(intro) && !/aperçu/.test(intro), "l'intro montre aussi « 📖 Toute la règle » (envoyée par le serveur) et l'étagère déjà remplie ; pas de mention d'aperçu chez un joueur", intro && intro.slice(-220));
    ok(recus.js === 1 && recus.etat === 0 && !(await p.$(".cho-intro .mj-fant")), "le fichier de la chaîne se charge au toucher (une fois) ; aucun fantôme : ni choix à l'intro, ni demande au serveur", recus);
    await cap(p, "1-intro-clair");
    await p.click(".cho-go"); await p.waitForTimeout(700);
    ok(recus.debuts === 1, "« Lancer la chaîne » : le départ est noté par le serveur (une demande)", recus.debuts);
    const deb = await T(p, () => ({ msg: document.querySelector(".cho-msg").textContent, n: document.querySelector(".cho-n").textContent, v: document.querySelector(".cho-v").textContent, graine: __CHO().S.jeton }));
    ok(/Touche l'aiguillage/.test(deb.msg) && /🍬 \d+/.test(deb.n) && deb.v === "❤️❤️❤️", "au départ : la bulle « 👆 Touche l'aiguillage », le haut montre 🍬 les bonbons, 📦 les boîtes, ❤️❤️❤️", deb);
    ok(deb.graine === "jt1abcdef0123", "le jeton du serveur est la graine des bonbons de cette partie", deb.graine);
    await p.waitForTimeout(1200); await cap(p, "2-debut-clair");
    // la bulle de départ ne recouvre ni la machine ni les tubes
    const rec = await T(p, () => { const m = document.querySelector(".cho-msg").getBoundingClientRect(), J = __CHO(), hautMachine = J.cv.getBoundingClientRect().top + J.oy + 14 * J.s, hud = document.querySelector(".cho-hud").getBoundingClientRect(); return { bas: Math.round(m.bottom), machine: Math.round(hautMachine), hudBas: Math.round(hud.bottom), haut: Math.round(m.top) }; });
    ok(rec.bas <= rec.machine + 2 && rec.haut >= rec.hudBas, "390 × 844 : la bulle tient entre le haut (score, vies) et la machine : rien ne se recouvre", rec);
    // les vrais gestes : toucher l'aiguillage du haut (même à côté, dans le rond tactile) le fait basculer ; toucher loin = l'astuce
    const s0 = await T(p, () => __CHO().S.sw[0]), H = await ecran(p, 0); await toucher(p, H); const s1 = await T(p, () => __CHO().S.sw[0]);
    await toucher(p, [H[0] + 40, H[1] + 30]); const s2 = await T(p, () => __CHO().S.sw[0]);
    ok(s0 === 0 && s1 === 1 && s2 === 0, "toucher l'aiguillage du haut : il bascule à droite ; toucher juste à côté (40 px) : il revient à gauche (" + [s0, s1, s2].join(" → ") + ")", { s0, s1, s2 });
    await p.waitForFunction(() => !__CHO().msgImp || __CHO().msgT <= 0, null, { timeout: 6000 }).catch(() => null);   // (une astuce ne passe jamais par-dessus une bulle importante)
    await toucher(p, [30, 700]); const as = await msg(p);
    ok(/Touche un aiguillage/.test(as) && await T(p, () => __CHO().S.sw[0] === 0), "toucher loin des aiguillages : rien ne bascule, l'astuce le rappelle (« " + as + " »)", as);
    // les nouveautés, une à une (le pilote « humain parfait » joue ; partie marquée « de test » : jamais envoyée)
    await T(p, () => { __CHO().test = true; __CHO_PILOTE("parfait", 3); });
    const NV = [["menthe", /Une 3e boîte/], ["citron", /Une 4e boîte/], ["commande", /Nouvelle commande/], ["bloc", /Un bloc de chocolat/], ["dore", /Un bonbon doré/], ["emballe", /Un bonbon emballé/], ["gros", /Un gros bloc/], ["vague", /Une vague de commandes/]], vus = {};
    for (let i = 0; i < 1800 && Object.keys(vus).length < NV.length; i++) {
      const e = await T(p, () => ({ m: (document.querySelector(".cho-msg.on") || {}).textContent || "", t: +(__CHO().S.t / 60).toFixed(1) }));
      for (const [k, re] of NV) if (!vus[k] && re.test(e.m)) { vus[k] = e.t; await p.waitForTimeout(250); await cap(p, "3-" + (Object.keys(vus).length) + "-" + k); }
      await p.waitForTimeout(100); }
    ok(NV.every(([k]) => vus[k] !== undefined) && vus.menthe < 14 && vus.citron < 28 && vus.commande < 52 && vus.bloc < 56 && vus.dore < 70 && vus.emballe < 80 && vus.gros < 92 && vus.vague < 104 && NV.every(([k], i) => !i || vus[k] >= vus[NV[i - 1][0]]),
      "chaque nouveauté a sa bulle, une à une, dans l'ordre : " + NV.map(([k]) => k + " " + vus[k] + " s").join(", "), vus);
    // les aiguillages du bas, au doigt
    await T(p, () => { __CHO_PILOTE(null); const S = __CHO().S; S.blk = [0, 0, 0]; S.blocD = 1e9; }); await p.waitForTimeout(200);   // (plus de bloc pendant ces touchers)
    const g0 = await T(p, () => __CHO().S.sw.slice()); await toucher(p, await ecran(p, 1)); await toucher(p, await ecran(p, 2)); const g1 = await T(p, () => __CHO().S.sw.slice());
    ok(g1[1] === 1 - g0[1] && g1[2] === 1 - g0[2] && g1[0] === g0[0], "toucher l'aiguillage de gauche, puis celui de droite : chacun bascule, celui du haut ne bouge pas", { g0, g1 });
    // un bloc de 2 carreaux sur l'aiguillage de droite : 2 touchers le cassent (l'aiguillage ne bouge pas), le 3e le bascule
    await T(p, () => { const S = __CHO().S; S.blk[2] = 2; S.blkT[2] = S.t; }); await p.waitForTimeout(150); await cap(p, "3-9-bloc-gros");
    const D = await ecran(p, 2), bk = [await T(p, () => [__CHO().S.blk[2], __CHO().S.sw[2]])];
    for (let i = 0; i < 3; i++) { await toucher(p, D); bk.push(await T(p, () => [__CHO().S.blk[2], __CHO().S.sw[2]])); }
    ok(bk[0][0] === 2 && bk[1][0] === 1 && bk[2][0] === 0 && bk[1][1] === bk[0][1] && bk[2][1] === bk[0][1] && bk[3][1] === 1 - bk[0][1], "un bloc de chocolat à 2 carreaux sur un aiguillage : 1er toucher → 1 carreau, 2e → cassé (l'aiguillage n'a pas bougé), 3e → il bascule", bk);
    // une mauvaise boîte : −1 ❤️, la bulle le dit
    const ch = await T(p, async () => { const J = __CHO(); J.S.vies = 3; for (let i = 0; i < 1500 && J.S.vies === 3; i++) await new Promise(r => setTimeout(r, 20));
      return { v: J.S.vies, msg: (document.querySelector(".cho-msg.on") || {}).textContent || "", hud: document.querySelector(".cho-v").textContent }; });
    ok(ch.v === 2 && /Mauvaise boîte ! −1 ❤️/.test(ch.msg) && /Un bonbon \w+ dans la boîte \w+/.test(ch.msg) && /🤍/.test(ch.hud), "une mauvaise boîte : −1 ❤️, la bulle dit laquelle (« " + ch.msg + " »), un cœur blanc dans le haut", ch);
    await p.waitForTimeout(150); await cap(p, "4-erreur");
    // 5. une vraie partie, jouée de bout en bout (on ne touche plus rien) : elle part au serveur
    await T(p, () => { __CHO().S.fin = true; }); await p.waitForTimeout(500);
    const n0 = recus.parties.length;
    ok(n0 === 0, "une partie modifiée par le test (temps sauté, pilote) n'est jamais envoyée", n0);
    await p.waitForSelector(".cho-rejouer", { timeout: 5000 }); await p.click(".cho-rejouer"); await p.waitForTimeout(300);
    await T(p, () => __CHO_PILOTE("debutant", 4));
    await p.waitForFunction(() => __CHO().etat === "fin", null, { timeout: 240000 }).catch(() => null);
    for (let i = 0; i < 40 && recus.parties.length < n0 + 1; i++) await p.waitForTimeout(250);
    const c = recus.parties[recus.parties.length - 1] || {}, rejoue = await T(p, ([g, j]) => { const R = __CHO_MOTEUR.rejouer(g, 1e7, j); return R && { n: R.n, fin: R.fin, sansGraine: R.sansGraine }; }, [c.gestes || "", c.jeton]);
    ok(recus.parties.length === n0 + 1 && c.bonbons > 0 && c.mois === 202710 && /^jt\d+abcdef0123$/.test(c.jeton) && /^[A-Za-z0-9_-]+$/.test(c.gestes) && rejoue && rejoue.n === c.bonbons && rejoue.fin && !rejoue.sansGraine,
      "la partie part au serveur une fois : " + c.bonbons + " bonbons, mois de départ, les gestes que le moteur rejoue AVEC SON JETON pour retrouver exactement le même nombre", { n: recus.parties.length - n0, bonbons: c.bonbons, rejoue, gestes: (c.gestes || "").length });
    for (let i = 0; i < 40 && recus.mj < 3; i++) await p.waitForTimeout(250);
    ok(recus.mj >= 2, "après la partie, la carte du grand jeu est redemandée", recus.mj);
    const fin = await T(p, () => (document.querySelector(".cho-msg.fin") || {}).textContent || "");
    ok(/La chaîne s'arrête/.test(fin) && /🍬 \d+ bonbons?/.test(fin) && /⏱/.test(fin) && /📦 \d+ boîtes? livrées?/.test(fin) && /EXEMPLE enregistré/.test(fin) && /la vitrine : 320 \/ 700 bonbons/.test(fin) && /✋ 4 essais/.test(fin) && /Rejouer/.test(fin),
      "l'écran de fin résume : 🍬 bonbons, ⏱ durée, 📦 boîtes livrées, la partie enregistrée, la vitrine du groupe et mes essais ✋", fin.slice(0, 300));
    await cap(p, "9-fin-clair");
    // une partie arrêtée en cours (✕) compte telle quelle
    await p.click(".cho-rejouer"); await p.waitForTimeout(300); await T(p, () => __CHO_PILOTE("bon", 5)); await p.waitForTimeout(8000);
    await T(p, () => localStorage.removeItem("versus.chocoMeilleur." + (new Date().getFullYear() * 100 + new Date().getMonth() + 1)));
    const n1 = recus.parties.length, nA = await T(p, () => __CHO_MOTEUR.points(__CHO().S)); await p.click(".cho-x"); for (let i = 0; i < 20 && recus.parties.length === n1; i++) await p.waitForTimeout(150);
    const ar = await T(p, () => ({ rec: localStorage.getItem("versus.chocoMeilleur." + (new Date().getFullYear() * 100 + new Date().getMonth() + 1)), toast: /Partie arrêtée : tes [\d\s ]+ bonbons? comptent|Partie précédente : ✅/.test(document.body.textContent) }));
    const rj = recus.parties[n1] ? await T(p, a => __CHO_MOTEUR.rejouer(a.gestes, 1e7, a.jeton).n, recus.parties[n1]) : -1;
    ok(recus.parties.length === n1 + 1 && Math.abs(recus.parties[n1].bonbons - nA) < 4 && rj === recus.parties[n1].bonbons && !(await p.$(".cho-ov")) && ar.rec === String(recus.parties[n1].bonbons) && ar.toast, "fermer en pleine partie (✕) : le jeu se ferme, « 🏁 Partie arrêtée : tes … bonbons comptent », record gardé et partie envoyée (rejouée : " + rj + " bonbons)", { ar, rj, nA });
    // le bouton retour du téléphone
    await T(p, () => document.querySelector(".mj-carte.mj-t-chocolaterie [data-mj-cho]").click()); await p.waitForSelector(".cho-intro.on", { timeout: 8000 });
    const retour = await T(p, () => { const f = typeof fermerFenetreOuverte === "function" && fermerFenetreOuverte(); return { f, reste: !!document.querySelector(".cho-ov") }; });
    ok(retour.f && !retour.reste, "le bouton retour du téléphone ferme le jeu (fermerFenetreOuverte)", retour); await p.waitForTimeout(400);
    ok(!err.length, "le jeu : 0 erreur JS", err.slice(0, 4)); await ctx.close(); }
  // 5 bis. le départ n'a pas pu être noté : la partie se joue, un message prévient, rien n'est envoyé à la fin
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-10-05T10:00:00", session: joueur, jusqua: 202709, mois: 202710, departKo: true, sombre: true, palier: 2 });
    await allerCourse(p); await T(p, () => document.querySelector(".mj-carte.mj-t-chocolaterie [data-mj-cho]").click()); await p.waitForSelector(".cho-intro.on", { timeout: 8000 });
    await cap(p, "1-intro-sombre");
    await p.click(".cho-go"); await p.waitForTimeout(900);
    const m = await T(p, () => document.querySelector(".cho-msg").textContent);
    await p.waitForTimeout(2500); await cap(p, "2-debut-sombre");
    await T(p, () => __CHO_PILOTE("moyen", 2)); await p.waitForTimeout(25000); await cap(p, "3-atelier-sombre");
    await p.waitForFunction(() => __CHO().etat === "fin", null, { timeout: 240000 }); await p.waitForTimeout(800);
    const fin = await T(p, () => (document.querySelector(".cho-msg.fin .cho-env") || {}).textContent || "");
    ok(/EXEMPLE départ refusé/.test(m) && /ne comptera pas/.test(m) && /ne compte pas/.test(fin) && recus.parties.length === 0, "départ refusé par le serveur : on joue quand même, le message du serveur dit pourquoi, la partie ne comptera pas, et rien n'est envoyé", { m, fin, parties: recus.parties.length });
    await cap(p, "9-fin-sombre");
    ok(!err.length, "départ non noté : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  { const ctx = await b.newContext(), pg = await ctx.newPage(); await pg.addInitScript(() => { Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false }); });
    await pg.goto("http://localhost:" + PORT + "/index.html"); await pg.addScriptTag({ url: "http://localhost:" + PORT + "/js/29-chocolaterie.js" });
    const acces = await pg.evaluate(() => Object.keys(window).filter(k => /^__CHO/.test(k) && k !== "__CHO_SANS_ENVOI" && k !== "__CHO_C").concat(typeof window.ouvrirChocolaterie === "function" ? [] : ["ouvrirChocolaterie absent"]));
    ok(!acces.length, "chez un joueur (navigateur normal) : aucun accès de test (pas de pilote automatique ni de moteur depuis la console)", acces); await ctx.close(); }
  // relance rapide : on relance tout de suite ; la réponse de la partie précédente arrive après : elle est signalée
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-10-05T10:00:00", session: joueur, jusqua: 202709, mois: 202710, lent: 2500 });
    await allerCourse(p); await T(p, () => document.querySelector(".mj-carte.mj-t-chocolaterie [data-mj-cho]").click()); await p.waitForSelector(".cho-intro.on", { timeout: 8000 });
    await p.click(".cho-go"); await p.waitForFunction(() => __CHO().etat === "fin", null, { timeout: 120000 });
    await p.waitForSelector(".cho-rejouer", { timeout: 5000 }); await p.click(".cho-rejouer");
    let m = ""; for (let i = 0; i < 30 && !/Partie précédente/.test(m); i++) { await p.waitForTimeout(150); m = await T(p, () => document.querySelector(".cho-msg").textContent); }
    ok(recus.parties.length === 1 && recus.parties[0].jeton === "jt1abcdef0123" && recus.debuts === 2 && /Partie précédente/.test(m) && /EXEMPLE lent enregistré/.test(m), "relancé avant la réponse : la partie part avec SON jeton (jt1…), et sa réponse est signalée (« Partie précédente : … ») pendant la nouvelle partie", { m, debuts: recus.debuts });
    ok(!err.length, "relance rapide : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 6. aperçu admin (décembre 2026) : rien n'est envoyé ; la vitrine ; paysage ; fluidité ; mémoire
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2026-12-10T10:00:00", mobile: true, session: { role: "admin" }, jusqua: 202611, admin: true, palier: 0 });
    await T(p, async () => { apercuMJ(202710); await new Promise(r => setTimeout(r, 1500)); });
    const btn = await p.$(".mj-apercu [data-mj-cho]"); ok(!!btn, "aperçu admin d'octobre : la carte de la chaîne avec son bouton");
    if (btn) { await btn.click(); await p.waitForSelector(".cho-intro.on", { timeout: 8000 }).catch(() => null);
      const it = await T(p, () => document.querySelector(".cho-intro").textContent);
      ok(/aperçu : rien n'est envoyé/.test(it), "aperçu : l'intro dit que rien n'est envoyé", it.slice(-200));
      await cap(p, "5-apercu-intro");
      await p.click(".cho-go"); await p.waitForTimeout(500);
      // la vitrine : une étagère de plus à chaque palier (0 à 4), guirlande au 4e
      for (const k of [0, 1, 2, 3, 4]) { await T(p, k => { const J = __CHO(); J.palier = k; delete J.couches.fond; __CHO_ALLER(25 + k); __CHO_PILOTE("parfait", 3); }, k); await p.waitForTimeout(700); await T(p, () => document.querySelector(".cho-msg").classList.remove("on")); await cap(p, "6-vitrine-" + k); }
      ok(await T(p, () => __CHO().palier === 4), "la vitrine : une étagère de plus à chaque palier, guirlande au 4e (captures 6-vitrine-0 à 4)");
      // paysage sur un téléphone : on demande de tourner, le jeu attend
      await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(600);
      const pay = await T(p, async () => { const t0 = __CHO().S.t; await new Promise(r => setTimeout(r, 800)); return { vis: getComputedStyle(document.querySelector(".cho-tourne")).display !== "none", txt: document.querySelector(".cho-tourne").textContent, arret: __CHO().S.t - t0 === 0 }; });
      ok(pay.vis && /Tourne ton téléphone en hauteur/.test(pay.txt) && pay.arret, "en paysage sur un téléphone : « 📱 Tourne ton téléphone en hauteur », le jeu attend", pay);
      await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(400);
      await T(p, () => { const J = __CHO(); J.palier = 0; delete J.couches.fond; });
      // fluidité : 30 s de partie en vrai (plus de 100 s de jeu : rapide, 4 boîtes, vagues, bonbons emballés), puis 30 s avec le processeur ralenti ×4
      await T(p, () => { __CHO_ALLER(100); const J = __CHO(); J.S.vies = 999; __CHO_PILOTE("parfait", 3); const a = J.auto; J.auto = S => { S.vies = 999; return a(S); };
        window.__IPS = []; let d = 0; const f = t => { if (d) __IPS.push(t - d); d = t; if (__CHO()) requestAnimationFrame(f); }; requestAnimationFrame(f); });
      const mesurer = t0 => T(p, t0 => { const v = __IPS.slice(), d = (performance.now() - t0) / 1000, lents = v.filter(x => x > 50).length;
        return { images: v.length, secondes: +d.toFixed(1), ips: +(v.length / d).toFixed(1), lents, pire: Math.round(Math.max(...v)), definition: __CHO().qual, coutMs: +__CHO().cout.toFixed(2), t: Math.round(__CHO().S.t / 60), bonbons: __CHO().S.bonbons.length }; }, t0);
      const depart = () => T(p, () => (__IPS.length = 0, performance.now()));
      const D1 = RAPIDE ? 10000 : 30000;
      let t0 = await depart(); await p.waitForTimeout(D1); const m1 = await mesurer(t0);
      ok(m1.ips >= 50 && m1.lents <= m1.images * .03, "fluidité (processeur normal, " + D1 / 1000 + " s de partie, après 100 s de jeu) : " + m1.ips + " images/s, " + m1.coutMs + " ms de calcul par image", m1);
      const cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 }); t0 = await depart(); await p.waitForTimeout(D1); const m2 = await mesurer(t0);
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
      ok(m2.secondes >= D1 / 1000 - 1 && m2.ips >= 45 && m2.lents <= Math.max(2, m2.images * .002), "fluidité (processeur ralenti ×4, téléphone moyen, " + D1 / 1000 + " s) : " + m2.ips + " images/s, " + m2.lents + " images de plus de 50 ms (pire " + m2.pire + " ms), définition ×" + m2.definition, m2);
      // une longue partie : la mémoire ne grossit pas
      const mem = async () => { await cdp.send("HeapProfiler.collectGarbage"); const h = await cdp.send("Runtime.getHeapUsage"); const J = await T(p, () => ({ t: Math.round(__CHO().S.t / 60), couches: Object.keys(__CHO().couches).length, bonbons: __CHO().S.bonbons.length, flots: __CHO().flots.length, gestes: __CHO().gestes.length })); return Object.assign({ mo: +(h.usedSize / 1048576).toFixed(1) }, J); };
      await cdp.send("HeapProfiler.enable"); const a0 = await mem(); await p.waitForTimeout(RAPIDE ? 30000 : 90000); const a1 = await mem();
      ok(a1.t - a0.t >= (RAPIDE ? 25 : 80) && a1.couches <= 40 && a1.bonbons <= 40 && a1.flots <= 8 && a1.mo - a0.mo < 8, "longue partie (" + (RAPIDE ? 30 : 90) + " s de plus, " + a0.t + " → " + a1.t + " s de jeu) : mémoire " + a0.mo + " → " + a1.mo + " Mo, " + a1.couches + " dessins gardés, " + a1.bonbons + " bonbons dans les tubes (bornés : pas de fuite)", { a0, a1 });
      await T(p, () => { window.__CHO_PILOTE(null); const J = __CHO(); J.S.fin = true; }); await p.waitForTimeout(1500);
      const t = await T(p, () => (document.querySelector(".cho-msg.fin") || {}).textContent || "");
      ok(recus.parties.length === 0 && recus.etat === 0 && recus.debuts === 0 && /Aperçu/.test(t), "aperçu : rien n'est envoyé (ni départ, ni partie, ni demande)", { parties: recus.parties.length, etat: recus.etat, debuts: recus.debuts });
      // une vraie partie d'aperçu, jusqu'au bout, sans test : toujours rien d'envoyé
      await p.click(".cho-rejouer"); await p.waitForFunction(() => __CHO().etat === "fin", null, { timeout: 120000 }).catch(() => null); await p.waitForTimeout(600);
      await cap(p, "9-fin-apercu");
      await T(p, () => fermerChocolaterie()); ok(recus.parties.length === 0 && recus.debuts === 0, "aperçu : une partie finie puis fermée n'envoie rien non plus"); }
    ok(!err.length, "aperçu : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 6 bis. animations réduites : pas de secousse ni de flash, les boîtes arrivent d'un coup
  { const { ctx, p, err } = await ouvrir(b, { quand: "2026-12-10T10:00:00", mobile: true, session: { role: "admin" }, jusqua: 202611, admin: true, reduit: true });
    await T(p, async () => { apercuMJ(202710); await new Promise(r => setTimeout(r, 1500)); }); await p.click(".mj-apercu [data-mj-cho]"); await p.waitForSelector(".cho-intro.on", { timeout: 8000 }); await p.click(".cho-go"); await p.waitForTimeout(300);
    const r = await T(p, async () => { const J = __CHO(); __CHO_ALLER(14); J.S.vies = 3; const v0 = J.S.vies; let max = 0; for (let i = 0; i < 1500 && J.S.vies === v0; i++) { await new Promise(r => setTimeout(r, 20)); max = Math.max(max, J.secousse, J.flash); } await new Promise(r => setTimeout(r, 100)); return { reduit: J.reduit, perdu: J.S.vies < v0, max: Math.max(max, J.secousse, J.flash) }; });
    ok(r.reduit && r.perdu && r.max <= 0, "« animations réduites » : une mauvaise boîte sans secousse ni flash", r);
    const f = await T(p, async () => { const J = __CHO(); __CHO_PILOTE("exact", 3); const t0 = J.S.t; while (J.S.t < 26 * 60 + 30) await new Promise(r => requestAnimationFrame(r)); await new Promise(r => requestAnimationFrame(r)); return { anim: J.bxA.slice(), ang: J.ang.map((a, i) => J.S.act[i] ? Math.abs(a - Math.atan2(1, 1)) >= 0 : true) }; });
    ok(f.anim.every(x => x === 0), "« animations réduites » : la 4e boîte apparaît d'un coup (aucune montée)", f);
    ok(!err.length, "animations réduites : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 8. ordinateur 1366 × 768 (souris) : la bulle de départ ne recouvre pas la machine
  { const ctx = await b.newContext({ viewport: { width: 1366, height: 768 }, serviceWorkers: "block", colorScheme: "light" }), p = await ctx.newPage(), err = [];
    p.on("pageerror", e => err.push(e.message));
    await p.route("https://script.google.com/**", r => r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: false }) }));
    await p.goto("http://localhost:" + PORT + "/index.html"); await p.addScriptTag({ url: "http://localhost:" + PORT + "/js/29-chocolaterie.js" });
    await p.evaluate(() => { window.CHO_SON_OFF = true; window.__CHO_SANS_ENVOI = true; window.__CHO_C = { type: "chocolaterie", contenu: { ico: "🍬", titre: "La chaîne à bonbons" }, etat: { scene: { palier: 1 } } }; ouvrirChocolaterie(); document.querySelector(".cho-go").click(); });
    await p.waitForTimeout(900);
    const rec = await T(p, () => { const m = document.querySelector(".cho-msg").getBoundingClientRect(), J = __CHO(), hautMachine = J.cv.getBoundingClientRect().top + J.oy + 14 * J.s, hud = document.querySelector(".cho-hud").getBoundingClientRect(); return { on: document.querySelector(".cho-msg").classList.contains("on"), bas: Math.round(m.bottom), machine: Math.round(hautMachine), hudBas: Math.round(hud.bottom), haut: Math.round(m.top), basTerrain: Math.round(J.oy + 640 * J.s) }; });
    ok(rec.on && rec.bas <= rec.machine + 2 && rec.haut >= rec.hudBas && rec.basTerrain <= 768, "ordinateur 1366 × 768 : la bulle de départ tient entre le haut et la machine (bas de la bulle " + rec.bas + " px, haut de la machine " + rec.machine + " px), l'atelier tient en entier", rec);
    await cap(p, "8-pc-debut");
    await T(p, () => { __CHO_ALLER(56); __CHO_PILOTE("parfait", 3); }); await p.waitForTimeout(1500); await T(p, () => { const S = __CHO().S; if (!S.blk.some(x => x)) { S.blk[1] = 2; S.blkT[1] = S.t; } }); await p.waitForTimeout(300); await cap(p, "8-pc-bloc");
    ok(!err.length, "ordinateur : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 7. le moteur du serveur est celui de l'appli (dépôt privé à côté)
  { const RAC = process.env.APP_SCRIPTS || path.join(__dirname, "..", "..", "app_scripts"), f = path.join(RAC, "versus", "Chocolaterie.js");
    if (fs.existsSync(f)) { const bloc = t => { const a = t.indexOf("/* 🍬 <<MOTEUR-CHOCOLATERIE"), z = t.indexOf("/* MOTEUR-CHOCOLATERIE>> */"); return a >= 0 && z > a ? t.slice(a, z) : null; };
      const sv = bloc(fs.readFileSync(f, "utf8")), ap = bloc(fs.readFileSync(path.join(__dirname, "..", "js", "29-chocolaterie.js"), "utf8"));
      ok(!!sv && sv === ap, "le serveur rejoue avec EXACTEMENT le même moteur que l'appli (bloc « MOTEUR-CHOCOLATERIE » identique)"); }
    else console.log("IGNORÉ : dépôt privé introuvable, moteur du serveur non comparé"); }
  await b.close(); console.log("\nCaptures : " + OUT); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
