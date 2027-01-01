/* Test (05/12/2026, Théo : « pour la fouille, mettre aussi un cadenas le 16 » ; « en mode admin, Tout afficher = tout affiché, ou la Vue joueur date par date »)
   🎮 Jeux › Jouer, dans l'ordre : 🎮 grand jeu (dès le 1er) · 🎲 petit jeu (🔒 ouvre le 8) · 🗝️ fouille (🔒 ouvre le 16) ; js/18-jeux.js, js/admin.js,
   bandeau de simulation (js/8-eredor-demarrage.js). Fausses données uniquement (serveurs Google interceptés, textes « EXEMPLE »).
   1. un joueur (Clément) les 1, 7, 8, 15, 16 et 31 janvier 2027, puis le 1er février : cadenas présents / absents, ordre chronologique,
      rien de la fouille dans la page avant le 16 (ni énigme, ni indice, ni objet, ni lieu : lus dans le dépôt privé, jamais affichés ici) ;
      le serveur a le dernier mot (le 16 avec « prochain » : encore fermée) ; décembre 2026 : la fouille de la chauffe ouverte, rien de 2027 ;
      janvier 2028 : plus de fouille ; captures le 5, le 10 et le 16 (390 px, clair et sombre) ;
   2. l'admin en « Tout afficher » : les 3 jeux de 2027, sans cadenas, mois par mois ; un joueur qui force ces réglages ne voit rien de tout ça ;
   3. l'admin en « Vue joueur » à une date : les 3 jeux tels qu'un joueur les voit, cadenas compris ; 📅 Date par date (Réglages › 🛠️ Admin › 🧰 Outils) ;
      ◀ ▶ dans le bandeau ; « Revenir au réel » ; aucun appel d'écriture vers le serveur pendant la simulation ; captures de l'outil.
   0 erreur JS, rien ne déborde à 390 px.
   Lancer depuis la racine : python3 -m http.server 8771 &  puis  node outils-tests/tjouer-cadenas.js   (PORT=…, CAPTURES=…, APP_SCRIPTS=…) */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const { genereDe } = require("./heure-serveur.js");   // audit 15/12 : les données du faux serveur datées à l'heure du test
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "jouer-cadenas");
fs.mkdirSync(DOSSIER, { recursive: true });
const RACINE = process.env.APP_SCRIPTS || path.join(__dirname, "..", "..", "app_scripts");
const ko = [], ok = (c, m, d) => { console.log((c ? "OUI " : "NON ") + m + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 500))); if (!c) ko.push(m); };

