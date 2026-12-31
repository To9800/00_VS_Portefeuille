/* Test v21.44 (Théo, 01/12/2026) · 🏁 la course AVANT le résultat :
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
    localStorage.setItem("versus.apercuVu26", "1"); localStorage.setItem("versus.cle", "x"); document.addEventListener("DOMContentLoaded", () => { window.courseLongue = () => false; }); /* la grande course (salle d'attente 2D / 3D) a ses tests : tgrande-course, tcourse-vue */ localStorage.setItem("versus.gp2d", "1"); if (a.admin) sessionStorage.setItem("versus.adminOn", "1"); if (a.jan) localStorage.setItem("versus.gpVu.2026", "202612"); window.VER_SON_OFF = true; }, { admin: !!admin, jan: !!jan });
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1500); await nettoyer(p);
  await p.evaluate(() => { ETAT.gp2d = "1"; garder(); });
  return { ctx, p, err, envois };
}
(async () => {
  const b = await chromium.launch();
  // A. l'aperçu admin
  { const { ctx, p, err, envois } = await ouvrir(b, "2026-12-05T10:00:00", { role: "admin" }, false, true);
    await p.evaluate(() => { window.courseLongue = () => false; apercuRideau(); });   // v22.13 : la grande course (admin) a son test, tgrande-course.js ; ici le déroulé du rideau await p.waitForTimeout(900); await nettoyer(p);
    const cl = await p.evaluate(() => { const r = document.querySelector("#v-classement .rideau-v"); return r && r.innerText.replace(/\s+/g, " "); });
    ok(cl && /se découvre en course/i.test(cl) && /Regarder la course/i.test(cl), "aperçu : le Classement montre le rideau à la place du verdict", cl);
    await p.screenshot({ path: OUT + "/a1-classement.png" });
    await p.click("#v-classement [data-rideau-voir]"); await p.waitForTimeout(1500); await nettoyer(p);
    const gp = await p.evaluate(() => ({ rideau: !!document.querySelector("#v-trophees .gp-rideau"), liste: !!document.querySelector("#v-trophees .gp-liste"), pts: !!document.querySelector("#v-trophees .pts-courbe") }));
    ok(gp.rideau && !gp.liste && !gp.pts, "aperçu : page Course sous le rideau (ni classement ni points)", gp);
    await p.evaluate(() => document.querySelector(".gp-rideau").scrollIntoView({ block: "center" })); await p.screenshot({ path: OUT + "/a2-rideau.png" });
    await p.click("[data-rideau-go]");
    const an = await p.waitForSelector(".gp-annonce", { timeout: 100000 }).catch(() => null);
    const tAn = an ? await an.innerText() : ""; ok(!!an && /remporte|ex æquo/.test(tAn), "aperçu : à l'arrivée, le vainqueur est annoncé sur la piste", tAn.replace(/\s+/g, " "));
    await p.screenshot({ path: OUT + "/a3-annonce.png" });
    await p.waitForSelector(".gp-liste.leve", { timeout: 8000 }).catch(() => null); await p.waitForTimeout(1200);
    const l = await p.evaluate(() => [...document.querySelectorAll(".gp-liste.leve .gp-l")].map(x => x.querySelector(".nm b").innerText.trim()));
    ok(l.length === 5, "aperçu : le rideau se lève, le classement inventé arrive (5 lignes)", l);
    await p.screenshot({ path: OUT + "/a4-leve.png" });
    await p.click("#v-trophees [data-rideau-quitter]"); await p.waitForTimeout(800);
    const q = await p.evaluate(() => ({ ap: typeof APERCU_RIDEAU !== "undefined" && APERCU_RIDEAU, rideau: !!document.querySelector(".gp-rideau"), liste: !!document.querySelector("#v-trophees .gp-liste:not(.leve)"), vu: localStorage.getItem("versus.gpVu.2026") }));
    ok(!q.ap && !q.rideau && q.liste && !q.vu, "aperçu : « Quitter » remet la page normale, rien n'est enregistré (manche vue inchangée)", q);
    ok(!envois.length, "aperçu : rien n'est envoyé au serveur", envois);
    ok(!err.length, "aperçu : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // B. le vrai cas : janvier 2027, décembre clos, pas encore regardé
  { const { ctx, p, err } = await ouvrir(b, "2027-01-10T10:00:00", { role: "perso", nom: "Kévin" }, true, false);
    await p.evaluate(() => allerA("classement")); await p.waitForTimeout(900); await nettoyer(p);
    const c = await p.evaluate(() => { const v = document.querySelector("#v-classement"), r = v.querySelector(".rideau-v"), nv = v.querySelector(".nv-manche"); return { r: r && r.innerText.replace(/\s+/g, " "), bouton: !!(r && r.querySelector("[data-rideau-voir]")), nv: nv ? nv.innerText.replace(/\s+/g, " ") : "", podium: !!v.querySelector("#boite-verdict .marche, #boite-verdict .vp, #boite-verdict .podium") }; });
    ok(c.r && /décembre/i.test(c.r) && c.bouton, "janvier : le verdict de décembre est caché derrière le rideau, avec « Regarder la course »", c.r);
    ok(!c.nv || !/Kévin|Clément|Théo|Devlin|Nicolas/.test(c.nv), "janvier : le bandeau « Nouvelle manche » ne donne pas le vainqueur", c.nv);
    const per = await p.evaluate(() => ({ p: (document.querySelector("#v-classement .periode") || {}).textContent || "", note: !!document.querySelector("#v-classement .note-rideau") }));
    ok(/\/11\/26/.test(per.p) && !/12\/26/.test(per.p) && per.note, "janvier : le classement s'arrête à fin novembre tant que la course n'est pas vue (note 🏁)", per);
    await p.evaluate(() => allerA("mois")); await p.waitForTimeout(700);
    const mo = await p.evaluate(() => [...document.querySelectorAll("#v-mois table.grille thead th")].map(t => t.textContent.trim()).filter(Boolean));
    ok(!mo.some(t => /déc/i.test(t)) && mo.length >= 1, "janvier : l'onglet Mois n'a pas encore la colonne de décembre", mo);
    await p.evaluate(() => allerA("classement")); await p.waitForTimeout(700);
    await p.screenshot({ path: OUT + "/b1-classement.png" });
    await p.evaluate(() => { localStorage.setItem("versus.podMode", "jeux"); ETAT.gp2d = "0"; garder(); });   // (Théo, 05/12) la dernière visite du Podium était sur 🎮 Jeux, en 3D
    await p.tap("#v-classement [data-rideau-voir]"); await p.waitForTimeout(1800);
    const ar = await p.evaluate(() => { const pi = document.getElementById("gp-piste"), r = pi && pi.getBoundingClientRect(), go = document.querySelector("#v-trophees [data-rideau-go]"), gr = go && go.getBoundingClientRect(),
      bas = Math.min(innerHeight, ...[...document.querySelectorAll('nav[aria-label="Navigation"], .nv-bulle')].map(x => x.getBoundingClientRect().top).filter(t => t > innerHeight / 2));
      return { vue: vueActive(), mode: jxMode(), onglet: ongletPodium(), en2d: !!(pi && pi.classList.contains("en2d")), piste: !!(r && r.bottom > 120 && r.top < innerHeight / 2), bouton: !!(gr && gr.width && gr.top >= 0 && gr.bottom <= bas) }; });
    ok(ar.vue === "trophees" && ar.mode === "bourse" && ar.onglet === "gp" && ar.en2d && ar.piste && ar.bouton, "(05/12) toucher « Regarder la course » : 🏁 Bourse › Course (jamais 🎮 Jeux), carte 2D, piste à l'écran et « ▶ Regarder la course » visible sans défiler", ar);
    await p.screenshot({ path: OUT + "/b1b-arrivee-course.png" }); await nettoyer(p);
    const g = await p.evaluate(() => ({ rideau: !!document.querySelector("#v-trophees .gp-rideau"), liste: !!document.querySelector("#v-trophees .gp-liste"), champ: /remporte/.test((document.querySelector("#v-trophees") || {}).innerText || "") }));
    ok(g.rideau && !g.liste && !g.champ, "janvier : la page Course de décembre est sous le rideau (aucun classement, aucun vainqueur écrit)", g);
    await p.click("#v-trophees [data-rideau-go]"); await p.waitForTimeout(1200); await p.evaluate(() => document.querySelector("#gp-fin").click()); await p.waitForTimeout(400);
    await p.waitForSelector(".gp-liste.leve", { timeout: 9000 }).catch(() => null); await p.waitForTimeout(800); await nettoyer(p);
    const f = await p.evaluate(() => ({ leve: document.querySelectorAll(".gp-liste.leve .gp-l").length, vu: localStorage.getItem("versus.gpVu.2026") }));
    ok(f.leve === 5 && f.vu === "202612", "à l'arrivée : la manche est vue, le rideau se lève, le classement arrive animé", f);
    await p.screenshot({ path: OUT + "/b2-leve.png" });
    await p.waitForTimeout(4200); await nettoyer(p);   // RIDEAU_LEVE retombe (la fête de la chauffe s'efface)
    const rv = await p.evaluate(() => { const b = document.getElementById("gp-rejouer"); return b ? b.textContent.trim() : ""; });
    ok(/Revoir/.test(rv), "après la course : « ↻ Revoir » est là pour la revoir", rv);
    await nettoyer(p); await p.evaluate(() => document.getElementById("gp-rejouer").click()); await p.waitForTimeout(900);
    ok(await p.evaluate(() => !!(GP_INST && GP_INST.api.enCours())), "« ↻ Revoir » relance bien la course");
    await p.evaluate(() => document.querySelector("#gp-fin").click()); await p.waitForTimeout(600);
    await p.goBack().catch(() => {}); await p.waitForTimeout(800);
    ok(await p.evaluate(() => vueActive() === "classement"), "retour du téléphone : on revient au Classement (l'écran d'où l'on venait)", await p.evaluate(() => vueActive()));
    await p.evaluate(() => allerA("classement")); await p.waitForTimeout(800);
    ok(await p.evaluate(() => !document.querySelector("#v-classement .rideau-v") && /\/12\/26/.test((document.querySelector("#v-classement .periode") || {}).textContent || "")), "ensuite : le verdict et le classement de décembre se montrent dans le Classement");
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "390 px : pas de débordement");
    ok(!err.length, "janvier : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  // C. février 2027 : décembre vu, la manche de janvier close mais pas regardée : rien d'autre ne la dévoile (relecture jeu-joueur)
  { const { ctx, p, err } = await ouvrir(b, "2027-02-10T10:00:00", { role: "perso", nom: "Kévin" }, true, false, true);
    await p.evaluate(() => allerA("classement")); await p.waitForTimeout(900); await nettoyer(p);
    const c = await p.evaluate(() => { const v = document.querySelector("#v-classement"), nv = v.querySelector(".nv-manche"); return { rideau: !!v.querySelector(".rideau-v"), badges: v.querySelectorAll(".pos .bdg, .pos [data-bdg]").length, nv: nv ? nv.innerText : "", recap: !!v.querySelector(".bandeau-bilan, .bilan-pret") }; });
    ok((c.rideau !== !!c.nv) && !c.badges && !/pt/.test(c.nv) && !c.recap, "février : un seul bloc pour janvier (bandeau « Nouvelle manche » ou rideau, plus les deux, v24.03), aucun badge sur les lignes, bandeau sans points, pas de récap de janvier", c);
    await p.evaluate(() => { ETAT.fiche = "Clément"; garder(); allerA("fiche"); }); await p.waitForTimeout(800);
    const vt = await p.evaluate(() => { const v = document.querySelector("#v-fiche"); return v ? { rideau: !!v.querySelector(".rideau-v"), palm: !!v.querySelector(".vt-palm") } : null; });
    ok(!vt || (vt.rideau && !vt.palm) || !vt.palm, "février : la vitrine attend la course (pas de palmarès du mois)", vt);
    await p.evaluate(() => allerA("mois")); await p.waitForTimeout(800);
    const mo = await p.evaluate(() => ({ cols: [...document.querySelectorAll("#v-mois table.grille thead th")].map(t => t.textContent.trim()), pal: [...document.querySelectorAll("#v-mois table.tab tbody tr td:first-child")].map(t => t.textContent) }));
    ok(!mo.cols.some(t => /janv/i.test(t)) && !mo.pal.some(t => /^2027/.test(t)), "février : Mois sans la colonne de janvier ni la ligne 2027 du palmarès annuel", mo);
    await p.evaluate(() => { ETAT.podium = "gp"; GP_ETAPE = null; garder(); allerA("trophees"); rendreTrophees(); }); await p.waitForTimeout(1500); await nettoyer(p);
    const g = await p.evaluate(() => ({ rideau: !!document.querySelector("#v-trophees .gp-rideau"), carte: !!document.querySelector("#gp-carte"), info: (document.querySelector("#gp-piste .gp-st-info") || {}).textContent || "" }));
    ok(g.rideau && !g.carte && !/Revoir/.test(g.info), "février : page Course sous le rideau, sans carte postale, et la bande dit « À regarder » (pas « Revoir »)", g);
    ok(!err.length, "février : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  await b.close(); console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
