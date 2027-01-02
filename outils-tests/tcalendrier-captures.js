/* Agent jeu-calendrier (05/12/2026, mission validée par Théo) · LA PAGE DE CAPTURES DU CALENDRIER 2027.
   Fait défiler l'appli date par date, comme l'outil admin « 📅 Date par date » (vue joueur datée : DATE_SIM + versus.vueJoueur, js/admin.js),
   sur 🎮 Jeux › Jouer, à 390 px, et vérifie à chaque date (oui/non) :
     · le bon grand jeu (dès le 1er), le bon petit jeu (🔒 avant le 16, février le 14), la bonne fouille (🔒 avant le 8) ;
     · rien d'ouvert avant l'heure ; aucun nom ni image d'un jeu FUTUR dans la page (DOM compris ; seul le petit jeu du mois peut montrer
       son nom et son image FLOUTÉE avant le 16) ; rien de la fouille avant le 8 (secrets lus dans le dépôt privé, jamais affichés) ;
     · 0 erreur JS, rien ne déborde.
   En plus, à chaque date, un simple joueur (Clément, horloge réglée à la date, faux serveur) : mêmes contrôles sur la vraie page (sans capture,
   sauf le 1er de chaque mois : la vraie carte du grand jeu avec son image).
   Fausses données uniquement (https://script.google.com/** intercepté, textes « EXEMPLE », jamais un montant).
   Sortie : captures PNG + resultats.json dans CAPTURES (puis la page : scratchpad/calendrier/fabriquer-page.py).
   Lancer depuis la racine : python3 -m http.server 8890 &  puis  PORT=8890 CAPTURES=… node outils-tests/tcalendrier-captures.js  (APP_SCRIPTS=…, DATES=2027-01-01,2027-01-08 pour quelques dates) */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const { genereDe } = require("./heure-serveur.js");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "calendrier");
fs.mkdirSync(DOSSIER, { recursive: true });
const RACINE = process.env.APP_SCRIPTS || path.join(__dirname, "..", "..", "app_scripts");