/* 🔒 les secrets de la fouille de janvier 2027 (énigme, indices, objet), lus dans le dépôt PRIVÉ : seulement comparés, jamais affichés */
const SECRETS = (() => { try { const src = fs.readFileSync(path.join(RACINE, "versus", "Tresors.js"), "utf8"), i = src.indexOf("saison: 2027, mois: 1,"); if (i < 0) return null;
  const bloc = src.slice(i, src.indexOf("},", src.indexOf("indice2", i)) + 1), l = [];
  for (const m of bloc.matchAll(/(?:enigme|indice2|indice3|type):\s*(['"])((?:\\.|(?!\1).)*)\1/g)) l.push(m[2].replace(/\\(['"])/g, "$1").slice(0, 40));
  return l.length ? l : null; } catch (e) { return null; } })();

const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 140, genere: "2026-12-05T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202611, 1000, 0.01), ligne(202612, 1010, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202611, 0.01], [202612, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
/** une fausse carte du grand jeu (type « choix », textes EXEMPLE) pour le mois de j */
const mj = j => { const m = Math.floor(j / 100); return { ok: true, ouvert: true, aujourdhui: j, calendrier: [{ mois: m, ouvert: true, id: "x", univers: "silverstone", ico: "🎮", titre: "EXEMPLE" }], finis: [],
  courant: { mois: m, id: "x", univers: "silverstone", type: "choix", contenu: { ico: "🎮", titre: "EXEMPLE grand jeu", but: "Ton but : EXEMPLE", accroche: "Accroche EXEMPLE.", regle: ["Règle EXEMPLE."], recompense: "EXEMPLE" },
    recompense: { trophee: { ico: "🏅", nom: "EXEMPLE" }, titre: "EXEMPLE", objet: ["plaque", "epice"] }, etat: { fait: false, jour: j % 100, scene: {}, ligne: [], tableau: [] } } }; };
const ADMIN = { role: "admin" }, CLEMENT = { role: "perso", nom: "Clément" };
/** les actions qui écrivent (ou qui passent par posterAdmin) : aucune ne doit partir pendant une simulation */
const ECRIT_F = ["tresors?", "tresorDepart", "tresorArret", "tresorTrouve"];   // (les actions de la fouille, à part : ttresor-secret lit ligne par ligne)
const ECRIT = new RegExp("^(ecurie|semaine|" + ECRIT_F.join("|") + "|mj|avent|aventCase|jeux|tickets|deballer|anneau|hibou|croquet|ver|montagnes|croiseur|coupdefeu|fuite|traversee|chocolaterie|grappin|carte|duel|prono|vote|rival|releve|saisie)$");

/** o : { quand (« 2027-01-05 »), session, admin (mode admin allumé), ls (au 1er chargement seulement), prochain (false = le serveur dit « ouverte ») } */
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: o.dsf || 1, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [], req = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  const t = new Date(o.quand + "T10:00:00"), j = +o.quand.replace(/-/g, ""), mois = Math.floor(j / 100);
  await p.clock.setFixedTime(t);
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"); req.push(c.action + (c.op ? "/" + c.op : ""));
    const rep = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    if (c.action === "semaine") return rep({ ok: true, ouvert: j >= 20270101, maintenant: t.getTime(), semaines: [] });
    if (c.action === "tresors") { const ferme = o.prochain !== undefined ? o.prochain : mois >= 202701 && j % 100 < 16;
      return rep({ ok: true, tresors: o.trouve ? [{ circuit: o.trouve, saison: Math.floor(mois / 100), mois: mois % 100 }] : [], trouves: o.trouve ? [o.trouve] : [], total: 0, maintenant: t.getTime(), prochain: ferme && mois <= 202712 ? { circuit: "x", saison: Math.floor(mois / 100), mois: mois % 100, ouvre: mois * 100 + 16 } : null }); }
    if (c.action === "mj") return rep(j >= 20270101 && j < 20280101 && mois % 100 !== 10 ? mj(j) : { ok: true, ouvert: false });
    rep(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "avent" || c.action === "aventCase" ? { ok: true, ouvert: false, repart: 1 } : c.action === "jeux" ? { ok: false } : Object.assign(donnees(o.session), { genere: genereDe(t) })); });
  await p.addInitScript(f => { if (sessionStorage.getItem("t.init")) return; sessionStorage.setItem("t.init", "1");
    for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "chauffeFete:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]", "portraitOu:1", "podMode:jeux", "jxOnglet:jouer"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    for (let m = 202612; m <= 202812; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); localStorage.setItem("versus.mjFin." + m, "1"); localStorage.setItem("versus.annonce." + m, "1"); }   // 16/12/2026 : + l'annonce du 20 (ouverte à tous le 11/12), déjà vue : elle recouvrait les boutons
    localStorage.setItem("versus.gpVu.2027", "202712"); localStorage.setItem("versus.baVu.2027", "999999"); localStorage.setItem("versus.baVu.2026", "999999"); localStorage.setItem("versus.baVu.2028", "999999");
    if (f.admin) sessionStorage.setItem("versus.adminOn", "1"); Object.keys(f.ls || {}).forEach(k => localStorage.setItem(k, f.ls[k])); }, { admin: !!o.admin, ls: o.ls });
  await p.goto(URL + "#trophees"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 });
  await pret(p);
  return { ctx, p, err, req };
}
/** la page est là, rien par-dessus, sur 🎮 Jeux › Jouer */
async function pret(p) {
  await p.waitForTimeout(1500);
  await p.evaluate(async () => { document.querySelectorAll(".tuto, .revel, .regles, .bulle-portrait, .ba, .nvs, .av-ov, .mj-rev, .ere-voile, .nv-bulle").forEach(x => x.remove());
    try { if (typeof chargerSemaine === "function" && semPeutCharger()) await chargerSemaine(0); } catch (e) { }
    try { if (typeof chargerTresors === "function") { TRESORS_T = 0; await chargerTresors(); } } catch (e) { }
    if (typeof jxActif === "function" && jxActif()) { jxChoisir("jeux"); jxChoisirOnglet("jouer"); } allerA("trophees"); rendreTrophees(); });
  await p.waitForTimeout(900);
  await p.evaluate(() => document.querySelectorAll(".tuto, .revel, .regles, .bulle-portrait, .ba, .nvs, .av-ov, .mj-rev, .ere-voile, .nv-bulle").forEach(x => x.remove()));
}
/** ce que montre 🎮 Jouer : chaque carte (grand jeu, petit jeu, fouille) avec sa position verticale, son texte, ses cadenas, ses boutons */
const jouer = p => p.evaluate(() => {
  const v = document.querySelector("#v-trophees"), vis = e => !!e && !!e.getBoundingClientRect().height, y = e => Math.round(e.getBoundingClientRect().top);
  const c = (sel, root) => { const e = (root || v).querySelector(sel); return vis(e) ? { y: y(e), t: e.innerText.replace(/\s+/g, " ").trim(), cad: (e.innerText.match(/🔒/g) || []).length, b: [...e.querySelectorAll("button")].map(x => x.innerText.trim()) } : null; };
  return { grand: c(".jx-mj .mj-carte") || c(".jxf-grand"), petit: c(".sem-bloc") || c(".jx-semsim"), fouille: c(".jxf-avenir:not(.ph-jxf), .jxf-ouvert:not(.jxf-grand):not(.ph-jxf)"), ap: c(".jxf-ap"),
    cls: v.className, html: document.documentElement.innerHTML, bande: (document.querySelector("#simu-band:not([hidden])") || {}).innerText || "",
    deb: [...v.querySelectorAll("*")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1) && !e.closest(".scroll-x, .jx-car, .pod-tabs, .jxf-mois, .sem-flou"); }).map(e => e.className || e.tagName).slice(0, 5)
      .concat(document.documentElement.scrollWidth > innerWidth + 1 ? ["la page défile de côté"] : []) }; });
