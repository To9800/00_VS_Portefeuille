/* Test · 💎 les nouvelles Légendes (v22.41, Théo 08/12/2026). Fausses données uniquement ; https://script.google.com/** intercepté.
   🏁 Bourse (calculées dans l'appli ET au serveur par versus/PodiumCommun.js, figées par le serveur) :
     🔥 Remontada : Clément dernier fin juin puis champion → oui ; avant-dernier fin juin puis champion → non ;
     🥇 Le Doublé : champion Bourse + champion des jeux (D.jeuxChampions, serveur) → oui ; champion des jeux ≠ champion Bourse → non ;
     🔮 Le Devin : 3 pronostics parfaits d'affilée → oui ; 2 parfaits puis un raté (pole fausse d'un dixième) → non ; un mois sans S&P 500 = neutre ;
     un seul gagnant pour toujours (le premier) ; rien avant la fin de la saison (Remontada, Doublé).
   🎮 Jeux (calculées et figées par le serveur, versus/Legendes.js, testé par outils/tester-legendes.js) : l'appli montre ce que dit le serveur,
     rien avant l'heure (« Encore ouverte » ou la série, récompense floue), le gagnant ensuite (récompense nette, objets débloqués pour lui seul).
   Les 7 nouvelles cartes : admin seulement tant que LEG_NOUV_JOUEURS = false. Plus de 🗳️ Coup de la saison. 0 erreur JS, rien ne déborde à 360 et 390 px.
   Lancer depuis la racine du dépôt, serveur local ouvert : python3 -m http.server 8771 &  puis  node outils-tests/tlegendes.js
   (PORT=… ; APP_SCRIPTS=… dossier du dépôt serveur ; CAPTURES=dossier des captures) */
