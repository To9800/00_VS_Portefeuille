/* Test (05/12/2026, Théo : « les statistiques des jeux 2027, qui remplaceront les statistiques de Noël ; et "statistiques par jeu" »)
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
const debord = p => p.evaluate(() => [...document.querySelectorAll("#v-trophees .jx-stats *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1) && !e.closest(".scroll-x, .pod-tabs"); }).map(e => e.className.baseVal !== undefined ? e.className.baseVal : e.className).slice(0, 5));
/** les tuiles lues dans la page : { clé: { v, lab, txt, fam } }, la vedette et le titre */
const lire = p => p.evaluate(() => { const T = {}; document.querySelectorAll("#v-trophees .jx-stats .jx-fam").forEach(f => { const fam = f.dataset.jxb.replace("fam-", "");
    f.querySelectorAll(".jx-k").forEach(b => { T[b.dataset.jxk] = { v: b.querySelector("b").textContent, lab: b.querySelector("small").textContent, txt: b.getAttribute("aria-label"), fam }; }); });
  const v = document.querySelector("#v-trophees .jx-stats .jx-ved"), z = document.querySelector("#v-trophees .jx-stats");
  return { T, ordre: [...z.querySelectorAll(".jx-fam .jx-k")].map(b => b.dataset.jxk), ved: v ? { k: v.dataset.jxv || "", t: (v.querySelector(".jx-ved-t") || {}).textContent, s: (v.querySelector(".jx-ved-s") || {}).textContent } : null,
    titre: (z.querySelector(".jx-sh b") || {}).textContent || "", texte: z.innerText, html: z.innerHTML }; });
const plus = async (p, f) => { const b = await p.$('[data-jx-plus="' + f + '"][aria-expanded="false"]'); if (b) { await b.click(); await p.waitForTimeout(200); } };

