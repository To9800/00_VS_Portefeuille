/* Test (Théo, 15/12/2026 : maquette « variante C » validée « avec sélecteur mois / saison, avec le visuel du B » + « fusionne les onglets »)
   🎮 Jeux › 🏆 Classement, un seul écran compétitif (js/37-classement-jeux.js) :
   1. les onglets sont 🎮 Jouer · 🏆 Classement · 🎖️ Butin (plus de 📊 Stats) ; un ancien choix « stats » mène au Classement ;
   2. Noël 2026 au 15/12 (faux Avent de 15 cases, 5 joueurs, fausses données) : le classement « Tout » = courseRoiAvent() (le roi de Noël officiel),
      chaque semaine = les mêmes règles sur ses seuls jeux, la somme des semaines = « Tout » ; « cette sem. » ; phrase en tête, ligne « Toi : … »,
      ▲▼ sur 7 jours, barres proportionnelles ; la course jour par jour (toucher un nom le fait ressortir) ; ⚔️ qui bat qui cohérent (w–l = l–w en miroir,
      w + l ≤ nombre de jeux), le duel s'ouvre au toucher ; 🔥 forme, 🎯 à battre ; 🔁⏱️ l'acharnement (essais et temps de chacun, phrase, suit le sélecteur) avec « Jeu par jeu » replié puis déplié ; 📜 Mois passés en bas ;
   3. les votes en haut pendant leurs dates (et en bas ensuite) : mêmes blocs qu'avant (fonctions des votes), placés avant / après le classement ;
   4. aperçu admin 2027 (décembre, mode admin) : « 🎮 2027 · aperçu » → l'exemple inventé, classement = jxsExemple().classement (htmlSaisonJeux),
      un mois = jxsClasser([ce mois]) ; joueur en décembre : jamais 2027 ;
   5. 2027 réel (15 mars 2027, faux serveur « jeux ») : Saison = R.classement du serveur, mars = jxsClasser([mars]) ; course cachée sous 3 jours de parties ;
   6. aucun € ni montant ; 390 px clair et sombre : rien ne déborde ; 0 erreur JS ; ordinateur 1366 px : rien ne déborde.
   Captures (×2) : CAPTURES=<dossier>. Lancer : (setsid python3 -m http.server 8916 &) puis PORT=8916 node outils-tests/tclassement-jeux.js */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSS = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "classement-jeux");
fs.mkdirSync(DOSS, { recursive: true });
const ko = [], ok = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 700))); if (!c) ko.push(m); };
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 143, genere: "2026-12-15T09:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202611, 1000, 0.01), ligne(202612, 1010, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202611, 0.01], [202612, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const ADMIN = { role: "admin", nom: "Théo" }, THEO = { role: "perso", nom: "Théo" };

/* ---------- 🎄 un faux Noël au 15/12 : chaque jeu classé de case ≤ 15, des scores tirés avec une graine fixe, l'historique jour par jour ---------- */
let graine = 7; const alea = () => (graine = (graine * 1103515245 + 12345) % 2147483648) / 2147483648;
const NIV = { Théo: 0.86, Kévin: 0.9, Clément: 0.84, Devlin: 0.75, Nicolas: 0.6 }, ENV = { Théo: 0.95, Kévin: 1, Clément: 0.85, Devlin: 0.75, Nicolas: 0.45 };
function fauxNoel(J, jd) {   // J : [{ jeu, c, bas, manches, bonus }] (lu dans l'appli)
  const jours = Array.from({ length: jd }, (_, i) => 20261201 + i), cl = {}, hj = {};
  J.filter(x => x.c <= jd).forEach(x => { const s = {};
    NOMS.forEach(n => { if (alea() > ENV[n]) return; const arr = Array(jd).fill(null); let best = null;
      for (let d = x.c; d <= jd; d++) { if (alea() < 0.45 && best !== null) { arr[d - 1] = best; continue; } const f = NIV[n] * (0.6 + 0.45 * alea());
        const v = x.manches ? Math.round(10 * f) * 1e5 + Math.round(alea() * 5e4) : x.bas ? Math.round(1000 / f) / 100 : Math.round(200 * f);
        best = best === null ? v : x.bas ? Math.min(best, v) : Math.max(best, v); arr[d - 1] = best; }
      s[n] = arr; });
    hj[x.jeu] = { nom: x.nom, ico: x.ico, bas: x.bas, s };
    cl[x.jeu] = Object.keys(s).map(n => ({ nom: n, score: s[n][jd - 1], essais: 1 + Math.floor(alea() * 30), temps: Math.floor(alea() * 1800) })).sort((a, b) => x.bas ? a.score - b.score : b.score - a.score); });
  // roi.pts jour par jour (les mêmes règles que le serveur : 5·3·2·1, 🌌 bonus au 1er)
  const pts = {}; NOMS.forEach(n => { pts[n] = []; });
  for (let i = 0; i < jd; i++) { const t = {}; J.filter(x => x.c <= i + 1 && hj[x.jeu]).forEach(x => { const s = hj[x.jeu].s, l = Object.keys(s).filter(n => s[n][i] !== null).sort((a, b) => x.bas ? s[a][i] - s[b][i] : s[b][i] - s[a][i]);
      if (x.bonus) { if (l[0]) t[l[0]] = (t[l[0]] || 0) + x.bonus; return; } l.forEach((n, r) => { t[n] = (t[n] || 0) + ([5, 3, 2, 1][r] || 0); }); });
    NOMS.forEach(n => pts[n].push(t[n] || 0)); }
  const etat = { ok: true, ouvert: true, repart: 1, aujourdhui: 20261200 + jd, maintenant: Date.parse("2026-12-" + String(jd).padStart(2, "0") + "T09:00:00Z"), fige: false, cases: [], mes: {}, classements: cl,
    roi: NOMS.map(n => ({ nom: n })), photoBonus: jd >= 13 ? { Devlin: 2 } : {},
    temps: Object.fromEntries(Object.keys(cl).map(j => [j, Object.fromEntries(cl[j].map(x => [x.nom, x.temps]))])) };   // ⏱️ secondes de jeu par jeu et par pilote (serveur Essais.js)
  const histo = { ok: true, historique: { courant: { cle: "noel2026", titre: "Noël 2026", fige: false, jours, jeux: hj, roi: { pts, rang: {} }, final: { roi: [], records: [] } }, archives: [] } };
  return { etat, histo };
}
/* ---------- 🎮 2027 : le jeu de données connu de tstats-2027 (au 15 mars 2027) ---------- */
const M = (mois, fige, g, p, c, pj) => { const total = {}, vic = {}; [g, p, c].forEach(o => { if (!o) return; Object.keys(o).forEach(n => { total[n] = (total[n] || 0) + o[n]; if (o[n] === 5) vic[n] = (vic[n] || 0) + 1; }); });
  return { mois, fige, grand: g ? { id: "g" + mois, pts: g, prov: !fige } : null, petits: p ? [{ cle: mois + "-1", jeu: pj, pts: p, prov: !fige }] : [], chasse: c ? { circuit: "c" + mois, pts: c, prov: !fige } : null, total, victoires: vic }; };
