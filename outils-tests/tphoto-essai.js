/* Test (08/12/2026) · 🧪 le MODE ESSAI du concours photo (js/photo.js, Théo, admin) : essayer tout le parcours avant le 13 sans que rien ne compte.
   Fausses données uniquement ; le serveur (https://script.google.com/**) est intercepté.
   Vérifie : l'admin voit « 🧪 Essayer (rien n'est envoyé) » dans la case 13 (avant l'ouverture ET après le 13, à côté de sa vraie photo) ;
   un joueur ne le voit pas, l'admin en mode joueur non plus ; le parcours EN PLEIN ÉCRAN (08/12, Théo : carte 3D en plein écran net, seulement la
   petite barre et le petit bandeau 🧪, « Ta photo », Refaire = retour au plein écran, Envoyer = on quitte le plein écran ; « Refaire la photo »
   depuis l'écran du joueur rouvre le plein écran ; « Terminer » revient à la case) ; « 1 photo sur 5 » ;
   le faux vote (4 photos d'exemple tirées de la carte 3D, différentes) ; le résultat d'exemple ; le bandeau « 🧪 Essai » tout du long ;
   AUCUN appel serveur « envoyer » ni « voter » ; la vraie photo intacte ; rien ne déborde à 390 px, clair et sombre ; 0 erreur JS.
   Lancer depuis la racine : python3 -m http.server 8894 &  puis  PORT=8894 node outils-tests/tphoto-essai.js   (CAPTURES=dossier ; NAV=firefox) */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const pw = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8894, URL = "http://localhost:" + PORT + "/index.html", NAV = process.env.NAV || "chromium";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 87, genere: "2026-12-08T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const DATES = { photoDe: 20261213, photoA: 20261219, voteDe: 20261220, voteA: 20261223, finaleA: 202612242000, resultat: 20261224 };
const base = o => Object.assign({ id: "noel2026", titre: "Le concours photo de Noël", carte: "l'Atelier du Père Noël", circuit: "abudhabi", avent: 13, dates: DATES, peut: true, points: [5, 3, 2, 1], bonus: 2, aVote: false }, o);
const VUES = { avant: base({ phase: "avant", nb: 0, compte: { photos: 0, votes: 0, sur: 5 }, moi: null }),
  photo: base({ phase: "photo", nb: 3, compte: { photos: 3, votes: 0, sur: 5 }, moi: { ms: 1, tok: "vraie1" } }) };
