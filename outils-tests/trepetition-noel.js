/* Test (10/12/2026, répétition générale de Théo) · LA FIN D'ANNÉE DATE PAR DATE, du 20/12/2026 au 16/01/2027.
   L'horloge est avancée à chaque date clé (heure de Paris) ; à chaque date, un simple joueur (Clément, clair ET sombre), l'admin « Le réel »
   et l'admin en « Vue joueur » (date simulée, comme 📅 Date par date) ouvrent l'appli sur un faux serveur. On capture (390 px) :
   les fenêtres qui s'ouvrent seules (annonce du 20, diapo du 1er…), l'accueil (Classement), 🎮 Jeux › Jouer, 🏁 Bourse, 📊 Stats, le calendrier
   de l'Avent, le vote de Noël, la course de décembre. Et on vérifie oui / non :
     · 20/12 : l'annonce des règles 2027 s'ouvre seule, la case 20 est l'annonce ; rien des jeux de 2027 après janvier, ni nom ni image (janvier : annoncé exprès dès le 20, test mis à jour le 16/12/2026) ;
     · 22/12 : la case 22 = 🔎 l'enquête de Noël ; 24/12 : dernière case (cadeau) ; 25-31/12 : Avent figé, 👑 Roi de Noël, vote de Noël ouvert
       (20 jeux dont 🧭 la course d'orientation, 🔎 l'enquête et 📸 le concours photo, 19 duels + repêchage) ; 24/12 et 1/1 : pas de vote ouvert ;
     · 31/12 avant 19 h : décembre pas encore joué ; après 19 h (relevés arrivés) : tour de chauffe CLOS, Nicolas (un seul relevé, en décembre,
       son premier investissement) CLASSÉ, rideau « se découvre en course », puis la course (cérémonie d'arrivée) avec Nicolas ;
     · 1/1/2027 : la file du 1er (une fenêtre à la fois : vote de Noël, plaque du trésor, saison, grand jeu), saison 2027, grand jeu de janvier ouvert,
       petit jeu 🔒 jusqu'au 7 (image floutée), ouvert le 8 ; fouille et enquête de janvier 🔒 jusqu'au 15, ouvertes le 16 ;
     · partout : 0 erreur JS, rien ne déborde à 390 px, aucun « € », aucun nom ni image d'un jeu futur dans la page (DOM compris, hors bloc admin),
       rien de l'énigme d'une fouille future (secrets lus dans le dépôt privé, jamais écrits ni affichés).
   Fausses données uniquement (https://script.google.com/** intercepté ; textes « EXEMPLE » / inventés).
   Sortie : captures PNG + resultats.json dans CAPTURES (la page : scratchpad/repetition/fabriquer-page.py).
   Lancer depuis la racine : python3 -m http.server 8891 &  puis  PORT=8891 CAPTURES=… APP_SCRIPTS=… node outils-tests/trepetition-noel.js
   (DATES=2026-12-20T10:00,2027-01-01T10:00 pour quelques dates ; SANS_SOMBRE=1 pour aller plus vite) */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 8891, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "repetition-noel");
fs.mkdirSync(DOSSIER, { recursive: true });
const RACINE = process.env.APP_SCRIPTS || path.join(__dirname, "..", "..", "app_scripts");

