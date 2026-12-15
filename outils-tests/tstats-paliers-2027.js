/* Test (15/12/2026) · 📊 stats des jeux 2027 SANS paliers 🥉🥈🥇 (Théo, 12/12/2026 : « gardés pour Noël 2026 seulement » ; 15/12 : rester minimal,
   pas de nouvelle tuile, les stats 2027 seront refaites plus tard ; js/20-saison-jeux.js)
   1. 15 mars 2027, Clément (faux serveur « jeux ») : aucun « 🥉 / 🥈 / 🥇 Bien joué / Très bien / Légende », aucune nouvelle tuile ;
   3. 📆 la courbe jour par jour : cachée sous 3 jours de parties (message + « mois par mois »), montrée dès 3 ;
   4. 🎄 Noël 2026 : son classement reste consultable dans 📜 Mois passés (15/12/2026 : onglet 🏆 Classement fusionné, les paliers et les tuiles sont retirés partout) ;
   ⚠️ 15/12/2026 : 📊 Stats est fondu dans 🏆 Classement (js/37-classement-jeux.js) : 🥇🥈🥉 y sont des PLACES au classement, pas des paliers ; on vérifie donc l'absence des mots des paliers.
   390 px clair et sombre, rien ne déborde, 0 erreur JS, aucun « € ». Fausses données uniquement (serveurs Google interceptés).
   Lancer depuis la racine : python3 -m http.server 8795 &  puis  PORT=8795 node outils-tests/tstats-paliers-2027.js   (CAPTURES=…) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const { genereDe } = require("./heure-serveur.js");   // audit 15/12 : les données du faux serveur datées à l'heure du test
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSS = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "stats-paliers-2027");
fs.mkdirSync(DOSS, { recursive: true });
const ko = [], ok = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 700))); if (!c) ko.push(m); };
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 143, genere: "2026-12-05T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202611, 1000, 0.01), ligne(202612, 1010, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202611, 0.01], [202612, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const ADMIN = { role: "admin" }, CLEMENT = { role: "perso", nom: "Clément" };
/* ---------- le jeu de données connu, au 15 mars 2027 (mêmes règles que le serveur : 5·3·2·1) ---------- */
const M = (mois, fige, g, p, c, pj) => { const total = {}, vic = {}; [g, p, c].forEach(o => { if (!o) return; Object.keys(o).forEach(n => { total[n] = (total[n] || 0) + o[n]; if (o[n] === 5) vic[n] = (vic[n] || 0) + 1; }); });
  return { mois, fige, grand: g ? { id: "g" + mois, pts: g, prov: !fige } : null, petits: p ? [{ cle: mois + "-1", jeu: pj, pts: p, prov: !fige }] : [], chasse: c ? { circuit: "c" + mois, pts: c, prov: !fige } : null, total, victoires: vic }; };
const MOIS = [M(202701, true, { Kévin: 5, Théo: 3 }, { Kévin: 5, Devlin: 3 }, { Devlin: 5, Kévin: 3 }, "marteleurs"),
  M(202702, true, { Clément: 5, Kévin: 3 }, { Kévin: 5 }, { Kévin: 5, Clément: 3, Théo: 2 }, "sortileges"),
  M(202703, false, { Clément: 5, Kévin: 3, Théo: 2, Devlin: 1 }, { Théo: 5, Clément: 3 }, null, "tasses")];
