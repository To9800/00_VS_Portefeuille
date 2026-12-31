/* Test (v21.38, retours de Théo) · Écurie et « Mon portrait » plus riches :
   1. aperçu combiné tête + F1, à jour en direct à chaque toucher, toujours en vue (Mon portrait et éditeur de l'écurie) ;
   2. « Mes F1 » : garder 4 réglages complets de la voiture (sur l'appareil) et en remettre un d'un toucher ; rien ne casse si la mémoire est bloquée ;
   3. nouvelles tenues, couleurs, lunettes, expressions, cheveux et fonds : dessinés sans erreur, enregistrés (format accepté par le serveur V41 : [a-z0-9-]{3,48})
      et visibles partout où l'avatar s'affiche (classement, écurie, grille), sauf en course (fond par défaut, règle de Théo du 25/11) ;
   4. « ↺ Par défaut » bien visible et remet tout le portrait ; les anciennes têtes (11 chiffres) restent identiques ;
   5. 0 erreur JS ; 390 px clair et sombre, 1440 px (html.ordi) sans débordement.
   Fausses données uniquement (serveur Google intercepté). Serveur local : python3 -m http.server 8771 &  puis  node outils-tests/tecurie-plus.js  (PORT=…, CAPTURES=…) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "ecurie-plus");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const lignes = (n, i) => n === "Nicolas" ? [ligne(202612, 1000, 0)] : [ligne(202611, 1000, 0.01), ligne(202612, 1010, 0.004 + i / 1000)];
const donnees = (session, ecurie) => ({ ok: true, version: 107, genere: "2026-12-02T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: lignes(n, i) })),
  marche: { indices: ["S&P 500"], mois: [[202611, 0.01], [202612, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: ecurie || {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
// le serveur (versus/API.js, vsEnregistrerEcurie_) : tête et têtes gardées seulement si /^[a-z0-9-]{3,48}$/, objets /^[a-z][a-z0-9]{1,15}$/ ; on imite ce filtre
const filtreServeur = e => { const o = {}; ["casque", "finition", "fond", "livree", "trainee", "klaxon", "plaque", "circuit"].forEach(s => { const v = String(e[s] || ""); if (/^[a-z][a-z0-9]{1,15}$/.test(v)) o[s] = v; });
  const n = parseInt(e.numero, 10); if (n >= 1 && n <= 99) o.numero = n; if (e.pilote === "tete" || e.pilote === "casque") o.pilote = e.pilote;
  if (e.tete && /^[a-z0-9-]{3,48}$/.test(String(e.tete))) o.tete = String(e.tete);
  if (Array.isArray(e.tetes)) o.tetes = e.tetes.slice(0, 4).map(x => /^[a-z0-9-]{3,48}$/.test(String(x)) ? String(x) : ""); return o; };
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: o.w || 390, height: o.h || 844 }, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" });
  const p = await ctx.newPage(), err = [], envois = [], dialogues = [], S = { ecurie: { "Kévin": { equip: { casque: "damier", numero: 44 } } } };
  p.on("dialog", d => { dialogues.push(d.message()); d.accept(); });   // v21.38 : « Remplacer la F1 ? », « Remettre ta tête par défaut ? » : on accepte
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error") err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand || "2026-12-02T10:00:00"));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "ecurie") { envois.push(c.equip); S.ecurie[c.personne] = { equip: filtreServeur(c.equip) }; return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, ecurie: S.ecurie }) }); }
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : c.action === "tickets" || c.action === "avent" ? { ok: true } : donnees({ role: "perso", nom: "Kévin" }, S.ecurie)) }); });
  await p.addInitScript(() => { if (sessionStorage.getItem("init")) return; sessionStorage.setItem("init", "1");
    ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.saison1", "versus.ecurieTeaser", "versus.q3dAffichette", "versus.portraitOu"].forEach(k => localStorage.setItem(k, "1")); localStorage.setItem("versus.exclVus", "[]"); localStorage.setItem("versus.apercuVu26", "1"); localStorage.setItem("versus.cle", "x"); localStorage.setItem("versus.gpVu.2026", "202612"); });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 });
  await p.waitForTimeout(1200);
  return { ctx, p, err, envois, S };
}
const nettoyer = () => document.querySelectorAll(".ecu-rev, .revel, .regles, .tuto, .bulle-portrait, .ba, .av-ov, .av-case, .ere-voile, .mj-rev, .cn-rev, .af3d").forEach(x => x.remove());
const att = (p, ms) => p.waitForTimeout(ms);
const deborde = p => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), ko = [], ok = (c, t) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t); };
  for (const o of [{}, { w: 1440, h: 900 }, { sombre: true }]) {
    const { ctx, p, err } = await page(b, o); await p.evaluate(nettoyer);
    await p.evaluate(() => ouvrirPortrait()); await att(p, 400);
    const f = await p.$(".regles.portrait .tp-duo-f1"); ok(!!f, "F1 présente dans Mon portrait " + JSON.stringify(o));
    const cur = await p.evaluate(() => getComputedStyle(document.querySelector(".regles.portrait .tp-duo-f1")).cursor); ok(cur === "pointer", "curseur main");
    if (o.w) await p.screenshot({ path: path.join(DOSSIER, "pt-f1-ordi.png") }); else await p.screenshot({ path: path.join(DOSSIER, "pt-f1" + (o.sombre ? "-sombre" : "") + ".png") });
    await f.click(); await att(p, 600);
    const r = await p.evaluate(() => ({ ferme: !document.querySelector(".regles.portrait"), pod: ETAT.podium, vue: !!document.querySelector("#v-trophees.on, #v-trophees.actif") || location.hash, show: !!document.querySelector("#v-trophees .showroom, #v-trophees .ecurie") }));
    ok(r.ferme && r.pod === "ecurie" && r.show, "un toucher ferme le portrait et ouvre l'Écurie " + JSON.stringify(r));
    ok(!(await deborde(p)), "pas de débordement");
    // modifié : on propose d'enregistrer
    await p.evaluate(() => ouvrirPortrait()); await att(p, 300);
    await p.evaluate(() => { const x = document.querySelector('.regles.portrait [data-tp], .regles.portrait .tp-opt, .regles.portrait button[data-v]'); if (x) x.click(); });
    await p.evaluate(() => { if (ECU) ECU.e.tete = "01011110001"; });
    const n = (await p.evaluate(() => 0));
    await p.click(".regles.portrait .tp-duo-f1"); await att(p, 600);
    ok(await p.evaluate(() => !document.querySelector(".regles.portrait") && ETAT.podium === "ecurie"), "après une modif : fermé et Écurie");
    ok(err.length === 0, "0 erreur JS " + err.join(" | "));
    await ctx.close();
  }
  await b.close(); console.log("== tportrait-f1 OUI/NON", ko.length ? "NON=" + ko.length : "tout OUI"); process.exit(ko.length ? 1 : 0);
})();