const { chromium } = require("playwright"), fs = require("fs"), vm = require("vm"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, AS = process.env.APP_SCRIPTS || "/home/user/app_scripts", CAPT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "legendes");
fs.mkdirSync(CAPT, { recursive: true });
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const MOIS = [202611, 202612].concat(Array.from({ length: 12 }, (_, i) => 202701 + i));
const RS = [0.05, 0.03, 0.02, 0.01, -0.01];   // rendement selon la place du mois (aucun ex aequo)
const rot = (l, i) => l.slice(i % l.length).concat(l.slice(0, i % l.length));
/** ordre du mois (du 1er au dernier) */
const ORDRES = {
  // A : Clément 4e chaque mois de janvier à juin (le dernier du mois tourne) : DERNIER du championnat fin juin ; puis 1er de juillet à décembre
  A: k => { const m = k % 100, y = Math.floor(k / 100); if (y < 2027) return NOMS; const o = ["Théo", "Kévin", "Devlin", "Nicolas"], r = rot(o, m); return m <= 6 ? r.slice(0, 3).concat(["Clément", r[3]]) : ["Clément"].concat(r); },
  // B : Clément AVANT-DERNIER (Devlin dernier) de janvier à juin, puis 1er
  B: k => { const m = k % 100, y = Math.floor(k / 100); if (y < 2027) return NOMS; const o = ["Théo", "Kévin", "Nicolas"]; return m <= 6 ? rot(o, m).concat(["Clément", "Devlin"]) : ["Clément"].concat(rot(o.concat(["Devlin"]), m)); }
};
const SP = k => [0.023, 0.004, -0.012, 0.031, 0.017, 0.006][k % 6];   // S&P 500 du mois
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
function donnees(o) {
  const ks = MOIS.filter(k => k <= o.fin), ordre = ORDRES[o.ordre || "A"];
  const personnes = NOMS.map((nom, i) => { let v = 1000 + 10 * i; return { nom, rows: ks.map(k => { const r = RS[ordre(k).indexOf(nom)]; v = Math.round(v * (1 + r) + 50); return ligne(k, v, r); }) }; });
  return { ok: true, version: 155, genere: o.quand, majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"], personnes,
    marche: { indices: ["S&P 500"], mois: ks.filter(k => !(o.sansSP || []).includes(k)).map(k => [k, SP(k)]), resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
    marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: o.pronos || {}, votes: {}, rivaux: {}, etapes: {},
    liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session: o.session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {},
    jeuxChampions: o.jeuxChampions || {} };
}
/** un pronostic parfait (ou raté de 0,1 sur la pole) pour le mois k, selon l'ordre A */
const parfait = (k, rate) => ({ v: ORDRES.A(k)[0], i: SP(k) > 0.01 ? "h" : "b", p: Math.round(SP(k) * 1000) / 10 + (rate ? 0.1 : 0) });
function pronos(plan) { const o = { 2027: {} }; Object.keys(plan).forEach(n => { o[2027][n] = {}; plan[n].forEach(([k, rate]) => { o[2027][n][k] = parfait(k, rate); }); }); return o; }
const LEG = ["double", "comeback", "devin"];
const proj = v => Object.fromEntries(LEG.map(id => [id, v[id] ? { noms: v[id].noms.slice().sort(), k: v[id].k } : null]));
function serveur(d, quand) {
  const RD = Date, t0 = new RD(quand).getTime();
  class FD extends RD { constructor(...a) { super(...(a.length ? a : [t0])); } static now() { return t0; } }
  const ctx = { console, Math, JSON, Object, Array, Set, Map, String, Number, Boolean, RegExp, Error, isFinite, isNaN, parseInt, parseFloat, Date: FD, Intl };
  vm.createContext(ctx);
  ["versus/PodiumCale.js", "versus/PodiumCommun.js"].forEach(f => vm.runInContext(fs.readFileSync(path.join(AS, f), "utf8"), ctx, { filename: f }));
  ctx.__D = d; return proj(vm.runInContext("D = __D; MEMO_SAISON = { d: null, m: {} }; MEMO_EXCL = { d: null, cle: '', v: null }; premiersExclusifs()", ctx));
}
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: o.w || 390, height: 844 }, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand));
  const d = donnees(o);
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    const rep = c.action === "tickets" || c.action === "mj" || c.action === "semaine" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : c.action === "jeux" ? { ok: false } : d;
    r.fulfill({ contentType: "application/json", body: JSON.stringify(rep) }); });
  await p.addInitScript(a => { for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]", "revele:209912", "piegeMois.202706:1", "piegeMois.202712:1", "piegeMois.202801:1", "legVues:[\"jx.chelem\",\"jx.detective\",\"jx.explorateur\",\"jx.perfection\",\"jx.reforgee\",\"ex.double\",\"ex.comeback\",\"ex.devin\"]"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    ["2026", "2027"].forEach(y => { localStorage.setItem("versus.apercuVu26", "1"); localStorage.setItem("versus.gpVu." + y, y + "12"); localStorage.setItem("versus.baVu." + y, y + "12"); });
    if (a) sessionStorage.setItem("versus.adminOn", "1"); }, !!o.adminOn);
  await require("./avant-ouverture.js")(p);
  await p.goto("http://localhost:" + PORT + "/index.html");
  await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1200);
  await p.evaluate(() => document.querySelectorAll(".revel, .regles, .tuto, .bulle-portrait, .ba, .nvs, .av-ov").forEach(x => x.remove()));
  await p.addStyleTag({ content: "nav[aria-label=\"Navigation\"], .nv-bulle { display: none !important; }" });   // captures : la barre du bas (fixe) ne recouvre pas les cartes
  return { ctx, p, err, d };
}
/** les Légendes des jeux que le serveur enverrait (action « jeux ») */
const avecJeux = (p, L) => p.evaluate(L => { JXS.r = { ok: true, classement: [], mois: [], legendes: L }; JXS.t = Date.now(); }, L);
const ouvrirBourse = p => p.evaluate(async () => { document.querySelectorAll(".revel, .ba").forEach(x => x.remove()); jxChoisir("bourse"); ETAT.podium = "defis"; VIT_ONGLET = "legendes"; garder(); montrerVue("trophees"); rendreTrophees(); await new Promise(r => setTimeout(r, 600)); document.querySelectorAll(".revel, .ba, .nvs, .pg-aff").forEach(x => x.remove()); });
const ouvrirJeux = p => p.evaluate(async () => { document.querySelectorAll(".revel, .ba").forEach(x => x.remove()); jxChoisir("jeux"); jxChoisirOnglet("objets"); JX_OBJ.sous = "legendes"; allerA("trophees"); rendreTrophees(); await new Promise(r => setTimeout(r, 700)); document.querySelectorAll(".revel, .ba, .nvs, .pg-aff").forEach(x => x.remove()); });
const cartes = (p, sel) => p.evaluate(sel => { const z = document.querySelector(sel); if (!z) return null; const o = {};
  z.querySelectorAll(".lg[data-lg]").forEach(c => { o[c.dataset.lg] = { prise: c.classList.contains("prise"), noms: [...c.querySelectorAll(".lg-nom")].map(x => x.textContent).join(","), q: (c.querySelector(".lg-q") || {}).textContent || "",
    flou: !!c.querySelector(".lg-gn.lg-flou"), gain: !!c.querySelector(".lg-gn"), x: (c.querySelector(".lg-x") || {}).textContent || "" }; });
  return { o, txt: z.innerText }; }, sel);
