/* Test (08/12/2026) · ⛵ la traversée, grand jeu de SEPTEMBRE 2027 (js/29-traversee.js, peintre « traversee » de js/9-minijeux.js, chargerJeuTraversee de js/10-avent.js).
   Fausses données uniquement (serveur Google intercepté, textes INVENTÉS : jamais les vraies règles, qui vivent dans le dépôt privé).
   1. 31/08/2027, un joueur : rien de la traversée (ni fichier chargé, ni carte, ni demande) ;
   2. 5/09/2027, Kévin : la carte « traversee » (bouton, jauge à 4 paliers, tableau avec les essais ✋, l'image du jeu), la pastille ; 390 px clair et sombre ;
   3. un toucher ouvre le jeu : le geste, les vies, les nouveautés, la règle du serveur ; AUCUN fantôme ;
   4. le vrai geste au doigt : doigt posé = voile hissée, la galère file vers le doigt ; doigt levé = voile basse ; le toucher = la verticale du doigt ;
      chaque nouveauté arrive à son île avec sa bulle (tempête, tourbillons, Sirènes, Éole, Cyclope, détroit) ; un choc = −1 ❤️ ; la voile suit les paliers communs ;
   5. une vraie partie finie : elle part au serveur (îles, gestes que le moteur rejoue AVEC LE JETON = îles, mois de départ), la carte est redemandée ;
      une partie arrêtée (✕) part aussi ; le bouton retour ferme le jeu ; départ non noté = rien n'est envoyé ; relance rapide ;
   6. aperçu admin (décembre 2026) : RIEN n'est envoyé ; partir de l'île 1, 5, 9 ou 12 ; la voile à chaque palier ;
      paysage : « Tourne ton téléphone » ; fluidité 30 s (normal puis processeur ×4) ; une longue partie sans fuite de mémoire ; animations réduites ;
   7. si le dépôt privé est à côté (APP_SCRIPTS) : le moteur du serveur est la copie EXACTE de celui de l'appli.
   Captures (CAPTURES, par défaut <tmp>/versus-captures/traversee) : carte clair/sombre, intro, début, chaque nouveauté, choc, palier, fin, aperçu.
   0 erreur JS partout. Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/ttraversee.js  (PORT=…, CAPTURES=…, RAPIDE=1 : fluidité et mémoire plus courtes) */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const { donnees } = require("./tmj-commun.js");
const PORT = process.env.PORT || 8771, OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "traversee"); fs.mkdirSync(OUT, { recursive: true });
const RAPIDE = !!process.env.RAPIDE;
const CONTENU = { ico: "⛵", titre: "EXEMPLE mer", but: "Ton but : EXEMPLE", accroche: "Accroche EXEMPLE.", regle: ["Règle EXEMPLE une.", "Règle EXEMPLE deux."], recompense: "EXEMPLE" };
const REC = { trophee: { ico: "⛵", nom: "EXEMPLE" }, titre: "EXEMPLE", objet: ["plaque", "ithaque"] };
const PALS = [40, 70, 100, 130];
const etatTr = (fait, moi, palier) => ({ fait, jour: 5, scene: { a: 2, b: palier >= 4 ? 1 : 0, palier: palier || 0, traversee: 1 }, ligne: ["EXEMPLE ligne une.", "EXEMPLE ligne deux."], compteurs: [{ ico: "🏝️", lib: "EXEMPLE", val: moi === null ? "—" : moi }],
  commun: { ico: "🏝️", lib: "EXEMPLE commun", val: 52, objectif: 130, reussi: false, paliers: PALS, palLib: ["ex1", "ex2", "ex3", "ex4"] },
  tableau: [{ nom: "Clément", val: 24, txt: "24 EXEMPLE", essais: 7 }, { nom: "Devlin", val: 9, txt: "9 EXEMPLE", essais: 1 }].concat(moi === null ? [] : [{ nom: "Kévin", val: moi, txt: moi + " EXEMPLE", essais: 3 }]) });
