/* Test v21.89 (Théo, 03/12) · 🔒 les objets du PREMIER MILLIONNAIRE (casque Couronne, livrée Or vivant, klaxon Pluie de billets) restent un MYSTÈRE
   pour quiconque ne les possède pas : « ? » et « ??? » dans l'Écurie, les Légendes, les vignettes et la cérémonie ; jamais le dessin, la couleur ni le nom.
   Le propriétaire les voit ; l'admin en « vue joueur » voit le « ? » ; l'aperçu admin de la cérémonie (Outils) reste tel quel.
   Et : ⭐ l'étoile Rare sur une carte exclusive, 👑 couronne + liseré d'or du millionnaire au classement, 🎅 pour le roi de Noël.
   Fausses données uniquement (serveur Google intercepté). Serveur local : python3 -m http.server 8771 &  puis  node outils-tests/tmystere.js
   CAPTURES=<dossier> pour les captures (390 px, clair et sombre). */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const DOSSIER = process.env.CAPTURES || path.join(require("os").tmpdir(), "versus-mystere");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const R = { 202701: [0.02, 0.06, 0.01, 0.005, -0.03], 202702: [0.01, 0, 0.055, -0.02, 0.07] };
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
function personne(nom, i) {
  const rows = [ligne(202611, 1000, 0.01), ligne(202612, 1010, 0.004 + i / 1000)]; let v = 1010;
  [202701, 202702].forEach(k => { v = Math.round(v * (1 + R[k][i]) + 50); rows.push(ligne(k, v, R[k][i])); });
  return { nom, rows };
}
function donnees(session, pm) {
  return { ok: true, version: 85, genere: "2027-03-15T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"], personnes: NOMS.map(personne),
    marche: { indices: ["S&P 500"], mois: [[202611, 0.01], [202612, 0.005], [202701, 0.008], [202702, 0.015]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
    marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: pm ? { [pm]: { equip: { casque: "couronne", livree: "oranime", klaxon: "billets" } } } : {}, exclusifs: { decollage: { nom: "Kévin", mois: 202701 } },
    cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
    liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: pm ? { nom: pm, date: "2027-02-28", vu: ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"] } : null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} };
}
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); await p.clock.setFixedTime(new Date("2027-03-15T10:00:00"));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "tresors") return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, tresors: [], trouves: [], total: 0 }) });
    if (c.action === "tickets") return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, ouvert: false }) });
    r.fulfill({ contentType: "application/json", body: JSON.stringify(donnees(o.session, o.pm)) }); });
  await p.addInitScript(a => { ["2026", "2027", "2028"].forEach(y => localStorage.setItem("versus.gpVu." + y, "209912")); localStorage.setItem("versus.apercuVu26", "1"); localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.q3dAffichette", "1");
    localStorage.setItem("versus.tuto1", "1"); localStorage.setItem("versus.exclVus", "[]"); localStorage.setItem("versus.bullePortrait", "1"); localStorage.setItem("versus.saison1", "1");
    localStorage.setItem("versus.ecurieTeaser", "1"); localStorage.setItem("versus.piegeMois.202703", "1");
    if (a.pm) localStorage.setItem("versus.ereVue", a.pm + "|2027-02-28");   /* le sacre déjà vu sur cet appareil : on ne le rejoue pas */
    if (a.roi) localStorage.setItem("versus.aventRoi", JSON.stringify({ roi: a.roi, etoiles: { [a.roi]: 5 } }));
    if (a.admin) { sessionStorage.setItem("versus.adminOn", "1"); localStorage.setItem("versus.vueJoueur", "1"); } }, { pm: o.pm, roi: o.roi, admin: o.admin });
  await p.goto("http://localhost:" + (process.env.PORT || 8771) + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => { document.querySelectorAll(".revel, .regles, .tuto, .bulle-portrait, .ere-voile, .ere-gris").forEach(x => x.remove()); try { ERE.enCours = false; } catch (e) { } });
  return { ctx, p, err };
}
/* l'Écurie ouverte sur une catégorie : ce que montre la case de l'objet */
const lireEcurie = (p, cat, id) => p.evaluate(async ([cat, id]) => {
  ETAT.podium = "ecurie"; ECU = null; ECU_Q = null; garder(); montrerVue("trophees"); choisirCatEcu(cat); rendreTrophees(); await new Promise(r => setTimeout(r, 700));
  const it = document.querySelector('#v-trophees .it[data-slot="' + cat + '"][data-item="' + id + '"]'), w = it && it.closest(".it-w");
  return it ? { la: true, v: it.querySelector(".it-v").innerHTML, n: it.querySelector(".it-n").textContent, aria: it.getAttribute("aria-label"), secret: w.classList.contains("it-secret"),
    q: (w.querySelector(".it-q") || {}).getAttribute ? w.querySelector(".it-q").getAttribute("aria-label") : "" } : { la: false };
}, [cat, id]);
/* aucun signe du dessin : pas de casque « couronne », pas de photo/voiture Or vivant, pas de cor de billets, aucun nom */
const sansDessin = c => c.la && !/<svg|<img|c-couronne|kl-svg|vg-3d/.test(c.v) && /\?/.test(c.v) && c.n === "???" && !/Couronne|Or vivant|billets/i.test(c.aria + c.q);
/* une capture propre : aucune fenêtre (piège du mois, règles…) par-dessus */
async function capture(p, chemin) { await p.evaluate(() => document.querySelectorAll(".tuto, .revel, .regles, .bulle-portrait, .nvs, .m-fete").forEach(x => x.remove())); await p.waitForTimeout(150); await p.screenshot({ path: chemin }); }
(async () => {
  const b = await chromium.launch(), ko = [], ok = (c, t) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t); };
  for (const sombre of [false, true]) {
    const tag = sombre ? " (sombre)" : " (clair)", cap = n => DOSSIER + "/" + n + "-" + (sombre ? "sombre" : "clair") + ".png";
    /* ---- 1. un joueur normal (Théo), personne n'est millionnaire ---- */
    { const { ctx, p, err } = await page(b, { session: { role: "perso", nom: "Théo" }, sombre });
      const cq = await lireEcurie(p, "casque", "couronne");
      ok(sansDessin(cq), "joueur sans l'objet : le casque Couronne est un « ? » nommé « ??? », sans dessin " + JSON.stringify({ n: cq.n, v: (cq.v || "").slice(0, 80) }) + tag);
      const qb = await p.evaluate(async () => { const q = document.querySelector('#v-trophees .it-q[data-itq="casque.couronne"]'); if (!q) return null; q.click(); await new Promise(r => setTimeout(r, 400));
        const d = document.querySelector("#v-trophees .itd-l"); return d ? d.innerText : ""; });
      ok(qb !== null && /\?\?\?/.test(qb) && !/Couronne/.test(qb) && /secrète/.test(qb), "son « ? » (d'où il vient) : « ??? », « récompense secrète », jamais le nom " + JSON.stringify(qb) + tag);
      await p.evaluate(() => { const s = document.querySelector('#v-trophees .it[data-item="couronne"]'); if (s) s.scrollIntoView({ block: "center" }); });
      await capture(p, cap("ecurie-joueur-casque"));
      const lv = await lireEcurie(p, "livree", "oranime");
      ok(sansDessin(lv), "la livrée Or vivant : « ? », ni photo 3D ni dessin 2D " + JSON.stringify({ n: lv.n, v: (lv.v || "").slice(0, 80) }) + tag);
      await p.evaluate(() => { const s = document.querySelector('#v-trophees .it[data-item="oranime"]'); if (s) s.scrollIntoView({ block: "center" }); }); await p.waitForTimeout(300);
      await capture(p, cap("ecurie-joueur-livree"));
      const kl = await lireEcurie(p, "klaxon", "billets");
      ok(sansDessin(kl), "le klaxon Pluie de billets : « ? », pas de dessin " + JSON.stringify({ n: kl.n, v: (kl.v || "").slice(0, 80) }) + tag);
      const r = await p.evaluate(async () => {
        const e = equipDe("Théo"), vg = GAINS_MILLION.map(([s, id]) => vignetteItem(s, id, "Théo", e)), ob = GAINS_MILLION.map(([s, id]) => svgObjet(s, id, 40));
        VIT_ONGLET = "legendes"; ETAT.podium = "defis"; garder(); rendreTrophees(); await new Promise(r => setTimeout(r, 500));
        const lg = (document.querySelector("#v-trophees .lg-million") || {}).innerText || "";
        ceremonieUnique({ nom: "Théo", apercu: true }); const unq = !!document.querySelector(".unq-voile");
        const ph = window.Piste && Piste.photo ? 1 : 0;
        return { vg, ob, lg, unq, ph };
      });
      ok(r.vg.every(h => /it-mystere/.test(h) && !/<svg|<img/.test(h)), "vignetteItem des 3 objets : le « ? » seul (aperçus, cérémonies) " + JSON.stringify(r.vg.map(h => h.slice(0, 50))) + tag);
      ok(r.ob.every(h => /ob-mystere/.test(h) && !/#F7CF55|#FFF6CC/.test(h)), "svgObjet des 3 objets : un « ? » gris, jamais l'or" + tag);
      ok(/récompenses secrètes/.test(r.lg) && !/Couronne|Or vivant|Pluie de billets/.test(r.lg), "💎 Légendes : « 3 récompenses secrètes », aucun nom " + JSON.stringify(r.lg) + tag);
      ok(!r.unq, "un joueur (pas admin) ne peut pas ouvrir le coffre royal" + tag);
      ok(!err.length, "0 erreur JS (joueur)" + tag + " " + JSON.stringify(err));
      await ctx.close(); }
    /* ---- 2. le propriétaire : Théo est le premier millionnaire ---- */
    { const { ctx, p, err } = await page(b, { session: { role: "perso", nom: "Théo" }, pm: "Théo", sombre });
      const cq = await lireEcurie(p, "casque", "couronne");
      ok(cq.la && /c-couronne/.test(cq.v) && cq.n === "Couronne" && !cq.secret, "le propriétaire voit son casque Couronne (dessin et nom) " + JSON.stringify({ n: cq.n }) + tag);
      await p.evaluate(() => { const s = document.querySelector('#v-trophees .it[data-item="couronne"]'); if (s) s.scrollIntoView({ block: "center" }); }); await p.waitForTimeout(300);
      await capture(p, cap("ecurie-millionnaire-casque"));
      const lv = await lireEcurie(p, "livree", "oranime");
      ok(lv.la && /<svg|<img/.test(lv.v) && lv.n === "Or vivant", "… sa livrée Or vivant " + JSON.stringify({ n: lv.n }) + tag);
      await p.evaluate(() => { const s = document.querySelector('#v-trophees .it[data-item="oranime"]'); if (s) s.scrollIntoView({ block: "center" }); }); await p.waitForTimeout(800);
      await capture(p, cap("ecurie-millionnaire-livree"));
      const kl = await lireEcurie(p, "klaxon", "billets");
      ok(kl.la && /kl-svg/.test(kl.v) && kl.n === "Pluie de billets", "… son klaxon Pluie de billets" + tag);
      const r = await p.evaluate(async () => { VIT_ONGLET = "legendes"; ETAT.podium = "defis"; garder(); rendreTrophees(); await new Promise(r => setTimeout(r, 500)); return (document.querySelector("#v-trophees .lg-million") || {}).innerText || ""; });
      ok(/Couronne/.test(r) && /Or vivant/.test(r) && !/secrète/.test(r), "💎 Légendes : le propriétaire lit les noms de ses objets" + tag);
      ok(!err.length, "0 erreur JS (propriétaire)" + tag + " " + JSON.stringify(err));
      await ctx.close(); }
    /* ---- 3. Kévin est millionnaire, Théo regarde : classement doré ; Kévin a l'étoile ; Théo est roi de Noël ---- */
    { const { ctx, p, err } = await page(b, { session: { role: "perso", nom: "Théo" }, pm: "Kévin", roi: "Théo", sombre });
      const r = await p.evaluate(async () => { allerA("classement"); await new Promise(r => setTimeout(r, 600));
        const l = document.querySelector('.pos[data-nom="Kévin"]');
        const e = equipDe("Théo"), vg = GAINS_MILLION.map(([s, id]) => vignetteItem(s, id, "Kévin", equipDe("Kévin")));
        const ids = idsSlot("casque");
        return { pm: !!(l && l.classList.contains("pos-million")), cour: !!(l && l.querySelector(".couronne.cour-leg svg")), autres: document.querySelectorAll(".pos.pos-million").length, vg, prisDisparu: !ids.includes("couronne"),
          roi: roiNoel("Théo"), fiche: (() => { const h = vitrineFiche("Théo"); return { santa: /vt-spe[^>]*data-bdg="[^"]*🎅/.test(h) || /🎅/.test(h), couronneRoi: /👑/.test(h) }; })(),
          plaqueRoi: iconePlaque("roinoel26") };
      });
      ok(r.pm && r.cour && r.autres === 1, "classement : la ligne de Kévin (millionnaire) a le liseré d'or et la couronne dessinée, chez tout le monde (Théo la voit)" + tag);
      ok(r.vg.every(h => /it-mystere/.test(h)), "Théo (pas propriétaire) : les vignettes des objets de Kévin restent « ? »" + tag);
      ok(r.prisDisparu, "l'objet unique déjà pris par Kévin disparaît de l'écurie de Théo" + tag);
      ok(r.roi && r.fiche.santa && !r.fiche.couronneRoi, "🎅 le roi de Noël (Théo) : 🎅 dans sa vitrine, aucune 👑 " + JSON.stringify(r.fiche) + tag);
      ok(!/sc-couronne|M4.6 12.6L4 6.4/.test(r.plaqueRoi), "la plaque Roi de Noël 2026 n'a plus de couronne" + tag);
      await p.evaluate(() => { const l = document.querySelector('.pos[data-nom="Kévin"]'); if (l) l.scrollIntoView({ block: "center" }); }); await p.waitForTimeout(400);
      await capture(p, cap("classement-million"));
      ok(!err.length, "0 erreur JS (témoin)" + tag + " " + JSON.stringify(err));
      await ctx.close(); }
    { const { ctx, p, err } = await page(b, { session: { role: "perso", nom: "Kévin" }, sombre });
      const r = await p.evaluate(async () => { VIT_ONGLET = "succes"; ETAT.podium = "defis"; garder(); montrerVue("trophees"); rendreTrophees(); await new Promise(r => setTimeout(r, 600));
        const c = document.querySelector('#v-trophees [data-succes="decollage"]'); if (c) c.scrollIntoView({ block: "center" });
        return { etoile: !!(c && c.querySelector(".cc-etoile")), med: !!(c && c.querySelector(".sc-etoile")), couronne: !!(c && c.querySelector(".cc-couronne, .sc-couronne")), toutes: document.querySelectorAll("#v-trophees .cc-couronne").length }; });
      ok(!r.etoile && r.med && !r.couronne && !r.toutes, "⭐ carte exclusive (Kévin, 1er du succès Décollage) : la petite étoile de la médaille seulement (plus de grande étoile qui dépasse, Théo 11/12), plus aucune couronne " + JSON.stringify(r) + tag);
      await p.waitForTimeout(300); await capture(p, cap("etoile-succes"));
      ok(!err.length, "0 erreur JS (étoile)" + tag + " " + JSON.stringify(err));
      await ctx.close(); }
    /* ---- 4. l'admin en « vue joueur » : le « ? » ; l'aperçu de la cérémonie (Outils) reste tel quel ---- */
    { const { ctx, p, err } = await page(b, { session: { role: "admin", nom: "Théo" }, admin: true, sombre });
      const cq = await lireEcurie(p, "casque", "couronne");
      const r = await p.evaluate(async () => { const vj = vueJoueur(), vg = vignetteItem("casque", "couronne", moiVrai(), equipDe(moiVrai()));
        ceremonieUnique({ nom: "Théo", apercu: true }); await new Promise(r => setTimeout(r, 300));
        const v = document.querySelector(".unq-voile"), res = { vj, vg, unq: !!v, objet: !!(v && v.querySelector(".unq-objet svg path")), autres: v ? v.querySelectorAll(".unq-a").length : 0, mysAutres: v ? v.querySelectorAll(".unq-a .it-mystere").length : -1, leve: MYSTERE_LEVE };
        if (v) v.remove(); return res; });
      ok(r.vj && sansDessin(cq) && /it-mystere/.test(r.vg), "admin en « vue joueur » : le « ? » comme un joueur" + tag);
      ok(r.unq && r.objet && r.autres === 2 && r.mysAutres === 0 && !r.leve, "aperçu admin de la cérémonie (Outils) : la couronne et les 2 autres pièces dessinées, puis le secret revient" + tag);
      ok(!err.length, "0 erreur JS (admin)" + tag + " " + JSON.stringify(err));
      await ctx.close(); }
  }
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI. Captures : " + DOSSIER);
  process.exit(ko.length ? 1 : 0);
})();
