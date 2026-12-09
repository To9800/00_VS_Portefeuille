/* Outil (Théo, 04/12/2026) · 🏆 VERSUS AWARDS : les photos fixes des cartes (2D et 🚁 Hélico 3D) pour les duels du vote du 25/12/2027.
   Des photos plutôt que la 3D en direct : deux cartes côte à côte, dix duels de suite, sans faire chauffer le téléphone.
   Prend chaque circuit de la galerie admin (ouvrirCircuits2027), en 2D puis en 3D, et écrit img/awards/<circuit>-2d.webp et -3d.webp (960 × 600).
   À relancer si une carte change avant décembre 2027. Fausses données (serveur Google intercepté).
   Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/photos-awards.js  (PORT=…)
   La photo d'un grand jeu (Awards et carte du grand jeu, 640 × 400) : node outils-tests/photos-awards.js jeu 202706 (voir PHOTOS_JEUX : 202706, 202707, 202708, 202709, 202710, 202711). */
const { chromium } = require("playwright"); const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const PORT = process.env.PORT || 8771, OUT = path.join(__dirname, "..", "img", "awards"), TMP = path.join(require("os").tmpdir(), "versus-awards"); fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(TMP, { recursive: true });
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, d, val, r) => [k, d, [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = { ok: true, version: 108, genere: "2026-12-04T10:00:00", majTexte: "", enveloppes: ["Portefeuille"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202611, "2026-11-28", 1000, .004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202611, .005]], resume: [], dateComparaison: null, tauxSansRisque: .03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [],
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null,
  session: { role: "admin", nom: "Théo" }, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} };
/** 🚀 la photo d'un grand jeu (Awards + carte du grand jeu) : node outils-tests/photos-awards.js jeu 202706 → img/awards/jeu-202706.webp (640 × 400).
 *  Le jeu est ouvert en aperçu (rien n'est envoyé), en plein combat, joué par son pilote automatique ; on cadre le croiseur et le chasseur. */
