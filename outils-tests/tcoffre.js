/* Test (08/12/2026) · 🏆 le coffre de la Coupe (js/28-coffre.js ; serveur app_scripts/versus/Coffre.js).
   FAUX serveur : aucune vraie carte, aucune vraie position, aucune vraie énigme. Le coffre FACTICE des tests est posé sur la Mer de dunes
   (janvier), à un point du sol choisi près du centre de l'écran, comme l'aperçu admin.
   Vérifie : rien avant le 5/12/2027 (aucune requête « coffre », aucune carte) ; carte « 🔒 » sans éclat de décembre ; « 🗝️ Je pars à la recherche
   du coffre » (2 touchers, une requête), énigme et chrono ; les 12 cartes ; fouille d'une carte en 📺 Visite : la position n'est demandée que pendant
   la recherche, une fois par carte ; pas de coffre sur une autre carte ; ⏸️ pause : le coffre et l'énigme disparaissent ; ▶️ reprise ; trouvaille :
   cérémonie et fin de l'histoire ; la Légende 🏆 La Coupe reforgée (floue tant que personne ne l'a) ; fouille de décembre « du 5 » ; aucun texte
   secret dans le dépôt ; 0 erreur JS ; captures 390 px clair et sombre (CAPTURES=dossier).
   Lancer depuis la racine : python3 -m http.server 8961 & PORT=8961 node outils-tests/tcoffre.js */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const PORT = process.env.PORT || 8961, CAP = process.env.CAPTURES || "";
