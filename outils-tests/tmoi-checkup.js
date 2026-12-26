/* Test du check-up de Moi (17/12/2026) · chaque point corrigé, prouvé par OUI/NON. Fausses données uniquement (serveur Google intercepté,
   montants et noms de comptes inventés). Sur l'ancienne version, ces contrôles répondent NON ; après le check-up, OUI.
   A adresse du Versus adoptée une seule fois, adresse collée à la main jamais remplacée · B saisies (2e saisie gardée, brouillon qui ne suit pas
   d'un fichier à l'autre, « Oublier ce fichier » efface tout ce qui est propre au fichier, heure de la copie hors connexion)
   C bandeau « plus de photo du soir » (3 jours de bourse, fériés) · D projection en 2035 et en 2050 · E Stats rapide avec 24 ans d'historique
   F compte favori et départ des graphes lus du fichier (avec et sans) · G frais Linxea déjà retirés par le fichier (« fraisAuto », avec et sans) · H parts Artema « 1.234,5678 »
   I mémoire partagée : aucune clé de Moi d'un prénom accentué ne voyage · J pdf.js servi par l'appli (aucun autre site)
   K réponses du fichier à un ordre : « partiel » (versement écrit, achat pas encore), « structure » (colonnes déplacées), « avertissement »
   L ancien profil simple : « doublon » (même mouvement renvoyé en moins de 10 min) expliqué, rien de perdu
   Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/tmoi-checkup.js  (PORT=…) */
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
const PORT = process.env.PORT || 8771, RACINE = path.join(__dirname, "..");
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); };
const URL_ = t => "https://script.google.com/macros/s/FAUX" + t + "/exec";
const TYPES = [{ nom: "Achat", tresorerie: -1, quantite: 1, flux: 0 }, { nom: "Vente", tresorerie: 1, quantite: -1, flux: 0 }, { nom: "Apport", tresorerie: 1, quantite: 0, flux: 1 }, { nom: "Retrait", tresorerie: -1, quantite: 0, flux: 1 }, { nom: "Frais en parts", tresorerie: 0, quantite: -1, flux: 0 }];
const moi = (tag, extra) => Object.assign({ ok: true, version: 14, genere: "2026-12-16T10:00:00", majTexte: "", versusLie: true, anomalies: "", rappel: "", marches: "",
  synthese: { valeur: 5000, apports: 4000, gain: 1000, gainPct: 0.25, epargne: 0, financier: 5000 }, indices: [],
  enveloppes: [{ nom: "CTO Test" + tag, type: "env", valeur: 2000, gain: 0, gainPct: 0, twr: 0 }, { nom: "PEA Test" + tag, type: "env", valeur: 3000, gain: 0, gainPct: 0, twr: 0 }],
  groupes: [], fiscalite: [], epargne: [], supports: [], histoAV: null, immo: [], frais: [], moisParMois: [], cibles: null, objectif: null,
  parametres: { rappels: [] }, prets: null, alertes: [], perfLignes: null, historique: null, signal: null, dernierePhoto: null,
  ref: { enveloppes: [{ nom: "CTO Test" + tag, regime: "CTO", perimetre: "Portefeuille", statut: "Ouvert" }, { nom: "PEA Test" + tag, regime: "PEA", perimetre: "Portefeuille", statut: "Ouvert" }],
    types: TYPES, actifs: [{ code: "ZZ" + tag, nom: "Fonds inventé " + tag }], cours: { ["ZZ" + tag]: 5.5 }, detenu: [], journal: [], raccourcis: [] } }, extra || {});
const versus = (nom, adr, role) => ({ ok: true, genere: "2026-12-16T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie"], personnes: [{ nom: "Kévin", rows: [] }, { nom: "Théo", rows: [] }],
  marche: { indices: [], mois: [], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" }, marchesMoi: null, objectifs: [], journal: [], joursModif: 7,
  ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {}, liaison: { active: false, personnes: [] }, lignes: {}, premierMillion: null,
  session: { role: role || "perso", nom }, moiAdresse: adr || null, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {} });
const lecture = c => c.action === "data" || !c.action;
/* o : { quand, nom, moiAdresse, depart, fichier(tag, corps, route), init(localStorage), avant(page) } */
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" }), p = await ctx.newPage(), err = [], envois = [];
  p.on("pageerror", e => err.push(e.message));
  await p.clock.setFixedTime(new Date(o.quand || "2026-12-16T10:00:00"));
  await p.route("https://script.google.com/**", async r => { const u = r.request().url(); let c = {}; try { c = JSON.parse(r.request().postData() || "{}"); } catch (e) { /* lecture GET */ }
    const m = /FAUX(\w+)\/exec/.exec(u);
    if (m) { envois.push({ f: m[1], a: c.action, c }); const rep = o.fichier ? await o.fichier(m[1], c, r) : undefined; if (rep === "fait") return; return r.fulfill({ contentType: "application/json", body: JSON.stringify(rep || moi(m[1])) }); }
    r.fulfill({ contentType: "application/json", body: JSON.stringify(versus(o.nom || "Kévin", o.moiAdresse, o.role)) }); });
  await p.addInitScript(([a, init]) => { if (sessionStorage.getItem("init")) return; sessionStorage.setItem("init", "1");
    localStorage.setItem("versus.cle", "cle-de-test"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1");
    localStorage.setItem("versus.moi.api", a); localStorage.setItem("versus.moi.cle", "cle-de-test"); localStorage.setItem("versus.etat", JSON.stringify({ ouverture: "moi" }));
    if (init) (new Function("localStorage", init))(localStorage); }, [URL_(o.depart || "A"), o.init ? "(" + o.init.toString() + ")(localStorage)" : ""]);
  if (o.avant) await o.avant(p);
  await p.goto("http://localhost:" + PORT + "/index.html");
  await attendre(p);
  return { p, err, envois, ctx };
}
const sansTuto = p => p.evaluate(() => document.querySelectorAll(".tuto, .guide, .bulle-portrait, .m-folle").forEach(x => x.remove()));
const attendre = async p => { await p.waitForFunction(() => window.Moi && document.querySelector("#v-moi [data-m-ong]"), null, { timeout: 20000 }).catch(() => {}); await p.waitForTimeout(1000); await sansTuto(p); };
const ouvrirType = async (p, type, montant) => { await p.evaluate(() => Moi.saisir()); await p.waitForTimeout(400); await sansTuto(p);
  await p.evaluate(t => { const b = document.querySelector('#m-saisie [data-type="' + t + '"]'); if (b) b.click(); }, type); await p.waitForTimeout(300); await sansTuto(p);
  if (montant !== undefined) { await p.fill("#f-montant", String(montant)); await p.waitForTimeout(150); } };