let ko = 0; const ok = (c, t, d) => { console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 300))); if (!c) ko++; };
let VRAIE = "";
/** tout ce qui se voit par-dessus le décor du plein écran (hors la toile 3D, la petite barre et le bandeau 🧪) : [] = écran net */
const interfaceVisible = () => { const P = GP_PLEIN; if (!P) return ["pas de plein écran"]; const cv = P.o.querySelector(".gp-scene canvas"), bad = [];
  for (const e of P.o.querySelectorAll("*")) { if (e.closest(".ph-barre, .ph-essai-band, .p3-joy") || e === cv || e.contains(cv)) continue;
    if (e.checkVisibility && !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue; const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.right <= 0 || r.bottom <= 0 || r.left >= innerWidth || r.top >= innerHeight) continue;
    const cs = getComputedStyle(e), txt = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()), fond = cs.backgroundColor !== "rgba(0, 0, 0, 0)" || cs.backgroundImage !== "none" || cs.borderStyle !== "none" && parseFloat(cs.borderWidth) > 0;
    if (txt || fond || /^(IMG|svg|BUTTON|INPUT)$/.test(e.tagName)) bad.push((e.className && e.className.baseVal !== undefined ? e.className.baseVal : e.className) + " " + e.tagName + " « " + (e.textContent || "").trim().slice(0, 24) + " »"); }
  const st = document.createElement("style"); st.textContent = "*{pointer-events:auto!important}"; document.head.appendChild(st);
  for (let i = 1; i < 10; i++) for (let j = 1; j < 16; j++) { const e = document.elementFromPoint(innerWidth * i / 10, innerHeight * j / 16); if (e && !P.o.contains(e)) bad.push("dessus : " + e.className + " " + e.tagName); }
  st.remove(); return [...new Set(bad)].slice(0, 12); };
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [], posts = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource|WebGL|GPU stall|GL Driver/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand || "2026-12-08T10:00:00"));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"); posts.push(c);
    let rep;
    if (c.action === "photo") {
      if (c.op === "image") rep = { ok: true, id: c.id, tok: c.tok, image: VRAIE };
      else if (c.op === "cartes") rep = { ok: true, cartes: [] };
      else if (c.op === "envoyer" || c.op === "voter") rep = { ok: false, message: "NE DEVAIT PAS PARTIR" };
      else if (o.panne) rep = { ok: false, message: "Serveur occupé." };
      else if (o.lent) { setTimeout(() => r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, photo: VUES.avant }) }).catch(() => { }), 17000); return; }
      else rep = { ok: true, photo: JSON.parse(JSON.stringify(VUES[o.vue || "avant"])) };
    } else if (c.action === "avent" && c.op === "historique") rep = { ok: true, historique: { courant: null, archives: [] } };
    else if (c.action === "avent") rep = { ok: true, ouvert: true, aujourdhui: +(o.quand || "2026-12-08").slice(0, 10).replace(/-/g, ""), cases: o.ouverte ? [13] : [], classements: {}, roi: [], mes: {}, photoBonus: {}, nouveaux: o.nouveaux || [] };
    else if (c.action === "tickets" || c.action === "mj") rep = { ok: true, ouvert: false };
    else if (c.action === "tresors") rep = { ok: true, tresors: [], trouves: [], total: 0 };
    else if (c.action === "journal") rep = { ok: true, journal: [] };
    else if (c.action === "demarrage") rep = { ok: false, erreur: "format", message: "Action inconnue." };
    else rep = donnees(o.session);
    r.fulfill({ contentType: "application/json", body: JSON.stringify(rep) }); });
  await p.addInitScript(f => { for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]"]) { const [a, v] = k.split(/:(.*)/); localStorage.setItem("versus." + a, v); }
    localStorage.setItem("versus.api", "https://script.google.com/macros/s/faux/exec"); if (f.adminOn) sessionStorage.setItem("versus.adminOn", "1"); if (f.vueJoueur) localStorage.setItem("versus.vueJoueur", "1"); if (f.ouverte) localStorage.setItem("versus.avent", "[13]");
    if (f.sansNatif) { delete Element.prototype.requestFullscreen; delete Element.prototype.webkitRequestFullscreen; } }, { adminOn: !!o.adminOn, vueJoueur: !!o.vueJoueur, ouverte: !!o.ouverte, sansNatif: !!o.sansNatif });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 }); await p.waitForTimeout(1200);
  await p.evaluate(() => document.querySelectorAll(".tuto, .revel, .regles, .bulle-portrait, .ba, .nvs, .av-ov, .av-case").forEach(x => x.remove()));
  await p.evaluate(() => typeof chargerAvent === "function" && chargerAvent(true)).catch(() => { }); await p.waitForTimeout(600);
  return { ctx, p, err, posts };
}
/** la case 13 : en aperçu admin avant le 13 (comme « Voir décembre »), normalement ensuite */
async function ouvrir13(p, apercu) { await p.evaluate(a => { document.querySelectorAll(".av-case").forEach(x => x.remove()); if (a && apercuAutorise()) AVENT_APERCU = true; ouvrirCaseAvent(13); }, apercu); await p.waitForTimeout(900); }
const deborde = p => p.evaluate(() => { const W = document.documentElement.clientWidth; return [...document.querySelectorAll(".av-case *, .ph-barre *, .ph-apercu *, .ph-essai-band")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > W + 1 || r.left < -1); }).map(e => e.className || e.tagName).slice(0, 5); });
const cap = (p, nom) => p.screenshot({ path: path.join(DOSSIER, nom + ".png") });
const serveurTouche = posts => posts.filter(c => c.action === "photo" && (c.op === "envoyer" || c.op === "voter"));