const MOIS = [M(202701, true, { Kévin: 5, Théo: 3 }, { Kévin: 5, Devlin: 3 }, { Devlin: 5, Kévin: 3 }, "marteleurs"),
  M(202702, true, { Clément: 5, Kévin: 3 }, { Kévin: 5 }, { Kévin: 5, Clément: 3, Théo: 2 }, "sortileges"),
  M(202703, false, { Clément: 5, Kévin: 3, Théo: 2, Devlin: 1 }, { Théo: 5, Clément: 3 }, null, "tasses")];
const bits = l => l.reduce((b, d) => b | (1 << (d - 1)), 0), du = (a, z) => Array.from({ length: z - a + 1 }, (_, i) => a + i);
const STATS = { 202701: { mois: 202701, jeux: [{ t: "grand", jeu: "ver", ess: { Kévin: 10 }, tps: { Kévin: 700 } }], act: { Kévin: { j: bits([2, 3]) } }, rec: [], fo: 2 },
  202702: { mois: 202702, jeux: [{ t: "grand", jeu: "hibou", ess: { Clément: 5 }, tps: { Clément: 100 } }], act: { Clément: { j: bits([27, 28]) } }, rec: [], fo: 3 },
  202703: { mois: 202703, fo: null, jeux: [{ t: "grand", jeu: "croquet", ess: { Clément: 12, Kévin: 30, Théo: 4 }, tps: { Clément: 600, Kévin: 1500, Théo: 200 } }, { t: "petit", jeu: "tasses", ess: { Théo: 9, Clément: 3 }, tps: { Théo: 300, Clément: 100 } }],
    act: { Clément: { j: bits(du(1, 10)) }, Kévin: { j: bits([1, 3, 5, 7, 9, 11, 13, 15]) }, Théo: { j: bits(du(8, 15)) } }, rec: [{ nom: "Clément", s: 42, h: "02:15", d: 12 }, { nom: "Théo", s: 30, h: "18:00", d: 9 }] } };
const classer = mois => { const l = NOMS.map(n => ({ nom: n, pts: 0, victoires: 0, grand: 0 })); mois.forEach(m => l.forEach(x => { x.pts += m.total[x.nom] || 0; x.victoires += m.victoires[x.nom] || 0; x.grand += m.grand ? m.grand.pts[x.nom] || 0 : 0; }));
  l.sort((a, b) => b.pts - a.pts || b.victoires - a.victoires || b.grand - a.grand); l.forEach((x, k) => { x.rang = k + 1; x.exaequo = false; }); return l; };
const JEUX = { ok: true, ouvert: true, saison: 2027, aujourdhui: 20270315, fini: false, champions: [], mois: MOIS, jours: {}, classement: classer(MOIS), stats: STATS };

