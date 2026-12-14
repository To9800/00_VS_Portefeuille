/* Test (14/12/2026, Théo) · 🌌 « Suis l'aurore » (Avent, case du 18/12/2026) et ⚡ « Suis la faille » (Failles, case du 22/12/2027) : LA BOULE QUI SAUTE
   et LA POIGNÉE. Fausses données uniquement (serveur Google intercepté). Téléphone simulé : 390 px, tactile, deviceScaleFactor 2.
   Serveur local : python3 -m http.server 8771 &  puis  node outils-tests/tsuis-poignee.js   (PORT=… pour un autre port, CAPTURES=… pour les captures)
   Les images sont données à la main (requestAnimationFrame remplacé) : 60 i/s avec des à-coups (images en retard de 33, 50, 80, 120, 200, 400 ms,
   un passage « Firefox » où les images arrivent mal réparties, 4 ms puis 29 ms) ; un robot tient la POIGNÉE au doigt (pointerType « touch »).
   Vérifie, pour chaque jeu :
   1. pas de saut : d'une image à l'autre, la boule dessinée n'avance jamais de plus de 1,5 × ce qu'elle avance en une image normale (1/60 s), + 0,5 px ;
      le jeu ne va jamais plus vite que le vrai temps, et n'a jamais plus de 0,3 s de retard sur lui (une image de plus de 0,25 s : le reste est une pause, comme avant) ;
   2. la poignée : dessinée sous la boule avant de poser le doigt (pixels clairs), « Pose ton doigt sur la poignée » ; doigt posé sur la poignée =
      le rond (ce qui compte) est pile sur la boule ; le doigt reste à plus de 45 px de la boule à l'écran (il ne la cache pas) ;
   3. le robot qui tient la poignée finit avec un très bon % (> 90 %), et ce % est celui que le serveur recalcule depuis la trace ;
   4. doigt qui sort du cadre (bas, côté) : rien ne casse, le rond reste dans le cadre ; doigt levé : la poignée revient sous la boule ;
   5. à la souris (ordinateur) : pas de décalage, le rond est sous le pointeur (comme avant) ;
   6. 0 erreur JS ; captures 390 px clair et sombre (partie en cours avec la poignée, fin de partie). */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "suis-poignee");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const donnees = { ok: true, version: 160, genere: "2026-12-08T21:00:00", majTexte: "", enveloppes: ["PEA"], personnes: NOMS.map(nom => ({ nom, rows: [] })),
  marche: { indices: ["S&P 500"], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null,
  session: { role: "admin", nom: "Théo" }, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} };
const etatAvent = () => ({ ok: true, ouvert: true, aujourdhui: 20261218, maintenant: Date.parse("2026-12-18T10:00:00"), fige: false, repart: 1, cases: [18], mes: {}, classements: {}, roi: [], nouveaux: [18], photoBonus: {} });

/** ouvre le jeu (aurore : case 18 de l'Avent ; faille : aperçu admin des Failles, case 22) ; rend { ctx, p, err, envois, sel } */
async function ouvrir(b, jeu, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: !o.souris, isMobile: !o.souris, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" });
  const p = await ctx.newPage(), err = [], envois = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(jeu === "aurore" ? "2026-12-18T10:00:00" : "2026-12-08T21:00:00"));
  await p.route("https://script.google.com/**", r => { let c = {}; try { c = JSON.parse(r.request().postData() || "{}"); } catch (e) { } envois.push(c);
    if (c.action === "avent" && c.op === "debut") return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, debut: true, jeton: "J" + envois.length }) });
    if (c.action === "avent") return r.fulfill({ contentType: "application/json", body: JSON.stringify(Object.assign(etatAvent(), c.op === "score" ? { message: "Record de Noël enregistré.", garde: c.score } : {})) });
    r.fulfill({ contentType: "application/json", body: JSON.stringify(["failles", "tickets", "mj", "jeux", "semaine", "demarrage", "tresors", "coffre"].includes(c.action) ? { ok: true, ouvert: false } : donnees) }); });
  await p.addInitScript(() => { for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "tresorAide:1", "saison1:1", "bullePortrait:1", "chauffe1:1", "ecurieTeaser:1"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    localStorage.setItem("versus.avent", JSON.stringify([18])); sessionStorage.setItem("versus.adminOn", "1"); });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 }); await p.waitForTimeout(1200);
  await p.evaluate(() => document.querySelectorAll(".tuto").forEach(x => x.remove()));
  let sel;
  if (jeu === "aurore") { await p.evaluate(() => { ouvrirAvent(); ouvrirCaseAvent(18); }); sel = ".av-case"; await p.waitForSelector(".av-case canvas"); }
  else { await p.evaluate(() => new Promise(ok => chargerFailles(ok))); await p.evaluate(() => apercuFailles()); await p.waitForSelector(".fa-ov .fa-grille");
    await p.evaluate(() => document.querySelector('.fa-c[data-fa="22"]').click()); sel = ".fa-case"; await p.waitForSelector(".fa-case canvas"); }
  if (o.sombre) await p.evaluate(() => document.documentElement.classList.add("dark"));
  return { ctx, p, err, envois, sel };
}

