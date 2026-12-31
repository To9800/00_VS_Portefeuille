/* Test · 🏅 24 succès Bourse en 2027 (Théo, 11/12/2026 ; serveur V187). Fausses données uniquement ; https://script.google.com/** intercepté.
   - les 12 nouveaux (🔮 Voyant · 🎴 Joueur assidu · 🟢 Feu vert · 🛡️ Bouclier · 🃏 Coup de poker · 🎯 Tireur d'élite · 🌧️ Sous la pluie · 🪞 Miroir ·
     🛗 Ascenseur · 🧱 Sans faute · 📸 Photo-finish · 🏅 Podium permanent) : l'appli et le serveur (versus/PodiumCommun.js) trouvent les MÊMES premiers,
     pour TOUS les exclusifs, dans 4 fausses saisons (tout gagné, Ascenseur, Podium permanent, « presque ») ;
   - l'écran : 24 cases en 2027, plus de « ??? 2028 », sous-onglets par rareté (Tous · 🥉 · 🥈 · 🥇 · 💎) retenus sur l'appareil,
     lisible à 390 px en clair et en sombre, rien ne déborde, 0 erreur JS ; aperçu admin (décembre 2026) correct ; vitrine d'un pilote.
   Lancer depuis la racine du dépôt, serveur local ouvert : python3 -m http.server 8771 &  puis  node outils-tests/tsucces-2027.js
   (PORT=… ; APP_SCRIPTS=… dossier du dépôt serveur ; CAPTURES=dossier des captures, en JPEG) */
const { chromium } = require("playwright"), fs = require("fs"), vm = require("vm"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, AS = process.env.APP_SCRIPTS || "/home/user/app_scripts", CAPT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "succes-2027");
fs.mkdirSync(CAPT, { recursive: true });
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const NOUV = ["voyant", "assidu", "feuvert", "bouclier", "poker", "tireur", "souspluie", "reflet", "ascenseur", "sansfaute", "photofinish", "podiumperm"];

/* ---------- les mêmes fausses saisons que le test du serveur (outils/tester-succes-2027.js du dépôt app_scripts) ---------- */
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
function saison(tab, sp, o) {
  const R = { 202611: { "Théo": 1, "Kévin": 0.8, "Clément": 0.6, "Devlin": 0.4, "Nicolas": 0.2 }, 202612: { "Théo": 1, "Kévin": 0.8, "Clément": 0.6, "Devlin": 0.4, "Nicolas": 0.2 } }, SP = { 202611: 1, 202612: 1 };
  Object.keys(tab).forEach(m => { const k = 202700 + Number(m); R[k] = {}; NOMS.forEach((n, i) => { R[k][n] = tab[m][i]; }); SP[k] = sp[m]; });
  return Object.assign({ R, SP, quand: "2028-01-15T10:00:00" }, o || {});
}
const prono = (v, sp, decale) => ({ v, i: sp > 1 ? "h" : "b", p: Math.round(sp * 10) / 10 + (decale || 0) });
const S1 = saison({ 1: [6.0, 1.0, 0.5, -1.0, 0.2], 2: [-2.0, -1.8, -3.0, -0.2, -0.6], 3: [0.1, 1.5, 0.3, -0.1, 0.2], 4: [-0.5, 1.2, -0.3, 2.0, -0.2], 5: [-3.0, 0.4, -2.5, -1.0, -4.0], 6: [2.5, 0.6, 1.0, 1.1, 0.9],
  7: [0.5, 0.3, 3.0, 0.2, 0.85], 8: [1.0, 0.5, 0.4, 1.5, 2.0], 9: [1.0, -0.2, 0.95, -1.0, 0.2], 10: [0.5, 0.4, 3.5, 0.3, -1.2], 11: [1.5, 0.2, -0.4, 0.1, -2.0], 12: [2.0, 0.6, 0.3, -0.5, -1.0] },
  { 1: 2.0, 2: -1.5, 3: 0.5, 4: 1.0, 5: -2.0, 6: 1.5, 7: 0.8, 8: 1.2, 9: -0.5, 10: 2.2, 11: 0.3, 12: 1.0 }, {
    pronos: { 2027: { "Nicolas": { 202703: prono("Kévin", 0.5) }, "Théo": { 202703: prono("Kévin", 0.5, 0.1) } } },
    cartes: { 2027: { "Kévin": { 202704: { c: "turbo" } }, "Théo": { 202701: { c: "turbo" } }, "Clément": Object.fromEntries([1, 2, 3, 4, 5, 6].map(m => [202700 + m, { c: "pluie" }])) } } });
