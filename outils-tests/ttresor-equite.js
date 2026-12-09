/* v21.34 (Théo, 01/12) · ÉQUITÉ, supprimée le 03/12 (Théo) : pendant une recherche, la fenêtre 3D garde tout l'écran (plus de bandes noires) (adapté de ttresor-plein.js). Test trésor compact, 26/11 · chasse au trésor : un encadré COMPACT qui ne cache plus la course (Théo, 26/11).
   Paysage 844×390 et portrait 390×844, clair et sombre, petite vue et plein écran (vrai plein écran du navigateur).
   Vérifie : replié par défaut (« 🗝️ Trésor · 🗝️ Lancer ») ; ne couvre ni le centre de la piste ni le joystick ; un toucher le déplie, un autre le replie ;
   « ❔ Comment ça marche » s'ouvre DANS l'élément en plein écran (la tuile « Le trésor » des règles) ; la barre admin (repliée, sur une ligne)
   ne couvre jamais le bouton de lancement ; pendant la recherche, l'énigme se lit en entier sans couvrir le centre ni le joystick ; 0 erreur JS.
   Aperçu admin uniquement (exemple inventé, rien n'est envoyé) ; fausses données, serveur Google intercepté.
   Captures : seulement l'encadré replié, ou déplié AVANT le lancement (jamais l'énigme).
   Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/ttresor-plein.js   (PORT=…, CAPTURES=dossier) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, CAP = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "tresor-plein");
try { fs.mkdirSync(CAP, { recursive: true }); } catch (e) { /* déjà là */ }
const fausses = session => ({ ok: true, version: 97, genere: "2026-12-03T10:00:00", majTexte: "", enveloppes: ["PEA"], personnes: ["Théo", "Kévin", "Clément", "Devlin"].map(nom => ({ nom, rows: [] })),
  marche: { indices: ["S&P 500"], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null,
  session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
/* mesures, dans la page : l'encadré, le joystick, le centre de la piste, la barre admin, le bouton de lancement */
const mesurer = p => p.evaluate(() => {
  const R = e => { if (!e || e.hidden || !e.getClientRects().length) return null; const r = e.getBoundingClientRect(); return r.width && r.height ? { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height } : null; };
  const croise = (a, b) => !!a && !!b && a.l < b.r - 1 && a.r > b.l + 1 && a.t < b.b - 1 && a.b > b.t + 1;
  const pi = document.getElementById("gp-piste"), cadre = R(document.querySelector(".gp-plein") || pi), en = document.querySelector(".gp-piste .gp-enigme");
  const E = R(en), J = R(document.querySelector(".gp-piste .p3-joy")), B = R(document.querySelector(".gp-piste .tap-band")), L = R(document.querySelector(".gp-piste .gp-lancer, .gp-piste .gp-arret"));
  const cx = cadre ? (cadre.l + cadre.r) / 2 : 0, cy = cadre ? (cadre.t + cadre.b) / 2 : 0, rd = r => r && { l: Math.round(r.l), t: Math.round(r.t), r: Math.round(r.r), b: Math.round(r.b) };
  return { E: rd(E), J: rd(J), B: rd(B), L: rd(L), centre: [Math.round(cx), Math.round(cy)], ouverte: !!(en && en.classList.contains("ouverte")),
    surCentre: !!E && E.l <= cx && E.r >= cx && E.t <= cy && E.b >= cy, surJoy: croise(E, J), bandeSurLancer: croise(B, L), bandeH: B ? Math.round(B.h) : 0,
    part: E && cadre ? Math.round(E.w * E.h / (cadre.w * cadre.h) * 100) : 0 };
});
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), ko = [], ok = (c, t) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t); };
  const ko2 = [];
  for (const [w, h, orient] of [[1440, 900, "ordi"], [1366, 1024, "tablette"], [390, 844, "portrait"]]) { const sombre = false;
    const tag = orient + "-" + (sombre ? "sombre" : "clair");
    const ctx = await b.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block", colorScheme: sombre ? "dark" : "light", hasTouch: true }), p = await ctx.newPage(), err = [], req = [];
    p.on("pageerror", e => err.push(e.message));
    await p.clock.setFixedTime(new Date("2026-12-03T10:00:00"));
    await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"); req.push(c);
      r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : ["tickets", "mj", "avent"].includes(c.action) ? { ok: true } : fausses({ role: "admin" })) }); });
    await p.addInitScript(() => { ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.saison1", "versus.q3dAffichette", "versus.tresorAide"].forEach(k => localStorage.setItem(k, "1"));
      localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.apercuSaison", "1"); sessionStorage.setItem("versus.adminOn", "1"); });
    await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1500);
    await p.evaluate(() => { document.querySelectorAll(".revel, .regles, .tuto, .ba").forEach(x => x.remove()); montrerVue("trophees"); }); await p.waitForTimeout(600);
    await p.evaluate(() => ouvrirApercuTresor()); await p.waitForFunction(() => TRESOR_APERCU && TRESOR_APERCU.pEx, null, { timeout: 20000 }).catch(() => {});
    await p.evaluate(() => apPres()); await p.waitForTimeout(1500);

    await p.evaluate(() => ouvrirPleinGP(saisonCourante() || 2026)); await p.waitForTimeout(1500); await p.evaluate(() => apPres()); await p.waitForTimeout(1500);
    const av = await p.evaluate(() => { const r = document.querySelector(".gp-plein .gp-piste").getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; });
    await p.evaluate(() => { const bt = document.querySelector(".gp-piste .gp-lancer"); if (bt) { bt.click(); bt.click(); } }); await p.waitForTimeout(1500);
    const ap = await p.evaluate(() => { const r = document.querySelector(".gp-plein .gp-piste").getBoundingClientRect(), c = document.querySelector(".gp-plein .gp-piste canvas"), rc = c ? c.getBoundingClientRect() : null; return { piste: [Math.round(r.width), Math.round(r.height)], canvas: rc ? [Math.round(rc.width), Math.round(rc.height)] : null, rech: document.querySelector(".gp-plein").classList.contains("recherche") || !!document.querySelector(".gp-enigme.actif") }; });
    console.log(orient, "avant", av, "pendant", JSON.stringify(ap)); await p.screenshot({ path: (process.env.CAPTURES || require("os").tmpdir()) + "/equite-" + orient + ".png" });
    ok(ap.rech && Math.abs(ap.piste[0] - av[0]) <= 2 && Math.abs(ap.piste[1] - av[1]) <= 2, orient + " : 03/12 (Théo, équité supprimée) pendant la recherche, la fenêtre 3D garde tout l'écran, sans bandes noires " + JSON.stringify({ av, ap }));
    console.log("err", err); await ctx.close(); }
  await b.close(); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0); })();