/** dans la page : remplace requestAnimationFrame par des images données à la main, lance la partie, joue jusqu'au bout avec un robot qui tient la poignée */
async function jouer(p, sel, jeu, o) {
  await p.evaluate(() => { window.__q = []; window.requestAnimationFrame = f => { __q.push(f); return __q.length; }; window.cancelAnimationFrame = () => { }; });
  await p.waitForTimeout(120);   // la dernière vraie image passe : la boucle s'inscrit désormais dans __q
  await p.evaluate(s => document.querySelector(s + " [data-avj='go'], " + s + " [data-faj='go']").click(), sel);
  await p.waitForFunction(s => { const G = document.querySelector(s).jeu.etat(); return G && G.enJeu; }, sel, { timeout: 8000 });
  return p.evaluate(([sel, jeu, o]) => {
    const boite = document.querySelector(sel), cv = boite.querySelector("canvas"), M = jeu === "aurore" ? AURORE_MOTEUR : FAILLE_MOTEUR, G = () => boite.jeu.etat();
    let ts = performance.now(), reel = 0, vrai = 0, pire = { r: 0 }, retardMax = 0, avance = 0, prise = null, cache = 1e9, horsCadre = null, leve = null, n = 0, av = null;
    const img = ms => { ts += ms; __q.splice(0).forEach(f => f(ts)); if (ms <= 500) { vrai += ms / 1000; reel += ms / 1000; } if (ms > 250 && G().enJeu) reel = Math.min(reel, G().t + .25); };   // vrai : le temps écoulé (hors pause > 0,5 s) ; reel : pareil, mais au-delà de 0,25 s d'un coup, le reste est une pause
    const ecran = (x, y) => { const r = cv.getBoundingClientRect(); return [r.left + x * r.width / 320, r.top + y * r.height / 400]; };
    const doigt = (type, x, y) => { const [cx, cy] = ecran(x, y); cv.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 7, isPrimary: true, pointerType: o.souris ? "mouse" : "touch", clientX: cx, clientY: cy, buttons: type === "pointerup" ? 0 : 1 })); };
    const D = o.souris ? 0 : (typeof AV_POIGNEE === "number" ? AV_POIGNEE : 0);
    // les images : 60 i/s, avec des à-coups (et un passage aux images mal réparties)
    const plan = []; for (let k = 0; k < 1500; k++) plan.push(k % 97 === 40 ? [33, 50, 80, 120, 200, 400][(k / 97 | 0) % 6] : k > 700 && k < 760 ? (k % 2 ? 4 : 29.4) : 16.7);
    let pose = false;
    const sortie = tj => { const k = tj < 6 || tj > 7.3 ? 0 : tj < 6.5 ? (tj - 6) / .5 : tj < 6.8 ? 1 : (7.3 - tj) / .5; return k; };   // le doigt glisse hors du cadre (en bas à droite) puis revient
    for (const ms of plan) {
      const g = G(); if (!g.enJeu) break;
      const tj = Math.max(0, g.t - M.PREP), L = M.tete(tj), k = o.sortie ? sortie(tj) : 0, fx = L[0] + (400 - L[0]) * k, fy = L[1] + D + (470 - L[1] - D) * k;
      if (g.t > .5 && !pose) { doigt("pointerdown", fx, fy); pose = true; }
      else if (pose) {
        if (o.sortie && tj > 9 && tj < 9.3) { if (!leve) { doigt("pointerup", fx, fy); leve = { t: tj }; } }   // levé un instant
        else if (leve && !leve.repose) { leve.poignee = g.s.vuPoignee ? [g.s.vuPoignee[0] - L[0], g.s.vuPoignee[1] - L[1]] : null; doigt("pointerdown", fx, fy); leve.repose = true; }
        else doigt("pointermove", fx, fy);
        if (k === 1 && !horsCadre) horsCadre = g.s.doigt ? g.s.doigt.slice() : null;
        if (k === 0 && g.s.doigt && g.t > M.PREP + .1) { n++; const e = Math.hypot(g.s.doigt[0] - L[0], g.s.doigt[1] - L[1]); if (prise === null || e > prise) prise = e;   // le rond, juste après le geste : sur la boule ?
          const [ax, ay] = ecran(fx, fy), [bx, by] = ecran(L[0], L[1]); cache = Math.min(cache, Math.hypot(ax - bx, ay - by)); }
      }
      img(ms); const g2 = G(), tj2 = Math.max(0, g2.t - M.PREP), vu = g2.s.vu || M.tete(tj2);
      if (g2.t - vrai > avance) avance = g2.t - vrai; if (reel - g2.t > retardMax) retardMax = reel - g2.t;
      if (av && g2.enJeu && g2.t > M.PREP + .05) { const [ax, ay] = ecran(av[0], av[1]), [bx, by] = ecran(vu[0], vu[1]), d = Math.hypot(bx - ax, by - ay),
          N = M.tete(Math.max(0, tj2 - 1 / 60)), [nx, ny] = ecran(N[0], N[1]), nor = Math.hypot(bx - nx, by - ny), r = (d - .5) / Math.max(nor, .01);
        if (d > 1.5 * nor + .5 && r > pire.r) pire = { r: Math.round(r * 100) / 100, d: Math.round(d * 10) / 10, normal: Math.round(nor * 10) / 10, ms, t: Math.round(g2.t * 100) / 100 }; }
      av = g2.enJeu ? vu.slice() : av;
    }
    for (let k = 0; k < 200 && G().enJeu; k++) img(16.7);
    return { fin: !G().enJeu, score: G().score, pire, retard: Math.round(retardMax * 1000) / 1000, avance: Math.round(avance * 1000) / 1000, prise: prise === null ? null : Math.round(prise * 10) / 10,
      cache: Math.round(cache), n, horsCadre, leve, D, trace: G().s.pts ? M.coder(G().s.pts) : "" };
  }, [sel, jeu, o]);
}

