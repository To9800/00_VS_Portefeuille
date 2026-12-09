/* Test (08/12/2026) · 👥 participation minimum des 5 grands jeux 2027 (Baron, hiboux, croquet, Anneau, montagnes ; Théo : « deux joueurs ne
   peuvent pas tuer le boss seuls ») : aucun plafond, tous les apports comptent ; un seul joueur à 0 peut être retiré (objectif jamais sous
   4 joueurs) ; le boss tombe quand le total atteint l'objectif ET que chaque joueur qui compte a apporté au moins 10 % de l'objectif.
   Le serveur calcule (vsMjParticipation_, versus/MiniJeux.js) ; l'appli refait le même calcul (participationMJ, js/9-minijeux.js) pour le Baron.
   1. participationMJ / participationTextesMJ : la règle ; avec APP_SCRIPTS=…/app_scripts : EXACTEMENT les mêmes résultats et textes que le serveur ;
   2. la carte d'un grand jeu : sous la jauge, « 🔒 Il manque le coup de … » et la règle ; plus rien une fois réussi ; clair + sombre, 390 px ;
   3. le Baron : 120 par pilote (480 tant qu'un pilote n'a pas couru), « 🔒 Il manque le coup de … » quand la vie est à 0 sans les 10 % de chacun.
   Fausses données uniquement (serveur Google intercepté, textes inventés). Lancer : python3 -m http.server 8898 &  puis
   PORT=8898 APP_SCRIPTS=/home/user/app_scripts node outils-tests/tmj-participation.js   (CAPTURES=… pour le dossier des captures) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), vm = require("vm");
const { donnees } = require("./tmj-commun.js");
const PORT = process.env.PORT || 8771, OUT = process.env.CAPTURES || "/tmp/versus-captures/participation"; fs.mkdirSync(OUT, { recursive: true });
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 300))); };

/* ---------- 1. la règle, et l'appli = le serveur ---------- */
const src = fs.readFileSync(path.join(__dirname, "..", "js", "9-minijeux.js"), "utf8");
const bout = nom => { const m = src.match(new RegExp("^function " + nom + "\\(.*$", "m")); if (!m) throw new Error(nom + " introuvable"); return m[0]; };
const A = vm.createContext({}); vm.runInContext(bout("participationMJ") + "\n" + bout("participationTextesMJ"), A);
const { participationMJ: P, participationTextesMJ: T } = A;
const ap = o => P(o, NOMS, 120, 202701);
ok(ap({}).objectif === 480 && ap({ "Théo": 1 }).objectif === 480 && ap({ "Théo": 1, "Kévin": 1, "Clément": 1, "Devlin": 1 }).objectif === 480 && ap({ "Théo": 1, "Kévin": 1, "Clément": 1, "Devlin": 1, "Nicolas": 1 }).objectif === 600,
  "Baron : 480 tant qu'un pilote n'a pas couru (un seul retiré), 600 quand les 5 ont couru");
ok(!ap({ "Théo": 400, "Kévin": 400 }).reussi && ap({ "Théo": 400, "Kévin": 400 }).manque.map(x => x.nom).join() === "Clément,Devlin", "2 pilotes très forts seuls : jamais (les 2 autres absents restent comptés)");
ok(ap({ "Théo": 120, "Kévin": 120, "Clément": 120, "Devlin": 120 }).reussi, "4 pilotes à 120, le 5e absent : le Baron tombe (480)");
ok(!ap({ "Théo": 200, "Kévin": 200, "Clément": 200, "Devlin": 60, "Nicolas": 59 }).reussi && ap({ "Théo": 200, "Kévin": 200, "Clément": 200, "Devlin": 60, "Nicolas": 60 }).reussi && !ap({ "Théo": 200, "Kévin": 200, "Clément": 200, "Devlin": 20, "Nicolas": 60 }).reussi,
  "5 pilotes : il faut 60 (10 % de 600) à chacun ; Nicolas à 59 bloque, à 60 le Baron tombe ; Devlin à 20 bloque même avec 680 au total");
