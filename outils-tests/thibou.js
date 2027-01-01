/* Test (01/12/2026) · 🦉 le hibou postal, mini-jeu de FÉVRIER 2027 (js/13-hibou.js, peintre « hibou » de js/9-minijeux.js, chargerJeuHibou de js/10-avent.js).
   Fausses données uniquement (serveur Google intercepté, textes INVENTÉS : jamais les vraies règles, qui vivent dans le dépôt privé).
   1. 31/01/2027, un joueur : rien du hibou (ni fichier chargé, ni carte) ;
   2. 5/02/2027, Kévin : la carte « hibou » (bouton, jauge à paliers, tableau), la pastille ; 390 px clair et sombre ;
   3. un toucher ouvre le jeu (canvas 2D), règles du serveur à l'intro ; les fantômes des amis (jamais le mien) ;
   4. la 1re nuit jouée par le pilote automatique, en temps réel : les séquences s'enchaînent dans l'ordre, chaque danger (chene, foudre) est
      annoncé au moins 1 s avant de frapper, images/s mesurées pendant 30 s (processeur ralenti ×4, comme un téléphone moyen), captures ;
      après la pleine lune, rien ne s'arrête : la 2e nuit commence (« 🌙 Nuit 2 ») ; le départ a été noté par le serveur (op « debut ») ;
   5. à la fin (dernière plume), la tournée part au serveur (points + chemin + carnet de vol qui retombe sur les points), la carte est redemandée ;
   6. aperçu admin (décembre 2026) : le jeu s'ouvre, fantômes inventés, RIEN n'est envoyé ; une très longue tournée (10 minutes d'un coup,
      puis la 8e nuit en temps réel) : images/s stables, mémoire stable ; 0 erreur JS partout ;
   7. chez un joueur (navigateur normal) : aucun accès de test (pas de pilote automatique depuis la console : la tournée n'a plus de fin).
   Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/thibou.js  (PORT=…, CAPTURES=…, RAPIDE=1 pour sauter la tournée entière) */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const { donnees, NOMS } = require("./tmj-commun.js"), verifierChoixFantomes = require("./fantomes-choix.js");
const PORT = process.env.PORT || 8771, OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "hibou"); fs.mkdirSync(OUT, { recursive: true });
const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const chemin = (xq, yq) => { let c = ""; for (let i = 0; i < 360; i++) c += B64[xq] + B64[(yq + Math.round(Math.sin(i / 8) * 6) + 64) % 64]; return c; };
const CONTENU = { ico: "🦉", titre: "EXEMPLE hibou", but: "Ton but : EXEMPLE", accroche: "Accroche EXEMPLE.", regle: ["Règle EXEMPLE une.", "Règle EXEMPLE deux."], recompense: "EXEMPLE" };
const REC = { trophee: { ico: "🦉", nom: "EXEMPLE" }, titre: "EXEMPLE", objet: ["plaque", "voliere"] };
const etatHibou = (fait, moi) => ({ fait, jour: 5, scene: { a: 2, b: 0, palier: 1 }, ligne: ["EXEMPLE ligne une.", "EXEMPLE ligne deux."], compteurs: [{ ico: "✉️", lib: "EXEMPLE", val: moi === null ? "—" : moi }],
  commun: { ico: "🦉", lib: "EXEMPLE commun", val: 130, objectif: 500, reussi: false, paliers: [100, 250, 500], palLib: ["ex1", "ex2", "ex3"] },
  tableau: [{ nom: "Clément", val: 70, txt: "70 EXEMPLE" }, { nom: "Devlin", val: 60, txt: "60 EXEMPLE" }].concat(moi === null ? [] : [{ nom: "Kévin", val: moi, txt: moi + " EXEMPLE" }]) });
