/* Test (Théo, 06/12/2026) · 🔁⏱️ ESSAIS ET TEMPS DE JEU dans les classements des jeux (js/18-jeux.js, js/20-saison-jeux.js) et 🔥 les TITRES DE L'ANNÉE des Awards (js/22-awards.js).
   Fausses données uniquement (serveur Google intercepté). Vérifie, à 390 px, en clair et en sombre :
   A. Noël (admin, 🎮 Jeux › 🏆 Classement ; depuis le 15/12/2026 : dans le duel ⚔️ et « Qui mène chaque jeu » replié, plus sous chaque nom) : sous chaque nom du roi, une petite ligne grise « 🔁 31 · ⏱️ 1 h 10 » (essais de tous les jeux, temps mesuré + estimé),
      une seule ligne, ≤ 12 px, couleur atténuée ; 🔥 au plus d'essais (ex aequo : tous ; aucune à 0) ; « Qui mène chaque jeu » fermé IDENTIQUE à avant
      (même texte, même hauteur : AVANT=dossier avec les anciens 18-jeux.js, 10-avent.js, 20-saison-jeux.js, versus.css) ; toucher un jeu ouvre le tiroir
      (essais et temps de chacun sur CE jeu), retoucher le ferme ; animation douce, aucune avec « réduire les animations » ; aucun débordement ; 0 erreur JS.
   B. Saison 2027 (janvier, faux serveur « jeux » avec stats) : ligne grise + 🔥 dans le classement de la saison ; tiroir du grand jeu et du petit jeu du mois
      (pas de tiroir pour la fouille : pas d'essais) ; aucun montant.
   C. Awards (2/1/2028, admin) : « 🏅 Les titres de l'année » (🔥 L'acharné de l'année, 🎯 Le sniper, 🦉 Le noctambule) sous les résultats.
   Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/tessais-temps.js   (PORT=…, CAPTURES=dossier, AVANT=dossier) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
/* (relecture 16/12/2026) « (toi) » n'est plus lu que par les lecteurs d'écran (<span class="sr">) : ce test lit le texte qu'on VOIT (les .sr masqués) */
{ const pw = require("playwright").chromium, l0 = pw.launch.bind(pw); pw.launch = async (...a) => { const b = await l0(...a), nc = b.newContext.bind(b); b.newContext = async (...o) => { const x = await nc(...o); await x.addInitScript(() => document.addEventListener("DOMContentLoaded", () => { const s = document.createElement("style"); s.textContent = ".sr{display:none!important}"; document.head.appendChild(s); })); return x; }; return b; }; }
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSS = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "essais-temps"), AVANT = process.env.AVANT || "";
fs.mkdirSync(DOSS, { recursive: true });
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 87, genere: "2026-12-03T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
/** l'état de l'Avent au 4/12 (op « etat ») : essais par joueur dans chaque classement ; temps (mesuré) et tempsEstime (parties sans durée), en secondes */
const avent = o => ({ ok: true, ouvert: true, repart: 1, aujourdhui: 20261204, maintenant: Date.parse("2026-12-04T09:00:00Z"), fige: false, cases: [1, 2, 3, 4], mes: {},
  classements: {
    cadeaux: [{ nom: "Kévin", score: 212, essais: o.egal ? 26 : 23 }, { nom: "Théo", score: 175, essais: 14 }, { nom: "Clément", score: 160, essais: 9 }, { nom: "Devlin", score: 88, essais: 6 }, { nom: "Nicolas", score: 41, essais: 2 }],
    renne: [{ nom: "Clément", score: 34, essais: 11 }, { nom: "Théo", score: 31, essais: 17 }, { nom: "Kévin", score: 27, essais: 5 }, { nom: "Devlin", score: 16, essais: 3 }] },
  roi: [], mesEssais: { cadeaux: 14, renne: 17 },
  temps: { cadeaux: { Théo: 1500, Kévin: 2700, Clément: 400, Devlin: 200, Nicolas: 50 }, renne: { Théo: 2400, Clément: 900, Kévin: 120, Devlin: 70 } },
  tempsEstime: { cadeaux: { Théo: 300 } }, tempsMoyen: { cadeaux: 60, renne: 60 } });
