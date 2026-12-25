/* Test (16/12/2026) · 🌀 LES VARIANTES des jeux de « La guerre des Failles » (js/29-failles.js, bloc FA-VARIANTE-MOTEUR ; serveur app_scripts/versus/Failles.js).
   FAUX serveur, fausses données. Vérifie (oui/non) :
   1. la case de chaque jeu annonce sa variante (icône, quand, ce qui change), sans déborder à 390 px ; la pluie de blocs n'en a pas ;
      le bouton « ⏩ Variante dès le départ » n'existe que dans l'aperçu admin (jamais chez un joueur, jamais pour « Suis la faille ») ;
   2. l'arrivée : après 20 s de jeu (pas avant) pour les jeux « après 20 s » ; dès le 2e essai (décollage), à mi-course (poing), à la 4e paire
      (écussons), à mi-parcours (Suis la faille) ; l'aperçu admin avec le bouton : après 2 s ; un joueur avec le même réglage : toujours 20 s ;
   3. le tirage est le même à chaque partie (même graine = même partie, robot compris) et propre à chaque jeu ;
   4. appli et serveur : le bloc FA-VARIANTE-MOTEUR et le bloc FAILLE-MOTEUR (demi-tour rejoué au serveur) identiques au caractère près ;
   5. fluidité, processeur ralenti ×4, préavis puis variante en cours : aucune image au-delà de 50 ms (une seule tolérée sous 100 ms, comme tavent2027) ; 0 erreur JS.
   7. ⏸️ la pause (17/12/2026) : à l'arrivée de chaque variante, jeu figé 1,5 s (temps de jeu arrêté) + message ; toile et mondes : 0,7 s et un
      message à chaque bascule ; robots « surpris » (ils comprennent 0,5 s après) : aucun choc ni vie perdue dans la seconde qui suit, avant/après.
   6. ⚠️ le préavis (16/12/2026) : « La faille se réveille… » + l'écran qui tremble, ~2 s avant la variante (rien avant), effacé à son arrivée ;
      aperçu admin « ⏩ » : de 0 à 2 s ; tremblement coupé avec « animations réduites » et le réglage 🔋 Animations « Aucune ».
   CAPTURES=dossier : chaque variante en jeu (390 px, clair et sombre) + l'annonce sur la case + le bouton de l'aperçu admin.
   PREAVIS=dossier : le préavis en jeu (surf, lessive, étoiles ; 390 px, clair et sombre).
   Lancer : python3 -m http.server 18996 &  PORT=18996 APP_SCRIPTS=../app_scripts node outils-tests/tfailles-variantes.js */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const PORT = process.env.PORT || 18996, CAP = process.env.CAPTURES || "", PRE = process.env.PREAVIS || "", SRV = process.env.APP_SCRIPTS || path.join(__dirname, "../../app_scripts");