const bits = l => l.reduce((b, d) => b | (1 << (d - 1)), 0), du = (a, z) => Array.from({ length: z - a + 1 }, (_, i) => a + i);
const STATS = {
  202701: { mois: 202701, jeux: [{ t: "grand", jeu: "ver", ess: { Kévin: 10 }, tps: { Kévin: 700 } }], act: { Kévin: { j: bits([2, 3]), t: "08:00", tj: "ver", n: "20:00", nj: "ver" } }, rec: [], fo: 2 },
  202702: { mois: 202702, jeux: [{ t: "grand", jeu: "hibou", ess: { Clément: 5 }, tps: { Clément: 100 } }], act: { Clément: { j: bits([27, 28]), t: "12:00", tj: "hibou", n: "13:00", nj: "hibou" } }, rec: [], fo: 3 },
  202703: { mois: 202703, fo: null,
    jeux: [{ t: "grand", jeu: "croquet", ess: { Clément: 12, Kévin: 30, Théo: 4 }, tps: { Clément: 600, Kévin: 1500, Théo: 200 } }, { t: "petit", jeu: "tasses", ess: { Théo: 9, Clément: 3 }, tps: { Théo: 300, Clément: 100 } }],
    act: { Clément: { j: bits(du(1, 10)), t: "07:30", tj: "croquet", n: "22:10", nj: "croquet" }, Kévin: { j: bits([1, 3, 5, 7, 9, 11, 13, 15]), t: "06:05", tj: "croquet", n: "01:20", nj: "tasses" },
      Théo: { j: bits(du(8, 15)), t: "09:00", tj: "tasses", n: "23:00", nj: "tasses" } },
    rec: [{ nom: "Théo", s: 42, h: "02:15", d: 12 }, { nom: "Clément", s: 30, h: "18:00", d: 9 }] } };
const classer = mois => { const l = NOMS.map(n => ({ nom: n, pts: 0, victoires: 0, grand: 0 })); mois.forEach(m => l.forEach(x => { x.pts += m.total[x.nom] || 0; x.victoires += m.victoires[x.nom] || 0; x.grand += m.grand ? m.grand.pts[x.nom] || 0 : 0; }));
  l.sort((a, b) => b.pts - a.pts || b.victoires - a.victoires || b.grand - a.grand); l.forEach((x, k) => { x.rang = k + 1; x.exaequo = false; }); return l; };
const JEUX = { ok: true, ouvert: true, saison: 2027, aujourdhui: 20270315, fini: false, champions: [], mois: MOIS, jours: {}, classement: classer(MOIS), stats: STATS };
/** les scores de Noël (op « etat » de l'Avent, figé), demandés seulement quand on ouvre les stats de Noël en 2027 */
const AVENT = { ok: true, ouvert: true, repart: 1, aujourdhui: 20270315, maintenant: Date.parse("2027-03-15T09:00:00Z"), fige: true, cases: [], mes: {},
  classements: { cadeaux: [{ nom: "Kévin", score: 261, essais: 40, premier: 120 }, { nom: "Clément", score: 230, essais: 22, premier: 150 }], renne: [{ nom: "Clément", score: 52, essais: 11, premier: 20 }, { nom: "Théo", score: 31, essais: 17 }] },
  roi: [{ nom: "Kévin", pts: 8, or: 1 }, { nom: "Clément", pts: 8, or: 1 }], groupe: { attrapes: { cadeaux: 4321, renne: 612 } } };

