/* Test (08/12/2026) · 🎅 « Où est le cadeau ? » (case du 21 décembre) : la montée continue. Fausses données uniquement.
   Théo (08/12/2026) : « j'arrive pas à perdre… c'est toujours la même chose » (3 bonnets, échanges au plancher dès la 7e manche).
   Désormais : les 5 premières manches inchangées, puis 4 bonnets (6e manche), 5 (11e), deux échanges à la fois de temps en temps (dès la 9e),
   des échanges un peu plus vifs (0,2 s → 0,15 s de la 7e à la 17e) et toujours 2 échanges de plus par manche.
   Contrôles :
   1. 👁️ suivi à l'œil, image par image (le vrai code : avPas + avGobEtat, la fonction du dessin), à 60 i/s et à 30 i/s (pasMax) : un suiveur qui
      ne regarde QUE le bonnet le plus proche de celui qu'il suivait à l'image d'avant retrouve TOUJOURS le cadeau, jusqu'à la 30e manche ;
      jamais un bonnet à plus de 650 px/s de côté ; deux échanges à la fois ne se croisent jamais.
   2. 👆 le toucher = le dessin : à 3, 4 et 5 bonnets, toucher un bonnet choisit CE bonnet ; entre deux bonnets, rien.
   3. 🤖 robots (le même modèle « suivre des yeux » que le chat sous les tasses, calé sur les bonnets) : manche de perte médiane de chacun.
   4. 🔑 le serveur (versus/Avent.js, vsAventDureeMin_) ne refuse jamais une vraie partie : la durée minimale qu'il exige reste sous la partie
      la plus rapide possible (jeu parfait, réaction nulle), jusqu'à 40 manches.
   5. 📸 captures 390 px, clair et sombre : manche 6 (un bonnet de plus) et manches 11 et 15 (5 bonnets, deux échanges à la fois) ; une vraie partie
      jouée au doigt jusqu'à la 12e manche ; 0 erreur JS.
   Serveur local ouvert : python3 -m http.server 8771 &  puis  node outils-tests/tavent-gobelets.js   (PORT=… ; SRV=…/app_scripts/versus ; CAPTURES=…) */