const sansHtml = x => { const y = Object.assign({}, x); delete y.html; return y; };
/** vue joueur de l'admin : le haut de l'appli (le bandeau jaune de la date simulée), puis 🎮 Jouer */
const captureHaut = async (p, nom) => { await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300); await p.screenshot({ path: path.join(DOSSIER, nom + "-haut.png") }); return capture(p, nom); };
const capture = async (p, nom) => { await p.evaluate(() => { const t = document.querySelector("#v-trophees .jx-tabs"); if (t) { t.scrollIntoView({ block: "start" }); scrollBy(0, -8); } }); await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(DOSSIER, nom + ".png") }); };

(async () => {
  const b = await chromium.launch();
  ok(!!SECRETS, "les secrets de la fouille de janvier sont lus dans le dépôt privé (pour vérifier qu'ils ne fuient pas ; jamais affichés)" + (SECRETS ? "" : " · APP_SCRIPTS=" + RACINE));

  /* 1 · un joueur, jour par jour */
  const JOURS = [["2027-01-01", "avenir", "avenir"], ["2027-01-07", "avenir", "avenir"], ["2027-01-08", "ouvert", "avenir"], ["2027-01-15", "ouvert", "avenir"], ["2027-01-16", "ouvert", "ouvert"], ["2027-01-31", "ouvert", "ouvert"], ["2027-02-01", "avenir", "avenir"]];
  for (const [quand, pe, fo] of JOURS) {
    const { ctx, p, err, req } = await page(b, { quand, session: CLEMENT }); const e = await jouer(p), tag = " · joueur le " + quand;
    const lPetit = e.petit ? e.petit.t : "", lFou = e.fouille ? e.fouille.t : "";
    ok(!!e.grand && /grand jeu/i.test(e.grand.t) && !e.grand.cad, "🎮 le grand jeu est là, jouable (sans cadenas)" + tag, e.grand);
    const petitOk = pe === "avenir" ? /🔒 ouvre le 8/.test(lPetit) && !e.petit.b.some(x => /Jouer/.test(x)) : /▶ Jouer/.test(lPetit) && !/🔒 ouvre le 8\b/.test(lPetit.replace(/Le petit jeu de janvier[^·]*· du[^·]*·?/, ""));
    ok(!!e.petit && petitOk, "🎲 petit jeu : " + (pe === "avenir" ? "🔒 ouvre le 8 (pas de « Jouer »)" : "« ▶ Jouer »") + tag, e.petit);
    ok(!!e.fouille && (fo === "avenir" ? /🔒 ouvre le 16/.test(lFou) && /La fouille d(e |')\S+/.test(lFou) && !e.fouille.b.length : /🗝️ Fouiller/.test(lFou) && !e.fouille.cad),
      "🗝️ fouille : " + (fo === "avenir" ? "🔒 ouvre le 16, aucun bouton" : "ouverte, « 🗝️ Fouiller », plus de cadenas") + tag, e.fouille);
    ok(e.grand && e.petit && e.fouille && e.grand.y < e.petit.y && e.petit.y < e.fouille.y, "ordre chronologique : grand jeu, puis petit jeu, puis fouille" + tag, e.grand && e.petit && e.fouille ? [e.grand.y, e.petit.y, e.fouille.y] : null);
    if (fo === "avenir" && SECRETS) ok(SECRETS.every(s => !e.html.includes(s)) && !/énigme\s*:/i.test(lFou), "🔒 rien de la fouille dans la page avant le 16 (ni énigme, ni indice, ni objet)" + tag);
    ok(!e.ap && !/jxf-grand|jx-semsim|data-djour|regl-adm/.test(e.html), "un joueur ne voit aucun outil ni aperçu admin" + tag);
    ok(!e.deb.length, "rien ne déborde à 390 px" + tag, e.deb);
    ok(!err.length, "0 erreur JS" + tag, err); await ctx.close(); }
  /* 1 bis · le serveur a le dernier mot : le 16 au matin, s'il dit encore « prochain », la fouille reste fermée */
  { const { ctx, p, err } = await page(b, { quand: "2027-01-16", session: CLEMENT, prochain: true }); const e = await jouer(p);
    ok(e.fouille && /🔒 ouvre le 16/.test(e.fouille.t) && !e.fouille.b.length, "le 16, le serveur dit « pas encore » : la fouille reste verrouillée", e.fouille); ok(!err.length, "0 erreur JS (serveur en retard)", err); await ctx.close(); }
  /* 1 ter · décembre 2026 (chauffe) : la fouille de Noël ouverte, rien de 2027 ; janvier 2028 : plus de fouille */
  { const { ctx, p, err } = await page(b, { quand: "2026-12-20", session: CLEMENT }); const e = await jouer(p);
    ok(e.fouille && /La fouille de décembre/.test(e.fouille.t) && /🗝️ Fouiller/.test(e.fouille.t) && !e.fouille.cad && !/janvier/.test(e.fouille.t) && !e.petit, "20/12/2026 : la fouille de décembre ouverte, aucun cadenas, rien de 2027", sansHtml(e));
    ok(!err.length, "0 erreur JS (décembre)", err); await ctx.close(); }
  /* 1 ter bis · 15/12/2026 (Théo) : trésor trouvé → la tuile dit « Effectuée » ; plus d'en-tête « La fouille du mois » */
  { const { ctx, p, err } = await page(b, { quand: "2026-12-20", session: CLEMENT, trouve: "abudhabi" }); const e = await jouer(p);
    const t = await p.evaluate(() => typeof TRESORS !== "undefined" && TRESORS ? { l: (TRESORS.l || []).length, tr: TRESORS.trouves } : null);
    ok(e.fouille && /La fouille de décembre/.test(e.fouille.t) && /Effectuée · ⏱️ voir le classement du trésor/.test(e.fouille.t) && !e.fouille.b.some(x => /Fouiller/.test(x)) && t && t.l === 1, "20/12/2026, trésor de décembre trouvé : la tuile reste et dit « ✅ Effectuée · ⏱️ voir le classement du trésor », sans « Fouiller » (Théo, 15/12, 19 h : la chauffe comme 2027)", { f: e.fouille, t });
    ok(!/La fouille du mois/i.test(e.html), "l'en-tête « 🗝️ La fouille du mois » n'est plus affiché", null);
    await p.evaluate(() => { const s = document.querySelector(".jxf-ouvert:not(.jxf-grand):not(.ph-jxf)"); if (s) s.scrollIntoView({ block: "center" }); }); await p.waitForTimeout(300); await p.screenshot({ path: path.join(DOSSIER, "fouille-effectuee.png") });
    ok(!err.length, "0 erreur JS (trésor trouvé)", err); await ctx.close(); }
  /* 1 ter ter · 15/12/2026 (Théo, A_FAIRE 24) : en 2027, trésor trouvé → « ✅ Effectuée · ⏱️ voir le classement du trésor », un toucher ouvre la fenêtre du classement */
  { const { ctx, p, err } = await page(b, { quand: "2027-01-20", session: CLEMENT, trouve: "silverstone" }); const e = await jouer(p);
    const cl = await p.evaluate(() => !!document.querySelector("#v-trophees .jxf-cl[data-jxf-cl='silverstone']"));
    ok(e.fouille && /La fouille de janvier/.test(e.fouille.t) && /Effectuée/.test(e.fouille.t) && /voir le classement du trésor/.test(e.fouille.t) && !/sur la piste/.test(e.fouille.t) && !e.fouille.b.some(x => /Fouiller/.test(x)) && cl,
      "20/01/2027, trésor de janvier trouvé : « ✅ Effectuée · ⏱️ voir le classement du trésor », plus « sur la piste », pas de « Fouiller »", e.fouille);
    await p.locator("#v-trophees .jxf-cl").first().click(); await p.waitForTimeout(300);
    const f = await p.evaluate(() => { const o = document.querySelector(".tc-b"); return o ? o.textContent.replace(/\s+/g, " ").slice(0, 200) : ""; });
    ok(/Fouille de janvier/.test(f) && /Classement du trésor/.test(f), "un toucher sur la tuile ouvre « 🗝️ Fouille de janvier » et son classement", f);
    ok(!err.length, "0 erreur JS (trésor de janvier trouvé)", err); await ctx.close(); }
  { const { ctx, p, err } = await page(b, { quand: "2028-01-05", session: CLEMENT, prochain: false }); const e = await jouer(p);
    ok(!e.fouille, "5/01/2028 : pas de fouille prévue, pas de carte", e.fouille); ok(!err.length, "0 erreur JS (2028)", err); await ctx.close(); }
  /* 1 quater · captures joueur : le 5, le 10, le 16 (clair, sombre) */
  for (const sombre of [false, true]) for (const quand of ["2027-01-05", "2027-01-10", "2027-01-16"]) {
    const { ctx, p, err } = await page(b, { quand, session: CLEMENT, sombre, dsf: 2 }); const e = await jouer(p);
    await capture(p, "joueur-" + quand.slice(8) + "-janv" + (sombre ? "-sombre" : "-clair"));
    ok(!e.deb.length && !err.length, "capture joueur le " + quand + (sombre ? " (sombre)" : " (clair)") + " : rien ne déborde, 0 erreur JS", { deb: e.deb, err }); await ctx.close(); }

  /* 2 · l'admin en « Tout afficher » (aujourd'hui, 5/12/2026) : les jeux de 2027 sans cadenas, mois par mois */
  for (const sombre of [false, true]) {
    const { ctx, p, err, req } = await page(b, { quand: "2026-12-05", session: ADMIN, admin: true, sombre, dsf: 2, ls: { "versus.apercuSaison": "1" } });
    const e = await jouer(p), tag = sombre ? " (sombre)" : " (clair)";
    ok(e.ap && /Le grand jeu de janvier/.test(e.ap.t) && /Le petit jeu de janvier/.test(e.ap.t) && /La fouille de janvier/.test(e.ap.t) && !e.ap.cad && e.ap.b.filter(x => /Aperçu|Jouer|Bac à sable/.test(x)).length === 3,
      "Tout afficher : 🎮 grand jeu, 🎲 petit jeu et 🗝️ fouille de janvier 2027, chacun avec son aperçu, AUCUN cadenas" + tag, e.ap);
    ok(e.ap && /Le concours photo de janvier/.test(e.ap.t) && e.ap.b.some(x => /Voir/.test(x)), "Tout afficher : 📸 le concours photo de janvier est dans la liste, avec « ▶ Voir » (15/12, il manquait)" + tag, e.ap && e.ap.t);
    { const o = await p.evaluate(() => { const t = (document.querySelector(".jxf-ap") || {}).innerText || ""; return [t.indexOf("Le petit jeu"), t.indexOf("Le concours photo"), t.indexOf("La fouille")]; }); ok(o[0] >= 0 && o[0] < o[1] && o[1] < o[2], "aperçu 2027 : dans l'ordre des dates (petit jeu le 8, photo le 8, fouille le 16)", o); }
    await p.evaluate(() => document.querySelector('[data-jxap-mois="202709"]').click()); await p.waitForTimeout(300);
    const s = await jouer(p);
    ok(s.ap && /Le grand jeu de septembre/.test(s.ap.t) && /Le petit jeu de septembre/.test(s.ap.t) && /La fouille de septembre/.test(s.ap.t) && !s.ap.cad, "Tout afficher, septembre : grand jeu, petit jeu (les courants) et fouille" + tag, s.ap);
    await p.evaluate(() => document.querySelector('[data-jxap-mois="202701"]').click()); await p.waitForTimeout(300);
    await p.evaluate(() => { const a = document.querySelector(".jxf-ap"); if (a) a.scrollIntoView({ block: "start" }); }); await p.waitForTimeout(200);
    await p.screenshot({ path: path.join(DOSSIER, "admin-tout-afficher" + (sombre ? "-sombre" : "-clair") + ".png") });
    // ▶ le petit jeu de janvier s'ouvre en aperçu (rien n'est envoyé)
    const av = req.length; await p.evaluate(() => document.querySelector('[data-jxap-sem="202701-1"]').click()); await p.waitForTimeout(800);
    const ov = await p.evaluate(() => { const o = document.querySelector(".sem-ov"); const r = o ? /aperçu/i.test(o.innerText) : false; if (typeof fermerSemaine === "function") fermerSemaine(); return r; });
    ok(ov && !req.slice(av).some(x => /^semaine\/(debut|partie)/.test(x)), "Tout afficher : « ▶ Jouer » ouvre le petit jeu en aperçu, sans jeton ni envoi" + tag, req.slice(av));
    ok(!e.deb.length && !s.deb.length, "rien ne déborde à 390 px" + tag, e.deb.concat(s.deb)); ok(!err.length, "0 erreur JS" + tag, err); await ctx.close(); }
  /* 2 bis · un joueur qui force les réglages de l'admin (mode admin, tout afficher, vue joueur, date) : rien de tout ça */
  { const { ctx, p, err } = await page(b, { quand: "2027-01-05", session: CLEMENT, admin: true, ls: { "versus.apercuSaison": "1", "versus.vueJoueur": "Clément", "versus.dateSim": "2027-01-05" } });
    const e = await jouer(p), r = await p.evaluate(() => { const ok1 = typeof allerDateSim === "function"; if (ok1) allerDateSim("2027-01-20"); return { adm: !!document.getElementById("regl-adm"), dj: document.querySelectorAll("[data-djour]").length, ds: localStorage.getItem("versus.dateSim") }; });
    ok(!e.ap && !/jx-semsim|data-djour|data-jxap/.test(e.html) && !r.adm && !r.dj && r.ds === null, "un joueur qui force les réglages : ni aperçu, ni vue simulée, ni outil des dates (et allerDateSim ne fait rien) ; audit 15/12 : ses clés forcées sont effacées, il voit le vrai jour comme tout joueur", Object.assign(sansHtml(e), r));
    ok(!err.length, "0 erreur JS (joueur qui force)", err); await ctx.close(); }

  /* 3 · l'admin en « Vue joueur » à une date */
  for (const sombre of [false, true]) { const tag = sombre ? " (sombre)" : " (clair)", suf = sombre ? "-sombre" : "-clair";
    const { ctx, p, err, req } = await page(b, { quand: "2026-12-05", session: ADMIN, admin: true, sombre, dsf: 2, ls: { "versus.vueJoueur": "Théo", "versus.dateSim": "2027-01-05" } });
    const n0 = req.length;
    let e = await jouer(p);
    ok(/Vue joueur/.test(e.bande) && /5 janvier 2027/.test(e.bande) && /◀ 4 janv\./.test(e.bande) && /6 janv\. ▶/.test(e.bande) && /Revenir au réel/.test(e.bande), "bandeau en haut : « Vue joueur · Simulé au 5 janvier 2027 », ◀ 4 janv. · 6 janv. ▶ · Revenir au réel" + tag, e.bande);
    ok(e.grand && e.petit && e.fouille && /🔒 ouvre le 8/.test(e.petit.t) && /🔒 ouvre le 16/.test(e.fouille.t) && !e.grand.cad && e.grand.y < e.petit.y && e.petit.y < e.fouille.y && !e.ap,
      "vue joueur au 5 janvier : grand jeu, petit jeu 🔒 le 8, fouille 🔒 le 16, dans cet ordre (comme un joueur)" + tag, sansHtml(e));
    if (SECRETS) ok(SECRETS.every(s => !e.html.includes(s)), "🔒 vue joueur au 5 janvier : rien de la fouille dans la page" + tag);
    await captureHaut(p, "admin-vue-joueur-05-janv" + suf);
    // ▶ le lendemain (bandeau) : le 6
    await p.evaluate(() => [...document.querySelectorAll("#simu-band [data-simj]")].pop().click()); await p.waitForLoadState("load"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await pret(p);
    e = await jouer(p);
    ok(/6 janvier 2027/.test(e.bande) && e.fouille && /🔒 ouvre le 16/.test(e.fouille.t), "« ▶ » du bandeau : le lendemain (6 janvier), toujours sur 🎮 Jouer" + tag, e.bande);
    // 📅 l'outil : Réglages › 🛠️ Admin › 🧰 Outils › Date par date
    await p.evaluate(() => { ouvrirReglages("regl-adm"); const d = document.querySelector("#adm-outils"); if (d) d.open = true; }); await p.waitForTimeout(500);
    const outil = await p.evaluate(() => { const c = document.querySelector("#adm-corps-outils"); return c ? { mois: [...c.querySelectorAll("[data-dmois]")].length, jours: [...c.querySelectorAll("[data-djour]")].map(x => x.innerText.trim()), on: (c.querySelector('[data-djour][aria-pressed="true"]') || {}).innerText || "" } : null; });
    ok(outil && outil.mois === 13 && outil.jours.length === 7 && /^1er/.test(outil.jours[0]) && /^8/.test(outil.jours[2]) && /^16/.test(outil.jours[4]) && /^31 · dernier jour/.test(outil.jours[6]) && outil.on === "",
      "🧰 Outils › 📅 Date par date : 13 mois (déc. 2026 → déc. 2027), 7 jours clés (1er, 7, 8, 15, 16, 20, dernier)" + tag, outil);
    await p.evaluate(() => { const e = document.querySelector("#adm-outils"); if (e) e.scrollIntoView({ block: "start" }); }); await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(DOSSIER, "admin-outil-dates" + suf + ".png") });
    // février : ses jours (28 = le dernier) ; puis le 16 janvier
    await p.evaluate(() => document.querySelector('[data-dmois="202702"]').click()); await p.waitForTimeout(250);
    const fev = await p.evaluate(() => [...document.querySelectorAll("#adm-corps-outils [data-djour]")].map(x => x.dataset.djour));
    ok(fev[0] === "2027-02-01" && fev[6] === "2027-02-28", "📅 février : du 1er au 28 (le dernier jour)" + tag, fev);
    await p.evaluate(() => document.querySelector('[data-dmois="202701"]').click()); await p.waitForTimeout(250);
    await p.evaluate(() => document.querySelector('[data-djour="2027-01-16"]').click()); await p.waitForLoadState("load"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await pret(p);
    e = await jouer(p);
    const reg = await p.evaluate(() => !document.getElementById("reglages") || document.getElementById("reglages").hidden);
    ok(/16 janvier 2027/.test(e.bande) && reg && e.petit && /▶ Jouer/.test(e.petit.t) && e.fouille && /🗝️ Fouiller/.test(e.fouille.t) && !e.fouille.cad && !e.petit.cad, "un toucher sur « 16 · 🗝️ fouille » : vue joueur au 16 janvier, sur 🎮 Jouer, tout est ouvert (plus de cadenas)" + tag, sansHtml(e));
    await captureHaut(p, "admin-vue-joueur-16-janv" + suf);
    // ▶ Jouer du petit jeu en simulation : son aperçu, rien n'est envoyé
    await p.evaluate(() => { const x = document.querySelector("[data-jx-semap]"); if (x) x.click(); }); await p.waitForTimeout(800);
    const ov = await p.evaluate(() => { const o = !!document.querySelector(".sem-ov"); if (typeof fermerSemaine === "function") fermerSemaine(); return o; });
    ok(ov, "vue joueur : « ▶ Jouer » ouvre le petit jeu (en aperçu)" + tag);
    // aucun appel d'écriture (ni posterAdmin) pendant toute la simulation
    const ecrits = req.slice(n0).filter(x => ECRIT.test(x.split("/")[0]));
    ok(!ecrits.length, "simulation : aucun appel d'écriture (ni d'action de jeu) vers le serveur" + tag, ecrits);
    // ↩︎ Revenir au réel
    await p.evaluate(() => document.querySelector("#simu-quitter").click()); await p.waitForLoadState("load"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await pret(p);
    const r = await p.evaluate(() => ({ vj: localStorage.getItem("versus.vueJoueur"), ds: localStorage.getItem("versus.dateSim"), sim: !!window.DATE_SIM, band: !document.querySelector("#simu-band").hidden, mode: modeAdmin() }));
    ok(!r.vj && !r.ds && !r.sim && !r.band && r.mode === "reel", "« ↩︎ Revenir au réel » : plus de simulation, mode « Le réel »" + tag, r);
    ok(!e.deb.length, "rien ne déborde à 390 px" + tag, e.deb); ok(!err.length, "0 erreur JS" + tag, err); await ctx.close(); }

  await b.close(); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI."); process.exit(ko.length ? 1 : 0);
})();
