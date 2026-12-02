/* Test (02/12/2026, décision de Théo) · 🧭 Calendrier de l'Avent : MÊME PARCOURS pour tout le monde dans les 7 jeux d'adresse
   (cadeaux — ajouté le 02/12 par Théo —, boules, flocons, livraison, biscuits, cheminees, luge). Fausses données uniquement (serveur Google intercepté).
   Serveur local ouvert : python3 -m http.server 8771 &  puis  node outils-tests/tavent-parcours.js   (PORT=… pour un autre port, CAPTURES=… pour les captures)
   Vérifie :
   1. pour chacun des 7 jeux, deux parties jouées par deux pilotes automatiques DIFFÉRENTS (un parfait, un maladroit qui touche partout) donnent
      exactement la même suite d'apparitions (les N premiers objets ou obstacles : positions, types, instants ; biscuits : le n-ième biscuit) ;
      la suite ne dépend pas non plus de la cadence d'images (pas de 1/60 s réguliers ou irréguliers) ; la partie suivante redonne la même suite ;
      le tirage du parcours (G.rp) ne lit jamais Math.random ;
   2. les jeux de mémoire et de réflexe (memory, chaussettes) gardent le hasard (deux parties différentes) ;
   3. dans la vraie appli : l'écran d'accueil des 7 jeux dit « 🧭 Même parcours pour tout le monde » (et seulement eux) ; dans la luge, « Rejouer »
      redonne les mêmes sapins aux mêmes instants ; 0 erreur JS ; capture à 390 px. */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "avent-parcours");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 87, genere: "2026-12-05T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const JOUEUR = { role: "perso", nom: "Clément" };
const ADRESSE = ["cadeaux", "boules", "flocons", "livraison", "biscuits", "cheminees", "luge"];
const CASE = { cadeaux: 2, renne: 3, pile: 4, boules: 6, memory: 7, cheminees: 8, flocons: 10, chaussettes: 11, bonshommes: 12, guirlande: 14, livraison: 15, biscuits: 16, rennes: 17, luge: 19, gobelets: 21, feux: 23 };
const TOUTES = Array.from({ length: 24 }, (_, i) => i + 1);
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "avent" || c.action === "aventCase") return r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "aventCase" ? { ok: true, repart: 1, accepte: true, ouvert: true, mes: {} } : { ok: true, repart: 1, ouvert: true, mes: {} }) });
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : donnees(JOUEUR)) }); });
  await p.addInitScript(f => { localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.aventRepart", "1"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1"); localStorage.setItem("versus.lutinVu", "1"); localStorage.setItem("versus.bullePortrait", "1"); localStorage.setItem("versus.chauffe1", "1"); localStorage.setItem("versus.saison1", "1"); localStorage.setItem("versus.ecurieTeaser", "1");
    localStorage.setItem("versus.avent", JSON.stringify(f)); }, TOUTES);
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1200);
  await p.evaluate(() => document.querySelectorAll(".tuto").forEach(x => x.remove()));
  await p.evaluate(() => { try { allerA("trophees"); } catch (e) { } }); await p.waitForTimeout(300);
  return { ctx, p, err };
}