const JEUX = { toile: 1, portails: 2, sbire: 3, mondes: 5, lessive: 6, detail: 7, compte: 9, reacteurs: 10, surf: 11, fragments: 13, poing: 14, dechiree: 15, etoiles: 17, gemme: 18, sequence: 19, recoud: 21, suisfaille: 22, pluie: 23 };
const SECTIONS = process.env.SECTIONS ? process.env.SECTIONS.split(",").map(Number) : null, faire = n => !SECTIONS || SECTIONS.includes(n);   // SECTIONS=2 : un seul morceau (1, 2, 5, 7), pour les lancer en même temps
const AVEC = Object.keys(JEUX).filter(id => id !== "pluie");
const src = fs.readFileSync(__dirname + "/tavent2027.js", "utf8"), installer = src.slice(src.indexOf("function installer() {"), src.indexOf("\nconst med = "));
let ko = 0; const ok = (c, t, d) => { console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); if (!c) ko++; };
const fausses = (session, genere) => ({ ok: true, version: 157, genere, majTexte: "", enveloppes: ["PEA"], personnes: ["Théo", "Kévin"].map(nom => ({ nom, rows: [] })),
  marche: { indices: ["S&P 500"], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null,
  session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" });
  const p = await ctx.newPage(), err = [], req = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.install({ time: new Date(o.quand) });
  await p.route("https://script.google.com/**", async r => { let c = {}; try { c = JSON.parse(r.request().postData() || "{}"); } catch (e) { } req.push(c);
    const json = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    if (c.action === "failles" || c.action === "faillesEvt") return json({ ok: true, ouvert: false });
    if (["tickets", "mj", "avent", "jeux", "semaine", "demarrage", "tresors", "coffre"].includes(c.action)) return json({ ok: true });
    json(fausses(o.session, o.quand)); });
  await p.addInitScript(a => { localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1"); localStorage.setItem("versus.tresorAide", "1"); localStorage.setItem("versus.saison1", "1");
    if (a) sessionStorage.setItem("versus.adminOn", "1"); }, !!o.admin);
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 }); await p.waitForTimeout(1200);
  await p.evaluate(() => { document.querySelectorAll(".revel, .regles, .tuto, .nvs, .ba, .bulle-portrait, .av-ov, .mj-rev").forEach(x => x.remove()); document.documentElement.classList.remove("fige"); });
  await p.evaluate(() => new Promise((ok, ko) => { chargerFailles(ok); setTimeout(() => ko(new Error("29-failles.js pas chargé")), 8000); }));
  return { ctx, p, err, req };
}
const capt = async (p, nom) => { if (!CAP) return; fs.mkdirSync(CAP, { recursive: true }); await p.screenshot({ path: path.join(CAP, nom + ".png") }); };
const bloc = (t, m) => { const d = "/* " + m + "-DEBUT */", f = "/* " + m + "-FIN */"; return t.includes(d) ? t.slice(t.indexOf(d), t.indexOf(f) + f.length) : null; };