const S2 = saison({ 1: [5, 4, 3, 2, 1], 2: [-5, 3, 2, 1, 8] }, { 1: 10, 2: -10 }, { fin: 202702, quand: "2027-03-15T10:00:00",
  pronos: { 2027: { "Nicolas": { 202702: prono("Nicolas", -10) } } }, cartes: { 2027: { "Nicolas": { 202702: { c: "turbo" } } } } });
const T3 = {}; for (let m = 1; m <= 12; m++) T3[m] = m === 1 ? [5, 3, 2, 1, -1] : [3, 2, 1, 5, -1];
const S3 = saison(T3, { 1: 2.3, 2: 0.4, 3: -1.2, 4: 3.1, 5: 1.7, 6: 0.6, 7: 2.3, 8: 0.4, 9: -1.2, 10: 3.1, 11: 1.7, 12: 0.6 });
const S4 = saison({ 1: [0.2, -1.0, -1.5, -2.0, -2.5], 2: [-0.5, -1.0, -1.5, -2.0, -2.5], 3: [0.5, 0.3, -1.5, -2.0, -2.5], 4: [-0.5, -1.0, -1.5, -2.0, -2.5], 5: [-0.5, -1.0, -1.5, -2.0, -2.5],
  6: [-0.11, -1.0, -1.5, -2.0, -2.5], 7: [-0.5, -1.0, -1.5, -2.0, -2.5], 8: [-0.5, -0.62, -1.5, -2.0, -2.5], 9: [-0.5, -0.5, -1.5, -2.0, -2.5], 10: [-0.5, -1.0, -1.5, -2.0, -2.5], 11: [-0.5, -1.0, -1.5, -2.0, -2.5] },
  { 1: 0.0, 2: 1.0, 3: 1.0, 4: 1.0, 5: 1.0, 6: 0.0, 7: 1.0, 8: 1.0, 9: 1.0, 10: 1.0, 11: 1.0 }, { fin: 202711, quand: "2027-12-15T10:00:00",
    pronos: { 2027: { "Nicolas": { 202703: prono("Théo", 1.0, 0.1) } } },
    cartes: { 2027: { "Théo": { 202701: { c: "turbo" } }, "Devlin": { 202710: { c: "pari", cible: "Nicolas" } }, "Nicolas": Object.fromEntries([1, 2, 3, 4, 5, 7].map(m => [202700 + m, { c: "pari", cible: "Théo" }])) } } });