const mjEtat = (mois, fait, moi, palier) => ({ ok: true, ouvert: true, aujourdhui: mois * 100 + 5, calendrier: [{ mois: 202708, ouvert: true, id: "x", univers: "budapest", ico: "🚀", titre: "EXEMPLE" }, { mois: 202709, ouvert: mois >= 202709, empreinte: "ab".repeat(32) }],
  courant: mois === 202709 ? { mois: 202709, id: "traversee", univers: "lasvegas", type: "traversee", contenu: CONTENU, recompense: REC, etat: etatTr(fait, moi, palier) }
    : { mois: 202708, id: "x", univers: "budapest", type: "choix", contenu: Object.assign({}, CONTENU, { ico: "🚀", titre: "EXEMPLE août" }), recompense: REC, etat: { fait: true, jour: 31, scene: {}, ligne: [], tableau: [] } }, finis: [] });
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 300))); };
async function ouvrir(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true, isMobile: !!o.mobile, colorScheme: o.sombre ? "dark" : "light", reducedMotion: o.reduit ? "reduce" : "no-preference" }), p = await ctx.newPage(), err = [];
  const recus = { parties: [], etat: 0, mj: 0, js: 0, debuts: 0 };
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  p.on("request", r => { if (/29-traversee\.js/.test(r.url())) recus.js++; });
  await p.clock.setFixedTime(new Date(o.quand));
  let fait = false, moi = null;
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"), rep = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    if (c.action === "mj") { recus.mj++;
      if (c.op === "apercu") return rep({ ok: true, mois: 202709, id: "traversee", univers: "lasvegas", type: "traversee", contenu: CONTENU, recompense: REC, apercu: true, jour: c.jour || 1, fin: 30, etat: Object.assign(etatTr(false, null, o.palier || 0), { tableau: [{ nom: "Pilote A", val: 14, txt: "14 EXEMPLE" }] }) });
      return rep(o.mois ? mjEtat(o.mois, fait, moi, o.palier) : { ok: true, ouvert: false }); }
    if (c.action === "traversee") { if (c.op === "debut") { recus.debuts++; return o.departKo ? rep({ ok: false, erreur: "saisie", message: "EXEMPLE départ refusé." }) : rep({ ok: true, debut: true, jeton: "jt" + recus.debuts + "abcdef0123" }); }
      if (c.op === "partie") { recus.parties.push(c); fait = true; moi = c.points; if (o.lent) return setTimeout(() => rep({ ok: true, record: true, message: "EXEMPLE lent enregistré", mois: 202709, total: 1, paliers: PALS }), o.lent); return rep({ ok: true, record: true, message: "EXEMPLE enregistré", mois: 202709, total: 52, paliers: PALS, mesEssais: 4 }); }
      recus.etat++;
      return rep({ ok: true, ouvert: true, mois: 202709, meilleurs: [{ nom: "Clément", n: 24 }], total: 52, palier: 1, paliers: PALS }); }
    if (c.action === "tresors") return rep({ ok: true, tresors: [], trouves: [], total: 0 });
    if (["hibou", "croquet", "montagnes", "anneau", "croiseur", "coupdefeu"].includes(c.action)) return rep({ ok: true, ouvert: false });
    if (c.action === "ver") return rep({ ok: true, mois: 202701, pvMax: 600, pv: 600, battu: false, coups: [] });
    rep(c.action === "tickets" || c.action === "avent" || c.action === "bug" || c.action === "mouchard" ? { ok: true } : donnees(o.session, o.jusqua)); });
  await p.addInitScript(([admin]) => { ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.q3dAffichette", "versus.ecurieTeaser", "versus.saison1", "versus.portraitOu"].forEach(k => localStorage.setItem(k, "1"));
    for (let m = 202701; m <= 202712; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); localStorage.setItem("versus.mjFin." + m, "1"); }
    localStorage.setItem("versus.gpVu.2027", "202712"); localStorage.setItem("versus.baVu.2027", "202712"); localStorage.setItem("versus.exclVus", "[]");
    localStorage.setItem("versus.cle", "x"); window.TR_SON_OFF = true; window.CF_SON_OFF = true; window.CR_SON_OFF = true; window.MT_SON_OFF = true; window.CQ_SON_OFF = true; window.HIB_SON_OFF = true; window.VER_SON_OFF = true; if (admin) sessionStorage.setItem("versus.adminOn", "1"); }, [!!o.admin]);
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(2500);
  await p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles, .ba, .mj-rev, .nvs, .ere-voile, .av-ov").forEach(x => x.remove()));
  return { ctx, p, err, recus };
}
const allerCourse = p => p.evaluate(async () => { document.querySelectorAll(".revel, .regles, .tuto, .bulle-portrait, .ba, .av-ov").forEach(x => x.remove()); ETAT.podium = "gp"; GP_ETAPE = null; garder(); allerA("trophees"); rendreTrophees(); await new Promise(r => setTimeout(r, 1800)); document.querySelectorAll(".revel, .regles, .tuto, .bulle-portrait, .ba, .av-ov").forEach(x => x.remove()); });
const T = (p, f, a) => p.evaluate(f, a);
const cap = (p, nom) => p.screenshot({ path: OUT + "/" + nom + ".png" });
const ouvrirJeu = async p => { await T(p, () => document.querySelector(".mj-carte.mj-t-traversee [data-mj-traversee]").click()); await p.waitForSelector(".tr-intro.on", { timeout: 8000 }).catch(() => null); };
/** l'endroit de l'écran pour un point du terrain (gx, gy) */
const ecran = (p, gx, gy) => T(p, ([gx, gy]) => { const J = __TR(), r = document.querySelector(".tr-cv").getBoundingClientRect(); return { x: r.left + J.ox + gx * J.s, y: r.top + J.oy + gy * J.s }; }, [gx, gy]);
/** juste avant l'île n (pilote sans faute, partie « de test » : jamais envoyée), puis le pilote « parfait » joue jusqu'à passer l'île n : sa bulle de nouveauté */
async function jusquIle(p, n) {
  await T(p, n => { __TR_REDEMARRER(); __TR_ILE(n - 1); __TR().S.vies = 3; __TR_PILOTE("parfait", 3); }, n);
  await p.waitForFunction(n => { const S = __TR().S; return S.iles >= n || S.fin; }, n, { timeout: 20000 }).catch(() => null);
  return T(p, () => ({ iles: __TR().S.iles, t: Math.round(__TR().S.t / 60), msg: document.querySelector(".tr-msg").textContent, on: document.querySelector(".tr-msg").classList.contains("on") }));
}

