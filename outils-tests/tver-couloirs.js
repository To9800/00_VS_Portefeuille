/* Test (01/12/2026, v21.51) · 🪱 l'épreuve du ver : TROIS COULOIRS, annonces des rochers, caméra « drone », chrono qui récompense l'habileté.
   - glisser (ou ←/→, A/D) = un couloir de côté en ≈ 0,2 s ; jamais 3 rochers de front ; l'épice et les cercles rouges sont sur les couloirs ;
   - ≈ 2 s avant un rocher, des chevrons rouges s'allument sur son couloir ; les cercles rouges se voient au moins 1,5 s avant ;
   - deux pilotes automatiques sur le même parcours : « parfait » (toute l'épice possible, aucun choc) et « maladroit » (aucune épice, 4 chocs) :
     l'écart doit être net (15 à 25 %) et les deux temps restent dans la fourchette du Baron (60 à 100 s) ;
   - la caméra ne rentre jamais dans le ver, le ver tient dans le tiers bas de l'écran ; 0 erreur JS. Fausses données (serveur intercepté).
   Lancer depuis la racine : python3 -m http.server 8794 &  puis  PORT=8794 node outils-tests/tver-couloirs.js  (CAPTURES=dossier) */
const { chromium } = require("playwright"), os = require("os"), path = require("path"), fs = require("fs");
const OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "ver-couloirs"); fs.mkdirSync(OUT, { recursive: true });
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"], ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = { ok: true, version: 105, genere: "2026-12-02T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA"], personnes: NOMS.map(n => ({ nom: n, rows: [ligne(202610, 990, .01), ligne(202611, 1000, .004)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, .01], [202611, .005]], resume: [], dateComparaison: null, tauxSansRisque: .03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {},
  pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session: { role: "admin" }, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} };
const baron = { ok: true, mois: 202612, pvMax: 600, pv: 365, battu: false, coups: [{ nom: "Théo", t: null, d: 0 }, { nom: "Kévin", t: 75, d: 125 }] };
const ko = [], ok = (c, t) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t); };

/** pilote automatique (dans la page) : fait toute la course pas à pas (1/60 s), sans dessiner */
function piloter(type) {
  const J = __VER(), P = J.P, dt = 1 / 60; let n = 0, plongees = 0;
  if (type === "maladroit") { P.epice.forEach(q => { q.pris = true; }); P.marteleurs.forEach(m => { m.pris = true; }); }   // le maladroit ne touche JAMAIS l'épice (ni les marteleurs) : on la retire de son parcours
  const devant = (o, a, b) => o.s - J.s > a && o.s - J.s < b;
  const roc = (k, a, b) => P.rocs.some(o => !o.touche && o.voie === k && devant(o, a, b));
  const bombe = (k, a, b) => P.bombes.some(x => !x.fait && devant(x, a, b) && x.c[k].actif);
  const epice = (k, a, b) => P.epice.filter(q => !q.pris && q.voie === k && devant(q, a, b)).length;
  const marteleur = (k, a, b) => P.marteleurs.some(m => !m.pris && m.voie === k && devant(m, a, b));
  while (J.etat !== "fin" && n++ < 60 * 400) {
    if (J.etat === "course") {
      const v = Math.max(J.v, 20), D = v * 1.6, sc = [0, 1, 2].map(k => {
        let x = (roc(k, -3, D) || bombe(k, -3, D)) ? -1000 : 0;
        if (type === "parfait") x += epice(k, -2, v * 2.2) * 10 + (marteleur(k, -2, v * 2) ? 30 : 0);
        else if (J.chocs < 4 && roc(k, -1, D)) x += 1500;   // le maladroit fonce dans les 4 premiers rochers, puis les évite
        return x - Math.abs(k - J.voie) * .5; });
      const best = sc.indexOf(Math.max(...sc));
      if (best !== J.voie) { const k = J.voie + Math.sign(best - J.voie); if (!roc(k, -3, v * .35) && !bombe(k, -3, v * .35)) J.allerVoie(k); }
      const bouclier = P.boucliers.some(b => !b.fait && devant(b, 0, Math.max(6, v * .12)));
      const rocheProche = type === "parfait" && (roc(J.voie, 0, Math.max(5, v * .1)) || bombe(J.voie, 0, Math.max(5, v * .1)));   // le maladroit coincé entre épice et rochers passe dessous
      if ((bouclier || rocheProche) && J.plonge <= 0 && J.recharge <= 0) { J.plonger(); plongees++; }
    }
    J.simuler(dt);
  }
  return { t: J.chrono, ep: J.ep, epTotal: P.epice.length, chocs: J.chocs, combo: J.comboMax, plongees, fini: J.etat === "fin" };
}

