/* ⚠️ 15/12/2026 (Théo : « fusionne les onglets ») : 📊 Stats rejoint 🏆 Classement, les tuiles disparaissent ; ce test garde ce qui reste vrai
   (Noël seul pour un joueur en décembre, aperçu admin marqué, simulation, 2027 réel sans secret ni €, Noël dans 📜 Mois passés). Le détail : tclassement-jeux.js.
   Test (05/12/2026, Théo : « les statistiques des jeux 2027, qui remplaceront les statistiques de Noël ; et "statistiques par jeu" »)
   🎮 Jeux › 📊 Stats (js/20-saison-jeux.js : htmlStatsJeux, htmlStats2027, jx27Tuiles ; mêmes tuiles que Noël, js/18-jeux.js) :
   1. décembre, joueur (Clément) : Noël seulement (rien de 2027, même en forçant le choix « 2027 ») ;
   2. décembre, admin (mode admin allumé) : Noël d'abord ; « 🎮 2027 · aperçu » montre l'EXEMPLE INVENTÉ de 2027 (marqué), la période (mois + 🗓️ saison), les 4 familles ; « 🎄 Noël 2026 » ramène Noël ;
   3. l'admin en vue joueur au 12 mars 2027 : l'exemple jusqu'au 12 mars, marqué « simulation », rien demandé au serveur ;
   4. le 15 mars 2027, joueur (faux serveur « jeux » + stats, jeu de données connu) : chaque tuile attendue avec la bonne valeur (mars, puis 🗓️ saison :
      la série continue de février à mars, les parties de toute la saison) ; Par jeu le plus récent d'abord ; aucun jeu pas encore ouvert nommé ; aucun €
      puis « 🎄 Les stats de Noël 2026 » → 🏆 Classement › 📜 Mois passés, les stats de Noël dépliées (scores de Noël demandés au serveur à ce moment-là seulement) ;
   390 px clair et sombre : rien ne déborde, 0 erreur JS. Fausses données uniquement (serveurs Google interceptés).
   Lancer depuis la racine : python3 -m http.server 8795 &  puis  PORT=8795 node outils-tests/tstats-2027.js   (CAPTURES=…) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const { genereDe } = require("./heure-serveur.js");   // audit 15/12 : les données du faux serveur datées à l'heure du test
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSS = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "stats-2027");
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
const debord = p => p.evaluate(() => [...document.querySelectorAll("#v-trophees .jx-stats *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1) && !e.closest(".scroll-x, .pod-tabs, .jxc-per"); }).map(e => e.className.baseVal !== undefined ? e.className.baseVal : e.className).slice(0, 5));
/** 🏆 (15/12/2026, Théo : « fusionne les onglets ») les stats sont dans 🏆 Classement : titre, texte, classement lu dans la page */
const lire = p => p.evaluate(() => { const z = document.querySelector("#v-trophees .jx-stats");
  return { titre: (z.querySelector(".jxc-tete b") || z.querySelector(".jx-sh b") || {}).textContent || "", texte: z.innerText, html: z.innerHTML,
    cl: [...z.querySelectorAll(".jxc-l li")].map(li => li.querySelector(".jxc-nm > span").textContent.replace(/ \(toi\)| 🎅/g, "").trim() + ":" + li.querySelector(".jxc-v").firstChild.textContent.trim()) }; });
