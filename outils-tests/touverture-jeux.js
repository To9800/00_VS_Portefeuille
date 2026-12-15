/* Test (04/12/2026, Théo : « on va l'ouvrir à tous dès ce week-end ; les mini-jeux 2027 attendront le 1er janvier ») · 🎮 Jeux et 🗄️ Vitrine pour TOUS dès le 4/12/2026 au soir (Théo : « dès ce soir ») :
   avant le 4, un joueur ne voit rien ; dès le 4 : 🏁 Bourse · 🎮 Jeux · 🗄️ Vitrine, sous-onglets Jouer · Classement · Butin (📊 Stats : l'admin seul) ;
   le classement 🎮 de la saison 2027 n'apparaît que le 1er janvier, tout seul. Fausses données (serveurs Google interceptés).
   Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/touverture-jeux.js  (PORT=…, CAPTURES=…) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "ouverture-jeux");
try { fs.mkdirSync(DOSSIER, { recursive: true }); } catch (e) { /* déjà là */ }
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 87, genere: "2026-12-03T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202610, 990, 0.01), ligne(202611, 1000, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202610, 0.01], [202611, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
/** l'état de l'Avent au 3/12 (format de l'op « etat », + les champs proposés au serveur) */
const avent = (nom, cases) => ({ ok: true, ouvert: true, repart: 1, aujourdhui: 20261203, maintenant: Date.parse("2026-12-03T09:00:00Z"), fige: false, cases, mes: {},
  classements: {
    cadeaux: [{ nom: "Kévin", score: 212, essais: 23, depuis: "2026-12-02 22:47:10", premier: 120 }, { nom: "Théo", score: 175, essais: 14, premier: 96 }, { nom: "Clément", score: 160, essais: 9, premier: 150 }, { nom: "Devlin", score: 88, essais: 6 }, { nom: "Nicolas", score: 41, essais: 2 }],
    renne: [{ nom: "Clément", score: 34, essais: 11, depuis: "2026-12-03 07:58:00", premier: 20 }, { nom: "Théo", score: 31, essais: 17, premier: 12 }, { nom: "Kévin", score: 27, essais: 5 }, { nom: "Devlin", score: 16, essais: 3 }] },
  roi: [{ nom: "Kévin", or: 1, argent: 0, bronze: 0, jeux: 2, essais: 28 }, { nom: "Clément", or: 1, argent: 0, bronze: 1, jeux: 2, essais: 20 }, { nom: "Théo", or: 0, argent: 2, bronze: 0, jeux: 2, essais: 31 }, { nom: "Devlin", or: 0, argent: 0, bronze: 0, jeux: 2, essais: 9 }, { nom: "Nicolas", or: 0, argent: 0, bronze: 0, jeux: 1, essais: 2 }],
  mesEssais: nom === "Théo" ? { cadeaux: 14, renne: 17 } : {},
  heures: { Théo: { tot: "06:42", totJeu: "cadeaux", tard: "23:51", tardJeu: "renne" }, Devlin: { tot: "07:15", totJeu: "renne", tard: "23:58", tardJeu: "cadeaux" }, Kévin: { tot: "08:03", totJeu: "cadeaux", tard: "22:47", tardJeu: "cadeaux" } },
  series: { Théo: 3, Kévin: 3, Clément: 2, Devlin: 1, Nicolas: 1 }, groupe: { attrapes: { cadeaux: 4321, renne: 612 } },
  nuit: { cadeaux: { nom: "Devlin", score: 88, h: "01:20" }, renne: { nom: "Devlin", score: 16, h: "01:05" } } });   // 🦉 V132 : le meilleur record fait entre 0 h et 4 h 59, jeu par jeu
