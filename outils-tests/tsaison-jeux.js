/* Test (04/12/2026, chantier de janvier) · 🎮 le classement des jeux de la saison 2027 (js/20-saison-jeux.js, serveur V136 action « jeux ») et 🗝️ « la chasse ouvre le 16 » (Théo, 05/12/2026 : petit jeu le 8, chasse le 16) :
   décembre : l'admin voit un EXEMPLE INVENTÉ (marqué), un joueur rien de neuf ; janvier : le vrai classement (faux serveur), détail mois par mois au toucher,
   barème au « ? », le roi de Noël quitte le Classement ; du 1er au 15 : « la chasse de janvier ouvre le 16 ». Fausses données (serveurs Google interceptés).
   ⚠️ 15/12/2026 : onglet 🏆 Classement fusionné (js/37-classement-jeux.js) : en décembre l'admin voit Noël 2026 d'abord, la puce « 🎮 2027 · aperçu » ouvre l'exemple ;
      le détail par pilote devient « Jeu par jeu » (mois par mois, dans 🔁⏱️ L'acharnement) et le barème est la ligne de règle sous les médailles.
   Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/tsaison-jeux.js  (PORT=…, CAPTURES=…) */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "saison-jeux");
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

const ko = [], ok = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c ? "" : "  →  " + JSON.stringify(d))); if (!c) ko.push(m); };
/** la réponse « jeux » du serveur V136, inventée : janvier en cours (provisoire), Théo 1er */
const JEUX = { ok: true, ouvert: true, saison: 2027, aujourdhui: 20270118, fini: false, champions: [],
  classement: [{ nom: "Théo", pts: 15, victoires: 3, grand: 5, rang: 1, exaequo: false }, { nom: "Kévin", pts: 9, victoires: 0, grand: 3, rang: 2, exaequo: false },
    { nom: "Clément", pts: 4, victoires: 0, grand: 2, rang: 3, exaequo: true }, { nom: "Devlin", pts: 4, victoires: 0, grand: 2, rang: 3, exaequo: true }, { nom: "Nicolas", pts: 0, victoires: 0, grand: 0, rang: 5, exaequo: false }],
  mois: [{ mois: 202701, fige: false, grand: { id: "ver", pts: { Théo: 5, Kévin: 3, Clément: 2, Devlin: 2 }, prov: true },
    petits: [{ cle: "202701-1", jeu: "marteleurs", pts: { Théo: 5, Kévin: 3, Clément: 2, Devlin: 1 }, prov: true }],   // un seul petit jeu par mois (Théo, 05/12/2026)
    chasse: { circuit: "silverstone", pts: { Théo: 5, Kévin: 3, Devlin: 1 }, prov: true }, total: { Théo: 15, Kévin: 9, Clément: 4, Devlin: 4 }, victoires: { Théo: 3 } }] };