/** la réponse « jeux » (JeuxSaison.js + JeuxStats.js), inventée : janvier 2027 en cours */
const JEUX = { ok: true, ouvert: true, saison: 2027, aujourdhui: 20270118, fini: false, champions: [],
  classement: [{ nom: "Théo", pts: 15, victoires: 3, grand: 5, rang: 1, exaequo: false }, { nom: "Kévin", pts: 9, victoires: 0, grand: 3, rang: 2, exaequo: false },
    { nom: "Clément", pts: 4, victoires: 0, grand: 2, rang: 3, exaequo: true }, { nom: "Devlin", pts: 4, victoires: 0, grand: 2, rang: 3, exaequo: true }, { nom: "Nicolas", pts: 0, victoires: 0, grand: 0, rang: 5, exaequo: false }],
  mois: [{ mois: 202701, fige: false, grand: { id: "ver", pts: { Théo: 5, Kévin: 3, Clément: 2, Devlin: 2 }, prov: true },
    petits: [{ cle: "202701-1", jeu: "marteleurs", pts: { Théo: 5, Kévin: 3, Clément: 2, Devlin: 1 }, prov: true }],
    chasse: { circuit: "silverstone", pts: { Théo: 5, Kévin: 3, Devlin: 1 }, prov: true }, total: { Théo: 15, Kévin: 9, Clément: 4, Devlin: 4 }, victoires: { Théo: 3 } }],
  jours: {},
  stats: { 202701: { mois: 202701, jeux: [{ t: "grand", jeu: "ver", ess: { Théo: 40, Kévin: 52, Clément: 12, Devlin: 7 }, tps: { Théo: 3000, Kévin: 4100, Clément: 700, Devlin: 380 } },
    { t: "petit", jeu: "marteleurs", ess: { Théo: 22, Kévin: 3, Clément: 9, Devlin: 4 }, tps: { Théo: 1300, Kévin: 150, Clément: 520, Devlin: 200 } }], act: {}, rec: [], fo: 3, enq: null } } };
const TITRES = [{ k: "acharne", ico: "🔥", titre: "L'acharné de l'année", quoi: "le plus de temps de jeu en 2027", noms: ["Kévin"], s: 151380 },
  { k: "sniper", ico: "🎯", titre: "Le sniper", quoi: "le plus de points au classement des jeux par partie jouée (au moins 20 parties)", noms: ["Clément", "Théo"], pts: 64, essais: 212, par: 0.3 },
  { k: "nuit", ico: "🦉", titre: "Le noctambule", quoi: "la partie la plus tardive de l'année (heure de Paris)", noms: ["Devlin"], h: "03:12" }];
