/* Test (09/12/2026) · 👑 LE ROI DES FAILLES 2027 et 🎁 « À gagner » (js/3-podium.js, js/5-plateau.js, js/29-failles.js, js/30-failles-evts.js ;
   serveur app_scripts/versus/RoiFailles.js). FAUX serveur, fausses données. Vérifie :
   1. aperçu admin (390 px tactile, clair et sombre, et 1366×768 à la souris) : le calendrier ne montre plus le grand bloc « À gagner » (Théo, 09/12 :
      « comme Noël, le gagnant en compact ») mais une ligne « Voir dans 🎖️ Butin › » ; elle ouvre 🎮 Jeux › 🎖️ Butin › 🎁 Objets où la couronne fracturée,
      la plaque et la livrée du roi, l'étoile des Failles, les 3 objets du monde de décembre, la plaque Invasion et la livrée Ton double sont dans
      « 🔒 À gagner », toutes FLOUES (et tous les autres objets à gagner aussi) ; « ne compte pas au classement des jeux » ; l'aperçu de l'annonce (un autre pilote, puis « C'est toi ! ») ; la planche des accessoires montre la couronne fracturée ; rien n'est envoyé ;
   2. un joueur, verrou refermé par le test (FA_ROI_JOUEURS = false) OU verrou ouvert à tous (Théo, 12/12/2026) mais avant le 1/12/2027 : ni roi, ni objet, ni annonce,
      ni carte dans les Légendes, même avec les gagnants dans la réponse du serveur ; le 1/12/2027 : la carte « Roi des Failles 2027 » apparaît (sans gagnant) ;
   3. le vrai chemin (verrous ouverts dans le test, faux serveur qui suit RoiFailles.js), en rôle « perso », téléphone 390 px tactile ET ordinateur
      1366×768 à la souris : avant le 25/12/2027 tout est flou ; le 25, Kévin est roi : annonce UNE seule fois (même après rechargement), couronne
      visible partout (classement, choix « Mon portrait »), refusée chez Clément ; récompenses NETTES chez lui, floues chez les autres ; ⭐ dans la vitrine ;
      Légende des jeux ; objets du monde de décembre seulement si le Fléau est battu (finale true), à tous ; Invasion et Ton double nets chez qui les a.
      Le Butin se vérifie en joueur (20/12 tout flou ; chez Kévin le 25 tout net sauf Ton double ; chez Clément roi flou, son étoile nette).
   CAPTURES=dossier : 390 px clair et sombre (couronne en vignette et en grand, vitrine du roi, annonce, écurie avec les 3 objets de décembre, roi compact, Butin).
   Lancer depuis la racine : python3 -m http.server 9023 &  PORT=9023 node outils-tests/troi-failles.js */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const PORT = process.env.PORT || 9023, CAP = process.env.CAPTURES || "";
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
let ko = 0; const ok = (c, t, d) => { console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); if (!c) ko++; };
const fausses = (session, genere, ecurie) => ({ ok: true, version: 168, genere, majTexte: "", enveloppes: ["PEA"], personnes: NOMS.map(nom => ({ nom, rows: [] })),
  marche: { indices: ["S&P 500"], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: ecurie || {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null,
  session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
/** ce que RoiFailles.js renvoie : rien avant le 25/12/2027 à 0 h 02 ; ensuite le roi et les ⭐ figés */
const GAGNANTS = { roi: "Kévin", etoiles: { Kévin: 2, Clément: 1 }, date: 20271225, annee: 2027 };
function srvFailles(o) { const fige = o.fige;
  return { ok: true, ouvert: true, aujourdhui: o.jour, maintenant: Date.now(), fige, cases: [], mes: {}, classements: { portails: [{ nom: "Kévin", score: 120 }, { nom: "Clément", score: 90 }] },
    roi: [{ nom: "Kévin", pts: 15, or: 2, argent: 1, bronze: 1, quatre: 0, jeux: 4 }, { nom: "Clément", pts: 11, or: 1, argent: 2, bronze: 0, quatre: 0, jeux: 3 }],
    ...(fige ? { gagnants: GAGNANTS } : {}), finale: o.finale === undefined ? null : o.finale }; }
async function page(b, o) {
  const pc = !!o.pc, ctx = await b.newContext(pc ? { viewport: { width: 1366, height: 768 }, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" }
    : { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" });
  const p = await ctx.newPage(), err = [], req = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.install({ time: new Date(o.quand) });
  // 12/12/2026 (Théo) : FA_ROI_JOUEURS est ouvert à tous dans le fichier ; o.roiFerme : le test le referme (fichier servi réécrit)
  if (o.roiFerme) await p.route(/\/js\/3-podium\.js/, async r => { const t = await (await r.fetch()).text(), a = "let FA_ROI_JOUEURS = true;"; if (!t.includes(a)) throw new Error("verrou introuvable"); r.fulfill({ contentType: "application/javascript", body: t.replace(a, "let FA_ROI_JOUEURS = false;") }); });
  await p.route("https://script.google.com/**", async r => { let c = {}; try { c = JSON.parse(r.request().postData() || "{}"); } catch (e) { } req.push(c);
    const json = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    if (c.action === "failles") return json(o.failles ? srvFailles(o.failles) : { ok: true, ouvert: false });
    if (c.action === "faillesEvt") return json(o.evts ? Object.assign({ ok: true, ouvert: true, pilotes: NOMS }, o.evts) : { ok: true, ouvert: false });
    if (c.action === "jeux") return json(Object.assign({ ok: true, classement: [], mois: [] }, o.jeux ? { failles: o.jeux } : {}));
    if (["tickets", "mj", "avent", "semaine", "demarrage", "tresors", "coffre"].includes(c.action)) return json({ ok: true });
    if (c.action === "ecurie") { o.ecuEnvoyes = (o.ecuEnvoyes || []).concat([c]); return json({ ok: true, message: "Écurie enregistrée 🏎️", ecurie: o.ecurie || {} }); }
    json(fausses(o.session, o.quand, o.ecurie)); });
  await p.addInitScript(a => { localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1"); localStorage.setItem("versus.tresorAide", "1"); localStorage.setItem("versus.saison1", "1");
    if (a.admin) sessionStorage.setItem("versus.adminOn", "1"); if (a.aventRoi) localStorage.setItem("versus.aventRoi", JSON.stringify(a.aventRoi)); if (a.faGains) localStorage.setItem("versus.faGains", JSON.stringify(a.faGains)); if (a.ouvertes) localStorage.setItem("versus.faOuvertes", JSON.stringify(a.ouvertes)); },
    { admin: !!o.admin, aventRoi: o.aventRoi || null, faGains: o.faGains || null, ouvertes: o.ouvertes || null });
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 }); await p.waitForTimeout(1200);
  await p.evaluate(() => { document.querySelectorAll(".revel:not(.fa-roi-an), .regles, .tuto, .nvs, .ba, .bulle-portrait, .av-ov, .mj-rev").forEach(x => x.remove()); document.documentElement.classList.remove("fige"); });
  return { ctx, p, err, req, pc };
}
const charger = p => p.evaluate(() => new Promise((ok, ko) => { chargerFailles(ok); setTimeout(() => ko(new Error("Failles pas chargées")), 8000); }));
const capt = async (p, nom, sel) => { if (!CAP) return; fs.mkdirSync(CAP, { recursive: true }); const e = sel ? await p.$(sel) : null; if (e) await e.screenshot({ path: path.join(CAP, nom + ".png") }); else await p.screenshot({ path: path.join(CAP, nom + ".png") }); };
const texte = (p, sel) => p.evaluate(s => { const z = document.querySelector(s); return z ? z.textContent.replace(/\s+/g, " ") : ""; }, sel);
/** l'état flou / net de chaque récompense de la rubrique « À gagner » : { libellé: true si FLOU } */
const flous = (p, sel) => p.evaluate(s => { const o = {}; document.querySelectorAll((s || ".fa-agagner") + " .av-rf-o").forEach(x => { const i = x.querySelector(".av-rf-i"); o[(x.querySelector("small") || {}).innerText || "?"] = /blur/.test(getComputedStyle(i).filter); }); return o; }, sel);
/** 🎖️ Butin › 🎁 Objets : { nom: { a: à toi, flou: image floue, cache: « ??? » } } (les noms des récompenses des Failles : FA_NOMS) */
const FA_NOMS = ["La couronne fracturée", "Roi des Failles 2027", "Roi des Failles", "Éclats du multivers", "Faille", "Portails", "Invasion 2027", "Ton double 2027", "Étoile des Failles"];
/* (16/12/2026) 🎁 Objets en grille façon succès : le nom d'une case est .jx-on (avant .jx-rn), la grille .jx-ogr (avant .jx-objs), un seul bloc obj-grille (avant obj-a / obj-b) */
const butin = p => p.evaluate(() => { const o = {}; document.querySelectorAll("#v-trophees .jx-obj").forEach(li => { const n = li.querySelector(".jx-on").innerText.replace("✨ Nouveau", "").replace(/ ×\d+$/, "").trim(), ov = li.querySelector(".jx-ov > *");
  o[n] = { a: li.classList.contains("a-moi"), pris: li.classList.contains("pris"), flou: ov ? /blur/.test(getComputedStyle(ov).filter) : null, cache: li.querySelector(".jx-ov").classList.contains("cache") }; }); return o; });
/** le bouton « Voir dans 🎖️ Butin › » du calendrier des Failles (toucher ou clic), puis le sous-onglet 🎁 Objets affiché */
const allerButin = async r => { ok(await appui(r, ".fa-ov [data-fa-butin]"), (r.pc ? "ordinateur" : "téléphone") + " · le bouton « Voir dans 🎖️ Butin › » existe dans le calendrier");
  await r.p.waitForSelector('#v-trophees [data-jx-sous="objets"][aria-selected="true"]', { timeout: 6000 }).catch(() => {}); await r.p.waitForTimeout(500);
  ok(!(await r.p.$(".fa-ov")) && !!(await r.p.$('#v-trophees [data-jx-sous="objets"][aria-selected="true"]')), (r.pc ? "ordinateur" : "téléphone") + " · le calendrier se ferme et 🎮 Jeux › 🎖️ Butin › 🎁 Objets s'ouvre"); };
const deborde = (p, sel) => p.evaluate(s => [...document.querySelectorAll(s + " *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > innerWidth + 1 && !e.closest("svg"); }).map(e => e.className || e.tagName).slice(0, 5), sel);
/** toucher (téléphone) ou cliquer à la souris (ordinateur) */
const appui = async (r, sel) => { const e = await r.p.$(sel); if (!e) return false; await e.scrollIntoViewIfNeeded(); if (r.pc) await e.click(); else await e.tap(); return true; };
/** comme un joueur : les autres fenêtres d'ouverture (nouveautés, file du 1er…) se ferment, puis l'annonce du roi arrive (elle ne passe jamais devant) */
const attendreAnnonce = async p => { for (let i = 0; i < 30; i++) { if (await p.$(".fa-roi-an")) return true;
  await p.evaluate(() => document.querySelectorAll(".tuto, .nvs, .revel:not(.fa-roi-an), .bulle-portrait, .af3d").forEach(x => { const b = x.querySelector(".btn.ghost, .btn.acc, [data-ok], .rg-x"); x.remove(); })); await p.waitForTimeout(700); } return false; };

(async () => {
  const b = await chromium.launch();
  /* ---------- 1. aperçu admin ---------- */
  for (const v of process.env.SAUTER1 ? [] : [{ sombre: false }, { sombre: true }, { pc: true }]) { const th = v.pc ? "ordinateur" : v.sombre ? "sombre" : "clair";
    const r = await page(b, Object.assign({ quand: "2026-12-09T20:00:00", session: { role: "admin", nom: "Théo" }, admin: true }, v)), { p, err, req } = r;
    await charger(p); await p.evaluate(() => apercuFailles()); await p.waitForSelector(".fa-ov .fa-butin");
    const n0 = req.length;
    const t = await texte(p, ".fa-roi");
    ok(await p.evaluate(() => !document.querySelector(".fa-roi .av-roi-flou, .fa-roi .av-rf-o, .fa-roi .fa-agagner")) && /Voir dans 🎖️ Butin/.test(t),
      th + " · aperçu : plus de grand bloc « À gagner » dans le calendrier, seulement la ligne « 🎁 … Voir dans 🎖️ Butin › » (comme Noël)", t.slice(-200));
    { const hl = await p.evaluate(() => Math.round(document.querySelector(".fa-butin").getBoundingClientRect().height)); ok(hl <= 90, th + " · la ligne des récompenses est compacte (≤ 90 px)", hl); }
    ok(/ne compte pas au classement 🎮 des jeux/.test(t), th + " · « Une course à part : elle ne compte pas au classement 🎮 des jeux de l'année »");
    ok(!(await deborde(p, ".fa-roi")).length, th + " · la rubrique du roi ne déborde pas", await deborde(p, ".fa-roi"));
    if (!v.pc) { await p.evaluate(() => document.querySelector(".fa-roi").scrollIntoView({ block: "start" })); await p.waitForTimeout(200); await capt(p, "roi-compact-apercu-" + th, ".fa-roi"); }
    // une case de jeu : la ligne de l'étoile, floue
    await p.evaluate(() => document.querySelector('.fa-c[data-fa="2"]').click()); await p.waitForSelector(".fa-case .fa-et-case");
    { const e = await p.evaluate(() => { const z = document.querySelector(".fa-et-case"); return { t: z.innerText, f: /blur/.test(getComputedStyle(z.querySelector(".fa-ag-et")).filter) }; });
      ok(e.f && /étoile des Failles/.test(e.t), th + " · la case d'un jeu : « le 1er gagne une étoile des Failles », étoile floue", e); }
    await p.evaluate(() => document.querySelector(".fa-case .fa-retour").click());
    // les cases ⚡ 8 et 20 : récompense floue tant qu'elle n'est pas gagnée (aperçu « le jour même »)
    for (const n of [8, 20]) { await p.evaluate(n => { FAE_APRES = false; document.querySelector('.fa-c[data-fa="' + n + '"]').click(); }, n); await p.waitForTimeout(250);
      const f = await p.evaluate(n => { const z = document.querySelector(n === 8 ? ".fae-gain .fa-flou" : ".fae-voit .dbl .fae-v"); return z ? /blur/.test(getComputedStyle(z).filter) : null; }, n);
      ok(n === 8 ? f === true : f === false, th + " · case ⚡ du " + n + " : " + (n === 8 ? "la plaque Invasion 2027 est floue (pas encore repoussée)" : "l'aperçu « Ton double » est gagné dans l'aperçu : net"), f);
      await p.evaluate(() => { const x = document.querySelector(".fae-case .fa-x"); if (x) x.click(); }); await p.waitForTimeout(150); }
    // « Voir dans 🎖️ Butin › » : le calendrier se ferme, 🎮 Jeux › 🎖️ Butin › 🎁 Objets s'ouvre ; toutes les récompenses des Failles dans « 🔒 À gagner », FLOUES
    await allerButin(r);
    { const B = await butin(p), att = FA_NOMS.filter(n => !B[n]);
      ok(!att.length, th + " · Butin › 🎁 Objets : les 9 récompenses de l'Avent 2027 y sont (couronne, plaque et livrée du roi, 3 objets de décembre, Invasion, Ton double, étoile)", att);
      ok(FA_NOMS.every(n => B[n] && !B[n].a && B[n].flou === true), th + " · aperçu admin : toutes dans « 🔒 À gagner », image FLOUE, nom lisible", B);
      ok(Object.keys(B).filter(n => !B[n].a && !B[n].cache).every(n => B[n].flou === true), th + " · Butin : TOUS les objets « 🔒 À gagner » ont l'image floue (règle de Théo)", Object.keys(B).filter(n => !B[n].a && !B[n].flou));
      const an = await p.evaluate(() => [...document.querySelectorAll("#v-trophees .jx-obj.bloque .jx-ov *")].filter(e => getComputedStyle(e).animationName !== "none").length);
      ok(an === 0, th + " · rien d'animé sous un flou du Butin", an);
      ok(!(await deborde(p, "#v-trophees .jx-ogr")).length, th + " · le Butin ne déborde pas", await deborde(p, "#v-trophees .jx-ogr"));
      if (!v.pc) await capt(p, "butin-a-gagner-apercu-" + th, '[data-jxb="obj-grille"]'); else await capt(p, "butin-a-gagner-apercu-ordinateur"); }
    await p.evaluate(() => apercuFailles()); await p.waitForSelector(".fa-ov .fa-butin");
    ok(!req.slice(n0).some(c => /failles|ecurie/i.test(c.action || "")), th + " · aperçu : rien n'est envoyé au serveur (ni Failles, ni écurie)", req.slice(n0));
    // l'aperçu de l'annonce
    await p.evaluate(() => { document.querySelectorAll(".fa-ov").forEach(x => x.remove()); document.body.classList.remove("fa-ouvert"); apercuAnnonceRoiFailles(false); }); await p.waitForSelector(".fa-roi-an");
    { const a = await texte(p, ".fa-roi-an"); ok(/Le Roi des Failles 2027 est Kévin/i.test(a) && /Aperçu admin/.test(a) && !/🎉 C'est toi/.test(a) && /couronne fracturée/.test(a), th + " · aperçu de l'annonce : « 👑 Le Roi des Failles 2027 est Kévin »", a.slice(0, 200)); }
    ok(await p.evaluate(() => !!document.querySelector(".fa-roi-an .fra-p .acc-cf")), th + " · l'annonce montre le roi avec sa couronne fracturée, en grand");
    { const f = await flous(p, ".fa-roi-an"); ok(Object.values(f).every(Boolean), th + " · chez les autres, ses récompenses restent floues", f); }
    if (!v.pc) await capt(p, "annonce-autre-" + th, ".fa-roi-an .rv-c");
    await appui(r, '.fa-roi-an [data-fra="autre"]'); await p.waitForTimeout(300);
    { const a = await texte(p, ".fa-roi-an"); const f = await flous(p, ".fa-roi-an"); ok(/C.est toi/i.test(a) && /est Théo/i.test(a) && Object.values(f).every(x => !x), th + " · version « C'est toi ! » : récompenses NETTES", [a.slice(0, 120), f]); }
    if (!v.pc) await capt(p, "annonce-toi-" + th, ".fa-roi-an .rv-c");
    await appui(r, '.fa-roi-an [data-fra="ok"]'); await p.waitForTimeout(200);
    ok(!(await p.$(".fa-roi-an")), th + " · « Génial ! » ferme l'annonce");
    ok(!(await p.evaluate(() => localStorage.getItem("versus.faRoiAnn"))), th + " · aperçu : rien n'est noté");
    // la planche des accessoires (admin) : la couronne fracturée sur toutes les têtes, en vignette
    await p.evaluate(() => apercuAccessoires()); await p.waitForSelector('.acc-gal [data-acc-l="fracturee"]');
    ok(await p.evaluate(() => document.querySelectorAll('[data-acc-l="fracturee"] .acc-cf').length >= 5), th + " · planche des accessoires : la couronne fracturée sur la tête de chacun");
    if (!v.pc) { await p.evaluate(() => document.querySelector('[data-acc-l="fracturee"]').scrollIntoView({ block: "center" })); await p.waitForTimeout(200); await capt(p, "couronne-vignettes-" + th, '[data-acc-l="fracturee"]'); }
    ok(!err.length, th + " · aperçu : 0 erreur JS", err);
    await r.ctx.close(); }

  /* ---------- 2. un joueur ne voit rien : (a) verrou REFERMÉ par le test, le 26/12/2027 ; (b) 🗓️ verrou OUVERT à tous (le fichier tel quel, Théo 12/12/2026) mais AVANT LE 1/12/2027,
     même si le serveur envoyait déjà des gagnants (il ne le fait pas : pire cas) ; (c) le 1/12/2027 : la carte « Roi des Failles » des Légendes apparaît, sans gagnant ---------- */
  for (const [quand, roiFerme] of [["2027-12-26T10:00:00", true], ["2026-12-12T10:00:00", false], ["2027-01-01T10:00:00", false], ["2027-11-30T22:30:00", false]]) {
    const o = { quand, roiFerme, session: { role: "perso", nom: "Kévin" }, jeux: { gagnants: GAGNANTS, finale: true }, ecurie: { Kévin: { equip: { pilote: "tete", accessoire: "fracturee", accMois: +(quand.slice(0, 4) + quand.slice(5, 7)), plaque: "roifailles27" } } } };   // accMois : choisie CE mois-ci (le serveur le note, V189), pour que seul le verrou du roi la refuse
    const { ctx, p, err } = await page(b, o); await p.waitForTimeout(3500);
    const e = await p.evaluate(() => ({ drapeau: FA_ROI_JOUEURS, ouvert: faRoiOuvert(), butin: faButinVisible(), roi: faRoiNom(), deb: debloques("Kévin").has("plaque.roifailles27"), acc: equipDe("Kévin").accessoire, ann: !!document.querySelector(".fa-roi-an"), tete: /acc-cf/.test(avatar("Kévin")), et: etoilesFailles("Kévin"),
      leg: /Roi des Failles|Couronne fracturée/i.test(htmlLegendes(false, D.personnes.map(x => x.nom), "Kévin", "jeux") + htmlLegendes(false, D.personnes.map(x => x.nom), "Kévin")), page: /Roi des Failles|couronne fracturée/i.test(document.body.innerText) }));
    const quoi = roiFerme ? "verrou refermé (FA_ROI_JOUEURS = false), 26/12/2027" : "verrou ouvert, avant la date (" + quand.slice(0, 10) + ")";
    ok(e.drapeau === !roiFerme && !e.ouvert && (roiFerme || !e.butin) && !e.roi && !e.deb && e.acc !== "fracturee" && !e.ann && !e.tete && !e.et && !e.leg && !e.page, quoi + " : un joueur ne voit ni roi, ni objet, ni couronne, ni annonce, ni carte « Roi des Failles » dans les Légendes", e);
    ok(!err.length, quoi + " : 0 erreur JS", err); await ctx.close(); }
  { const { ctx, p, err } = await page(b, { quand: "2027-12-01T10:00:00", session: { role: "perso", nom: "Kévin" } }); await p.waitForTimeout(2500);
    const e = await p.evaluate(() => { const h = htmlLegendes(false, D.personnes.map(x => x.nom), "Kévin", "jeux"), d = document.createElement("div"); d.innerHTML = h; const c = d.querySelector('[data-lg="roifailles"]');
      return { ouvert: faRoiOuvert(), roi: faRoiNom(), carte: !!c && /Roi des Failles 2027/.test(c.textContent) && !c.classList.contains("prise"), ann: !!document.querySelector(".fa-roi-an"), deb: debloques("Kévin").has("plaque.roifailles27") }; });
    ok(e.ouvert && e.carte && !e.roi && !e.ann && !e.deb, "le 1/12/2027 (jour d'ouverture) : un joueur voit la carte « Roi des Failles 2027 » dans les Légendes des jeux, sans gagnant, sans annonce, objets pas encore gagnés", e);
    ok(!err.length, "1/12/2027 : 0 erreur JS", err); await ctx.close(); }

  /* ---------- 3. le vrai chemin (verrous ouverts dans le test), téléphone et ordinateur ---------- */
  const ouvrir = async (r, flags) => { await r.p.evaluate(() => { FA_ROI_JOUEURS = true; }); await charger(r.p);
    await r.p.evaluate(() => { FA_JOUEURS = true; ouvrirFailles(); }); await r.p.waitForSelector(".fa-ov .fa-butin"); await r.p.waitForTimeout(600); };
  for (const v of [{ sombre: false }, { sombre: true }, { pc: true }]) { const th = v.pc ? "ordinateur" : v.sombre ? "sombre" : "clair";
    // a) le 20/12/2027 : la course est en direct, rien n'est gagné : tout est flou ; le tenant du titre (Roi de Noël 2026) est affiché
    { const r = await page(b, Object.assign({ quand: "2027-12-20T12:00:00", session: { role: "perso", nom: "Kévin" }, failles: { jour: 20271220, fige: false }, evts: { double: { gagne: false }, gains: [] }, jeux: { gagnants: null, finale: null }, aventRoi: { roi: "Devlin", etoiles: { Devlin: 3 } } }, v));
      await ouvrir(r);
      const t = await texte(r.p, ".fa-roi");
      ok(/Tenant du titre : Devlin, Roi de Noël 2026/.test(t) && !/Roi des Failles 2027 :/.test(t), th + " · 20/12 : « 🎅 Tenant du titre : Devlin » (le Roi de Noël 2026), pas encore de Roi des Failles", t.slice(0, 160));
      ok(await r.p.evaluate(() => !document.querySelector(".fa-roi .av-rf-o")), th + " · 20/12 : le calendrier ne montre pas les récompenses en grand (une ligne vers le Butin)");
      ok(!(await r.p.$(".fa-roi-an")), th + " · 20/12 : pas d'annonce avant le 25");
      await allerButin(r);
      { const B = await butin(r.p); ok(FA_NOMS.every(n => B[n] && !B[n].a && B[n].flou === true), th + " · 20/12, joueur Kévin : Butin › « 🔒 À gagner » : les 9 récompenses des Failles, toutes FLOUES", B);
        ok(Object.keys(B).filter(n => !B[n].a && !B[n].pris && !B[n].cache).every(n => B[n].flou === true), th + " · 20/12 : tous les objets à gagner du Butin sont flous (les objets uniques déjà pris par un autre, eux, sont nets à son nom)", Object.keys(B).filter(n => !B[n].a && !B[n].pris && !B[n].flou));
        if (v.pc) await capt(r.p, "butin-joueur-ordinateur"); else await capt(r.p, "butin-joueur-" + th, '[data-jxb="obj-grille"]'); }
      ok(await r.p.evaluate(() => etatMiniJeu("monza").etat === "en-cours" && !debloques("Kévin").has("casque.fracture")), th + " · 20/12 : monde de décembre « en cours », objets pas encore à personne");
      ok(!r.err.length, th + " · 20/12 : 0 erreur JS", r.err); await r.ctx.close(); }
    // b) le 25/12/2027 chez Kévin (le roi), Fléau battu, Invasion gagnée : l'annonce une seule fois, tout est net chez lui
    { const o = Object.assign({ quand: "2027-12-25T10:00:00", session: { role: "perso", nom: "Kévin" }, ouvertes: [2, 8], failles: { jour: 20271225, fige: true, finale: true }, evts: { invasion: { repousses: 12, palier: 12, atteint: true, fini: true, gagne: true }, double: { gagne: false }, gains: ["plaque.invasion27"] },
      jeux: { gagnants: GAGNANTS, finale: true }, faGains: { nom: "Kévin", l: ["plaque.invasion27"] },
      ecurie: { Kévin: { equip: { pilote: "tete", accessoire: "fracturee", accMois: 202712 } }, Clément: { equip: { pilote: "tete", accessoire: "fracturee", accMois: 202712 } } } }, v);   // accMois 202712 : choisie en décembre 2027 (v23.9 : sans lui, un choix date de décembre 2026 et retombe sur l'accessoire du mois)
      const r = await page(b, o), { p } = r;
      await p.evaluate(() => { FA_ROI_JOUEURS = true; rendreVue(vueActive()); JXS.t = 0; JXS.charge = false; chargerJxs(); });   // verrou ouvert comme dès le démarrage ; la réponse « jeux » (chargée à l'ouverture) apporte le roi
      await attendreAnnonce(p);
      { const a = await texte(p, ".fa-roi-an"); ok(/Le Roi des Failles 2027 est Kévin/i.test(a) && /C'est toi/.test(a) && /Kévin ×2/.test(a) && /Clément ×1/.test(a) && !/Aperçu/.test(a), th + " · 25/12 : l'annonce « 👑 Le Roi des Failles 2027 est Kévin », « C'est toi ! », les ⭐ de chacun", a.slice(0, 260)); }
      { const f = await flous(p, ".fa-roi-an"); ok(Object.keys(f).length === 3 && Object.values(f).every(x => !x), th + " · chez le roi : couronne, livrée et plaque NETTES", f); }
      ok(await p.evaluate(() => !!document.querySelector('.fa-roi-an [data-eq]') || /Équiper/.test(document.querySelector(".fa-roi-an").innerText)), th + " · l'annonce propose d'équiper la plaque");
      if (!v.pc) await capt(p, "annonce-roi-" + th, ".fa-roi-an .rv-c");
      await appui(r, '.fa-roi-an [data-fra="ok"]'); await p.waitForTimeout(200);
      await p.evaluate(() => annoncerRoiFailles()); await p.waitForTimeout(300);
      ok(!(await p.$(".fa-roi-an")) && (await p.evaluate(() => localStorage.getItem("versus.faRoiAnn"))) === "2027", th + " · l'annonce ne revient pas (notée une seule fois)");
      const e = await p.evaluate(() => ({ roi: faRoiNom(), deb: ["plaque.roifailles27", "livree.roifailles"].every(k => debloques("Kévin").has(k)), autre: debloques("Clément").has("plaque.roifailles27"),
        propK: objetPropose("plaque", "roifailles27", "Kévin"), propC: objetPropose("plaque", "roifailles27", "Clément"),
        accK: equipDe("Kévin").accessoire, accC: equipDe("Clément").accessoire, teteK: /acc-cf/.test(avatar("Kévin")), teteC: /acc-cf/.test(avatar("Clément")),
        choixK: /data-acc-choix="fracturee"/.test(htmlChoixAccessoire("Kévin", equipDe("Kévin"))), choixC: /data-acc-choix="fracturee"/.test(htmlChoixAccessoire("Clément", equipDe("Clément"))),
        etK: etoilesFailles("Kévin"), etC: etoilesFailles("Clément"), etD: etoilesFailles("Devlin"),
        monza: ["casque.fracture", "trainee.glitch", "fond.portails"].every(k => D.personnes.map(x => x.nom).every(n => debloques(n).has(k))), mj: etatMiniJeu("monza"),
        classement: [...document.querySelectorAll(".av .acc-cf")].length, avs: document.querySelectorAll(".av").length, garde: JSON.parse(localStorage.getItem("versus.faRoi") || "{}") }));
      ok(e.roi === "Kévin" && e.deb && !e.autre && e.propK && !e.propC, th + " · plaque et livrée du roi à Kévin seul (invisibles dans l'écurie des autres)", e);
      ok(e.accK === "fracturee" && e.teteK && e.accC !== "fracturee" && !e.teteC, th + " · la couronne fracturée sur la tête de Kévin partout ; refusée chez Clément (même enregistrée)", [e.accK, e.accC]);
      ok(e.choixK && !e.choixC, th + " · « Mon portrait › Accessoire » : la couronne fracturée seulement dans la liste du roi");
      ok(e.etK === 2 && e.etC === 1 && e.etD === 0, th + " · ⭐ étoiles des Failles : Kévin ×2, Clément ×1", [e.etK, e.etC, e.etD]);
      ok(e.monza && e.mj.etat === "fini" && e.mj.gagne && e.mj.trophee.nom === "Le Fléau vaincu", th + " · Fléau battu : les 3 objets du monde de décembre à TOUS les pilotes, trophée « Le Fléau vaincu »", e.mj);
      ok(e.garde.gagnants && e.garde.gagnants.roi === "Kévin" && e.garde.finale === true, th + " · gardé sur l'appareil (versus.faRoi)", e.garde);
      // la vitrine du roi : badge Légende et étoiles
      const vit = await p.evaluate(() => { const h = vitrineFiche("Kévin"), d = document.createElement("div"); d.innerHTML = h; return { roi: !!d.querySelector('[data-bdg*="Roi des Failles 2027"] .cf-svg'), et: (d.querySelector('[data-bdg*="Étoiles des Failles"]') || {}).innerText || "" }; });
      ok(vit.roi && /×2/.test(vit.et), th + " · vitrine de Kévin : le badge 💎 👑 Roi des Failles et les étoiles des Failles ×2", vit);
      { await p.evaluate(() => ouvrirFicheDe("Kévin")); await p.waitForTimeout(700);
        const n = await p.evaluate(() => document.querySelectorAll(".av .acc-cf").length); ok(n >= 1, th + " · la couronne se voit sur la fiche de Kévin (sa tête, partout)", n); }
      // la Légende des jeux
      const lg = await p.evaluate(() => { const d = document.createElement("div"); d.innerHTML = htmlLegendes(false, D.personnes.map(x => x.nom), "Kévin", "jeux"); const c = d.querySelector('[data-lg="roifailles"]'); return c ? { t: c.innerText.replace(/\s+/g, " "), net: !!c.querySelector(".fa-ag.net") } : null; });
      ok(lg && /Roi des Failles 2027/.test(lg.t) && /Kévin/.test(lg.t) && /Couronne fracturée/.test(lg.t) && lg.net, th + " · Légendes des jeux : la carte « Roi des Failles 2027 » à Kévin, récompense nette", lg);
      // le calendrier : roi nommé, À gagner net chez lui
      await ouvrir(r);
      { const t = await texte(p, ".fa-roi");
        ok(/Roi des Failles 2027 : Kévin, pour toujours · ⭐ ×2/.test(t), th + " · calendrier : le gagnant en une ligne « 👑 Roi des Failles 2027 : Kévin, pour toujours »", t.slice(0, 160));
        ok(await p.evaluate(() => !document.querySelector(".fa-roi .av-rf-o")), th + " · calendrier chez le roi : pas de grand bloc de récompenses"); }
      if (!v.pc) { await p.evaluate(() => document.querySelector(".fa-roi").scrollIntoView({ block: "start" })); await p.waitForTimeout(200); await capt(p, "roi-compact-" + th, ".fa-roi"); }
      await allerButin(r);
      { const B = await butin(p), aToi = FA_NOMS.filter(n => n !== "Ton double 2027");
        ok(aToi.every(n => B[n] && B[n].a && B[n].flou === false) && B["Ton double 2027"] && !B["Ton double 2027"].a && B["Ton double 2027"].flou === true,
          th + " · Butin chez Kévin : couronne, plaque, livrée, étoile, 3 objets de décembre, Invasion « ✅ À toi » NETS ; « Ton double » à gagner, FLOU", B);
        if (!v.pc) { await p.evaluate(() => { const z = document.querySelector('[data-jxb="obj-grille"]'); if (z) z.scrollIntoView({ block: "start" }); }); await p.waitForTimeout(200); await capt(p, "butin-roi-" + th); } }
      await p.evaluate(() => ouvrirFailles()); await p.waitForSelector(".fa-ov .fa-butin");
      await p.evaluate(() => document.querySelector('.fa-c[data-fa="8"]').click()); await p.waitForTimeout(300);
      ok(await p.evaluate(() => { const z = document.querySelector(".fae-gain > span:last-child"); return z && !/blur/.test(getComputedStyle(z).filter) && !z.classList.contains("fa-flou"); }), th + " · case du 8 : la plaque Invasion 2027 est nette chez qui l'a gagnée");
      await p.evaluate(() => { const x = document.querySelector(".fae-case .fa-x"); if (x) x.click(); document.querySelectorAll(".fa-ov").forEach(x => x.remove()); document.body.classList.remove("fa-ouvert"); });
      // l'écurie avec les 3 objets de décembre
      if (!v.pc) { await p.evaluate(() => { jxChoisir("bourse"); ETAT.podium = "ecurie"; choisirCatEcu("casque"); garder(); allerA("trophees"); rendreTrophees(); }); await p.waitForTimeout(800);
        const ecu = await p.evaluate(() => { const b = document.querySelector('#v-trophees [data-slot="casque"][data-item="fracture"]'); if (b) b.scrollIntoView({ block: "center" }); return b ? b.getAttribute("aria-label") : ""; });
        ok(/Éclats du multivers/.test(ecu) && !/verrou|pas encore|🔒/i.test(ecu), th + " · l'écurie (casques) propose le casque « Éclats du multivers » du monde de décembre, débloqué", ecu);
        await p.waitForTimeout(300);
        await capt(p, "ecurie-decembre-" + th); }
      ok(!r.err.length, th + " · 25/12 chez le roi : 0 erreur JS", r.err);
      // rechargement : l'annonce ne revient pas
      await p.reload(); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 });
      await p.evaluate(() => { FA_ROI_JOUEURS = true; JXS.t = 0; JXS.charge = false; chargerJxs(); }); await p.waitForTimeout(3500);
      ok(!(await p.$(".fa-roi-an")), th + " · après rechargement : l'annonce ne revient pas");
      await r.ctx.close(); }
    // c) le 26/12/2027 chez Clément : l'annonce « Kévin » ; ses récompenses à lui restent floues ; l'étoile nette ; le Fléau a résisté (finale false)
    { const r = await page(b, Object.assign({ quand: "2027-12-26T10:00:00", session: { role: "perso", nom: "Clément" }, ouvertes: [2, 8], failles: { jour: 20271226, fige: true, finale: false }, evts: { double: { gagne: true }, gains: ["livree.double27"] },
        jeux: { gagnants: GAGNANTS, finale: false }, faGains: { nom: "Clément", l: ["livree.double27"] } }, v)), { p } = r;
      await p.evaluate(() => { FA_ROI_JOUEURS = true; JXS.t = 0; JXS.charge = false; chargerJxs(); });
      await attendreAnnonce(p);
      { const a = await texte(p, ".fa-roi-an"), f = await flous(p, ".fa-roi-an"); ok(/est Kévin/.test(a) && !/C'est toi/.test(a) && /Bravo/.test(a) && Object.values(f).every(Boolean), th + " · chez Clément : « … est Kévin », « Bravo ! », récompenses du roi floues", [a.slice(0, 100), f]); }
      if (!v.pc && !v.sombre) await capt(p, "annonce-clement-clair", ".fa-roi-an .rv-c");
      await appui(r, '.fa-roi-an [data-fra="ok"]'); await p.waitForTimeout(200);
      const e = await p.evaluate(() => ({ monza: debloques("Clément").has("casque.fracture"), mj: etatMiniJeu("monza").etat, g: etatMiniJeu("monza").gagne, txt: texteOrigineItem("Clément", "casque", "fracture").p }));
      ok(!e.monza && e.mj === "fini" && !e.g && /résisté/.test(e.txt), th + " · Fléau pas battu (false) : les 3 objets de décembre ne sont à personne", e);
      await ouvrir(r);
      await allerButin(r);
      { const B = await butin(p), k = n => B[n] || {};
        ok(!k("La couronne fracturée").a && k("La couronne fracturée").pris && k("La couronne fracturée").flou === false && !k("Roi des Failles 2027").a && k("Roi des Failles 2027").flou === false && k("Étoile des Failles").a && k("Étoile des Failles").flou === false &&   // 💎 (Théo, 16/12/2026) objets uniques pris par Kévin : nets, à son nom
          !k("Éclats du multivers").a && k("Éclats du multivers").flou === true && k("Ton double 2027").a && k("Ton double 2027").flou === false,
          th + " · Butin chez Clément : roi net au nom de Kévin (objet unique déjà pris), son étoile nette (à lui), monde de décembre flou, Ton double net", B); }
      await p.evaluate(() => ouvrirFailles()); await p.waitForSelector(".fa-ov .fa-butin");
      // la case du 2 (portails), figée : Kévin 1er → l'étoile reste floue chez Clément
      await p.evaluate(() => document.querySelector('.fa-c[data-fa="2"]').click()); await p.waitForSelector(".fa-case .fa-et-case");
      ok(await p.evaluate(() => /blur/.test(getComputedStyle(document.querySelector(".fa-et-case .fa-ag-et")).filter)), th + " · case du 2 (Kévin 1er) : l'étoile reste floue chez Clément");
      ok(!r.err.length, th + " · chez Clément : 0 erreur JS", r.err); await r.ctx.close(); }
  }
  /* ---------- 4. la couronne en grand et la vitrine du roi (captures 390 px, clair et sombre) ---------- */
  if (CAP) for (const sombre of [false, true]) { const th = sombre ? "sombre" : "clair";
    const r = await page(b, { quand: "2027-12-27T10:00:00", session: { role: "perso", nom: "Kévin" }, jeux: { gagnants: GAGNANTS, finale: true }, sombre,
      ecurie: { Kévin: { equip: { pilote: "tete", accessoire: "fracturee", accMois: 202712, plaque: "roifailles27", livree: "roifailles" } } } }), { p } = r;
    await p.evaluate(() => { localStorage.setItem("versus.faRoiAnn", "2027"); FA_ROI_JOUEURS = true; JXS.t = 0; JXS.charge = false; chargerJxs(); }); await p.waitForTimeout(1500);
    await p.evaluate(() => { const d = document.createElement("div"); d.id = "cap-grand"; d.style.cssText = "position:fixed;inset:0;z-index:99999;display:grid;place-items:center;gap:8px;background:var(--bg,#fff);padding:16px";
      d.innerHTML = '<div style="display:flex;gap:14px;align-items:center">' + avatar("Kévin").replace('class="av', 'style="width:150px;height:150px" class="av') + svgCouronneFracturee(90) + "</div>" + svgVoiture({ nom: "Kévin", e: Object.assign({}, equipDe("Kévin"), { trainee: "" }) }) +
        '<div style="transform:scale(1.4)">' + plaqueEmail("roifailles27", { deux: true }) + "</div>"; document.body.appendChild(d); });
    await p.waitForTimeout(300); await capt(p, "couronne-grand-" + th, "#cap-grand");
    await p.evaluate(() => { document.getElementById("cap-grand").remove(); ouvrirFicheDe("Kévin"); }); await p.waitForTimeout(900);
    await p.waitForTimeout(1500); await p.evaluate(() => { const v = [...document.querySelectorAll(".vt-meds")].pop(); if (v) v.scrollIntoView({ block: "center" }); }); await p.waitForTimeout(400);
    await p.evaluate(() => document.querySelectorAll(".tuto").forEach(e => e.remove())); await p.waitForTimeout(200);
    await capt(p, "vitrine-roi-" + th);
    ok(!r.err.length, th + " · captures couronne et vitrine : 0 erreur JS", r.err); await r.ctx.close(); }
  await b.close();
  console.log(ko ? "\n" + ko + " NON" : "\nTout est OUI"); process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
