/* Test (Théo, 16/12/2026 : « mets en ligne les trophées de la Bourse », vidéo de la Bourse envoyée le même jour) · dès le 16/12/2026 à 0 h, un joueur voit 🏁 Bourse › 🏆 Trophées en APERÇU
   (Succès, Titres, Gant, Légendes ; bandeau « les trophées démarrent le 1er janvier 2027 ») ; le 15 : « à venir » ; jamais l onglet Mondes ni un nom d univers 2027 ; 390 px clair et sombre ; 0 erreur JS.
   Fausses données uniquement (https://script.google.com/** intercepté). Lancer : python3 -m http.server 8771 &  puis  node outils-tests/ttrophees-apercu.js (PORT, APP_SCRIPTS, CAPTURES) */
const { chromium } = require("playwright"), fs = require("fs"), vm = require("vm"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, AS = process.env.APP_SCRIPTS || "/home/user/app_scripts", CAPT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "trophees-apercu");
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
  const b = await chromium.launch(), ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); };
  const JOUEUR = { role: "perso", nom: "Kévin" }, ONG = ["succes", "titres", "gant", "legendes"];
  const ouvrir = (p, o) => p.evaluate(async o => { document.querySelectorAll(".revel, .ba").forEach(x => x.remove()); if (typeof jxChoisir === "function") jxChoisir("bourse"); ETAT.podium = "defis"; VIT_ONGLET = o; garder(); montrerVue("trophees"); rendreTrophees();
    await new Promise(r => setTimeout(r, 500)); document.querySelectorAll(".revel, .ba, .nvs, .pg-aff").forEach(x => x.remove());
    const z = document.querySelector("#v-trophees .s-corps") || document.querySelector("#v-trophees");
    const noms = (typeof GPS !== "undefined" ? Object.keys(GPS).map(k => univers(k)).filter(Boolean).map(u => u.nom) : []).filter(n => n && n.length > 3);
    return { txt: z ? z.innerText : "", avenir: !!document.querySelector(".troph-avenir"), apercu: /Aperçu : les trophées démarrent le 1/.test(z ? z.innerText : ""),
      tabs: [...document.querySelectorAll("#v-trophees .vit-tabs [data-vit]")].map(x => x.dataset.vit), mondes: !!document.querySelector("#v-trophees [data-vit='mondes']"),
      univ: noms.filter(n => z && z.innerText.includes(n)),
      deb: z ? [...z.querySelectorAll("*")].filter(x => { const r = x.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).length : -1 }; }, o);
  /* le 15/12/2026 (veille) : « à venir » comme avant */
  { const { ctx, p, err } = await page(b, { sc: S1, session: JOUEUR, quand: "2026-12-15T10:00:00+01:00" }); const r = await ouvrir(p, "succes");
    ok(r.avenir && !r.apercu, "15/12/2026 : 🏆 Trophées « à venir » (rien dévoilé)", r.txt.slice(0, 120)); ok(!err.length, "0 erreur JS (15/12)", err); await ctx.close(); }
  for (const [quand, nomQ] of [["2026-12-16T10:00:00+01:00", "16/12/2026"], ["2026-12-22T10:00:00+01:00", "22/12/2026 (Stand ouvert)"]]) for (const sombre of [false, true]) {
    const { ctx, p, err } = await page(b, { sc: S1, session: JOUEUR, quand, sombre }), tag = " (" + nomQ + ", " + (sombre ? "sombre" : "clair") + ")";
    for (const o of ONG) { const r = await ouvrir(p, o);
      ok(!r.avenir && r.apercu && !r.mondes && !r.deb, "joueur : 🏆 Trophées › " + o + " en aperçu (bandeau « démarrent le 1er janvier »), pas d'onglet Mondes, rien ne déborde" + tag, { a: r.avenir, ap: r.apercu, tabs: r.tabs, deb: r.deb });
      ok(!r.univ.length, "joueur : aucun nom d'univers 2027 dans " + o + tag, r.univ);
      if (quand.startsWith("2026-12-16")) await jpg(p.locator("#v-trophees"), o + (sombre ? "-sombre" : "-clair")); }
    const fu = await p.evaluate(async () => { const noms = Object.keys(GPS).map(k => univers(k)).filter(Boolean).map(u => u.nom).filter(n => n && n.length > 3), bad = [], equip = [];
      for (const x of SUCCES) { document.querySelectorAll(".revel, .sc-ov").forEach(z => z.remove()); ouvrirSucces(x.id); await new Promise(r => setTimeout(r, 30)); const ov = document.querySelector(".sc-ov, .revel"); const t = ov ? ov.innerText : "";
        noms.forEach(n => { if (t.includes(n)) bad.push(x.id + ":" + n); }); if (ov && ov.querySelector("[data-jx-equip], .btn-equip, [data-equip]")) equip.push(x.id); if (ov) ov.remove(); }
      const fuite = SUCCES.concat(LEGENDES_BOURSE || []).filter(x => (x.regles || []).some(id => !regleVisible(id))).filter(x => { const t = document.querySelector("#v-trophees").innerText; return /pronostic|pole|carte bonus/i.test(defSucces(x)); }).map(x => x.id);
      return { bad, equip, fuite, regles: { prono: regleVisible("prono"), pole: regleVisible("pole"), pioche: regleVisible("pioche") } }; });
    ok(!fu.bad.length && !fu.equip.length, "les 24 fiches de succès ouvertes : aucun nom d'univers, aucun bouton Équiper" + tag, fu);
    ok(!fu.fuite.length, "aucun objectif ne cite une règle pas encore annoncée (pronostic, pole, rattrapage) : texte neutre « objectif dévoilé le … »" + tag, fu);
    ok(!err.length, "0 erreur JS" + tag, err); await ctx.close(); }
  { const { ctx, p, err } = await page(b, { sc: S1, session: JOUEUR, quand: "2026-12-16T10:00:00+01:00" }); await ouvrir(p, "succes");
    const t = await p.evaluate(() => document.querySelector("#v-trophees").innerText);
    ok(/objectif dévoilé le 20 décembre/i.test(t) && /objectif dévoilé le 1er janvier/i.test(t) && !/pole juste au dixième/.test(t), "16/12 : Voyant « dévoilé le 20 décembre », Joueur assidu « dévoilé le 1er janvier »", t.match(/objectif dévoilé[^\n]*/g));
    ok(!err.length, "0 erreur JS (texte neutre)", err); await ctx.close(); }
  { const { ctx, p, err } = await page(b, { sc: S1, session: JOUEUR, quand: "2027-01-15T10:00:00+01:00" }); await ouvrir(p, "succes");
    const t = await p.evaluate(() => document.querySelector("#v-trophees").innerText);
    ok(!/objectif dévoilé/i.test(t) && /pole juste au dixième/.test(t), "15/1/2027 : les objectifs complets reviennent", t.slice(0, 120));
    ok(!err.length, "0 erreur JS (2027)", err); await ctx.close(); }
  await b.close(); console.log("Captures : " + CAPT); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
