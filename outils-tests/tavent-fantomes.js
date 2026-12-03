/* Test (02/12/2026, décision de Théo) · 👻 Avent v21.64 (serveur V124) : FANTÔMES de la luge et des cadeaux du traîneau.
   Deux fantômes au plus : le mien (mon record, gardé sur le téléphone) et celui du 1er du classement de ce jeu (envoyé par le serveur, en doré avec son prénom).
   Fausses données uniquement (serveur Google intercepté). Serveur local ouvert : python3 -m http.server 8771 &  puis  node outils-tests/tavent-fantomes.js
   (PORT=… pour un autre port, CAPTURES=… pour le dossier des captures)
   Vérifie : l'enregistrement s'arrête à 3 minutes (1 800 positions) ; le tracé part au serveur avec le record ; mon fantôme est rejoué à la partie suivante ;
   le fantôme du 1er vient du serveur (prénom, doré) ; un seul fantôme quand je suis le 1er ; tout est oublié à la remise à zéro ; rien en aperçu admin ni en
   simulation ; les autres jeux n'ont pas de fantôme ; fluidité (images/s avec et sans fantômes, coût du dessin) ; captures à 390 px en clair et en sombre ; 0 erreur JS. */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "avent-fantomes");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 87, genere: "2026-12-19T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const MOI = "Clément", JOUEUR = { role: "perso", nom: MOI }, CASE = { cadeaux: 2, luge: 19 }, RP = 1796300000000;
const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_", coder = l => l.map(v => B64[v >> 6] + B64[v & 63]).join("");
const traceOr = (x0, n) => coder(Array.from({ length: n }, (_, i) => Math.max(0, Math.min(320, Math.round(x0 + 90 * Math.sin(i / 12))))));
const ko = [], ok = (c, m) => { console.log((c ? "OUI " : "NON ") + m); if (!c) ko.push(m); };

async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  if (o.horloge !== false) await p.clock.install({ time: new Date("2026-12-19T19:00:00") }); else await p.clock.setFixedTime(new Date("2026-12-19T19:00:00"));
  const S = { repart: RP, envois: [], demandes: [], fant: {}, moi: {} };
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "aventCase") return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, accepte: true, ouvert: true, mes: {}, repart: S.repart }) });
    if (c.action === "avent") { let rep;
      if (c.op === "fantome") { S.demandes.push(c.jeu); rep = { ok: true, jeu: c.jeu, fantome: S.fant[c.jeu] || null, moi: !!S.moi[c.jeu], repart: S.repart }; }
      else if (c.op === "score") { S.envois.push(c); rep = { ok: true, ouvert: true, mes: { [c.jeu]: c.score }, repart: S.repart }; }
      else rep = { ok: true, ouvert: true, mes: {}, cases: Array.from({ length: 19 }, (_, i) => i + 1), mesEssais: {}, repart: S.repart };
      return r.fulfill({ contentType: "application/json", body: JSON.stringify(rep) }); }
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : donnees(JOUEUR)) }); });
  await p.addInitScript(rp => { for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1"]) { const [a, v] = k.split(":"); localStorage.setItem("versus." + a, v); }
    if (!localStorage.getItem("versus.avent")) { localStorage.setItem("versus.avent", JSON.stringify(Array.from({ length: 19 }, (_, i) => i + 1))); localStorage.setItem("versus.aventRepart", String(rp)); } }, RP);
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 });
  if (o.horloge !== false) await p.clock.runFor(4000); else await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelectorAll(".tuto").forEach(x => x.remove()));
  return { ctx, p, err, S };
}
const fermer = p => p.evaluate(() => document.querySelectorAll(".av-case").forEach(x => { if (x.jeu) x.jeu.stop(); x.remove(); }));
const ouvrir = async (p, id) => { await fermer(p); await p.evaluate(n => { ouvrirAvent(); ouvrirCaseAvent(n); }, CASE[id]); await p.clock.runFor(1500); };
/** une partie pilotée : t secondes de jeu, sans jamais perdre (luge : piste dégagée ; cadeaux : vies remises), la luge ou la hotte qui ondule */
const jouer = (p, id, t, finir, ph) => p.evaluate(([id, t, finir, ph]) => { const h = document.querySelector(".av-case").jeu, G = h.etat(), J = JEUX_AVENT[id]; G.son = () => { };
  for (let k = 0; G.t < t && !G.fin; k++) { const x = 160 + 110 * Math.sin(G.t / 2 + ph); J.toucher(G, x, 300, "move"); avPas(J, G, 1 / 60); if (id === "luge") G.s.o = []; else { G.vies = 3; G.inv = 0; } }
  if (finir) G.finir(); return { t: G.t, n: G.trace ? G.trace.length : -1, fin: G.fin }; }, [id, t, finir, ph || 0]);