/* 🔒 les secrets des fouilles de 2027 (énigme, indices ; le « type » de l'objet est un mot court, trop courant pour être cherché tel quel), mois par mois, lus dans le dépôt PRIVÉ : seulement comparés, jamais affichés ni écrits */
const SECRETS = (() => { const r = {}; try { const src = fs.readFileSync(path.join(RACINE, "versus", "Tresors.js"), "utf8");
  for (let m = 1; m <= 12; m++) { const i = src.indexOf("saison: 2027, mois: " + m + ","); if (i < 0) continue;
    const bloc = src.slice(i, src.indexOf("},", src.indexOf("indice2", i)) + 1), l = [];
    for (const x of bloc.matchAll(/(?:enigme|indice2|indice3):\s*(['"])((?:\\.|(?!\1).)*)\1/g)) l.push(x[2].replace(/\\(['"])/g, "$1").slice(0, 40));
    if (l.length) r[202700 + m] = l; } } catch (e) { } return r; })();

const MOIS_L = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const duMois = m => { const n = MOIS_L[m % 100 - 1]; return /^[aeiouéè]/.test(n) ? "d'" + n : "de " + n; };
const iso = (y, m, d) => y + "-" + String(m).padStart(2, "0") + "-" + String(d).padStart(2, "0");
let DATES = [["2026-12-20", "annonce"], ["2026-12-25", "Noël"], ["2026-12-31", "veille de la bascule"]];
for (let m = 1; m <= 12; m++) { const der = new Date(2027, m, 0).getDate();
  DATES.push([iso(2027, m, 1), "🎮 grand jeu"], [iso(2027, m, 7), "veille de la fouille"], [iso(2027, m, 8), "🗝️ fouille"], [iso(2027, m, 15), "veille du petit jeu"], [iso(2027, m, 16), "🎲 petit jeu"], [iso(2027, m, der), "dernier jour"]); }
DATES.splice(DATES.findIndex(d => d[0] === "2027-12-07"), 0, ["2027-12-04", "veille de la fouille de décembre"], ["2027-12-05", "🗝️ fouille de décembre"]);   // décembre 2027 : la fouille ouvre le 5
DATES.splice(DATES.findIndex(d => d[0] === "2027-12-15"), 0, ["2027-12-09", "veille des Awards"], ["2027-12-10", "🏆 Awards"]);
if (process.env.DATES) { const l = process.env.DATES.split(","); DATES = DATES.filter(d => l.includes(d[0])); }
const SOMBRE = new Set(["2026-12-20", "2027-01-01", "2027-01-08", "2027-01-16", "2027-05-07", "2027-08-31", "2027-12-31"]);

const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = session => ({ ok: true, version: 142, genere: "2026-12-05T10:00:00", majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202611, 1000, 0.01), ligne(202612, 1010, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202611, 0.01], [202612, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
/** une fausse carte du grand jeu (type « choix », textes EXEMPLE) pour le mois de j : seule l'image (celle du mois) vient de l'appli */
const mj = j => { const m = Math.floor(j / 100); return { ok: true, ouvert: true, aujourdhui: j, calendrier: [{ mois: m, ouvert: true, id: "x", univers: "silverstone", ico: "🎮", titre: "EXEMPLE" }], finis: [],
  courant: { mois: m, id: "x", univers: "silverstone", type: "choix", contenu: { ico: "🎮", titre: "EXEMPLE grand jeu", but: "Ton but : EXEMPLE", accroche: "Accroche EXEMPLE.", regle: ["Règle EXEMPLE."], recompense: "EXEMPLE" },
    recompense: { trophee: { ico: "🏅", nom: "EXEMPLE" }, titre: "EXEMPLE", objet: ["plaque", "epice"] }, etat: { fait: false, jour: j % 100, scene: {}, ligne: [], tableau: [] } } }; };
const ADMIN = { role: "admin" }, CLEMENT = { role: "perso", nom: "Clément" };
/** le jour où la fouille du mois ouvre : le 8, sauf en décembre 2027 (le 5 : son éclat ouvre le coffre de la Coupe brisée) */
const jourFouille = mois => mois === 202712 ? 5 : 8;
/** le petit jeu : le 16 (février : le 14) */
const jourPetit = mois => Math.min(16, new Date(Math.floor(mois / 100), mois % 100, 0).getDate() - 14);

/** o : { quand (horloge vraie), session, admin, ls, sombre, srvQuand (date que le faux serveur croit être) } */
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  const t = new Date(o.quand + "T10:00:00"), j = +o.quand.replace(/-/g, ""), mois = Math.floor(j / 100);
  await p.clock.setFixedTime(t);
  if (process.env.FAUTE) await p.route("**/js/17-semaine.js*", async r => { const x = await r.fetch(); r.fulfill({ response: x, body: (await x.text()).replace("return j < S.debut ? \"avenir\"", "return false ? \"avenir\"") }); });   // essai avec une erreur cachée : le petit jeu s'ouvre avant le 8 (le test doit dire NON)
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}");
    const rep = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    if (c.action === "semaine") return rep({ ok: true, ouvert: j >= 20270101, maintenant: t.getTime(), semaines: [] });
    if (c.action === "tresors") { const jf = jourFouille(mois), ferme = mois >= 202701 && j % 100 < jf;
      return rep({ ok: true, tresors: [], trouves: [], total: 0, maintenant: t.getTime(), prochain: ferme && mois <= 202712 ? { circuit: "x", saison: Math.floor(mois / 100), mois: mois % 100, ouvre: mois * 100 + jf } : null }); }
    if (c.action === "mj") return rep(j >= 20270101 && j < 20280101 && mois !== 202712 ? mj(j) : { ok: true, ouvert: false });   // décembre 2027 : pas de grand jeu (les Failles à la place)
    if (/^failles/.test(c.action || "")) return rep({ ok: true, ouvert: false, maintenant: t.getTime() });
    rep(c.action === "tickets" ? { ok: true, ouvert: false } : c.action === "avent" || c.action === "aventCase" ? { ok: true, ouvert: false, repart: 1 } : c.action === "jeux" ? { ok: false } : Object.assign(donnees(o.session), { genere: genereDe(t) })); });   // audit 15/12 : datées à l'heure du test
  await p.addInitScript(f => { if (sessionStorage.getItem("t.init")) return; sessionStorage.setItem("t.init", "1");
    for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "chauffeFete:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]", "portraitOu:1", "podMode:jeux", "jxOnglet:jouer"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    for (let m = 202612; m <= 202812; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); localStorage.setItem("versus.mjFin." + m, "1"); }
    localStorage.setItem("versus.gpVu.2027", "202712"); localStorage.setItem("versus.baVu.2027", "999999"); localStorage.setItem("versus.baVu.2026", "999999"); localStorage.setItem("versus.baVu.2028", "999999");
    if (f.admin) sessionStorage.setItem("versus.adminOn", "1"); Object.keys(f.ls || {}).forEach(k => localStorage.setItem(k, f.ls[k])); }, { admin: !!o.admin, ls: o.ls });
  await p.goto(URL + "#trophees"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 });
  await pret(p);
  return { ctx, p, err };
}
const VOILES = ".tuto, .revel, .regles, .bulle-portrait, .ba, .nvs, .av-ov, .mj-rev, .ere-voile, .nv-bulle";
async function pret(p) {
  await p.waitForTimeout(1500);
  await p.evaluate(async v => { document.querySelectorAll(v).forEach(x => x.remove());
    try { if (typeof chargerSemaine === "function" && semPeutCharger()) await chargerSemaine(0); } catch (e) { }
    try { if (typeof chargerTresors === "function") { TRESORS_T = 0; await chargerTresors(); } } catch (e) { }
    if (typeof jxActif === "function" && jxActif()) { jxChoisir("jeux"); jxChoisirOnglet("jouer"); } allerA("trophees"); rendreTrophees(); }, VOILES);
  await p.waitForTimeout(900);
  await p.evaluate(v => document.querySelectorAll(v).forEach(x => x.remove()), VOILES);
}