function donnees(sc, session) {
  const ks = Object.keys(sc.R).map(Number).sort((a, b) => a - b).filter(k => k <= (sc.fin || 999912));
  const personnes = NOMS.map((nom, i) => { let v = 1000 + 10 * i; return { nom, rows: ks.map(k => { const r = sc.R[k][nom] / 100; v = Math.round(v * (1 + r) + 50); return ligne(k, v, r); }) }; });
  return { ok: true, version: 187, genere: sc.quand, majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"], personnes,
    marche: { indices: ["S&P 500"], mois: ks.map(k => [k, sc.SP[k] / 100]), resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
    marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: sc.cartes || {}, duels: {}, pronos: sc.pronos || {}, votes: {}, rivaux: {}, etapes: {},
    liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {}, jeuxChampions: {} };
}
const proj = v => Object.fromEntries(Object.keys(v).sort().map(id => [id, v[id] ? { noms: v[id].noms.slice().sort(), k: v[id].k } : null]));
function serveur(d, quand) {
  const RD = Date, t0 = new RD(quand).getTime();
  class FD extends RD { constructor(...a) { super(...(a.length ? a : [t0])); } static now() { return t0; } }
  const ctx = { console, Math, JSON, Object, Array, Set, Map, String, Number, Boolean, RegExp, Error, isFinite, isNaN, parseInt, parseFloat, Date: FD, Intl };
  vm.createContext(ctx);
  ["versus/PodiumCale.js", "versus/PodiumCommun.js"].forEach(f => vm.runInContext(fs.readFileSync(path.join(AS, f), "utf8"), ctx, { filename: f }));
  ctx.__D = d; return proj(vm.runInContext("D = __D; MEMO_SAISON = { d: null, m: {} }; MEMO_EXCL = { d: null, cle: '', v: null }; premiersExclusifs()", ctx));
}
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: o.w || 390, height: 844 }, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light", reducedMotion: "reduce" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand || o.sc.quand));
  const d = donnees(o.sc, o.session);
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    const rep = c.action === "tickets" || c.action === "mj" || c.action === "semaine" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : c.action === "jeux" ? { ok: false } : d;
    r.fulfill({ contentType: "application/json", body: JSON.stringify(rep) }); });
  await p.addInitScript(a => { for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]", "revele:209912", "legVues:[\"ex.double\",\"ex.comeback\",\"ex.devin\"]"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    for (let m = 1; m <= 12; m++) localStorage.setItem("versus.piegeMois." + (202700 + m), "1"); localStorage.setItem("versus.piegeMois.202801", "1");
    ["2026", "2027"].forEach(y => { localStorage.setItem("versus.apercuVu26", "1"); localStorage.setItem("versus.gpVu." + y, y + "12"); localStorage.setItem("versus.baVu." + y, y + "12"); });
    if (a.admin) { sessionStorage.setItem("versus.adminOn", "1"); localStorage.setItem("versus.apercuSaison", "1"); }
    if (a.pal !== undefined) localStorage.setItem("versus.succesPal", a.pal); }, { admin: !!o.admin, pal: o.pal });
  await require("./avant-ouverture.js")(p);
  await p.goto("http://localhost:" + PORT + "/index.html");
  await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1200);
  await p.evaluate(() => document.querySelectorAll(".revel, .regles, .tuto, .bulle-portrait, .ba, .nvs, .av-ov").forEach(x => x.remove()));
  await p.addStyleTag({ content: "nav[aria-label=\"Navigation\"], .nv-bulle { display: none !important; }" });
  return { ctx, p, err, d };
}
const ouvrirSuccesOnglet = p => p.evaluate(async () => { document.querySelectorAll(".revel, .ba").forEach(x => x.remove()); if (typeof jxChoisir === "function") jxChoisir("bourse"); ETAT.podium = "defis"; VIT_ONGLET = "succes"; garder(); montrerVue("trophees"); rendreTrophees();
  await new Promise(r => setTimeout(r, 600)); document.querySelectorAll(".revel, .ba, .nvs, .pg-aff").forEach(x => x.remove()); });
const lire = p => p.evaluate(() => { const v = document.querySelector("#vit-succes"); if (!v) return null;
  return { n: v.querySelectorAll(".cc-s[data-succes]").length, ids: [...v.querySelectorAll(".cc-s[data-succes]")].map(b => b.dataset.succes), txt: v.innerText, r2028: /2028|\?\?\?/.test(v.innerText) || !!document.querySelector(".cc-2028"),
    pals: [...v.querySelectorAll("[data-sc-pal]")].map(b => b.dataset.scPal + (b.getAttribute("aria-pressed") === "true" ? "*" : "") + ":" + b.innerText.replace(/\s+/g, " ")), h4: [...v.querySelectorAll(".pal-h")].map(h => h.className.match(/p-(\w+)/)[1]) }; });