const PHOTOS_JEUX = {
  202706: { js: "js/26-croiseur.js", async faire(p) {
    await p.evaluate(() => { window.CR_SON_OFF = true; window.__CROISEUR_SANS_ENVOI = true; window.__CROISEUR_C = { type: "croiseur", contenu: { ico: "🚀", titre: "L'assaut du croiseur" }, etat: { scene: { palier: 0 } } }; ouvrirCroiseur(); document.querySelector(".cr-go").click(); });
    await p.addStyleTag({ content: ".cr-hud,.cr-prog,.cr-msg{display:none!important}" });
    await p.evaluate(() => { const J = __CR(); __CR_ALLER(117.2); J.S.vies = 99; J.sansGarde = true; let k = 0; J.auto = S => { k++; return [Math.round(180 + 70 * Math.sin(k / 50)), 254]; }; });
    await p.waitForTimeout(2300);
    return p.evaluate(() => { const J = __CR(), w = 360 * J.s; return { x: J.ox, y: J.oy + 52 * J.s, width: w, height: w / 1.6 }; }); } },
  /* 🍳 le coup de feu : en plein service (graine fixe), la plaque du guide et ses 3 étoiles à gagner, 4 tickets au passe dont un doré et un client pressé, joués par le pilote « moyen » */
  202707: { js: "js/27-coup-de-feu.js", async faire(p) {
    await p.evaluate(() => { window.CF_SON_OFF = true; window.__CF_SANS_ENVOI = true; window.__CF_C = { type: "coupdefeu", contenu: { ico: "🍳", titre: "Le coup de feu" }, etat: { scene: { palier: 0 } } }; ouvrirCoupDeFeu(); document.querySelector(".cf-go").click(); });
    await p.addStyleTag({ content: ".cf-hud,.cf-l2,.cf-msg{display:none!important}" });
    await p.evaluate(() => { const J = __CF(); J.S.g = __CF_MOTEUR.semer("photo"); __CF_ALLER(60); J.S.vies = 99; __CF_PILOTE("moyen", 4); });
    await p.waitForFunction(() => { const S = __CF().S; return S.places.filter(Boolean).length >= 4 && S.ass.length >= 2 && S.places.some(c => c && c.dore) && S.places.some(c => c && c.vip); }, null, { timeout: 60000, polling: 50 });
    await p.evaluate(() => __CF_PILOTE(null)); await p.waitForTimeout(400);
    return p.evaluate(() => { const J = __CF(), w = 360 * J.s; return { x: J.ox, y: J.oy - 66 * J.s, width: w, height: w / 1.6 }; }); } },
  /* 🔦 la fuite : dans la nuit noire (graine fixe), la lampe allumée fait fuir la créature du couloir du coureur, les autres attendent dans le noir */
  202708: { js: "js/28-fuite.js", async faire(p) {
    await p.evaluate(() => { window.FU_SON_OFF = true; window.__FU_SANS_ENVOI = true; window.__FU_C = { type: "fuite", contenu: { ico: "🔦", titre: "La fuite" }, etat: { scene: { palier: 2 } } }; ouvrirFuite(); document.querySelector(".fu-go").click(); });
    await p.addStyleTag({ content: ".fu-hud,.fu-msg,.fu-ap{display:none!important}" });
    await p.evaluate(() => { const J = __FU(), M = __FU_MOTEUR; J.S.g = M.semer("photo"); __FU_ALLER(25); J.S.vies = 99; __FU_PILOTE("parfait", 3); const a = J.auto;
      J.auto = S => { S.pile = 100; const g = a(S); if (g === M.G_ETEINT) return -1; if (!S.lampe) return M.G_ALLUME; return g; }; });
    await p.waitForFunction(() => { const S = __FU().S; return S.noir && !S.envers && S.lampe && S.obj.some(o => o.k === "c" && o.st === 1 && S.t - o.t1 > 14 && S.t - o.t1 < 30) && S.obj.filter(o => o.k === "c" && !o.st && o.d > 0 && o.d < 420 * 16).length >= 2; }, null, { timeout: 60000, polling: 16 });
    await p.evaluate(() => { const J = __FU(); J.auto = () => -1; J.pause = true; }); await p.waitForTimeout(300);
    return p.evaluate(() => { const J = __FU(), w = 360 * J.s; return { x: J.ox, y: J.oy + 272 * J.s, width: w, height: w / 1.6 }; }); } },
  /* ⛵ la traversée : une scène posée (comme une affiche) dans le détroit : la galère voile hissée, un tourbillon de Charybde, le rocher des Sirènes et leur chant,
     un rocher du Cyclope qui tombe (son ombre et son cercle), les écueils ; la mer vient du vrai moteur (graine fixe), le jeu est arrêté pour la photo */
  202709: { js: "js/29-traversee.js", async faire(p) {
    await p.evaluate(() => { window.TR_SON_OFF = true; window.__TR_SANS_ENVOI = true; window.__TR_C = { type: "traversee", contenu: { ico: "⛵", titre: "La traversée" }, etat: { scene: { palier: 0 } } }; ouvrirTraversee(); document.querySelector(".tr-go").click(); });
    await p.addStyleTag({ content: ".tr-hud,.tr-l2,.tr-msg{display:none!important}" });
    await p.evaluate(() => { const J = __TR(); J.S.g = __TR_MOTEUR.semer("photo"); __TR_ILE(13); J.S.vies = 99; J.touche = true; __TR_PILOTE("parfait", 4); });
    await p.waitForTimeout(1500);
    await p.evaluate(() => { const J = __TR(), S = J.S, M = __TR_MOTEUR, U = M.U, px = (x, dy) => ({ x: x * U, y: S.y + dy * U });
      J.etat = "photo"; J.auto = null; J.doigt = false; S.doigt = 1; S.inv = 0; S.x = 176 * U; S.dx = -2 * U; S.tirs = []; S.vent = null; J.sillage = []; J.flots = []; for (const q of J.parts) q.v = 0;
      S.ob = S.ob.filter(o => o.k === "roc" && (o.y < S.y - 30 * U || o.y > S.y + 220 * U || Math.abs(o.x / U - 176) > 150) && !(o.x / U < 140 && o.y > S.y + 60 * U && o.y < S.y + 220 * U) && !(o.x / U > 280 && o.y > S.y + 100 * U && o.y < S.y + 220 * U));
      const T = px(84, 150), R = px(334, 118), I = px(-60, -10); S.ob.push(Object.assign(T, { k: "tourb", r: 20 * U }), Object.assign(R, { k: "sirene", r: 26 * U, cote: 1 }), Object.assign(I, { k: "ile", n: 6, r: 118 * U }));
      [[150, 205, 13], [246, 150, 15], [286, 196, 12], [112, 40, 14], [300, 40, 17]].forEach(([x, dy, r]) => S.ob.push(Object.assign(px(x, dy), { k: "roc", r: r * U })));
      S.plans[S.iles] = Object.assign({}, S.plans[S.iles], { sir: { y0: S.y + 40 * U, y1: S.y + 400 * U, cote: 1, f: 30 } });
      S.tirs = [{ x: 200 * U, y: S.y + 60 * U, t0: S.t - 50, t1: S.t + 9, r: 16 * U, cote: 1 }]; S.cyT = S.t + 400; });
    await p.waitForTimeout(500);
    return p.evaluate(() => { const J = __TR(), w = 360 * J.s; return { x: J.ox, y: J.oy + 282 * J.s, width: w, height: w / 1.6 }; }); } },
  /* 🍬 la chaîne de la chocolaterie : en pleine vague (graine fixe), les 4 boîtes de couleur, les aiguillages dorés et leurs flèches, plusieurs bonbons dans les tubes dont un doré */
  202710: { js: "js/29-chocolaterie.js", async faire(p) {
    await p.evaluate(() => { window.CHO_SON_OFF = true; window.__CHO_SANS_ENVOI = true; window.__CHO_C = { type: "chocolaterie", contenu: { ico: "🍬", titre: "La chaîne à bonbons" }, etat: { scene: { palier: 2 } } }; ouvrirChocolaterie(); document.querySelector(".cho-go").click(); });
    await p.addStyleTag({ content: ".cho-hud,.cho-msg,.gj-ap-jeu{display:none!important}" });
    await p.evaluate(() => { const J = __CHO(), M = __CHO_MOTEUR; J.S.g = M.semer("photo"); __CHO_ALLER(80); J.S.vies = 99; __CHO_PILOTE("parfait", 3); const a = J.auto; J.auto = S => { if (S.suiv && !S.bonbons.some(b => b.k === 1 && !b.st)) S.suiv.k = 1; return a(S); }; });
    await p.waitForFunction(() => { const S = __CHO().S, M = __CHO_MOTEUR, L = S.bonbons.filter(b => !b.st && b.d > M.LA - 40 * 16);
      return L.filter(b => b.k !== 1 && b.d > M.LAB - 40 * 16).length >= 1 && L.some(b => b.k === 1 && b.d > M.LAB + 10 * 16 && b.d < M.LT - 25 * 16); }, null, { timeout: 150000, polling: 16 });
    await p.evaluate(() => { const J = __CHO(); J.auto = () => -1; J.pause = true; J.flots = []; }); await p.waitForTimeout(300);
    return p.evaluate(() => { const J = __CHO(), w = 360 * J.s; return { x: J.ox, y: J.oy + 386 * J.s, width: w, height: w / 1.6 }; }); } },
  /* 🪝 le grappin : le coureur file au bout de son câble par-dessus la tête d'un Titan, l'anneau suivant brille, le grand Mur (2 pans rebouchés) au fond */
  202711: { js: "js/31-grappin.js", vue: { width: 640, height: 900 }, async faire(p) {
    await p.evaluate(() => { window.GRP_SON_OFF = true; window.__GRP_SANS_ENVOI = true; window.__GRP_C = { type: "grappin", contenu: { ico: "🪝", titre: "Le grappin" }, etat: { scene: { palier: 2 } } }; ouvrirGrappin(); document.querySelector(".grp-go").click(); });
    await p.addStyleTag({ content: ".grp-hud,.grp-msg,.grp-ap,.grp-x{display:none!important}" });
    await p.evaluate(() => { const J = __GRP(); __GRP_ALLER(12); J.S.vies = 99; __GRP_PILOTE("parfait", 3); });
    // le moment : accroché, un Titan juste devant (sa tête sous le câble), l'anneau visé encore devant
    await p.waitForFunction(() => { const J = __GRP(), S = J.S, M = __GRP_MOTEUR, FX = M.FX; if (S.acc < 0 || S.inv > 0) return false; const A = M.P.acc[S.acc];
      return M.P.titans.some(T => T.x - S.x > 50 * FX && T.x - S.x < 110 * FX && A.x > T.x + 30 * FX && S.y < T.haut - 30 * FX); }, null, { timeout: 90000, polling: 16 });
    await p.evaluate(() => { const J = __GRP(); J.auto = () => -1; J.pause = true; J.flots.length = 0; for (const q of J.parts) q.v = 0; }); await p.waitForTimeout(400);
    return p.evaluate(() => { const J = __GRP(), S = J.S, M = __GRP_MOTEUR, FX = M.FX, s = J.s, W = innerWidth, h = W / 1.6, Y0 = 630 - innerHeight / s + J.camY;
      const T = M.P.titans.find(T => T.x - S.x > 40 * FX && T.x - S.x < 120 * FX), A = M.P.acc[S.acc], haut = Math.min(A.y / FX, S.y / FX - 44) - 18, bas = (T.haut + T.w * 1.5) / FX + 10, cy = ((haut + bas) / 2 - Y0) * s;
      return { x: 0, y: Math.max(0, Math.round(cy - h * .5)), width: W, height: h }; }); } }
};
async function photoJeu(b, mois) {
  const J = PHOTOS_JEUX[mois]; if (!J) throw new Error("pas de photo prévue pour " + mois);
  const ctx = await b.newContext({ viewport: J.vue || { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: "block" }), p = await ctx.newPage(), err = [];   // (J.vue : une fenêtre plus large pour voir plus de décor)
  p.on("pageerror", e => err.push(e.message));
  await p.route("https://script.google.com/**", r => r.fulfill({ contentType: "application/json", body: JSON.stringify(donnees) }));
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForTimeout(1500);
  await p.addScriptTag({ url: "http://localhost:" + PORT + "/" + J.js });
  const clip = await J.faire(p), png = path.join(TMP, "jeu-" + mois + ".png"), webp = path.join(OUT, "jeu-" + mois + ".webp");
  await p.screenshot({ path: png, clip });
  execFileSync("python3", ["-I", "-c", "import sys;from PIL import Image;Image.open(sys.argv[1]).convert('RGB').resize((640,400),Image.LANCZOS).save(sys.argv[2],'WEBP',quality=80,method=6)", png, webp]);
  console.log("✓ jeu " + mois + " (" + Math.round(fs.statSync(webp).size / 1024) + " Ko)" + (err.length ? " ⚠ " + err.slice(0, 2).join(" | ") : ""));
  await ctx.close();
}
(async () => {
  if (process.argv[2] === "jeu") { const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }); await photoJeu(b, +process.argv[3]); await b.close(); return; }
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const ctx = await b.newContext({ viewport: { width: 1000, height: 900 }, serviceWorkers: "block" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message));
  await p.clock.setFixedTime(new Date("2026-12-04T10:00:00"));
  await p.route("https://script.google.com/**", r => r.fulfill({ contentType: "application/json", body: JSON.stringify(donnees) }));
  await p.addInitScript(() => { ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.saison1", "versus.q3dAffichette", "versus.ecurieTeaser"].forEach(k => localStorage.setItem(k, "1"));
    localStorage.setItem("versus.cle", "x"); sessionStorage.setItem("versus.adminOn", "1"); window.VER_SON_OFF = true; });
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes && window.Piste, null, { timeout: 20000 }); await p.waitForTimeout(1500);
  await p.addStyleTag({ content: ".circ-gal .cg-scene{width:960px!important;height:600px!important;max-width:none!important} .circ-gal .rg-c{max-width:none!important;width:1000px!important} .cg-rendu{width:960px!important;height:600px!important}" });
  const liste = await p.evaluate(() => ["abudhabi"].concat(CAL_GP));
  for (const ci of liste) for (const vue of ["2d", "3d"]) {
    await p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles, .ba, .mj-rev, .nvs, .bulle-portrait, .av-ov").forEach(x => x.remove()));
    await p.evaluate(([ci, vue]) => { ouvrirCircuits2027(ci); const o = document.querySelector(".circ-gal"); o.querySelector('[data-cgv="' + vue + '"]').click(); }, [ci, vue]);
    await p.waitForTimeout(vue === "3d" ? 9000 : 2500);
    const el = await p.$(".circ-gal .cg-scene"), png = path.join(TMP, ci + "-" + vue + ".png");
    await el.screenshot({ path: png });
    execFileSync("python3", ["-I", "-c", "import sys;from PIL import Image;Image.open(sys.argv[1]).convert('RGB').resize((960,600)).save(sys.argv[2],'WEBP',quality=78,method=6)", png, path.join(OUT, ci + "-" + vue + ".webp")]);
    console.log("✓ " + ci + " " + vue + " (" + Math.round(fs.statSync(path.join(OUT, ci + "-" + vue + ".webp")).size / 1024) + " Ko)");
    await p.evaluate(() => { const x = document.querySelector(".circ-gal .rg-x"); if (x) x.click(); });
  }
  console.log(err.length ? "⚠ erreurs : " + err.slice(0, 3).join(" | ") : "0 erreur JS"); await b.close();
})();