(async () => {
  const b = await pw[NAV].launch();
  { const ctx = await b.newContext(), p = await ctx.newPage();   // une fausse « vraie photo » (dessinée, jamais une vraie)
    VRAIE = await p.evaluate(() => { const v = document.createElement("canvas"); v.width = 480; v.height = 360; const g = v.getContext("2d"); g.fillStyle = "#B4372E"; g.fillRect(0, 0, 480, 360); return v.toDataURL("image/jpeg", .8); }); await ctx.close(); }

  // 1 · qui voit le bouton
  { const { ctx, p, err } = await page(b, { session: { role: "perso", nom: "Clément" }, quand: "2026-12-13T10:00:00", vue: "photo", nouveaux: [13] });
    await ouvrir13(p); const t = await p.textContent(".av-case");
    ok(/concours photo/i.test(t) && !(await p.$("[data-ph-essai]")) && !/Essayer/.test(t), "joueur (le 13, concours ouvert) : PAS de bouton « 🧪 Essayer »", t.slice(0, 120));
    ok(!err.length, "0 erreur JS (joueur)", err); await ctx.close(); }
  { const { ctx, p, err } = await page(b, { session: { role: "admin" }, adminOn: false, quand: "2026-12-13T10:00:00", vue: "photo", nouveaux: [13] });
    await ouvrir13(p); ok(!(await p.$("[data-ph-essai]")), "admin, mode admin éteint (il joue comme un joueur) : pas de bouton");
    ok(!err.length, "0 erreur JS (admin éteint)", err); await ctx.close(); }
  { const { ctx, p, err } = await page(b, { session: { role: "admin" }, adminOn: true, vueJoueur: true, quand: "2026-12-13T10:00:00", vue: "photo", nouveaux: [13] });
    await ouvrir13(p); ok(!(await p.$("[data-ph-essai]")), "admin en 👁️ Vue joueur : pas de bouton");
    ok(!err.length, "0 erreur JS (vue joueur)", err); await ctx.close(); }

  // 2 · le parcours complet, avant le 13 (aperçu admin), en clair puis en sombre
  for (const sombre of [false, true]) { const th = sombre ? "sombre" : "clair";
    const { ctx, p, err, posts } = await page(b, { session: { role: "admin" }, adminOn: true, vue: "avant", sombre, sansNatif: sombre });
    await ouvrir13(p, true); const t = await p.textContent(".ph-zone");
    ok(/ouvre le 13 décembre/.test(t) && await p.isVisible("[data-ph-essai]"), "admin le 8 (" + th + ") : « ouvre le 13 décembre » ET le bouton « 🧪 Essayer (rien n'est envoyé) »", t.slice(0, 160));
    await p.$eval(".ph-essai-z", e => e.scrollIntoView({ block: "center" })); if (!sombre) await cap(p, "essai-1-case-admin-" + th);
    ok(!(await deborde(p)).length, "rien ne déborde (case, " + th + ")", await deborde(p));
    await p.click("[data-ph-essai]"); await p.waitForTimeout(2500);
    const ok3d = await p.waitForFunction(() => typeof GP_INST !== "undefined" && GP_INST && GP_INST.api && GP_INST.api.type === "3d", null, { timeout: 15000 }).then(() => true).catch(() => false);
    const pret = await p.waitForSelector(".gp-plein.ph-pp .ph-barre.essai", { timeout: 20000 }).then(() => true).catch(() => false);
    ok(ok3d && pret && !(await p.$(".av-case")) && await p.isVisible(".gp-plein.ph-pp .ph-barre.essai") && await p.isVisible(".gp-plein .ph-essai-band.pp"), "« Essayer » : la carte 3D (Visite) EN PLEIN ÉCRAN (" + (sombre ? "calque de l'appli, comme sur iPhone" : "plein écran natif") + "), la petite barre et le bandeau « 🧪 Essai » dedans (" + th + ")", { ok3d, pret });
    ok(/rien n'est envoyé, rien ne compte/.test(await p.textContent(".ph-essai-band")), "le bandeau dit « 🧪 Essai : rien n'est envoyé, rien ne compte »");
    await p.waitForTimeout(4200);
    const band = await p.evaluate(() => { const r = document.querySelector(".ph-essai-band").getBoundingClientRect(); return { h: Math.round(r.height), surf: r.width * r.height / (innerWidth * innerHeight), haut: r.top < 40 }; });
    ok(band.h <= 26 && band.surf < .03 && band.haut, "le bandeau 🧪 est petit (" + band.h + " px de haut, " + (band.surf * 100).toFixed(1) + " % de l'écran), tout en haut : il ne cache pas le cadrage", band);
    const rien = await p.evaluate(interfaceVisible);
    ok(!rien.length, "écran net en essai (" + th + ") : rien d'autre par-dessus le décor que la petite barre et le bandeau 🧪", rien);
    await cap(p, "essai-2-cadrage-plein-ecran-" + th);
    await p.click("[data-ph-prendre]"); await p.waitForSelector(".ph-apercu img", { timeout: 5000 }).catch(() => { });
    const src = await p.evaluate(() => { const i = document.querySelector(".ph-apercu img"); return i ? i.src : ""; });
    ok(/^data:image\/jpeg/.test(src) && src.length > 2000 && /Essai/.test(await p.textContent(".ph-apercu")) && await p.isVisible("[data-ph-refaire]"), "aperçu « Ta photo » : vraie prise de vue 3D, Refaire / Envoyer, mention 🧪 Essai");
    ok(await p.$(".gp-plein .ph-apercu.ph-pp-ap") && !(await p.isVisible(".ph-barre")), "l'aperçu s'ouvre dans le plein écran (la barre se cache)");
    if (!sombre) await cap(p, "essai-2b-apercu-" + th);
    await p.click("[data-ph-refaire]"); await p.waitForTimeout(300);
    ok(!(await p.$(".ph-apercu:not(.ph-essai-ov)")) && await p.isVisible(".gp-plein.ph-pp .ph-barre.essai") && !(await p.evaluate(interfaceVisible)).length, "« 🔁 Refaire » : retour au plein écran net");
    await p.click("[data-ph-prendre]"); await p.waitForSelector(".ph-apercu img");
    await p.click("[data-ph-envoyer]"); await p.waitForSelector(".ph-essai-ov", { timeout: 8000 }).catch(() => { });
    const t2 = await p.textContent(".ph-essai-ov").catch(() => "");
    ok(/1 sur 5 a pris sa photo/.test(t2) && /Ta photo est envoyée/.test(t2) && await p.$(".ph-essai-ov .ph-mienne img[src^='data:image/jpeg']") && await p.isVisible(".ph-essai-band"), "« Envoyer » : ce que voit un joueur, sa photo et « 📸 1 photo sur 5 » (" + th + ")", t2.slice(0, 160));
    ok(!(await p.$(".gp-plein")) && !(await p.$(".ph-barre")) && await p.evaluate(() => !document.fullscreenElement && PH_PP === null), "« Envoyer » quitte le plein écran (comme le vrai)");
    // « Refaire la photo » depuis l'écran du joueur : le plein écran revient
    await p.click("[data-phe-refaire]"); const re = await p.waitForSelector(".gp-plein.ph-pp .ph-barre.essai", { timeout: 20000 }).then(() => true).catch(() => false);
    ok(re && !(await p.$(".ph-essai-ov")) && await p.isVisible(".ph-essai-band"), "« 🔁 Refaire la photo » (écran du joueur) : retour au plein écran, toujours en essai");
    await p.click("[data-ph-prendre]"); await p.waitForSelector(".ph-apercu img"); await p.click("[data-ph-envoyer]"); await p.waitForSelector(".ph-essai-ov", { timeout: 8000 }).catch(() => { });
    ok(!serveurTouche(posts).length, "après « Envoyer » : AUCUN appel serveur « envoyer »", serveurTouche(posts));
    await cap(p, "essai-3-envoyee-" + th); ok(!(await deborde(p)).length, "rien ne déborde (photo envoyée, " + th + ")", await deborde(p));
    await p.click("[data-phe-suite]"); await p.waitForTimeout(300);
    const ex = await p.$$eval(".ph-essai-ov [data-phe-classer] img", l => l.map(i => i.src));
    ok(ex.length === 4 && new Set(ex).size === 4 && ex.every(s => /^data:image\/jpeg/.test(s) && s !== src) && await p.$(".ph-essai-ov .ph-it.mienne[disabled]"), "faux vote : 4 photos d'exemple (toutes différentes) + la sienne, non choisissable", ex.map(s => s.length));
    ok(await p.$eval("[data-phe-voter]", e => e.disabled), "« Valider mon vote » attend le top 4");
    for (const k of [2, 0, 3, 1]) await p.click('[data-phe-classer="' + k + '"]');
    const rangs = await p.$$eval(".ph-essai-ov .ph-it .ph-badge:not(.moi)", l => l.map(x => x.textContent).sort().join());
    ok(rangs === "1,2,3,4" && !(await p.$eval("[data-phe-voter]", e => e.disabled)), "classer 4 photos : 1 · 2 · 3 · 4, « Valider » s'allume", rangs);
    await p.$eval(".ph-essai-ov [data-phe-voter]", e => e.scrollIntoView({ block: "end" })); await cap(p, "essai-4-vote-" + th);
    ok(!(await deborde(p)).length, "rien ne déborde (vote, " + th + ")", await deborde(p));
    await p.click("[data-phe-voter]"); await p.waitForTimeout(300); const t3 = await p.textContent(".ph-essai-ov");
    ok(/gagne le concours photo|Tu gagnes|Ex aequo/.test(t3) && (await p.$$(".ph-essai-ov .ph-res li")).length === 5 && /inventés/.test(t3), "résultat d'exemple : bannière du gagnant, 5 photos classées, « points inventés »", t3.slice(0, 200));
    ok(!serveurTouche(posts).length, "après « Valider mon vote » : AUCUN appel serveur « voter »", serveurTouche(posts));
    await cap(p, "essai-5-resultat-" + th); ok(!(await deborde(p)).length, "rien ne déborde (résultat, " + th + ")", await deborde(p));
    await p.click("[data-phe-fin]"); await p.waitForTimeout(300);
    ok(!(await p.$(".ph-essai-band, .ph-essai-ov, .ph-barre, .gp-plein")) && await p.evaluate(() => PHOTO_ESSAI === null) && await p.isVisible('.av-case[data-n="13"] .ph-zone'), "« Terminer l'essai » : bandeau, fenêtre et barre partent ; retour à la case 13");
    ok(!serveurTouche(posts).length, "tout l'essai : AUCUN appel serveur « envoyer » ni « voter »", serveurTouche(posts));
    ok(!err.length, "0 erreur JS (parcours " + th + ", " + NAV + ")", err); await ctx.close(); }

  // ✕ pendant l'essai : on quitte le plein écran et l'essai, rien ne part
  { const { ctx, p, err, posts } = await page(b, { session: { role: "admin" }, adminOn: true, vue: "avant", sansNatif: true });
    await ouvrir13(p, true); await p.click("[data-ph-essai]"); await p.waitForSelector(".gp-plein.ph-pp .ph-barre.essai", { timeout: 20000 });
    await p.click("[data-ph-annuler]"); await p.waitForTimeout(600);
    ok(!(await p.$(".gp-plein, .ph-barre, .ph-essai-band, .ph-apercu")) && await p.evaluate(() => PHOTO_ESSAI === null) && await p.isVisible('.av-case[data-n="13"] .ph-zone') && !serveurTouche(posts).length, "✕ en essai : plein écran et essai fermés, retour à la case 13, rien n'est parti");
    ok(!err.length, "0 erreur JS (✕ en essai)", err); await ctx.close(); }
  // 3 · après le 13 : l'essai reste possible et ne touche pas la vraie photo
  { const { ctx, p, err, posts } = await page(b, { session: { role: "admin" }, adminOn: true, quand: "2026-12-14T10:00:00", vue: "photo", nouveaux: [13], ouverte: true });
    await ouvrir13(p); await p.waitForTimeout(500);
    ok(/Refaire ma photo/.test(await p.textContent(".ph-zone")) && await p.isVisible("[data-ph-essai]"), "le 14, avec sa vraie photo : le bouton « 🧪 Essayer » est toujours là");
    const avant = await p.evaluate(() => JSON.stringify({ id: PHOTO.id, moi: PHOTO.moi, img: Object.keys(PHOTO_IMG) }));
    await p.click("[data-ph-essai]"); await p.waitForSelector(".gp-plein.ph-pp .ph-barre.essai", { timeout: 20000 }).catch(() => { }); await p.waitForTimeout(500);
    await p.click("[data-ph-prendre]"); await p.waitForSelector(".ph-apercu img"); await p.click("[data-ph-envoyer]"); await p.waitForSelector(".ph-essai-ov");
    await p.click("[data-phe-suite]"); for (const k of [0, 1, 2, 3]) await p.click('[data-phe-classer="' + k + '"]'); await p.click("[data-phe-voter]"); await p.click("[data-phe-fin]");
    const apres = await p.evaluate(() => JSON.stringify({ id: PHOTO.id, moi: PHOTO.moi, img: Object.keys(PHOTO_IMG) }));
    ok(avant === apres && !serveurTouche(posts).length, "après un essai complet : vraie photo et cache intacts, aucun « envoyer »/« voter » parti", { avant, apres });
    ok(!err.length, "0 erreur JS (essai après le 13)", err); await ctx.close(); }
  // 3 · jamais « Chargement… » à l'infini (Théo, 08/12) : serveur en panne, puis serveur trop lent (> 15 s)
  { const { ctx, p, err } = await page(b, { session: { role: "admin" }, adminOn: true, panne: true });
    await ouvrir13(p, true); const t = await p.textContent(".ph-zone");
    ok(!/Chargement/.test(t) && /pas pu se charger/.test(t) && /Serveur occupé/.test(t) && await p.isVisible("[data-ph-reessayer]") && await p.isVisible("[data-ph-essai]"), "serveur en panne : la cause, « 🔁 Réessayer » et l'essai admin (plus de chargement infini)", t.slice(0, 200));
    ok(!err.length, "0 erreur JS (panne)", err); await ctx.close(); }
  { const { ctx, p } = await page(b, { session: { role: "admin" }, adminOn: true, lent: true });
    await ouvrir13(p, true); ok(await p.isVisible("[data-ph-essai]"), "pendant le chargement : l'essai admin est déjà là");
    await p.waitForTimeout(16500); const t = await p.textContent(".ph-zone");
    ok(!/Chargement/.test(t) && /Délai dépassé/.test(t) && await p.isVisible("[data-ph-reessayer]"), "serveur trop lent : au bout de 15 s, « Délai dépassé » et « Réessayer »", t.slice(0, 200));
    await ctx.close(); }
  await b.close();
  console.log(ko ? "\n✗ " + ko + " NON" : "\nTout est OUI (" + NAV + ")");
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
