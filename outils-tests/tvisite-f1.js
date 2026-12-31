/* Test v21.38 (Théo, 01/12/2026) · 📺 Visite et 🛸 Survol avec les F1 + traînée 3D derrière chaque F1 en course.
   Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/tvisite-f1.js   (PORT=…, CAPTURES=dossier, AVANT=chemin d'un ancien piste.js pour comparer les images/s)
   Fausses données uniquement (serveur Google intercepté) ; trésor INVENTÉ (aucune vraie énigme, aucune cachette).
   Vérifie (OUI/NON) :
   1. appli, 390 px (clair, sombre) et ordinateur 1280 px : en 📺 Visite, les F1 sont sur la piste (api.voitures(), voitures à l'écran) et leurs têtes les suivent ;
      aucune tête ne passe sur l'énigme, le joystick ou les boutons (ce qui est au centre de ces éléments, c'est bien eux) ;
   2. 🛸 Survol guidé : les F1 restent visibles pendant tout le survol ;
   3. recherche de trésor active (inventée) : F1 et têtes au garage ; en pause : elles reviennent ; même chose en plein écran (.recherche) ;
   4. piste.js seule, course en 🚁 poursuite : traînée 3D présente pendant la course (Noël et Dune, complet et léger ; léger plus court, sans halo),
      repliée à l'arrêt, absente avec « réduire les animations », absente en Visite (voitures à l'arrêt) ; traînée de l'écurie (Sabre) gardée ;
   5. fluidité : images/s et temps de calcul par image avec la traînée, comparés à l'ancien piste.js (AVANT) sur la même machine ;
   6. 0 erreur JS. */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const CAP = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "visite-f1"), AVANT = process.env.AVANT || "";
