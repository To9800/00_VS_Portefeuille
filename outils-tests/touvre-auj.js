/* Test (15/12/2026, Théo : « oui vas-y », A_FAIRE n° 19) · 🆕 la bannière « Ça s'ouvre aujourd'hui » (js/38-ouvre-auj.js)
   1. un joueur, jour par jour (7, 8, 9, 15, 16, 17, 21, 22 de plusieurs mois de 2027, décembre 2026, décembre 2027) : la bonne bannière, ou rien ;
   2. une seule fois : ✕ ou toucher → plus jamais ce mois-ci pour cette date (rechargement) ; le toucher mène à 🎮 Jeux › Jouer ;
      la suivante (février : le 14) arrive quand même ; la clé voyage avec la mémoire 🧠 (type « vu ») ;
   3. la pastille rouge de 🎮 Jeux reste tant qu'un jeu ouvert ce mois-ci n'a pas été ouvert une fois ;
   4. le serveur dit « fouille pas encore ouverte » : la fouille n'est pas annoncée ;
   5. la file du 1er : la bannière attend qu'elle soit finie (et qu'aucune fenêtre ne soit ouverte) ;
   6. admin : vue joueur à une date (rien n'est noté pour de vrai) ; « Tout afficher » : 🆕 « ▶ Voir » (exemple, rien n'est noté) ; un joueur qui force ces réglages ne voit rien d'avance ;
   7. 390 px, clair et sombre : rien ne déborde, captures ; 0 erreur JS.
   Fausses données uniquement (serveurs Google interceptés). Lancer depuis la racine : python3 -m http.server 8953 &  puis  PORT=8953 node outils-tests/touvre-auj.js */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const { genereDe } = require("./heure-serveur.js");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "ouvre-auj");
fs.mkdirSync(DOSSIER, { recursive: true });
const ko = [], ok = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 600))); if (!c) ko.push(m); };

const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 140, genere: "2026-12-05T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202611, 1000, 0.01), ligne(202612, 1010, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202611, 0.01], [202612, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const ADMIN = { role: "admin" }, CLEMENT = { role: "perso", nom: "Clément" };
const MONTANT = /\d[\d  .,]*\s?€|€\s?\d/;

