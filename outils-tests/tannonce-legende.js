/* Test (08/12/2026) · ✨ L'ANNONCE D'UNE LÉGENDE (js/3-podium.js : annoncerLegendes, ouvrirAnnonceLegendes, apercuAnnonceLegende).
   Théo : « le jour où on décroche une Légende, il faut que quelqu'un s'affiche… c'est hyper important parce qu'en vrai c'est rare ».
   Vérifie : à l'ouverture, une Légende figée (classement des jeux : action « jeux » → legendes) s'annonce à tous, une seule fois par appareil ;
   « C'est toi ! » pour le gagnant (plus festif) ; plusieurs Légendes = UNE fenêtre qui les liste (jeux + Bourse) ; jamais une provisoire (reforgeeProv) ;
   une Légende ancienne (> 45 jours) n'est plus annoncée ; stockage local indisponible : aucune erreur ; « réduire les animations » : pas de confettis ;
   aperçu admin (exemple inventé, rien n'est noté) ; rien ne déborde à 390 px ; 0 erreur JS. Captures 390 px clair et sombre (CAPTURES=dossier).
   FAUX serveur (script.google.com intercepté), noms de pilotes seulement, jamais un montant.
   Lancer depuis la racine : python3 -m http.server 8771 &  puis  PORT=8771 node outils-tests/tannonce-legende.js */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const PORT = process.env.PORT || 8771, CAP = process.env.CAPTURES || "";
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const fausses = (session, genere, exclusifs) => ({ ok: true, version: 160, genere, majTexte: "", enveloppes: ["PEA"], personnes: NOMS.map(nom => ({ nom, rows: [] })),
  marche: { indices: ["S&P 500"], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: exclusifs || {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null,
  session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const jeuxRep = legendes => ({ ok: true, saison: 2027, ouvert: true, aujourdhui: 20270305, fini: false, champions: [], classement: NOMS.map((nom, i) => ({ nom, pts: 0, victoires: 0, grand: 0, rang: i + 1 })), mois: [], jours: {}, legendes });
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light", reducedMotion: o.reduit ? "reduce" : "no-preference" });
  const p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message));
  await p.clock.install({ time: new Date(o.quand || "2027-03-05T10:00:00") });
  // 12/12/2026 (Théo) : LEG_ANN_JOUEURS est ouvert à tous dans le fichier ; o.annFerme : le test le referme (fichier servi réécrit)
  if (o.annFerme) await p.route(/\/js\/3-podium\.js/, async r => { const t = await (await r.fetch()).text(), a = "let LEG_ANN_JOUEURS = true;"; if (!t.includes(a)) throw new Error("verrou introuvable"); r.fulfill({ contentType: "application/javascript", body: t.replace(a, "let LEG_ANN_JOUEURS = false;") }); });
  await p.route("https://script.google.com/**", async r => { let c = {}; try { c = JSON.parse(r.request().postData() || "{}"); } catch (e) { }
    const json = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    if (c.action === "jeux") return json(jeuxRep(o.legendes || {}));
    if (["tickets", "mj", "avent", "semaine", "demarrage", "tresors", "coffre"].includes(c.action)) return json({ ok: true });
    json(fausses(o.session, o.quand || "2027-03-05T10:00:00", o.exclusifs)); });
  await p.addInitScript(a => { try { if (!a.verrou) window.LEG_ANN_TEST = true; localStorage.setItem("versus.cle", "x"); ["versus.q3dAffichette", "versus.tuto1", "versus.tresorAide", "versus.saison1"].forEach(k => localStorage.setItem(k, "1"));
    if (a.vues) localStorage.setItem("versus.legVues", a.vues); if (a.admin) sessionStorage.setItem("versus.adminOn", "1"); } catch (e) { }
    if (a.bloque) { Storage.prototype.getItem = () => { throw new Error("bloqué"); }; Storage.prototype.setItem = () => { throw new Error("bloqué"); }; } }, { admin: !!o.admin, vues: o.vues || "", bloque: !!o.bloque, verrou: !!o.verrou });
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 });
  return { ctx, p, err };
}
/** attend l'annonce (au plus ~12 s) en fermant les autres fenêtres d'ouverture qui pourraient la retarder */
async function attendre(p, ms = 12000) {
  for (let t = 0; t < ms; t += 500) {
    const r = await p.evaluate(() => { document.querySelectorAll(".revel:not(.leg-an), .regles, .tuto, .nvs, .ba, .bulle-portrait, .av-ov, .mj-rev").forEach(x => x.remove());
      const o = document.querySelector(".leg-an"); return o ? { txt: o.innerText, n: o.querySelectorAll(".leg-l").length, toi: o.classList.contains("leg-toi"), plaque: !!o.querySelector(".leg-gv .lg-gi"),
        large: document.documentElement.scrollWidth <= innerWidth + 1 && [...o.querySelectorAll(".rv-c *")].every(x => x.getBoundingClientRect().right <= innerWidth + 1),
        conf: [...document.querySelectorAll("canvas")].some(c => c.style.zIndex === "99" && c.style.pointerEvents === "none"), vues: (() => { try { return localStorage.getItem("versus.legVues") || ""; } catch (e) { return "ERR"; } })() } : null; });
    if (r) return r;
    await p.clock.runFor(500); await p.waitForTimeout(60);
  }
  return null;
}
const capt = async (p, nom) => { if (!CAP) return; fs.mkdirSync(CAP, { recursive: true }); await p.clock.runFor(2500); await p.waitForTimeout(1600); await p.screenshot({ path: path.join(CAP, nom + ".png") }); };
const CHELEM_K = { chelem: { noms: ["Kévin"], mois: 202703, n: 3, date: 20270304 }, chelemCompte: { Kévin: 3 } };
(async () => {
  const b = await chromium.launch(), ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 300))); };

  /* 1. le gagnant : « C'est toi ! » (clair et sombre) ; une seule fois par appareil */
  for (const sombre of [false, true]) { const tag = sombre ? " (sombre)" : " (clair)";
    const { ctx, p, err } = await page(b, { sombre, session: { role: "perso", nom: "Kévin" }, legendes: CHELEM_K });
    const r = await attendre(p);
    ok(r && r.toi && /C'est toi/i.test(r.txt) && /Tu décroches la Légende/.test(r.txt) && /Grand Chelem/i.test(r.txt) && /3 fois en 2027/.test(r.txt) && /🎁/.test(r.txt) && r.plaque, "Kévin gagne 🎩 Grand Chelem : « 🎉 C'est toi ! Tu décroches la Légende », condition en une ligne, 🎁 ce qu'elle rapporte, sa plaque" + tag, r);
    ok(r && r.large, "rien ne dépasse à 390 px" + tag);
    ok(r && /jx\.chelem/.test(r.vues), "notée vue sur cet appareil (versus.legVues)" + tag, r && r.vues);
    await capt(p, "annonce-legende-toi" + (sombre ? "-sombre" : "-clair"));
    await p.evaluate(() => { const b = document.querySelector('.leg-an [data-lga="ok"]'); if (b) b.click(); });
    ok(!(await p.$(".leg-an")), "« Génial ! » ferme la fenêtre" + tag);
    await p.evaluate(() => annoncerLegendes()); await p.clock.runFor(1000);
    ok(!(await p.$(".leg-an")), "déjà vue : plus jamais annoncée sur cet appareil" + tag);
    ok(!err.length, "0 erreur JS" + tag, err); await ctx.close(); }

  /* 2. un autre pilote : « 🏆 Kévin décroche la Légende » (clair et sombre) */
  for (const sombre of [false, true]) { const tag = sombre ? " (sombre)" : " (clair)";
    const { ctx, p, err } = await page(b, { sombre, session: { role: "perso", nom: "Devlin" }, legendes: CHELEM_K });
    const r = await attendre(p);
    ok(r && !r.toi && /🏆 Kévin décroche la Légende/.test(r.txt) && /Grand Chelem/i.test(r.txt) && !/C'est toi/i.test(r.txt) && /Bravo/.test(r.txt) && r.n === 1 && !r.plaque, "Devlin voit « 🏆 Kévin décroche la Légende 🎩 Grand Chelem », sobre (pas de « C'est toi »)" + tag, r);
    ok(r && r.large, "rien ne dépasse à 390 px" + tag);
    await capt(p, "annonce-legende-autre" + (sombre ? "-sombre" : "-clair"));
    ok(!err.length, "0 erreur JS" + tag, err); await ctx.close(); }

  /* 3. plusieurs à la fois (jeux + Bourse) : UNE seule fenêtre qui les liste */
  { const { ctx, p, err } = await page(b, { session: { role: "perso", nom: "Nicolas" }, legendes: Object.assign({ detective: { noms: ["Théo", "Clément"], bonnes: 30, date: 20270302 } }, CHELEM_K), exclusifs: { devin: { nom: "Devlin", mois: 202702 } } });
    const r = await attendre(p);
    const n = await p.evaluate(() => document.querySelectorAll(".leg-an").length);
    ok(r && n === 1 && r.n === 3 && /3 Légendes décrochées/i.test(r.txt) && /Kévin décroche/.test(r.txt) && /Théo et Clément décrochent/.test(r.txt) && /Devlin décroche la Légende/.test(r.txt) && /Le Devin/i.test(r.txt), "3 Légendes (🎩, 🕵️ ex æquo, 🔮 de la Bourse) : une seule fenêtre qui les liste", r);
    ok(r && r.large, "rien ne dépasse à 390 px (3 Légendes)");
    await capt(p, "annonce-legende-trois-clair");
    ok(!err.length, "0 erreur JS", err); await ctx.close(); }

  /* 4. jamais une provisoire ; 5. trop ancienne : pas de fenêtre */
  { const { ctx, p, err } = await page(b, { session: { role: "perso", nom: "Devlin" }, legendes: { reforgee: null, reforgeeProv: { noms: ["Kévin"], s: 60, j: 20271222 } } });
    const r = await attendre(p, 6000); ok(!r, "🏆 Coupe reforgée seulement « en tête (provisoire) » : aucune annonce");
    ok(!err.length, "0 erreur JS", err); await ctx.close(); }
  { const { ctx, p, err } = await page(b, { quand: "2027-08-20T10:00:00", session: { role: "perso", nom: "Devlin" }, legendes: { chelem: { noms: ["Kévin"], mois: 202703, n: 3, date: 20270304 } } });
    const r = await attendre(p, 6000); const v = await p.evaluate(() => localStorage.getItem("versus.legVues") || "");
    ok(!r && /jx\.chelem/.test(v), "Légende figée il y a plus de 45 jours (nouvel appareil) : pas de fenêtre, notée vue");
    ok(!err.length, "0 erreur JS", err); await ctx.close(); }

  /* 0. ✅ ouvert à tous (Théo, 12/12/2026), sans le passe-droit des tests (verrou: true = pas de LEG_ANN_TEST) : un joueur voit l'annonce SEULEMENT quand une Légende est réellement figée */
  { const { ctx, p, err } = await page(b, { verrou: true, session: { role: "perso", nom: "Devlin" }, legendes: CHELEM_K });
    const r = await attendre(p), d = await p.evaluate(() => LEG_ANN_JOUEURS);
    ok(d === true && r && /🏆 Kévin décroche la Légende/.test(r.txt) && !/€/.test(r.txt), "ouvert à tous : un joueur (Devlin) voit l'annonce d'une Légende réellement gagnée (Kévin), jamais un montant", r);
    ok(!err.length, "ouvert à tous : 0 erreur JS", err); await ctx.close(); }
  for (const [quand, legendes, quoi] of [["2026-12-12T10:00:00", {}, "aujourd'hui (12/12/2026), aucune Légende gagnée"], ["2027-01-01T10:00:00", {}, "le 1/1/2027, aucune Légende gagnée"], ["2027-12-23T10:00:00", { reforgee: null, reforgeeProv: { noms: ["Kévin"], s: 60, j: 20271222 } }, "le 23/12/2027, une Légende seulement provisoire"]]) {
    const { ctx, p, err } = await page(b, { verrou: true, quand, session: { role: "perso", nom: "Devlin" }, legendes });
    await p.clock.runFor(4000);
    await p.evaluate(() => { document.querySelectorAll(".revel:not(.leg-an), .regles, .tuto, .nvs").forEach(x => x.remove()); annoncerLegendes(); });
    await p.clock.runFor(3000);
    const v = await p.evaluate(() => ({ an: !!document.querySelector(".leg-an"), txt: /décroche/.test(document.body.innerText), vues: localStorage.getItem("versus.legVues") || "" }));
    ok(!v.an && !v.txt && !/jx\.|ex\./.test(v.vues) && !err.length, "ouvert à tous, " + quoi + " : aucune annonce (rien d'inventé, rien de provisoire)", { v, err }); await ctx.close(); }
  /* 0 bis. 🔒 verrou REFERMÉ par le test (LEG_ANN_JOUEURS = false) : un joueur ne voit RIEN */
  { const { ctx, p, err } = await page(b, { verrou: true, annFerme: true, session: { role: "perso", nom: "Devlin" }, legendes: CHELEM_K });
    await p.clock.runFor(4000);
    await p.evaluate(() => { document.querySelectorAll(".revel, .regles, .tuto, .nvs").forEach(x => x.remove()); annoncerLegendes(); });
    await p.clock.runFor(3000);
    const v = await p.evaluate(() => !![...document.querySelectorAll(".revel")].find(x => /décroche/.test(x.textContent)));
    ok(!v && !err.length, "verrou refermé : un joueur ne voit pas l'annonce quand LEG_ANN_JOUEURS = false", { v, err }); await ctx.close(); }

  /* 6. stockage local bloqué : l'annonce s'affiche, sans erreur */
  { const { ctx, p, err } = await page(b, { session: { role: "perso", nom: "Devlin" }, legendes: {} });
    await p.clock.runFor(4000);
    await p.evaluate(L => { Storage.prototype.getItem = () => { throw new Error("bloqué"); }; Storage.prototype.setItem = () => { throw new Error("bloqué"); };
      document.querySelectorAll(".revel, .regles, .tuto, .nvs").forEach(x => x.remove()); JXS.r = Object.assign({}, JXS.r || { ok: true, classement: [] }, { legendes: L }); annoncerLegendes(); }, CHELEM_K);
    const r = await attendre(p, 12000); ok(r && /Kévin décroche/.test(r.txt), "stockage local bloqué : l'annonce s'affiche quand même", r);
    ok(!err.length, "stockage local bloqué : 0 erreur JS", err); await ctx.close(); }

  /* 7. « réduire les animations » : pas de confettis, même pour le gagnant */
  { const { ctx, p, err } = await page(b, { reduit: true, session: { role: "perso", nom: "Kévin" }, legendes: CHELEM_K });
    const r = await attendre(p); const anim = await p.evaluate(() => { const h = document.querySelector(".leg-hourra"); return h ? getComputedStyle(h).animationName : "?"; });
    ok(r && r.toi && !r.conf && anim === "none", "réduire les animations : « C'est toi ! » sans confettis ni animation", { r, anim });
    ok(!err.length, "0 erreur JS", err); await ctx.close(); }

  /* 8. aperçu admin (Réglages › Aperçus) : exemple inventé, rien n'est noté ; « l'autre version » */
  { const { ctx, p, err } = await page(b, { admin: true, session: { role: "admin" }, legendes: {} });
    await p.clock.runFor(4000);
    const t = await p.evaluate(() => { document.querySelectorAll(".revel, .regles, .tuto, .nvs").forEach(x => x.remove()); const h = htmlApercus().html; return /data-baleg/.test(h) && /Annonce d'une Légende/.test(h); });
    ok(t, "Réglages › Aperçus : la tuile « ✨ Annonce d'une Légende »");
    await p.evaluate(() => apercuAnnonceLegende(false)); const a1 = await attendre(p, 1000);
    ok(a1 && /Aperçu admin/.test(a1.txt) && /exemple inventé/.test(a1.txt) && /décroche la Légende/.test(a1.txt) && !a1.toi && !a1.vues, "aperçu : version d'un autre pilote, marquée « exemple inventé », rien de noté", a1);
    await p.evaluate(() => document.querySelector('.leg-an [data-lga="autre"]').click()); const a2 = await attendre(p, 1000);
    ok(a2 && a2.toi && /C'est toi/i.test(a2.txt) && !a2.vues, "aperçu : « Voir la version C'est toi ! »", a2);
    ok(!err.length, "0 erreur JS", err); await ctx.close(); }

  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
