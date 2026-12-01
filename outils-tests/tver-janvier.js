/* Test v21.42 (Théo, 01/12/2026) · 🪱 le ver, mini-jeu de JANVIER 2027 pour tout le monde (serveur V108) + les fantômes des amis :
   1. décembre 2026, un joueur : rien du ver (ni fichier chargé, ni entrée) ;
   2. janvier 2027, un joueur (Kévin) : la carte du mini-jeu (type « ver ») avec « Chevaucher le ver », l'entrée du Podium pour tous, la pastille tant qu'il n'a pas couru ;
   3. un toucher ouvre la vraie 3D ; le fantôme de Clément (envoyé par le serveur) court avec son nom ; à l'arrivée, le chrono part AVEC le chemin du tour
      (format accepté par le serveur V108), puis la carte du mini-jeu est redemandée ; 4. codage du chemin : aller-retour fidèle ; 0 erreur JS.
   Fausses données (serveur Google intercepté). Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/tver-janvier.js  (PORT=…, CAPTURES=…) */
const { chromium } = require("playwright"); const os = require("os"), path = require("path"), OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "ver-janvier"); require("fs").mkdirSync(OUT, { recursive: true });
const PORT = process.env.PORT || 8771;
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"], ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = { ok: true, version: 108, genere: "2027-01-05T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA"], personnes: NOMS.map(n => ({ nom: n, rows: [ligne(202611, 990, .01), ligne(202612, 1000, .004)] })),
  marche: { indices: ["S&P 500"], mois: [[202611, .01], [202612, .005]], resume: [], dateComparaison: null, tauxSansRisque: .03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {},
  pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session: { role: "perso", nom: "Kévin" }, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} };
