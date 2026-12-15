/* Test v22.10 (Théo, 04/12/2026 : « la partie Trophées sera affichée, mais il n'y aura rien dedans : à venir » ; Stats et Butin : seulement Noël).
   Un simple joueur (Clément, fausses données) les 4, 20 et 31/12 : 📊 Stats sans aucun € ni rien de 2027 (texte ET code de la page) ;
   🏁 Bourse › 🏆 Trophées s'ouvre et n'affiche que « à venir », aussi sur la Saison 1 pendant le Stand de fin décembre.
   Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/tstats-joueur.js */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures");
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
  classement: [{ nom: "Théo", pts: 18, victoires: 2, grand: 10, rang: 1, exaequo: false }, { nom: "Kévin", pts: 9, victoires: 0, grand: 6, rang: 2, exaequo: false },
    { nom: "Devlin", pts: 7, victoires: 0, grand: 4, rang: 3, exaequo: false }, { nom: "Clément", pts: 6, victoires: 0, grand: 4, rang: 4, exaequo: false }, { nom: "Nicolas", pts: 0, victoires: 0, grand: 0, rang: 5, exaequo: false }],
  mois: [{ mois: 202701, fige: false, grand: { id: "ver", pts: { Théo: 10, Kévin: 6, Clément: 4, Devlin: 4 }, prov: true },
    petits: [{ cle: "202701-1", jeu: "marteleurs", pts: { Théo: 5, Kévin: 3, Clément: 2, Devlin: 1 }, prov: false }],
    chasse: { circuit: "silverstone", pts: { Théo: 3, Devlin: 2 }, prov: true }, total: { Théo: 18, Kévin: 9, Clément: 6, Devlin: 7 }, victoires: { Théo: 2 } }] };
const ko = [], ok = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c ? "" : "  →  " + JSON.stringify(d))); if (!c) ko.push(m); };
const etat = p => p.evaluate(() => { const v = document.querySelector("#v-trophees");
  return { sw: [...v.querySelectorAll(".jx-switch [data-jx]")].map(b => b.dataset.jx).join(","), tabs: [...v.querySelectorAll(".jx-tabs [data-jxo]")].map(b => b.dataset.jxo).join(","),
    jxs: !!v.querySelector(".jxs"), ex: /EXEMPLE/.test(v.innerText), courbe: !!v.querySelector("[data-jx-courbe]"), txt: v.innerText,
    deb: [...v.querySelectorAll("*")].filter(e => { const q = e.getBoundingClientRect(); return q.width && (q.right > innerWidth + 1 || q.left < -1) && !e.closest(".scroll-x, .jx-car"); }).length }; });
const aller = (p, o) => p.evaluate(o => { document.querySelectorAll(".nv-bulle").forEach(x => x.remove()); if (typeof jxActif === "function" && jxActif()) { jxChoisir("jeux"); jxChoisirOnglet(o); } allerA("trophees"); rendreTrophees(); }, o).then(() => p.waitForTimeout(900));
(async () => { const b = await chromium.launch();
  for (const quand of ["2026-12-04T20:00:00", "2026-12-20T18:00:00", "2026-12-31T18:00:00"]) {
    const { ctx, p, err } = await page(b, { session: CLEMENT, ouvertes: [1, 2, 3, 4], quand });
    await aller(p, "stats"); await p.waitForTimeout(1500); const e = await etat(p);   // 15/12 : l'ancien choix « stats » ouvre 🏆 Classement
    const html = await p.evaluate(() => { const c = document.querySelector("#v-trophees").cloneNode(true); c.querySelectorAll(".ann-liste").forEach(x => x.remove()); return c.innerHTML; });   // 📣 la liste des annonces montre « Janvier 2027 » dès le 20/12 : voulu (Théo, 11/12/2026)
    const j = quand.slice(8, 10) + "/12";
    ok(/classement/.test(e.tabs) && !/stats/.test(e.tabs), "🏆 Classement visible pour un joueur, 📊 Stats fusionné dedans (Théo, 15/12) (" + j + ")", e.tabs);
    ok(!/€/.test(e.txt), "📊 Stats : aucun montant en € (" + j + ")", e.txt.slice(0, 200));
    const annT = await p.evaluate(() => [...document.querySelectorAll("#v-trophees .ann-liste")].map(x => x.innerText).join("\n"));   // 📣 15/12 : 📊 Stats est dans 🏆 Classement, où vit aussi la liste des annonces (« Janvier 2027 » dès le 20/12, voulu)
    const fuite = ((annT ? e.txt.split(annT).join("") : e.txt).replace(/📣 Annonces[\s\S]*?parue le 20 décembre/g, "").match(/2027|Ticket d'or|Château|Pandora|Chocolaterie|12 mondes/gi) || []).concat(html.match(/2027|Ticket d.or|Pandora|Chocolaterie|12 mondes/gi) || []);
    ok(!fuite.length, "📊 Stats : rien de 2027, ni affiché ni caché dans la page (" + j + ")", fuite.slice(0, 8));
    const r = await p.evaluate(async () => { jxChoisir("bourse"); ETAT.podium = "defis"; rendreTrophees(); await new Promise(z => setTimeout(z, 400));
      const v = document.querySelector("#v-trophees"); const out = { onglet: ongletPodium(), tabs: [...v.querySelectorAll(".pod-tabs button")].map(x => x.innerText.trim() + ":" + x.getAttribute("aria-pressed")), corps: (v.querySelector(".s-corps") || {}).innerText };
      const ys = anneesPodium(); out.ys = ys;
      if (ys.includes(2027)) { choisirSaison(2027); ETAT.podium = "defis"; rendreTrophees(); await new Promise(z => setTimeout(z, 400));
        out.s1 = { onglet: ongletPodium(), tabs: [...v.querySelectorAll(".pod-tabs button")].map(x => x.innerText.trim() + ":" + x.getAttribute("aria-pressed")) }; }
      return out; });
    ok(r.onglet === "defis" && r.tabs.some(t => /TROPHÉES:true/i.test(t)) && /à venir/.test(r.corps || "") && !/2027|Ticket/i.test(r.corps || ""), "🏆 Trophées s'ouvre et n'affiche que « à venir » (" + j + ")", r);
    if (r.s1) ok(r.s1.onglet === "defis" && r.s1.tabs.some(t => /TROPHÉES:true/i.test(t)), "🏆 Trophées s'ouvre aussi sur la Saison 1 pendant le Stand (" + j + ")", r.s1);
    ok(!err.length, "0 erreur JS (" + j + ")", err);
    await ctx.close(); }
  await b.close(); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI."); process.exit(ko.length ? 1 : 0); })();