(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--enable-precise-memory-info", "--js-flags=--expose-gc"] });
  const joueur = { role: "perso", nom: "Kévin" };
  // 1. avant l'ouverture : rien de la traversée
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-08-31T23:30:00", session: joueur, jusqua: 202707, mois: 202708 });
    await allerCourse(p);
    ok(recus.js === 0 && !(await p.$("[data-mj-traversee]")) && await T(p, () => typeof window.ouvrirTraversee !== "function" && !/la traversée/i.test(document.body.textContent)), "31/08/2027 à 23 h 30, joueur : le fichier de la traversée n'est pas chargé, aucune carte, aucun mot « la traversée »", recus);
    ok(recus.etat === 0 && recus.parties.length === 0 && recus.debuts === 0, "31/08 : rien n'est demandé ni envoyé au sujet de la traversée");
    ok(await T(p, () => { try { return traverseePourTous() === false; } catch (e) { return false; } }), "31/08 : même en forçant, le jeu ne s'ouvre pas pour un joueur (traverseePourTous = non)");
    ok(!err.length, "31/08 : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 2. septembre : la carte, clair puis sombre
  for (const sombre of [false, true]) {
    const { ctx, p, err } = await ouvrir(b, { quand: "2027-09-05T10:00:00", session: joueur, jusqua: 202708, mois: 202709, sombre, palier: sombre ? 2 : 0 });
    await allerCourse(p);
    const carte = await T(p, () => { const c = document.querySelector(".mj-carte.mj-t-traversee:not(.mj-ap)"); if (!c) return null; c.scrollIntoView({ block: "center" }); const t = c.querySelector(".jf-t");
      const img = c.querySelector(".mj-scene.mj-photo img");
      return { bouton: !!c.querySelector("[data-mj-traversee]"), btTxt: (c.querySelector("[data-mj-traversee]") || {}).textContent, jauge: !!c.querySelector(".mj-commun .jauge"), marques: c.querySelectorAll(".mj-pal").length, pals: (c.querySelector(".mj-pals") || {}).textContent, tab: !!t, essais: (t || {}).textContent || "",
        decor: !!c.querySelector(".mj-scene svg, .mj-scene.mj-photo img"), photo: !!img, imgSrc: img && img.getAttribute("src"), deborde: document.documentElement.scrollWidth > innerWidth + 1, large: c.getBoundingClientRect().right <= innerWidth + 1,
        txt: c.textContent }; });
    ok(carte && carte.bouton && /^\S+ Jouer$/.test(carte.btTxt) && carte.jauge && carte.marques === 3 && /40 ex1/.test(carte.pals) && /130 ex4/.test(carte.pals) && carte.tab && carte.decor, "5/09, " + (sombre ? "sombre" : "clair") + " : la carte de la traversée (image, bouton « ⛵ Jouer », jauge avec 3 marques + la liste des 4 paliers nommés, tableau)", carte && Object.assign({}, carte, { txt: undefined }));
    ok(carte && /Pilote/.test(carte.essais) && /Points/.test(carte.essais) && !/essai/.test(carte.essais), "un seul tableau : pilote, score, points (les essais sont dans le Classement)", carte && carte.essais.slice(0, 160));
    ok(carte && !/mini-jeu/i.test(carte.txt), "la carte ne dit jamais « mini-jeu »", carte && carte.txt.match(/.{30}mini-jeu.{30}/i));
    ok(carte && carte.photo && carte.imgSrc === "img/awards/jeu-202709.webp" && await T(p, () => new Promise(r => { const i = document.querySelector(".mj-carte.mj-t-traversee .mj-scene.mj-photo img"); if (i.complete) r(i.naturalWidth === 640); else { i.onload = () => r(i.naturalWidth === 640); i.onerror = () => r(false); } })), "la carte montre la vraie image du jeu (img/awards/jeu-202709.webp, 640 × 400, la même que les Awards)", carte && carte.imgSrc);
    ok(carte && !carte.deborde && carte.large, "390 px " + (sombre ? "sombre" : "clair") + " : rien ne déborde", carte && { deborde: carte.deborde, large: carte.large });
    if (!sombre) ok(await T(p, () => !!document.querySelector(".onglet[data-vue='trophees'] .mj-pas")), "pas encore joué : la pastille du grand jeu est là");
    if (!sombre) { const rv = await T(p, () => { revelationMJ(MJ.courant, true); const t = (document.querySelector(".mj-rev") || {}).textContent || ""; document.querySelectorAll(".mj-rev").forEach(x => x.remove()); return t; });
      ok(/Rejoue autant que tu veux : ta meilleure partie compte/.test(rv) && !/Un geste par jour/.test(rv), "la révélation du mois : « Rejoue autant que tu veux : ta meilleure partie compte »", rv.slice(-200)); }
    // le décor dessiné (sans l'image) suit les paliers : une bande dorée de plus sur la voile à chaque palier, toute d'or au 4e
    const svg = await T(p, () => [0, 1, 2, 3, 4].map(k => decorTraversee({ palier: k, traversee: 1 }, "x")));
    if (!sombre) ok(svg.every(h => h.length > 400) && new Set(svg).size === 5, "le décor de secours (sans image) : la voile change à chaque palier (5 dessins différents)");
    await T(p, async () => { jxChoisir("jeux"); jxChoisirOnglet("jouer"); rendreTrophees(); await new Promise(r => setTimeout(r, 1200)); document.querySelectorAll(".nv-bulle, .revel, .mj-rev").forEach(x => x.remove());
      const c = document.querySelector("#v-trophees .jx-mj .mj-carte"); if (c) { c.scrollIntoView({ block: "start" }); scrollBy(0, -64); } });
    await p.waitForTimeout(500); await cap(p, "0-carte-" + (sombre ? "sombre" : "clair"));
    await T(p, () => scrollBy(0, 560)); await p.waitForTimeout(300); await cap(p, "0-carte-bas-" + (sombre ? "sombre" : "clair"));
    ok(!err.length, "carte " + (sombre ? "sombre" : "clair") + " : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  if (process.env.SEUL === "carte") { await b.close(); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI (carte seulement)"); process.exit(ko.length ? 1 : 0); }
  // 3-5. le jeu (joueur, septembre)
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-09-05T10:00:00", session: joueur, jusqua: 202708, mois: 202709, palier: 1 });
    await allerCourse(p); await ouvrirJeu(p);
    const intro = await T(p, () => { const e = document.querySelector(".tr-intro.on"); return e && e.textContent; });
    ok(intro && /Doigt posé sous la galère/.test(intro) && /Doigt levé : elle ralentit/.test(intro) && /3 vies/.test(intro) && /Passe le plus d'îles possible/.test(intro) && /Chaque partie est différente/.test(intro), "l'intro dit le geste (doigt posé : elle file et suit ; levé : elle ralentit), les vies, le but et que chaque partie est différente", intro && intro.slice(0, 300));
    ok(intro && /Une nouveauté à chaque étape/.test(intro) && /Règle EXEMPLE une/.test(intro) && /Prendre la mer/.test(intro) && /une bande dorée/.test(intro) && !/Aperçu, partir de/.test(intro), "l'intro annonce les nouveautés, montre la règle du serveur et la bande dorée déjà gagnée ; pas de choix de départ chez un joueur", intro && intro.slice(-220));
    ok(recus.js === 1 && recus.etat === 0 && !(await p.$(".tr-intro .mj-fant")), "le fichier de la traversée se charge au toucher (une fois) ; aucun fantôme : ni choix à l'intro, ni demande au serveur", recus);
    await cap(p, "1-intro-clair");
    await p.click(".tr-go"); await p.waitForTimeout(700);
    ok(recus.debuts === 1, "« Prendre la mer » : le départ est noté par le serveur (une demande)", recus.debuts);
    const deb = await T(p, () => ({ msg: document.querySelector(".tr-msg").textContent, hud: document.querySelector(".tr-hud").textContent, graine: __TR().S.jeton }));
    ok(/Pose le doigt sous la galère/.test(deb.msg) && /🏝️ 0/.test(deb.hud) && /→ Ismaros/.test(deb.hud) && /❤️❤️❤️/.test(deb.hud), "au départ : la bulle « 👆 Pose le doigt sous la galère », le haut montre 🏝️ 0, la prochaine île (→ Ismaros), ❤️❤️❤️", deb);
    ok(deb.graine === "jt1abcdef0123", "le jeton du serveur est la graine de la mer de cette partie", deb.graine);
    await p.waitForTimeout(500); await cap(p, "2-debut-clair");
    // le vrai geste : le doigt posé à droite hisse la voile et la galère part à droite ; levé, la voile descend
    const v0 = await T(p, () => ({ v: __TR().S.v, x: __TR().S.x / __TR_MOTEUR.U }));
    const d = await ecran(p, 260, 520); await p.mouse.move(d.x, d.y); await p.mouse.down(); await p.waitForTimeout(450);
    const v1 = await T(p, () => ({ doigt: __TR().S.doigt, tx: __TR().S.tx / __TR_MOTEUR.U, v: __TR().S.v, x: __TR().S.x / __TR_MOTEUR.U }));
    const d2 = await ecran(p, 110, 560); await p.mouse.move(d2.x, d2.y, { steps: 4 }); await p.waitForTimeout(450);
    const v2 = await T(p, () => ({ tx: __TR().S.tx / __TR_MOTEUR.U, x: __TR().S.x / __TR_MOTEUR.U }));
    await p.mouse.up(); await p.waitForTimeout(400);
    const v3 = await T(p, () => ({ doigt: __TR().S.doigt, v: __TR().S.v }));
    ok(v1.doigt && Math.abs(v1.tx - 260) <= 5 && v1.x > v0.x + 10 && v1.v > v0.v, "doigt posé à droite : la voile se hisse, la galère accélère et file vers le doigt (" + Math.round(v0.x) + " → " + Math.round(v1.x) + " px)", { v0, v1 });
    ok(Math.abs(v2.tx - 110) <= 5 && v2.x < v1.x - 10, "le doigt glisse à gauche : la galère le suit (" + Math.round(v1.x) + " → " + Math.round(v2.x) + " px)", v2);
    ok(!v3.doigt && v3.v < v1.v, "doigt levé : la voile descend, la galère ralentit", v3);
    const cib = await T(p, () => [20, 100, 180, 333].map(x => ({ x, g: __TR_CIBLE({ x, y: 300 }) })).map(o => ({ x: o.x, vise: (o.g - 1) * 5 })));
    ok(cib.every(o => Math.abs(o.vise - o.x) <= 2.5), "le toucher correspond au dessin : la galère vise la verticale du doigt (à 2,5 px près)", cib);
    // les nouveautés, une à la fois, chacune avec sa bulle (partie marquée « de test », jamais envoyée)
    const NV = [[2, /tempête te suit/, "3-tempete"], [3, /tourbillons/, "4-tourbillons"], [5, /Sirènes/, "5-sirenes"], [7, /Éole souffle/, "6-eole"], [9, /Cyclope lance des rochers/, "7-cyclope"], [12, /détroit/, "8-detroit"]];
    for (const [n, re, fic] of NV) {
      const r = await jusquIle(p, n);
      ok(r.iles === n && r.on && re.test(r.msg), "après l'île " + n + " : la nouveauté arrive avec sa bulle (« " + r.msg.slice(0, 70) + " »)", r);
      // la capture montre la nouveauté elle-même : le coup de vent qui souffle (flèche d'Éole), le Cyclope qui lance
      if (n === 7) await p.waitForFunction(() => { const S = __TR().S; return S.vent && S.t >= S.vent.t0 - 20 || S.fin; }, null, { timeout: 15000 }).catch(() => null);
      else if (n === 9) await p.waitForFunction(() => __TR().S.tirs.length > 0 || __TR().S.fin, null, { timeout: 15000 }).catch(() => null);
      else await p.waitForTimeout(1800);
      if (n === 7 || n === 9) await p.waitForTimeout(350);
      await cap(p, fic);
    }
    // Ithaque, à la 20e île
    { const r = await jusquIle(p, 20); ok(r.iles === 20 && /Ithaque/.test(r.msg), "à la 20e île : « 🏛️ Ithaque ! », et la mer continue", r); await p.waitForTimeout(500); await cap(p, "9-ithaque");
      ok(/🌊 La mer s'emballe !/.test(r.msg) && /toutes les 5 îles/.test(r.msg) && !/La mer continue/.test(r.msg), "à Ithaque, la bulle prévient : « 🌊 La mer s'emballe ! », un danger de plus toutes les 5 îles", r.msg); }
    { const r = await jusquIle(p, 25), v = await T(p, () => { const M = __TR_MOTEUR; return { v20: M.vHaut(20), v25: M.vHaut(25), d: M.demi(25) / M.U, ep: __TR().S.ob.filter(o => o.k === "planche").length }; });   // 09/12 : après Ithaque, la mer s'emballe
      ok(r.iles === 25 && /Éole se déchaîne/.test(r.msg) && r.on, "à la 25e île, la bulle du premier danger renforcé : « " + r.msg.slice(0, 60) + " »", r);
      ok(r.iles === 25 && v.v25 > v.v20 + 6 && v.d < 44 && v.ep === 0, "à la 25e île : la galère file plus vite qu'à Ithaque (" + Math.round(v.v25 * 60 / 16) + " px/s contre " + Math.round(v.v20 * 60 / 16) + "), le chenal a rétréci (" + v.d * 2 + " px), aucune épave", { r, v });
      await p.waitForTimeout(1200); await cap(p, "9b-ile25-clair"); await p.emulateMedia({ colorScheme: "dark" }); await p.waitForTimeout(700); await cap(p, "9b-ile25-sombre"); await p.emulateMedia({ colorScheme: "light" });
      { const r2 = await jusquIle(p, 30), vu = await p.waitForFunction(() => /Le Cyclope enrage/.test(document.querySelector(".tr-msg").textContent) && document.querySelector(".tr-msg").classList.contains("on"), null, { timeout: 4000 }).then(() => true).catch(() => false);
        ok(r2.iles === 30 && vu, "à la 30e île : la bulle « 👁️ Le Cyclope enrage » (même si un choc arrive au même moment, elle revient juste après ; vu : « " + r2.msg.slice(0, 40) + " »)", r2); } }
    // un choc : −1 ❤️, la bulle le dit
    const tch = await T(p, async () => { __TR_REDEMARRER(); __TR_ILE(3); const J = __TR(); __TR_PILOTE(null); J.S.vies = 3; const v0 = J.S.vies;
      for (let i = 0; i < 1500 && J.S.vies === v0; i++) await new Promise(r => setTimeout(r, 20));
      return { v: J.S.vies, msg: document.querySelector(".tr-msg").textContent, hud: document.querySelector(".tr-v").textContent }; });
    ok(tch.v === 2 && /−1 ❤️/.test(tch.msg) && /🤍/.test(tch.hud), "un choc (sans toucher, la voile basse) : −1 ❤️, la bulle dit quoi (« " + tch.msg + " »), un cœur blanc dans le haut", tch);
    await p.waitForTimeout(150); await cap(p, "10-choc");
    // 5. une vraie partie, jouée de bout en bout (pilote « débutant ») : elle part au serveur
    await T(p, () => { const J = __TR(); J.S.fin = true; }); await p.waitForTimeout(500);
    const n0 = recus.parties.length;
    ok(n0 === 0, "une partie modifiée par le test (îles sautées) n'est jamais envoyée", n0);
    await p.waitForSelector(".tr-rejouer", { timeout: 5000 }); await p.click(".tr-rejouer"); await p.waitForTimeout(200); await T(p, () => __TR_PILOTE("debutant", 5));
    await p.waitForFunction(() => __TR().etat === "fin", null, { timeout: 150000 }).catch(() => null);
    for (let i = 0; i < 40 && recus.parties.length < n0 + 1; i++) await p.waitForTimeout(250);
    const c = recus.parties[recus.parties.length - 1] || {}, rejoue = await T(p, ([g, j]) => { const R = __TR_MOTEUR.rejouer(g, 1e7, j); return R && { pts: R.pts, fin: R.fin, sansGraine: R.sansGraine }; }, [c.gestes || "", c.jeton]);
    ok(recus.parties.length === n0 + 1 && c.points >= 0 && c.mois === 202709 && /^jt\d+abcdef0123$/.test(c.jeton) && /^[A-Za-z0-9_-]+$/.test(c.gestes) && rejoue && rejoue.pts === c.points && rejoue.fin && !rejoue.sansGraine,
      "la partie part au serveur une fois : " + c.points + " îles, mois de départ, les gestes que le moteur rejoue AVEC SON JETON pour retrouver exactement le même score", { n: recus.parties.length - n0, points: c.points, rejoue, gestes: (c.gestes || "").length });
    for (let i = 0; i < 40 && recus.mj < 3; i++) await p.waitForTimeout(250);
    ok(recus.mj >= 2, "après la partie, la carte du grand jeu est redemandée", recus.mj);
    const fin = await T(p, () => (document.querySelector(".tr-msg.fin") || {}).textContent || "");
    ok(/Naufrage/.test(fin) && /🏝️ \d/.test(fin) && /îles? passées?/.test(fin) && /⏱/.test(fin) && /💥 \d choc/.test(fin) && /EXEMPLE enregistré/.test(fin) && /ensemble : 52 \/ 130 îles/.test(fin) && /✋ 4 essais/.test(fin) && /Rejouer/.test(fin),
      "l'écran de fin résume : 🏝️ îles passées, ⏱ durée, la dernière île, les chocs, la partie enregistrée, le total du groupe et mes essais ✋", fin.slice(0, 300));
    await cap(p, "11-fin-clair");
    // une partie arrêtée en cours (✕) compte telle quelle
    await p.click(".tr-rejouer"); await p.waitForTimeout(300); await T(p, () => __TR_PILOTE("bon", 5)); await p.waitForTimeout(12000);
    await T(p, () => localStorage.removeItem("versus.traverseeMeilleur." + (new Date().getFullYear() * 100 + new Date().getMonth() + 1)));
    const n1 = recus.parties.length, ptsA = await T(p, () => __TR().S.iles); await p.click(".tr-x"); for (let i = 0; i < 20 && recus.parties.length === n1; i++) await p.waitForTimeout(150);
    const ar = await T(p, () => ({ rec: localStorage.getItem("versus.traverseeMeilleur." + (new Date().getFullYear() * 100 + new Date().getMonth() + 1)), toast: /Partie arrêtée : tes \d+ îles? compte|Partie précédente : ✅/.test(document.body.textContent) }));
    const rj = recus.parties[n1] ? await T(p, a => __TR_MOTEUR.rejouer(a.gestes, 1e7, a.jeton).pts, recus.parties[n1]) : -1;
    ok(recus.parties.length === n1 + 1 && Math.abs(recus.parties[n1].points - ptsA) <= 1 && rj === recus.parties[n1].points && !(await p.$(".tr-ov")) && ar.rec === String(recus.parties[n1].points) && ar.toast, "fermer en pleine partie (✕) : le jeu se ferme, « 🏁 Partie arrêtée : tes îles comptent », record gardé et partie envoyée (rejouée : " + rj + " îles)", { ar, rj, ptsA });
    // le bouton retour du téléphone
    await ouvrirJeu(p);
    const retour = await T(p, () => { const f = typeof fermerFenetreOuverte === "function" && fermerFenetreOuverte(); return { f, reste: !!document.querySelector(".tr-ov") }; });
    ok(retour.f && !retour.reste, "le bouton retour du téléphone ferme le jeu (fermerFenetreOuverte)", retour); await p.waitForTimeout(400);
    ok(!err.length, "le jeu : 0 erreur JS", err.slice(0, 4)); await ctx.close(); }
  // 5 bis. le départ n'a pas pu être noté : la partie se joue, un message prévient, rien n'est envoyé à la fin
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-09-05T10:00:00", session: joueur, jusqua: 202708, mois: 202709, departKo: true, sombre: true, palier: 2 });
    await allerCourse(p); await ouvrirJeu(p);
    await cap(p, "1-intro-sombre");
    await p.click(".tr-go"); await p.waitForTimeout(900);
    const m = await T(p, () => document.querySelector(".tr-msg").textContent);
    await p.waitForTimeout(1500); await cap(p, "2-debut-sombre");
    await T(p, () => __TR_PILOTE("moyen", 4)); await p.waitForTimeout(5000); await cap(p, "2b-en-mer-sombre");
    await T(p, () => __TR_PILOTE(null));
    await p.waitForFunction(() => __TR().etat === "fin", null, { timeout: 150000 }); await p.waitForTimeout(800);
    const fin = await T(p, () => (document.querySelector(".tr-msg.fin .tr-env") || {}).textContent || "");
    ok(/EXEMPLE départ refusé/.test(m) && /ne comptera pas/.test(m) && /ne compte pas/.test(fin) && recus.parties.length === 0, "départ refusé par le serveur : on joue quand même, le message du serveur dit pourquoi, la partie ne comptera pas, et rien n'est envoyé", { m, fin, parties: recus.parties.length });
    await cap(p, "11-fin-sombre");
    ok(!err.length, "départ non noté : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  { const ctx = await b.newContext(), pg = await ctx.newPage(); await pg.addInitScript(() => { Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false }); });
    await pg.goto("http://localhost:" + PORT + "/index.html"); await pg.addScriptTag({ url: "http://localhost:" + PORT + "/js/29-traversee.js" });
    const acces = await pg.evaluate(() => Object.keys(window).filter(k => /^__TR/.test(k) && k !== "__TR_SANS_ENVOI" && k !== "__TR_C").concat(typeof window.ouvrirTraversee === "function" ? [] : ["ouvrirTraversee absent"]));
    ok(!acces.length, "chez un joueur (navigateur normal) : aucun accès de test (pas de pilote automatique ni de moteur depuis la console)", acces); await ctx.close(); }
  // relance rapide : on relance tout de suite ; la réponse de la partie précédente arrive après : elle est signalée
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-09-05T10:00:00", session: joueur, jusqua: 202708, mois: 202709, lent: 2500 });
    await allerCourse(p); await ouvrirJeu(p);
    await p.click(".tr-go"); await p.waitForTimeout(300); await T(p, () => __TR_PILOTE("debutant", 9)); await p.waitForFunction(() => __TR().etat === "fin", null, { timeout: 150000 });
    await p.waitForSelector(".tr-rejouer", { timeout: 5000 }); await p.click(".tr-rejouer"); await p.waitForTimeout(3000);
    const m = await T(p, () => document.querySelector(".tr-msg").textContent);
    ok(recus.parties.length === 1 && recus.parties[0].jeton === "jt1abcdef0123" && recus.debuts === 2 && /Partie précédente/.test(m) && /EXEMPLE lent enregistré/.test(m), "relancé avant la réponse : la partie part avec SON jeton (jt1…), et sa réponse est signalée (« Partie précédente : … ») pendant la nouvelle partie", { m, debuts: recus.debuts });
    ok(!err.length, "relance rapide : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 6. aperçu admin (décembre 2026) : rien n'est envoyé ; départ plus loin ; paliers ; paysage ; fluidité ; mémoire
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2026-12-10T10:00:00", mobile: true, session: { role: "admin" }, jusqua: 202611, admin: true, palier: 0 });
    await T(p, async () => { apercuMJ(202709); await new Promise(r => setTimeout(r, 1500)); });
    const btn = await p.$(".mj-apercu [data-mj-traversee]"); ok(!!btn, "aperçu admin de septembre : la carte de la traversée avec son bouton");
    if (btn) { await btn.click(); await p.waitForSelector(".tr-intro.on", { timeout: 8000 }).catch(() => null);
      const it = await T(p, () => document.querySelector(".tr-intro").textContent);
      ok(/aperçu : rien n'est envoyé/.test(it) && /Aperçu, partir de/.test(it) && /9 · Cyclope/.test(it) && /12 · détroit/.test(it), "aperçu : l'intro dit que rien n'est envoyé et propose de partir de l'île 1, 5, 9 ou 12", it.slice(-200));
      await cap(p, "12-apercu-intro");
      await p.click("input[name=tr-dep][value='9']"); await p.click(".tr-go"); await p.waitForTimeout(500);
      const d9 = await T(p, () => ({ iles: __TR().S.iles, test: __TR().test }));
      ok(d9.iles === 8 && d9.test, "aperçu, « partir de l'île 9 » : la galère part juste avant la 9e île (partie de test)", d9);
      // les paliers : la voile gagne une bande dorée à chaque palier (0 à 4)
      for (const k of [0, 1, 2, 3, 4]) { await T(p, k => { __TR().palier = k; __TR_ILE(9 + k); __TR_PILOTE("parfait", 3); }, k); await p.waitForTimeout(1400); await T(p, () => document.querySelector(".tr-msg").classList.remove("on")); await cap(p, "13-voile-" + k); }
      ok(await T(p, () => __TR().palier === 4 && Object.keys(__TR().lut).some(c => c === "b14")), "la voile : une bande dorée à chaque palier, toute d'or au 4e (captures 13-voile-0 à 4)");
      // paysage sur un téléphone : on demande de tourner, le jeu attend
      await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(600);
      const pay = await T(p, async () => { const t0 = __TR().S.t; await new Promise(r => setTimeout(r, 800)); return { vis: getComputedStyle(document.querySelector(".tr-tourne")).display !== "none", txt: document.querySelector(".tr-tourne").textContent, arret: __TR().S.t - t0 === 0 }; });
      ok(pay.vis && /Tourne ton téléphone en hauteur/.test(pay.txt) && pay.arret, "en paysage sur un téléphone : « 📱 Tourne ton téléphone en hauteur », le jeu attend", pay);
      await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(400);
      await T(p, () => { __TR().palier = 0; });
      // fluidité : 30 s dans le détroit (tout à la fois), puis 30 s avec le processeur ralenti ×4 ; le pilote « sans faute » tient la barre
      // (son calcul est presque nul, comme un vrai doigt : on mesure le jeu, pas le robot ; le « parfait » cherche son chemin sur une grille, bien plus lourd)
      await T(p, () => { __TR_ILE(13); const J = __TR(); J.S.vies = 999; __TR_PILOTE("exact", 3); window.__IPS = []; let d = 0; const f = t => { if (d) __IPS.push(t - d); d = t; if (__TR()) requestAnimationFrame(f); }; requestAnimationFrame(f); });
      const mesurer = t0 => T(p, t0 => { const v = __IPS.slice(), d = (performance.now() - t0) / 1000, lents = v.filter(x => x > 50).length;
        return { images: v.length, secondes: +d.toFixed(1), ips: +(v.length / d).toFixed(1), lents, pire: Math.round(Math.max(...v)), definition: __TR().qual, coutMs: +__TR().cout.toFixed(2), iles: __TR().S.iles, obstacles: __TR().S.ob.length }; }, t0);
      const depart = () => T(p, () => (__IPS.length = 0, performance.now()));
      const D1 = RAPIDE ? 10000 : 30000;
      let t0 = await depart(); await p.waitForTimeout(D1); const m1 = await mesurer(t0);
      ok(m1.ips >= 50 && m1.lents <= m1.images * .03, "fluidité (processeur normal, " + D1 / 1000 + " s dans le détroit) : " + m1.ips + " images/s, " + m1.coutMs + " ms de calcul par image", m1);
      const cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 }); t0 = await depart(); await p.waitForTimeout(D1); const m2 = await mesurer(t0);
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
      ok(m2.secondes >= D1 / 1000 - 1 && m2.ips >= 45 && m2.lents <= Math.max(2, m2.images * .002), "fluidité (processeur ralenti ×4, téléphone moyen, " + D1 / 1000 + " s) : " + m2.ips + " images/s, " + m2.lents + " images de plus de 50 ms (pire " + m2.pire + " ms), définition ×" + m2.definition, m2);
      // une longue partie : la mémoire ne grossit pas
      const mem = async () => { await cdp.send("HeapProfiler.collectGarbage"); const h = await cdp.send("Runtime.getHeapUsage"); const J = await T(p, () => ({ iles: __TR().S.iles, lut: Object.keys(__TR().lut).length, ob: __TR().S.ob.length, cor: __TR().S.cor.length, plans: Object.keys(__TR().S.plans).length, gestes: __TR().gestes.length })); return Object.assign({ mo: +(h.usedSize / 1048576).toFixed(1) }, J); };
      await cdp.send("HeapProfiler.enable"); const a0 = await mem(); await p.waitForTimeout(RAPIDE ? 30000 : 90000); const a1 = await mem();
      ok(a1.iles - a0.iles >= (RAPIDE ? 4 : 12) && a1.lut <= 80 && a1.ob <= 120 && a1.cor <= 40 && a1.plans <= 12 && a1.mo - a0.mo < 8, "longue partie (" + (RAPIDE ? 30 : 90) + " s de plus, île " + a0.iles + " → " + a1.iles + ") : mémoire " + a0.mo + " → " + a1.mo + " Mo, " + a1.lut + " dessins gardés, " + a1.ob + " obstacles en mémoire (ceux passés sont oubliés : pas de fuite)", { a0, a1 });
      await T(p, () => { window.__TR_PILOTE(null); const J = __TR(); J.S.fin = true; }); await p.waitForTimeout(1500);
      const t = await T(p, () => (document.querySelector(".tr-msg.fin") || {}).textContent || "");
      ok(recus.parties.length === 0 && recus.etat === 0 && recus.debuts === 0 && /Aperçu/.test(t), "aperçu : rien n'est envoyé (ni départ, ni score)", { parties: recus.parties.length, etat: recus.etat, debuts: recus.debuts });
      await cap(p, "14-apercu-fin");
      await T(p, () => fermerTraversee()); ok(recus.parties.length === 0, "aperçu : fermer n'envoie rien non plus"); }
    ok(!err.length, "aperçu : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 6 bis. animations réduites : pas de secousse ni de flash
  { const { ctx, p, err } = await ouvrir(b, { quand: "2026-12-10T10:00:00", mobile: true, session: { role: "admin" }, jusqua: 202611, admin: true, reduit: true });
    await T(p, async () => { apercuMJ(202709); await new Promise(r => setTimeout(r, 1500)); }); await p.click(".mj-apercu [data-mj-traversee]"); await p.waitForSelector(".tr-intro.on", { timeout: 8000 }); await p.click(".tr-go"); await p.waitForTimeout(300);
    const r = await T(p, async () => { const J = __TR(); __TR_ILE(3); const v0 = J.S.vies; let max = 0; for (let i = 0; i < 1500 && J.S.vies === v0; i++) { await new Promise(r => setTimeout(r, 20)); max = Math.max(max, J.secousse, J.flash); } await new Promise(r => setTimeout(r, 100)); return { reduit: J.reduit, perdu: J.S.vies < v0, max: Math.max(max, J.secousse, J.flash) }; });
    ok(r.reduit && r.perdu && r.max <= 0, "« animations réduites » : un choc sans secousse ni flash", r);
    ok(!err.length, "animations réduites : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 7. le moteur du serveur est celui de l'appli (dépôt privé à côté)
  { const RAC = process.env.APP_SCRIPTS || path.join(__dirname, "..", "..", "app_scripts"), f = path.join(RAC, "versus", "Traversee.js");
    if (fs.existsSync(f)) { const bloc = t => { const a = t.indexOf("/* ⛵ <<MOTEUR-TRAVERSEE"), z = t.indexOf("/* MOTEUR-TRAVERSEE>> */"); return a >= 0 && z > a ? t.slice(a, z) : null; };
      const sv = bloc(fs.readFileSync(f, "utf8")), ap = bloc(fs.readFileSync(path.join(__dirname, "..", "js", "29-traversee.js"), "utf8"));
      ok(!!sv && sv === ap, "le serveur rejoue avec EXACTEMENT le même moteur que l'appli (bloc « MOTEUR-TRAVERSEE » identique)"); }
    else console.log("IGNORÉ : dépôt privé introuvable, moteur du serveur non comparé"); }
  await b.close(); console.log("\nCaptures : " + OUT); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
