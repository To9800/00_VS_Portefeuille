require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const { donnees } = require("./tmj-commun.js");
const PORT = process.env.PORT || 8771, RAPIDE = !!process.env.RAPIDE, CAPT = process.env.CAPTURES || "";
if (CAPT) fs.mkdirSync(CAPT, { recursive: true });
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); };

const JEUX = {
  202701: ["ver", "silverstone", "[data-mj-ver]", ".ver-ov", ".ver-go", "__VER", "chargerJeuVer", "ouvrirVer", "__VER_C", () => window.__VER_SIM("bon", 40), null],
  202702: ["hibou", "djeddah", "[data-mj-hibou]", ".hib-ov", ".hib-go", "__HIB", "chargerJeuHibou", "ouvrirHibou", "__HIBOU_C", () => window.__HIB_SIM("bon", 7, 50), ["__HIB_PILOTE", "bon"]],
  202703: ["croquet", "melbourne", "[data-mj-croquet]", ".cq-ov", ".cq-go", "__CQ", "chargerJeuCroquet", "ouvrirCroquet", "__CROQUET_C", () => window.__CQ_SIM("humain", 7, 3), ["__CQ_PILOTE", "humain"]],
  202704: ["anneau", "suzuka", "[data-mj-anneau]", ".an-ov", ".an-go", "__AN", "chargerJeuAnneau", "ouvrirAnneau", "__ANNEAU_C", () => window.__AN_PILOTES.simuler(window.__AN_MOTEUR.M, "moyen", 7, 3600), ["__AN_PILOTE", "moyen"]],
  202705: ["montagnes", "miami", "[data-mj-montagnes]", ".mt-ov", ".mt-go", "__MT", "chargerJeuMontagnes", "ouvrirMontagnes", "__MONTAGNES_C", () => window.__MT_SIM("exact", 7, 60), ["__MT_PILOTE", "exact"]],
  202706: ["croiseur", "montreal", "[data-mj-croiseur]", ".cr-ov", ".cr-go", "__CR", "chargerJeuCroiseur", "ouvrirCroiseur", "__CROISEUR_C", () => window.__CR_SIM("bon", 7, 60), ["__CR_PILOTE", "bon"]],
  202707: ["coupdefeu", "bahrein", "[data-mj-coupdefeu]", ".cf-ov", ".cf-go", "__CF", "chargerJeuCoupDeFeu", "ouvrirCoupDeFeu", "__CF_C", () => window.__CF_SIM("bon", 7, 60), ["__CF_PILOTE", "bon"]],
  202708: ["fuite", "spa", "[data-mj-fuite]", ".fu-ov", ".fu-go", "__FU", "chargerJeuFuite", "ouvrirFuite", "__FU_C", () => window.__FU_SIM("bon", 7, 60), ["__FU_PILOTE", "bon"]],
  202709: ["traversee", "lasvegas", "[data-mj-traversee]", ".tr-ov", ".tr-go", "__TR", "chargerJeuTraversee", "ouvrirTraversee", "__TR_C", () => window.__TR_SIM("bon", 7, 60), ["__TR_PILOTE", "bon"]],
  202710: ["chocolaterie", "singapour", "[data-mj-cho]", ".cho-ov", ".cho-go", "__CHO", "chargerJeuChocolaterie", "ouvrirChocolaterie", "__CHO_C", () => window.__CHO_SIM("bon", 7, 60), ["__CHO_PILOTE", "bon"]],
  202711: ["grappin", "interlagos", "[data-mj-grappin]", ".grp-ov", ".grp-go", "__GRP", "chargerJeuGrappin", "ouvrirGrappin", "__GRP_C", () => window.__GRP_SIM("bon", 7, 60), ["__GRP_PILOTE", "bon"]] };