const mjEtat = (mois, fait, moi) => ({ ok: true, ouvert: true, aujourdhui: mois * 100 + 5, calendrier: [{ mois: 202701, ouvert: true, id: "x", univers: "silverstone", ico: "🪱", titre: "EXEMPLE" }, { mois: 202702, ouvert: mois >= 202702, empreinte: "ab".repeat(32) }],
  courant: mois === 202702 ? { mois: 202702, id: "hibou", univers: "djeddah", type: "hibou", contenu: CONTENU, recompense: REC, etat: etatHibou(fait, moi) }
    : { mois: 202701, id: "x", univers: "silverstone", type: "choix", contenu: Object.assign({}, CONTENU, { ico: "🪱", titre: "EXEMPLE janvier" }), recompense: REC, etat: { fait: true, jour: 31, scene: {}, ligne: [], tableau: [] } }, finis: [] });
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 300))); };
async function ouvrir(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true, isMobile: !!o.mobile, colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  const recus = { parties: [], hibEtat: 0, fant: 0, mj: 0, js: 0, debuts: 0 };
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  p.on("request", r => { if (/13-hibou\.js/.test(r.url())) recus.js++; });
  await p.clock.setFixedTime(new Date(o.quand));
  let fait = false, moi = null;
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"), rep = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    if (c.action === "mj") { recus.mj++;
      if (c.op === "apercu") return rep({ ok: true, mois: 202702, id: "hibou", univers: "djeddah", type: "hibou", contenu: CONTENU, recompense: REC, apercu: true, jour: c.jour || 1, fin: 28, etat: Object.assign(etatHibou(false, null), { tableau: [{ nom: "Pilote A", val: 88, txt: "88 EXEMPLE" }] }) });
      return rep(o.mois ? mjEtat(o.mois, fait, moi) : { ok: true, ouvert: false }); }
    if (c.action === "hibou") { if (c.op === "debut") { recus.debuts++; return rep({ ok: true, debut: true, id: "vol" + recus.debuts }); } if (c.op === "partie") { recus.parties.push(c); fait = true; moi = c.lettres; return rep({ ok: true, record: true, message: "EXEMPLE enregistré", mois: 202702, ouvert: true, total: 130 + c.lettres, palier: 1, paliers: [100, 250, 500], meilleurs: [] }); }
      recus.hibEtat++; if (c.fantomes) recus.fant++;
      return rep({ ok: true, ouvert: true, mois: 202702, meilleurs: [{ nom: "Clément", n: 70 }], total: 130, palier: 1, paliers: [100, 250, 500],
        fantomes: c.fantomes ? [{ nom: "Clément", n: 70, dt: .25, c: chemin(10, 30) }, { nom: "Kévin", n: 50, dt: .25, c: chemin(12, 20) }] : undefined,
        monFantome: c.fantomes ? { n: 50, dt: .25, c: chemin(12, 20) } : undefined }); }
    if (c.action === "tresors") return rep({ ok: true, tresors: [], trouves: [], total: 0 });
    if (c.action === "ver") return rep({ ok: true, mois: 202701, pvMax: 600, pv: 600, battu: false, coups: [] });
    rep(c.action === "tickets" || c.action === "avent" || c.action === "bug" ? { ok: true } : donnees(o.session, o.jusqua)); });
  await p.addInitScript(([admin]) => { ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.q3dAffichette", "versus.ecurieTeaser", "versus.saison1", "versus.portraitOu", "versus.chauffe1"].forEach(k => localStorage.setItem(k, "1"));
    for (let m = 202701; m <= 202712; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); localStorage.setItem("versus.mjFin." + m, "1"); }
    localStorage.setItem("versus.gpVu.2027", "202712"); localStorage.setItem("versus.baVu.2027", "202712"); localStorage.setItem("versus.exclVus", "[]");
    localStorage.setItem("versus.cle", "x"); window.HIB_SON_OFF = true; window.VER_SON_OFF = true; if (admin) sessionStorage.setItem("versus.adminOn", "1"); }, [!!o.admin]);
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(2500);
  await p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles, .ba, .mj-rev, .nvs, .ere-voile, .av-ov").forEach(x => x.remove()));
  return { ctx, p, err, recus };
}
const allerCourse = p => p.evaluate(async () => { document.querySelectorAll(".revel, .regles, .tuto, .bulle-portrait, .ba, .av-ov").forEach(x => x.remove()); ETAT.podium = "gp"; GP_ETAPE = null; garder(); allerA("trophees"); rendreTrophees(); await new Promise(r => setTimeout(r, 1800)); document.querySelectorAll(".revel, .regles, .tuto, .ba, .mj-rev").forEach(x => x.remove()); });

