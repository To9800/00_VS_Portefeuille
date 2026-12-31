/* Test v23.8 (Théo, 11/12/2026) · 🧠 LA MÊME MÉMOIRE SUR TOUS LES APPAREILS (js/memoire.js + serveur V188 versus/Memoire.js).
   Deux appareils (deux navigateurs séparés) et UN faux serveur qui exécute le VRAI code du serveur (Memoire.js) : aucune vraie donnée,
   https://script.google.com/** intercepté. Vérifie : un appareil ancien envoie ce qu'il a vu et ses réglages ; un appareil neuf les reçoit
   AVANT le premier affichage (thème appliqué) ; le dernier réglage changé gagne ; « vu une fois = vu partout » (jamais de recul) ;
   rien de privé ne part (code, adresse, cache, projection de Moi) ; 0 erreur JS.
   Lancer : python3 -m http.server 8771 &  puis  node outils-tests/tmemoire.js   (APP_SCRIPTS=dossier du dépôt serveur) */
const { chromium } = require("playwright"), fs = require("fs"), vm = require("vm"), path = require("path");
const PORT = process.env.PORT || 8771, AS = process.env.APP_SCRIPTS || "/home/user/app_scripts";
/* le faux serveur : le vrai Memoire.js, avec de fausses propriétés */
const PROPS = {}, ENVOIS = [];
const sb = { JSON, Math, Date, Object, Array, String, Number, isFinite, console, VS_ADMIN_JOUEUR: "Théo", vsAujourdhui_: () => 20261211,
  vsErreur_: (code, m) => Object.assign(new Error(m), { code }),
  PropertiesService: { getScriptProperties: () => ({ getProperty: k => PROPS[k] === undefined ? null : PROPS[k], setProperty: (k, v) => { PROPS[k] = String(v); } }) },
  LockService: { getScriptLock: () => ({ waitLock() { }, releaseLock() { } }) } };
vm.createContext(sb); vm.runInContext(fs.readFileSync(path.join(AS, "versus/Memoire.js"), "utf8"), sb);
const versus = { ok: true, genere: "2026-12-11T10:00:00", majTexte: "", enveloppes: ["Portefeuille"], personnes: [{ nom: "Théo", rows: [] }, { nom: "Kévin", rows: [] }],
  marche: { indices: [], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: false, personnes: [] }, lignes: {}, premierMillion: null,
  session: { role: "perso", nom: "Kévin" }, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {} };