const MOIS = (process.env.MOIS ? process.env.MOIS.split(",") : Object.keys(JEUX)).map(Number);
const NOM_MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const CONTENU = t => ({ ico: "🎲", titre: "EXEMPLE " + t, but: "Ton but : EXEMPLE", ensemble: "Ensemble : EXEMPLE", accroche: "Accroche EXEMPLE.", regle: ["Règle EXEMPLE une.", "Règle EXEMPLE deux."], recompense: "EXEMPLE" });
const ETAT = { fait: false, jour: 22, scene: {}, ligne: ["EXEMPLE ligne une."], compteurs: [{ ico: "⏱️", lib: "EXEMPLE", val: "—" }],
  commun: { ico: "🤝", lib: "EXEMPLE commun", val: 125, objectif: 600, reussi: false, paliers: [200, 400, 600] }, tableau: [{ nom: "Clément", val: 70, txt: "EXEMPLE 70" }] };
const REC = { trophee: { ico: "🎲", nom: "EXEMPLE" }, titre: "EXEMPLE", objet: ["plaque", "epice"] };
/** un instant donné à l'heure de Paris (aaaa, mm, jj, hh, mn) → Date (heure d'hiver ou d'été, comme à Paris) */
/* Test (16/12/2026, Théo : « je peux pas voir l'incursion malgré le fait d'avoir la petite annonce en haut ») · 🌀 en vue joueur simulée au 22/01/2027
   (admin), le grand jeu ne se lance pas (il vient du serveur) : sa carte propose « 🌀 Voir le décor », qui revient au réel et ouvre l'aperçu du mois,
   incursion montrée ; le jeu ouvert depuis l'aperçu affiche « Une faille s'est ouverte » et charge le décor. Avant le 22 : pas de bouton.
   Un joueur (rôle perso) : jamais de bouton, et incVoirApercu ne fait rien. Lancer : PORT=8771 node outils-tests/tincursions-sim.js (CAPTURES=dossier) */