try { fs.mkdirSync(CAP, { recursive: true }); } catch (e) { /* déjà là */ }
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 97, genere: "2026-12-03T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202611, 1000, 0.01), ligne(202612, 1010, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202611, 0.01], [202612, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: { "Kévin": { equip: { trainee: "ruban", finition: "lisblanc", numero: 44 } } }, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const ARGS = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"];
/** état de la Visite : voitures montrées, voitures à l'écran, têtes visibles, têtes qui passent SUR un élément d'interface */
const etat = p => p.evaluate(() => {
  const a = GP_INST && GP_INST.api, pi = document.getElementById("gp-piste");
  const vis = e => { if (!e || e.hidden) return false; const s = getComputedStyle(e); if (s.display === "none" || s.visibility === "hidden" || +s.opacity === 0) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const tetes = [...document.querySelectorAll("#gp-piste .gp-t3")].filter(e => vis(e) && vis(e.closest(".gp-tags3")));
  const ui = [...document.querySelectorAll("#gp-piste :is(.gp-enigme, .gp-tresor-appel, .p3-joy, .gp-sel, .gp-outils, button), .gp-plein :is(.gpp-bar button, .gp-enigme, .p3-joy)")].filter(vis);
  // une tête ne doit jamais passer DEVANT un élément d'interface : au centre de chaque élément, c'est lui (ou son contenu) qui est touché
  const dessus = ui.filter(u => { const r = u.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return false; const h = document.elementFromPoint(x, y); return h && h.closest(".gp-t3"); }).map(u => u.className || u.tagName);
  const aEcran = a ? D.personnes.filter(x => { const e = a.ecran(x.nom); return e && e.vis; }).length : 0;
  return { mode: a && a.mode(), voit: a && a.voitures ? a.voitures() : null, aEcran, tetes: tetes.length, dessus, vue: pi && [...pi.classList].filter(c => /^vue-/.test(c)).join(","), survol: !!(a && a.survolEnCours && a.survolEnCours()),
    debord: document.documentElement.scrollWidth > innerWidth + 1 };
});
(async () => {
  const b = await chromium.launch({ args: ARGS }), ko = [], ok = (c, t) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t); }, errs = [];
  // ---------- 1 à 3 : dans l'appli ----------
  for (const [w, h, sombre, nom] of [[390, 844, false, "téléphone clair"], [390, 844, true, "téléphone sombre"], [1280, 800, false, "ordinateur"]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block", colorScheme: sombre ? "dark" : "light", hasTouch: w < 900, isMobile: w < 900 }), p = await ctx.newPage(), err = [];
    p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
    await p.clock.setFixedTime(new Date("2026-12-03T10:00:00"));
    await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
      r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : ["tickets", "mj", "avent", "ecurie"].includes(c.action) ? { ok: true } : donnees({ role: "perso", nom: "Kévin" })) }); });
    await p.addInitScript(() => { if (sessionStorage.getItem("init")) return; sessionStorage.setItem("init", "1");
      ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.saison1", "versus.q3dAffichette", "versus.tresorAide", "versus.ecurieTeaser", "versus.aideVue.visite", "versus.aideVisite"].forEach(k => localStorage.setItem(k, "1"));
      localStorage.setItem("versus.apercuVu26", "1"); localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.gpVu.2026", "202612"); });
    await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(2000);
    await p.evaluate(async () => { document.querySelectorAll(".revel,.regles,.tuto,.ba,.ecu-rev,.av-ov").forEach(x => x.remove()); ETAT.podium = "gp"; GP_ETAPE = null; ETAT.gp2d = "0"; ETAT.gpVue3 = "visite"; garder(); allerA("trophees"); rendreTrophees();
      await new Promise(r => setTimeout(r, 1500)); if (GP_INST && GP_INST.api.enCours()) { const x = document.getElementById("gp-fin"); if (x) x.click(); } choisirVueGP("visite"); });
    await p.waitForTimeout(2500);
    const tag = " (" + nom + ")";
    // 1. Visite
    const v = await etat(p);
    ok(v.mode === "helico" && /vue-visite/.test(v.vue) && v.voit === true && v.aEcran >= 3, "📺 Visite : les F1 sont sur la piste (" + v.aEcran + "/5 à l'écran)" + tag);
    ok(v.tetes >= 3 && !v.dessus.length && !v.debord, "📺 Visite : " + v.tetes + " têtes suivent leur F1, aucune ne passe sur l'énigme, le joystick ou un bouton, rien ne déborde" + tag + (v.dessus.length ? " " + JSON.stringify(v.dessus) : ""));
    await p.screenshot({ path: path.join(CAP, "visite-" + nom.replace(/ /g, "-") + ".png") });
    // zoom de près : joystick visible, toujours rien dessous
    await p.evaluate(() => { const a = GP_INST.api, pi = document.getElementById("gp-piste"), t = a.T; a.viser([t.X[0], t.Z[0]], .3); });
    await p.waitForTimeout(1200); const vz = await etat(p);
    ok(vz.voit === true && !vz.dessus.length, "📺 Visite de près (joystick) : F1 garées visibles, aucune tête sur l'interface" + tag + (vz.dessus.length ? " " + JSON.stringify(vz.dessus) : ""));
    await p.screenshot({ path: path.join(CAP, "visite-pres-" + nom.replace(/ /g, "-") + ".png") });
    // 2. Survol guidé
    await p.evaluate(() => { GP_INST.api.viser(null, 1); GP_INST.api.survol(9000); }); await p.waitForTimeout(3500);
    const s1 = await etat(p); await p.screenshot({ path: path.join(CAP, "survol-" + nom.replace(/ /g, "-") + ".png") }); await p.waitForTimeout(2500); const s2 = await etat(p);
    ok(s1.survol && s2.survol && s1.voit === true && s2.voit === true && s1.aEcran + s2.aEcran >= 1 && !s1.dessus.length && !s2.dessus.length, "🛸 Survol guidé : les F1 restent sur la piste pendant tout le survol (" + s1.aEcran + " puis " + s2.aEcran + " à l'écran)" + tag);
    await p.evaluate(() => GP_INST.api.arreterSurvol()); await p.waitForTimeout(600);
    // 3. recherche de trésor INVENTÉE : active → garage ; pause → retour
    await p.evaluate(() => { const ci = document.getElementById("gp-piste").dataset.circuit;
      TRESORS = { l: [{ circuit: ci, chrono: true, lance: true, actif: true, depuis: Date.now(), cumul: 0, enigme: "Énigme inventée pour le test.", chercheurs: [] }], trouves: [], total: 0, decal: 0 }; poserTresorDOM(document); });
    await p.waitForTimeout(1200); const r1 = await etat(p);
    ok(r1.voit === false && r1.aEcran === 0 && r1.tetes === 0, "🔍 recherche de trésor en cours : F1 et têtes rentrées au garage (rien ne cache l'objet ni ne sert de repère)" + tag);
    await p.evaluate(() => { const t = TRESORS.l[0]; t.actif = false; poserTresorDOM(document); }); await p.waitForTimeout(1200); const r2 = await etat(p);
    ok(r2.voit === true && r2.aEcran >= 1, "⏸️ recherche en pause : les F1 reviennent sur la piste" + tag);
    if (w < 900) { // plein écran pendant la recherche
      await p.evaluate(() => { ouvrirPleinGP(saisonCourante()); }); await p.waitForTimeout(1500);
      const pl0 = await etat(p);
      await p.evaluate(() => { const t = TRESORS.l[0]; t.actif = true; t.depuis = Date.now(); poserTresorDOM(document); }); await p.waitForTimeout(1500);
      const pl1 = await etat(p), rech = await p.evaluate(() => !!document.querySelector(".gp-plein.recherche, .gp-plein:has(.gp-enigme.actif)"));
      ok(pl0.voit === true && !pl0.dessus.length && rech && pl1.voit === false && pl1.tetes === 0, "plein écran : F1 en Visite, puis au garage pendant la recherche (.recherche)" + tag);
      await p.evaluate(() => { const t = TRESORS.l[0]; t.actif = false; poserTresorDOM(document); }); await p.waitForTimeout(1200);
      await p.screenshot({ path: path.join(CAP, "plein-visite-" + nom.replace(/ /g, "-") + ".png") });
      await p.evaluate(() => { const x = document.querySelector(".gpp-fermer"); if (x) x.click(); }); await p.waitForTimeout(500); }
    // 🚁 Hélico : la course se regarde toujours, rien ne change
    await p.evaluate(() => { TRESORS = { l: [], trouves: [], total: 0, decal: 0 }; poserTresorDOM(document); choisirVueGP("poursuite"); }); await p.waitForTimeout(1200);
    const hp = await etat(p); ok(hp.mode === "poursuite" && hp.voit === true, "🚁 Hélico : inchangé (voitures et têtes)" + tag);
    ok(!err.length, "0 erreur JS" + tag + " " + JSON.stringify(err.slice(0, 3)));
    errs.push(...err); await ctx.close();
  }
  // ---------- 4 et 5 : piste.js seule, la traînée 3D ----------
  const VS = ["A", "B", "C", "D", "E"].map((n, k) => ({ nom: n, couleur: ["#4C9AFF", "#8A1E3C", "#3DDC97", "#FFC000", "#B48CFF"][k] }));
  VS[1].trainee = "sabre"; VS[2].trainee = "arcenciel"; VS[2].finition = "or"; VS[3].finition = "neon";
  const Z = { A: 0, B: 0, C: 0, D: 0, E: 0 }, ARR = { A: 25, B: 24.6, C: 24.2, D: 23.8, E: 23.4 };
  async function piste(o) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 520 }, deviceScaleFactor: 1, hasTouch: true, reducedMotion: o.reduit ? "reduce" : "no-preference" }), q = await ctx.newPage(), e5 = [];
    q.on("pageerror", e => e5.push(e.message));
    if (o.avant) await q.route("**/piste.js", r => r.fulfill({ contentType: "application/javascript", body: fs.readFileSync(AVANT, "utf8") }));
    await q.goto("http://localhost:" + PORT + "/version.js");
    await q.evaluate(l => { document.body.innerHTML = '<div id="b" style="width:390px;height:520px;position:relative"></div>'; window.VERSUS_LEGER = l; window.__ms = 0; window.__k = 0;
      const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = f => raf(t => { const t0 = performance.now(); f(t); window.__ms += performance.now() - t0; window.__k++; }); }, !!o.leger);
    await q.addScriptTag({ url: "http://localhost:" + PORT + "/piste.js" });
    await q.evaluate(([o, VS, Z]) => { window.__n = 0; window.__tr = []; window.__a = Piste.monter(document.getElementById("b"), { circuit: o.circuit, effets: true, camera: o.cam || "poursuite", sansVoitures: false, voitures: VS, focus: "B", tour: 25, pts: Z,
      image: a => { window.__n++; if (a.trainee) window.__tr.push(a.trainee()); } }); }, [o, VS, Z]);
    return { ctx, q, e5 };
  }
  const course = (q, d) => q.evaluate(([Z, A, d]) => { window.__tr = []; __a.jouer(Z, A, d); }, [Z, ARR, d]);
  const mesure = async (q, ms) => { const n0 = await q.evaluate(() => [__n, __ms, __k]); await q.waitForTimeout(ms); const n1 = await q.evaluate(() => [__n, __ms, __k]);
    return { ips: Math.round((n1[0] - n0[0]) / (ms / 1000) * 10) / 10, ms: Math.round((n1[1] - n0[1]) / Math.max(1, n1[2] - n0[2]) * 100) / 100 }; };
  const TR = {};
  for (const [nomC, circuit] of [["Noël", "abudhabi"], ["Dune", "silverstone"]]) for (const leger of [false, true]) {
    const { ctx, q, e5 } = await piste({ circuit, leger });
    await q.waitForTimeout(800); const repos = await q.evaluate(() => __a.trainee());
    await course(q, 60000); await q.waitForTimeout(2500); const m = await mesure(q, 4000);
    const pendant = await q.evaluate(() => ({ max: Math.max(0, ...__tr), moy: __tr.length ? __tr.reduce((s, x) => s + x, 0) / __tr.length : 0, eq: __a.equipes().map(x => x.trainee) }));
    if (!leger) await q.screenshot({ path: path.join(CAP, "trainee-" + circuit + ".png") });
    await q.evaluate(() => __a.suspendre(true));   // ⏸ : les voitures ralentissent, la traînée se replie (3D logicielle lente : on attend jusqu'à 15 s)
    await q.waitForFunction(() => __a.trainee() === 0, null, { timeout: 15000, polling: 250 }).catch(() => {}); const arret = await q.evaluate(() => __a.trainee());
    TR[nomC + (leger ? " léger" : " complet")] = { repos, max: pendant.max, arret, ...m };
    ok(repos === 0 && pendant.max > 0 && arret === 0 && pendant.eq[1] === "sabre", "🏎️ " + nomC + (leger ? " (léger)" : " (complet)") + " : traînée 3D pendant la course (" + pendant.max + " sommets), aucune sur la grille ni course en pause (" + repos + " / " + arret + "), traînée d'écurie gardée (Sabre)");
    errs.push(...e5); await ctx.close();
  }
  ok(TR["Noël léger"].max < TR["Noël complet"].max && TR["Dune léger"].max < TR["Dune complet"].max, "qualité légère : traînée plus courte et sans halo (" + TR["Noël léger"].max + " sommets contre " + TR["Noël complet"].max + ")");
  { const { ctx, q, e5 } = await piste({ circuit: "abudhabi", reduit: true }); await course(q, 8000); await q.waitForTimeout(2000);
    const r = await q.evaluate(() => ({ max: Math.max(0, ...__tr), enCours: __a.enCours() }));
    ok(r.max === 0, "« réduire les animations » : aucune traînée (" + r.max + " sommets)"); errs.push(...e5); await ctx.close(); }
  { const { ctx, q, e5 } = await piste({ circuit: "abudhabi", cam: "helico" }); await q.evaluate(() => __a.survol(8000)); await q.waitForTimeout(3000);
    const r = await q.evaluate(() => ({ max: Math.max(0, ...__tr), voit: __a.voitures() })); await q.screenshot({ path: path.join(CAP, "survol-piste-seule.png") });
    ok(r.voit === true && r.max === 0, "Visite / Survol : F1 garées, sans traînée (elles ne roulent pas)"); errs.push(...e5); await ctx.close(); }
  // 5. fluidité : la même course avec l'ancien piste.js (AVANT) et le nouveau, plusieurs essais, médianes
  if (AVANT && fs.existsSync(AVANT)) {
    const med = l => l.slice().sort((x, y) => x - y)[Math.floor(l.length / 2)], R = { avant: { ips: [], ms: [] }, apres: { ips: [], ms: [] } };
    for (let k = 0; k < 3; k++) for (const quoi of ["avant", "apres"]) { const { ctx, q, e5 } = await piste({ circuit: "silverstone", avant: quoi === "avant" });
      await course(q, 60000); await q.waitForTimeout(2000); const m = await mesure(q, 4000); R[quoi].ips.push(m.ips); R[quoi].ms.push(m.ms); errs.push(...e5); await ctx.close(); }
    const A = { ips: med(R.avant.ips), ms: med(R.avant.ms) }, P = { ips: med(R.apres.ips), ms: med(R.apres.ms) };
    console.log("· images/s (Dune, course en poursuite, 390 px, 3D logicielle) : avant " + R.avant.ips.join(" / ") + " · après " + R.apres.ips.join(" / ") + " ; calcul par image : avant " + R.avant.ms.join(" / ") + " ms · après " + R.apres.ms.join(" / ") + " ms");
    ok(P.ips >= A.ips * .85 && P.ms <= A.ms * 1.25 + .5, "fluidité : pas de baisse notable avec la traînée (médianes : " + A.ips + " → " + P.ips + " images/s, " + A.ms + " → " + P.ms + " ms de calcul par image)");
  } else console.log("(AVANT non donné : pas de comparaison des images/s)");
  console.log("· traînée (sommets max / ips / ms) : " + Object.entries(TR).map(([k, x]) => k + " " + x.max + " / " + x.ips + " / " + x.ms).join(" · "));
  ok(!errs.length, "0 erreur JS (piste seule) " + JSON.stringify(errs.slice(0, 3)));
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