const ENIGME = "ÉNIGME-INVENTÉE du test : aucun rapport avec le vrai coffre.", REV = "FIN-INVENTÉE du test : la vraie fin reste sur le serveur.", FAUX_CI = "silverstone";
const fausses = (session, genere) => ({ ok: true, version: 157, genere, majTexte: "", enveloppes: ["PEA"], personnes: ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"].map(nom => ({ nom, rows: [] })),
  marche: { indices: ["S&P 500"], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null,
  session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const CAL = ["silverstone", "djeddah", "melbourne", "suzuka", "miami", "montreal", "bahrein", "spa", "lasvegas", "singapour", "interlagos", "monza"];
const COUPE = { prologue: "Prologue d'exemple.", n: 10, eclats: CAL.map((c, i) => i === 3 || i === 8 ? { circuit: c, mois: i + 1, etat: "manque", nb: 2 } : { circuit: c, mois: i + 1, etat: "trouve", nb: 3, rang: 2, s: 400, medaille: "argent", matiere: "matière d'exemple", couleur: "#E8B04A", symbole: ["★", "◆", "●"][i % 3], texte: "Texte d'exemple." }) };
/** le faux serveur du coffre : état d'un pilote ; P = position factice (posée par le test sur la Mer de dunes) */
function serveurCoffre(E) {
  const etat = () => Object.assign({ etat: E.etat, pourTous: 20271220, fin: 20271231, revele: 20280101, cartes: CAL, eclat: "monza", trouve: E.trouve, lance: E.lance, actif: E.actif, depuis: E.depuis, cumul: E.cumul,
    trouveurs: E.tr, premier: E.tr[0] ? E.tr[0].nom : null, pilotes: 5 }, E.actif || E.trouve ? { enigme: ENIGME } : {}, E.trouve ? { revelation: REV, moi: E.moi } : {});
  return {
    coffre: (c, now) => (E.rien ? { ok: true, coffre: null } : { ok: true, coffre: etat(), maintenant: now }),
    coffreDepart: (c, now) => { if (!E.actif) Object.assign(E, { lance: true, actif: true, depuis: now }); return { ok: true, actif: true, depuis: E.depuis, cumul: E.cumul, enigme: ENIGME, maintenant: now }; },
    coffreArret: (c, now) => { if (E.actif) { E.cumul += (now - E.depuis) / 1000; Object.assign(E, { actif: false, depuis: null }); } return { ok: true, actif: false, cumul: E.cumul, maintenant: now }; },
    coffreCarte: c => (E.actif ? { ok: true, circuit: c.circuit, p: c.circuit === FAUX_CI ? E.P : null } : { ok: false, erreur: "pause", message: "En pause" }),
    coffreTrouve: (c, now) => { if (!E.actif) return { ok: false, erreur: "pause", message: "En pause" }; if (c.circuit !== FAUX_CI || Number(c.jeton) !== E.depuis) return { ok: false, erreur: "carte", message: "Non" };
      const s = Math.round(E.cumul + (now - E.depuis) / 1000); E.tr = E.tr.concat([{ nom: "Kévin", j: 20271221, s }]).sort((a, b) => a.s - b.s);   // comme Coffre.js : le plus rapide en tête
      const rang = E.tr.findIndex(x => x.nom === "Kévin") + 1; Object.assign(E, { trouve: true, actif: false, moi: { s, rang } });
      return { ok: true, deja: false, temps: s, rang, premier: rang === 1, final: false, enTete: E.tr[0].nom, revelation: REV, trouveurs: E.tr, maintenant: now }; } };
}
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [], req = [];
  p.on("pageerror", e => err.push(e.message));
  await p.clock.install({ time: new Date(o.quand) });
  const S = o.serveur || {}, A = ["coffre", "coffreDepart", "coffreArret", "coffreCarte", "coffreTrouve"];
  await p.route("https://script.google.com/**", async r => { let c = {}; try { c = JSON.parse(r.request().postData() || "{}"); } catch (e) { } req.push(c);
    const json = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    if (A.includes(c.action)) { const now = await p.evaluate(() => Date.now()).catch(() => 0); return json(S[c.action] ? S[c.action](c, now) : { ok: false }); }
    if (c.action === "tresors") return json({ ok: true, tresors: [], trouves: o.trouves || [], total: (o.trouves || []).length, coupe: COUPE, maintenant: Date.now() });
    if (["tickets", "mj", "avent", "jeux", "semaine", "demarrage"].includes(c.action)) return json({ ok: true });
    json(fausses(o.session, o.quand)); });
  await p.addInitScript(a => { localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1"); localStorage.setItem("versus.tresorAide", "1"); localStorage.setItem("versus.saison1", "1");
    localStorage.setItem("versus.podMode", "jeux"); localStorage.setItem("versus.jxOnglet", "jouer"); if (a) sessionStorage.setItem("versus.adminOn", "1"); }, !!o.admin);
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 }); await p.waitForTimeout(1200);
  await p.evaluate(() => { document.querySelectorAll(".revel, .regles, .tuto, .nvs, .ba, .bulle-portrait, .av-ov, .mj-rev, [aria-modal=true]").forEach(x => x.remove()); document.documentElement.classList.remove("fige"); });
  return { ctx, p, err, req };
}
const jeux = p => p.evaluate(async () => { try { if (typeof f1Fermer === "function") f1Fermer(); } catch (e) { }
  document.querySelectorAll(".revel, .regles, .tuto, .nvs, .ba, .bulle-portrait, .av-ov, .mj-rev, [aria-modal=true]").forEach(x => x.remove()); stock.set("versus.podMode", "jeux"); stock.set("versus.jxOnglet", "jouer"); montrerVue("trophees"); rendreTrophees();
  await new Promise(r => setTimeout(r, 600)); jxMajJouer(); await new Promise(r => setTimeout(r, 300)); const s = document.querySelector("#v-trophees .cof"); if (s) s.scrollIntoView({ block: "start" }); window.scrollBy(0, -70); return s ? s.textContent : ""; });