const suivant = async (p, ms) => { await sansTuto(p); await p.evaluate(() => document.querySelector("#f-envoyer").click()); await p.waitForTimeout(ms || 300); };
const fermer = p => p.evaluate(() => { const x = document.querySelector("#m-fermer-saisie"); if (x) x.click(); });
const etatForm = p => p.evaluate(() => { const s = document.querySelector("#m-saisie"), m = document.querySelector("#f-montant"), e = document.querySelector("#fo-env"), bt = document.querySelector("#f-envoyer");
  return { ouvert: !!s && !s.hidden, montant: m ? m.value : null, env: e ? e.value : null, bouton: bt ? bt.textContent : "", tuile: ((document.querySelector('#m-saisie [data-type="Apport"]') || {}).innerText || "").replace(/\s+/g, " "),
    txt: s && !s.hidden ? s.innerText.replace(/\s+/g, " ") : "" }; });
const texteMoi = p => p.evaluate(() => (document.querySelector("#v-moi") || document.body).innerText.replace(/\s+/g, " "));
const ongletMoi = (p, o) => p.evaluate(x => { const t = document.querySelector('#v-moi [data-m-ong="' + x + '"]'); if (t) t.click(); }, o);

(async () => {
  const b = await chromium.launch();

  /* A · adresse donnée par le Versus */
  { const { p, err, ctx } = await page(b, { moiAdresse: URL_("B") });
    const api = () => p.evaluate(() => localStorage.getItem("versus.moi.api"));
    ok(await api() === URL_("B"), "A · la nouvelle adresse donnée par le Versus est adoptée toute seule (une fois)");
    await p.evaluate(a => Moi.connecter(a), URL_("A")); await p.waitForTimeout(300);
    await p.reload(); await attendre(p);
    ok(await api() === URL_("A"), "A · adresse recollée à la main : jamais remplacée ensuite par celle du Versus", await api());
    ok(!err.length, "A · 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  { const { p, err, ctx } = await page(b, { moiAdresse: URL_("B"), init: ls => ls.setItem("versus.moi.adrVue", "https://script.google.com/macros/s/FAUXB/exec") });
    ok(await p.evaluate(() => localStorage.getItem("versus.moi.api")) === URL_("A"), "A · adresse du Versus déjà proposée une fois (et quittée) : pas d'adoption une 2e fois");
    ok(!err.length, "A · 0 erreur JS (2)", err.slice(0, 3)); await ctx.close(); }

  /* B · saisies */
  { let n = 0;
    const { p, err, ctx } = await page(b, { fichier: async (f, c, r) => { if (c.action !== "ordre") return; if (++n > 1) return { ok: true, message: "Ordre enregistré." };
      await new Promise(x => setTimeout(x, 2500)); await r.abort("internetdisconnected"); return "fait"; } });
    await ouvrirType(p, "Apport", "111"); await suivant(p);
    await ouvrirType(p, "Apport", "222"); await p.waitForTimeout(3300);
    const e = await etatForm(p), t = await p.evaluate(() => ((document.querySelector("#toast") || {}).innerText || "").replace(/\s+/g, " "));
    ok(e.ouvert && e.montant === "222", "B · le 1er envoi (111) échoue pendant une 2e saisie : la 2e saisie (222) reste à l'écran, pas écrasée", e);
    ok(/précédent n'est pas enregistré/.test(t) && /gardé/.test(t), "B · un message dit que l'ordre précédent n'est pas passé et qu'il est gardé", t);
    await suivant(p, 1500);
    await p.evaluate(() => Moi.saisir()); await p.waitForTimeout(400); const tuile = (await etatForm(p)).tuile;
    await p.evaluate(() => { const x = document.querySelector('#m-saisie [data-type="Apport"]'); if (x) x.click(); }); await p.waitForTimeout(300);
    const e2 = await etatForm(p);
    ok(n === 2 && /gardée/.test(tuile) && e2.montant === "111" && /joindre ton fichier/.test(e2.txt), "B · 222 enregistré, puis l'ordre refusé (111) se retrouve, avec son explication", { n, tuile, m: e2.montant });
    ok(!err.length, "B · 0 erreur JS (envoi raté)", err.slice(0, 3)); await ctx.close(); }
  { const { p, err, ctx } = await page(b, {});
    await ouvrirType(p, "Apport", "333"); await fermer(p); await p.waitForTimeout(200);
    await p.evaluate(() => Moi.saisir()); await p.waitForTimeout(300);
    ok(/gardée/.test((await etatForm(p)).tuile), "B · ✕ pendant une saisie : elle est gardée (même fichier)");
    await fermer(p);
    await p.evaluate(a => Moi.connecter(a), URL_("C")); await p.waitForTimeout(1500); await attendre(p);
    await ouvrirType(p, "Apport"); const e = await etatForm(p);
    ok(!/gardée/.test(e.tuile) && !e.montant, "B · autre fichier relié : le brouillon de l'ancien fichier ne le suit pas", e);
    await fermer(p);
    /* « Oublier ce fichier » : tout ce qui est propre au fichier part ; les réglages d'affichage restent */
    await p.evaluate(() => { const s = (k, v) => localStorage.setItem(k, v);
      ["cloture", "objConnus", "regul", "objets", "regles", "secrets", "fraisLx", "afficheurs"].forEach(k => s("versus.moi." + k + ".Kévin", "x"));
      s("versus.moi.paliers", "[1]"); s("versus.moi.derniereEnv", "PEA TestA"); s("versus.moi.adrVue", "y"); s("versus.moi.jours", "[\"2026-12-16\"]"); });
    await p.evaluate(() => Moi.oublier()); await p.waitForTimeout(300);
    const reste = await p.evaluate(() => Object.keys(localStorage).filter(k => /^versus\.moi\./.test(k)));
    const propres = reste.filter(k => /\.Kévin$|paliers|derniereEnv|adrVue|^versus\.moi\.(api|cle|cache)$/.test(k));
    ok(!propres.length, "B · « Oublier ce fichier » efface les clés propres au fichier (paliers, clôture, objets, rappels…)", propres);
    ok(reste.includes("versus.moi.jours"), "B · « Oublier ce fichier » garde les jours de visite (pas liés au fichier)", reste);
    ok(!err.length, "B · 0 erreur JS (brouillons, oubli)", err.slice(0, 3)); await ctx.close(); }
  { const { p, err, ctx } = await page(b, { avant: p => p.addInitScript(() => { localStorage.setItem("versus.moi.cacheLe", "123");
      const set = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === "versus.moi.cache") throw new DOMException("plein", "QuotaExceededError"); return set.call(this, k, v); }; }) });
    const le = await p.evaluate(() => localStorage.getItem("versus.moi.cacheLe"));
    ok(le === "123", "B · stockage plein : l'heure de la copie hors connexion n'est pas avancée (copie pas faite)", le);
    ok(!err.length, "B · 0 erreur JS (stockage plein)", err.slice(0, 3)); await ctx.close(); }

  /* C · photo du soir arrêtée */
  const photo = async (quand, dp, role, extra) => { const { p, err, ctx } = await page(b, { quand, role, fichier: async (f, c) => lecture(c) ? moi(f, Object.assign(dp === undefined ? {} : { dernierePhoto: dp }, extra || {})) : undefined });
    await ongletMoi(p, "jour"); await p.waitForTimeout(400); const t = await texteMoi(p) + " " + await p.evaluate(() => { const d = document.createElement("div"); d.innerHTML = Moi.notifications(); return d.innerText.replace(/\s+/g, " "); }), w = await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1); await ctx.close();
    return { t: /ne prend plus sa photo du soir|Plus de photo du soir/.test(t), joueur: /Ton fichier ne prend plus sa photo du soir \(ton patrimoine à 18 h\) depuis le 10\/12 : préviens Théo\./.test(t), admin: /Plus de photo du soir depuis le 10\/12 : ouvre le fichier/.test(t), retard: /Relevé automatique en retard/.test(t), autre: /Autre souci inventé/.test(t), err, w }; };
  { let r = await photo("2026-12-16T10:00:00", "2026-12-10");
    ok(r.t && r.w && !r.err.length, "C · dernière photo le jeu. 10/12, on est le mer. 16 au matin (3 séances sans photo) : le bandeau s'affiche, sans débordement", r);
    r = await photo("2026-12-16T10:00:00", "2026-12-11"); ok(!r.t, "C · 2 séances sans photo seulement : pas de bandeau");
    r = await photo("2026-12-16T10:00:00"); ok(!r.t && !r.err.length, "C · fichier qui donne « dernierePhoto: null » : rien ne change, 0 erreur", r);
    r = await photo("2026-12-16T10:00:00", "absent"); ok(!r.t && !r.err.length, "C · date illisible : rien ne change, 0 erreur", r);
    r = await photo("2026-12-29T10:00:00", "2026-12-23"); ok(!r.t, "C · Noël et le 26 (bourse fermée) ne comptent pas : pas de bandeau le 29 au matin");
    r = await photo("2026-12-29T20:00:00", "2026-12-23"); ok(r.t, "C · le 29 après 19 h, la 3e séance sans photo est passée : bandeau");
    r = await photo("2026-12-16T10:00:00", "2026-12-10", "perso", { anomalies: "⚠ Relevé automatique en retard (3 jours) ▸ Autre souci inventé" });
    ok(r.joueur && !r.admin && !r.retard && r.autre, "C · joueur : « Ton fichier ne prend plus sa photo du soir (ton patrimoine à 18 h) depuis le 10/12 : préviens Théo. », sans 2e alerte « Relevé automatique en retard » (les autres restent)", r);
    r = await photo("2026-12-16T10:00:00", "2026-12-10", "admin"); ok(r.admin && !r.joueur, "C · admin : ce qu'il faut faire dans le fichier", r);
    r = await photo("2026-12-16T10:00:00", "2026-12-11", "perso", { anomalies: "⚠ Relevé automatique en retard (2 jours)" }); ok(!r.t && r.retard, "C · pas de bandeau photo : l'alerte « Relevé automatique en retard » du fichier reste", r); }
  /* C bis · 26/12/2026 (Théo) : « Relevé automatique en retard » à cause d'un jour férié = fausse alerte, masquée ; un vrai retard reste */
  await Promise.all([["24/12", "2026-12-26T09:18:00", 0, "samedi 26/12, relevé du 24"], ["24/12", "2026-12-28T10:00:00", 0, "lundi 28/12 au matin"], ["24/12", "2026-12-29T10:00:00", 1, "mardi 29/12, le relevé du 28 manque"], ["23/12", "2026-12-26T09:18:00", 1, "26/12, le relevé du 24 manque"],
    ["31/12", "2027-01-02T10:00:00", 0, "2 janvier, relevé du 31/12"], ["25/03", "2027-03-30T10:00:00", 0, "mardi après Pâques 2027"], ["24/12", "2049-12-27T10:00:00", 0, "lundi 27/12/2049"], ["15/12", "2026-12-17T10:00:00", 1, "jour ordinaire"]].map(async ([j, q, vrai, t]) => {
    const an = "⚠ Relevé automatique en retard (dernier : " + j + ") → Extensions › Apps Script › exécuter « snapshotQuotidien »     ▸ Autre souci inventé", r = await photo(q, undefined, "perso", { anomalies: an });
    ok(r.retard === !!vrai && r.autre && !r.err.length, "C bis · " + t + " : " + (vrai ? "vraie alerte, montrée" : "fausse alerte, masquée") + " (les autres anomalies restent)", r); }));
  { const src = fs.readFileSync(path.join(__dirname, "..", "moi.js"), "utf8"); ok((src.match(/!maintenant && window\.DATE_SIM/g) || []).length === 2, "C bis · aperçu à une date future : ni « relevé en retard », ni « photo arrêtée » (le fichier est celui d'aujourd'hui)"); }
  { const r = await photo("2026-12-26T09:18:00", "2026-12-24", "perso", { anomalies: "⚠ Relevé automatique en retard (dernier : 24/12) → Extensions › Apps Script" }), n = r; ok(!n.retard && !n.t && !n.err.length, "C bis · le 26/12, sans autre anomalie : aucune alerte", r); }

  /* D · projection après 2035 */
  for (const quand of ["2035-03-01T10:00:00", "2050-06-01T10:00:00"]) {
    const an = +quand.slice(0, 4);
    const { p, err, ctx } = await page(b, { quand, fichier: async (f, c) => lecture(c) ? moi(f, { genere: quand, epargne: [{ nom: "Livret A", solde: 10000, taux: 0.017 }] }) : undefined });
    await ongletMoi(p, "patrimoine"); await p.waitForTimeout(500);
    await p.evaluate(() => { const d = document.querySelector('details[data-acc="m-proj"]'); if (d && !d.open) d.open = true; }); await p.waitForTimeout(500);
    const z = await p.evaluate(() => { const z = document.querySelector(".m-proj"); if (!z) return null;
      return { chips: [...z.querySelectorAll("[data-pj-h]")].map(x => +x.dataset.pjH || +x.textContent), h: (z.querySelector("#pj-h-v") || {}).textContent || "", tuiles: [...z.querySelectorAll(".pj-t b")].map(x => x.textContent), max: +((z.querySelector('input[type="range"]#pj-h, #pj-h') || {}).max || 0) }; });
    ok(!!z && z.chips.length >= 2 && z.chips.every(x => x > an) && +String(z.h).replace(/\D/g, "").slice(0, 4) > an && z.max >= an + 30, "D · en " + an + " : la projection propose des années à venir (raccourcis, curseur jusqu'à " + (an + 30) + " au moins)", z);
    ok(!!z && z.tuiles.length > 0 && z.tuiles.every(t => /\d/.test(t) && !/NaN|Infinity/.test(t)), "D · en " + an + " : chiffres de la projection lisibles (pas de NaN)", z && z.tuiles);
    ok(!err.length, "D · en " + an + " : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }

  /* E · Stats avec 24 ans d'historique (en 2050) */
  { const rows = []; let v = 10000, ip = 100; const fin = Date.UTC(2050, 5, 1), d0 = fin - 24 * 365 * 864e5;
    for (let t = d0; t <= fin; t += 864e5) { const d = new Date(t), j = d.getUTCDay(), i = (t - d0) / 864e5; if (j === 0 || j === 6) continue; const r = 1 + 0.0003 + 0.01 * Math.sin(i / 7); v = v * r + 20; ip *= r;
      rows.push([+(d.toISOString().slice(0, 10).replace(/-/g, "")), Math.round(v), 10000 + rows.length * 20, +ip.toFixed(2), +(100 + i / 50).toFixed(2), +(100 + i / 40).toFixed(2), +ip.toFixed(2), null, +(100 + i / 90).toFixed(2), null, Math.round(v * .7), 7000 + rows.length * 14, null, null, Math.round(v * .3), 3000 + rows.length * 6, null, null]); }
    const h = { cols: ["d", "v", "a", "ip", "isp", "inq", "pea", "cto", "av", "cr", "v_pea", "a_pea", "v_cto", "a_cto", "v_av", "a_av", "v_cr", "a_cr"], rows };
    const corps = moi("B", { genere: "2050-06-01T10:00:00", historique: h, dernierePhoto: "2050-05-31", synthese: { valeur: rows[rows.length - 1][1], apports: 10000, gain: 0, gainPct: 0, epargne: 0, financier: rows[rows.length - 1][1] } });
    const { p, err, ctx } = await page(b, { quand: "2050-06-01T10:00:00", depart: "B", fichier: async (f, c) => lecture(c) ? corps : undefined });
    const ms = await p.evaluate(async () => { const x = document.querySelector('#v-moi [data-m-ong="stats"]'); const t = performance.now(); x.click(); await new Promise(r => requestAnimationFrame(() => setTimeout(r, 0))); return Math.round(performance.now() - t); });
    ok(ms < 500, "E · Stats avec 24 ans de photos du soir (" + rows.length + ") s'ouvre en moins d'une demi-seconde (" + ms + " ms)", ms);
    ok(!err.length, "E · 0 erreur JS", err.slice(0, 3)); await ctx.close(); }

  /* F · compte favori et départ des graphes : lus du fichier */
  { const mpm = ["2026-03", "2026-04", "2026-05", "2026-06", "2026-07", "2026-08", "2026-09", "2026-10", "2026-11"].map((m, i) => ({ mois: m, bourse: 1000 + i * 100, epargne: 500, uc: 0 }));
    for (const avec of [true, false]) {
      const { p, err, ctx } = await page(b, { fichier: async (f, c) => lecture(c) ? moi(f, Object.assign({ moisParMois: mpm }, avec ? { favoriEnv: "PEA", departGraphes: "2026-07" } : {})) : undefined });
      await ouvrirType(p, "Apport"); const e = await etatForm(p); await fermer(p);
      await ongletMoi(p, "patrimoine"); await p.waitForTimeout(500);
      const t = await p.evaluate(() => ((document.querySelector('[data-acc="m-ptemps"] summary') || {}).innerText || "").replace(/\s+/g, " "));
      if (avec) { ok(e.env === "PEA TestA", "F · « favoriEnv: PEA » donné par le fichier : le versement part d'office sur le PEA", e);
        ok(/depuis l'achat \(juil\. 2026\)/.test(t), "F · « departGraphes » donné par le fichier : « Patrimoine dans le temps » part de l'achat (juil. 2026)", t); }
      else { ok(e.env === "CTO TestA", "F · sans favori dans le fichier : rien d'imposé (1er compte)", e);
        ok(/depuis fin mars 2026/.test(t), "F · sans départ dans le fichier : la courbe part du 1er mois connu", t); }
      ok(!err.length, "F · 0 erreur JS (" + (avec ? "avec" : "sans") + " les champs)", err.slice(0, 3)); await ctx.close(); } }

  /* G · frais Linxea déjà retirés tout seuls par le fichier (FraisAV) : champ « fraisAuto » de la réponse ; sans lui, rien ne change */
  { const lx = extra => async (f, c) => { if (!lecture(c)) return; const m = Object.assign(moi(f), extra); m.ref.enveloppes.push({ nom: "AV Linxea Test", regime: "AV", perimetre: "Portefeuille", statut: "Ouvert" }); return m; };
    for (const [cas, extra, attendu] of [["fraisAuto: \"AV Linxea Test\"", { fraisAuto: "AV Linxea Test" }, false], ["fraisAuto: [\"AV Linxea Test\"]", { fraisAuto: ["Autre AV", "AV Linxea Test"] }, false],
      ["fraisAuto pour une autre enveloppe", { fraisAuto: "Autre AV" }, true], ["sans le champ (ancien fichier)", {}, true]]) {
      const { p, err, ctx } = await page(b, { quand: "2026-12-21T10:00:00", fichier: lx(extra) });
      await ongletMoi(p, "jour"); await p.waitForTimeout(300); const t = /Frais de gestion Linxea/.test(await p.evaluate(() => document.body.innerText));
      ok(t === attendu, "G · " + cas + " : rappel « Frais de gestion Linxea à saisir » " + (attendu ? "affiché (comme avant)" : "masqué (le fichier les retire déjà lui-même)"));
      ok(!err.length, "G · 0 erreur JS (" + cas + ")", err.slice(0, 3)); await ctx.close(); } }

  /* H · parts Artema tapées « 1.234,5678 » (point des milliers) */
  { const sup = [{ nom: "Fonds euros", investi: 20000, valeur: 20300 }, { nom: "Artema Décembre 2026", investi: 10000, valeur: 9790, pv: -210, pvPct: -0.021 }, { nom: "Total AV", investi: 30000, valeur: 30090 }];
    const corps = moi("A", { supports: sup, histoAV: { dates: [], ordres: [["2026-08-19", "Achat", "ARTEMA", 10000], ["2026-12-07", "Relevé", "ARTEMA", 9790]] }, enveloppes: [{ nom: "Assurance-vie", type: "env", valeur: 30090 }],
      parametres: { rappels: [{ nom: "Artema : niveau initial de l'indice", derniere: "saisi", prochaine: "", statut: "✓ Fait" }, { nom: "Relevé Quintessa (Artema) de fin de mois (Ordres)", derniere: "2026-12-04", prochaine: "2027-01-01", statut: "⚠ À faire" }],
        taux: {}, fondsEuros: {}, artema: { suivi: true, initial: 1305.12, actuel: 1299.12, date: "2026-12-04", histo: [["2026-12-04", 1299.12]] }, appart: null },
      ref: { enveloppes: [{ nom: "AV Quintessa Banque Pop." }], actifs: [], journal: [], types: TYPES } });
    const { p, err, ctx } = await page(b, { quand: "2027-01-02T10:00:00", nom: "Théo", fichier: async (f, c) => lecture(c) ? corps : { ok: true } });
    await p.evaluate(() => { D.session.role = "admin"; const x = document.querySelector("#v-moi [data-af-faire]"); if (x) x.click(); }); await p.waitForTimeout(600);
    await p.evaluate(() => { const q = document.querySelector("#pa-qmod"); if (q) q.click(); }); await p.waitForTimeout(300);
    if (await p.locator("#pa-parts").count()) { await p.fill("#pa-parts", "1.234,5678"); await p.waitForTimeout(150); }
    await p.fill("#pa-valeur", "97,84").catch(() => {}); await p.waitForTimeout(300);
    const calc = await p.evaluate(() => (document.getElementById("pa-ligne") || {}).value || "");
    const n = +calc.replace(/\s/g, "").replace(",", ".");
    ok(Math.abs(n - 97.84 * 1234.5678) < 0.05, "H · « 1.234,5678 » parts × 97,84 € = " + calc + " € (point des milliers bien lu)", calc);
    ok(!err.length, "H · 0 erreur JS", err.slice(0, 3)); await ctx.close(); }

  /* I · mémoire partagée : les clés de Moi ne voyagent jamais, même avec un prénom accentué */
  { const s = fs.readFileSync(path.join(RACINE, "js/memoire.js"), "utf8"), J = eval(s.match(/const MEM_JAMAIS = (\/.*\/);/)[1]);
    const cles = ["versus.moi.cloture.Jean Paul", "versus.moi.cloture.Théo", "versus.moi.objConnus.Clément", "versus.moi.paliersVu.Kévin", "versus.moi.regul.Théo", "versus.ordi.Clément"];
    ok(cles.every(k => J.test(k)) && !J.test("versus.moi.pref") && !J.test("versus.moi.recapVu"), "I · clés de Moi avec Théo, Clément, Kévin : marquées « ne voyage jamais » (seuls pref et recapVu voyagent)", cles.filter(k => !J.test(k))); }

  /* J · pdf.js servi par l'appli elle-même */
  { const src = fs.readFileSync(path.join(RACINE, "moi.js"), "utf8"), m = /const PDFJS_URL = "([^"]+)"/.exec(src);
    ok(!!m && !/^https?:/.test(m[1]) && fs.existsSync(path.join(RACINE, m[1], "pdf.min.js")) && fs.existsSync(path.join(RACINE, m[1], "pdf.worker.min.js")) && fs.existsSync(path.join(RACINE, m[1], "LICENSE")),
      "J · pdf.js est rangé dans l'appli (" + (m && m[1]) + ", avec sa licence), plus chargé depuis un autre site");
    if (m && !/^https?:/.test(m[1])) {
      const ctx = await b.newContext({ serviceWorkers: "block" }), p = await ctx.newPage(), dehors = [];
      await p.route("**/*", r => { const u = r.request().url(); if (!u.startsWith("http://localhost:" + PORT)) { dehors.push(u); return r.abort(); } return r.continue(); });
      await p.goto("http://localhost:" + PORT + "/manifest.webmanifest");
      /* un mini PDF inventé avec la phrase « Bonjour 123 » */
      const pdf = "%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 200]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj\n" +
        "4 0 obj<</Length 44>>stream\nBT /F1 18 Tf 20 100 Td (Bonjour 123) Tj ET\nendstream endobj\n5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF";
      const t = await p.evaluate(async ([dir, pdf]) => { await new Promise((ok, ko) => { const s = document.createElement("script"); s.src = "/" + dir + "pdf.min.js"; s.onload = ok; s.onerror = ko; document.head.appendChild(s); });
        pdfjsLib.GlobalWorkerOptions.workerSrc = "/" + dir + "pdf.worker.min.js";
        const doc = await pdfjsLib.getDocument({ data: new TextEncoder().encode(pdf), isEvalSupported: false, disableFontFace: true }).promise;
        const tc = await (await doc.getPage(1)).getTextContent(); return tc.items.map(x => x.str).join(""); }, [m[1], pdf]).catch(e => "erreur " + e.message);
      ok(/Bonjour 123/.test(t) && !dehors.length, "J · pdf.js de l'appli lit un PDF sans rien demander à un autre site", { t, dehors });
      await ctx.close(); } }

  /* K · réponses du fichier à un ordre (faux serveur) */
  const achatAvecVersement = async p => { await ouvrirType(p, "Achat"); await p.selectOption("#f-actif", "ZZA"); await p.fill("#f-qte", "10"); await p.fill("#f-montant", "55"); await p.waitForTimeout(150);
    await suivant(p); await p.evaluate(() => { const x = document.querySelector('[data-apport="1"]'); if (x) x.click(); }); await p.waitForTimeout(150); await suivant(p); await suivant(p, 1500); };
  { const ordres = [];
    const { p, err, ctx } = await page(b, { fichier: async (f, c) => { if (c.action !== "ordre") return; ordres.push(c);
      return ordres.length === 1 ? { ok: false, erreur: "partiel", message: "Ton fichier est tombé en panne au milieu de l'enregistrement.", details: { ecrites: [0], manquantes: [1], cause: "Service indisponible" } } : { ok: true, message: "1 ordre enregistré, 1 était déjà dans ton fichier." }; } });
    await achatAvecVersement(p); const e = await etatForm(p);
    ok(e.ouvert && /Déjà enregistré : Versement du 16\/12/.test(e.txt) && /Pas encore : Achat ZZA du 16\/12/.test(e.txt), "K · « partiel » : la saisie reste là et dit ce qui est passé (versement) et ce qui manque (achat)", e.txt.slice(-400));
    ok(/Renvoyer/.test(e.bouton), "K · « partiel » : le bouton propose « Renvoyer ce qui manque »", e.bouton);
    await suivant(p, 1500); const e2 = await etatForm(p);
    ok(ordres.length === 2 && JSON.stringify(ordres[1].ordres) === JSON.stringify(ordres[0].ordres) && !e2.ouvert, "K · « Renvoyer » renvoie tel quel (le fichier n'écrit que ce qui manque), puis la feuille se ferme", { n: ordres.length, ouvert: e2.ouvert });
    ok(!err.length, "K · 0 erreur JS (partiel)", err.slice(0, 3)); await ctx.close(); }
  { const MSG = "Rien n'a été enregistré : les colonnes de l'onglet « Ordres » de ton fichier ont bougé (C n'est plus « Type »). Remets les colonnes A à G dans l'ordre d'origine.";
    const { p, err, ctx } = await page(b, { fichier: async (f, c) => c.action === "ordre" ? { ok: false, erreur: "structure", message: MSG } : undefined });
    await ouvrirType(p, "Apport", "444"); await suivant(p, 1500); const e = await etatForm(p);
    ok(e.ouvert && e.montant === "444" && e.txt.includes(MSG), "K · « structure » : le message du fichier affiché tel quel, la saisie (444) reste là", e.txt.slice(-300));
    await fermer(p); await p.evaluate(() => Moi.saisir()); await p.waitForTimeout(300);
    ok(/gardée/.test((await etatForm(p)).tuile), "K · « structure » puis ✕ : la saisie est gardée en brouillon");
    ok(!err.length, "K · 0 erreur JS (structure)", err.slice(0, 3)); await ctx.close(); }
  { const ordres = [];
    const { p, err, ctx } = await page(b, { fichier: async (f, c) => { if (c.action !== "ordre") return; ordres.push(c);
      return c.forcer ? { ok: true, message: "Ordre enregistré." } : { ok: false, erreur: "avertissement", message: "Le même mouvement a été envoyé il y a moins de 10 minutes. L'enregistrer une 2e fois ?" }; } });
    await ouvrirType(p, "Apport", "555"); await suivant(p, 1500); const e = await etatForm(p);
    const bulle = await p.evaluate(() => ((document.querySelector("#toast") || {}).innerText || "").trim());
    ok(e.ouvert && /moins de 10 minutes/.test(e.txt) && e.bouton === "Enregistrer quand même" && /Enregistrer quand même/.test(e.txt.replace(e.bouton, "")) === false, "K · « avertissement » (même mouvement en moins de 10 min) : la question du fichier, et le gros bouton devient « Enregistrer quand même » (un seul bouton)", { bouton: e.bouton, txt: e.txt.slice(-300) });
    ok(/^Versement à confirmer/.test(bulle), "K · la bulle nomme le mouvement (« Versement à confirmer. »)", bulle);
    await suivant(p, 1500);
    ok(ordres.length === 2 && ordres[1].forcer === true && !(await etatForm(p)).ouvert, "K · « Enregistrer quand même » renvoie avec la confirmation, puis la feuille se ferme", ordres.map(o => o.forcer));
    ok(!err.length, "K · 0 erreur JS (avertissement)", err.slice(0, 3)); await ctx.close(); }

  /* L · ancien profil simple : « doublon » */
  { const MSG = "Déjà enregistré : ce mouvement identique (Versement de 50,00 € sur « Livret Test ») a été saisi il y a moins de 10 minutes. Rien n'a été ajouté une 2e fois.";
    const simple = { ok: true, profil: "simple", genere: "2026-12-16T10:00:00", reglages: { personne: "Kévin", appart: {}, pret: {} }, echeancier: [], joursModif: 7,
      comptes: [{ nom: "Livret Test", type: "Livret", statut: "Ouvert" }], soldes: [["2026-12-01", "Livret Test", 1000, "Départ", "2026-12-01 10:00:00", 2]] };
    let lus = 0;
    const { p, err, ctx } = await page(b, { fichier: async (f, c) => { if (lecture(c)) { lus++; return simple; } if (c.action === "soldes") return { ok: false, erreur: "doublon", message: MSG }; } });
    const lus0 = lus;
    await p.evaluate(() => Moi.saisir()); await p.waitForTimeout(500); await sansTuto(p);
    if (await p.locator("#ms-montant").count()) { await p.fill("#ms-montant", "50"); await p.evaluate(() => document.querySelector("#ms-envoyer").click()); await p.waitForTimeout(1500); }
    const r = await p.evaluate(() => ({ toast: ((document.querySelector("#toast") || {}).innerText || "").replace(/\s+/g, " "), ouvert: !(document.querySelector("#ms-saisie") || { hidden: true }).hidden, m: (document.querySelector("#ms-montant") || {}).value }));
    ok(r.toast.includes("Déjà enregistré") && r.ouvert && r.m === "50", "L · profil simple, « doublon » : message clair, la saisie reste à l'écran (rien de perdu)", r);
    ok(lus > lus0, "L · « doublon » : le fichier est relu pour montrer le mouvement déjà enregistré", { lus0, lus });
    ok(!err.length, "L · 0 erreur JS (doublon)", err.slice(0, 3)); await ctx.close(); }

  /* K2 · « partiel » puis la saisie est modifiée : plus de « Renvoyer », le versement déjà écrit ne repart pas */
  { const ordres = [];
    const { p, err, ctx } = await page(b, { fichier: async (f, c) => { if (c.action !== "ordre") return; ordres.push(c);
      return ordres.length === 1 ? { ok: false, erreur: "partiel", message: "Panne au milieu.", details: { ecrites: [0], manquantes: [1], cause: "Service indisponible" } } : { ok: true, message: "Ordre enregistré." }; } });
    await achatAvecVersement(p);
    const vu = await p.evaluate(() => { const t = document.querySelector("#toast"); return t ? !t.hidden && getComputedStyle(t).display !== "none" : false; });
    ok(!vu, "K2 · « partiel » : pas de bulle par-dessus le message rouge (tout est dit dans la feuille)");
    /* retour à l'étape des chiffres, nouvelle quantité */
    await p.evaluate(() => { const b = [...document.querySelectorAll("#m-saisie .m-etapes button, #m-saisie .m-etapes li")].find(x => /Combien|Montant|Chiffres/i.test(x.innerText)); if (b) b.click(); }); await p.waitForTimeout(300);
    if (!(await p.locator("#f-qte").count())) await p.evaluate(() => { const b = document.querySelector("#m-saisie [data-etape='2'], #m-saisie .m-etapes [data-e='2']"); if (b) b.click(); });
    await p.waitForTimeout(300);
    const aQte = await p.locator("#f-qte").count();
    if (aQte) { await p.fill("#f-qte", "11"); await p.fill("#f-montant", "60"); await p.waitForTimeout(200); }
    for (let i = 0; i < 4 && (await etatForm(p)).ouvert && !/Enregistrer|Renvoyer/.test((await etatForm(p)).bouton); i++) await suivant(p);
    const e = await etatForm(p);
    ok(aQte && !/Renvoyer/.test(e.bouton) && /versement est déjà enregistré/.test(e.txt), "K2 · saisie modifiée après « partiel » : le bouton redevient normal et la feuille dit que le versement est déjà enregistré", { aQte, bouton: e.bouton, txt: e.txt.slice(-300) });
    await suivant(p, 1500);
    const o2 = (ordres[1] || {}).ordres || [];
    ok(ordres.length === 2 && o2.length === 1 && o2[0].type === "Achat" && o2[0].quantite === 11, "K2 · seul l'achat modifié part (le versement déjà écrit n'est pas renvoyé)", o2);
    ok(!err.length, "K2 · 0 erreur JS", err.slice(0, 3)); await ctx.close(); }

  /* M · adresse : retaper la clé (même adresse) ne bloque pas une nouvelle adresse ; une adresse collée à la main n'est jamais écrasée */
  { const o = { moiAdresse: URL_("A") }, { p, err, ctx } = await page(b, o);
    await p.evaluate(a => Moi.connecter(a, "cle-de-test"), URL_("A")); await p.waitForTimeout(300);
    o.moiAdresse = URL_("B"); await p.reload(); await attendre(p);
    ok(await p.evaluate(() => localStorage.getItem("versus.moi.api")) === URL_("B"), "M · clé retapée avec la même adresse A, puis le Versus donne B : B est adoptée", await p.evaluate(() => localStorage.getItem("versus.moi.api")));
    ok(!err.length, "M · 0 erreur JS (a)", err.slice(0, 3)); await ctx.close(); }
  { const o = { moiAdresse: URL_("A") }, { p, err, ctx } = await page(b, o);
    await p.evaluate(a => Moi.connecter(a, "cle-de-test"), URL_("C")); await p.waitForTimeout(300);
    for (let i = 0; i < 2; i++) { await p.reload(); await attendre(p); }
    ok(await p.evaluate(() => localStorage.getItem("versus.moi.api")) === URL_("C"), "M · adresse C collée à la main alors que le Versus redonne l'ancienne A : C n'est jamais écrasée", await p.evaluate(() => localStorage.getItem("versus.moi.api")));
    ok(!err.length, "M · 0 erreur JS (b)", err.slice(0, 3)); await ctx.close(); }
  { const o = { moiAdresse: null }, { p, err, ctx } = await page(b, o);   // contre-relecture 17/12 : téléphone vide, Versus sans adresse, A collée, puis transfert (le Versus donne B)
    await p.evaluate(a => Moi.connecter(a, "cle-de-test"), URL_("A")); await p.waitForTimeout(300);
    o.moiAdresse = URL_("B"); for (let i = 0; i < 2; i++) { await p.reload(); await attendre(p); }
    ok(await p.evaluate(() => localStorage.getItem("versus.moi.api")) === URL_("B"), "M · A collée quand le Versus ne donnait aucune adresse, puis le Versus donne B (transfert) : B est adoptée", await p.evaluate(() => localStorage.getItem("versus.moi.api")));
    ok(!err.length, "M · 0 erreur JS (c)", err.slice(0, 3)); await ctx.close(); }

  /* N · « Oublier ce fichier » : tout ce qui est propre au fichier part, même sans le module Moi (secours) */
  for (const sansModule of [false, true]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" }), p = await ctx.newPage(), err = [];
    p.on("pageerror", e => err.push(e.message));
    await p.route("https://script.google.com/**", r => r.fulfill({ contentType: "application/json", body: JSON.stringify(/FAUX(\w+)/.test(r.request().url()) ? moi("A") : versus("Kévin")) }));
    if (sansModule) await p.route(/\/moi\.js(\?|$)/, r => r.abort());
    await p.addInitScript(() => { if (sessionStorage.getItem("init")) return; sessionStorage.setItem("init", "1");
      localStorage.setItem("versus.cle", "cle-de-test"); localStorage.setItem("versus.q3dAffichette", "1"); localStorage.setItem("versus.tuto1", "1");
      localStorage.setItem("versus.moi.api", "https://script.google.com/macros/s/FAUXA/exec"); localStorage.setItem("versus.moi.cle", "cle-de-test");
      localStorage.setItem("versus.moi.adrVue", "x"); localStorage.setItem("versus.moi.adrMain", "1"); localStorage.setItem("versus.moi.cloture.Kévin", "1");
      localStorage.setItem("versus.moi.pref", JSON.stringify({ proj: 7, compte: "PEA Test", mkVis: ["a"], theme: "garde" })); localStorage.setItem("versus.moi.jours", "[]"); });
    await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForTimeout(2500);
    await p.evaluate(() => document.querySelector("#moi-oublier").click()); await p.waitForTimeout(1500);
    const r = await p.evaluate(() => ({ cles: Object.keys(localStorage).filter(k => /^versus\.moi\./.test(k)).sort(), pref: JSON.parse(localStorage.getItem("versus.moi.pref") || "{}") }));
    ok(!r.cles.some(k => /\.(api|cle|adrVue|adrMain)$|cloture/.test(k)) && r.pref.theme === "garde" && !("proj" in r.pref) && !("compte" in r.pref) && !("mkVis" in r.pref) && r.cles.includes("versus.moi.jours"),
      "N · « Oublier ce fichier »" + (sansModule ? " sans le module Moi (secours)" : "") + " : adresse, clé, clôtures, horizon, compte et marchés choisis effacés ; l'affichage et les jours restent", r);
    ok(!err.length, "N · 0 erreur JS" + (sansModule ? " (secours)" : ""), err.slice(0, 3)); await ctx.close(); }

  /* O · « Latente » : gardée si le % diffère (même montant) ; « Garanti » : sans poids partout, valeur ÷ total */
  for (const [lp, attendu] of [[0.2, 1], [0.25, 0]]) {
    const { p, err, ctx } = await page(b, { fichier: async (f, c) => lecture(c) ? moi(f, { synthese: { valeur: 5000, apports: 4000, gain: 1000, gainPct: 0.25, latente: 1000, latentePct: lp, epargne: 0, financier: 5000 } }) : undefined });
    await ongletMoi(p, "jour"); await p.waitForTimeout(400);
    const n = await p.evaluate(() => document.querySelectorAll('#v-moi .m-debut [data-def="latente"]').length);
    ok(n === attendu, "O · Résultat et Latente au même montant, " + (attendu ? "% différents : la case Latente reste" : "même % : une seule case"), n);
    ok(!err.length, "O · 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  { const sup = [{ nom: "Fonds euros Test", valeur: 3000, investi: 3000, poids: null }, { nom: "UC Test", valeur: 1000, investi: 1000, poids: 0.25 }, { nom: "Total AV", valeur: 4000, investi: 4000, pv: 0, pvPct: 0 }];
    const { p, err, ctx } = await page(b, { fichier: async (f, c) => lecture(c) ? moi(f, { supports: sup }) : undefined });
    await ongletMoi(p, "patrimoine"); await p.waitForTimeout(500);
    const t = await texteMoi(p), m = /Garanti\s*(\d+)\s*%/.exec(t);
    ok(m && m[1] === "75", "O · « Garanti » : fonds euros sans poids (l'UC en a un) → 3 000 ÷ 4 000 = 75 %, plus « 0 % »", m && m[0]);
    ok(!err.length, "O · 0 erreur JS (Garanti)", err.slice(0, 3)); await ctx.close(); }

  /* P · ancien profil simple : pas de « TWR » ni « TRI » dans les Stats */
  { const simple = { ok: true, profil: "simple", genere: "2026-12-16T10:00:00", reglages: { personne: "Kévin", appart: {}, pret: {} }, echeancier: [], joursModif: 7,
      comptes: [{ nom: "Livret Test", type: "Livret", statut: "Ouvert" }], soldes: [["2026-12-01", "Livret Test", 1000, "Départ", "2026-12-01 10:00:00", 2]] };
    const { p, err, ctx } = await page(b, { fichier: async (f, c) => lecture(c) ? simple : undefined });
    await ongletMoi(p, "stats"); await p.waitForTimeout(600);
    const t = await texteMoi(p);
    ok(!/\((TWR|TRI)\)/.test(t), "P · profil simple : ni « (TWR) » ni « (TRI) » à l'écran", (t.match(/.{30}\((TWR|TRI)\).{10}/) || [])[0]);
    ok(!err.length, "P · 0 erreur JS", err.slice(0, 3)); await ctx.close(); }

  await b.close();
  console.log(ko.length ? "\n✗ " + ko.length + " NON" : "\n✓ Tout est OUI");
  process.exit(ko.length ? 1 : 0);
})();
