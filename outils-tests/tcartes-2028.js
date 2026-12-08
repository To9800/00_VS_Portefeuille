/* Test (08/12/2026) · 🗺️ les cartes 2D de 2028 (js/cartes-2028.js), le modèle : janvier (Le royaume des champignons) et février (L'Égypte des pharaons).
   Fausses données uniquement (serveur Google intercepté).
   A. sans navigateur : chaque carte se peint ; 5 places à portrait (k 0..4), dans la partie visible de la carte, sans chevauchement, jamais sur la piste ;
      la couche animée n'a ni flou ni ombre, et ne bouge plus si « réduire les animations » est demandé ; les ids sont neufs (rien de 2026-2027 n'est remplacé) ;
   B. admin, mode admin allumé : Réglages › 👁️ Aperçus › « Cartes 2028 · le modèle » ouvre la galerie ; chaque carte s'affiche (fond cuit, couche vivante,
      5 portraits, 5 voitures) ; un mois à venir n'ouvre rien ; le tour d'essai fait rouler les voitures ; 0 erreur JS ; captures 390 px clair et sombre ;
   C. fluidité : tour d'essai avec le processeur ralenti ×4 (images > 50 ms comptées), comparé à une carte de 2027 (même mesure) ;
   D. joueur (même en forçant) et admin mode éteint : aucun bouton, rien ne s'ouvre, js/cartes-2028.js n'est JAMAIS téléchargé ; à l'ouverture normale de l'appli
      (admin compris), le fichier n'est pas chargé non plus.
   Lancer depuis la racine : python3 -m http.server 8991 &  puis  PORT=8991 node outils-tests/tcartes-2028.js   (CAPTURES=dossier pour les images) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const { donnees } = require("./tmj-commun.js");
const PORT = process.env.PORT || 8991, OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "cartes-2028"); fs.mkdirSync(OUT, { recursive: true });
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 500))); };
const IDS = ["royaume28", "egypte28"];

/* ---------- A. sans navigateur ---------- */
{
  const racine = path.resolve(__dirname, ".."), src = fs.readFileSync(path.join(racine, "piste.js"), "utf8").replace("window.Piste = {", "window.__P = { echantillonner, zones, TRACES, PEINTS };\n  window.Piste = {");
  let REDUIT = false; global.window = { matchMedia: () => ({ matches: REDUIT }) }; eval(src); const avant = Object.keys(window.__P.TRACES).join();
  eval(fs.readFileSync(path.join(racine, "js/cartes-2028.js"), "utf8"));
  const X = Object.assign({ avant, L: window.CARTES_2028 }, window.__P), dessin = (def, reduit) => { REDUIT = reduit; const T = X.echantillonner(def), C = X.PEINTS[def.peint].peindre(T, X.zones(T), def); REDUIT = false; return C; };
  ok(Array.isArray(X.L) && X.L.length === 12 && X.L.filter(c => c.id).map(c => c.id).join() === IDS.join() && X.L[0].nom === "Le royaume des champignons" && X.L[1].nom === "L'Égypte des pharaons",
    "le calendrier 2028 : 12 mois, janvier et février dessinés (le royaume des champignons, l'Égypte des pharaons)", X.L);
  ok(IDS.every(id => !X.avant.split(",").includes(id)) && X.avant.split(",").every(id => X.TRACES[id].an !== 2028), "les cartes 2028 ont des ids neufs : aucun circuit de 2026-2027 n'est remplacé");
  for (const id of IDS) {
    const def = X.TRACES[id], T = X.echantillonner(def), C = dessin(def, false), Cr = dessin(def, true), P = C.portraits || [];
    const vis = [(T.cx - T.rx - 34) * 1.25, (T.cz - T.rz - 34) * 1.25, (T.cx + T.rx + 34) * 1.25, (T.cz + T.rz + 34) * 1.25];   // la partie de la carte que montre la vue 2D
    const dPiste = (x, y) => { let m = 1e9; for (let i = 0; i < T.N; i++) m = Math.min(m, Math.hypot(T.X[i] * 1.25 - x, T.Z[i] * 1.25 - y)); return m; };
    const pb = [];
    if (P.length !== 5 || P.map(p => p.k).sort().join() !== "0,1,2,3,4") pb.push("places : " + P.map(p => p.k).join());
    P.forEach(p => { if (p.x - p.r < vis[0] || p.y - p.r < vis[1] || p.x + p.r > vis[2] || p.y + p.r > vis[3]) pb.push("k " + p.k + " hors de la partie visible");
      const d = dPiste(p.x, p.y); if (d < p.r + 20) pb.push("k " + p.k + " sur la piste (" + d.toFixed(0) + ")"); });
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) if (Math.hypot(P[i].x - P[j].x, P[i].y - P[j].y) < P[i].r + P[j].r) pb.push("k " + i + "/" + j + " se chevauchent");
    ok(!pb.length, id + " : 5 portraits (k 0..4) dans la partie visible, sans chevauchement, jamais sur la piste", pb);
    ok(C.fond.length > 40000 && C.fond.length < 400000 && /<\/svg>$/.test(C.fond), id + " : le fond se peint (" + Math.round(C.fond.length / 1024) + " Ko de dessin)");
    ok(!/filter=|feGaussian|drop-shadow/.test(C.anim) && (C.anim.match(/<animate/g) || []).length <= 60, id + " : couche vivante légère (" + (C.anim.match(/<animate/g) || []).length + " animations, ni flou ni ombre)");
    ok(!/<animate/.test(Cr.anim) && Cr.fond === C.fond, id + " : « réduire les animations » : plus rien ne bouge, même dessin");
  }
}

