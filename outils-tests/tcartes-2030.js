/* Test (09/12/2026) · 🗺️ les cartes 2D de 2030 (js/cartes-2030.js) : de janvier (La ville graffiti du rap) à décembre (Le monde en briques),
   et l'accessoire de tête de chaque univers (window.ACCESSOIRES_2030). Copie adaptée de tcartes-2028.js. Fausses données uniquement (serveur Google intercepté).
   A. sans navigateur : chaque carte se peint ; 5 places à portrait (k 0..4), dans la partie visible de la carte, sans chevauchement, jamais sur la piste ;
      la couche animée n'a ni flou ni ombre, et ne bouge plus si « réduire les animations » est demandé ; les ids sont neufs (rien de 2026-2027 ni de 2028
      n'est remplacé, les deux fichiers peuvent être chargés ensemble) ; chaque univers a son accessoire (12, mêmes clés que les cartes), dans le cercle
      de la tête, sans rien d'animé ni de script ; aucun nom de marque dans le fichier ; les images cuites pèsent moins de 160 Ko chacune ;
   B. admin, mode admin allumé : Réglages › 👁️ Aperçus › « Cartes 2030 · les 12 univers » ouvre la galerie ; chaque carte s'affiche (fond cuit,
      couche vivante, 5 portraits, 5 voitures), ses portraits portent l'accessoire de l'univers, répété en grand sous la carte (5 têtes) ;
      🎩 la coiffe EN GRAND sur chaque portrait (jamais sur les yeux, ne dépasse du cadre que vers le haut et un peu sur les côtés) et sur chaque
      pastille de la course (au-dessus du numéro) ; le tour d'essai fait rouler les voitures ; 0 erreur JS ; captures 390 px clair et sombre ;
      puis la même galerie sur ordinateur (1366 × 768) : lisible, rien ne déborde ;
   C. fluidité : tour d'essai avec le processeur ralenti ×4 (images > 50 ms comptées), comparé à une carte de 2027 (même mesure) ;
   D. joueur (même en forçant) et admin mode éteint : aucun bouton, rien ne s'ouvre, js/cartes-2030.js n'est JAMAIS téléchargé ; à l'ouverture
      normale de l'appli (admin compris), le fichier n'est pas chargé non plus.
   Lancer depuis la racine : python3 -m http.server 9027 &  puis  PORT=9027 node outils-tests/tcartes-2030.js   (CAPTURES=dossier pour les images ;
   FLUIDITE_SEULE=1 : seulement C) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const { donnees } = require("./tmj-commun.js");
const PORT = process.env.PORT || 9027, OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "cartes-2030"); fs.mkdirSync(OUT, { recursive: true });
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 500))); };
const IDS = ["graffiti30", "casse30", "epee30", "gaulois30", "animaux30", "survie30", "farwest30", "temps30", "neon30", "labo30", "jaune30", "briques30"];
const NOMS = ["La ville graffiti du rap", "Le grand casse de la banque", "La forêt du héros vert", "Le village gaulois", "L'île des animaux", "L'île du dernier survivant",
  "Le Far West", "La machine à remonter le temps", "Les années 80 au néon", "Le labo du génie du mal", "La ville jaune", "Le monde en briques"];
const RE_FICHIERS = new RegExp("cartes-2030|" + IDS.join("|"));

/* ---------- A. sans navigateur ---------- */
{
  const racine = path.resolve(__dirname, ".."), src = fs.readFileSync(path.join(racine, "piste.js"), "utf8").replace("window.Piste = {", "window.__P = { echantillonner, zones, TRACES, PEINTS };\n  window.Piste = {");
  let REDUIT = false; global.window = { matchMedia: () => ({ matches: REDUIT }) }; eval(src); const avant = Object.keys(window.__P.TRACES).join();
  eval(fs.readFileSync(path.join(racine, "js/cartes-2028.js"), "utf8")); const avec28 = Object.keys(window.__P.TRACES).filter(id => window.__P.TRACES[id].an === 2028);
  const SRC30 = fs.readFileSync(path.join(racine, "js/cartes-2030.js"), "utf8"); eval(SRC30);
  const X = Object.assign({ avant, L: window.CARTES_2030 }, window.__P), dessin = (def, reduit) => { REDUIT = reduit; const T = X.echantillonner(def), C = X.PEINTS[def.peint].peindre(T, X.zones(T), def); REDUIT = false; return C; };
  ok(Array.isArray(X.L) && X.L.length === 12 && X.L.map(c => c.id).join() === IDS.join() && X.L.map(c => c.nom).join() === NOMS.join() && X.L.every(c => c.drap && c.txt && c.txt.length < 140),
    "le calendrier 2030 : 12 mois, 12 univers dessinés, de janvier à décembre (nom, emoji, phrase courte)", X.L.map(c => c.id + " " + c.nom));
  /* les accessoires de tête : un par univers, dans le cercle de la tête (rayon 20 autour de 20,20 : au-delà, il serait coupé), sans animation ni script */
  { const A = window.ACCESSOIRES_2030 || {}, pb = [];
    if (Object.keys(A).join() !== IDS.join()) pb.push("clés : " + Object.keys(A).join());
    IDS.forEach(id => { const a = A[id]; if (!a || typeof a.f !== "function" || !a.nom) { pb.push(id + " : manquant"); return; }
      const o = a.f("#4C9AFF", "#3A2A1C", "tt1"), tout = (o.fond || "") + (o.dessus || "");
      if (!o.dessus || o.dessus.length < 80) pb.push(id + " : dessin vide");
      if (/<script|<animate|on\w+=|href=/i.test(tout)) pb.push(id + " : animation, script ou lien");
      // les points des tracés restent dans le cercle de la tête, à 1,5 près (commandes absolues M L C Q S T ; les relatives sont des écarts, pas des points)
      const P = []; [...tout.matchAll(/\bd="([^"]*)"/g)].forEach(m => [...m[1].matchAll(/([MLCQST])([^A-Za-z]*)/g)].forEach(c => { const n = (c[2].match(/-?\d*\.?\d+/g) || []).map(Number); for (let i = 0; i + 1 < n.length; i += 2) P.push([n[i], n[i + 1]]); }));
      const hors = P.filter(([x, y]) => Math.hypot(x - 20, y - 20) > 21.5);
      if (hors.length) pb.push(id + " : déborde du cercle " + JSON.stringify(hors.slice(0, 4)));
      [...tout.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"/g)].forEach(m => { if (Math.hypot(m[1] - 20, m[2] - 20) + +m[3] > 21.5) pb.push(id + " : rond hors du cercle " + m[0]); }); });
    ok(!pb.length, "les 12 accessoires de tête : un par univers (même clé que la carte), dans le cercle de la tête, ni animation ni script", pb);
    /* la coiffe en grand : chaque partie s'agrandit (×1,5 au moins) autour de son point d'appui ; rien d'animé */
    const pc = []; IDS.forEach(id => { const a = A[id] || {}, P = a.parts || [];
      if (!P.length || P.some(q => !(q.s >= 1.5) || !Array.isArray(q.a) || q.a.length !== 2 || typeof q.d !== "function")) pc.push(id + " : parties " + JSON.stringify(P.map(q => [q.a, q.s])));
      const g = typeof window.COIFFE_2030 === "function" ? window.COIFFE_2030(id, "#4C9AFF") : "", m = typeof window.COIFFE_2030 === "function" ? window.COIFFE_2030(id, "#4C9AFF", true) : "";
      if (g.length < 80 || m.length < 80 || /<script|<animate|on\w+=|href=/i.test(g + m)) pc.push(id + " : coiffe vide ou animée"); });
    ok(!pc.length, "les 12 coiffes en grand : agrandies ×1,5 à ×3 autour du bas de la coiffe, pour les portraits et les pastilles, ni animation ni script", pc); }
  ok(IDS.every(id => !X.avant.split(",").includes(id) && X.TRACES[id] && X.TRACES[id].an === 2030) && X.avant.split(",").every(id => X.TRACES[id].an !== 2030) && avec28.length === 12 && avec28.every(id => X.TRACES[id].an === 2028),
    "les cartes 2030 ont des ids neufs : aucun circuit de 2026-2027 ni de 2028 n'est remplacé (2028 et 2030 chargés ensemble)");
  /* le dépôt est public : aucun nom de marque, de personnage ou de studio dans le fichier (les univers sont évoqués, jamais nommés) */
  { const MARQUES = /lego|zelda|link\b|ast[ée]rix|ob[ée]lix|animal crossing|nook|fortnite|battle bus|retour vers le futur|back to the future|delorean|doc brown|marty|minion|gru\b|despicable|simpson|homer|springfield|casa de papel|dal[ií]|outrun|nintendo|disney|pixar|warner|universal|epic games/i, m = SRC30.match(MARQUES);
    ok(!m, "js/cartes-2030.js : aucun nom de marque ni de personnage (dépôt public)", m && m[0]); }
  /* le poids des images cuites (img/cartes/<id>.webp) */
  { const P = IDS.map(id => { const f = path.join(racine, "img/cartes", id + ".webp"); return [id, fs.existsSync(f) ? Math.round(fs.statSync(f).size / 1024) : -1]; });
    ok(P.every(([, k]) => k > 20 && k <= 160), "les 12 images cuites existent et pèsent moins de 160 Ko (" + P.map(([i, k]) => i + " " + k + " Ko").join(", ") + ")", P); }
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
  const ctx = await b.newContext({ viewport: o.vp || { width: 390, height: 844 }, deviceScaleFactor: o.capt ? 2 : 1, serviceWorkers: "block", hasTouch: !o.vp, colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [], charges = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  p.on("request", r => { if (RE_FICHIERS.test(r.url())) charges.push(r.url().replace(/^.*\/\/[^/]+\//, "")); });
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
  const accs = [...(svg ? svg.querySelectorAll("foreignObject .p2-portrait .t-tete") : [])].map(t => (t.getAttribute("class").match(/t-acc-(\S+)/) || [])[1] || ""), sous = g.querySelector(".c28-acc");
  return { titre: (g.querySelector(".cg-t") || {}).textContent, image: im ? im.getAttribute("href").replace(/\?.*$/, "") : "", anime: svg ? svg.querySelectorAll("animate, animateTransform, animateMotion").length : 0,
    accs: [...new Set(accs)].join(), sous: sous ? { t: sous.innerText.trim(), n: sous.querySelectorAll(".av").length, acc: sous.querySelectorAll(".t-tete[class*='t-acc-']").length, l: Math.round(sous.getBoundingClientRect().width) } : null,
    portraits: svg ? svg.querySelectorAll("foreignObject .p2-portrait").length : 0, voitures: svg ? svg.querySelectorAll(".p2-car").length : 0, scene: r && [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)],
    fond: sc && sc.querySelector(".cg-rendu").style.backgroundImage || "" }; });
/** mesure pendant le tour d'essai (ou la course de démo) : nombre d'images, image la plus longue, images > 50 ms */
const mesurer = async (p, ms) => { await p.evaluate(() => { const F = window.__f = [], g = window.__fg = (window.__fg || 0) + 1; let l = 0; const f = t => { if (g !== window.__fg) return; if (l) F.push(t - l); l = t; if (F.length < 5000) requestAnimationFrame(f); }; requestAnimationFrame(f); });
  await p.waitForTimeout(ms); return p.evaluate(() => { const F = window.__f.slice(10); return { images: F.length, max: Math.round(Math.max(...F)), lentes: F.filter(x => x > 50).length, moy: +(F.reduce((s, x) => s + x, 0) / F.length).toFixed(1) }; }); };

(async () => {
  const b = await chromium.launch();
  for (const sombre of process.env.FLUIDITE_SEULE ? [] : [false, true]) {   // FLUIDITE_SEULE=1 : seulement la mesure C (machine chargée : la relancer seule)
    const T = sombre ? "sombre · " : "clair · ";
    const { ctx, p, err, charges } = await ouvrir(b, { session: { role: "admin" }, adminOn: true, sombre, capt: true });
    ok(!charges.length && await p.evaluate(() => !window.CARTES_2030), T + "admin, appli ouverte : les cartes 2030 ne sont pas chargées tant qu'on n'ouvre pas l'aperçu", charges);
    const tuile = await p.evaluate(() => { try { ouvrirReglages("regl-adm"); } catch (e) { } const d = document.querySelector("#adm-apercus") || [...document.querySelectorAll("#regl-adm .adm-pan")].find(x => x.querySelector("[data-ba2030]")); if (d) d.open = true; const t = document.querySelector("#regl-adm [data-ba2030]"), g = t && t.closest("details.adm-groupe"); if (g) g.open = true;   /* v22.71 : la tuile est rangée dans un groupe du calendrier, replié s'il n'est pas en cours */ if (t) t.scrollIntoView({ block: "center" }); return t ? t.innerText : ""; });
    ok(/Cartes 2030/.test(tuile), T + "Réglages › Aperçus : la tuile « 🗺️ Cartes 2030 · les 12 univers »", tuile);
    if (!sombre) await p.screenshot({ path: path.join(OUT, "0-tuile.png") });
    await p.click("#regl-adm [data-ba2030]"); await p.waitForSelector(".c28-gal .cg-scene svg.p2-svg", { timeout: 15000 }); await p.waitForTimeout(1500);
    for (const id of IDS) {
      if (id !== IDS[0]) { await p.click('.c28-gal [data-c28="' + id + '"]'); await p.waitForTimeout(1500); }
      const e = await etatCarte(p);
      /* 🎩 la coiffe en grand sur les portraits : taille, yeux libres, cadre */
      const cf = await p.evaluate(() => { const g = document.querySelector(".c28-gal"), F = [...g.querySelectorAll("svg.p2-svg foreignObject")].filter(f => f.querySelector(".p2-portrait")),
        C = [...g.querySelectorAll("svg.p2-svg .c28-coiffe")], pb = [], tailles = [];
        if (C.length !== 5 || F.length !== 5) pb.push("coiffes " + C.length + " / portraits " + F.length);
        const rf = F.map(f => f.getBoundingClientRect());
        C.forEach((c, i) => { const r = c.getBoundingClientRect(), f = rf.find(q => Math.abs(q.left - r.left - r.width / 2 + q.width / 2) < q.width * .6) || rf[0];
          tailles.push(Math.round(r.width));
          if (Math.max(r.width, r.height) < Math.max(11, f.width * .6)) pb.push("coiffe " + i + " trop petite (" + r.width.toFixed(1) + " × " + r.height.toFixed(1) + " px pour un portrait de " + f.width.toFixed(1) + ")");
          if (r.left < f.left - f.width * .3 || r.right > f.right + f.width * .3 || r.top < f.top - f.height * .7 || r.bottom > f.bottom + 1) pb.push("coiffe " + i + " sort trop du cadre"); });
        // les yeux de chaque pilote (16,6 et 23,4 ; 16,9 dans le repère 40 × 40 de la tête) : aucune coiffe dessus, la petite (dans la tête) bien cachée
        C.forEach(c => c.style.pointerEvents = "auto");   // (les coiffes ne prennent pas le toucher : rendu « touchable » le temps de la mesure seulement)
        rf.forEach((f, i) => [16.6, 23.4].forEach(x => { const X = f.left + x / 40 * f.width, Y = f.top + 16.9 / 40 * f.height;
          if (document.elementsFromPoint(X, Y).some(el => el.closest && el.closest(".c28-coiffe"))) pb.push("une coiffe sur les yeux du portrait " + i); }));
        // contre-épreuve : en balayant la boîte de chaque coiffe, la mesure la touche bien (sinon le contrôle des yeux ne voudrait rien dire)
        C.forEach((c, i) => { const r = c.getBoundingClientRect(); let vu = false; for (let a = 1; a < 8 && !vu; a++) for (let b = 1; b < 8 && !vu; b++) vu = document.elementsFromPoint(r.left + r.width * a / 8, r.top + r.height * b / 8).some(el => el.closest && el.closest(".c28-coiffe") === c);
          if (!vu) pb.push("la mesure ne voit pas la coiffe " + i); });
        C.forEach(c => c.style.pointerEvents = "");
        if ([...g.querySelectorAll(".p2-portrait .acc28-cf")].some(x => getComputedStyle(x).display !== "none")) pb.push("la petite coiffe reste visible sous la grande");
        // les pastilles de la course (sur la grille de départ) : une coiffe sur chacune, au-dessus du numéro
        const P = [...g.querySelectorAll(".p2-car")];
        P.forEach((v, i) => { const c = v.querySelector(".c28-casq"), t = v.querySelector("text"); if (!c) { pb.push("pastille " + i + " sans coiffe"); return; }
          const rc = c.getBoundingClientRect(), rt = t.getBoundingClientRect(), rd = v.querySelector("circle:not(.c28-casq circle)").getBoundingClientRect();
          if (rc.width < 7) pb.push("pastille " + i + " : coiffe trop petite (" + rc.width.toFixed(1) + " px)");
          if (rt.height && rc.bottom > rt.top + rt.height * .3) pb.push("pastille " + i + " : la coiffe touche le numéro");
          if (rc.bottom < rd.top - 2) pb.push("pastille " + i + " : la coiffe flotte au-dessus du rond"); });
        return { pb, tailles, portrait: rf.map(f => Math.round(f.width)) }; });
      ok(!cf.pb.length, T + id + " : la coiffe en grand sur les 5 portraits (" + cf.tailles.join(", ") + " px de large pour des portraits de " + cf.portrait.join(", ") + " px), yeux libres, et sur les 5 pastilles, au-dessus du numéro", cf);
      ok(e && e.image === "img/cartes/" + id + ".webp" && e.portraits === 5 && e.voitures === 5 && e.anime > 5 && e.scene[2] >= 340 && /webp/.test(e.fond), T + id + " : la carte s'affiche (fond cuit, couche vivante, 5 portraits, 5 voitures)", e);
      ok(e && e.accs === id && e.sous && e.sous.n === 5 && e.sous.acc === 5 && e.sous.t.length > 4 && e.sous.l <= 390, T + id + " : les 5 portraits portent l'accessoire de l'univers, répété en grand sous la carte (« " + (e && e.sous && e.sous.t) + " »)", e && { accs: e.accs, sous: e.sous });
      await p.evaluate(() => document.querySelector(".c28-gal .rg-c").scrollTop = 0);
      await p.screenshot({ path: path.join(OUT, id + (sombre ? "-sombre" : "-clair") + ".png") });
      await p.evaluate(() => { const s = document.querySelector(".c28-gal .cg-scene"); s.scrollIntoView({ block: "center" }); });
      await (await p.$(".c28-gal .cg-scene")).screenshot({ path: path.join(OUT, id + (sombre ? "-sombre" : "-clair") + "-carte.png") });
    }
    const ans = await p.evaluate(() => [...document.querySelectorAll(".c28-gal [data-c28an]")].map(b => b.textContent + (b.getAttribute("aria-pressed") === "true" ? "*" : "")).join());
    ok(/2028/.test(ans) && /2029/.test(ans) && /2030\*/.test(ans), T + "le choix de l'année en haut de la galerie (2030 choisi) : " + ans, ans);
    const avenir = await p.evaluate(() => { const c = document.querySelector(".c28-gal .c28-avenir"); return c ? { d: c.disabled, t: c.textContent, n: document.querySelectorAll(".c28-gal .c28-avenir").length } : null; });
    ok(!avenir && await p.evaluate(() => document.querySelectorAll(".c28-gal [data-c28]").length) === 12, T + "les 12 mois ont leur carte (plus aucun « à venir »)", avenir);
    // tour d'essai (la dernière carte affichée)
    await p.click(".c28-gal [data-c28-essai]"); await p.waitForTimeout(500);
    const de = await p.evaluate(() => [...document.querySelectorAll(".c28-gal .p2-car")].map(g => g.getAttribute("transform")).join("|"));
    await p.waitForTimeout(3500);
    const mi = await p.evaluate(() => [...document.querySelectorAll(".c28-gal .p2-car")].map(g => g.getAttribute("transform")).join("|"));
    ok(de && mi && de !== mi, T + "le tour d'essai fait rouler les voitures");
    if (!sombre) await (await p.$(".c28-gal .cg-scene")).screenshot({ path: path.join(OUT, IDS[IDS.length - 1] + "-tour.png") });
    ok(charges.some(u => /^js\/cartes-2030\.js/.test(u)) && charges.some(u => /cartes\/cartes-2030\.js/.test(u)) && !charges.some(u => /cartes-2028/.test(u)), T + "le fichier des cartes 2030 n'est chargé qu'à l'ouverture de l'aperçu (et pas celui de 2028)", charges);
    if (!sombre) { await p.click('.c28-gal [data-c28an="2029"]'); await p.waitForSelector(".c28-gal .cg-scene svg.p2-svg", { timeout: 15000 }); await p.waitForTimeout(800);
      const a29 = await p.evaluate(() => ({ n: document.querySelectorAll(".c28-gal").length, t: (document.querySelector(".c28-gal .cg-t") || {}).textContent, ids: [...document.querySelectorAll(".c28-gal [data-c28]")].map(b => b.dataset.c28).join() }));
      await p.click('.c28-gal [data-c28an="2030"]'); await p.waitForSelector(".c28-gal .cg-scene svg.p2-svg", { timeout: 15000 }); await p.waitForTimeout(800);
      const a30 = await p.evaluate(() => ({ n: document.querySelectorAll(".c28-gal").length, ids: [...document.querySelectorAll(".c28-gal [data-c28]")].map(b => b.dataset.c28).join() }));
      ok(a29.n === 1 && /2029/.test(a29.t) && !/30(,|$)/.test(a29.ids) && a30.n === 1 && a30.ids === IDS.join(), T + "le choix de l'année : 2029 montre ses cartes, 2030 revient aux 12 cartes 2030 (une seule galerie ouverte)", { a29, a30 }); }
    await p.click(".c28-gal .rg-x"); await p.waitForTimeout(300);
    ok(!(await p.$(".c28-gal")), T + "✕ ferme la galerie");
    ok(!err.length, T + "0 erreur JS", err);
    await ctx.close();
  }
  /* B bis. sur ordinateur (1366 × 768) : la même galerie, lisible, rien ne déborde */
  if (!process.env.FLUIDITE_SEULE) { const { ctx, p, err } = await ouvrir(b, { session: { role: "admin" }, adminOn: true, vp: { width: 1366, height: 768 } });
    await p.evaluate(() => ouvrirCartes2028("neon30", 2030)); await p.waitForSelector(".c28-gal .cg-scene svg.p2-svg", { timeout: 15000 }); await p.waitForTimeout(1500);
    const e = await etatCarte(p), d = await p.evaluate(() => { const c = document.querySelector(".c28-gal .rg-c"), r = c.getBoundingClientRect(); return { l: Math.round(r.left), r: Math.round(r.right), w: Math.round(r.width), deb: document.documentElement.scrollWidth > innerWidth || c.scrollWidth > c.clientWidth + 1 }; });
    ok(e && e.portraits === 5 && e.voitures === 5 && /webp/.test(e.fond) && e.scene[2] >= 340 && !d.deb && d.l >= 0 && d.r <= 1366, "ordinateur 1366 × 768 : la galerie 2030 s'affiche (" + (e && e.scene[2]) + " px de carte), rien ne déborde", { e, d });
    await p.screenshot({ path: path.join(OUT, "ordinateur.png") });
    ok(!err.length, "ordinateur · 0 erreur JS", err); await ctx.close(); }
  /* C. fluidité ×4 : tour d'essai de chaque carte 2030 (avec ses coiffes en grand sur les portraits et les pastilles, comme dans l'aperçu ; SANS_COIFFE=1 pour mesurer
        sans elles), et la course de démonstration d'une carte 2027 (même boîte, même nombre de voitures) */
  {
    const { ctx, p, err } = await ouvrir(b, { session: { role: "admin" }, adminOn: true });
    const cdp = await ctx.newCDPSession(p);
    const M = {};
    await p.evaluate(async sans => { await chargerCartesAn(2030); window.__sansCoiffe = sans; const A = window.ACCESSOIRES_2030 || {}; Object.keys(A).forEach(k => { if (!ACCESSOIRES_TETE[k]) ACCESSOIRES_TETE[k] = A[k].f; });
      ouvrirCircuits2027("silverstone"); }, !!process.env.SANS_COIFFE); await p.waitForSelector(".circ-gal .cg-scene svg.p2-svg"); await p.waitForTimeout(1000);
    /* chaque carte est montée dans la même boîte (390 px), avec les mêmes 5 voitures et portraits ; 2 s de repos, puis processeur ×4 et tour de 9 s */
    for (const id of ["silverstone", ...IDS]) {
      await p.evaluate(ci => { const box = document.querySelector(".circ-gal .cg-rendu"); if (window.__a) try { window.__a.detruire(); } catch (e) { } box.innerHTML = ""; box.removeAttribute("style"); const vs = voituresGP(), acc = /30$/.test(ci) && !window.__sansCoiffe ? ci : null;
        window.__a = Piste.monter(box, { circuit: ci, mode: "2d", tour: 25, voitures: vs, pts: Object.fromEntries(D.personnes.map(q => [q.nom, 0])), grille: vs.map(v => v.nom), titre: ci,
          portrait: n => avatar(n, Object.assign({}, equipDe(n), { pilote: "tete", fond: "couleur" }, acc ? { acc } : {})) }); if (acc) poserCoiffes28(box, acc, vs); }, id);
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
  for (const [session, adminOn, nom] of process.env.FLUIDITE_SEULE ? [] : [[{ role: "perso", nom: "Clément" }, true, "joueur (mode admin forcé)"], [{ role: "admin" }, false, "admin, mode admin éteint"]]) {
    const { ctx, p, err, charges } = await ouvrir(b, { session, adminOn });
    const r = await p.evaluate(async () => { try { ouvrirReglages("regl-adm"); } catch (e) { } const tuile = !!document.querySelector("[data-ba2030]"); document.querySelectorAll("#reglages").forEach(x => x.hidden = true);
      try { await ouvrirCartes2028("graffiti30", 2030); } catch (e) { } await new Promise(q => setTimeout(q, 800));
      return { tuile, galerie: !!document.querySelector(".c28-gal"), charge: !!window.CARTES_2030 || !!window.ACCESSOIRES_2030, acc: typeof ACCESSOIRES_TETE !== "undefined" && Object.keys(ACCESSOIRES_TETE).some(k => /30$/.test(k)),
        texte: /2030|graffiti|braqueur|gaulois|parachute|Far West|remonter le temps|génie du mal|beignet|en briques/.test(document.body.innerText) }; });
    ok(!r.tuile && !r.galerie && !r.charge && !r.acc && !r.texte && !charges.length, nom + " : ni tuile, ni galerie, aucun fichier ni accessoire 2030 téléchargé, aucun mot de 2030 à l'écran", Object.assign(r, { charges }));
    ok(!err.length, nom + " · 0 erreur JS", err);
    await ctx.close();
  }
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
