/* Test (02/12/2026) · 🪨 les montagnes flottantes, mini-jeu de MAI 2027 (js/16-montagnes.js, peintre « montagnes » de js/9-minijeux.js, chargerJeuMontagnes de js/10-avent.js).
   Fausses données uniquement (serveur Google intercepté, textes INVENTÉS : jamais les vraies règles, qui vivent dans le dépôt privé).
   1. 30/04/2027, un joueur : rien des montagnes (ni fichier chargé, ni carte, ni demande) ;
   2. 5/05/2027, Kévin : la carte « montagnes » (bouton, jauge à paliers, tableau avec les essais ✋), la pastille ; 390 px clair et sombre ;
   3. un toucher ouvre le jeu : règles de base + règle du serveur, fantômes des amis (jamais le mien) en silhouettes, drapeau sur leur rocher record ;
   4. le vrai geste à la souris (comme le doigt) : maintenir = la jauge monte, puis redescend ; lâcher = le saut ; atterrissage, centre (+2), chute (−1 ❤️,
      on repart du même rocher), effritement (seulement après le seuil : le rocher tremble, des éclats tombent, il s'écroule), montée de la difficulté ;
   5. une vraie partie finie : elle part au serveur (points, appuis que le moteur rejoue = points, mois de départ), la carte est redemandée, ✋ essais ;
      une partie arrêtée en cours (✕) part aussi ; le bouton retour ferme le jeu ; départ non noté = rien n'est envoyé ;
   6. aperçu admin (décembre 2026) : fantômes inventés, RIEN n'est envoyé ; paysage : « Tourne ton téléphone » ;
      fluidité 30 s (normal puis processeur ×4) ; une longue partie (2 min) sans fuite de mémoire ;
   7. si le dépôt privé est à côté (APP_SCRIPTS) : le moteur du serveur est la copie EXACTE de celui de l'appli.
   0 erreur JS partout. Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/tmontagnes.js  (PORT=…, CAPTURES=…, FINAL=dossier des 3 captures, RAPIDE=1 : fluidité et mémoire plus courtes) */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const { donnees } = require("./tmj-commun.js"), verifierChoixFantomes = require("./fantomes-choix.js");
const PORT = process.env.PORT || 8771, OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "montagnes"); fs.mkdirSync(OUT, { recursive: true });
const FINAL = process.env.FINAL || OUT; fs.mkdirSync(FINAL, { recursive: true });
const RAPIDE = !!process.env.RAPIDE;
const CONTENU = { ico: "🪨", titre: "EXEMPLE montagnes", but: "Ton but : EXEMPLE", accroche: "Accroche EXEMPLE.", regle: ["Règle EXEMPLE une.", "Règle EXEMPLE deux."], recompense: "EXEMPLE" };
const REC = { trophee: { ico: "🌳", nom: "EXEMPLE" }, titre: "EXEMPLE", objet: ["plaque", "eywa"] };
const etatMt = (fait, moi, palier) => ({ fait, jour: 5, scene: { a: 3, b: palier >= 3 ? 1 : 0, palier: palier || 0, montagnes: 1 }, ligne: ["EXEMPLE ligne une.", "EXEMPLE ligne deux."], compteurs: [{ ico: "⭐", lib: "EXEMPLE", val: moi === null ? "—" : moi }],
  commun: { ico: "🌳", lib: "EXEMPLE commun", val: 300, objectif: 1000, reussi: false, paliers: [400, 700, 1000], palLib: ["ex1", "ex2", "ex3"] },
  tableau: [{ nom: "Clément", val: 120, txt: "120 EXEMPLE", essais: 7 }, { nom: "Devlin", val: 60, txt: "60 EXEMPLE", essais: 1 }].concat(moi === null ? [] : [{ nom: "Kévin", val: moi, txt: moi + " EXEMPLE", essais: 3 }]) });