const deborde = p => p.evaluate(() => { const z = document.querySelector("#vit-succes"); if (!z) return ["(absent)"]; return [...z.querySelectorAll("*")].filter(x => { const r = x.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).map(x => x.className && x.className.baseVal !== undefined ? x.className.baseVal : x.className).slice(0, 5).concat(document.documentElement.scrollWidth > innerWidth + 1 ? ["page " + document.documentElement.scrollWidth] : []); });
/** toucher un bouton (les annonces « Nouvelles règles » qui s'ouvrent toutes seules sont retirées d'abord) */
const clic = (p, sel) => p.evaluate(sel => { document.querySelectorAll(".revel, .nvs, .tuto, .ba").forEach(x => x.remove()); document.querySelector(sel).click(); }, sel);
const jpg = (loc, nom) => loc.screenshot({ path: path.join(CAPT, nom + ".jpg"), type: "jpeg", quality: 82 });

(async () => {
  const b = await chromium.launch(), ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 300))); }, errs = [];
  const srvOk = fs.existsSync(path.join(AS, "versus/PodiumCommun.js")); if (!srvOk) ok(false, "serveur : versus/PodiumCommun.js introuvable dans " + AS);
  const JOUEUR = { role: "perso", nom: "Kévin" };

  /* 1 · appli = serveur, pour tous les exclusifs, dans les 4 fausses saisons */
  const attendu = { S1: { voyant: "Nicolas@202703", assidu: "Clément@202706", feuvert: "Kévin@202704", bouclier: "Kévin@202705", poker: "Kévin@202704", tireur: "Kévin@202705", souspluie: "Devlin@202702", reflet: "Nicolas@202707", ascenseur: null, sansfaute: "Kévin@202708", photofinish: "Théo@202709" },
    S2: { ascenseur: "Nicolas@202702" }, S3: { podiumperm: "Kévin,Théo@202712" }, S4: Object.fromEntries(NOUV.map(id => [id, null])) };
  for (const [nom, sc] of [["S1", S1], ["S2", S2], ["S3", S3], ["S4", S4]]) {
    const { ctx, p, err, d } = await page(b, { sc, session: JOUEUR });
    const a = await p.evaluate(() => { MEMO_SAISON = { d: null, m: {} }; MEMO_EXCL = { d: null, cle: "", v: null }; const v = premiersExclusifs(); return Object.fromEntries(Object.keys(v).sort().map(id => [id, v[id] ? { noms: v[id].noms.slice().sort(), k: v[id].k } : null])); });
    const q = id => a[id] ? a[id].noms.join(",") + "@" + a[id].k : null, faux = Object.keys(attendu[nom]).filter(id => q(id) !== attendu[nom][id]).map(id => id + "=" + q(id));
    ok(!faux.length, nom + " · appli : les nouveaux succès au bon pilote et au bon mois (" + Object.keys(attendu[nom]).length + " vérifiés)", faux);
    if (srvOk) { const s = serveur(d, sc.quand), dif = Object.keys(Object.assign({}, a, s)).filter(id => JSON.stringify(a[id]) !== JSON.stringify(s[id]));
      ok(!dif.length && Object.keys(a).length >= 39, nom + " · serveur (PodiumCommun.js) = appli, pour les " + Object.keys(a).length + " exclusifs", dif.map(id => [id, a[id], s[id]])); }
    errs.push(...err); await ctx.close();
  }

  /* 2 · l'écran : Kévin, fin de saison (S1), clair et sombre */
  for (const sombre of [false, true]) {
    const tag = sombre ? " (sombre)" : " (clair)", sfx = sombre ? "sombre" : "clair";
    const { ctx, p, err } = await page(b, { sc: S1, session: JOUEUR, sombre });
    await ouvrirSuccesOnglet(p);
    let l = await lire(p);
    ok(l && l.n === 24 && new Set(l.ids).size === 24 && NOUV.every(id => l.ids.includes(id)), "24 cases de succès (dont les 12 nouveaux), chacune une fois" + tag, l && l.n);
    ok(l && !l.r2028 && !/Départ canon/.test(l.txt), "plus de case « ??? 2028 » ni de « Départ canon »" + tag);
    ok(l && l.pals.length === 5 && l.pals[0].startsWith("0*") && /Tous \d+\/24/.test(l.pals[0]), "5 sous-onglets (Tous · 🥉 · 🥈 · 🥇 · 💎), « Tous » choisi, compteur « n/24 » à Kévin" + tag, l && l.pals);
    ok(l && l.h4.join() === "bronze,argent,or,legende", "« Tous » : les 4 paliers l'un sous l'autre" + tag, l && l.h4);
    ok(l && /24 objectifs ·/.test(l.txt) && /Tireur d'élite/i.test(l.txt) && /Battre le S&P 500 3 mois d'affilée/i.test(l.txt), "objectifs écrits en clair (« le S&P 500 » à la place de « l'indice »)" + tag, l && l.txt.slice(0, 900));
    let dd = await deborde(p); ok(!dd.length, "« Tous » : rien ne déborde à 390 px" + tag, dd);
    await jpg(p.locator("#vit-succes"), "grille-tous-" + sfx);
    const N = { 1: 5, 2: 9, 3: 7, 4: 3 }, NOMP = { 1: "bronze", 2: "argent", 3: "or", 4: "platine" };
    for (const pal of [1, 2, 3, 4]) {
      await clic(p, '[data-sc-pal="' + pal + '"]'); await p.waitForTimeout(250);
      l = await lire(p); dd = await deborde(p);
      ok(l && l.n === N[pal] && l.h4.length === 1 && l.pals[pal].includes("*"), "sous-onglet " + NOMP[pal] + " : " + N[pal] + " succès, ce palier seulement" + tag, l && [l.n, l.h4, l.pals]);
      ok(!dd.length, "sous-onglet " + NOMP[pal] + " : rien ne déborde" + tag, dd);
      await jpg(p.locator("#vit-succes"), "grille-" + NOMP[pal] + "-" + sfx);
    }
    const garde = await p.evaluate(() => localStorage.getItem("versus.succesPal")); ok(garde === "4", "le sous-onglet choisi est retenu sur l'appareil (versus.succesPal = 4)" + tag, garde);
    await clic(p, '[data-sc-pal="0"]'); await p.waitForTimeout(250);
    // la fiche de chacun des 12 nouveaux
    for (const id of NOUV) {
      const f = await p.evaluate(async id => { document.querySelectorAll(".sc-ov").forEach(x => x.remove()); ouvrirSucces(id); await new Promise(r => setTimeout(r, 450)); const o = document.querySelector(".sc-ov .rv-c"); return o ? o.innerText : ""; }, id);
      ok(/Objectif/.test(f) && /Pour chacun qui réussit/.test(f) && !/€/.test(f), "fiche « " + id + " » : objectif, objet, jamais un montant" + tag, f.slice(0, 120));
      await jpg(p.locator(".sc-ov .rv-c"), "fiche-" + id + "-" + sfx);
      await p.evaluate(() => document.querySelectorAll(".sc-ov").forEach(x => x.remove()));
    }
    // un succès gagné : 🎯 Tireur d'élite, Kévin le premier (doré)
    const g = await p.evaluate(async () => { const c = document.querySelector('[data-succes="tireur"]'); const cl = c.className; ouvrirSucces("tireur"); await new Promise(r => setTimeout(r, 450)); const o = document.querySelector(".sc-ov .rv-c");
      return { cl, t: o ? o.innerText : "", obj: debloques("Kévin").has("casque.etoile"), objT: debloques("Théo").has("casque.etoile") }; });
    ok(/premier/.test(g.cl) && /Kévin/.test(g.t) && /1er/.test(g.t) && /mai 2027/i.test(g.t) && g.obj, "gagné : 🎯 Tireur d'élite doré chez Kévin (mai 2027, « 3e mois d'affilée devant le S&P 500 »), casque Étoile débloqué" + tag, g);
    await jpg(p.locator(".sc-ov .rv-c"), "gagne-fiche-tireur-" + sfx);
    await p.evaluate(() => document.querySelectorAll(".sc-ov").forEach(x => x.remove()));
    await jpg(p.locator('[data-succes="tireur"]'), "gagne-case-tireur-" + sfx);
    // la vitrine de Kévin (fiche du Classement)
    const vt = await p.evaluate(async () => { document.querySelectorAll(".revel").forEach(x => x.remove()); ETAT.fiche = "Kévin"; garder(); allerA("fiche"); await new Promise(r => setTimeout(r, 700)); document.querySelectorAll(".revel, .regles, .tuto, .ba").forEach(x => x.remove());
      const v = document.querySelector("#v-fiche .vitrine"); return v ? { n: v.querySelectorAll(".vt-med[data-carte-coll]").length, ids: [...v.querySelectorAll(".vt-med[data-carte-coll]")].map(x => x.dataset.carteColl) } : null; });
    ok(vt && ["tireur", "sansfaute", "bouclier", "poker", "feuvert"].every(id => vt.ids.includes(id)), "vitrine de Kévin : ses médailles des nouveaux succès (🎯 🧱 🛡️ 🃏 🟢)" + tag, vt);
    if (vt) await jpg(p.locator("#v-fiche .vitrine"), "vitrine-kevin-" + sfx);
    errs.push(...err); await ctx.close();
  }
  /* 3 · le choix retenu à la réouverture, et un appareil sans mémoire */
  { const { ctx, p, err } = await page(b, { sc: S1, session: JOUEUR, pal: "3" }); await ouvrirSuccesOnglet(p); const l = await lire(p);
    ok(l && l.n === 7 && l.pals[3].includes("*"), "réouverture : le sous-onglet 🥇 Or retenu (7 succès)", l && [l.n, l.pals]); errs.push(...err); await ctx.close(); }
  { const { ctx, p, err } = await page(b, { sc: S1, session: JOUEUR }); await ouvrirSuccesOnglet(p);
    await p.evaluate(() => { const g = stock.get, s = stock.set; stock.get = k => { if (k === "versus.succesPal") throw new Error("bloqué"); return g(k); }; stock.set = (k, v) => { if (k === "versus.succesPal") throw new Error("bloqué"); return s(k, v); }; }); await clic(p, '[data-sc-pal="2"]'); await p.waitForTimeout(250); const l = await lire(p);
    ok(l && l.n === 9, "mémoire bloquée (navigation privée) : les sous-onglets marchent quand même", l && l.n); errs.push(...err.filter(e => !/bloqué/.test(e))); await ctx.close(); }
  /* 4 · aperçu admin (décembre 2026) : 24 cases à réussir dès janvier, sous-onglets */
  for (const w of [390, 1440]) {
    const { ctx, p, err } = await page(b, { sc: S1, session: { role: "admin" }, admin: true, quand: "2026-12-15T10:00:00", w });
    await ouvrirSuccesOnglet(p); const l = await lire(p), dd = await deborde(p);
    ok(l && l.n === 24 && !l.r2028 && l.pals.length === 5, "aperçu admin (15/12/2026, saison répétée sur 2026, " + w + " px) : 24 cases, sous-onglets, pas de ??? 2028", l && [l.n, l.pals]);
    ok(!dd.length, "aperçu admin : rien ne déborde à " + w + " px", dd);
    if (w === 390) await jpg(p.locator("#vit-succes"), "apercu-admin-clair");
    errs.push(...err); await ctx.close();
  }
  ok(!errs.length, "0 erreur JS" + (errs.length ? " : " + errs.slice(0, 3).join(" | ") : ""));
  await b.close();
  console.log("Captures : " + CAPT);
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI");
  process.exit(ko.length ? 1 : 0);
})();
