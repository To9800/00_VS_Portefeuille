/* Test v22.13 (Théo, 04/12/2026) · la grande course de fin de mois (admin) : salle d'attente, plein écran à l'horizontale, le dernier tour seul (8 s, v24.75), 3D la 1re fois puis 2D ou 3D, musique seule, commentateur du mois.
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
    localStorage.setItem("versus.apercuVu26", "1"); localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.gp2d", "1"); if (a.admin) sessionStorage.setItem("versus.adminOn", "1"); if (a.jan) localStorage.setItem("versus.gpVu.2026", "202612"); window.VER_SON_OFF = true; }, { admin: !!admin, jan: !!jan });
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1500); await nettoyer(p);
  await p.evaluate(() => { ETAT.gp2d = "1"; garder(); });
  return { ctx, p, err, envois };
}
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  // A. l'aperçu admin de la grande course (Théo, 04/12) : jamais de départ tout seul → salle d'attente → plein écran + paysage → dernier tour 8 s, 3D, musique seule
  { const { ctx, p, err } = await ouvrir(b, "2026-12-05T10:00:00", { role: "admin" }, false, true);
    await p.evaluate(() => { window.__sons = []; const c0 = SONS.course; SONS.course = function (...a) { window.__sons.push(a[3] || null); return c0.apply(this, a); }; });
    await p.evaluate(() => apercuRideau()); await p.waitForTimeout(900); await nettoyer(p);
    await p.click("#v-classement [data-rideau-voir]"); await p.waitForTimeout(1500); await nettoyer(p);
    await p.click("[data-rideau-go]"); await p.waitForTimeout(2500);
    const att = await p.evaluate(() => ({ el: !!document.querySelector("#gp-piste .gc-att"), txt: (document.querySelector(".gc-att") || {}).textContent || "", court: !!GP_HORLOGE }));
    ok(att.el && !att.court, "la course ne part pas toute seule : salle d'attente", att);
    const ch = await p.evaluate(() => ({ modes: document.querySelectorAll(".gc-att [data-gc-mode]").length, go: [...document.querySelectorAll(".gc-att [data-gc-go]")].map(b => b.dataset.gcGo).join(",") }));
    ok(ch.modes === 2 && ch.go === "ici,plein" && await p.evaluate(() => document.querySelector('[data-gc-mode="2d"]').getAttribute("aria-pressed") === "true" && document.querySelector('[data-gc-go="ici"]').classList.contains("acc")), "par défaut : 2D, sur la page ; 3D et plein écran au choix (v24.75)", ch);
    if (process.env.CAPTURES) await p.screenshot({ path: OUT + "/a-attente.png" });
    await p.click('[data-gc-mode="3d"]');
    await p.evaluate(() => Object.defineProperty(navigator, "onLine", { configurable: true, get: () => false })); await p.evaluate(() => { const r = document.querySelector("[data-gc-re]"); window.dispatchEvent(new Event("online")); });
    const hl = await p.evaluate(() => (document.querySelector(".gc-att") || {}).textContent || "");
    ok(/Pas assez de connexion/.test(hl), "hors connexion : « pas assez de connexion, attends » et pas de bouton Lancer", hl);
    if (process.env.CAPTURES) await p.screenshot({ path: OUT + "/a-connexion.png" });
    await p.evaluate(() => { delete navigator.onLine; window.dispatchEvent(new Event("online")); }); await p.waitForTimeout(300);
    await p.evaluate(() => { Element.prototype.requestFullscreen = null; Element.prototype.webkitRequestFullscreen = null; });   // comme sur iPhone : la couche plein écran, sans le mode natif (le navigateur de test ne se redimensionne plus en plein écran natif)
    await p.click('[data-gc-go="plein"]'); await p.waitForTimeout(2500);
    const tr = await p.evaluate(() => ({ plein: !!GP_PLEIN, tourne: !!document.querySelector(".gc-tourne"), court: !!GP_HORLOGE }));
    ok(tr.plein && tr.tourne && !tr.court, "plein écran ; téléphone en hauteur : « tourne ton téléphone », la course attend", tr);
    if (process.env.CAPTURES) await p.screenshot({ path: OUT + "/a-tourne.png" });
    await p.setViewportSize({ width: 844, height: 390 }); const t0 = Date.now();
    const lignes = [], vus = new Set(); let v3 = false, fin = 0, depart = 0, t0d = 0, relances = 0, dern = 0, repli = false;
    while (Date.now() - t0 < 90000) { await p.waitForTimeout(250);
      const e = await p.evaluate(() => ({ c: (document.querySelector("#gp-piste .gp-com") || {}).textContent || "", h: !!GP_HORLOGE, t0: GP_HORLOGE && GP_HORLOGE.t0, repli: GP_2D_FORCE, d3: !!(GP_INST && GP_INST.api.type === "3d" && vueGP(document.getElementById("gp-piste").dataset.circuit) === "poursuite"), an: !!document.querySelector(".gp-annonce") }));
      if (e.h && !depart) depart = Date.now(); if (e.t0 && e.t0 !== t0d) { if (t0d) { relances++; dern = Date.now(); } t0d = e.t0; } repli = repli || e.repli; if (e.d3) v3 = true; if (e.c && !vus.has(e.c)) { vus.add(e.c); lignes.push([Math.round((Date.now() - (depart || t0)) / 1000), e.c]); }
      if (e.an) { fin = Date.now() - (dern || depart); break; }
      if (process.env.CAPTURES && lignes.length && lignes.length % 3 === 0 && !vus.has("cap" + lignes.length)) { vus.add("cap" + lignes.length); await p.screenshot({ path: OUT + "/g-" + lignes.length + ".png" }); } }
    console.log(lignes.map(x => "   " + x[0] + " s · " + x[1]).join("\n"));
    ok(depart && depart - t0 < 3000, "à l'horizontale, la course part toute seule", depart - t0);
    ok(v3, "la course se regarde en 🚁 Hélico 3D");
    ok(fin >= 6500 && fin <= 10500, "le dernier tour seul : 8 s au plus ("  + Math.round(fin / 1000) + " s)", fin);
    ok(lignes.length >= 3, "au moins 3 phrases de commentaire (" + lignes.length + ")", lignes.length);
    ok(lignes.filter(x => /double|déborde|tête|devant|Dépassement|embuscade|pas loin|Le point/.test(x[1])).length >= 1, "du suspense : un dépassement, ou qui mène à cet instant", lignes.map(x => x[1]));
    ok(lignes.some(x => /mène/.test(x[1]) && x[0] <= 4) && !lignes.some(x => /pole/.test(x[1])), "seulement le 2e tour : qui mène dès le début, pas de départ en pole", lignes.slice(0, 3));
    ok(lignes.some(x => /S&P 500/.test(x[1])), "le marché du mois est commenté");
    ok(!lignes.some(x => /€/.test(x[1])), "jamais un montant (que des %)");
    const s = await p.evaluate(() => window.__sons); ok(s.length && s.every(x => x && x.musique), "le son : la musique du circuit seule (ni feux, ni moteurs)", s);
    const m = await p.evaluate(() => { const noms = ["A", "B", "C", "D", "E"], SC = scenarioCourse({ grille: noms, avant: {}, arrivee: { A: 1, B: 10, C: 4, D: 6, E: 2 } }), L = scenLongue(SC.scen, SC.wTour2, noms);
      let mono = true, prev = L.scen(0); for (let k = 1; k <= 400; k++) { const o = L.scen(k / 400); noms.forEach(n => { if (o[n] < prev[n] - 1e-9) mono = false; }); prev = o; }
      const ordre = o => noms.slice().sort((a, b) => o[b] - o[a]).join(""); return { mono, fin: ordre(L.scen(1)) === ordre(SC.scen(1)) }; });
    ok(m.mono && m.fin, "jamais de marche arrière, et l'ordre d'arrivée reste le vrai", m);
    await p.waitForSelector(".gp-liste.leve", { timeout: 8000 }).catch(() => null);
    ok(await p.evaluate(() => gcVus().includes("apercu-" + APERCU_RIDEAU.k)), "une fois vue, elle est marquée « vue »");
    // la revoir : choix 2D ou 3D ; puis sortir du plein écran met en pause, et « Reprendre en plein écran » repart
    await p.waitForTimeout(4500); await p.evaluate(() => { const b = document.getElementById("gp-demo"); if (b) b.click(); else lancerDemo(); }); await p.waitForTimeout(2500);
    const rv = await p.evaluate(() => ({ modes: document.querySelectorAll(".gc-att [data-gc-mode]").length, court: !!GP_HORLOGE }));
    ok(rv.modes === 2 && !rv.court, "la revoir : on choisit 🚁 3D ou 🗺️ 2D, et rien ne part tout seul", rv);
    if (process.env.CAPTURES) await p.screenshot({ path: OUT + "/a-revoir.png" });
    await p.click('[data-gc-go="plein"]'); await p.waitForTimeout(2500);
    const d2 = await p.evaluate(() => ({ h: !!GP_HORLOGE, d2: GP_INST && GP_INST.api.type === "2d", plein: !!GP_PLEIN }));
    ok(d2.h && d2.d2 && d2.plein, "revue en 2D, en plein écran", d2);
    await p.evaluate(() => fermerPleinGP()); await p.waitForTimeout(800);
    const pz = await p.evaluate(() => ({ pause: GP_INST.api.suspendu(), h: !!GP_HORLOGE, att: !!document.querySelector(".gc-att"), plein: !!GP_PLEIN }));
    ok(!pz.pause && pz.h && !pz.att && !pz.plein, "sortie du plein écran : la course continue sur la page (v22.14 : plus de pause obligée)", pz);
    ok(!err.length, "aperçu admin : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // A1 bis. v22.14 : « Lancer ici, sans plein écran » (en 3D) : la course part sur la page
  { const { ctx, p, err } = await ouvrir(b, "2026-12-05T10:00:00", { role: "admin" }, false, true);
    await p.evaluate(() => apercuRideau()); await p.waitForTimeout(900); await nettoyer(p);
    await p.click("#v-classement [data-rideau-voir]"); await p.waitForTimeout(1500); await nettoyer(p);
    await p.click("[data-rideau-go]"); await p.waitForTimeout(1500);
    await p.click('[data-gc-mode="3d"]'); await p.click('[data-gc-go="ici"]'); await p.waitForTimeout(3000);
    const hi = await p.evaluate(() => ({ h: !!GP_HORLOGE, plein: !!GP_PLEIN, type: GP_INST && GP_INST.api.type, long: GP_HORLOGE && GP_HORLOGE.total }));
    ok(hi.h && !hi.plein && hi.long >= 8000, "« Lancer ici, sans plein écran » : la grande course part sur la page", hi);
    ok(!err.length, "sans plein écran : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // A2. la 3D est annoncée possible mais ne démarre pas (le circuit retombe en 2D) : la course part quand même en 2D, sans redessiner la page sans fin
  { const { ctx, p, err } = await ouvrir(b, "2026-12-05T10:00:00", { role: "admin" }, false, true);
    await p.evaluate(() => { const m0 = Piste.monter; Piste.monter = (bo, o) => m0(bo, Object.assign({}, o, { mode: "2d" })); window.__rendus = 0; const r0 = rendreTrophees; rendreTrophees = function (...a) { window.__rendus++; return r0.apply(this, a); }; });
    await p.evaluate(() => apercuRideau()); await p.waitForTimeout(900); await nettoyer(p);
    await p.click("#v-classement [data-rideau-voir]"); await p.waitForTimeout(1500); await nettoyer(p);
    await p.click("[data-rideau-go]"); await p.waitForTimeout(1500);
    await p.evaluate(() => { Element.prototype.requestFullscreen = null; Element.prototype.webkitRequestFullscreen = null; });
    await p.click('[data-gc-mode="3d"]'); await p.click('[data-gc-go="plein"]'); await p.waitForTimeout(1200); await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(2500);
    const n1 = await p.evaluate(() => window.__rendus); await p.waitForTimeout(2500);
    const r = await p.evaluate(() => ({ rendus: window.__rendus, part: !!GP_HORLOGE, type: GP_INST && GP_INST.api && GP_INST.api.type, force: GP_2D_FORCE }));
    ok(r.part && r.rendus === n1 && r.type === "2d", "3D qui ne démarre pas : la course part en 2D, pas de boucle (aucun nouveau rendu une fois partie)", r);
    ok(!err.length, "3D en échec : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // B. la vraie manche (janvier 2027, décembre clos), en mode admin : le commentaire du vrai mois
  { const { ctx, p, err } = await ouvrir(b, "2027-01-10T10:00:00", { role: "admin", nom: "Théo" }, true, true);
    const r = await p.evaluate(() => { const E = etapesGP(2026), i = E.findIndex(e => e.k === 202612), SC = scenarioCourse(mancheGP(E, i, 202612)); const L = phrasesLonguesManche(2026, i, Object.assign({}, SC, scenLongue(SC.scen, SC.wTour2, SC.noms))); return { long: courseLongue(), L: L.map(x => x[1]), fin: GP_FIN_LONG }; });
    console.log(r.L.map(x => "   · " + x).join("\n") + "\n   · " + r.fin);
    ok(r.long, "admin : la grande course est active");
    ok(r.L.some(x => /S&P 500 à battre : \+1,0/.test(x)), "le vrai mois : le S&P 500 de décembre, la barre à battre", r.L);
    ok(/🎯 .*(bat|battent) l'indice/.test(r.fin || ""), "à l'arrivée : qui a battu l'indice", r.fin);
    ok(![...r.L, r.fin].some(x => /€/.test(x)), "le vrai mois : jamais un montant");
    ok(!err.length, "admin : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // C. un joueur (Kévin) : la grande course aussi (Théo, 31/12/2026)
  { const { ctx, p, err } = await ouvrir(b, "2027-01-10T10:00:00", { role: "perso", nom: "Kévin" }, true, false);
    ok(await p.evaluate(() => courseLongue()), "joueur : la grande course aussi, avec le choix 2D / 3D");
    ok(!err.length, "joueur : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  await b.close(); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
