/* Test (05/12/2026, Théo : « comme pour Noël, une courbe au classement des jeux, et des détails ; simuler une courbe démo pour voir 2027 »)
   🎮 Jeux › 🏆 Classement, saison 2027 (js/20-saison-jeux.js + la courbe commune htmlCourbes de js/18-jeux.js) :
   1. décembre, admin : l'EXEMPLE INVENTÉ (1er janvier → 20 juin 2027 simulés, JOUR PAR JOUR : Théo 05/12, « elle doit évoluer pendant le mois ») avec la courbe en tête,
      juin « provisoire » sur fond coloré, marquée « exemple inventé » ; dernier point de chacun = ses points au classement ; lecture au doigt ; « Mois par mois » ; 📅 mois par mois au toucher ; fluidité ;
   2. décembre, joueur (Clément) : rien (ni courbe, ni classement 2027) ;
   3. un joueur en mars 2027 (faux serveur « jeux » + son carnet du jour, troué) : la courbe jour par jour, mars provisoire, appli = serveur (cumul = points du classement),
      détail au toucher (podiums, meilleur mois), ton rang, mois dépliés ; jamais « EXEMPLE » ;
   4. le 1er janvier 2027, saison vide : « la course se dessine dès les premiers points », pas de courbe vide ;
   5. l'admin en vue joueur au 12 mars 2027 (📅 Date par date) : l'exemple inventé jusqu'au 12 mars, marqué « simulation », rien demandé au serveur ;
   390 px clair et sombre : rien ne déborde, 0 erreur JS. Fausses données uniquement (serveurs Google interceptés).
   ⚠️ 15/12/2026 : onglet 🏆 Classement fusionné (js/37-classement-jeux.js) : le classement en points d'abord, puis la course ; « 📅 Mois par mois » devient le sélecteur de mois (janv. · … · 🗓️ Saison) ;
      le détail d'un joueur devient « toucher un nom = sa courbe ressort » ; les mois se lisent dans « Qui mène chaque jeu » (replié).
   Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/tjeux-courbe.js   (PORT=…, CAPTURES=…) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const { genereDe } = require("./heure-serveur.js");   // audit 15/12 : les données du faux serveur datées à l'heure du test
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSS = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "jeux-courbe");
fs.mkdirSync(DOSS, { recursive: true });
const ko = [], ok = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 600))); if (!c) ko.push(m); };
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 140, genere: "2026-12-05T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202611, 1000, 0.01), ligne(202612, 1010, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202611, 0.01], [202612, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const ADMIN = { role: "admin" }, CLEMENT = { role: "perso", nom: "Clément" };
/** la fausse réponse « jeux » du serveur au 20 mars 2027 : janvier et février figés, mars en cours (calculée avec les règles du serveur : 5·3·2·1) */
const M = (mois, fige, g, p, c) => { const total = {}, vic = {}; [g, p, c].forEach(o => { if (!o) return; Object.keys(o).forEach(n => { total[n] = (total[n] || 0) + o[n]; if (o[n] === 5) vic[n] = (vic[n] || 0) + 1; }); });
  return { mois, fige, grand: g ? { id: "ver", pts: g, prov: !fige } : null, petits: p ? [{ cle: mois + "-1", jeu: "marteleurs", pts: p, prov: !fige }] : [], chasse: c ? { circuit: "silverstone", pts: c, prov: !fige } : null, total, victoires: vic }; };
const MOIS3 = [M(202701, true, { Théo: 5, Kévin: 3, Clément: 2, Devlin: 1 }, { Kévin: 5, Théo: 3, Devlin: 2 }, { Clément: 5, Théo: 3 }),
  M(202702, true, { Clément: 5, Théo: 3, Kévin: 2 }, { Clément: 5, Devlin: 3, Kévin: 2, Théo: 1 }, { Kévin: 5, Clément: 3, Nicolas: 2 }),
  M(202703, false, { Clément: 5, Kévin: 3, Théo: 3, Devlin: 1 }, { Théo: 5, Clément: 3 }, { Clément: 5 })];