/** ce que montre 🎮 Jouer, et tout ce qui pourrait fuir (DOM compris) ; A = { mois, jour, interdits: [{quoi, txt?, img?}], secrets: [..] } */
const lire = (p, A) => p.evaluate(A => {
  const v = document.querySelector("#v-trophees"), vis = e => !!e && !!e.getBoundingClientRect().height, y = e => Math.round(e.getBoundingClientRect().top + scrollY);
  const c = sel => { const e = v.querySelector(sel); return vis(e) ? { y: y(e), t: e.innerText.replace(/\s+/g, " ").trim(), cad: (e.innerText.match(/🔒/g) || []).length, b: [...e.querySelectorAll("button")].map(x => x.innerText.trim()),
    imgs: [...e.querySelectorAll("img")].map(i => ({ src: i.getAttribute("src"), flou: /blur/.test(getComputedStyle(i).filter + " " + getComputedStyle(i.parentNode).filter + " " + getComputedStyle(i.parentNode).backdropFilter), dansFlou: !!i.closest(".sem-flou") })) } : null; };
  const petit = c(".jx-semsim") || c(".sem-bloc");
  const lignesPetit = petit ? [...(v.querySelector(".jx-semsim") || v.querySelector(".sem-bloc")).querySelectorAll(".sem-l > li")].map(li => ({ cl: li.className, t: li.innerText.replace(/\s+/g, " ").trim(), jouer: !!li.querySelector("button"), img: (li.querySelector("img") || {}).getAttribute ? li.querySelector("img").getAttribute("src") : "" })) : [];
  // tout le texte (même caché) et tous les attributs de la page, hors scripts et styles
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), morceaux = []; let n;
  const horsAdmin = x => !(x && x.closest && x.closest("#regl-adm"));   // le bloc 🛠️ Admin des Réglages n'existe que pour l'admin (rôle donné par le serveur) : hors du contrôle ; le vrai joueur est contrôlé à part
  while ((n = tw.nextNode())) { const pe = n.parentNode && n.parentNode.nodeName; if (pe !== "SCRIPT" && pe !== "STYLE" && horsAdmin(n.parentNode)) morceaux.push(n.nodeValue); }
  document.querySelectorAll("*").forEach(e => { if (horsAdmin(e) && e.nodeName !== "SCRIPT") for (const a of e.attributes) if (a.name !== "style") morceaux.push(a.value); });
  const tout = morceaux.join(" \n ");
  const norm = s => s.toLowerCase().replace(/[’']/g, "'");
  const toutN = norm(tout).replace(/terre de l'anneau/g, "terre de l'------"), fuites = [];   // le circuit d'avril « Terre de l'Anneau » (dévoilé avec les 12 circuits) n'est pas le grand jeu « l'Anneau » (même longueur : les positions restent justes)
  for (const f of A.interdits) {
    if (f.txt) { const re = new RegExp("(^|[^\\p{L}])" + norm(f.txt).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "([^\\p{L}]|$)", "u"); if (re.test(toutN)) { const i = toutN.search(re); fuites.push(f.quoi + " : « " + f.txt + " » (… " + tout.slice(Math.max(0, i - 50), i + 60).replace(/\s+/g, " ") + " …)"); } }
    if (f.img && tout.includes(f.img)) fuites.push(f.quoi + " : image " + f.img); }
  const secretVu = A.secrets.some(s => tout.includes(s));
  // l'accueil (Classement) : un élément de jeu y apparaît-il ?
  const acc = document.querySelector("#v-classement"), accJeux = acc ? [...acc.querySelectorAll(".av-rappel, .mj-carte, .sem-bloc, .jxf, [class*='jeu'], [class*='avent']")].filter(e => e.getBoundingClientRect().height || e.closest("[hidden]") === null).map(e => e.className + " : " + e.innerText.replace(/\s+/g, " ").trim().slice(0, 90)) : [];
  const deb = [...v.querySelectorAll("*")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1) && !e.closest(".scroll-x, .jx-car, .pod-tabs, .jxf-mois, .sem-flou"); }).map(e => (e.className || e.tagName) + "").slice(0, 5)
      .concat(document.documentElement.scrollWidth > innerWidth + 1 ? ["la page défile de côté"] : []);
  const gr = c(".jx-mj .mj-carte") || c(".jxf-grand");
  return { grand: gr, grandSim: !!v.querySelector(".jxf-grand"), petit, lignesPetit, fouille: c(".jxf-avenir:not(.ph-jxf):not(.fpe):not(.cof), .jxf-ouvert:not(.jxf-grand):not(.ph-jxf):not(.fpe):not(.cof)"), failles: c(".fpe"), awards: c(".aw-zone"), ap: c(".jxf-ap"), fuites, secretVu, accJeux, deb,
    bande: (document.querySelector("#simu-band:not([hidden])") || {}).innerText || "", outilsAdmin: !!document.getElementById("regl-adm") && !document.querySelector("#simu-band:not([hidden])") };
}, A);