const clic = (p, sel) => p.evaluate(sel => { document.querySelectorAll(".nvs, .tuto, .revel, .regles, .ba, .bulle-portrait, .av-ov").forEach(x => x.remove()); document.querySelector(sel).click(); }, sel);
const capt = async (p, nom) => { if (!CAP) return; await p.evaluate(() => document.querySelectorAll(".nvs, .tuto, .ba, .bulle-portrait, .av-ov").forEach(x => x.remove())); fs.mkdirSync(CAP, { recursive: true }); await p.screenshot({ path: path.join(CAP, nom + ".png") }); };
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 300))); };

  /* ---------- 0. aucun secret dans le dépôt public ---------- */
  { const AS = process.env.APP_SCRIPTS || "/home/user/app_scripts", f = path.join(AS, "versus", "Eclats.js");
    if (fs.existsSync(f)) {
      const src = fs.readFileSync(f, "utf8"), m = src.match(/const VS_COUPE_FINALE = \{[\s\S]*?\n\};/), ctx = {};
      if (m) { require("vm").runInNewContext(m[0].replace("const VS_COUPE_FINALE", "this.F"), ctx); const F = ctx.F;
        const morceaux = [F.enigme.slice(20, 70), F.revelation.slice(20, 70), F.solution.slice(0, 30), F.lieu.join(", "), F.lieu.slice(0, 2).join(",")].filter(Boolean);
        const pub = ["js", "outils-tests", "docs"].filter(d => fs.existsSync(d)).flatMap(d => fs.readdirSync(d, { recursive: true }).map(x => path.join(d, x))).concat(["index.html", "piste.js", "css/versus.css"]).filter(x => fs.statSync(x).isFile() && /\.(js|html|css|md)$/.test(x));
        const fuite = pub.filter(x => { const t = fs.readFileSync(x, "utf8"); return morceaux.some(k => t.includes(k)); });
        ok(!fuite.length, "aucun morceau du vrai coffre (énigme, fin, solution, position) dans le dépôt public (" + pub.length + " fichiers)", fuite);
        const cof = fs.readFileSync("js/28-coffre.js", "utf8"); ok(!cof.includes("'" + F.circuit + "'") && !cof.includes('"' + F.circuit + '",') , "js/28-coffre.js ne désigne aucune carte du vrai coffre");
      } else ok(false, "VS_COUPE_FINALE lisible dans Eclats.js");
    } else console.log("(dépôt du serveur absent : contrôle des secrets sauté ; APP_SCRIPTS=…)"); }

  /* ---------- 1. avant le 5/12/2027 : rien ---------- */
  { const { ctx, p, err, req } = await page(b, { quand: "2027-12-04T12:00:00", session: { role: "perso", nom: "Kévin" }, serveur: serveurCoffre({ rien: true, tr: [] }) });
    const t = await jeux(p);
    ok(!t && !req.some(c => c.action === "coffre"), "4/12/2027 : ni carte du coffre ni requête « coffre »");
    const f = await p.evaluate(() => [...document.querySelectorAll("#v-trophees .jxf")].map(x => x.textContent).find(t => /🗝️/.test(t)) || "");   // la carte de la fouille (l'Avent des Failles est aussi une carte .jxf, au-dessus)
    ok(/ouvre le 5/.test(f), "la fouille de décembre 2027 : « 🔒 ouvre le 5 »", f.slice(0, 160));
    ok(!err.length, "0 erreur JS (" + err.join(" | ") + ")"); await ctx.close(); }
  { const { ctx, p, req } = await page(b, { quand: "2027-11-20T12:00:00", session: { role: "perso", nom: "Kévin" }, serveur: serveurCoffre({ rien: true, tr: [] }) });
    await jeux(p); ok(!req.some(c => c.action === "coffre"), "novembre 2027 : aucune requête « coffre »"); await ctx.close(); }

  /* ---------- 2. décembre : fermé, puis la chasse ---------- */
  for (const sombre of [false, true]) {
    const sfx = sombre ? "-sombre" : "-clair";
    { const { ctx, p, err } = await page(b, { quand: "2027-12-08T10:00:00", sombre, session: { role: "perso", nom: "Kévin" }, serveur: serveurCoffre({ etat: "ferme", tr: [], cumul: 0 }) });
      const t = await jeux(p);
      ok(/Le coffre de la Coupe/.test(t) && /Pas encore pour toi/.test(t) && /éclat de décembre/.test(t) && !/Je pars/.test(t), "8/12 sans éclat de décembre : carte 🔒 « Pas encore pour toi » (" + sfx + ")", t.slice(0, 200));
      await capt(p, "1-ferme" + sfx); ok(!err.length, "0 erreur JS (" + err.join(" | ") + ")"); await ctx.close(); }
    const E = { etat: "ouvert", tr: [{ nom: "Clément", j: 20271220, s: 45 }], lance: false, actif: false, depuis: null, cumul: 0, trouve: false, P: null };
    const { ctx, p, err, req } = await page(b, { quand: "2027-12-21T10:00:00", sombre, session: { role: "perso", nom: "Kévin" }, serveur: serveurCoffre(E) });
    let t = await jeux(p);
    ok(/Je pars à la recherche du coffre/.test(t) && !t.includes("ÉNIGME-INVENTÉE") && /Tes signes/.test(t) && /Clément/.test(t), "21/12 : bouton « 🗝️ Je pars à la recherche du coffre », mes signes, Clément l'a ouvert ; pas d'énigme avant", t.slice(0, 260));
    const vis = await p.evaluate(() => { const b = document.querySelector("[data-cof-go]"), r = b.getBoundingClientRect(), nav = document.querySelector('nav[aria-label="Navigation"]'); return { h: r.height, w: r.width, sous: nav ? r.bottom <= nav.getBoundingClientRect().top + 1 || r.top > innerHeight : true }; });
    ok(vis.h >= 44 && vis.w >= 300, "le bouton est grand (" + Math.round(vis.w) + " × " + Math.round(vis.h) + " px)");
    await capt(p, "2-ouvert" + sfx);
    await clic(p, "[data-cof-go]"); await p.waitForTimeout(200);
    ok(!req.some(c => c.action === "coffreDepart") && /Sûr/.test(await p.textContent("[data-cof-go]")), "1er toucher : « Sûr ? », rien n'est envoyé");
    await clic(p, "[data-cof-go]"); await p.waitForFunction(() => !!document.querySelector(".cof-cartes"), null, { timeout: 8000 }).catch(() => {});
    t = await jeux(p);
    ok(req.filter(c => c.action === "coffreDepart").length === 1 && t.includes("ÉNIGME-INVENTÉE") && (await p.$$(".cof-cartes button")).length === 12, "2e toucher : une requête, l'énigme, le chrono, les 12 cartes à fouiller");
    ok(!req.some(c => c.action === "coffreCarte"), "aucune position demandée tant qu'on n'ouvre pas une carte");
    await p.clock.fastForward(65000); await p.clock.runFor(1100);
    const ch = await p.textContent(".cof-t"); ok(/^1 min [01]\d s$/.test(ch), "le chrono tourne (« " + ch + " »)");
    await capt(p, "3-chasse" + sfx);
    // une autre carte : pas de coffre
    // fausses données vides : on donne au Grand Prix 2027 ses 12 étapes (en vrai, en décembre 2027, les 11 premiers mois sont courus)
    await p.evaluate(() => { const o = etapesGP; window.etapesGP = etapesGP = y => { const e = o(y); if (y !== 2027) return e; const pts = e[0].pts; return [{ k: null, pts }].concat(Array.from({ length: 12 }, (_, i) => ({ k: 202701 + i, pts: Object.assign({}, pts), avenir: true }))); }; });
    await p.evaluate(() => coffreAllerCarte("djeddah")); await p.waitForTimeout(2500);
    const ci1 = await p.evaluate(() => { const pi = document.getElementById("gp-piste"); return pi && pi.dataset.circuit; });
    await p.waitForFunction(() => "djeddah" in COFFRE_P && COFFRE_P.djeddah !== undefined, null, { timeout: 8000 }).catch(() => {});
    const r1 = await p.evaluate(() => ({ bar: !!document.querySelector(".gp-piste .cof-bar"), obj: !!document.querySelector(".gp-piste .t-coffre"), txt: (document.querySelector(".gp-piste .cof-bar") || {}).textContent || "", en2d: document.getElementById("gp-piste").classList.contains("en2d") }));
    ok(ci1 === "djeddah" && r1.bar && !r1.obj && r1.txt.includes("ÉNIGME-INVENTÉE") && !r1.en2d, "🗺️ carte de février : page Course en 📺 Visite, barre du coffre (chrono, énigme), pas de coffre ici", { ci1, r1 });
    ok(req.filter(c => c.action === "coffreCarte").length === 1 && req.find(c => c.action === "coffreCarte").circuit === "djeddah", "une seule demande de position, pour cette carte");
    // la Mer de dunes : le coffre factice, posé près du centre de l'écran
    await p.evaluate(() => coffreAllerCarte("silverstone")); await p.waitForTimeout(2500);
    const P = await p.evaluate(async () => { const a = GP_INST && GP_INST.api; if (!a || a.type !== "3d") return null; a.viser(null, .07, .55); await new Promise(r => setTimeout(r, 900));
      const { w, h } = a.taille(), c = []; for (let x = -600; x <= 600; x += 8) for (let z = -600; z <= 600; z += 8) { const e = a.projeter([x, 1, z]); if (!e || !e.vis || e.d / (a.recul ? a.recul() : 1) > TRESOR_D - 12) continue; c.push({ s: Math.hypot(e.x - w / 2, e.y - h * .55), p: [x, .6, z] }); }
      c.sort((u, v) => u.s - v.s); const best = c.slice(0, 40).find(q => !(a.masque && a.masque(q.p))) || c[0]; return best ? best.p : null; });
    E.P = P;
    await p.evaluate(() => { delete COFFRE_P.silverstone; poserTresorDOM(document); }); await p.waitForTimeout(1500);
    await p.evaluate(() => { const a = GP_INST.api; const p0 = TRESOR_EL && TRESOR_EL.t && TRESOR_EL.t.p; if (p0) a.viser([p0[0], p0[2]], .07, .55); a.reveiller && a.reveiller(); }); await p.waitForTimeout(1800);
    const r2 = await p.evaluate(() => { const b = document.querySelector(".gp-piste .t-coffre"); return { obj: !!b, vu: b ? +getComputedStyle(b).opacity : 0, p: TRESOR_EL && TRESOR_EL.coffre && TRESOR_EL.t.p }; });
    ok(!!P && r2.obj && r2.vu > .3 && JSON.stringify(r2.p) === JSON.stringify(P), "Mer de dunes (coffre FACTICE du test) : la position arrive pendant la recherche, le coffre se montre de tout près", r2);
    await capt(p, "4-carte-coffre" + sfx);
    // pause : tout disparaît
    await p.evaluate(() => document.querySelector(".gp-piste .cof-bar [data-cof-pause]").click()); await p.waitForTimeout(700);
    const r3 = await p.evaluate(() => ({ obj: !!document.querySelector(".gp-piste .t-coffre"), txt: (document.querySelector(".gp-piste .cof-bar") || {}).textContent || "", P: JSON.stringify(COFFRE_P), en: COFFRE.enigme }));
    ok(!r3.obj && !r3.txt.includes("ÉNIGME-INVENTÉE") && /Reprendre/.test(r3.txt) && r3.P === "{}" && !r3.en, "⏸️ pause : le coffre, l'énigme et la position sont oubliés ; « ▶️ Reprendre »", r3);
    await capt(p, "5-pause" + sfx);
    const nCarte = req.filter(c => c.action === "coffreCarte").length;
    await p.evaluate(() => document.querySelector(".gp-piste .cof-bar [data-cof-go]").click()); await p.waitForTimeout(1500);
    await p.evaluate(() => { const a = GP_INST.api, p0 = TRESOR_EL && TRESOR_EL.t && TRESOR_EL.t.p; if (p0) a.viser([p0[0], p0[2]], .07, .55); a.reveiller && a.reveiller(); }); await p.waitForTimeout(1800);
    ok(req.filter(c => c.action === "coffreCarte").length === nCarte + 1 && await p.evaluate(() => !!document.querySelector(".gp-piste .t-coffre")), "▶️ reprise : la position est redemandée, le coffre revient");
    await p.clock.fastForward(30000); await p.clock.runFor(500);
    await p.evaluate(() => { const b = document.querySelector(".gp-piste .t-coffre"); b.style.pointerEvents = "auto"; b.click(); }); await p.waitForTimeout(2200);
    const r4 = await p.evaluate(() => ({ rev: (document.querySelector(".cof-rev") || {}).textContent || "", tr: COFFRE.trouve }));
    ok(r4.tr && /La Coupe est reforgée/.test(r4.rev) && r4.rev.includes("FIN-INVENTÉE") && /2e/.test(r4.rev) && /Clément a été plus rapide \(45 s\)/.test(r4.rev) && /va au plus rapide/.test(r4.rev), "✅ trouvé : cérémonie « La Coupe est reforgée », fin de l'histoire, 2e : « Clément a été plus rapide (45 s) »", r4.rev.slice(0, 260));
    const tq = req.find(c => c.action === "coffreTrouve"); ok(tq && tq.circuit === FAUX_CI && Number(tq.jeton) === E.depuis, "la trouvaille part avec la carte et le jeton de la période en cours");
    await capt(p, "6-ceremonie" + sfx);
    await p.evaluate(() => document.querySelectorAll(".cof-rev").forEach(x => x.remove()));
    t = await jeux(p); ok(/Coffre ouvert/.test(t) && /La fin/.test(t) && /Clément a été plus rapide/.test(t) && /en tête \(provisoire\)/.test(t), "🎮 Jeux : « Coffre ouvert en … · 2e », « Clément a été plus rapide », liste « en tête (provisoire) » et « 📜 La fin »", t.slice(0, 300));
    await clic(p, "[data-cof-rev]"); await p.waitForTimeout(300); await capt(p, "7-fin" + sfx);
    ok(await p.evaluate(() => (document.querySelector(".cof-rb") || {}).textContent || "").then(x => x.includes("FIN-INVENTÉE")), "« 📜 La fin » relit la fin de l'histoire");
    ok(!err.length, "0 erreur JS (" + err.join(" | ") + ")");
    await ctx.close();
  }

  /* ---------- 3. la Légende 🏆 La Coupe reforgée : floue tant que personne ne l'a ; aperçu admin ---------- */
  { const { ctx, p, err } = await page(b, { quand: "2027-12-21T10:00:00", admin: true, session: { role: "admin" }, serveur: serveurCoffre({ etat: "ouvert", tr: [], cumul: 0 }) });
    const L = await p.evaluate(async () => { const h = htmlLegendes(false, D.personnes.map(x => x.nom), moiVrai(), "jeux"), d = document.createElement("div"); d.innerHTML = h; const c = d.querySelector('[data-lg="reforgee"]');
      return { c: !!c, flou: !!(c && c.querySelector(".lg-flou")), txt: c ? c.textContent : "", ex: (d.querySelector('[data-lg="explorateur"]') || {}).textContent || "" }; });
    ok(L.c && L.flou && /plus rapide à ouvrir le coffre/.test(L.txt) && !/premier à ouvrir/.test(L.txt) && /coffre/.test(L.ex), "💎 Légende « 🏆 La Coupe reforgée » (récompense floue) ; 🗺️ Explorateur compte le coffre", L);
    const lg = await p.evaluate(() => { stock.set("versus.podMode", "jeux"); stock.set("versus.jxOnglet", "objets"); JX_OBJ.sous = "legendes"; montrerVue("trophees"); rendreTrophees(); return new Promise(r => setTimeout(() => { const c = document.querySelector('[data-lg="reforgee"]'); if (c) c.scrollIntoView({ block: "center" }); r(!!c); }, 700)); });
    await capt(p, "8-legende-clair"); ok(lg, "la carte de la Légende s'affiche dans 🎖️ Butin › 💎 Légendes (admin)");
    await p.evaluate(() => apercuCoffre()); await p.waitForTimeout(900);
    const ap = await p.evaluate(() => (document.querySelector("#v-trophees .cof") || {}).textContent || "");
    ok(/Aperçu admin/.test(ap) && /exemple inventé/.test(ap) && /Je pars/.test(ap), "🛠️ aperçu admin : la carte d'exemple, marquée « exemple inventé »", ap.slice(0, 160));
    ok(!err.length, "0 erreur JS (" + err.join(" | ") + ")"); await ctx.close(); }
  { const { ctx, p } = await page(b, { quand: "2027-12-21T10:00:00", sombre: true, admin: true, session: { role: "admin" }, serveur: serveurCoffre({ etat: "ouvert", tr: [], cumul: 0 }) });
    await p.evaluate(() => { stock.set("versus.podMode", "jeux"); stock.set("versus.jxOnglet", "objets"); JX_OBJ.sous = "legendes"; montrerVue("trophees"); rendreTrophees(); return new Promise(r => setTimeout(() => { const c = document.querySelector('[data-lg="reforgee"]'); if (c) c.scrollIntoView({ block: "center" }); r(); }, 700)); });
    await capt(p, "8-legende-sombre"); await ctx.close(); }

  /* ---------- 3 bis. ⏱️ le plus rapide gagne (Théo, 08/12/2026) : provisoire, puis final ; cérémonie « pour l'instant » ---------- */
  { const { ctx, p, err } = await page(b, { quand: "2027-12-22T10:00:00", session: { role: "perso", nom: "Devlin" }, serveur: serveurCoffre({ etat: "ouvert", tr: [], cumul: 0 }) });
    const r = await p.evaluate(() => { const d = document.createElement("div"), tr = [{ nom: "Kévin", j: 20271206, s: 420 }, { nom: "Clément", j: 20271220, s: 60 }, { nom: "Nicolas", j: 20271221, s: 60 }];
      d.innerHTML = coffreTrouveursHTML({ trouveurs: tr, etat: "ouvert", final: false }); const prov = [...d.querySelectorAll("li")].map(x => x.textContent);
      d.innerHTML = coffreTrouveursHTML({ trouveurs: tr, etat: "ouvert", final: true }); const fin = [...d.querySelectorAll("li")].map(x => x.textContent);
      ceremonieCoffre({ rang: 1, temps: 50, final: false, revelation: "FIN-INVENTÉE", trouveurs: [{ nom: "Devlin", s: 50 }, { nom: "Clément", s: 60 }] });
      const c1 = (document.querySelector(".cof-rev") || {}).textContent || "", eq1 = !!document.querySelector(".cof-rev [data-equiper], .cof-rev .btn.acc"); document.querySelectorAll(".cof-rev").forEach(x => x.remove());
      return { prov, fin, c1, eq1 }; });
    ok(/^⏱️Clément/.test(r.prov[0]) && /en tête \(provisoire\)/.test(r.prov[0]) && /^2eNicolas/.test(r.prov[1]) && /^3eKévin/.test(r.prov[2]), "Kévin 7 min puis Clément 1 min : Clément en tête (provisoire) ; à temps égal, le premier arrivé (Clément avant Nicolas)", r.prov);
    ok(/^🏆Clément/.test(r.fin[0]) && /🏆 gagnant/.test(r.fin[0]) && !r.fin.join().includes("provisoire"), "final : « 🏆 gagnant », plus de « provisoire »", r.fin);
    ok(/tu es le plus rapide pour l'instant/.test(r.c1) && /Si personne ne fait mieux/.test(r.c1) && !r.eq1, "cérémonie, 1er mais pas final : « tu es le plus rapide pour l'instant », pas encore d'objet à équiper", r.c1.slice(0, 200));
    ok(!err.length, "0 erreur JS (" + err.join(" | ") + ")"); await ctx.close(); }

  /* ---------- 4. fin de la chasse ---------- */
  { const { ctx, p, err } = await page(b, { quand: "2028-01-01T10:00:00", session: { role: "perso", nom: "Devlin" }, serveur: Object.assign(serveurCoffre({ etat: "fini", tr: [{ nom: "Clément", j: 20271220, s: 2711 }], cumul: 0 }), { coffre: (c, now) => ({ ok: true, maintenant: now, coffre: { etat: "fini", cartes: CAL, trouve: false, lance: false, actif: false, cumul: 0, trouveurs: [{ nom: "Clément", j: 20271220, s: 2711 }], premier: "Clément", final: true, revelation: REV } }) }) });
    const t = await jeux(p); ok(/La chasse est finie/.test(t) && /Clément a été le plus rapide \(45 min 11 s\)/.test(t) && /🏆 gagnant/.test(t) && !/provisoire/.test(t) && /La fin/.test(t), "1/1/2028 : « La chasse est finie », le plus rapide « 🏆 gagnant », et la fin pour tous", t.slice(0, 260));
    await capt(p, "9-fini-clair"); ok(!err.length, "0 erreur JS (" + err.join(" | ") + ")"); await ctx.close(); }

  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