(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, serviceWorkers: "block", hasTouch: true }), p = await ctx.newPage(), err = [], coups = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error") err.push(m.text()); });
  await p.clock.setFixedTime(new Date("2026-12-02T10:00:00"));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"); if (c.action === "ver") { if (c.op === "coup") coups.push(c.temps); return r.fulfill({ contentType: "application/json", body: JSON.stringify(baron) }); }
    r.fulfill({ contentType: "application/json", body: JSON.stringify(["avent", "aventCase", "tickets", "tresors", "mj"].includes(c.action) ? { ok: true, ouvert: true, mes: {}, tresors: [], trouves: [], total: 0 } : donnees) }); });
  await p.addInitScript(() => { ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.q3dAffichette", "versus.ecurieTeaser"].forEach(k => localStorage.setItem(k, "1")); localStorage.setItem("versus.cle", "x"); sessionStorage.setItem("versus.adminOn", "1"); window.VER_SON_OFF = true; });
  await p.goto("http://localhost:" + (process.env.PORT || 8794) + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1200);
  await p.evaluate(() => { document.querySelectorAll(".revel, .tuto, .regles, .ba").forEach(x => x.remove()); allerA("trophees"); }); await p.waitForTimeout(1200);
  const ouvrir = async () => { await p.evaluate(() => { if (window.__VER()) fermerVer(); ouvrirVer(); }); await p.waitForTimeout(600); if (await p.$(".ver-tourne.on")) await p.click(".ver-tourne button"); };

  // 1 · le parcours sur les couloirs
  await ouvrir();
  const parc = await p.evaluate(() => { const J = __VER(), P = J.P, C = J.COULOIRS, rang = {}; P.rocs.forEach(o => { const k = Math.round(o.s / 8); (rang[k] = rang[k] || new Set()).add(o.voie); });
    return { mode3d: !!J.mode3d, rocs: P.rocs.length, surCouloir: P.rocs.every(o => C.includes(Math.round(C[o.voie])) && Math.abs(o.u - C[o.voie]) <= 1.01), maxDeFront: Math.max(...Object.values(rang).map(s => s.size)),
      deux: P.rocs.filter((o, i) => P.rocs.some((x, j) => j !== i && Math.abs(x.s - o.s) < 4)).length / 2, epice: P.epice.length, epSurCouloir: P.epice.every(q => q.u === C[q.voie]), risquees: P.epice.filter(q => q.risque).length,
      cercles: P.bombes.every(x => x.c.length === 3 && x.c.filter(c => c.actif).length === 2 && x.c.every((c, k) => c.u === C[k])) }; });
  ok(parc.mode3d, "l'épreuve s'ouvre en 3D");
  ok(parc.rocs > 20 && parc.surCouloir, "les " + parc.rocs + " rochers sont posés sur les 3 couloirs");
  ok(parc.maxDeFront <= 2 && parc.deux > 0, "un rocher prend 1 couloir, parfois 2 (" + parc.deux + " rangées doubles), jamais les 3 (au plus " + parc.maxDeFront + " de front)");
  ok(parc.epSurCouloir && parc.risquees > 0, "l'épice est sur les couloirs (" + parc.epice + " grains, dont " + parc.risquees + " sur des traînées « risquées », juste derrière un rocher)");
  ok(parc.cercles, "les cercles rouges des ornithoptères sont sur les couloirs (2 sur 3, toujours un trou)");

  // 2 · changer de couloir : glisser et clavier, ≈ 0,2 s
  await p.evaluate(() => { const J = __VER(); for (let i = 0; i < 600 && J.etat === "depart"; i++) J.simuler(1 / 30); });   // le compte à rebours, sans attendre les images (machine de test lente)
  const gl = await p.evaluate(() => { const J = __VER(), o = J.o, r = o.getBoundingClientRect(), ev = (t, x) => o.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: r.height / 2, bubbles: true, pointerId: 1 }));
    J.allerVoie(1); for (let i = 0; i < 60; i++) J.simuler(1 / 60); const v0 = J.voie; ev("pointerdown", 400); ev("pointermove", 470); ev("pointerup", 470); const v1 = J.voie;
    let t = 0; while (Math.abs(J.u - J.COULOIRS[J.voie]) > .7 && t < 2) { J.simuler(1 / 60); t += 1 / 60; }
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true })); const v2 = J.voie; document.dispatchEvent(new KeyboardEvent("keydown", { key: "a", bubbles: true })); const v3 = J.voie;
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "d", bubbles: true })); const v4 = J.voie; return { v0, v1, v2, v3, v4, t: +t.toFixed(2) }; });
  ok(gl.v0 === 1 && gl.v1 === 2, "un glissement vers la droite = un couloir à droite " + JSON.stringify(gl));
  ok(gl.t >= .12 && gl.t <= .3, "le glissement est doux et rapide : " + gl.t + " s pour changer de couloir");
  ok(gl.v2 === 1 && gl.v3 === 0 && gl.v4 === 1, "au clavier : ← et A vont à gauche, D à droite");

  // 3 · les annonces : chevrons rouges ≈ 2 s avant un rocher ; cercles rouges visibles ≥ 1,5 s avant
  const ann = await p.evaluate(() => { const J = __VER(), r = J.P.rocs.find(o => o.s > J.s + 600 && !J.P.rocs.some(x => x !== o && Math.abs(x.s - o.s) < 60)); J.s = r.s - 170; J.allerVoie(r.voie === 1 ? 0 : 1); J.hist = []; J._annR = r; return { s: r.s, voie: r.voie }; });
  await p.evaluate(async () => { const J = __VER(), r = J._annR, image = () => new Promise(f => requestAnimationFrame(() => requestAnimationFrame(f)));   // on avance par petits pas, une image dessinée à chaque pas
    for (let i = 0; i < 400 && !r.annonce && J.s < r.s; i++) { J.simuler(1 / 30); await image(); } });
  const a1 = await p.evaluate(() => { const J = __VER(), r = J._annR; return { d: r.annonce && Math.round(r.annonce.d), v: Math.round(J.v), sec: r.annonce ? +(r.annonce.d / Math.max(J.v, 1)).toFixed(2) : 0 }; });
  await p.waitForTimeout(300); await p.screenshot({ path: OUT + "/annonce-rocher.png" });
  ok(a1.sec >= 1.8 && a1.sec <= 2.6, "un rocher s'annonce (chevrons rouges sur son couloir) ≈ 2 s avant : " + a1.sec + " s (" + a1.d + " m à " + a1.v + " m/s)");
  const cer = await p.evaluate(() => { const J = __VER(), b = J.P.bombes.find(x => !x.fait); J.s = b.s - Math.max(J.v, J.V3 * .9) * 2.3; J.allerVoie(1); J.hist = []; J._annB = b; return b.s; });
  await p.waitForTimeout(2500);
  const c1 = await p.evaluate(() => { const J = __VER(), b = J._annB, cam = J._cam, el = document.querySelector(".ver-3d"), W = el.clientWidth, H = el.clientHeight;
    const nrm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, sub = (a, c) => a.map((x, i) => x - c[i]), dot = (a, c) => a[0] * c[0] + a[1] * c[1] + a[2] * c[2], cr = (a, c) => [a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]];
    const e = cam.e, f = nrm(sub(cam.c, e)), r = nrm(cr(f, [0, 1, 0])), u = cr(r, f), th = Math.tan(cam.fov / 2), pr = p2 => { const v = sub(p2, e), z = dot(v, f); return z < .3 ? null : [W / 2 * (1 + dot(v, r) / (z * th * W / H)), H / 2 * (1 - dot(v, u) / (z * th))]; };
    const vus = b.c.filter(c => c.actif).map(c => { const q = J.pt(b.s, c.u); return pr([q.x, q.y, q.z]); }).filter(s => s && s[0] > 0 && s[0] < W && s[1] > 0 && s[1] < H * .66);
    return { avance: +((b.s - J.s) / Math.max(J.v, 1)).toFixed(2), vus: vus.length }; });
  await p.screenshot({ path: OUT + "/annonce-cercles.png" });
  ok(c1.vus === 2 && c1.avance >= 1.5, "les 2 cercles rouges sont à l'écran, au-dessus du ver, " + c1.avance + " s avant d'y arriver");

  // 4 · le chrono récompense l'habileté : deux pilotes automatiques, même parcours
  await ouvrir(); const parfait = await p.evaluate(piloter, "parfait");
  await ouvrir(); const maladroit = await p.evaluate(piloter, "maladroit");
  const ecart = (maladroit.t - parfait.t) / maladroit.t;
  console.log("   parfait :", JSON.stringify(parfait), "\n   maladroit :", JSON.stringify(maladroit));
  ok(parfait.fini && maladroit.fini, "les deux pilotes finissent la course");
  ok(parfait.chocs === 0 && parfait.ep >= parfait.epTotal * .8, "« parfait » : aucun choc, " + parfait.ep + "/" + parfait.epTotal + " épices, combo ×" + parfait.combo);
  ok(maladroit.chocs === 4 && maladroit.ep === 0 && maladroit.epTotal === parfait.epTotal, "« maladroit » : 4 chocs, aucune épice");
  ok(ecart >= .15 && ecart <= .25, "l'écart est net : parfait " + parfait.t.toFixed(1) + " s, maladroit " + maladroit.t.toFixed(1) + " s (" + Math.round(ecart * 100) + " % plus rapide)");
  ok(parfait.t >= 60 && maladroit.t <= 100, "les deux temps restent dans la fourchette du Baron (60 à 100 s)");
  ok(coups.length === 2, "chaque tour fini part au serveur une fois (" + coups.join(" s, ") + " s)");

  // 5 · la caméra : jamais dans le ver, le ver dans le tiers bas (une course en zigzag avec plongées)
  await ouvrir(); await p.evaluate(() => { const J = __VER(); for (let i = 0; i < 600 && J.etat === "depart"; i++) J.simuler(1 / 30); });   // le compte à rebours, sans attendre les images (machine de test lente)
  await p.evaluate(() => { window.__cam = { clr: 1e9, sol: 1e9, ver: 0, n: 0 }; let k = 0;
    window.__zz = setInterval(() => { const J = __VER(); if (!J || J.etat !== "course") return; if (k++ % 8 === 0) J.allerVoie([0, 2, 1, 0, 2][k % 5]); if (k % 20 === 0) { J.recharge = 0; J.plonger(); } }, 110);
    window.__mes = setInterval(() => { const J = __VER(); if (!J || !J._cam || !J._E || J.etat !== "course") return; const e = J._cam.e; let m = 1e9; for (const P of J._E) m = Math.min(m, Math.hypot(e[0] - P.c[0], e[1] - P.c[1], e[2] - P.c[2]) - P.R.r);
      const s = Piste.outils.sable(e[0], e[2]), q = J.pt(J.s, J.u); __cam.clr = Math.min(__cam.clr, m); __cam.sol = Math.min(__cam.sol, e[1] - Math.max(s === null ? q.y : s, q.y)); __cam.n++; }, 40); });
  await p.waitForTimeout(12000); const cam = await p.evaluate(() => { clearInterval(window.__zz); clearInterval(window.__mes); return window.__cam; });
  ok(cam.n > 50 && cam.clr > 3 && cam.sol > 3, "la caméra ne rentre jamais dans le ver ni dans le sable (au plus près : " + cam.clr.toFixed(1) + " m de la peau, " + cam.sol.toFixed(1) + " m du sable, " + cam.n + " mesures)");
  await p.screenshot({ path: OUT + "/course-couloirs.png" });
  await p.evaluate(() => fermerVer());
  ok(!err.length, "0 erreur JS " + JSON.stringify(err.slice(0, 5)));
  await b.close(); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