const classer = mois => { const l = NOMS.map(n => ({ nom: n, pts: 0, victoires: 0, grand: 0 })); mois.forEach(m => l.forEach(x => { x.pts += m.total[x.nom] || 0; x.victoires += m.victoires[x.nom] || 0; x.grand += m.grand ? m.grand.pts[x.nom] || 0 : 0; }));
  l.sort((a, b) => b.pts - a.pts || b.victoires - a.victoires || b.grand - a.grand); l.forEach((x, k) => { x.rang = k + 1; x.exaequo = false; }); return l; };
/* le carnet du jour (serveur : jours), troué comme en vrai (un jour sans lecture n'a pas de ligne) */
const JOURS3 = { 202701: { 2: { Théo: 5 }, 9: { Théo: 5, Kévin: 3 }, 20: { Clément: 5, Théo: 8, Kévin: 6 } }, 202702: { 5: { Clément: 5 } }, 202703: { 3: { Kévin: 5, Clément: 3 }, 15: { Clément: 8, Théo: 5, Kévin: 3 } } };
const JEUX3 = { ok: true, ouvert: true, saison: 2027, aujourdhui: 20270320, fini: false, champions: [], mois: MOIS3, jours: JOURS3, classement: classer(MOIS3) };
const JEUX_VIDE = { ok: true, ouvert: true, saison: 2027, aujourdhui: 20270101, fini: false, champions: [], mois: [M(202701, false, {}, null, null)], classement: classer([M(202701, false, {}, null, null)]) };

