/* Test (04/12/2026, Théo : « fais-moi l'ensemble des mini-jeux ») · v22.14 · les 33 petits jeux de février à décembre 2027 (js/21-petits-jeux.js).
   V139 (04/12, formule « fouille + 2 petits jeux ») : ces 33 jeux sont en RÉSERVE (le fichier n'est plus chargé par l'appli). Ce test le charge à la
   main et vérifie qu'ils tiennent toujours debout : chacun se lance (jeuSemaine, aperçu), se joue 3 s (touchers et glissés automatiques) sans erreur,
   dessine son décor (pas une toile vide) ; rien n'est envoyé au serveur ; l'appli ne charge pas la réserve ; SEM_JEUX ne contient que les nouveaux jeux (janvier, février).
   Fausses données (serveurs Google interceptés). Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/tpetits-jeux.js */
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
const ONGLET = async (p, o) => { await p.evaluate(o => document.querySelector("#v-trophees .jx-tabs [data-jxo='" + o + "']").click(), o); await p.waitForTimeout(500); };
(async () => { const b = await chromium.launch();
  const { ctx, p, err } = await page(b, { session: ADMIN, ouvertes: [1, 2, 3], adminOn: true, sombre: true });
  const envois = []; p.on("request", r => { if (/script\.google/.test(r.url())) { try { const c = JSON.parse(r.postData() || "{}"); if (c.action === "semaine") envois.push(c.op); } catch (e) { } } });
  ok(await p.evaluate(() => typeof SEM_PREVU === "undefined" && typeof jeuSemaine === "undefined" && ![...document.scripts].some(s => /21-petits-jeux/.test(s.src))), "l'appli ne charge plus la réserve (js/21-petits-jeux.js)", null);
  await p.addScriptTag({ url: "js/21-petits-jeux.js" }); await p.waitForTimeout(200);
  const L = await p.evaluate(() => Object.keys(SEM_PREVU).flatMap(m => Object.keys(SEM_PREVU[m]).map(s => [m + "-" + s, SEM_PREVU[m][s]])));
  ok(L.length === 33, "33 petits jeux de février à décembre (3 par mois)", L.length);
  ok(await p.evaluate(() => Object.keys(SEM_JEUX).length >= 2 && Object.keys(SEM_JEUX).every(k => /^2027(0[1-9]|1[01])$/.test(k)) && Object.values(SEM_JEUX).every(m => Object.values(m).every(id => typeof PJ_CAT !== "undefined" && PJ_CAT[id]))), "chez les joueurs, seuls les nouveaux petits jeux existent (SEM_JEUX : des mois de 2027, tous de la base commune js/23-pj.js), aucun de la réserve", null);
  const ids = new Set(L.map(x => x[1])); ok(ids.size === 33, "33 noms différents", ids.size);
  for (const [cle, id] of L) {
    await p.evaluate(([c, id]) => { const ov = document.createElement("div"); ov.className = "sem-ov"; ov.innerHTML = '<div class="sem-carte"><h3>' + SEM_DEFS[id].ico + " " + SEM_DEFS[id].nom + '</h3><div class="sem-jeu"></div></div>';
      document.body.appendChild(ov); ov.jeu = jeuSemaine(ov.querySelector(".sem-jeu"), id, { cle: c, apercu: true }); }, [cle, id]); await p.waitForTimeout(250);
    const t = await p.evaluate(() => ({ h: (document.querySelector(".sem-ov h3") || {}).textContent }));
    await p.evaluate(() => document.querySelector('.sem-ov [data-semj="go"]').click()); await p.waitForTimeout(200);
    const box = await p.evaluate(() => { const r = document.querySelector(".sem-ov canvas").getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
    for (let k = 0; k < 14; k++) { const x = box.x + box.w * (.2 + .6 * ((k * 37) % 10) / 10), y = box.y + box.h * (.3 + .5 * ((k * 53) % 10) / 10);
      await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + 20, y); await p.mouse.up(); await p.waitForTimeout(180); }
    const g = await p.evaluate(() => { const ov = document.querySelector(".sem-ov"), G = ov.jeu.etat(), c = ov.querySelector("canvas"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
      const coul = new Set(); for (let i = 0; i < d.length; i += 4 * 97) coul.add((d[i] >> 4) + "," + (d[i + 1] >> 4) + "," + (d[i + 2] >> 4)); return { t: G.t, fin: G.fin, couleurs: coul.size }; });
    ok(g.t > 0 && g.couleurs > 12, cle + " " + id + " · " + t.h + " : se lance et se dessine", { t, g });
    await p.screenshot({ path: DOSSIER + "/" + cle + "-" + id + ".png", clip: { x: box.x, y: box.y - 70, width: box.w, height: box.h + 70 } });
    await p.evaluate(() => fermerSemaine()); }
  ok(!envois.length, "rien n'est envoyé au serveur (aperçu)", envois);
  ok(!err.length, "0 erreur JS", err);
  await ctx.close(); await b.close(); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout OUI · captures : " + DOSSIER); process.exit(ko.length ? 1 : 0); })();