const t1 = T(ap({ "Théo": 200, "Kévin": 200, "Clément": 200, "Devlin": 40, "Nicolas": 30 }), 202701);
ok(t1.manque === "🔒 Il manque le coup de Devlin et Nicolas : encore 5 % chacun." && /^Il faut tout le monde : chacun doit apporter au moins 10 %/.test(t1.regle), "texte : « 🔒 Il manque le coup de Devlin et Nicolas : encore 5 % chacun. »", t1);
ok(T(ap({ "Théo": 100 }), 202701).manque === "" && T(P({ "Théo": 999 }, NOMS, 120, 202612), 202612).regle === "" && P({ "Théo": 999 }, NOMS, 120, 202612).reussi === true,
  "pas de « il manque » tant que le total n'est pas atteint ; rien avant janvier 2027 (l'ancienne somme)");
const SRV = process.env.APP_SCRIPTS;
if (SRV) {
  const S = vm.createContext({ PropertiesService: {}, Utilities: {}, SpreadsheetApp: {}, console });
  vm.runInContext(fs.readFileSync(path.join(SRV, "versus", "MiniJeux.js"), "utf8") + "\n;this.f = vsMjParticipation_; this.g = vsMjParticipationTextes_;", S);
  let diff = [], n = 0, r = 7;
  const alea = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (const par of [66, 95, 108, 120, 1250]) for (const mois of [202612, 202701, 202705]) for (let k = 0; k <= 5; k++) for (let e = 0; e < 60; e++) {
    const noms = NOMS.slice(0, k), o = {}; noms.forEach(x => { const u = alea(); o[x] = u < 0.3 ? 0 : Math.floor(alea() * par * (u < 0.6 ? 0.3 : 2)); });
    const a = JSON.stringify([P(o, noms, par, mois), T(P(o, noms, par, mois), mois)]), b = JSON.stringify([S.f(o, noms, par, mois), S.g(S.f(o, noms, par, mois), mois)]); n++;
    if (a !== b) diff.push([o, a, b]);
  }
  ok(!diff.length, "appli = serveur : participationMJ / participationTextesMJ donnent exactement vsMjParticipation_ / vsMjParticipationTextes_ (" + n + " cas)", diff.slice(0, 2));
} else console.log("   (APP_SCRIPTS non fourni : comparaison avec le serveur sautée)");

/* ---------- 2 et 3. à l'écran ---------- */
const CONTENU = { ico: "🦉", titre: "EXEMPLE jeu", but: "Ton but : EXEMPLE", ensemble: "Ensemble : EXEMPLE", accroche: "Accroche EXEMPLE.", regle: ["Règle EXEMPLE une."], recompense: "EXEMPLE" };
const REC = { trophee: { ico: "🦉", nom: "EXEMPLE" }, titre: "EXEMPLE", objet: null };
const REGLE = "Il faut tout le monde : chacun doit apporter au moins 10 % (un joueur qui n'a pas joué du mois ne compte pas).", MANQUE = "🔒 Il manque le coup de Devlin et Nicolas : encore 4 % chacun.";
const etatCarte = (manque, reussi) => ({ fait: false, jour: 5, ligne: ["EXEMPLE ligne une."], compteurs: [{ ico: "🦉", lib: "EXEMPLE", val: 3 }],
  options: [{ id: "a", ico: "🅰️", lib: "Option A", sous: "effet EXEMPLE" }],
  commun: Object.assign({ ico: "🦉", lib: "Commun EXEMPLE (points)", val: reussi || manque ? 540 : 310, objectif: 540, reussi: !!reussi, paliers: [225, 425, 540], palLib: ["un", "deux", "trophée pour tous"] }, reussi ? {} : { regle: REGLE }, manque ? { manque: MANQUE } : {}),
  tableau: NOMS.map((n, i) => ({ nom: n, val: 9 - i, txt: (9 - i) + " EXEMPLE" })), scene: {} });
const mjEtat = (mois, etat) => ({ ok: true, ouvert: true, aujourdhui: mois * 100 + 5, calendrier: [{ mois, ouvert: true, id: "essai", univers: mois === 202701 ? "silverstone" : "djeddah", ico: "🦉", titre: "EXEMPLE" }],
  courant: etat ? { mois, id: "essai", univers: mois === 202701 ? "silverstone" : "djeddah", type: mois === 202701 ? "ver" : "formulaire", contenu: CONTENU, recompense: REC, etat } : null, finis: [] });
