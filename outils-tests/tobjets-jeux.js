/* Test (04/12/2026, Théo : « séparer les cosmétiques de la Bourse et des mini-jeux ») · étapes 1 et 2 :
   1. Écurie : filtre « Tout · 🏁 Bourse · 🎮 Jeux » (admin seul, ECU_FIL_ADMIN_SEUL), compteurs et grille filtrés, pastille 🎮 sur les objets des jeux ; rien chez un joueur ;
   2. 🎮 Jeux : sous-onglet 🎁 Objets à la place de 📜 Archives (à toi + Équiper → l'Écurie ; à gagner 🔒 ; aucun secret : ni objets du roi, ni du trésor, ni des mini-jeux à venir) ;
      📜 « Mois passés » en bas du 🏆 Classement (et ‹ Retour).
   Fausses données (serveurs Google interceptés). Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/tobjets-jeux.js  (PORT=…, CAPTURES=…) */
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

const ko = [], ok = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c ? "" : "  →  " + JSON.stringify(d))); if (!c) ko.push(m); };
const ONGLET = async (p, o) => { await p.evaluate(o => document.querySelector("#v-trophees .jx-tabs [data-jxo='" + o + "']").click(), o); await p.waitForTimeout(500);
  if (o === "objets") { await p.evaluate(() => { const b = document.querySelector("#v-trophees [data-jx-sous='objets']"); if (b) b.click(); }); await p.waitForTimeout(400); } };   // v22.13 : le Butin admin a des sous-onglets