const mjEtat = (mois, fait, moi, palier) => ({ ok: true, ouvert: true, aujourdhui: mois * 100 + 5, calendrier: [{ mois: 202704, ouvert: true, id: "x", univers: "suzuka", ico: "💍", titre: "EXEMPLE" }, { mois: 202705, ouvert: mois >= 202705, empreinte: "ab".repeat(32) }],
  courant: mois === 202705 ? { mois: 202705, id: "montagnes", univers: "miami", type: "montagnes", contenu: CONTENU, recompense: REC, etat: etatMt(fait, moi, palier) }
    : { mois: 202704, id: "x", univers: "suzuka", type: "choix", contenu: Object.assign({}, CONTENU, { ico: "💍", titre: "EXEMPLE avril" }), recompense: REC, etat: { fait: true, jour: 30, scene: {}, ligne: [], tableau: [] } }, finis: [] });
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 300))); };
let FANT = null;   // les fantômes envoyés par le faux serveur : de vraies parties jouées par les pilotes automatiques (préparées dans la page, une fois)
/** mon record (Kévin), envoyé à part par le faux serveur ; son score reste sous celui de Clément (le 1er) pour que « Les 2 » montre les deux */
const MON = () => { const k = FANT.find(f => f.nom === "Kévin"), c = FANT.find(f => f.nom === "Clément"); return { n: Math.min(k.n, c.n - 1), r: k.r, f: k.f }; };
async function ouvrir(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true, isMobile: !!o.mobile, colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  const recus = { parties: [], etat: 0, fant: 0, mj: 0, js: 0, debuts: 0 };
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  p.on("request", r => { if (/16-montagnes\.js/.test(r.url())) recus.js++; });
  await p.clock.setFixedTime(new Date(o.quand));
  let fait = false, moi = null;
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"), rep = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    if (c.action === "mj") { recus.mj++;
      if (c.op === "apercu") return rep({ ok: true, mois: 202705, id: "montagnes", univers: "miami", type: "montagnes", contenu: CONTENU, recompense: REC, apercu: true, jour: c.jour || 1, fin: 31, etat: Object.assign(etatMt(false, null, 3), { tableau: [{ nom: "Pilote A", val: 88, txt: "88 EXEMPLE" }] }) });
      return rep(o.mois ? mjEtat(o.mois, fait, moi, o.palier) : { ok: true, ouvert: false }); }
    if (c.action === "montagnes") { if (c.op === "debut") { recus.debuts++; return o.departKo ? rep({ ok: false, erreur: "saisie", message: "EXEMPLE départ refusé." }) : rep({ ok: true, debut: true, jeton: "jt" + recus.debuts }); }
      if (c.op === "partie") { recus.parties.push(c); fait = true; moi = c.points; if (o.lent) return setTimeout(() => rep({ ok: true, record: true, message: "EXEMPLE lent enregistré", mois: 202705, total: 1, paliers: [400, 700, 1000] }), o.lent); return rep({ ok: true, record: true, message: "EXEMPLE enregistré", mois: 202705, ouvert: true, total: 300 + c.points, palier: 1, paliers: [400, 700, 1000], meilleurs: [], mesEssais: 4 }); }
      recus.etat++; if (c.fantomes) recus.fant++;
      return rep({ ok: true, ouvert: true, mois: 202705, meilleurs: [{ nom: "Clément", n: 120 }], total: 300, palier: 1, paliers: [400, 700, 1000], fantomes: c.fantomes ? FANT : undefined, monFantome: c.fantomes ? MON() : undefined }); }
    if (c.action === "tresors") return rep({ ok: true, tresors: [], trouves: [], total: 0 });
    if (c.action === "hibou" || c.action === "croquet") return rep({ ok: true, ouvert: false });
    if (c.action === "ver") return rep({ ok: true, mois: 202701, pvMax: 600, pv: 600, battu: false, coups: [] });
    rep(c.action === "tickets" || c.action === "avent" || c.action === "bug" || c.action === "mouchard" ? { ok: true } : donnees(o.session, o.jusqua)); });
  await p.addInitScript(([admin]) => { ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.q3dAffichette", "versus.ecurieTeaser", "versus.saison1", "versus.portraitOu"].forEach(k => localStorage.setItem(k, "1"));
    for (let m = 202701; m <= 202712; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); localStorage.setItem("versus.mjFin." + m, "1"); }
    localStorage.setItem("versus.gpVu.2027", "202712"); localStorage.setItem("versus.baVu.2027", "202712"); localStorage.setItem("versus.exclVus", "[]");
    localStorage.setItem("versus.cle", "x"); window.MT_SON_OFF = true; window.CQ_SON_OFF = true; window.HIB_SON_OFF = true; window.VER_SON_OFF = true; if (admin) sessionStorage.setItem("versus.adminOn", "1"); }, [!!o.admin]);
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(2500);
  await p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles, .ba, .mj-rev, .nvs, .ere-voile, .av-ov").forEach(x => x.remove()));
  return { ctx, p, err, recus };
}
const allerCourse = p => p.evaluate(async () => { document.querySelectorAll(".revel, .regles, .tuto, .bulle-portrait, .ba, .av-ov").forEach(x => x.remove()); ETAT.podium = "gp"; GP_ETAPE = null; garder(); allerA("trophees"); rendreTrophees(); await new Promise(r => setTimeout(r, 1800)); document.querySelectorAll(".revel, .regles, .tuto, .ba, .mj-rev").forEach(x => x.remove()); });
/** dans la page : un « doigt » commandé (il appuie au pas « press » et lâche quand la jauge a tenu h pas), qui passe par le même chemin que le vrai doigt */
const doigt = (p, quoi) => p.evaluate(quoi => { const J = __MT(), M = __MT_MOTEUR; let plan = null;
  const issue = (S, press, h) => { const C = M.copie(S); let q = 0, parti = false; while (q++ < 2000) { const ap = C.t + 1 < press ? false : C.etat === "sol" ? !parti : C.etat === "charge" ? C.h < h : false; M.pas(C, ap); if (C.ev.indexOf("saut") >= 0) parti = true;
    if (C.i > S.i) return C.ev.indexOf("centre") >= 0 ? "centre" : "atterri"; if (C.etat === "chute") return "chute"; if (C.ev.indexOf("repose") >= 0) return "repose"; C.ev.length = 0; } return "?"; };
  J.auto = S => { if (S.etat !== "sol" && S.etat !== "charge") { plan = null; return false; } if (!plan || plan.i !== S.i || plan.v !== S.vies) { const n = M.roc(S, S.i + 1), u = 1 / n.vit / M.PAS, press = S.t + 30;
      const milieu = Math.round((n.lo + n.hi) / 2 * u), cands = quoi === "rate" ? [u, u * .99, u * 1.02, u * 1.05, u * .97].map(Math.round) : quoi === "centre" ? Array.from({ length: Math.ceil((n.hi - n.lo) * u) + 3 }, (_, k) => Math.floor(n.lo * u) - 1 + k) : [milieu];
      const voulu = quoi === "rate" ? "chute" : quoi === "centre" ? "centre" : null; plan = { i: S.i, v: S.vies, press, h: voulu ? (cands.find(h => issue(S, press, h) === voulu) || milieu) : milieu }; }
    if (S.t + 1 < plan.press) return false; if (S.etat === "sol") return true; return S.h < plan.h; }; }, quoi);
const arret = p => p.evaluate(() => { __MT().auto = null; });