const { chromium } = require("playwright");
const vm = require("vm"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const SRV = process.env.SRV || path.join(__dirname, "../../app_scripts/versus");
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "gobelets");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 87, genere: "2026-12-05T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const ko = [], ok = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 500))); if (!c) ko.push(m); };
const T_PAGE = "2026-12-23T09:00:00";
const SRC = fs.readFileSync(path.join(__dirname, "../js/10-avent.js"), "utf8");
function hasard(graine) { let a = graine >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

async function page(b, sombre) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", hasTouch: true, colorScheme: sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(T_PAGE));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "avent" || c.action === "aventCase") return r.fulfill({ contentType: "application/json", body: JSON.stringify(c.op === "debut" ? { ok: true, debut: true, jeton: "j" + Math.random().toString(36).slice(2, 12) } : { ok: true, accepte: true, ouvert: true, mes: {}, repart: 1 }) });
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : donnees({ role: "perso", nom: "Clément" })) }); });
  await p.addInitScript(() => { for (const k of ["versus.q3dAffichette", "versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.saison1", "versus.ecurieTeaser", "versus.aventVies"]) localStorage.setItem(k, "1");
    localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.aventRepart", "1"); localStorage.setItem("versus.avent", JSON.stringify(Array.from({ length: 23 }, (_, i) => i + 1))); });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(800);
  await p.evaluate(() => document.querySelectorAll(".tuto, .revel, .regles, .bulle-portrait, .ba, .nvs").forEach(x => x.remove()));
  return { ctx, p, err };
}

(async () => {
  /* ---------- 3 · robots et 4 · serveur : le vrai code du mélange (extrait de js/10-avent.js), dans node ---------- */
  const ctxN = { Math: Object.create(Math) }; vm.createContext(ctxN);
  vm.runInContext("const avBorne = (v, a, b) => Math.max(a, Math.min(b, v));\n" + SRC.slice(SRC.indexOf("const AV_GOB_DOUBLE"), SRC.indexOf("/** 📦 v21.71 (chasseur de failles) · le cadeau suivant")) +
    "\nthis.F = { avGobN, avGobDuree, avGobDoubles, avGobPlaces, avGobPas, avDureeEchange, avNouveauMelange };", ctxN);
  const F = ctxN.F, manche = (r, rnd) => { ctxN.Math.random = rnd; const G = { s: { r } }; F.avNouveauMelange(G); const S = G.s; return { S, N: S.N, g: F.avGobPlaces(S.N).g, dur: S.dur, pas: S.sw, d: S.sw.map((_, k) => F.avDureeEchange(S, k)), cad: S.cad }; };
  { const l = [0, 4, 5, 6, 8, 9, 10, 16, 20, 30].map(r => ({ manche: r + 1, bonnets: F.avGobN(r), echanges: 4 + 2 * r, plusCourt: F.avGobDuree(r), deuxALaFois: F.avGobDoubles(r) }));
    console.log("   la montée : " + JSON.stringify(l));
    ok(F.avGobN(4) === 3 && F.avGobN(5) === 4 && F.avGobN(9) === 4 && F.avGobN(10) === 5 && F.avGobDoubles(7) === 0 && F.avGobDoubles(8) > 0 && Math.abs(F.avGobDuree(6) - .2) < 1e-9 && Math.abs(F.avGobDuree(16) - .15) < 1e-9 && Math.abs(F.avGobDuree(60) - .15) < 1e-9 && F.avGobDuree(60) >= .15 - 1e-9
      && [0, 1, 2, 3, 4].every(r => F.avGobDuree(r) === Math.max(.2, .5 - r * .05)) && F.avGobPlaces(3).x.join() === "70,160,250",
      "la montée : 3 bonnets (manches 1-5, comme avant : 70, 160, 250), 4 dès la 6e, 5 dès la 11e ; deux échanges à la fois dès la 9e ; le plus court échange 0,2 s (7e) puis 0,15 s (17e), jamais moins", l); }
  { // les mélanges : deux échanges à la fois jamais à cheval ; 5 bonnets au plus ; chaque échange entre deux places différentes
    let nd = 0, bad = 0; for (let i = 0; i < 300; i++) { const rnd = hasard(i + 1); for (let r = 0; r < 30; r++) { const m = manche(r, rnd);
      for (const P of m.pas) { for (const q of P) if (q[0] === q[1] || q[0] < 0 || q[1] >= m.N) bad++;
        if (P.length > 1) { nd++; const [a, b] = P; if (!(Math.max(a[0], a[1]) < Math.min(b[0], b[1]) || Math.max(b[0], b[1]) < Math.min(a[0], a[1]))) bad++; } } } }
    ok(nd > 3000 && bad === 0, "mélanges (300 parties × 30 manches) : " + nd + " pas à deux échanges, jamais à cheval l'un sur l'autre (ils ne se croisent jamais)", { nd, bad }); }
  { // 🤖 robots : à chaque échange où passe « son » bonnet, il le perd avec une probabilité qui grandit avec le nombre de bonnets, la vitesse et les échanges doubles
    const partie = (o, seed) => { const r = hasard(seed), jeu = hasard(seed * 7919 + 13); let t = 0;
      for (let k = 0; k < 400; k++) { const m = manche(k, jeu), x = .25 * (.2 / m.dur) ** 1.5 * (m.N - 2) ** 2; let b = m.cad, vrai = m.cad; t += 1.1;
        for (let s = 0; s < m.pas.length; s++) { const P = m.pas[s]; t += m.d[s];
          for (const q of P) if (q[0] === b || q[1] === b) { if (r() >= o.err * x * (P.length > 1 ? 1.5 : 1)) b = q[0] === b ? q[1] : q[0]; break; }
          for (const q of P) if (q[0] === vrai || q[1] === vrai) { vrai = q[0] === vrai ? q[1] : q[0]; break; } }
        t += (o.reac || .6) + r() * .3 + 1.1; if (b !== vrai) return { manche: k + 1, t }; }
      return { manche: 401, t }; };
    const st = o => { const l = [], d = []; for (let s = 1; s <= 60; s++) { const R = partie(o, s); l.push(R.manche); d.push(R.t); } l.sort((a, b) => a - b); d.sort((a, b) => a - b); return { med: l[30], p90: l[54], max: l[59], s: Math.round(d[30]), au25: l.filter(x => x > 25).length }; };
    const R = { debutant: st({ err: .12 }), moyen: st({ err: .04 }), bon: st({ err: .008 }), excellent: st({ err: .003 }), oeil: st({ err: .0012, reac: .25 }) };
    console.log("   robots (manche de perte, 60 parties) : " + JSON.stringify(R));
    ok(R.debutant.med <= 8 && R.moyen.med <= 10 && R.bon.med >= 8 && R.bon.med <= 14 && R.excellent.max <= 40 && R.oeil.med >= 14 && R.oeil.med <= 25 && R.oeil.au25 <= 20,
      "robots : un débutant perd vers la " + R.debutant.med + "e manche, un moyen vers la " + R.moyen.med + "e, un bon vers la " + R.bon.med + "e, un excellent vers la " + R.excellent.med + "e, un œil presque parfait vers la " + R.oeil.med + "e (au-delà de la 25e : " + R.oeil.au25 + "/60) : plus personne ne joue sans fin", R); }
  { // 🔑 le serveur : la durée minimale qu'il exige pour s manches reste sous la partie la plus rapide possible
    const t = fs.readFileSync(path.join(SRV, "Avent.js"), "utf8"), a = t.indexOf("const VS_AVENT_VITESSE"), b = t.indexOf("function vsAventJetonsLire_");
    const sb = { Math }; vm.createContext(sb); vm.runInContext(t.slice(a, b) + "\nthis.DM = vsAventDureeMin_;", sb);
    let pire = 1e9, ou = 0; for (let i = 0; i < 100; i++) { const rnd = hasard(900 + i); let T = 0;
      for (let s = 1; s <= 40; s++) { const m = manche(s - 1, rnd); T += 1.1 + m.d.reduce((x, y) => x + y, 0) + 1.1; const marge = T - sb.DM("gobelets", s); if (marge < pire) { pire = marge; ou = s; } } }
    ok(pire > 0, "serveur (versus/Avent.js) : la durée minimale exigée pour 1 à 40 manches reste toujours sous la partie parfaite la plus rapide (marge la plus faible : " + pire.toFixed(1) + " s, à " + ou + " manches) : jamais un vrai score refusé", { pire, ou }); }

  const b = await chromium.launch();
  /* ---------- 1 · 👁️ suivi à l'œil et 2 · 👆 le toucher (vrai code, dans la page) ---------- */
  { const { ctx, p, err } = await page(b, false);
    const v = await p.evaluate(() => {
      const J = JEUX_AVENT.gobelets, out = { manches: 0, images: 0, perdu: [], vxMax: 0, saut60: 0, saut34: 0, max60: 0, max34: 0, tri: 0, doubles: 0 };
      const neuf = () => { const h = jeuAvent(document.createElement("div"), "gobelets"); h.stop(); h.demarrer(); const G = h.etat(); G.son = () => { }; G.finir = () => { G.fin = true; }; return G; };
      const ctr = (q, s) => [q.x, q.y - 15 * s];
      for (let g = 0; g < 30; g++) for (const dt of [1 / 60, .034]) { const G = neuf(), S = G.s;
        while (S.r < 30 && !G.fin) {
          // le cadeau montré : on attend le mélange
          while (S.ph === "montre") avPas(J, G, dt);
          const P = avGobPlaces(S.N), r = S.r; let suivi = null, prev = null, lost = false; out.manches++;
          for (const pas of S.sw) if (pas.length > 1) out.doubles++;
          while (S.ph === "melange") { const L = avGobEtat(S), c = L.find(q => q.i === S.cad); out.images++;
            if (prev) { const pc = prev.find(q => q.i === S.cad), dp = Math.hypot(pc.x - c.x, pc.y - c.y) / P.g; if (dt < .02) { out.max60 = Math.max(out.max60, dp); if (dp > .6) out.saut60++; } else { out.max34 = Math.max(out.max34, dp); if (dp > .9) out.saut34++; }
              for (const q of L) { const o = prev.find(z => z.i === q.i); if (o) out.vxMax = Math.max(out.vxMax, Math.abs(q.x - o.x) / dt); } }
            if (!suivi) suivi = ctr(c, P.s); else { let bq = null, bd = 1e9; for (const q of L) { const e = Math.hypot(ctr(q, P.s)[0] - suivi[0], ctr(q, P.s)[1] - suivi[1]); if (e < bd) { bd = e; bq = q; } } if (bq.i !== S.cad) lost = true; suivi = ctr(bq, P.s); }
            prev = L; avPas(J, G, dt); }
          if (lost && out.perdu.length < 5) out.perdu.push({ g, manche: r + 1, dt });
          // on touche le bon bonnet (au milieu de sa place)
          J.toucher(G, P.x[S.pos[S.cad]], 250, "down"); if (!S.bon) { out.perdu.push({ g, manche: r + 1, toucher: true }); break; }
          while (S.ph === "rep" && S.r === r) avPas(J, G, dt); } }
      out.max60 = +out.max60.toFixed(3); out.max34 = +out.max34.toFixed(3); out.vxMax = Math.round(out.vxMax);
      // 👆 le toucher = le dessin
      const t = []; for (const r of [0, 5, 10]) { const G = neuf(), S = G.s; S.r = r; avNouveauMelange(G); S.ph = "choix"; const P = avGobPlaces(S.N);
        for (let k = 0; k < S.N; k++) { S.ph = "choix"; J.toucher(G, P.x[k] + (k % 2 ? 1 : -1) * (P.g / 2 - 3), 250, "down"); t.push(S.ph === "rep" && S.choix === S.pos.indexOf(k)); }
        for (let k = 0; k < S.N - 1; k++) { S.ph = "choix"; J.toucher(G, (P.x[k] + P.x[k + 1]) / 2, 250, "down"); t.push(S.ph === "choix"); } }
      out.toucher = t; return out; });
    const vt = v.toucher; delete v.toucher;
    ok(!v.perdu.length && !v.saut60 && !v.saut34 && v.vxMax <= 651 && v.doubles > 1000 && v.manches >= 1700,
      "👁️ suivi à l'œil (vrai code, images du dessin) : 30 parties × 30 manches, à 60 i/s et à 30 i/s (" + v.images + " images) : le suiveur « bonnet le plus proche » ne perd JAMAIS le cadeau ; le bonnet du cadeau avance au plus " + v.max60 + " écart par image à 60 i/s (" + v.max34 + " à 30 i/s) ; jamais plus de " + v.vxMax + " px/s de côté (" + v.doubles + " pas à deux échanges)", v);
    ok(vt.length === 3 + 2 + 4 + 3 + 5 + 4 && vt.every(Boolean), "👆 le toucher = le dessin : à 3, 4 et 5 bonnets, toucher près du bord d'un bonnet choisit CE bonnet ; pile entre deux bonnets, rien", vt);
    ok(!err.length, "pas à pas : 0 erreur JS", err); await ctx.close(); }

  /* ---------- 5 · 📸 à l'écran (390 px, clair et sombre) : la vraie case du 21, une vraie partie au doigt ---------- */
  for (const sombre of [false, true]) { const { ctx, p, err } = await page(b, sombre), S_ = sombre ? "sombre" : "clair";
    await p.evaluate(() => { ouvrirAvent(); ouvrirCaseAvent(21); }); await p.waitForSelector(".av-case [data-avj='go']", { timeout: 10000 });
    await p.click(".av-case [data-avj='go']"); await p.waitForTimeout(400);
    const fige = async (r, quoi) => p.evaluate(([r, quoi]) => { const J = JEUX_AVENT.gobelets, G = document.querySelector(".av-case").jeu.etat(), S = G.s; if (!J.majVraie) J.majVraie = J.maj; J.maj = () => { };
      S.r = r; avNouveauMelange(G); G.score = r; if (quoi === "montre") S.tm = .5; else { const k = Math.max(0, S.sw.findIndex(x => x.length > 1)); S.ph = "melange"; S.k = k; S.tm = avDureeEchange(S, k) * .45; } return { N: S.N, dbl: quoi === "montre" ? 0 : S.sw[S.k].length }; }, [r, quoi]);
    const dege = () => p.evaluate(() => { const J = JEUX_AVENT.gobelets; if (J.majVraie) { J.maj = J.majVraie; delete J.majVraie; } });
    if (!sombre) { // une vraie partie, au doigt, jusqu'à la 12e manche (5 bonnets)
      const r = await p.evaluate(() => new Promise(fin => { const ov = document.querySelector(".av-case"), cv = ov.querySelector("canvas"); let vu = -1; const t0 = performance.now();
        const ev = (type, x, y) => { const b = cv.getBoundingClientRect(); cv.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, clientX: b.left + x * b.width / 320, clientY: b.top + y * b.height / 400, pointerType: "touch", pointerId: 3, isPrimary: true })); };
        (function image() { const G = ov.jeu.etat(), S = G.s; if (S.r >= 11 || G.fin || performance.now() - t0 > 150000) return fin({ r: S.r, score: G.score, fin: !!G.fin, N: S.N });
          if (S.ph === "choix" && vu !== S.r) { vu = S.r; const P = avGobPlaces(S.N), x = P.x[S.pos[S.cad]]; ev("pointerdown", x, 240); ev("pointerup", x, 240); }
          requestAnimationFrame(image); })(); }));
      ok(r.r === 11 && r.score === 11 && !r.fin && r.N === 5, "une vraie partie au doigt (vraie boucle, 390 px) : 11 manches trouvées, la 12e se joue à 5 bonnets", r); }
    const a = await fige(5, "montre"); await p.waitForTimeout(150); await p.locator(".av-case .av-carte").screenshot({ path: DOSSIER + "/gobelets-manche-6-un-bonnet-de-plus-" + S_ + ".png" });
    const c = await fige(10, "melange"); await p.waitForTimeout(150); await p.locator(".av-case .av-carte").screenshot({ path: DOSSIER + "/gobelets-manche-11-cinq-bonnets-" + S_ + ".png" });
    const d = await fige(14, "melange"); await p.waitForTimeout(150); await p.locator(".av-case .av-carte").screenshot({ path: DOSSIER + "/gobelets-manche-15-deux-a-la-fois-" + S_ + ".png" });
    await dege();
    const deb = await p.evaluate(() => { const l = []; document.querySelectorAll("body *").forEach(e => { const r = e.getBoundingClientRect(); if (r.width && (r.right > innerWidth + 1 || r.left < -1) && e.closest(".av-case")) l.push(e.className || e.tagName); }); return l.slice(0, 5); });
    ok(a.N === 4 && c.N === 5 && d.N === 5 && c.dbl === 2 && !deb.length, "captures (" + S_ + ", 390 px) : manche 6 (4 bonnets), 11 et 15 (5 bonnets) ; rien ne déborde de l'écran", { a, c, d, deb });
    ok(!err.length, "à l'écran (" + S_ + ") : 0 erreur JS", err); await ctx.close(); }
  await b.close();
  console.log("\nCaptures : " + DOSSIER);
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
