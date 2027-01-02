/* Test (05/12/2026) · 🗡️ LE PETIT JEU DE NOVEMBRE 2027 : LA NUQUE DU TITAN (univers « Le Mur des titans »), sur la base commune (js/23-pj.js, js/pj/nuque.js).
   Trancher d'un coup sec (glisser-couper) la nuque d'un Titan qui se retourne : à travers la zone claire, dans le sens de la flèche.
   Fausses données uniquement : le serveur Google est intercepté et répond avec le VRAI code du serveur (app_scripts/versus).
   Serveur local ouvert : python3 -m http.server 8771 &  puis  node outils-tests/tpj-novembre.js   (PORT=…, SERVEUR=…, CAPTURES=…)
   Vérifie (oui/non) : copie exacte au serveur, entiers seulement ; rien avant le 8/11 (nom, icône, image floutée) ; le jeu joué en entier par un
   pilote qui glisse vraiment le doigt, rejoué et accepté ; triches refusées ; la zone dessinée = la zone qui compte ; animations réduites ;
   Firefox = serveur ; fluidité (processeur ×4) ; aperçu admin ; le GESTE à l'épreuve (vrai toucher de Chrome mobile : pointercancel, doigt qui
   sort du cadre, deux doigts, glissé commencé hors de la toile, page qui ne bouge pas, glissé très rapide, limite du trop lent, 360 / 390 / 412 px,
   onglet changé, processeur ×4, souris) ; robots (durées, humain parfait : outils/tester-pj-novembre.js) ; 0 erreur JS.
   Captures (clair + sombre) : /tmp/versus-captures/nuque/ */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium, firefox } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const SRV = process.env.SERVEUR || process.env.APP_SCRIPTS || path.join(__dirname, "..", "..", "app_scripts");
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "nuque");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const lit = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8"), litS = f => fs.readFileSync(path.join(SRV, f), "utf8");
const ko = [], ok = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); if (!c) ko.push(m); };
const bloc = (s, n) => { const a = s.indexOf("/* <<" + n), b = s.indexOf("/* " + n + ">> */"); return a < 0 || b < 0 ? null : s.slice(a, b); };
const sansCommentaires = s => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'])\/\/.*$/gm, "$1");

/* ---------- le vrai serveur dans node (faux Apps Script de outils/tester-semaine.js) et les robots (outils/tester-pj-novembre.js) ---------- */
const R = require(path.join(SRV, "outils", "tester-pj-novembre.js"));
const X = { sb: R.monde() }, sb = X.sb, FAB = () => sb.VS_PJ.nuque.moteur(), CLE = "202711-1", G1 = sb.pjGraine_("nuque", CLE, "", false);

/* ---------- l'appli à 390 px, le serveur intercepté ---------- */
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 125, genere: "2027-01-09T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202611, 1000, 0.01), ligne(202612, 1010, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202611, 0.01], [202612, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
async function ouvrir(b, o) {
  const ctx = await b.newContext({ viewport: { width: o.largeur || 390, height: o.hauteur || 844 }, deviceScaleFactor: o.dsf || 2, isMobile: !!o.mobile, userAgent: o.mobile ? "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36" : undefined, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light", reducedMotion: o.reduit ? "reduce" : "no-preference", hasTouch: o.tactile !== false }), p = await ctx.newPage(), err = [], req = [];
  p.on("pageerror", e => err.push(e.message + " @ " + String(e.stack || "").split("\n").slice(1, 3).join(" ").trim())); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  let reel = Date.now();
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "semaine") { req.push(c); sb.avance((Date.now() - reel) / 1000); reel = Date.now();
      const rep = sb.doPost({ postData: { contents: JSON.stringify(c) } }); if (o.reponses) o.reponses.push({ c, rep });
      return r.fulfill({ contentType: "application/json", body: JSON.stringify(rep) }); }
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : c.action === "mj" ? { ok: true, ouvert: false } : c.action === "avent" ? { ok: true, ouvert: false, repart: 1 } : donnees(o.session)) }); });
  await p.addInitScript(([adminOn, cle]) => { for (const k of ["cle:" + cle, "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    for (let m = 202701; m <= 202712; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); } localStorage.setItem("versus.gpVu.2027", "202712"); localStorage.setItem("versus.baVu.2027", "999999"); localStorage.setItem("versus.baVu.2026", "999999");
    if (adminOn) sessionStorage.setItem("versus.adminOn", "1"); }, [!!o.adminOn, o.cle || "c"]);
  await require("./avant-ouverture.js")(p); await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 });
  await p.waitForTimeout(1200);
  await p.evaluate(() => document.querySelectorAll(".tuto, .revel, .regles, .bulle-portrait, .ba, .nvs").forEach(x => x.remove()));
  if (!o.admin) { await p.evaluate(async ms => { SEM_DECAL = ms - Date.now(); await chargerSemaine(0); }, sb.vsSemMs_()); await p.waitForTimeout(300); }
  return { ctx, p, err, req };
}
const jouerVisible = p => p.evaluate(() => { const v = document.querySelector(".sem-ov .avj-voile"), b = v && v.querySelector("[data-semj='go']"); if (!b) return false; const rv = v.getBoundingClientRect(), rb = b.getBoundingClientRect(); return rb.top >= rv.top && rb.bottom <= rv.bottom && v.scrollTop === 0 && rb.bottom <= innerHeight; });
const podium = async p => { await p.evaluate(() => { document.querySelectorAll(".revel, .regles, .tuto, .bulle-portrait, .ba, .nvs").forEach(x => x.remove()); try { ETAT.podium = "gp"; GP_ETAPE = null; garder(); } catch (e) { } montrerVue("trophees"); rendreTrophees(); }); await p.waitForTimeout(900); };
const debordement = p => p.evaluate(() => { const l = []; if (document.documentElement.scrollWidth > innerWidth + 1) l.push("page " + document.documentElement.scrollWidth);
  document.querySelectorAll(".sem-bloc *, .sem-ov *").forEach(e => { const r = e.getBoundingClientRect(); if (r.width && (r.right > innerWidth + 1 || r.left < -1)) l.push(e.className || e.tagName); }); return l.slice(0, 6); });
/** la carte en capture : la bande-annonce (.ba) qui revient d'elle-même par-dessus est retirée juste avant */
const photoCarte = async (p, f) => { await p.evaluate(() => { document.querySelectorAll(".tuto, .revel, .regles, .bulle-portrait, .ba, .nvs").forEach(x => x.remove()); const el = document.querySelector(".sem-bloc"); if (el) el.scrollIntoView({ block: "center" }); }); await p.waitForTimeout(250);
  const dessus = await p.evaluate(() => { const R = document.querySelector(".sem-bloc").getBoundingClientRect(), e = document.elementFromPoint(R.left + R.width / 2, R.top + R.height / 2); return !!(e && e.closest(".sem-bloc")); });
  ok(dessus, "capture de la carte : rien ne la recouvre (" + path.basename(f) + ")"); await p.locator(".sem-bloc").screenshot({ path: f }); };
const carte = p => p.evaluate(() => { const el = document.querySelector(".sem-bloc"); return el ? [...el.querySelectorAll(".sem-l li")].map(li => ({ t: li.innerText.replace(/\s+/g, " "), jouer: !!li.querySelector("[data-sem-jouer]"), img: !!li.querySelector("img[src*='img/pj/nuque']") })) : null; });

/** 🤖 le pilote automatique, DANS la page : il regarde l'écran (l'état du jeu) et GLISSE vraiment le doigt sur la toile (pointerdown, des
    pointermove pendant ~0,11 s, pointerup) : un coup de 44 points centré sur la nuque ouverte la plus pressée, dans le sens de la flèche, reac ms
    après son ouverture. o.faux = un coup à l'envers de temps en temps ; après stop s, il ne coupe plus (les nuques se referment : la partie finit). */