const RES = { participants: 4, a: { n: 5, l: [{ c: "monza", pts: 37, champ: 3 }, { c: "spa", pts: 31, champ: 1 }, { c: "miami", pts: 25, champ: 0 }], k: {} }, b: { n: 5, l: [{ c: "suzuka", pts: 37, champ: 2 }, { c: "abudhabi", pts: 31, champ: 2 }, { c: "spa", pts: 25, champ: 0 }], k: {} }, jeux: [{ j: "202703", pts: 11, or: 3, pct: 46 }], titres: TITRES };
const ADMIN = { role: "admin" };
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light", reducedMotion: o.reduit ? "reduce" : "no-preference" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand || "2026-12-04T10:00:00"));
  if (o.avant) for (const [f, d] of [["18-jeux.js", "js"], ["10-avent.js", "js"], ["20-saison-jeux.js", "js"], ["versus.css", "css"]])
    await p.route("**/" + d + "/" + f + "*", r => r.fulfill({ contentType: d === "js" ? "text/javascript" : "text/css", body: fs.readFileSync(path.join(AVANT, f), "utf8") }));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    if (c.action === "jeux") return r.fulfill({ contentType: "application/json", body: JSON.stringify(o.jeux || { ok: true, ouvert: false }) });
    if (c.action === "awards") return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, visible: true, ouvert: false, participants: 4, monVote: null, res: RES, mots: [] }) });
    if (c.action === "avent" && c.op === "historique") return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, historique: { courant: null, archives: [] } }) });
    if (c.action === "avent" || c.action === "aventCase") return r.fulfill({ contentType: "application/json", body: JSON.stringify(avent(o)) });
    r.fulfill({ contentType: "application/json", body: JSON.stringify(/^(tickets|mj|semaine)$/.test(c.action) ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : donnees(ADMIN)) }); });
  await p.addInitScript(f => { if (sessionStorage.getItem("init")) return; sessionStorage.setItem("init", "1");
    for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]", "podMode:jeux", "jxOnglet:" + f.onglet,
      "baVu.2026:1", "baVu.2027:1", "chauffeFete:1", "chauffeFete2026:1", "portraitOu:1"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    localStorage.setItem("versus.avent", JSON.stringify([1, 2, 3, 4])); localStorage.setItem("versus.aventAuto", "20261204"); sessionStorage.setItem("versus.adminOn", "1"); window.VER_SON_OFF = true; }, { onglet: o.onglet || "classement" });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1200);
  await p.evaluate(() => document.querySelectorAll(".tuto, .revel, .regles, .bulle-portrait, .ba, .nvs, .av-ov, .nv-bulle, .mj-rev, .ere-voile, .fc-voile").forEach(x => x.remove()));
  await p.evaluate(() => { try { allerA("trophees"); } catch (e) { } }); await p.waitForTimeout(2900);
  await p.evaluate(() => { try { document.querySelectorAll(".nv-bulle, .av-ov").forEach(x => x.remove()); jxChoisir("jeux"); rendreTrophees(); } catch (e) { } }); await p.waitForTimeout(600);
  await p.evaluate(() => { const z = document.querySelector("#v-trophees .jx-stats"); if (z) jxPatch(z, htmlJeuxOnglet()); }); await p.waitForTimeout(300);
  return { ctx, p, err };
}
const debord = p => p.evaluate(() => [...document.querySelectorAll("#v-trophees *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1) && !e.closest(".scroll-x, .jx-car, .pod-tabs, .chips"); }).map(e => e.className).slice(0, 5));
const ko = [], ok = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c ? "" : "  →  " + JSON.stringify(d))); if (!c) ko.push(m); };
/** la ligne grise de chaque nom d'une liste : { nom, et, feu, h, fs, c, cn } */
const lignes = (p, sel) => p.evaluate(s => [...document.querySelectorAll(s + " .jx-n")].map(n => { const e = n.querySelector(".jx-et"), cs = e ? getComputedStyle(e) : null;
  return { nom: n.firstChild.textContent.trim(), et: e ? e.textContent.replace(/[\s\u00a0]+/g, " ") : "", feu: !!n.querySelector(".jx-feu"), h: e ? e.getBoundingClientRect().height : 0, fs: cs ? parseFloat(cs.fontSize) : 0, c: cs ? cs.color : "", cn: getComputedStyle(n).color }; }), sel);