const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const cheminClement = () => { let c = ""; for (let i = 0; i < 500; i++) c += B64[14] + B64[42]; return c; };   // 14 pas de 0,5 m toutes les 0,2 s (35 m/s), un peu à droite
const etatMJ = (fait, tableau) => ({ ok: true, ouvert: true, aujourdhui: 20270105, calendrier: [{ mois: 202701, ouvert: true, id: "ver", univers: "silverstone", ico: "🪱", titre: "EXEMPLE" }],
  courant: { mois: 202701, id: "ver", univers: "silverstone", type: "ver", contenu: { ico: "🪱", titre: "EXEMPLE", but: "Ton but : EXEMPLE", regle: ["EXEMPLE"], recompense: "EXEMPLE" },
    recompense: { trophee: { ico: "🪱", nom: "EXEMPLE" }, titre: "EXEMPLE", objet: ["plaque", "epice"] },
    etat: { fait, jour: 5, scene: {}, ligne: ["EXEMPLE"], compteurs: [{ ico: "⏱️", lib: "EXEMPLE", val: "—" }],
      commun: { ico: "👹", lib: "EXEMPLE", val: 125, objectif: 600, reussi: false }, tableau } }, finis: [] });
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d))); };
async function ouvrir(b, quand, w, h) {
  const ctx = await b.newContext({ viewport: { width: w || 390, height: h || 844 }, serviceWorkers: "block", hasTouch: true }), p = await ctx.newPage(), err = [], recus = { coups: [], mj: 0, fant: 0, verjs: 0 };
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error") err.push(m.text()); });
  p.on("request", r => { if (/12-ver\.js/.test(r.url())) recus.verjs++; });
  await p.clock.setFixedTime(new Date(quand));
  let fait = false;
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"), rep = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    if (c.action === "mj") { recus.mj++; return rep(c.op === "etat" ? etatMJ(fait, [{ nom: "Clément", val: 75, txt: "1:15,0 · ⚔️ 125" }].concat(fait ? [{ nom: "Kévin", val: 70, txt: "1:10,0" }] : [])) : { ok: false }); }
    if (c.action === "ver") { if (c.op === "coup") { recus.coups.push(c); fait = true; } if (c.fantomes) recus.fant++;
      return rep({ ok: true, mois: 202701, pvMax: 600, pv: 475, battu: false, coups: NOMS.map(n => ({ nom: n, t: n === "Clément" ? 75 : null, d: n === "Clément" ? 125 : 0 })), fantomes: c.fantomes ? [{ nom: "Clément", t: 75, dt: .2, c: cheminClement() }, { nom: "Kévin", t: 99, dt: .2, c: cheminClement() }] : undefined }); }
    if (c.action === "tresors") return rep({ ok: true, tresors: [], trouves: [], total: 0 });
    rep(c.action === "tickets" || c.action === "avent" ? { ok: true } : donnees); });
  await p.addInitScript(() => { ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.q3dAffichette", "versus.ecurieTeaser", "versus.saison1", "versus.portraitOu"].forEach(k => localStorage.setItem(k, "1")); localStorage.setItem("versus.cle", "x"); window.VER_SON_OFF = true; });
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(2500);
  await p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles, .ba, .mj-rev, .nvs, .ere-voile").forEach(x => x.remove()));
  return { ctx, p, err, recus };
}
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  // 1. décembre 2026 : rien du ver pour un joueur
  { const { ctx, p, err, recus } = await ouvrir(b, "2026-12-05T10:00:00");
    await p.evaluate(() => { allerA("trophees"); }); await p.waitForTimeout(1500);
    ok(recus.verjs === 0 && !(await p.$(".ver-bloc")) && await p.evaluate(() => typeof window.ouvrirVer !== "function"), "décembre 2026, joueur : le fichier du ver n'est pas chargé, aucune entrée", recus);
    ok(!err.length, "décembre : 0 erreur JS", err); await ctx.close(); }
  // 2-3. janvier 2027 : Kévin
  { const { ctx, p, err, recus } = await ouvrir(b, "2027-01-05T10:00:00");
    await p.evaluate(() => { ETAT.podium = "gp"; garder(); allerA("trophees"); rendreTrophees(); }); await p.waitForTimeout(2500);
    await p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles, .ba, .mj-rev, .nvs, .ere-voile").forEach(x => x.remove()));
    const carte = await p.evaluate(() => { const c = document.querySelector(".mj-carte.mj-t-ver:not(.mj-ap)"); return c && { bouton: !!c.querySelector("[data-mj-ver]"), baron: !!c.querySelector(".mj-commun .jauge"), tab: !!c.querySelector(".mj-tab") }; });
    ok(carte && carte.bouton && carte.baron && carte.tab, "janvier 2027 : la carte du mini-jeu « ver » (bouton, jauge de l'objectif commun, tableau)", carte);
    ok(await p.evaluate(() => !!document.querySelector(".onglet[data-vue='trophees'] .mj-pas")), "pas encore couru : la pastille du mini-jeu est là");
    await p.evaluate(() => { const c = document.querySelector(".mj-carte.mj-t-ver"); if (c) c.scrollIntoView({ block: "center" }); }); await p.waitForTimeout(300); await p.screenshot({ path: OUT + "/1-carte.png" });
    ok(recus.verjs >= 1, "le fichier du ver se charge pour un joueur en janvier", recus.verjs);
    await p.evaluate(() => { ETAT.podium = "defis"; garder(); rendreTrophees(); }); await p.waitForTimeout(800);
    const ent = await p.evaluate(() => { const e = document.querySelector("#v-trophees .ver-bloc .ver-entree"); return e && e.textContent; });
    ok(ent && /Mini-jeu du mois/.test(ent) && !/admin/.test(ent), "entrée du Podium pour tous : « Mini-jeu du mois » (plus « admin »)", ent);
    // le jeu
    await p.evaluate(() => { ETAT.podium = "gp"; garder(); rendreTrophees(); }); await p.waitForTimeout(1500);
    await p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles, .ba, .mj-rev, .nvs").forEach(x => x.remove()));
    await p.evaluate(() => document.querySelector(".mj-carte.mj-t-ver [data-mj-ver]").click());
    const tourne = await p.waitForSelector(".ver-tourne.on", { timeout: 8000 }).catch(() => null); if (tourne) await p.click(".ver-tourne button");
    ok(await p.evaluate(() => !!(window.__VER && __VER() && __VER().mode3d)), "un toucher : l'épreuve s'ouvre en vraie 3D");
    ok(recus.fant >= 1, "les fantômes des amis sont demandés au serveur", recus.fant);
    const noms = await p.evaluate(() => [...document.querySelectorAll(".ver-fn")].map(e => e.textContent));
    ok(noms.join() === "👻 Clément", "le fantôme de Clément est là, avec son nom (jamais le mien, même si le serveur l'envoyait)", noms);
    await p.waitForFunction(() => __VER() && __VER().etat === "course", null, { timeout: 60000 }); await p.waitForTimeout(2500);
    await p.evaluate(() => { const J = __VER(); J.tc = 3; J.s = 150 + 15 * 7 - 30; J.hist = []; }); await p.waitForTimeout(2500);
    const vis = await p.evaluate(() => { const e = document.querySelector(".ver-fn"); return e && +getComputedStyle(e).opacity; });
    await p.screenshot({ path: OUT + "/2-fantome.png" });
    ok(vis > 0, "en course, le nom de Clément flotte au-dessus de son fantôme (visible)", vis);
    const rythme = await p.evaluate(async () => { const J = __VER(); J.trace = []; J._tTrace = 0; const t0 = J.tc; await new Promise(r => setTimeout(r, 9000)); return { n: J.trace.length, d: J.tc - t0 }; });
    ok(rythme.d > .5 && Math.abs(rythme.n - (rythme.d / .2 + 1)) <= 1.5, "le chemin garde une position toutes les 0,2 s de course, pile (les fantômes roulent au vrai rythme)", rythme);
    // trace : quelques positions, puis l'arrivée
    await p.evaluate(() => { const J = __VER(); J.trace = Array.from({ length: 300 }, (_, i) => [150 + i * 12, Math.sin(i / 9) * 15]); J.s = J.arrivee - 8; }); await p.waitForFunction(() => __VER() && __VER().etat === "fin", null, { timeout: 20000 }).catch(() => {}); await p.waitForTimeout(2500);
    const c = recus.coups[0] || {};
    ok(recus.coups.length === 1 && c.temps > 0 && c.trace && c.trace.dt >= .2 && c.trace.dt <= 1 && /^[A-Za-z0-9_-]+$/.test(c.trace.c) && c.trace.c.length % 2 === 0 && c.trace.c.length <= 1200, "le chrono part avec le chemin du tour (format du serveur V108)", { n: recus.coups.length, dt: c.trace && c.trace.dt, l: c.trace && c.trace.c.length });
    for (let i = 0; i < 40 && recus.mj < 2; i++) await p.waitForTimeout(250); ok(recus.mj >= 2, "après le tour, la carte du mini-jeu est redemandée au serveur", recus.mj);
    await p.screenshot({ path: OUT + "/3-arrivee.png" });
    await p.evaluate(() => fermerVer()); await p.waitForTimeout(800);
    // codage du chemin
    const rt = await p.evaluate(() => { const T = window.__VER_TRACE, tr = []; let s = 150; for (let i = 0; i < 420; i++) { s += 9 + (i % 7); tr.push([s, Math.sin(i / 20) * 20]); }
      const x = T.coder(tr), y = T.decoder(x); let es = 0, eu = 0; y.forEach((q, i) => { es = Math.max(es, Math.abs(q[0] - tr[i][0])); eu = Math.max(eu, Math.abs(q[1] - tr[i][1])); });
      const long = []; s = 150; for (let i = 0; i < 1500; i++) { s += 10; long.push([s, 0]); } const z = T.coder(long);
      return { n: y.length, es: +es.toFixed(2), eu: +eu.toFixed(2), dtLong: z.dt, lLong: z.c.length }; });
    ok(rt.n === 420 && rt.es <= .7 && rt.eu <= .4, "chemin codé puis décodé : écart ≤ 0,7 m le long du tracé, ≤ 0,4 m de côté", rt);
    ok(rt.dtLong === .6 && rt.lLong <= 1200, "un tour très long (5 min) : une position toutes les 0,6 s, toujours ≤ 600 positions", rt);
    await p.evaluate(() => { ETAT.podium = "gp"; garder(); rendreTrophees(); }); await p.waitForTimeout(2000);
    ok(await p.evaluate(() => !document.querySelector(".onglet[data-vue='trophees'] .mj-pas")), "après un tour : plus de pastille (le ver n'est jamais une corvée)");
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "390 px : pas de débordement");
    ok(!err.length, "janvier : 0 erreur JS", err.slice(0, 4)); await ctx.close(); }
  await b.close(); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