(async () => { const b = await chromium.launch();
  for (const sombre of [false, true]) { const tag = sombre ? " (sombre)" : " (clair)", suf = sombre ? "-sombre" : "-clair";
    /* 1 · décembre, joueur : Noël seulement */
    { const { ctx, p, err, appels } = await page(b, { session: CLEMENT, sombre, quand: "2026-12-05T10:00:00" });
      const L = await lire(p);
      ok(/jeux de Noël/.test(L.titre) && !/2027|EXEMPLE/i.test(L.texte) && !/jx27/.test(L.html), "décembre, Clément (joueur) : 📊 Stats = Noël, rien de 2027 (ni texte, ni bouton)" + tag, [L.titre, L.texte.slice(0, 200)]);
      await p.evaluate(() => { JX27.vue = "2027"; JX27.p = "saison"; }); await redessiner(p);
      const L2 = await lire(p);
      ok(/jeux de Noël/.test(L2.titre) && !/2027/.test(L2.texte), "même en forçant le choix « 2027 » : toujours Noël pour un joueur" + tag, L2.titre);
      ok(!appels.includes("jeux"), "décembre, joueur : l'action « jeux » n'est jamais demandée" + tag, appels);
      await p.screenshot({ path: DOSS + "/1-decembre-joueur-noel" + suf + ".png" });
      ok(!(await debord(p)).length, "rien ne déborde (décembre, joueur)" + tag, await debord(p));
      ok(!err.length, "0 erreur JS (décembre, joueur)" + tag, err); await ctx.close(); }
    /* 2 · décembre, admin : l'aperçu 2027 (exemple inventé) */
    { const { ctx, p, err, appels } = await page(b, { session: ADMIN, adminOn: true, sombre, dsf: 2, quand: "2026-12-05T10:00:00" });
      const L0 = await lire(p);
      ok(/jeux de Noël/.test(L0.titre) && /🎮 2027 · aperçu/.test(L0.texte), "décembre, admin : d'abord Noël (il y joue), avec le bouton « 🎮 2027 · aperçu »" + tag, L0.titre);
      await p.click('[data-jx27-vue="2027"]'); await p.waitForTimeout(200);
      const L = await lire(p), fams = [...new Set(Object.values(L.T).map(t => t.fam))];
      ok(/stats des jeux 2027/.test(L.titre) && /EXEMPLE INVENTÉ/.test(L.texte), "décembre, admin : 📊 Stats = l'aperçu 2027, marqué « EXEMPLE INVENTÉ »" + tag, [L.titre, L.texte.slice(0, 160)]);
      const per = await p.evaluate(() => [...document.querySelectorAll("[data-jx27-p]")].map(x => x.textContent + (x.getAttribute("aria-pressed") === "true" ? "*" : "")));
      ok(per.join() === "janv.,févr.,mars,avril,mai,juin*,🗓️ Saison", "la période : janvier → juin (juin, le mois en cours de l'exemple, choisi) + 🗓️ Saison" + tag, per);
      ok(["exploits", "habitudes", "bande", "jeux"].every(f => fams.includes(f)) && L.ved && L.ved.t, "les 4 familles (🏅 Exploits, 🕐 Habitudes, 🎁 La bande, 🎮 Par jeu) et la ⭐ stat du jour" + tag, [fams, L.ved]);
      ok(!appels.includes("jeux"), "aperçu de décembre : rien n'est demandé au serveur" + tag, appels);
      await p.evaluate(() => window.scrollTo(0, document.querySelector(".jx-tabs").getBoundingClientRect().top + scrollY - 8)); await p.screenshot({ path: DOSS + "/2-decembre-admin-apercu" + suf + ".png" });
      await p.click('[data-jx27-p="saison"]'); await p.waitForTimeout(200); await plus(p, "jeux");
      const S = await lire(p), nj = Object.keys(S.T).filter(k => /^j-/.test(k));
      ok(/Toute la saison/.test(S.texte) && nj.length >= 15 && nj[0] === "j-202706-f", "🗓️ Saison : une tuile par jeu de janvier à juin, la plus récente d'abord (la fouille de juin)" + tag, nj.slice(0, 4));
      await p.evaluate(() => document.querySelector('[data-jxb="fam-jeux"]').scrollIntoView({ block: "start" })); await p.screenshot({ path: DOSS + "/3-decembre-admin-saison-par-jeu" + suf + ".png" });
      ok(!(await debord(p)).length, "rien ne déborde (aperçu admin)" + tag, await debord(p));
      await p.click('[data-jx27-vue="noel"]'); await p.waitForTimeout(200);
      const N = await lire(p);
      ok(/jeux de Noël/.test(N.titre) && !/EXEMPLE/.test(N.texte), "« 🎄 Noël 2026 » : l'admin retrouve les stats de Noël" + tag, N.titre);
      ok(!err.length, "0 erreur JS (aperçu admin)" + tag, err); await ctx.close(); }
  }
  /* 3 · l'admin en vue joueur au 12 mars 2027 */
  { const { ctx, p, err, appels } = await page(b, { session: ADMIN, adminOn: true, dsf: 2, quand: "2026-12-05T10:00:00", ls: { "versus.vueJoueur": "Théo", "versus.dateSim": "2027-03-12" } });
    const L = await lire(p), per = await p.evaluate(() => [...document.querySelectorAll("[data-jx27-p]")].map(x => x.textContent));
    ok(/stats des jeux 2027/.test(L.titre) && /simulation au 12 mars 2027/.test(L.texte) && /EXEMPLE INVENTÉ/.test(L.texte) && per.join() === "janv.,févr.,mars,🗓️ Saison",
      "vue joueur au 12 mars 2027 : l'exemple jusqu'au 12 mars (janvier → mars), marqué « simulation »" + tag3(), [L.titre, per]);
    ok(!/jx27-vues/.test(L.html) && !appels.includes("jeux"), "simulation : ni le choix Noël/2027 de l'admin, ni l'action « jeux »", appels);
    await p.screenshot({ path: DOSS + "/4-vue-joueur-12-mars.png" });
    ok(!err.length, "0 erreur JS (vue joueur)", err); await ctx.close(); }
  /* 4 · le 15 mars 2027, un joueur (faux serveur, jeu de données connu) */
  for (const sombre of [false, true]) { const tag = sombre ? " (sombre)" : " (clair)", suf = sombre ? "-sombre" : "-clair";
    const { ctx, p, err, appels } = await page(b, { session: CLEMENT, sombre, dsf: 2, quand: "2027-03-15T10:00:00", jeux: JEUX, avent: AVENT });
    await plus(p, "jeux");
    const L = await lire(p), T = L.T, txt = k => (T[k] || {}).txt || "";
    ok(/stats des jeux 2027/.test(L.titre) && /Mars 2027 · en cours/.test(L.texte) && !/EXEMPLE|exemple inventé/i.test(L.texte), "15 mars 2027, Clément : les stats 2027 de mars (en cours), jamais « exemple »" + tag, L.texte.slice(0, 200));
    ok(L.ved && L.ved.k === "vic" && /Clément et Théo : 1ers chacun d'un jeu/.test(L.ved.t) && !T.vic, "⭐ stat du jour (le 15 : la 1re de la liste qui tourne) = 🏅 Clément et Théo, 1ers chacun d'un jeu ; pas répétée en tuile" + tag, L.ved);
    ok(T.podium && T.podium.v === "2 / 2" && T.podium.lab === "Clément et Théo", "🎖️ le régulier : Clément et Théo, sur le podium des 2 jeux de mars" + tag, T.podium);
    ok(T.nuit && T.nuit.v === "à 2 h 15" && T.nuit.lab === "Théo" && /Le chat sous les tasses/.test(txt("nuit")) && /42 trouvailles/.test(txt("nuit")), "🦉 record de nuit : Théo à 2 h 15 (« Le chat sous les tasses », 42 trouvailles)" + tag, T.nuit);
    ok(T.acharne && T.acharne.v === "30 essais" && T.acharne.lab === "Kévin" && /grand jeu de mars/.test(txt("acharne")), "✋ l'acharné : Kévin, 30 essais au grand jeu de mars" + tag, T.acharne);
    ok(!T.limier && !T.tresor, "🗝️ pas de fouille avant le 16 : ni fin limier ni trésor" + tag);
    ok(T["t-moi"] && T["t-moi"].v === "12 min" && T["t-moi"].fam === "habitudes", "⏱️ ton temps (Clément) : 12 min" + tag, T["t-moi"]);
    ok(T.tot && T.tot.v === "à 6 h 05" && T.tot.lab === "Kévin" && T.tard && T.tard.v === "à 1 h 20" && T.tard.lab === "Kévin" && /Le chat sous les tasses/.test(txt("tard")), "🌅 lève-tôt Kévin à 6 h 05 ; 🌙 noctambule Kévin à 1 h 20 (journée de 5 h à 5 h)" + tag, [T.tot, T.tard]);
    ok(T.serie && T.serie.v === "10 jours" && T.serie.lab === "Clément", "🔥 la plus longue série de mars : Clément, 10 jours" + tag, T.serie);
    await plus(p, "habitudes");
    const T2 = (await lire(p)).T;
    ok(T2.assidu && T2.assidu.v === "10 / 15 j" && T2.assidu.lab === "Clément" && T2["t-acharne"] && T2["t-acharne"].v === "25 min" && T2["t-acharne"].lab === "Kévin", "📅 l'assidu : Clément 10 jours sur 15 ; ⌛ le marathonien : Kévin, 25 min" + tag, [T2.assidu, T2["t-acharne"]]);
    ok(T.parties && T.parties.v === "58" && T["t-bande"] && T["t-bande"].v === "45 min" && T["t-bande"].lab === "à vous 3" && T.gagnants && T.gagnants.v === "2", "🎁 la bande : 58 parties, 45 min à vous 3, 2 gagnants différents" + tag, [T.parties, T["t-bande"], T.gagnants]);
    ok(T.accroche && T.accroche.v === "15 parties" && /grand jeu de mars/.test(txt("accroche")), "🔁 le jeu qui accroche : le grand jeu de mars, 15 parties par joueur" + tag, T.accroche);
    const nj = L.ordre.filter(k => /^j-/.test(k));
    ok(nj.join() === "j-202703-p,j-202703-g" && T["j-202703-p"].v === "Théo" && /mène pour l'instant : Théo · record 42 trouvailles · 12 essais en tout/.test(txt("j-202703-p")) && T["j-202703-g"].v === "Clément",
      "🎮 Par jeu : le petit jeu de mars (Théo mène, record 42) puis le grand jeu (Clément), le plus récent d'abord" + tag, [nj, txt("j-202703-p")]);
    await p.evaluate(() => window.scrollTo(0, document.querySelector(".jx-tabs").getBoundingClientRect().top + scrollY - 8)); await p.screenshot({ path: DOSS + "/5-mars-2027-joueur" + suf + ".png" });
    await p.evaluate(() => document.querySelector('[data-jxb="fam-habitudes"]').scrollIntoView({ block: "start" })); await p.screenshot({ path: DOSS + "/6-mars-2027-habitudes-bande" + suf + ".png" });
    // toucher une tuile : sa phrase entière
    await p.click('[data-jxk="serie"]'); await p.waitForTimeout(150);
    const ph = await p.evaluate(() => document.querySelector(".jx-kpi-t").textContent);
    ok(/La plus longue série en mars : Clément, 10 jours d'affilée/.test(ph), "toucher 🔥 : la phrase entière s'affiche" + tag, ph);
    // 🗓️ Saison
    await p.click('[data-jx27-p="saison"]'); await p.waitForTimeout(200); await plus(p, "jeux"); await plus(p, "habitudes");
    const S = await lire(p), sj = S.ordre.filter(k => /^j-/.test(k));
    ok(S.T.serie && S.T.serie.v === "12 jours" && S.T.serie.lab === "Clément", "🗓️ saison : la série continue d'un mois sur l'autre (Clément, 27-28 février + 1er-10 mars = 12 jours)" + tag, S.T.serie);
    ok(S.T.parties && S.T.parties.v === "73" && S.T.tresor && S.T.tresor.v === "5" && S.T.limier && S.T.limier.lab === "Devlin et Kévin", "🗓️ saison : 73 parties, trésor trouvé 5 fois, 🗝️ fins limiers Devlin et Kévin (1er d'une fouille chacun)" + tag, [S.T.parties, S.T.tresor, S.T.limier]);
    const vicS = S.ved && S.ved.k === "vic" ? S.ved.t : (S.T.vic || {}).txt;
    ok(/Kévin/.test(vicS || "") && /de 4 jeux/.test(vicS || ""), "🗓️ saison : le plus de victoires = Kévin, 4 jeux" + tag, vicS);
    ok(sj.join() === "j-202703-p,j-202703-g,j-202702-f,j-202702-p,j-202702-g,j-202701-f,j-202701-p,j-202701-g", "🗓️ saison, Par jeu : 8 jeux, du plus récent au plus ancien" + tag, sj);
    ok(/Le chat sous les tasses/.test(S.texte + S.html) && !/Khazad|Le pont|l'Anneau|Na'vi|sabre|pièce montée|lueur|courants|bulle|nuque/i.test(S.html), "secrets : aucun jeu d'avril ou après nommé" + tag);
    ok(!/€/.test(S.texte + S.html), "aucun montant (pas un seul €)" + tag);
    await p.evaluate(() => document.querySelector('[data-jxb="fam-jeux"]').scrollIntoView({ block: "start" })); await p.screenshot({ path: DOSS + "/7-mars-2027-saison-par-jeu" + suf + ".png" });
    ok(!(await debord(p)).length, "rien ne déborde (mars, joueur)" + tag, await debord(p));
    // 🎄 les stats de Noël : dans 📜 Mois passés
    const avant = appels.filter(a => /^avent/.test(a)).length;
    await p.evaluate(() => document.querySelector("[data-jx27-noel]").scrollIntoView({ block: "center" })); await p.click("[data-jx27-noel]"); await p.waitForTimeout(1200); await redessiner(p);
    const n = await p.evaluate(() => ({ onglet: jxOnglet(), arch: JX_ARCHV.on, t: (document.querySelector(".jx27-noel") || {}).innerText || "", tete: (document.querySelector("#v-trophees .jx-stats .jx-sh b") || {}).textContent }));
    ok(appels.filter(a => /^avent:etat/.test(a)).length <= 2, "les scores de Noël : demandés au plus une fois de plus à l'ouverture de leurs stats (pas de boucle)" + tag, [avant, appels]);
    ok(n.onglet === "classement" && n.arch && /archives/i.test(n.tete) && /stats des jeux de Noël/.test(n.t) && /Kévin|Clément/.test(n.t), "« 🎄 Les stats de Noël 2026 » → 🏆 Classement › 📜 Mois passés, dépliées avec les scores de Noël" + tag, [n.onglet, n.tete, n.t.slice(0, 200)]);
    await p.evaluate(() => document.querySelector("[data-jx27-noelv]").scrollIntoView({ block: "start" })); await p.screenshot({ path: DOSS + "/8-2027-noel-dans-mois-passes" + suf + ".png" });
    ok(!(await debord(p)).length, "rien ne déborde (Noël dans les mois passés)" + tag, await debord(p));
    ok(!err.length, "0 erreur JS (mars, joueur)" + tag, err); await ctx.close(); }
  await b.close(); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
function tag3() { return ""; }
