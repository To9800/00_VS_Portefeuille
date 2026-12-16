/* Test (14/12/2026) · 🔢 « Compte les rennes » SANS FIN (case du 17/12/2026) et « Compte les héros » (Failles, 9/12/2027), même moteur. Fausses données uniquement.
   Théo (12/12/2026) : « il faut pas que ça soit 5 manches » → 3 vies, chaque manche plus dure, score = manches réussies, départage au temps total de réponse
   (jamais « le premier arrivé »), aucune limite de score.
   Contrôles :
   1. 📈 la montée (avRenRegle, le vrai code de js/10-avent.js, dans node) : plus de rennes, plus vite, plus serré, plus de lutins, des biches dès la 6e
      manche, des réponses plus proches (3 choix espacés de 2, puis qui se suivent, 4 dès la 10e) ; le nombre de rennes ne s'arrête jamais de monter.
   2. ✅ jamais impossible (300 parties × 40 manches) : chaque bête reste au moins 0,7 s à l'écran, deux entrées jamais à moins de 0,12 s, dans un couloir
      personne ne rattrape ni ne recouvre la bête d'avant (64 px au moins) ; la bonne réponse est toujours proposée.
   3. 🧮 le score : manches puis temps (plus grand = mieux), relu et écrit comme au serveur ; « 12 manches · 41,3 s ».
   4. 🤖 robots (modèle de comptage : chaque bête peut être mal comptée, d'autant plus que les entrées sont serrées, rapides et nombreuses ; une biche peut
      être prise pour un renne) : la manche où finit un débutant, un moyen, un bon, un très bon et un « œil presque parfait » ; personne ne tient sans fin.
   5. 🔑 le serveur (versus/Avent.js, vsAventRenDureeMin_ ; Failles.js pareil) ne refuse jamais une vraie partie : la durée minimale qu'il exige reste sous
      la partie la plus rapide possible (réponse instantanée), jusqu'à 60 manches, sur 200 parties.
   6. 👆 le toucher = le dessin (3 et 4 cercles) ; entre deux cercles, rien.
   7. 🎮 une vraie partie au doigt (390 px, vraie boucle, joueur « perso ») : 11 bonnes réponses, puis 3 erreurs ; les cœurs baissent, la manche suivante
      arrive quand même, l'écran de fin dit « Plus de vies ! 11 manches réussies sur 14 » et le score part au serveur avec ses 3 vies et son jeton.
   8. 📸 captures 390 px, clair et sombre : la règle, le défilé (manche 14 : biches et lutins), les 4 réponses, une réponse ratée, la fin ;
      « Compte les héros » (aperçu admin des Failles) : le défilé avec des doubles sans cape, la fin ; rien ne déborde ; 0 erreur JS.
   9. 🏆 l'écriture ailleurs : mini-podium (« 12 · 41 s »), paliers (« 8 manches »), « encore 2 manches pour 🥈 ».
   Serveur local ouvert : python3 -m http.server 8771 &  puis  node outils-tests/tavent-rennes.js   (PORT=… ; SRV=…/app_scripts/versus ; CAPTURES=…) */
const { chromium } = require("playwright");
/* (relecture 16/12/2026) « (toi) » n'est plus lu que par les lecteurs d'écran (<span class="sr">) : ce test lit le texte qu'on VOIT (les .sr masqués) */
{ const pw = require("playwright").chromium, l0 = pw.launch.bind(pw); pw.launch = async (...a) => { const b = await l0(...a), nc = b.newContext.bind(b); b.newContext = async (...o) => { const x = await nc(...o); await x.addInitScript(() => document.addEventListener("DOMContentLoaded", () => { const s = document.createElement("style"); s.textContent = ".sr{display:none!important}"; document.head.appendChild(s); })); return x; }; return b; }; }
const vm = require("vm"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const SRV = process.env.SRV || path.join(__dirname, "../../app_scripts/versus");
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "rennes");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 87, genere: "2026-12-05T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const ko = [], ok = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 600))); if (!c) ko.push(m); };
const SRC = fs.readFileSync(path.join(__dirname, "../js/10-avent.js"), "utf8");
function hasard(graine) { let a = graine >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

async function page(b, sombre, admin) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", hasTouch: true, colorScheme: sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [], envois = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date("2026-12-17T09:00:00"));
  await p.route("https://script.google.com/**", r => { let c = {}; try { c = JSON.parse(r.request().postData() || "{}"); } catch (e) { } envois.push(c);
    if (admin && ["failles", "tickets", "mj", "jeux", "semaine", "demarrage", "tresors", "coffre"].includes(c.action)) return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, ouvert: false }) });
    if (c.action === "avent" || c.action === "aventCase") return r.fulfill({ contentType: "application/json", body: JSON.stringify(c.op === "debut" ? { ok: true, debut: true, jeton: "j" + Math.random().toString(36).slice(2, 12) } : c.op === "score" ? { ok: true, message: "Record de Noël enregistré.", garde: c.score, mes: { rennes: c.score }, repart: 1 } : { ok: true, accepte: true, ouvert: true, mes: {}, repart: 1 }) });
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : donnees(admin ? { role: "admin", nom: "Théo" } : { role: "perso", nom: "Clément" })) }); });
  await p.addInitScript(admin => { for (const k of ["versus.q3dAffichette", "versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.saison1", "versus.ecurieTeaser", "versus.aventVies", "versus.tresorAide"]) localStorage.setItem(k, "1");
    localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.aventRepart", "1"); localStorage.setItem("versus.avent", JSON.stringify(Array.from({ length: 17 }, (_, i) => i + 1)));
    if (admin) sessionStorage.setItem("versus.adminOn", "1"); }, !!admin);
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(800);
  await p.evaluate(() => document.querySelectorAll(".tuto, .revel, .regles, .bulle-portrait, .ba, .nvs").forEach(x => x.remove()));
  return { ctx, p, err, envois };
}
const deborde = (p, sel) => p.evaluate(sel => { const l = []; document.querySelectorAll(sel + " *").forEach(e => { const r = e.getBoundingClientRect(); if (r.width && (r.right > innerWidth + 1 || r.left < -1) && !e.closest(".av-neige")) l.push((e.className || e.tagName) + " « " + (e.textContent || "").slice(0, 20) + " »"); }); return l; }, sel);