/** 📜 le faux historique (op « historique », serveur Historique.js) : du 1er au 3/12 (cadeaux depuis le 2) ; archives = un faux Noël 2026 figé (24 jours) */
const jours = n => Array.from({ length: n }, (_, i) => 20261201 + i);
const histo = archives => ({ ok: true, historique: { courant: { cle: "noel2026", titre: "Noël 2026", fige: false, jours: jours(3),
    jeux: { cadeaux: { nom: "Les cadeaux du traîneau", ico: "🎁", bas: false, s: { Kévin: [null, 190, 212], Théo: [null, 150, 175], Clément: [null, 80, 160], Devlin: [null, 40, 88], Nicolas: [null, null, 41] } },
      renne: { nom: "Le renne pas comme les autres", ico: "🦌", bas: false, s: { Clément: [null, null, 34], Théo: [null, null, 31], Kévin: [null, null, 27], Devlin: [null, null, 16] } } },
    roi: { pts: { Kévin: [0, 5, 7], Théo: [0, 3, 6], Clément: [0, 2, 7], Devlin: [0, 1, 2], Nicolas: [0, 0, 0] }, rang: {} }, final: { roi: [], records: [] } },
  archives: archives ? [{ cle: "noel2026", titre: "Noël 2026", fige: true, figeLe: "2026-12-25 00:02", jours: jours(24),
    jeux: { cadeaux: { nom: "Les cadeaux du traîneau", ico: "🎁", bas: false, s: { Kévin: jours(24).map((_, i) => i < 1 ? null : 100 + i * 7), Clément: jours(24).map((_, i) => i < 1 ? null : 90 + i * 6), Théo: jours(24).map((_, i) => i < 3 ? null : 80 + i * 5) } },
      renne: { nom: "Le renne pas comme les autres", ico: "🦌", bas: false, s: { Clément: jours(24).map((_, i) => i < 2 ? null : 20 + i), Kévin: jours(24).map((_, i) => i < 2 ? null : 18 + i), Théo: jours(24).map((_, i) => i < 4 ? null : 15 + i) } } },
    roi: { pts: { Clément: jours(24).map((_, i) => Math.round(i * 41 / 23)), Kévin: jours(24).map((_, i) => Math.round(i * 38 / 23)), Théo: jours(24).map((_, i) => Math.round(i * 30 / 23)) }, rang: {} },
    final: { roi: [{ nom: "Clément", pts: 41, or: 6 }, { nom: "Kévin", pts: 38, or: 5 }, { nom: "Théo", pts: 30, or: 3 }], records: [{ jeu: "cadeaux", nom: "Kévin", score: 261 }, { jeu: "renne", nom: "Clément", score: 52 }] } }] : [] } });
