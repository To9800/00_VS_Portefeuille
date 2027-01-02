/* Test (05/12/2026) · 🎲 LE PETIT JEU D'AVRIL 2027 (univers « La Terre du Milieu »), sur la base commune (js/23-pj.js, js/pj/<id>.js).
   🌉 Le pont de Khazad-dûm (le petit jeu d'avril, du 16 à la fin du mois : retenir les dalles, puis traverser ; Théo, 05/12/2026 : un seul petit jeu
   par mois) · 🏹 Les flèches de l'elfe (deux touchers, un tir) : EN RÉSERVE (hors calendrier), son code reste testé en entier en le plaçant pour le
   test en août 2027. Fausses données uniquement : le serveur Google est intercepté et répond avec le VRAI code du serveur (app_scripts/versus).
   Serveur local ouvert : python3 -m http.server 8771 &  puis  node outils-tests/tpj-avril.js   (PORT=…, SERVEUR=…, CAPTURES=…)
   Vérifie (oui/non) : copies exactes au serveur, entiers seulement ; rien avant le 8/4 ; chaque jeu joué en entier par un pilote, rejoué et
   accepté ; triches refusées ; animations réduites ; fluidité (processeur ×4) ; aperçu admin ; durées des robots ; 0 erreur JS.
   Captures (×2) : /tmp/versus-captures/pj-avril/ */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium, firefox } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const SRV = process.env.SERVEUR || path.join(__dirname, "..", "..", "app_scripts");
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "pj-avril");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const lit = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8"), litS = f => fs.readFileSync(path.join(SRV, f), "utf8");
const ko = [], ok = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); if (!c) ko.push(m); };
const bloc = (s, n) => { const a = s.indexOf("/* <<" + n), b = s.indexOf("/* " + n + ">> */"); return a < 0 || b < 0 ? null : s.slice(a, b); };
const sansCommentaires = s => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'])\/\/.*$/gm, "$1");

/* ---------- le vrai serveur, dans node (faux Apps Script et robots, extraits de outils/tester-semaine.js) ---------- */
const TS = litS("outils/tester-semaine.js");
function serveur() {
  const src = TS.slice(TS.indexOf("const CLES"), TS.indexOf("\nlet ko")), robots = TS.slice(TS.indexOf("function hasard("), TS.indexOf("const BOT ="));
  return new Function("vm", "fs", "path", "D", "require", src + "\nconst sb = monde();\n" + robots + "\nreturn { sb, botPont, botFleches, hasard };")(vm, fs, path, path.join(SRV, "versus"), require);
}
/** le hasard des robots, pour le pilote DANS la page */
const DESSINATEUR = TS.slice(TS.indexOf("function hasard("), TS.indexOf("/** 🥁 un joueur"));

/* ---------- l'appli à 390 px, le serveur intercepté ---------- */
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 125, genere: "2027-01-09T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202611, 1000, 0.01), ligne(202612, 1010, 0.004 + i / 1000)] })),   // comme janvier : des mois déjà passés pour l'horloge (réelle) du téléphone, sinon la course du mois ne part pas
  marche: { indices: ["S&P 500"], mois: [[202611, 0.01], [202612, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
/** un jeu de la réserve placé dans un mois pour le test (le faux serveur ; l'appli : ouvrir(…, { reserve })) */
const reserveS = (X, mois, jeu) => vm.runInContext("VS_SEM_JEUX[" + mois + "] = " + JSON.stringify(jeu) + ";", X.sb);
async function ouvrir(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: o.dsf || 2, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light", reducedMotion: o.reduit ? "reduce" : "no-preference", hasTouch: o.tactile !== false }), p = await ctx.newPage(), err = [], req = [];
  p.on("pageerror", e => err.push(e.message + " @ " + String(e.stack || "").split("\n").slice(1, 3).join(" ").trim())); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  const X = o.X; let reel = Date.now();
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "semaine") { req.push(c);
      X.sb.avance((Date.now() - reel) / 1000); reel = Date.now();   // l'horloge du faux serveur suit le temps réel (la durée réelle d'une partie est vérifiée)
      const rep = X.sb.doPost({ postData: { contents: JSON.stringify(c) } }); if (o.reponses) o.reponses.push({ c, rep });
      return r.fulfill({ contentType: "application/json", body: JSON.stringify(rep) }); }
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : c.action === "mj" ? { ok: true, ouvert: false } : c.action === "avent" ? { ok: true, ouvert: false, repart: 1 } : donnees(o.session)) }); });
  await p.addInitScript(([adminOn, cle]) => { for (const k of ["cle:" + cle, "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    for (let m = 202701; m <= 202712; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); } localStorage.setItem("versus.gpVu.2027", "202712"); localStorage.setItem("versus.baVu.2027", "999999"); localStorage.setItem("versus.baVu.2026", "999999");
    if (adminOn) sessionStorage.setItem("versus.adminOn", "1"); }, [!!o.adminOn, o.cle || "c"]);
  await require("./avant-ouverture.js")(p); await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 });
  await p.waitForTimeout(1200);
  await p.evaluate(() => document.querySelectorAll(".tuto, .revel, .regles, .bulle-portrait, .ba, .nvs").forEach(x => x.remove()));
  if (o.reserve) { reserveS(X, ...o.reserve); await p.evaluate(([m, j]) => { SEM_JEUX[m] = j; }, o.reserve); }   // un jeu de la réserve placé pour le test
  await p.addScriptTag({ content: DESSINATEUR + "\nwindow.hasardPilote = hasard; window.gaussPilote = gauss;" });
  if (!o.admin) { await p.evaluate(async ms => { SEM_DECAL = ms - Date.now(); await chargerSemaine(0); }, X.sb.vsSemMs_()); await p.waitForTimeout(300); }
  return { ctx, p, err, req };
}
const jouerVisible = p => p.evaluate(() => { const v = document.querySelector(".sem-ov .avj-voile"), b = v && v.querySelector("[data-semj='go']"); if (!b) return false; const rv = v.getBoundingClientRect(), rb = b.getBoundingClientRect(); return rb.top >= rv.top && rb.bottom <= rv.bottom && v.scrollTop === 0 && rb.bottom <= innerHeight; });
const podium = async p => { await p.evaluate(() => { document.querySelectorAll(".revel, .regles, .tuto, .bulle-portrait, .ba, .nvs").forEach(x => x.remove()); try { ETAT.podium = "gp"; GP_ETAPE = null; garder(); } catch (e) { } montrerVue("trophees"); rendreTrophees(); }); await p.waitForTimeout(900); };
const debordement = p => p.evaluate(() => { const l = []; if (document.documentElement.scrollWidth > innerWidth + 1) l.push("page " + document.documentElement.scrollWidth);
  document.querySelectorAll(".sem-bloc *, .sem-ov *").forEach(e => { const r = e.getBoundingClientRect(); if (r.width && (r.right > innerWidth + 1 || r.left < -1)) l.push(e.className || e.tagName); }); return l.slice(0, 6); });
const carte = p => p.evaluate(() => { const el = document.querySelector(".sem-bloc"); return el ? [...el.querySelectorAll(".sem-l li")].map(li => ({ t: li.innerText.replace(/\s+/g, " "), jouer: !!li.querySelector("[data-sem-jouer]") })) : null; });


/** 🤖 le pilote automatique, DANS la page : il regarde l'écran (l'état du jeu) et touche la toile comme un joueur.
    Pont : il traverse en touchant la colonne de la bonne dalle (il se trompe avec la probabilité err), reac ms après chaque saut ; après
    stop s, il se trompe exprès (la partie finit). Flèches : il repère quand la ligne ② passera sur l'ennemi le plus pressé, fige la ligne ①
    à la bonne hauteur, puis tire ; après stop s, il ne tire plus. Il note tout mot posé SUR une cible ou hors de la toile (viol).
    Il s'arrête tout seul si la fenêtre du jeu se ferme ou si une autre partie commence. */