async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: o.dsf || 1, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [], appels = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand));
  await p.route("https://script.google.com/**", r => { let c = {}; try { c = JSON.parse(r.request().postData() || "{}"); } catch (e) { } appels.push(c.action + (c.op ? ":" + c.op : ""));
    const rep = c.action === "jeux" ? (o.jeux || { ok: true, ouvert: false }) : c.action === "avent" && o.avent ? o.avent : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 }
      : ["mj", "semaine", "tickets", "avent", "aventCase", "historique", "awards"].includes(c.action) ? { ok: true, ouvert: false } : c.action === "ecurie" ? { ok: true } : Object.assign(donnees(o.session), { genere: genereDe(Date.parse(o.quand)) });
    r.fulfill({ contentType: "application/json", body: JSON.stringify(rep) }); });
  await p.addInitScript(f => { for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]", "podMode:jeux", "jxOnglet:stats"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    if (f.adminOn) sessionStorage.setItem("versus.adminOn", "1"); Object.keys(f.ls || {}).forEach(k => localStorage.setItem(k, f.ls[k])); }, { adminOn: !!o.adminOn, ls: o.ls });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1000);
  await p.evaluate(() => { document.querySelectorAll(".tuto, .revel, .regles, .bulle-portrait, .ba, .nvs, .av-ov, .nv-bulle, .mj-ov").forEach(x => x.remove()); jxChoisir("jeux"); jxChoisirOnglet("stats"); allerA("trophees"); rendreTrophees(); });
  await p.waitForTimeout(1500); await redessiner(p);
  return { ctx, p, err, appels };
}
const redessiner = async p => { await p.evaluate(() => { const z = document.querySelector("#v-trophees .jx-stats"); if (z) jxPatch(z, htmlJeuxOnglet()); document.querySelectorAll(".nv-bulle, .tuto, .revel, .nvs, .mj-ov").forEach(x => x.remove()); }); await p.waitForTimeout(250); };
const debord = p => p.evaluate(() => [...document.querySelectorAll("#v-trophees .jx-stats *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1) && !e.closest(".scroll-x, .pod-tabs"); }).map(e => e.className.baseVal !== undefined ? e.className.baseVal : e.className).slice(0, 5));
/** les tuiles lues dans la page : { clé: { v, lab, txt, fam } }, la vedette et le titre */
const lire = p => p.evaluate(() => { const T = {}; document.querySelectorAll("#v-trophees .jx-stats .jx-fam").forEach(f => { const fam = f.dataset.jxb.replace("fam-", "");
    f.querySelectorAll(".jx-k").forEach(b => { T[b.dataset.jxk] = { v: b.querySelector("b").textContent, lab: b.querySelector("small").textContent, txt: b.getAttribute("aria-label"), fam }; }); });
  const v = document.querySelector("#v-trophees .jx-stats .jx-ved"), z = document.querySelector("#v-trophees .jx-stats");
  return { T, ordre: [...z.querySelectorAll(".jx-fam .jx-k")].map(b => b.dataset.jxk), ved: v ? { k: v.dataset.jxv || "", t: (v.querySelector(".jx-ved-t") || {}).textContent, s: (v.querySelector(".jx-ved-s") || {}).textContent } : null,
    titre: (z.querySelector(".jx-sh b") || {}).textContent || "", texte: z.innerText, html: z.innerHTML }; });
const plus = async (p, f) => { const b = await p.$('[data-jx-plus="' + f + '"][aria-expanded="false"]'); if (b) { await b.click(); await p.waitForTimeout(200); } };
/** les fenêtres qui surgissent (affichette du mois, nouvelles règles…) retirées, puis le toucher */
const vider = p => p.evaluate(() => document.querySelectorAll(".tuto, .revel, .regles, .bulle-portrait, .ba, .nvs, .av-ov, .nv-bulle, .mj-ov, .fc-voile").forEach(x => x.remove()));
const clic = async (p, sel) => { await vider(p); await p.evaluate(s => { const e = document.querySelector(s); if (e) { e.scrollIntoView({ block: "center" }); e.click(); } }, sel); await p.waitForTimeout(250); };
const plus2 = async (p, f) => clic(p, '[data-jx-plus="' + f + '"][aria-expanded="false"]');
const LS = {}; ["atelier", "defi", "duels", "equipe", "finale", "gpspeciaux", "monaco", "niveaux", "pieges", "pioche", "pole", "prono", "regularite", "rival", "serie", "vote"].forEach(id => { LS["versus.nouveaute." + id] = "1"; });   // les « nouvelles règles » déjà vues
const PAL = /Bien joué|Très bien|Légende|jx-pal/;   // 15/12/2026 : 🥇🥈🥉 = des places au classement fusionné ; les paliers, eux, ont leurs mots
(async () => { const b = await chromium.launch();
  for (const sombre of [false, true]) { const tag = sombre ? " (sombre)" : " (clair)", suf = sombre ? "-sombre" : "-clair";
    const { ctx, p, err } = await page(b, { session: CLEMENT, sombre, dsf: 2, quand: "2027-03-15T10:00:00", jeux: JEUX, avent: AVENT, ls: LS });
    await clic(p, '[data-jxc-ouv="menent"]');
    await vider(p); const L = await lire(p), T = L.T, all = L.texte + L.html, tout = Object.values(T).map(t => t.txt).join(" ");
    ok(/Saison 2027 des jeux/.test(L.titre) && !PAL.test(all) && !PAL.test(tout) && !/🥇 ?(Bien|Très|Légende)/.test(all), "1. mars 2027 : aucun palier 🥉🥈🥇 (ni « Bien joué », « Très bien », « Légende »)" + tag, (all.match(PAL) || [])[0]);
    ok(!T.premier && !T.proche && !(L.ved && /premier|proche/.test(L.ved.k)), "1. pas de nouvelle tuile (Théo, 15/12 : stats 2027 minimales, refaites plus tard)" + tag, Object.keys(T));
    await p.evaluate(() => { const e = document.querySelector('.jxc-menent'); if (e) e.scrollIntoView({ block: "start" }); }); await p.screenshot({ path: DOSS + "/stats-2027-mars" + suf + ".png" });
    ok(!/€/.test(all), "aucun montant (pas un seul €)" + tag);
    ok(!(await debord(p)).length, "rien ne déborde" + tag, await debord(p));
    // 4. 🎄 Noël 2026 : les paliers restent
    await clic(p, '[data-jx27-n26="1"]'); await p.waitForTimeout(1200); await redessiner(p);   // 15/12/2026 : 📜 Mois passés retiré, Noël 2026 a sa puce dans 🏆 Classement
    const n = await p.evaluate(() => ({ t: ((document.querySelector("#v-trophees .jx-stats") || {}).innerText || "").replace(/^[\s\S]*?🎄 Noël 2026\n/, "") }));
    ok(/Noël 2026/.test(n.t) && /classement en points|Le classement/.test(n.t) && !/Saison 2027 des jeux/.test(n.t), "4. 🎄 Noël 2026 (puce du 🏆 Classement) : son classement reste consultable" + tag, n.t.slice(0, 300));
    ok(!err.length, "0 erreur JS" + tag, err); await ctx.close(); }
  // 3. 📆 la courbe jour par jour : 3 jours de parties
  { const { ctx, p, err } = await page(b, { session: CLEMENT, quand: "2027-01-04T10:00:00", jeux: JEUX, avent: AVENT, ls: LS });
    const r = await p.evaluate(J => { const R = (bits, jours) => { const x = JSON.parse(JSON.stringify(J)); x.aujourdhui = 20270104; x.mois = [x.mois[0]]; x.mois[0].fige = false; x.classement = x.classement;
        x.stats = { 202701: Object.assign({}, x.stats[202701], { act: { Kévin: { j: bits, t: "08:00", tj: "ver", n: "20:00", nj: "ver" } } }) }; return x; };
      JXS.vue = "jour"; const a = htmlJxsCourbe(R(6, 2), false), c = htmlJxsCourbe(R(14, 3), false); JXS.vue = "mois"; const m = htmlJxsCourbe(R(6, 2), false); JXS.vue = "jour";
      const t = h => { const d = document.createElement("div"); d.innerHTML = h; return d.textContent; };
      return { a: t(a), aSvg: /<svg/.test(a), c: t(c), cAtt: /arrive après 3 jours/.test(c), m: /arrive après 3 jours/.test(m), chips: /data-jxs-vue="mois"/.test(a) }; }, JEUX);
    ok(/La courbe jour par jour arrive après 3 jours de parties \(2 pour l'instant\)/.test(r.a) && !r.aSvg && r.chips, "3. 2 jours de parties : pas de courbe jour par jour, le message « arrive après 3 jours de parties (2 pour l'instant) » et le bouton 📅 mois par mois", r);
    ok(!r.cAtt && !r.m, "3. dès 3 jours de parties (et en 📅 mois par mois) : la courbe, plus de message d'attente", r);
    ok(!err.length, "3. 0 erreur JS", err); await ctx.close(); }
  await b.close(); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