/** 📊 (03/12, Théo) la carte « Bientôt dans l'appli » des joueurs : exactement ce texte, rien d'autre */
const TEASER = "📊 Bientôt dans l'appli : de nouvelles stats, avec la course au roi jour par jour, les courbes de vos records, votre temps de jeu… et qui est le plus acharné 🔥";
const TEASER_HTML = '<p class="jx-teaser">📊 <b>Bientôt dans l\'appli</b> : de nouvelles stats, avec la course au roi jour par jour, les courbes de vos records, votre temps de jeu… et qui est le plus acharné 🔥</p>';
const ADMIN = { role: "admin" }, CLEMENT = { role: "perso", nom: "Clément" };
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: o.dsf || 1, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light", reducedMotion: o.reduit ? "reduce" : "no-preference" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand || "2026-12-03T10:00:00"));
  if (o.sans) await p.route("**/js/18-jeux.js*", r => r.fulfill({ contentType: "text/javascript", body: "" }));   // l'appli d'avant : sans le fichier
  for (const [motif, corps] of Object.entries(o.route || {})) await p.route(motif, r => r.fulfill({ contentType: "text/javascript", body: corps }));
  const nom = o.session.nom || "Théo";
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"); if (o.extra) { const x = o.extra(c); if (x) return r.fulfill({ contentType: "application/json", body: JSON.stringify(x) }); }
    if (c.action === "ecurie") { (o.posts = o.posts || []).push(c); return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, message: "ok" }) }); }   // l'enregistrement : noté, rien renvoyé
    if (o.srv && (c.action === "avent" || c.action === "aventCase")) return r.fulfill({ contentType: "application/json", body: JSON.stringify(o.srv.appel(c)) });   // 11 · le vrai serveur
    if (c.action === "avent" && c.op === "historique" && o.histoEchec) { o.nHisto = (o.nHisto || 0) + 1; return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: false, erreur: "panne" }) }); }   // 13 · serveur en panne
    if (c.action === "avent" && c.op === "historique" && o.figeNoel) { const h = histo(true); h.historique.courant = null; return r.fulfill({ contentType: "application/json", body: JSON.stringify(h) }); }   // 13 · après le 24/12 : Noël dans les archives
    if (c.action === "avent" && c.op === "historique" && !o.vieuxServeur) return r.fulfill({ contentType: "application/json", body: JSON.stringify(histo(o.archives)) });   // un ancien serveur répond l'état de l'Avent
    if (c.action === "avent" || c.action === "aventCase") { const a = Object.assign(avent(nom, o.ouvertes), o.temps || {});   // ⏱️ 12 · temps, tempsEstime (serveur V131+)
      if (o.figeNoel) { a.aujourdhui = 20261226; a.maintenant = Date.parse("2026-12-26T09:00:00Z"); a.fige = true; }
      if (o.sansTheoCadeaux) { a.classements.cadeaux = a.classements.cadeaux.filter(x => x.nom !== "Théo"); }   // case 2 pas ouverte le jour même : le serveur n'a jamais compté son jeu
      return r.fulfill({ contentType: "application/json", body: JSON.stringify(a) }); }
    r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : c.action === "mj" ? { ok: true, ouvert: false } : c.action === "semaine" ? { ok: true, ouvert: false } : donnees(o.session)) }); });
  await p.addInitScript(f => { for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    localStorage.setItem("versus.avent", JSON.stringify(f.ouvertes)); localStorage.setItem("versus.aventAuto", "20261203");
    if (f.adminOn) sessionStorage.setItem("versus.adminOn", "1"); Object.keys(f.ls || {}).forEach(k => localStorage.setItem(k, f.ls[k])); }, { ouvertes: o.ouvertes, adminOn: !!o.adminOn, ls: o.ls });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1200);
  await p.evaluate(() => document.querySelectorAll(".tuto, .revel, .regles, .bulle-portrait, .ba, .nvs, .av-ov").forEach(x => x.remove()));
  await p.evaluate(() => { try { allerA("trophees"); } catch (e) { } }); await p.waitForTimeout(2900);   // la 1re lecture de l'Avent part 2,5 s après l'affichage
  await p.evaluate(() => { try { rendreTrophees(); } catch (e) { } }); await p.waitForTimeout(400);
  return { ctx, p, err };
}