const deg = t => t > 0 ? Math.max(20, Math.min(200, Math.round((100 - t) * 5))) : 0;
// Théo 70 (150), Kévin 55 (200), Clément 65 (175), Devlin 98 (20), Nicolas pas couru : 545 ≥ 480 mais Devlin sous 48 → « il manque »
const COUPS_A = { "Théo": 70, "Kévin": 55, "Clément": 65, "Devlin": 98 };
async function ouvrir(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true, colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"), rep = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    if (c.action === "mj") return rep(c.op === "etat" ? mjEtat(o.mois, o.etat) : { ok: true });
    if (c.action === "ver") return rep({ ok: true, ouvert: true, mois: 202701, pvMax: 480, pv: 0, battu: false, mesEssais: 3, coups: NOMS.map(n => ({ nom: n, t: (o.coups || {})[n] || null, d: deg((o.coups || {})[n] || 0), essais: (o.coups || {})[n] ? 2 : 0 })) });
    if (c.action === "tresors") return rep({ ok: true, tresors: [], trouves: [], total: 0 });
    if (["hibou", "croquet", "anneau", "montagnes", "croiseur", "coupdefeu", "fuite", "traversee", "chocolaterie", "grappin"].includes(c.action)) return rep({ ok: true, ouvert: false });
    rep(c.action === "tickets" || c.action === "avent" || c.action === "bug" || c.action === "mouchard" ? { ok: true } : donnees({ role: "perso", nom: "Kévin" }, 202612)); });
  await p.addInitScript(() => { ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.q3dAffichette", "versus.ecurieTeaser", "versus.saison1", "versus.portraitOu"].forEach(k => localStorage.setItem(k, "1"));
    for (let m = 202701; m <= 202712; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjFin." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); }
    localStorage.setItem("versus.gpVu.2027", "202712"); localStorage.setItem("versus.baVu.2027", "202712"); localStorage.setItem("versus.exclVus", "[]"); localStorage.setItem("versus.cle", "x"); window.VER_SON_OFF = true; });
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(2500);
  await p.evaluate(async () => { document.querySelectorAll(".revel, .tuto, .regles, .ba, .nvs, .ere-voile, .av-ov, .bulle-portrait").forEach(x => x.remove()); stock.set("versus.podMode", "jeux"); ETAT.podium = "gp"; GP_ETAPE = null; garder(); allerA("trophees"); rendreTrophees();
    await new Promise(r => setTimeout(r, 1800)); document.querySelectorAll(".revel, .regles, .tuto, .ba, .mj-rev").forEach(x => x.remove()); });
  return { ctx, p, err };
}
const deborde = sel => `[...document.querySelectorAll(${JSON.stringify(sel)})].filter(x => { const r = x.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).map(x => x.className + "").slice(0, 5)`;
(async () => {
  const b = await chromium.launch();
  for (const sombre of [false, true]) {
    const tag = sombre ? " (sombre)" : " (clair)", sfx = sombre ? "-sombre" : "";
    { const { ctx, p, err } = await ouvrir(b, { quand: "2027-02-05T10:00:00", mois: 202702, etat: etatCarte(true), sombre });
      const c = await p.$(".mj-carte .mj-commun"); const t = c ? await c.innerText() : "";
      ok(t.includes(MANQUE) && t.includes(REGLE) && /🔒 540 trophée/.test(t) && /✅ 425/.test(t), "carte : sous la jauge, « 🔒 Il manque le coup de … » et la règle des 10 % ; le palier du trophée reste 🔒" + tag, t);
      if (c) { await c.evaluate(x => x.scrollIntoView({ block: "center" })); await p.waitForTimeout(300); await p.screenshot({ path: OUT + "/carte-il-manque" + sfx + ".png" }); }
      const deb = await p.evaluate(deborde(".mj-carte *")); ok(!err.length && !deb.length, "carte : 0 erreur JS, rien ne déborde à 390 px" + tag, [err, deb]);
      await ctx.close(); }
    { const { ctx, p, err } = await ouvrir(b, { quand: "2027-02-05T10:00:00", mois: 202702, etat: etatCarte(false), sombre });
      const c = await p.$(".mj-carte .mj-commun"), t = c ? await c.innerText() : "";
      ok(t.includes(REGLE) && !/Il manque/.test(t), "carte : total pas encore atteint : la règle, pas de « il manque »" + tag, t);
      if (c) { await c.evaluate(x => x.scrollIntoView({ block: "center" })); await p.waitForTimeout(300); await p.screenshot({ path: OUT + "/carte-regle" + sfx + ".png" }); }
      ok(!err.length, "0 erreur JS" + tag, err); await ctx.close(); }
    { const { ctx, p, err } = await ouvrir(b, { quand: "2027-02-05T10:00:00", mois: 202702, etat: etatCarte(false, true), sombre });
      const t = await p.evaluate(() => (document.querySelector(".mj-carte .mj-commun") || {}).innerText || "");
      ok(/réussi/.test(t) && !t.includes(REGLE) && !/Il manque/.test(t), "carte : objectif réussi : plus de règle ni de « il manque »" + tag, t); ok(!err.length, "0 erreur JS" + tag, err); await ctx.close(); }
    // le Baron : 150 + 200 + 175 + 20 = 545 ≥ 480, mais Devlin (20 < 48) : « Il manque le coup de Devlin : encore 6 %. »
    { const { ctx, p, err } = await ouvrir(b, { quand: "2027-01-05T10:00:00", mois: 202701, etat: { fait: true, jour: 5, ligne: ["EXEMPLE"], compteurs: [], commun: { ico: "👹", lib: "EXEMPLE", val: 480, objectif: 480, reussi: false }, tableau: [], scene: {} }, sombre, coups: COUPS_A });
      await p.waitForSelector(".vb-entree", { timeout: 8000 }).catch(() => null); await p.waitForTimeout(1200);
      const e = await p.evaluate(() => (document.querySelector(".vb-entree") || {}).innerText || "");
      ok(/\b0 \/ 480\b/.test(e) && /🔒 Il manque le coup de Devlin : encore 6 %\./.test(e) && /chacun doit apporter au moins 10 %/.test(e) && !/vaincu/.test(e), "Baron : 0 / 480 mais pas vaincu, « 🔒 Il manque le coup de Devlin : encore 6 %. » et la règle" + tag, e);
      const ent = await p.$(".ver-bloc"); if (ent) { await ent.scrollIntoViewIfNeeded(); await ent.screenshot({ path: OUT + "/baron-il-manque" + sfx + ".png" }); }
      await p.evaluate(() => window.ouvrirCoupsBaron && window.ouvrirCoupsBaron()); await p.waitForTimeout(400);
      const f = await p.$(".vb-fiche"); if (f) await f.screenshot({ path: OUT + "/baron-coups" + sfx + ".png" });
      const deb = await p.evaluate(deborde(".vb-fiche *, .ver-bloc *")); ok(!deb.length, "Baron : rien ne déborde à 390 px" + tag, deb);
      ok(!err.length, "Baron : 0 erreur JS" + tag, err); await ctx.close(); }
    // Devlin à 90 s (50 ≥ 48) : le Baron tombe
    { const { ctx, p, err } = await ouvrir(b, { quand: "2027-01-05T10:00:00", mois: 202701, etat: { fait: true, jour: 5, ligne: ["EXEMPLE"], compteurs: [], commun: { ico: "👹", lib: "EXEMPLE", val: 480, objectif: 480, reussi: true }, tableau: [], scene: {} }, sombre, coups: Object.assign({}, COUPS_A, { "Devlin": 90 }) });
      await p.waitForSelector(".vb-entree", { timeout: 8000 }).catch(() => null); await p.waitForTimeout(1200);
      const e = await p.evaluate(() => (document.querySelector(".vb-entree") || {}).innerText || "");
      ok(/vaincu/.test(e) && !/Il manque/.test(e), "Baron : Devlin à 50 dégâts (≥ 10 %) : le Baron est vaincu" + tag, e); ok(!err.length, "0 erreur JS" + tag, err); await ctx.close(); }
  }
  await b.close();
  console.log("Captures : " + OUT); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI."); process.exit(ko.length ? 1 : 0);
})();