const piloter = (p, o) => p.evaluate(o => new Promise(fin => {
  const ov = document.querySelector(".sem-ov"), h = ov.jeu, cv = ov.querySelector("canvas"), M = h.moteur();
  const ev = (type, x, y) => { const b = cv.getBoundingClientRect(); cv.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, clientX: b.left + x * b.width / 320, clientY: b.top + y * b.height / 400, pointerType: "touch", pointerId: 7, isPrimary: true })); };
  let coup = null, G0 = null, n = 0; const vise = {};
  function image() {
    if (!ov.isConnected || !cv.isConnected) return fin({ arrete: true, score: -1 });
    let G = null; try { G = h.etat(); } catch (e) { G = null; }
    if (G0 && G !== G0) return fin({ arrete: true, score: -1 });
    if (!G || !G.E) return requestAnimationFrame(image); if (G.enJeu) G0 = G;
    if (G.fin) { if (coup) ev("pointerup", coup.b[0], coup.b[1]); return fin({ score: G.E.score, fin: G.E.fin, gestes: G.gestes.length, vies: G.E.vies, coups: G.E.coups, fautes: G.E.fautes }); }
    if (G.enJeu) { const E = G.E, t = E.t;
      if (coup) { const u = Math.min(1, (performance.now() - coup.r0) / coup.dur); ev(u >= 1 ? "pointerup" : "pointermove", coup.a[0] + (coup.b[0] - coup.a[0]) * u, coup.a[1] + (coup.b[1] - coup.a[1]) * u); if (u >= 1) coup = null; }
      else if (t < o.stop * 1000) {
        const s = E.ti.filter(q => q.mort < 0 && !q.ferme && q.o0 + o.reac <= t && t < q.o1 - 150 && !vise[q.id]).sort((a, b) => a.o1 - b.o1)[0];
        if (s) { vise[s.id] = 1; n++; const D = M.DIRS[s.d], sg = o.faux && n % o.faux === 0 ? -1 : 1, ux = sg * D[0] / 100, uy = sg * D[1] / 100, x = M.nx(s, t + 60);
          coup = { a: [x - ux * 22, s.y - uy * 22], b: [x + ux * 22, s.y + uy * 22], r0: performance.now(), dur: 110 }; if (sg < 0) setTimeout(() => { vise[s.id] = 0; }, 300);
          ev("pointerdown", coup.a[0], coup.a[1]); } } }
    requestAnimationFrame(image);
  }
  requestAnimationFrame(image);
}), o);
/** ⏩ pour les captures : la partie avancée d'un coup (coupes parfaites) jusqu'à un moment fort ; puis, au choix, un coup juste ou à l'envers montré */
const avancerVers = (p, o) => p.evaluate(o => { const ov = document.querySelector(".sem-ov"), G = ov.jeu.etat(), E = G.E, M = G.M || ov.jeu.moteur();
  const coupe = (s, t, sg) => { const D = M.DIRS[s.d], x = M.nx(s, t - 50), ux = sg * D[0] / 100, uy = sg * D[1] / 100; return [t, 100, Math.round(x - ux * 30), Math.round(s.y - uy * 30), Math.round(x), s.y, Math.round(x + ux * 30), Math.round(s.y + uy * 30)]; };
  const voulu = () => { const t = E.t, ouv = E.ti.filter(s => s.mort < 0 && !s.ferme && s.o0 + 120 <= t && t < s.o1 - (s.o1 - s.o0) * .4);
    if (t < o.T || !ouv.length) return false;
    if (o.allie && !E.al.some(a => a.a0 + 300 <= t && t <= a.a1 - 300)) return false;
    if (o.zig && !ouv.some(s => s.z)) return false;
    if (o.impair && !ouv.some(s => s.d % 2)) return false;
    if (o.plusieurs && E.ti.filter(s => s.mort < 0 && !s.ferme && s.t0 <= t).length < o.plusieurs) return false;
    return true; };
  let n = 0;
  while (!voulu() && n++ < 40000) { const t = E.t, s = E.ti.filter(q => q.mort < 0 && !q.ferme && q.o0 + 100 <= t && t < q.o1).sort((a, b) => a.o1 - b.o1)[0];
    if (s && (t < o.T || t >= s.o1 - 200)) { E.ev = []; M.geste(E, coupe(s, t, 1)); } else M.avancer(E, t + 20); }
  E.ev = []; G.V.ecl = []; G.V.msg = null; G.V.marques = []; G.V.lame = null; G.t = E.t / 1000;
  if (o.geste) { const t = E.t + 1, s = E.ti.filter(q => q.mort < 0 && !q.ferme && q.o0 <= t && t < q.o1 && (!o.zig || q.z)).sort((a, b) => a.o1 - b.o1)[0]; const g = coupe(s, t, o.geste === "envers" ? -1 : 1);
    M.geste(E, g); G.V.lame = { pts: [[g[2], g[3]], [g[4], g[5]], [g[6], g[7]]], col: "#FFFFFF", h: G.horloge }; G.t = E.t / 1000; }
  return { t: E.t, ti: E.ti.length, al: E.al.length, vies: E.vies, n };
}, o);

