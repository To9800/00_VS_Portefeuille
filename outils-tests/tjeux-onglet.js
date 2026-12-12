/* Test (03/12/2026, maquette validée sur le principe par Théo) · 🏁 Bourse / 🎮 Jeux en haut du Podium et 📊 stats des jeux de Noël (js/18-jeux.js).
   Fausses données uniquement (serveur Google intercepté) : 5 pilotes au 3/12/2026, classements de l'Avent (cadeaux, renne) avec essais,
   et les champs que le serveur n'envoie PAS encore (depuis, premier, heures, series, groupe) pour montrer la maquette en entier.
   Serveur local ouvert : python3 -m http.server 8771 &  puis  node outils-tests/tjeux-onglet.js   (PORT=…, CAPTURES=dossier pour les captures)
   Vérifie :
   1. un joueur (et l'admin en « vue joueur ») voit EXACTEMENT l'appli d'avant : même Podium, octet pour octet,
      qu'avec js/18-jeux.js retiré ; aucune classe, aucun interrupteur ;
   2. l'admin (mode allumé) : l'interrupteur « 🏁 Bourse / 🎮 Jeux », Bourse par défaut (Course, Stand, Écurie ; le calendrier n'y est plus),
      Jeux = l'entrée du calendrier, puis les stats ; le choix est gardé après rechargement ; retour à Bourse ;
   3. pastille sur « 🎮 Jeux » quand la case du jour attend, aucune quand elle est ouverte ;
   4. stats : roi AUX POINTS (5·3·2·1), ⭐ en vitrine ; acharné ; série ; lève-tôt / noctambule (heure de Paris) ; progression ; compteur du groupe ;
      écart avec le 1er ; records avec paliers 🥉 🥈 🥇 et la médaille de chacun ; jeux des cases à venir cachés ; aucun montant, rien de 2027 ;
   5. 0 erreur JS ; 390 px clair et sombre sans débordement ; aucune animation nouvelle ;
   6. (03/12, Théo) UN SEUL roi, aux points : pour l'admin, plus de bloc vert « course au roi » dans le calendrier, la ligne « 👑 Roi de Noël : tu es 3e · voir »
      mène au classement des stats ; règles (?) aux points ; « qui mène chaque jeu » avec les points ; mêmes jeux comptés que la course au roi
      (un record d'une case pas ouverte le jour même ne donne aucun point) ; pour un joueur, le bloc vert est là, inchangé ;
   7. 🏆 records : une ligne par jeu (🏆 qui et combien, ma médaille), repliée ; le jeu du jour dépliée ; un toucher déplie / replie (aria-expanded) ;
   8. (03/12, Théo) plus de bloc « 🎯 Toi face au 1er » : chaque ligne de record dit « toi 2e, à 37 » (ou « toi 👑 1er, 12 d'avance », « toi : pas encore joué ») ;
      plus de « 🎁 La bande » ni de grandes tuiles : une bande de petites tuiles EN HAUT des stats, de taille fixe (≤ 180 px à 390 px, même avec 20 tuiles), phrase entière au toucher ;
   9. (03/12, Théo : « des fois ça saute à l'écran ») les sauts de mise en page (PerformanceObserver « layout-shift » de Chromium), réponses du faux serveur
      retardées (données 0,3 s, Avent 1,2 s, le reste 2,5 s) : à l'ouverture de Podium › Jeux, au passage Bourse → Jeux (l'interrupteur reste sous le doigt),
      et quand les scores changent pendant qu'on lit les records ; aucune mise à jour pendant que la page défile.
      AVANT=dossier (contenant 18-jeux.js et versus.css d'avant) : mesure aussi l'ancienne version, pour comparer.
   11. (03/12, Théo : « 1 + 2 c'est parfait ») en haut des Stats : la carte « ⭐ Stat du jour » (présente, stable, la même pour tous, jamais répétée dans les tuiles,
      priorité aux événements du jour puis une stat du mois qui tourne chaque jour), les tuiles en 3 familles (🏅 Exploits · 🕐 Habitudes · 🎁 La bande, une rangée,
      3 visibles, le reste en glissant), une famille vide qui disparaît, la tuile 🦉 « Record de nuit » ; avec le VRAI serveur (versus/Avent.js + Historique.js,
      SRV=…/app_scripts/versus) branché derrière l'interception, fausses lignes de nuit comprises.
   10. (03/12, Théo) 4 sous-onglets 🎮 Jouer · 🏆 Classement · 📊 Stats · 📜 Archives (gardé sur l'appareil, rien ne saute en changeant) ; tuile 🏃 plus gros bond du jour ;
      2 courbes (course au roi, record d'un jeu) sans texte qui se chevauche ; une phrase sur les médailles sous les paliers (le détail par joueur dans Classement) ;
      même écart titre → paliers pour chaque jeu déplié ; archives vides puis avec un faux mois figé ; ancien serveur sans historique (faux historique : op « historique »).
   12. (03/12, Théo) ⏱️ le temps de jeu, admin seul : ⏱️ « Ton temps », 🔥 « Le plus acharné » (🕐 Habitudes), 👥 « La bande » (🎁 La bande) ; « ≈ » seulement quand
      une part est estimée ; formats « 2 h 14 », « 45 min », « 1 h » (insécables) ; rien pour un joueur ni en « vue joueur » ; captures dans CAP_TEMPS (sinon CAPTURES). */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "jeux-onglet");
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
/** 11 · le VRAI serveur de l'Avent (versus/Avent.js, Essais.js, Historique.js, en lecture seule) dans un faux Apps Script : feuille « Avent » et propriétés en mémoire,
 *  jour du serveur le 3/12/2026 à 10 h (comme ttemps.js). Fausses lignes uniquement. */
const vm = require("vm");
const SRV = process.env.SRV || path.join(__dirname, "../../app_scripts/versus");
/** [jour (1-24), nom, jeu, score, heure, minute] (heure de Paris) → lignes de la feuille « Avent » (record de jeu « 3 vies » : appareil marqué « v ») */
const srvLignes = L => L.map(([d, nom, jeu, sc, h, m]) => [20261200 + d, nom, jeu, sc, String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0"), Date.UTC(2026, 11, d, h - 1, m), "vt"]);
function serveurVrai(lignes) {
  if (!["Avent.js", "Essais.js", "Historique.js"].every(f => fs.existsSync(path.join(SRV, f)))) return null;
  const feuilles = {}, PROPS = { VS_AVENT_REPART: "1" };
  const F = nom => { const t = feuilles[nom]; return { getLastRow: () => t.length, getRange: (r, c, n, m) => ({ getValues: () => t.slice(r - 1, r - 1 + n).map(l => Array.from({ length: m }, (_, k) => l[c - 1 + k] === undefined ? "" : l[c - 1 + k])),
    setValues(v) { t[r - 1] = v[0].slice(); return this; }, setFontWeight() { return this; }, setNumberFormat() { return this; } }), appendRow: l => t.push(l.slice()), setFrozenRows() { }, hideSheet() { } }; };
  const sb = { console, JSON, Math, Date, VS_AVENT_MIN: 600, VS_AVENT_AUJ_J: 20261203, VS_AVENT_MS: Date.UTC(2026, 11, 3, 9, 0),
    Utilities: { formatDate: () => "2026-12-03 10:00", getUuid: () => require("crypto").randomUUID() },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => PROPS[k] === undefined ? null : PROPS[k], setProperty: (k, v) => { PROPS[k] = String(v); } }) },
    SpreadsheetApp: { getActive: () => ({ getSheetByName: n => feuilles[n] ? F(n) : null, insertSheet: n => { feuilles[n] = [[]]; return F(n); } }) },
    vsErreur_: (code, m) => { const e = new Error(m); e.code = code; return e; }, vsPersonnes_: () => NOMS.slice(), vsTresorJoueur_: () => "Théo" };
  vm.createContext(sb);
  for (const f of ["Essais.js", "Avent.js", "Historique.js"]) vm.runInContext(fs.readFileSync(path.join(SRV, f), "utf8"), sb, { filename: f });
  const cases = []; NOMS.forEach(n => [2, 3].forEach(d => cases.push([20261200 + d, n, "case", d, "08:00", Date.UTC(2026, 11, d, 7, 0), ""])));
  feuilles.Avent = [["Jour", "Nom", "Jeu", "Score", "Heure", "Ms", "Appareil"]].concat(cases, lignes);
  sb.appel = c => { try { const S = { role: "admin" };
      return Object.assign({ ok: true }, c.op === "historique" ? sb.vsHistorique_() : sb.vsAventEtat_(S)); } catch (e) { return { ok: false, erreur: e.code || "?", message: e.message }; } };
  return sb;
}
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: o.dsf || 1, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light", reducedMotion: o.reduit ? "reduce" : "no-preference" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand || "2026-12-03T10:00:00"));
  if (o.sans) await p.route("**/js/18-jeux.js*", r => r.fulfill({ contentType: "text/javascript", body: "" }));   // l'appli d'avant : sans le fichier
  for (const [motif, corps] of Object.entries(o.route || {})) await p.route(motif, r => r.fulfill({ contentType: "text/javascript", body: corps }));
  const nom = o.session.nom || "Théo";
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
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
/** le Podium et la barre d'onglets, sans ce qui bouge tout seul (canvas, styles posés par le dessin de la piste) */
const empreinte = p => p.evaluate(() => { const v = document.querySelector("#v-trophees"), t = document.querySelector(".tabbar");
  const c = v.cloneNode(true); c.querySelectorAll("canvas, #gp-scene, .gp-rendu, svg").forEach(x => x.remove()); c.querySelectorAll("[style]").forEach(x => x.removeAttribute("style"));
  const tz = [...v.querySelectorAll(".jx-teaser")], t0 = tz[0];
  const teaser = { n: tz.length, t: t0 ? t0.innerText.replace(/\s+/g, " ").trim() : "", apres: !!(t0 && t0.previousElementSibling && t0.previousElementSibling.classList.contains("av-bloc") && t0.parentNode === v), html: t0 ? t0.outerHTML : "" };
  c.querySelectorAll(":scope > .jx-teaser").forEach(x => x.remove());   // 📊 la carte « Bientôt dans l'appli » : la SEULE chose en plus pour un joueur (vérifiée à part)
  return { teaser, cls: v.className, h: c.innerHTML.replace(/\s+/g, " "), tab: t ? t.innerHTML.replace(/\s+/g, " ") : "", jx: !!document.querySelector(".jx-switch, .jx-page, .jx-stats"), ls: localStorage.getItem("versus.podMode") }; });