(async () => {
  const b = await chromium.launch();
  // ---------------- 1 · la luge : enregistrement, envoi, mon fantôme, le fantôme du 1er ----------------
  { const { p, err, S, ctx } = await page(b, {});
    S.fant.luge = { nom: "Kévin", score: 99999, t: traceOr(160, 1800) };
    await ouvrir(p, "luge");
    const leg0 = await p.evaluate(() => { const z = document.querySelector(".av-case .avj-fant"); return z ? { t: z.querySelector(".avj-fant-q").textContent, h: z.hidden } : null; });
    ok(leg0 && !leg0.h && leg0.t === "👑 Kévin (1er)" && S.demandes.includes("luge"), "luge, avant la 1re partie : le fantôme du 1er vient du serveur, légende « 👑 Kévin (1er) » " + JSON.stringify(leg0));
    await p.click(".av-case [data-avj='go']"); await p.clock.runFor(100);
    const g1 = await p.evaluate(() => { const G = document.querySelector(".av-case").jeu.etat(); return { f: (G.fants || []).map(f => ({ moi: !!f.moi, or: !!f.or, nom: f.nom || "", n: f.tr.length })), tr: Array.isArray(G.trace) }; });
    ok(g1.tr && g1.f.length === 1 && g1.f[0].or && g1.f[0].nom === "Kévin" && g1.f[0].n === 1800, "1re partie : un seul fantôme (le 1er, doré, Kévin), je n'ai pas encore de record " + JSON.stringify(g1));
    let r = await jouer(p, "luge", 100, false);
    ok(r.n === 1000 || r.n === 1001, "à 100 s de jeu : 1 000 positions notées (10 par seconde) " + r.n);
    r = await jouer(p, "luge", 200, false);
    ok(r.n === 1800, "à 200 s de jeu : l'enregistrement s'est arrêté à 3 minutes (1 800 positions) " + r.n);
    const tr0 = await p.evaluate(() => { const G = document.querySelector(".av-case").jeu.etat(); return Array.from(G.trace); });
    ok(tr0.every(v => Number.isInteger(v) && v >= 0 && v <= 320), "positions : des entiers de 0 à 320 (arrondis, compacts)");
    await jouer(p, "luge", 200, true); await p.clock.runFor(3000);
    const env = S.envois.filter(c => c.jeu === "luge").pop(), loc = await p.evaluate(() => ({ F: JSON.parse(localStorage.getItem("versus.aventFantomes") || "{}"), R: recordsAvent() }));
    ok(env && typeof env.trace === "string" && env.trace.length === 3600 && env.trace === coder(tr0) && env.repart === RP, "le record part au serveur avec son tracé (3 600 caractères) et la remise à zéro en cours " + (env ? env.trace.length : "aucun envoi"));
    ok(loc.F.luge && loc.F.luge.s === loc.R.luge && loc.F.luge.t === coder(tr0), "mon fantôme est gardé sur le téléphone avec mon record " + (loc.F.luge ? loc.F.luge.s : "rien"));
    const leg1 = await p.evaluate(() => document.querySelector(".av-case .avj-fant .avj-fant-q").textContent);
    ok(leg1 === "👻 ton record · 👑 Kévin (1er)", "après la partie, la légende annonce les deux fantômes : « " + leg1 + " »");
    await p.click(".av-case [data-avj='go']"); await p.clock.runFor(50);
    const g2 = await p.evaluate(() => { const G = document.querySelector(".av-case").jeu.etat(); return (G.fants || []).map(f => ({ moi: !!f.moi, or: !!f.or, n: f.tr.length, x0: f.tr[0], x500: f.tr[500] })); });
    ok(g2.length === 2 && g2[0].moi && g2[0].n === 1800 && g2[0].x500 === tr0[500] && g2[1].or, "partie suivante : mon fantôme (mon record) est rejoué, avec celui du 1er " + JSON.stringify(g2));
    { const pos = await p.evaluate(() => { const G = document.querySelector(".av-case").jeu.etat(); return [avFantPos(G.fants[0].tr, 50).x, avFantPos(G.fants[0].tr, 50.05).x, avFantPos(G.fants[0].tr, 180.1), avFantPos(G.fants[0].tr, 190)]; });
      ok(pos[0] === tr0[500] && Math.abs(pos[1] - (tr0[500] + tr0[501]) / 2) < 1e-9 && pos[2] && pos[2].a < 1 && pos[3] === null, "le fantôme suit son tracé (interpolé entre deux positions), puis s'efface à la fin des 3 minutes " + JSON.stringify(pos)); }
    // captures à 390 px (luge, clair) : 2 s de jeu, la légende et les étiquettes visibles
    await jouer(p, "luge", 3, false, 3.6); await p.clock.runFor(40);
    await p.evaluate(() => document.querySelector(".av-case .avj").scrollIntoView({ block: "center" }));
    await p.screenshot({ path: DOSSIER + "/luge-fantomes-clair.png" });
    // 1er = moi : un seul fantôme
    S.fant.luge = { nom: MOI, score: 77, t: traceOr(100, 900) }; S.moi.luge = true;
    await p.evaluate(() => { AV_FANT_T = {}; }); await p.evaluate(() => chargerFantomeAvent("luge")); await p.clock.runFor(1000);
    await jouer(p, "luge", 1, true); await p.clock.runFor(500); await p.click(".av-case [data-avj='go']"); await p.clock.runFor(50);
    const g3 = await p.evaluate(() => { const G = document.querySelector(".av-case").jeu.etat(); return { f: (G.fants || []).map(f => ({ moi: !!f.moi, or: !!f.or })), leg: avLegendeFantomes(G.fants) }; });
    ok(g3.f.length === 1 && g3.f[0].moi && !g3.f[0].or && g3.leg === "👻 ton record", "quand je suis le 1er : un seul fantôme, le mien " + JSON.stringify(g3));
    // 👻 03/12 (Théo) : sur le voile, choisir ses fantômes (les 2 · le 1er · mon record · aucun), réglage de l'appareil ; mon tracé est toujours noté
    { S.fant.luge = { nom: "Kévin", score: 99999, t: traceOr(160, 1800) }; S.moi.luge = false; await p.evaluate(() => { AV_FANT_T = {}; });
      await fermer(p); await ouvrir(p, "luge"); await p.clock.runFor(1000); await p.evaluate(() => document.querySelector(".av-case .avj").scrollIntoView({ block: "center" }));
      const lib = await p.evaluate(() => [...document.querySelectorAll(".av-case .avj-fant [data-fant]")].map(b => b.textContent + (b.getAttribute("aria-checked") === "true" ? "*" : "")));
      ok(lib.join("|") === "Les 2*|👑 Le 1er|👻 Mon record|Aucun", "le voile propose 4 choix, « Les 2 » par défaut : " + lib.join(" · "));
      await p.screenshot({ path: DOSSIER + "/choix-fantomes-clair.png" });
      for (const [m, attendu] of [["or", "or"], ["moi", "moi"], ["off", ""], ["2", "moi,or"]]) {
        await p.click(".av-case .avj-fant [data-fant='" + m + "']"); await p.clock.runFor(50);
        const v = await p.evaluate(() => ({ voile: !document.querySelector(".av-case .avj-voile").hidden, ls: localStorage.getItem("versus.fantMode") }));
        await p.click(".av-case [data-avj='go']"); await p.clock.runFor(100);
        const g = await p.evaluate(() => { const G = document.querySelector(".av-case").jeu.etat(); return { f: G.fants.map(f => f.moi ? "moi" : "or").join(","), tr: Array.isArray(G.trace) }; });
        ok(v.voile && v.ls === m && g.f === attendu && g.tr, "choix « " + m + " » : sans lancer la partie, gardé sur l'appareil ; pendant la partie, fantômes : [" + g.f + "] ; mon tracé est noté");
        if (m === "moi") await p.screenshot({ path: DOSSIER + "/choix-fantomes-moi-clair.png" });
        await jouer(p, "luge", 1, true); await p.clock.runFor(500); } }
    // les autres jeux : aucun fantôme (ni enregistrement, ni demande au serveur)
    const dem0 = S.demandes.length; await ouvrir(p, "cadeaux"); await fermer(p); await p.evaluate(() => { ouvrirCaseAvent(8); }); await p.clock.runFor(800); await p.click(".av-case [data-avj='go']"); await p.clock.runFor(100);
    const autre = await p.evaluate(() => { const G = document.querySelector(".av-case").jeu.etat(); return { tr: G.trace, f: G.fants, leg: !!document.querySelector(".av-case .avj-fant") }; });
    ok(autre.tr === undefined && autre.f === undefined && !autre.leg && !S.demandes.slice(dem0).some(j => j !== "cadeaux"), "les autres jeux (cheminées) ne changent pas : rien n'est noté ni demandé " + JSON.stringify(autre));
    // remise à zéro : tout est oublié
    S.repart = RP + 1000; await p.evaluate(() => chargerAvent(true)); await p.clock.runFor(2000);
    const z = await p.evaluate(() => ({ F: localStorage.getItem("versus.aventFantomes"), srv: Object.keys(AV_FANT_SRV).length, l: avFantomesPartie("luge").length, c: avFantomesPartie("cadeaux").length }));
    ok(z.F === "{}" && z.srv === 0 && z.l === 0 && z.c === 0, "remise à zéro (repart) : mon fantôme et celui du 1er sont oubliés " + JSON.stringify(z));
    ok(!err.length, "luge : 0 erreur JS " + JSON.stringify(err));
    await ctx.close(); }

  // ---------------- 2 · les cadeaux du traîneau (thème sombre) + aperçu admin et simulation ----------------
  { const { p, err, S, ctx } = await page(b, { sombre: true });
    S.fant.cadeaux = { nom: "Devlin", score: 420, t: traceOr(150, 1800) };
    await ouvrir(p, "cadeaux"); await p.click(".av-case [data-avj='go']"); await p.clock.runFor(50);
    let r = await jouer(p, "cadeaux", 185, true); await p.clock.runFor(3000);
    const env = S.envois.filter(c => c.jeu === "cadeaux").pop();
    ok(r.n === 1800 && env && env.trace && env.trace.length === 3600, "cadeaux : la hotte est notée 3 minutes au plus (1 800 positions) et part avec le record " + r.n);
    await p.click(".av-case [data-avj='go']"); await p.clock.runFor(50);
    const g = await p.evaluate(() => { const G = document.querySelector(".av-case").jeu.etat(); return (G.fants || []).map(f => ({ moi: !!f.moi, nom: f.nom || "", or: !!f.or })); });
    ok(g.length === 2 && g[0].moi && g[1].or && g[1].nom === "Devlin", "cadeaux, partie suivante : mon fantôme + celui du 1er (Devlin, doré) " + JSON.stringify(g));
    await jouer(p, "cadeaux", 3, false, 3.6); await p.clock.runFor(40);
    await p.evaluate(() => document.querySelector(".av-case .avj").scrollIntoView({ block: "center" }));
    await p.screenshot({ path: DOSSIER + "/cadeaux-fantomes-sombre.png" });
    // simulation de date / vue joueur : rien n'est noté ni montré ni demandé
    const dem0 = S.demandes.length;
    const sim = await p.evaluate(() => { window.DATE_SIM = "2026-12-19"; const h = document.querySelector(".av-case").jeu; h.demarrer(); const G = h.etat(); const o = { tr: G.trace, f: G.fants, p: avFantomesPartie("cadeaux").length }; window.DATE_SIM = null; return o; });
    await p.evaluate(() => { const s = window.DATE_SIM; window.DATE_SIM = "2026-12-19"; AV_FANT_T = {}; chargerFantomeAvent("cadeaux"); window.DATE_SIM = s; }); await p.clock.runFor(500);
    ok(sim.tr === undefined && sim.f === undefined && sim.p === 0 && S.demandes.length === dem0, "simulation : aucun fantôme, rien n'est noté ni demandé au serveur " + JSON.stringify(sim));
    const ap = await p.evaluate(() => { const f0 = window.aventApercu; window.aventApercu = () => true; const h = document.querySelector(".av-case").jeu; h.demarrer(); const G = h.etat(); const o = { tr: G.trace, f: G.fants, p: avFantomesPartie("cadeaux").length }; window.aventApercu = f0; return o; });
    ok(ap.tr === undefined && ap.f === undefined && ap.p === 0, "aperçu admin : aucun fantôme, rien n'est noté " + JSON.stringify(ap));
    ok(!err.length, "cadeaux : 0 erreur JS " + JSON.stringify(err));
    await ctx.close(); }

  // ---------------- 3 · les deux autres captures (luge sombre, cadeaux clair) ----------------
  for (const [id, sombre] of [["luge", true], ["cadeaux", false]]) {
    const { p, err, S, ctx } = await page(b, { sombre });
    S.fant[id] = { nom: "Kévin", score: 99999, t: traceOr(200, 1800) };
    await p.evaluate(([id, t]) => { localStorage.setItem("versus.aventFantomes", JSON.stringify({ [id]: { s: 5, t } })); localStorage.setItem("versus.aventRecords", JSON.stringify({ [id]: 5 })); }, [id, traceOr(110, 1800)]);
    await ouvrir(p, id); await p.click(".av-case [data-avj='go']"); await p.clock.runFor(50);
    await jouer(p, id, 3, false, 3.6); await p.clock.runFor(40);
    await p.evaluate(() => document.querySelector(".av-case .avj").scrollIntoView({ block: "center" }));
    await p.screenshot({ path: DOSSIER + "/" + id + "-fantomes-" + (sombre ? "sombre" : "clair") + ".png" });
    const lisible = await p.evaluate(() => { const r = document.querySelector(".av-case .avj").getBoundingClientRect(); return r.width <= 390 && r.left >= 0 && document.documentElement.scrollWidth <= 390; });
    ok(lisible, id + " à 390 px en " + (sombre ? "sombre" : "clair") + " : le jeu tient dans l'écran, pas de défilement de côté");
    ok(!err.length, id + " (" + (sombre ? "sombre" : "clair") + ") : 0 erreur JS " + JSON.stringify(err));
    await ctx.close(); }

  // ---------------- 4 · fluidité : vraies images/s, avec et sans fantômes ----------------
  { const { p, err, S, ctx } = await page(b, { horloge: false });
    S.fant.luge = { nom: "Kévin", score: 99999, t: traceOr(200, 1800) };
    await fermer(p); await p.evaluate(() => { ouvrirAvent(); ouvrirCaseAvent(19); }); await p.waitForTimeout(1500);
    await p.evaluate(t => { localStorage.setItem("versus.aventFantomes", JSON.stringify({ luge: { s: 5, t } })); localStorage.setItem("versus.aventRecords", JSON.stringify({ luge: 5 })); }, traceOr(110, 1800));
    const mesure = avec => p.evaluate(avec => new Promise(res => { const h = document.querySelector(".av-case").jeu; h.demarrer(); const G = h.etat(); G.son = () => { };
      if (!avec) G.fants = []; const garde = setInterval(() => { G.s.o = []; }, 30);
      let n = 0, dts = [], last = 0; const t0 = performance.now(); (function f(ts) { if (last) dts.push(ts - last); last = ts; n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else { clearInterval(garde); res({ fps: n / 3, lents: dts.filter(d => d > 50).length, nf: (G.fants || []).length }); } })(); }), avec);
    const sans = await mesure(false), avec = await mesure(true);
    ok(avec.nf === 2 && avec.fps >= sans.fps * 0.9 && avec.lents <= sans.lents + 2, "fluidité : " + avec.fps.toFixed(1) + " images/s avec 2 fantômes contre " + sans.fps.toFixed(1) + " sans (images lentes : " + avec.lents + " / " + sans.lents + ")");
    const cout = await p.evaluate(() => { const G = document.querySelector(".av-case").jeu.etat(), c = document.createElement("canvas").getContext("2d"); G.enJeu = true; G.t = 2; const t0 = performance.now(); for (let i = 0; i < 5000; i++) { G.t = 2 + i / 1000; avDessinFantomes(G, c); } return (performance.now() - t0) / 5000; });
    ok(cout < 0.2, "dessin des fantômes : " + cout.toFixed(3) + " ms par image (budget d'une image : 16,7 ms)");
    ok(!err.length, "fluidité : 0 erreur JS " + JSON.stringify(err));
    await ctx.close(); }
  await b.close();
  console.log("Captures : " + DOSSIER);
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
