/* Test v22.13 (Théo, 04/12/2026) · la grande course de fin de mois (admin) : 🚁 Hélico 3D, plus d'une minute, commentateur du mois.
   node outils-tests/tgrande-course.js (serveur local sur 8771) */
/* (repris de tcourse-rideau.js) Test v21.44 (Théo, 01/12/2026) · 🏁 la course AVANT le résultat :
   A. aperçu admin : le Classement montre le rideau au lieu du verdict → « Regarder la course » → page Course sous le rideau → course de démonstration →
      le vainqueur annoncé → le classement (inventé) se dévoile, ligne par ligne ; « Quitter » remet tout comme avant ; rien d'enregistré ;
   B. le vrai cas (janvier 2027, Kévin) : manche de décembre close mais pas regardée : verdict caché, bandeau sans le nom du vainqueur, page Course sous le rideau
      (pas de classement ni de points) ; à l'arrivée de la course : manche vue, rideau levé, classement animé ; le lendemain rien n'est caché.
   Fausses données (serveur Google intercepté). Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/tcourse-rideau.js  (PORT=…, CAPTURES=…) */
const { chromium } = require("playwright"); const os = require("os"), path = require("path"), OUT = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "rideau"); require("fs").mkdirSync(OUT, { recursive: true });
const PORT = process.env.PORT || 8771;
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, d, val, r) => [k, d, [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = (session, dec, jan) => ({ ok: true, version: 108, genere: "2027-01-10T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, "2026-10-28", 980, .01), ligne(202611, "2026-11-28", 1000, .004 + i / 1000)].concat(dec ? [ligne(202612, "2026-12-31", 1010, [.03, .05, .01, -.02, .02][i])] : []).concat(jan ? [ligne(202701, "2027-01-29", 1020, [.01, -.01, .04, .02, 0][i])] : []) })),
  marche: { indices: ["S&P 500"], mois: [[202610, .01], [202611, .005]].concat(dec ? [[202612, .01]] : []).concat(jan ? [[202701, .01]] : []), resume: [], dateComparaison: null, tauxSansRisque: .03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {},
  mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d))); };
const nettoyer = p => p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles, .ba, .mj-rev, .nvs, .ere-voile, .fc-voile, .bulle-portrait, .av-ov").forEach(x => x.remove()));
async function ouvrir(b, quand, session, dec, admin, jan) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true }), p = await ctx.newPage(), err = [], envois = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error") err.push(m.text()); });
  await p.clock.setFixedTime(new Date(quand));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"); const lecture = !c.action || /^(donnees|lire|etat|data)$/.test(c.action) || !["mj", "ver", "tresors", "tickets", "avent", "ecurie", "carte", "prono", "rival", "vote", "duel", "releve"].includes(c.action);
    if (!lecture && !["mj", "ver", "tresors", "tickets", "avent"].includes(c.action)) envois.push(c.action);
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : lecture ? donnees(session, dec, jan) : { ok: true }) }); });
  await p.addInitScript(a => { if (sessionStorage.getItem("init")) return; sessionStorage.setItem("init", "1");
    ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.saison1", "versus.q3dAffichette", "versus.ecurieTeaser", "versus.portraitOu", "versus.baVu.2026", "versus.baVu.2027", "versus.chauffeFete2026"].forEach(k => localStorage.setItem(k, "1"));
    localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.gp2d", "1"); if (a.admin) sessionStorage.setItem("versus.adminOn", "1"); if (a.jan) localStorage.setItem("versus.gpVu.2026", "202612"); window.VER_SON_OFF = true; }, { admin: !!admin, jan: !!jan });
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1500); await nettoyer(p);
  await p.evaluate(() => { ETAT.gp2d = "1"; garder(); });
  return { ctx, p, err, envois };
}
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  // A. l'aperçu admin de la grande course : 3D hélico, plus d'une minute, commentaire qui raconte le mois
  { const { ctx, p, err } = await ouvrir(b, "2026-12-05T10:00:00", { role: "admin" }, false, true);
    await p.evaluate(() => apercuRideau()); await p.waitForTimeout(900); await nettoyer(p);
    await p.click("#v-classement [data-rideau-voir]"); await p.waitForTimeout(1500); await nettoyer(p);
    const t0 = Date.now(); await p.click("[data-rideau-go]");
    const lignes = [], vus = new Set(); let v3 = false, fin = 0;
    while (Date.now() - t0 < 110000) { await p.waitForTimeout(250);
      const e = await p.evaluate(() => ({ c: (document.querySelector("#gp-piste .gp-com") || {}).textContent || "", d3: !!(GP_INST && GP_INST.api.type === "3d" && vueGP(document.getElementById("gp-piste").dataset.circuit) === "poursuite"), an: !!document.querySelector(".gp-annonce") }));
      if (e.d3) v3 = true; if (e.c && !vus.has(e.c)) { vus.add(e.c); lignes.push([Math.round((Date.now() - t0) / 1000), e.c]); }
      if (e.an) { fin = Date.now() - t0; break; }
      if (process.env.CAPTURES && lignes.length && lignes.length % 3 === 0 && !vus.has("cap" + lignes.length)) { vus.add("cap" + lignes.length); await p.screenshot({ path: OUT + "/g-" + lignes.length + ".png" }); } }
    console.log(lignes.map(x => "   " + x[0] + " s · " + x[1]).join("\n"));
    ok(v3, "aperçu admin : la course passe d'elle-même en 🚁 Hélico 3D");
    ok(fin >= 60000, "aperçu admin : la course dure plus d'une minute (" + Math.round(fin / 1000) + " s)", fin);
    ok(lignes.length >= 7, "aperçu admin : au moins 7 phrases de commentaire (" + lignes.length + ")", lignes.length);
    ok(lignes.some(x => /S&P 500/.test(x[1])) && lignes.some(x => /Dernier tour/.test(x[1])), "aperçu admin : le marché du mois et le dernier tour sont commentés");
    ok(!lignes.some(x => /€/.test(x[1])), "aperçu admin : jamais un montant (que des %)");
    await p.waitForSelector(".gp-liste.leve", { timeout: 8000 }).catch(() => null);
    ok(await p.evaluate(() => document.querySelectorAll(".gp-liste.leve .gp-l").length === 5), "aperçu admin : puis le rideau se lève comme avant");
    ok(!err.length, "aperçu admin : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // B. la vraie manche (janvier 2027, décembre clos), en mode admin : le commentaire du vrai mois
  { const { ctx, p, err } = await ouvrir(b, "2027-01-10T10:00:00", { role: "admin", nom: "Théo" }, true, true);
    const r = await p.evaluate(() => { const E = etapesGP(2026), i = E.findIndex(e => e.k === 202612), SC = scenarioCourse(mancheGP(E, i, 202612)); const L = phrasesLonguesManche(2026, i, SC); return { long: courseLongue(), L: L.map(x => x[1]), fin: GP_FIN_LONG }; });
    console.log(r.L.map(x => "   · " + x).join("\n") + "\n   · " + r.fin);
    ok(r.long, "admin : la grande course est active");
    ok(r.L.some(x => /S&P 500 a fini décembre 2026 à \+1,0/.test(x)) && r.L.some(x => /3 pilotes l'ont fait/.test(x)), "le vrai mois : S&P 500 de décembre et le nombre de pilotes au-dessus de l'indice", r.L);
    ok(/🎯 .*(bat|battent) l'indice/.test(r.fin || ""), "à l'arrivée : qui a battu l'indice", r.fin);
    ok(![...r.L, r.fin].some(x => /€/.test(x)), "le vrai mois : jamais un montant");
    ok(!err.length, "admin : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // C. un joueur (Kévin) : rien ne change pour lui
  { const { ctx, p, err } = await ouvrir(b, "2027-01-10T10:00:00", { role: "perso", nom: "Kévin" }, true, false);
    ok(await p.evaluate(() => !courseLongue()), "joueur : toujours la course d'avant (la grande course reste admin)");
    ok(!err.length, "joueur : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  await b.close(); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