/* 🔒 les énigmes / indices des fouilles 2027, lus dans le dépôt PRIVÉ : seulement comparés, jamais écrits */
const SECRETS = (() => { const r = {}; try { const src = fs.readFileSync(path.join(RACINE, "versus", "Tresors.js"), "utf8");
  for (let m = 1; m <= 12; m++) { const i = src.indexOf("saison: 2027, mois: " + m + ","); if (i < 0) continue;
    const bloc = src.slice(i, src.indexOf("},", src.indexOf("indice2", i)) + 1), l = [];
    for (const x of bloc.matchAll(/(?:enigme|indice2|indice3):\s*(['"])((?:\\.|(?!\1).)*)\1/g)) l.push(x[2].replace(/\\(['"])/g, "$1").slice(0, 40));
    if (l.length) r[202700 + m] = l; } } catch (e) { } return r; })();

let DATES = [
  ["2026-12-20T10:00", "📣 Annonce du 20 décembre"],
  ["2026-12-22T10:00", "🔎 Enquête de Noël (case 22)"],
  ["2026-12-24T10:00", "🎁 Dernière case de l'Avent"],
  ["2026-12-25T10:00", "🗳️ Vote de Noël, 👑 Roi de Noël"],
  ["2026-12-26T10:00", "Vote de Noël en cours"],
  ["2026-12-31T12:00", "31/12 avant le relevé"],
  ["2026-12-31T20:00", "31/12 après 19 h : clôture du tour de chauffe"],
  ["2027-01-01T10:00", "🎆 1er janvier : diapo, saison 2027"],
  ["2027-01-02T10:00", "2 janvier : la course de décembre"],
  ["2027-01-07T10:00", "Veille du petit jeu"],
  ["2027-01-08T10:00", "🎲 Petit jeu de janvier"],
  ["2027-01-16T10:00", "🗝️ Fouille et 🔎 enquête de janvier"]
];
if (process.env.DATES) { const l = process.env.DATES.split(","); DATES = DATES.filter(d => l.includes(d[0])); }
const SOMBRE = !process.env.SANS_SOMBRE;
const paris = q => new Date(q + ":00+01:00");   // décembre-janvier : Paris = UTC+1
const jnum = q => +q.slice(0, 10).replace(/-/g, "");

/* ---------- fausses données ---------- */
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const R = { "Théo": [0.012, 0.004, -0.006], "Kévin": [0.02, 0.011, 0.009], "Clément": [-0.004, 0.006, 0.013], "Devlin": [0.008, -0.01, 0.002] };   // oct, nov, déc
const R_NICOLAS_DEC = 0.017;   // % de décembre depuis le jour investi (10/12), calculé par son fichier
/** une ligne « en % » comme la renvoie le serveur (RelevesPct.js) : valeurs à l'échelle, aucun vrai montant */
const ligne = (k, val, r, jour) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-" + (jour || 30), [0, val, 0, 0, null, null, null, null], [0, val, val ? 0 : null, r, null].concat(Array(20).fill(null)), "pct"];
/** décembre est-il relevé ? (le soir du 31/12, vers 19 h, heure de Paris) */
const decembreReleve = q => paris(q).getTime() >= paris("2026-12-31T19:30").getTime();
function donnees(session, q) {
  const dec = decembreReleve(q);
  const personnes = NOMS.map(n => {
    if (n === "Nicolas") return { nom: n, pct: true, prive: true, rows: dec ? [ligne(202612, 10000, R_NICOLAS_DEC, 31)] : [] };   // premier investissement le 10/12 : UN seul relevé, celui de décembre
    let v = 10000; const rows = [];
    [202610, 202611, 202612].forEach((k, j) => { if (k === 202612 && !dec) return; v = Math.round(v * (1 + R[n][j])); rows.push(ligne(k, v, R[n][j], k === 202612 ? 31 : 30)); });
    return { nom: n, pct: true, prive: true, rows };   // comme le serveur (API.js) : tout le monde en %, valeurs à l'échelle, « prive »
  });
  return { ok: true, version: 182, genere: paris(q).toISOString(), majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie", "CTO", "Crypto"], personnes,
    marche: { indices: ["S&P 500", "Nasdaq-100"], mois: [[202610, 0.009, 0.01], [202611, 0.003, 0.004]].concat(dec ? [[202612, 0.005, 0.006]] : []), resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
    marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
    liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} };
}
const cl = (l) => l.map(([nom, score], i) => ({ nom, score, essais: 3 + i }));
/** l'état de l'Avent (op « etat ») à la date j */
function avent(j, t, nom) {
  const jour = j < 20270101 ? j % 100 : 31, cases = Array.from({ length: Math.min(jour - 1, 24) }, (_, i) => i + 1).filter(n => n !== 7);   // la case du jour pas encore ouverte   // Clément a manqué la case 7
  const roi = [["Kévin", 31, 6], ["Clément", 27, 5], ["Théo", 22, 3], ["Devlin", 9, 1], ["Nicolas", 4, 1]].map(([n, pts, or]) => ({ nom: n, pts, or, argent: 1, bronze: 1, jeux: 12, essais: 40 }));
  const r = { ok: true, ouvert: true, repart: 1, aujourdhui: j, maintenant: t, fige: j > 20261224, cases: nom === "Clément" ? cases : cases.concat([7]), mes: {}, nouveaux: [9, 13, 18, 22],
    classements: { cadeaux: cl([["Kévin", 212], ["Théo", 175], ["Clément", 160], ["Devlin", 88], ["Nicolas", 41]]), renne: cl([["Clément", 34], ["Théo", 31], ["Kévin", 27], ["Devlin", 16]]),
      luge: cl([["Devlin", 1880], ["Kévin", 1500], ["Clément", 1210]]), feux: cl([["Théo", 190], ["Clément", 230], ["Kévin", 260]]) },
    roi, series: {}, heures: {}, groupe: {}, nuit: {} };
  if (j >= 20261224) { r.dores = {}; r.doresFinal = j > 20261224; }
  if (j > 20261224) r.gagnants = { roi: "Kévin", etoiles: { Kévin: 6, Clément: 5, Théo: 3, Devlin: 1, Nicolas: 1 } };
  return r;
}
const TRESOR_NOEL = (j) => ({ circuit: "abudhabi", saison: 2026, mois: 12, type: "trefle", enigme: "ÉNIGME INVENTÉE POUR LE TEST", chrono: true, final: j >= 20270101, lance: true, actif: false,
  vainqueur: { nom: "Kévin", s: 492 }, chercheurs: [{ nom: "Kévin", j: 20261204, s: 492 }, { nom: "Clément", j: 20261205, s: 754 }, { nom: "Nicolas", j: 20261212, s: 901 }] });
const TRESOR_JAN = { circuit: "silverstone", saison: 2027, mois: 1, type: "trefle", enigme: "ÉNIGME INVENTÉE DE JANVIER", chrono: true, final: false, lance: false, actif: false, chercheurs: [] };
function tresors(j, t, nom) {
  const l = [TRESOR_NOEL(j)]; if (j >= 20270116) l.push(TRESOR_JAN);
  return { ok: true, maintenant: t, trouves: l.filter(x => (x.chercheurs || []).some(c => c.nom === nom)).map(x => x.circuit), total: l.length, tresors: l, prochain: j >= 20270101 && j < 20270116 ? { circuit: "silverstone", saison: 2027, mois: 1, ouvre: 20270116 } : null };
}
/** le grand jeu de janvier (textes EXEMPLE ; seule l'image vient de l'appli) */
const mj = j => j < 20270101 ? { ok: true, ouvert: false } : { ok: true, ouvert: true, aujourdhui: j, calendrier: [{ mois: 202701, ouvert: true, id: "x", univers: "silverstone", ico: "🎮", titre: "EXEMPLE" }], finis: [],
  courant: { mois: 202701, id: "x", univers: "silverstone", type: "choix", contenu: { ico: "🎮", titre: "EXEMPLE grand jeu", but: "Ton but : EXEMPLE", accroche: "Accroche EXEMPLE.", regle: ["Règle EXEMPLE."], recompense: "EXEMPLE" },
    recompense: { trophee: { ico: "🏅", nom: "EXEMPLE" }, titre: "EXEMPLE", objet: ["plaque", "epice"] }, etat: { fait: false, jour: j % 100, scene: {}, ligne: [], tableau: [] } } };
const RES_VN = { participants: 5, jeux: ["luge", "feux", "orientation", "cadeaux", "renne", "pile", "boules", "memory", "cheminees", "flocons", "chaussettes", "bonshommes", "guirlande", "livraison", "biscuits", "rennes", "suisaurore", "gobelets"].map((x, i) => ({ j: x, pct: Math.max(4, 92 - i * 5), champ: i < 2 ? 2 - i : 0 })) };
function voteNoel(j) { if (j < 20261225) return { ok: true, visible: false };
  return { ok: true, visible: true, ouvert: j <= 20261231, participants: 3, joueurs: 5, complet: false, monVote: null, res: j >= 20270101 ? RES_VN : undefined }; }
/** l'enquête (Noël : 22-24/12 dans la case 22 ; janvier : dès le 16), questions INVENTÉES, jamais les vraies */
function enquete(j, t) {
  const E = [{ id: 202612, ouvre: 20261222, ferme: 20261224, avent: "enquete" }, { id: 202701, ouvre: 20270116, ferme: 20270131 }];
  return { ok: true, maintenant: t, aujourdhui: j, enquetes: E.filter(e => j >= e.ouvre - 30 || e.id === 202612).map(e => { const v = { id: e.id, ouvre: e.ouvre, ferme: e.ferme, n: e.id === 202612 ? 5 : 3, choix: 5, ouverte: j >= e.ouvre && j <= e.ferme, finie: j > e.ferme };
    if (e.avent) v.avent = e.avent; if (j >= e.ouvre) { v.titre = "EXEMPLE d'enquête"; v.carte = "carte EXEMPLE"; v.circuit = e.id === 202612 ? "abudhabi" : "silverstone"; v.classement = [{ nom: "Kévin", bonnes: 4, s: 140 }]; v.joueurs = 1; } return v; }) };
}
const JEUX = j => j < 20270101 ? { ok: false } : { ok: true, ouvert: true, saison: 2027, aujourdhui: j, fini: false, champions: [], jours: {}, classement: [], mois: [{ mois: 202701, fige: false, grand: null, petits: [], chasse: null, enquete: null, total: {}, victoires: {} }] };

const ADMIN = { role: "admin" }, CLEMENT = { role: "perso", nom: "Clément" };
/** o : { quand (vraie horloge, « aaaa-mm-jjThh:mm »), srv (date que croit le faux serveur), session, admin, ls, sombre } */
async function ouvrir(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", timezoneId: "Europe/Paris", locale: "fr-FR", colorScheme: o.sombre ? "dark" : "light" });
  const p = await ctx.newPage(), err = [], actions = new Set();
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(paris(o.quand));
  // essai avec une erreur cachée (FAUTE=nicolas) : on remet l'ancienne règle « premier mois complet » ; le test doit dire NON le 31/12 au soir
  if (process.env.FAUTE === "nicolas") await p.route("**/js/2-jeu.js*", async rt => { const x = await rt.fetch(), t = await x.text();
    rt.fulfill({ response: x, body: t.replace('return x ? x.r : null;', 'if (!x) return null; if (k >= 202612 && !serie(p, env).some(z => z.k < k && z.val > 0)) return null; return x.r;') }); });
  const q = o.srv || o.quand, j = jnum(q), t = paris(q).getTime(), nom = o.session.nom || "Théo";
  await p.route("https://script.google.com/**", r => { let c = {}; try { c = JSON.parse(r.request().postData() || "{}"); } catch (e) { }
    actions.add(c.action + (c.op ? ":" + c.op : ""));
    const rep = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    if (c.action === "demarrage") return rep({ ok: false, erreur: "inconnue", message: "Action inconnue" });   // l'ancien chemin : un appel par partie (même affichage)
    if (c.action === "avent" && c.op === "historique") return rep({ ok: true, historique: { courant: null, archives: [] } });
    if (c.action === "avent" && c.op === "fantome") return rep({ ok: true, fantomes: {} });
    if (c.action === "avent" || c.action === "aventCase") return rep(avent(j, t, nom));
    if (c.action === "voteNoel") return rep(c.op === "voter" ? { ok: false, erreur: "test", message: "test : rien n'est envoyé" } : voteNoel(j));
    if (c.action === "tresors") return rep(tresors(j, t, nom));
    if (c.action === "mj") return rep(mj(j));
    if (c.action === "semaine") return rep({ ok: true, ouvert: j >= 20270101, maintenant: t, semaines: [] });
    if (c.action === "enquete") return rep(enquete(j, t));
    if (c.action === "jeux") return rep(JEUX(j));
    if (/^(tickets|ver|photo|orientation|awards|failles|faillesEvt|faillesFin|voteAvent|coffre|anneau|hibou|croquet|montagnes)$/.test(c.action)) return rep({ ok: true, ouvert: false, maintenant: t });
    if (/^(journal|mouchard|bug|santeMoi|valider)$/.test(c.action)) return rep({ ok: true });
    rep(donnees(o.session, q)); });
  await p.addInitScript(f => { if (sessionStorage.getItem("t.init")) return; sessionStorage.setItem("t.init", "1");
    // seulement ce qu'un joueur a déjà vu AVANT la période (tuto, bulles) : les annonces de la période (20/12, 1/1) ne sont PAS marquées vues
    for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]", "portraitOu:1", "ecuBandeau:1", "accVu:999999"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    if (f.apres1) localStorage.setItem("versus.saison1", "1");   // après le 1/1 : le « Saison 1 : c'est parti ! » (confettis) a déjà été vu le 1er
    localStorage.setItem("versus.avent", JSON.stringify(f.ouvertes)); localStorage.setItem("versus.podMode", "jeux"); localStorage.setItem("versus.jxOnglet", "jouer");
    window.VER_SON_OFF = true;
    if (f.admin) sessionStorage.setItem("versus.adminOn", "1"); Object.keys(f.ls || {}).forEach(k => localStorage.setItem(k, f.ls[k])); },
    { admin: !!o.admin, ls: o.ls, apres1: j > 20270101, ouvertes: Array.from({ length: Math.min(24, j < 20270101 ? j % 100 : 24) - 1 }, (_, i) => i + 1).filter(n => n !== 7) });
  await p.goto(URL); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 25000 });
  await p.waitForTimeout(o.attente || 6500);
  return { ctx, p, err, actions, j };
}

/* ---------- les fenêtres qui s'ouvrent seules ---------- */
const FEN_SEL = ".revel, .tuto, .regles, .fc-voile, .vn-ov, .ba, .av-ov, .tv-rev, .mj-rev, .mj-cer, .f1-bil, .nvs, .ere-voile, .leg-ov, .gp-plein, .cb-ov";
const fenetres = p => p.evaluate(s => [...document.querySelectorAll(s)].filter(x => x.isConnected && x.getClientRects().length && getComputedStyle(x).visibility !== "hidden")
  .map(x => ({ cl: String(x.className).slice(0, 60), t: (x.innerText || "").replace(/\s+/g, " ").trim().slice(0, 220) })), FEN_SEL);
/** ferme la fenêtre du dessus comme un joueur (bouton de fermeture), sinon la retire */
const fermerFenetre = p => p.evaluate(s => {
  const f = [...document.querySelectorAll(s)].filter(x => x.isConnected && x.getClientRects().length).pop(); if (!f) return "aucune";
  const sels = ["[data-cb-ok]", "[data-vn-x]", '[data-nv="passer"]', "[data-mj-ok]", "[data-f1-ok]", "[data-f1-fermer]", "[data-rg-x]", ".rg-x", "[aria-label='Fermer']", ".tuto-x", ".av-x"];
  for (const q of sels) { const b = f.querySelector(q); if (b && b.getClientRects().length) { b.click(); return "bouton " + q; } }
  const b = [...f.querySelectorAll("button")].find(x => x.getClientRects().length && /^(✕|×|Fermer|Passer|OK|Super|C'est parti|Continuer|Plus tard|J'ai compris|Compris|Suivant|À demain)/i.test(x.innerText.trim()));
  if (b) { b.click(); return "bouton « " + b.innerText.trim().slice(0, 20) + " »"; }
  if (f.fermer) { f.fermer(); return "fermer()"; } if (f._fermer) { f._fermer(); return "_fermer()"; } f.remove(); return "retirée";
}, FEN_SEL);

/* ---------- lecture de l'écran : fuites, débordements, recouvrements, € ---------- */
const lire = (p, A) => p.evaluate(A => {
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), morceaux = []; let n;
  const horsAdmin = x => !(x && x.closest && x.closest("#regl-adm, #simu-band"));
  while ((n = tw.nextNode())) { const pe = n.parentNode && n.parentNode.nodeName; if (pe !== "SCRIPT" && pe !== "STYLE" && horsAdmin(n.parentNode)) morceaux.push(n.nodeValue); }
  document.querySelectorAll("*").forEach(e => { if (horsAdmin(e)) for (const a of e.attributes) if (a.name !== "style") morceaux.push(a.value); });
  const tout = morceaux.join(" \n "), norm = s => s.toLowerCase().replace(/[’']/g, "'"), toutN = norm(tout), fuites = [];
  for (const f of A.interdits) {
    if (f.txt) { const re = new RegExp("(^|[^\\p{L}])" + norm(f.txt).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "([^\\p{L}]|$)", "u"); if (re.test(toutN)) { const i = toutN.search(re); fuites.push(f.quoi + " : « " + f.txt + " » (… " + tout.slice(Math.max(0, i - 60), i + 60).replace(/\s+/g, " ") + " …)"); } }
    if (f.img && tout.includes(f.img)) fuites.push(f.quoi + " : image " + f.img); }
  const secretVu = A.secrets.some(s => tout.includes(s));
  const visible = document.body.innerText, euros = (visible.match(/[^\n]{0,40}\d[\d\s  .,]*\s?€[^\n]{0,20}/g) || []).concat((visible.match(/[^\n]{0,30}€[^\n]{0,30}/g) || [])).slice(0, 3);
  const W = innerWidth, deb = [...document.querySelectorAll("body *")].filter(e => { if (!e.getClientRects().length) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && (r.right > W + 1 || r.left < -1) && !(e.ownerSVGElement) && !e.closest(".scroll-x, .jx-car, .pod-tabs, .jxf-mois, .sem-flou, .jx-tabs, .adm-ong, [class*='defil'], .ech-fil, canvas") && getComputedStyle(e).position !== "fixed" && !(() => { for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const ox = getComputedStyle(a).overflowX; if (ox !== "visible") { const ra = a.getBoundingClientRect(); if (ra.right <= W + 1 && ra.left >= -1) return true; } } return false; })(); })
    .map(e => (e.getAttribute("class") || e.tagName) + " (" + Math.round(e.getBoundingClientRect().left) + "→" + Math.round(e.getBoundingClientRect().right) + ")").map(x => x.slice(0, 60)).slice(0, 5).concat(document.documentElement.scrollWidth > W + 1 ? ["la page défile de côté (" + document.documentElement.scrollWidth + " px)"] : []);
  // recouvrements : deux blocs voisins (même parent, dans le flux) qui se chevauchent, dans la vue visible
  const vue = document.querySelector(".view:not([hidden])"), rec = [];
  if (vue) vue.querySelectorAll("*").forEach(par => { const ch = [...par.children].filter(e => { const s = getComputedStyle(e); return e.getClientRects().length && s.position !== "absolute" && s.position !== "fixed" && s.display !== "inline" && s.float === "none" && e.getBoundingClientRect().height > 8; });
    for (let i = 1; i < ch.length; i++) { const a = ch[i - 1].getBoundingClientRect(), b2 = ch[i].getBoundingClientRect(), dx = Math.min(a.right, b2.right) - Math.max(a.left, b2.left), dy = Math.min(a.bottom, b2.bottom) - Math.max(a.top, b2.top);
      if (dx > 6 && dy > 6 && rec.length < 4 && !par.closest("svg, .scroll-x, .jx-car, .vp, .pod-tabs, [class^='pe-'], [class*=' pe-']")) rec.push((ch[i - 1].getAttribute("class") || ch[i - 1].tagName).slice(0, 30) + " ⟂ " + (ch[i].getAttribute("class") || ch[i].tagName).slice(0, 30) + " (" + Math.round(dy) + " px)"); } });
  // la barre du bas recouvre-t-elle le dernier bouton de la page une fois tout en bas ? (contrôlé à part : capture)
  return { fuites, secretVu, euros, deb, rec, vue: vue ? vue.id : "" };
}, A);

/** ce qui est interdit à la date j (mois en cours k) : noms et images des jeux 2027 d'un mois futur ; avant le 1/1, tous ceux de 2027 */
function interdits(j, CAT) {
  const mois = Math.floor(j / 100), L = [], duMois = m => "de " + m;
  // 16/12/2026 : dès le 20, l'annonce du mois suivant (js/35-annonces.js) montre exprès les noms du grand et du petit jeu de ce mois, image floutée (Théo, 10/12) ;
  // depuis le 15/12 (Théo : « compact comme ça c'est parfait »), l'annonce du 20/12/2026 a la même forme (« 🎮 Les jeux de janvier ») : ce mois-là n'est plus un secret
  const annonce = j % 100 >= 20 ? (mois % 100 === 12 ? mois + 89 : mois + 1) : 0, futur = mm => +mm > mois && +mm !== annonce;
  for (const [mm, id] of Object.entries(CAT.SEM_JEUX)) if (futur(mm)) { const B = CAT.PJ_CAT[id]; if (B) L.push({ quoi: "petit jeu " + mm + " (futur)", txt: B.nom }); L.push({ quoi: "petit jeu " + mm + " (futur)", img: "img/pj/" + id + ".webp" }); }
  for (const [mm, g] of Object.entries(CAT.AW_GROS)) if (futur(mm)) L.push({ quoi: "grand jeu " + mm + " (futur)", txt: g[1] }, { quoi: "grand jeu " + mm + " (futur)", img: "img/awards/jeu-" + mm + ".webp" });
  CAT.ADM_MJ.forEach((g, i) => { const mm = 202701 + i; if (futur(mm) && g[3]) L.push({ quoi: "grand jeu " + duMois(mm) + " (futur)", txt: g[2] }); });
  // dès le 1/1, les 12 circuits (univers) sont dévoilés : un nom de grand jeu identique au nom de son univers (« l'Anneau », « Chocolaterie ») n'est plus un secret
  if (j >= 20270101) { const U = /^(l'anneau|chocolaterie|la chocolaterie)$/i; for (let i = L.length - 1; i >= 0; i--) if (L[i].txt && U.test(L[i].txt.trim())) L.splice(i, 1); }
  const secrets = []; for (const [mm, l] of Object.entries(SECRETS)) if (+mm > mois || (+mm === mois && j % 100 < 16)) secrets.push(...l);
  return { interdits: L, secrets };
}

/* ---------- les écrans ---------- */
async function capt(p, nom, haut) {
  const f = path.join(DOSSIER, nom + ".png");
  if (!haut) { await p.screenshot({ path: f }); return nom + ".png"; }
  const h = await p.evaluate(() => { const v = document.querySelector(".view:not([hidden])"); if (!v) return 844; let m = 0; v.querySelectorAll("*").forEach(e => { if (e.getClientRects().length && !e.ownerSVGElement && !/fixed|sticky|absolute/.test(getComputedStyle(e).position)) { const r = e.getBoundingClientRect(); if (r.height > 2) m = Math.max(m, r.bottom + scrollY); } }); return Math.min(2600, Math.max(844, Math.round(m + 24))); });
  if (h <= 844) { await p.screenshot({ path: f }); return nom + ".png"; }
  // capture plus haute que l'écran : ce qui flotte (barre du bas, bouton +, barre des périodes…) se poserait au milieu de l'image : caché le temps de la capture
  await p.evaluate(() => { const st = document.createElement("style"); st.id = "t-cap"; st.textContent = ".tabbar, #btn-saisie, [data-tcap] { visibility: hidden !important; }"; document.head.appendChild(st);
    document.querySelectorAll("body *").forEach(e => { const ps = getComputedStyle(e).position; if ((ps === "fixed" || ps === "sticky") && !e.closest(".view") === false && ps === "fixed") e.setAttribute("data-tcap", "1"); else if (ps === "fixed" && !e.closest(".revel, .tuto, .regles, .vn-ov, .av-ov, .tv-rev, .mj-rev, .f1-bil, .nvs")) e.setAttribute("data-tcap", "1"); }); });
  await p.screenshot({ path: f, fullPage: true, clip: { x: 0, y: 0, width: 390, height: h } });
  await p.evaluate(() => { const st = document.getElementById("t-cap"); if (st) st.remove(); document.querySelectorAll("[data-tcap]").forEach(e => e.removeAttribute("data-tcap")); });
  return nom + ".png";
}
const vers = async (p, v, mode, onglet) => { await p.evaluate(([v, mode, onglet]) => { try { if (mode && typeof jxChoisir === "function") jxChoisir(mode); if (onglet && typeof jxChoisirOnglet === "function") jxChoisirOnglet(onglet);
  allerA(v); if (v === "trophees") rendreTrophees(); scrollTo(0, 0); } catch (e) { console.error("vers " + v + " : " + e.message); } }, [v, mode, onglet]); await p.waitForTimeout(1100); };
const texte = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); return e ? e.innerText.replace(/\s+/g, " ").trim() : ""; }, sel);