async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: o.dsf || 1, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [], appels = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand));
  await p.route("https://script.google.com/**", r => { let c = {}; try { c = JSON.parse(r.request().postData() || "{}"); } catch (e) { } appels.push(c.action || "");
    const rep = c.action === "jeux" ? (o.jeux || { ok: true, ouvert: false }) : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : ["mj", "semaine", "tickets", "avent", "aventCase"].includes(c.action) ? { ok: true, ouvert: false } : c.action === "ecurie" ? { ok: true } : Object.assign(donnees(o.session), { genere: genereDe(Date.parse(o.quand)) });
    r.fulfill({ contentType: "application/json", body: JSON.stringify(rep) }); });
  await p.addInitScript(f => { for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]", "podMode:jeux", "jxOnglet:classement"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    if (f.adminOn) sessionStorage.setItem("versus.adminOn", "1"); Object.keys(f.ls || {}).forEach(k => localStorage.setItem(k, f.ls[k])); }, { adminOn: !!o.adminOn, ls: o.ls });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1000);
  await p.evaluate(() => { document.querySelectorAll(".tuto, .revel, .regles, .bulle-portrait, .ba, .nvs, .av-ov, .nv-bulle").forEach(x => x.remove()); jxChoisir("jeux"); jxChoisirOnglet("classement"); allerA("trophees"); rendreTrophees(); });
  await p.waitForTimeout(1500); await p.evaluate(() => { const z = document.querySelector("#v-trophees .jx-stats"); if (z) jxPatch(z, htmlJeuxOnglet()); document.querySelectorAll(".nv-bulle").forEach(x => x.remove()); }); await p.waitForTimeout(300);
  return { ctx, p, err, appels };
}
const debord = p => p.evaluate(() => [...document.querySelectorAll("#v-trophees .jx-stats *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1) && !e.closest(".scroll-x, .pod-tabs, .jxc-per, .jx27-vues"); }).map(e => e.className.baseVal !== undefined ? e.className.baseVal : e.className).slice(0, 5));
/** la courbe lue dans la page : nombre de points, dernière valeur de chacun (légende) et points du classement */
const courbe = p => p.evaluate(() => { const s = document.querySelector(".jxc-g svg.jx-svg"); if (!s) return null; const G = JX_GDATA[s.dataset.jxg];
  const fin = {}; G.S.forEach(x => { fin[x.nom] = x.v[x.v.length - 1]; }); const cl = {}; document.querySelectorAll(".jxc-l li").forEach(li => { cl[li.querySelector(".jxc-nm > span").textContent.replace(/ \(toi\)| 🎅/g, "").trim()] = parseInt(li.querySelector(".jxc-v").firstChild.textContent, 10); });
  document.querySelectorAll(".pjx-t tbody tr").forEach(tr => { cl[tr.querySelector(".pjx-tn").textContent.replace(/^\S+\s/, "").trim()] = parseInt(tr.querySelector(".pjx-tt").textContent, 10); });   // 🏆 (15/12/2026, A_FAIRE 25) un mois de 2027 : le tableau par jeu
  return { n: G.n, fin, cl, apres: document.querySelector(".jxc-cl, .pjx-tab").compareDocumentPosition(document.querySelector(".jxc-g")) & 4, prov: !!s.querySelector(".jx-gprov"), leg: document.querySelectorAll(".jxc-g .jx-leg li").length, txt: document.querySelector(".jxc-g").innerText }; });
/** un clic par le DOM (une fenêtre peut recouvrir la page) */
const clic = async (p, s) => { await p.evaluate(s => { const e = document.querySelector(s); if (!e) throw new Error("absent : " + s); e.click(); }, s); await p.waitForTimeout(300); };
const toucher = async (p, f) => { const r = await p.evaluate(f => { document.querySelectorAll(".tuto, .revel, .regles, .nvs, .nv-bulle, .ba").forEach(x => x.remove()); const s = document.querySelector(".jxc-g svg.jx-svg"); s.scrollIntoView({ block: "center" }); const q = s.getBoundingClientRect(); return { x: q.left + q.width * f, y: q.top + q.height / 2 }; }, f);
  await p.mouse.move(r.x, r.y); await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(150); return p.evaluate(() => document.querySelector(".jxc-g .jx-glu").textContent); };
const egal = (a, b) => Object.keys(b).every(k => a[k] === b[k]);

(async () => { const b = await chromium.launch();
  for (const sombre of [false, true]) { const tag = sombre ? " (sombre)" : " (clair)", suf = sombre ? "-sombre" : "-clair";
    /* 1 · décembre, admin : l'exemple inventé avec sa courbe */
    { const { ctx, p, err, appels } = await page(b, { session: ADMIN, adminOn: true, sombre, dsf: 2, quand: "2026-12-05T10:00:00", ls: { "versus.apercuSaison": "1" } });
      await clic(p, '[data-jx27-vue="2027"]');
      const C = await courbe(p);
      ok(C && C.n === 1 + 31 + 28 + 31 + 30 + 31 + 20 && C.apres && C.leg === 5, "décembre, admin (🎮 2027 · aperçu) : la courbe JOUR PAR JOUR (départ + 1er janvier → 20 juin), 5 pilotes, juste sous le classement en points" + tag, C && [C.n, C.apres, C.leg]);
      ok(C && C.prov && /provisoire/.test(C.txt) && /Juin : provisoire/.test(C.txt), "juin (mois en cours) sur fond coloré, marqué « provisoire »" + tag, C && C.txt.slice(0, 300));
      ok(C && /exemple inventé/i.test(C.txt) && /EXEMPLE INVENTÉ/.test(await p.evaluate(() => document.querySelector(".jx-stats").innerText)), "marquée « exemple inventé » (courbe et titre)" + tag);
      ok(C && egal(C.fin, C.cl) && Object.values(C.cl).some(v => v > 20), "dernier point de chacun = ses points au classement (exemple crédible, > 20 pts)" + tag, C && [C.fin, C.cl]);
      const ev = await p.evaluate(() => { const G = JX_GDATA["jxc-2027"]; let bouge = 0, baisse = 0; G.S.forEach(s => { for (let i = 1; i < G.n; i++) { if (s.v[i] !== s.v[i - 1]) bouge++; if (s.v[i] < s.v[i - 1]) baisse++; } }); return { bouge, baisse }; });
      ok(ev.bouge > 60 && ev.baisse > 0, "la courbe évolue PENDANT le mois (des dizaines de changements jour par jour, et des places provisoires qui reculent parfois)" + tag, ev);
      ok(!appels.includes("jeux"), "décembre : rien n'est demandé au serveur pour l'exemple" + tag, appels);
      const lu = await toucher(p, 0.5);
      ok(/^Le \d+ (mars|avril) : .*pts?/.test(lu), "toucher la courbe : « Le 12 avril : Clément 38 pts · … »" + tag, lu);
      const luP = await toucher(p, 0.97);
      ok(/^Le \d+ juin \(provisoire\) : /.test(luP), "toucher juin : « Le 19 juin (provisoire) : … »" + tag, luP);
      await p.evaluate(() => document.querySelector(".jxc-g").scrollIntoView({ block: "start" })); await p.screenshot({ path: DOSS + "/1-decembre-exemple-jour" + suf + ".png" });
      // fluidité : dessin du Classement et ▶️ rejouer la course
      const f = await p.evaluate(async () => { const t0 = performance.now(); for (let i = 0; i < 20; i++) htmlJeuxOnglet(); const dessin = (performance.now() - t0) / 20;
        const btn = document.querySelector(".jxc-g [data-jx-rejouer]"); if (!btn) return { dessin, img: -1 }; btn.click(); const ts = []; const t1 = performance.now();
        await new Promise(r => { const f = t => { ts.push(t); if (t - t1 < 2000) requestAnimationFrame(f); else r(); }; requestAnimationFrame(f); });
        let lent = 0; for (let i = 1; i < ts.length; i++) if (ts[i] - ts[i - 1] > 50) lent++; return { dessin, img: ts.length, lent }; });
      ok(f.dessin < 30 && f.img > 30 && f.lent <= 2, "fluide : Classement dessiné en < 30 ms, ▶️ rejouer sans saccade" + tag, f);
      await p.waitForTimeout(6500);
      await clic(p, '[data-jxc-p="202704"]'); await p.waitForTimeout(250);
      const J = await courbe(p), luJ = await toucher(p, 0.62);
      ok(J && J.n === 1 + 30 && egal(J.fin, J.cl) && Object.values(J.cl).some(v => v > 0) && /^Le \d+ avril : /.test(luJ), "sélecteur « avr. » : la course d'avril seul (départ + 30 jours), arrivée = points d'avril au classement" + tag, [J && J.n, J && J.fin, J && J.cl, luJ]);
      await p.evaluate(() => document.querySelector(".jxc-g").scrollIntoView({ block: "start" })); await p.screenshot({ path: DOSS + "/2-decembre-mois-par-mois" + suf + ".png" });
      await clic(p, '[data-jxc-p="saison"]'); await clic(p, '[data-jxc-ouv="menent"]');
      const mo = await p.evaluate(() => { const l = [...document.querySelectorAll("[data-jxs-mois]")]; return { n: l.length, ouv: l.filter(x => x.getAttribute("aria-expanded") === "true").map(x => x.dataset.jxsMois) }; });
      await clic(p, '[data-jxs-mois="202704"]');
      const m4 = await p.evaluate(() => (document.querySelector("#jxs-md-202704") || {}).innerText || "");
      ok(mo.n === 6 && mo.ouv.join() === "202706" && /Le grand jeu/.test(m4) && /Le petit jeu/.test(m4) && /La fouille/.test(m4) && /🥇/.test(m4), "« Qui mène chaque jeu » déplié : 6 mois, le dernier ouvert, toucher avril = les 4 premiers de chaque jeu" + tag, [mo, m4.slice(0, 200)]);
      await p.evaluate(() => document.querySelector('[data-jxs-mois="202704"]').scrollIntoView({ block: "start" })); await p.screenshot({ path: DOSS + "/3-decembre-mois-ouvert" + suf + ".png" });
      ok(!(await debord(p)).length, "rien ne déborde à 390 px" + tag, await debord(p));
      ok(!err.length, "0 erreur JS (décembre, admin)" + tag, err); await ctx.close(); }
    /* 2 · décembre, joueur : rien */
    { const { ctx, p, err } = await page(b, { session: CLEMENT, sombre, quand: "2026-12-05T10:00:00" });
      const n = await p.evaluate(() => document.querySelectorAll(".jxs-g, .jxs").length + (/Saison 2027|EXEMPLE/.test(document.body.innerText) ? 10 : 0));
      ok(n === 0, "décembre, Clément (joueur) : ni courbe, ni classement 2027, ni exemple" + tag, n);
      ok(!err.length, "0 erreur JS (décembre, joueur)" + tag, err); await ctx.close(); }
    /* 3 · un joueur le 20 mars 2027 (faux serveur) */
    { const { ctx, p, err } = await page(b, { session: CLEMENT, sombre, dsf: 2, quand: "2027-03-20T10:00:00", jeux: JEUX3 });
      const C = await courbe(p), t = await p.evaluate(() => document.querySelector(".jx-stats").innerText);
      ok(C && C.n === 1 + 31 + 28 + 20 && C.apres && C.prov && egal(C.fin, C.cl) && C.cl["Clément"] === JEUX3.classement.find(x => x.nom === "Clément").pts, "mars 2027, Clément : la courbe jour par jour (1er janvier → 20 mars, mars provisoire), appli = serveur" + tag, C && [C.n, C.fin, C.cl]);
      const v = await p.evaluate(() => { const G = JX_GDATA["jxc-2027"], S = n => G.S.find(x => x.nom === n).v; return { k1: S("Kévin")[1], k9: S("Kévin")[9], k15: S("Kévin")[15], c31: S("Clément")[31], k62: S("Kévin")[59 + 2], k69: S("Kévin")[59 + 10], c75: S("Clément")[59 + 16] }; });
      const base = n => MOIS3[0].total[n] + MOIS3[1].total[n];
      ok(v.k1 === 0 && v.k9 === 3 && v.k15 === 3 && v.c31 === MOIS3[0].total["Clément"] && v.k62 === base("Kévin") && v.k69 === base("Kévin") + 5 && v.c75 === base("Clément") + 8,
        "le carnet du serveur : un jour sans ligne garde la veille (Kévin 3 du 9 au 15 janv.), fin janvier = total figé, mars = janv. + févr. + points provisoires du jour" + tag, v);
      ok(!/EXEMPLE|exemple inventé/i.test(t) && /Toi : 1er/.test(t), "jamais « exemple » chez un joueur ; « Toi : 1er »" + tag, t.slice(0, 300));
      const lu = await toucher(p, 0.98);
      ok(/^Le 20 mars \(provisoire\) : Clément/.test(lu), "toucher la fin : « Le 20 mars (provisoire) : Clément … »" + tag, lu);
      await p.evaluate(() => document.querySelector(".jxc-g").scrollIntoView({ block: "start" })); await p.screenshot({ path: DOSS + "/4-mars-2027-joueur" + suf + ".png" });
      await clic(p, '.jxc-g [data-jxc-fx="Kévin"]');
      const d = await p.evaluate(() => ({ fx: [...document.querySelectorAll(".jxc-g svg [data-n]")].filter(x => getComputedStyle(x).opacity === "1").map(x => x.dataset.n), pr: (document.querySelector('.jxc-g [data-jxc-fx="Kévin"]') || {}).getAttribute && document.querySelector('.jxc-g [data-jxc-fx="Kévin"]').getAttribute("aria-pressed") }));
      ok(d.pr === "true" && d.fx.length && d.fx.every(n => n === "Kévin"), "toucher Kévin dans la légende : sa courbe ressort, les autres s'effacent" + tag, d);
      await p.evaluate(() => document.querySelector(".jxc-g").scrollIntoView({ block: "center" })); await p.waitForTimeout(400); await p.screenshot({ path: DOSS + "/5-mars-2027-kevin" + suf + ".png" });
      await clic(p, '[data-jxc-ouv="menent"]');
      const m3 = await p.evaluate(() => (document.querySelector("#jxs-md-202703") || {}).innerText || ""), t2 = await p.evaluate(() => document.querySelector(".jx-stats").innerText);
      ok(/Le petit jeu/.test(m3) && /Clément/.test(m3) && /👑 Clément · 13 pts pour l'instant/.test(t2), "📅 mars ouvert : le roi du mois (pour l'instant) et les 4 premiers" + tag, [m3.slice(0, 200)]);
      ok(!(await debord(p)).length, "rien ne déborde à 390 px (mars)" + tag, await debord(p));
      ok(!err.length, "0 erreur JS (mars, joueur)" + tag, err); await ctx.close(); }
  }
  /* 4 · le 1er janvier 2027 : saison vide */
  { const { ctx, p, err } = await page(b, { session: CLEMENT, quand: "2027-01-01T10:00:00", jeux: JEUX_VIDE });
    const t = await p.evaluate(() => ({ svg: !!document.querySelector(".jxc-g svg"), g: (document.querySelector(".jxc-g") || {}).innerText || "", s: document.querySelector(".jx-stats").innerText }));
    ok(!t.svg && /La course jour par jour arrive après 3 jours de parties|La course se dessine dès les premiers points/.test(t.g), "1er janvier 2027 : pas de courbe vide, « la course arrive après 3 jours de parties »", t);
    await p.evaluate(() => document.querySelector(".jxc-g").scrollIntoView({ block: "start" })); await p.screenshot({ path: DOSS + "/6-1er-janvier-vide.png" });
    ok(!err.length, "0 erreur JS (1er janvier)", err); await ctx.close(); }
  /* 5 · l'admin en vue joueur au 12 mars 2027 (📅 Date par date) */
  for (const sombre of [false, true]) { const tag = sombre ? " (sombre)" : " (clair)";
    const { ctx, p, err, appels } = await page(b, { session: ADMIN, adminOn: true, sombre, dsf: 2, quand: "2026-12-05T10:00:00", ls: { "versus.vueJoueur": "Théo", "versus.dateSim": "2027-03-12", "versus.apercuSaison": "1" } });
    const C = await courbe(p), t = await p.evaluate(() => document.querySelector(".jx-stats").innerText);
    ok(C && C.n === 1 + 31 + 28 + 12 && C.prov && egal(C.fin, C.cl) && /simulation au 12 mars 2027/.test(t) && /EXEMPLE INVENTÉ/.test(t), "vue joueur au 12 mars 2027 : l'exemple inventé jour par jour jusqu'au 12 mars (mars provisoire), marqué « simulation »" + tag, C && [C.n, t.slice(0, 200)]);
    await clic(p, '[data-jxc-ouv="menent"]');
    const m3 = await p.evaluate(() => (document.querySelector("#jxs-md-202703") || {}).innerText || "");
    ok(/🔒 ouvre le 16/.test(m3), "mars simulé au 12 : la fouille « 🔒 ouvre le 16 », pas encore de points" + tag, m3);
    ok(!appels.includes("jeux"), "simulation : rien n'est demandé au serveur" + tag, appels);
    await p.evaluate(() => document.querySelector(".jxc-g").scrollIntoView({ block: "start" })); await p.screenshot({ path: DOSS + "/7-vue-joueur-12-mars" + (sombre ? "-sombre" : "-clair") + ".png" });
    ok(!err.length, "0 erreur JS (vue joueur)" + tag, err); await ctx.close(); }
  await b.close(); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