const DOSS = DOSSIER;
const aller = async p => { await p.evaluate(() => { document.querySelectorAll(".nv-bulle").forEach(x => x.remove()); jxChoisir("jeux"); jxChoisirOnglet("classement"); allerA("trophees"); rendreTrophees(); }); await p.waitForTimeout(1200); };
(async () => { const b = await chromium.launch(); fs.mkdirSync(DOSS, { recursive: true });
  for (const sombre of [false, true]) { const tag = sombre ? " (sombre)" : " (clair)", suf = sombre ? "-sombre" : "-clair";
    /* 1 · décembre, admin : l'exemple inventé, marqué ; le roi de Noël reste */
    { const o = { session: ADMIN, ouvertes: [1, 2, 3, 4], adminOn: true, sombre, dsf: 2, quand: "2026-12-04T10:00:00", ls: { "versus.podMode": "jeux", "versus.apercuSaison": "1" } };   // v22.85 : l'exemple seulement en « Tout afficher »
      const { ctx, p, err } = await page(b, o); await aller(p);
      const t0 = await p.evaluate(() => (document.querySelector(".jx-stats") || {}).innerText || "");
      await clic(p, '[data-jx27-vue="2027"]'); await p.waitForTimeout(400);
      const t = await p.evaluate(() => (document.querySelector(".jx-stats") || {}).innerText || "");
      ok(/Noël 2026/.test(t0) && !/EXEMPLE INVENTÉ/.test(t0) && /Saison 2027 des jeux/.test(t) && /EXEMPLE INVENTÉ/.test(t) && /🎄 Noël 2026/.test(t), "décembre, admin : Noël 2026 d'abord ; la puce « 🎮 2027 · aperçu » montre la Saison 2027 en EXEMPLE INVENTÉ (la puce « 🎄 Noël 2026 » ramène Noël)" + tag, [t0.slice(0, 120), t.slice(0, 300)]);
      await p.evaluate(() => document.querySelector(".jxc").scrollIntoView({ block: "start" })); await p.screenshot({ path: DOSS + "/1-decembre-exemple" + suf + ".png" });
      ok(!err.length, "0 erreur JS" + tag, err); await ctx.close(); }
    /* 2 · décembre, joueur : rien de neuf */
    { const o = { session: CLEMENT, ouvertes: [1, 2, 3, 4], sombre, quand: "2026-12-04T10:00:00", ls: { "versus.podMode": "jeux" } };
      const { ctx, p, err } = await page(b, o); await aller(p);
      const n = await p.evaluate(() => document.querySelectorAll(".jxs, .jxc[data-jxb='jxc-2027'], [data-jx27-vue]").length + (/2027/.test(document.querySelector(".jx-stats").innerText) ? 10 : 0));
      ok(n === 0, "décembre, Clément (joueur) : pas de classement 🎮 (admin seul)" + tag, n); ok(!err.length, "0 erreur JS (joueur)" + tag, err); await ctx.close(); }
    /* 3 · janvier, admin : le vrai classement (faux serveur), détail, barème */
    { const o = { session: ADMIN, ouvertes: [1, 2, 3, 4], adminOn: true, sombre, dsf: 2, quand: "2027-01-18T10:00:00", ls: { "versus.podMode": "jeux" }, extra: c => c.action === "jeux" ? JEUX : null };
      const { ctx, p, err } = await page(b, o); await aller(p); await p.waitForTimeout(800); await p.evaluate(() => { const z = document.querySelector("#v-trophees .jx-stats"); if (z) jxPatch(z, htmlJeuxOnglet()); }); await p.waitForTimeout(300);
      const t = await p.evaluate(() => (document.querySelector(".jx-stats") || {}).innerText || "");
      ok(/Saison 2027 des jeux/.test(t) && !/EXEMPLE/.test(t) && /15\s*pts/.test(t) && /ex æquo/.test(t) && !/Noël 2026 ·|courseRoiAvent|Roi de Noël/.test(t.replace(/🎄 Noël 2026\n/, "")), "janvier : le vrai classement (15 pts, ex æquo) ; Noël 2026 seulement par sa puce « 🎄 Noël 2026 » (Théo 15/12/2026)" + tag, t.slice(0, 400));
      await p.evaluate(() => document.querySelectorAll(".nvs, .tuto, .revel").forEach(x => x.remove()));   // 08/12 : le paquet « Nouvelles règles » du mois couvrait la ligne
      await clic(p, '[data-jxc-ouv="menent"]'); await p.waitForTimeout(300);
      const d = await p.evaluate(() => (document.querySelector("#jxs-md-202701") || {}).innerText || "");
      await p.evaluate(() => { const x = document.querySelector("#jxs-md-202701"); if (x) x.scrollIntoView({ block: "center" }); }); await p.screenshot({ path: DOSS + "/2a-janvier-jeu-par-jeu" + suf + ".png" });
      ok(/Théo/.test(d) && /grand jeu/i.test(d) && /petit jeu/i.test(d) && /fouille/i.test(d) && !d.includes("🎯"), "« Jeu par jeu » : janvier, le grand jeu, le petit jeu et la fouille avec leurs premiers (plus de 🎯 pour le petit jeu)" + tag, d.slice(0, 400));
      await clic(p, '[data-jxc-ouv="med"]'); await p.waitForTimeout(250);
      // ✂️ Théo, 16/12/2026 : plus de note du barème sous les médailles ; le barème se lit dans 📖 Règles › Ce mois-ci
      const r = await p.evaluate(() => { const t = document.querySelector(".jxc-cl").innerText, d = document.createElement("div"); d.innerHTML = rgLignesMois(["mois"]).join(""); const g = d.textContent;
        return !/1er 5 pts · 2e 3/.test(t) && /5 · 3 · 2 · 1/.test(g) && /petit jeu/.test(g) && /chasse au trésor|fouille/.test(g) && !/10 pts|10 · 6/.test(g + t) && !/n°2|les deux comptent|2 meilleurs/.test(g + t); });
      await p.locator(".jxc-cl").screenshot({ path: DOSS + "/2b-janvier-bareme" + suf + ".png" });
      ok(r, "le barème dans 📖 Règles (plus sous les médailles) : tous les jeux à 5 · 3 · 2 · 1 (🎮 grand jeu, 🎲 petit jeu, 🗝️ fouille ; plus de 10 · 6 · 4 · 2)" + tag, r);
      const deb = await p.evaluate(() => [...document.querySelectorAll(".jxc *")].filter(e => { const q = e.getBoundingClientRect(); return q.width && (q.right > innerWidth + 1 || q.left < -1) && !e.closest(".jxc-per"); }).length);
      ok(!deb, "rien ne déborde à 390 px" + tag, deb);
      await p.evaluate(() => document.querySelector(".jxc").scrollIntoView({ block: "start" })); await p.screenshot({ path: DOSS + "/2-janvier-classement" + suf + ".png" });
      ok(!err.length, "0 erreur JS (janvier)" + tag, err); await ctx.close(); }
    /* 4 · le 5 janvier : « la chasse de janvier ouvre le 16 » (le serveur le dit : prochain.ouvre) */
    { const o = { session: ADMIN, ouvertes: [1, 2, 3, 4], adminOn: true, sombre, dsf: 2, quand: "2027-01-05T10:00:00", ls: { "versus.podMode": "jeux", "versus.jxOnglet": "jouer" },
        extra: c => c.action === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0, maintenant: Date.parse("2027-01-05T09:00:00Z"), prochain: { circuit: "silverstone", saison: 2027, mois: 1, ouvre: 20270116 } } : c.action === "jeux" ? JEUX : null };
      const { ctx, p, err } = await page(b, o);
      await p.evaluate(async () => { TRESORS = null; TRESORS_T = 0; await chargerTresors(); jxChoisir("jeux"); jxChoisirOnglet("jouer"); rendreTrophees(); }); await p.waitForTimeout(900);
      const t = await p.evaluate(() => (document.querySelector(".jxf-avenir:not(.ph-jxf)") || {}).innerText || "");   // 05/12/2026 (Théo) : la carte verrouillée de la fouille (outils-tests/tjouer-cadenas.js)
      ok(/La fouille de janvier/.test(t) && /🔒 ouvre le 16/.test(t) && !/ouvre le 8\b/.test(t), "5/01 : « 🗝️ La fouille de janvier · 🔒 ouvre le 16 »" + tag, t);
      await p.evaluate(() => { document.querySelectorAll("#v-trophees > .av-bloc, .nv-bulle").forEach(x => x.remove()); const x = document.querySelector(".jxf-avenir:not(.ph-jxf)"); if (x) x.scrollIntoView({ block: "center" }); });   /* la barre de l'Avent vient du faux serveur (daté du 3/12) : hors sujet ici */ await p.screenshot({ path: DOSS + "/3-chasse-le-16" + suf + ".png" });
      ok(!err.length, "0 erreur JS (5/01)" + tag, err); await ctx.close(); }
  }
  await b.close(); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