async function page(b, o) {
  const ctx = await b.newContext({ viewport: o.vp || { width: 390, height: 844 }, deviceScaleFactor: o.dsf || 1, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light", reducedMotion: o.reduit ? "reduce" : "no-preference", hasTouch: !o.vp }),
    p = await ctx.newPage(), err = [], appels = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand));
  await p.route("https://script.google.com/**", r => { let c = {}; try { c = JSON.parse(r.request().postData() || "{}"); } catch (e) { } appels.push(c.action + (c.op ? ":" + c.op : ""));
    const rep = c.action === "jeux" ? (o.jeux || { ok: true, ouvert: false }) : c.action === "avent" && c.op === "historique" && o.noel ? o.noel.histo : (c.action === "avent" || c.action === "aventCase") && o.noel ? o.noel.etat
      : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 }
      : ["mj", "semaine", "tickets", "avent", "aventCase", "historique", "awards", "voteNoel", "voteAvent", "photo"].includes(c.action) ? { ok: true, ouvert: false } : c.action === "ecurie" ? { ok: true } : donnees(o.session);
    r.fulfill({ contentType: "application/json", body: JSON.stringify(rep) }); });
  await p.addInitScript(f => { for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]", "podMode:jeux", "jxOnglet:stats"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    if (f.ouvertes) { localStorage.setItem("versus.avent", JSON.stringify(f.ouvertes)); localStorage.setItem("versus.aventAuto", "20261215"); }
    if (f.adminOn) { sessionStorage.setItem("versus.adminOn", "1"); localStorage.setItem("versus.apercuSaison", "1"); } }, { adminOn: !!o.adminOn, ouvertes: o.ouvertes });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1000); if (process.env.PLAQUES) await p.evaluate(() => { const T = { "Kévin": "chercheuror", "Clément": "roinoel26", "Théo": "hiverdore", "Devlin": "chercheur" }; plaqueJeuxDe = n => T[n] ? htmlPlaquePilote(n, T[n]) : ""; const e0 = equipDe; equipDe = (n, ...a) => T[n] ? Object.assign({}, e0(n, ...a), { plaquej: T[n], medaillon: true }) : e0(n, ...a); try { rendreTrophees(); } catch (e) { } });   // 🎮 v23.76 : PLAQUES=1 → une plaque Jeux à chacun (captures des deux plaques)
  await p.evaluate(() => { document.querySelectorAll(".tuto, .revel, .regles, .bulle-portrait, .ba, .nvs, .av-ov, .nv-bulle, .mj-ov, .ann-ov").forEach(x => x.remove()); allerA("trophees"); rendreTrophees(); });
  await p.waitForTimeout(3200);   // la 1re lecture de l'Avent part 2,5 s après l'affichage
  await redessiner(p);
  return { ctx, p, err, appels };
}
const redessiner = async p => { await p.evaluate(() => { document.querySelectorAll(".tuto, .revel, .regles, .bulle-portrait, .ba, .nvs, .av-ov, .nv-bulle, .mj-ov, .ann-ov").forEach(x => x.remove()); const z = document.querySelector("#v-trophees .jx-stats"); if (z) jxPatch(z, htmlJeuxOnglet()); }); await p.waitForTimeout(250); };
const clic = async (p, sel) => { await p.evaluate(s => { const x = document.querySelector(s); if (!x) throw new Error("absent : " + s); x.click(); }, sel); await p.waitForTimeout(350); };
const debord = p => p.evaluate(() => [...document.querySelectorAll("#v-trophees .jx-stats *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1) && !e.closest(".jxc-per, .scroll-x, .pod-tabs, .jx27-vues"); }).map(e => e.className || e.tagName).slice(0, 5));
const lireCl = p => p.evaluate(() => document.querySelector(".jxc-l li") ? [...document.querySelectorAll(".jxc-l li")].map(li => ({ nom: (n => { n = n.cloneNode(true); n.querySelectorAll(".pl-jx, .pq-past").forEach(x => x.remove()); return n; })(li.querySelector(".jxc-nm > span")).textContent.replace(/ \(toi\)| 🎅/g, "").trim(), pts: +li.querySelector(".jxc-v").firstChild.textContent }))
  : [...document.querySelectorAll(".pjx-t tbody tr")].map(tr => ({ nom: tr.querySelector(".pjx-tn").textContent.replace(/^\S+\s/, "").trim(), pts: +tr.querySelector(".pjx-tt").textContent })));   // 🏆 (15/12/2026, A_FAIRE 25) un mois de 2027 : le tableau par jeu (js/39-par-jeu.js) à la place de la liste
const photo = async (p, nom, plein) => { await p.screenshot({ path: path.join(DOSS, nom + ".png"), fullPage: !!plein }); };
const haut = async (p, sel) => { await p.evaluate(s => { const x = document.querySelector(s); if (x) window.scrollTo(0, x.getBoundingClientRect().top + scrollY - 76); }, sel); await p.waitForTimeout(500); };

(async () => {
  const b = await chromium.launch();
  try {
    // le catalogue des jeux de Noël, lu dans l'appli (cases, jeux à temps, jeux « sans fin », bonus)
    const p0 = await (await b.newContext({ serviceWorkers: "block" })).newPage(); await p0.goto(URL); await p0.waitForFunction(() => typeof CASES_AVENT !== "undefined" && typeof JEUX_AVENT !== "undefined");
    const CAT = await p0.evaluate(() => Object.keys(CASES_AVENT).map(n => ({ c: +n, jeu: CASES_AVENT[n].jeu })).filter(x => x.jeu && JEUX_AVENT[x.jeu] && (AV_JEUX_CLASSES.indexOf(x.jeu) >= 0 || JEUX_AVENT[x.jeu].bonus))
      .map(x => Object.assign(x, { nom: JEUX_AVENT[x.jeu].nom, ico: JEUX_AVENT[x.jeu].ico, bas: !!JEUX_AVENT[x.jeu].bas, manches: !!JEUX_AVENT[x.jeu].manches, bonus: JEUX_AVENT[x.jeu].bonus || 0 })));
    await p0.context().close();
    const NOEL = fauxNoel(CAT, 15), ouvertes = Array.from({ length: 15 }, (_, i) => i + 1);

    /* ===== 1 + 2 · Noël 2026, Théo (joueur), 15/12 ===== */
    for (const sombre of [false, true]) {
      const { ctx, p, err } = await page(b, { session: THEO, quand: "2026-12-15T10:00:00+01:00", noel: NOEL, ouvertes, sombre, dsf: 2 });
      const tabs = await p.evaluate(() => [...document.querySelectorAll("#v-trophees .jx-tabs [data-jxo]")].map(x => x.dataset.jxo + ":" + x.getAttribute("aria-pressed")));
      if (!sombre) { ok(JSON.stringify(tabs) === JSON.stringify(["jouer:false", "classement:true", "objets:false"]), "1 · onglets Jouer · Classement · Butin, l'ancien choix « stats » ouvre le Classement", tabs);
        ok(await p.evaluate(() => !document.querySelector('[data-jxo="stats"]') && !document.querySelector(".jx-kpi, .jx-ved, [data-jxb='recs'], [data-jxb='g-rec']")), "1 · plus de 📊 Stats ni de tuiles, stat du jour, paliers, courbe d'un record"); }
      const L = await lireCl(p), R = await p.evaluate(() => courseRoiAvent().map(x => ({ nom: x.nom, pts: x.pts })));
      ok(L.length === 5 && JSON.stringify(L) === JSON.stringify(R), "2 · « Tout » = le roi de Noël officiel (courseRoiAvent), même ordre et mêmes points" + (sombre ? " (sombre)" : ""), { L, R });
      if (!sombre) {
        const per = await p.evaluate(() => [...document.querySelectorAll(".jxc-per [data-jxc-p]")].map(x => x.textContent + (x.getAttribute("aria-pressed") === "true" ? "*" : "")));
        ok(JSON.stringify(per) === JSON.stringify(["1–7 déc.", "8–14 déc.", "cette sem.", "Tout*"]), "2 · sélecteur sur une ligne : 1–7 déc. · 8–14 déc. · cette sem. · Tout (Tout par défaut)", per);
        const une = await p.evaluate(() => document.querySelector(".jxc-une").textContent), toi = await p.evaluate(() => (document.querySelector(".jxc-toi") || {}).textContent || "");
        ok(new RegExp("^" + R[0].nom + " (mène de " + (R[0].pts - R[1].pts) + " pts?|et " + R[1].nom + " à égalité)$").test(une), "2 · phrase en tête « " + une + " »");
        const ti = R.findIndex(x => x.nom === "Théo");
        ok(ti >= 0 && toi === "", "2 · plus de ligne « Toi : … » sous le classement (Théo, 15/12 : « si c'est trop évident, il faut l'enlever »)", toi);
        ok(await p.evaluate(() => { const l = [...document.querySelectorAll(".jxc-l li")]; return l.filter(x => x.classList.contains("moi")).length === 1 && (m => { const z = m.cloneNode(true); z.querySelectorAll(".sr").forEach(s => s.remove()); return !z.textContent.includes("(toi)") && /\(toi\)/.test((m.querySelector(".sr") || {}).textContent || ""); })(l.find(x => x.classList.contains("moi"))); }), "2 · ma ligne encadrée (une seule), sans « (toi) » visible (Théo, 15/12) ; « (toi) » reste pour les lecteurs d'écran (.sr)");
        const bars = await p.evaluate(() => [...document.querySelectorAll(".jxc-l .jxc-bar")].map(x => +x.style.getPropertyValue("--s")));
        ok(bars[0] === 1 && bars.every((v, i) => Math.abs(v - R[i].pts / R[0].pts) < 0.002), "2 · barres de couleur proportionnelles aux points", bars);
        const fl = await p.evaluate(() => [...document.querySelectorAll(".jxc-fl")].map(x => x.textContent));
        ok(fl.length === 5, "2 · ▲▼ places gagnées ou perdues en 7 jours sur chaque ligne", fl);
        const ss = await p.evaluate(() => [...document.querySelectorAll(".jxc-nm > small")].map(x => x.textContent));
        ok(ss.length && ss.every(t => /^(🥇 1er de \d+ jeux?|pas encore joué|📸 \+\d|🌌 \+\d)/.test(t)) && !ss.some(t => /pas encore 1er|^ ·/.test(t)), "2 · « 1er de N jeux », plus de « pas encore 1er » (Théo, 16/12/2026), rien qui commence par « · »", ss);
        const plus = await p.evaluate(() => { JXC.ouv.med = JXC.ouv.rec = true; rendreTrophees(); const t = document.querySelector("#v-trophees").textContent; JXC.ouv.med = JXC.ouv.rec = false; rendreTrophees(); return t; });
        ok(!/record comparé au sien|Barre du haut|places gagnées ou perdues en 7 jours|Sur \d+ jeux? ·|5·3·2·1 pts par jeu/.test(plus), "2 · ✂️ plus de légendes « % = ton record… », « Barre du haut… », « Sur N jeux · ▲▼… » (Théo, 16/12/2026), médailles et records dépliés");
        await photo(p, "noel-haut-clair"); await photo(p, "noel-pleine-page-clair", true);
        // la somme des semaines = Tout
        const sem = await p.evaluate(() => { const o = {}; jxcSemaines().filter(x => !x.tout).forEach(P => jxcRoiSemaine(P).forEach(x => { o[x.nom] = (o[x.nom] || 0) + x.pts; })); const t = {}; courseRoiAvent().forEach(x => { t[x.nom] = x.pts; }); return { o, t }; });
        ok(JSON.stringify(Object.keys(sem.t).sort().map(n => sem.t[n])) === JSON.stringify(Object.keys(sem.t).sort().map(n => sem.o[n] || 0)), "2 · la somme des semaines = « Tout » pour chacun", sem);
        // une semaine : 8–14 déc.
        await clic(p, '[data-jxc-p="s8"]');
        const L8 = await lireCl(p), R8 = await p.evaluate(() => jxcRoiSemaine({ a: 8, z: 14 }).map(x => ({ nom: x.nom, pts: x.pts })));
        ok(JSON.stringify(L8) === JSON.stringify(R8) && await p.evaluate(() => document.querySelector('[data-jxc-p="s8"]').getAttribute("aria-pressed") === "true"), "2 · « 8–14 déc. » : les points des seuls jeux de cette semaine", { L8, R8 });
        ok(await p.evaluate(() => !document.querySelector(".jxc-fl") && /du 8 au 14 déc/.test(document.querySelector(".jxc-tete small").textContent)), "2 · une semaine passée : sans ▲▼, sous-titre « du 8 au 14 déc. »");
        await clic(p, '[data-jxc-p="s15"]'); await haut(p, ".jxc-per"); await photo(p, "noel-semaine-clair");
        await clic(p, '[data-jxc-p="tout"]');
        // la course : 5 lignes ; toucher un nom le fait ressortir
        const nl = await p.evaluate(() => document.querySelectorAll(".jxc-g svg .jx-gs").length);
        ok(nl >= 4, "2 · 📈 la course jour par jour (une ligne par joueur)", nl);
        ok(await p.evaluate(() => { const l = document.querySelector(".jxc-g .jx-leg"); return !document.querySelector(".jxc-g [data-jxc-fx]") && l && l.getBoundingClientRect().height <= 44; }), "2 · Théo 15/12 : les noms de la course = une légende compacte (pas des boutons), 2 lignes au plus");
        await haut(p, ".jxc-g"); await photo(p, "noel-course-kevin-clair");
        // qui bat qui : miroir, et w + l ≤ jeux
        const Q = await p.evaluate(() => { const o = {}; document.querySelectorAll(".jxc-grille [data-jxc-cel]").forEach(x => { const m = /^(\d+)–(\d+)$/.exec(x.textContent); o[x.dataset.jxcCel] = [+m[1], +m[2]]; }); return { o, n: jxcModeleNoel().G.length }; });
        const cles = Object.keys(Q.o);
        ok(cles.length === 20 && cles.every(k => { const [a, c] = k.split("|"), x = Q.o[k], y = Q.o[c + "|" + a]; return y && x[0] === y[1] && x[1] === y[0] && x[0] + x[1] <= Q.n; }), "4 · ⚔️ qui bat qui cohérent (20 cases, miroir exact, w + l ≤ " + Q.n + " jeux)", Q);
        const exG = await p.evaluate(() => { const M = jxcModeleNoel(); let w = 0; M.G.forEach(g => { const a = g.r["Théo"], c = g.r["Kévin"]; if (a !== undefined && (c === undefined || a < c)) w++; }); return w; });
        ok(Q.o["Théo|Kévin"][0] === exG, "4 · Théo devant Kévin = jeux où Théo est mieux classé (ou Kévin absent)", { case: Q.o["Théo|Kévin"], exG });
        await clic(p, '[data-jxc-cel="Théo|Kévin"]');
        const duel = await p.evaluate(() => { const d = document.querySelector(".jxc-duel"); return d && { l: d.querySelectorAll(".jxc-lg").length, j: d.querySelectorAll(".jxc-jj").length, t: d.textContent, sc: (d.querySelector(".jxc-sc").firstChild.textContent || "").replace(/\s/g, "") }; });
        ok(duel && duel.l === 4 && duel.j === Q.n && /devant l’autre/.test(duel.t) && !/lignes gagnées/.test(duel.t) && duel.sc === Q.o["Théo|Kévin"][0] + "–" + Q.o["Théo|Kévin"][1], "4 · toucher une case ouvre le duel : le score = jeux devant l'autre (" + Q.o["Théo|Kévin"][0] + "–" + Q.o["Théo|Kévin"][1] + "), 4 lignes, chaque jeu en couleur (Théo 15/12 : plus de « lignes gagnées »)", duel);
        const inv = await p.evaluate(() => [...document.querySelectorAll(".jxc-duel .jxc-lg")].filter(l => /Essais|Temps/.test(l.textContent)).map(l => { const v = [...l.querySelectorAll(".jxc-vv")], n = x => { const t = x.textContent; const h = /(\d+) h/.exec(t), m = /(\d+) ?min/.exec(t), s2 = /h ?(\d+)/.exec(t); return h ? +h[1] * 60 + (s2 ? +s2[1] : 0) : m ? +m[1] : +t.replace(/\D/g, "") || 0; };
          return { lab: l.querySelector(".jxc-lab").textContent, a: n(v[0]), b: n(v[1]), ga: v[0].classList.contains("g"), gb: v[1].classList.contains("g") }; }));
        ok(inv.length >= 1 && inv.every(r => r.a === r.b ? !r.ga && !r.gb : (r.a < r.b) === r.ga && (r.b < r.a) === r.gb), "4 · duel : 🔁 Essais et ⏱️ Temps comptent à l'envers (la ligne va à celui qui en a eu besoin de MOINS, Théo 15/12)", inv);
        ok(await p.evaluate(() => !document.querySelector(".jxc-g .jx-rejouer") && !!document.querySelector(".jxc-g .jx-glu[hidden]") && !document.querySelector('.jxc-g [data-jxc-ouv="course"]')), "Théo 15/12 : ni « Rejouer la course », ni la lecture d'un jour, ni bouton « grand bond » dans le Classement");
        await haut(p, ".jxc-qbq"); await photo(p, "noel-duel-theo-kevin-clair");
        await clic(p, '.jxc-duel [data-jxc-cel]'); ok(await p.evaluate(() => !document.querySelector(".jxc-duel")), "4 · « Fermer le duel »");
        // forme et à battre
        const duo = await p.evaluate(() => [...document.querySelectorAll(".jxc-carte .jxc-gros")].map(x => x.textContent));
        const fo = await p.evaluate(() => jxcForme(jxcModeleNoel().global)[0]);
        ok(duo.length === 2 && duo[0] === fo.nom + " +" + fo.g + (fo.g > 1 ? " pts" : " pt"), "5 · 🔥 la forme : « " + duo[0] + " »", { duo, fo });
        ok(/%|à jouer|tous à toi/.test(duo[1]), "5 · 🎯 à battre : « " + duo[1] + " »");
        await clic(p, '[data-jxc-ouv="forme"]'); await clic(p, '[data-jxc-ouv="rec"]');
        ok(await p.evaluate(() => document.querySelectorAll(".jxc-plein").length === 2 && document.querySelectorAll('[data-jxb="jxc-fod"] li').length >= 4), "5 · forme et records à battre dépliés");
        await haut(p, ".jxc-duo"); await photo(p, "noel-forme-records-clair");
        // 🔁⏱️ l'acharnement (Théo, 15/12 : « garde les essais et le temps de jeu, au global et par jeu, avec un truc qualitatif »)
        await clic(p, '[data-jxc-ouv="forme"]'); await clic(p, '[data-jxc-ouv="rec"]'); await clic(p, '[data-jxc-p="tout"]');
        const AC = await p.evaluate(() => { const b = document.querySelector(".jxc-ach"); if (!b) return null; const lis = [...b.querySelectorAll(".jxc-achl li")];
          const ess = {}; jxDonnees().jeux.concat(jxBonusVus()).forEach(j => (classementJeuAvent(j) || []).forEach(x => { if (x.essais > 0) ess[x.nom] = (ess[x.nom] || 0) + x.essais; }));
          return { p: b.querySelector(".jxc-achp").textContent, n: lis.length, l: lis.map(li => ({ nom: li.querySelector(".jxc-nj").firstChild.textContent.trim(), e: +li.querySelector(".jxc-achv").textContent.match(/🔁 ([\d\s\u202f]+)/)[1].replace(/\D/g, ""), feu: !!li.querySelector(".jx-feu") })), ess }; });
        ok(AC && AC.n === 5 && AC.l.every(x => x.e === (AC.ess[x.nom] || 0)), "5bis · 🔁⏱️ L'acharnement : 5 lignes, les essais de chacun = la somme des classements de chaque jeu", AC);
        ok(AC && AC.l.filter(x => x.feu).every(x => x.e === Math.max(...AC.l.map(y => y.e))) && AC.l.some(x => x.feu) && /a joué|a fait/.test(AC.p), "5bis · 🔥 au plus d'essais, phrase qualitative en tête (« … a joué …, … que la moyenne »)", AC && AC.p);
        await haut(p, ".jxc-ach"); await photo(p, "noel-acharnement-clair");
        await clic(p, '[data-jxc-p="s8"]');
        ok(await p.evaluate(() => /8.14 déc/.test(document.querySelector(".jxc-ach h4").textContent)), "5bis · l'acharnement suit le sélecteur (8–14 déc.)");
        await clic(p, '[data-jxc-p="tout"]');
        // qui mène chaque jeu (dans l'acharnement) : replié, puis déplié
        ok(await p.evaluate(() => document.querySelector('[data-jxc-ouv="menent"]').getAttribute("aria-expanded") === "false" && !document.querySelector(".jxc-menent .jx-pod")), "6 · « Qui mène chaque jeu » replié à l'ouverture");
        await clic(p, '[data-jxc-ouv="menent"]');
        ok(await p.evaluate(() => document.querySelectorAll(".jxc-menent .jx-pod").length > 5 && !!document.querySelector(".jxc-menent [data-jx-tir]")), "6 · déplié : le podium de chaque jeu, avec essais et temps au toucher");
        ok(await p.evaluate(() => !document.querySelector('[data-jx-archv="1"]') && !!document.querySelector(".jxc-menent")), "7 · 📜 Mois passés retiré (Théo 15/12/2026), « qui mène chaque jeu » en bas");
        await clic(p, '[data-jxc-ouv="menent"]'); await clic(p, '[data-jxc-ouv="forme"]'); await clic(p, '[data-jxc-ouv="rec"]');
        // 0 montant, rien ne déborde
        ok(await p.evaluate(() => !/€|\d\s?k€|euros?/i.test(document.querySelector("#v-trophees").textContent)), "6 · aucun montant (ni €) dans 🎮 Jeux");
        // jxAllerCourbeRoi (le lien du calendrier) mène à la course
        ok(await p.evaluate(() => { jxAllerCourbeRoi(); return jxOnglet() === "classement" && !!document.querySelector('[data-jxb="g-roi"]'); }), "2 · le lien « course au roi » mène au Classement, sur la course");
      } else {
        await photo(p, "noel-haut-sombre"); await photo(p, "noel-pleine-page-sombre", true);
        await clic(p, '[data-jxc-cel="Théo|Kévin"]'); await haut(p, ".jxc-qbq"); await photo(p, "noel-duel-theo-kevin-sombre");
        await clic(p, '[data-jxc-p="tout"]'); await haut(p, ".jxc-ach"); await photo(p, "noel-acharnement-sombre");
        await clic(p, '[data-jxc-p="s15"]'); await haut(p, ".jxc-per"); await photo(p, "noel-semaine-sombre");
      }
      await p.evaluate(() => scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(400); await photo(p, "noel-bas-" + (sombre ? "sombre" : "clair"));
      const db = await debord(p); ok(!db.length, "6 · 390 px " + (sombre ? "sombre" : "clair") + " : rien ne déborde", db);
      ok(!err.length, "6 · 0 erreur JS (" + (sombre ? "sombre" : "clair") + ")", err);
      await ctx.close();
    }

    /* ===== 3 · les votes en haut pendant leurs dates, en bas ensuite (mêmes blocs que dans les anciennes Stats) ===== */
    { const { ctx, p, err } = await page(b, { session: THEO, quand: "2026-12-15T10:00:00+01:00", noel: NOEL, ouvertes });
      const ordre = await p.evaluate(() => { window.htmlVoteNoelStats = bas => bas ? '<section class="jx-bloc" id="t-vn-bas">bas</section>' : '<section class="jx-bloc" id="t-vn-haut">haut</section>'; window.htmlAwardsStats = () => '<section class="jx-bloc" id="t-aw">aw</section>';
        const z = document.querySelector("#v-trophees .jx-stats"); jxPatch(z, htmlJeuxOnglet()); return [...z.children].map(x => x.id || x.dataset.jxb || x.className).slice(0, 4).concat(["…", [...z.children].findIndex(x => x.id === "t-vn-bas") > [...z.children].findIndex(x => x.dataset.jxb === "jxc-noel")]); });
      ok(ordre[0] === "t-vn-haut" && ordre[1] === "t-aw" && ordre[ordre.length - 1] === true, "3 · votes en haut pendant leurs dates (avant le classement), en bas ensuite", ordre);
      ok(!err.length, "3 · 0 erreur JS", err); await ctx.close(); }

    /* ===== 4 · décembre : joueur = jamais 2027 ; admin = l'aperçu 2027 (exemple inventé) ===== */
    { const { ctx, p, err } = await page(b, { session: THEO, quand: "2026-12-15T10:00:00+01:00", noel: NOEL, ouvertes });
      ok(await p.evaluate(() => { JX27.vue = "2027"; const h = htmlJeuxOnglet(); JX27.vue = "noel"; return !/2027/.test(h.replace(/20261\d{3}/g, "")) && !document.querySelector("[data-jx27-vue]"); }), "4 · décembre, joueur : jamais 2027 (même en forçant « 2027 »)");
      await ctx.close(); }
    for (const sombre of [false, true]) {
      const { ctx, p, err } = await page(b, { session: ADMIN, quand: "2026-12-15T10:00:00+01:00", noel: NOEL, ouvertes, adminOn: true, sombre, dsf: 2 });
      const v = await p.evaluate(() => [...document.querySelectorAll("[data-jx27-vue]")].map(x => x.textContent + (x.getAttribute("aria-pressed") === "true" ? "*" : "")));
      ok(v.length === 2 && /Noël.*\*/.test(v[0]), "4 · admin en décembre : Noël d'abord, « 🎮 2027 · aperçu » à côté", v);
      await clic(p, '[data-jx27-vue="2027"]');
      const t = await p.evaluate(() => document.querySelector(".jxc-tete").textContent), L = await lireCl(p), R = await p.evaluate(() => jxsExemple(JXS_EX_FIN).classement.map(x => ({ nom: x.nom, pts: x.pts })));
      ok(/Saison 2027/.test(t) && /EXEMPLE INVENTÉ/.test(t), "4 · aperçu 2027 marqué « EXEMPLE INVENTÉ »", t);
      ok(JSON.stringify(L) === JSON.stringify(R), "4 · aperçu 2027 : classement Saison = celui de htmlSaisonJeux (jxsExemple)", { L, R });
      const per = await p.evaluate(() => [...document.querySelectorAll(".jxc-per [data-jxc-p]")].map(x => x.textContent + (x.getAttribute("aria-pressed") === "true" ? "*" : "")));
      ok(per[0] === "🗓️ Saison*" && per[1] === "juin" && per[per.length - 1] === "janv.", "4 · sélecteur « 🗓️ Saison · mois en cours · mois d’avant » (Saison par défaut, en premier)", per);
      await clic(p, '[data-jxc-p="202703"]');
      const L3 = await lireCl(p), R3 = await p.evaluate(() => { const R = jxsExemple(JXS_EX_FIN); return jxsClasser(R.mois.filter(m => m.mois === 202703), R.classement.map(x => x.nom)).map(x => ({ nom: x.nom, pts: x.pts })); });
      ok(JSON.stringify(L3) === JSON.stringify(R3), "4 · aperçu 2027, mars : jxsClasser([mars])", { L3, R3 });
      ok(await p.evaluate(() => document.querySelectorAll(".jxc-g svg .jx-gs").length >= 4 && document.querySelectorAll(".jxc-grille [data-jxc-cel]").length === 20), "4 · aperçu 2027 : course et qui bat qui");
      await clic(p, '[data-jxc-p="saison"]'); await haut(p, ".jx27-vues"); await photo(p, "apercu-2027-haut-" + (sombre ? "sombre" : "clair")); await haut(p, ".jxc-ach"); await photo(p, "apercu-2027-acharnement-" + (sombre ? "sombre" : "clair")); if (!sombre) await photo(p, "apercu-2027-pleine-page-clair", true);
      const db = await debord(p); ok(!db.length, "4 · aperçu 2027, 390 px " + (sombre ? "sombre" : "clair") + " : rien ne déborde", db);
      await clic(p, '[data-jx27-vue="noel"]'); ok(/Noël 2026/.test(await p.evaluate(() => document.querySelector(".jxc-tete").textContent)), "4 · « 🎄 Noël 2026 » ramène Noël");
      ok(!err.length, "4 · 0 erreur JS (admin " + (sombre ? "sombre" : "clair") + ")", err); await ctx.close();
    }

    /* ===== 5 · 2027 réel, 15 mars 2027 ===== */
    { const { ctx, p, err } = await page(b, { session: THEO, quand: "2027-03-15T10:00:00+01:00", jeux: JEUX });
      await p.waitForTimeout(800); await redessiner(p);
      const L = await lireCl(p);
      ok(JSON.stringify(L) === JSON.stringify(JEUX.classement.map(x => ({ nom: x.nom, pts: x.pts }))), "5 · 2027, Saison = le classement du serveur (R.classement)", L);
      await clic(p, '[data-jxc-p="202703"]');
      const L3 = await lireCl(p), R3 = classer([MOIS[2]]).map(x => ({ nom: x.nom, pts: x.pts }));
      ok(JSON.stringify(L3) === JSON.stringify(R3), "5 · 2027, mars = les points de mars", { L3, R3 });
      ok(await p.evaluate(() => !!document.querySelector(".jxc-g") && !document.querySelector(".jxc-g svg") === (jxsJoursParties(JXS.r, false) < 3)), "5 · la course cachée seulement sous 3 jours de parties");
      const ab = await p.evaluate(() => document.querySelectorAll(".jxc-carte .jxc-gros")[1].textContent);
      ok(/71 %/.test(ab), "5 · 🎯 à battre en 2027 : le record du petit jeu (30 / 42 = 71 %)", ab);
      ok(await p.evaluate(() => !/€/.test(document.querySelector("#v-trophees").textContent)), "5 · aucun €");
      { const n0 = await p.evaluate(() => [...document.querySelectorAll("[data-jx27-n26]")].map(x => x.textContent + ":" + x.getAttribute("aria-pressed")));
        await clic(p, '[data-jx27-n26="1"]'); const t1 = await p.evaluate(() => (document.querySelector("#v-trophees .jx-stats") || {}).innerText || "");
        await clic(p, '[data-jx27-n26="0"]'); const t0 = await p.evaluate(() => (document.querySelector("#v-trophees .jx-stats") || {}).innerText || "");
        ok(n0.join() === "🎮 Saison 2027:true,🎄 Noël 2026:false" && /Noël 2026/.test(t1) && !/Saison 2027 des jeux/.test(t1) && /Saison 2027/.test(t0), "5 · 2027 : « 🎮 Saison 2027 » par défaut, « 🎄 Noël 2026 » reste à portée d'un toucher (Théo 15/12)", { n0, t1: t1.slice(0, 160) }); }
      ok(!err.length, "5 · 0 erreur JS", err); await ctx.close(); }

    /* ===== 6 · ordinateur 1366 px ===== */
    { const { ctx, p, err } = await page(b, { session: THEO, quand: "2026-12-15T10:00:00+01:00", noel: NOEL, ouvertes, vp: { width: 1366, height: 900 } });
      const db = await p.evaluate(() => [...document.querySelectorAll("#v-trophees .jx-stats *")].filter(e => { const r = e.getBoundingClientRect(), z = document.querySelector("#v-trophees .jx-stats").getBoundingClientRect(); return r.width && (r.right > z.right + 1 || r.left < z.left - 1) && !e.closest(".jxc-per"); }).map(e => e.className).slice(0, 5));
      ok(!db.length && await p.evaluate(() => document.documentElement.classList.contains("ordi")), "6 · ordinateur 1366 px : rien ne déborde", db);
      await photo(p, "ordinateur-1366");
      ok(!err.length, "6 · 0 erreur JS (ordinateur)", err); await ctx.close(); }
  } catch (e) { ok(false, "le test lui-même : " + e.message); }
  await b.close();
  console.log(ko.length ? "\n❌ " + ko.length + " NON" : "\n✅ tout est OUI"); process.exit(ko.length ? 1 : 0);
})();
