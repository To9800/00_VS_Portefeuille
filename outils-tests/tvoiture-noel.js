/* Test v24.64 (Théo, 30/12/2026 : « laisse la voiture de Noël à la couleur du vainqueur ») · Atelier du Père Noël, Carte 2D.
   Serveur local ouvert, puis : PORT=8771 node outils-tests/tvoiture-noel.js   (CAPTURES=… pour le dossier). Données inventées, serveur Google intercepté.
   En décembre : bâchée ; en janvier, course pas encore vue : bâchée (aucune fuite) ; course vue : découverte à la couleur du vainqueur, encore après rechargement,
   en février, en mars 2028 et avec les animations réduites ; course revue : la bâche revient, puis la voiture reste ; ex æquo : les deux couleurs. */
const { chromium } = require("playwright"), path = require("path"), os = require("os"), fs = require("fs");
const PORT = process.env.PORT || 8771, DOS = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "voiture-noel"); fs.mkdirSync(DOS, { recursive: true });
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, d, val, r) => [k, d, [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = (R, clos) => ({ ok: true, version: 210, genere: "2027-01-02T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, "2026-10-28", 980, .01), ligne(202611, "2026-11-28", 1000, .004 + i / 1000), ligne(202612, clos ? "2026-12-31" : "2026-12-30", 1010, R[i])].concat(clos ? [ligne(202701, "2027-01-02", 1011, .001)] : []) })),
  marche: { indices: ["S&P 500"], mois: [[202610, .01], [202611, .005], [202612, .01]].concat(clos ? [[202701, .001]] : []), resume: [], dateComparaison: null, tauxSansRisque: .03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session: { role: "perso", nom: "Clément" }, monRappel: null, rappelsReleve: {},
  mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
let non = 0; const ok = (c, t, d) => { if (!c) non++; console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : " → " + JSON.stringify(d))); };
(async () => {
  const b = await chromium.launch(), R1 = [.03, .05, .01, -.02, .02], R2 = [.05, .05, .01, -.02, .02];
  const cas = async (nom, quand, R, clos, vu, o) => { o = o || {};
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light", reducedMotion: o.reduit ? "reduce" : "no-preference" }), p = await ctx.newPage(), err = [];
    p.on("pageerror", e => err.push(e.message)); await p.clock.install({ time: new Date(quand) }); await p.clock.resume();
    await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"); r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action && !["donnees", "tout"].includes(c.action) && ["mj", "ver", "avent", "aventCase", "ecurie", "tresors", "tickets"].includes(c.action) ? { ok: true, tresors: [], trouves: [] } : donnees(R, clos)) }); });
    await p.addInitScript(v => { ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.saison1", "versus.baVu.2026", "versus.chauffeFete2026"].forEach(k => localStorage.setItem(k, k.includes("baVu") ? "202712" : "1"));
      localStorage.setItem("versus.apercuVu26", "1"); localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.gp2d", "1"); if (v) localStorage.setItem("versus.gpVu.2026", "202612"); window.VER_SON_OFF = true; }, vu);
    await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 });
    await p.evaluate(() => { if (Date.now() < new Date(2027, 1, 1)) choisirSaison(SAISON.premiere - 1); else { choisirSaison(SAISON.premiere); GP_CHAUFFE = true; }   /* dès février 2027 : la puce 🔥 Chauffe de la saison 1 */ try { jxChoisir("bourse"); } catch (e) { } ETAT.podium = "gp"; ETAT.gp2d = "1"; montrerVue("trophees"); rendreTrophees(); });
    await p.waitForFunction(() => GP_INST && GP_INST.api.type === "2d", null, { timeout: 15000 }).catch(() => { }); await p.waitForTimeout(1200);
    await p.evaluate(() => document.querySelectorAll(".revel, .tuto, .regles, .ba, .nvs, .ere-voile, .fc-voile, .bulle-portrait, .av-ov").forEach(x => x.remove()));
    const lire = () => p.evaluate(() => { const g = document.querySelector("#gp-piste .p2-gagnante"), c = championnat(SAISON.premiere - 1), m = c.mois.find(x => x.k === CHAUFFE_K); return { noms: g ? g.dataset.noms : null, op: g ? g.getAttribute("opacity") : null, n: document.querySelectorAll(".p2-gagnante").length, prem: m ? m.l.filter(z => z.rg === 1).map(z => z.nom).join("|") : null, coul: g ? g.innerHTML.includes(couleurReelle(couleur(g.dataset.noms.split("|")[0]))) : null, rideau: !!document.querySelector(".gp-rideau"), course: GP_INST ? GP_INST.api.enCours() : null }; });
    const photo = async s => { await p.evaluate(() => { const e = document.getElementById("gp-piste"); window.scrollTo(0, e.getBoundingClientRect().top + scrollY - 90); }); await p.locator("#gp-piste").screenshot({ path: path.join(DOS, (s || nom) + ".png") }); };
    return { p, ctx, err, lire, photo }; };
  const simple = async (nom, quand, R, clos, vu, o, attendu) => { const A = await cas(nom, quand, R, clos, vu, o), l = await A.lire(); await A.photo();
    ok(attendu === null ? l.noms === null : l.noms === attendu && l.op === "1" && l.n === 1 && l.coul, nom + " : " + (attendu === null ? "bâchée" : "découverte, couleur de " + attendu), l); ok(!A.err.length, nom + " : 0 erreur JS", A.err[0]); await A.ctx.close(); };
  const revoir = async () => { const A = await cas("course", "2027-01-02T10:00:00", R1, true, false), l0 = await A.lire(); ok(l0.noms === null, "janvier, course pas vue : bâchée, rien ne fuit", l0); await A.photo("janvier-pas-vue");
    // la course scénarisée, raccourcie : même chemin (raz → course → arrivée)
    const court = () => A.p.evaluate(() => new Promise(f => { const a = GP_INST.api; a.jouerScenario(GP_SCEN.scen, 2500, () => f(true)); setTimeout(() => window.MILIEU = !!document.querySelector(".p2-gagnante"), 1200); }));
    await court(); ok(!(await A.p.evaluate(() => MILIEU)), "pendant la course : bâchée");
    await A.p.waitForTimeout(3200); const l1 = await A.lire(); await A.photo("janvier-arrivee"); ok(l1.noms === "Kévin" && +l1.op === 1, "à l'arrivée : la bâche s'envole, la voiture du vainqueur reste", l1);
    await A.p.evaluate(() => { stock.set("versus.gpVu.2026", "202612"); GP_REJOUER = false; rendreTrophees(); }); await A.p.waitForTimeout(900); const l2 = await A.lire(); ok(l2.noms === "Kévin" && l2.n === 1, "page redessinée : elle reste", l2);
    await court(); ok(!(await A.p.evaluate(() => MILIEU)), "course revue : la bâche revient pendant la course"); await A.p.waitForTimeout(3200); const l3 = await A.lire(); ok(l3.noms === "Kévin" && l3.n === 1, "course revue : elle reste de nouveau", l3);
    ok(!A.err.length, "course : 0 erreur JS", A.err[0]); await A.ctx.close(); };
  await Promise.all([simple("decembre", "2026-12-30T21:00:00", R1, false, false, {}, null), simple("janvier-vue", "2027-01-02T10:00:00", R1, true, true, { sombre: true }, "Kévin"), revoir()]);
  await Promise.all([simple("exaequo", "2027-02-10T10:00:00", R2, true, true, {}, "Théo|Kévin"), simple("reduit", "2027-02-10T10:00:00", R1, true, true, { reduit: true }, "Kévin"), simple("en-2028", "2028-03-10T10:00:00", R1, true, true, {}, "Kévin")]);
  await b.close(); console.log(non ? non + " NON" : "tout OUI"); process.exit(non ? 1 : 0);
})();