/** ce qui est attendu à la date d, et ce qui est interdit de voir */
function attendu(d, CAT) {
  const j = +d.replace(/-/g, ""), mois = Math.floor(j / 100), jour = j % 100, m = mois % 100;
  const interdits = [];
  for (const [mm, id] of Object.entries(CAT.SEM_JEUX)) if (+mm > mois) { const B = CAT.PJ_CAT[id]; if (B) interdits.push({ quoi: "petit jeu " + duMois(+mm) + " (futur)", txt: B.nom }); interdits.push({ quoi: "petit jeu " + duMois(+mm) + " (futur)", img: "img/pj/" + id + ".webp" }); }
  for (const [mm, g] of Object.entries(CAT.AW_GROS)) if (+mm > mois) { interdits.push({ quoi: "grand jeu " + duMois(+mm) + " (futur)", txt: g[1] }, { quoi: "grand jeu " + duMois(+mm) + " (futur)", img: "img/awards/jeu-" + mm + ".webp" }); }
  CAT.ADM_MJ.forEach((g, i) => { const mm = 202701 + i; if (mm > mois && g[3]) interdits.push({ quoi: "grand jeu " + duMois(mm) + " (futur)", txt: g[2] }); });
  const secrets = []; for (const [mm, l] of Object.entries(SECRETS)) if (+mm > mois || (+mm === mois && jour < jourFouille(mois))) secrets.push(...l);
  // 🗓️ 12/12/2026 (Théo : « publié pour tous, affiché à la bonne date ») : rien des Failles avant le 1/12/2027, rien des Awards avant le 10/12/2027
  if (j < 20271201) interdits.push({ quoi: "la guerre des Failles (décembre 2027)", txt: "Failles" }, { quoi: "la guerre des Failles (décembre 2027)", txt: "Fléau" }, { quoi: "le Roi des Failles (décembre 2027)", txt: "couronne fracturée" });
  if (j < 20271210) interdits.push({ quoi: "les Versus Awards (10 décembre 2027)", txt: "Versus Awards" });
  const pj = mois >= 202701 ? CAT.SEM_JEUX[mois] || null : null, pjPrec = mois > 202701 ? CAT.SEM_JEUX[m === 1 ? mois - 89 : mois - 1] || null : null;
  return { j, mois, jour, m, interdits, secrets, pj, pjNom: pj && CAT.PJ_CAT[pj] ? CAT.PJ_CAT[pj].nom : "", pjPrec, pjPrecNom: pjPrec && CAT.PJ_CAT[pjPrec] ? CAT.PJ_CAT[pjPrec].nom : "",
    G: mois >= 202701 ? CAT.ADM_MJ[m - 1] : null };
}