(async () => {
  /* ---------- 1 à 5 : le vrai moteur (extrait de js/10-avent.js), dans node ---------- */
  const ctxN = { Math: Object.create(Math) }; vm.createContext(ctxN);
  vm.runInContext("const avMelange = l => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };\n" +
    SRC.slice(SRC.indexOf("const AV_REN_K"), SRC.indexOf("/** une fois par appareil : un record « sur 5 »")) + "\nthis.F = { avRenRegle, avNouvelleManche, avRenScore, avRenLire, avRenFmt, avRenCourt, avRenClas };", ctxN);
  const F = ctxN.F, manche = (m, rnd) => { ctxN.Math.random = rnd; const G = { W: 320, s: { m: m - 1 } }; F.avNouvelleManche(G); return G.s; };
  { const R = m => F.avRenRegle(m), moy = (m, k) => { let s = 0; const rnd = hasard(m * 31 + 7); for (let i = 0; i < 400; i++) { const S = manche(m, rnd); s += k(S); } return s / 400; };
    const n = m => moy(m, S => S.n), piege = m => moy(m, S => S.l.filter(o => o.lutin || o.sosie).length), sos = m => moy(m, S => S.l.filter(o => o.sosie).length), dur = m => moy(m, S => S.dur);
    const T = [1, 5, 10, 15, 20, 25, 30, 40, 60].map(m => ({ manche: m, rennes: +n(m).toFixed(1), pieges: +piege(m).toFixed(1), biches: +sos(m).toFixed(1), vitesse: R(m).v, ecart: +R(m).g.toFixed(2), defile: +dur(m).toFixed(1), choix: R(m).nb + (R(m).ecart > 1 ? " (de 2 en 2)" : "") }));
    console.log("   la montée : " + JSON.stringify(T));
    const L = [1, 5, 10, 15, 20, 25, 30, 40, 60];
    ok(L.every((m, i) => !i || (n(m) > n(L[i - 1]) && piege(m) > piege(L[i - 1]))) && sos(5) === 0 && sos(6) > 0 && R(1).v === 180 && R(19).v < 500 && R(20).v === 500 && R(60).v === 500 && R(1).g === .6 && Math.abs(R(26).g - .16) < 1e-9
      && R(1).ecart === 2 && R(3).ecart === 1 && R(9).nb === 3 && R(10).nb === 4 && R(200).nMin > R(100).nMin,
      "la montée : toujours plus de rennes et de pièges (lutins, puis biches dès la 6e manche), de plus en plus vite (180 → 500 px/s dès la 20e), entrées de plus en plus serrées (0,6 s → 0,16 s à la 26e), réponses plus proches (de 2 en 2, puis qui se suivent, 4 choix dès la 10e) ; le nombre de rennes monte encore à la 200e manche", T); }
  { // ⏱️ défilé court (Théo, 15/12/2026) : environ 5 s par manche de la 5e à la 30e (les entrées tiennent en 3,6 s), au lieu de 6 à 6,5 s
    const dm = m => { const rnd = hasard(m * 53 + 1); let s = 0; for (let i = 0; i < 300; i++) s += manche(m, rnd).dur; return s / 300; }, L = [5, 10, 15, 20, 25, 30].map(m => +dm(m).toFixed(2));
    ok(L.every(d => d >= 4.4 && d <= 5.5), "⏱️ défilé court : environ 5 s par manche de la 5e à la 30e (" + L.join(" · ") + " s)", L); }
  { let bad = [], vis = 9, gap = 9, nb = 0; for (let g = 0; g < 300; g++) { const rnd = hasard(1000 + g); for (let m = 1; m <= 40; m++) { const S = manche(m, rnd), l = S.l.slice().sort((a, b) => a.d - b.d); nb += l.length;
      if (S.ch.indexOf(S.n) < 0 || S.l.filter(o => !o.lutin && !o.sosie).length !== S.n) bad.push({ g, m, quoi: "réponse" });
      l.forEach((o, i) => { vis = Math.min(vis, 400 / o.v); if (i) gap = Math.min(gap, o.d - l[i - 1].d); });
      for (const y of [112, 162, 212, 262, 312]) { const c = l.filter(o => o.y === y); for (let i = 1; i < c.length; i++) { if (c[i].v !== c[i - 1].v || (c[i].d - c[i - 1].d) * c[i].v < 64 - 1e-6) bad.push({ g, m, quoi: "couloir" }); } }
      if (S.dur < Math.max(...l.map(o => o.d + 400 / o.v))) bad.push({ g, m, quoi: "défilé coupé" }); } }
    ok(!bad.length && vis >= .69 && gap >= .12 - 1e-9 && nb > 100000, "jamais impossible (300 parties × 40 manches, " + nb + " bêtes) : chacune au moins " + vis.toFixed(2) + " s à l'écran, deux entrées jamais à moins de " + gap.toFixed(2) + " s, personne ne rattrape ni ne cache la bête d'avant dans son couloir, la bonne réponse toujours proposée, le défilé n'est jamais coupé", bad.slice(0, 5)); }
  { const s1 = F.avRenScore(12, 41.3), s2 = F.avRenScore(12, 27.1), s3 = F.avRenScore(13, 300), lu = F.avRenLire(s1);
    ok(s1 === 1299586 && s2 > s1 && s3 > s2 && F.avRenScore(0, 12) === 0 && lu.m === 12 && lu.t === 41.3 && F.avRenFmt(s1) === "12 manches · 41,3 s" && F.avRenFmt(F.avRenScore(1, 2)) === "1 manche · 2,0 s" && F.avRenFmt(5e5) === "5 manches" && F.avRenFmt(0) === "0 manche" && F.avRenCourt(s1) === "12 · 41 s" && F.avRenScore(3, 1e9) === 300000 && F.avRenScore(12, 0) === 1299975 && F.avRenFmt(1299999) === "12 manches · 2,4 s" && F.avRenClas(1299999) === "12 · 2,4 s",
      "score : 12 manches en 41,3 s = 1 299 586 ; à 12 manches, 27,1 s passe devant ; 13 manches devant tout 12 ; 0 sans manche ; écrit « 12 manches · 41,3 s », « 5 manches » pour un palier, « 12 · 41 s » en court ; plancher : 12 manches en 0,0 s comptent et s'écrivent 2,4 s (0,2 s par manche, comme le serveur)", { s1, s2, s3, lu }); }
  { // ⏱️ le temps de réponse en TEMPS RÉEL : l'appli cachée 30 s pendant la question (le jeu, lui, ne compte pas ce temps) → 30 s de réponse
    let maintenant = 1000; ctxN.performance = { now: () => maintenant * 1000 };
    ctxN.Math.random = hasard(77); const G = { W: 320, vies: 3, son() { }, perdre() { }, s: {} }; G.s.m = 0; G.s.ok = 0; G.s.trep = 0; F.avNouvelleManche(G); const S = G.s;
    vm.runInContext("this.F.avRenMaj = avRenMaj; this.F.avRenToucher = avRenToucher; this.F.avRenPos = avRenPos;", ctxN);
    while (S.ph !== "choix") { F.avRenMaj(G, .05); maintenant += .05; }
    maintenant += 30; F.avRenMaj(G, .5); const P = F.avRenPos(S.ch.length); F.avRenToucher(G, P.x[S.ch.indexOf(S.n)], 230, "down");
    ok(S.ok === 1 && S.trep > 29.9 && S.trep < 31 && F.avRenLire(G.score).t === Math.round(S.trep * 10) / 10, "temps de réponse compté en temps réel : l'appli cachée 30 s pendant la question (0,5 s de jeu) compte 30 s, cacher l'appli ne fait rien gagner", { trep: S.trep, score: G.score });
    delete ctxN.performance; }
  { // 🤖 robots : à chaque bête, une erreur de comptage possible (p = a × (0,4 s / écart)² × (vitesse) × (1 + 5 % par bête déjà passée)) ; une biche prise pour un renne : b × 0,4 s / écart
    const partie = (o, seed) => { const r = hasard(seed), jeu = hasard(seed * 7919 + 13); let vies = 3, okm = 0, m = 0;
      while (vies > 0 && m < 1000) { m++; const S = manche(m, jeu), l = S.l.slice().sort((x, y) => x.d - y.d), Tv = 400 / F.avRenRegle(m).v; let c = 0;
        l.forEach((x, i) => { const gap = i ? Math.max(.02, x.d - l[i - 1].d) : 1, p = o.a * Math.pow(.4 / gap, 2) * (.8 / Math.min(2.2, Tv) + .2) * (1 + .05 * i);
          if (!x.lutin && !x.sosie) { c++; if (r() < p) c += r() < .6 ? -1 : 1; } else if (x.sosie) { if (r() < o.b * (.4 / gap)) c++; } else if (r() < p * .3) c++; });
        let best = null, bd = 1e9; S.ch.forEach(v => { const d = Math.abs(v - c) + r() * .01; if (d < bd) { bd = d; best = v; } });
        if (best === S.n) okm++; else vies--; }
      return { ok: okm, fin: m }; };
    const st = o => { const l = []; for (let s = 1; s <= 200; s++) l.push(partie(o, s)); const f = l.map(x => x.fin).sort((a, b) => a - b); return { finMed: f[100], fin10: f[20], fin90: f[180], finMax: f[199] }; };
    const R = { debutant: st({ a: .05, b: .25 }), moyen: st({ a: .02, b: .12 }), bon: st({ a: .008, b: .05 }), tresBon: st({ a: .003, b: .02 }), oeil: st({ a: .001, b: .007 }) };
    console.log("   robots (manche où la partie s'arrête, 200 parties : médiane, 1 sur 10 en dessous, 1 sur 10 au-dessus, la plus longue) : " + JSON.stringify(R));
    ok(R.debutant.finMed >= 8 && R.debutant.finMed <= 16 && R.moyen.finMed >= 12 && R.moyen.finMed <= 22 && R.tresBon.finMed >= 20 && R.tresBon.finMed <= 30 && R.oeil.finMax < 120,
      "robots : un débutant s'arrête vers la " + R.debutant.finMed + "e manche, un moyen vers la " + R.moyen.finMed + "e, un bon vers la " + R.bon.finMed + "e, un très bon vers la " + R.tresBon.finMed + "e (20 à 30 voulu depuis les parties raccourcies du 15/12), un œil presque parfait vers la " + R.oeil.finMed + "e (au plus " + R.oeil.finMax + ") : personne ne tient sans fin", R); }
  { // 🔑 le serveur : la durée qu'il exige reste sous la partie la plus rapide possible (réponse instantanée, puis avec du temps de réponse)
    let fichier = null; try { fichier = fs.readFileSync(path.join(SRV, "Avent.js"), "utf8"); } catch (e) { }
    if (!fichier) console.log("   (serveur introuvable : contrôle 5 sauté ; SRV=…/app_scripts/versus)");
    else { const a = fichier.indexOf("/* 🔢 « Compte les rennes » SANS FIN"), b = fichier.indexOf("function vsAventJetonsLire_"); const sb = { Math }; vm.createContext(sb);
      vm.runInContext("const VS_AVENT_JEUX = { rennes: { manches: true } };\n" + fichier.slice(a, b) + "\nthis.DM = vsAventRenDureeMin_; this.RM = vsAventRenReelMin_;", sb);
      let pire = 1e9, ou = 0, pireT = 1e9; for (let i = 0; i < 200; i++) { const rnd = hasard(5000 + i), rt = hasard(9000 + i); let T = 0, rep = 0;
        for (let m = 1; m <= 60; m++) { const S = manche(m, rnd); T += S.dur + 1.1 + .02; const marge = T - sb.RM(F.avRenScore(m, 0)); if (marge < pire) { pire = marge; ou = m; }
          rep += .3 + rt() * 2; const m2 = Math.min((T + rep) - sb.RM(F.avRenScore(m, rep)), T - sb.DM(F.avRenScore(m, rep))); if (m2 < pireT) pireT = m2; } }
      { const rnd = hasard(42); let T = 0, rep = 0, m = 0; while (T < 240) { m++; T += manche(m, rnd).dur + .9 + 1.1; rep += .9; } const s4 = F.avRenScore(m, rep);
        let vite = 1e9; for (let g = 0; g < 500; g++) { const r2 = hasard(100 + g); let T2 = 0; for (let k = 1; k <= 20; k++) T2 += manche(k, r2).dur + .2 + 1.1; vite = Math.min(vite, T2); } const s20 = F.avRenScore(20, 4);
        const s30 = F.avRenScore(30, 6), passe = (sc, jeu, reel) => jeu + 1e-6 >= sb.DM(sc) && reel + 15 >= Math.max(jeu, sb.RM(sc));
        ok(passe(s4, T, T + 1) && passe(s20, vite, vite + 1) && !passe(s30, 60, 61), "serveur : une partie parfaite de 4 min (" + m + " manches, " + Math.round(T) + " s) et la plus rapide possible de 20 manches (" + Math.round(vite) + " s) passent ; 30 manches en 60 s sont refusées (il en faut au moins " + Math.round(sb.DM(s30)) + ")", { m, T, vite }); }
      ok(pire > 0 && pireT > 0, "serveur (versus/Avent.js) : la durée minimale exigée pour 1 à 60 manches reste toujours sous la partie parfaite la plus rapide (marge la plus faible : " + pire.toFixed(1) + " s, à " + ou + " manches ; avec du temps de réponse : " + pireT.toFixed(1) + " s) : jamais un vrai score refusé", { pire, ou, pireT }); } }

  const b = await chromium.launch();
  /* ---------- 6 · 👆 toucher, 7 · 🎮 vraie partie, 8 · 📸 captures, 9 · 🏆 écritures ---------- */
  for (const sombre of [false, true]) { const { ctx, p, err, envois } = await page(b, sombre), S_ = sombre ? "sombre" : "clair";
    await p.evaluate(() => { ouvrirAvent(); ouvrirCaseAvent(17); }); await p.waitForSelector(".av-case [data-avj='go']", { timeout: 10000 });
    const voile = await p.textContent(".av-case .avj-voile");
    ok(/sans fin, avec 3 vies/.test(voile) && /biches/.test(voile) && /3 vies : une erreur en coûte une/.test(voile) && /le plus rapide à répondre passe devant/.test(voile) && !/5 manches|sur 5/.test(voile), "la règle (" + S_ + ") : sans fin, 3 vies, les biches, départage au plus rapide ; plus de « 5 manches »", voile.slice(0, 400));
    await p.locator(".av-case .av-carte").screenshot({ path: DOSSIER + "/rennes-regle-" + S_ + ".png" });
    await p.click(".av-case [data-avj='go']"); await p.waitForTimeout(400);
    if (!sombre) {
      // 👆 le toucher = le dessin (3 puis 4 cercles)
      const t = await p.evaluate(() => { const J = JEUX_AVENT.rennes, o = []; for (const nb of [3, 4]) { const P = avRenPos(nb);
          for (let k = 0; k < nb; k++) { const G = { s: { ph: "choix", ch: Array.from({ length: nb }, (_, i) => 10 + i), n: 10 + k, tm: 1, tc: 0, ok: 0, trep: 0 }, vies: 3, son() { }, perdre() { } }; J.toucher(G, P.x[k] + (k % 2 ? 1 : -1) * (P.r + 3), 230, "down"); o.push(G.s.ph === "rep" && G.s.pris === k && G.s.bon); }
          for (let k = 0; k < nb - 1; k++) { const G = { s: { ph: "choix", ch: [1, 2, 3, 4].slice(0, nb), n: 1, tm: 1, tc: 0 }, vies: 3, son() { }, perdre() { } }; J.toucher(G, (P.x[k] + P.x[k + 1]) / 2, 230 - P.r - 4, "down"); o.push(G.s.ph === "choix"); } }
        return o; });
      ok(t.length === 3 + 2 + 4 + 3 && t.every(Boolean), "👆 le toucher = le dessin : 3 et 4 cercles, toucher le bord d'un cercle le choisit ; entre deux cercles, rien", t);
      // 🎮 une vraie partie au doigt : 11 bonnes réponses, puis 3 fausses
      const r = await p.evaluate(() => new Promise(fin => { const ov = document.querySelector(".av-case"), cv = ov.querySelector("canvas"); let vu = 0; const t0 = performance.now(), vies = [];
        const ev = (type, x, y) => { const b = cv.getBoundingClientRect(); cv.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, clientX: b.left + x * b.width / 320, clientY: b.top + y * b.height / 400, pointerType: "touch", pointerId: 3, isPrimary: true })); };
        (function image() { const G = ov.jeu.etat(), S = G.s; if (G.fin || performance.now() - t0 > 240000) return fin({ fin: !!G.fin, ok: S.ok, m: S.m, score: G.score, trep: S.trep, vies, voile: ov.querySelector(".avj-voile").textContent, cache: ov.querySelector(".avj-voile").hidden, ph: S.ph, rec: recordsAvent().rennes });
          if (S.ph === "choix" && vu !== S.m && S.tm - S.tc >= .45 + (S.m % 4) * .1) { vu = S.m; const P = avRenPos(S.ch.length), k = S.m <= 11 ? S.ch.indexOf(S.n) : (S.ch.indexOf(S.n) + 1) % S.ch.length; vies.push(G.vies); ev("pointerdown", P.x[k], 230); ev("pointerup", P.x[k], 230); }
          requestAnimationFrame(image); })(); }));
      const sc = await p.evaluate(r => avRenScore(11, r.trep), r);
      ok(r.fin && r.ok === 11 && r.m === 14 && r.score === sc && r.vies.join() === "3,3,3,3,3,3,3,3,3,3,3,3,2,1" && /Plus de vies ! 11 manches réussies sur 14/.test(r.voile) && /11 manches · \d+,\d s/i.test(r.voile) && r.trep > 14 * .45 && r.trep < 14 * 1.5,
        "une vraie partie au doigt (vraie boucle, 390 px) : 11 manches trouvées, puis 3 erreurs (les cœurs 3 → 2 → 1, la partie continue) ; fin : « Plus de vies ! 11 manches réussies sur 14 », score " + sc + " = 11 manches · " + r.trep.toFixed(1) + " s de réponse", r);
      const apres = await p.evaluate(() => new Promise(ok => setTimeout(() => ok(!document.querySelector(".av-case .avj-voile").hidden), 1300)));
      ok(r.cache === true && r.ph === "rep" && r.rec === sc && apres, "dernière vie : la partie est finie et gardée TOUT DE SUITE (record " + r.rec + " au moment de l'erreur), la bonne réponse reste affichée, l'écran de fin vient 1,1 s après", { cache: r.cache, ph: r.ph, rec: r.rec, apres });
      await p.locator(".av-case .av-carte").screenshot({ path: DOSSIER + "/rennes-fin-" + S_ + ".png" });
      const cl = await p.evaluate(() => { const z = document.querySelector(".av-case .av-clas"), nm = z && z.querySelector("li.moi .av-nm"); return { t: z ? z.innerText.replace(/\s+/g, " ") : "", coupe: nm ? nm.scrollWidth > nm.clientWidth + 1 : null }; });
      ok(/manches réussies · temps de réponse ; à égalité de manches, le plus rapide passe devant/.test(cl.t) && !/premier arrivé/.test(cl.t) && /Clément.*11 · \d+,\d s/.test(cl.t) && cl.coupe === false,
        "classement en direct sous le jeu : « à égalité de manches, le plus rapide passe devant » (plus « le premier arrivé »), ma ligne « 11 · 8,6 s », mon prénom entier", cl);
      await p.waitForTimeout(2500);
      const env = envois.filter(c => c.action === "avent" && c.op === "score" && c.jeu === "rennes");
      ok(env.length >= 1 && env[0].score === sc && env[0].vies === 1 && typeof env[0].jeton === "string" && env[0].jeton.length > 3 && env[0].duree > 30, "le record part au serveur : score " + sc + ", 3 vies (vies: 1), son jeton et la durée de la partie", env.map(c => ({ s: c.score, v: c.vies, j: c.jeton, d: c.duree })));
      const rec = await p.evaluate(() => recordsAvent().rennes); ok(rec === sc, "le record est gardé sur l'appareil (" + rec + ")");
      await p.click(".av-case [data-avj='go']"); await p.waitForTimeout(300); }
    // 📸 des instants figés (le vrai dessin) : le défilé de la 14e manche, les 4 réponses, une réponse ratée
    const fige = (m, quoi) => p.evaluate(([m, quoi]) => { const J = JEUX_AVENT.rennes, G = document.querySelector(".av-case").jeu.etat(), S = G.s; if (!J.majVraie) J.majVraie = J.maj; J.maj = () => { };
      S.m = m - 1; avNouvelleManche(G); for (let i = 0; i < 80 && !(S.l.some(o => o.sosie) && S.l.some(o => o.lutin)); i++) { S.m = m - 1; avNouvelleManche(G); }
      S.ok = m - 1 - (3 - G.vies); G.score = avRenScore(S.ok, 2.1 * m); S.trep = 2.1 * m;
      const vus = tm => S.l.filter(o => { const x = -40 + (tm - o.d) * o.v; return x > 0 && x < 300; });   // le moment le plus parlant : une biche ET un lutin à l'écran, le plus de bêtes
      if (quoi === "defile") { let best = 0, bs = -1; for (let tm = 0; tm < S.dur; tm += .05) { const v = vus(tm), sc = v.length + (v.some(o => o.sosie) ? 10 : 0) + (v.some(o => o.lutin) ? 5 : 0); if (sc > bs) { bs = sc; best = tm; } } S.tm = best; }
      else { S.ph = quoi === "rate" ? "rep" : "choix"; S.tm = .3; if (quoi === "rate") { S.bon = false; S.pris = (S.ch.indexOf(S.n) + 1) % S.ch.length; G.vies = 2; } }
      const vis = S.l.filter(o => { const x = -40 + (S.tm - o.d) * o.v; return x > -40 && x < 360; }); return { n: S.n, ch: S.ch.length, sos: vis.filter(o => o.sosie).length, lut: vis.filter(o => o.lutin).length, vis: vis.length }; }, [m, quoi]);
    const d = await fige(14, "defile"); await p.waitForTimeout(150); await p.locator(".av-case .av-carte").screenshot({ path: DOSSIER + "/rennes-manche-14-defile-" + S_ + ".png" });
    const c = await fige(14, "choix"); await p.waitForTimeout(150); await p.locator(".av-case .av-carte").screenshot({ path: DOSSIER + "/rennes-manche-14-choix-" + S_ + ".png" });
    const e = await fige(14, "rate"); await p.waitForTimeout(150); await p.locator(".av-case .av-carte").screenshot({ path: DOSSIER + "/rennes-manche-14-ratee-" + S_ + ".png" });
    if (sombre) { const d22 = await fige(22, "defile"); await p.waitForTimeout(150); await p.locator(".av-case .av-carte").screenshot({ path: DOSSIER + "/rennes-manche-22-defile-" + S_ + ".png" });   // ⏱️ une manche avancée (défilé court, vitesse la plus haute)
      const dur22 = await p.evaluate(() => document.querySelector(".av-case").jeu.etat().s.dur);
      ok(d22.vis >= 5 && dur22 < 5.6, "capture (sombre, 390 px) : la 22e manche, " + d22.vis + " bêtes à l'écran à la fois (dont " + d22.sos + " biche(s), " + d22.lut + " lutin(s)) ; défilé de " + dur22.toFixed(1) + " s", { d22, dur22 }); }
    const hud = await p.evaluate(() => { const G = document.querySelector(".av-case").jeu.etat(); return JEUX_AVENT.rennes.hud(G); });
    await p.evaluate(() => { const J = JEUX_AVENT.rennes; if (J.majVraie) { J.maj = J.majVraie; delete J.majVraie; } });
    const deb = await deborde(p, ".av-case");
    ok(d.vis >= 3 && d.sos >= 1 && c.ch === 4 && e.ch === 4 && /^✓ \d+ réussies$/.test(hud) && !deb.length, "captures (" + S_ + ", 390 px) : défilé de la 14e manche (" + d.vis + " bêtes à l'écran dont " + d.sos + " biche(s) et " + d.lut + " lutin(s)), 4 réponses, une réponse ratée (la bonne en vert, la mienne en rouge) ; tableau de bord « " + hud + " » ; rien ne déborde", { d, c, e, deb });
    if (!sombre) { // 🏆 l'écriture ailleurs (classement, paliers, objectifs)
      const w = await p.evaluate(() => { const l = [{ nom: "Devlin", score: 1899910 }, { nom: "Kévin", score: 1299587 }, { nom: "Clément", score: 1199400 }];
        const pod = htmlPodiumJeu("rennes", l, "Clément", null).replace(/<[^>]+>/g, " ").replace(/\s+/g, " "), O = jxObjectif("rennes", 1199400), O0 = jxObjectif("rennes", null), O3 = jxObjectif("rennes", 2300000);
        return { pod, l1: O.l1, l2: O.l2, l20: O0.l2, l23: O3.l2, med: jxMedaille("rennes", 1199400), pal: PALIERS_NOEL.rennes.map(v => avFmt(JEUX_AVENT.rennes, v)) }; });
      ok(/Devlin 18 · 9 s/.test(w.pod) && /Kévin 12 · 41 s/.test(w.pod) && w.l1 === "Ton record 11 manches · 59,9 s · 🥉 Bien joué" && w.l2 === "encore 4 manches pour 🥈 Très bien" && /dès 8 manches/.test(w.l20) && /Légende atteinte/.test(w.l23) && w.pal.join() === "8 manches,15 manches,22 manches",
        "écritures : mini-podium « 18 · 9 s », « 12 · 41 s » ; « Ton record 11 manches · 59,9 s · 🥉 Bien joué », « encore 4 manches pour 🥈 Très bien » ; paliers 8, 15, 22 manches", w); }
    ok(!err.length, "Compte les rennes (" + S_ + ") : 0 erreur JS", err); await ctx.close(); }

  /* ---------- 8 bis · « Compte les héros » (Failles 2027, aperçu admin : rien n'est envoyé) ---------- */
  for (const sombre of [false, true]) { const { ctx, p, err } = await page(b, sombre, true), S_ = sombre ? "sombre" : "clair";
    await p.evaluate(() => new Promise(ok => chargerFailles(ok))); await p.evaluate(() => apercuFailles()); await p.waitForSelector(".fa-ov .fa-grille");
    await p.evaluate(() => document.querySelector('.fa-c[data-fa="9"]').click()); await p.waitForSelector(".fa-case canvas");
    const regle = await p.textContent(".fa-case .avj-voile");
    await p.evaluate(() => document.querySelector('.fa-case [data-faj="go"]').click()); await p.waitForTimeout(300);
    const h = await p.evaluate(() => { const o = document.querySelector(".fa-case"), G = o.jeu.etat(), S = G.s, M = o.jeu.M; const vraie = M.maj; M.maj = () => { };
      for (let i = 0; i < 80; i++) { S.m = 13; avNouvelleManche(G); if (S.l.some(x => x.sosie) && S.l.some(x => x.lutin)) break; }
      S.ok = 12; G.vies = 2; S.trep = 30.4; G.score = avRenScore(12, 30.4); o.vraie = vraie;
      const vus = tm => S.l.filter(x => { const X = -40 + (tm - x.d) * x.v; return X > 0 && X < 300; }); let best = 0, bs = -1;
      for (let tm = 0; tm < S.dur; tm += .05) { const v = vus(tm), sc = v.length + (v.some(x => x.sosie) ? 10 : 0) + (v.some(x => x.lutin) ? 5 : 0); if (sc > bs) { bs = sc; best = tm; } } S.tm = best;
      return { vies: G.vies, m: S.m, sos: S.l.filter(x => x.sosie).length, hud: FA_DEFS.compte.hud(G) }; });
    await p.waitForTimeout(150); await p.locator(".fa-case").screenshot({ path: DOSSIER + "/heros-manche-14-defile-" + S_ + ".png" });
    // la fin : 3e erreur à la manche 14 (on remet le vrai moteur, on répond faux)
    const f = await p.evaluate(() => new Promise(fin => { const o = document.querySelector(".fa-case"), G = o.jeu.etat(), S = G.s, M = o.jeu.M; M.maj = o.vraie; G.vies = 1;
      const t0 = performance.now(); (function image() { if (G.fin || performance.now() - t0 > 30000) return fin({ fin: G.fin, voile: o.querySelector(".avj-voile").innerText, score: G.score });
        if (S.ph === "choix" && S.tm - S.tc >= .6) { const k = (S.ch.indexOf(S.n) + 1) % S.ch.length; M.toucher(G, avRenPos(S.ch.length).x[k], 230, "down"); } requestAnimationFrame(image); })(); }));
    await p.waitForTimeout(1300); await p.locator(".fa-case").screenshot({ path: DOSSIER + "/heros-fin-" + S_ + ".png" });
    if (!sombre) { const w = await p.evaluate(() => { const c = faHtmlClassement("compte").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
        localStorage.setItem("versus.aventGardes", JSON.stringify({ rennes: 4, cadeaux: 50 })); localStorage.removeItem("versus.renSansFin"); avRenOublierAncien();
        return { c, arch: jxFmtJeu({ cle: "failles2027" }, "compte", 2299587), archN: jxFmtJeu({ cle: "noel2026" }, "rennes", 2299587), autre: jxFmtJeu({ cle: "failles2027" }, "sbire", 41), gardes: localStorage.getItem("versus.aventGardes") }; });
      ok(/à égalité de manches, le plus rapide passe devant/.test(w.c) && /Pilote A 22 · 41,2 s/.test(w.c) && !/2299587|2 299 587/.test(w.c) && w.arch === "22 manches · 41,2 s" && w.archN === w.arch && w.autre === "41" && w.gardes === JSON.stringify({ cadeaux: 50 }),
        "Compte les héros : classement des Failles « 22 · 41,2 s » avec la légende du départage ; archives et courbe de décembre 2027 « 22 manches · 41,2 s » (jamais 2 299 587), les autres jeux inchangés ; un vieux « 4 sur 5 » gardé sur le téléphone (aventGardes) est oublié", w); }
    const deb = await deborde(p, ".fa-case");
    ok(/doubles sans cape/.test(regle) && /3 vies/.test(regle) && /plus rapide à répondre/.test(regle) && !/5 manches/.test(regle) && h.sos >= 1 && /^✓ 12 réussies$/.test(h.hud) && f.fin && /Plus de vies ! 12 manches réussies sur 14/.test(f.voile) && /12 manches · 3\d,\d s/i.test(f.voile) && !deb.length,
      "🔢 Compte les héros (" + S_ + ", aperçu admin) : la règle (sans fin, 3 vies, doubles sans cape, le plus rapide devant), le défilé avec " + h.sos + " double(s) sans cape, la fin « 12 manches réussies sur 14 » ; rien ne déborde", { regle: regle.slice(0, 300), h, f, deb });
    ok(!err.length, "Compte les héros (" + S_ + ") : 0 erreur JS", err); await ctx.close(); }
  await b.close();
  console.log("\nCaptures : " + DOSSIER);
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