/* ---------- Dans la page : deux pilotes très différents et l'enregistreur des apparitions ---------- */
function installer() {
  const r6 = x => Math.round(x * 1e6) / 1e6;
  /** ce qui apparaît dans chaque jeu (lu sur l'état du jeu après chaque pas) : objets nouveaux seulement */
  const LIRE = {
    cadeaux: (S, vu, out) => S.l.forEach(o => { if (!vu.has(o) && o.ts !== undefined) { vu.add(o); out.push([r6(o.x), o.ch, r6(o.v), r6(o.ts)]); } }),
    boules: (S, vu, out) => S.tr.forEach((t, i) => { if (t.type && t.t0 !== undefined && !vu.has(i + ":" + t.t0)) { vu.add(i + ":" + t.t0); out.push([i, t.type, r6(t.t0), r6(t.res)]); } }),
    flocons: (S, vu, out) => S.f.forEach(f => { if (!vu.has(f)) { vu.add(f); out.push([r6(f.x0), r6(f.v), r6(f.w), f.or, r6(f.r), r6(f.t0)]); } }),
    livraison: (S, vu, out) => S.m.forEach(m => { if (!vu.has(m)) { vu.add(m); out.push([r6(m.p), r6(m.h), r6(m.cx), m.col]); } }),
    biscuits: (S, vu, out) => { const b = S.b; if (b && !vu.has(b)) { vu.add(b); out.push([b.i, b.k, r6(b.a)]); } },
    cheminees: (S, vu, out) => S.o.forEach(o => { if (!vu.has(o)) { vu.add(o); out.push([r6(o.cy), r6(o.gap), r6(o.p)]); } }),
    luge: (S, vu, out) => S.o.forEach(o => { if (!vu.has(o)) { vu.add(o); out.push([r6(o.x), r6(o.r), o.roc, r6(o.t0)]); } })
  };
  /** parfait : joue bien (vise juste, trie juste, évite) ; maladroit : touche n'importe où, très souvent, se trompe */
  const PIL = {
    parfait: {
      cadeaux: (G, J) => { const g = G.s.l.filter(o => !o.ch && o.y < 372).sort((a, b) => b.y - a.y)[0]; if (g) J.toucher(G, g.x, 300, "move"); },
      boules: (G, J) => { const t = G.s.tr.find(z => z.type === "lutin" && !z.touche && z.h > .3); if (t) J.toucher(G, t.x, t.y - 30, "down"); },
      flocons: (G, J) => { const f = G.s.f.filter(z => z.y > 0).sort((a, b) => b.y - a.y)[0]; if (f) J.toucher(G, f.x, f.y, "down"); },
      livraison: (G, J) => { const v = 80 + G.t * 2.2; G.s.m.forEach(m => { if (m.vise || m.servie || m.ratee) return; const top = G.H - 40 - m.h - 26, T = Math.sqrt(2 * (top - 84) / 520) + 1 / 120;
        if ((m.x + m.cx - 80) / v - T <= 0) { m.vise = 1; J.toucher(G, 160, 200, "down"); } }); },
      biscuits: (G, J) => { const b = G.s.b; if (b && b.c === null && b.y > 120) J.toucher(G, b.k ? 250 : 70, 250, "down"); },
      cheminees: (G, J) => { const S = G.s, o = S.o.find(z => z.x + 28 > 62); const cible = o ? o.cy + 8 : 200; if (S.y > cible && S.vy > -40) J.toucher(G, 160, 200, "down"); },
      luge: (G, J) => { const S = G.s; let best = S.c, bd = -1; for (let x = 20; x <= 300; x += 10) { const d = Math.min(999, ...S.o.filter(o => o.y > 60 && o.y < 330).map(o => Math.abs(o.x - x) - o.r)); if (d > bd + 1) { bd = d; best = x; } } J.toucher(G, best, 300, "move"); }
    },
    maladroit: (G, J, rnd) => { if (rnd() < .3) J.toucher(G, rnd() * 320, rnd() * 400, rnd() < .5 ? "down" : "move"); }
  };
  /** une partie : vraie fabrication (jeuAvent → nouveau(true), comme « Jouer » / « Rejouer »), vrai moteur (avPas) ; on continue après la fin
      pour comparer de longues suites (le parcours ne doit jamais dépendre de ce que fait le joueur, même mort) */
  window.partieAv = (id, pilote, opts) => {
    opts = opts || {}; const J = JEUX_AVENT[id], zone = document.createElement("div"), h = opts.h || jeuAvent(zone, id); h.stop(); h.demarrer();
    const G = h.etat(); G.son = () => { }; let fin = null; G.finir = () => { if (fin === null) fin = G.t; G.fin = true; };
    let s = (opts.graine || 7) >>> 0; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    const vu = new Set(), out = [], tmax = opts.tmax || 60; let nAvantFin = 0;
    const joue = pilote === "parfait" ? PIL.parfait[id] : pilote === "maladroit" ? PIL.maladroit : () => { };
    while (G.t < tmax && out.length < (opts.n || 40)) {
      const dt = opts.irregulier ? (1 + rnd() * 3) / 120 : 1 / 60;   // irrégulier : de 1/120 à 1/30 s
      if (!G.fin || opts.continuer !== false) joue(G, J, rnd);
      G.fin = false; avPas(J, G, dt); LIRE[id](G.s, vu, out); if (fin === null) nAvantFin = out.length;
    }
    return { out, fin, nAvantFin, score: G.score, h };
  };
  /** le tirage du parcours n'appelle jamais Math.random (on compte les appels) */
  window.rpSansMathRandom = id => { const mr = Math.random; let appels = 0; Math.random = () => { appels++; return mr(); };
    try { const rp = avParcours(id); for (let i = 0; i < 500; i++) rp(); return appels; } finally { Math.random = mr; } };
}