(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });

  /* ---------- 4. appli et serveur ---------- */
  { const app = fs.readFileSync(path.join(__dirname, "../js/29-failles.js"), "utf8"), fsrv = path.join(SRV, "versus/Failles.js");
    if (!fs.existsSync(fsrv)) ok(false, "serveur introuvable (APP_SCRIPTS=…)", fsrv);
    else { const srv = fs.readFileSync(fsrv, "utf8");
      for (const m of ["FA-VARIANTE-MOTEUR", "FAILLE-MOTEUR"]) ok(bloc(app, m) && bloc(app, m) === bloc(srv, m), "🔗 bloc " + m + " : identique au caractère près dans l'appli et au serveur"); } }

  /* ---------- 1. l'annonce sur la case, le bouton admin ---------- */
  if (faire(1)) for (const sombre of [false, true]) { const th = sombre ? "sombre" : "clair";
    const { ctx, p, err, req } = await page(b, { quand: "2026-12-16T20:00:00", session: { role: "admin", nom: "Théo" }, admin: true, sombre });
    await p.evaluate(() => apercuFailles()); await p.waitForSelector(".fa-ov .fa-grille");
    const n0 = req.filter(c => c.action === "failles").length, mauvais = [];
    for (const [id, n] of Object.entries(JEUX)) {
      await p.evaluate(n => faOuvrirCase(n), n); await p.waitForSelector(".fa-case .fa-zone canvas");
      const r = await p.evaluate(id => { const L = FA_VARIANTE.L[id], v = document.querySelector(".fa-case .fa-var"), bt = document.querySelector(".fa-case [data-fa-vartot]");
        const deb = [...document.querySelectorAll(".fa-case .fa-var, .fa-case .fa-var *, .fa-case .fa-vartot")].some(e => e.getBoundingClientRect().right > innerWidth + 1);
        return { L: !!L, txt: v ? v.innerText : "", attendu: L ? [L[0], FA_VARIANTE.quand(id), L[1].toLowerCase(), L[2]] : [], bouton: !!bt, deb }; }, id);
      const bon = id === "pluie" ? !r.txt && !r.bouton : r.attendu.every(x => r.txt.includes(x)) && r.bouton === (id !== "suisfaille") && !r.deb;
      if (!bon) mauvais.push({ id, r });
      if (["surf", "detail"].includes(id) || (sombre && id === "recoud")) { await p.evaluate(() => document.querySelector(".fa-case .fa-boite").scrollIntoView()); await capt(p, "case-" + id + "-" + th); }
      await p.evaluate(() => document.querySelector(".fa-case .fa-x").click()); }
    ok(!mauvais.length, th + " · 📜 chaque case annonce sa variante (icône, quand, ce qui change), rien ne déborde, le bouton admin est là (sauf Suis la faille) ; la pluie n'a ni variante ni bouton", mauvais);
    // le bouton : il bascule et le dit
    await p.evaluate(() => faOuvrirCase(11)); await p.waitForSelector(".fa-case [data-fa-vartot]");
    const bt = await p.evaluate(() => { const x = document.querySelector("[data-fa-vartot]"), a = [x.textContent, FA_VAR_TOT]; x.click(); const c = [x.textContent, FA_VAR_TOT, x.getAttribute("aria-pressed")]; return { a, c }; });
    ok(!bt.a[1] && bt.c[1] && /OUI/.test(bt.c[0]) && bt.c[2] === "true", th + " · ⏩ le bouton de l'aperçu admin s'allume et le dit", bt);
    await capt(p, "apercu-bouton-" + th);
    await p.evaluate(() => { FA_VAR_TOT = false; document.querySelector(".fa-case .fa-x").click(); });
    ok(req.filter(c => c.action === "failles").length === n0, th + " · aperçu : rien n'est envoyé au serveur");
    ok(!err.length, th + " · aperçu des cases : 0 erreur JS", err); await ctx.close(); }

  /* un joueur (décembre 2027, pas admin) : l'annonce oui, le bouton jamais */
  { const { ctx, p, err } = await page(b, { quand: "2027-12-11T09:00:00", session: { role: "perso", nom: "Kévin" } });
    const r = await p.evaluate(() => { FA_APERCU = false; faOuvrirCase(11); const o = { apercu: faApercu(), annonce: !!document.querySelector(".fa-case .fa-var"), bouton: !!document.querySelector("[data-fa-vartot]") };
      document.querySelector(".fa-case .fa-x").click(); return o; });
    ok(!r.apercu && r.annonce && !r.bouton, "joueur · 🪞 la case du 11 annonce la variante, sans le bouton de l'aperçu admin", r);
    ok(!err.length, "joueur · 0 erreur JS", err); await ctx.close(); }

  /* ---------- 2 et 3. l'arrivée et le tirage (hors du temps réel, 60 images par seconde, robots de tavent2027) ---------- */
  if (faire(2)) { const { ctx, p, err } = await page(b, { quand: "2026-12-16T20:00:00", session: { role: "admin", nom: "Théo" }, admin: true });
    await p.evaluate("(() => { " + installer + "\n installer(); })()");
    await p.evaluate(async () => { const f = FA_PHOTOS.flatMap(P => [P.c + "-" + P.n, P.c + "-" + P.n + "-m"]); for (let i = 0; i < 200 && f.some(x => !faImage(x).ok); i++) await new Promise(r => setTimeout(r, 100)); });   // les robots jouent d'un trait : les photos d'abord
    await p.evaluate(() => {
      window.arrivee = (id, apercu, tot, profil, tmax) => { let s = 12345; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
        const mr = Math.random, pn = performance.now; let s2 = 777; Math.random = () => { s2 = (s2 * 1664525 + 1013904223) >>> 0; return s2 / 4294967296; };
        FA_VAR_TOT = tot;
        try { const h = jeuFailles(document.createElement("div"), id, { apercu }); h.stop(); h.demarrer(); const G = h.etat(), M = h.M, J = FA_DEFS[id];
          G.son = () => { }; G.finir = () => { G.fin = true; }; G.vies = 99; if (J.parcours) { G.rp = avParcours("failles·" + id + "·2027#3"); G.s = {}; M.init(G); }
          G.t0 = 0; performance.now = () => G.t * 1000;
          const Mr = { toucher: (g, x, y, t) => M.toucher(g, g.var && g.var.miroirX ? 320 - x : x, y, t) }, pil = PILF[id](G, PROF[profil], rnd, Mr);
          let avant = false; while (!G.fin && G.t < tmax && !(G.var && G.var.on)) { pil(); avPas(M, G, 1 / 60); }
          const pre = G.var && G.var.preT ? Math.round(G.var.preT * 100) / 100 : null;
          return { on: !!(G.var && G.var.on), t: G.var && G.var.t !== null ? Math.round(G.var.t * 100) / 100 : null, fin: !!G.fin, tj: Math.round(G.t * 10) / 10, pre, preReste: G.var ? +(G.var.pre || 0).toFixed(2) : null };
        } finally { Math.random = mr; performance.now = pn; FA_VAR_TOT = false; } };
    });
    const Q = await p.evaluate(() => Object.fromEntries(Object.entries(FA_VARIANTE.L).map(([id, L]) => [id, L[3]])));
    const PREP_VIRE = await p.evaluate(() => FAILLE_MOTEUR.PREP + FAILLE_MOTEUR.VIRE[0] - .6);
    const mal = [], malTot = [], malJoueur = [], malPre = [], malPreTot = [], ecarts = {};
    for (const id of AVEC) { const q = Q[id];
      const n = await p.evaluate(id => arrivee(id, false, false, "parfait", 200), id);   // un joueur, sans aucun réglage
      const bon = q === "t" ? n.on && n.t >= 20 && n.t < 20.1 : q === "faille" ? n.on && Math.abs(n.t - PREP_VIRE) < .05 : n.on && n.t > 0;
      if (!bon) mal.push({ id, q, n });
      // ⚠️ le préavis : commence ~2 s avant (décollage : la pause de 1,2 s ; poing : dès le 1er coup, 1 à 4 s avant ; écussons : à la 3e paire, donc avant), rien avant, effacé à l'arrivée
      const e = n.pre === null ? null : Math.round((n.t - n.pre) * 100) / 100; ecarts[id] = e;
      const bonPre = e !== null && n.preReste === 0 && (q === "essai" ? e >= 1 && e <= 1.4 : q === "mi" ? e >= 1 && e <= 4 : ["paires", "photo", "rune"].includes(q) ? e > 0 : Math.abs(e - 2) < .05);
      if (!bonPre) malPre.push({ id, q, n, e });
      if (q === "faille") continue;
      const a = await p.evaluate(id => arrivee(id, true, true, "parfait", 60), id);   // aperçu admin + bouton
      if (!(a.on && a.t <= 2.05)) malTot.push({ id, a });
      if (q === "t" && !(a.pre !== null && a.pre <= .05 && a.preReste === 0)) malPreTot.push({ id, a });
      const j = await p.evaluate(id => arrivee(id, false, true, "parfait", 200), id);   // un joueur dont FA_VAR_TOT serait vrai : ignoré
      if (!(j.on && (q !== "t" || j.t >= 20))) malJoueur.push({ id, j }); }
    ok(!mal.length, "⏱️ chaque variante arrive à son moment : après 20 s (pas avant) ; 2e essai, mi-course, 4e paire, mi-parcours pour les autres", mal);
    ok(!malTot.length, "⏩ aperçu admin avec le bouton : la variante arrive après 2 s (ou tout de suite pour 2e essai, mi-course, 4e paire)", malTot);
    ok(!malJoueur.length, "🔒 un joueur : le réglage de l'aperçu ne change rien (après 20 s quand même)", malJoueur);
    ok(!malPre.length, "⚠️ le préavis commence ~2 s avant chaque variante (rien avant), et s'efface à son arrivée (17 jeux) · écarts : " + JSON.stringify(ecarts), malPre);
    ok(!malPreTot.length, "⚠️ aperçu admin « ⏩ » : le préavis se montre dès le départ, jusqu'à l'arrivée à 2 s", malPreTot);
    // le tirage : même graine = même suite, et propre à chaque jeu
    const g = await p.evaluate(ids => { const s = id => { const r = FA_VARIANTE.graine(id); return Array.from({ length: 8 }, r).map(x => x.toFixed(6)).join(); };
      return { meme: ids.every(id => s(id) === s(id)), distincts: new Set(ids.map(s)).size === ids.length, bornes: ids.every(id => s(id).split(",").every(x => +x >= 0 && +x < 1)) }; }, AVEC);
    ok(g.meme && g.distincts && g.bornes, "🎲 le tirage de chaque variante est le même à chaque partie, propre à chaque jeu, entre 0 et 1", g);
    const rej = []; for (const id of AVEC) { const r = await p.evaluate(id => [simFa(id, "bon", 5, 90, false), simFa(id, "bon", 5, 90, false)].map(x => x.t + "|" + x.score), id); if (r[0] !== r[1]) rej.push({ id, r }); }
    ok(!rej.length, "🎲 même graine, même main : deux parties variante comprise donnent exactement la même durée et le même score (17 jeux)", rej);
    const dt = await p.evaluate(() => { const F = FAILLE_MOTEUR; return { avant: F.allure(F.VIRE[0] - .5) < F.allure(F.VIRE[0]), demi: F.allure(F.VIRE[0] + 1) < F.allure(F.VIRE[0]), apres: F.allure(F.VIRE[1] + 1) > F.allure(F.VIRE[1]) }; });
    ok(dt.avant && dt.demi && dt.apres, "🔀 Suis la faille : l'étincelle avance, fait demi-tour entre " + "12 et 14 s, puis repart (moteur commun rejoué au serveur)", dt);
    ok(!err.length, "simulations : 0 erreur JS", err); await ctx.close(); }

  /* ---------- 7. ⏸️ la pause et le bouclier (Théo, 17/12/2026 : « on peut mourir juste avec la variante qui s'active ») ---------- */
  if (faire(7)) { const { ctx, p, err } = await page(b, { quand: "2026-12-16T20:00:00", session: { role: "admin", nom: "Théo" }, admin: true });
    await p.evaluate("(() => { " + installer + "\n installer(); })()");
    await p.evaluate(async () => { const f = FA_PHOTOS.flatMap(P => [P.c + "-" + P.n, P.c + "-" + P.n + "-m"]); for (let i = 0; i < 200 && f.some(x => !faImage(x).ok); i++) await new Promise(r => setTimeout(r, 100)); });   // les robots jouent d'un trait : les photos d'abord
    await p.evaluate(() => {
      /** une partie de robot jusqu'à la variante et la seconde qui suit chaque « coup » (arrivée, puis bascules de la toile et des mondes) ;
       *  surpris = le robot ne comprend le changement que LAG s de jeu après (miroir : il garde l'ancien sens ; houle : il ne compense pas encore) */
      window.chocVar = (id, profil, graine, sans, lag, ancienSurf) => {
        let s = (graine * 2654435761) >>> 0 || 1; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
        let s2 = (graine * 40503 + 17) >>> 0 || 1; const mr = Math.random, pn = performance.now, vs = FA_VARS.surf; Math.random = () => { s2 = (s2 * 1664525 + 1013904223) >>> 0; return s2 / 4294967296; };
        window.FA_VAR_SANS_PAUSE = sans; window.ROBOT_SURPRIS = lag; if (ancienSurf) FA_VARS.surf = { debut(G, V) { V.miroirX = true; } };   // l'ancien surf : le miroir d'avant le 17/12
        try { const h = jeuFailles(document.createElement("div"), id, { apercu: true }); h.stop(); h.demarrer(); const G = h.etat(), M = h.M, J = FA_DEFS[id];
          G.son = () => { }; G.finir = () => { G.fin = true; }; if (J.parcours) { G.rp = avParcours("failles·" + id + "·2027#" + graine); G.s = {}; M.init(G); }
          G.t0 = 0; performance.now = () => G.t * 1000;
          let cru = false, vuChg = null; const Mr = { toucher: (g, x, y, t) => { const V = g.var, m = !!(V && V.miroirX); if (m !== cru) { if (vuChg === null) vuChg = g.t; if (g.t - vuChg >= lag) { cru = m; vuChg = null; } } else vuChg = null; return M.toucher(g, cru ? 320 - x : x, y, t); } };
          const pil = PILF[id](G, PROF[profil], rnd, Mr); let v0 = G.vies, coups = [], chocs = 0, pauses = [], garde = 0, nPause = 0, tPause = null, fige = true;
          const fin = () => coups.length && G.t > coups[coups.length - 1] + 1.05 && (!["toile", "mondes"].includes(id) || coups.length >= 3);
          while (!G.fin && G.t < 60 && !fin()) { const V = G.var, ev = V && V.on ? (V.nInv || 1) : 0;
            if (!(V && V.pause > 0)) pil(); const t0 = G.t; avPas(M, G, 1 / 60);
            if (V.pause > 0) { if (tPause === null) { tPause = t0; nPause++; pauses.push({ d: V.pause, mots: (V.mots || []).join(" ") }); } else if (Math.abs(G.t - t0) > 1e-9) fige = false; } else tPause = null;
            const ev2 = V.on ? (V.nInv || 1) : 0; if (ev2 !== ev) coups.push(G.t);
            const dans = coups.some(c => G.t >= c && G.t <= c + 1); if (dans && ((J.vies && G.vies < v0) || (!J.vies && G.fin))) chocs++; v0 = G.vies; }
          return { atteint: coups.length > 0, coups: coups.length, chocs, nPause, pauses, fige, mortAvant: G.fin && !coups.length };
        } finally { Math.random = mr; performance.now = pn; window.FA_VAR_SANS_PAUSE = false; window.ROBOT_SURPRIS = 0; FA_VARS.surf = vs; } };
    });
    // a. chaque variante : pause à l'arrivée (1,5 s, temps de jeu figé), message ; toile et mondes : une pause courte et un message à CHAQUE bascule
    const malP = [], vusMots = {};
    for (const id of AVEC) { const r = await p.evaluate(id => chocVar(id, "parfait", 3, false, 0), id);
      const bon = r.atteint && r.nPause >= 1 && r.fige && Math.abs(r.pauses[0].d - 1.5) < .02 && r.pauses.every(x => x.mots.length > 8) && (!["toile", "mondes"].includes(id) || (r.nPause >= 3 && r.pauses.slice(1).every(x => Math.abs(x.d - .7) < .02)));
      vusMots[id] = r.pauses.map(x => x.mots); if (!bon) malP.push({ id, r }); }
    ok(!malP.length, "⏸️ chaque variante (17 jeux) : à son arrivée le jeu se fige 1,5 s (temps de jeu arrêté) avec son message ; toile et mondes : 0,7 s et un message à chaque bascule", malP);
    ok(/À l'endroit/.test(vusMots.toile[0]) && /En miroir/.test(vusMots.toile[1]) && /À l'endroit/.test(vusMots.toile[2]) && /DROITE/.test(vusMots.mondes[0]) && /GAUCHE, lave à DROITE/.test(vusMots.mondes[1]) && /houle/.test(vusMots.surf[0]),
      "⏸️ les messages disent le bon sens : toile « 🔁 À l'endroit ! » / « 🪞 En miroir ! », mondes « Glace à DROITE… » puis « Glace à GAUCHE… », surf « La houle »", { toile: vusMots.toile, mondes: vusMots.mondes, surf: vusMots.surf });
    // b. aucun choc dans la seconde qui suit la variante (robots surpris : ils comprennent 0,5 s de jeu après), avant / après
    const N = +(process.env.PARTIES_CHOC || 20), bilan = {}, malC = [], GARDES = await p.evaluate(() => FA_VAR_BOUCLIER.concat(["surf"]).filter(id => FA_JEUX_CASES[id]));   // les jeux où le monde fait perdre (pas ceux où l'on perd en répondant)
    for (const id of GARDES) { for (const mode of ["avant", "apres"]) { let chocs = 0, n = 0, coups = 0;
        for (let g = 1; g <= (id === "surf" || id === "toile" ? N * 3 : N); g++) { const r = await p.evaluate(([id, g, sans]) => chocVar(id, ["surf", "etoiles", "detail"].includes(id) ? "bon" : "moyen", g, sans, .5, sans && id === "surf"), [id, g, mode === "avant"]);
          if (!r.atteint) continue; n++; coups += r.coups; chocs += r.chocs; }
        (bilan[id] = bilan[id] || {})[mode] = { parties: n, coups, chocs }; }
      if (bilan[id].apres.chocs || !bilan[id].apres.parties) malC.push({ id, b: bilan[id] }); }
    const tot = m => Object.values(bilan).reduce((a, x) => a + x[m].parties, 0), totC = m => Object.values(bilan).reduce((a, x) => a + x[m].chocs, 0);
    console.log("     chocs dans la seconde après la variante (avant → après) : " + Object.entries(bilan).filter(([, x]) => x.avant.chocs || x.apres.chocs).map(([id, x]) => id + " " + x.avant.chocs + "/" + x.avant.coups + " → " + x.apres.chocs + "/" + x.apres.coups).join(" · ") + " · parties : " + tot("avant") + " → " + tot("apres"));
    ok(!malC.length, "🛡️ robots surpris (" + tot("apres") + " parties, " + GARDES.length + " jeux où le monde fait perdre : " + GARDES.join(", ") + ") : aucun choc ni vie perdue dans la seconde qui suit l'arrivée de la variante ou une bascule (avant : " + totC("avant") + ")", malC);
    ok(bilan.surf.avant.chocs > 0 && bilan.toile.avant.chocs > 0, "🛡️ le contrôle voit bien le problème d'avant (ancien miroir du surf, toile sans pause) : des chocs sans la pause", { surf: bilan.surf, toile: bilan.toile });
    ok(!err.length, "pause et bouclier : 0 erreur JS", err); await ctx.close(); }

  /* ---------- 5. fluidité (×4) et captures de chaque variante en jeu ---------- */
  if (faire(5)) for (const sombre of [false, true]) { const th = sombre ? "sombre" : "clair";
    const { ctx, p, err } = await page(b, { quand: "2026-12-16T20:00:00", session: { role: "admin", nom: "Théo" }, admin: true, sombre });
    await p.evaluate(() => apercuFailles()); await p.waitForSelector(".fa-ov .fa-grille");
    const cdp = sombre ? null : await ctx.newCDPSession(p); if (cdp) await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    const lents = [], malPre5 = [], malPreFin = [], Q5 = await p.evaluate(() => Object.fromEntries(Object.entries(FA_VARIANTE.L).map(([id, L]) => [id, L[3]])));
    for (const id of AVEC) {
      await p.evaluate(n => { FA_VAR_TOT = true; faOuvrirCase(n); }, JEUX[id]); await p.waitForSelector(".fa-case canvas");
      const capPre = PRE && ["surf", "lessive", "etoiles"].includes(id); if (capPre) await p.locator(".fa-case canvas").scrollIntoViewIfNeeded();   // la capture du préavis : tout est prêt avant le départ
      await p.evaluate(() => document.querySelector(".fa-case [data-faj='go']").click());
      await p.evaluate(id => { const G = document.querySelector(".fa-case").jeu.etat(); G.vies = 99; G.finir = () => { }; if (id === "suisfaille") G.t = 13; }, id);
      if (cdp) await p.evaluate(() => { window.__IMG = []; let d = 0, n = 0; const f = t => { if (!document.querySelector(".fa-case")) return; if (d && ++n > 3) __IMG.push(t - d); d = t; requestAnimationFrame(f); }; requestAnimationFrame(f); });
      if (Q5[id] === "t") { await p.waitForTimeout(500);   // ⚠️ le préavis (de 0 à 2 s dans l'aperçu « ⏩ »)
        if (capPre) { fs.mkdirSync(PRE, { recursive: true }); await p.screenshot({ path: path.join(PRE, "preavis-" + id + "-" + th + ".png") }); }
        const v = await p.evaluate(() => { const G = document.querySelector(".fa-case").jeu.etat(); return { cls: document.querySelector(".fa-case .avj").classList.contains("fa-pre"), pre: G.var.pre > 0, on: G.var.on }; });
        if (!(v.cls && v.pre && !v.on)) malPre5.push({ id, v });
        await p.waitForTimeout(2400); }
      else await p.waitForTimeout(2900);   // la variante arrive à 2 s : son bandeau est affiché
      { const v = await p.evaluate(() => { const G = document.querySelector(".fa-case").jeu.etat(); return { cls: document.querySelector(".fa-case .avj").classList.contains("fa-pre"), pre: G.var.pre > 0 }; });
        if (v.cls || v.pre) malPreFin.push({ id, v }); }
      await p.locator(".fa-case canvas").scrollIntoViewIfNeeded(); await capt(p, "var-" + id + "-" + th);
      await p.waitForTimeout(cdp ? 3500 : 300);
      if (cdp) { const m = await p.evaluate(() => { const v = __IMG.slice().sort((a, b) => a - b); return { n: v.length, max: Math.round(v[v.length - 1]), lentes: v.filter(x => x > 50).length, on: !!document.querySelector(".fa-case").jeu.etat().var?.on }; });
        if (!(m.n > 60 && m.lentes <= 1 && m.max < 100 && (m.on || id === "suisfaille"))) lents.push({ id, m }); }
      await p.evaluate(() => { FA_VAR_TOT = false; document.querySelector(".fa-case .fa-x").click(); }); await p.waitForTimeout(150); }
    if (cdp) { await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 }); ok(!lents.length, "⚡ processeur ×4, variante en cours (17 jeux) : aucune image au-delà de 50 ms (une seule tolérée sous 100 ms)", lents); }
    ok(!malPre5.length, th + " · ⚠️ en vrai jeu (aperçu « ⏩ ») : peu après le départ, le bandeau du préavis est là et l'écran tremble, variante pas encore arrivée", malPre5);
    ok(!malPreFin.length, th + " · ⚠️ la variante arrivée : plus de préavis ni de tremblement (17 jeux)", malPreFin);
    if (sombre) { const anim = async () => p.evaluate(() => { const d = document.createElement("div"); d.className = "avj fa-pre"; document.body.appendChild(d); const a = getComputedStyle(d).animationName; d.remove(); return a; });
      const nrm = await anim(); await p.emulateMedia({ reducedMotion: "reduce" }); const red = await anim(); await p.emulateMedia({ reducedMotion: "no-preference" });
      await p.evaluate(() => document.documentElement.classList.add("anim-aucune")); const auc = await anim(); await p.evaluate(() => document.documentElement.classList.remove("anim-aucune"));
      ok(nrm === "faPre" && red === "none" && auc === "none", "⚠️ le tremblement : là d'habitude, coupé avec « animations réduites » et avec 🔋 Animations « Aucune »", { nrm, red, auc }); }
    ok(!err.length, th + " · jeux avec variante : 0 erreur JS", err); await ctx.close(); }

  await b.close();
  console.log(ko ? "\n" + ko + " NON" : "\nTout est OUI"); process.exit(ko ? 1 : 0);
})();