(async () => { const b = await chromium.launch();
  for (const sombre of [false, true]) { const tag = sombre ? " (sombre)" : " (clair)", suf = sombre ? "-sombre" : "-clair";
    /* 1 · décembre, joueur : Noël seulement */
    { const { ctx, p, err, appels } = await page(b, { session: CLEMENT, sombre, quand: "2026-12-05T10:00:00" });
      const L = await lire(p);
      ok(/Noël 2026/.test(L.titre) && !/2027|EXEMPLE/i.test(L.texte) && !/jx27/.test(L.html), "décembre, Clément (joueur) : 🏆 Classement = Noël, rien de 2027 (ni texte, ni bouton)" + tag, [L.titre, L.texte.slice(0, 200)]);
      await p.evaluate(() => { JX27.vue = "2027"; JX27.p = "saison"; }); await redessiner(p);
      const L2 = await lire(p);
      ok(/Noël 2026/.test(L2.titre) && !/2027/.test(L2.texte), "même en forçant le choix « 2027 » : toujours Noël pour un joueur" + tag, L2.titre);
      ok(!appels.includes("jeux"), "décembre, joueur : l'action « jeux » n'est jamais demandée" + tag, appels);
      await p.screenshot({ path: DOSS + "/1-decembre-joueur-noel" + suf + ".png" });
      ok(!(await debord(p)).length, "rien ne déborde (décembre, joueur)" + tag, await debord(p));
      ok(!err.length, "0 erreur JS (décembre, joueur)" + tag, err); await ctx.close(); }
    /* 2 · décembre, admin : l'aperçu 2027 (exemple inventé) */
    { const { ctx, p, err, appels } = await page(b, { session: ADMIN, adminOn: true, sombre, dsf: 2, quand: "2026-12-05T10:00:00", ls: { "versus.apercuSaison": "1" } });
      const L0 = await lire(p);
      ok(/Noël 2026/.test(L0.titre) && /🎮 2027 · aperçu/.test(L0.texte), "décembre, admin : d'abord Noël (il y joue), avec le bouton « 🎮 2027 · aperçu »" + tag, L0.titre);
      await p.evaluate(s => document.querySelector(s).click(), '[data-jx27-vue="2027"]'); await p.waitForTimeout(200);
      const L = await lire(p);
      ok(/Saison 2027/.test(L.titre) && /EXEMPLE INVENTÉ/.test(L.texte), "décembre, admin : l'aperçu 2027, marqué « EXEMPLE INVENTÉ »" + tag, [L.titre, L.texte.slice(0, 160)]);
      const per = await p.evaluate(() => [...document.querySelectorAll("[data-jxc-p]")].map(x => x.textContent + (x.getAttribute("aria-pressed") === "true" ? "*" : "")));
      ok(per.join() === "🗓️ Saison*,juin,mai,avril,mars,févr.,janv.", "la période : 🗓️ Saison d'abord, puis juin → janvier (Théo 15/12)" + tag, per);
      ok(L.cl.length === 5, "le classement en points de l'exemple" + tag, L.cl);
      ok(!appels.includes("jeux"), "aperçu de décembre : rien n'est demandé au serveur" + tag, appels);
      await p.evaluate(() => window.scrollTo(0, document.querySelector(".jx-tabs").getBoundingClientRect().top + scrollY - 8)); await p.screenshot({ path: DOSS + "/2-decembre-admin-apercu" + suf + ".png" });
      ok(!(await debord(p)).length, "rien ne déborde (aperçu admin)" + tag, await debord(p));
      await p.evaluate(s => document.querySelector(s).click(), '[data-jx27-vue="noel"]'); await p.waitForTimeout(200);
      const N = await lire(p);
      ok(/Noël 2026/.test(N.titre) && !/EXEMPLE/.test(N.texte), "« 🎄 Noël 2026 » : l'admin retrouve Noël" + tag, N.titre);
      ok(!err.length, "0 erreur JS (aperçu admin)" + tag, err); await ctx.close(); }
  }
  /* 3 · l'admin en vue joueur au 12 mars 2027 */
  { const { ctx, p, err, appels } = await page(b, { session: ADMIN, adminOn: true, dsf: 2, quand: "2026-12-05T10:00:00", ls: { "versus.vueJoueur": "Théo", "versus.dateSim": "2027-03-12", "versus.apercuSaison": "1" } });
    const L = await lire(p), per = await p.evaluate(() => [...document.querySelectorAll("[data-jxc-p]")].map(x => x.textContent));
    ok(/Saison 2027/.test(L.titre) && /simulation au 12 mars 2027/.test(L.texte) && /EXEMPLE INVENTÉ/.test(L.texte) && per.join() === "🗓️ Saison,mars,févr.,janv.",
      "vue joueur au 12 mars 2027 : l'exemple jusqu'au 12 mars (janvier → mars), marqué « simulation »", [L.titre, per]);
    ok(!/jx27-vues/.test(L.html) && !appels.includes("jeux"), "simulation : ni le choix Noël/2027 de l'admin, ni l'action « jeux »", appels);
    await p.screenshot({ path: DOSS + "/4-vue-joueur-12-mars.png" });
    ok(!err.length, "0 erreur JS (vue joueur)", err); await ctx.close(); }
  /* 4 · le 15 mars 2027, un joueur (faux serveur, jeu de données connu) */
  for (const sombre of [false, true]) { const tag = sombre ? " (sombre)" : " (clair)", suf = sombre ? "-sombre" : "-clair";
    const { ctx, p, err, appels } = await page(b, { session: CLEMENT, sombre, dsf: 2, quand: "2027-03-15T10:00:00", jeux: JEUX, avent: AVENT });
    const L = await lire(p);
    ok(/Saison 2027/.test(L.titre) && !/EXEMPLE|exemple inventé/i.test(L.texte), "15 mars 2027, Clément : la saison 2027, jamais « exemple »" + tag, L.texte.slice(0, 200));
    ok(L.cl.join() === JEUX.classement.map(x => x.nom + ":" + x.pts).join(), "🗓️ Saison = le classement du serveur" + tag, L.cl);
    await p.evaluate(s => document.querySelector(s).click(), '[data-jxc-p="202703"]'); await p.waitForTimeout(200);
    const L3 = await lire(p);
    const T3 = await p.evaluate(() => [...document.querySelectorAll("#v-trophees .pjx-t tbody tr")].map(tr => { const td = tr.querySelectorAll("td"); return td[0].textContent.replace(/^\S+\s+/, "").trim() + ":" + td[td.length - 1].textContent.trim(); }));
    const attendu = classer([MOIS[2]]).map(x => x.nom + ":" + x.pts).sort().join();   // v23.76 : le mois = le tableau pilotes × jeux (total par pilote)
    ok(T3.slice().sort().join() === attendu && /Mars 2027/.test(L3.texte), "mars : les points de mars (tableau pilotes × jeux)" + tag, [T3, attendu]);
    await p.evaluate(s => document.querySelector(s).click(), '[data-jxc-p="saison"]'); await p.waitForTimeout(200);
    await p.evaluate(s => { const b = document.querySelector(s); if (b) b.click(); }, '[data-jxc-ouv="menent"]'); await p.waitForTimeout(200);
    const S = await lire(p);
    ok(/Le chat sous les tasses/.test(S.texte + S.html) && !/Khazad|Le pont|l'Anneau|Na'vi|sabre|pièce montée|panier du chef|lueur|courants|bulle|nuque/i.test(S.html), "secrets : aucun jeu d'avril ou après nommé" + tag);
    ok(!/€/.test(S.texte + S.html), "aucun montant (pas un seul €)" + tag);
    await p.evaluate(() => window.scrollTo(0, document.querySelector(".jx-tabs").getBoundingClientRect().top + scrollY - 8)); await p.screenshot({ path: DOSS + "/5-mars-2027-joueur" + suf + ".png" });
    ok(!(await debord(p)).length, "rien ne déborde (mars, joueur)" + tag, await debord(p));
    // 🎄 Noël 2026 : la puce « 🎄 Noël 2026 » en haut (v23.74 : 📜 Mois passés retiré)
    await p.evaluate(() => { const b = document.querySelector('[data-jx27-vue="noel"]'); if (b) b.click(); }); await p.waitForTimeout(1500); await redessiner(p);
    const n = await p.evaluate(() => ({ onglet: jxOnglet(), t: (document.querySelector("#v-trophees .jx-stats") || {}).innerText || "" }));
    ok(appels.filter(a => /^avent:etat/.test(a)).length <= 2, "les scores de Noël : demandés au plus une fois de plus à l'ouverture (pas de boucle)" + tag, appels);
    ok(n.onglet === "classement" && /Noël 2026/.test(n.t) && /Kévin|Clément/.test(n.t), "🎄 Noël 2026 : son classement, avec les scores de Noël" + tag, [n.onglet, n.t.slice(0, 200)]);
    await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: DOSS + "/8-2027-noel" + suf + ".png" });
    ok(!(await debord(p)).length, "rien ne déborde (Noël 2026)" + tag, await debord(p));
    ok(!err.length, "0 erreur JS (mars, joueur)" + tag, err); await ctx.close(); }
  await b.close(); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