async function ouvrirSim(b, o) {
  const ctx = await b.newContext({ viewport: { width: o.w || 390, height: 844 }, deviceScaleFactor: 1, serviceWorkers: "block", hasTouch: true, colorScheme: o.sombre ? "dark" : "light" });
  const p = await ctx.newPage(), err = [], fichiers = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  p.on("request", r => { const u = r.url(); if (/\/js\/incursions\//.test(u)) fichiers.push(u.replace(/^.*\/js\//, "js/").replace(/\?.*$/, "")); });
  await p.clock.setFixedTime(new Date("2026-12-16T19:30:00Z"));
  const sess = o.session || { role: "admin" };
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"), rep = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    if (c.action === "mj" && c.op === "apercu") { const A = JEUX[c.mois]; return rep({ ok: true, mois: c.mois, id: A[0], univers: A[1], type: A[0], contenu: CONTENU(A[0]), recompense: REC, apercu: true, jour: c.jour || 1, fin: 31, etat: ETAT }); }
    if (c.action === "mj") return rep({ ok: true, ouvert: false });
    if (Object.values(JEUX).some(A => A[0] === c.action)) return rep({ ok: true, ouvert: true, mois: 202701, coups: [], parties: [], tableau: [], fantomes: [], record: 0 });
    if (c.action === "tresors") return rep({ ok: true, tresors: [], trouves: [], total: 0 });
    rep(["tickets", "avent", "bug", "mouchard", "semaine", "jeux", "awards", "voteNoel", "photo"].includes(c.action) ? { ok: true, ouvert: false } : donnees(sess, 202611)); });
  await p.addInitScript(([cache, sim, adm]) => { if (sessionStorage.getItem("versus.testInit")) return; sessionStorage.setItem("versus.testInit", "1");
    ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.q3dAffichette", "versus.ecurieTeaser", "versus.saison1", "versus.portraitOu", "versus.avent2027Vu"].forEach(k => localStorage.setItem(k, "1"));
    for (let m = 202612; m <= 202712; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjFin." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); localStorage.setItem("versus.incNotif." + m, "1"); }
    localStorage.setItem("versus.exclVus", "[]"); localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.cache", cache);
    localStorage.setItem("versus.podMode", "jeux"); localStorage.setItem("versus.jxOnglet", "jouer");
    if (adm) sessionStorage.setItem("versus.adminOn", "1");
    if (sim) { localStorage.setItem("versus.dateSim", sim); if (adm) localStorage.setItem("versus.vueJoueur", "1"); }
    window.VER_SON_OFF = true; }, [JSON.stringify(donnees(sess, 202611)), o.sim || "", sess.role === "admin"]);
  await p.goto("http://localhost:" + PORT + "/index.html#trophees");
  await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 });
  await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles:not(.mj-apercu), .ba, .nvs, .ere-voile, .av-ov").forEach(x => x.remove()));
  return { ctx, p, err, fichiers };
}
const allerJouer = async p => { await p.evaluate(() => { try { if (typeof allerOnglet === "function") allerOnglet("trophees"); } catch (e) { } const b = document.querySelector('[data-pod-mode="jeux"]'); if (b && b.getAttribute("aria-pressed") !== "true") b.click(); const j = document.querySelector('[data-jx-onglet="jouer"]'); if (j) j.click(); }); await p.waitForTimeout(800); };
(async () => {
  const b = await chromium.launch();
  /* 1. avant le 22 : pas de bouton */
  { const o = await ouvrirSim(b, { sim: "2027-01-21" }); await allerJouer(o.p);
    const v = await o.p.evaluate(() => ({ carte: !!document.querySelector(".jxf-grand"), bouton: !!document.querySelector("[data-jx-incap]"), sim: typeof simulation === "function" && simulation() }));
    ok(v.carte && v.sim && !v.bouton, "21/01/2027 (vue joueur simulée) : la carte du grand jeu, sans « 🌀 Voir le décor »", v);
    ok(!o.fichiers.length, "21/01 : aucun fichier d'incursion chargé", o.fichiers); ok(!o.err.length, "21/01 : 0 erreur JS", o.err); await o.ctx.close(); }
  /* 2. le 22 : le bouton, puis l'aperçu, puis le décor dans le jeu */
  { const o = await ouvrirSim(b, { sim: "2027-01-22", sombre: true }); await allerJouer(o.p);
    const v = await o.p.evaluate(() => { const c = document.querySelector(".jxf-grand"); return { bouton: !!document.querySelector("[data-jx-incap]"), texte: c ? c.innerText : "" }; });
    ok(v.bouton && /décor se voit dans l'aperçu/.test(v.texte), "22/01/2027 (vue joueur simulée) : « 🌀 Voir le décor » sur la carte du grand jeu", v);
    if (CAPT) { await o.p.evaluate(() => document.querySelector(".jxf-grand").scrollIntoView({ block: "center" })); await o.p.waitForTimeout(300); await o.p.screenshot({ path: path.join(CAPT, "1-carte-simulee-22-janvier.png") }); }
    await Promise.all([o.p.waitForEvent("load", { timeout: 20000 }), o.p.click("[data-jx-incap]")]);
    await o.p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 });
    const ap = await o.p.waitForSelector(".mj-apercu [data-mj-ver]", { timeout: 15000 }).then(() => true, () => false);
    const etat = await o.p.evaluate(() => ({ sim: simulation(), dateSim: localStorage.getItem("versus.dateSim"), vue: localStorage.getItem("versus.vueJoueur"), incAp: sessionStorage.getItem("versus.incAp"), reste: sessionStorage.getItem("versus.incOuvrir"), bouton: (document.querySelector(".mj-apercu [data-gj-inc]") || {}).textContent || "" }));
    ok(ap && !etat.sim && !etat.dateSim && !etat.vue && etat.incAp === "1" && !etat.reste && /montrée/.test(etat.bouton), "après « Voir le décor » : retour au réel, l'aperçu de janvier s'ouvre seul, interrupteur 🌀 « montrée »", etat);
    if (ap) { await o.p.evaluate(() => document.querySelector(".mj-apercu [data-mj-ver]").scrollIntoView({ block: "center" })); await o.p.click(".mj-apercu [data-mj-ver]");
      await o.p.waitForSelector(".ver-ov .ver-go", { timeout: 15000 }).catch(() => {}); await o.p.waitForTimeout(1500);
      const j = await o.p.evaluate(() => ({ phrase: (document.querySelector(".inc-accueil") || {}).textContent || "", charge: !!(window.INCURSIONS && window.INCURSIONS[202701]) }));
      ok(/faille s'est ouverte/i.test(j.phrase) && j.charge, "le ver ouvert depuis l'aperçu : « Une faille s'est ouverte » et le décor chargé", j);
      ok(o.fichiers.every(f => f === "js/incursions/202701.js"), "seul le décor de janvier est chargé", o.fichiers);
      if (CAPT) await o.p.screenshot({ path: path.join(CAPT, "2-ver-avec-incursion.png") }); }
    ok(!o.err.length, "22/01 : 0 erreur JS", o.err); await o.ctx.close(); }
  /* 2 bis (Théo, 17/12/2026 : « un vrai bug », le texte du grand jeu écrasé en une colonne d'une lettre par « 🌀 Voir le décor ») : à 390 et 360 px,
     clair et sombre, chaque carte de 🎮 Jouer avec un bouton (grand jeu, photo, fouille, enquête, orientation) garde un texte d'au moins 120 px de large */
  for (const [w, sombre, jour] of [[390, false, "2027-02-22"], [390, true, "2027-02-22"], [360, false, "2027-02-22"], [360, true, "2027-01-22"], [360, false, "2027-02-10"]]) {
    const o = await ouvrirSim(b, { sim: jour, sombre, w }); await allerJouer(o.p);
    const c = await o.p.evaluate(() => [...document.querySelectorAll("#v-trophees .jxf-zone .jxf")].filter(s => s.querySelector(".jxf-t")).map(s => { const t = s.querySelector(".jxf-t").getBoundingClientRect(), bt = s.querySelector(".jxf-l > .jxf-b, li > .jxf-b");
      const q = bt ? bt.getBoundingClientRect() : null; return { nom: (s.querySelector(".jxf-h b, .jxf-t b") || {}).textContent, l: Math.round(t.width), h: Math.round(t.height), bt: q ? Math.round(q.width) : 0, sort: q ? q.right > innerWidth + 1 || q.left < 0 : false }; }));
    ok(c.length >= 3 && c.some(x => /grand jeu/.test(x.nom)) && c.every(x => x.l > 120 && x.h < 200 && !x.sort), w + " px" + (sombre ? " sombre" : "") + ", " + jour + " : chaque carte garde un texte de plus de 120 px (bouton à côté ou dessous, jamais hors écran)", c);
    ok(!o.err.length, w + " px, " + jour + " : 0 erreur JS", o.err); await o.ctx.close(); }
  /* 3. un joueur : jamais de bouton, incVoirApercu sans effet */
  { const o = await ouvrirSim(b, { session: { role: "perso", nom: "Kévin" } }); await allerJouer(o.p);
    const v = await o.p.evaluate(() => { const av = location.href; incVoirApercu(202701); return { bouton: !!document.querySelector("[data-jx-incap]"), incAp: sessionStorage.getItem("versus.incAp"), ouvrir: sessionStorage.getItem("versus.incOuvrir"), meme: location.href === av }; });
    await o.p.waitForTimeout(800);
    ok(!v.bouton && !v.incAp && !v.ouvrir, "un joueur : pas de bouton, incVoirApercu ne fait rien", v); ok(!o.err.length, "joueur : 0 erreur JS", o.err); await o.ctx.close(); }
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