/** o : { quand, session, admin, ls (localStorage au 1er chargement), prochain (true = le serveur dit « fouille pas encore »), f1 (une fenêtre de la file du 1er) } */
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: o.dsf || 1, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light", reducedMotion: o.reduit ? "reduce" : "no-preference" });
  const p = await ctx.newPage(), err = [], req = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  const t = new Date(o.quand + "T10:00:00"), j = +o.quand.replace(/-/g, ""), mois = Math.floor(j / 100);
  await p.clock.setFixedTime(t);
  await p.route("https://script.google.com/**", r => { let c = {}; try { c = JSON.parse(r.request().postData() || "{}"); } catch (e) { } req.push(c.action + (c.op ? "/" + c.op : ""));
    const rep = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    if (c.action === "semaine") return rep({ ok: true, ouvert: j >= 20270101, maintenant: t.getTime(), semaines: [] });
    if (c.action === "tresors") { const ferme = o.prochain !== undefined ? o.prochain : mois >= 202701 && j % 100 < (mois === 202712 ? 5 : 8);
      return rep({ ok: true, tresors: [], trouves: [], total: 0, maintenant: t.getTime(), prochain: ferme && mois <= 202712 ? { circuit: "x", saison: Math.floor(mois / 100), mois: mois % 100, ouvre: mois * 100 + 8 } : null }); }
    if (c.action === "enquete") return rep({ ok: true, maintenant: t.getTime(), aujourdhui: j, enquetes: j % 100 >= 16 && mois >= 202701 ? [{ id: mois, ouvre: mois * 100 + 8, ferme: mois * 100 + 28, n: 5, choix: 5, ouverte: true, finie: false, titre: "EXEMPLE", carte: "EXEMPLE", circuit: "abudhabi", classement: [] }] : [] });
    if (c.action === "orientation") return rep({ ok: true, aujourdhui: j, courses: j % 100 >= (mois % 100 === 2 ? 14 : 16) ? [{ mois, ouverte: true, classement: [] }] : [] });
    if (c.action === "photo") return rep({ ok: false, message: "EXEMPLE : pas de concours dans ce test" });
    if (c.action === "mj") return rep({ ok: true, ouvert: false });
    rep(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "avent" || c.action === "aventCase" ? { ok: true, ouvert: false, repart: 1 } : c.action === "jeux" ? { ok: false } : c.action === "memoire" ? { ok: true, memoire: {} } : Object.assign(donnees(o.session), { genere: genereDe(t) })); });
  await p.addInitScript(f => { if (sessionStorage.getItem("t.init")) return; sessionStorage.setItem("t.init", "1");
    for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "chauffeFete:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]", "portraitOu:1", "podMode:bourse", "jxOnglet:classement", "revele:1", "deJanvier:1", "accVu:1"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    for (let m = 202612; m <= 202812; m++) { for (const c of ["piegeMois", "mjRev", "mjFin", "annonce", "annonceVue", "nouveaute"]) localStorage.setItem("versus." + c + "." + m, "1"); if (!f.f1) localStorage.setItem("versus.bilanJeux." + m, "1"); }
    localStorage.setItem("versus.gpVu.2027", "202712"); localStorage.setItem("versus.baVu.2027", "999999"); localStorage.setItem("versus.baVu.2026", "999999"); localStorage.setItem("versus.baVu.2028", "999999");
    localStorage.setItem("versus.titresVu", "2027-202712");
    if (f.admin) sessionStorage.setItem("versus.adminOn", "1"); Object.keys(f.ls || {}).forEach(k => localStorage.setItem(k, f.ls[k])); }, { admin: !!o.admin, ls: o.ls, f1: !!o.f1 });
  if (o.f1) await p.addInitScript(() => { const tt = setInterval(() => { if (typeof f1Inscrire !== "function" || typeof D === "undefined" || !D) return; clearInterval(tt);
    f1Inscrire("test-f1", 30, () => { const w = document.createElement("div"); w.className = "revel test-f1"; w.textContent = "FENÊTRE DE LA FILE (test)"; document.body.appendChild(w); return w; }); }, 20); });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 });
  return { ctx, p, err, req };
}
/** retire ce qui pourrait couvrir l'écran (tutos), sans toucher à la bannière */
const nettoyer = p => p.evaluate(() => document.querySelectorAll(".tuto, .bulle-portrait, .nvs, .nv-bulle").forEach(x => x.remove()));
/** attend la bannière (jusqu'à ms) ; renvoie son état */
async function banniere(p, ms) {
  const t0 = Date.now(); let e = null;
  while (Date.now() - t0 < (ms || 9000)) { await nettoyer(p); e = await lire(p); if (e.bd) break; await p.waitForTimeout(400); }
  return e;
}
const lire = p => p.evaluate(() => {
  const bd = document.querySelector(".ouvre-bd"), r = bd ? bd.getBoundingClientRect() : null;
  const deb = bd ? [bd, ...bd.querySelectorAll("*")].filter(e => { const q = e.getBoundingClientRect(); return q.width && (q.right > innerWidth + 1 || q.left < -1); }).map(e => e.className || e.tagName) : [];
  const ell = bd ? [...bd.querySelectorAll("b, small")].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.className || e.tagName) : [];
  let a = null; try { a = { oa: oaAFaire(), jx: jxAFaire() }; } catch (x) { }
  return { bd: bd ? bd.innerText.replace(/\s+/g, " ").trim() : "", y: r ? Math.round(r.top) : null, h: r ? Math.round(r.height) : 0, deb, ell, a,
    vu: Object.keys(localStorage).filter(k => /^versus\.(ouvreVu|ouvertsVus)\./.test(k)).reduce((o, k) => (o[k] = localStorage.getItem(k), o), {}),
    fen: [...document.querySelectorAll(".revel, .av-case, .tuto, .regles")].filter(x => x.getClientRects().length).map(x => x.className) }; });