(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const joueur = { role: "perso", nom: "Kévin" };
  // 1. avant l'ouverture : rien du hibou
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-01-31T23:30:00", session: joueur, jusqua: 202612, mois: 202701 });
    await allerCourse(p);
    ok(recus.js === 0 && !(await p.$("[data-mj-hibou]")) && await p.evaluate(() => typeof window.ouvrirHibou !== "function" && !document.body.textContent.includes("Prendre mon envol")), "31/01/2027 à 23 h 30, joueur : le fichier du hibou n'est pas chargé, aucune carte ni bouton", recus);
    ok(recus.hibEtat === 0 && recus.parties.length === 0, "31/01 : rien n'est demandé ni envoyé au sujet du hibou");
    ok(!err.length, "31/01 : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 2. février : la carte, clair puis sombre
  for (const sombre of [false, true]) {
    const { ctx, p, err } = await ouvrir(b, { quand: "2027-02-05T10:00:00", session: joueur, jusqua: 202701, mois: 202702, sombre });
    await allerCourse(p);
    const carte = await p.evaluate(() => { const c = document.querySelector(".mj-carte.mj-t-hibou:not(.mj-ap)"); if (!c) return null; c.scrollIntoView({ block: "center" });
      return { bouton: !!c.querySelector("[data-mj-hibou]"), jauge: !!c.querySelector(".mj-commun .jauge"), marques: c.querySelectorAll(".mj-pal").length, pals: (c.querySelector(".mj-pals") || {}).textContent, tab: !!c.querySelector(".mj-tab"),
        deborde: document.documentElement.scrollWidth > innerWidth + 1, large: c.getBoundingClientRect().right <= innerWidth + 1 }; });
    ok(carte && carte.bouton && carte.jauge && carte.marques === 2 && /100 ex1/.test(carte.pals) && /500 ex3/.test(carte.pals) && carte.tab, "5/02, " + (sombre ? "sombre" : "clair") + " : la carte du hibou (bouton, jauge avec 2 marques de paliers + la liste nommée, tableau)", carte);
    ok(carte && !carte.deborde && carte.large, "390 px " + (sombre ? "sombre" : "clair") + " : rien ne déborde", carte);
    if (!sombre) ok(await p.evaluate(() => !!document.querySelector(".onglet[data-vue='trophees'] .mj-pas")), "pas encore volé : la pastille du mini-jeu est là");
    await p.waitForTimeout(400); await p.screenshot({ path: OUT + "/0-carte-" + (sombre ? "sombre" : "clair") + ".png" });
    ok(!err.length, "carte " + (sombre ? "sombre" : "clair") + " : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 3-5. le jeu
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2027-02-05T10:00:00", session: joueur, jusqua: 202701, mois: 202702, sombre: true });
    await allerCourse(p);
    await p.evaluate(() => document.querySelector(".mj-carte.mj-t-hibou [data-mj-hibou]").click());
    await p.waitForSelector(".hib-intro.on", { timeout: 8000 }).catch(() => null);
    const intro = await p.evaluate(() => { const e = document.querySelector(".hib-intro.on"); return e && e.textContent; });
    ok(intro && /Attrape les lettres \(3 dans le sac\)/.test(intro) && /fenêtre allumée pour livrer/.test(intro) && /3 plumes/.test(intro) && /×5/.test(intro) && /pleine lune/.test(intro), "l'intro montre toujours la règle du jeu (lettres, fenêtres, plumes) et le calcul des points (enchaînement ×5, lune ×2)", intro && intro.slice(0, 200));
    ok(intro && /Règle EXEMPLE une/.test(intro) && /S'envoler/.test(intro), "un toucher : le jeu s'ouvre, l'intro montre aussi la règle envoyée par le serveur", intro && intro.slice(0, 120));
    ok(recus.js === 1 && recus.fant >= 1, "le fichier du hibou se charge au toucher (une fois) et les fantômes sont demandés au serveur", recus);
    await verifierChoixFantomes(p, ok, { jeu: "hibou", intro: ".hib-intro.on", hook: "__HIB_TRACE", premier: "Clément" });
    await p.click(".hib-go"); await p.waitForTimeout(300);
    const amis = await p.evaluate(() => __HIB().amis.map(a => (a.moi ? "moi:" : "") + a.nom));
    ok(amis.join() === "moi:toi,Clément", "les fantômes (« Les 2 ») : mon record (envoyé à part) et Clément, le 1er ; jamais mon fantôme parmi les autres (Kévin), même si le serveur l'envoyait", amis);
    // tournée : le pilote automatique joue en temps réel ; CPU ralenti ×4 pendant la mesure
    const cdp = await ctx.newCDPSession(p);
    await p.evaluate(() => { window.__HIB_PILOTE("bon", 3); window.__IPS = []; let d = 0; const f = t => { if (d) __IPS.push(t - d); d = t; if (__HIB() && __HIB().etat !== "fin") requestAnimationFrame(f); }; requestAnimationFrame(f); });
    const cv = await p.$(".hib-cv"); const bb = await cv.boundingBox(); await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2);
    await p.waitForFunction(() => __HIB().etat === "vol", null, { timeout: 5000 });
    const rapide = !!process.env.RAPIDE;
    const capture = async (t, nom) => {  await p.waitForFunction(t => __HIB().S && __HIB().S.t >= t, t, { timeout: 120000 }); await p.screenshot({ path: OUT + "/" + nom + ".png" }); };
    const mesurer = t0 => p.evaluate(t0 => { const v = __IPS.slice(), d = (performance.now() - t0) / 1000, lents = v.filter(x => x > 50).length, moy = v.length / d;
      return { images: v.length, secondes: +d.toFixed(1), ips: +moy.toFixed(1), lents, pire: Math.round(Math.max(...v)), definition: __HIB().qual, coutMs: +__HIB().cout.toFixed(2) }; }, t0);
    const depart = () => p.evaluate(() => (__IPS.length = 0, performance.now()));
    let ips0 = await depart();
    await capture(6, "1-dehors");
    const hud = await p.evaluate(() => ({ l: document.querySelector(".hib-l").textContent, haut: document.querySelector(".hib-msg").getBoundingClientRect().top, barre: document.querySelector(".hib-hud").getBoundingClientRect().bottom }));
    ok(/^⭐ \d+$/.test(hud.l) && hud.haut >= hud.barre && hud.haut < hud.barre + 40, "le chiffre du haut est en points (⭐) ; les messages s'affichent juste sous la barre du haut", hud);
    const fen = await p.evaluate(() => { const P = window.__HIB_PARCOURS(); return P.O.filter(o => o.k === "courant").map(c => P.O.some(o => (o.k === "tour" || o.k === "fenetre") && o.x < c.x - c.r && o.x > c.x - c.r - 260 && Math.abs((o.fen ? o.fen.y : o.y) - c.y) < 80)); });
    ok(fen.length === 1 && fen.every(Boolean), "une fenêtre allumée juste avant la boucle de courant d'air de la 1re nuit (on vide son sac ; 15/12 : une seule boucle dans une nuit de 45 s)", fen);
    await capture(11, "2-salle-des-banquets");
    const m1 = await mesurer(ips0);
    ok(m1.ips >= 50 && m1.lents <= m1.images * .03, "fluidité (processeur normal) : " + m1.ips + " images/s pendant " + m1.secondes + " s, " + m1.coutMs + " ms de calcul par image", m1);
    // captures au bon moment : la branche du chene annoncée, un éclair annoncé au-dessus du lac, la pleine lune
    const quand = async (f, nom) => { await p.waitForFunction(f, null, { timeout: 120000, polling: 16 }); await p.screenshot({ path: OUT + "/" + nom + ".png" }); };
    if (!rapide) { await quand(() => { const S = __HIB().S; return S.P.A.some(a => S.t > a.ta + .5 && S.t < a.ts); }, "4-chene");
      await quand(() => { const S = __HIB().S; return S.segK === "lac" && S.P.E.some(e => S.t > e.ta + .3 && S.t < e.ts - .2); }, "5-orage");
      await quand(() => { const S = __HIB().S; return S.segK === "lac" && S.P.E.some(e => S.t > e.ts + .02 && S.t < e.ts + .2); }, "5b-eclair");
      await capture(41, "6-pleine-lune"); }
    else await p.evaluate(() => { const S = __HIB().S; S.t = 44.95; S.combo = 0; S.comboT = 0; });   // le saut dans le temps (mode rapide) : plus de 6 s sans livraison, l'enchaînement retombe comme en vrai (sinon le carnet de vol ne retombe plus sur les points)
    // la pleine lune n'est plus la fin : la 2e nuit commence (le hibou continue tant qu'il a des plumes)
    await p.waitForFunction(() => __HIB().S && (__HIB().S.t >= 46.5 || __HIB().etat === "fin"), null, { timeout: 120000 });
    const nuit2 = await p.evaluate(() => ({ nuit: __HIB().S.nuit, etat: __HIB().etat, hud: document.querySelector(".hib-t").textContent, msg: document.querySelector(".hib-msg").textContent, seq: __HIB().S.segK }));
    ok(nuit2.etat === "vol" && nuit2.nuit === 1 && nuit2.hud === "🌙 2" && nuit2.seq === "dehors", "après la pleine lune, rien ne s'arrête : la 2e nuit commence devant les tours (« 🌙 2 » en haut)", nuit2);
    if (!rapide) { await p.waitForTimeout(200); await p.screenshot({ path: OUT + "/6b-nuit-2.png" }); }
    // un téléphone moyen : processeur ralenti ×4 (et dessin sans carte graphique, plus dur qu'un vrai téléphone) pendant 30 s (au début de la 2e nuit)
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 }); ips0 = await depart();
    if (!rapide) await p.waitForFunction(() => __HIB().S.t >= 77 || __HIB().etat === "fin", null, { timeout: 120000 }); else await p.waitForTimeout(10000);
    const mesure = await mesurer(ips0);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 }); await p.evaluate(() => { const J = __HIB(); J.qual = 1; J.taille(); });   // pleine définition pour les captures
    ok(mesure.secondes >= (rapide ? 9 : 29) && mesure.ips >= 30 && mesure.lents <= mesure.images * .1, "fluidité (processeur ralenti ×4, téléphone moyen) : " + mesure.ips + " images/s pendant " + mesure.secondes + " s, " + mesure.lents + " images de plus de 50 ms (pire " + mesure.pire + " ms), définition du dessin ×" + mesure.definition, mesure);
    ok(recus.debuts === 1 && recus.parties.length === 0, "le départ de la tournée a été noté par le serveur (une demande « debut »), rien d'autre n'est parti en vol", recus);
    await p.evaluate(() => window.__HIB_FIN());   // la dernière plume tombe
    await p.waitForFunction(() => __HIB().etat === "fin", null, { timeout: 120000 });
    const bilan = await p.evaluate(() => { const S = __HIB().S, J = S.journal; return { seq: J.filter(j => j[0] === "seq").map(j => j[2]), ann: J.filter(j => j[0] === "annonce").map(j => [j[1], j[2]]), fr: J.filter(j => j[0] === "frappe").map(j => [j[1], j[2]]), n: S.livrees, pourquoi: S.pourquoi, chocs: S.chocs, t: S.t, nuits: J.filter(j => j[0] === "nuit").map(j => j[2]) }; });
    if (!rapide) {
      ok(bilan.seq.slice(0, 7).join() === "salle,courants,tour,chene,lac,lune,dehors" && bilan.nuits[0] === 1, "les séquences s'enchaînent dans l'ordre : dehors → " + bilan.seq.slice(0, 7).join(" → ") + " (la 2e nuit)", bilan.seq);
      const avant = bilan.fr.every(([tf, k]) => bilan.ann.some(([ta, ka]) => ka === k && tf - ta >= 1 && tf - ta < 2.3));
      ok(bilan.fr.length >= 5 && bilan.fr.some(f => f[1] === "chene") && bilan.fr.some(f => f[1] === "foudre") && avant, "chaque danger est annoncé avant de frapper (≥ 1 s ; un éclair plus tôt s'il descend plus bas) : " + bilan.fr.length + " coups (chene et foudre), " + bilan.ann.length + " annonces", { fr: bilan.fr.slice(0, 4), ann: bilan.ann.slice(0, 4) });
      ok(bilan.pourquoi === "plumes" && bilan.n > 20 && bilan.t > 45, "le pilote automatique a traversé la 1re nuit (45 s depuis le 15/12) (" + bilan.n + " points, " + bilan.chocs + " choc(s)) ; la tournée ne finit qu'à la dernière plume", bilan);
    }
    for (let i = 0; i < 40 && !recus.parties.length; i++) await p.waitForTimeout(250);
    const c = recus.parties[0] || {};
    const rejoue = await p.evaluate(c => window.__HIB_MOTEUR.rejouerTournee(c.liv, c.ch), c);
    ok(recus.parties.length === 1 && c.lettres === bilan.n && c.mois === 202702 && c.trace && c.trace.dt === .25 && /^[A-Za-z0-9_-]+$/.test(c.trace.c) && c.trace.c.length % 2 === 0 && c.trace.c.length <= 8000 && c.trace.c.length >= 20 && rejoue === c.lettres && typeof c.ch === "string",
      "la tournée part au serveur une fois : points = score affiché (" + c.lettres + "), mois de départ, chemin au bon format (" + (c.trace && c.trace.c.length) + " caractères), carnet de vol qui retombe sur les points (" + rejoue + ")", { n: recus.parties.length, lettres: c.lettres, mois: c.mois, rejoue });
    ok(c.depart === "vol1", "la tournée rend l'identifiant de SON départ (« " + c.depart + " ») : relancer vite n'écrase plus la tournée qui part", c.depart);
    for (let i = 0; i < 40 && recus.mj < 3; i++) await p.waitForTimeout(250);
    ok(recus.mj >= 2, "après la tournée, la carte du mini-jeu est redemandée", recus.mj);
    const fin = await p.evaluate(() => (document.querySelector(".hib-msg.fin") || {}).textContent || "");
    ok(/EXEMPLE enregistré/.test(fin) && /\/ 500 points/.test(fin) && /⭐ \d+/.test(fin) && /lettres? livrées?/.test(fin), "l'écran de fin dit que la tournée est enregistrée et où en est le groupe", fin.slice(0, 200));
    await p.screenshot({ path: OUT + "/7-fin.png" });
    // codage du chemin : aller-retour fidèle
    const rt = await p.evaluate(() => { const T = window.__HIB_TRACE, tr = []; for (let i = 0; i < 361; i++) tr.push(100 + Math.sin(i / 7) * 80, 320 + Math.cos(i / 5) * 200); const x = T.coder(tr), y = T.decoder(x); let e = 0; for (let i = 0; i < tr.length; i++) e = Math.max(e, Math.abs(y.p[i] - tr[i])); return { n: y.n, e: +e.toFixed(1), l: x.c.length }; });
    ok(rt.n === 361 && rt.e <= 6 && rt.l === 722, "chemin codé puis décodé : 361 positions (90 s), écart ≤ 6 unités, 722 caractères", rt);
    const rtL = await p.evaluate(() => { const T = window.__HIB_TRACE, tr = []; for (let i = 0; i < 4 * 3600; i++) tr.push(100, 320 + Math.cos(i / 5) * 200); const x = T.coder(tr), y = T.decoder(x); return { dt: x.dt, l: x.c.length, n: y && y.n }; });
    ok(rtL.dt === 1 && rtL.l <= 8000 && rtL.n === 3600, "une tournée d'une heure : le chemin garde une position par seconde (3 600 positions, " + rtL.l + " caractères au plus 8 000)", rtL);
    const retour = await p.evaluate(() => { const f = typeof fermerFenetreOuverte === "function" && fermerFenetreOuverte(); return { f, reste: !!document.querySelector(".hib-ov") }; });
    ok(retour.f && !retour.reste, "le bouton retour du téléphone ferme le jeu (fermerFenetreOuverte)", retour); await p.waitForTimeout(500);
    ok(!err.length, "le jeu : 0 erreur JS", err.slice(0, 4)); await ctx.close(); }
  // 6. aperçu admin (décembre 2026) : rien n'est envoyé
  { const { ctx, p, err, recus } = await ouvrir(b, { quand: "2026-12-10T10:00:00", mobile: true, session: { role: "admin" }, jusqua: 202611, admin: true });
    await p.evaluate(async () => { apercuMJ(202702); await new Promise(r => setTimeout(r, 1500)); });
    const btn = await p.$(".mj-apercu [data-mj-hibou]"); ok(!!btn, "aperçu admin de février : la carte du hibou avec son bouton");
    if (btn) { await btn.click(); await p.waitForSelector(".hib-intro.on", { timeout: 8000 }).catch(() => null); await p.click(".hib-go"); await p.waitForTimeout(300);
      const am = await p.evaluate(() => __HIB().amis.map(a => (a.or ? "1er:" : "") + a.nom)); ok(am.length === 1 && /^1er:Pilote [ABC]$/.test(am[0]), "aperçu : le fantôme est le 1er des pilotes inventés (joués par les pilotes automatiques) ; pas encore de record à moi", am);
      const cv = await p.$(".hib-cv"), bb = await cv.boundingBox(); await p.touchscreen.tap(bb.x + 100, bb.y + 300); await p.waitForTimeout(800);
      await p.waitForTimeout(2200); await p.screenshot({ path: OUT + "/8-apercu-noms.png" });
      const lab = await p.evaluate(() => { const J = __HIB(); return J.amis.length; });
      // paysage sur un téléphone : on demande de tourner, le vol attend
      await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(600);
      const pay = await p.evaluate(async () => { const t0 = __HIB().S.t; await new Promise(r => setTimeout(r, 800)); return { vis: getComputedStyle(document.querySelector(".hib-tourne")).display !== "none", txt: document.querySelector(".hib-tourne").textContent, arret: __HIB().S.t - t0 < .05 }; });
      ok(pay.vis && /Tourne ton téléphone en hauteur/.test(pay.txt) && pay.arret, "en paysage sur un téléphone : « 📱 Tourne ton téléphone en hauteur », le vol attend", pay);
      await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(400);
      await p.evaluate(() => { __HIB().S.t = 21; window.__HIB_PILOTE("bon", 4); }); await p.waitForFunction(() => __HIB().S.t >= 22.5, null, { timeout: 8000 });
      await p.screenshot({ path: OUT + "/3-tour.png" });   // la tour : défilement vers le haut
      ok(await p.evaluate(() => __HIB().S.tour === true), "aperçu : la séquence de la tour (défilement vers le haut) s'affiche");
      // une très longue tournée : 10 minutes d'un coup (le pilote « humain parfait »), puis la 8e nuit jouée en temps réel : fluidité et mémoire
      await p.evaluate(() => { window.__HIB_PILOTE(null); const J = __HIB(); J.qual = 1; J.taille(); });
      const cdpM = await ctx.newCDPSession(p), tas = async () => { await cdpM.send("HeapProfiler.collectGarbage"); return (await cdpM.send("Runtime.getHeapUsage")).usedSize; };
      const mem0 = await tas();
      await p.evaluate(() => window.__HIB_AVANCE(600 - __HIB().S.t, { humain: true, react: 0, clair: true }));   // 08/12 : le pilote « sans faute » (l'humain parfait tombe vers 6 min)
      await p.evaluate(() => { window.__HIB_PILOTE({ humain: true, react: 0, clair: true }); window.__IPS2 = []; let d = 0; const f = t => { if (d) __IPS2.push(t - d); d = t; if (__HIB() && __HIB().etat === "vol") requestAnimationFrame(f); }; requestAnimationFrame(f); });
      const tL = await p.evaluate(() => performance.now()); await p.waitForTimeout(process.env.RAPIDE ? 8000 : 20000);
      const long = await p.evaluate(t0 => { const v = __IPS2.slice(), d = (performance.now() - t0) / 1000, J = __HIB(), S = J.S;
        return { etat: J.etat, nuit: S.nuit + 1, t: Math.round(S.t), ips: +(v.length / d).toFixed(1), lents: v.filter(x => x > 50).length, images: v.length, objets: S.P.O.length, eclairs: S.P.E.length, tours: Object.keys(S.P.T).length, couches: Object.keys(J.couches || {}).length, trace: S.trace.length, coutMs: +J.cout.toFixed(2) }; }, tL);
      // la même nuit avec le processeur ralenti ×4 (un téléphone moyen)
      await cdpM.send("Emulation.setCPUThrottlingRate", { rate: 4 }); const t4 = await p.evaluate(() => (__IPS2.length = 0, performance.now())); await p.waitForTimeout(process.env.RAPIDE ? 6000 : 15000);
      const long4 = await p.evaluate(t0 => { const v = __IPS2.slice(), d = (performance.now() - t0) / 1000; return { ips: +(v.length / d).toFixed(1), lents: v.filter(x => x > 50).length, images: v.length, pire: Math.round(Math.max(...v)), definition: __HIB().qual }; }, t4);
      await cdpM.send("Emulation.setCPUThrottlingRate", { rate: 1 }); await p.evaluate(() => { const J = __HIB(); J.qual = 1; J.taille(); });
      ok(long4.ips >= 30 && long4.lents <= long4.images * .1, "la même nuit, processeur ralenti ×4 (téléphone moyen) : " + long4.ips + " images/s, " + long4.lents + " images de plus de 50 ms (pire " + long4.pire + " ms), définition ×" + long4.definition, long4);
      const mem1 = await tas();
      await p.screenshot({ path: OUT + "/9-nuit-8.png" });
      ok(long.etat === "vol" && long.nuit >= 7 && long.ips >= 50 && long.lents <= long.images * .03, "une très longue tournée (" + Math.round(long.t / 60) + " min, " + long.nuit + "e nuit, ×1,45) : " + long.ips + " images/s pendant 20 s, " + long.coutMs + " ms de calcul par image", long);
      ok(long.objets < 1200 && long.eclairs < 40 && long.tours <= 3 && long.couches < 30 && mem0 > 0 && mem1 - mem0 < 15e6, "pas de fuite de mémoire : " + long.objets + " objets du parcours gardés, " + long.couches + " dessins en réserve, mémoire " + (mem0 / 1e6).toFixed(1) + " → " + (mem1 / 1e6).toFixed(1) + " Mo après 10 minutes de vol de plus", { long, mem0, mem1 });
      // la mesure de la mémoire (ramasse-miettes forcé) peut figer la page plus de 0,25 s : le vol se met alors en pause (v21.72, jamais de jeu au ralenti) ; on reprend
      { const pz = await p.evaluate(() => __HIB().pause ? document.querySelector(".hib-msg").textContent : ""); if (pz) { console.log("   (pause pendant la mesure : « " + pz.trim() + " » → Reprendre)"); await p.click(".hib-rep"); await p.waitForTimeout(3300); } }
      await p.evaluate(() => window.__HIB_FIN()); await p.waitForFunction(() => __HIB().etat === "fin", null, { timeout: 8000 }); await p.waitForTimeout(1500);
      const t = await p.evaluate(() => (document.querySelector(".hib-msg.fin") || {}).textContent || "");
      ok(recus.parties.length === 0 && recus.hibEtat === 0 && recus.debuts === 0 && /Aperçu/.test(t) && /Nuit \d+/.test(t), "aperçu : la tournée n'est envoyée nulle part (ni départ, ni score, ni demande de fantômes) ; l'écran de fin dit la nuit atteinte", { parties: recus.parties.length, etat: recus.hibEtat, debuts: recus.debuts, t: t.slice(0, 120) });
      await p.evaluate(() => fermerHibou()); }
    ok(!err.length, "aperçu : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // 7. chez un joueur (navigateur normal) : aucun accès de test
  { const ctx = await b.newContext(), pg = await ctx.newPage(); await pg.addInitScript(() => { Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false }); });
    await pg.goto("http://localhost:" + PORT + "/index.html"); await pg.addScriptTag({ url: "http://localhost:" + PORT + "/js/13-hibou.js" });
    const acces = await pg.evaluate(() => ["__HIB", "__HIB_PILOTE", "__HIB_SIM", "__HIB_MOTEUR", "__HIB_AVANCE", "__HIB_FIN", "__HIB_TRACE", "__HIB_ENVOYER", "__HIB_PARCOURS"].filter(k => k in window).concat(typeof window.ouvrirHibou === "function" ? [] : ["ouvrirHibou absent"]));
    ok(!acces.length, "chez un joueur (navigateur normal) : aucun accès de test (pas de pilote automatique depuis la console)", acces); await ctx.close(); }
  // la porte de test : __HIB_TEST posé depuis la console, navigateur normal, adresse publique (pas localhost) → aucun accès ; sur localhost (contrôle) → accès
  for (const [hote, attendu] of [["http://versus-jeu.example", false], ["http://localhost:" + PORT, true]]) {
    const ctx = await b.newContext(), pg = await ctx.newPage();
    await ctx.route("http://versus-jeu.example/**", r => { const f = new URL(r.request().url()).pathname.replace(/^\//, "") || "vide.html"; if (f === "vide.html") return r.fulfill({ contentType: "text/html", body: "<!doctype html><title>x</title>" });
      return r.fulfill({ contentType: "application/javascript", body: fs.readFileSync(path.join(__dirname, "..", f), "utf8") }); });
    await pg.addInitScript(() => { Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false }); window.__HIB_TEST = true; });
    await pg.goto(hote + "/vide.html"); await pg.addScriptTag({ url: hote + "/js/13-hibou.js" });
    const acces = await pg.evaluate(() => ["__HIB", "__HIB_PILOTE", "__HIB_SIM", "__HIB_MOTEUR", "__HIB_AVANCE", "__HIB_FIN", "__HIB_TRACE", "__HIB_ENVOYER"].filter(k => k in window));
    ok(attendu ? acces.length > 0 : !acces.length, attendu ? "contrôle : sur localhost, __HIB_TEST ouvre bien les accès de test (pour les tests)" : "__HIB_TEST posé depuis la console, navigateur normal, adresse publique : aucun accès de test (pas de pilote automatique)", { hote, acces }); await ctx.close(); }
  await b.close(); console.log("\nCaptures : " + OUT); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