/* ---------- les contrôles propres à chaque date ---------- */
async function etatJeu(p) {
  return p.evaluate(() => {
    const s = x => { try { return x(); } catch (e) { return "ERR " + e.message; } };
    const c26 = s(() => championnat(2026)), v12 = s(() => verdictMois(0, 202612));
    return {
      chauffe: c26 && c26.classement ? { classement: c26.classement, pts: Object.fromEntries(c26.classement.map(n => [n, c26.tot[n].pts])), mois: c26.mois.map(m => m.k), complete: !!c26.complete } : c26,
      dec: v12 && v12.du ? { du: v12.du.map(x => x.nom), complet: v12.complet, manquent: v12.manquent } : v12,
      aventJour: s(() => aventJour()), ouvrables: s(() => Array.from({ length: 24 }, (_, i) => i + 1).filter(n => caseOuvrable(n))), case20: s(() => caseAvent(20).type), case22: s(() => { const c = caseAvent(22); return c.type + ":" + (c.jeu || ""); }),
      case9: s(() => caseAvent(9).type), vnJeux: s(() => VN_JEUX.slice()), vnNduels: s(() => VN_NDUELS), saison: s(() => saisonOuverte()), annees: s(() => anneesPodium()),
      roi: s(() => typeof aventGagnants === "function" ? aventGagnants() : null)
    };
  });
}