(async () => {
  const b = await chromium.launch();

  /* 1 · un joueur, jour par jour : la bonne bannière (ou rien) */
  const JOURS = [
    ["2026-12-08", null], ["2026-12-16", null], ["2026-12-22", null],
    ["2027-01-01", null], ["2027-01-07", null],
    ["2027-01-08", /^🆕 Ça s'ouvre aujourd'hui 📸 le concours photo et 🗝️ la fouille de janvier/],
    ["2027-01-09", /^🆕 Ouvert depuis le 8 📸 le concours photo et 🗝️ la fouille de janvier/],
    ["2027-01-10", /^🆕 Ouvert depuis le 8 📸 le concours photo et 🗝️ la fouille de janvier/],
    ["2027-01-12", /^🆕 Ça s'ouvre aujourd'hui 🔎 l'enquête de janvier/], ["2027-02-12", /^🆕 Ça s'ouvre aujourd'hui 🔎 l'enquête de février/], ["2027-12-12", /^🆕 Ça s'ouvre aujourd'hui 🔎 l'enquête de décembre/],
    ["2027-01-16", /^🆕 Ça s'ouvre aujourd'hui 🎲 le petit jeu et 🧭 la course d'orientation de janvier/],
    ["2027-01-17", /^🆕 Ouvert depuis le 16 🎲 le petit jeu et 🧭 la course d'orientation de janvier/],
    ["2027-01-18", /^🆕 Ouvert depuis le 16 🎲 le petit jeu et 🧭 la course d'orientation de janvier/],
    ["2027-01-22", null],
    ["2027-01-15", null],   // v24.03 (check-up 17/12/2026) : « Ouvert depuis le … » 3 jours au plus
    ["2027-02-07", null],
    ["2027-02-18", null],
    ["2027-02-14", /^🆕 Ça s'ouvre aujourd'hui 🎲 le petit jeu et 🧭 la course d'orientation de février/],
    ["2027-03-18", /^🆕 Ouvert depuis le 16 🎲 le petit jeu et 🧭 la course d'orientation de mars/],
    ["2027-04-08", /^🆕 Ça s'ouvre aujourd'hui 📸 le concours photo et 🗝️ la fouille d'avril/],
    ["2027-04-16", /^🆕 Ça s'ouvre aujourd'hui 🎲 le petit jeu et 🧭 la course d'orientation d'avril/],
    ["2027-11-08", /^🆕 Ça s'ouvre aujourd'hui 📸 le concours photo et 🗝️ la fouille de novembre/],
    ["2027-12-04", null],
    ["2027-12-05", /^🆕 Ça s'ouvre aujourd'hui 🗝️ la fouille de décembre/],
    ["2027-12-07", /^🆕 Ouvert depuis le 5 🗝️ la fouille de décembre/],   // pas de concours photo ni de petit jeu en décembre 2027
    ["2027-12-16", /^🆕 Ça s'ouvre aujourd'hui 🧭 la course d'orientation de décembre/],
    ["2028-01-16", null]];
  for (const [quand, att] of JOURS) {
    const { ctx, p, err } = await page(b, { quand, session: CLEMENT }); const e = await banniere(p, att ? 9000 : 6500), tag = " · joueur le " + quand;
    ok(att ? att.test(e.bd) : !e.bd, (att ? "bannière « " + att.source.replace(/^\^|\\/g, "") + " »" : "aucune bannière") + tag, e);
    if (att) { ok(!e.deb.length && !e.ell.length && e.y !== null && e.y < 140, "390 px : bannière en haut, rien ne déborde ni n'est coupé" + tag, e);
      ok(!MONTANT.test(e.bd), "jamais un montant" + tag, e.bd); }
    if (/^2026|^2028|2027-01-0[17]|2027-12-04/.test(quand)) ok(e.a && !e.a.oa, "pas de pastille 🆕 avant la date" + tag, e.a);
    if (/2027-01-08|2027-01-16|2027-02-14/.test(quand)) ok(e.a && e.a.oa && e.a.jx, "pastille rouge de 🎮 Jeux allumée (nouveau jeu jamais ouvert)" + tag, e.a);
    ok(!err.length, "0 erreur JS" + tag, err); await ctx.close(); }

  /* 2 · une seule fois (✕), puis toucher = 🎮 Jeux › Jouer ; la suivante arrive quand même */
  { const { ctx, p, err } = await page(b, { quand: "2027-01-16", session: CLEMENT });
    let e = await banniere(p); ok(/Ça s'ouvre aujourd'hui/.test(e.bd), "16/01 : la bannière est là", e);
    await p.evaluate(() => document.querySelector(".ouvre-bd .ob-x").click()); await p.waitForTimeout(200);
    e = await lire(p); ok(!e.bd && e.vu["versus.ouvreVu.202701"] === "16", "✕ : la bannière part, « vu » noté pour le 16 janvier", e.vu);
    const mt = await p.evaluate(() => ({ a: memType("versus.ouvreVu.202701"), b: memType("versus.ouvertsVus.202701") })); ok(mt.a === "v" && mt.b === "v", "les deux clés voyagent avec la mémoire 🧠 (type « vu une fois = vu partout »)", mt);
    await p.reload(); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes); e = await banniere(p, 6000);
    ok(!e.bd, "rechargée le même jour : plus de bannière", e);
    ok(!err.length, "0 erreur JS (✕)", err); await ctx.close(); }
  { const { ctx, p, err } = await page(b, { quand: "2027-01-17", session: CLEMENT, ls: { "versus.ouvreVu.202701": "16" } }); const e = await banniere(p, 6000);
    ok(!e.bd, "17/01, celle du 16 déjà vue : rien", e); ok(!err.length, "0 erreur JS (17/01 vue)", err); await ctx.close(); }
  { const { ctx, p, err } = await page(b, { quand: "2027-02-14", session: CLEMENT, ls: { "versus.ouvreVu.202702": "8" } }); let e = await banniere(p);
    ok(/Ça s'ouvre aujourd'hui 🎲 le petit jeu et 🧭 la course d'orientation de février/.test(e.bd), "14/02, celle du 8 déjà vue : la course d'orientation est annoncée", e);
    await p.evaluate(() => document.querySelector(".ouvre-bd .ob-go").click()); await p.waitForTimeout(900);
    const r = await p.evaluate(() => ({ vue: vueActive(), mode: jxMode(), ong: jxOnglet(), ori: !!document.querySelector("#v-trophees .ori27-c"), bd: !!document.querySelector(".ouvre-bd"), vu: localStorage.getItem("versus.ouvreVu.202702") }));
    ok(r.vue === "trophees" && r.mode === "jeux" && r.ong === "jouer" && r.ori && !r.bd && r.vu === "14", "un toucher : 🎮 Jeux › Jouer (carte 🧭 à l'écran), la bannière part, « vu » noté pour le 22", r);
    await p.reload(); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes); e = await banniere(p, 6000);
    ok(!e.bd, "14/02 rechargée après le toucher : plus de bannière", e); ok(!err.length, "0 erreur JS (toucher)", err); await ctx.close(); }

  /* 3 · la pastille rouge tant qu'un nouveau jeu n'a pas été ouvert une fois (16/01 : photo, fouille, enquête) */
  { const { ctx, p, err } = await page(b, { quand: "2027-01-16", session: CLEMENT, ls: { "versus.ouvreVu.202701": "16" } });
    await p.waitForTimeout(3500); await nettoyer(p);
    await p.evaluate(() => { window.jxSemaineAFaire = () => false; window.mjAFaire = () => false; window.aventCaseAttend = () => false; jxChoisir("jeux"); jxChoisirOnglet("jouer"); allerA("trophees"); rendreTrophees(); });
    await p.waitForTimeout(800);
    const etat = () => p.evaluate(() => { jxMajPastille(); const q = document.querySelector("#v-trophees .jx-switch .jx-pas"); return { oa: oaAFaire(), pas: !!q && !q.hidden, l: JSON.parse(localStorage.getItem("versus.ouvertsVus.202701") || "[]") }; });
    let s = await etat(); ok(s.oa && s.pas, "16/01 : pastille rouge sur 🎮 Jeux (photo, fouille, enquête jamais ouvertes)", s);
    const toucher = async sel => { await p.evaluate(s => { jxChoisir("jeux"); jxChoisirOnglet("jouer"); if (vueActive() !== "trophees") allerA("trophees"); rendreTrophees(); }); await p.waitForTimeout(500);
      const ok1 = await p.evaluate(s => { const x = document.querySelector("#v-trophees " + s); if (x) x.click(); return !!x; }, sel); await p.waitForTimeout(700);
      await p.evaluate(() => document.querySelectorAll(".av-case, .ph-ov, .enq-ov").forEach(x => { if (x.jeu) x.jeu.stop(); x.remove(); })); return ok1; };
    ok(await toucher("[data-ph-mois]"), "le bouton du concours photo est là"); s = await etat();
    ok(s.oa && s.pas && s.l.includes("photo"), "photo ouverte : la pastille reste (fouille et enquête jamais ouvertes)", s);
    ok(await toucher("[data-jxenq]"), "le bouton de l'enquête est là"); s = await etat();
    ok(s.oa && s.pas && s.l.includes("enquete"), "enquête ouverte : la pastille reste (fouille)", s);
    ok(await toucher("[data-jxori]"), "le bouton de la course d'orientation est là"); await p.evaluate(() => document.querySelectorAll(".ori27-ov").forEach(x => x.remove())); s = await etat();
    ok(s.oa && s.pas && s.l.includes("ori"), "course d'orientation ouverte : la pastille reste (fouille)", s);
    ok(await toucher("[data-jxf-piste]"), "le bouton « 🗝️ Fouiller » est là"); s = await etat();
    ok(!s.oa && !s.pas && s.l.length === 4, "les 4 ouverts une fois : la pastille s'éteint", s);
    await p.reload(); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes); await p.waitForTimeout(2500);
    await p.evaluate(() => { window.jxSemaineAFaire = () => false; window.mjAFaire = () => false; window.aventCaseAttend = () => false; });
    s = await etat(); ok(!s.oa, "rechargée : la pastille reste éteinte", s);
    ok(!err.length, "0 erreur JS (pastille)", err); await ctx.close(); }

  /* 4 · le serveur dit « fouille pas encore ouverte » le 8 : seulement le concours photo */
  { const { ctx, p, err } = await page(b, { quand: "2027-01-08", session: CLEMENT, prochain: true }); const e = await banniere(p);
    ok(/Ça s'ouvre aujourd'hui 📸 le concours photo de janvier ›/.test(e.bd) && !/fouille/.test(e.bd), "le serveur dit « pas encore » : la fouille n'est pas annoncée", e);
    ok(!err.length, "0 erreur JS (serveur en retard)", err); await ctx.close(); }

  /* 5 · la file du 1er d'abord (une fenêtre de la file ouverte : la bannière attend, puis arrive) */
  { const { ctx, p, err } = await page(b, { quand: "2027-01-16", session: CLEMENT, f1: true });
    await p.waitForFunction(() => !!document.querySelector(".test-f1"), null, { timeout: 15000 }); await p.waitForTimeout(5000);
    let e = await lire(p); const f = await p.evaluate(() => f1Occupe() || !!document.querySelector(".test-f1"));
    ok(f && !e.bd, "la file du 1er a une fenêtre ouverte : pas de bannière pendant ce temps", e);
    await p.evaluate(() => document.querySelectorAll(".test-f1").forEach(x => x.remove()));
    e = await banniere(p, 12000); ok(/Ça s'ouvre aujourd'hui/.test(e.bd), "la fenêtre de la file fermée : la bannière arrive", e);
    ok(!err.length, "0 erreur JS (file du 1er)", err); await ctx.close(); }

  /* 6 · admin : vue joueur à une date (rien de noté pour de vrai) */
  { const { ctx, p, err, req } = await page(b, { quand: "2026-12-15", session: ADMIN, admin: true, ls: { "versus.vueJoueur": "Théo", "versus.dateSim": "2027-02-14" } });
    let e = await banniere(p); ok(/Ça s'ouvre aujourd'hui 🎲 le petit jeu et 🧭 la course d'orientation de février/.test(e.bd), "admin en vue joueur au 14/02/2027 : la bannière se voit en avance", e);
    await p.evaluate(() => document.querySelector(".ouvre-bd .ob-x").click()); await p.waitForTimeout(200); e = await lire(p);
    ok(!e.bd && !Object.keys(e.vu).length, "vue joueur : fermée, rien n'est noté pour de vrai (mémoire de session)", e.vu);
    ok(!req.some(x => /^(memoire|orientation|enquete|photo)\//.test(x) && !/etat/.test(x)), "vue joueur : aucune écriture vers le serveur", req);
    ok(!err.length, "0 erreur JS (vue joueur)", err); await ctx.close(); }
  for (const sombre of [false, true]) {   // « Tout afficher » : l'exemple
    const { ctx, p, err } = await page(b, { quand: "2026-12-15", session: ADMIN, admin: true, sombre, dsf: 2, ls: { "versus.apercuSaison": "1", "versus.podMode": "jeux", "versus.jxOnglet": "jouer" } });
    await p.waitForTimeout(3500); await nettoyer(p); await p.evaluate(() => document.querySelectorAll(".revel, .regles").forEach(x => x.remove()));
    let e = await lire(p); ok(!e.bd, "Tout afficher (15/12/2026) : pas de bannière toute seule" + (sombre ? " (sombre)" : ""), e);
    await p.evaluate(() => { jxChoisir("jeux"); jxChoisirOnglet("jouer"); allerA("trophees"); rendreTrophees(); }); await p.waitForTimeout(500);
    const li = await p.evaluate(() => { const x = document.querySelector('[data-jxap-ouvre="202701"]'); return x ? x.closest("li").innerText.replace(/\s+/g, " ") : ""; });
    ok(/La bannière « Ça s'ouvre aujourd'hui »/.test(li), "Tout afficher : la ligne 🆕 « La bannière » avec « ▶ Voir »", li);
    await p.evaluate(() => document.querySelector('[data-jxap-ouvre="202701"]').click()); await p.waitForTimeout(300); e = await lire(p);
    ok(/Aperçu admin/.test(e.bd) && /📸 le concours photo et 🗝️ la fouille de janvier/.test(e.bd) && !Object.keys(e.vu).length, "▶ Voir : l'exemple du 8 janvier, marqué « Aperçu admin », rien n'est noté", e);
    await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(400); await p.screenshot({ path: path.join(DOSSIER, "admin-apercu" + (sombre ? "-sombre" : "-clair") + ".png") });
    await p.evaluate(() => document.querySelector('[data-jxap-ouvre="202701"]').click()); await p.waitForTimeout(300); e = await lire(p);
    ok(/🔎 l'enquête de janvier/.test(e.bd), "▶ Voir encore : l'exemple du 12", e.bd);
    await p.evaluate(() => document.querySelector('[data-jxap-ouvre="202701"]').click()); await p.waitForTimeout(300); e = await lire(p);
    ok(/🎲 le petit jeu et 🧭 la course d'orientation de janvier/.test(e.bd), "▶ Voir encore : l'exemple du 16", e.bd);
    ok(!err.length, "0 erreur JS (Tout afficher)" + (sombre ? " (sombre)" : ""), err); await ctx.close(); }
  { const { ctx, p, err } = await page(b, { quand: "2026-12-15", session: CLEMENT, admin: true, ls: { "versus.apercuSaison": "1", "versus.vueJoueur": "Clément", "versus.dateSim": "2027-01-16" } });
    const e = await banniere(p, 6500); ok(!e.bd, "un joueur qui force les réglages de l'admin (date simulée au 16/01/2027) : aucune bannière", e);
    ok(!err.length, "0 erreur JS (joueur qui force)", err); await ctx.close(); }

  /* 7 · captures 390 px @2, clair et sombre (+ animations réduites) */
  for (const sombre of [false, true]) for (const [quand, nom, ls] of [["2027-01-08", "08-janv", {}], ["2027-01-16", "16-janv", {}], ["2027-01-17", "17-janv-depuis", {}], ["2027-02-14", "14-fev", { "versus.ouvreVu.202702": "8" }]]) {
    const { ctx, p, err } = await page(b, { quand, session: CLEMENT, sombre, dsf: 2, ls, reduit: nom === "16-janv" && sombre });
    const e = await banniere(p); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(500);
    const n = "joueur-" + nom + (sombre ? "-sombre" : "-clair"); await p.screenshot({ path: path.join(DOSSIER, n + ".png") });
    ok(!!e.bd && !e.deb.length && !e.ell.length && !err.length, "capture " + n + " : bannière là, rien ne déborde, 0 erreur JS", { bd: e.bd, deb: e.deb, ell: e.ell, err });
    if (nom === "16-janv") { const t = await p.evaluate(() => { const r = document.querySelector(".ouvre-bd .ob-x").getBoundingClientRect(), g = document.querySelector(".ouvre-bd .ob-go").getBoundingClientRect(); return { x: Math.round(r.width), gh: Math.round(g.height) }; });
      ok(t.x >= 26 && t.gh >= 30, "cibles assez grandes : ✕ " + t.x + " px, bannière " + t.gh + " px de haut", t);
      if (sombre) { const an = await p.evaluate(() => getComputedStyle(document.querySelector(".ouvre-bd")).animationName); ok(an === "none", "animations réduites : la bannière arrive sans animation", an); } }
    if (nom === "16-janv" && !sombre) {   // et la page 🎮 Jouer derrière, après le toucher
      await p.evaluate(() => document.querySelector(".ouvre-bd .ob-go").click()); await p.waitForTimeout(1200); await p.screenshot({ path: path.join(DOSSIER, "joueur-16-janv-apres-toucher-clair.png") }); }
    await ctx.close(); }

  await b.close(); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI."); process.exit(ko.length ? 1 : 0);
})();