const piloter = (p, o) => p.evaluate(o => new Promise(fin => {
  const ov = document.querySelector(".sem-ov"), h = ov.jeu, cv = ov.querySelector("canvas"), M = h.moteur(), r = hasardPilote(o.seed || 3), viol = [];
  const ev = (type, x, y) => { const b = cv.getBoundingClientRect(); cv.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, clientX: b.left + x * b.width / 320, clientY: b.top + y * b.height / 400, pointerType: "touch", pointerId: 7, isPrimary: true })); };
  const touche = (x, y) => { ev("pointerdown", x, y); ev("pointerup", x, y); };
  let plan = null, G0 = null;
  function image() {
    if (!ov.isConnected || !cv.isConnected) return fin({ arrete: true, score: -1, fin: 0, gestes: 0, vies: -1, viol: viol.slice(0, 5), E: {} });
    let G = null; try { G = h.etat(); } catch (e) { G = null; }
    if (G0 && G !== G0) return fin({ arrete: true, score: -1, fin: 0, gestes: 0, vies: -1, viol: viol.slice(0, 5), E: {} });
    if (!G || !G.E) return requestAnimationFrame(image); if (G.enJeu) G0 = G;
    if (G.fin) return fin({ score: G.E.score, fin: G.E.fin, gestes: G.gestes.length, vies: G.E.vies, viol: viol.slice(0, 5), E: o.jeu === "pont" ? { ponts: G.E.ponts, pas: G.E.pas, fautes: G.E.fautes, rattrapes: G.E.rattrapes } : { coups: G.E.coups, tirs: G.E.tirs, centres: G.E.centres, rafales: G.E.rafales } });
    if (G.enJeu) { const E = G.E, t = E.t, joue = t < o.stop * 1000, V = G.V;
      if (o.jeu === "pont") {
        if (V.msg && G.horloge - V.msg.h < 1.1) { const R = pontRang(E.p.L, 0); if (372 < R.y + R.h + 16 || 396 > 400) viol.push({ msg: V.msg.txt }); }   // le mot : sous mon bord, jamais sur le pont
        const p = E.p, i = E.pos + 1, cle = E.b * 100 + i + 1000 * E.vies;
        if (!E.finA && t >= p.Tc && t >= E.ts && (!plan || plan.cle !== cle)) {
          let c = p.ch[i]; if (E.indice !== i && (r() < o.err || !joue)) c = (c + 1 + Math.floor(r() * (p.K - 1))) % p.K;
          plan = { cle, t: Math.max(p.Tc, E.ts) + o.reac * (.8 + .4 * r()), c, fait: false };
        }
        if (plan && plan.cle === cle && !plan.fait && t >= plan.t) { plan.fait = true; const CO = pontColonnes(p.K), R = pontRang(p.L, i); touche(CO.x[plan.c], Math.max(140, R.y + R.h / 2)); }
      } else {
        for (const f of V.tirs || []) { const u = (G.horloge - f.h) / .15; if (u < 1 || u >= 3) continue; const d = f.gros ? 44 : 30, mx = f.x + (f.x > 160 ? -d : d);
          if (Math.abs(mx - f.x) < (f.gros ? 28 : 15) + 7 || mx < 8 || mx > 312) viol.push({ mot: f.mot, mx, x: f.x }); }
        if (!E.finA && joue && E.l.length && (!plan || plan.fait2) && t >= E.rech) {
          const tg = E.l.slice().sort((a, b) => M.arrivee(a) - M.arrivee(b))[0], t0 = Math.max(t + o.reac, E.rech); let t1 = -1, t2 = -1;
          for (let u = t0 + o.reac2; u < t0 + o.reac2 + 4 * E.sv && t1 < 0; u++) { if (Math.abs(M.ligneV(E, u) - M.ennemiX(tg, u)) > 1) continue; const y = M.ennemiY(tg, u);
            for (let v = t0; v <= u - o.reac2; v++) if (Math.abs(M.ligneH(E, v) - y) <= 1) { t1 = v; t2 = u; break; } if (t1 < 0) u += 40; }
          if (t1 >= 0) plan = { t1: t1 + gaussPilote(r) * o.sig, t2: t2 + gaussPilote(r) * o.sig, fait1: false, fait2: false };
        }
        if (plan && !plan.fait1 && t >= plan.t1 - 8) { plan.fait1 = true; touche(160, 250); }
        else if (plan && plan.fait1 && !plan.fait2 && t >= plan.t2 - 8) { plan.fait2 = true; touche(160, 250); }
      } }
    requestAnimationFrame(image);
  }
  requestAnimationFrame(image);
}), o);
/** ⏩ pour les captures : la partie avancée d'un coup (sans faute / tirs parfaits) jusqu'à un moment fort */
const avancerVers = (p, o) => p.evaluate(o => { const G = document.querySelector(".sem-ov").jeu.etat(), E = G.E, M = G.M || document.querySelector(".sem-ov").jeu.moteur();
  let t = E.t;
  if (o.jeu === "pont") {
    while (E.ponts < o.n && !E.finA) { const p = E.p; t = Math.max(p.Tc, E.ts, t); M.geste(E, [t, p.ch[E.pos + 1]]); t += M.SAUT; }
    if (o.vies) E.vies = o.vies;
    const p = E.p; t = o.quand === "montre" ? p.Tm + Math.round(p.P * (p.L / 2 + .5)) : o.quand === "faute" ? p.Tc + 200 : o.quand === "balrog" ? p.Tc + p.D0 + 2 * p.Pc - 200 : p.Tc + 300;
    if (o.quand === "balrog") { M.avancer(E, p.Tc); M.geste(E, [p.Tc + 200, p.ch[0]]); M.geste(E, [p.Tc + 700, p.ch[1]]); M.geste(E, [p.Tc + 1300, p.ch[2]]); }
    if (o.quand === "faute") { M.avancer(E, p.Tc); M.geste(E, [p.Tc + 50, p.ch[0]]); M.geste(E, [p.Tc + 150 + M.SAUT, (p.ch[1] + 1) % p.K]); t = p.Tc + 300 + M.SAUT; }
    if (o.quand === "feu") { G.V.feu = G.horloge; G.V.feuVu = true; t = p.Tm + 300; }
  } else {
    let n = 0;
    const encore = () => o.rafale ? E.rafales < 1 : E.coups < o.k || (o.gros && !E.l.some(x => x.gros && M.ennemiY(x, t) > M.HAUT + 40));
    while (encore() && n < 300 && !E.finA) { M.avancer(E, t); E.ev = []; const q = E.l.filter(x => !(o.gros && x.gros)).sort((a, b) => M.arrivee(a) - M.arrivee(b))[0]; if (!q) { t += 100; continue; }
      let t1 = -1, t2 = -1; for (let u = Math.max(t, E.rech) + 1; u < t + 8000 && t1 < 0; u++) { if (M.ligneV(E, u) !== M.ennemiX(q, u)) continue; const y = M.ennemiY(q, u); for (let v = Math.max(t, E.rech); v < u; v++) if (M.ligneH(E, v) === y) { t1 = v; t2 = u; break; } }
      if (t1 < 0) { t += 300; continue; } M.geste(E, [t1]); M.geste(E, [t2 + (o.dec || 0)]); t = t2 + M.RECHARGE; n++; }
    t += o.dans ?? 600; M.avancer(E, t);
    if (o.fige) { t = Math.max(t, E.rech); M.geste(E, [t]); t += 300; }
  }
  M.avancer(E, t); E.t = Math.max(E.t, t); G.t = E.t / 1000; if (!o.rafale) G.E.ev = []; else G.E.ev = G.E.ev.filter(e => e.k === "rafale" || e.k === "touche"); return true; }, o);