(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--enable-precise-memory-info", "--js-flags=--expose-gc"] });
  const joueur = { role: "perso", nom: "Kévin" };
  // les fantômes du faux serveur : deux vraies parties jouées par les pilotes automatiques (Clément, Devlin) + une de Kévin (que l'appli doit ignorer)
  { const pg = await (await b.newContext()).newPage(); await pg.goto("http://localhost:" + PORT + "/index.html"); await pg.addScriptTag({ url: "http://localhost:" + PORT + "/js/16-montagnes.js" });
    FANT = await pg.evaluate(() => [["Clément", "moyen", 9], ["Devlin", "debutant", 4], ["Kévin", "moyen", 2]].map(([nom, niv, g]) => { const s = __MT_SIM(niv, g, 120); return { nom, n: s.pts, r: s.rec, f: s.fant }; }));
    await pg.context().close(); }
  // 1. avant l'ouverture : rien des montagnes
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-04-30T23:30:00", session: joueur, jusqua: 202703, mois: 202704 });
    await allerCourse(p);
    ok(recus.js === 0 && !(await p.$("[data-mj-montagnes]")) && await p.evaluate(() => typeof window.ouvrirMontagnes !== "function" && !document.body.textContent.includes("Sauter de rocher en rocher")), "30/04/2027 à 23 h 30, joueur : le fichier des montagnes n'est pas chargé, aucune carte ni bouton", recus);
    ok(recus.etat === 0 && recus.parties.length === 0 && recus.debuts === 0, "30/04 : rien n'est demandé ni envoyé au sujet des montagnes");
    ok(await p.evaluate(() => { try { return montagnesPourTous() === false; } catch (e) { return false; } }), "30/04 : même en forçant, le jeu ne s'ouvre pas pour un joueur (montagnesPourTous = non)");
    ok(!err.length, "30/04 : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 2. mai : la carte, clair puis sombre
  for (const sombre of [false, true]) {
    const { ctx, p, err } = await ouvrir(b, { quand: "2027-05-05T10:00:00", session: joueur, jusqua: 202704, mois: 202705, sombre, palier: sombre ? 2 : 0 });
    await allerCourse(p);
    const carte = await p.evaluate(() => { const c = document.querySelector(".mj-carte.mj-t-montagnes:not(.mj-ap)"); if (!c) return null; c.scrollIntoView({ block: "center" }); const t = c.querySelector(".jf-t");
      return { bouton: !!c.querySelector("[data-mj-montagnes]"), jauge: !!c.querySelector(".mj-commun .jauge"), marques: c.querySelectorAll(".mj-pal").length, pals: (c.querySelector(".mj-pals") || {}).textContent, tab: !!t, essais: (t || {}).textContent || "",
        decor: !!c.querySelector(".mj-scene svg.mj-mt, .mj-scene.mj-photo img"), photo: !!c.querySelector(".mj-scene.mj-photo img"), oiseaux: c.querySelectorAll(".mj-mt-ois").length, deborde: document.documentElement.scrollWidth > innerWidth + 1, large: c.getBoundingClientRect().right <= innerWidth + 1 }; });
    ok(carte && carte.bouton && carte.jauge && carte.marques === 2 && /400 ex1/.test(carte.pals) && /1\s?000 ex3/.test(carte.pals) && carte.tab && carte.decor, "5/05, " + (sombre ? "sombre" : "clair") + " : la carte des montagnes (décor de la lune-jungle, bouton, jauge avec 2 marques de paliers + la liste nommée, tableau)", carte);
    ok(carte && /Pilote/.test(carte.essais) && /Points/.test(carte.essais) && !/essai/.test(carte.essais), "un seul tableau : pilote, score, points (les essais sont dans le Classement)", carte && carte.essais.slice(0, 160));
    ok(carte && (carte.photo || carte.oiseaux === (sombre ? 2 : 1)), "le décor suit les paliers (palier 2 : deux oiseaux au lieu d’un), ou la vraie image du jeu (v22.18)", carte && carte.oiseaux);
    ok(carte && !carte.deborde && carte.large, "390 px " + (sombre ? "sombre" : "clair") + " : rien ne déborde", carte);
    if (!sombre) ok(await p.evaluate(() => !!document.querySelector(".onglet[data-vue='trophees'] .mj-pas")), "pas encore joué : la pastille du mini-jeu est là");
    if (!sombre) { const rv = await p.evaluate(() => { revelationMJ(MJ.courant, true); const t = (document.querySelector(".mj-rev") || {}).textContent || ""; document.querySelectorAll(".mj-rev").forEach(x => x.remove()); return t; });
      ok(/Rejoue autant que tu veux : ta meilleure partie compte/.test(rv) && !/Un geste par jour/.test(rv), "la révélation du mois : « Rejoue autant que tu veux : ta meilleure partie compte » (pas « un geste par jour »)", rv.slice(-200)); }
    await p.waitForTimeout(400); await p.screenshot({ path: OUT + "/0-carte-" + (sombre ? "sombre" : "clair") + ".png" });
    if (!sombre) await p.screenshot({ path: FINAL + "/1-carte-du-mois-390.png" });
    ok(!err.length, "carte " + (sombre ? "sombre" : "clair") + " : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 3-5. le jeu (joueur, mai)
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-05-05T10:00:00", session: joueur, jusqua: 202704, mois: 202705 });
    await allerCourse(p);
    await p.evaluate(() => document.querySelector(".mj-carte.mj-t-montagnes [data-mj-montagnes]").click());
    await p.waitForSelector(".mt-intro.on", { timeout: 8000 }).catch(() => null);
    const intro = await p.evaluate(() => { const e = document.querySelector(".mt-intro.on"); return e && e.textContent; });
    ok(intro && /Garde le doigt posé/.test(intro) && /Lâche au bon moment/.test(intro) && /plein centre/.test(intro) && /3 vies/.test(intro) && /repars du dernier rocher/.test(intro) && /Plus la jauge est pleine, plus tu sautes loin/.test(intro) && /Le trait bleu sur le rocher = le centre/.test(intro), "l'intro montre toujours le geste et les points (maintenir, lâcher, jauge pleine = plus loin, trait bleu = centre, 3 vies)", intro && intro.slice(0, 200));
    ok(intro && /Règle EXEMPLE une/.test(intro) && /Jouer/.test(intro), "un toucher : le jeu s'ouvre, l'intro montre aussi la règle envoyée par le serveur", intro && intro.slice(0, 120));
    ok(recus.js === 1 && recus.fant >= 1, "le fichier des montagnes se charge au toucher (une fois) et les fantômes sont demandés au serveur", recus);
    await verifierChoixFantomes(p, ok, { jeu: "montagnes", intro: ".mt-intro.on", hook: "__MT_FANT", premier: "Clément" });
    await p.click(".mt-go"); await p.waitForTimeout(700);
    ok(recus.debuts === 1, "« Jouer » : le départ est noté par le serveur (une demande)", recus.debuts);
    const amis = await p.evaluate(() => __MT().amis.map(a => a.nom + ":" + a.r));
    ok(amis.length === 2 && amis[0].startsWith("toi:") && amis[1].startsWith("Clément:"), "les fantômes (« Les 2 ») : mon record (envoyé à part) et Clément, le 1er ; jamais mon fantôme parmi les autres (Kévin), même si le serveur l'envoyait", amis);
    // le vrai geste à la souris : on appuie, la jauge monte puis redescend, on lâche
    const cv = await (await p.$(".mt-cv")).boundingBox();
    await p.mouse.move(cv.x + 200, cv.y + 500); await p.mouse.down(); await p.waitForTimeout(250);
    const c1 = await p.evaluate(() => ({ etat: __MT().S.etat, c: __MT().S.c, h: __MT().S.h }));
    await p.screenshot({ path: OUT + "/1-charge.png" });
    const vit = await p.evaluate(() => __MT().S.R[1].vit), haut = Math.ceil(1000 / vit) + 250;
    await p.waitForTimeout(haut - 250);
    const c2 = await p.evaluate(() => ({ etat: __MT().S.etat, c: __MT().S.c, h: __MT().S.h, max: __MT_MOTEUR.tri(1) }));
    ok(c1.etat === "charge" && c1.c > .1 && c1.c < 1 && c2.etat === "charge" && c2.c < 1 && c2.h / 120 > 1 / vit, "maintenir : la jauge se remplit (" + c1.c.toFixed(2) + "), atteint le haut puis redescend (" + c2.c.toFixed(2) + " après " + (c2.h / 120).toFixed(2) + " s)", { c1, c2 });
    await p.mouse.up(); await p.waitForTimeout(80);
    ok(await p.evaluate(() => __MT().S.etat === "vol" || __MT().S.sauts === 1), "lâcher : l'explorateur bondit");
    await p.waitForFunction(() => { const S = __MT().S; return S.etat === "sol" || S.etat === "chute" && S.ct > 140; }, null, { timeout: 8000 }).catch(() => null);
    await p.waitForFunction(() => __MT().S.etat === "sol", null, { timeout: 8000 }).catch(() => null);
    // atterrissage, puis le centre (doigt commandé : même chemin que le vrai doigt)
    await p.evaluate(() => { const J = __MT(); J.test = true; J.S.vies = 3; });   // (le premier geste à la souris a pu coûter une vie : on remet 3 vies ; cette partie « de test » n'est jamais envoyée)
    await doigt(p, "milieu"); await p.waitForFunction(() => __MT().S.i >= 2, null, { timeout: 15000 }).catch(() => null);
    let st = await p.evaluate(() => ({ i: __MT().S.i, pts: __MT().S.pts, vies: __MT().S.vies, hud: document.querySelector(".mt-r").textContent, allume: Object.keys(__MT().allume).length }));
    ok(st.i >= 2 && st.pts >= st.i - (3 - st.vies) && /🪨 \d/.test(st.hud) && st.allume >= 2, "atterrissage sur le rocher suivant : +1 point par rocher, compteur 🪨, les plantes du rocher s'allument", st);
    await doigt(p, "centre"); const pts0 = await p.evaluate(() => __MT().S.pts), i0 = await p.evaluate(() => __MT().S.i);
    await p.waitForFunction(i0 => __MT().S.i > i0, i0, { timeout: 15000 }).catch(() => null); await p.waitForTimeout(150);
    st = await p.evaluate(() => ({ pts: __MT().S.pts, centres: __MT().S.centres, msg: document.querySelector(".mt-msg").textContent }));
    ok(st.pts === pts0 + 2 && st.centres >= 1 && /plein centre/.test(st.msg), "en plein centre : +2 (message « 🎯 En plein centre ! »)", st);
    await p.screenshot({ path: OUT + "/2-centre.png" });
    // la chute : trop long, −1 ❤️, on repart du même rocher
    await arret(p); await p.waitForFunction(() => __MT().S.etat === "sol", null, { timeout: 8000 }).catch(() => null); const av = await p.evaluate(() => ({ i: __MT().S.i, v: __MT().S.vies })); await doigt(p, "rate");
    await p.waitForFunction(v => __MT().S.vies < v, av.v, { timeout: 15000 }).catch(() => null); await arret(p); await p.waitForTimeout(200);
    st = await p.evaluate(() => ({ i: __MT().S.i, v: __MT().S.vies, hud: document.querySelector(".mt-v").textContent, msg: document.querySelector(".mt-msg").textContent }));
    ok(st.v === av.v - 1 && st.i === av.i && /🤍/.test(st.hud) && /Raté/.test(st.msg), "un saut trop long : on tombe dans les nuages, −1 ❤️, on repart du même rocher", { avant: av, apres: st });
    await p.waitForFunction(() => __MT().S.etat === "sol", null, { timeout: 5000 }).catch(() => null);
    // la difficulté qui monte, et l'effritement seulement après le seuil
    const dif = await p.evaluate(() => { const M = __MT_MOTEUR, S = M.nouvelle(); M.roc(S, 400); const R = S.R, moy = (a, f) => a.reduce((s, o) => s + f(o), 0) / a.length, tr = (a, b) => R.slice(a, b);
      const immobiles = (a, b) => tr(a, b).filter(o => !o.bouge && !o.glisse && !o.tourne && !R[o.k - 1].bouge && !R[o.k - 1].glisse);
      return { premierFissure: R.findIndex(o => o.fragile), vit: [M.vitDe(1), M.vitDe(50), M.vitDe(300)], fen: [M.fenDe(1), M.fenDe(100), M.fenDe(1000)].map(x => Math.round(x * 1000)),
        larg: [moy(immobiles(1, 40), o => 2 * o.hw), moy(immobiles(60, 400), o => 2 * o.hw)].map(Math.round), ecart: [moy(tr(1, 40), o => o.x - R[o.k - 1].x), moy(tr(200, 400), o => o.x - R[o.k - 1].x)].map(Math.round),
        bouge: [tr(1, 50).filter(o => o.bouge).length, tr(100, 150).filter(o => o.bouge).length], fiss: [tr(1, 50).filter(o => o.fragile).length, tr(300, 350).filter(o => o.fragile).length],
        vent: [tr(1, 17).filter(o => o.vent).length, tr(300, 350).filter(o => o.vent).length], tourne: [tr(1, 22).filter(o => o.tourne).length, tr(100, 150).filter(o => o.tourne).length],
        glisse: [tr(1, 15).filter(o => o.glisse).length, tr(100, 150).filter(o => o.glisse).length], ecroule: [moy(tr(20, 60).filter(o => o.fragile && o.effrite), o => o.effrite), moy(tr(300, 400).filter(o => o.fragile && o.effrite), o => o.effrite)].map(x => +(x / 120).toFixed(2)) }; });
    ok(dif.premierFissure >= 15 && dif.premierFissure <= 22 && dif.fiss[0] < dif.fiss[1], "effritement : aucun rocher fissuré avant le n° " + dif.premierFissure + ", puis de plus en plus souvent (" + dif.fiss.join(" → ") + " sur 50)", dif);
    ok(dif.vit[0] < dif.vit[1] && dif.vit[1] <= dif.vit[2] && dif.fen[0] > dif.fen[1] && dif.fen[1] > dif.fen[2] && dif.fen[2] >= 16 && dif.larg[0] > dif.larg[1] && dif.ecart[0] < dif.ecart[1] && dif.bouge[0] < dif.bouge[1] && dif.vent[0] === 0 && dif.vent[1] > 0 && dif.tourne[0] === 0 && dif.tourne[1] > 0 && dif.glisse[0] === 0 && dif.glisse[1] > 0 && dif.ecroule[0] > dif.ecroule[1],
      "la difficulté monte sans plafond de règle : jauge plus vive (" + dif.vit.map(x => x.toFixed(2)).join(" → ") + "), précision demandée " + dif.fen.join(" → ") + " ms (45 ms jusqu'au rocher 200, puis jamais sous 2 pas de 1/120 s : 17 ms ; 05/12), rochers immobiles plus petits (" + dif.larg.join(" → ") + "), plus loin (" + dif.ecart.join(" → ") + "), plus mobiles jusqu'au rocher 150 (ensuite ils se calment peu à peu, 15/12), rochers qui glissent (dès le 16e), vent (dès le 18e), rochers qui tournent (dès le 23e), écroulement plus rapide (" + dif.ecroule.join(" → ") + " s)", dif);
    // le rocher fissuré est annoncé AVANT qu'on y saute (quand c'est le suivant)
    await p.evaluate(k => { __MT_ALLER(k); __MT().S.vies = 3; __MT().vus = {}; }, dif.premierFissure - 2); await doigt(p, "milieu");
    await p.waitForFunction(k => __MT().S.i === k, dif.premierFissure - 1, { timeout: 15000 }).catch(() => null); await arret(p); await p.waitForTimeout(100);
    { const m = await p.evaluate(() => document.querySelector(".mt-msg").textContent); ok(/Rocher fissuré en face : ne traîne pas dessus/.test(m), "posé juste avant le premier rocher fissuré : « ⚠️ Rocher fissuré en face : ne traîne pas dessus »", m); }
    // l'effritement en vrai : au premier rocher fissuré, on attend sans sauter
    await p.evaluate(k => { __MT_ALLER(k); __MT().S.vies = 3; __MT().auto = null; }, dif.premierFissure); await p.waitForTimeout(500);
    const tremble = await p.evaluate(async () => { const S = __MT().S, o = S.R[S.i]; await new Promise(r => setTimeout(r, o.effrite / 120 * 1000 * .75)); return { fragile: o.fragile, f: S.ft / o.effrite, eclats: __MT().parts.filter(x => x.v > 0 && x.c === "#6E68A8").length, effrite: o.effrite / 120 }; });
    await p.screenshot({ path: OUT + "/3-effrite.png" }); await p.screenshot({ path: FINAL + "/3-rocher-qui-s-effrite-390.png" });
    const vAv = await p.evaluate(() => __MT().S.vies);
    await p.waitForFunction(v => __MT().S.vies < v, vAv, { timeout: 8000 }).catch(() => null); await p.waitForTimeout(100);
    st = await p.evaluate(() => ({ msg: document.querySelector(".mt-msg").textContent, tombe: Object.values(__MT().tombe).some(t => t.chute) }));
    ok(tremble.fragile && tremble.f > .5 && tremble.eclats > 0 && /écroulé/.test(st.msg) && st.tombe && tremble.effrite >= 1, "un rocher fissuré : on y reste trop longtemps (" + tremble.effrite.toFixed(2) + " s), il tremble, des éclats tombent, puis il s'écroule : −1 ❤️", { tremble, st });
    // 5. une vraie partie, jouée de bout en bout : elle part au serveur
    await p.waitForFunction(() => __MT().etat === "fin" || __MT().S.etat === "sol", null, { timeout: 5000 }).catch(() => null);
    await p.evaluate(() => { const J = __MT(); J.S.fin = true; J.auto = null; }); await p.waitForTimeout(400);   // la partie « en test » (rochers sautés) se termine : elle n'est pas envoyée (J.test)
    const n0 = recus.parties.length;
    ok(n0 === 0 && await p.evaluate(() => __MT().etat === "fin" || !!document.querySelector(".mt-rejouer")), "une partie modifiée par le test (rochers sautés) n'est jamais envoyée");
    if (!(await p.$(".mt-rejouer"))) await p.evaluate(() => { const J = __MT(); J.etat = "jeu"; J.S.fin = true; }), await p.waitForTimeout(300);
    await p.waitForSelector(".mt-rejouer", { timeout: 5000 }); await p.click(".mt-rejouer"); await p.waitForTimeout(300);
    await doigt(p, "milieu"); await p.waitForFunction(() => __MT().S.i >= 4, null, { timeout: 20000 }).catch(() => null);
    await doigt(p, "rate"); await p.waitForFunction(() => __MT().etat === "fin", null, { timeout: 20000 }).catch(() => null);
    for (let i = 0; i < 40 && recus.parties.length < n0 + 1; i++) await p.waitForTimeout(250);
    const c = recus.parties[recus.parties.length - 1] || {}, rejoue = await p.evaluate(a => { const R = __MT_MOTEUR.rejouer(a, 1e7); return R && { pts: R.pts, rec: R.rec, fin: R.fin }; }, c.appuis || "");
    ok(recus.parties.length === n0 + 1 && c.points >= 4 && c.mois === 202705 && /^jt\d+$/.test(c.jeton) && /^[A-Za-z0-9_-]+$/.test(c.appuis) && rejoue && rejoue.pts === c.points && rejoue.fin,
      "la partie part au serveur une fois : " + c.points + " points, mois de départ, les appuis que le moteur rejoue pour retrouver exactement le même score", { n: recus.parties.length - n0, points: c.points, rejoue, appuis: (c.appuis || "").length });
    for (let i = 0; i < 40 && recus.mj < 3; i++) await p.waitForTimeout(250);
    ok(recus.mj >= 2, "après la partie, la carte du mini-jeu est redemandée", recus.mj);
    const fin = await p.evaluate(() => (document.querySelector(".mt-msg.fin") || {}).textContent || "");
    ok(/EXEMPLE enregistré/.test(fin) && /\/ 1000 points/.test(fin) && /⭐ \d+/.test(fin) && /rocher \d+ atteint/.test(fin) && /✋ 4 essais ce mois-ci/.test(fin), "l'écran de fin : le score, le rocher atteint, la partie enregistrée, où en est le groupe et mes essais ✋", fin.slice(0, 260));
    await p.screenshot({ path: OUT + "/4-fin.png" });
    // une partie arrêtée en cours (✕) compte telle quelle
    await p.click(".mt-rejouer"); await doigt(p, "milieu"); await p.waitForFunction(() => __MT().S.i >= 2, null, { timeout: 15000 }).catch(() => null); await arret(p);
    await p.evaluate(() => localStorage.removeItem("versus.montagnesMeilleur." + (new Date().getFullYear() * 100 + new Date().getMonth() + 1) + ".r2"));
    const n1 = recus.parties.length, ptsA = await p.evaluate(() => __MT().S.pts); await p.click(".mt-x"); for (let i = 0; i < 20 && recus.parties.length === n1; i++) await p.waitForTimeout(150);
    const ar = await p.evaluate(() => ({ rec: localStorage.getItem("versus.montagnesMeilleur." + (new Date().getFullYear() * 100 + new Date().getMonth() + 1) + ".r2"), toast: /Partie arrêtée : tes \d+ points? comptent|Partie précédente : ✅/.test(document.body.textContent) }));
    const rj = recus.parties[n1] ? await p.evaluate(a => __MT_MOTEUR.rejouer(a, 1e7).pts, recus.parties[n1].appuis) : -1;
    ok(recus.parties.length === n1 + 1 && recus.parties[n1].points === ptsA && rj === ptsA && !(await p.$(".mt-ov")) && ar.rec === String(ptsA) && ar.toast, "fermer en pleine partie (✕) : le jeu se ferme, « 🏁 Partie arrêtée : tes " + ptsA + " points comptent », record gardé et partie envoyée (rejouée : " + rj + ")", { ar, rj });
    // le bouton retour du téléphone
    await p.evaluate(() => document.querySelector(".mj-carte.mj-t-montagnes [data-mj-montagnes]").click()); await p.waitForSelector(".mt-intro.on", { timeout: 8000 });
    const retour = await p.evaluate(() => { const f = typeof fermerFenetreOuverte === "function" && fermerFenetreOuverte(); return { f, reste: !!document.querySelector(".mt-ov") }; });
    ok(retour.f && !retour.reste, "le bouton retour du téléphone ferme le jeu (fermerFenetreOuverte)", retour); await p.waitForTimeout(400);
    ok(!err.length, "le jeu : 0 erreur JS", err.slice(0, 4)); await ctx.close(); }
  // 5 bis. le départ n'a pas pu être noté : la partie se joue, un message prévient, rien n'est envoyé à la fin
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-05-05T10:00:00", session: joueur, jusqua: 202704, mois: 202705, departKo: true });
    await allerCourse(p); await p.evaluate(() => document.querySelector(".mj-carte.mj-t-montagnes [data-mj-montagnes]").click()); await p.waitForSelector(".mt-intro.on", { timeout: 8000 });
    await p.click(".mt-go"); await p.waitForTimeout(900);
    const m = await p.evaluate(() => document.querySelector(".mt-msg").textContent);
    await doigt(p, "rate"); await p.waitForFunction(() => __MT().etat === "fin", null, { timeout: 20000 }); await p.waitForTimeout(800);
    const fin = await p.evaluate(() => (document.querySelector(".mt-msg.fin .mt-env") || {}).textContent || "");
    ok(/EXEMPLE départ refusé/.test(m) && /ne comptera pas/.test(m) && /ne compte pas/.test(fin) && recus.parties.length === 0, "départ refusé par le serveur : on joue quand même, le message du serveur dit pourquoi, la partie ne comptera pas, et rien n'est envoyé", { m, fin, parties: recus.parties.length });
    ok(!err.length, "départ non noté : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  { const ctx = await b.newContext(), pg = await ctx.newPage(); await pg.addInitScript(() => { Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false }); });
    await pg.goto("http://localhost:" + PORT + "/index.html"); await pg.addScriptTag({ url: "http://localhost:" + PORT + "/js/16-montagnes.js" });
    const acces = await pg.evaluate(() => ["__MT", "__MT_PILOTE", "__MT_MOTEUR", "__MT_ALLER", "__MT_SIM", "__MT_FANT"].filter(k => k in window).concat(typeof window.ouvrirMontagnes === "function" ? [] : ["ouvrirMontagnes absent"]));
    ok(!acces.length, "chez un joueur (navigateur normal) : aucun accès de test (pas de pilote automatique ni de moteur depuis la console)", acces);
    const pg2 = await ctx.newPage(); await pg2.addInitScript(() => { Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false }); window.__MT_TEST = true; });
    await pg2.goto("http://localhost:" + PORT + "/index.html"); await pg2.addScriptTag({ url: "http://localhost:" + PORT + "/js/16-montagnes.js" });
    const acces2 = await pg2.evaluate(() => Object.keys(window).filter(k => /^__MT/.test(k) && k !== "__MT_TEST"));
    ok(!acces2.length, "même en posant window.__MT_TEST (webdriver à faux) : aucun accès __MT*", acces2); await ctx.close(); }
  // A (appli) : on relance tout de suite ; la réponse de la partie précédente arrive après : elle est signalée
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-05-05T10:00:00", session: joueur, jusqua: 202704, mois: 202705, lent: 2000 });
    await allerCourse(p); await p.evaluate(() => document.querySelector(".mj-carte.mj-t-montagnes [data-mj-montagnes]").click()); await p.waitForSelector(".mt-intro.on", { timeout: 8000 });
    await p.click(".mt-go"); await p.waitForTimeout(600); await doigt(p, "rate"); await p.waitForFunction(() => __MT().etat === "fin", null, { timeout: 20000 });
    await p.waitForSelector(".mt-rejouer", { timeout: 5000 }); await p.evaluate(() => { __MT().auto = null; }); await p.click(".mt-rejouer"); await p.waitForTimeout(2600);   // la 2e partie attend (sans pilote : aucun « Raté » ne recouvre le message)
    const m = await p.evaluate(() => document.querySelector(".mt-msg").textContent);
    ok(recus.parties.length === 1 && recus.parties[0].jeton === "jt1" && recus.debuts === 2 && /Partie précédente/.test(m) && /EXEMPLE lent enregistré/.test(m), "relancé avant la réponse : la partie part avec SON jeton (jt1), et sa réponse est signalée (« Partie précédente : … ») pendant la nouvelle partie", { m, debuts: recus.debuts, jeton: recus.parties[0] && recus.parties[0].jeton });
    ok(!err.length, "relance rapide : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 6. aperçu admin (décembre 2026) : rien n'est envoyé ; paysage ; fluidité ; mémoire
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2026-12-10T10:00:00", mobile: true, session: { role: "admin" }, jusqua: 202611, admin: true });
    await p.evaluate(async () => { apercuMJ(202705); await new Promise(r => setTimeout(r, 1500)); });
    const btn = await p.$(".mj-apercu [data-mj-montagnes]"); ok(!!btn, "aperçu admin de mai : la carte des montagnes avec son bouton");
    if (btn) { await btn.click(); await p.waitForSelector(".mt-intro.on", { timeout: 8000 }).catch(() => null);
      ok(/aperçu : rien n'est envoyé/.test(await p.evaluate(() => document.querySelector(".mt-intro").textContent)), "aperçu : l'intro dit que rien n'est envoyé");
      await p.click(".mt-go"); await p.waitForTimeout(500);
      const am = await p.evaluate(() => __MT().amis.map(a => (a.or ? "1er:" : "") + a.nom)); ok(am.length === 1 && /^1er:Pilote [ABC]$/.test(am[0]), "aperçu : le fantôme est le 1er des pilotes inventés (joués par les pilotes automatiques) ; pas encore de record à moi", am);
      ok(await p.evaluate(() => __MT().palier === 3), "palier 3 (aperçu) : l'arbre lointain brille dans le ciel de tous");
      // paysage sur un téléphone : on demande de tourner, le jeu attend
      await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(600);
      const pay = await p.evaluate(async () => { const t0 = __MT().S.t; await new Promise(r => setTimeout(r, 800)); return { vis: getComputedStyle(document.querySelector(".mt-tourne")).display !== "none", txt: document.querySelector(".mt-tourne").textContent, arret: __MT().S.t - t0 === 0 }; });
      ok(pay.vis && /Tourne ton téléphone en hauteur/.test(pay.txt) && pay.arret, "en paysage sur un téléphone : « 📱 Tourne ton téléphone en hauteur », le jeu attend", pay);
      await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(400);
      // une scène riche pour la capture : rocher 34 (vent, rochers qui bougent), fantômes, jauge à moitié
      await p.evaluate(() => { const J = __MT(); __MT_ALLER(34); J.S.vies = 3; J.auto = S => S.etat === "sol" || (S.etat === "charge" && S.c < .55 && S.h < 60); });
      await p.waitForTimeout(500); await p.screenshot({ path: FINAL + "/2-le-saut-et-les-fantomes-390.png" }); await p.screenshot({ path: OUT + "/5-rocher-34.png" });
      await p.evaluate(() => { const J = __MT(); J.auto = null; J.appui = false; J.S.vies = 99; J.S.etat = "sol"; });
      // fluidité : le pilote automatique joue en vrai pendant 30 s, puis 30 s avec le processeur ralenti ×4 (un téléphone moyen)
      await p.evaluate(() => { window.__MT_PILOTE("bon", 3); window.__IPS = []; let d = 0; const f = t => { if (d) __IPS.push(t - d); d = t; if (__MT()) requestAnimationFrame(f); }; requestAnimationFrame(f); });
      const mesurer = t0 => p.evaluate(t0 => { const v = __IPS.slice(), d = (performance.now() - t0) / 1000, lents = v.filter(x => x > 50).length;
        return { images: v.length, secondes: +d.toFixed(1), ips: +(v.length / d).toFixed(1), lents, pire: Math.round(Math.max(...v)), definition: __MT().qual, coutMs: +__MT().cout.toFixed(2), rocher: __MT().S.i, sauts: __MT().S.sauts }; }, t0);
      const depart = () => p.evaluate(() => (__IPS.length = 0, performance.now()));
      const D1 = RAPIDE ? 10000 : 30000;
      let t0 = await depart(); await p.waitForTimeout(D1); const m1 = await mesurer(t0);
      ok(m1.ips >= 50 && m1.lents <= m1.images * .03 && m1.sauts >= 6, "fluidité (processeur normal, " + D1 / 1000 + " s de jeu) : " + m1.ips + " images/s, " + m1.coutMs + " ms de calcul par image, " + m1.sauts + " sauts", m1);
      const cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 }); t0 = await depart(); await p.waitForTimeout(D1); const m2 = await mesurer(t0);
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
      ok(m2.secondes >= D1 / 1000 - 1 && m2.ips >= 30 && m2.lents <= m2.images * .1, "fluidité (processeur ralenti ×4, téléphone moyen, " + D1 / 1000 + " s) : " + m2.ips + " images/s, " + m2.lents + " images de plus de 50 ms (pire " + m2.pire + " ms), définition ×" + m2.definition, m2);
      // une longue partie : la mémoire ne grossit pas (dessins des rochers oubliés derrière nous, particules recyclées)
      const mem = async () => { await cdp.send("HeapProfiler.collectGarbage"); const h = await cdp.send("Runtime.getHeapUsage"); const J = await p.evaluate(() => ({ lut: Object.keys(__MT().lut).length, i: __MT().S.i, R: __MT().S.R.length })); return Object.assign({ mo: +(h.usedSize / 1048576).toFixed(1) }, J); };
      await cdp.send("HeapProfiler.enable"); const a0 = await mem(); await p.waitForTimeout(RAPIDE ? 30000 : 120000); const a1 = await mem();
      ok(a1.i - a0.i >= (RAPIDE ? 15 : 60) && a1.lut <= 16 && a1.mo - a0.mo < 8, "longue partie (" + (RAPIDE ? 30 : 120) + " s de plus, rocher " + a0.i + " → " + a1.i + ") : mémoire " + a0.mo + " → " + a1.mo + " Mo, " + a1.lut + " dessins gardés (pas de fuite)", { a0, a1 });
      await p.evaluate(() => { window.__MT_PILOTE(null); const J = __MT(); J.S.fin = true; }); await p.waitForTimeout(1500);
      const t = await p.evaluate(() => (document.querySelector(".mt-msg.fin") || {}).textContent || "");
      ok(recus.parties.length === 0 && recus.etat === 0 && recus.debuts === 0 && /Aperçu/.test(t), "aperçu : rien n'est envoyé (ni départ, ni score, ni demande de fantômes)", { parties: recus.parties.length, etat: recus.etat, debuts: recus.debuts });
      await p.evaluate(() => fermerMontagnes()); ok(recus.parties.length === 0, "aperçu : fermer n'envoie rien non plus"); }
    ok(!err.length, "aperçu : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 7. le moteur du serveur est celui de l'appli (dépôt privé à côté)
  { const RAC = process.env.APP_SCRIPTS || path.join(__dirname, "..", "..", "app_scripts"), f = path.join(RAC, "versus", "Montagnes.js");
    if (fs.existsSync(f)) { const bloc = t => { const a = t.indexOf("/* ⛰️ <<MOTEUR-MONTAGNES"), z = t.indexOf("/* MOTEUR-MONTAGNES>> */"); return a >= 0 && z > a ? t.slice(a, z) : null; };
      const sv = bloc(fs.readFileSync(f, "utf8")), ap = bloc(fs.readFileSync(path.join(__dirname, "..", "js", "16-montagnes.js"), "utf8"));
      ok(!!sv && sv === ap, "le serveur rejoue avec EXACTEMENT le même moteur que l'appli (bloc « MOTEUR-MONTAGNES » identique)"); }
    else console.log("IGNORÉ : dépôt privé introuvable, moteur du serveur non comparé"); }
  await b.close(); console.log("\nCaptures : " + OUT + (FINAL !== OUT ? " et " + FINAL : "")); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