(async () => {
  const b = await chromium.launch(), ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); };
  for (const jeu of ["aurore", "faille"]) {
    const nom = jeu === "aurore" ? "🌌 Suis l'aurore" : "⚡ Suis la faille", MO = jeu === "aurore" ? "AURORE_MOTEUR" : "FAILLE_MOTEUR";
    for (const sombre of [false, true]) {
      const tag = nom + (sombre ? " (sombre)" : " (clair)"), { ctx, p, err, envois, sel } = await ouvrir(b, jeu, { sombre });
      // la consigne parle de la poignée
      const txt = await p.evaluate(s => document.querySelector(s + " .avj-voile").innerText, sel);
      ok(/poignée/i.test(txt), tag + " : la consigne parle de la poignée", txt.slice(0, 300));
      // avant de poser le doigt : la poignée pend sous la boule, et le texte le dit
      await p.evaluate(s => document.querySelector(s + " [data-avj='go'], " + s + " [data-faj='go']").click(), sel); await p.waitForTimeout(900);
      const pre = await p.evaluate(([s, MO]) => { const o = document.querySelector(s), cv = o.querySelector("canvas"), G = o.jeu.etat(), M = window[MO] || eval(MO), L = M.tete(0), k = cv.width / 320;
        const col = MO === "AURORE_MOTEUR" ? [255, 240, 180] : [130, 240, 255], ctx = cv.getContext("2d");   // la couleur de la poignée qui pend
        const bord = (x, y) => { let n = 0; for (let a = 0; a < 6.28; a += .2) if ([11, 12, 13, 14, 15].some(R => { const d = ctx.getImageData(Math.round((x + R * Math.cos(a)) * k), Math.round((y + R * Math.sin(a)) * k), 1, 1).data;
          return Math.hypot(d[0] - col[0], d[1] - col[1], d[2] - col[2]) < 90; })) n++; return n; };   // l'anneau respire : rayon 11 à 15   // combien de points du bord de la prise ont sa couleur (sur 32)
        const q = G.s.vuPoignee; return { q: q && [Math.round(q[0] - L[0]), Math.round(q[1] - L[1])], bord: q ? bord(q[0], q[1]) : 0, ailleurs: q ? bord(q[0] + 60, q[1] + 30) : 0, D: typeof AV_POIGNEE === "number" ? AV_POIGNEE : 0, rect: (() => { const r = cv.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; })() }; }, [sel, MO]);
      ok(pre.q && pre.q[0] === 0 && pre.q[1] === pre.D && pre.D * pre.rect[3] / 400 >= 45, tag + " : avant de poser le doigt, la poignée pend sous la boule (" + pre.D + " points de jeu, ≥ 45 px à l'écran)", pre);
      ok(pre.bord >= 16 && pre.ailleurs <= 4, tag + " : la poignée se voit (son anneau, de sa couleur, sur le ciel : " + pre.bord + " points sur 32)", pre);
      await p.screenshot({ path: path.join(DOSSIER, jeu + "-depart" + (sombre ? "-sombre" : "-clair") + ".png") });
      await ctx.close();
      // la vraie partie, images données à la main, robot qui tient la poignée (doigt qui sort du cadre, puis levé un instant)
      const P = await ouvrir(b, jeu, { sombre });
      const r = await jouer(P.p, P.sel, jeu, { sortie: true });
      ok(r.fin, tag + " : la partie va jusqu'au bout (compte à rebours, 20 s)", r);
      ok(r.pire.r === 0, tag + " : aucun saut de la boule d'une image à l'autre (≤ 1,5 × une image normale + 0,5 px), même avec des images en retard", r.pire);
      ok(r.avance <= 1e-6 && r.retard <= .3, tag + " : le jeu ne va jamais plus vite que le vrai temps, et n'a jamais plus de 0,3 s de retard (retard max " + r.retard + " s)", { avance: r.avance, retard: r.retard });
      ok(r.prise !== null && r.prise <= 2 && r.n > 200, tag + " : doigt sur la poignée = le rond est sur la boule (écart max " + r.prise + " point)", r);
      ok(r.cache >= 45, tag + " : le doigt reste à " + r.cache + " px de la boule au moins (il ne la cache pas)", r.cache);
      ok(r.horsCadre && r.horsCadre[0] >= 0 && r.horsCadre[0] <= 320 && r.horsCadre[1] >= 0 && r.horsCadre[1] <= 400, tag + " : doigt sorti du cadre : le rond reste dans le cadre", r.horsCadre);
      ok(r.leve && r.leve.poignee && Math.abs(r.leve.poignee[0]) < 1 && Math.abs(r.leve.poignee[1] - r.D) < 1, tag + " : doigt levé : la poignée revient pendre sous la boule", r.leve);
      const v = await P.p.evaluate(([tr, MO]) => { const M = window[MO] || eval(MO), d = M.decoder(tr); return d ? { n: d.length, note: M.noter(d) } : null; }, [r.trace, MO]);
      ok(v && v.n === 400 && v.note === r.score && r.score > 85, tag + " : % final " + r.score + " (robot qui tient la poignée, malgré la sortie du cadre et le doigt levé) = celui que le serveur recalcule depuis la trace", { v, s: r.score });
      await P.p.evaluate(() => { window.requestAnimationFrame = f => setTimeout(() => f(performance.now()), 16); }); await P.p.evaluate(() => { const q = window.__q.splice(0); q.forEach(f => f(performance.now())); });
      await P.p.waitForTimeout(400); await P.p.screenshot({ path: path.join(DOSSIER, jeu + "-fin" + (sombre ? "-sombre" : "-clair") + ".png") });
      const fin = await P.p.evaluate(s => document.querySelector(s + " .avj-voile").innerText, P.sel);
      ok(/%/.test(fin) && /Rejouer/.test(fin), tag + " : écran de fin avec le % et « Rejouer »", fin.slice(0, 200));
      ok(!P.err.length && !err.length, tag + " : 0 erreur JS", P.err.concat(err)); await P.ctx.close();
      // capture : partie en cours (vraies images), le doigt sur la poignée
      const C = await ouvrir(b, jeu, { sombre });
      await C.p.evaluate(s => document.querySelector(s + " [data-avj='go'], " + s + " [data-faj='go']").click(), C.sel);
      await C.p.evaluate(([s, MO]) => { const o = document.querySelector(s), cv = o.querySelector("canvas"), M = window[MO] || eval(MO); let pose = false;
        const f = () => { if (!o.isConnected) return; const G = o.jeu.etat(); if (!G.enJeu) return; const L = M.tete(Math.max(0, G.t - M.PREP)), r = cv.getBoundingClientRect(), D = typeof AV_POIGNEE === "number" ? AV_POIGNEE : 0;
          if (G.t > .4) { cv.dispatchEvent(new PointerEvent(pose ? "pointermove" : "pointerdown", { bubbles: true, cancelable: true, pointerId: 3, isPrimary: true, pointerType: "touch", clientX: r.left + (L[0] + 3) * r.width / 320, clientY: r.top + (L[1] + D + 2) * r.height / 400 })); pose = true; }
          requestAnimationFrame(f); }; requestAnimationFrame(f); }, [C.sel, MO]);
      await C.p.waitForTimeout(jeu === "aurore" ? 6500 : 5000);
      await C.p.evaluate(s => document.querySelector(s + " canvas").scrollIntoView({ block: "center" }), C.sel); await C.p.waitForTimeout(150);
      await C.p.screenshot({ path: path.join(DOSSIER, jeu + "-en-jeu" + (sombre ? "-sombre" : "-clair") + ".png") });
      ok(!C.err.length, tag + " : 0 erreur JS (partie en cours)", C.err); await C.ctx.close();
    }
    // à la souris (ordinateur) : pas de décalage
    { const P = await ouvrir(b, jeu, { souris: true }); const r = await jouer(P.p, P.sel, jeu, { souris: true });
      ok(r.fin && r.prise !== null && r.prise <= 2 && r.score > 85, nom + " : à la souris, le rond est sous le pointeur (pas de poignée décalée) ; % " + r.score, r); await P.ctx.close(); }
  }
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