const deborde = () => [...document.querySelectorAll("#v-trophees *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.height && (r.right > innerWidth + 1 || r.left < -1) && !e.closest(".scroll-x, .pod-tabs, #gp-piste, .gp-scene, .tp-o, .jx-kpis"); }).map(e => e.className).slice(0, 5);
/** 9 · 🧘 les sauts de mise en page (Chromium : PerformanceObserver « layout-shift »), le faux serveur répondant en retard.
 *  ancien = { js, css } : l'ancienne version de js/18-jeux.js et css/versus.css, pour comparer (variable AVANT). */
const RETARD = { donnees: 300, avent: 1200, autre: 2500 };
async function sauts(b, ancien) {
  const R = {};
  for (const sc of ["ouverture", "bascule", "lecture"]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" }), p = await ctx.newPage(), err = [];
    p.on("pageerror", e => err.push(e.message));
    await p.clock.setFixedTime(new Date("2026-12-03T10:00:00"));
    if (ancien) { await p.route("**/js/18-jeux.js*", r => r.fulfill({ contentType: "text/javascript", body: ancien.js })); await p.route("**/css/versus.css*", r => r.fulfill({ contentType: "text/css", body: ancien.css })); }
    await p.route("https://script.google.com/**", async r => { const c = JSON.parse(r.request().postData() || "{}"), a = c.action || "", av = a === "avent" || a === "aventCase";
      const d = av ? RETARD.avent : ["tickets", "tresors", "mj", "semaine"].includes(a) ? RETARD.autre : RETARD.donnees; await new Promise(f => setTimeout(f, d));
      const body = av && c.op === "historique" ? histo(false) : av ? avent("Théo", [1, 2]) : a === "tickets" ? { ok: true, ouvert: false } : a === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : a === "mj" || a === "semaine" ? { ok: true, ouvert: false } : donnees(ADMIN);
      r.fulfill({ contentType: "application/json", body: JSON.stringify(body) }).catch(() => {}); });
    await p.addInitScript(sc => { for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
      localStorage.setItem("versus.avent", "[1,2]"); localStorage.setItem("versus.aventAuto", "20261203"); sessionStorage.setItem("versus.adminOn", "1"); localStorage.setItem("versus.podMode", sc === "bascule" ? "bourse" : "jeux"); localStorage.setItem("versus.jxOnglet", sc === "lecture" ? "stats" : "jouer");
      window.__ls = []; new PerformanceObserver(l => l.getEntries().forEach(e => window.__ls.push({ v: e.value, inp: e.hadRecentInput, src: (e.sources || []).map(s => s.node && s.node.className ? String(s.node.className).slice(0, 30) + " " + Math.round(s.previousRect.y) + "→" + Math.round(s.currentRect.y) : "?").slice(0, 3).join(", ") }))).observe({ type: "layout-shift", buffered: true }); }, sc);
    await p.goto(URL + "#trophees"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 });
    const cls = () => p.evaluate(() => { const l = window.__ls; return { cls: +l.filter(x => !x.inp).reduce((s, x) => s + x.v, 0).toFixed(4), tout: +l.reduce((s, x) => s + x.v, 0).toFixed(4), n: l.length, src: l.map(x => x.v.toFixed(3) + (x.inp ? "*" : "") + " " + x.src) }; });
    if (sc === "ouverture") { await p.waitForTimeout(5000); R.ouverture = await cls(); }
    else if (sc === "bascule") {   // Bourse → Jeux, la page un peu descendue : l'interrupteur doit rester sous le doigt
      await p.waitForTimeout(3500); await p.evaluate(() => { window.__ls.length = 0; scrollTo(0, 120); }); await p.waitForTimeout(300);
      const y0 = await p.evaluate(() => document.querySelector(".jx-switch").getBoundingClientRect().top);
      await p.click(".jx-switch [data-jx='jeux']"); await p.waitForTimeout(3000);
      const y1 = await p.evaluate(() => document.querySelector(".jx-switch").getBoundingClientRect().top);
      R.bascule = Object.assign(await cls(), { interrupteur: Math.round(y1 - y0) });
    } else {   // on lit les records quand les scores de la bande changent (une nouvelle partie de Devlin, des essais en plus)
      await p.waitForTimeout(3500); await p.evaluate(() => { document.querySelector(".jx-recs").scrollIntoView({ block: "center" }); }); await p.waitForTimeout(600);
      await p.evaluate(() => { window.__ls.length = 0; window.__y0 = document.querySelector(".jx-recs").getBoundingClientRect().top; window.__n0 = [document.querySelector(".jx-sh"), document.querySelector(".jx-rec[data-jxb=rec-cadeaux]")];
        const S = JSON.parse(JSON.stringify(AVENT_SRV)); S.classements.cadeaux.forEach(x => { x.essais = (x.essais || 0) + 3; }); S.classements.renne.find(x => x.nom === "Devlin").score = 33; S.classements.renne.sort((a, b) => b.score - a.score); S.groupe.attrapes.cadeaux += 50;
        AVENT_SRV = S; poserAventEntree(); });
      await p.waitForTimeout(900);
      const r = await p.evaluate(() => ({ dy: Math.round(document.querySelector(".jx-recs").getBoundingClientRect().top - window.__y0), memes: document.querySelector(".jx-sh") === window.__n0[0] && document.querySelector(".jx-rec[data-jxb=rec-cadeaux]") === window.__n0[1], maj: /🥇 Légende : personne · 🥈 Très bien : 3 joueurs · 🥉 Bien joué : 1 joueur/.test(document.querySelector(".jx-recs").innerText) }));
      R.lecture = Object.assign(await cls(), r);
    }
    R[sc].err = err; await ctx.close();
  }
  return R;
}
(async () => {
  const b = await chromium.launch(), ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 400))); };
  // 1 · rien ne change pour un joueur (ni pour l'admin mode éteint, ni en « vue joueur »)
  for (const [lib, o] of [["un joueur (Clément)", { session: CLEMENT, ouvertes: [1, 2] }], 
    ["l'admin en « vue joueur »", { session: ADMIN, ouvertes: [1, 2, 3], adminOn: true, ls: { "versus.vueJoueur": "1" } }], ["un joueur qui aurait gardé « Jeux » (versus.podMode)", { session: CLEMENT, ouvertes: [1, 2, 3], ls: { "versus.podMode": "jeux" } }]]) {
    const A = await page(b, o), a = await empreinte(A.p); await A.ctx.close();
    const B = await page(b, Object.assign({ sans: true }, o)), z = await empreinte(B.p); await B.ctx.close();
    const vj = /vue joueur/.test(lib);
    ok(!a.jx && !/jx-/.test(a.cls) && a.h === z.h && a.tab === z.tab && a.cls === z.cls && a.h.length > 500 && a.teaser.n === 1, lib + " : le 3/12/2026 (avant l'ouverture de 🎮 Jeux à tous, le 4), le Podium est EXACTEMENT celui de l'appli d'avant (même contenu qu'avec js/18-jeux.js retiré, carte « Bientôt » mise à part), aucun interrupteur", { jx: a.jx, cls: a.cls, memeH: a.h === z.h, memeTab: a.tab === z.tab, teaser: a.teaser.n });
    ok(a.teaser.n === 1 && a.teaser.apres && a.teaser.t === TEASER && a.teaser.html === TEASER_HTML && z.teaser.n === 0 && !/2027|Failles|Awards|Dune|Château|Anneau|Pandora|Chocolaterie|Titans|Multivers|ver\b|hibou|croquet/i.test(a.teaser.t), lib + " : en plus, UNE seule chose (ouverte à tous, Théo 12/12/2026 ; elle ne dévoile rien de 2027) : la carte « 📊 Bientôt dans l'appli » (texte exact, sans date), juste sous le calendrier", { a: a.teaser, sans: z.teaser.n });
    ok(!A.err.length && !B.err.length, lib + " : 0 erreur JS", A.err.concat(B.err));
  }
  { // 6 · un joueur : le bloc vert « course au roi » se déplie comme avant, identique à l'appli sans js/18-jeux.js
    const vert = async sans => { const A = await page(b, { session: CLEMENT, ouvertes: [1, 2], sans }); await A.p.click("#v-trophees .av-roiligne"); await A.p.waitForTimeout(300);
      const r = await A.p.evaluate(() => { const c = document.querySelector("#v-trophees .av-roicarte"), l = document.querySelector("#v-trophees .av-roiligne");
        return { h: c ? c.innerHTML : "", t: c ? c.innerText : "", ligne: l ? l.innerText : "", exp: l ? l.getAttribute("aria-expanded") : null }; }); r.err = A.err; await A.ctx.close(); return r; };
    const a = await vert(false), z = await vert(true);
    ok(a.h && a.h === z.h && a.ligne === z.ligne && a.exp === "true" && /Course au roi de Noël/i.test(a.t) && /le plus de ⭐/.test(a.t) && /Course au roi : tu es/.test(z.ligne) && !a.err.length,
      "un joueur : la ligne « 🎅 Course au roi » déplie toujours le bloc vert, EXACTEMENT comme avant (aux ⭐)", { memeH: a.h === z.h, ligne: a.ligne, exp: a.exp, err: a.err }); }
  { // 6 · mêmes jeux comptés que la course au roi : le record de l'appareil d'une case PAS ouverte le jour même (case 2, les cadeaux) ne donne aucun point
    const A = await page(b, { session: ADMIN, ouvertes: [1, 3], adminOn: true, sansTheoCadeaux: true, ls: { "versus.aventRecords": JSON.stringify({ cadeaux: 300 }), "versus.aventRepart": "1", "versus.podMode": "jeux", "versus.jxOnglet": "classement" } });
    const r = await A.p.evaluate(() => { const th = l => l.find(x => x.nom === "Théo") || {}, P = th(courseRoiAvent(true)), E = th(courseRoiAvent()), li = [...document.querySelectorAll(".jx-roi .jx-l li")].map(x => { const c = [...x.querySelectorAll(".jx-et, .jx-feu")]; c.forEach(e => e.style.display = "none"); const t = x.innerText.replace(/\s+/g, " ").trim(); c.forEach(e => e.style.display = ""); return t; });   /* 🔁⏱️ (06/12) sans la ligne grise des essais et du temps (tessais-temps.js) */
      return { rec: recordsAvent().cadeaux, manquee: caseManquee(2), cadeaux: classementJeuAvent("cadeaux").map(x => x.nom), pts: P.pts, jeuxP: P.jeux, jeuxE: E.jeux, li, ligne: (document.querySelector(".av-roiligne") || {}).innerText }; });
    // 6 · égalité (Théo, 03/12) : points, puis ⭐, puis 2es, puis 3es, puis 4es places. Clément (trois 3es) et Kévin (une 3e, quatre 4es) : 6 pts, 0 ⭐, 0 2e chacun → Clément devant
    const eg = await A.p.evaluate(() => { const S0 = AVENT_SRV, L = (...n) => n.map((nom, i) => ({ nom, score: 100 - i }));
      AVENT_SRV = Object.assign({}, S0, { classements: { pile: L("Devlin", "Nicolas", "Clément", "Kévin"), boules: L("Devlin", "Nicolas", "Clément", "Kévin"), memory: L("Devlin", "Nicolas", "Clément", "Kévin"),
        cheminees: L("Devlin", "Nicolas", "Kévin"), flocons: L("Devlin", "Nicolas", "Théo", "Kévin") } });
      const P = courseRoiAvent(true).map(x => x.nom + ":" + x.pts + ":" + x.or + "/" + x.argent + "/" + x.bronze + "/" + x.quatre), E = courseRoiAvent().map(x => x.nom); AVENT_SRV = S0; return { P, E }; });
    ok(eg.P.indexOf("Clément:6:0/0/3/0") >= 0 && eg.P.indexOf("Kévin:6:0/0/1/4") === eg.P.indexOf("Clément:6:0/0/3/0") + 1 && eg.E.join() === eg.P.map(x => x.split(":")[0]).join(),   // 03/12 : plus de classement aux ⭐, tout le monde aux points
      "👑 à égalité de points, de ⭐ et de 2es : le plus de 3es places passe devant (Clément 3 × 3e avant Kévin 1 × 3e + 4 × 4e), puis les 4es ; le même ordre pour tous (plus de classement aux ⭐)", eg);
    ok(r.rec === 300 && r.manquee && !r.cadeaux.includes("Théo") && r.pts === 3 && r.jeuxP === 1 && r.jeuxE === 1 && r.li.some(x => /Théo \(toi\) 3 pts/.test(x)) && !A.err.length,
      "👑 même règle que la course au roi : 300 cadeaux sur l'appareil mais case 2 manquée → 0 point des cadeaux ; Théo n'a que la renne (2e = 3 pts)", r);
    await A.ctx.close(); }
  { const A = await page(b, { session: ADMIN, ouvertes: [1, 2, 3] }), a = await empreinte(A.p); await A.ctx.close();
    ok(a.jx && !A.err.length, "l'admin, mode admin éteint (03/12, Théo) : il voit déjà l'interrupteur 🏁 Bourse / 🎮 Jeux, 0 erreur JS", { jx: a.jx, err: A.err }); }
  { // 📊 la carte « Bientôt dans l'appli » (joueurs) : lisible clair / sombre, 360 et 390 px, présente dès le premier dessin, jamais chez l'admin, partie dès le 4/12/2026 (la date décide)
    for (const sombre of [false, true]) for (const w of [390, 360]) {
      const { ctx, p, err } = await page(b, { session: ADMIN, ouvertes: [1, 2], adminOn: true, ls: { "versus.vueJoueur": "1" }, sombre, dsf: 2 });
      await p.setViewportSize({ width: w, height: 800 }); await p.waitForTimeout(250);
      const r = await p.evaluate(() => { const t = document.querySelector("#v-trophees > .jx-teaser"); if (!t) return null; const R = t.getBoundingClientRect(), cs = getComputedStyle(t), bcs = getComputedStyle(t.querySelector("b"));
        const L = c => { const v = c.match(/[\d.]+/g).slice(0, 3).map(x => { x = x / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
        const ct = (f, g) => { const a = L(f), c = L(g); return Math.round((Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05) * 10) / 10; };
        return { w: Math.round(R.width), left: Math.round(R.left), right: Math.round(R.right), h: Math.round(R.height), ct: ct(cs.color, cs.backgroundColor), ctb: ct(bcs.color, cs.backgroundColor), anim: cs.animationName }; });
      const tag = " (" + (sombre ? "sombre" : "clair") + ", " + w + " px)";
      ok(r && r.left >= 0 && r.right <= w && r.h <= 90 && r.ct >= 4.5 && r.ctb >= 4.5 && r.anim === "none" && !err.length, "📊 carte « Bientôt » (admin en « vue joueur », comme un joueur la verra) : dans l'écran, discrète (≤ 90 px de haut), texte lisible (contraste ≥ 4,5:1), aucune animation, 0 erreur JS" + tag, { r, err });
      await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: DOSSIER + "/20-teaser-joueur-" + w + (sombre ? "-sombre" : "-clair") + ".png" });
      await ctx.close(); }
    // présente dès le premier dessin : posée dans le même lot de changements que le calendrier, et jamais à l'origine d'un saut
    const premier = async sans => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" }), p = await ctx.newPage(), err = [];
      p.on("pageerror", e => err.push(e.message)); await p.clock.setFixedTime(new Date("2026-12-03T10:00:00"));
      if (sans) await p.route("**/js/18-jeux.js*", r => r.fulfill({ contentType: "text/javascript", body: "" }));
      await p.route("https://script.google.com/**", async r => { const c = JSON.parse(r.request().postData() || "{}"), a = c.action || "", av = a === "avent" || a === "aventCase";
        await new Promise(f => setTimeout(f, av ? 1200 : ["tickets", "tresors", "mj", "semaine"].includes(a) ? 2500 : 300));
        r.fulfill({ contentType: "application/json", body: JSON.stringify(av ? avent("Théo", [1, 2]) : a === "tickets" ? { ok: true, ouvert: false } : a === "tresors" ? { ok: true, tresors: [], trouves: [], total: 0 } : a === "mj" || a === "semaine" ? { ok: true, ouvert: false } : donnees(ADMIN)) }).catch(() => {}); });
      await p.addInitScript(() => { for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
        localStorage.setItem("versus.avent", "[1,2]"); localStorage.setItem("versus.aventAuto", "20261203"); sessionStorage.setItem("versus.adminOn", "1"); localStorage.setItem("versus.vueJoueur", "1");
        window.__lot = 0; window.__av = -1; window.__tz = -1; window.__ls = [];
        new MutationObserver(l => { window.__lot++; l.forEach(m => m.addedNodes.forEach(n => { if (!n.classList) return; if (n.classList.contains("av-bloc") && window.__av < 0) window.__av = window.__lot; if (n.classList.contains("jx-teaser") && window.__tz < 0) window.__tz = window.__lot; })); }).observe(document, { childList: true, subtree: true });
        new PerformanceObserver(l => l.getEntries().forEach(e => window.__ls.push({ v: e.value, inp: e.hadRecentInput, tz: (e.sources || []).some(s => s.node && s.node.classList && s.node.classList.contains("jx-teaser")) }))).observe({ type: "layout-shift", buffered: true }); });
      await p.goto(URL + "#trophees"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(5000);
      const r = await p.evaluate(() => ({ av: window.__av, tz: window.__tz, cls: +window.__ls.filter(x => !x.inp).reduce((s, x) => s + x.v, 0).toFixed(4), parTeaser: window.__ls.filter(x => x.tz).length, n: document.querySelectorAll(".jx-teaser").length }));
      r.err = err; await ctx.close(); return r; };
    const P1 = await premier(false), P0 = await premier(true);
    ok(P1.n === 1 && P1.av > 0 && P1.tz === P1.av && P1.cls <= P0.cls + 0.001 && !P1.err.length, "📊 carte « Bientôt » (admin en « vue joueur ») présente dès le premier dessin du calendrier (même lot de changements), aucun saut de plus qu'avant (CLS " + P1.cls + " / avant " + P0.cls + ")", { P1, P0 });
    const SRC18 = fs.readFileSync(path.join(__dirname, "..", "js", "18-jeux.js"), "utf8");
    ok(SRC18.includes("const JX_TEASER_TOUS = true;"), "📊 JX_TEASER_TOUS = true : la carte « Bientôt » est ouverte à tous (Théo, 12/12/2026) ; elle ne se voit qu'avant l'ouverture de 🎮 Jeux (4/12/2026)");
    { const { ctx, p, err } = await page(b, { session: CLEMENT, ouvertes: [1, 2] }), a = await empreinte(p); await ctx.close();
      ok(a.teaser.n === 1 && a.teaser.apres && a.teaser.html === TEASER_HTML && !a.jx && !err.length, "📊 JX_TEASER_TOUS = true, le 3/12/2026 : un joueur (Clément) voit la carte, sous le calendrier, et rien d'autre de la maquette", a.teaser); }
    { // verrou REFERMÉ par le test (le réglage marche toujours) : un joueur ne voit pas la carte
      const { ctx, p, err } = await page(b, { session: CLEMENT, ouvertes: [1, 2], route: { "**/js/18-jeux.js*": SRC18.replace("const JX_TEASER_TOUS = true;", "const JX_TEASER_TOUS = false;") } }), a = await empreinte(p); await ctx.close();
      ok(a.teaser.n === 0 && !a.jx && !err.length, "📊 JX_TEASER_TOUS refermé par le test : un joueur ne voit pas la carte", a.teaser); }
    // 🗓️ JX_ADMIN_SEUL = false (ouvert à tous, Théo 12/12/2026) : la DATE décide seule. Le 3/12 : pas d'interrupteur pour un joueur ; dès le 4/12 : l'interrupteur, et la carte « Bientôt » a disparu d'elle-même
    for (const [quand, apres] of [["2026-12-03T22:30:00", false], ["2026-12-04T00:30:00", true], ["2026-12-12T10:00:00", true]]) {
      const { ctx, p, err } = await page(b, { session: CLEMENT, ouvertes: [1, 2], quand });
      const r = await p.evaluate(() => ({ tz: document.querySelectorAll(".jx-teaser").length, sw: !!document.querySelector(".jx-switch"), seul: JX_ADMIN_SEUL, actif: jxActif() }));
      ok(r.seul === false && r.sw === apres && r.actif === apres && r.tz === (apres ? 0 : 1) && !err.length, "📊 JX_ADMIN_SEUL = false, joueur, " + quand.slice(0, 16).replace("T", " ") + " : " + (apres ? "l'interrupteur 🏁 / 🎮 est là et la carte « Bientôt » a disparu d'elle-même" : "pas encore d'interrupteur (la date décide), la carte « Bientôt » est là"), r);
      await ctx.close(); } }
  ok(/const JX_ADMIN_SEUL = false, JX_POUR_TOUS = 20261204;/.test(fs.readFileSync(path.join(__dirname, "..", "js", "18-jeux.js"), "utf8")), "v22.09 (Théo, 04/12) : 🎮 Jeux ouvert à tous dès le 4/12/2026 (JX_POUR_TOUS), l'admin seul avant ; 12/12/2026 : plus de verrou, la date décide seule");
  // 2 → 5 · l'admin, mode allumé
  const CACHE = () => { const s = document.createElement("style"); s.id = "cap-cache"; s.textContent = ".tabbar, .topbar, header, .fab, .pastille-av { visibility: hidden !important; }"; document.head.appendChild(s); };
  const DECACHE = () => { const x = document.getElementById("cap-cache"); if (x) x.remove(); };
  const onglet = async (p, o) => { if (o === "archives") { await p.evaluate(() => document.querySelector("#v-trophees .jx-tabs [data-jxo='classement']").click()); await p.waitForTimeout(400);   // v22.06 : 📜 Mois passés, en bas du Classement
      await p.evaluate(() => document.querySelector("#v-trophees [data-jx-archv='1']").click()); await p.waitForTimeout(500); return; }
    await p.evaluate(o => document.querySelector("#v-trophees .jx-tabs [data-jxo='" + o + "']").click(), o); await p.waitForTimeout(500); };
  const bloc = async (p, sel, nom) => { await p.evaluate(CACHE);   // un bloc remplacé pendant la capture (mise à jour bloc par bloc arrivée à ce moment-là) : on le reprend
    for (let i = 0; i < 3; i++) { const e = await p.$(sel); if (!e) break; try { await e.screenshot({ path: DOSSIER + "/" + nom + ".png" }); break; } catch (x) { if (i === 2) throw x; await p.waitForTimeout(300); } }
    await p.evaluate(DECACHE); };
  for (const sombre of [false, true]) {
    const tag = sombre ? " (sombre)" : " (clair)", suf = sombre ? "-sombre" : "-clair";
    const { ctx, p, err } = await page(b, { session: ADMIN, ouvertes: [1, 2], adminOn: true, sombre, dsf: 2 });
    const s0 = await p.evaluate(() => { const v = document.querySelector("#v-trophees"), sw = v.querySelector(".jx-switch"), bl = v.querySelector(":scope > .av-bloc");
      return { sw: !!sw, btn: sw ? [...sw.querySelectorAll("button")].map(x => x.innerText.trim() + ":" + x.getAttribute("aria-pressed")) : [], cls: v.className, tabs: [...v.querySelectorAll(".pod-tabs button")].map(x => x.innerText.trim()),
        avent: bl ? getComputedStyle(bl).display : "absent", pas: !!(sw && !sw.querySelector(".jx-pas").hidden), avantSaison: !!(sw && v.querySelector(".saison") && (sw.compareDocumentPosition(v.querySelector(".saison")) & 4)) }; });
    ok(s0.sw && /Bourse:true/i.test(s0.btn[0]) && /Jeux:false/i.test(s0.btn[1]) && /jx-bourse/.test(s0.cls) && s0.tabs.some(t => /Course/i.test(t)) && s0.tabs.some(t => /Stand/i.test(t)) && s0.tabs.some(t => /Écurie/i.test(t)) && !s0.tabs.some(t => /Défis|Jouer|Archives/i.test(t)) && s0.avent === "none" && s0.avantSaison,
      "admin · « 🏁 Bourse / 🎮 Jeux » en haut, Bourse par défaut : Course, Stand, Écurie (rien de 2027 ; Trophées « à venir »), le calendrier n'est plus sur la page Course" + tag, s0);
    ok(s0.pas, "pastille sur « 🎮 Jeux » : la case du 3 attend" + tag, s0);
    await p.click(".jx-switch [data-jx='jeux']"); await p.waitForTimeout(600);
    // 🗂️ 🎮 Jouer (par défaut) : les 4 sous-onglets, puis le calendrier ; ni roi ni stats
    const s1 = await p.evaluate(() => { const v = document.querySelector("#v-trophees"), y = e => e ? e.getBoundingClientRect().top : -1, bl = v.querySelector(":scope > .av-bloc"), st = v.querySelector(".jx-stats"), tb = v.querySelector(".jx-tabs");
      return { cls: v.className, saison: !!v.querySelector(".saison, #gp-piste"), ordre: y(v.querySelector(".jx-switch")) < y(tb) && y(tb) < y(bl), avent: bl ? getComputedStyle(bl).display : "absent", mode: localStorage.getItem("versus.podMode"),
        tabs: tb ? [...tb.querySelectorAll("button")].map(x => x.innerText.replace(/\s+/g, " ").trim() + ":" + x.getAttribute("aria-pressed")) : [], vide: !st.children.length && getComputedStyle(st).display === "none", tresor: !!v.querySelector(".jx-tresor"),
        h: tb ? Math.round(tb.getBoundingClientRect().height) : 0, pod: tb && v.querySelector(".saison .pod-tabs") === null && getComputedStyle(tb.querySelector("button")).borderRadius }; });
    ok(/jx-jeux/.test(s1.cls) && /jxo-jouer/.test(s1.cls) && !s1.saison && s1.ordre && s1.avent !== "none" && s1.mode === "jeux" && s1.vide, "🎮 Jeux : l'interrupteur, puis les sous-onglets, puis le calendrier ; plus de piste ni d'onglets de bourse ; 🎮 Jouer ne montre ni roi ni stats" + tag, s1);
    ok(!(await p.evaluate(() => document.querySelectorAll(".jx-teaser").length)), "📊 la maquette de l'admin n'a pas la carte « Bientôt » (il voit déjà tout)" + tag);
    ok(s1.tabs.join("|").toLowerCase() === "🎮 jouer:true|🏆 classement:false|📊 stats:false|🎖️ butin:false" && s1.h >= 44 && s1.h <= 70 && s1.pod === "14px",
      "🗂️ 4 sous-onglets « 🎮 Jouer · 🏆 Classement · 📊 Stats · 🎖️ Butin » (v22.07), Jouer par défaut, même dessin que Course · Stand · Écurie (tuiles arrondies)" + tag, s1);
    await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: DOSSIER + "/01-jouer" + suf + ".png" });
    const cal = await p.evaluate(() => { const bl = document.querySelector("#v-trophees > .av-bloc"), l = bl && bl.querySelector(".av-roiligne");
      return { ligne: l ? l.innerText.replace(/\s+/g, " ").trim() : "", exp: l ? l.getAttribute("aria-expanded") : "absent", vert: !!document.querySelector(".av-roicarte"), aria: l ? l.getAttribute("aria-label") : "" }; });
    ok(/^🎅 Roi de Noël : tu es 3e · voir ›?$/.test(cal.ligne) && cal.exp === null && !cal.vert && /aux points/.test(cal.aria), "calendrier (🎮 Jouer) : « 👑 Roi de Noël : tu es 3e · voir », plus de bloc vert « course au roi »" + tag, cal);
    await p.click("#v-trophees .av-bloc .av-q"); await p.waitForTimeout(300);
    const aide = await p.evaluate(() => (document.querySelector("#v-trophees .av-aide") || {}).innerText || "");
    ok(/aux points, par jeu 1er 5 · 2e 3 · 3e 2 · 4e 1 · à égalité le plus de ⭐ \(1res places\), puis de 2es, de 3es, de 4es places, puis le premier arrivé · seuls les jeux des cases ouvertes le jour même comptent/.test(aide) && !/le plus de ⭐ \(1res places\), à égalité/.test(aide), "règles du calendrier (?) : le roi aux points (5·3·2·1, à égalité ⭐ puis 2es, cases ouvertes le jour même)" + tag, aide);
    await p.click("#v-trophees .av-bloc .av-q"); await p.waitForTimeout(200);
    // la ligne du roi du calendrier mène à 🏆 Classement
    await p.click("#v-trophees .av-roiligne"); await p.waitForTimeout(900);
    const va = await p.evaluate(() => { const r = document.querySelector(".jx-roi"), b = r && r.getBoundingClientRect(); return { top: b ? Math.round(b.top) : -1, vert: !!document.querySelector(".av-roicarte"), y: Math.round(scrollY), focus: document.activeElement && document.activeElement.closest(".jx-roi") ? 1 : 0, o: localStorage.getItem("versus.jxOnglet"), cal: getComputedStyle(document.querySelector("#v-trophees > .av-bloc")).display }; });
    ok(va.top >= 0 && va.top < 200 && !va.vert && va.focus && va.o === "classement" && va.cal === "none", "un toucher sur la ligne du roi : 🏆 Classement s'ouvre, au classement du roi (aucun bloc vert ; le calendrier reste dans 🎮 Jouer)" + tag, va);
    // 🏆 Classement : le roi aux points, puis qui mène chaque jeu, avec la médaille de chacun
    const t = await p.evaluate(() => { const x = [...document.querySelectorAll(".jx-stats .jxs, .jx-stats .jx-et, .jx-stats .jx-feu")]; x.forEach(e => e.style.display = "none");   /* 🔁⏱️ (06/12) + sans la ligne grise des essais et du temps */ const r = document.querySelector(".jx-stats").innerText; x.forEach(e => e.style.display = ""); return r; });   /* v22.08 : sans l'aperçu admin 🎮 (tsaison-jeux.js) */
    ok(/Le roi des jeux de Noël[\s\S]*aux points/.test(t) && /Kévin\s*7 pts\s*⭐ 1[\s\S]*Clément\s*7 pts\s*⭐ 1[\s\S]*Théo \(toi\)\s*6 pts[\s\S]*Devlin\s*2 pts[\s\S]*Nicolas\s*0 pt(?!s)/.test(t) && /5·3·2·1 pts par jeu · égalité : ⭐ puis 2es, 3es, 4es places/.test(t) && !/1er 5 pts · 2e 3/.test(t),
      "👑 roi AUX POINTS : Kévin 7, Clément 7 (⭐ en vitrine), Théo 6 sans aucune 1re place, Devlin 2, Nicolas 0 ; une ligne courte de règle, le détail derrière le « ? »" + tag, t.slice(0, 400));
    await p.click(".jx-roi .jx-q"); await p.waitForTimeout(150);
    const rq = await p.evaluate(() => ({ exp: document.querySelector(".jx-roi .jx-q").getAttribute("aria-expanded"), t: document.querySelector(".jx-stats").innerText, focus: document.activeElement === document.querySelector(".jx-roi .jx-q"), court: /5·3·2·1 pts par jeu · égalité/.test(document.querySelector(".jx-roi").innerText) }));
    ok(rq.exp === "true" && rq.focus && !rq.court && /1er 5 pts · 2e 3 · 3e 2 · 4e 1/.test(rq.t) && /puis le premier arrivé à son dernier record/.test(rq.t) && /trophée de vitrine/.test(rq.t), "👑 le « ? » déplie les règles (dernière égalité : le premier arrivé) et la ligne courte disparaît (pas en double) ; aria-expanded, le bouton garde le focus" + tag, rq.t.slice(0, 900));
    await bloc(p, ".jx-roi", "05b-roi-regles" + suf);
    { const t = rq.t;
    ok(/Ton rang : 3e sur 5 · 6 pts/.test(t) && /À égalité : le plus de ⭐, puis de 2es, de 3es, de 4es places/.test(t) && /Seuls les jeux des cases ouvertes le jour même comptent/.test(t) && /plaque Roi de Noël 2026/.test(t),
      "👑 UN SEUL classement du roi (aux points) : ton rang, la règle (⭐ puis 2es, cases ouvertes le jour même), le gain" + tag, t.slice(0, 700)); }
    await p.click(".jx-roi .jx-q"); await p.waitForTimeout(150);
    ok(await p.evaluate(() => document.querySelector(".jx-roi .jx-q").getAttribute("aria-expanded") === "false" && document.getElementById("jx-regles").hidden && /5·3·2·1 pts par jeu · égalité/.test(document.querySelector(".jx-roi").innerText)), "👑 un 2e toucher sur « ? » replie les règles (la ligne courte revient)" + tag);
    { const lb = await p.evaluate(() => { const b = document.querySelector(".jx-roi .jx-vcourbe"), r = b && b.getBoundingClientRect(); return b ? { t: b.innerText.replace(/\s+/g, " ").trim(), h: r.height, l: r.left, r: r.right, w: innerWidth } : null; });
      ok(lb && /Voir la course au roi, jour par jour/.test(lb.t) && lb.h >= 40 && lb.l >= 0 && lb.r <= lb.w, "📈 sous le classement du roi : le lien « Voir la course au roi, jour par jour › » (≥ 40 px, dans l'écran)" + tag, lb);
      await bloc(p, ".jx-roi", "06b-lien-courbe" + suf);
      await p.click(".jx-roi .jx-vcourbe"); await p.waitForTimeout(700);
      // (05/12/2026) au-dessus du roi de Noël, l'aperçu 2027 de l'admin est plus long (courbe + 6 mois inventés) : le défilement doux met plus de 0,7 s ; on attend qu'il s'arrête (3 s au plus)
      await p.waitForFunction(() => { const y = scrollY, ok = window.__yAv === y; window.__yAv = y; return ok; }, null, { polling: 150, timeout: 3000 }).catch(() => {});
      const vc = await p.evaluate(() => { const g = document.querySelector('[data-jxb="g-roi"]'), r = g && g.getBoundingClientRect(); return { o: jxOnglet(), g: !!g, top: r ? Math.round(r.top) : -1, focus: !!g && g.contains(document.activeElement), tab: (document.querySelector('.jx-tabs [data-jxo="stats"]') || {}).ariaPressed }; });
      ok(vc.o === "stats" && vc.g && vc.top >= -5 && vc.top < 300 && vc.tab === "true", "📈 un toucher sur le lien : 📊 Stats s'ouvre, à la courbe du roi (en haut de l'écran)" + tag, vc);
      await p.evaluate(() => { jxAllerOnglet("classement", document.querySelector('.jx-tabs [data-jxo="classement"]')); scrollTo(0, 0); }); await p.waitForTimeout(300); }
    const mn = await p.evaluate(() => [...document.querySelectorAll(".jx-menent .jx-mn")].map(x => ({ jeu: x.querySelector(".jx-rn").innerText, cases: [...x.querySelectorAll(".jx-pc")].map(c => c.innerText.replace(/\s+/g, " ").trim()), moi: [...x.querySelectorAll(".jx-pc.moi")].map(c => c.innerText.replace(/\s+/g, " ").trim()),
      toi: (x.querySelector(".jx-ptoi") || {}).innerText || "", chips: x.querySelectorAll(".jx-chip, .jx-qui").length, h: Math.round(x.getBoundingClientRect().height) })));
    const leg = await p.evaluate(() => document.querySelector(".jx-menent").innerText);
    ok(mn.length === 2 && mn[0].cases.join("|") === "🥇 Kévin 212 5 pts|🥈 Théo 175 3 pts|🥉 Clément 160 2 pts|4e Devlin 88 1 pt" && mn[0].moi.join() === "🥈 Théo 175 3 pts" && !mn[0].toi &&
      mn[1].cases.join("|") === "🥇 Clément 34 5 pts|🥈 Théo 31 3 pts|🥉 Kévin 27 2 pts|4e Devlin 16 1 pt" && /Qui mène chaque jeu/.test(t),
      "🏆 « qui mène chaque jeu » = un mini-podium par jeu : 🥇 Kévin 212 · 5 pts, 🥈 Théo 175 · 3 pts, 🥉 Clément 160 · 2 pts, 4e Devlin 88 · 1 pt (ma case surlignée)" + tag, mn);
    ok(mn.every(x => !x.chips) && !/Bien joué|Très bien|Légende/.test(leg), "🏆 plus de pastilles de paliers ni de légende des paliers dans Classement : ici 🥇🥈🥉 = des places" + tag, leg);
    const toi = await p.evaluate(() => { const l = classementJeuAvent("cadeaux"), d = document.createElement("ul"), lire = n => { d.innerHTML = htmlPodiumJeu("cadeaux", l, n); return (d.querySelector(".jx-ptoi") || {}).textContent || ""; };
      return [lire("Nicolas"), lire("Zoé"), lire("Kévin"), lire("Devlin")]; });
    ok(toi.join("|") === "toi : 5e · 0 pt|toi : pas encore joué · 0 pt||", "🏆 hors des 4 premiers, ta ligne en dessous : « toi : 5e · 0 pt » (ou « pas encore joué ») ; dans les 4 : pas de ligne en plus" + tag, toi);
    ok(!/€|PEA|portefeuille|assurance|2027|pile de cadeaux|memory|Les biscuits/i.test(t), "aucun montant, aucune donnée de bourse, rien de 2027, aucun jeu d'une case à venir" + tag, t.match(/€|PEA|portefeuille|assurance|2027|pile de cadeaux|memory|Les biscuits/i));
    await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: DOSSIER + "/02-classement" + suf + ".png" });
    await bloc(p, ".jx-menent", "03-classement-qui-mene" + suf);
    await p.setViewportSize({ width: 360, height: 800 }); await p.waitForTimeout(250);
    const c360 = await p.evaluate(() => ({ d: [...document.querySelectorAll(".jx-menent *")].filter(e => { const r = e.getBoundingClientRect(), q = e.closest(".jx-pc"); return r.width && (r.right > innerWidth + 1 || (q && r.right > q.getBoundingClientRect().right + 1)); }).length,
      coupe: [...document.querySelectorAll(".jx-menent .jx-pn")].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent) }));
    ok(!c360.d && !c360.coupe.length, "📱 360 px : les mini-podiums tiennent (2 colonnes), aucun nom coupé" + tag, c360);
    await bloc(p, ".jx-menent", "03b-classement-qui-mene-360" + suf);
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(250);
    // 📊 Stats
    await onglet(p, "stats"); await p.waitForTimeout(500);
    const kp = await p.evaluate(() => { const st = document.querySelector(".jx-stats"), v = st.querySelector(".jx-ved"), k = st.querySelector(".jx-kpi"), r = k ? k.getBoundingClientRect() : {}, rv = v ? v.getBoundingClientRect() : {};
      const fams = k ? [...k.querySelectorAll(".jx-fam")].map(f => { const ks = f.querySelector(".jx-kpis"), R = ks.getBoundingClientRect(), T = [...ks.querySelectorAll(".jx-k")];
        return { titre: f.querySelector(".jx-fh").innerText.replace(/\s+/g, " ").trim(), tuiles: T.map(x => x.innerText.replace(/\s+/g, " ").trim()), cles: T.map(x => x.dataset.jxk),
          rangs: new Set(T.map(x => Math.round(x.getBoundingClientRect().top))).size, visibles: T.filter(x => { const b = x.getBoundingClientRect(); return b.left >= R.left - 1 && b.right <= R.right + 1; }).length,
          defile: ks.scrollWidth > ks.clientWidth + 10, h: Math.round(f.getBoundingClientRect().height) }; }) : [];
      return { ordre: !!(v && v.previousElementSibling && v.previousElementSibling.classList.contains("jx-sh") && v.nextElementSibling === k), h: Math.round(r.height || 0), hv: Math.round(rv.height || 0),
        roi: !!st.querySelector(".jx-roi"), vieux: !!st.querySelector(".jx-groupe, .jx-tuiles, .jx-ec"), t: st.innerText, fams, ved: v ? { k: v.dataset.jxv, t: v.innerText.replace(/\s+/g, " ").trim(), aria: v.getAttribute("aria-label") } : null }; });
    const T = kp.fams.map(f => f.tuiles.join(" | ")).join(" || "), cles = [].concat(...kp.fams.map(f => f.cles));
    ok(kp.ordre && !kp.roi && !kp.vieux && !/Toi face au 1er/.test(kp.t) && kp.hv === 66 && kp.h > 0 && kp.h <= 420,
      "📊 Stats : en haut, la carte « ⭐ Stat du jour » compacte (66 px), puis les tuiles par famille (≤ 420 px en tout) ; le roi est dans 🏆 Classement" + tag, { hv: kp.hv, h: kp.h, ordre: kp.ordre });
    // ⭐ la vedette : un événement du jour passe devant (ici le plus gros bond du jour, personne n'a battu de record cette nuit), jamais répétée dans les tuiles
    ok(kp.ved && kp.ved.k === "bond" && /^🏃 ⭐ Stat du jour Devlin : record \+120\s% aujourd'hui 🎁 Les cadeaux du traîneau : de 40 à 88 cadeaux$/i.test(kp.ved.t) && /^Stat du jour : Devlin : record \+120\s% aujourd'hui\. /.test(kp.ved.aria) && !cles.includes("bond"),
      "⭐ la stat du jour en grand, avec sa phrase entière : « 🏃 Devlin : record +120 % aujourd'hui · 🎁 Les cadeaux du traîneau : de 40 à 88 cadeaux » (le bond du jour), et la tuile 🏃 n'est pas répétée" + tag, { ved: kp.ved, cles });
    ok(kp.fams.map(f => f.titre.toLowerCase()).join("|") === "🏅 exploits|🕐 habitudes|🎁 la bande|🎮 par jeu" && kp.fams.every(f => f.rangs === 1),
      "les 4 familles, dans l'ordre, une rangée chacune avec son petit titre : 🏅 Exploits · 🕐 Habitudes · 🎁 La bande · 🎮 Par jeu" + tag, kp.fams.map(f => f.titre + " " + f.rangs));
    ok(kp.fams[0].cles.join() === "prog,premier,nuit,acharne" && kp.fams[1].cles.join() === "tot,serie,tard" && kp.fams[2].cles.join() === "parties,accroche" && kp.fams[3].cles.join() === "g-renne,g-cadeaux" &&
      /📈 \+158\s% Théo · 🦌/.test(T) && /🦉 à 1 h 05 Devlin/.test(T) && /🌅 à 6 h 42 Théo/.test(T) && /🌙 à 23 h 58 Devlin/.test(T) && /🔥 3 jours Théo/.test(T) && /✋ 23 essais Kévin/.test(T) && /🎮 90 parties/.test(T) && /🎁 4\s?321 cadeaux/.test(T) && /🦌 612 trouvés/.test(T),
      "chaque stat dans sa famille : 🏅 📈 +158 % Théo · 🦌 (l'icône du jeu), 🦉 à 1 h 05 Devlin · 🕐 🌅 à 6 h 42 Théo, 🌙 à 23 h 58 Devlin, 🎯 du premier coup, 🔥 3 jours, ✋ Kévin 23 essais · 🎁 🎮 90 parties, 🔁 le jeu qui accroche · 🎮 Par jeu, le plus récent d'abord : 🦌 612 trouvés, 🎁 4 321 cadeaux" + tag, T);
    ok(kp.fams.every(f => f.visibles === f.tuiles.length && !f.defile && f.rangs === 1 && f.tuiles.length <= 4),
      "(Théo, 03/12) TOUTES les tuiles d'un coup, sans glisser : une rangée par famille, 4 au plus" + tag, kp.fams.map(f => f.visibles + "/" + f.tuiles.length + (f.defile ? " défile" : "")));
    { const c = await p.evaluate(() => [...document.querySelectorAll(".jx-kpi .jx-k b, .jx-kpi .jx-k small")].filter(x => x.scrollWidth > x.clientWidth + 1).map(x => x.textContent));
      ok(!c.length && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "aucun texte de tuile coupé (« … »), la page ne déborde pas de côté" + tag, c); }
    { const h = await p.evaluate(() => { const S = JSON.parse(JSON.stringify(AVENT_SRV)); S.heures.Devlin.tard = "01:20"; const X = jxDonnees(); return jxTuiles(S, X.C, X.joues).map(t => t.k); });
      ok(!h.includes("tard") && h.includes("nuit"), "🌙 noctambule à 1 h 20 alors que 🦉 existe : pas de 2e tuile « la nuit » qu'on confondrait (relecture jeu-joueur)" + tag, h); }
    // 🦉 le record de nuit : le plus impressionnant au palier 🥈 de son jeu (16 trouvés au renne = 0,53 × 🥈, plus fort que 88 cadeaux = 0,50 × 🥈)
    await p.evaluate(() => document.querySelector(".jx-kpi .jx-k[data-jxk='nuit']").click()); await p.waitForTimeout(150);
    const nu = await p.evaluate(() => ({ t: document.querySelector(".jx-kpi-t").innerText, pr: document.querySelector(".jx-k[data-jxk='nuit']").getAttribute("aria-pressed"), f: document.activeElement && document.activeElement.dataset.jxk }));
    ok(nu.pr === "true" && nu.f === "nuit" && nu.t === "🦉 Record de nuit : Devlin, 16 trouvés à 1 h 05 (« Le renne pas comme les autres » 🦌, heure de Paris).",
      "🦉 tuile « Record de nuit » : le plus impressionnant au palier 🥈 (16 trouvés au renne bat 88 cadeaux), sa phrase entière au toucher" + tag, nu);
    await p.evaluate(() => scrollTo(0, 0)); await bloc(p, ".jx-kpi", "34-tuile-nuit-phrase" + suf);
    await p.evaluate(() => document.querySelector(".jx-kpi .jx-k[data-jxk='nuit']").click()); await p.waitForTimeout(100);
    // ⭐ stable et la même pour tout le monde : redessinée, ou vue par un autre pilote, c'est la même ; jamais une stat de « moi » seul
    const st = await p.evaluate(() => { const z = document.querySelector(".jx-stats"), lire = () => z.querySelector(".jx-ved").innerText, a = lire(); z._h = ""; jxPatch(z, htmlJeuxOnglet()); const b = lire();
      const m0 = window.moiVrai; window.moiVrai = () => "Kévin"; z._h = ""; jxPatch(z, htmlJeuxOnglet()); const c = lire(); window.moiVrai = m0; z._h = ""; jxPatch(z, htmlJeuxOnglet()); return { a, b, c }; });
    ok(st.a === st.b && st.a === st.c, "⭐ la stat du jour est stable (redessinée : la même) et la même pour tout le monde (vue par Kévin : la même)" + tag, st);
    // 👑 🥇 (Théo, 04/12 : une 4e tuile) le roi des jeux (1er du plus de jeux) et les médailles d'or de la bande
    const r4 = await p.evaluate(() => { const X = jxDonnees(), C = JSON.parse(JSON.stringify(X.C)), j = X.joues;
      const sans = jxTuiles(X.S, X.C, j).filter(t => t.k === "roi" || t.k === "or").map(t => t.k);
      j.forEach(g => { const i = C[g].findIndex(x => x.nom === "Kévin"); if (i > 0) C[g].unshift(C[g].splice(i, 1)[0]); C[g][0] = Object.assign({}, C[g][0], { score: JEUX_AVENT[g].bas ? PALIERS_NOEL[g][2] : PALIERS_NOEL[g][2] + 1 }); });
      const T = jxTuiles(X.S, C, j), r = T.find(t => t.k === "roi"), o = T.find(t => t.k === "or"); return { sans, r: r && [r.v, r.lab, r.fam, r.txt], o: o && [o.v, o.lab, o.fam] }; });
    ok(r4.r && r4.r[0] === "2 × 1er" && r4.r[1] === "Kévin" && r4.r[2] === "exploits" && /1er de 2 jeux sur 2/.test(r4.r[3]) && r4.o && r4.o[0] === "2" && r4.o[1] === "médailles d'or" && r4.o[2] === "bande",
      "👑 le roi des jeux (Kévin, « 2 × 1er », dans Exploits) et 🥇 « 2 médailles d'or » (dans La bande) dès qu'ils existent" + tag, r4);
    { const j0 = await p.evaluate(() => { const D0 = window.jxDonnees; window.__D0 = D0; window.jxDonnees = () => { const X = D0(), C = JSON.parse(JSON.stringify(X.C));
        X.joues.forEach(g => { const i = C[g].findIndex(x => x.nom === "Kévin"); if (i > 0) C[g].unshift(C[g].splice(i, 1)[0]); C[g][0] = Object.assign({}, C[g][0], { score: JEUX_AVENT[g].bas ? PALIERS_NOEL[g][2] : PALIERS_NOEL[g][2] + 1 }); });
        return Object.assign({}, X, { C }); }; const z = document.querySelector(".jx-stats"); z._h = ""; jxPatch(z, htmlJeuxOnglet()); scrollTo(0, 0); return 1; });
      await bloc(p, ".jx-kpi", "36-quatre-par-rangee" + suf);
      await p.evaluate(() => { window.jxDonnees = window.__D0; const z = document.querySelector(".jx-stats"); z._h = ""; jxPatch(z, htmlJeuxOnglet()); }); }
    // ⭐ à défaut d'événement du jour : une stat du mois qui tourne chaque jour (même jour = même choix), jamais négative, jamais « ta série »
    const rot = await p.evaluate(() => { const X = jxDonnees(), H0 = JX_HISTO.h; JX_HISTO.h = null;
      const jour = d => { const S = Object.assign({}, X.S, { aujourdhui: 20261200 + d }), T = jxTuiles(S, X.C, X.joues), V = jxVedette(S, X.C, X.joues, T); return V ? V.k + ":" + V.t : "—"; };
      const L = [3, 4, 5, 6, 7, 8, 9, 10, 11].map(jour), L2 = [3, 4, 5, 6, 7, 8, 9, 10, 11].map(jour); JX_HISTO.h = H0; return { L, meme: L.join() === L2.join() }; });
    ok(rot.meme && new Set(rot.L).size >= 6 && rot.L.every(x => /^(nuit|prog|serie|tot|tard|acharne|g-\w+|parties|roi|or|premier|accroche):/.test(x)) && rot.L[0] === "tot:Théo, le lève-tôt : un record à 6 h 42" && rot.L[1] === "tard:Devlin, le noctambule : un record à 23 h 58" && !rot.L.some(x => /Ta série|-\d/.test(x)),
      "⭐ sans événement du jour : une stat du mois qui tourne chaque jour (le 3 : 🌅 lève-tôt, le 4 : 🌙 noctambule…), même jour = même choix, jamais négative" + tag, rot.L);
    // une famille vide disparaît (ici aucun exploit : ni bond, ni progression, ni record de nuit, ni acharné) ; les autres restent
    const vide = await p.evaluate(() => { const z = document.querySelector(".jx-stats"), S0 = AVENT_SRV, H0 = JX_HISTO.h, S = JSON.parse(JSON.stringify(S0));
      delete S.nuit; Object.values(S.classements).forEach(l => l.forEach(x => { delete x.premier; delete x.depuis; delete x.essais; })); AVENT_SRV = S; JX_HISTO.h = null; const cj = classementJeuAvent; classementJeuAvent = j => cj(j).map(x => Object.assign({}, x, { essais: 0 })); jxPatch(z, htmlJeuxOnglet()); classementJeuAvent = cj;
      const r = { fams: [...z.querySelectorAll(".jx-fam")].map(f => f.dataset.jxb), ved: z.querySelector(".jx-ved").dataset.jxv, cles: [...z.querySelectorAll(".jx-k")].map(x => x.dataset.jxk) };
      AVENT_SRV = S0; JX_HISTO.h = H0; jxPatch(z, htmlJeuxOnglet()); r.apres = [...z.querySelectorAll(".jx-fam")].length; return r; });
    ok(vide.fams.join() === "fam-habitudes,fam-bande,fam-jeux" && vide.ved && !vide.cles.includes(vide.ved) && vide.apres === 4, "une famille vide disparaît (aucun exploit → plus de « 🏅 Exploits »), les 3 autres restent ; la vedette n'est toujours pas répétée" + tag, vide);
    const bp = await p.evaluate(() => { const H = JX_HISTO.h.courant, s0 = JSON.parse(JSON.stringify(H.jeux.renne.s)); H.jeux.renne.s = { Théo: [null, 30, 31], Kévin: [null, 25, 27], Clément: [null, 10, 34] };
      const X = jxDonnees(), r = jxBond(AVENT_SRV, X.C, X.joues); H.jeux.renne.s = s0; return r ? r.txt + " ‖ " + r.ved.s : ""; });
    ok(/Clément, de 10 trouvés à 34 trouvés \(\+240\s%\) à « Le renne pas comme les autres » 🦌, 2 places gagnées \(3e → 1er\)\. ‖ 🦌 Le renne pas comme les autres : de 10 à 34 trouvés · 2 places gagnées$/.test(bp), "🏃 avec des places gagnées, la phrase le dit : « 2 places gagnées (3e → 1er) » (tuile et vedette)" + tag, bp);
    const eg = await p.evaluate(() => { const H = JX_HISTO.h.courant, s0 = JSON.parse(JSON.stringify(H.jeux.renne.s)); H.jeux.renne.s = { Théo: [null, 10, 31], Kévin: [10, 10, 27], Clément: [null, 10, 34] };
      const X = jxDonnees(), r = jxBond(AVENT_SRV, X.C, X.joues); H.jeux.renne.s = s0; return r ? r.txt : ""; });
    ok(/Clément, de 10 trouvés à 34 trouvés \(\+240\s%\) à « Le renne pas comme les autres » 🦌, 1 place gagnée \(2e → 1er\)\./.test(eg), "🏃 égalité hier soir (10 chacun) : Kévin, arrivé à 10 un jour plus tôt, était devant ; Clément et Théo, arrivés le même jour, jamais une place de trop (« 1 place gagnée (2e → 1er) »)" + tag, eg);
    const fixe = await p.evaluate(() => { const d = document.createElement("section"); d.className = "jx-stats"; d.innerHTML = htmlTuilesJeux(Array.from({ length: 20 }, (_, i) => ({ k: "x" + i, ico: "🎁", v: "12 345", lab: "cadeaux", txt: "phrase " + i, fam: ["exploits", "habitudes", "bande", "jeux"][i % 4] })));
      document.querySelector(".jx-page").appendChild(d); const F = [...d.querySelectorAll(".jx-fam")].map(f => { const k = f.querySelector(".jx-kpis"); return { h: Math.round(f.getBoundingClientRect().height), defile: k.scrollWidth > k.clientWidth + 10, rangs: new Set([...k.children].map(x => Math.round(x.getBoundingClientRect().top))).size, n: k.children.length, plus: (f.querySelector(".jx-kvoir") || {}).textContent }; });
      const r = { h: Math.round(d.querySelector(".jx-kpi").getBoundingClientRect().height), F }; d.remove(); return r; });
    ok(fixe.h === kp.h && fixe.F.every(f => f.h === kp.fams[0].h && !f.defile && f.rangs === 1 && f.n === 4) && fixe.F.slice(0, 3).every(f => !f.plus) && fixe.F[3].plus === "Voir l'autre ▾", "taille fixe quel que soit le nombre de stats : 20 tuiles = même hauteur, une rangée de 4 par famille ; 4 au plus (le reste en réserve), seul 🎮 Par jeu a « Voir l'autre ▾ » (Théo, 04/12)" + tag, { fixe, h: kp.h });
    { // 🎮 (Théo, 03/12) « Voir plus » : 4 tuiles, puis toute la famille en rangées de 4, et « Réduire » la replie
      const vp = await p.evaluate(() => { const T = Array.from({ length: 7 }, (_, i) => ({ k: "j" + i, ico: "🎁", v: String(i), lab: "jeu " + i, txt: "jeu " + i, fam: "jeux" })), lire = () => { const d = document.createElement("section"); d.className = "jx-stats"; d.innerHTML = htmlTuilesJeux(T);
          document.querySelector(".jx-page").appendChild(d); const k = d.querySelector('[data-jxb="fam-jeux"] .jx-kpis'), v = d.querySelector(".jx-kvoir");
          const r = { n: k.children.length, rangs: new Set([...k.children].map(x => Math.round(x.getBoundingClientRect().top))).size, v: v && v.textContent, ex: v && v.getAttribute("aria-expanded"), defile: k.scrollWidth > k.clientWidth + 2 }; d.remove(); return r; };
        const a = lire(); JX_KPI.plus.jeux = true; const b = lire(); JX_KPI.plus.jeux = false;
        const z = document.querySelector(".jx-stats"), bt = document.createElement("button"); bt.dataset.jxPlus = "jeux"; z.appendChild(bt); bt.click(); const c = JX_KPI.plus.jeux === true; JX_KPI.plus.jeux = false; jxPatch(z, htmlJeuxOnglet());
        return { a, b, c }; });
      ok(vp.a.n === 4 && vp.a.rangs === 1 && vp.a.v === "Voir les 3 autres ▾" && vp.a.ex === "false" && vp.b.n === 7 && vp.b.rangs === 2 && vp.b.v === "Réduire ▴" && vp.b.ex === "true" && !vp.b.defile && vp.c,
        "🎮 « Voir les 3 autres ▾ » : 4 tuiles, puis les 7 en 2 rangées de 4 (sans glisser), « Réduire ▴ » ; le toucher déplie bien" + tag, vp); }
    { // 📸 démo « Par jeu » avec 6 jeux (plus tard dans le mois) : replié puis déplié (captures seulement)
      await p.evaluate(() => { const z = document.querySelector(".jx-stats"); window._jxT = jxTuiles; jxTuiles = (...a) => { const T = window._jxT(...a), i = T.findIndex(t => t.fam === "jeux");
          const plus = [["feux", "🚦", "182 ms", "Clément"], ["bonshommes", "⛄", "8,4 s", "Kévin"], ["memory", "🔮", "21,7 s", "Théo"], ["x4", "🧩", "57", "puzzles"]].map(([k, ico, v, lab]) => ({ k: "demo-" + k, ico, v, lab, fam: "jeux", tous: true, txt: ico + " démo" }));
          T.splice(i, 0, ...plus); return T; }; jxPatch(z, htmlJeuxOnglet()); });
      await p.waitForTimeout(200); await bloc(p, '[data-jxb="kpi"]', "34-par-jeu-replie" + suf);
      await p.evaluate(() => { JX_KPI.plus.jeux = true; jxPatch(document.querySelector(".jx-stats"), htmlJeuxOnglet()); }); await p.waitForTimeout(200); await bloc(p, '[data-jxb="kpi"]', "35-par-jeu-deplie" + suf);
      await p.evaluate(() => { JX_KPI.plus.jeux = false; jxTuiles = window._jxT; jxPatch(document.querySelector(".jx-stats"), htmlJeuxOnglet()); }); }
    await p.evaluate(() => scrollTo(0, 0)); await bloc(p, ".jx-stats", "30-stats-familles" + suf);
    await p.evaluate(CACHE); await p.screenshot({ path: DOSSIER + "/31-stats-haut" + suf + ".png" }); await p.evaluate(DECACHE);
    await p.setViewportSize({ width: 360, height: 800 }); await p.waitForTimeout(300);
    const s360 = await p.evaluate(() => ({ d: [...document.querySelectorAll(".jx-ved, .jx-ved *, .jx-fam, .jx-fh, .jx-kpi-t")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).map(e => e.className),
      vt: (() => { const e = document.querySelector(".jx-ved-t"), s = document.querySelector(".jx-ved-s"), c = document.querySelector(".jx-ved"), R = c.getBoundingClientRect(), r = e.getBoundingClientRect();   // la phrase entière : rien de coupé, rien hors de la carte
        return e.scrollWidth <= e.clientWidth + 1 && s.scrollWidth <= s.clientWidth + 1 && r.top >= R.top && r.bottom <= R.bottom ? true : [e.scrollHeight, e.clientHeight, s.scrollWidth, s.clientWidth, e.textContent]; })(), hv: Math.round(document.querySelector(".jx-ved").getBoundingClientRect().height),
      vis: [...document.querySelectorAll(".jx-fam[data-jxb=fam-bande] .jx-k")].filter(x => { const b = x.getBoundingClientRect(), R = x.parentNode.getBoundingClientRect(); return b.left >= R.left - 1 && b.right <= R.right + 1; }).length,
      coupe: [...document.querySelectorAll(".jx-k b")].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent) }));
    ok(!s360.d.length && s360.vt === true && s360.hv === 66 && s360.vis === 2 && !s360.coupe.length, "📱 360 px : la vedette tient (phrase entière, même hauteur), toutes les tuiles visibles, aucun chiffre coupé, rien ne dépasse" + tag, s360);
    await p.evaluate(() => document.querySelectorAll(".jx-kpis").forEach(k => { k.scrollLeft = 0; })); await p.waitForTimeout(100);
    await p.evaluate(CACHE); await p.screenshot({ path: DOSSIER + "/32-stats-haut-360" + suf + ".png" }); await p.evaluate(DECACHE);
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(250);
    const ob = await p.evaluate(() => { const f = (j, v) => { const o = jxObjectif(j, v); return o.l1 + " / " + o.l2 + " / " + Math.round(o.f * 100); };
      return [f("cadeaux", 106), f("cadeaux", null), f("cadeaux", 270), f("cadeaux", 40), f("memory", 10.7), f("memory", 5.2), f("memory", null), f("feux", 520)]; });
    ok(ob.join("|") === "Ton record 106 cadeaux · 🥉 Bien joué / encore 69 pour 🥈 Très bien / 61|Pas encore joué / 🥉 Bien joué dès 85 cadeaux / 0|Ton record 270 cadeaux · 🥇 Légende / 🥇 Légende atteinte ! / 100|Ton record 40 cadeaux / encore 45 pour 🥉 Bien joué / 47|" +
      "Ton record 10,7 s · 🥉 Bien joué / encore 1,2 s de moins pour 🥈 Très bien / 89|Ton record 5,2 s · 🥇 Légende / 🥇 Légende atteinte ! / 100|Pas encore joué / 🥉 Bien joué en 14,0 s ou moins / 0|Ton record 520 ms · 🥉 Bien joué / encore 70 ms de moins pour 🥈 Très bien / 87",
      "🎯 la phrase de progression : « Ton record 106 cadeaux · 🥉 Bien joué · encore 69 pour 🥈 Très bien », pas encore joué, Légende atteinte, sans médaille, et les jeux à temps (le plus petit gagne)" + tag, ob);
    // 📈 les 2 courbes
    const gr = await p.evaluate(() => { const G = [...document.querySelectorAll(".jx-stats .jx-graph")], boite = e => e.getBoundingClientRect();
      const chev = sc => { const tx = [...sc.querySelectorAll("svg text, .jx-leg li")].map(boite).filter(r => r.width); let n = 0; for (let i = 0; i < tx.length; i++) for (let j = i + 1; j < tx.length; j++) { const a = tx[i], c = tx[j]; if (a.left < c.right - 0.5 && c.left < a.right - 0.5 && a.top < c.bottom - 0.5 && c.top < a.bottom - 0.5) n++; } return n; };
      return G.map(g => { const s = g.querySelector("svg"), lg = [...g.querySelectorAll(".jx-leg li")].map(x => x.innerText.replace(/\s+/g, " ").trim()), moi = g.querySelector(".jx-gs.moi path");
        return { titre: g.querySelector("h4").innerText.split("\n")[0], lignes: s ? s.querySelectorAll(".jx-gs path").length : 0, couleurs: s ? new Set([...s.querySelectorAll(".jx-gs path")].map(x => getComputedStyle(x).stroke)).size : 0,
          moi: moi ? +getComputedStyle(moi).strokeWidth.replace("px", "") : 0, autre: s && s.querySelector(".jx-gs:not(.moi) path") ? +getComputedStyle(s.querySelector(".jx-gs:not(.moi) path")).strokeWidth.replace("px", "") : 0,
          dernier: s && !!s.querySelector(".jx-glig") && [...s.querySelectorAll(".jx-glig > .jx-gs")].pop().classList.contains("moi"), leg: lg, chev: chev(g), w: s ? Math.round(boite(s).width) : 0, sel: g.querySelector("select") ? g.querySelector("select").value : "" }; }); });
    ok(gr.length === 2 && /course au roi/i.test(gr[0].titre) && gr[0].lignes === 5 && gr[0].couleurs === 5 && gr[0].moi > gr[0].autre && gr[0].dernier && gr[0].leg[0] === "Kévin 7 pts" && gr[0].leg.some(x => /^Théo \(toi\) 6 pts$/.test(x)) && gr[0].w >= 300,
      "📈 la course au roi jour par jour : une ligne par joueur (5 couleurs), « toi » plus épais et devant, légende « Kévin 7 pts » … « Théo (toi) 6 pts »" + tag, gr[0]);
    ok(/^🏆 La courbe d'un record/.test(gr[1].titre) && gr[1].sel === "cadeaux" && gr[1].lignes === 5 && gr[1].leg[0] === "Kévin 212 cadeaux", "🏆 la courbe du record : par défaut le jeu le plus récent qui a au moins 2 jours de scores (les cadeaux ; la renne n'en a qu'un), légende du meilleur d'abord" + tag, gr[1]);
    ok(gr.every(g => g.chev === 0), "📈 aucun texte qui se chevauche dans les courbes (axes, légende)" + tag, gr.map(g => g.chev));
    // égalité Kévin 7 · Clément 7 au dernier jour : les 2 points finaux restent visibles tous les deux
    const pf = await p.evaluate(() => { const c = [...document.querySelectorAll(".jx-graph[data-jxb='g-roi'] .jx-gs circle")].map(e => [+e.getAttribute("cx"), +e.getAttribute("cy"), +e.getAttribute("r") || 3]); let n = 0;
      for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) if (Math.abs(c[i][0] - c[j][0]) < 0.5 && Math.abs(c[i][1] - c[j][1]) < 3) n++; return { points: c.length, superposes: n }; });
    ok(pf.points === 5 && pf.superposes === 0, "📈 égalité au dernier jour (Kévin et Clément 7 pts) : les points finaux sont légèrement décalés, tous visibles" + tag, pf);
    // la couleur de Clément (--p2) dans les courbes : contraste ≥ 3:1 sur le fond de la carte (clair et sombre)
    const ct = await p.evaluate(() => { const g = document.querySelector(".jx-graph[data-jxb='g-roi']"), z = g.querySelector(".jx-gz") || g, e = document.createElement("span"); e.style.color = "var(--p2)"; z.appendChild(e); const fg = getComputedStyle(e).color; e.remove();
      let n = g, bg = "rgba(0, 0, 0, 0)"; while (n && /rgba\(0, 0, 0, 0\)|transparent/.test(bg)) { bg = getComputedStyle(n).backgroundColor; n = n.parentElement; }
      const L = c => { const v = c.match(/[\d.]+/g).slice(0, 3).map(x => { x = x / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
      const a = L(fg), c = L(bg); return { fg, bg, ratio: Math.round((Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05) * 100) / 100 }; });
    ok(ct.ratio >= 3, "🎨 Clément (--p2) lisible dans les courbes : contraste ≥ 3:1 sur le fond de la carte" + tag, ct);
    await p.evaluate(() => { JX_GESTE.t = 0; JX_GESTE.doigt = 0; }); await p.waitForTimeout(900);   // une mise à jour qui attendait le calme (après le passage à 360 px et les glissements de côté) passe AVANT le toucher
    await p.evaluate(() => { const s = document.querySelector(".jx-graph svg"), r = s.getBoundingClientRect(); s.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, clientX: r.left + r.width * 0.12, clientY: r.top + 40 })); }); await p.waitForTimeout(100);
    const lu = await p.evaluate(() => ({ t: document.querySelector(".jx-graph .jx-glu").innerText, v: document.querySelector(".jx-graph .jx-gx").getAttribute("visibility") }));
    ok(/^Le 2 déc\. : Kévin 5 pts · Théo 3 pts · Clément 2 pts · Devlin 1 pt/.test(lu.t) && lu.v === "visible", "📈 la courbe part du 2 décembre (le 1er ne compte pas) ; toucher le 1er point : « Le 2 déc. : Kévin 5 pts · … »" + tag, lu);
    await bloc(p, ".jx-graph[data-jxb='g-roi']", "06-courbe-roi" + suf);
    // 7 · records : une ligne par jeu ; le jeu du jour (la renne, case 3) dépliée, les cadeaux repliés
    const rl = await p.evaluate(() => [...document.querySelectorAll(".jx-recs .jx-rec")].map(x => { const b = x.querySelector(".jx-rl"), r = b.getBoundingClientRect();
      return { jeu: b.dataset.jxRec, exp: b.getAttribute("aria-expanded"), txt: b.innerText.replace(/\s+/g, " ").trim(), h: Math.round(r.height), pal: !!x.querySelector(".jx-pal"), phr: (x.querySelector(".jx-medp") || {}).innerText || "", chips: x.querySelectorAll(".jx-chip").length, barre: x.querySelector(".jx-bar > i") ? parseInt(x.querySelector(".jx-bar > i").style.width) : -1, ctl: !!document.getElementById(b.getAttribute("aria-controls")) }; }));
    ok(rl.length === 2 && rl[0].jeu === "cadeaux" && rl[0].exp === "false" && !rl[0].pal && /Ton record 175 cadeaux · 🥈 Très bien encore 85 pour 🥇 Légende 🥈/.test(rl[0].txt) && !/Kévin|Clément|🏆|toi \d/.test(rl[0].txt) && rl.every(x => x.h >= 44) && rl[0].barre === 67,
      "🎯 une ligne par jeu, repliée, qui parle de TOI : « Ton record 175 cadeaux · 🥈 Très bien · encore 85 pour 🥇 Légende », une fine barre (67 %), ma médaille 🥈 à droite ; plus le meneur" + tag, rl);
    ok(rl[1] && rl[1].jeu === "renne" && rl[1].exp === "true" && rl[1].pal && rl[1].ctl && /Ton record 31 trouvés · 🥈 Très bien encore 14 pour 🥇 Légende/.test(rl[1].txt) && !/Clément/.test(rl[1].txt), "le jeu du jour (la renne, case 3) est déplié d'office : ses paliers" + tag, rl[1]);
    ok(rl[1].phr === "🥇 Légende : personne · 🥈 Très bien : 2 joueurs · 🥉 Bien joué : 2 joueurs" && rl.every(x => !x.chips), "🏅 sous les paliers : UNE phrase courte sans nommer personne (« 🥇 personne · 🥈 2 joueurs · 🥉 2 joueurs »), plus de pastilles par joueur dans Stats" + tag, rl[1]);
    const phr = await p.evaluate(() => { const L = (...s) => s.map((score, i) => ({ nom: "J" + i, score }));
      return [jxPhraseMedailles("cadeaux", L(10, 20)), jxPhraseMedailles("cadeaux", L(90, 100)), jxPhraseMedailles("cadeaux", L(300, 270)), jxPhraseMedailles("cadeaux", L(300, 100, 10))]; });
    ok(phr.join("|") === "Pas encore de médaille : 🥉 Bien joué à portée !|🥉 Bien joué : tout le monde · 🥇 Légende : personne|🥇 Légende : tout le monde !|🥇 Légende : 1 joueur · 🥉 Bien joué : 1 joueur", "🏅 la phrase s'adapte : « pas encore de médaille », « 🥉 tout le monde », « 🥇 tout le monde ! »" + tag, phr);
    await p.click(".jx-recs .jx-rl[data-jx-rec='cadeaux']"); await p.waitForTimeout(250);
    const t2 = await p.evaluate(() => document.querySelector(".jx-recs").innerText), ex2 = await p.evaluate(() => { const b = document.querySelector(".jx-recs .jx-rl[data-jx-rec='cadeaux']"); return { exp: b.getAttribute("aria-expanded"), focus: document.activeElement === b, courbe: document.querySelector(".jx-graph[data-jxb='g-rec'] select").value }; });
    ok(ex2.exp === "true" && ex2.focus && ex2.courbe === "cadeaux" && !/depuis le|Kévin|Clément/.test(t2) && !/→|\+77/.test(t2) && !/Ta médaille à droite/.test(t2) && /Bien joué\s*85 cadeaux[\s\S]*Très bien\s*175 cadeaux[\s\S]*Légende\s*260 cadeaux/.test(t2) && /🥇 Légende : personne · 🥈 Très bien : 2 joueurs · 🥉 Bien joué : 2 joueurs/.test(t2),
      "un toucher déplie les cadeaux (sans le meneur, il est dans 🏆 Classement) : paliers 🥉 85 · 🥈 175 · 🥇 260, la phrase des médailles ; la courbe du record passe aux cadeaux (le bouton garde le focus)" + tag, { ex2, t2 });
    // (Théo, Firefox Android : « un grand vide autour du 2e jeu déplié ») même écart titre → paliers pour chaque jeu déplié, la ligne serrée sur son contenu
    const ec = await p.evaluate(() => [...document.querySelectorAll(".jx-recs .jx-rec.ouvert")].map(x => { const b = x.querySelector(".jx-rl"), n = x.querySelector(".jx-rn").getBoundingClientRect(), pal = x.querySelector(".jx-pal").getBoundingClientRect(), d = x.querySelector(".jx-rd");
      return { jeu: b.dataset.jxRec, titrePal: Math.round(pal.top - n.top), ligne: Math.round(b.getBoundingClientRect().height), libre: Math.round(b.getBoundingClientRect().height - x.querySelector(".jx-rt").getBoundingClientRect().height) }; }));
    ok(ec.length === 2 && Math.abs(ec[0].titrePal - ec[1].titrePal) <= 1 && ec.every(x => x.libre <= 12 && x.ligne <= 60), "🏆 chaque jeu déplié a le même écart titre → paliers (aucun grand vide au-dessus du titre ni sous la ligne)" + tag, ec);
    await bloc(p, ".jx-recs", "07-records-paliers-phrase" + suf);
    // (Théo, Firefox Android, sombre : « le renne a plus d'espace au-dessus et en dessous que les cadeaux ») tous repliés : même hauteur, même écart, même place du texte ;
    // aussi après avoir déplié puis replié un jeu, et même si un nom de jeu ou une phrase est très long (rien ne passe à la ligne)
    const esp = () => p.evaluate(() => { const r1 = v => Math.round(v * 10) / 10, B = [...document.querySelectorAll(".jx-recs .jx-rec .jx-rl")].map(x => x.getBoundingClientRect());
      return [...document.querySelectorAll(".jx-recs .jx-rec .jx-rl")].map((x, k) => { const r = B[k], t = x.querySelector(".jx-rt").getBoundingClientRect(), i = x.querySelector(".jx-ri").getBoundingClientRect();
        return { h: r1(r.height), haut: r1(t.top - r.top), bas: r1(r.bottom - t.bottom), ico: r1(i.top - r.top), ecart: k ? r1(r.top - B[k - 1].bottom) : 0 }; }); });
    const pareil = L => L.length >= 2 && L.every(x => Math.abs(x.h - L[0].h) <= 0.5 && Math.abs(x.haut - L[0].haut) <= 0.5 && Math.abs(x.bas - L[0].bas) <= 0.5 && Math.abs(x.ico - L[0].ico) <= 0.5 && (!x.ecart && x === L[0] || Math.abs(x.ecart - L[1].ecart) <= 0.5));
    await p.evaluate(() => { JX_REC.cadeaux = false; JX_REC.renne = false; const z = document.querySelector(".jx-stats"); jxPatch(z, htmlJeuxOnglet()); }); await p.waitForTimeout(150);
    const e0 = await esp();
    await p.click(".jx-recs .jx-rl[data-jx-rec='renne']"); await p.waitForTimeout(200); await p.click(".jx-recs .jx-rl[data-jx-rec='renne']"); await p.waitForTimeout(200);
    const e1 = await esp();
    await bloc(p, ".jx-recs", "15-preuve-espacement-egal" + suf);
    await p.evaluate(() => { const r = document.querySelector(".jx-recs .jx-rec[data-jxb='rec-renne'] .jx-r1"); r.textContent = "Ton record 1 234 567 trouvés · 🥈 Très bien, une phrase beaucoup trop longue pour tenir"; document.querySelector(".jx-recs .jx-rec[data-jxb='rec-renne'] .jx-rn").textContent = "Le renne pas comme les autres, un nom très très long"; });
    const e2 = await esp();
    ok(pareil(e0) && pareil(e1) && pareil(e2) && JSON.stringify(e0) === JSON.stringify(e1), "📏 tous les jeux repliés : même hauteur de ligne, même écart, même place du texte et de l'icône ; pareil après avoir déplié puis replié le renne, et avec un texte très long" + tag, { e0, e1, e2 });
    await bloc(p, ".jx-recs", "15b-espacement-texte-tres-long" + suf);
    // les 16 jeux de Noël repliés d'un coup (scores variés : pas joué, sans médaille, 🥉, 🥈, 🥇, jeux à temps) : toujours la même hauteur et le même écart
    const e16 = await p.evaluate(() => { const d = document.createElement("div"); d.className = "jx-bloc jx-recs"; const J = Object.keys(PALIERS_NOEL);
      d.innerHTML = J.map((j, i) => { const P = PALIERS_NOEL[j], v = [null, JEUX_AVENT[j].bas ? P[0] * 2 : P[0] / 2, P[0], P[1], P[2]][i % 5]; const sv = JX_REC[j]; JX_REC[j] = false; const h = htmlRecordJeu(j, v === null ? [] : [{ nom: "Théo", score: v }], "Théo"); if (sv === undefined) delete JX_REC[j]; else JX_REC[j] = sv; return h; }).join("");
      document.querySelector(".jx-stats").appendChild(d); const r1 = v => Math.round(v * 10) / 10, B = [...d.querySelectorAll(".jx-rl")].map(x => x.getBoundingClientRect());
      const L = B.map((r, k) => ({ h: r1(r.height), ecart: k ? r1(r.top - B[k - 1].bottom) : 0 })); d.remove(); return { n: L.length, h: [...new Set(L.map(x => x.h))], ecart: [...new Set(L.slice(1).map(x => x.ecart))] }; });
    ok(e16.n === 16 && e16.h.length === 1 && e16.ecart.length === 1, "📏 les 16 jeux repliés (pas joué, sans médaille, 🥉, 🥈, 🥇, jeux à temps) : une seule hauteur de ligne (" + e16.h + " px) et un seul écart" + tag, e16);
    // 🎯 un jeu pas encore joué et un jeu à 🥇 Légende (Théo : 270 cadeaux ; pas de score au renne)
    await p.evaluate(() => { window.__S0 = AVENT_SRV; const S = JSON.parse(JSON.stringify(AVENT_SRV)); S.classements.cadeaux.find(x => x.nom === "Théo").score = 270; S.classements.cadeaux.sort((a, c) => c.score - a.score); S.classements.renne = S.classements.renne.filter(x => x.nom !== "Théo");
      AVENT_SRV = S; window.__R0 = recordsAvent; recordsAvent = () => ({}); const z = document.querySelector(".jx-stats"); jxPatch(z, htmlJeuxOnglet()); }); await p.waitForTimeout(150);
    const cas = await p.evaluate(() => [...document.querySelectorAll(".jx-recs .jx-rec")].map(x => x.querySelector(".jx-rl").innerText.replace(/\s+/g, " ").trim()));
    const e3 = await esp();
    ok(/Ton record 270 cadeaux · 🥇 Légende 🥇 Légende atteinte ! 🥇/.test(cas[0]) && /Pas encore joué 🥉 Bien joué dès 15 trouvés —/.test(cas[1]) && pareil(e3), "🎯 Légende atteinte (« 🥇 Légende atteinte ! », barre pleine) et pas encore joué (« 🥉 Bien joué dès 15 trouvés ») : même hauteur que les autres" + tag, { cas, e3 });
    await bloc(p, ".jx-recs", "16-records-legende-pas-joue" + suf);
    await p.setViewportSize({ width: 360, height: 800 }); await p.waitForTimeout(250);
    ok(pareil(await esp()) && !(await p.evaluate(deborde)).length, "📱 360 px : lignes repliées toujours égales, rien ne déborde" + tag);
    await bloc(p, ".jx-recs", "17-records-360" + suf);
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(250);
    await p.evaluate(() => { AVENT_SRV = window.__S0; recordsAvent = window.__R0; JX_REC.cadeaux = true; delete JX_REC.renne; const z = document.querySelector(".jx-stats"); jxPatch(z, htmlJeuxOnglet()); }); await p.waitForTimeout(150);
    await p.evaluate(() => { const s = document.querySelector(".jx-graph[data-jxb='g-rec'] select"); s.value = "renne"; s.dispatchEvent(new Event("change", { bubbles: true })); }); await p.waitForTimeout(200);
    ok(await p.evaluate(() => { const g = document.querySelector(".jx-graph[data-jxb='g-rec']"); return g.querySelector("select").value === "renne" && !g.querySelector("svg") && /📈 La courbe se dessine dès le 2e jour de jeu\./.test(g.innerText); }), "🏆 le petit menu change le jeu de la courbe : la renne (1 seul jour) → « 📈 La courbe se dessine dès le 2e jour de jeu »" + tag);
    await bloc(p, ".jx-graph[data-jxb='g-rec']", "08b-courbe-record-1-jour" + suf);
    await p.evaluate(() => { const s = document.querySelector(".jx-graph[data-jxb='g-rec'] select"); s.value = "cadeaux"; s.dispatchEvent(new Event("change", { bubbles: true })); }); await p.waitForTimeout(200);
    await bloc(p, ".jx-graph[data-jxb='g-rec']", "08-courbe-record" + suf);
    ok(!(await p.evaluate(deborde)).length, "390 px : rien ne déborde (Stats, records dépliés, courbes)" + tag, await p.evaluate(deborde));
    // 📱 360 px : les 2 courbes tiennent, rien ne se chevauche ni ne déborde
    await p.setViewportSize({ width: 360, height: 800 }); await p.waitForTimeout(300);
    const g360 = await p.evaluate(() => [...document.querySelectorAll(".jx-graph")].map(g => { const tx = [...g.querySelectorAll("svg text, .jx-leg li")].map(e => e.getBoundingClientRect()).filter(r => r.width); let n = 0;
      for (let i = 0; i < tx.length; i++) for (let j = i + 1; j < tx.length; j++) { const a = tx[i], c = tx[j]; if (a.left < c.right - 0.5 && c.left < a.right - 0.5 && a.top < c.bottom - 0.5 && c.top < a.bottom - 0.5) n++; } const s = g.querySelector("svg"); return { chev: n, w: s ? Math.round(s.getBoundingClientRect().width) : 0 }; }));
    const d360 = await p.evaluate(deborde);
    ok(g360.length === 2 && g360.every(x => x.chev === 0 && x.w >= 290) && !d360.length, "📱 360 px : les 2 courbes tiennent dans l'écran, aucun texte qui se chevauche, rien ne déborde" + tag, { g360, d360 });
    await bloc(p, ".jx-graph[data-jxb='g-roi']", "13-courbe-roi-360" + suf); await bloc(p, ".jx-graph[data-jxb='g-rec']", "14-courbe-record-360" + suf);
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(300);
    const anim = await p.evaluate(() => [...document.querySelectorAll(".jx-switch, .jx-switch *, .jx-page, .jx-page *, .jx-tabs button")].filter(e => getComputedStyle(e).animationName !== "none").map(e => e.className));
    ok(!anim.length, "aucune animation nouvelle" + tag, anim);
    await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: DOSSIER + "/04-stats-haut" + suf + ".png" });
    // 📜 Archives (aucun mois figé pour l'instant)
    await onglet(p, "archives");
    const ar = await p.evaluate(() => ({ t: document.querySelector(".jx-stats").innerText, n: document.querySelectorAll(".jx-arch").length }));
    ok(/Les jeux de Noël seront archivés ici le 25 décembre\./.test(ar.t) && !ar.n, "📜 Archives vides : « Les jeux de Noël seront archivés ici le 25 décembre. »" + tag, ar);
    await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: DOSSIER + "/09-archives-vides" + suf + ".png" });
    // ouvrir la case du jour : la pastille s'en va (de « 🎮 Jeux » et de « 🎮 Jouer »)
    const avantCase = await p.evaluate(() => !document.querySelector(".jx-tabs .jx-opas").hidden);
    const pst = await p.evaluate(() => { const a = getComputedStyle(document.querySelector(".jx-tabs .jx-opas")), j = document.querySelector(".jx-switch .jx-pas"), h = j.hidden; j.hidden = false; const c = getComputedStyle(j), r = { opas: [a.backgroundColor, a.opacity, a.animationName, a.width, a.display], pas: [c.backgroundColor, c.opacity, c.animationName, c.width, c.display] }; j.hidden = h; return r; });
    ok(JSON.stringify(pst.opas) === JSON.stringify(pst.pas) && pst.opas[2] === "none" && pst.opas[1] === "1" && pst.opas[4] !== "none", "pastille de « 🎮 Jouer » : le même rouge plein que le point de « 🎮 Jeux » (même couleur, taille, sans clignoter)" + tag, pst);
    await p.evaluate(() => { localStorage.setItem("versus.avent", "[1,2,3]"); poserAventEntree(); }); await p.waitForTimeout(200);
    ok(avantCase && await p.evaluate(() => document.querySelector(".jx-switch .jx-pas").hidden && document.querySelector(".jx-tabs .jx-opas").hidden), "pastille sur « 🎮 Jouer » quand on est ailleurs et que la case attend ; case ouverte : plus de pastille" + tag);
    if (!sombre) {
      await p.reload(); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(1000);
      await p.evaluate(() => { document.querySelectorAll(".tuto, .revel, .regles, .av-ov").forEach(x => x.remove()); allerA("trophees"); }); await p.waitForTimeout(500);
      const r = await p.evaluate(() => ({ cls: document.querySelector("#v-trophees").className, jeux: document.querySelector(".jx-switch [data-jx='jeux']").getAttribute("aria-pressed"), o: document.querySelector(".jx-tabs [aria-pressed='true']").dataset.jxo }));
      ok(/jx-jeux/.test(r.cls) && r.jeux === "true" && r.o === "classement" && /jxo-classement/.test(r.cls), "le dernier choix (Jeux, sous-onglet 🏆 Classement, d'où l'on ouvre 📜 Mois passés) est gardé après rechargement", r);
      await p.click(".jx-switch [data-jx='bourse']"); await p.waitForTimeout(600);
      const r2 = await p.evaluate(() => ({ cls: document.querySelector("#v-trophees").className, saison: !!document.querySelector("#v-trophees .saison .pod-tabs"), stats: !!document.querySelector(".jx-stats, .jx-tabs"), mode: localStorage.getItem("versus.podMode") }));
      ok(/jx-bourse/.test(r2.cls) && !/jxo-/.test(r2.cls) && r2.saison && !r2.stats && r2.mode === "bourse", "retour à 🏁 Bourse : le Podium de la bourse revient (plus de sous-onglets de jeux)", r2);
    }
    ok(!err.length, "0 erreur JS" + tag, err);
    await ctx.close();
  }
  { // 🗂️ passer d'un sous-onglet à l'autre : les onglets restent sous le doigt, rien ne saute ; Stats → Classement → Archives → Jouer
    const { ctx, p, err } = await page(b, { session: ADMIN, ouvertes: [1, 2, 3], adminOn: true, ls: { "versus.podMode": "jeux", "versus.jxOnglet": "stats" } });
    await p.evaluate(() => { window.__ls = []; new PerformanceObserver(l => l.getEntries().forEach(e => window.__ls.push(e.value))).observe({ type: "layout-shift", buffered: false }); scrollTo(0, document.querySelector(".jx-tabs").getBoundingClientRect().top + scrollY - 90); });
    await p.waitForTimeout(300); const R = [];
    for (const o of ["classement", "objets", "jouer", "stats"]) {
      const y0 = await p.evaluate(() => document.querySelector(".jx-tabs").getBoundingClientRect().top);
      await p.click(".jx-tabs [data-jxo='" + o + "']"); await p.waitForTimeout(500);
      R.push(await p.evaluate(([o, y0]) => ({ o, dy: Math.round(document.querySelector(".jx-tabs").getBoundingClientRect().top - y0), cls: new RegExp("jxo-" + o).test(document.querySelector("#v-trophees").className), ls: localStorage.getItem("versus.jxOnglet") }), [o, y0]));
    }
    ok(R.every(x => Math.abs(x.dy) <= 2 && x.cls && x.ls === x.o) && !err.length, "🗂️ changer de sous-onglet (page descendue) : les onglets ne bougent pas sous le doigt (≤ 2 px), le choix est gardé sur l'appareil", R);
    ok(await p.evaluate(() => { try { const k = "versus.jxOnglet", s = Storage.prototype.getItem; Storage.prototype.getItem = () => { throw new Error("bloqué"); }; const o = jxOnglet(); Storage.prototype.getItem = s; return o === "jouer"; } catch (e) { return false; } }),
      "stockage local bloqué (navigation privée) : aucun plantage, 🎮 Jouer par défaut");
    await ctx.close(); }
  { // 📜 Archives avec un faux mois figé (Noël 2026) : son roi, son podium, les records de chaque jeu, ses 2 courbes
    for (const sombre of [false, true]) {
      const tag = sombre ? " (sombre)" : " (clair)", suf = sombre ? "-sombre" : "-clair";
      const { ctx, p, err } = await page(b, { session: ADMIN, ouvertes: [1, 2, 3], adminOn: true, sombre, dsf: 2, archives: true, ls: { "versus.podMode": "jeux", "versus.jxOnglet": "archives" } });
      await p.waitForTimeout(400);
      const a = await p.evaluate(() => { const c = document.querySelector(".jx-arch"); return c ? { t: c.innerText, exp: c.querySelector(".jx-al").getAttribute("aria-expanded"), svg: c.querySelectorAll("svg.jx-svg").length, sel: (c.querySelector("select") || {}).value } : null; });
      ok(a && a.exp === "false" && !a.svg && /Noël 2026/.test(a.t) && /🎅 Clément · 41 pts · figé le 24 déc\./.test(a.t), "📜 à l'ouverture des Archives, le mois figé est replié (titre et 👑 seulement)" + tag, a);
      await p.click(".jx-arch .jx-al"); await p.waitForTimeout(250);
      const a2 = await p.evaluate(() => { const c = document.querySelector(".jx-arch"); return { t: c.innerText, exp: c.querySelector(".jx-al").getAttribute("aria-expanded"), svg: c.querySelectorAll("svg.jx-svg").length, sel: (c.querySelector("select") || {}).value }; });
      { const a = a2;
      ok(a && a.exp === "true" && /🥇\s*Clément 🎅\s*41 pts[\s\S]*🥈\s*Kévin\s*38 pts[\s\S]*🥉\s*Théo \(toi\)\s*30 pts/.test(a.t) && /Les cadeaux du traîneau\s*🏆 Kévin · 261 cadeaux/.test(a.t) && /Le renne pas comme les autres\s*🏆 Clément · 52 trouvés/.test(a.t) && a.svg === 2 && a.sel === "cadeaux",
        "📜 un toucher déplie le mois figé : son roi (👑 Clément), son podium, le record de chaque jeu, ses 2 courbes (course au roi, record d'un jeu)" + tag, a); }
      const ch = await p.evaluate(() => [...document.querySelectorAll(".jx-arch .jx-gz")].map(g => { const tx = [...g.querySelectorAll("text")].map(e => e.getBoundingClientRect()); let n = 0; for (let i = 0; i < tx.length; i++) for (let j = i + 1; j < tx.length; j++) { const x = tx[i], y = tx[j]; if (x.left < y.right - 0.5 && y.left < x.right - 0.5 && x.top < y.bottom - 0.5 && y.top < x.bottom - 0.5) n++; } return { n, xl: g.querySelectorAll(".jx-gxl").length }; }));
      ok(ch.every(x => x.n === 0 && x.xl >= 5 && x.xl <= 11), "📜 24 jours sur l'axe : un jour sur quelques-uns, aucun texte qui se chevauche" + tag, ch);
      await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: DOSSIER + "/10-archives-faux-mois" + suf + ".png" });
      await bloc(p, ".jx-arch", "11-archives-faux-mois-entier" + suf);
      await p.click(".jx-arch .jx-al"); await p.waitForTimeout(200);
      ok(await p.evaluate(() => document.querySelector(".jx-arch .jx-al").getAttribute("aria-expanded") === "false" && !document.querySelector(".jx-arch svg")), "📜 un toucher replie le mois" + tag);
      await p.click(".jx-arch .jx-al"); await p.waitForTimeout(150); await p.click(".jx-tabs [data-jxo='stats']"); await p.waitForTimeout(200); await onglet(p, "archives"); await p.waitForTimeout(250);
      ok(await p.evaluate(() => document.querySelector(".jx-arch .jx-al").getAttribute("aria-expanded") === "false"), "📜 déplié, puis on revient dans 📜 Archives : il est de nouveau replié (Théo préfère les rubriques repliées)" + tag);
      ok(!(await p.evaluate(deborde)).length && !err.length, "📜 390 px : rien ne déborde, 0 erreur JS" + tag, { d: await p.evaluate(deborde), err });
      await ctx.close();
    } }
  { // ancien serveur (sans historique) : « Les courbes arrivent bientôt », aucune erreur ; et la tuile 🏃 n'apparaît pas
    for (const sombre of [false, true]) {
      const tag = sombre ? " (sombre)" : " (clair)", suf = sombre ? "-sombre" : "-clair";
      const { ctx, p, err } = await page(b, { session: ADMIN, ouvertes: [1, 2, 3], adminOn: true, sombre, dsf: 2, vieuxServeur: true, ls: { "versus.podMode": "jeux", "versus.jxOnglet": "stats" } });
      const r = await p.evaluate(() => ({ g: [...document.querySelectorAll(".jx-graph")].map(x => x.innerText.replace(/\s+/g, " ")), bond: !!document.querySelector("[data-jxk='bond'], .jx-ved[data-jxv='bond']"), ved: (document.querySelector(".jx-ved") || {}).innerText || "", svg: document.querySelectorAll(".jx-graph svg").length, etat: JX_HISTO.etat,
        h: [...document.querySelectorAll(".jx-graph .jx-gz")].map(x => Math.round(x.getBoundingClientRect().height)), c: [...document.querySelectorAll(".jx-graph .jx-gcourt")].map(x => Math.round(x.getBoundingClientRect().height)) }));
      ok(r.g.length === 2 && r.g.every(x => /Les courbes arrivent bientôt\./.test(x)) && !r.svg && !r.bond && r.etat === "vieux" && r.h.length === 0 && r.c.every(h => h >= 60 && h <= 90) && !err.length, "ancien serveur (sans historique) : « 📈 Les courbes arrivent bientôt. » à la place des courbes (une petite boîte, pas de grand vide), pas de 🏃 (ni tuile ni vedette), 0 erreur JS" + tag, r);
      if (!sombre) { await p.evaluate(() => { const g = document.querySelector(".jx-graph"); g.scrollIntoView({ block: "start" }); scrollBy(0, -80); }); }
      await bloc(p, ".jx-stats", "12-ancien-serveur-courbes-bientot" + suf);
      await onglet(p, "archives");
      ok(/Les jeux de Noël seront archivés ici le 25 décembre\./.test(await p.evaluate(() => document.querySelector(".jx-stats").innerText)) && !err.length, "ancien serveur : 📜 Archives dit simplement « archivés ici le 25 décembre », 0 erreur JS" + tag);
      await ctx.close();
    } }
  { // 9 · 🧘 plus de sauts (Théo, 03/12 : « des fois ça saute à l'écran »)
    const A = await sauts(b), dir = process.env.AVANT, V = dir ? await sauts(b, { js: fs.readFileSync(path.join(dir, "18-jeux.js"), "utf8"), css: fs.readFileSync(path.join(dir, "versus.css"), "utf8") }) : null;
    const ligneS = (x, n) => console.log("   " + n + " : ouverture CLS " + x.ouverture.cls + " · Bourse → Jeux : interrupteur déplacé de " + x.bascule.interrupteur + " px (sauts " + x.bascule.tout + ") · lecture des records pendant une mise à jour : CLS " + x.lecture.cls + ", records déplacés de " + x.lecture.dy + " px");
    if (V) ligneS(V, "AVANT"); ligneS(A, "APRÈS");
    ok(A.ouverture.cls <= 0.01 && !A.ouverture.err.length, "🧘 ouvrir Podium › Jeux, réponses du serveur à 0,3 s, 1,2 s et 2,5 s : rien ne saute (CLS ≤ 0,01)", A.ouverture);
    ok(Math.abs(A.bascule.interrupteur) <= 2 && A.bascule.tout <= 0.01 && !A.bascule.err.length, "🧘 Bourse → Jeux, page un peu descendue : l'interrupteur reste sous le doigt, rien ne saute", A.bascule);
    ok(A.lecture.cls <= 0.01 && Math.abs(A.lecture.dy) <= 1 && A.lecture.memes && A.lecture.maj && !A.lecture.err.length, "🧘 les scores changent pendant qu'on lit les records : seuls les blocs changés sont refaits (le titre et la ligne des cadeaux restent les mêmes nœuds, la ligne de la renne se met à jour), rien ne bouge", A.lecture);
    if (V) ok(A.ouverture.cls <= V.ouverture.cls && Math.abs(A.bascule.interrupteur) <= Math.abs(V.bascule.interrupteur), "🧘 mieux qu'avant", { avant: V, apres: A });
  }
  { // 11 · ⭐ avec le VRAI serveur (versus/Avent.js + Essais.js + Historique.js) branché derrière l'interception, fausses lignes (nuit comprise) : 4 journées types
    const base = srvLignes([[2, "Théo", "cadeaux", 90, 2, 10], [2, "Kévin", "cadeaux", 150, 12, 0], [2, "Théo", "cadeaux", 120, 18, 30], [2, "Clément", "cadeaux", 100, 20, 0], [2, "Devlin", "cadeaux", 60, 21, 15], [2, "Nicolas", "cadeaux", 40, 22, 0]]);
    const JOURS = {
      nuit: base.concat(srvLignes([[3, "Devlin", "cadeaux", 212, 1, 47]])),       // Devlin bat son record à 1 h 47 cette nuit (et passe 1er, et fait le bond du jour)
      bond: base.concat(srvLignes([[3, "Devlin", "cadeaux", 212, 8, 30]])),       // le même record, mais à 8 h 30 : le bond du jour
      premier: base.concat(srvLignes([[3, "Clément", "renne", 34, 9, 0], [3, "Théo", "renne", 31, 9, 30]])),   // le renne ouvre aujourd'hui : Clément prend la tête
      rien: base };                                                                  // aucun record aujourd'hui : une stat du mois, qui tourne
    const R = {};
    for (const [nom, lignes] of Object.entries(JOURS)) {
      const srv = serveurVrai(lignes); if (!srv) { ok(false, "serveur : versus/Avent.js, Essais.js ou Historique.js introuvable (SRV=" + SRV + ")"); break; }
      const { ctx, p, err } = await page(b, { session: ADMIN, ouvertes: [1, 2, 3], adminOn: true, srv, dsf: 2, ls: { "versus.podMode": "jeux", "versus.jxOnglet": "stats" } });
      await p.waitForTimeout(600);
      R[nom] = await p.evaluate(() => { const v = document.querySelector(".jx-ved"); return { k: v && v.dataset.jxv, t: v ? v.innerText.replace(/\s+/g, " ").trim() : "", nuit: AVENT_SRV && AVENT_SRV.nuit, cles: [...document.querySelectorAll(".jx-k")].map(x => x.dataset.jxk),
        fams: [...document.querySelectorAll(".jx-fam")].map(f => f.dataset.jxb), tuiles: [...document.querySelectorAll(".jx-k")].map(x => x.getAttribute("aria-label")), histo: JX_HISTO.etat }; });
      R[nom].err = err;
      await p.evaluate(() => scrollTo(0, 0)); await p.evaluate(() => { const s = document.createElement("style"); s.textContent = ".tabbar, .topbar, header, .fab { visibility: hidden !important; }"; document.head.appendChild(s); });
      const e = await p.$(".jx-ved"); if (e) await e.screenshot({ path: DOSSIER + "/33-vedette-" + nom + ".png" });
      await ctx.close();
    }
    if (R.nuit) {
      const n = R.nuit;
      ok(n.nuit && n.nuit.cadeaux && n.nuit.cadeaux.nom === "Devlin" && n.nuit.cadeaux.score === 212 && n.nuit.cadeaux.h === "01:47" && n.histo === "ok", "serveur V132 : l'état de l'Avent porte nuit { cadeaux: { Devlin, 212, 01:47 } } (meilleur record entre 0 h et 4 h 59, heure de Paris)", n.nuit);
      ok(n.k === "cette-nuit" && /^🦉 ⭐ Stat du jour Devlin a battu son record à 1 h 47 cette nuit 🎁 Les cadeaux du traîneau : 212 cadeaux · \+253\s%$/i.test(n.t) && !n.cles.includes("nuit") && !n.cles.includes("bond") && !n.err.length,
        "⭐ jour « nuit » : « 🦉 Devlin a battu son record à 1 h 47 cette nuit » passe devant le bond et le nouveau 1er ; ni 🦉 ni 🏃 répétés en tuile" , n);
      const b2 = R.bond;
      ok(b2.k === "bond" && /^🏃 ⭐ Stat du jour Devlin : record \+253\s% aujourd'hui 🎁 Les cadeaux du traîneau : de 60 à 212 cadeaux · 3 places gagnées$/i.test(b2.t) && !b2.cles.includes("bond") && b2.cles.includes("nuit") &&
        b2.tuiles.includes("🦉 Record de nuit : Théo, 90 cadeaux à 2 h 10 (« Les cadeaux du traîneau » 🎁, heure de Paris).") && !b2.err.length,
        "⭐ jour « bond » (le même record à 8 h 30) : « 🏃 Devlin : record +253 % aujourd'hui · de 60 à 212 cadeaux · 3 places gagnées » ; la tuile 🦉 montre le record de nuit du mois (Théo, 90 cadeaux à 2 h 10)", b2);
      const c = R.premier;
      ok(c.k === "premier" && /^🥇 ⭐ Stat du jour Clément prend la tête aujourd'hui 🦌 Le renne pas comme les autres : 34 trouvés · 1er jour de ce jeu$/i.test(c.t) && !c.err.length,
        "⭐ jour « nouveau 1er » (aucun bond : le renne ouvre aujourd'hui) : « 🥇 Clément prend la tête aujourd'hui · 🦌 34 trouvés »", c);
      const z = R.rien;
      ok(z.k === "tot" && /^🌅 ⭐ Stat du jour Kévin, le lève-tôt : un record à 12 h 00 🎁 Les cadeaux du traîneau$/i.test(z.t) && !z.cles.includes("tot") && z.cles.includes("nuit") && z.fams.join() === "fam-exploits,fam-habitudes,fam-bande,fam-jeux" && !z.err.length,
        "⭐ jour sans événement : la stat du mois du jour (le 3 décembre : 🌅 le lève-tôt), pas répétée en tuile ; les 4 familles", z);
    }
  }
  { // 12 · ⏱️ le temps de jeu (03/12, Théo : 3 tuiles validées) : ⏱️ « Ton temps » et 🔥 « Le plus acharné » (🕐 Habitudes), 👥 « La bande » (🎁 La bande) ; admin seul ;
    //      « ≈ » devant dès qu'une part est estimée (tempsEstime), jamais sinon ; formats français à la minute (« 2 h 14 », « 45 min », « 1 h »), espaces insécables
    const CAP = process.env.CAP_TEMPS || DOSSIER;
    try { fs.mkdirSync(CAP, { recursive: true }); } catch (e) { /* déjà là */ }
    const M = 60, H = 3600;
    // A · rien d'estimé chez Théo ni chez Kévin, mais Nicolas estimé : la bande a « ≈ », pas Théo ni le plus acharné
    const TA = { temps: { cadeaux: { Théo: 6000, Kévin: 9000 }, renne: { Théo: 1200, Clément: 2400, Devlin: 300 } }, tempsEstime: { cadeaux: { Nicolas: 600 } }, tempsMoyen: { cadeaux: 60 }, tempsDepuis: Date.parse("2026-12-03T08:00:00Z") };
    // B · Théo en partie estimé : « ≈ » chez lui, la bande et le plus acharné (lui)
    const TB = { temps: { cadeaux: { Théo: 2700 }, renne: { Kévin: 45 * M } }, tempsEstime: { cadeaux: { Théo: 840 } }, tempsMoyen: { cadeaux: 60 }, tempsDepuis: Date.parse("2026-12-03T08:00:00Z") };
    const lire = p => p.evaluate(() => { const t = k => { const e = document.querySelector(".jx-k[data-jxk='" + k + "']"); return e ? { v: e.querySelector("b").textContent, lab: e.querySelector("small").textContent, txt: e.getAttribute("aria-label"), fam: e.closest(".jx-fam").dataset.jxb } : null; };
      const coupe = [...document.querySelectorAll(".jx-k b, .jx-k small")].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent);
      const hab = [...document.querySelectorAll(".jx-fam[data-jxb=fam-habitudes] .jx-k")].map(x => x.dataset.jxk), bd = [...document.querySelectorAll(".jx-fam[data-jxb=fam-bande] .jx-k")].map(x => x.dataset.jxk);
      const R = document.querySelector(".jx-fam[data-jxb=fam-habitudes] .jx-kpis").getBoundingClientRect(), vis = k => { const e = document.querySelector(".jx-k[data-jxk='" + k + "']"); if (!e) return false; const r = e.getBoundingClientRect(); return r.left >= R.left - 1 && r.right <= R.right + 1; };
      return { moi: t("t-moi"), bande: t("t-bande"), ach: t("t-acharne"), hab, bd, coupe, visMoi: vis("t-moi"), visAch: vis("t-acharne"), ved: (document.querySelector(".jx-ved") || {}).dataset.jxv || "", nom: jxNom(),
        euro: /€|\beur\b|montant/i.test(document.querySelector(".jx-kpi").innerText + [...document.querySelectorAll(".jx-k")].map(x => x.getAttribute("aria-label")).join(" ")) }; });
    for (const sombre of [false, true]) {
      const tag = sombre ? " (sombre)" : " (clair)", suf = sombre ? "-sombre" : "-clair";
      const { ctx, p, err } = await page(b, { session: ADMIN, ouvertes: [1, 2], adminOn: true, sombre, dsf: 2, temps: TA, ls: { "versus.podMode": "jeux", "versus.jxOnglet": "stats" } });
      await p.waitForTimeout(300); const a = await lire(p), N = "\u00a0";
      ok(a.moi && a.moi.v === "2" + N + "h" && a.moi.lab === "ton temps" && a.moi.fam === "fam-habitudes" && !/≈/.test(a.moi.txt) && /ce mois-ci/.test(a.moi.txt),
        "⏱️ admin · « Ton temps » (Théo, 6 000 + 1 200 s, tout mesuré) : « 2 h », sans « ≈ », dans 🕐 Habitudes" + tag, a.moi);
      ok(a.bande && a.bande.v === "5" + N + "h" + N + "25" && a.bande.lab === "à vous 5" && a.bande.fam === "fam-bande" && !/≈|estimée/.test(a.bande.v + a.bande.txt),
        "👥 admin · « La bande » : 5 h 25 à vous 5 (19 500 s, dont 600 s estimées chez Nicolas : le chiffre tout court, ni « ≈ » ni « estimée », Théo 03/12), dans 🎁 La bande" + tag, a.bande);
      ok(a.ach && a.ach.v === "2" + N + "h" + N + "30" && a.ach.lab === "Kévin" && !/≈/.test(a.ach.v + a.ach.txt) && a.ach.fam === "fam-habitudes",
        "⌛ admin · « Le marathonien » : Kévin, 2 h 30 (tout mesuré : pas de « ≈ »)" + tag, a.ach);
      ok(a.hab[0] === "t-moi" && a.hab.indexOf("t-acharne") === 3 && a.visMoi && a.visAch && a.bd.indexOf("t-bande") === a.bd.indexOf("parties") + 1 && a.bd.indexOf("t-acharne") < 0 && !a.coupe.length && !a.euro && a.nom === "Théo",
        "⏱️ en tête des Habitudes, ⌛ le marathonien en 4e (Théo, 04/12) ; 👥 juste après 🎮 parties ; aucun texte coupé à 390 px ; aucun montant" + tag, a);
      await p.evaluate(() => { document.querySelector(".jx-k[data-jxk='t-moi']").click(); }); await p.waitForTimeout(150);
      const ph = await p.evaluate(() => document.querySelector(".jx-kpi-t").innerText);
      ok(/^⏱️ Ton temps de jeu ce mois-ci : 2\u00a0h, tous jeux de Noël confondus\.$/.test(ph), "un toucher sur ⏱️ : la phrase entière" + tag, ph);
      await p.evaluate(() => { scrollTo(0, 0); const s = document.createElement("style"); s.id = "cap-cache"; s.textContent = ".tabbar, .topbar, header, .fab, .pastille-av { visibility: hidden !important; }"; document.head.appendChild(s); });
      const e = await p.$(".jx-stats"); const bx = await e.boundingBox(), kp = await (await p.$(".jx-kpi")).boundingBox();
      await p.screenshot({ path: CAP + "/temps-tuiles-390" + suf + ".png", clip: { x: 0, y: Math.max(0, bx.y - 4), width: 390, height: kp.y + kp.height - bx.y + 12 }, fullPage: true });
      await p.evaluate(() => { const x = document.getElementById("cap-cache"); if (x) x.remove(); });
      ok(!err.length, "⏱️ 0 erreur JS" + tag, err);
      await ctx.close();
    }
    { const { ctx, p, err } = await page(b, { session: ADMIN, ouvertes: [1, 2], adminOn: true, dsf: 2, temps: TB, ls: { "versus.podMode": "jeux", "versus.jxOnglet": "stats" } });
      await p.waitForTimeout(300); const a = await lire(p), N = "\u00a0";
      ok(a.moi && a.moi.v === "59" + N + "min" && !/≈|estimée/.test(a.moi.txt) && a.bande && a.bande.v === "1" + N + "h" + N + "44" && a.bande.lab === "à vous 2" && a.ach && a.ach.v === "59" + N + "min" && a.ach.lab === "Théo" && !a.coupe.length && !err.length,
        "même quand MA part est estimée, le chiffre tout court : ⏱️ 59 min, 👥 1 h 44 à vous 2, ⌛ Théo 59 min (ni « ≈ » ni « estimée ») ; 0 erreur JS", a);
      await p.evaluate(() => { scrollTo(0, 0); const s = document.createElement("style"); s.id = "cap-cache"; s.textContent = ".tabbar, .topbar, header, .fab, .pastille-av { visibility: hidden !important; }"; document.head.appendChild(s); });
      const kp = await (await p.$(".jx-kpi")).boundingBox(); await p.screenshot({ path: CAP + "/temps-tuiles-estime-390-clair.png", clip: { x: 0, y: Math.max(0, kp.y - 4), width: 390, height: kp.height + 8 } });
      // formats et cas limites (calcul pur)
      const f = await p.evaluate(() => ({ d: [0, 29, 30, 45 * 60, 3600, 3600 + 5 * 60, 2 * 3600 + 14 * 60, 11 * 3600, 11 * 3600 + 59 * 60 + 31, 125 * 3600].map(jxDuree),
        rien: jxTemps({}), vide: jxTemps({ temps: { cadeaux: { Kévin: 0 } } }), seul: (jxTemps({ temps: { cadeaux: { Kévin: 120 } } }) || {}).bande, moiAbsent: (jxTemps({ temps: { cadeaux: { Kévin: 120 } } }) || {}).moi,
        abime: jxTemps({ temps: { cadeaux: "x", inconnu: { Kévin: 999 } }, tempsEstime: null }) }));
      const n = s => s.replace(/ /g, "\u00a0");
      ok(JSON.stringify(f.d) === JSON.stringify(["moins d'1 min", "moins d'1 min", "1 min", "45 min", "1 h", "1 h 05", "2 h 14", "11 h", "12 h", "125 h"].map(n)),
        "formats français, espaces insécables : moins d'1 min · 1 min · 45 min · 1 h · 1 h 05 · 2 h 14 · 11 h · 12 h · 125 h", f.d);
      ok(f.rien === null && f.vide === null && f.abime === null && f.seul && f.seul.lab === "en tout" && f.seul.v === n("2 min") && f.moiAbsent === null,
        "aucun temps (ou données abîmées, jeu inconnu) : aucune tuile ; un seul joueur : « en tout » ; pas encore joué moi-même : pas de ⏱️", f);
      await ctx.close(); }
    { // aucun temps envoyé (ancien serveur) : aucune tuile de temps
      const { ctx, p, err } = await page(b, { session: ADMIN, ouvertes: [1, 2], adminOn: true, ls: { "versus.podMode": "jeux", "versus.jxOnglet": "stats" } });
      const a = await lire(p); ok(!a.moi && !a.bande && !a.ach && !err.length, "sans temps du serveur : aucune tuile ⏱️ 👥 ⌛, le reste inchangé", a); await ctx.close(); }
    // un joueur (et l'admin en « vue joueur »), avec le temps envoyé par le serveur : rien de nouveau, Podium identique à l'appli sans js/18-jeux.js
    for (const [lib, o] of [["un joueur (Clément)", { session: CLEMENT, ouvertes: [1, 2], temps: TA }], ["l'admin en « vue joueur »", { session: ADMIN, ouvertes: [1, 2, 3], adminOn: true, temps: TA, ls: { "versus.vueJoueur": "1", "versus.podMode": "jeux", "versus.jxOnglet": "stats" } }]]) {
      const A = await page(b, o), a = await empreinte(A.p), t = await A.p.evaluate(() => ({ k: document.querySelectorAll(".jx-k, .jx-kpi").length, txt: /⏱️|Ton temps|Le plus acharné|Le marathonien|à vous 5/.test(document.querySelector("#v-trophees").innerText) })); await A.ctx.close();
      const B = await page(b, Object.assign({ sans: true }, o)), z = await empreinte(B.p); await B.ctx.close();
      ok(!t.k && !t.txt && a.h === z.h && !a.jx && !A.err.length && !B.err.length, "⏱️ " + lib + " avec le temps envoyé : aucune tuile de temps, Podium identique à l'appli d'avant, 0 erreur JS", { t, meme: a.h === z.h, err: A.err.concat(B.err) });
    }
  }
  { // 9 · aucune mise à jour pendant que la page défile : elle attend que ce soit calme
    const { ctx, p, err } = await page(b, { session: ADMIN, ouvertes: [1, 2], adminOn: true, ls: { "versus.podMode": "jeux", "versus.jxOnglet": "stats" } });
    const r = await p.evaluate(async () => { const z = document.querySelector(".jx-stats"), av = z.querySelector(".jx-kpi").outerHTML;
      const S = JSON.parse(JSON.stringify(AVENT_SRV)); S.classements.cadeaux[0].essais = 99; AVENT_SRV = S;
      JX_GESTE.t = performance.now(); poserAventEntree(); const pendant = z.querySelector(".jx-kpi").outerHTML === av;
      await new Promise(f => setTimeout(f, 900)); return { pendant, apres: /99 essais/.test(z.querySelector(".jx-kpi").innerText) }; });
    ok(r.pendant && r.apres && !err.length, "🧘 pendant un défilement, les stats attendent ; elles se mettent à jour une fois la page calme", r);
    await ctx.close(); }
  { // 13 · 📈 (03/12, Théo) le 1er repère « 2 déc. », ⚡ le grand bond, ▶️ rejouer la course ; après le 24/12 ; serveur en panne (attente doublée)
    for (const sombre of [false, true]) {
      const tag = sombre ? " (sombre)" : " (clair)", suf = sombre ? "-sombre" : "-clair";
      const { ctx, p, err } = await page(b, { session: ADMIN, ouvertes: [1, 2, 3], adminOn: true, sombre, dsf: 2, ls: { "versus.podMode": "jeux", "versus.jxOnglet": "stats" } });
      await p.waitForTimeout(800);
      const g = await p.evaluate(() => { const z = document.querySelector('[data-jxb="g-roi"]'); return { x0: (z.querySelector(".jx-gx0") || {}).textContent, xs: [...z.querySelectorAll(".jx-gxl")].map(x => x.textContent), bd: z.querySelectorAll(".jx-gbd").length,
        gbt: (z.querySelector(".jx-gbt") || {}).innerText || "", btn: (z.querySelector(".jx-rejouer") || {}).innerText || "", rec: document.querySelectorAll('[data-jxb="g-rec"] .jx-rejouer, [data-jxb="g-rec"] .jx-gbd').length }; });
      ok(g.x0 === "2 déc." && g.xs.join("|") === "2 déc.|3" && g.bd === 1 && /^⚡ Le grand bond : Clément, \+5 pts le 3 déc\.$/.test(g.gbt) && /Rejouer la course/.test(g.btn) && g.rec === 0,
        "📈 course au roi : 1er repère « 2 déc. », ⚡ le grand bond (Clément, +5 pts le 3 déc., un seul marqueur), bouton ▶️ Rejouer la course (pas sur la courbe d'un record)" + tag, g);
      await p.evaluate(() => document.querySelector('[data-jxb="g-roi"]').scrollIntoView({ block: "start" })); await p.waitForTimeout(300);
      await bloc(p, '[data-jxb="g-roi"]', "40-course-roi-bond" + suf);
      await p.click(".jx-rejouer"); await p.waitForTimeout(150);
      const r1 = await p.evaluate(() => { const z = document.querySelector('[data-jxb="g-roi"]'); return { btn: z.querySelector(".jx-rejouer").innerText, cls: z.querySelector("svg").classList.contains("rejoue"), w: +z.querySelector(".jx-gclip").getAttribute("width"), glu: z.querySelector(".jx-glu").textContent }; });
      ok(/Arrêter/.test(r1.btn) && r1.cls && r1.w < 340 && /^Le 2 déc\. : 👑 Kévin en tête · 5 pts$/.test(r1.glu), "▶️ rejouer : la courbe se redessine depuis le 2 déc. (« Le 2 déc. : 👑 Kévin en tête · 5 pts »), le bouton devient ⏹ Arrêter" + tag, r1);
      if (!sombre) await bloc(p, '[data-jxb="g-roi"]', "41-rejouer-en-cours");
      await p.waitForTimeout(1300);
      const r2 = await p.evaluate(() => { const z = document.querySelector('[data-jxb="g-roi"]'); return { btn: z.querySelector(".jx-rejouer").innerText, cls: z.querySelector("svg").classList.contains("rejoue"), w: +z.querySelector(".jx-gclip").getAttribute("width"), glu: z.querySelector(".jx-glu").textContent, anim: JX_GESTE.anim }; });
      ok(/Rejouer la course/.test(r2.btn) && !r2.cls && r2.w === 340 && /^Le 3 déc\. : Kévin et Clément à égalité · 7 pts$/.test(r2.glu) && !r2.anim, "▶️ à la fin : tout est dessiné, « Le 3 déc. : Kévin et Clément à égalité · 7 pts », le bouton revient" + tag, r2);
      await p.click(".jx-rejouer"); await p.waitForTimeout(100); await p.click(".jx-rejouer"); await p.waitForTimeout(100);
      const r3 = await p.evaluate(() => { const z = document.querySelector('[data-jxb="g-roi"]'); return { btn: z.querySelector(".jx-rejouer").innerText, w: +z.querySelector(".jx-gclip").getAttribute("width"), anim: JX_GESTE.anim }; });
      ok(/Rejouer la course/.test(r3.btn) && r3.w === 340 && !r3.anim && !err.length, "⏹ un 2e toucher arrête : tout s'affiche aussitôt ; 0 erreur JS" + tag, { r3, err });
      await ctx.close();
    }
    { const { ctx, p, err } = await page(b, { session: ADMIN, ouvertes: [1, 2, 3], adminOn: true, reduit: true, ls: { "versus.podMode": "jeux", "versus.jxOnglet": "stats" } });
      const r = await p.evaluate(async () => { const z = document.querySelector('[data-jxb="g-roi"]'); z.querySelector(".jx-rejouer").click(); await new Promise(f => setTimeout(f, 50)); return { reduit, w: +z.querySelector(".jx-gclip").getAttribute("width"), glu: z.querySelector(".jx-glu").textContent }; });
      ok(r.reduit && r.w === 340 && /^Le 3 déc\./.test(r.glu) && !err.length, "▶️ mouvement réduit demandé : directement le dernier jour, jamais de courbe à moitié dessinée", r);
      await ctx.close(); }
    { // après le 24/12 : Noël 2026 est dans les archives ; 📊 Stats et 🏆 Classement disent « résultat final » et gardent les courbes
      const { ctx, p, err } = await page(b, { session: ADMIN, ouvertes: [1, 2, 3], adminOn: true, quand: "2026-12-26T10:00:00", figeNoel: true, ls: { "versus.podMode": "jeux", "versus.jxOnglet": "stats" } });
      await p.waitForTimeout(800);
      const r = await p.evaluate(() => ({ fige: aventFige(), tete: (document.querySelector(".jx-sh") || {}).innerText || "", svg: document.querySelectorAll('[data-jxb="g-roi"] svg').length, att: /arrivent/.test(document.querySelector(".jx-stats").innerText), bond: !!document.querySelector("[data-jxk='bond']"), gbt: (document.querySelector(".jx-gbt") || {}).innerText || "" }));
      ok(r.fige && /résultat final/.test(r.tete) && !/en direct/.test(r.tete) && r.svg === 1 && !r.att && !r.bond && /grand bond/.test(r.gbt) && !err.length, "après le 24/12 : 📊 Stats « résultat final », la course au roi reprise des archives (plus de « courbes arrivent »), pas de bond du jour", r);
      await p.evaluate(() => jxAllerOnglet("classement")); await p.waitForTimeout(300);
      const c = await p.evaluate(() => ([...document.querySelectorAll(".jx-sh")].find(x => !x.closest(".jxs")) || {}).innerText || "");
      ok(/résultat final/.test(c) && !/en direct/.test(c), "après le 24/12 : 🏆 Classement dit « résultat final »", c);
      await ctx.close(); }
    { // (relecture jeu-code-donnees) l'appli démarre sur ses données gardées (hors ligne un instant) : les courbes arrivent quand même dès que le serveur répond
      const { ctx, p, err } = await page(b, { session: ADMIN, ouvertes: [1, 2, 3], adminOn: true, ls: { "versus.podMode": "jeux", "versus.jxOnglet": "stats" } });
      const r = await p.evaluate(async () => { const src = SOURCE; Object.assign(JX_HISTO, { h: null, etat: "", t: 0, en: false, rate: 0, vieuxSrv: false }); SOURCE = "cache"; jxMajStats();
        jxChargerHisto(); const avant = { etat: JX_HISTO.etat, en: JX_HISTO.en, att: /arrivent/.test(document.querySelector(".jx-stats").innerText) };
        SOURCE = src; jxApresAvent(); await new Promise(f => setTimeout(f, 600)); await new Promise(f => jxQuandCalme ? jxQuandCalme(f) : f()); await new Promise(f => setTimeout(f, 300));
        return { avant, src, etat: JX_HISTO.etat, svg: document.querySelectorAll('[data-jxb="g-roi"] svg').length }; });
      ok(r.src === "api" && r.avant.etat === "vieux" && r.avant.en === false && r.avant.att && r.etat === "ok" && r.svg === 1 && !err.length,
        "démarrage sur les données gardées puis serveur qui répond : les courbes s'affichent (plus bloqué sur « arrivent bientôt »)", r);
      await ctx.close(); }
    { // serveur en panne : message neutre dans 📜 Archives, et l'attente double à chaque échec (20 s, 40 s… 10 min au plus)
      const o = { session: ADMIN, ouvertes: [1, 2, 3], adminOn: true, histoEchec: true, ls: { "versus.podMode": "jeux", "versus.jxOnglet": "archives" } }, { ctx, p, err } = await page(b, o);
      await p.waitForTimeout(800);
      const t = await p.evaluate(() => { const x = [...document.querySelectorAll(".jx-stats .jxs, .jx-stats .jx-et, .jx-stats .jx-feu")]; x.forEach(e => e.style.display = "none");   /* 🔁⏱️ (06/12) + sans la ligne grise des essais et du temps */ const r = document.querySelector(".jx-stats").innerText; x.forEach(e => e.style.display = ""); return r; });   /* v22.08 : sans l'aperçu admin 🎮 (tsaison-jeux.js) */
      const n0 = o.nHisto || 0;
      const r = await p.evaluate(() => { const L = []; JX_HISTO.en = false; JX_HISTO.rate = 3;
        JX_HISTO.t = Date.now() - 150000; jxChargerHisto(); L.push(JX_HISTO.en); JX_HISTO.en = false;
        JX_HISTO.t = Date.now() - 170000; jxChargerHisto(); L.push(JX_HISTO.en); return L; });
      await p.waitForTimeout(500);
      const r2 = await p.evaluate(() => { JX_HISTO.en = false; JX_HISTO.rate = 30; JX_HISTO.t = Date.now() - 590000; jxChargerHisto(); const a = JX_HISTO.en; JX_HISTO.en = false; JX_HISTO.t = Date.now() - 610000; jxChargerHisto(); return [a, JX_HISTO.en]; });
      ok(/n'ont pas pu se charger pour l'instant/.test(t) && !/archivés ici le 25 décembre/.test(t) && n0 >= 1 && r[0] === false && r[1] === true && r2[0] === false && r2[1] === true && !err.length,
        "serveur en panne : 📜 « Les archives n'ont pas pu se charger pour l'instant », et l'attente double (3 échecs : rien avant 160 s ; jamais plus de 10 min)", { t: t.slice(0, 200), n0, r, r2, err });
      await ctx.close(); }
    { // 👉 (Théo, 03/12) glisser à gauche / à droite : le sous-onglet voisin (Jeux puis Bourse) ; jamais sur une courbe, jamais en faisant défiler la page
      const { ctx, p, err } = await page(b, { session: ADMIN, ouvertes: [1, 2, 3], adminOn: true, ls: { "versus.podMode": "jeux", "versus.jxOnglet": "jouer" } });
      const gl = (sel, dx, dy, ms) => p.evaluate(async ([sel, dx, dy, ms]) => { const el = document.querySelector(sel); if (!el) return "absent " + sel; el.scrollIntoView({ block: "center" }); const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + Math.min(20, r.height / 2);
          const T = (cx, cy) => new Touch({ identifier: 1, target: el, clientX: cx, clientY: cy });
          el.dispatchEvent(new TouchEvent("touchstart", { bubbles: true, touches: [T(x, y)], changedTouches: [T(x, y)] })); await new Promise(f => setTimeout(f, ms || 120));
          el.dispatchEvent(new TouchEvent("touchend", { bubbles: true, touches: [], changedTouches: [T(x + dx, y + dy)] })); await new Promise(f => setTimeout(f, 350));
          return jxMode() === "jeux" ? jxOnglet() : jxMode() === "vitrine" ? "vitrine:" + VIT.sous : "bourse:" + ongletPodium(); }, [sel, dx, dy, ms]);
      const L = [];
      L.push(await gl(".jx-stats", -120, 10));   // → classement
      L.push(await gl(".jx-stats", -120, 0));    // → stats
      await p.waitForSelector('[data-jxb="g-roi"] svg', { timeout: 8000 }).catch(() => { });
      L.push(await gl('[data-jxb="g-roi"] svg', -150, 0));   // sur la courbe : on la lit, on ne change pas d'onglet
      L.push(await gl(".jx-stats", -40, 0));     // trop court
      L.push(await gl(".jx-stats", -90, 80));    // surtout vers le bas : la page défile
      L.push(await gl(".jx-stats", -120, 0, 900));   // trop lent
      L.push(await gl(".jx-stats", 120, 0));     // ← classement
      L.push(await gl(".jx-stats", -120, 0)); L.push(await gl(".jx-stats", -120, 0)); L.push(await gl(".jx-stats", -120, 0));   // stats, archives, puis rien (pas de tour complet)
      await p.evaluate(() => { jxChoisir("bourse"); ETAT.podium = "stand"; rendreTrophees(); }); await p.waitForTimeout(500);
      const bo = await p.evaluate(() => [...document.querySelectorAll("#v-trophees .saison .pod-tabs button")].filter(x => x.offsetParent).map(x => x.dataset.pod).join());
      const B = [await gl("#v-trophees .saison .s-corps", 120, 0), await gl("#v-trophees .saison .pod-tabs", -120, 0)];
      ok(L.join() === "classement,stats,stats,stats,stats,stats,classement,stats,objets,vitrine:montrer" && /stand/.test(bo) && B[0] === "bourse:gp" && B[1] === "bourse:stand" && !err.length,
        "👉 glisser : Jouer → Classement → Stats ; rien sur la courbe, ni trop court, ni en faisant défiler, ni trop lent ; ← revient ; au bout des Jeux → 🗄️ Vitrine (v22.07) ; dans 🏁 Bourse aussi (Stand ← Course)", { L, bo, B, err });
      await ctx.close(); }
    { // 👉 un joueur (jeux pas encore ouverts) : aucun glissement, rien ne change pour lui
      const { ctx, p, err } = await page(b, { session: CLEMENT, ouvertes: [1, 2, 3] });
      const r = await p.evaluate(() => ({ actif: jxActif(), g: jxGlisserVers(1) }));
      ok(r.actif === false && r.g === false && !err.length, "👉 joueur (stats pas encore ouvertes) : le glissement ne fait rien", r);
      await ctx.close(); }
  }
  await b.close();
  console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI");
  process.exit(ko.length ? 1 : 0);
})();