const menent = p => p.evaluate(() => { const m = document.querySelector(".jx-menent"); return m ? { t: m.innerText, h: Math.round(m.getBoundingClientRect().height), tir: m.querySelectorAll(".jx-tir").length, ouvert: !!m.querySelector(".jx-adet") } : null; });
/** 🔁⏱️ L'acharnement : { p: phrase, l: [{ nom, v, feu }] } */
const ach = p => p.evaluate(() => { const b = document.querySelector(".jxc-ach"); return b ? { p: b.querySelector(".jxc-achp").innerText.replace(/[\s\u00a0]+/g, " ").trim(), l: [...b.querySelectorAll(".jxc-achl li")].map(li => ({ nom: li.querySelector(".jxc-nj").firstChild.textContent.trim(), v: li.querySelector(".jxc-achv").innerText.replace(/[\s\u00a0]+/g, " ").trim(), feu: !!li.querySelector(".jx-feu") })) } : null; });
/** un clic par le DOM (une fenêtre « nouvelles règles » peut recouvrir la page en 2027) */
const clic = async (p, s) => { await p.evaluate(s => { const e = document.querySelector(s); if (!e) throw new Error("absent : " + s); e.click(); }, s); await p.waitForTimeout(350); };
/** le duel ouvert : { "🔁 Essais": "31|28", … } */
const duel = p => p.evaluate(() => Object.fromEntries([...document.querySelectorAll("#jxc-duel .jxc-lg")].map(l => [l.querySelector(".jxc-lab").innerText.trim(), [...l.querySelectorAll(".jxc-vv")].map(v => v.innerText.replace(/[\s\u00a0]+/g, " ").trim()).join("|")])));