(async () => {
  /* ================= 0 · copie exacte, calendrier, textes, couleurs ================= */
  const app = { n: lit("js/pj/nuque.js"), base: lit("js/23-pj.js"), sem: lit("js/17-semaine.js") }, srv = { n: litS("versus/PJ_Nuque.js"), sem: litS("versus/Semaine.js") };
  ok(bloc(app.n, "MOTEUR-NUQUE") && bloc(app.n, "MOTEUR-NUQUE") === bloc(srv.n, "MOTEUR-NUQUE"), "🗡️ le moteur de la nuque est une copie EXACTE dans le serveur (versus/PJ_Nuque.js)");
  ok(bloc(app.base, "PJ-COMMUN") === bloc(srv.sem, "PJ-COMMUN"), "la base commune reste une copie exacte (Semaine.js)");
  ok(!/Math\.(sin|cos|tan|atan2?|exp|pow|hypot|log|sqrt|cbrt|random)\b|\*\*|Date\.now|performance\.|\d\.\d/.test(sansCommentaires(bloc(app.n, "MOTEUR-NUQUE"))), "moteur : que des entiers (aucun nombre à virgule), ni sin, cos, exp, pow, racine, hasard du système ni heure");
  const jeuxA = (app.sem.match(/const SEM_JEUX = ([^;]+);/) || [])[1].replace(/["'\s]/g, ""), jeuxS = (srv.sem.match(/const VS_SEM_JEUX = ([^;]+);/) || [])[1].replace(/["'\s]/g, "");
  ok(jeuxA === jeuxS && /202711:nuque[,}]/.test(jeuxA), "calendrier identique appli / serveur : novembre 2027 = 🗡️ la nuque du Titan", { jeuxA, jeuxS });
  ok(/nuque: \{ nom: "La nuque du Titan", ico: "🗡️", unite: "nuques", champs: 8/.test(app.base) && /pjEnregistrer\("nuque"/.test(app.n) && /VS_PJ\.nuque = \{ nom: 'La nuque du Titan', ico: '🗡️', champs: 8/.test(srv.n), "catalogue (PJ_CAT) et serveur (VS_PJ) : 🗡️ La nuque du Titan, 8 champs (instant, durée, 3 points)");
  ok(!/js\/pj\//.test(lit("index.html")), "le jeu n'est pas dans index.html : chargé à la demande seulement");
  ok(!/#(?:f00|ff0000|0f0|00ff00)\b/i.test(app.n) && !/vibrer|pjVibrer/.test(app.n), "couleurs : jamais le rouge pur contre le vert pur ; aucune vibration (réussi / raté : ✓ ✗ et le texte)");
  ok(fs.existsSync(path.join(__dirname, "..", "img", "pj", "nuque.webp")), "l'image d'aperçu floutée existe (img/pj/nuque.webp, faite par outils-tests/apercus-pj.js)");
  { const regle = (app.n.match(/regles: \[([\s\S]*?)\],/) || [])[1] || "", des = app.n.split("pjEnregistrer(")[0];
    ok(/coup sec/.test(regle) && /coup sec/.test(des) && /sens de la flèche/.test(regle) && /sens de la flèche/.test(des) && /Cape verte/.test(regle) && /Cape verte/.test(des) && /−1 ❤️/.test(regle) && /−1 ❤️/.test(des),
      "les mêmes mots dans les règles et dans le jeu (« coup sec », « sens de la flèche », « Cape verte », « −1 ❤️ »)"); }
  { // la zone dessinée = la zone qui compte : un coup qui passe à r − 1 points du centre tranche, à r + 2 points il ne tranche pas
    const M = FAB(), E = M.nouvelle(G1); E.ev = null; M.avancer(E, 3000); const s = E.ti[0], t = s.o0 + 300, dd = M.DIRS[s.d];
    const at = d => { const F = M.nouvelle(G1); F.ev = null; const px = -dd[1] / 100, py = dd[0] / 100, cx = s.x + px * d, cy = s.y + py * d, ux = dd[0] / 100, uy = dd[1] / 100;
      M.geste(F, [t, 100, Math.round(cx - ux * 30), Math.round(cy - uy * 30), Math.round(cx), Math.round(cy), Math.round(cx + ux * 30), Math.round(cy + uy * 30)]); return F.score; };
    ok(at(s.r - 1) === 1 && at(s.r + 2) === 0 && /c\.arc\(x, y, r, 0, 7\); c\.stroke\(\)/.test(app.n) && /nuqNuque\(c, M\.nx\(s, t\), s\.y, s\.r, s\.d/.test(app.n) && app.n.indexOf("nuqNuque(c, M.nx(s, t)") > app.n.lastIndexOf("nuqTitan(c, s, x, y, vu, colere)"), "la cible = ce qu'on touche : la zone claire est dessinée au rayon exact de la nuque (" + s.r + " points), par-dessus tous les Titans ; à " + (s.r - 1) + " points du centre on tranche, à " + (s.r + 2) + " non"); }

  { // 🎲 une partie différente à chaque fois (Théo, 05/12/2026) : les vagues sont tirées de la graine du mois ET de l'instant du dernier coup noté
    ok(!/nuque: \{[^}]*fixe: true/.test(app.base) && /E\.dernier = t/.test(bloc(app.n, "MOTEUR-NUQUE")) && /pjAlea_\(E\.graine \+ '·vague·'/.test(bloc(app.n, "MOTEUR-NUQUE")), "catalogue : la nuque n'est plus « la même partie pour tous » (plus de fixe: true) ; chaque vague est tirée de la graine ET de l'instant du dernier coup");
    const M = FAB(), vus = gs => { const E = M.nouvelle(G1); E.ev = []; E.vies = 1e9; for (const g of gs) if (g[0] < 40000) M.geste(E, g); M.avancer(E, 40000); return JSON.stringify(E.ev.filter(e => e.k === "titan").map(e => [e.s.c, e.s.y, e.s.o0, e.s.d, e.s.z])); };
    const pa = R.botNuque(FAB, G1, Object.assign({ seed: 21 }, R.NIVEAUX.moyen)), pb = R.botNuque(FAB, G1, Object.assign({ seed: 22 }, R.NIVEAUX.moyen));
    ok(vus(pa.g) !== vus(pb.g) && vus(pa.g) === vus(pa.g), "deux parties jouées différemment donnent des Titans et des nuques différents (colonnes, hauteurs, sens, instants) ; les mêmes coups redonnent exactement la même partie");
    const w = R.monde(); w.quand("2027-11-17 10:00"); const d = w.post("k", { action: "semaine", op: "debut", jeu: "nuque" }); w.avance(Math.ceil(pa.fin / 1000) + 2);
    const r = w.post("k", { action: "semaine", op: "partie", jeu: "nuque", jeton: d.jeton, score: pa.score, duree: Math.round(pa.fin / 10) / 100, trace: w.pjCoder_(pa.g, 8) }), rj = w.pjRejouer_(w.VS_PJ.nuque.moteur, G1, w.pjLire_(w.pjCoder_(pa.g, 8), 8, 9000), 900000);
    ok(r.ok && rj.score === pa.score && rj.fin === pa.fin, "la partie (" + pa.score + " nuques, " + (pa.fin / 1000).toFixed(1) + " s) rejouée par le serveur finit pareil (même score, même milliseconde) et est acceptée", { r, rj: [rj.score, rj.fin], p: [pa.score, pa.fin] }); }

  const b = await chromium.launch();

  /* ================= 1 · le 3 novembre : annoncé (nom, icône, image floutée, « ouvre le 16 »), rien de chargé ================= */
  sb.quand("2027-11-03 10:00");
  for (const sombre of [false, true]) { const { ctx, p, err, req } = await ouvrir(b, { X, session: { role: "perso", nom: "Clément" }, sombre });
    await podium(p);
    const c0 = await carte(p), pj0 = await p.evaluate(() => [...document.scripts].filter(s => /js\/pj\//.test(s.src)).length), l = c0 && c0[c0.length - 1];
    ok(l && /nuque du Titan/i.test(l.t) && /ouvre le lundi 8 novembre/.test(l.t) && !l.jouer && !pj0, "le 3 novembre (" + (sombre ? "sombre" : "clair") + ") : 🗡️ le petit jeu de novembre annoncé avec son nom et « 🔒 ouvre le lundi 8 novembre », pas jouable, rien de chargé", c0);
    ok(!req.some(x => /nuque/.test(JSON.stringify(x))), "le 3 novembre : rien n'est demandé au serveur sur ce jeu");
    ok(!(await debordement(p)).length, "carte du 3 novembre à 390 px : rien ne déborde", await debordement(p));
    await photoCarte(p, DOSSIER + "/0-carte-3-novembre-" + (sombre ? "sombre" : "clair") + ".png");
    ok(!err.length, "3 novembre : 0 erreur JS", err); await ctx.close(); }

  sb.quand("2027-11-16 09:00");
  { const pk = R.botNuque(FAB, G1, Object.assign({ seed: 4 }, R.NIVEAUX.bon)), d = sb.post("k", { action: "semaine", op: "debut", jeu: "nuque" }); sb.avance(Math.ceil(pk.fin / 1000) + 2);
    const r = sb.post("k", { action: "semaine", op: "partie", jeu: "nuque", jeton: d.jeton, score: pk.score, duree: Math.round(pk.fin / 10) / 100, trace: sb.pjCoder_(pk.g, 8) });
    ok(r.ok, "(préparation) Kévin : une partie honnête (" + pk.score + " nuques) au serveur", r); }
  sb.quand("2027-11-17 10:00");

  /* ================= 2 · le 9 novembre : la carte, l'intro, 390 px clair et sombre ; la partie jouée en entier par le pilote ================= */
  let trace = null;
  for (const sombre of [false, true]) {
    const reponses = [], { ctx, p, err, req } = await ouvrir(b, { X, session: { role: "perso", nom: "Clément" }, reponses, sombre });
    await podium(p);
    const c = await carte(p);
    ok(c && c.length === 1 && /nuque du Titan/i.test(c[0].t) && /du lun\. 8 nov\. au mar\. 30 nov\./.test(c[0].t) && c[0].jouer, "le 9 novembre (" + (sombre ? "sombre" : "clair") + ") : une seule ligne, 🗡️ la nuque du Titan jouable (du 16 au 30)", c);
    await photoCarte(p, DOSSIER + "/1-carte-9-novembre-" + (sombre ? "sombre" : "clair") + ".png");
    await p.click("[data-sem-jouer='" + CLE + "']"); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
    const charges = await p.evaluate(() => [...document.scripts].filter(s => /js\/pj\//.test(s.src)).map(s => s.src.replace(/^.*\/js/, "js")));
    ok(charges.length === 1 && /^js\/pj\/nuque\.js\?v=/.test(charges[0]), "le jeu est chargé à la demande (js/pj/nuque.js), et lui seul", charges);
    await p.waitForFunction(() => { const z = document.querySelector(".sem-ov .avj-fant"); return z && !z.hidden && /Aucun/.test(z.innerText); }, null, { timeout: 5000 }).catch(() => { });
    const intro = await p.evaluate(() => { const v = document.querySelector(".sem-ov .avj-voile"); return { h: document.querySelector(".sem-ov .sem-k").innerText, regles: [...v.querySelectorAll(".pj-regles li")].map(x => x.innerText), pictos: v.querySelectorAll("[role=listitem] svg").length, f: v.querySelector(".avj-fant").innerText.replace(/\s+/g, " "), parcours: (document.querySelector(".sem-ov .avj-parcours") || {}).innerText || "" }; });
    ok(/Petit jeu de novembre/i.test(intro.h) && intro.regles.length === 4 && intro.regles.every(r => r.length <= 150 && !/\bvous\b/i.test(r)) && intro.regles.some(r => /−1 ❤️/.test(r)) && intro.pictos === 2,
      "intro (" + (sombre ? "sombre" : "clair") + ") : « Petit jeu de novembre », 4 règles courtes (≤ 150 caractères), en « tu », « −1 ❤️ » écrit, 2 petites images (à couper / à ne pas couper)", intro);
    ok(/Une partie différente à chaque fois, aussi dure pour tous/.test(intro.parcours), "intro (" + (sombre ? "sombre" : "clair") + ") : « 🧭 Une partie différente à chaque fois, aussi dure pour tous »", intro.parcours);
    if (!sombre) ok(/Kévin/.test(intro.f) && /Aucun/.test(intro.f), "intro : le choix des fantômes (👑 Kévin · Aucun…)", intro.f);
    ok(!(await debordement(p)).length, "intro à 390 px : rien ne déborde", await debordement(p));
    ok(await jouerVisible(p), "intro : « ▶ Jouer » visible sans faire défiler");
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/2-intro-" + (sombre ? "sombre" : "clair") + ".png" });
    if (sombre) { ok(!err.length, "intro (sombre) : 0 erreur JS", err); await ctx.close(); continue; }
    await p.click(".sem-ov [data-semj='go']");
    await p.waitForFunction(() => { const G = document.querySelector(".sem-ov").jeu.etat(); return G && G.enJeu; }, null, { timeout: 8000 });
    ok(req.some(c => c.op === "debut" && c.jeu === "nuque"), "« Jouer » demande d'abord un jeton de départ au serveur");
    const pil = piloter(p, { stop: 40, reac: 280, faux: 9 });
    await p.waitForFunction(() => { const E = document.querySelector(".sem-ov").jeu.etat().E; return E.t > 1200 && E.t < 6000 && E.ti.some(s => s.o0 + 100 < E.t && s.mort < 0); }, null, { timeout: 15000 }).catch(() => { });
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/3-en-jeu-debut.png" });
    await p.waitForFunction(() => { const E = document.querySelector(".sem-ov").jeu.etat().E; return E.t > 26000 && E.ti.filter(s => s.mort < 0 && !s.ferme && s.t0 <= E.t).length >= 2; }, null, { timeout: 40000 }).catch(() => { });
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/3-en-jeu-plein.png" });
    const pp = await pil;
    ok(pp.fin > 35000 && pp.vies === 0 && pp.score >= 15 && pp.fautes.sens >= 1, "partie finie après " + (pp.fin / 1000).toFixed(1) + " s (le pilote glisse vraiment le doigt ; un coup à l'envers de temps en temps ; il arrête à 40 s ; > 35 s : les vagues tirées au hasard peuvent le faire tomber un peu avant) : " + pp.score + " nuques en " + pp.coups + " coups, fautes " + JSON.stringify(pp.fautes), pp);
    await p.waitForFunction(() => /record|enregistré|reste/i.test((document.querySelector(".sem-ov .sem-envoi") || {}).innerText || ""), null, { timeout: 15000 }).catch(() => { });
    const env = reponses.filter(x => x.c.op === "partie").pop(); trace = env && env.c;
    ok(env && env.rep.ok && env.c.score === pp.score, "envoyée au serveur, REJOUÉE (mêmes coups, chaque coupe vérifiée) et acceptée avec le même score (" + pp.score + ", " + (env ? env.c.trace.length : 0) + " caractères de gestes)", env && env.rep.message);
    const finTxt = await p.evaluate(() => document.querySelector(".sem-ov .avj-voile").innerText.replace(/\s+/g, " "));
    ok(/Plus de vies/.test(finTxt) && /nuques? tranchées? en \d+ coups?/.test(finTxt) && /meilleure série/.test(finTxt) && /Rejouer/.test(finTxt), "écran de fin : le score, « 🗡️ N nuques tranchées en M coups · ★ meilleure série », 🔁 Rejouer", finTxt);
    ok(!(await debordement(p)).length, "écran de fin à 390 px : rien ne déborde");
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/4-fin-clair.png" });
    const post = (score, tr) => { const d = sb.post("c", { action: "semaine", op: "debut", jeu: "nuque" }); sb.avance(Math.ceil(env.c.duree) + 2); return sb.post("c", { action: "semaine", op: "partie", jeu: "nuque", jeton: d.jeton, score, duree: env.c.duree, trace: tr }); };
    let tr = post(env.c.score + 3, env.c.trace); ok(!tr.ok && /rejouée|impossible/.test(tr.message), "la même partie avec 3 nuques de plus : refusée par le serveur", tr);
    const g0 = sb.pjLire_(env.c.trace, 8, 9000), k = g0.findIndex((x, i) => i > 2 && sb.pjRejouer_(sb.VS_PJ.nuque.moteur, G1, g0.map((y, j) => j === i ? [y[0], y[1], y[6], y[7], y[4], y[5], y[2], y[3]] : y), 900000).score !== env.c.score);
    tr = post(env.c.score, sb.pjCoder_(g0.map((y, j) => j === k ? [y[0], y[1], y[6], y[7], y[4], y[5], y[2], y[3]] : y), 8)); ok(k > 0 && !tr.ok, "la même partie avec un coup retourné (même score annoncé) : refusée", tr);
    ok(!err.length, "partie : 0 erreur JS", err); await ctx.close();
  }

  /* ================= 3 · animations réduites : l'accueil ne bouge pas, le jeu se joue pareil ================= */
  for (const sombre of [false, true]) { sb.quand("2027-11-20 18:00");
    const { ctx, p, err } = await ouvrir(b, { X, session: { role: "admin" }, adminOn: true, admin: true, cle: "t", reduit: true, sombre });
    await p.evaluate(c => ouvrirSemaine(c, { apercu: true }), CLE); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 }); await p.waitForTimeout(400);
    const img = () => p.evaluate(() => { const v = document.querySelector(".sem-ov .avj-voile"); v.hidden = true; const d = document.querySelector(".sem-ov canvas").toDataURL(); return d.length + ":" + d.slice(-400); });
    const a = await img(); await p.waitForTimeout(700); const b2 = await img();
    ok((await p.evaluate(() => reduit)) && a === b2, "animations réduites (" + (sombre ? "sombre" : "clair") + ") : l'écran d'accueil ne bouge pas");
    await p.evaluate(() => { document.querySelector(".sem-ov .avj-voile").hidden = false; }); await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(300);
    await avancerVers(p, { T: 32000, allie: true });
    const fixe = await p.evaluate(() => { const G = document.querySelector(".sem-ov").jeu.etat(); G.V.msg = null; G.V.marques = []; G.V.lame = null; const o = document.createElement("canvas"); o.width = 320; o.height = 400; const c = o.getContext("2d"), r = []; for (const hh of [.5, 1, 1.37, 2.9]) { const h0 = G.horloge; G.horloge = hh; c.clearRect(0, 0, 320, 400); nuqDessin(G, c, 0); G.horloge = h0; r.push(c.getImageData(0, 0, 320, 400).data); }   // la 1re image chauffe la toile
      let n = 0, z = [999, 999, 0, 0]; for (const q of [2, 3]) for (let i = 0; i < r[1].length; i += 4) if (r[1][i] !== r[q][i] || r[1][i + 1] !== r[q][i + 1] || r[1][i + 2] !== r[q][i + 2]) { n++; const x = (i / 4) % 320, y = Math.floor(i / 1280); z = [Math.min(z[0], x), Math.min(z[1], y), Math.max(z[2], x), Math.max(z[3], y)]; }
      return n ? { n, z } : true; });
    ok(fixe === true, "animations réduites (" + (sombre ? "sombre" : "clair") + ") : en jeu, les capes des alliés ne flottent pas (même image à des instants différents) ; pas de vapeur", fixe);
    const sinus = app.n.split("\n").filter(l => /Math\.(sin|cos)\(/.test(l)); ok(sinus.length && sinus.every(l => /reduit \? 0 : Math\.sin/.test(l)), "chaque oscillation du décor est coupée si « animations réduites »", sinus);
    await p.locator(".sem-ov canvas").screenshot({ path: DOSSIER + "/5-reduit-allie-" + (sombre ? "sombre" : "clair") + ".png" });
    ok(!err.length, "animations réduites : 0 erreur JS", err); await ctx.close(); }

  /* ================= 4 · Firefox : même moteur, même score que le serveur ================= */
  { let fb = null; try { fb = await firefox.launch(); } catch (e) { fb = null; }
    if (!fb) console.log("INFO Firefox n'est pas installé sur cette machine : vérification Firefox sautée (à refaire là où il l'est)");
    else { const ctx = await fb.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(), err = []; p.on("pageerror", e => err.push(e.message));
      await p.setContent("<!doctype html><meta charset=utf-8><body></body>");
      await p.addScriptTag({ content: bloc(app.base, "PJ-COMMUN") + "\n" + bloc(app.n, "MOTEUR-NUQUE") + "\nwindow.R=pjRejouer_;window.L=pjLire_;window.GR=pjGraine_;window.MN=pjMoteurNuque_;" });
      const pk = R.botNuque(FAB, G1, Object.assign({ seed: 11 }, R.NIVEAUX.bon)), code = sb.pjCoder_(pk.g, 8);
      const ff = await p.evaluate(([tp]) => { const a = R(MN, GR("nuque", "202711-1", "", false), L(tp, 8, 9000), 900000); return [a.score, a.fin]; }, [code]);
      const s = sb.pjRejouer_(sb.VS_PJ.nuque.moteur, G1, sb.pjLire_(code, 8, 9000), 900000), s2 = trace ? sb.pjRejouer_(sb.VS_PJ.nuque.moteur, G1, sb.pjLire_(trace.trace, 8, 9000), 900000) : null;
      const ff2 = trace ? await p.evaluate(([tp]) => { const a = R(MN, GR("nuque", "202711-1", "", false), L(tp, 8, 9000), 900000); return [a.score, a.fin]; }, [trace.trace]) : null;
      ok(ff[0] === s.score && ff[1] === s.fin && (!trace || (ff2[0] === s2.score && ff2[1] === s2.fin)), "Firefox et le serveur rejouent les parties (robot bon, pilote) : même score, même milliseconde", { ff, srv: [s.score, s.fin], ff2, srv2: s2 && [s2.score, s2.fin] });
      ok(!err.length, "Firefox : 0 erreur JS", err); await ctx.close(); await fb.close(); } }

  /* ================= 5 · fluidité : la course du mois roule, processeur ralenti ×4, partie au plus chargé ================= */
  { sb.quand("2027-11-17 10:00");
    const { ctx, p, err } = await ouvrir(b, { X, session: { role: "admin" }, adminOn: true, admin: true, cle: "t", dsf: 1, tactile: false });
    await p.evaluate(() => { try { ETAT.podium = "gp"; garder(); } catch (e) { } montrerVue("trophees"); rendreTrophees(); }); await p.waitForTimeout(1500);
    await p.evaluate(() => lancerDemo()); await p.waitForSelector(".gc-att [data-gc-go]", { timeout: 15000 }).catch(() => { });
    await p.evaluate(() => { const m = document.querySelector(".gc-att [data-gc-mode='2d']"); if (m) m.click(); }); await p.waitForTimeout(300);
    await p.evaluate(() => { const g = document.querySelector(".gc-att [data-gc-go='ici']"); if (g) g.click(); }); await p.waitForFunction(() => GP_INST && GP_INST.api.enCours(), null, { timeout: 20000 }).catch(() => { });
    ok(await p.evaluate(() => !!(GP_INST && GP_INST.api.enCours() && !enPauseGP())), "(préparation) la course du mois roule sur le Podium");
    const cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await p.evaluate(c => ouvrirSemaine(c, { apercu: true }), CLE); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 15000 });
    const pause = await p.evaluate(() => ({ gp: enPauseGP(), cache: document.body.classList.contains("sem-ouvert") }));
    await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(300);
    const etat = await avancerVers(p, { T: 75000, plusieurs: 3, allie: true });
    await p.evaluate(() => { window.__IMG = []; let d = 0; const f = t => { if (d) __IMG.push(t - d); d = t; if (window.__IMG.length < 100000 && document.querySelector(".sem-ov")) requestAnimationFrame(f); }; requestAnimationFrame(f); });
    const pil = piloter(p, { stop: 999, reac: 260 });
    await p.waitForTimeout(9000);
    const m = await p.evaluate(() => { const v = __IMG.slice().sort((a, b) => a - b); return { images: v.length, mediane: Math.round(v[v.length >> 1] * 10) / 10, p90: Math.round(v[Math.floor(v.length * .9)]), pire: Math.round(v[v.length - 1]), lentes: v.filter(x => x > 50).length }; });
    ok(pause.gp && pause.cache && m.mediane <= 34 && m.p90 <= 50 && m.lentes <= m.images / 100, "processeur ×4, course du mois lancée, partie avancée au plus chargé (" + (etat.t / 1000).toFixed(0) + " s, " + etat.ti + " Titans, " + etat.al + " alliés) : la course se met en pause, la page derrière est cachée ; " + m.mediane + " ms par image en médiane, 90 % sous " + m.p90 + " ms, " + m.lentes + " image(s) sur " + m.images + " au-dessus de 50 ms (pire " + m.pire + " ms)", { pause, m });
    await p.evaluate(() => fermerSemaine()); await Promise.race([pil.catch(() => { }), p.waitForTimeout(3000)]); await p.waitForTimeout(400);
    const apres = await p.evaluate(() => ({ cache: document.body.classList.contains("sem-ouvert"), gp: enPauseGP() }));
    ok(!apres.cache && !apres.gp, "jeu fermé : la page revient et la course reprend", apres);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    ok(!err.length, "fluidité : 0 erreur JS", err); await ctx.close(); }

  /* ================= 6 · l'aperçu admin (décembre 2026) : novembre jouable, rien n'est envoyé ; les moments forts en captures ================= */
  for (const sombre of [false, true]) { sb.quand("2026-12-10 12:00");
    const { ctx, p, err, req } = await ouvrir(b, { X, session: { role: "admin" }, adminOn: true, admin: true, cle: "t", sombre });
    await p.evaluate(() => { ouvrirReglages("regl-adm"); const d = document.getElementById("adm-apercus"); if (d) d.open = true;
      const t = document.querySelector("#adm-apercus [data-basem]"), g = t && t.closest("details.adm-groupe"); if (g) g.open = true; }); await p.waitForTimeout(300);   // v22.71 : la tuile est rangée dans le groupe « 🎮 Jeux 2027 » (replié en décembre 2026)
    await p.click("#adm-apercus [data-basem]"); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
    const mois = await p.evaluate(() => [...document.querySelectorAll(".sem-ov .sem-mois [data-sem-tab]")].map(x => x.innerText + "=" + x.dataset.semTab));
    ok(mois.includes("nov.=202711-1"), "l'aperçu montre les mois prêts, novembre compris", mois);
    await p.evaluate(() => document.querySelector('[data-sem-tab="202711-1"]').click()); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
    const a = await p.evaluate(() => { const ov = document.querySelector(".sem-ov"); return { h: ov.querySelector(".sem-k").textContent, jeu: ov.querySelector("h3").innerText, clas: ov.querySelector(".sem-clas").innerText }; });
    ok(/Petit jeu de novembre · aperçu/i.test(a.h) && /nuque du Titan/i.test(a.jeu) && /Pilote B/.test(a.clas) && /118/.test(a.clas), "aperçu de novembre (" + (sombre ? "sombre" : "clair") + ") : 🗡️ la nuque du Titan, classement INVENTÉ (Pilote B 118…)", a);
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/6-apercu-admin-" + (sombre ? "sombre" : "clair") + ".png" });
    if (!sombre) { await p.evaluate(c => ouvrirSemaine(c, { apercu: true }), CLE); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
      await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(150);
      const r = await piloter(p, { stop: 8, reac: 300 }); const fin = await p.evaluate(() => (document.querySelector(".sem-ov .sem-envoi") || {}).innerText || "");
      ok(r.fin > 0 && /Aperçu : rien n'est envoyé/.test(fin), "aperçu : jouable jusqu'au bout, « rien n'est envoyé ni gardé »", { r, fin }); }
    const S = sombre ? "-sombre" : "-clair";
    const moments = [[{ T: 1200 }, "7-premiere-nuque"], [{ T: 1200, geste: "juste" }, "7-tranchee"], [{ T: 11000, geste: "envers" }, "7-mauvais-sens"],
      [{ T: 15000, allie: true }, "7-allie"], [{ T: 31000, zig: true }, "7-anormal"], [{ T: 45000, plusieurs: 3 }, "7-plusieurs"], [{ T: 62000, impair: true, plusieurs: 2 }, "7-tous-les-sens"]];
    for (const [o, nom] of moments) {
      await p.evaluate(c => ouvrirSemaine(c, { apercu: true }), CLE); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
      await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(200);
      const e = await Promise.race([avancerVers(p, o), new Promise((x, k) => setTimeout(() => k(new Error("moment « " + nom + " » : bloqué")), 20000))]); await p.waitForTimeout(110);
      await p.locator(".sem-ov canvas").screenshot({ path: DOSSIER + "/" + nom + S + ".png" });
      if (nom === "7-mauvais-sens") { const v = await p.evaluate(() => { const G = document.querySelector(".sem-ov").jeu.etat(); return { msg: G.V.msg && G.V.msg.txt, vies: G.E.vies }; }); ok(/Mauvais sens/.test(v.msg || "") && v.vies === 2, "un coup à l'envers : « ✗ Mauvais sens : suis la flèche · −1 ❤️ » et une vie de moins (" + (sombre ? "sombre" : "clair") + ")", v); }
      if (nom === "7-tranchee") { const v = await p.evaluate(() => { const G = document.querySelector(".sem-ov").jeu.etat(); return { msg: G.V.msg && G.V.msg.txt, score: G.E.score }; }); ok(/Tranchée/.test(v.msg || "") && v.score >= 1, "un coup juste : « ✓ Tranchée ! », +1 (" + (sombre ? "sombre" : "clair") + ")", v); }
    }
    const loc = await p.evaluate(() => ({ r: localStorage.getItem("versus.semRecords"), f: localStorage.getItem("versus.semFantomes"), q: localStorage.getItem("versus.semFile") }));
    ok(!req.length && !loc.r && !loc.f && !loc.q, "aperçu admin (" + (sombre ? "sombre" : "clair") + ") : AUCUNE requête « semaine », rien gardé sur l'appareil", { req: req.length, loc });
    ok(!err.length, "aperçu admin (" + (sombre ? "sombre" : "clair") + ") : 0 erreur JS", err); await ctx.close(); }
  await b.close();

  /* ================= 8 · 🖐️ LE GESTE À L'ÉPREUVE (Théo, 05/12 : « pour ce type de jeu, il faut vraiment faire attention à pas que ça soit buggé ») =================
     Vrai toucher de Chrome mobile émulé (Input.dispatchTouchEvent : touchStart / touchMove / touchEnd / touchCancel, comme un doigt), sur une
     nuque ouverte de la partie (aperçu admin : rien n'est envoyé ; vies sans fin pour enchaîner les cas : on compte les FAUTES du geste).
     Les cas « au chrono » (limite du trop lent, doigt posé avant de partir) passent par des événements du pointeur réglés à la milliseconde
     dans la page : l'envoi d'un vrai toucher par l'outil de test prend ~40 ms par point, trop imprécis pour un chrono. */
  {
    sb.quand("2026-12-10 12:00"); const b2 = await chromium.launch();
    const attente = ms => new Promise(r => setTimeout(r, ms));
    /** une partie neuve (aperçu), le jeu lancé ; les événements du pointeur et les défilements sont comptés */
    const partieNeuve = async p => {
      await p.evaluate(c => ouvrirSemaine(c, { apercu: true }), CLE); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
      await p.evaluate(() => { const ov = document.querySelector(".sem-ov"); window.__EV = []; for (const k of ["pointerdown", "pointermove", "pointerup", "pointercancel"]) ov.addEventListener(k, e => __EV.push([k, e.pointerType]), true);
        window.__SCROLL = 0; addEventListener("scroll", () => __SCROLL++, true); });
      await p.evaluate(() => document.querySelector(".sem-ov [data-semj='go']").click());
      await p.waitForFunction(() => { const G = document.querySelector(".sem-ov").jeu.etat(); return G && G.enJeu; }, null, { timeout: 8000 });
      await p.evaluate(() => { document.querySelector(".sem-ov").jeu.etat().E.vies = 1e6; });
    };
    /** la nuque ouverte qui a le plus de temps devant elle (au moins `reste` ms) : son centre et son sens (toile 320 × 400) et la toile à l'écran */
    const nuque = (p, reste) => p.waitForFunction(reste => { const ov = document.querySelector(".sem-ov"), G = ov.jeu.etat(), E = G.E, M = G.M, t = E.t;
      const s = E.ti.filter(q => q.mort < 0 && !q.ferme && q.o0 + 60 <= t && q.o1 - t >= reste && !q.z).sort((a, b) => b.o1 - a.o1)[0]; if (!s) return null;
      const r = ov.querySelector("canvas").getBoundingClientRect(), D = M.DIRS[s.d];
      return { id: s.id, x: M.nx(s, t), y: s.y, r: s.r, d: s.d, ux: D[0] / 100, uy: D[1] / 100, L: r.left, T: r.top, k: r.width / 320, H: r.height, W: r.width, t, f: E.fautes.sens + E.fautes.allie };
    }, reste || 900, { timeout: 30000, polling: 16 }).then(h => h.jsonValue());
    const ecran = (n, x, y) => ({ x: n.L + x * n.k, y: n.T + y * n.k });
    const trait = (a, b, n) => Array.from({ length: n }, (_, i) => [a.x + (b.x - a.x) * i / (n - 1), a.y + (b.y - a.y) * i / (n - 1)]);
    const juste = (n, k) => trait(ecran(n, n.x - n.ux * 30, n.y - n.uy * 30), ecran(n, n.x + n.ux * 30, n.y + n.uy * 30), k || 4);
    /** un VRAI doigt (Chrome mobile) : posé sur pts[0], glissé point par point, levé (ou annulé : o.fin = "cancel") ; o.autre = un 2e doigt en même temps */
    const doigt = async (cdp, pts, o) => { o = o || {}; const tp = (q, id) => ({ x: q[0], y: q[1], id: id || 1, radiusX: 6, radiusY: 6, force: 1 });
      const avec = (q, i) => o.autre ? [tp(q, 1), tp(o.autre[Math.min(i, o.autre.length - 1)], 2)] : [tp(q, 1)];
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: avec(pts[0], 0) });
      for (let i = 1; i < pts.length; i++) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: avec(pts[i], i) });
      if (o.tenir) await attente(o.tenir);
      if (o.fin === "cancel") await cdp.send("Input.dispatchTouchEvent", { type: "touchCancel", touchPoints: [] });
      else await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: o.autre ? [tp(o.autre[o.autre.length - 1], 2)] : [] });
      if (o.autre) await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); };
    /** un glissé AU CHRONO (événements du pointeur dans la page, heures exactes) : posé, `repos` ms immobile, puis n points en `ms` ms, levé */
    const chrono = (p, pts, ms, repos) => p.evaluate(([pts, ms, repos]) => new Promise(fin => { const cv = document.querySelector(".sem-ov canvas"), t0 = performance.now();
      const ev = (k, q) => cv.dispatchEvent(new PointerEvent(k, { bubbles: true, cancelable: true, clientX: q[0], clientY: q[1], pointerType: "touch", pointerId: 21, isPrimary: true }));
      ev("pointerdown", pts[0]); const n = pts.length - 1, depart = t0 + (repos || 0);
      const pas = i => { if (i > n) { ev("pointerup", pts[n]); return setTimeout(fin, 30); } const h = depart + ms * i / n; const go = () => { if (performance.now() < h) return setTimeout(go, 1); ev("pointermove", pts[i]); pas(i + 1); }; go(); };
      setTimeout(() => pas(1), Math.max(0, repos || 0)); }), [pts, ms, repos || 0]);
    const apres = (p, n) => p.evaluate(n => { const G = document.querySelector(".sem-ov").jeu.etat(), E = G.E, s = E.ti.find(q => q.id === n.id);
      return { coupee: !!(s && s.mort >= 0), fautes: E.fautes.sens + E.fautes.allie - n.f, msg: G.V.msg && G.V.msg.txt, dur: G.gestes.length ? G.gestes[G.gestes.length - 1][1] : null, enJeu: G.enJeu, ov: !!document.querySelector(".sem-ov"),
        annule: __EV.filter(x => x[0] === "pointercancel").length, types: [...new Set(__EV.map(x => x[1]))], scroll: __SCROLL, top: document.querySelector(".sem-ov").scrollTop, wy: scrollY }; }, n);
    /** un cas : une nuque, un geste, et ce qu'on attend (tranchée ou non, fautes, message) ; la page ne doit jamais défiler ni se fermer */
    const cas = async (p, nom, faire, att) => { const n = await nuque(p, att.reste || 900); await p.evaluate(() => { __EV = []; __SCROLL = 0; });
      const dg = await p.evaluate(() => document.querySelector(".sem-ov").jeu.etat().gestes.length); await faire(n); await attente(att.apres || 160); const r = await apres(p, n);
      const bon = r.coupee === !!att.coupee && r.fautes === (att.fautes || 0) && r.ov && r.enJeu && !r.scroll && !r.top && !r.wy && (att.annule || !r.annule) && (!att.msg || att.msg.test(r.msg || ""));
      ok(bon, nom + " → " + (r.coupee ? "tranchée" : "pas tranchée") + (r.fautes ? ", " + r.fautes + " faute(s)" : ", aucune faute") + (r.coupee && r.dur !== null ? " (coup noté : " + r.dur + " ms)" : "") + (r.msg && !r.coupee ? ", « " + r.msg + " »" : "") + " ; la page n'a ni défilé ni fermé", r); return r; };

    for (const [largeur, hauteur] of [[390, 844], [360, 640], [412, 915]]) {
      const { ctx, p, err } = await ouvrir(b2, { X, session: { role: "admin" }, adminOn: true, admin: true, cle: "t", mobile: true, largeur, hauteur });
      const cdp = await ctx.newCDPSession(p), L = largeur + " × " + hauteur;
      await partieNeuve(p);
      const geo = await p.evaluate(() => { const ov = document.querySelector(".sem-ov"), r = ov.querySelector("canvas").getBoundingClientRect(), cs = e => getComputedStyle(e);
        return { L: r.left, R: r.right, T: r.top, B: r.bottom, ih: innerHeight, iw: innerWidth, sw: document.documentElement.scrollWidth, ua: navigator.userAgent, touch: navigator.maxTouchPoints,
          ta: cs(ov).touchAction, ob: [cs(ov).overscrollBehaviorY, cs(document.documentElement).overscrollBehaviorY, cs(document.body).overscrollBehaviorY], cvta: cs(ov.querySelector("canvas")).touchAction }; });
      ok(geo.B <= geo.ih && geo.T >= 0 && geo.L >= 0 && geo.R <= geo.iw && geo.sw <= geo.iw, L + " : toute la toile est à l'écran pendant la partie (x " + Math.round(geo.L) + "→" + Math.round(geo.R) + ", y " + Math.round(geo.T) + "→" + Math.round(geo.B) + "), rien ne déborde", geo);
      ok(/Android/.test(geo.ua) && geo.touch > 0 && geo.ta === "none" && geo.cvta === "none" && geo.ob.every(v => v === "none"), L + " : Chrome mobile émulé (écran tactile) ; pendant la partie, ni défilement ni « tirer pour recharger » (touch-action et overscroll-behavior à none)", geo);
      await cas(p, L + " · un vrai glissé du doigt à travers la nuque, dans le sens", n => doigt(cdp, juste(n)), { coupee: true });
      if (largeur === 390) {
        const r0 = await p.evaluate(() => [...new Set(__EV.map(x => x[1]))]); ok(r0.length === 1 && r0[0] === "touch", "les événements reçus sont des « touch » (un doigt, pas une souris)", r0);
        await cas(p, "un glissé TRÈS rapide : 3 événements seulement (posé, UN mouvement, levé) qui enjambent la nuque : le trait entre deux points compte", n => doigt(cdp, trait(ecran(n, n.x - n.ux * 45, n.y - n.uy * 45), ecran(n, n.x + n.ux * 45, n.y + n.uy * 45), 2)), { coupee: true });
        await cas(p, "un glissé de 0,40 s (encore un coup sec, au chrono)", n => chrono(p, juste(n, 25), 400), { coupee: true, reste: 1200 });
        await cas(p, "un glissé de 0,56 s (juste trop lent, au chrono) : ignoré, aucune vie perdue, « 🐢 Trop lent »", n => chrono(p, juste(n, 30), 560), { coupee: false, msg: /Trop lent/, reste: 1300 });
        await cas(p, "doigt posé 0,4 s AVANT de partir, puis un coup sec de 0,1 s (au chrono) : seul le mouvement compte", n => chrono(p, juste(n, 8), 100, 400), { coupee: true, reste: 1300 });
        await cas(p, "pareil avec un vrai doigt : posé, 0,4 s immobile, puis le coup", async n => { const l = juste(n); await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: l[0][0], y: l[0][1], id: 1 }] }); await attente(400);
          for (const q of l.slice(1)) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: q[0], y: q[1], id: 1 }] }); await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); }, { coupee: true, reste: 1300 });
        await cas(p, "un coup sec puis le doigt reste posé 0,6 s avant de se lever : tranché dès l'arrêt du doigt", n => doigt(cdp, juste(n), { tenir: 600 }), { coupee: true, reste: 700, apres: 60 });
        await cas(p, "pointercancel en plein glissé (le navigateur annule, ici après la nuque) : le chemin déjà fait compte, rien d'inventé", n => doigt(cdp, juste(n), { fin: "cancel" }), { coupee: true, annule: true });
        await cas(p, "pointercancel AVANT d'atteindre la nuque : rien (ni coupe, ni faute)", n => doigt(cdp, trait(ecran(n, n.x - n.ux * 90, n.y - n.uy * 90), ecran(n, n.x - n.ux * 45, n.y - n.uy * 45), 3), { fin: "cancel" }), { coupee: false, annule: true });
        await cas(p, "puis le glissé suivant marche normalement (aucun doigt « coincé »)", n => doigt(cdp, juste(n)), { coupee: true });
        await cas(p, "le doigt SORT du cadre en plein glissé (et se lève dehors, 60 px plus loin) : tranché, dans le bon sens", n => { const a = ecran(n, n.x - n.ux * 30, n.y - n.uy * 30), k = Math.min(n.ux > 0 ? (320 - n.x) / n.ux : n.ux < 0 ? n.x / -n.ux : 1e9, n.uy > 0 ? (400 - n.y) / n.uy : n.uy < 0 ? n.y / -n.uy : 1e9) + 60 / n.k, b = ecran(n, n.x + n.ux * k, n.y + n.uy * k); return doigt(cdp, trait(a, b, 4)); }, { coupee: true });
        await cas(p, "un glissé qui COMMENCE hors de la toile (dans la marge, au bord de l'écran) : il compte, et le jeu ne se ferme pas", n => { const k = Math.min(n.ux > 0 ? n.x / n.ux : n.ux < 0 ? (320 - n.x) / -n.ux : 1e9, n.uy > 0 ? n.y / n.uy : n.uy < 0 ? (400 - n.y) / -n.uy : 1e9); const a0 = ecran(n, n.x - n.ux * k, n.y - n.uy * k), a = { x: Math.max(4, Math.min(largeur - 4, a0.x - n.ux * 24)), y: a0.y - n.uy * 24 }; return doigt(cdp, trait(a, ecran(n, n.x + n.ux * 30, n.y + n.uy * 30), 4)); }, { coupee: true });
        await cas(p, "un toucher sur le fond du cadre en pleine partie : le jeu ne se ferme pas (seuls ✕ et « Fermer » le ferment)", async n => { await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 6, y: n.T + n.H - 20, id: 1 }] }); await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); }, { coupee: false });
        await cas(p, "deux doigts à la fois : le 1er tranche dans le bon sens, le 2e passe à l'envers sur la même nuque → seul le 1er compte (aucune faute)", n => doigt(cdp, juste(n), { autre: juste(n).slice().reverse() }), { coupee: true });
        await cas(p, "un pouce resté posé (immobile depuis 0,75 s) n'empêche pas un autre doigt de trancher", async n => { const pouce = ecran(n, 8, 392); await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: pouce.x, y: pouce.y, id: 3 }] }); await attente(750);
          const l = juste(n), deux = q => [{ x: pouce.x, y: pouce.y, id: 3 }, { x: q[0], y: q[1], id: 4 }]; await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: deux(l[0]) });
          for (const q of l.slice(1)) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: deux(q) });
          await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [{ x: pouce.x, y: pouce.y, id: 3 }] }); await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); }, { coupee: true, reste: 1500 });
        await cas(p, "un coup dans le vide (loin de toute nuque) : rien de perdu", n => { const y0 = n.y > 200 ? 90 : 330; return doigt(cdp, trait(ecran(n, 40, y0), ecran(n, 280, y0), 4)); }, { coupee: false });
        await cas(p, "un coup à l'envers en plein dans la nuque : une faute (la règle ne change pas)", n => doigt(cdp, juste(n).slice().reverse()), { coupee: false, fautes: 1, msg: /Mauvais sens/ });
        // l'onglet change en plein glissé : le glissé est abandonné, le temps du jeu s'arrête, puis tout reprend
        { const n = await nuque(p, 1400), l = juste(n, 6);
          await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: l[0][0], y: l[0][1], id: 1 }] }); await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: l[1][0], y: l[1][1], id: 1 }] });
          const t0 = await p.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); document.dispatchEvent(new Event("visibilitychange")); const G = document.querySelector(".sem-ov").jeu.etat(); return { t: G.E.t, trait: !!G.V.trait }; });
          await attente(1200); const t1 = await p.evaluate(() => document.querySelector(".sem-ov").jeu.etat().E.t);
          for (const q of l.slice(2)) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: q[0], y: q[1], id: 1 }] });
          await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
          await p.evaluate(() => { delete document.hidden; document.dispatchEvent(new Event("visibilitychange")); }); await attente(150);
          const r = await apres(p, n);
          ok(!t0.trait && t1 - t0.t <= 20 && !r.coupee && !r.fautes && r.enJeu, "l'onglet change en plein glissé : le glissé est abandonné (rien de joué), le temps du jeu s'arrête (" + (t1 - t0.t) + " ms en 1,2 s), aucune faute", { t0, t1, r });
          await cas(p, "retour sur l'onglet : la partie reprend et le glissé suivant tranche", n => doigt(cdp, juste(n)), { coupee: true }); }
        await cas(p, "à la souris (ordinateur) : appuyer, glisser, relâcher à travers la nuque", async n => { const l = juste(n); await p.mouse.move(l[0][0], l[0][1]); await p.mouse.down(); for (const q of l.slice(1)) await p.mouse.move(q[0], q[1]); await p.mouse.up(); }, { coupee: true });
        // processeur ×4 : 10 nuques de suite, chacune visée d'un vrai glissé du doigt : aucune perdue
        await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
        { await partieNeuve(p); let bien = 0; const rate = []; for (let i = 0; i < 10; i++) { const n = await nuque(p, 700); await doigt(cdp, juste(n)); await attente(200); const r = await apres(p, n); if (r.coupee && !r.fautes) bien++; else rate.push(r); }
          ok(bien === 10, "processeur ralenti ×4 : 10 nuques visées d'un vrai glissé du doigt → " + bien + " tranchées, aucune coupe perdue, aucune faute", rate); }
        await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
        await p.evaluate(() => fermerSemaine()); await attente(200);
        const rendu = await p.evaluate(() => [document.documentElement.style.overscrollBehavior, document.body.style.overscrollBehavior, getComputedStyle(document.documentElement).overscrollBehaviorY]);
        ok(!rendu[0] && !rendu[1] && rendu[2] !== "none", "jeu fermé : la page retrouve son défilement normal", rendu);
      }
      ok(!err.length, L + " : 0 erreur JS", err); await ctx.close();
    }
    await b2.close();
  }

  /* ================= 7 · robots : durées et humain parfait (les mêmes robots que outils/tester-pj-novembre.js) ================= */
  { const st = o => { const d = []; for (let s = 1; s <= 20; s++) d.push(R.botNuque(FAB, G1, Object.assign({ seed: s }, o)).fin / 1000); d.sort((a, c) => a - c); return Math.round(d[10]); };
    const d = { debutant: st(R.NIVEAUX.debutant), moyen: st(R.NIVEAUX.moyen), bon: st(R.NIVEAUX.bon) };
    ok(d.debutant >= 35 && d.debutant <= 50 && d.moyen >= 55 && d.moyen <= 75 && d.bon >= 90 && d.bon <= 150, "durées médianes sur 20 parties : débutant " + d.debutant + " s (35-50), moyen " + d.moyen + " s (55-75), bon " + d.bon + " s (90-150)", d);
    const pf = R.parfait(FAB, G1);
    ok(pf.premiere > 45000 && pf.fini && !pf.fautes.sens && !pf.fautes.allie, "l'humain parfait (0,25 s pour voir, un coup par 0,18 s) : 1re vie perdue à " + (pf.premiere / 1000).toFixed(0) + " s (" + pf.cause + "), jamais de coup impossible, fin à " + (pf.fin / 1000).toFixed(0) + " s avec " + pf.score + " nuques", pf.fautes); }

  console.log("\nCaptures : " + DOSSIER);
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI");
  process.exit(ko.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