const deborde = (p, sel) => p.evaluate(sel => { const z = document.querySelector(sel); if (!z) return ["(absent)"]; return [...z.querySelectorAll("*")].filter(x => { const r = x.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1) && !x.closest(".lg-gn"); }).map(x => x.className && x.className.baseVal !== undefined ? x.className.baseVal : x.className).slice(0, 5).concat(document.documentElement.scrollWidth > innerWidth + 1 ? ["page " + document.documentElement.scrollWidth] : []); }, sel);
const appli = p => p.evaluate(() => { MEMO_SAISON = { d: null, m: {} }; MEMO_EXCL = { d: null, cle: "", v: null }; const v = premiersExclusifs(), c = championnat(2027);
  return { v: Object.fromEntries(["double", "comeback", "devin"].map(id => [id, v[id] ? { noms: v[id].noms.slice().sort(), k: v[id].k } : null])), champion: c.complete ? c.classement[0] : null,
    juin: (c.mois.find(m => m.k === 202706) || {}).places || null }; });

(async () => {
  const b = await chromium.launch(), ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 300))); }, errs = [];
  const srvOk = fs.existsSync(path.join(AS, "versus/PodiumCommun.js"));
  if (!srvOk) ok(false, "serveur : versus/PodiumCommun.js introuvable dans " + AS);
  const FIN = "2028-01-15T10:00:00", JOUEUR = { role: "perso", nom: "Théo" }, ADMIN = { role: "admin" };
  const cas = async (titre, o, verifier) => { const { ctx, p, err, d } = await page(b, Object.assign({ session: JOUEUR, fin: 202712, quand: FIN }, o)); const a = await appli(p);
    if (process.env.DBG) console.log(titre, JSON.stringify(a));
    verifier(a.v, a);
    if (srvOk) { const s = serveur(d, o.quand || FIN); ok(JSON.stringify(s) === JSON.stringify(a.v), titre + " · serveur (PodiumCommun.js) = appli", { serveur: s, appli: a.v }); }
    errs.push(...err); await ctx.close(); };

  /* 1 · 🔥 Remontada et 🥇 Doublé */
  await cas("A", { ordre: "A", jeuxChampions: { 2027: ["Clément"] } }, (v, a) => {
    const jn = a.juin || {}, dernier = Object.keys(jn).filter(n => jn[n] === Math.max(...Object.values(jn)));
    ok(a.champion === "Clément" && dernier.join() === "Clément", "🔥 cas : Clément dernier du championnat fin juin (" + JSON.stringify(jn) + "), champion en fin de saison", a);
    ok(v.comeback && v.comeback.noms.join() === "Clément" && v.comeback.k === 202712, "🔥 Remontada → Clément (décembre 2027)", v.comeback);
    ok(v.double && v.double.noms.join() === "Clément", "🥇 champion Bourse + champion des jeux (serveur) → Le Doublé pour Clément", v.double); });
  await cas("B", { ordre: "B", jeuxChampions: { 2027: ["Théo"] } }, (v, a) => {
    const jn = a.juin || {};
    ok(a.champion === "Clément" && jn["Clément"] === 4 && jn["Devlin"] === 5, "🔥 cas limite : Clément AVANT-DERNIER fin juin (4e), puis champion", a);
    ok(!v.comeback, "🔥 avant-dernier fin juin : pas de Remontada", v.comeback);
    ok(!v.double, "🥇 le champion des jeux (Théo) n'est pas le champion Bourse : pas de Doublé", v.double); });
  await cas("A avant l'heure", { ordre: "A", fin: 202711, quand: "2027-12-15T10:00:00", jeuxChampions: { 2027: ["Clément"] } }, v => {
    ok(!v.comeback && !v.double, "🔥 🥇 rien avant la fin de la saison (mi-décembre 2027)", v); });

  /* 2 · 🔮 Le Devin */
  const P1 = pronos({ "Kévin": [[202701], [202702], [202703, true], [202704]], "Théo": [[202703], [202704], [202705]], "Clément": [[202704], [202705], [202706]] });
  await cas("Devin", { ordre: "A", pronos: P1 }, v => {
    ok(v.devin && v.devin.noms.join() === "Théo" && v.devin.k === 202705, "🔮 Théo : 3 parfaits d'affilée (mars, avril, mai) → Le Devin en mai 2027", v.devin);
    ok(v.devin && !v.devin.noms.includes("Kévin"), "🔮 cas limite : Kévin 2 parfaits puis un raté (pole à 0,1 près) puis 1 parfait : non");
    ok(v.devin && !v.devin.noms.includes("Clément"), "🔮 un seul gagnant pour toujours : Clément réussit en juin, trop tard"); });
  const P2 = pronos({ "Nicolas": [[202701], [202702], [202704]], "Kévin": [[202701], [202702]] });
  await cas("Devin neutre", { ordre: "A", pronos: P2, sansSP: [202703] }, v => {
    ok(v.devin && v.devin.noms.join() === "Nicolas" && v.devin.k === 202704, "🔮 mars sans S&P 500 (pole impossible) = mois neutre : Nicolas janvier, février, avril → Le Devin", v.devin); });
  const P3 = pronos({ "Nicolas": [[202701], [202702], [202704]] });
  await cas("Devin trou", { ordre: "A", pronos: P3 }, v => {
    ok(!v.devin, "🔮 un mois sans pronostic (mars) casse la série : pas de Devin", v.devin); });

  /* 3 · l'affichage : 🏁 Bourse › 🏆 Trophées › 💎 Légendes et 🎮 Jeux › 🎖️ Butin › 💎 Légendes */
  const VIDE = { chelem: null, chelemCompte: { "Kévin": 2, "Théo": 1 }, detective: null, explorateur: null, perfection: null };
  const GAGNE = { chelem: { noms: ["Kévin"], mois: 202705, n: 3 }, chelemCompte: { "Kévin": 3 }, detective: { noms: ["Clément", "Devlin"], bonnes: 41 }, explorateur: { noms: ["Théo"], s: 3725, classes: 2 }, perfection: { noms: ["Nicolas"], total: 1043.5, mois: 11 } };
  const NOUV_B = ["double", "comeback", "devin"], NOUV_J = ["chelem", "detective", "explorateur", "perfection", "reforgee"];
  for (const sombre of [false, true]) {
    const tag = sombre ? " (sombre)" : " (clair)", sfx = sombre ? "sombre" : "clair";
    // a. en cours de saison (juin 2027), admin : les cartes sont là, personne ne les a, récompense floue
    { const { ctx, p, err } = await page(b, { session: ADMIN, adminOn: true, sombre, ordre: "A", fin: 202705, quand: "2027-06-15T10:00:00" });
      await avecJeux(p, VIDE);
      await ouvrirBourse(p);
      const cb = await cartes(p, "#vit-legendes");
      ok(cb && NOUV_B.every(id => cb.o[id] && !cb.o[id].prise && cb.o[id].flou && !cb.o[id].q && /Encore ouverte|Ta série : \d\/3|Encore possible/.test(cb.o[id].x)) && cb.o.million && cb.o.champion, "Bourse (admin, juin 2027) : 👑 🌿 + 🥇 🔥 🔮, personne, récompense floue" + tag, cb && cb.o);
      ok(cb && !/Coup de la saison|🗳️/.test(cb.txt), "plus de 🗳️ Coup de la saison" + tag);
      ok(cb && /dernier du championnat 🏁 Bourse fin juin/.test(cb.txt) && /3 pronostics parfaits d'affilée/.test(cb.txt) && /ET le classement 🎮 des jeux/.test(cb.txt), "conditions écrites en clair (Doublé, Remontada, Devin)" + tag);
      if (!sombre) for (const w of [360, 390]) { await p.setViewportSize({ width: w, height: 844 }); await ouvrirBourse(p); const dd = await deborde(p, "#vit-legendes"); ok(!dd.length, "Bourse : rien ne déborde à " + w + " px", dd); }
      await p.setViewportSize({ width: 390, height: 844 }); await ouvrirBourse(p);
      await p.locator("#vit-legendes").screenshot({ path: path.join(CAPT, "legendes-bourse-" + sfx + ".png") });
      await ouvrirJeux(p);
      const cj = await cartes(p, "#vit-legendes-jeux");
      ok(cj && NOUV_J.every(id => cj.o[id] && !cj.o[id].prise && cj.o[id].flou) && cj.o.roi, "Jeux (admin, juin 2027) : 🎅 + 🎩 🕵️ 🗺️ ⭐ 🏆, personne, récompense floue" + tag, cj && cj.o);
      ok(cj && /En course : Kévin 2\/3 · Théo 1\/3/.test(cj.o.chelem.x), "🎩 la course au Grand Chelem : « Kévin 2/3 · Théo 1/3 »" + tag, cj && cj.o.chelem);
      ok(cj && /3 fois dans l'année 2027/.test(cj.txt) && /12 enquêtes de 2027/.test(cj.txt) && /12 fouilles de 2027/.test(cj.txt) && /le meilleur score vaut 100/.test(cj.txt) && /octobre aussi/.test(cj.txt), "conditions écrites en clair (Chelem, Détective, Explorateur, Perfection)" + tag);
      if (!sombre) for (const w of [360, 390]) { await p.setViewportSize({ width: w, height: 844 }); await ouvrirJeux(p); const dd = await deborde(p, "#vit-legendes-jeux"); ok(!dd.length, "Jeux : rien ne déborde à " + w + " px", dd); }
      await p.setViewportSize({ width: 390, height: 844 }); await ouvrirJeux(p);
      await p.locator("#vit-legendes-jeux").screenshot({ path: path.join(CAPT, "legendes-jeux-" + sfx + ".png") });
      // vue joueur de l'admin : pas encore les nouvelles cartes
      const vj = await p.evaluate(async () => { stock.set("versus.vueJoueur", "1"); rendreTrophees(); await new Promise(r => setTimeout(r, 300)); const n = document.querySelectorAll(".lg-chelem, .lg-perfection").length; stock.set("versus.vueJoueur", ""); return n; });
      ok(vj >= 2, "« vue joueur » de l'admin : les nouvelles cartes se voient (LEG_NOUV_JOUEURS = true, Théo 08/12/2026)" + tag);
      errs.push(...err); await ctx.close(); }
    // b. joueur : il ne voit pas encore les 7 nouvelles cartes (Théo valide d'abord)
    if (!sombre) { const { ctx, p, err } = await page(b, { session: { role: "perso", nom: "Kévin" }, ordre: "A", fin: 202705, quand: "2027-06-15T10:00:00" });
      await avecJeux(p, VIDE); await ouvrirBourse(p);
      const cb = await cartes(p, "#vit-legendes"); await ouvrirJeux(p); const cj = await cartes(p, "#vit-legendes-jeux");
      ok(cb && cb.o.champion && NOUV_B.every(id => cb.o[id]) && NOUV_J.every(id => (cj && cj.o[id]) || cb.o[id]), "joueur : il voit toutes les Légendes (ouvertes à tous, Théo 08/12/2026)", { b: cb && Object.keys(cb.o), j: cj && Object.keys(cj.o) });
      errs.push(...err); await ctx.close(); }
    // c. fin de saison (janvier 2028), admin, vu par Clément : Légendes gagnées
    { const { ctx, p, err } = await page(b, { session: ADMIN, adminOn: true, sombre, ordre: "A", fin: 202712, quand: FIN, jeuxChampions: { 2027: ["Clément"] }, pronos: P1 });
      await avecJeux(p, GAGNE); await ouvrirBourse(p);
      const cb = await cartes(p, "#vit-legendes");
      ok(cb && cb.o.comeback.prise && cb.o.comeback.noms === "Clément" && !cb.o.comeback.flou && cb.o.double.noms === "Clément" && cb.o.devin.noms === "Théo" && /mai 2027/i.test(cb.o.devin.q), "Bourse gagnées : 🔥 Clément, 🥇 Clément, 🔮 Théo (mai 2027), récompense nette" + tag, cb && cb.o);
      await p.locator("#vit-legendes").screenshot({ path: path.join(CAPT, "legendes-bourse-gagnees-" + sfx + ".png") });
      await ouvrirJeux(p);
      const cj = await cartes(p, "#vit-legendes-jeux");
      ok(cj && cj.o.chelem.noms === "Kévin" && /3e chelem en mai 2027/i.test(cj.o.chelem.q) && !cj.o.chelem.flou && !cj.o.chelem.x, "🎩 gagné : Kévin, « 3e chelem en mai 2027 », récompense nette" + tag, cj && cj.o.chelem);
      ok(cj && cj.o.detective.noms === "Clément,Devlin" && /41 bonnes réponses en 2027/.test(cj.o.detective.q), "🕵️ ex aequo : Clément et Devlin, « 41 bonnes réponses » (jamais une question ni une réponse)" + tag, cj && cj.o.detective);
      ok(cj && cj.o.explorateur.noms === "Théo" && /pour les 12 fouilles/.test(cj.o.explorateur.q) && cj.o.perfection.noms === "Nicolas" && /1043,5 points sur 1100/.test(cj.o.perfection.q), "🗺️ Théo (temps des 12 fouilles), ⭐ Nicolas (1043,5 points sur 1100)" + tag, cj && [cj.o.explorateur, cj.o.perfection]);
      await p.locator("#vit-legendes-jeux").screenshot({ path: path.join(CAPT, "legendes-jeux-gagnees-" + sfx + ".png") });
      if (!sombre) { const dd = await deborde(p, "#vit-legendes-jeux"); ok(!dd.length, "Jeux gagnées : rien ne déborde à 390 px", dd);
        await p.locator('#vit-legendes-jeux .lg[data-lg="chelem"]').screenshot({ path: path.join(CAPT, "legende-gagnee-chelem.png") }); }
      // objets : seulement chez le gagnant
      const obj = await p.evaluate(() => { const a = (n, k) => debloques(n).has(k);
        return { cl: a("Clément", "trainee.brasier") && a("Clément", "plaque.comeback") && a("Clément", "trainee.doublor"), th: a("Théo", "trainee.oracle") && a("Théo", "trainee.sentier"), kv: a("Kévin", "trainee.filantes") && a("Kévin", "plaque.chelem"),
          pas: !a("Kévin", "trainee.brasier") && !a("Théo", "trainee.filantes") && !a("Kévin", "trainee.oracle") && !a("Clément", "trainee.parfaite"), ex: a("Devlin", "plaque.detective27") && a("Clément", "trainee.empreintes") }; });
      ok(obj.cl && obj.th && obj.kv && obj.ex && obj.pas, "objets exclusifs (plaque + traînée) débloqués pour le gagnant seul", obj);
      errs.push(...err); await ctx.close(); }
  }
  ok(!errs.length, "0 erreur JS" + (errs.length ? " : " + errs.slice(0, 3).join(" | ") : ""));
  await b.close();
  console.log("Captures : " + CAPT);
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI");
  process.exit(ko.length ? 1 : 0);
})();