/** 🔥 le Balrog dessiné ou non, même instant : rien ne change sur le pont (dalles) ni sur le voyageur ; beaucoup change dessous et sur les côtés */
const balrogVu = p => p.evaluate(() => {
  const G = document.querySelector(".sem-ov").jeu.etat(), E = G.E, q = E.p, CO = pontColonnes(q.K), vrai = pontBalrog;
  const rendu = sans => { const o = document.createElement("canvas"); o.width = 320; o.height = 400; const c = o.getContext("2d"); if (sans) pontBalrog = () => { }; try { pontDessin(G, c, 0); } finally { pontBalrog = vrai; } return c.getImageData(0, 0, 320, 400).data; };
  const A = rendu(false), B = rendu(true), dif = (x, y) => { const i = (y * 320 + x) * 4; return Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 6; };
  let dalles = 0, band = 0; for (let y = PJP.HAUT; y < PJP.BAS; y++) for (let x = Math.ceil(CO.x0 - 8); x < CO.x0 + CO.tot + 8; x++) if (dif(x, y)) dalles++;
  for (let y = PJP.BAS + 1; y < 400; y++) for (let x = 0; x < 320; x++) if (dif(x, y)) band++;
  const pos = E.pos, R = pos >= 0 ? pontRang(q.L, pos) : null, vx = pos < 0 ? CO.x[0] : CO.x[q.ch[pos]], vy = pos < 0 ? PJP.BAS + 12 : R.y + R.h * .78, s = pos < 0 ? .9 : Math.max(.55, Math.min(1, pontRang(q.L, 0).h / 40));
  const voy = [[vx, vy - 12 * s], [vx, vy - 22 * s], [vx - 3 * s, vy - 6 * s], [vx + 3 * s, vy - 6 * s]].filter(([x, y]) => dif(Math.round(x), Math.round(y))).length;
  return { ok: dalles === 0 && voy === 0 && band > 1500 && q.balrog, dalles, band, voy, pos };
});
const graines = { pont: "pj·pont·202704-1", fleches: "pj·fleches·202708-1" };   // les flèches (réserve) : placées pour le test en août
/** le contraste (WCAG) entre deux couleurs #rrggbb */
const contraste = (a, b) => { const L = h => { const c = [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }; const x = L(a), y = L(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };

(async () => {
  /* ================= 0 · copies exactes, calendrier, textes, couleurs ================= */
  const app = { p: lit("js/pj/pont.js"), f: lit("js/pj/fleches.js"), base: lit("js/23-pj.js"), sem: lit("js/17-semaine.js") }, srv = { p: litS("versus/PJ_Pont.js"), f: litS("versus/PJ_Fleches.js"), sem: litS("versus/Semaine.js") };
  ok(bloc(app.p, "MOTEUR-PONT") && bloc(app.p, "MOTEUR-PONT") === bloc(srv.p, "MOTEUR-PONT"), "🌉 le moteur du pont est une copie EXACTE dans le serveur (versus/PJ_Pont.js)");
  ok(bloc(app.f, "MOTEUR-FLECHES") && bloc(app.f, "MOTEUR-FLECHES") === bloc(srv.f, "MOTEUR-FLECHES"), "🏹 le moteur des flèches est une copie EXACTE dans le serveur (versus/PJ_Fleches.js)");
  ok(bloc(app.base, "PJ-COMMUN") === bloc(srv.sem, "PJ-COMMUN"), "la base commune reste une copie exacte (Semaine.js)");
  const moteurs = sansCommentaires(bloc(app.p, "MOTEUR-PONT") + "\n" + bloc(app.f, "MOTEUR-FLECHES"));
  ok(!/Math\.(sin|cos|tan|atan2?|exp|pow|hypot|log|sqrt|cbrt|random)\b|\*\*|Date\.now|performance\.|\d\.\d/.test(moteurs), "moteurs : que des entiers (aucun nombre à virgule), ni sin, cos, exp, pow, racine, hasard du système ni heure");
  { // 🌉 le dessin du pont : le Balrog DERRIÈRE le pont et le voyageur ; au dernier cœur, la barre du bas rassure ; l'accueil ne montre pas les vraies dalles
    const d = app.p.slice(app.p.indexOf("function pontDessin"), app.p.indexOf("pjEnregistrer(")), iB = d.indexOf("pontBalrog(c,"), iD = d.indexOf("pontDalle(c,"), iV = d.indexOf("pontVoyageur(c,");
    ok(iB > 0 && iD > 0 && iD < iB && iB < iV && /c\.save\(\); pontBalrogZone\(c, CO\); pontBalrog\(c, bal, h\); c\.restore\(\);/.test(d), "pont : le Balrog est dessiné après les dalles mais coupé (sous le dernier rang, sur les côtés), et le voyageur par-dessus lui");
    ok(/feu\) pill\("❤️ Dernier cœur ! · 👀 retiens !"/.test(d), "pont : pendant « Vous ne passerez pas ! », la barre du bas dit « ❤️ Dernier cœur ! · 👀 retiens ! » (la partie continue)");
    const ch = new Function(bloc(app.base, "PJ-COMMUN") + "\n" + bloc(app.p, "MOTEUR-PONT") + "\nreturn pjMoteurPont_().nouvelle('pj·pont·202704-1').p.ch;")(), deco = [0, 1, 2].map(i => (i * 2 + 1) % 3);
    ok(/const deco = \(i \* 2 \+ 1\) % K === k;/.test(d) && !/!G\.enJeu && !G\.fin\)[^\n]*\bbon\b/.test(d) && deco.every((k, i) => k !== ch[i]), "pont : l'écran d'accueil allume un chemin décoratif (" + deco + "), jamais les vraies dalles du 1er pont (" + ch.slice(0, 3) + ")", { deco, ch }); }
  ok(/if \(!\(V\.bul && h - V\.bul\.h < 3\.5\)\)/.test(app.f) && /sa jauge \(sur son dos\) : les flèches qu'il lui faut encore/.test(app.f) && /function flechesJauge/.test(app.f) && /l\.forEach\(q => \{ if \(q\.o\.gros\) flechesJauge/.test(app.f),
    "flèches : la jauge de l'olifant est posée sur son dos, dessinée après tous les ennemis ; l'olifant et le zigzag ont chacun leur bulle, l'une après l'autre (jamais coupées)");
  const jeuxA = (app.sem.match(/const SEM_JEUX = ([^;]+);/) || [])[1].replace(/["'\s]/g, ""), jeuxS = (srv.sem.match(/const VS_SEM_JEUX = ([^;]+);/) || [])[1].replace(/["'\s]/g, "");
  ok(jeuxA === jeuxS && /202704:pont[,}]/.test(jeuxA) && !/fleches/.test(jeuxA), "calendrier identique appli / serveur : avril 2027 = 🌉 le pont (un seul petit jeu) ; 🏹 les flèches de l'elfe en réserve (hors calendrier)", { jeuxA, jeuxS });
  ok(/EN RÉSERVE/.test(app.f.split("\n")[0]) && /EN RÉSERVE/.test(srv.f.split("\n").slice(0, 4).join(" ")), "🏹 les flèches de l'elfe sont gardées en réserve (code appli et serveur intacts, marqués « EN RÉSERVE »)");
  ok(/pjEnregistrer\("pont"/.test(app.p) && /pjEnregistrer\("fleches"/.test(app.f) && /VS_PJ\.pont\s*=/.test(srv.p) && /VS_PJ\.fleches\s*=/.test(srv.f), "chaque jeu s'enregistre (appli : pjEnregistrer, serveur : VS_PJ)");
  ok(!/js\/pj\//.test(lit("index.html")), "les jeux d'avril ne sont pas dans index.html : chargés à la demande seulement");
  ok(!/#(?:f00|ff0000|0f0|00ff00)\b/i.test(app.p + app.f) && !/vibrer|pjVibrer/.test(app.p + app.f), "couleurs : jamais le rouge pur contre le vert pur ; aucune vibration (réussi / raté : forme et texte ✓ ✗ ★)");
  ok(/pont: \{ nom: "Le pont de Khazad-dûm", ico: "🌉"/.test(app.base) && /fleches: \{ nom: "Les flèches de l'elfe", ico: "🏹"/.test(app.base), "catalogue (PJ_CAT) : 🌉 Le pont de Khazad-dûm, 🏹 Les flèches de l'elfe");
  { // le contraste (la toile est la même en clair et en sombre) : lignes de visée sur le champ, dalles allumées sur le pont, mots sur leur bulle
    const c = [["#FFD45A", "#33402F"], ["#8FD0FF", "#33402F"], ["#FFD45A", "#1E2A1E"], ["#8FD0FF", "#1E2A1E"], ["#FFD45A", "#2A2432"], ["#FFE9A8", "#2A2432"], ["#5E7FB8", "#2A2432"], ["#FFB27A", "#1A1A1A"], ["#FFE27A", "#1A1A1A"], ["#FFF3DA", "#1A1A1A"], ["#BFE6FF", "#1A1A1A"]].map(([a, b]) => contraste(a, b));
    ok(c.every(v => v >= 3), "contraste (la même toile en clair et en sombre) : lignes ① et ② sur le champ, dalles sur le pont, mots sur leur bulle : tous ≥ 3 (de " + Math.min(...c).toFixed(1) + " à " + Math.max(...c).toFixed(1) + ")", c.map(v => v.toFixed(1))); }

  /* ================= le monde ================= */
  // 🏹 les flèches (réserve) se jouent pour le test en août (202708-1) ; leur difficulté se mesure sur leur graine de référence « 202704-2 » (celle de leur réglage)
  const X = serveur(), sb = X.sb, G1 = sb.pjGraine_("pont", "202704-1", "", false), G2 = sb.pjGraine_("fleches", "202708-1", "", false), G2ref = sb.pjGraine_("fleches", "202704-2", "", false);
  const b = await chromium.launch();

  /* ================= 1 · rien avant le 8 : annoncés (surprise à false) ou surprises (à true), rien de chargé ================= */
  sb.quand("2027-04-03 10:00");
  { const { ctx, p, err, req } = await ouvrir(b, { X, session: { role: "perso", nom: "Clément" } });
    await podium(p);
    const c0 = await carte(p), pj0 = await p.evaluate(() => [...document.scripts].filter(s => /js\/pj\//.test(s.src)).length);
    ok(c0 && c0.length === 2 && /chat sous les tasses/i.test(c0[0].t) && /pont de Khazad/i.test(c0[1].t) && /ouvre le jeudi 8 avril/.test(c0[1].t) && !/flèches/i.test(c0.map(l => l.t).join(" ")) && c0.every(l => !l.jouer) && !pj0,
      "le 3 avril (réglage 🎁 surprise à false) : 🎩 mars (fini) puis 🌉 le petit jeu d'avril annoncé avec son nom et « 🔒 ouvre le … », pas jouable, rien de chargé", c0);
    await p.locator(".sem-bloc").screenshot({ path: DOSSIER + "/0-carte-3-avril-annonce.png" });
    sb.surprise(true); await p.evaluate(async () => { SEM_SURPRISE = true; await chargerSemaine(0); majVuesSemaine(); }); await p.waitForTimeout(300);
    const c = await carte(p), r = await p.evaluate(() => ({ ov: !!ouvrirSemaine("202704-1"), pj: [...document.scripts].filter(s => /js\/pj\//.test(s.src)).length, txt: document.body.innerText }));
    ok(c && c.length === 2 && /Petit jeu surprise/.test(c[1].t) && !c[1].jouer && !/pont|flèches|🌉|🏹/i.test(c.map(l => l.t).join(" ")), "le 3 avril (surprise à true) : le petit jeu d'avril est une surprise 🎁 (ni nom ni icône)", c);
    ok(!r.ov && !r.pj && !/pont de Khazad|flèches de l'elfe/i.test(r.txt), "le 3 avril (surprise à true) : il ne s'ouvre pas (même en forçant), aucun fichier js/pj/ chargé, son nom n'est nulle part à l'écran", { ov: r.ov, pj: r.pj });
    ok(!req.some(x => /pont|fleches/.test(JSON.stringify(x))), "le 3 avril : rien n'est demandé au serveur sur ces jeux");
    await p.locator(".sem-bloc").screenshot({ path: DOSSIER + "/0-carte-3-avril-surprises.png" }); sb.surprise(false);
    ok(!err.length, "3 avril : 0 erreur JS", err); await ctx.close(); }

  sb.quand("2027-04-16 09:00");
  { const pk = X.botPont(G1, { err: .008, reac: 480, seed: 4 });
    const d = sb.post("k", { action: "semaine", op: "debut", jeu: "pont" }); sb.avance(Math.ceil(pk.fin / 1000) + 2);
    const r = sb.post("k", { action: "semaine", op: "partie", jeu: "pont", jeton: d.jeton, score: pk.score, duree: Math.round(pk.fin / 10) / 100, trace: sb.pjCoder_(pk.g, 2) });
    ok(r.ok, "(préparation) Kévin : une partie honnête du pont (" + pk.score + " ponts) au serveur", r); }
  sb.quand("2027-04-17 10:00");

  /* ================= 1 bis · le 9 avril : la carte, 390 px clair et sombre ================= */
  for (const sombre of [false, true]) {
    const { ctx, p, err } = await ouvrir(b, { X, session: { role: "perso", nom: "Clément" }, sombre });
    await podium(p);
    if (sombre) { sb.surprise(true); await p.evaluate(async () => { SEM_SURPRISE = true; await chargerSemaine(0); majVuesSemaine(); }); await p.waitForTimeout(300); }
    const c = await carte(p);
    ok(c && c.length === 1 && /pont de Khazad/i.test(c[0].t) && !/n°|flèches|surprise/i.test(c[0].t) && /du jeu\. 8 avr\. au ven\. 30 avr\./.test(c[0].t) && c[0].jouer,
      "le 9 avril (" + (sombre ? "sombre, surprise à true" : "clair, surprise à false") + ") : une seule ligne, 🌉 le pont jouable (du 16 à la fin du mois)", c);
    sb.surprise(false);
    ok(!(await debordement(p)).length, "carte 390 px " + (sombre ? "sombre" : "clair") + " : rien ne déborde", await debordement(p));
    await p.locator(".sem-bloc").screenshot({ path: DOSSIER + "/1-carte-9-avril-" + (sombre ? "sombre" : "clair") + ".png" });
    ok(!err.length, "carte (" + (sombre ? "sombre" : "clair") + ") : 0 erreur JS", err); await ctx.close(); }

  /* ================= 2 · 🌉 le pont, joué en entier par le pilote, rejoué par le serveur ================= */
  let traceP = null;
  for (const sombre of [false, true]) {
    const reponses = [], { ctx, p, err, req } = await ouvrir(b, { X, session: { role: "perso", nom: "Clément" }, reponses, sombre });
    await podium(p);
    await p.click("[data-sem-jouer='202704-1']"); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
    const charges = await p.evaluate(() => [...document.scripts].filter(s => /js\/pj\//.test(s.src)).map(s => s.src.replace(/^.*\/js/, "js")));
    ok(charges.length === 1 && /^js\/pj\/pont\.js\?v=/.test(charges[0]), "le jeu est chargé à la demande (js/pj/pont.js), et lui seul", charges);
    await p.waitForFunction(() => { const z = document.querySelector(".sem-ov .avj-fant"); return z && !z.hidden && /Aucun/.test(z.innerText); }, null, { timeout: 5000 }).catch(() => { });
    const intro = await p.evaluate(() => { const v = document.querySelector(".sem-ov .avj-voile"); return { h: document.querySelector(".sem-ov .sem-k").innerText, regles: [...v.querySelectorAll(".pj-regles li")].map(x => x.innerText), f: v.querySelector(".avj-fant").innerText.replace(/\s+/g, " ") }; });
    ok(/Petit jeu d'avril/i.test(intro.h) && !/n°/.test(intro.h) && intro.regles.length === 4 && intro.regles.every(r => r.length <= 150 && !/\bvous\b/i.test(r)) && intro.regles.some(r => /−1 ❤️/.test(r)), "intro (" + (sombre ? "sombre" : "clair") + ") : « Petit jeu d'avril », 4 règles courtes (≤ 150 caractères), en « tu », « −1 ❤️ » écrit", intro);
    if (!sombre) ok(/Kévin/.test(intro.f) && /Aucun/.test(intro.f), "intro : le choix des fantômes (👑 Kévin · Aucun…)", intro.f);
    ok(!(await debordement(p)).length, "intro à 390 px : rien ne déborde", await debordement(p));
    ok(await jouerVisible(p), "intro : « ▶ Jouer » visible sans faire défiler");
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/2-pont-1-intro-" + (sombre ? "sombre" : "clair") + ".png" });
    if (sombre) { ok(!err.length, "pont (sombre) : 0 erreur JS", err); await ctx.close(); continue; }
    await p.click(".sem-ov [data-semj='go']");
    await p.waitForFunction(() => { const G = document.querySelector(".sem-ov").jeu.etat(); return G && G.enJeu; }, null, { timeout: 8000 });
    ok(req.some(c => c.op === "debut" && c.jeu === "pont"), "« Jouer » demande d'abord un jeton de départ au serveur");
    const pil = piloter(p, { jeu: "pont", stop: 45, reac: 500, err: .02, seed: 5 });
    await p.waitForFunction(() => { const E = document.querySelector(".sem-ov").jeu.etat().E, q = E.p; return E.t > q.Tm + q.P * 2 && E.t < q.Tc - 200; }, null, { timeout: 15000 }).catch(() => { });
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/2-pont-2-retiens.png" });
    await p.waitForFunction(() => { const E = document.querySelector(".sem-ov").jeu.etat().E; return E.pos >= 1 && E.t > E.p.Tc; }, null, { timeout: 30000 }).catch(() => { });
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/2-pont-3-traverse.png" });
    const pp = await pil;
    ok(pp.fin > 45000 && pp.vies === 0 && pp.score >= 12 && pp.score === pp.E.pas, "partie finie après " + (pp.fin / 1000).toFixed(1) + " s (le pilote se trompe exprès à 45 s) : score " + pp.score + " = les dalles franchies (" + pp.E.ponts + " ponts), " + pp.E.fautes + " fautes, " + pp.gestes + " touchers", pp);
    ok(!pp.viol.length, "pont : le mot (✓, ✗, 🔥) toujours sous mon bord, dans la toile ; jamais sur le pont", pp.viol);
    await p.waitForFunction(() => /record|enregistré|reste/i.test((document.querySelector(".sem-ov .sem-envoi") || {}).innerText || ""), null, { timeout: 15000 }).catch(() => { });
    const env = reponses.filter(x => x.c.op === "partie").pop(); traceP = env && env.c;
    ok(env && env.rep.ok && env.c.score === pp.score, "envoyée au serveur, REJOUÉE (mêmes touchers) et acceptée avec le même score (" + pp.score + ", " + (env ? env.c.trace.length : 0) + " caractères de gestes)", env && env.rep.message);
    const finTxt = await p.evaluate(() => document.querySelector(".sem-ov .avj-voile").innerText.replace(/\s+/g, " "));
    ok(/Plus de vies/.test(finTxt) && /ponts? traversés?/.test(finTxt) && /dalles? franchies?/.test(finTxt) && /Rejouer/.test(finTxt), "écran de fin : le score, le bilan (ponts, dalles, sans faute), 🔁 Rejouer", finTxt);
    ok(!(await debordement(p)).length, "écran de fin à 390 px : rien ne déborde");
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/2-pont-4-fin.png" });
    const d = sb.post("c", { action: "semaine", op: "debut", jeu: "pont" }); sb.avance(Math.ceil(env.c.duree) + 2);
    const tr = sb.post("c", { action: "semaine", op: "partie", jeu: "pont", jeton: d.jeton, score: env.c.score + 3, duree: env.c.duree, trace: env.c.trace });
    ok(!tr.ok && /rejouée|impossible/.test(tr.message), "la même partie avec 3 ponts de plus : refusée par le serveur (plafond ou rejeu)", tr);
    const g = sb.pjLire_(env.c.trace, 2, 9000).map((x, k) => k === 2 ? [x[0], (x[1] + 1) % 3] : x);
    const d2 = sb.post("c", { action: "semaine", op: "debut", jeu: "pont" }); sb.avance(Math.ceil(env.c.duree) + 2);
    const tr2 = sb.post("c", { action: "semaine", op: "partie", jeu: "pont", jeton: d2.jeton, score: env.c.score, duree: env.c.duree, trace: sb.pjCoder_(g, 2) });
    ok(!tr2.ok, "la même partie avec une autre colonne touchée (même score annoncé) : refusée", tr2);
    ok(!err.length, "pont : 0 erreur JS", err); await ctx.close();
  }

  /* ================= 2 bis · 🏹 les flèches de l'elfe (EN RÉSERVE : placées pour le test en août 2027, appli et serveur), jouées en entier ================= */
  reserveS(X, 202708, "fleches");
  sb.quand("2027-08-16 09:00");
  { const pk = X.botFleches(G2, { sig: 36, reac: 400, reac2: 300, seed: 4 });
    const d = sb.post("k", { action: "semaine", op: "debut", jeu: "fleches" }); sb.avance(Math.ceil(pk.fin / 1000) + 2);
    const r = sb.post("k", { action: "semaine", op: "partie", jeu: "fleches", jeton: d.jeton, score: pk.score, duree: Math.round(pk.fin / 10) / 100, trace: sb.pjCoder_(pk.g, 1) });
    ok(r.ok, "(préparation) Kévin : une partie honnête des flèches (" + pk.score + " points)", r); }
  sb.quand("2027-08-20 18:00");
  let traceF = null;
  for (const sombre of [true, false]) {
    const reponses = [], { ctx, p, err } = await ouvrir(b, { X, session: { role: "perso", nom: "Clément" }, reponses, sombre, reserve: [202708, "fleches"] });
    await podium(p);
    const c = await carte(p);
    ok(c && c.length === 1 && /flèches de l'elfe/i.test(c[0].t) && c[0].jouer, "le 20 août (flèches placées pour le test) : une seule ligne, 🏹 les flèches de l'elfe se jouent", c);
    await p.click("[data-sem-jouer='202708-1']"); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
    const intro = await p.evaluate(() => ({ h: document.querySelector(".sem-ov .sem-k").innerText, regles: [...document.querySelectorAll(".sem-ov .pj-regles li")].map(x => x.innerText) }));
    ok(/Petit jeu d'août/i.test(intro.h) && intro.regles.length === 4 && intro.regles.every(r => r.length <= 150 && !/\bvous\b/i.test(r)) && intro.regles.some(r => /−1 ❤️/.test(r)), "intro des flèches (" + (sombre ? "sombre" : "clair") + ") : « Petit jeu d'août », 4 règles courtes, en « tu », « −1 ❤️ » écrit", intro);
    ok(!(await debordement(p)).length, "intro à 390 px : rien ne déborde");
    ok(await jouerVisible(p), "intro (flèches) : « ▶ Jouer » visible sans faire défiler");
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/3-fleches-1-intro-" + (sombre ? "sombre" : "clair") + ".png" });
    if (!sombre) { ok(!err.length, "flèches (clair) : 0 erreur JS", err); await ctx.close(); continue; }
    await p.click(".sem-ov [data-semj='go']");
    await p.waitForFunction(() => { const G = document.querySelector(".sem-ov").jeu.etat(); return G && G.enJeu; }, null, { timeout: 8000 });
    const pil = piloter(p, { jeu: "fleches", stop: 50, reac: 350, reac2: 280, sig: 18, seed: 9 });
    await p.waitForFunction(() => { const E = document.querySelector(".sem-ov").jeu.etat().E; return E.hf && E.l.length >= 2; }, null, { timeout: 30000 }).catch(() => { });
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/3-fleches-2-fige.png" });
    await p.waitForFunction(() => { const G = document.querySelector(".sem-ov").jeu.etat(); return (G.V.tirs || []).some(f => { const u = (G.horloge - f.h) / .15; return u > 1.2 && u < 2.5 && f.mot !== "✗"; }); }, null, { timeout: 30000 }).catch(() => { });
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/3-fleches-3-touche.png" });
    const pt = await pil;
    ok(!pt.viol.length, "flèches : le mot (✓, ★, ✗) toujours à côté de la cible, dans la toile ; jamais dessus", pt.viol);
    ok(pt.fin > 50000 && pt.vies === 0 && pt.score >= 5, "partie finie après " + (pt.fin / 1000).toFixed(1) + " s (le pilote arrête de tirer à 50 s) : " + pt.score + " points, " + pt.E.coups + " touchés en " + pt.E.tirs + " tirs (rafales comprises)" + ", " + pt.E.centres + " centres, " + pt.gestes + " touchers", pt);
    await p.waitForFunction(() => /record|enregistré|reste/i.test((document.querySelector(".sem-ov .sem-envoi") || {}).innerText || ""), null, { timeout: 15000 }).catch(() => { });
    const env = reponses.filter(x => x.c.op === "partie").pop(); traceF = env && env.c;
    ok(env && env.rep.ok && env.c.score === pt.score, "flèches : rejouées par le serveur (mêmes touchers) et acceptées avec le même score (" + pt.score + ", " + (env ? env.c.trace.length : 0) + " caractères de gestes)", env && env.rep.message);
    const finTxt = await p.evaluate(() => document.querySelector(".sem-ov .avj-voile").innerText.replace(/\s+/g, " "));
    const ab = (finTxt.match(/(\d+) au but sur (\d+) tirs?/) || []).map(Number);
    ok(ab.length === 3 && ab[1] <= ab[2] && ab[1] > 0 && /centre/.test(finTxt) && /Rejouer/.test(finTxt), "écran de fin : « N au but sur M tirs » (N ≤ M), centres, rafales, olifants, 🔁 Rejouer", finTxt);
    ok(!(await debordement(p)).length, "écran de fin (sombre) à 390 px : rien ne déborde");
    await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/3-fleches-4-fin.png" });
    const d = sb.post("c", { action: "semaine", op: "debut", jeu: "fleches" }); sb.avance(Math.ceil(env.c.duree) + 2);
    const tr = sb.post("c", { action: "semaine", op: "partie", jeu: "fleches", jeton: d.jeton, score: env.c.score + 3, duree: env.c.duree, trace: env.c.trace });
    ok(!tr.ok && /rejouée/.test(tr.message), "la même partie avec 3 points de plus : refusée par le serveur", tr);
    const g0 = sb.pjLire_(env.c.trace, 1, 9000); let g = null;
    for (let k = 2; k < g0.length - 1 && !g; k++) for (const dec of [40, 80]) { const h = g0.map((x, i) => i === k ? [Math.min(x[0] + dec, g0[k + 1][0] - 1)] : x); if (sb.pjRejouer_(sb.VS_PJ.fleches.moteur, G2, h, 900000).score !== env.c.score) { g = h; break; } }
    const d2 = sb.post("c", { action: "semaine", op: "debut", jeu: "fleches" }); sb.avance(Math.ceil(env.c.duree) + 2);
    const tr2 = sb.post("c", { action: "semaine", op: "partie", jeu: "fleches", jeton: d2.jeton, score: env.c.score, duree: env.c.duree, trace: sb.pjCoder_(g || g0, 1) });
    ok(g && !tr2.ok, "la même partie avec un toucher décalé de quelques dizaines de ms (même score annoncé) : refusée", tr2);
    ok(!err.length, "flèches : 0 erreur JS", err); await ctx.close();
  }

  /* ================= 2 ter · animations réduites : rien ne tourne ni ne clignote, sans désavantage ================= */
  { sb.quand("2027-04-20 18:00");
    for (const [cle, jeu, sombre] of [["202704-1", "pont", false], ["202704-1", "pont", true], ["202708-1", "fleches", false]]) {
      const { ctx, p, err } = await ouvrir(b, { X, session: { role: "admin" }, adminOn: true, admin: true, cle: "t", reduit: true, sombre, reserve: jeu === "fleches" ? [202708, "fleches"] : null });
      await p.evaluate(c => ouvrirSemaine(c, { apercu: true }), cle); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 }); await p.waitForTimeout(400);
      const img = () => p.evaluate(() => { const v = document.querySelector(".sem-ov .avj-voile"); v.hidden = true; const d = document.querySelector(".sem-ov canvas").toDataURL(); return d.length + ":" + d.slice(-400); });
      const a = await img(); await p.waitForTimeout(700); const b2 = await img(); await p.waitForTimeout(500); const c = await img();
      const red = await p.evaluate(() => reduit);
      ok(red && a === b2 && b2 === c, jeu + " (animations réduites) : l'écran d'accueil ne bouge pas (rien ne tourne ni ne clignote ; le jeu, lui, se joue pareil)", { red, same: a === b2 });
      if (jeu === "pont") { await p.evaluate(() => { document.querySelector(".sem-ov .avj-voile").hidden = false; }); await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(300);
        await avancerVers(p, { jeu, n: 3, quand: "balrog" }); await p.waitForTimeout(80); const x = await img(); await p.waitForTimeout(300); const y = await img();
        const srcs = ["pont", "fleches"].map(f => require("fs").readFileSync(__dirname + "/../js/pj/" + f + ".js", "utf8")).join("\n").split("\n").filter(l => /Math\.(sin|cos)/.test(l));
        ok(srcs.length && srcs.every(l => (l.match(/Math\.(sin|cos)/g) || []).length === (l.match(/reduit \? [^:]+: [^;]*?Math\.(sin|cos)/g) || []).length) && x.length > 0 && y.length > 0, "pont (animations réduites) : le Balrog et l'effondrement sans scintillement (chaque oscillation du décor coupée si animations réduites)", srcs); await p.locator(".sem-ov canvas").screenshot({ path: DOSSIER + "/5-pont-reduit-balrog" + (sombre ? "-sombre" : "") + ".png" });
        const vb = await balrogVu(p); ok(vb.ok, "pont (animations réduites" + (sombre ? ", sombre" : "") + ") : le Balrog se voit (" + vb.band + " points dessinés sous le pont et sur les côtés), ne recouvre aucune dalle ni le voyageur", vb);
        const e1 = await p.evaluate(() => { const G = document.querySelector(".sem-ov").jeu.etat(), o = document.createElement("canvas"); o.width = 320; o.height = 400; const c = o.getContext("2d"), r = [], m0 = G.V.msg; G.V.msg = null; for (const hh of [1, 1.37, 2.9]) { const h0 = G.horloge; G.horloge = hh; c.clearRect(0, 0, 320, 400); pontDessin(G, c, 0); G.horloge = h0; r.push(Array.from(c.getImageData(0, 346, 320, 54).data).join()); } G.V.msg = m0; return r[0] === r[1] && r[1] === r[2]; });
        ok(e1, "pont (animations réduites" + (sombre ? ", sombre" : "") + ") : le Balrog, ses yeux et ses flammes restent fixes (même image à des instants différents)"); }
      ok(!err.length, jeu + " (animations réduites) : 0 erreur JS", err); await ctx.close(); } }

  /* ================= 3 · Firefox : même moteur, même score que le serveur ================= */
  { let fb = null; try { fb = await firefox.launch(); } catch (e) { fb = null; }
    if (!fb) console.log("INFO Firefox n'est pas installé sur cette machine : vérification Firefox sautée (à refaire là où il l'est)");
    else { const ctx = await fb.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(), err = []; p.on("pageerror", e => err.push(e.message));
      await p.setContent("<!doctype html><meta charset=utf-8><body></body>");
      await p.addScriptTag({ content: bloc(app.base, "PJ-COMMUN") + "\n" + bloc(app.p, "MOTEUR-PONT") + "\n" + bloc(app.f, "MOTEUR-FLECHES") + "\nwindow.R=pjRejouer_;window.L=pjLire_;window.GR=pjGraine_;window.MP=pjMoteurPont_;window.MF=pjMoteurFleches_;" });
      const ff = await p.evaluate(([tp, tf]) => { const a = R(MP, GR("pont", "202704-1", "", false), L(tp, 2, 9000), 900000), b = R(MF, GR("fleches", "202708-1", "", false), L(tf, 1, 9000), 900000); return { p: [a.score, a.fin], f: [b.score, b.fin] }; }, [traceP ? traceP.trace : "", traceF ? traceF.trace : ""]);
      const sP = sb.pjRejouer_(sb.VS_PJ.pont.moteur, G1, sb.pjLire_(traceP ? traceP.trace : "", 2, 9000), 900000), sF = sb.pjRejouer_(sb.VS_PJ.fleches.moteur, G2, sb.pjLire_(traceF ? traceF.trace : "", 1, 9000), 900000);
      ok(traceP && traceF && ff.p[0] === sP.score && ff.p[1] === sP.fin && ff.f[0] === sF.score && ff.f[1] === sF.fin, "Firefox et le serveur rejouent les parties du pilote : même score, même milliseconde", { ff, srv: { p: [sP.score, sP.fin], f: [sF.score, sF.fin] } });
      ok(!err.length, "Firefox : 0 erreur JS", err); await ctx.close(); await fb.close(); } }

  /* ================= 4 · fluidité : la course du mois roule, processeur ralenti ×4 ================= */
  { sb.quand("2027-04-17 10:00");
    const { ctx, p, err } = await ouvrir(b, { X, session: { role: "admin" }, adminOn: true, admin: true, cle: "t", dsf: 1, tactile: false, reserve: [202708, "fleches"] });
    await p.evaluate(() => { try { ETAT.podium = "gp"; garder(); } catch (e) { } montrerVue("trophees"); rendreTrophees(); }); await p.waitForTimeout(1500);
    await p.evaluate(() => lancerDemo()); await p.waitForSelector(".gc-att [data-gc-go]", { timeout: 15000 }).catch(() => { });
    await p.evaluate(() => { const m = document.querySelector(".gc-att [data-gc-mode='2d']"); if (m) m.click(); }); await p.waitForTimeout(300);
    await p.evaluate(() => { const g = document.querySelector(".gc-att [data-gc-go='ici']"); if (g) g.click(); }); await p.waitForFunction(() => GP_INST && GP_INST.api.enCours(), null, { timeout: 20000 }).catch(() => { });
    ok(await p.evaluate(() => !!(GP_INST && GP_INST.api.enCours() && !enPauseGP())), "(préparation) la course du mois roule sur le Podium");
    const cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    for (const [cle, jeu] of [["202704-1", "pont"], ["202708-1", "fleches"]]) {
      await p.evaluate(c => ouvrirSemaine(c, { apercu: true }), cle); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 15000 });
      const pause = await p.evaluate(() => ({ gp: enPauseGP(), cache: document.body.classList.contains("sem-ouvert") }));
      await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(300);
      if (jeu === "pont") await avancerVers(p, { jeu, n: 12, quand: "balrog" });   // le plus chargé : le plus long pont (12 rangs), 5 colonnes, le Balrog
      else await avancerVers(p, { jeu, k: 22, dans: 200 });   // des orques qui zigzaguent, un olifant
      await p.evaluate(() => { window.__IMG = []; let d = 0; const f = t => { if (d) __IMG.push(t - d); d = t; if (window.__IMG.length < 100000 && document.querySelector(".sem-ov")) requestAnimationFrame(f); }; requestAnimationFrame(f); });
      const pil = piloter(p, { jeu, stop: 30, reac: 300, reac2: 250, sig: 15, err: .01, seed: 2 });
      await p.waitForTimeout(9000);
      const m = await p.evaluate(() => { const v = __IMG.slice().sort((a, b) => a - b); return { images: v.length, mediane: Math.round(v[v.length >> 1] * 10) / 10, p90: Math.round(v[Math.floor(v.length * .9)]) }; });
      ok(pause.gp && pause.cache && m.mediane <= 34, jeu + " (processeur ×4, course du mois lancée, partie avancée au plus chargé) : la course se met en pause, la page derrière est cachée ; " + m.mediane + " ms par image en médiane (90 % sous " + m.p90 + " ms)", { pause, m });
      await p.evaluate(() => fermerSemaine()); await Promise.race([pil.catch(() => { }), p.waitForTimeout(3000)]); await p.waitForTimeout(400);
      const apres = await p.evaluate(() => ({ cache: document.body.classList.contains("sem-ouvert"), gp: enPauseGP() }));
      ok(!apres.cache && !apres.gp, jeu + " fermé : la page revient et la course reprend", apres);
    }
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    ok(!err.length, "fluidité : 0 erreur JS", err); await ctx.close(); }

  /* ================= 5 · l'aperçu admin (décembre 2026) : avril jouable, rien n'est envoyé ; les moments forts en captures ================= */
  for (const sombre of [false, true]) { sb.quand("2026-12-10 12:00");
    const { ctx, p, err, req } = await ouvrir(b, { X, session: { role: "admin" }, adminOn: true, admin: true, cle: "t", sombre, reserve: [202708, "fleches"] });
    await p.evaluate(() => { ouvrirReglages("regl-adm"); const d = document.getElementById("adm-apercus"); if (d) d.open = true;
      const t = document.querySelector("#adm-apercus [data-basem]"), g = t && t.closest("details.adm-groupe"); if (g) g.open = true; }); await p.waitForTimeout(300);   // v22.71 : la tuile est rangée dans le groupe « 🎮 Jeux 2027 » (replié en décembre 2026)
    await p.click("#adm-apercus [data-basem]"); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
    const mois = await p.evaluate(() => [...document.querySelectorAll(".sem-ov .sem-mois [data-sem-tab]")].map(x => x.innerText + "=" + x.dataset.semTab));
    ok(mois.includes("avr.=202704-1"), "l'aperçu montre les mois prêts, avril compris", mois);
    await p.evaluate(() => document.querySelector('[data-sem-tab="202704-1"]').click()); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
    const a = await p.evaluate(() => { const ov = document.querySelector(".sem-ov"); return { tabs: ov.querySelectorAll(".sem-tabs").length, h: ov.querySelector(".sem-k").textContent, jeu: ov.querySelector("h3").innerText, clas: ov.querySelector(".sem-clas").innerText }; });
    ok(!a.tabs && /Petit jeu d'avril · aperçu/i.test(a.h) && /pont de Khazad/i.test(a.jeu) && /Pilote A/.test(a.clas), "aperçu d'avril (" + (sombre ? "sombre" : "clair") + ") : 🌉 le pont seul (plus d'onglets n°1 / n°2), classement INVENTÉ", a);
    if (!sombre) await p.locator(".sem-ov .sem-carte").screenshot({ path: DOSSIER + "/4-apercu-admin-avril.png" });
    if (!sombre) for (const [cle, jeu] of [["202704-1", "pont"], ["202708-1", "fleches"]]) {
      await p.evaluate(c => ouvrirSemaine(c, { apercu: true }), cle); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
      await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(150);
      const r = await piloter(p, { jeu, stop: 6, reac: 300, reac2: 250, sig: 20, err: .01, seed: 1 });
      const fin = await p.evaluate(() => (document.querySelector(".sem-ov .sem-envoi") || {}).innerText || "");
      ok(r.fin > 0 && /Aperçu : rien n'est envoyé/.test(fin), "aperçu · " + jeu + " : jouable jusqu'au bout, « rien n'est envoyé ni gardé »", { r, fin });
    }
    const S = sombre ? "-sombre" : "";
    const moments = [["202704-1", { jeu: "pont", n: 0, quand: "montre" }, "5-pont-retiens"], ["202704-1", { jeu: "pont", n: 0, quand: "faute" }, "5-pont-faute"], ["202704-1", { jeu: "pont", n: 5, quand: "montre" }, "5-pont-4-colonnes"],
      ["202704-1", { jeu: "pont", n: 3, quand: "balrog" }, "5-pont-balrog"], ["202704-1", { jeu: "pont", n: 12, quand: "montre", vies: 1 }, "5-pont-long-5-colonnes"], ["202704-1", { jeu: "pont", n: 12, quand: "traverse" }, "5-pont-5-colonnes-traverse"], ["202704-1", { jeu: "pont", n: 6, quand: "feu", vies: 1 }, "5-pont-feu"],
      ["202708-1", { jeu: "fleches", k: 2, dans: 300, fige: true }, "5-fleches-fige"], ["202708-1", { jeu: "fleches", k: 9, dans: 900 }, "5-fleches-zigzag"], ["202708-1", { jeu: "fleches", k: 9, gros: true, dans: 300 }, "5-fleches-olifant"], ["202708-1", { jeu: "fleches", rafale: true, dans: 0 }, "5-fleches-rafale"]];
    for (const [cle, o, nom] of moments) {
      await p.evaluate(c => ouvrirSemaine(c, { apercu: true }), cle); await p.waitForSelector(".sem-ov .pj-regles", { timeout: 8000 });
      await p.click(".sem-ov [data-semj='go']"); await p.waitForTimeout(200);
      await Promise.race([avancerVers(p, o), new Promise((x, ko) => setTimeout(() => ko(new Error("moment « " + nom + " » : bloqué")), 20000))]); await p.waitForTimeout(80);
      await p.locator(".sem-ov canvas").screenshot({ path: DOSSIER + "/" + nom + S + ".png" });
      if (nom === "5-pont-balrog") { const vb = await balrogVu(p); ok(vb.ok, "pont (" + (sombre ? "sombre" : "clair") + ") : le Balrog se voit en entier sous le pont (" + vb.band + " points), ne recouvre aucune dalle (" + vb.dalles + " points changés) ni le voyageur (" + vb.voy + ")", vb); }
    }
    const loc = await p.evaluate(() => ({ r: localStorage.getItem("versus.semRecords"), f: localStorage.getItem("versus.semFantomes"), q: localStorage.getItem("versus.semFile") }));
    ok(!req.length && !loc.r && !loc.f && !loc.q, "aperçu admin (" + (sombre ? "sombre" : "clair") + ") : AUCUNE requête « semaine », rien gardé sur l'appareil", { req: req.length, loc });
    ok(!err.length, "aperçu admin (" + (sombre ? "sombre" : "clair") + ") : 0 erreur JS", err); await ctx.close(); }
  await b.close();

  /* ================= 6 · la difficulté monte (20 parties de robots par niveau, les robots de outils/tester-semaine.js) ================= */
  { const MP = sb.VS_PJ.pont.moteur(), MF = sb.VS_PJ.fleches.moteur();
    console.log("   pont · ponts 1, 5, 9, 13, 21 : rangs " + [0, 4, 8, 12, 20].map(n => MP.rangs(n)).join(", ") + " · colonnes " + [0, 4, 8, 12, 20].map(n => MP.cols(n)).join(", ") + " · ms par dalle montrée " + [0, 4, 8, 12, 20].map(n => MP.pas(n)).join(", ") + " · Balrog (ms par rang) " + [3, 8, 13, 20].map(n => MP.rythme(n)).join(", "));
    console.log("   flèches · après 0, 10, 20, 30 tirs au but : ms d'un aller ① " + [0, 10, 20, 30].map(k => MF.balH(k)).join(", ") + " · ② " + [0, 10, 20, 30].map(k => MF.balV(k)).join(", ") + " · orques px/s " + [0, 10, 20, 30].map(k => MF.vitesse(k)).join(", ") + " · ms entre deux " + [0, 10, 20, 30].map(k => MF.cadence(k)).join(", "));
    ok(MP.rangs(20) > 2 * MP.rangs(0) && MP.pas(0) > 2 * MP.pas(20) && MF.balH(0) > 2 * MF.balH(40) && MF.cadence(0) > 2 * MF.cadence(60) && MF.zigzag(0) === 0 && MF.zigzag(20) > 0, "la montée : ponts plus longs et montrés plus vite ; lignes plus vives, orques plus nombreux et qui zigzaguent");
    // les mots identiques entre les règles et les bulles
    const regle = s => (s.match(/regles: \[([\s\S]*?)\]/) || [])[1] || "";
    ok(/Retiens les dalles/i.test(app.p) && /retiens le chemin/i.test(regle(app.p)) && /Mauvaise dalle = −1 ❤️/.test(regle(app.p)) && /Mauvaise dalle = −1 ❤️/.test(app.p.split("pjEnregistrer")[0]) && /s'effondre derrière toi/.test(regle(app.p)) && /s'effondre derrière toi/.test(app.p.split("pjEnregistrer")[0]),
      "pont : les mêmes mots dans les règles et les bulles (retiens, « Mauvaise dalle = −1 ❤️ », « s'effondre derrière toi »)");
    ok(/Touche n'importe où/.test(regle(app.f)) && /Touche n'importe où/.test(app.f.split("pjEnregistrer")[0]) && /ligne d'or/.test(app.f.split("pjEnregistrer")[0]) && /rafale de 3 flèches offertes/.test(regle(app.f)) && /rafale de 3 flèches offertes/.test(app.f.split("pjEnregistrer")[0]) && /jauge/.test(regle(app.f)) && /jauge/.test(app.f.split("pjEnregistrer")[0]),
      "flèches : les mêmes mots dans les règles et les bulles (« Touche n'importe où », « ligne d'or », « rafale de 3 flèches offertes », la jauge de l'olifant)");
    const st = (bot, gr, o) => { const l = []; for (let s = 1; s <= 20; s++) l.push(bot(gr, Object.assign({ seed: s }, o)).fin / 1000); l.sort((a, b) => a - b); return Math.round(l[10]); };
    const d = { pDeb: st(X.botPont, G1, { err: .06, reac: 900 }), pMoy: st(X.botPont, G1, { err: .03, reac: 650 }), pBon: st(X.botPont, G1, { err: .008, reac: 480 }),
      fDeb: st(X.botFleches, G2ref, { sig: 70, reac: 500, reac2: 350 }), fMoy: st(X.botFleches, G2ref, { sig: 36, reac: 400, reac2: 300 }), fBon: st(X.botFleches, G2ref, { sig: 14, reac: 260, reac2: 250 }) };
    console.log("   durées médianes (s) sur 20 parties : pont débutant " + d.pDeb + ", moyen " + d.pMoy + ", bon " + d.pBon + " · flèches débutant " + d.fDeb + ", moyen " + d.fMoy + ", bon " + d.fBon);
    const R = (a, b, c) => a >= 28 && a <= 50 && b >= 48 && b <= 70 && c >= 82 && c <= 122;   // rythme demandé par Théo (05/12/2026) : ~30-40 s, ~50-65 s, ~85-110 s (tolérance 28-50, 48-70, 82-122)
    const RP = (a, b, c) => a >= 40 && a <= 75 && b >= 60 && b <= 100 && c >= 100 && c <= 160;   // le pont, rééquilibré (Théo, 12/12/2026) : il dure plus longtemps
    ok(RP(d.pDeb, d.pMoy, d.pBon) && R(d.fDeb, d.fMoy, d.fBon), "durées : pont (équilibre du 12/12/2026) débutant ~40-75 s, moyen ~1 min-1 min 40, bon ~1 min 40-2 min 40 ; flèches : débutant ~30-40 s, moyen ~50-65 s, bon ~85-110 s", d);
    { // 🏹 la rafale donne toujours ses 3 flèches (tout de suite, ou en réserve sur les ennemis qui entrent ensuite)
      let nr = 0, imm = 0, res = 0, pend = 0, bad = [];
      for (const o of [{ sig: 36, reac: 400, reac2: 300 }, { sig: 14, reac: 260, reac2: 250 }]) for (let k = 1; k <= 20; k++) {
        const q = X.botFleches(G2ref, Object.assign({ seed: k, ev: true }, o)), ev = q.E.ev; let att = 0, bon = true;
        for (let i = 0; i < ev.length; i++) { const e = ev[i];
          if (e.k === "rafale") { nr++; imm += e.cibles.length; att += 3 - e.cibles.length; }
          else if (e.k === "entre" && att > 0) { const n = ev[i + 1]; if (!n || n.k !== "reserve" || n.id !== e.id) bon = false; else { att--; res++; } } }
        if (!bon || att !== q.E.reserve) bad.push(k); pend += att; }
      ok(nr > 40 && !bad.length && imm + res + pend === 3 * nr, "flèches : sur 40 parties de robots, chaque rafale donne ses 3 flèches (" + nr + " rafales : " + imm + " tout de suite, " + res + " sur les ennemis suivants, " + pend + " en attente à la fin)", { nr, imm, res, pend, bad }); }
    const pp = X.botPont(G1, { err: 0, reac: 300, seed: 1 }), fp = X.botFleches(G2ref, { sig: 0, reac: 150, reac2: 150, seed: 1 });
    ok(pp.fini && fp.fini, "un robot parfait finit lui aussi par perdre : pont " + pp.score + " ponts en " + Math.round(pp.fin / 1000) + " s, flèches " + fp.score + " points en " + Math.round(fp.fin / 1000) + " s (le score ne file pas à l'infini)"); }

  console.log("\nCaptures : " + DOSSIER);
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI");
  process.exit(ko.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