const GAGNES = ["trainee.flocons", "plaque.chercheur", "plaque.hiverdore"];   // faux objets gagnés par Théo (2 des jeux, 1 doré avec médaillon)
const stub = p => p.evaluate(g => { const d0 = window.debloques; window.debloques = n => { const s = new Set(d0(n)); if (n === "Théo") g.forEach(k => s.add(k)); return s; }; }, GAGNES);
const debord = p => p.evaluate(() => [...document.querySelectorAll("#v-trophees *, .nv-bulle *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1) && !e.closest(".scroll-x, .jx-car, .pod-tabs"); }).map(e => e.className).slice(0, 5));
const clic = (p, sel) => p.evaluate(s => { const x = document.querySelector(s); if (!x) throw new Error("absent : " + s); x.click(); }, sel);

const JEUX = { ok: true, ouvert: true, saison: 2027, aujourdhui: 20270118, fini: false, champions: [],   // un mois de 2027 : le grand jeu, UN petit jeu (aaaamm-1, Théo 05/12/2026), la fouille
  classement: [{ nom: "Théo", pts: 15, victoires: 3, grand: 5, rang: 1, exaequo: false }, { nom: "Kévin", pts: 9, victoires: 0, grand: 3, rang: 2, exaequo: false },
    { nom: "Clément", pts: 4, victoires: 0, grand: 2, rang: 3, exaequo: false }, { nom: "Devlin", pts: 3, victoires: 0, grand: 2, rang: 4, exaequo: false }, { nom: "Nicolas", pts: 0, victoires: 0, grand: 0, rang: 5, exaequo: false }],
  mois: [{ mois: 202701, fige: false, grand: { id: "ver", pts: { Théo: 5, Kévin: 3, Clément: 2, Devlin: 2 }, prov: true },
    petits: [{ cle: "202701-1", jeu: "marteleurs", pts: { Théo: 5, Kévin: 3, Clément: 2, Devlin: 1 }, prov: false }],
    chasse: { circuit: "silverstone", pts: { Théo: 5, Kévin: 3 }, prov: true }, total: { Théo: 15, Kévin: 9, Clément: 4, Devlin: 3 }, victoires: { Théo: 3 } }] };
const ko = [], ok = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c ? "" : "  →  " + JSON.stringify(d))); if (!c) ko.push(m); };
const etat = p => p.evaluate(() => { const v = document.querySelector("#v-trophees");
  return { sw: [...v.querySelectorAll(".jx-switch [data-jx]")].map(b => b.dataset.jx).join(","), tabs: [...v.querySelectorAll(".jx-tabs [data-jxo]")].map(b => b.dataset.jxo).join(","),
    jxs: !!v.querySelector(".jxs, .jxc[data-jxb='jxc-2027']"), ex: /EXEMPLE/.test(v.innerText), courbe: !!v.querySelector("[data-jx-courbe], .jxc-g"), noel: !!v.querySelector(".jxc[data-jxb='jxc-noel']"), txt: v.innerText, sansAnn: (() => { const c = v.cloneNode(true); c.querySelectorAll(".ann-liste").forEach(x => x.remove()); document.body.appendChild(c); const t = c.innerText; c.remove(); return t; })(),
    deb: [...v.querySelectorAll("*")].filter(e => { const q = e.getBoundingClientRect(); return q.width && (q.right > innerWidth + 1 || q.left < -1) && !e.closest(".scroll-x, .jx-car"); }).length }; });