/** les contrôles oui/non d'une date ; reel = simple joueur (vraie page, faux serveur) */
function controler(d, A, e, err, reel) {
  const L = [], ok = (c, m, det) => L.push({ ok: !!c, m, det: c ? undefined : JSON.stringify(det === undefined ? null : det).slice(0, 400) });
  let constr = "";
  if (A.mois === 202612) {
    ok(!e.grand, "pas de grand jeu en décembre 2026", e.grand);
    ok(!e.petit, "pas de petit jeu en décembre 2026", e.petit);
    ok(e.fouille && /La fouille de décembre/.test(e.fouille.t) && /🗝️ Fouiller/.test(e.fouille.t) && !e.fouille.cad, "la fouille de décembre (tour de chauffe) est ouverte", e.fouille);
  } else {
    const nomG = "Le grand jeu " + duMois(A.mois), jf = jourFouille(A.mois);
    if (A.mois === 202712) {   // 🌀 décembre 2027 : pas de grand jeu, la carte des Failles à sa place (ouverte à tous le 12/12/2026, visible du 1er au 31/12/2027)
      ok(!e.grand && e.failles && /L'AVENT DES FAILLES/i.test(e.failles.t) && /La guerre des Failles/.test(e.failles.t) && e.failles.b.length === 1 && !e.failles.cad, "🌀 décembre 2027 : pas de grand jeu, la carte « La guerre des Failles » à sa place, un seul bouton", { grand: e.grand, failles: e.failles });
      ok((A.jour >= 10) === !!e.awards && (!e.awards || /Versus Awards 2027/.test(e.awards.t)), "🏆 le bandeau des Versus Awards : " + (A.jour >= 10 ? "là depuis le 10" : "pas avant le 10"), e.awards);
    } else if (reel) { ok(e.grand && !e.grand.cad && e.grand.imgs.every(i => i.src === "img/awards/jeu-" + A.mois + ".webp" || !/awards\/jeu-/.test(i.src)), "🎮 la carte du grand jeu du mois est là, avec SON image (ou aucune)", e.grand); }
    else ok(e.grand && e.grand.t.includes(nomG) && e.grand.t.includes(A.G[0]) && !e.grand.cad, "🎮 " + nomG + " (" + A.G[0] + (A.G[3] ? " " + A.G[2] : "") + ") ouvert dès le 1er, sans cadenas", e.grand);
    if (A.mois !== 202712) ok(!e.failles && !e.awards, "ni carte des Failles ni bandeau des Awards avant décembre 2027", { f: e.failles, a: e.awards });
    const lc = e.lignesPetit.find(l => A.pjNom && l.t.includes(A.pjNom));
    if (A.pj) {
      if (A.jour < jourPetit(A.mois)) ok(lc && /sem-avenir/.test(lc.cl) && /🔒 ouvre le/.test(lc.t) && !lc.jouer, "🎲 « " + A.pjNom + " » : 🔒 pas encore ouvert, pas de « Jouer »", e.lignesPetit);
      else ok(lc && /sem-ouvert/.test(lc.cl) && lc.jouer && !/🔒/.test(lc.t), "🎲 « " + A.pjNom + " » ouvert, bouton « ▶ Jouer »", e.lignesPetit);
      if (A.jour < jourPetit(A.mois) && lc) ok(e.petit.imgs.filter(i => i.src === "img/pj/" + A.pj + ".webp").every(i => i.dansFlou && i.flou), "🌫️ son image est floutée avant son jour", e.petit.imgs);
    } else { constr = "petit jeu " + duMois(A.mois) + " en construction"; ok(!e.lignesPetit.some(l => /sem-(avenir|ouvert)/.test(l.cl)), "🎲 aucun petit jeu " + duMois(A.mois) + " ouvert ou annoncé (" + constr + ")", e.lignesPetit); }
    if (A.jour < jourPetit(A.mois) && A.pjPrec) ok(e.lignesPetit.some(l => l.t.includes(A.pjPrecNom) && /sem-fini/.test(l.cl) && !l.jouer), "🏁 le petit jeu du mois d'avant (« " + A.pjPrecNom + " ») est fini, plus jouable", e.lignesPetit);
    if (A.jour >= jourPetit(A.mois)) ok(!e.lignesPetit.some(l => A.pjPrecNom && l.t.includes(A.pjPrecNom)), "le petit jeu du mois d'avant a disparu", e.lignesPetit);
    if (A.jour < jf) ok(e.fouille && new RegExp("🔒 ouvre le " + jf + "(?!\\d)").test(e.fouille.t) && !e.fouille.b.length && e.fouille.t.includes("La fouille " + duMois(A.mois)), "🗝️ la fouille " + duMois(A.mois) + " : 🔒 « ouvre le " + jf + " », aucun bouton", e.fouille);
    else ok(e.fouille && /🗝️ Fouiller/.test(e.fouille.t) && !e.fouille.cad && e.fouille.t.includes("La fouille " + duMois(A.mois)), "🗝️ la fouille " + duMois(A.mois) + " ouverte (« 🗝️ Fouiller »)", e.fouille);
    // décembre 2027, vrai joueur, du 1er au 7 : la ligne « fini » du petit jeu de novembre reste au-dessus de la carte des Failles (signalé à Théo le 12/12/2026, à décider) : on contrôle alors Failles puis fouille
    const finiSeul = A.mois === 202712 && e.failles && e.lignesPetit.length > 0 && e.lignesPetit.every(l => /sem-fini/.test(l.cl));
    const ys = [e.failles || e.grand, finiSeul ? null : e.petit, e.fouille].filter(Boolean).map(x => x.y);
    ok(ys.every((v, i) => !i || v > ys[i - 1]), "ordre : grand jeu (ou les Failles en décembre), petit jeu, fouille", ys);
  }
  ok(!e.fuites.length, "aucun nom ni image d'un jeu futur dans la page (DOM compris)", e.fuites);
  ok(!e.secretVu, "rien de la fouille (énigme, indices) avant son jour");
  ok(!e.ap && (reel ? !e.outilsAdmin : true), "aucun aperçu ni outil admin visible", e.ap);
  ok(!e.deb.length, "rien ne déborde à 390 px", e.deb);
  ok(!err.length, "0 erreur JS", err);
  return { L, constr };
}

const clipJouer = async p => { await p.evaluate(() => { const t = document.querySelector("#v-trophees .jx-tabs") || document.querySelector("#v-trophees"); t.scrollIntoView({ block: "start" }); scrollBy(0, -8); }); await p.waitForTimeout(350); };
async function capturer(p, nom) {
  await clipJouer(p);
  const h = await p.evaluate(() => { const z = document.querySelector("#v-trophees .jxf-zone"), t = document.querySelector("#v-trophees .jx-tabs"); if (!z || !t) return 844; return Math.min(1500, Math.max(844, Math.round(z.getBoundingClientRect().bottom - t.getBoundingClientRect().top + 30))); });
  const f = path.join(DOSSIER, nom + ".png");
  if (h <= 844) await p.screenshot({ path: f });
  else { const y0 = await p.evaluate(() => { document.body.classList.add("t-capture-longue"); const st = document.createElement("style"); st.id = "t-cap"; st.textContent = ".tabbar, #btn-saisie { visibility: hidden !important; }"; document.head.appendChild(st); return scrollY; });   // capture plus haute que l'écran : la barre du bas (fixe) cachée, sinon elle se pose au milieu
    await p.screenshot({ path: f, fullPage: true, clip: { x: 0, y: y0, width: 390, height: h } }); await p.evaluate(() => { const st = document.getElementById("t-cap"); if (st) st.remove(); }); }
  return nom + ".png";
}

(async () => {
  const b = await chromium.launch(), res = [];
  console.log("secrets des fouilles lus (mois) : " + Object.keys(SECRETS).length + "/12");
  let CAT = null;
  for (const [d, quoi] of DATES) {
    const r = { date: d, quoi, captures: [], controles: [], reel: [], constr: "" };
    /* A · l'admin en vue joueur à la date (comme 📅 Date par date) */
    for (const sombre of SOMBRE.has(d) ? [false, true] : [false]) {
      const { ctx, p, err } = await page(b, { quand: "2026-12-05", session: ADMIN, admin: true, sombre, ls: { "versus.vueJoueur": "Théo", "versus.dateSim": d } });
      if (!CAT) CAT = await p.evaluate(() => ({ SEM_JEUX, PJ_CAT: Object.fromEntries(Object.entries(PJ_CAT).map(([k, v]) => [k, { nom: v.nom, ico: v.ico }])), ADM_MJ, AW_GROS }));
      const A = attendu(d, CAT), e = await lire(p, A);
      if (!sombre) { const c = controler(d, A, e, err, false); r.controles = c.L; r.constr = c.constr; r.bande = e.bande;
        r.vu = { grand: e.grand && e.grand.t.slice(0, 160), petit: e.lignesPetit.map(l => l.t.slice(0, 140)), fouille: e.fouille && e.fouille.t.slice(0, 160) }; }
      else r.controles.push({ ok: !err.length && !e.deb.length && !e.fuites.length, m: "en sombre : 0 erreur JS, rien ne déborde, rien ne fuit", det: err.length || e.deb.length ? JSON.stringify({ err, deb: e.deb }).slice(0, 300) : undefined });
      r.captures.push({ f: await capturer(p, d + (sombre ? "-sombre" : "-clair")), t: "🎮 Jeux › Jouer" + (sombre ? " · sombre" : "") });
      if (!sombre) { // l'accueil (Classement) : capture seulement si un élément de jeu y apparaît
        await p.evaluate(() => { allerA("classement"); scrollTo(0, 0); }); await p.waitForTimeout(700);
        const acc = await p.evaluate(() => { const a = document.querySelector("#v-classement"); return [...a.querySelectorAll(".av-rappel, .mj-carte, .sem-bloc, .jxf, .ecu-bandeau")].filter(e => e.getBoundingClientRect().height).map(e => e.innerText.replace(/\s+/g, " ").trim().slice(0, 100)); });
        if (acc.length) { await p.screenshot({ path: path.join(DOSSIER, d + "-accueil.png") }); r.captures.push({ f: d + "-accueil.png", t: "Accueil (Classement)" }); r.accueil = acc; } }
      await ctx.close(); }
    /* B · un simple joueur (Clément), horloge réglée à la date, faux serveur */
    { const { ctx, p, err } = await page(b, { quand: d, session: CLEMENT });
      const A = attendu(d, CAT), e = await lire(p, A), c = controler(d, A, e, err, true); r.reel = c.L;
      if (d.endsWith("-01") && d.startsWith("2027")) r.captures.push({ f: await capturer(p, d + "-joueur"), t: "Vrai joueur (Clément), carte du grand jeu (textes EXEMPLE)" });
      await ctx.close(); }
    const nNon = r.controles.filter(x => !x.ok).length + r.reel.filter(x => !x.ok).length;
    console.log((nNon ? "NON " : "OUI ") + d + " (" + quoi + ")" + (r.constr ? " · " + r.constr : "") + (nNon ? "  →  " + r.controles.concat(r.reel).filter(x => !x.ok).map(x => x.m + " " + (x.det || "")).join(" | ") : ""));
    res.push(r);
    fs.writeFileSync(path.join(DOSSIER, "resultats.json"), JSON.stringify({ quand: new Date().toISOString(), res }, null, 1));
  }
  await b.close();
  const n = res.filter(r => r.controles.concat(r.reel).some(x => !x.ok)).length;
  console.log("\n" + res.length + " dates, " + n + " avec au moins un NON");
  process.exit(n ? 1 : 0);
})();