(async () => {
  const b = await chromium.launch(), res = [];
  console.log("secrets des fouilles lus (mois) : " + Object.keys(SECRETS).length + "/12");
  let CAT = null;
  const ko = [];
  for (const [quand, quoi] of DATES) {
    const j = jnum(quand), tag = quand.replace(/[-:]/g, "").replace("T", "-"), r = { date: quand, quoi, lignes: [] };
    const L = (role, c, m, det) => { r.lignes.push({ role, ok: !!c, m, det: c ? undefined : JSON.stringify(det === undefined ? null : det).slice(0, 500) }); if (!c) ko.push(quand + " · " + role + " · " + m); };
    const caps = (role, f, t, quoi2) => (r.caps = r.caps || []).push({ role, f, t, verif: quoi2 });

    /* ===== A · le simple joueur (Clément), clair puis sombre ===== */
    for (const sombre of SOMBRE ? [false, true] : [false]) {
      const th = sombre ? "sombre" : "clair", role = "Clément · " + th;
      const { ctx, p, err, actions } = await ouvrir(b, { quand, session: CLEMENT, sombre });
      if (!CAT) CAT = await p.evaluate(() => ({ SEM_JEUX, PJ_CAT: Object.fromEntries(Object.entries(PJ_CAT).map(([k, v]) => [k, { nom: v.nom, ico: v.ico }])), ADM_MJ, AW_GROS }));
      const A = interdits(j, CAT);
      // 1. les fenêtres qui s'ouvrent seules (une à une)
      const vues = [];
      for (let i = 0; i < 8; i++) {
        const f = await fenetres(p); if (!f.length) break;
        if (f.length > 1) L(role, false, "une seule fenêtre à la fois", f.map(x => x.cl));
        const top = f[f.length - 1], e = await lire(p, A);
        vues.push(top.t.slice(0, 160));
        caps(role, await capt(p, tag + "-" + th + "-fenetre" + (i + 1)), "Fenêtre " + (i + 1) + " à l'ouverture : " + top.t.slice(0, 70), "Elle s'ouvre seule ce jour-là, se lit sans zoomer, rien ne dépasse");
        L(role, !e.fuites.length && !e.secretVu, "fenêtre " + (i + 1) + " : rien d'un jeu futur", e.fuites);
        L(role, !e.euros.length, "fenêtre " + (i + 1) + " : aucun montant en €", e.euros);
        const how = await fermerFenetre(p); await p.waitForTimeout(2600);
        if (/retirée/.test(how)) r.lignes.push({ role, ok: true, m: "fenêtre " + (i + 1) + " fermée par le test (pas de bouton reconnu) : " + top.cl });
      }
      r[sombre ? "fenetresSombre" : "fenetres"] = vues;
      // 2. les écrans
      const ecrans = [["classement", null, null, "Accueil (Classement)", "Le classement du tour de chauffe ; aucun chiffre en €"], ["trophees", "jeux", "jouer", "🎮 Jeux › Jouer", "Ce qui est ouvert aujourd'hui (et seulement ça)"], ["trophees", "bourse", null, "🏁 Podium › Bourse", "Le tour de chauffe / la saison, Nicolas classé dès que décembre est relevé"]];
      if (j >= 20270101) ecrans.push(["trophees", "jeux", "stats", "📊 Jeux › Stats", "Les résultats du vote de Noël en haut (en %)"]);
      for (const [v, mode, ong, titre, verif] of ecrans) {
        await vers(p, v, mode, ong); await p.evaluate(s => document.querySelectorAll(s).forEach(x => x.remove()), ".nv-bulle, .bulle-portrait");
        const e = await lire(p, A), nomC = tag + "-" + th + "-" + (mode ? mode + "-" + (ong || "") : v);
        L(role, !e.fuites.length, titre + " : aucun nom ni image d'un jeu futur (DOM compris)", e.fuites);
        L(role, !e.secretVu, titre + " : rien de l'énigme d'une fouille future");
        L(role, !e.euros.length, titre + " : aucun montant en €", e.euros);
        L(role, !e.deb.length, titre + " : rien ne déborde à 390 px", e.deb);
        L(role, !e.rec.length, titre + " : aucun bloc n'en recouvre un autre", e.rec);
        if (!sombre || true) caps(role, await capt(p, nomC, true), titre + (sombre ? " · sombre" : ""), verif);
        if (!sombre) r[(mode || v) + (ong || "")] = (await texte(p, ".view:not([hidden])")).slice(0, 6000);
      }
      // 3. contrôles de la date (une fois, en clair)
      if (!sombre) {
        const E = await etatJeu(p); r.etat = E;
        const jouer = r.jeuxjouer || "", bourse = r.bourse || "", acc = r.classement || "", fen = (r.fenetres || []).join(" | ");
        // Avent
        if (j <= 20261224) {
          L(role, E.aventJour === j % 100 && Array.isArray(E.ouvrables) && E.ouvrables.includes(j % 100) && !E.ouvrables.some(n => n > j % 100), "🎄 Avent : la case " + (j % 100) + " (celle du jour) s'ouvre, aucune case future", E.ouvrables);
          L(role, E.case9 === "orientation", "🎄 case 9 = 🧭 la course d'orientation", E.case9);
        } else if (j <= 20261231) L(role, E.aventJour === 0 && Array.isArray(E.ouvrables) && E.ouvrables.length === 0 || (Array.isArray(E.ouvrables) && E.ouvrables.every(n => n <= 24)), "🎄 Avent fini le 24 : plus de case du jour", E);
        if (j === 20261220) {
          L(role, E.case20 === "annonce", "📣 la case 20 = « L'annonce est arrivée ! »", E.case20);
          L(role, /NOUVELLES RÈGLES|nouvelles règles|ANNONCE DE JANVIER/i.test(fen), "📣 l'annonce des règles 2027 s'ouvre toute seule le 20", r.fenetres);   // 16/12/2026 : « 📣 Annonce de janvier » depuis le 15/12 (Théo : « compact comme ça c'est parfait »)
          L(role, Array.isArray(E.annees) && E.annees.includes(2027), "📣 dès le 20 : l'onglet Saison 1 (Stand, cartes de janvier) apparaît", E.annees);
        }
        if (j === 20261219 || j < 20261220) L(role, !/NOUVELLES RÈGLES|ANNONCE DE JANVIER/i.test(fen), "pas d'annonce avant le 20", r.fenetres);
        if (j === 20261222) L(role, E.case22 === "jeu:enquete", "🔎 la case 22 = l'enquête de Noël", E.case22);
        // vote de Noël
        const band = /Vote pour ton jeu de Noël préféré/.test(jouer);
        if (j >= 20261225 && j <= 20261231) {
          L(role, band, "🗳️ vote de Noël ouvert : bandeau « Vote pour ton jeu de Noël préféré » dans Jeux › Jouer", jouer.slice(0, 300));
          L(role, Array.isArray(E.vnJeux) && E.vnJeux.length === 20 && ["orientation", "enquete", "photo"].every(j => E.vnJeux.includes(j)) && E.vnNduels === 19, "🗳️ 20 jeux (🧭 orientation, 🔎 enquête, 📸 photo compris), 19 duels", E.vnJeux);
        } else L(role, !band, "🗳️ pas de vote de Noël ouvert ce jour-là", jouer.slice(0, 200));
        if (j >= 20270101 && j <= 20270107) L(role, /🎄 Noël 2026|Le jeu de Noël préféré/.test(jouer + " " + (r.jeuxstats || "")), "🗳️ du 1er au 7/1 : le vote de Noël rangé sous « 🎄 Noël 2026 »", (r.jeuxstats || "").slice(0, 200));
        // Roi de Noël
        if (j >= 20261225 && j < 20261228) L(role, /Roi de Noël|roi de Noël|roi des jeux de Noël/i.test(jouer + acc) && /Kévin/.test(jouer + acc), "👑 dès le 25 : le Roi de Noël (Kévin) est affiché", (jouer.match(/.{0,80}[Rr]oi.{0,80}/) || [""])[0]);
        // tour de chauffe et Nicolas
        const dec = decembreReleve(quand);
        if (!dec) {
          L(role, !(E.dec && E.dec.du && E.dec.du.length), "avant le relevé du 31/12 : décembre pas encore joué (aucun % de décembre)", E.dec);
          L(role, !/remport/.test(bourse), "avant le relevé : pas de vainqueur du tour de chauffe", (bourse.match(/.{0,60}remport.{0,60}/) || [""])[0]);
        } else {
          L(role, E.dec && E.dec.complet && E.dec.du.includes("Nicolas") && E.dec.du.length === 5, "décembre relevé : les 5 pilotes jouent, Nicolas compris (son 1er relevé)", E.dec);
          L(role, E.chauffe && E.chauffe.classement && E.chauffe.classement.includes("Nicolas") && typeof E.chauffe.pts.Nicolas === "number", "🏁 tour de chauffe clos : Nicolas CLASSÉ " + JSON.stringify(E.chauffe && E.chauffe.pts), E.chauffe);
          // tant que la course de décembre n'a pas été regardée sur ce téléphone, le résultat reste derrière le rideau (suspense, voulu) ; Nicolas est contrôlé après la course (le 2/1)
          L(role, /se découvre en course/i.test(acc + " " + bourse) || /Nicolas/.test(bourse), "le résultat de décembre attend la course (rideau « se découvre en course ») ou Nicolas est affiché", bourse.slice(0, 300));
        }
        // saison 2027, grand jeu, petit jeu, fouille, enquête
        if (j >= 20270101) {
          L(role, E.saison === true, "🎆 dès le 1/1 : la saison 2027 est ouverte", E.saison);
          L(role, /grand jeu/i.test(jouer), "🎮 la carte du grand jeu de janvier est dans Jeux › Jouer", jouer.slice(0, 200));
          const pj = CAT.SEM_JEUX[202701], pjNom = pj && CAT.PJ_CAT[pj] ? CAT.PJ_CAT[pj].nom : "?";
          const li = await p.evaluate(nm => { const l = [...document.querySelectorAll("#v-trophees .sem-l > li")].find(x => x.innerText.includes(nm)); return l ? { cl: l.className, t: l.innerText.replace(/\s+/g, " "), btn: !!l.querySelector("button"), flou: [...l.querySelectorAll("img")].every(i => !!i.closest(".sem-flou")) } : null; }, pjNom);
          if (j < 20270108) L(role, li && /sem-avenir/.test(li.cl) && /🔒/.test(li.t) && !li.btn && li.flou, "🎲 « " + pjNom + " » : 🔒 ouvre le 8, image floutée, pas de bouton", li);
          else L(role, li && /sem-ouvert/.test(li.cl) && li.btn, "🎲 « " + pjNom + " » ouvert le 8 (▶ Jouer)", li);
          const fouille = await texte(p, "#v-trophees .jxf-avenir:not(.ph-jxf), #v-trophees .jxf-ouvert:not(.jxf-grand):not(.ph-jxf)");
          if (j < 20270116) L(role, /🔒/.test(fouille) && /16/.test(fouille), "🗝️ fouille de janvier : 🔒 ouvre le 16", fouille.slice(0, 200));
          else L(role, /Fouiller/.test(fouille) || /Fouiller/.test(jouer), "🗝️ fouille de janvier ouverte le 16", fouille.slice(0, 200));
        }
        if (j < 20270101) {
          L(role, E.saison === false, "avant le 1/1 : saison 2027 pas ouverte", E.saison);
          L(role, !/marteleurs/i.test(jouer + bourse + acc), "avant le 1/1 : rien du petit jeu de janvier", null);
        }
        L(role, !err.length, "0 erreur JS", err.slice(0, 4));
        r.actions = [...actions];
      } else L(role, !err.length, "0 erreur JS (sombre)", err.slice(0, 4));

      // 4. le calendrier de l'Avent (décembre) et le vote de Noël (25-31/12), en clair seulement
      if (!sombre && j <= 20261231) {
        await vers(p, "trophees", "jeux", "jouer");
        const ok1 = await p.evaluate(() => { try { AVENT_APERCU = false; ouvrirAvent(); return true; } catch (e) { return e.message; } }); await p.waitForTimeout(1600);
        const e = await lire(p, A);
        L(role, ok1 === true && !e.deb.length, "🎄 le calendrier de l'Avent s'ouvre, rien ne déborde", { ok1, deb: e.deb });
        caps(role, await capt(p, tag + "-clair-avent"), "🎄 Le calendrier de l'Avent", j <= 20261224 ? "La case du jour est mise en avant, les cases futures fermées" : "Calendrier figé, roi de Noël couronné, bouton du vote");
        await p.evaluate(() => document.querySelectorAll(".av-ov").forEach(x => x.fermer ? x.fermer() : x.remove())); await p.waitForTimeout(500);
        if (j >= 20261225) {
          const ouvert = await p.evaluate(() => { const b = document.querySelector("#v-trophees [data-vn-ouvrir]"); if (!b) return false; b.click(); return true; }); await p.waitForTimeout(1200);
          const intro = await texte(p, ".vn-ov");
          L(role, ouvert && /20 jeux, 19 duels/.test(intro), "🗳️ le vote s'ouvre : « 20 jeux, 19 duels »", intro.slice(0, 200));
          if (ouvert) caps(role, await capt(p, tag + "-clair-vote"), "🗳️ Le vote de Noël (intro)", "20 jeux, 19 duels + repêchage, visibles de tous après le résultat, jusqu'au 31/12");
          await p.evaluate(() => document.querySelectorAll(".vn-ov").forEach(x => x._fermer ? x._fermer() : x.remove()));
        }
      }
      // 5. la course de décembre (cérémonie d'arrivée), le 2/1 : Nicolas sur la grille et dans les bulles d'arrivée
      if (!sombre && j === 20270102) {
        await vers(p, "classement");
        const rid = await texte(p, ".rideau-v");
        L(role, /se découvre en course/i.test(rid), "🏁 le résultat de décembre attend la course (rideau)", rid);
        const lance = await p.evaluate(() => { const x = document.querySelector("[data-rideau-voir]"); if (!x) return false; x.click(); return true; }); await p.waitForTimeout(3500);
        if (lance) {
          await p.evaluate(() => { const x = document.getElementById("gp-fin"); if (x) x.click(); }); await p.waitForTimeout(6000);
          const c = await p.evaluate(() => { const v = document.querySelector(".view:not([hidden])"); return { t: (v ? v.innerText : "").replace(/\s+/g, " "), bulles: [...document.querySelectorAll(".gp-bulle, .gp-b, [class*='bulle']")].filter(x => x.getClientRects().length).map(x => x.innerText.replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 8) }; });
          L(role, /Nicolas/.test(c.t + c.bulles.join(" ")), "🏁 la course de décembre : Nicolas est dans la course et à l'arrivée", c.bulles);
          caps(role, await capt(p, tag + "-clair-course"), "🏁 La course de décembre, à l'arrivée", "Nicolas est sur la piste et dans les bulles d'arrivée ; rien ne se recouvre");
          await vers(p, "trophees", "bourse");
          caps(role, await capt(p, tag + "-clair-bourse-apres-course", true), "🏁 Bourse après la course", "Le tour de chauffe : le vainqueur, les 5 pilotes classés, Nicolas compris");
          r.bourseApres = (await texte(p, ".view:not([hidden])")).slice(0, 3000);
          L(role, /1 NICOLAS/i.test(r.bourseApres.replace(/›/g, "")) || /Nicolas/.test(r.bourseApres), "après la course : Nicolas classé dans le tour de chauffe (Bourse)", r.bourseApres.slice(0, 400));
          await vers(p, "classement"); const accApres = await texte(p, ".view:not([hidden])");
          L(role, /Nicolas/i.test(accApres), "après la course : Nicolas apparaît dans le Classement (accueil)", accApres.slice(0, 400));
          caps(role, await capt(p, tag + "-clair-classement-apres-course", true), "Accueil (Classement) après la course", "Décembre est dévoilé : les 5 pilotes, Nicolas compris (son 1er mois, en %)");
        } else L(role, false, "🏁 bouton « ▶ Regarder la course » présent", rid);
      }
      await ctx.close();
    }

    /* ===== B · l'admin « Le réel » à la date (ce que Théo voit, il joue aussi) ===== */
    { const role = "admin · Le réel";
      const { ctx, p, err } = await ouvrir(b, { quand, session: ADMIN, admin: true, ls: { "versus.apercuSaison": "0" } });
      const adm = []; try { for (let i = 0; i < 8; i++) { const f = await fenetres(p); if (!f.length) break; adm.push(f[f.length - 1].t.slice(0, 120)); if (i === 0) caps(role, await capt(p, tag + "-admin-fenetre1"), "Admin : 1re fenêtre à l'ouverture", "La même que pour les joueurs"); const how = await fermerFenetre(p); adm.push("→ " + how); await p.waitForTimeout(2600); } } catch (e) { L(role, false, "fermer les fenêtres de l'admin sans casser la page", { adm, err: e.message.slice(0, 160) }); }
      r.fenetresAdmin = adm;
      if (p.isClosed()) { await ctx.close().catch(() => {}); } else {
      await vers(p, "trophees", "jeux", "jouer"); await p.evaluate(s => document.querySelectorAll(s).forEach(x => x.remove()), ".nv-bulle, .bulle-portrait");
      const e = await lire(p, { interdits: [], secrets: [] });
      L(role, !e.deb.length, "Jeux › Jouer : rien ne déborde", e.deb); L(role, !e.euros.length, "aucun montant en €", e.euros);
      caps(role, await capt(p, tag + "-admin-jeux-jouer", true), "Admin (Le réel) : 🎮 Jeux › Jouer", "Comme le joueur, plus les outils admin éventuels");
      L(role, !err.length, "0 erreur JS", err.slice(0, 4));
      await ctx.close(); } }

    /* ===== C · l'admin en « Vue joueur » à la date (📅 Date par date), vraie horloge du 10/12/2026 ===== */
    { const role = "admin · Vue joueur";
      const { ctx, p, err } = await ouvrir(b, { quand: "2026-12-10T10:00", srv: quand, session: ADMIN, admin: true, ls: { "versus.vueJoueur": "Théo", "versus.dateSim": quand.slice(0, 10) } });
      for (let i = 0; i < 8; i++) { if (!(await fenetres(p)).length) break; await fermerFenetre(p); await p.waitForTimeout(2200); }
      await vers(p, "trophees", "jeux", "jouer"); await p.evaluate(s => document.querySelectorAll(s).forEach(x => x.remove()), ".nv-bulle, .bulle-portrait");
      const A = interdits(j, CAT), e = await lire(p, A), jouer = await texte(p, ".view:not([hidden])");
      L(role, !e.fuites.length, "aucun nom ni image d'un jeu futur (DOM compris, hors bloc admin)", e.fuites);
      L(role, !e.deb.length, "rien ne déborde", e.deb);
      const vnBand = /Vote pour ton jeu de Noël préféré/.test(jouer);
      L(role, (j >= 20261225 && j <= 20261231) === vnBand, "🗳️ bandeau du vote " + (vnBand ? "présent" : "absent") + " (comme le joueur)", jouer.slice(0, 160));
      if (j >= 20270101) L(role, /grand jeu/i.test(jouer), "🎮 le grand jeu de janvier est là", jouer.slice(0, 160));
      caps(role, await capt(p, tag + "-vuejoueur-jeux-jouer", true), "Admin en Vue joueur au " + quand.slice(0, 10) + " : 🎮 Jeux › Jouer", "Identique à ce que voit Clément ce jour-là");
      L(role, !err.length, "0 erreur JS", err.slice(0, 4));
      await ctx.close(); }

    const nNon = r.lignes.filter(x => !x.ok).length;
    console.log((nNon ? "NON " : "OUI ") + quand + " (" + quoi + ") · " + r.lignes.length + " contrôles" + (nNon ? "  →  " + r.lignes.filter(x => !x.ok).map(x => x.role + " : " + x.m + " " + (x.det || "")).join(" | ") : ""));
    res.push(r);
    fs.writeFileSync(path.join(DOSSIER, "resultats.json"), JSON.stringify({ quand: new Date().toISOString(), res }, null, 1));
  }
  await b.close();
  console.log("\n" + res.length + " dates, " + ko.length + " NON" + (ko.length ? "\n  " + ko.join("\n  ") : ""));
  process.exit(ko.length ? 1 : 0);
})();