(async () => { const b = await chromium.launch(); fs.mkdirSync(DOSSIER, { recursive: true });
  for (const sombre of [false, true]) { const tag = sombre ? " (sombre)" : " (clair)", suf = sombre ? "-sombre" : "-clair";
    const { ctx, p, err } = await page(b, { session: ADMIN, ouvertes: [1, 2, 3], adminOn: true, sombre, dsf: 2, ls: { "versus.podMode": "jeux", "versus.jxOnglet": "jouer" } });
    // Théo a gagné un objet des jeux (plaque « Chercheur de Noël ») : faux déblocage, pour Équiper
    await p.evaluate(() => { const d0 = window.debloques; window.debloques = n => { const s = new Set(d0(n)); if (n === "Théo") { s.add("plaque.chercheur"); s.add("trainee.flocons"); } return s; }; });
    await ONGLET(p, "objets");
    const o = await p.evaluate(() => { const z = document.querySelector(".jx-stats"); return { tabs: [...document.querySelectorAll(".jx-tabs button")].map(x => x.dataset.jxo).join(), t: z.innerText,
      // (16/12/2026) 🎁 Objets en grille façon succès : « à toi » = cases .a-moi, « à gagner » = cases .bloque (avant : blocs obj-a / obj-b) ;
      // la rangée des tris défile exprès (.jx-otri) : ses boutons hors écran ne comptent pas, la rangée elle-même si
      a: [...z.querySelectorAll("li.jx-oc.a-moi [data-jx-obj]")].map(x => x.dataset.jxObj), bl: [...z.querySelectorAll("li.jx-oc.bloque [data-jx-obj]")].map(x => x.dataset.jxObj),
      deb: [...z.querySelectorAll("*")].filter(e => !(e.closest(".jx-otri") && !e.classList.contains("jx-otri"))).filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).length }; });
    ok(o.tabs === "jouer,classement,objets", "3 sous-onglets : Jouer · Classement · 🎖️ Butin (plus d'Archives ; 📊 Stats fondu dans Classement le 15/12/2026)" + tag, o.tabs);
    ok(o.a.includes("plaque.chercheur") && o.a.includes("trainee.flocons") && /✓/.test(o.t), "✅ À toi : la plaque « Chercheur de Noël » et la traînée Flocons, avec le petit ✓ (« Équiper » dans la case ouverte)" + tag, o);
    ok(["plaque.hiver26", "plaque.hiverdore"].every(k => o.bl.includes(k)), "🔒 À gagner : les souvenirs du calendrier annoncés à tous (Hiver 2026, Hiver 2026 doré)" + tag, o.bl);
    ok(!o.bl.concat(o.a).some(k => /roinoel|houx|chercheuror|epice|voliere|cheshire|precieux|eywa|kyber|toquedor|joyce|ithaque|bataillon|ticketor/.test(k)), "aucun secret : ni objets du roi de Noël, ni plaque dorée du trésor, ni objets des mini-jeux à venir" + tag, o.bl);
    ok(!o.deb && /Vitrine/.test(o.t), "rien ne dépasse à 390 px ; la note renvoie à la 🗄️ Vitrine" + tag, o.deb);
    await p.evaluate(() => scrollTo(0, document.querySelector(".jx-tabs").getBoundingClientRect().top + scrollY - 70)); await p.waitForTimeout(200);   // (16/12/2026) inchangé avec la grille
    await p.screenshot({ path: DOSSIER + "/1-objets" + suf + ".png" });
    await p.evaluate(() => document.querySelector("[data-jx-obj='plaque.hiver26']").click()); await p.waitForTimeout(250);
    ok(await p.evaluate(() => /cadeau de la case du 24|case du 24/.test(document.querySelector("[data-jxb='obj-plaque.hiver26']").innerText)), "toucher une ligne : comment l'avoir (la case du 24)" + tag);
    await p.evaluate(() => document.querySelector("[data-jx-obj='plaque.chercheur']").click()); await p.waitForTimeout(250);   // (16/12/2026) « Équiper » dans la case ouverte
    await p.evaluate(() => document.querySelector("[data-jx-equip='plaque.chercheur']").click()); await p.waitForTimeout(1200);
    const pv = await p.evaluate(() => ({ mode: jxMode(), sous: VIT.sous }));
    ok(pv.mode === "vitrine" && pv.sous === "montrer", "« Équiper » une plaque : elle se pose dans 🗄️ Vitrine (étape 4)" + tag, pv);
    await p.evaluate(() => { jxChoisir("jeux"); rendreTrophees(); }); await p.waitForTimeout(500);
    await p.evaluate(() => document.querySelector("[data-jx-obj='trainee.flocons']").click()); await p.waitForTimeout(250);
    await p.evaluate(() => document.querySelector("[data-jx-equip='trainee.flocons']").click()); await p.waitForTimeout(1500);
    const e = await p.evaluate(() => ({ mode: localStorage.getItem("versus.podMode"), pod: ETAT.podium, cat: ECU_SLOT, q: ECU_Q, plaque: ECU && ECU.e.trainee, fil: localStorage.getItem("versus.ecuFam"),
      fb: [...document.querySelectorAll(".ecu-fil button")].map(x => x.textContent + ":" + x.getAttribute("aria-pressed")).join("|"), ids: [...document.querySelectorAll(".etageres .it[data-item]")].map(x => x.dataset.item) }));
    ok(e.mode === "bourse" && e.pod === "ecurie" && e.cat === "trainee" && e.plaque === "flocons" && e.fil === "jeux" && /🎮 Jeux:true/.test(e.fb) && e.ids.includes("flocons") && !e.ids.includes("simple"),
      "« Équiper » : Bourse › Écurie, catégorie Traînée, filtre 🎮 Jeux, Flocons essayée (pas encore enregistrée)" + tag, e);
    await p.evaluate(() => document.querySelector(".ecu-fil").scrollIntoView({ block: "center" })); await p.waitForTimeout(300); await p.screenshot({ path: DOSSIER + "/2-ecurie-filtre-jeux" + suf + ".png" });
    await p.evaluate(() => document.querySelector("[data-ecu-fam='bourse']").click()); await p.waitForTimeout(400);
    const f2 = await p.evaluate(() => ({ ids: [...document.querySelectorAll(".etageres .it[data-item]")].map(x => x.dataset.item), c: document.querySelector("[data-ecu-cat='trainee'] small").textContent }));
    ok(!f2.ids.includes("flocons") && f2.ids.includes("simple"), "🏁 Bourse : la traînée des jeux disparaît, la traînée de série reste (compteur « " + f2.c + " »)" + tag, f2);
    await p.evaluate(() => document.querySelector("[data-ecu-fam='tout']").click()); await p.waitForTimeout(400);
    const f3 = await p.evaluate(() => ({ ids: [...document.querySelectorAll(".etageres .it[data-item]")].map(x => x.dataset.item), pip: [...document.querySelectorAll(".etageres .it-fam")].map(x => x.closest(".it").dataset.item) }));
    ok(f3.ids.includes("flocons") && f3.ids.includes("simple") && f3.pip.join() === "flocons", "Tout : tout revient, et seule la traînée des jeux porte la pastille 🎮" + tag, f3);
    await p.evaluate(() => document.querySelector(".ecu-fil").scrollIntoView({ block: "center" })); await p.waitForTimeout(300); await p.screenshot({ path: DOSSIER + "/3-ecurie-tout" + suf + ".png" });
    // 📜 Mois passés : retiré exprès (Théo, 15/12/2026 : « tu peux l'enlever carrément ») ; chaque mois et Noël 2026 se choisissent dans le sélecteur du 🏆 Classement (js/37-classement-jeux.js)
    // (test mis à jour le 16/12/2026 : avant, il ouvrait le lien [data-jx-archv='1'], qui n'existe plus)
    await p.evaluate(() => { ECU = null; jxChoisir("jeux"); rendreTrophees(); }); await p.waitForTimeout(500); await ONGLET(p, "classement");
    const l = await p.evaluate(() => { const s = document.querySelector(".jxc-per") || (document.querySelector("[data-jxc-p]") || {}).parentElement; if (s && s.scrollIntoView) s.scrollIntoView({ block: "center" });
      return { lien: !!document.querySelector("[data-jx-archv='1']"), mp: /Mois passés/.test((document.querySelector("#v-trophees") || {}).innerText || ""), per: [...document.querySelectorAll("[data-jxc-p]")].map(x => x.textContent.trim()) }; }); await p.waitForTimeout(200);
    await p.screenshot({ path: DOSSIER + "/4-classement-periodes" + suf + ".png" });
    ok(!l.lien && !l.mp && l.per.length >= 2, "🏆 Classement : plus de lien « 📜 Mois passés », les périodes se choisissent dans le sélecteur" + tag, l);
    ok(!err.length, "0 erreur JS" + tag, err); await ctx.close(); }
  { // v22.09 (Théo, 04/12) : un joueur a le filtre « Tout · 🏁 Bourse · 🎮 Jeux » dans l'écurie, comme l'admin
    const { ctx, p, err } = await page(b, { session: CLEMENT, ouvertes: [1, 2, 3] });
    await p.evaluate(() => { ETAT.podium = "ecurie"; garder(); rendreTrophees(); }); await p.waitForTimeout(800);
    const j = await p.evaluate(() => ({ fil: !!document.querySelector(".ecu-fil"), pip: document.querySelectorAll(".it-fam").length, it: document.querySelectorAll(".etageres .it").length }));
    ok(j.fil && j.it > 0 && !err.length, "un joueur (Clément) : le filtre 🏁 / 🎮 dans l'écurie ; 0 erreur JS", { j, err }); await ctx.close(); }
  await b.close(); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI"); process.exit(ko.length ? 1 : 0);
})();
