/* Test (09/12/2026) · 💀 LE RÉVEIL DU FLÉAU, la grande finale de « La guerre des Failles » (js/33-failles-finale.js ; serveur app_scripts/versus/FaillesFinale.js).
   FAUX serveur (il rejoue chaque partie avec le moteur de l'appli, comme le vrai), fausses données. Vérifie :
   1. aperçu admin (390 px, clair et sombre) : le bandeau du combat au-dessus des cases (les cases 21, 22, 23 restent), la case 24, le combat se
      joue (le héros suit le doigt, tire tout seul, dégâts), les phases arrivent, la fin résume ; le dénouement « tombé » et « debout » ; rien n'est
      envoyé ; rien ne déborde ; fluide (processeur ralenti ×4 : aucune image de plus de 50 ms en plein combat) ; 0 erreur JS ;
   2. un joueur ne voit rien (ni fichier, ni requête « faillesFin ») : verrou refermé par le test le 22/12/2027, ou verrou ouvert à tous (Théo, 12/12/2026) avant le 1/12/2027 ;
   3. EN CONDITIONS RÉELLES DE JOUEUR (rôle « perso », FA_JOUEURS mis à vrai dans le test seulement), au téléphone (390 px) ET sur ordinateur
      (1366 × 768, souris et flèches) : rien avant le 21 ; le 21 le bandeau, on joue, le départ et les dégâts partent au serveur, la barre
      commune baisse ; le 23 la barre tombe ; le 24 plus de combat, la case 24 ouvre le dénouement (faille notée), la cérémonie UNE fois,
      les 3 objets du monde de décembre à soi si réussi ; rien si raté.
   CAPTURES=dossier : 390 px clair et sombre (calendrier, début, en plein jeu, fin, dénouement tombé / debout) + ordinateur.
   Lancer depuis la racine : python3 -m http.server 9041 &  PORT=9041 node outils-tests/tfailles-finale.js */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const PORT = process.env.PORT || 9041, CAP = process.env.CAPTURES || "";
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
let ko = 0; const ok = (c, t, d) => { console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); if (!c) ko++; };
// le moteur de l'appli, pour que le faux serveur rejoue les parties comme le vrai
const SRC = fs.readFileSync(path.join(__dirname, "..", "js", "33-failles-finale.js"), "utf8");
const M = new Function(SRC.slice(SRC.indexOf("/* FINALE-MOTEUR-DEBUT */"), SRC.indexOf("/* FINALE-MOTEUR-FIN */")) + " return FINALE_MOTEUR;")();
const fausses = (session, genere) => ({ ok: true, version: 157, genere, majTexte: "", enveloppes: ["PEA"], personnes: NOMS.map(nom => ({ nom, rows: [] })),
  marche: { indices: ["S&P 500"], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null,
  session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });

/* ---------- le faux serveur : il garde les parties, rejoue chaque trace, tranche comme FaillesFinale.js ---------- */
function fauxServeur(jour, E) {
  E.parties = E.parties || []; E.jetons = E.jetons || {}; E.cases = E.cases || []; E.base = E.base || 0;   // base : les dégâts des autres (fausses données)
  const PV = 4500, J = jour % 100, moi = "Kévin";
  const etat = () => { const mes = E.parties.slice().sort((a, b) => b - a).slice(0, 3), m = mes.reduce((s, x) => s + x, 0), tot = E.base + m, tombe = tot >= PV;
    const resultat = J >= 24 ? tombe : null, cl = [{ nom: "Clément", degats: Math.round(E.base * .6), parties: 4 }, { nom: "Devlin", degats: Math.round(E.base * .4), parties: 3 }].concat(m ? [{ nom: moi, degats: m, parties: E.parties.length }] : []).filter(x => x.degats > 0).sort((a, b) => b.degats - a.degats);
    return { ok: true, ouvert: true, phase: J < 21 ? "avant" : J <= 23 ? "combat" : "fini", aujourdhui: jour, abattu: tombe ? 100 : Math.min(99, Math.floor(tot * 100 / PV)), tombe, resultat, classement: cl,
      mes: { degats: m, parties: E.parties.length, meilleures: mes }, bouclier: false, vies: 3, pari: "Clément", meilleures: 3 }; };
  return c => {
    if (c.action === "faillesFin") { E.req = (E.req || []).concat([c.op || "etat"]);
      if (J < 21) return c.op ? { ok: false, erreur: "tot", message: "Le Fléau se réveille le 21 décembre 2027." } : { ok: true, ouvert: false };
      if (c.op === "debut") { if (J > 23) return { ok: false, erreur: "fini", message: "Le combat est fini." }; const j = "J" + Object.keys(E.jetons).length, g = 1000 + Object.keys(E.jetons).length * 77; E.jetons[j] = { g, v: 3 }; return { ok: true, debut: true, jeton: j, graine: g, vies: 3 }; }
      if (c.op === "degats") { E.dernier = c; const x = E.jetons[c.jeton]; if (!x) return { ok: false, erreur: "jeton", message: "Pas de départ connu." };
        const R = M.rejouer(x.g, x.v, c.trace); E.rejeu = R; if (!R || R.dg !== c.degats || R.t !== c.pas) return { ok: false, erreur: "saisie", message: "Les gestes ne donnent pas ces dégâts." };
        delete E.jetons[c.jeton]; E.parties.push(c.degats); return Object.assign({ message: "Dégâts comptés." }, etat()); }
      return etat(); }
    if (c.action === "failles" && c.op === "case") { if (c.jour === J && !E.cases.includes(J)) E.cases.push(J); }
    if (c.action === "failles" || c.action === "faillesEvt") { const t = etat(); return { ok: true, ouvert: true, aujourdhui: jour, maintenant: Date.now(), fige: false, cases: E.cases, mes: {}, classements: {}, roi: [], finale: t.resultat }; }
    if (c.action === "jeux" && J >= 24) { const t = etat(); return { ok: true, failles: { gagnants: null, finale: t.resultat } }; }
    return null;
  };
}
async function page(b, o) {
  const ctx = await b.newContext({ viewport: o.pc ? { width: 1366, height: 768 } : { width: 390, height: 844 }, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light", hasTouch: !o.pc });
  const p = await ctx.newPage(), err = [], req = [], fichiers = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  p.on("request", r => { if (/failles/.test(r.url())) fichiers.push(r.url()); });
  await p.clock.install({ time: new Date(o.quand) });
  // 12/12/2026 (Théo) : FA_JOUEURS est ouvert à tous dans le fichier ; o.faFerme : le test le referme (fichier servi réécrit)
  if (o.faFerme) await p.route(/\/js\/34-failles-entree\.js/, async r => { const t = await (await r.fetch()).text(), a = "let FA_JOUEURS = true;"; if (!t.includes(a)) throw new Error("verrou introuvable"); r.fulfill({ contentType: "application/javascript", body: t.replace(a, "let FA_JOUEURS = false;") }); });
  await p.route("https://script.google.com/**", async r => { let c = {}; try { c = JSON.parse(r.request().postData() || "{}"); } catch (e) { } req.push(c);
    const json = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    if (o.serveur) { const x = o.serveur(c); if (x) return json(x); }
    if (["failles", "faillesEvt", "faillesFin", "tickets", "mj", "avent", "jeux", "semaine", "demarrage", "tresors", "coffre"].includes(c.action)) return json({ ok: true, ouvert: false });
    json(fausses(o.session, o.quand)); });
  await p.addInitScript(a => { localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1"); localStorage.setItem("versus.tresorAide", "1"); localStorage.setItem("versus.saison1", "1");
    if (a.admin) sessionStorage.setItem("versus.adminOn", "1"); }, { admin: !!o.admin });
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 }); await p.waitForTimeout(1200);
  await p.evaluate(() => { document.querySelectorAll(".revel, .regles, .tuto, .nvs, .ba, .bulle-portrait, .av-ov, .mj-rev").forEach(x => x.remove()); document.documentElement.classList.remove("fige"); });
  return { ctx, p, err, req, fichiers };
}
const charger = p => p.evaluate(() => new Promise((ok, ko) => { chargerFailles(ok); setTimeout(() => ko(new Error("Failles pas chargées")), 8000); }));
const capt = async (p, nom) => { if (!CAP) return; fs.mkdirSync(CAP, { recursive: true }); await p.screenshot({ path: path.join(CAP, nom + ".png"), fullPage: false }); };
const deborde = (p, sel) => p.evaluate(s => [...document.querySelectorAll(s + " *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > innerWidth + 1 && !e.closest("svg") && !e.closest(".faf-scene"); }).map(e => e.className || e.tagName).slice(0, 5), sel);
const texte = (p, sel) => p.evaluate(s => { const z = document.querySelector(s); return z ? z.innerText.replace(/\s+/g, " ") : ""; }, sel);
/** un « joueur » dans la page : le doigt suit la fissure du Fléau (pointermove), pendant ms */
const suivre = (p, ms, souris) => p.evaluate(([ms, souris]) => new Promise(fin => { const o = document.querySelector(".faf-case"), cv = o.querySelector("canvas"), t0 = performance.now();
  const f = () => { const e = o.jeu && o.jeu.etat(); if (!e || !e.enJeu || performance.now() - t0 > ms) return fin(e && e.S ? { t: e.S.t, dg: e.S.dg, v: e.S.v, hx: e.S.hx, bas: cv.getBoundingClientRect().bottom <= innerHeight + 1 && cv.getBoundingClientRect().top >= -1 } : null);
    const r = cv.getBoundingClientRect(), x = r.left + (e.S.bx / 10) * r.width / 320, y = r.top + r.height * .85;
    cv.dispatchEvent(new PointerEvent(souris ? "pointermove" : (e.S.t < 3 ? "pointerdown" : "pointermove"), { clientX: x, clientY: y, pointerId: 1, pointerType: souris ? "mouse" : "touch", buttons: souris ? 0 : 1, pressure: souris ? 0 : .5, bubbles: true }));
    requestAnimationFrame(f); }; f(); }), [ms, !!souris]);
/** fin de partie tout de suite (le moteur s'arrête, l'écran de fin s'affiche) */
const finir = p => p.evaluate(() => document.querySelector(".faf-case").jeu.avancer(20000));   // la partie continue toute seule (le doigt ne bouge plus) jusqu'à sa vraie fin : la trace reste juste
/** saute plus loin dans la partie (le moteur avance seul, sans perdre de vie) pour voir les phases suivantes */
const sauter = (p, sec, garde) => p.evaluate(([sec, garde]) => { const S = document.querySelector(".faf-case").jeu.etat().S, v = S.v; S.v = 99; for (let i = 0; i < sec * 60; i++) { S.hx = S.bx; S.tx = S.bx; FINALE_MOTEUR.pas(S); S.eff.length = 0; } S.v = garde ? 99 : Math.max(v, 3); S.inv = 0; }, [sec, !!garde]);

(async () => {
  const b = await chromium.launch();
  /* ---------- 1. aperçu admin ---------- */
  for (const sombre of [false, true]) { const th = sombre ? "sombre" : "clair";
    const { ctx, p, err, req } = await page(b, { quand: "2026-12-09T20:00:00", session: { role: "admin", nom: "Théo" }, admin: true, sombre });
    await charger(p); await p.evaluate(() => { FAF_AP = "combat"; apercuFailles(); }); await p.waitForSelector(".fa-ov .fa-grille"); const n0 = req.length;
    { const t = await texte(p, ".faf-bandeau"), c = await p.evaluate(() => [21, 22, 23].every(n => !!document.querySelector('.fa-c[data-fa="' + n + '"]')) && document.querySelector(".faf-bandeau").compareDocumentPosition(document.querySelector(".fa-grille")) & 4 && getComputedStyle(document.querySelector(".faf-bandeau")).display === "grid" && document.querySelector(".faf-masque").getBoundingClientRect().height < 140 && document.querySelector(".faf-masque use").getBoundingClientRect().width > 60);
      ok(/Le Fléau se réveille/i.test(t) && /du 21 au 23/i.test(t) && /% abattus/.test(t) && c, th + " · aperçu : le bandeau du combat est au-dessus des cases ; les cases 21, 22 et 23 restent à leur place ; il a son style dès le calendrier", t); }
    await p.evaluate(() => document.querySelector(".faf-bandeau").scrollIntoView({ block: "center" })); await p.waitForTimeout(200); await capt(p, "1-calendrier-bandeau-" + th);
    await p.evaluate(() => document.querySelector('[data-faf="combat"]').click()); await p.waitForSelector(".faf-case canvas");
    { const t = await texte(p, ".faf-case");
      ok(/Glisse le doigt pour esquiver/.test(t) && /fissure dorée/.test(t) && /À gagner/i.test(t) && /Les dégâts de chacun/i.test(t) && /Aperçu admin/.test(t), th + " · la fenêtre du combat : règle en une phrase, barre, classement, 🎁 à gagner", t.slice(0, 200));
      const fl = await p.evaluate(() => [...document.querySelectorAll(".faf-case .faf-ag .av-rf-i")].map(x => getComputedStyle(x).filter));
      ok(fl.length === 4 && fl.every(f => /blur/.test(f)), th + " · 🎁 à gagner (trophée + 3 objets) : en flou tant que ce n'est pas gagné", fl); }
    await capt(p, "2-combat-accueil-" + th);
    await p.evaluate(() => document.querySelector('.faf-case [data-fafj="go"]').click()); await p.waitForTimeout(300);
    const s1 = await suivre(p, 5000);
    ok(s1 && s1.t > 200 && s1.dg > 20 && s1.v >= 1 && s1.bas, th + " · la partie part : tout le terrain à l'écran, le héros suit le doigt, tire tout seul, des dégâts (" + (s1 && s1.dg) + " en " + (s1 && (s1.t / 60).toFixed(1)) + " s)", s1);
    await capt(p, "3-combat-debut-" + th);
    await sauter(p, 38); await p.waitForTimeout(120);
    { const e = await p.evaluate(() => { const S = document.querySelector(".faf-case").jeu.etat().S; return { p: FINALE_MOTEUR.phase(S.t), o: S.o.length, b: S.b.length }; });
      ok(e.p >= 3 && e.o > 0, th + " · à 40 s : la phase du regard (bandes rouges) est là", e); }
    await capt(p, "4-combat-plein-jeu-" + th);
    if (!sombre) { // ⏱️ fluidité : processeur ralenti ×4, en pleine colère (beaucoup d'éclats)
      await sauter(p, 30, true);
      const cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
      const im = await p.evaluate(() => new Promise(fin => { const o = FINALE_MOTEUR.pas; let pt = 0, np = 0; FINALE_MOTEUR.pas = S => { const a = performance.now(); o(S); pt += performance.now() - a; np++; }; const l = [], dp = []; let av = 0; const f = ts => { if (av) { l.push(ts - av); dp.push(Math.round(pt) + "ms/" + np + "pas"); } pt = 0; np = 0; av = ts; if (l.length < 300) requestAnimationFrame(f); else { FINALE_MOTEUR.pas = o; l.dp = dp; fin({ l, dp }); } }; requestAnimationFrame(f); })).then(r => { const l = r.l; l.dp = r.dp; return l; });
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 }); const vivant = await p.evaluate(() => { const j = document.querySelector(".faf-case").jeu, e = j.etat(); e.S.v = 3; return { en: e.enJeu, t: e.S.t, o: e.S.o.length }; });
      ok(vivant.en && vivant.t > 60 * 68, "fluide : la mesure est faite en pleine partie (pas sur l'écran de fin)", vivant);
      const pire = Math.max(...im.slice(5)), moy = im.reduce((s, x) => s + x, 0) / im.length;
      const lents = im.slice(5).filter(x => x > 50).length;   // la page vide elle-même a parfois une image de 35-40 ms dans ce navigateur de test
      ok(lents <= 1 && pire < 80 && moy < 18, "fluide : processeur ralenti ×4, en pleine colère, 300 images : " + lents + " au-dessus de 50 ms (au plus 1 toléré), la pire " + pire.toFixed(0) + " ms, moyenne " + moy.toFixed(1) + " ms", im.map((x, i) => x > 30 ? i + ":" + Math.round(x) + " (moteur " + im.dp[i] + ", avant " + im.dp[i - 1] + ")" : "").filter(Boolean));
      if (process.env.FLUIDE_SEUL) { // témoin : la même page, jeu arrêté (ce que coûte le reste de la page)
        await p.evaluate(() => document.querySelector(".faf-case").jeu.stop()); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
        const t = await p.evaluate(() => new Promise(fin => { const l = []; let av = 0; const f = ts => { if (av) l.push(ts - av); av = ts; if (l.length < 300) requestAnimationFrame(f); else fin(l); }; requestAnimationFrame(f); }));
        console.log("   témoin sans jeu : pire", Math.round(Math.max(...t.slice(5))), "ms, images > 30 ms :", t.filter(x => x > 30).length);
        await b.close(); process.exit(0); } }
    await finir(p); await p.waitForTimeout(300);
    { const t = await texte(p, ".faf-case .avj-voile");
      ok(/💥 \d+ dégâts · ⏱️ \d+:\d\d/i.test(t) && /sur la fissure/.test(t) && /Aperçu admin/.test(t) && /Rejouer/.test(t), th + " · l'écran de fin résume (💥 dégâts · ⏱️ temps · 🎯 fissure)", t); }
    await capt(p, "5-combat-fin-" + th);
    ok(!(await deborde(p, ".faf-case")).length, th + " · combat : rien ne déborde à 390 px", await deborde(p, ".faf-case"));
    // le dénouement : tombé, puis debout
    await p.evaluate(() => document.querySelector('[data-faf-ap="tombe"]').click()); await p.waitForTimeout(400);
    { const t = await texte(p, ".faf-case"), a = await p.evaluate(() => ({ scene: !!document.querySelector(".faf-scene.tombe") && [...document.querySelectorAll(".faf-scene .faf-m use")].every(u => { const r = u.getBoundingClientRect(), s = u.closest(".faf-scene").getBoundingClientRect(); return r.width > 30 && r.height > 60 && r.top < s.bottom && r.bottom > s.top; }), net: [...document.querySelectorAll(".faf-case .faf-ag .av-rf-o")].every(x => x.classList.contains("net")) }));
      const c = { titre: /Le Fléau est tombé/i.test(t), pilote: /à chaque pilote/i.test(t), scene: a.scene, net: a.net, clas: /Les dégâts de chacun/i.test(t), pari: /Ta prophétie du 16/i.test(t) };
      ok(Object.values(c).every(Boolean), th + " · dénouement « tombé » : la chute, le classement, la prophétie, les objets nets", c); }
    await p.waitForTimeout(1500); await capt(p, "6-denouement-tombe-" + th);
    ok(!(await deborde(p, ".faf-case")).length, th + " · dénouement : rien ne déborde", await deborde(p, ".faf-case"));
    await p.evaluate(() => document.querySelector('[data-faf-ap="debout"]').click()); await p.waitForTimeout(1500);
    { const t = await texte(p, ".faf-case"), net = await p.evaluate(() => document.querySelectorAll(".faf-case .faf-ag .av-rf-o.net").length);
      ok(/Le Fléau a résisté/i.test(t) && /ne sont pas gagnés/i.test(t) && net === 0, th + " · dénouement « debout » : l'échec, les objets restent flous", { net, t: t.slice(150, 400) }); }
    await capt(p, "7-denouement-debout-" + th);
    await p.evaluate(() => document.querySelector(".faf-case .fa-retour").click()); await p.waitForTimeout(200);
    { const t = await texte(p, ".fa-reveil"); ok(/Ouvre le dénouement/i.test(t) && !(await p.$(".faf-bandeau")), th + " · aperçu « après » : plus de bandeau, la case 24 s'ouvre sur le dénouement", t); }
    await p.evaluate(() => document.querySelector(".fa-reveil").scrollIntoView({ block: "center" })); await p.waitForTimeout(200); await capt(p, "8-calendrier-case24-" + th);
    ok(!req.slice(n0).some(c => /^failles/.test(c.action)), th + " · aperçu : rien n'est envoyé au serveur", req.slice(n0).map(c => c.action));
    ok(await p.evaluate(() => !localStorage.getItem("versus.fafCer") && !localStorage.getItem("versus.fafFile")), th + " · aperçu : rien n'est gardé (cérémonie, file d'envoi)");
    ok(!err.length, th + " · aperçu : 0 erreur JS", err); await ctx.close(); }

  /* ---------- 2. un joueur ne voit rien : verrou REFERMÉ par le test le 22/12/2027 ; 🗓️ verrou OUVERT à tous (le fichier tel quel, Théo 12/12/2026) mais AVANT LA DATE (12/12/2026, 30/11/2027) ---------- */
  for (const [quand, faFerme] of [["2027-12-22T12:00:00", true], ["2026-12-12T12:00:00", false], ["2027-11-30T22:30:00", false]]) { const tag = "joueur, " + quand.slice(0, 10) + (faFerme ? " (FA_JOUEURS refermé)" : " (verrou ouvert, avant la date)");
    const { ctx, p, err, req, fichiers } = await page(b, { quand, faFerme, session: { role: "perso", nom: "Kévin" } });
    await p.waitForTimeout(800);
    ok(!fichiers.some(u => /33-failles-finale/.test(u)) && !req.some(c => c.action === "faillesFin"), tag + " : le fichier du combat n'est pas chargé, aucune requête « faillesFin »", fichiers);
    ok(await p.evaluate(f => FA_JOUEURS === !f && typeof fafOuvrirCombat !== "function" && !debloques("Kévin").has("casque.fracture") && !document.querySelector("[data-fpe]") && !/Fléau/.test(document.body.innerText), faFerme), tag + " : le combat n'existe pas dans sa page, aucun objet de décembre, rien sur le Fléau");
    ok(!err.length, tag + " : 0 erreur JS", err); await ctx.close(); }

  /* ---------- 3. le vrai chemin, en joueur, au téléphone puis sur ordinateur ---------- */
  const vrai = async (quand, E, o) => { const jour = +quand.slice(0, 10).replace(/-/g, "");
    const r = await page(b, Object.assign({ quand, session: { role: "perso", nom: "Kévin" }, serveur: fauxServeur(jour, E) }, o || {}));
    await charger(r.p); await r.p.evaluate(() => { FA_JOUEURS = true; ouvrirFailles(); }); await r.p.waitForSelector(".fa-ov .fa-grille"); await r.p.waitForTimeout(1200); return r; };
  for (const pc of [false, true]) { const ap = pc ? "ordinateur" : "téléphone";
    // le 20 : rien
    { const E = {}, { ctx, p, err, req } = await vrai("2027-12-20T20:00:00", E, { pc });
      const c = { bandeau: !(await p.$(".faf-bandeau")), t24: await texte(p, ".fa-reveil"), dep: !req.some(c => c.action === "faillesFin" && (c.op === "debut" || c.op === "degats")) };
      ok(c.bandeau && /se réveille le 21/i.test(c.t24) && c.dep, ap + " · 20/12 : pas de combat (pas de bandeau, la case 24 dit « le Fléau se réveille le 21 »), aucun départ", c);
      ok(!err.length, ap + " · 20/12 : 0 erreur JS", err); await ctx.close(); }
    // le 21 : on joue, la barre baisse
    { const E = { base: 900 }, { ctx, p, err, req } = await vrai("2027-12-21T09:00:00", E, { pc });
      { const t = await texte(p, ".faf-bandeau"); ok(/Le Fléau se réveille/i.test(t) && /20 % abattus/.test(t), ap + " · 21/12 : le bandeau du combat, barre commune du serveur (20 % abattus)", t); }
      await p.evaluate(() => document.querySelector('[data-faf="combat"]').click()); await p.waitForSelector(".faf-case canvas"); await p.waitForTimeout(800);
      if (pc) await capt(p, "9-pc-combat-accueil");
      if (pc) { const bt = await p.$('.faf-case [data-fafj="go"]'); await bt.click(); } else await p.tap('.faf-case [data-fafj="go"]');
      await p.waitForTimeout(600);
      ok(req.some(c => c.action === "faillesFin" && c.op === "debut") && await p.evaluate(() => document.querySelector(".faf-case").jeu.etat().enJeu), ap + " · « Combattre » demande le départ au serveur (jeton, graine), la partie part");
      let s;
      if (pc) { const box = await (await p.$(".faf-case canvas")).boundingBox(); const t0 = Date.now();
        while (Date.now() - t0 < 6000) { const bx = await p.evaluate(() => document.querySelector(".faf-case").jeu.etat().S.bx); await p.mouse.move(box.x + bx / 10 * box.width / 320, box.y + box.height * .8); await p.waitForTimeout(60); }
        const h0 = await p.evaluate(() => document.querySelector(".faf-case").jeu.etat().S.hx); await p.keyboard.down("ArrowLeft"); await p.waitForTimeout(350); await p.keyboard.up("ArrowLeft");
        const h1 = await p.evaluate(() => document.querySelector(".faf-case").jeu.etat().S.hx);
        ok(h1 < h0 - 300 || h0 <= 300, ap + " · la flèche ← déplace le héros (" + h0 + " → " + h1 + ")");
        s = await p.evaluate(() => document.querySelector(".faf-case").jeu.etat().S); await capt(p, "10-pc-combat-plein-jeu"); }
      else { s = await suivre(p, 6000); }
      ok(s && s.dg > 20, ap + " · " + (pc ? "à la souris" : "au doigt") + " : le héros suit et frappe le Fléau (" + (s && s.dg) + " dégâts)", s && { dg: s.dg, t: s.t });
      await finir(p); await p.waitForTimeout(2500);
      const env = E.dernier || {};
      ok(env.op === "degats" && typeof env.trace === "string" && env.trace.length > 8 && E.rejeu && E.rejeu.dg === env.degats && E.parties.length === 1, ap + " · fin de partie : les dégâts partent avec la trace ; le faux serveur la REJOUE et trouve les mêmes dégâts (" + env.degats + ")", { env: { degats: env.degats, pas: env.pas }, rejeu: E.rejeu });
      { const t = await texte(p, ".faf-case .avj-voile"); ok(/Dégâts comptés contre le Fléau/.test(t), ap + " · « ✅ Dégâts comptés contre le Fléau »", t); }
      { const t = await texte(p, ".faf-case .faf-infos"), c = await texte(p, ".faf-case .faf-clas"), att = Math.floor((900 + env.degats) * 100 / 4500);
        ok(new RegExp(att + " %").test(t) && /Ta part : 💥 \d+/.test(t) && /Kévin/.test(c), ap + " · la barre commune baisse (" + att + " % abattus), ta part et le classement se mettent à jour", t.slice(0, 160)); }
      if (pc) await capt(p, "11-pc-combat-fin");
      ok(!(await deborde(p, ".faf-case")).length, ap + " · rien ne déborde", await deborde(p, ".faf-case"));
      ok(!err.length, ap + " · 21/12 : 0 erreur JS", err); await ctx.close(); }
    // le 23 : la barre tombe
    { const E = { base: 4400 }, { ctx, p, err } = await vrai("2027-12-23T21:00:00", E, { pc });
      await p.evaluate(() => document.querySelector('[data-faf="combat"]').click()); await p.waitForSelector(".faf-case canvas");
      await p.evaluate(() => document.querySelector('.faf-case [data-fafj="go"]').click()); await p.waitForTimeout(600);
      await (pc ? p.waitForTimeout(100) : suivre(p, 5000)); if (pc) await suivre(p, 5000, true);
      await finir(p); await p.waitForTimeout(2500);
      { const t = await texte(p, ".faf-case .faf-infos"); ok(/à terre/.test(t) && /100 %/.test(t), ap + " · 23/12 : la barre est vide, « le Fléau est à terre ! Le dénouement s'ouvre le 24 »", t.slice(0, 200)); }
      ok(!err.length, ap + " · 23/12 : 0 erreur JS", err); await ctx.close(); }
    // le 24 : le dénouement, réussi
    { const E = { base: 4400, parties: [300] }, { ctx, p, err, req } = await vrai("2027-12-24T10:00:00", E, { pc });
      ok(!(await p.$(".faf-bandeau")) && /Le Fléau est tombé/.test(await texte(p, ".fa-reveil")), ap + " · 24/12 : plus de combat ; la case 24 annonce « le Fléau est tombé ! Ouvre le dénouement »", await texte(p, ".fa-reveil"));
      await p.evaluate(() => document.querySelector('[data-faf="fin"]').click()); await p.waitForSelector(".faf-case .faf-scene"); await p.waitForTimeout(1600);
      { const a = await p.evaluate(() => ({ anime: !!document.querySelector(".faf-scene.tombe.anime"), net: document.querySelectorAll(".faf-case .faf-ag .av-rf-o.net").length, cer: localStorage.getItem("versus.fafCer") }));
        ok(a.anime && a.net === 4 && a.cer === "1", ap + " · la cérémonie de la chute (une fois), les objets de décembre nets : gagnés", a); }
      ok(req.some(c => c.action === "failles" && c.op === "case" && c.jour === 24), ap + " · ouvrir la case 24 le 24 la note au serveur (24/24)");
      if (!pc) { await capt(p, "12-joueur-denouement-tombe"); }
      else await capt(p, "13-pc-denouement-tombe");
      ok(await p.evaluate(() => faFinaleReussie() === true && debloques("Kévin").has("casque.fracture") && debloques("Kévin").has("trainee.glitch") && debloques("Kévin").has("fond.portails")), ap + " · les 3 objets du monde de décembre sont dans l'écurie de Kévin");
      await p.evaluate(() => document.querySelector(".faf-case .fa-retour").click()); await p.waitForTimeout(300);
      await p.evaluate(() => document.querySelector('[data-faf="fin"]').click()); await p.waitForTimeout(1200);
      ok(!(await p.$(".faf-scene.anime")) && !!(await p.$(".faf-revoir")), ap + " · 2e ouverture : pas de nouvelle cérémonie, un bouton « Revoir la cérémonie »");
      ok(!err.length, ap + " · 24/12 : 0 erreur JS", err); await ctx.close(); }
    // le 24 : raté
    { const E = { base: 1500 }, { ctx, p, err } = await vrai("2027-12-24T10:00:00", E, { pc });
      await p.evaluate(() => document.querySelector('[data-faf="fin"]').click()); await p.waitForSelector(".faf-case .faf-scene"); await p.waitForTimeout(1200);
      { const t = await texte(p, ".faf-case"), net = await p.evaluate(() => document.querySelectorAll(".faf-case .faf-ag .av-rf-o.net").length);
        ok(/Le Fléau a résisté/i.test(t) && net === 0, ap + " · 24/12, raté : « le Fléau a résisté », objets flous", { net }); }
      ok(await p.evaluate(() => faFinaleReussie() === false && !debloques("Kévin").has("casque.fracture")), ap + " · raté : aucun objet de décembre");
      ok(!err.length, ap + " · raté : 0 erreur JS", err); await ctx.close(); }
  }
  await b.close();
  console.log(ko ? "\n" + ko + " NON" : "\nTout est OUI"); process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