(async () => {
  const b = await chromium.launch(), ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); };
  const N = 30;
  { const { ctx, p, err } = await page(b, { quand: "2026-12-24T09:00:00" });
    await p.evaluate(installer);
    // 1 · les 7 jeux d'adresse : même suite quel que soit le pilote, la cadence d'images, et d'une partie à la suivante
    for (const id of ADRESSE) {
      const r = await p.evaluate(([id, N]) => {
        const A = partieAv(id, "parfait", { n: N, tmax: 400 }), B = partieAv(id, "maladroit", { n: N, tmax: 400, graine: 99 }), C = partieAv(id, "parfait", { n: N, tmax: 400, irregulier: true, graine: 3 });
        const D2 = partieAv(id, "maladroit", { n: N, tmax: 400, graine: 5, h: B.h });   // la partie suivante, sur le même jeu (comme « Rejouer »)
        return { A: A.out, B: B.out, C: C.out, D: D2.out, finA: A.fin, finB: B.fin, nA: A.nAvantFin, nB: B.nAvantFin, sA: A.score, sB: B.score, mr: rpSansMathRandom(id) };
      }, [id, N]);
      const n = Math.min(r.A.length, r.B.length), forme = x => JSON.stringify(id === "biscuits" ? x.slice(1) : id === "boules" ? x.slice(0, 2) : id === "livraison" ? x.slice(1) : x.slice(0, -1));
      const tol = (a, b) => a.length === b.length && a.every((x, i) => x.every((v, j) => typeof v === "number" ? Math.abs(v - b[i][j]) < 1e-6 : v === b[i][j]));
      ok(r.A.length >= N && r.B.length >= N && JSON.stringify(r.A.slice(0, N)) === JSON.stringify(r.B.slice(0, N)),
        id + " · pilote parfait et pilote maladroit : les " + N + " premières apparitions sont identiques (positions, types" + (id === "biscuits" ? ", n-ième biscuit" : id === "livraison" ? ", maisons sur la route" : ", instants") + ") ; le maladroit a fini à " + (r.finB === null ? "—" : r.finB.toFixed(1) + " s") + " (" + r.nB + " apparitions avant), le parfait à " + (r.finA === null ? "—" : r.finA.toFixed(1) + " s") + " (" + r.nA + ")",
        { A: r.A.slice(0, 3), B: r.B.slice(0, 3), n });
      ok(new Set(r.A.slice(0, N).map(forme)).size >= 6, id + " · le parcours est varié (pas le même objet en boucle) : " + new Set(r.A.slice(0, N).map(forme)).size + " formes différentes sur " + N, r.A.slice(0, 5));
      ok(tol(r.C.slice(0, N), r.A.slice(0, N)), id + " · même parcours avec des images irrégulières (1/120 à 1/30 s)", { A: r.A.slice(0, 2), C: r.C.slice(0, 2) });
      ok(JSON.stringify(r.D.slice(0, N)) === JSON.stringify(r.A.slice(0, N)), id + " · la partie suivante redonne la même suite", { A: r.A.slice(0, 2), D: r.D.slice(0, 2) });
      ok(r.mr === 0, id + " · le tirage du parcours n'appelle jamais Math.random (" + r.mr + " appel)");
      console.log("     " + id + " : 3 premières = " + JSON.stringify(r.A.slice(0, 3)));
    }
    // les règles ne changent pas : vies, bornes
    const reg = await p.evaluate(ids => ({ vies: ids.filter(id => JEUX_AVENT[id].vies), parcours: Object.keys(JEUX_AVENT).filter(k => JEUX_AVENT[k].parcours), bornes: ids.map(id => AV_BORNES[id]) }), ADRESSE);
    ok(reg.parcours.slice().sort().join() === ADRESSE.slice().sort().join(), "seuls les 7 jeux d'adresse ont le parcours fixe " + JSON.stringify(reg.parcours));
    ok(reg.vies.join() === "cadeaux,boules,flocons,livraison,biscuits", "règles inchangées (3 vies : cadeaux, boules, flocons, livraison, biscuits) " + JSON.stringify(reg));
    // 2 · memory et chaussettes : toujours le hasard
    const h = await p.evaluate(() => {
      const cad = () => { const hh = jeuAvent(document.createElement("div"), "chaussettes"); hh.stop(); hh.demarrer(); return JSON.stringify(hh.etat().s.l.map(z => [z.c, z.m])); };
      const mem = () => { const hh = jeuAvent(document.createElement("div"), "memory"); hh.stop(); hh.demarrer(); return hh.etat().s.k.map(z => z.id).join(""); };
      return { c1: cad(), c2: cad(), m1: mem(), m2: mem(), m3: mem() }; });
    ok(h.c1 !== h.c2, "🧦 chaussettes : deux parties différentes (le hasard est gardé)");
    ok(h.m1 !== h.m2 || h.m2 !== h.m3, "🔮 memory : deux parties différentes (le hasard est gardé) " + [h.m1, h.m2, h.m3].join(" / "));
    ok(!err.length, "0 erreur JS " + JSON.stringify(err)); await ctx.close(); }

  // 3 · dans la vraie appli : la ligne « Même parcours » sur l'accueil des 7 jeux (et seulement eux) ; « Rejouer » à la luge redonne les mêmes sapins
  for (const sombre of [false, true]) {
    const { ctx, p, err } = await page(b, { quand: "2026-12-24T09:00:00", sombre }), tag = sombre ? " (sombre)" : "";
    await p.evaluate(() => ouvrirAvent()); await p.waitForTimeout(300);
    const lignes = {};
    for (const id of Object.keys(CASE)) {
      await p.evaluate(n => { document.querySelectorAll(".av-case").forEach(x => { if (x.jeu) x.jeu.stop(); x.remove(); }); ouvrirCaseAvent(n); }, CASE[id]); await p.waitForTimeout(150);
      lignes[id] = await p.evaluate(() => { const v = document.querySelector(".av-case .avj-voile"), n = v && v.querySelector(".avj-parcours"), r = n && n.getBoundingClientRect();
        return n ? { t: n.innerText, vis: r.width > 0 && r.height > 0 && r.right <= innerWidth + 1 && r.left >= -1 } : null; });
      if (id === "flocons" && !sombre) await p.locator(".av-case .avj").screenshot({ path: DOSSIER + "/accueil-flocons.png" });
      if (id === "luge" && sombre) await p.locator(".av-case .avj").screenshot({ path: DOSSIER + "/accueil-luge-sombre.png" });
    }
    const avec = Object.keys(lignes).filter(k => lignes[k]);
    ok(avec.slice().sort().join() === ADRESSE.slice().sort().join() && avec.every(k => lignes[k].t === "🧭 Même parcours pour tout le monde" && lignes[k].vis), "l'accueil des 7 jeux d'adresse (et d'eux seuls) dit « 🧭 Même parcours pour tout le monde », visible, sans déborder" + tag, lignes);
    // la luge, deux vraies parties de suite (vraie boucle d'animation, « Rejouer »)
    await p.evaluate(n => { document.querySelectorAll(".av-case").forEach(x => { if (x.jeu) x.jeu.stop(); x.remove(); }); ouvrirCaseAvent(n); }, CASE.luge); await p.waitForTimeout(150);
    const suite = async () => { const l = []; const t0 = Date.now();
      while (Date.now() - t0 < 2500) { const o = await p.evaluate(() => document.querySelector(".av-case").jeu.etat().s.o.map(z => [Math.round(z.x * 1e4) / 1e4, z.roc, Math.round(z.t0 * 1e3) / 1e3])); o.forEach(z => { if (!l.some(y => y[2] === z[2])) l.push(z); }); await p.waitForTimeout(100); }
      return l.sort((a, b) => a[2] - b[2]).slice(0, 4); };
    await p.click(".av-case [data-avj='go']"); await p.evaluate(() => { const G = document.querySelector(".av-case").jeu.etat(); G.s.c = G.s.x = -999; });   // la luge hors piste : aucun choc
    const s1 = await suite();
    await p.evaluate(() => document.querySelector(".av-case").jeu.etat().finir()); await p.waitForTimeout(300);
    await p.click(".av-case [data-avj='go']"); await p.evaluate(() => { const G = document.querySelector(".av-case").jeu.etat(); G.s.c = G.s.x = -999; });
    const s2 = await suite();
    ok(s1.length >= 3 && JSON.stringify(s1.map(x => [x[0], x[1]])) === JSON.stringify(s2.map(x => [x[0], x[1]])) && s1.every((x, i) => Math.abs(x[2] - s2[i][2]) < .01), "🛝 vraie appli : « Rejouer » redonne les mêmes sapins et rochers, aux mêmes instants" + tag, { s1, s2 });
    await p.evaluate(() => document.querySelectorAll(".av-case").forEach(x => { if (x.jeu) x.jeu.stop(); x.remove(); }));
    ok(!err.length, "0 erreur JS" + tag + " " + JSON.stringify(err)); await ctx.close(); }

  await b.close(); console.log("\nCaptures : " + DOSSIER); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