const aller = (p, o) => p.evaluate(o => { document.querySelectorAll(".nv-bulle").forEach(x => x.remove()); if (typeof jxActif === "function" && jxActif()) { jxChoisir("jeux"); jxChoisirOnglet(o); } allerA("trophees"); rendreTrophees(); }, o).then(() => p.waitForTimeout(900));
(async () => { const b = await chromium.launch(); fs.mkdirSync(DOSSIER, { recursive: true });
  /* 1 · vendredi 4/12 : un joueur ne voit rien */
  { const { ctx, p, err } = await page(b, { session: CLEMENT, ouvertes: [1, 2, 3, 4], quand: "2026-12-03T22:00:00" }); await aller(p, "jouer"); const e = await etat(p);
    ok(!e.sw && !e.tabs, "jeudi 3/12, Clément : pas encore de 🎮 Jeux (ouverture le 4 au soir)", e.sw); ok(!err.length, "0 erreur JS (3/12)", err); await ctx.close(); }
  for (const sombre of [false, true]) { const tag = sombre ? " (sombre)" : " (clair)", suf = sombre ? "-sombre" : "-clair";
    for (const quand of ["2026-12-04T20:00:00", "2026-12-20T18:00:00"]) { const t2 = tag + " " + quand.slice(8, 10) + "/12";
      const { ctx, p, err } = await page(b, { session: CLEMENT, ouvertes: [1, 2, 3, 4], sombre, dsf: 2, quand, ls: { "versus.jxOnglet": "stats" } });
      await aller(p, "jouer"); let e = await etat(p);
      ok(e.sw === "bourse,jeux,vitrine" && e.tabs === "jouer,classement,objets", "Clément : 🏁 Bourse · 🎮 Jeux · 🗄️ Vitrine ; Jouer · Classement · Butin (15/12/2026 : 📊 Stats fondu dans Classement ; un ancien choix « stats » mène au Classement)" + t2, { sw: e.sw, tabs: e.tabs });
      ok(!/€/.test(e.txt) && !e.deb, "Jouer : aucun montant, rien ne déborde à 390 px" + t2, e.deb);
      if (quand.startsWith("2026-12-04")) { await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: DOSSIER + "/1-joueur-jouer" + suf + ".png" }); }
      await aller(p, "classement"); e = await etat(p);
      ok(!e.jxs && !e.ex && e.courbe && e.noel && /Noël 2026/.test(e.txt) && /Le classement en points/.test(e.txt) && !/2027/.test(e.sansAnn) && !e.deb, "Classement : Noël 2026 (classement en points et course jour par jour), sans le classement 2027 (les annonces du 20 mises à part)" + t2, { jxs: e.jxs, courbe: e.courbe });
      if (quand.startsWith("2026-12-04")) { await p.evaluate(() => { const x = document.querySelector(".jx-tabs"); if (x) x.scrollIntoView({ block: "start" }); }); await p.screenshot({ path: DOSSIER + "/2-joueur-classement" + suf + ".png" }); }
      await aller(p, "objets"); e = await etat(p);
      ok(!/Ticket d'or/i.test(e.txt) && !/Château|Pandora|Chocolaterie|12 mondes|12 univers/i.test(e.txt) && /Hiver 2026|À venir|Noël|Coupe/.test(e.txt) && !e.deb, "Butin : seulement Noël (ni les 12 mondes, ni univers, ni Ticket d'or)" + t2, e.txt.slice(0, 200));
      for (const sous of ["montrer", "collection"]) { await p.evaluate(s => { ouvrirVitrine(s); }, sous); await p.waitForTimeout(700); const v = await etat(p);
        ok(/vitrine|collection/i.test(v.txt) && !/€/.test(v.txt) && !/Ticket d'or|Château|Pandora|Chocolaterie|2027/.test(v.txt) && !v.deb, "🗄️ Vitrine (" + sous + ") : aucun montant, rien de 2027, rien ne déborde" + t2, (v.txt.match(/€|Ticket d'or|Château|Pandora|Chocolaterie|2027/) || [v.deb]));
        if (quand.startsWith("2026-12-04")) { await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: DOSSIER + "/3-joueur-vitrine-" + sous + suf + ".png" }); } }
      ok(!err.length, "0 erreur JS" + t2, err); await ctx.close(); }
  }
  /* 3 · ce soir, l'admin : les mêmes 3 sous-onglets (📊 Stats fondu dans 🏆 Classement le 15/12/2026) */
  { const { ctx, p, err } = await page(b, { session: ADMIN, ouvertes: [1, 2, 3, 4], adminOn: true, quand: "2026-12-04T20:00:00" }); await aller(p, "jouer"); const e = await etat(p);
    ok(e.tabs === "jouer,classement,objets", "ce soir, l'admin : Jouer · Classement · Butin (plus de 📊 Stats)", e.tabs); ok(!err.length, "0 erreur JS (admin)", err); await ctx.close(); }
  /* 4 · 1er janvier 2027 : le classement 🎮 apparaît tout seul pour Clément */
  { const { ctx, p, err } = await page(b, { session: CLEMENT, ouvertes: [1, 2, 3, 4], quand: "2027-01-18T10:00:00", extra: c => c.action === "jeux" ? JEUX : null });
    await aller(p, "classement"); await p.waitForTimeout(1200); await aller(p, "classement"); const e = await etat(p);
    ok(e.jxs && !e.ex && /15 pts/.test(e.txt), "janvier 2027, Clément : le vrai classement 🎮, sans mise à jour", e.txt.slice(0, 300)); ok(!err.length, "0 erreur JS (janvier)", err); await ctx.close(); }
  await b.close(); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