(async () => { const b = await chromium.launch();
  for (const sombre of [false, true]) { const tag = sombre ? " (sombre)" : " (clair)", suf = sombre ? "-sombre" : "-clair";
    /* A · Noël : depuis l'onglet 🏆 Classement fusionné (15/12/2026), les essais et le temps de chacun sont dans le duel (⚔️ Qui bat qui) et dans « Qui mène chaque jeu » (replié) */
    { const { ctx, p, err } = await page(b, { sombre });
      const m0 = await menent(p);
      ok(m0 && m0.tir === 0 && !m0.ouvert, "🔁⏱️ L'acharnement : le détail par jeu replié au départ, aucun tiroir" + tag, m0);
      const A = await ach(p), aT = A && A.l.find(x => x.nom === "Théo"), aK = A && A.l.find(x => x.nom === "Kévin");
      ok(A && A.l.length === 5 && A.l[0].nom === "Théo" && aT.v === "🔁 31 ⏱️ 1 h 10" && aK.v === "🔁 28 ⏱️ 47 min" && A.l.filter(x => x.feu).map(x => x.nom).join() === "Théo", "🔁⏱️ L'acharnement : 5 lignes, le plus de temps d'abord ; Théo 🔁 31 · ⏱️ 1 h 10 ; Kévin 🔁 28 · ⏱️ 47 min ; 🔥 à Théo seul" + tag, A);
      ok(A && A.p === "Théo a joué 1 h 10, deux fois plus que la moyenne.", "🔁⏱️ la phrase : « Théo a joué 1 h 10, deux fois plus que la moyenne. »" + tag, A && A.p);
      await p.evaluate(() => document.querySelector(".jxc-ach").scrollIntoView({ block: "start" })); await p.evaluate(() => scrollBy(0, -70)); await p.waitForTimeout(900);
      await p.screenshot({ path: DOSS + "/0-acharnement-noel" + suf + ".png" });
      await clic(p, '[data-jxc-cel="Théo|Kévin"]');
      const D1 = await duel(p);
      ok(D1["🔁 Essais"] === "31|28" && D1["⏱️ Temps de jeu"] === "1 h 10|47 min", "duel Théo – Kévin : 🔁 31 contre 28 (14 + 17 ; 23 + 5) · ⏱️ 1 h 10 contre 47 min (1 500 + 2 400 + 300 estimées = 4 200 s)" + tag, D1);
      await p.evaluate(() => document.querySelector("#jxc-duel").scrollIntoView({ block: "center" })); await p.waitForTimeout(150);
      await p.screenshot({ path: DOSS + "/1-duel-noel" + suf + ".png" });
      await clic(p, '[data-jxc-ouv="menent"]');
      await p.click('[data-jx-tir="n-cadeaux"]'); await p.waitForTimeout(60);
      const anim = await p.evaluate(() => { const t = document.querySelector(".jx-tir"); return t ? getComputedStyle(t).animationName : null; });
      await p.waitForTimeout(400);
      const T = await p.evaluate(() => { const t = document.querySelector("#jx-tir-n-cadeaux"), b = document.querySelector('[data-jx-tir="n-cadeaux"]'); return t ? { l: [...t.querySelectorAll("li")].map(x => x.innerText.replace(/[\s ]+/g, " ")), exp: b.getAttribute("aria-expanded"), n: document.querySelectorAll(".jx-tir").length, foc: document.activeElement === b } : null; });
      ok(T && T.exp === "true" && T.n === 1 && T.l.length === 5 && /^Kévin 🔁 23 · ⏱️ 45 min$/.test(T.l[0]) && T.l.some(x => /^Théo 🔁 14 · ⏱️ 30 min$/.test(x)), "déplier « Jeu par jeu » puis toucher « Les cadeaux » : le tiroir (5 joueurs, le plus d'essais d'abord : Kévin 23 · 45 min ; Théo 14 · 30 min, sans « (toi) »)" + tag, T);
      ok(T && T.foc, "le doigt (le focus) reste sur le jeu touché" + tag, T);
      ok(anim === "jxTirOuvre", "le tiroir s'ouvre en douceur (animation jxTirOuvre)" + tag, anim);
      ok(!(await debord(p)).length, "tiroir ouvert : rien ne déborde à 390 px" + tag, await debord(p));
      await p.evaluate(() => document.querySelector('[data-jx-tir="n-cadeaux"]').closest("li").scrollIntoView({ block: "center" })); await p.waitForTimeout(150);
      await p.mouse.move(2, 2); await p.screenshot({ path: DOSS + "/2-tiroir-noel" + suf + ".png" });
      const m1 = await menent(p);
      await p.click('[data-jx-tir="n-cadeaux"]'); await p.waitForTimeout(450);
      const m2 = await menent(p);
      ok(m2 && m2.tir === 0 && m2.ouvert && m1.t.length > m2.t.length, "retoucher le jeu ferme son tiroir (la liste reste dépliée)" + tag, { m1, m2 });
      ok(!err.length, "Noël : 0 erreur JS" + tag, err); await ctx.close(); }
    /* A bis · égalité, réduire les animations */
    if (!sombre) { const { ctx, p, err } = await page(b, { egal: true, reduit: true });
      await clic(p, '[data-jxc-cel="Kévin|Théo"]');
      const D1 = await duel(p);
      ok(D1["🔁 Essais"] === "31|31", "égalité (31 essais chacun) : le duel Kévin – Théo l'affiche", D1);
      const A = await ach(p);
      ok(A && A.l.filter(x => x.feu).map(x => x.nom).sort().join() === "Kévin,Théo", "égalité (31 essais chacun) : 🔥 aux deux ex aequo dans l'acharnement", A && A.l);
      await clic(p, '[data-jxc-ouv="menent"]');
      await p.click('[data-jx-tir="n-renne"]'); await p.waitForTimeout(60);
      const a = await p.evaluate(() => { const t = document.querySelector(".jx-tir"); return t ? getComputedStyle(t).animationName : null; });
      ok(a === "none", "« réduire les animations » : le tiroir s'ouvre sans animation", a);
      await p.click('[data-jx-tir="n-renne"]'); await p.waitForTimeout(30);
      ok(await p.evaluate(() => document.querySelectorAll(".jx-tir").length === 0), "« réduire les animations » : il se ferme tout de suite");
      ok(!err.length, "0 erreur JS (égalité, réduit)", err); await ctx.close(); }
    /* B · saison 2027 */
    { const { ctx, p, err } = await page(b, { sombre, quand: "2027-01-18T10:00:00", jeux: JEUX });
      await p.waitForTimeout(500); await p.evaluate(() => { document.querySelectorAll(".regles, .nvs, .nv-bulle").forEach(x => x.remove()); const z = document.querySelector("#v-trophees .jx-stats"); if (z) jxPatch(z, htmlJeuxOnglet()); }); await p.waitForTimeout(300);
      await clic(p, '[data-jxc-cel="Théo|Kévin"]');
      const D1 = await duel(p);
      ok(D1["🔁 Essais"] === "62|55" && D1["⏱️ Temps de jeu"] === "1 h 12|1 h 11", "saison 2027 : duel Théo – Kévin 🔁 62 contre 55 · ⏱️ 1 h 12 contre 1 h 11" + tag, D1);
      const A = await ach(p), aN = A && A.l.find(x => x.nom === "Nicolas");
      ok(A && A.l[0].nom === "Théo" && A.l[0].v === "🔁 62 ⏱️ 1 h 12" && A.l[0].feu && aN && aN.v === "🔁 0 ⏱️ –" && A.p === "Théo a joué 1 h 12, bien plus que la moyenne (43 min).", "saison 2027 : l'acharnement (Théo 🔁 62 · ⏱️ 1 h 12 🔥, Nicolas rien) et sa phrase" + tag, A);
      await clic(p, '[data-jxc-p="202701"]');
      const A1 = await ach(p);
      ok(A1 && A1.l[0].v === "🔁 62 ⏱️ 1 h 12" && /janv/.test(await p.evaluate(() => document.querySelector(".jxc-ach h4").innerText)), "l'acharnement suit le sélecteur (janv.)" + tag, A1);
      /* v25.02 (Théo, 02/01/2027) : temps approché « ≈ » (parties d'avant le serveur V224), et les barres ne touchent plus les portraits */
      const X = await p.evaluate(() => { const O = jxsEssTps; window.jxsEssTps = s => Object.assign(O(s), { est: { "Kévin": 1 } }); const z = document.querySelector("#v-trophees .jx-stats"); jxPatch(z, htmlJeuxOnglet()); window.jxsEssTps = O;
        return [...document.querySelectorAll(".jxc-achl li")].map(l => { const a = l.querySelector(".jxc-av").getBoundingClientRect(), b = l.querySelector(".jxc-achb").getBoundingClientRect(), v = l.querySelector(".jxc-achv"); return { n: l.querySelector(".jxc-nj").firstChild.textContent.trim(), trou: Math.round(b.left - a.right), t: v.textContent, d: v.scrollWidth - v.clientWidth }; }); });
      ok(X.every(x => x.trou >= 9 && x.d <= 0) && /≈\s1\sh\s11/.test(X.find(x => x.n === "Kévin").t) && !/≈/.test(X.find(x => x.n === "Théo").t), "portraits et barres écartés (au moins 9 px), « ≈ » seulement si le temps est approché" + tag, X);
      await p.evaluate(() => { document.querySelectorAll(".revel, .regles, .nvs, .tuto, .nv-bulle").forEach(x => x.remove()); const b = [...document.querySelectorAll("button")].find(x => /^Compris/.test(x.textContent.trim())); if (b) b.click(); document.querySelector(".jxc-ach").scrollIntoView({ block: "center" }); }); await p.waitForTimeout(1900); await p.locator(".jxc-ach").screenshot({ path: path.join(DOSS, "acharnement-2027" + (sombre ? "-sombre" : "-clair") + ".png") });
      await clic(p, '[data-jxc-p="saison"]');
      await clic(p, '[data-jxc-cel="Théo|Nicolas"]');
      const D2 = await duel(p);
      ok(D2["🔁 Essais"] === "62|0", "saison 2027 : Nicolas (rien joué) 0 essai" + tag, D2);
      await clic(p, '[data-jxc-ouv="menent"]');
      const btn = await p.evaluate(() => [...document.querySelectorAll('[data-jxb="jxsm-202701"] [data-jx-tir]')].map(x => x.dataset.jxTir));
      ok(btn.join() === "g-202701,p-202701", "janvier : un tiroir au grand jeu et au petit jeu, pas à la fouille (pas d'essais)" + tag, btn);
      await clic(p, '[data-jx-tir="g-202701"]'); await p.waitForTimeout(250);
      const T = await p.evaluate(() => [...document.querySelectorAll("#jx-tir-g-202701 li")].map(x => x.innerText.replace(/[\s ]+/g, " ")));
      ok(T.length === 4 && /^Kévin 🔁 52 · ⏱️ 1 h 08$/.test(T[0]) && /^Théo 🔁 40 · ⏱️ 50 min$/.test(T[1]), "toucher le grand jeu de janvier : essais et temps de chacun sur ce jeu" + tag, T);
      ok(!(await debord(p)).length, "2027 : rien ne déborde à 390 px" + tag, await debord(p));
      ok(!/€|euros?\b/i.test(await p.evaluate(() => document.querySelector(".jx-stats").innerText)), "2027 : aucun montant" + tag);
      await p.evaluate(() => document.querySelector('[data-jx-tir="g-202701"]').closest("li").scrollIntoView({ block: "center" })); await p.waitForTimeout(150);
      await p.mouse.move(2, 2); await p.screenshot({ path: DOSS + "/4-mois-2027-tiroir" + suf + ".png" });
      ok(!err.length, "2027 : 0 erreur JS" + tag, err); await ctx.close(); }
    /* C · Awards : les titres de l'année */
    { const { ctx, p, err } = await page(b, { sombre, quand: "2028-01-02T10:00:00", jeux: Object.assign({}, JEUX, { aujourdhui: 20280102 }), onglet: "stats" });
      const h = await p.evaluate(async () => { AVENT_DECAL = 0; htmlAwardsStats();   /* le faux serveur de l Avent dit 4/12/2026 : les Awards suivent l heure du serveur (aventNum), on la remet à celle du test */ await new Promise(r => setTimeout(r, 900)); let el = document.getElementById("aw-stats");
        if (!el) { el = document.createElement("section"); el.className = "jx-bloc aw-stats"; el.id = "aw-stats"; el.style.cssText = "position:fixed;inset:0;overflow:auto;z-index:99;background:var(--bg);padding:12px"; document.body.appendChild(el); }
        el.innerHTML = awStatsCorps(AWS.srv); return el.innerText.replace(/\u00a0/g, " "); });
      ok(/Les titres de l.année/.test(h) && /L'acharné de l'année : Kévin/.test(h) && /42 h 03 de jeu/.test(h) && /Le sniper : Clément & Théo/.test(h) && /64 pts en 212 parties/.test(h) && /Le noctambule : Devlin/.test(h) && /une partie à 3 h 12/.test(h), "Awards : 🔥 L'acharné de l'année (Kévin, 42 h 03 de jeu), 🎯 Le sniper (ex aequo), 🦉 Le noctambule (3 h 12)" + tag, h.slice(-500));
      await p.evaluate(() => { const t = document.querySelector("#aw-stats .aw-tit"); const s = document.getElementById("aw-stats"); if (s.style.position === "fixed") s.scrollTop = t.offsetTop - 12; else t.scrollIntoView({ block: "start" }); }); await p.waitForTimeout(200);
      const d = await p.evaluate(() => [...document.querySelectorAll("#aw-stats .aw-tit *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > innerWidth + 1; }).length);
      ok(d === 0, "Awards : les titres ne débordent pas à 390 px" + tag, d);
      await p.screenshot({ path: DOSS + "/5-awards-titres" + suf + ".png" });
      ok(!err.length, "Awards : 0 erreur JS" + tag, err); await ctx.close(); }
  }
  await b.close(); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