/* ---------- B, C, D. dans l'appli ---------- */
async function ouvrir(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: o.capt ? 2 : 1, serviceWorkers: "block", hasTouch: true, colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [], charges = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  p.on("request", r => { if (/cartes-2028|royaume28|egypte28/.test(r.url())) charges.push(r.url().replace(/^.*\/\/[^/]+\//, "")); });
  await p.clock.setFixedTime(new Date(o.quand || "2026-12-08T10:00:00"));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"), rep = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    rep(["mj", "tresors", "tickets", "avent", "bug", "mouchard", "semaine", "jeux", "awards", "voteNoel", "photo", "enquete", "coffre"].includes(c.action) ? { ok: true, ouvert: false, tresors: [], trouves: [] } : donnees(o.session, 202611)); });
  await p.addInitScript(([adminOn]) => { ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.q3dAffichette", "versus.ecurieTeaser", "versus.saison1", "versus.portraitOu"].forEach(k => localStorage.setItem(k, "1"));
    localStorage.setItem("versus.cle", "x"); if (adminOn) sessionStorage.setItem("versus.adminOn", "1"); }, [!!o.adminOn]);
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes && typeof SOURCE !== "undefined" && SOURCE === "api", null, { timeout: 20000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles, .ba, .nvs, .ere-voile, .av-ov").forEach(x => x.remove()));
  return { ctx, p, err, charges };
}
const etatCarte = p => p.evaluate(() => { const g = document.querySelector(".c28-gal"); if (!g) return null; const sc = g.querySelector(".cg-scene"), svg = sc && sc.querySelector("svg.p2-svg"), im = svg && svg.querySelector("image");
  const r = sc ? sc.getBoundingClientRect() : null;
  return { titre: (g.querySelector(".cg-t") || {}).textContent, image: im ? im.getAttribute("href").replace(/\?.*$/, "") : "", anime: svg ? svg.querySelectorAll("animate, animateTransform, animateMotion").length : 0,
    portraits: svg ? svg.querySelectorAll("foreignObject .p2-portrait").length : 0, voitures: svg ? svg.querySelectorAll(".p2-car").length : 0, scene: r && [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)],
    fond: sc && sc.querySelector(".cg-rendu").style.backgroundImage || "" }; });
/** mesure pendant le tour d'essai (ou la course de démo) : nombre d'images, image la plus longue, images > 50 ms */
const mesurer = async (p, ms) => { await p.evaluate(() => { const F = window.__f = [], g = window.__fg = (window.__fg || 0) + 1; let l = 0; const f = t => { if (g !== window.__fg) return; if (l) F.push(t - l); l = t; if (F.length < 5000) requestAnimationFrame(f); }; requestAnimationFrame(f); });
  await p.waitForTimeout(ms); return p.evaluate(() => { const F = window.__f.slice(10); return { images: F.length, max: Math.round(Math.max(...F)), lentes: F.filter(x => x > 50).length, moy: +(F.reduce((s, x) => s + x, 0) / F.length).toFixed(1) }; }); };

(async () => {
  const b = await chromium.launch();
  for (const sombre of [false, true]) {
    const T = sombre ? "sombre · " : "clair · ";
    const { ctx, p, err, charges } = await ouvrir(b, { session: { role: "admin" }, adminOn: true, sombre, capt: true });
    ok(!charges.length && await p.evaluate(() => !window.CARTES_2028), T + "admin, appli ouverte : les cartes 2028 ne sont pas chargées tant qu'on n'ouvre pas l'aperçu", charges);
    const tuile = await p.evaluate(() => { try { ouvrirReglages("regl-adm"); } catch (e) { } const d = document.querySelector("#adm-apercus"); if (d) d.open = true; const t = document.querySelector("#regl-adm [data-ba2028]"); if (t) t.scrollIntoView({ block: "center" }); return t ? t.innerText : ""; });
    ok(/Cartes 2028/.test(tuile), T + "Réglages › Aperçus : la tuile « 🗺️ Cartes 2028 · le modèle »", tuile);
    if (!sombre) await p.screenshot({ path: path.join(OUT, "0-tuile.png") });
    await p.click("#regl-adm [data-ba2028]"); await p.waitForSelector(".c28-gal .cg-scene svg.p2-svg", { timeout: 15000 }); await p.waitForTimeout(1500);
    for (const id of IDS) {
      if (id !== IDS[0]) { await p.click('.c28-gal [data-c28="' + id + '"]'); await p.waitForTimeout(1500); }
      const e = await etatCarte(p);
      ok(e && e.image === "img/cartes/" + id + ".webp" && e.portraits === 5 && e.voitures === 5 && e.anime > 5 && e.scene[2] >= 340 && /webp/.test(e.fond), T + id + " : la carte s'affiche (fond cuit, couche vivante, 5 portraits, 5 voitures)", e);
      await p.evaluate(() => document.querySelector(".c28-gal .rg-c").scrollTop = 0);
      await p.screenshot({ path: path.join(OUT, id + (sombre ? "-sombre" : "-clair") + ".png") });
      await p.evaluate(() => { const s = document.querySelector(".c28-gal .cg-scene"); s.scrollIntoView({ block: "center" }); });
      await (await p.$(".c28-gal .cg-scene")).screenshot({ path: path.join(OUT, id + (sombre ? "-sombre" : "-clair") + "-carte.png") });
    }
    const avenir = await p.evaluate(() => { const c = document.querySelector(".c28-gal .c28-avenir"); return c ? { d: c.disabled, t: c.textContent, n: document.querySelectorAll(".c28-gal .c28-avenir").length } : null; });
    ok(avenir && avenir.d && avenir.n === 10 && /à venir/.test(avenir.t), T + "les 10 mois pas encore dessinés : grisés « à venir », ils n'ouvrent rien", avenir);
    // tour d'essai (Égypte affichée)
    await p.click(".c28-gal [data-c28-essai]"); await p.waitForTimeout(500);
    const de = await p.evaluate(() => [...document.querySelectorAll(".c28-gal .p2-car")].map(g => g.getAttribute("transform")).join("|"));
    await p.waitForTimeout(3500);
    const mi = await p.evaluate(() => [...document.querySelectorAll(".c28-gal .p2-car")].map(g => g.getAttribute("transform")).join("|"));
    ok(de && mi && de !== mi, T + "le tour d'essai fait rouler les voitures");
    if (!sombre) await (await p.$(".c28-gal .cg-scene")).screenshot({ path: path.join(OUT, "egypte28-tour.png") });
    ok(charges.some(u => /^js\/cartes-2028\.js/.test(u)) && charges.some(u => /cartes\/cartes-2028\.js/.test(u)), T + "le fichier des cartes 2028 n'est chargé qu'à l'ouverture de l'aperçu", charges);
    await p.click(".c28-gal .rg-x"); await p.waitForTimeout(300);
    ok(!(await p.$(".c28-gal")), T + "✕ ferme la galerie");
    ok(!err.length, T + "0 erreur JS", err);
    await ctx.close();
  }
  /* C. fluidité ×4 : tour d'essai de chaque carte 2028, et la course de démonstration d'une carte 2027 (même boîte, même nombre de voitures) */
  {
    const { ctx, p, err } = await ouvrir(b, { session: { role: "admin" }, adminOn: true });
    const cdp = await ctx.newCDPSession(p);
    const M = {};
    await p.evaluate(async () => { await chargerCartes2028(); ouvrirCircuits2027("silverstone"); }); await p.waitForSelector(".circ-gal .cg-scene svg.p2-svg"); await p.waitForTimeout(1000);
    /* chaque carte est montée dans la même boîte (390 px), avec les mêmes 5 voitures et portraits ; 2 s de repos, puis processeur ×4 et tour de 9 s */
    for (const id of ["silverstone", ...IDS]) {
      await p.evaluate(ci => { const box = document.querySelector(".circ-gal .cg-rendu"); if (window.__a) try { window.__a.detruire(); } catch (e) { } box.innerHTML = ""; box.removeAttribute("style"); const vs = voituresGP();
        window.__a = Piste.monter(box, { circuit: ci, mode: "2d", tour: 25, voitures: vs, pts: Object.fromEntries(D.personnes.map(q => [q.nom, 0])), grille: vs.map(v => v.nom), titre: ci,
          portrait: n => avatar(n, Object.assign({}, equipDe(n), { pilote: "tete", fond: "couleur" })) }); }, id);
      await p.waitForTimeout(2000); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
      await p.evaluate(() => { const n = D.personnes.map(q => q.nom); window.__a.jouer(Object.fromEntries(n.map(m => [m, 0])), Object.fromEntries(n.map((m, i) => [m, 15 + i * 2])), 9000); });
      M[id === "silverstone" ? "silverstone2027" : id] = await mesurer(p, 8000); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    }
    IDS.forEach(id => ok(M[id].moy <= M.silverstone2027.moy * 1.3 + 3 && M[id].lentes <= M.silverstone2027.lentes * 1.5 + 6 && M[id].images > 100, "fluidité ×4 · " + id + " : " + JSON.stringify(M[id]) + " (carte 2027 témoin : " + JSON.stringify(M.silverstone2027) + ")", M));
    fs.writeFileSync(path.join(OUT, "fluidite.json"), JSON.stringify(M, null, 1));
    ok(!err.length, "fluidité · 0 erreur JS", err);
    await ctx.close();
  }
  /* D. joueur (même en forçant) et admin mode éteint */
  for (const [session, adminOn, nom] of [[{ role: "perso", nom: "Clément" }, true, "joueur (mode admin forcé)"], [{ role: "admin" }, false, "admin, mode admin éteint"]]) {
    const { ctx, p, err, charges } = await ouvrir(b, { session, adminOn });
    const r = await p.evaluate(async () => { try { ouvrirReglages("regl-adm"); } catch (e) { } const tuile = !!document.querySelector("[data-ba2028]"); document.querySelectorAll("#reglages").forEach(x => x.hidden = true);
      try { await ouvrirCartes2028("royaume28"); } catch (e) { } await new Promise(q => setTimeout(q, 800));
      return { tuile, galerie: !!document.querySelector(".c28-gal"), charge: !!window.CARTES_2028, texte: /2028|champignons|pharaons/.test(document.body.innerText) }; });
    ok(!r.tuile && !r.galerie && !r.charge && !r.texte && !charges.length, nom + " : ni tuile, ni galerie, aucun fichier 2028 téléchargé, aucun mot de 2028 à l'écran", Object.assign(r, { charges }));
    ok(!err.length, nom + " · 0 erreur JS", err);
    await ctx.close();
  }
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