const SESSION = { role: "perso", nom: "Kévin" }, SESSIONS = { "code-kevin": SESSION, "code-autre": { role: "perso", nom: "Devlin" } };
async function appareil(b, avant) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message));
  await p.clock.install({ time: new Date("2026-12-31T20:30:00Z") });
  await p.route("https://script.google.com/**", r => {
    const c = JSON.parse(r.request().postData() || "{}"), json = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    if (c.action === "memoire") { ENVOIS.push(c); return json(Object.assign({ ok: true }, sb.vsMemoireAction_(c, SESSIONS[c.cle] || SESSION))); }
    if (c.action === "demarrage") return json({ ok: true, demarrage: true, parts: { data: versus, memoire: Object.assign({ ok: true }, sb.vsMemoirePartie_(SESSIONS[c.cle] || SESSION)) } });
    if (c.action === "data") return json(versus);
    return json({ ok: true });
  });
  await p.addInitScript(o => { if (sessionStorage.getItem("dejaInit")) return; sessionStorage.setItem("dejaInit", "1");
    localStorage.setItem("versus.apercuVu26", "1"); localStorage.setItem("versus.cle", "code-kevin"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1");
    Object.keys(o).forEach(k => localStorage.setItem(k, o[k])); }, avant || {});
  await p.goto("http://localhost:" + PORT + "/index.html");
  await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 }).catch(() => {});
  await p.waitForTimeout(1500);
  return { ctx, p, err };
}
const lire = (p, k) => p.evaluate(k => localStorage.getItem(k), k);
const echanger = p => p.evaluate(async () => { for (let i = 0; i < 100 && MEM_EN_COURS; i++) await new Promise(r => setTimeout(r, 100)); await memEchanger(true); return [MEM_ECHECS, JSON.parse(localStorage.getItem("versus.memSync") || "{}").i]; });
(async () => {
  const b = await chromium.launch(), ko = [], ok = (c, t) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t); };
  // 1 · l'ancien appareil (avant la mémoire partagée) : thème sombre, une course vue, une annonce vue, des réglages de Moi AVEC une projection en euros
  const A = await appareil(b, { "versus.theme": "dark", "versus.gpVu.2026": "202611", "versus.annonceVue.202612": "1", "versus.ecuVus": '["casque.a"]',
    "versus.moi.pref": JSON.stringify({ per: "1a", artDec: 2, onglet: "patrimoine", proj: { obj: 250000, plus: 800 } }), "versus.moi.cache": '{"total":35699}', "versus.api": "https://script.google.com/macros/s/FAUX/exec" });
  await A.p.waitForTimeout(5000); await echanger(A.p);
  const M = JSON.parse(PROPS["VS_MEM_Kévin"] || "{}");
  ok(M["versus.theme"] && M["versus.theme"][0] === "dark" && M["versus.gpVu.2026"][0] === "202611" && M["versus.annonceVue.202612"], "appareil A : ce qu'il a vu et son thème partent au serveur");
  const tout = JSON.stringify(ENVOIS.map(c => c.changements)); /* le code (cle) part comme dans toute demande : c est l identification normale, pas une donnée mémorisée */
  ok(!/250000|35699|code-kevin|FAUX|"versus\.cle"|"versus\.api"|moi\.cache|onglet/.test(tout) && /artDec/.test(tout), "rien de privé ne part : ni code, ni adresse, ni cache de Moi, ni projection en euros (seulement l'affichage de Moi)");
  // 2 · un appareil neuf : tout arrive avant le premier affichage
  const B = await appareil(b, {});
  ok(await lire(B.p, "versus.gpVu.2026") === "202611" && await lire(B.p, "versus.annonceVue.202612") === "1" && /casque\.a/.test(await lire(B.p, "versus.ecuVus") || ""), "appareil B (neuf) : la course et l'annonce déjà vues ne reviennent pas");
  ok(await B.p.evaluate(() => document.documentElement.getAttribute("data-theme")) === "dark", "appareil B : le thème sombre est appliqué tout de suite");
  ok(JSON.parse(await lire(B.p, "versus.moi.pref") || "{}").artDec === 2 && !JSON.parse(await lire(B.p, "versus.moi.pref") || "{}").proj, "appareil B : réglages d'affichage de Moi reçus (sans la projection)");
  // 3 · B change le thème et voit la course de décembre ; A les reçoit à sa prochaine ouverture
  await B.p.evaluate(() => { stock.set(CLES.theme, "light"); stock.set("versus.gpVu.2026", "202612"); }); await echanger(B.p); await echanger(B.p);
  await A.p.reload(); await A.p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 }).catch(() => {}); await A.p.waitForTimeout(1500);
  ok(await lire(A.p, "versus.theme") === "light" && await A.p.evaluate(() => document.documentElement.getAttribute("data-theme")) === "light", "le dernier réglage changé gagne : A passe en clair comme B");
  ok(await lire(A.p, "versus.gpVu.2026") === "202612", "A : la course de décembre vue sur B est vue ici aussi");
  // 4 · vu une fois = vu partout : un appareil en retard ne fait jamais reculer
  await A.p.evaluate(() => stock.set("versus.gpVu.2026", "202610")); await echanger(A.p);
  ok(JSON.parse(PROPS["VS_MEM_Kévin"])["versus.gpVu.2026"][0] === "202612" && await lire(A.p, "versus.gpVu.2026") === "202612", "vu une fois = vu partout : jamais de recul (reste 202612)");
  // 5 · un réglage changé sur A juste après revient sur B
  await A.p.evaluate(() => stock.set("versus.accent", "ecurie")); await echanger(A.p); await echanger(B.p);
  ok(await lire(B.p, "versus.accent") === "ecurie", "la couleur choisie sur A arrive sur B");
  // 6 · (relecture) un appareil qui avait DÉJÀ un réglage avant sa première synchronisation le garde, et ne l'impose pas aux autres
  const C = await appareil(b, { "versus.theme": "dark", "versus.anim": "aucune", "versus.mjFin.202801": "1", "versus.annonceVue.202512": "1" });
  await C.p.waitForTimeout(5000); await echanger(C.p); await echanger(C.p);
  const M2 = JSON.parse(PROPS["VS_MEM_Kévin"]);
  ok(await lire(C.p, "versus.theme") === "dark" && M2["versus.theme"][0] === "light", "appareil C : son thème déjà choisi est gardé, et n'écrase pas celui des autres");
  ok(!M2["versus.anim"] && !M2["versus.mjFin.202801"] && !M2["versus.annonceVue.202512"], "animations, « vu » d'un mois à venir (simulation) et « vu » de plus de 3 mois ne partent pas");
  await C.p.evaluate(() => stock.set(CLES.theme, "auto")); await echanger(C.p);
  ok(JSON.parse(PROPS["VS_MEM_Kévin"])["versus.theme"][0] === "auto", "ensuite, un vrai changement sur C part bien (le dernier changé gagne)");
  // 6 bis · (relecture) deux appareils aux listes dans un autre ordre : plus aucun envoi en boucle
  await A.p.evaluate(() => stock.set("versus.exclVus", '["a","b","c"]')); await echanger(A.p);
  await B.p.evaluate(() => stock.set("versus.exclVus", '["a","c","d"]')); await echanger(B.p); await echanger(A.p); await echanger(B.p);
  const n0 = ENVOIS.filter(c => Object.keys(c.changements || {}).length).length;
  for (let i = 0; i < 3; i++) { await echanger(A.p); await echanger(B.p); }
  ok(ENVOIS.filter(c => Object.keys(c.changements || {}).length).length === n0 && (await lire(A.p, "versus.exclVus")) === (await lire(B.p, "versus.exclVus")), "listes dans un autre ordre : 0 envoi en boucle, même liste partout");
  // 6 ter · (relecture) une liste trop longue pour voyager n'est jamais écrasée par l'ancienne du serveur
  const longue = JSON.stringify(Array.from({ length: 300 }, (_, i) => "objet." + i));
  await B.p.evaluate(l => stock.set("versus.exclVus", l), longue); await echanger(B.p); await B.p.evaluate(m => memAppliquer(m), JSON.parse(PROPS["VS_MEM_Kévin"]));   // la mémoire du serveur (ancienne liste courte) arrive
  await echanger(B.p); ok(await lire(B.p, "versus.exclVus") === longue, "liste trop longue : gardée entière sur l'appareil");
  // 6 quater · (relecture) l'annonce du mois prochain (lue dès le 20) voyage tout de suite
  await A.p.evaluate(() => stock.set("versus.annonce.202701", "1")); await echanger(A.p);
  ok(!!JSON.parse(PROPS["VS_MEM_Kévin"])["versus.annonce.202701"], "l'annonce du mois prochain, vue sur A, part tout de suite");
  // 7 · (relecture) un autre code sur le même appareil : ce que l'appareil avait vu ne part pas chez le nouveau joueur
  PROPS["VS_MEM_Devlin"] = JSON.stringify({ "versus.gpVu.2026": ["202611", 1, "v"] }); const avD = PROPS["VS_MEM_Devlin"];
  await C.p.evaluate(() => { stock.set(CLES.cle, "code-autre"); memEtat(); }); await echanger(C.p); await echanger(C.p);
  const mD = JSON.parse(PROPS["VS_MEM_Devlin"]);
  ok(mD["versus.gpVu.2026"][0] === "202611" && !mD["versus.ecuVus"] && !mD["versus.theme"], "changement de code : rien de l'ancien joueur ne part chez le nouveau (sa mémoire ne bouge pas)", PROPS["VS_MEM_Devlin"]);
  ok(await lire(C.p, "versus.gpVu.2026") === "202611", "changement de code : l'appareil prend la mémoire du nouveau joueur");
  ok(!A.err.length && !B.err.length && !C.err.length, "0 erreur JS " + JSON.stringify(A.err.concat(B.err, C.err)));
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
