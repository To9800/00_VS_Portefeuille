/* Test (12/12/2026) · 🗓️ « PUBLIÉ POUR TOUS, AFFICHÉ À LA BONNE DATE » (Théo, 12/12/2026 : « publie tout pour tout le monde, mais que ça ne
   s'affiche qu'à la bonne date ; le mode admin permet de voir en avance »).
   Tous les anciens verrous « admin seul » sont ouverts ; ce test fait le tour, date par date, et prouve que RIEN ne s'affiche avant son jour :
     0. les réglages : plus aucun drapeau fermé dans l'appli (js/, fichiers racine) ni au serveur (versus/, si APP_SCRIPTS est là) ; le test serveur
        des Awards (outils/tester-awards.js : rien pour un joueur avant le 10/12/2027) est relancé ;
     1. un simple joueur (Clément, rôle « perso », horloge réglée à la date, faux serveur qui suit les dates comme le vrai), à chaque date clé
        (12/12/2026 = aujourd'hui, 31/12/2026, 1/1/2027, 30/11 et 1/12/2027, 9 et 10/12/2027, 24 et 25/12/2027, 31/12/2027, 1/1 et 8/1/2028) :
        🎮 saison des jeux (1/1/2027, jamais l'exemple inventé), 🌀 Failles (1/12/2027), 👑 Roi des Failles (carte le 1/12/2027, roi le 25),
        🏆 Awards (10/12/2027, résultats le 1/1/2028, bandeau jusqu'au 7/1), 📊 carte « Bientôt » (jamais depuis le 4/12/2026) ; aucune demande au
        serveur ni fichier des Failles avant l'heure ; aucun mot d'une chose future dans TOUTE la page (texte et attributs, onglets parcourus) ;
        0 erreur JS ; captures 390 px (CAPTURES=dossier) ;
     2. 📊 la carte « Bientôt » et 🎮 Jeux : le 3/12/2026 (veille) et le 4/12/2026 (jour) ;
     3. ✨ l'annonce d'une Légende : jamais sans Légende réellement gagnée (aujourd'hui, 1/1/2027) ; affichée le jour où le serveur la fige ;
     4. 👑 la cérémonie du Premier millionnaire : rien sans vrai sacre ; au vrai sacre, le gagnant seul ouvre le coffre royal, un témoin ne peut pas ;
        jamais un montant ;
     5. l'admin voit en avance : « Tout afficher » (aujourd'hui : exemple de la saison, Légendes avec le Roi des Failles, aperçus Awards / Failles /
        annonces / coffre royal, rien n'est envoyé) ; « Vue joueur » aujourd'hui = comme un joueur ; « Vue joueur » à une date simulée = ce jour-là.
   FAUSSES données uniquement (https://script.google.com/** intercepté), jamais un montant.
   Lancer depuis la racine : python3 -m http.server 8774 &  puis  PORT=8774 APP_SCRIPTS=…/app_scripts CAPTURES=dossier node outils-tests/tverrous-dates.js
   (FAUTE=roi|saison|awards : essai avec une erreur cachée, le test doit dire NON) */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const PORT = process.env.PORT || 8771, URL = "http://localhost:" + PORT + "/index.html";
const DOSSIER = process.env.CAPTURES || path.join(os.tmpdir(), "versus-captures", "verrous"); fs.mkdirSync(DOSSIER, { recursive: true });
const RACINE = path.join(__dirname, ".."), AS = process.env.APP_SCRIPTS || path.join(RACINE, "..", "app_scripts");
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
let ko = 0; const ok = (c, t, d) => { console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 500))); if (!c) ko++; };
const num = q => +q.slice(0, 10).replace(/-/g, "");

/* ---------- le faux serveur : il suit les dates comme le vrai (Awards.js, Failles.js, RoiFailles.js, JeuxSaison.js) ---------- */
const ligne = (k, val, r) => [k, String(k).slice(0, 4) + "-" + String(k).slice(4) + "-28", [0, val, 0, 0, null, null, null, null], [50, val, 0, r, 0].concat(Array(20).fill(0))];
const donnees = (session, o) => ({ ok: true, version: 188, genere: o.quand, majTexte: "", enveloppes: ["Portefeuille", "PEA", "Assurance vie"],
  personnes: NOMS.map((n, i) => ({ nom: n, rows: [ligne(202611, 1000, 0.01), ligne(202612, 1010, 0.004 + i / 1000)] })),
  marche: { indices: ["S&P 500"], mois: [[202611, 0.01], [202612, 0.005]], resume: [], dateComparaison: null, tauxSansRisque: 0.03, libelleDepuis: "" },
  marchesMoi: null, objectifs: [], journal: [], joursModif: 7, ecurie: {}, exclusifs: o.exclusifs || {}, cartes: {}, duels: {}, pronos: {}, votes: {}, rivaux: {}, etapes: {},
  liaison: { active: true, personnes: [] }, lignes: {}, premierMillion: o.million || null, session, monRappel: null, rappelsReleve: {}, mesCartes: {}, mesDuels: {}, mesPronos: {}, monRival: {}, monVote: {} });
const GAGNANTS = { roi: "Kévin", etoiles: { Kévin: 2, Clément: 1 }, date: 20271225, annee: 2027 };
const C13 = ["abudhabi", "silverstone", "djeddah", "melbourne", "suzuka", "miami", "montreal", "bahrein", "spa", "lasvegas", "singapour", "interlagos", "monza"];
const RES_AW = { participants: 5, a: { n: 5, l: [{ c: "monza", pts: 37, champ: 3 }, { c: "spa", pts: 31, champ: 1 }, { c: "miami", pts: 25, champ: 0 }], k: {} }, b: { n: 5, l: [{ c: "suzuka", pts: 37, champ: 2 }, { c: "abudhabi", pts: 31, champ: 2 }, { c: "spa", pts: 25, champ: 0 }], k: {} }, jeux: [{ j: "202703", pts: 11, or: 3, pct: 46 }, { j: "202701", pts: 7, or: 1, pct: 29 }, { j: "202702", pts: 6, or: 1, pct: 25 }], titres: [] };
function repondre(c, o, j, t) {
  const admin = o.session.role === "admin", a = c.action || "";
  if (a === "awards") { if (!admin && j < 20271210) return c.op === "voter" ? { ok: false, erreur: "tot", message: "Les Versus Awards ne sont pas encore ouverts." } : { ok: true, visible: false };
    return { ok: true, visible: true, annee: 2027, ouvre: 20271210, ferme: 20271231, resultats: 20280101, joueurs: true, ouvert: j >= 20271210 && j <= 20271231, participants: 2, nbJoueurs: 5, complet: false, monVote: null, res: j >= 20280101 ? RES_AW : undefined }; }
  if (a === "failles") return j < 20271201 ? { ok: true, ouvert: false, maintenant: t } : Object.assign({ ok: true, ouvert: true, aujourdhui: j, maintenant: t, fige: j > 20271224, cases: [], mes: {}, classements: {}, roi: [], finale: j >= 20271224 ? true : null }, j >= 20271225 ? { gagnants: GAGNANTS } : {});
  if (a === "jeux") return j < 20270101 ? { ok: true, ouvert: false } : Object.assign({ ok: true, saison: 2027, ouvert: j <= 20271231, aujourdhui: j, fini: j > 20271231, champions: [], classement: NOMS.map(nom => ({ nom, pts: 0, victoires: 0, grand: 0, rang: 1, exaequo: true })),
      mois: Array.from({ length: Math.min(12, j < 20280101 ? Math.floor(j / 100) % 100 : 12) }, (_, i) => ({ mois: 202701 + i, fige: 202701 + i < Math.floor(j / 100), grand: null, petits: [], chasse: null, total: {}, victoires: {} })),   // comme le vrai serveur : un mois par mois commencé (ici sans aucun point)
      jours: {}, stats: {}, legendes: o.legendes || {} },
    j >= 20271225 ? { failles: { gagnants: GAGNANTS, finale: true } } : j >= 20271224 ? { failles: { gagnants: null, finale: true } } : {});
  if (a === "voteAvent" || a === "voteNoel") return { ok: true, visible: false };
  if (a === "semaine") return { ok: true, ouvert: j >= 20270101, maintenant: t, semaines: [] };
  if (a === "tresors") return { ok: true, tresors: [], trouves: [], total: 0, maintenant: t };
  if (a === "avent" || a === "aventCase") return { ok: true, ouvert: false, repart: 1 };
  if (["faillesEvt", "faillesFin", "tickets", "mj", "coffre"].includes(a)) return { ok: true, ouvert: false };
  if (["demarrage", "memoire", "mouchard", "annonces", "bravo", "appareil"].includes(a)) return { ok: true };
  return donnees(o.session, o);
}
const LECTURES = /^(|data|photo|enquete|awards|failles|faillesEvt|faillesFin|jeux|voteAvent|voteNoel|semaine|tresors|avent|aventCase|tickets|mj|coffre|demarrage|memoire|mouchard|annonces|appareil|bravo)$/, LU = c => LECTURES.test(c.action || "") || (/^(voteMi|orientation)$/.test(c.action) && c.op === "etat");   // 26/12/2026 : voteMi et orientation, seulement leur lecture

/** o : { quand (ISO), session, admin (mode admin allumé), ls, sombre, million, exclusifs, legendes, route: { motif: [avant, après] } } */
async function page(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block", hasTouch: true, timezoneId: "Europe/Paris", colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [], req = [], fichiers = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  p.on("request", r => { const m = /js\/((?:29|30|33)-failles[^?]*)/.exec(r.url()); if (m) fichiers.push(m[1]); });
  const t = new Date(o.quand + "+01:00"), j = num(o.quand);   // l'heure de Paris (toutes les dates du test sont en hiver : UTC+1), comme l'appli et le serveur
  const os_ = o.serveur ? Object.assign({}, o, { quand: o.serveur }) : o, ts = o.serveur ? new Date(o.serveur + "+01:00") : t, js_ = o.serveur ? num(o.serveur) : j;   // 6. téléphone en avance : le serveur, lui, est à la vraie date
  await p.clock.setFixedTime(t);
  for (const [f, [a, z]] of Object.entries(o.route || {})) await p.route(new RegExp("/js/" + f + "\\.js"), async r => { const x = await (await r.fetch()).text(); if (!x.includes(a)) throw new Error("texte introuvable dans " + f + " : " + a); r.fulfill({ contentType: "application/javascript", body: x.replace(a, z) }); });
  await p.route("https://script.google.com/**", r => { let c = {}; try { c = JSON.parse(r.request().postData() || "{}"); } catch (e) { } req.push(c);
    r.fulfill({ contentType: "application/json", body: JSON.stringify(repondre(c, os_, js_, ts.getTime())) }); });
  await p.addInitScript(() => sessionStorage.setItem("t.charges", String(+(sessionStorage.getItem("t.charges") || 0) + 1)));   // 6. chaque chargement de la page (le premier compris)
  const charges = () => p.evaluate(() => +sessionStorage.getItem("t.charges"));
  await p.addInitScript(f => { if (sessionStorage.getItem("t.init")) return; sessionStorage.setItem("t.init", "1");
    for (const k of ["cle:x", "q3dAffichette:1", "tuto1:1", "bullePortrait:1", "chauffe1:1", "chauffeFete:1", "chauffeFete2026:1", "saison1:1", "ecurieTeaser:1", "aventVies:1", "lutinVu:1", "exclVus:[]", "portraitOu:1", "tresorAide:1", "podMode:jeux", "jxOnglet:jouer"]) { const i = k.indexOf(":"); localStorage.setItem("versus." + k.slice(0, i), k.slice(i + 1)); }
    for (let m = 202612; m <= 202812; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); localStorage.setItem("versus.mjFin." + m, "1"); }
    localStorage.setItem("versus.gpVu.2027", "202712"); ["2026", "2027", "2028"].forEach(y => localStorage.setItem("versus.baVu." + y, "999999"));
    if (f.admin) sessionStorage.setItem("versus.adminOn", "1"); Object.keys(f.ls || {}).forEach(k => localStorage.setItem(k, f.ls[k])); }, { admin: !!o.admin, ls: o.ls });
  await p.goto(URL + "#trophees");
  for (let i = 0; ; i++) { try { await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes && SOURCE === "api", null, { timeout: 20000 }); break; }   // 6. l'appli peut se recharger une fois
    catch (e) { if (i >= 3 || !/context|navigat|destroyed/i.test(e.message)) throw e; await p.waitForLoadState("load"); } }
  await p.waitForTimeout(o.attente || 2200);
  return { ctx, p, err, req, fichiers, j: js_, charges };
}
const VOILES = ".tuto, .revel:not(.leg-an):not(.fa-roi-an), .regles, .bulle-portrait, .ba, .nvs, .av-ov, .mj-rev, .nv-bulle, .f1-ov";
const nettoyer = p => p.evaluate(v => { document.querySelectorAll(v).forEach(x => x.remove()); document.documentElement.classList.remove("fige"); }, VOILES);
const capt = async (p, nom) => { try { await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(250); await p.screenshot({ path: path.join(DOSSIER, nom + ".png") }); } catch (e) { /* la capture ne fait jamais échouer le test */ } };

/** fait le tour des écrans (🎮 Jouer, Classement, Stats, Butin ; 🗄️ Vitrine ; 🏁 Bourse : Stand ; accueil) et relève TOUT le texte et les attributs de la page */
async function tour(p, nom, captures) {
  const morceaux = [], vu = {};
  const lire = async cle => { await p.waitForTimeout(500); await nettoyer(p);
    const r = await p.evaluate(() => { const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), l = []; let n;
      const hors = x => !(x && x.closest && x.closest("#regl-adm, #simu-band"));   // les outils de l'admin et son bandeau de simulation : hors du contrôle
      while ((n = tw.nextNode())) { const pe = n.parentNode && n.parentNode.nodeName; if (pe !== "SCRIPT" && pe !== "STYLE" && hors(n.parentNode)) l.push(n.nodeValue); }
      document.querySelectorAll("body *").forEach(e => { if (hors(e)) for (const a of e.attributes) if (a.name !== "style" && a.name !== "d" && a.name !== "points") l.push(a.value); });
      return { tout: l.join(" \n "), deb: document.documentElement.scrollWidth > innerWidth + 1 }; });
    morceaux.push("[" + cle + "] " + r.tout); vu[cle] = r.deb; if (captures && captures.includes(cle)) await capt(p, nom + "-" + cle); };
  const jx = await p.evaluate(() => typeof jxActif === "function" && jxActif());
  if (jx) for (const o of ["jouer", "classement", "stats"]) { await p.evaluate(o => { jxChoisir("jeux"); jxChoisirOnglet(o); allerA("trophees"); rendreTrophees(); }, o); await lire(o); }
  if (jx) for (const s of ["coupe", "mondes", "objets", "legendes"]) { await p.evaluate(s => { jxChoisir("jeux"); jxChoisirOnglet("objets"); JX_OBJ.sous = s; allerA("trophees"); rendreTrophees(); }, s); await lire("butin-" + s); }   // 🎖️ Butin : ses 4 sous-onglets (les Légendes des jeux y vivent)
  if (jx) { await p.evaluate(() => { if (typeof vitOn === "function" && vitOn()) { jxChoisir("vitrine"); allerA("trophees"); rendreTrophees(); } }); await lire("vitrine"); }
  await p.evaluate(() => { try { jxChoisir("bourse"); ETAT.podium = "stand"; garder(); } catch (e) { } allerA("trophees"); rendreTrophees(); }); await lire("stand");
  await p.evaluate(() => { allerA("classement"); }); await lire("accueil");
  await p.evaluate(() => { try { jxChoisir("jeux"); jxChoisirOnglet("jouer"); } catch (e) { } allerA("trophees"); rendreTrophees(); }); await p.waitForTimeout(400); await nettoyer(p);
  return { tout: morceaux.join("\n"), jeux: morceaux.filter(m => /^\[(jouer|classement|stats|butin-\w+|vitrine)\]/.test(m)).join("\n"), deborde: Object.keys(vu).filter(k => vu[k]) };
}
/** l'état de chaque chose, lu dans la page (🎮 Jeux › Jouer affiché) */
const etat = p => p.evaluate(() => { const noms = D.personnes.map(x => x.nom), moi = moiVrai() || "", d = document.createElement("div");
  d.innerHTML = htmlLegendes(false, noms, moi, "jeux") + htmlLegendes(false, noms, moi); const cr = d.querySelector('[data-lg="roifailles"]');
  return { drapeaux: { AW_JOUEURS, FA_JOUEURS, FA_ROI_JOUEURS, LEG_ANN_JOUEURS, VA27_JOUEURS, ANN_JOUEURS, JXS_ADMIN_SEUL, JX_ADMIN_SEUL, JX_TEASER_TOUS, CEREMONIE_MILLION_TOUS },
    jx: jxActif(), sw: !!document.querySelector(".jx-switch"), teaser: document.querySelectorAll(".jx-teaser").length,
    jxs: jxsVisible(), jxsHtml: htmlSaisonJeux() !== "", exemple: /exemple inventé/i.test(htmlSaisonJeux()),
    aw: { phase: awPhase(), bandeau: !!document.querySelector(".aw-zone .aw-band"), stand: htmlAwards() !== "", stats: htmlAwardsStats() !== "", pastille: awAFaire(), fenetre: !!document.querySelector(".aw-ov") },
    fa: { visible: fpeVisible(), carte: !!document.querySelector("#v-trophees [data-fpe]"), pastille: fpeAFaire(), charge: typeof faOuvrir === "function" },
    roi: { ouvert: faRoiOuvert(), butin: faButinVisible(), nom: faRoiNom(), carte: !!cr, prise: !!cr && cr.classList.contains("prise"), annonce: !!document.querySelector(".fa-roi-an"), objets: [...debloques("Kévin")].filter(k => /roifailles/.test(k)).length },
    legende: !!document.querySelector(".leg-an"), sacre: !!document.querySelector(".ere-voile"), coffre: !!document.querySelector(".unq-voile, .ere-coffre"), admin: !!document.getElementById("regl-adm") }; });

/* ce qui est interdit de voir avant sa date : [date d'ouverture, quoi, motif] */
const INTERDITS = [[20270101, "🎮 la saison des jeux 2027 (ou son exemple inventé)", /exemple inventé|Saison 2027 des jeux|champion des jeux/i],
  [20271201, "🌀 la guerre des Failles / le Fléau", /guerre des Failles|Avent des Failles|\bFléau\b|faille du \d/i], [20271201, "👑 le Roi des Failles", /Roi des Failles|couronne fracturée|Étoile des Failles/i],
  [20271210, "🏆 les Versus Awards", /Versus Awards/i], [20271225, "🌀 le vote de l'Avent 2027", /vote de l'Avent/i]];
/** toutes les fuites (jusqu'à 4 passages différents par sujet), avec l'écran où elles sont */
const fuites = (tout, j) => { const l = []; for (const [d, quoi, re] of INTERDITS) { if (j >= d) continue; const vus = new Set();
  for (const bloc of tout.split(/\n(?=\[[\w-]+\] )/)) { const ecran = (/^\[([\w-]+)\]/.exec(bloc) || [0, "?"])[1];
    for (const m of bloc.matchAll(new RegExp(re.source, "gi"))) { const c = bloc.slice(Math.max(0, m.index - 60), m.index + 80).replace(/\s+/g, " "); if (vus.size < 4 && !vus.has(c)) { vus.add(c); l.push(quoi + " [" + ecran + "] (… " + c + " …)"); } } } }
  return l; };

(async () => {
  /* ---------- 0. les réglages ---------- */
  { const lire = d => fs.readdirSync(d).filter(f => /\.js$/.test(f)).map(f => [path.join(d, f), fs.readFileSync(path.join(d, f), "utf8")]);
    const scan = fichiers => { const fermes = [], tous = {}; for (const [f, t] of fichiers) for (const l of t.split("\n")) { if (!/^\s*(?:let|const|var)\s/.test(l)) continue;
      for (const m of l.replace(/\/\/.*$/, "").matchAll(/\b([A-Z][A-Z0-9_]*_(?:JOUEURS|TOUS|ADMIN_SEUL|ADMIN))\s*=\s*(true|false)\b/g)) { tous[m[1]] = m[2]; if (/_ADMIN(_SEUL)?$/.test(m[1]) ? m[2] === "true" : m[2] === "false") fermes.push(path.basename(f) + " : " + m[1] + " = " + m[2]); } } return { fermes, tous }; };
    const A = scan(lire(path.join(RACINE, "js")).concat(lire(RACINE)));
    const attendus = { AW_JOUEURS: "true", FA_JOUEURS: "true", FA_ROI_JOUEURS: "true", LEG_ANN_JOUEURS: "true", VA27_JOUEURS: "true", ANN_JOUEURS: "true", LEG_NOUV_JOUEURS: "true", JXS_ADMIN_SEUL: "false", JX_ADMIN_SEUL: "false", JX_STATS_ADMIN_SEUL: "false", VIT_ADMIN_SEUL: "false", JX_TEASER_TOUS: "true", CEREMONIE_MILLION_TOUS: "true", CINE_TOUS: "true" };
    ok(Object.keys(attendus).every(k => A.tous[k] === attendus[k]), "appli : les verrous demandés sont ouverts à tous (" + Object.keys(attendus).join(", ") + ")", Object.keys(attendus).filter(k => A.tous[k] !== attendus[k]).map(k => k + " = " + A.tous[k]));
    ok(!A.fermes.length, "appli : plus AUCUN drapeau « admin seul » fermé (" + Object.keys(A.tous).length + " drapeaux lus dans js/ et à la racine)", A.fermes);
    if (fs.existsSync(path.join(AS, "versus", "Awards.js"))) { const S = scan(lire(path.join(AS, "versus")));
      ok(S.tous.VS_AW_JOUEURS === "true" && S.tous.VS_VA27_JOUEURS === "true" && !S.fermes.length, "serveur : VS_AW_JOUEURS et VS_VA27_JOUEURS ouverts, plus aucun drapeau fermé dans versus/", S);
      const r = cp.spawnSync("node", [path.join(AS, "outils", "tester-awards.js")], { encoding: "utf8" }), l = (r.stdout || "").split("\n");
      ok(r.status === 0 && /Tout est OUI/.test(r.stdout) && l.filter(x => /il ne reçoit rien avant l'ouverture/.test(x) && /^OUI/.test(x)).length >= 5, "serveur (outils/tester-awards.js) : un joueur ne reçoit rien des Awards avant le 10/12/2027, l'admin voit en avance ; Tout est OUI", l.filter(x => /^NON/.test(x)).slice(0, 3));
    } else console.log("  (dépôt serveur absent : contrôles du serveur sautés ; APP_SCRIPTS=… pour les faire)");
  }
  const b = await chromium.launch();
  const FAUTE = process.env.FAUTE || "";   // essai avec une erreur cachée : la garde de date retirée, le test doit dire NON
  const ROUTE = FAUTE === "roi" ? { "3-podium": ["(FA_ROI_JOUEURS === true && aujNum() >= FA_ROI_DES)", "(FA_ROI_JOUEURS === true)"] }
    : FAUTE === "saison" ? { "20-saison-jeux": ["jxActif() && (jxsSaison() ||", "jxActif() && (true || jxsSaison() ||"] }
    : FAUTE === "awards" ? { "22-awards": ['return a < AW.ouvre ? "avant"', 'return false ? "avant"'] } : null;

  /* ---------- 1. un simple joueur (Clément), date par date ---------- */
  const CLEMENT = { role: "perso", nom: "Clément" };
  const DATES = [["2026-12-12T10:00:00", "aujourd'hui", ["jouer", "classement", "butin-objets", "butin-legendes", "vitrine"]], ["2026-12-31T23:30:00", "veille de la saison des jeux", ["classement"]], ["2027-01-01T00:30:00", "🎮 la saison des jeux s'ouvre", ["classement"]],
    ["2027-11-30T23:30:00", "veille des Failles", ["jouer", "butin-objets", "butin-legendes"]], ["2027-12-01T00:30:00", "🌀 les Failles et la carte du Roi s'ouvrent", ["jouer", "butin-objets", "butin-legendes"]],
    ["2027-12-09T23:30:00", "veille des Awards", ["jouer"]], ["2027-12-10T00:30:00", "🏆 les Awards s'ouvrent", ["jouer", "stand"]],
    ["2027-12-24T23:30:00", "veille du couronnement", ["butin-legendes"]], ["2027-12-25T10:00:00", "👑 le Roi des Failles est couronné", ["butin-legendes"]],
    ["2027-12-31T23:30:00", "dernier jour du vote", ["jouer"]], ["2028-01-01T10:00:00", "🏆 résultats des Awards", ["jouer", "stats"]], ["2028-01-08T10:00:00", "fin du bandeau des Awards", ["jouer"]]];
  for (const [quand, quoi, captures] of DATES) { const j = num(quand), tag = quand.slice(0, 16).replace("T", " ") + " (" + quoi + ")";
    const { ctx, p, err, req, fichiers } = await page(b, { quand, session: CLEMENT, route: ROUTE, ls: j >= 20271225 ? { "versus.faRoiAnn": "2027" } : null });
    await nettoyer(p); const T = await tour(p, "joueur-" + quand.slice(0, 10), captures); await p.waitForTimeout(900); await nettoyer(p);
    const e = await etat(p), actions = [...new Set(req.map(c => c.action || ""))], f = fuites(T.tout, j);
    ok(!e.admin && Object.entries(e.drapeaux).every(([k, v]) => v === !/_ADMIN_SEUL$/.test(k)), tag + " · rôle joueur, tous les verrous ouverts dans sa page", e.drapeaux);
    ok(e.jx && e.sw && e.teaser === 0 && !/Bientôt dans l'appli/.test(T.tout), tag + " · 🎮 Jeux est là (ouvert à tous depuis le 4/12/2026), la carte « Bientôt » n'apparaît plus", { jx: e.jx, sw: e.sw, teaser: e.teaser });
    // 🎮 la saison des jeux : dès le 1/1/2027, jamais l'exemple inventé
    if (j < 20270101) ok(!e.jxs && !e.jxsHtml && !actions.includes("jeux"), tag + " · 🎮 saison des jeux : rien (ni classement 2027, ni exemple inventé, ni demande « jeux » au serveur)", { jxs: e.jxs, html: e.jxsHtml, actions });
    else ok(e.jxs && e.jxsHtml && !e.exemple && !/exemple inventé|EXEMPLE INVENTÉ/.test(T.tout) && actions.includes("jeux"), tag + " · 🎮 saison des jeux : le vrai classement (demandé au serveur), jamais l'exemple inventé", { jxs: e.jxs, html: e.jxsHtml, ex: e.exemple, actions });
    // 🌀 les Failles : du 1er au 31/12/2027
    const fa = j >= 20271201 && j <= 20271231;
    if (!fa) ok(!e.fa.visible && !e.fa.carte && !e.fa.pastille && !e.fa.charge && !fichiers.length && !actions.some(a => /^failles/.test(a)), tag + " · 🌀 Failles : rien (ni carte, ni pastille, ni fichier chargé, ni demande au serveur)", { fa: e.fa, fichiers, actions });
    else ok(e.fa.visible && e.fa.carte && !fichiers.length, tag + " · 🌀 Failles : la carte est dans 🎮 Jouer (les fichiers ne se chargent qu'au toucher)", { fa: e.fa, fichiers });
    // 👑 le Roi des Failles : la carte le 1/12/2027, le roi le 25
    if (j < 20271201) ok(!e.roi.ouvert && !e.roi.butin && !e.roi.nom && !e.roi.carte && !e.roi.annonce && !e.roi.objets, tag + " · 👑 Roi des Failles : rien (ni carte dans les Légendes, ni objets, ni annonce)", e.roi);
    else if (j < 20271225) ok(e.roi.ouvert && e.roi.butin && e.roi.carte && !e.roi.prise && !e.roi.nom && !e.roi.annonce && !e.roi.objets && /Roi des Failles 2027/.test(T.tout), tag + " · 👑 Roi des Failles : la carte « à gagner » est là (🎖️ Butin › 💎 Légendes), aucun roi, aucun objet donné", e.roi);
    else ok(e.roi.ouvert && e.roi.carte && e.roi.prise && e.roi.nom === "Kévin" && e.roi.objets === 2 && /Roi des Failles 2027/.test(T.tout), tag + " · 👑 Roi des Failles : Kévin est couronné (le serveur l'a figé), ses objets sont à lui", e.roi);
    // 🏆 les Awards : vote du 10 au 31/12/2027, résultats le 1/1/2028, bandeau jusqu'au 7/1
    if (j < 20271210) ok(e.aw.phase === "avant" && !e.aw.bandeau && !e.aw.stand && !e.aw.stats && !e.aw.pastille && !e.aw.fenetre && !actions.includes("awards"), tag + " · 🏆 Awards : rien (ni bandeau, ni carte, ni pastille, ni annonce, ni demande au serveur)", { aw: e.aw, actions });
    else if (j <= 20271231) ok(e.aw.phase === "vote" && e.aw.bandeau && e.aw.stand && e.aw.pastille && !e.aw.stats && actions.includes("awards"), tag + " · 🏆 Awards : le vote est ouvert (bandeau dans 🎮 Jouer, carte au Stand, pastille), pas encore de résultat", e.aw);
    else if (j <= 20280107) ok(e.aw.phase === "res" && e.aw.bandeau && e.aw.stats && !e.aw.pastille, tag + " · 🏆 Awards : les résultats (bandeau, 📊 Stats), plus de vote", e.aw);
    else ok(e.aw.phase === "res" && !e.aw.bandeau && !e.aw.stand && e.aw.stats, tag + " · 🏆 Awards : le bandeau est parti, les résultats restent dans 📊 Stats", e.aw);
    ok(!e.legende && !e.sacre && !e.coffre, tag + " · ✨ aucune annonce de Légende, 👑 aucun sacre ni coffre royal (rien n'a été gagné)", { l: e.legende, s: e.sacre, c: e.coffre });
    ok(!f.length, tag + " · aucun mot d'une chose future dans toute la page (texte et attributs, 10 écrans parcourus)", f);
    { const sans = T.jeux.replace(/1[\s\u00a0\u202f]000[\s\u00a0\u202f]000[\s\u00a0\u202f]€/g, "");   // 🎮 Jeux et 🗄️ Vitrine (là où vivent toutes les choses ouvertes) : jamais un montant
      ok(!/\d[\s\u00a0\u202f]?(?:€|euros?\b)/i.test(sans), tag + " · jamais un montant dans 🎮 Jeux ni 🗄️ Vitrine (hors la règle « 1 000 000 € » du premier millionnaire)", (sans.match(/.{0,40}\d[\s\u00a0\u202f]?(?:€|euros?\b).{0,20}/i) || [])[0]); }
    ok(!T.deborde.length, tag + " · rien ne déborde à 390 px", T.deborde);
    ok(!req.some(c => !LU(c) || /voter|envoyer|score|debut|case/.test(c.op || "")), tag + " · rien d'écrit au serveur pendant le tour", req.filter(c => !LU(c) || /voter|envoyer|score|debut|case/.test(c.op || "")).map(c => c.action + "/" + (c.op || "")));
    ok(!err.length, tag + " · 0 erreur JS", err.slice(0, 3));
    await ctx.close(); }
  // le 25/12/2027 : l'annonce du Roi des Failles, une fois (appareil qui ne l'a pas encore vue)
  { const { ctx, p, err } = await page(b, { quand: "2027-12-25T10:00:00", session: CLEMENT, route: ROUTE }); let vu = null;
    for (let i = 0; i < 24 && !vu; i++) { await p.waitForTimeout(700); await nettoyer(p); vu = await p.evaluate(() => { const a = document.querySelector(".fa-roi-an"); return a ? a.innerText.replace(/\s+/g, " ").slice(0, 160) : null; }); }
    ok(vu && /Roi des Failles 2027 est Kévin/i.test(vu) && !/€/.test(vu), "2027-12-25 · 👑 l'annonce « Le Roi des Failles 2027 est Kévin » s'ouvre chez un joueur (seulement une fois le roi figé par le serveur)", vu);
    await capt(p, "joueur-2027-12-25-annonce-roi"); ok(!err.length, "2027-12-25 · annonce du roi : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  { const { ctx, p, err } = await page(b, { quand: "2027-12-24T23:30:00", session: CLEMENT, route: ROUTE }); await p.waitForTimeout(6000);
    ok(!(await p.$(".fa-roi-an")), "2027-12-24 23:30 · 👑 pas d'annonce du roi la veille"); ok(!err.length, "2027-12-24 · 0 erreur JS", err.slice(0, 3)); await ctx.close(); }

  /* ---------- 2. 📊 la carte « Bientôt » et 🎮 Jeux : la veille (3/12/2026) et le jour (4/12/2026) ---------- */
  for (const [quand, apres] of [["2026-12-03T23:30:00", false], ["2026-12-04T00:30:00", true]]) {
    const { ctx, p, err } = await page(b, { quand, session: CLEMENT, ls: { "versus.avent": "[1,2]", "versus.aventAuto": "20261203" } });
    await p.route("https://script.google.com/**", r => { let c = {}; try { c = JSON.parse(r.request().postData() || "{}"); } catch (e) { }
      r.fulfill({ contentType: "application/json", body: JSON.stringify(c.action === "avent" || c.action === "aventCase" ? { ok: true, ouvert: true, repart: 1, aujourdhui: num(quand), maintenant: Date.parse(quand + "+01:00"), fige: false, cases: [1, 2], mes: {}, classements: {}, roi: [] } : repondre(c, { session: CLEMENT, quand }, num(quand), Date.parse(quand + "+01:00"))) }); });
    await p.evaluate(() => { try { if (typeof chargerAvent === "function") chargerAvent(0); } catch (e) { } allerA("trophees"); rendreTrophees(); }); await p.waitForTimeout(3500); await nettoyer(p);
    const r = await p.evaluate(() => { const t = document.querySelector(".jx-teaser"); return { jx: jxActif(), sw: !!document.querySelector(".jx-switch"), bloc: !!document.querySelector("#v-trophees > .av-bloc"), n: document.querySelectorAll(".jx-teaser").length, t: t ? t.innerText : "" }; });
    if (apres) ok(r.jx && r.sw && r.n === 0, "2026-12-04 00:30 · 🎮 Jeux s'ouvre à tous, la carte « Bientôt » a disparu d'elle-même", r);
    else ok(!r.jx && !r.sw && (!r.bloc || (r.n === 1 && /de nouvelles stats/.test(r.t))) && !/2027|Faille|Award|Fléau|Dune|Château|Anneau|Pandora|Chocolaterie|Titans|Multivers|ticket|trésor/i.test(r.t), "2026-12-03 23:30 · pas encore de 🎮 Jeux pour un joueur ; la carte « Bientôt » (sous le calendrier) ne parle que de « nouvelles stats » : aucun secret", r);
    await capt(p, "joueur-" + quand.slice(0, 10) + "-teaser"); ok(!err.length, quand.slice(0, 10) + " · carte « Bientôt » : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }

  /* ---------- 3. ✨ l'annonce d'une Légende : seulement quand elle est réellement gagnée ---------- */
  const legende = async p => { let vu = null; for (let i = 0; i < 16 && !vu; i++) { await p.waitForTimeout(700); await nettoyer(p); vu = await p.evaluate(() => { const a = document.querySelector(".leg-an"); return a ? a.innerText.replace(/\s+/g, " ").slice(0, 200) : null; }); } return vu; };
  for (const [quand, quoi, legendes] of [["2026-12-12T10:00:00", "aujourd'hui, aucune Légende gagnée", {}], ["2027-01-01T10:00:00", "le 1/1/2027, aucune Légende gagnée", {}], ["2027-03-03T10:00:00", "le 3/3/2027, la veille (une Légende seulement provisoire)", { reforgee: null, reforgeeProv: { noms: ["Kévin"], s: 60, j: 20270302 } }]]) {
    const { ctx, p, err } = await page(b, { quand, session: CLEMENT, legendes }); const vu = await legende(p);
    ok(!vu && !(await p.evaluate(() => /jx\.|ex\./.test(localStorage.getItem("versus.legVues") || ""))), quoi + " · ✨ aucune annonce de Légende", vu); ok(!err.length, quoi + " · 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  { const { ctx, p, err } = await page(b, { quand: "2027-03-05T10:00:00", session: CLEMENT, legendes: { chelem: { noms: ["Kévin"], mois: 202703, n: 3, date: 20270304 }, chelemCompte: { Kévin: 3 } } }); const vu = await legende(p);
    ok(vu && /Kévin décroche la Légende/.test(vu) && !/€/.test(vu), "le 5/3/2027, le serveur a figé une Légende (Kévin) · ✨ un joueur voit l'annonce (sans passe-droit de test), jamais un montant", vu);
    await capt(p, "joueur-2027-03-05-annonce-legende"); ok(!err.length, "annonce de Légende : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }

  /* ---------- 4. 👑 la cérémonie du Premier millionnaire : seulement au vrai sacre, le coffre pour le gagnant seul, jamais un montant ---------- */
  { const { ctx, p, err } = await page(b, { quand: "2026-12-12T10:00:00", session: CLEMENT }); await p.waitForTimeout(3000);
    const r = await p.evaluate(() => { try { ceremonieUnique({ nom: "Clément" }); } catch (e) { } return { sacre: !!document.querySelector(".ere-voile"), coffre: !!document.querySelector(".unq-voile, .ere-coffre"), attendue: ereAttendue(), or: document.body.classList.contains("ere-or") }; });
    ok(!r.sacre && !r.coffre && !r.attendue && !r.or, "aujourd'hui, pas de premier millionnaire · 👑 ni sacre, ni coffre royal (même en appelant la cérémonie à la main)", r); ok(!err.length, "pas de millionnaire : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  for (const [nom, gagnant] of [["Clément", true], ["Kévin", false]]) { const tag = gagnant ? "le gagnant (Clément)" : "un témoin (Kévin)";
    const { ctx, p, err, req } = await page(b, { quand: "2026-12-12T10:00:00", session: { role: "perso", nom }, million: { nom: "Clément", date: "2026-12-12", bravos: [] }, attente: 800 });
    let sacre = false; for (let i = 0; i < 30 && !sacre; i++) { await p.waitForTimeout(500); await p.evaluate(v => document.querySelectorAll(v).forEach(x => x.remove()), VOILES); sacre = await p.evaluate(() => !!document.querySelector(".ere-voile")); }
    ok(sacre, "vrai sacre (le serveur a nommé Clément) · " + tag + " : la cérémonie se joue", sacre);
    await p.evaluate(() => { const g = document.querySelector(".ere-voile .ere-go"); if (g) g.click(); });   // « Touche pour révéler »
    let bouton = false; for (let i = 0; i < 40 && !bouton; i++) { await p.waitForTimeout(500); bouton = await p.evaluate(() => !!document.querySelector(".ere-voile .ere-coffre")); if (!gagnant && i > 24) break; }
    const txt1 = await p.evaluate(() => (document.querySelector(".ere-voile") || { innerText: "" }).innerText.replace(/\s+/g, " "));
    if (gagnant) { ok(bouton, tag + " : le bouton « 🗝️ Ouvrir le coffre royal » est là (ouvert à tous, plus réservé à la répétition de l'admin)", txt1.slice(0, 200));
      await capt(p, "million-sacre-gagnant");
      if (bouton) await p.evaluate(() => document.querySelector(".ere-voile .ere-coffre").click()); await p.waitForTimeout(1500);
      const u = await p.evaluate(() => { const v = document.querySelector(".unq-voile"); return v ? v.innerText.replace(/\s+/g, " ") : null; });
      ok(u && /Un seul au monde/.test(u) && /Clément/.test(u) && !/Aperçu/.test(u) && !/\d[\s\u00a0\u202f]?(?:€|euros?\b)|\d{4,}/i.test(u), tag + " : le coffre royal s'ouvre (« Un seul au monde. Clément… »), sans aucun montant", u && u.slice(0, 200));
      await p.waitForTimeout(6500); await capt(p, "million-coffre-royal"); }
    else { ok(!bouton && /Clément/.test(txt1), tag + " : il assiste au sacre, sans bouton du coffre royal", txt1.slice(0, 200));
      const r = await p.evaluate(() => { try { ceremonieUnique({ nom: "Clément" }); } catch (e) { } return !!document.querySelector(".unq-voile"); });
      ok(!r, tag + " : le coffre royal ne s'ouvre pas pour lui, même appelé à la main (le secret des objets reste)"); await capt(p, "million-sacre-temoin"); }
    { const sans = txt1.replace(/1(?:[\s\u00a0\u202f]?0){6}[\s\u00a0\u202f]?€/g, "");   // le seuil de la règle (« 1 000 000 € », le même pour tous) n'est pas un montant personnel
      ok(!/\d[\s\u00a0\u202f]?(?:€|euros?\b)/i.test(sans) && !/\d{4,}/.test(sans.replace(/\d\d\/\d\d\/\d{4}/g, "")) && /montant ne sera jamais dit/.test(txt1), tag + " : jamais un montant personnel dans le sacre (seul le seuil « 1 000 000 € » de la règle ; « le montant ne sera jamais dit »)", txt1.slice(0, 300)); }
    ok(!err.length, tag + " : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }

  /* ---------- 5. l'admin voit en avance ---------- */
  const ADMIN = { role: "admin" };
  { // « Tout afficher » (aperçu de la saison), aujourd'hui
    const { ctx, p, err, req } = await page(b, { quand: "2026-12-12T10:00:00", session: ADMIN, admin: true, ls: { "versus.apercuSaison": "1" } }); await nettoyer(p);
    await p.evaluate(() => { jxChoisir("jeux"); jxChoisirOnglet("classement"); allerA("trophees"); rendreTrophees(); }); await p.waitForTimeout(900); await nettoyer(p);
    await p.evaluate(() => { const c = document.querySelector('[data-jx27-vue="2027"]'); if (c) c.click(); }); await p.waitForTimeout(400);   // 15/12/2026 : 🏆 Classement montre Noël d'abord, la puce « 🎮 2027 · aperçu » ouvre l'exemple
    const e = await etat(p), txt = await p.evaluate(() => document.querySelector("#v-trophees").innerText);
    ok(e.admin && e.jxs && e.jxsHtml && e.exemple && /EXEMPLE INVENTÉ/.test(txt), "admin, « Tout afficher », aujourd'hui · 🎮 il voit la saison des jeux en avance (puce « 🎮 2027 · aperçu »), étiquetée « EXEMPLE INVENTÉ »", { jxs: e.jxs, ex: e.exemple });
    await capt(p, "admin-tout-afficher-classement-jeux");
    ok(e.roi.ouvert && e.roi.butin && e.roi.carte && !e.roi.nom, "admin, « Tout afficher » · 👑 il voit déjà la carte « Roi des Failles 2027 » dans les Légendes (sans roi)", e.roi);
    const n0 = req.length;
    const A = await p.evaluate(async () => { const r = {}, w = ms => new Promise(z => setTimeout(z, ms)), fermer = () => document.querySelectorAll(".aw-ov, .fa-ov, .fa-roi-an, .leg-an, .unq-voile").forEach(x => x._fermer ? x._fermer() : x.remove());
      ouvrirAwards({ apercu: true }); await w(400); r.awards = !!document.querySelector(".aw-ov"); fermer(); document.querySelectorAll(".aw-ov").forEach(x => x.remove());
      await new Promise((ok, ko) => { chargerFailles(ok, ko); setTimeout(ko, 8000); }); apercuFailles(); await w(600); r.failles = !!document.querySelector(".fa-ov"); document.querySelectorAll(".fa-ov").forEach(x => x.remove()); document.body.classList.remove("fa-ouvert");
      apercuAnnonceRoiFailles(false); await w(300); r.roi = !!document.querySelector(".fa-roi-an"); document.querySelectorAll(".fa-roi-an").forEach(x => x.remove());
      apercuAnnonceLegende(false); await w(300); r.legende = !!document.querySelector(".leg-an"); document.querySelectorAll(".leg-an").forEach(x => x.remove());
      ceremonieUnique({ nom: "Théo", apercu: true }); await w(400); r.coffre = !!document.querySelector(".unq-voile") && /Aperçu/.test(document.querySelector(".unq-voile").innerText); document.querySelectorAll(".unq-voile").forEach(x => x.remove());
      return r; });
    ok(A.awards && A.failles && A.roi && A.legende && A.coffre, "admin, aujourd'hui · les aperçus s'ouvrent en avance : 🏆 Awards, 🌀 Failles, 👑 annonce du roi, ✨ annonce de Légende, 🗝️ coffre royal", A);
    ok(!req.slice(n0).some(c => !LU(c)) && !req.slice(n0).some(c => c.op === "voter"), "admin · aperçus : rien n'est envoyé (aucune écriture, aucun vote)", req.slice(n0).map(c => c.action + "/" + (c.op || "")));
    ok(!err.length, "admin, « Tout afficher » : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  { // « Vue joueur », aujourd'hui : exactement comme un joueur
    const { ctx, p, err } = await page(b, { quand: "2026-12-12T10:00:00", session: ADMIN, admin: true, ls: { "versus.vueJoueur": "Théo" } }); await nettoyer(p);
    const T = await tour(p, "admin-vue-joueur-2026-12-12", ["jouer"]), e = await etat(p), f = fuites(T.tout, 20261212);
    ok(!e.jxs && !e.jxsHtml && !e.roi.ouvert && !e.roi.carte && !e.fa.carte && e.aw.phase === "avant" && !e.aw.bandeau && !e.aw.stand && !f.length, "admin, « Vue joueur », aujourd'hui · il voit ce que voit un joueur : rien de la saison des jeux, des Failles, du roi ni des Awards", { jxs: e.jxs, roi: e.roi, fa: e.fa, aw: e.aw, f });
    ok(!err.length, "admin, « Vue joueur » : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  for (const [d, quoi] of [["2027-11-30", "veille des Failles"], ["2027-12-01", "🌀 Failles"], ["2027-12-09", "veille des Awards"], ["2027-12-10", "🏆 Awards"]]) { const j = num(d);
    // « Vue joueur » à une date simulée (📅 Date par date) : il voit en avance ce qu'un joueur verra ce jour-là, pas plus
    const { ctx, p, err, req } = await page(b, { quand: "2026-12-12T10:00:00", session: ADMIN, admin: true, ls: { "versus.vueJoueur": "Théo", "versus.dateSim": d } }); await nettoyer(p);
    await p.evaluate(() => { jxChoisir("jeux"); jxChoisirOnglet("jouer"); allerA("trophees"); rendreTrophees(); }); await p.waitForTimeout(1200); await nettoyer(p);
    const e = await etat(p);
    ok(e.fa.carte === (j >= 20271201) && e.roi.carte === (j >= 20271201) && e.aw.bandeau === (j >= 20271210) && e.jxs, "admin, date simulée " + d + " (" + quoi + ") · il voit en avance ce jour-là : Failles " + (j >= 20271201 ? "oui" : "non") + ", Roi " + (j >= 20271201 ? "oui" : "non") + ", Awards " + (j >= 20271210 ? "oui" : "non"), { fa: e.fa, roi: e.roi, aw: e.aw, jxs: e.jxs });
    await capt(p, "admin-date-simulee-" + d);
    ok(!req.some(c => !LU(c)), "admin, date simulée " + d + " · rien d'écrit au serveur", req.filter(c => !LU(c)).map(c => c.action));
    ok(!err.length, "admin, date simulée " + d + " : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }

  /* ---------- 6. (audit 15/12/2026) la date simulée et le téléphone en avance ne trompent pas l'appli d'un joueur ---------- */
  const CLES6 = () => ({ ls: ["versus.adminOn", "versus.dateSim", "versus.vueJoueur", "versus.apercuSaison"].filter(k => localStorage.getItem(k) && localStorage.getItem(k) !== "0"),
    ss: ["versus.adminOn", "versus.vraiJoueur", "versus.verrous"].filter(k => sessionStorage.getItem(k)), sim: window.DATE_SIM || null, an: new Date().getFullYear(), jour: new Date().toISOString().slice(0, 10) });
  { // un joueur pose lui-même les clés de l'aperçu admin (mode admin, date simulée au 15/12/2027, vue joueur, « Tout afficher ») et recharge
    const { ctx, p, err, charges } = await page(b, { quand: "2026-12-15T10:00:00", session: { role: "perso", nom: "Clément" }, admin: true, attente: 3000,
      ls: { "versus.dateSim": "2027-12-15", "versus.vueJoueur": "Clément", "versus.apercuSaison": "1", "versus.adminOn": "1" } });
    const k = await p.evaluate(CLES6), T = await tour(p, "joueur-cles-admin"), f = fuites(T.tout, 20261215), e = await etat(p);
    ok(!k.ls.length && !k.ss.length && !k.sim && k.jour === "2026-12-15", "6 · joueur avec les clés de l'aperçu admin posées à la main : clés effacées, plus de date simulée, l'appli est au vrai jour", k);
    ok(!f.length && !e.jxs && !e.fa.carte && !e.roi.carte && !e.aw.bandeau && !e.admin, "6 · joueur avec les clés admin : aucun mot du futur (saison des jeux, Failles, Roi, Awards), pas de bloc admin", f.slice(0, 4));
    { const n = await charges(); ok(n === 1, "6 · la date simulée n'a jamais été posée : aucun rechargement nécessaire (pas de boucle)", n); }   // 16/12 : refusée dès le démarrage (pas de copie « admin »)
    ok(!err.length, "6 · joueur avec les clés admin : 0 erreur JS", err.slice(0, 3)); await capt(p, "joueur-cles-admin"); await ctx.close(); }
  { // le vrai admin : sa date simulée tient (aperçu toujours possible), même téléphone en avance
    const { ctx, p, err, charges } = await page(b, { quand: "2027-03-01T10:00:00", serveur: "2026-12-15T10:00:00", session: ADMIN, admin: true, attente: 3000, ls: { "versus.vueJoueur": "Théo", "versus.dateSim": "2027-12-01" } });
    await p.evaluate(() => { jxChoisir("jeux"); jxChoisirOnglet("jouer"); allerA("trophees"); rendreTrophees(); }); await p.waitForTimeout(1200); await nettoyer(p);
    const k = await p.evaluate(CLES6), e = await etat(p), n = await charges();
    ok(k.sim === "2027-12-01" && k.jour === "2027-12-01" && k.ls.includes("versus.dateSim") && k.ss.includes("versus.adminOn") && e.fa.carte && e.jxs && n === 2, "6 · admin : la date simulée (1/12/2027) tient, l'aperçu montre les Failles, un seul rechargement (16/12 : le temps que le serveur dise « admin »)", Object.assign(k, { fa: e.fa.carte, charges: n }));
    ok(!err.length, "6 · admin : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }

  /* ---------- 6 bis. (16/12/2026) RÉSEAU COUPÉ : la date simulée ne se pose que si la dernière réponse gardée sur le téléphone dit « admin » ---------- */
  const couper = async p => { await p.unroute("https://script.google.com/**"); await p.route("https://script.google.com/**", r => r.abort("internetdisconnected")); };
  const relancerCoupe = async p => { await p.reload(); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 20000 }); await p.waitForTimeout(3500); await nettoyer(p); };
  { // un joueur a ouvert l'appli (copie « joueur » gardée), pose lui-même les clés de l'aperçu, coupe le réseau et rouvre
    const { ctx, p, err, charges } = await page(b, { quand: "2026-12-15T10:00:00", session: { role: "perso", nom: "Clément" } });
    await p.evaluate(() => { sessionStorage.setItem("versus.adminOn", "1"); localStorage.setItem("versus.adminOn", "1"); localStorage.setItem("versus.dateSim", "2027-12-15"); localStorage.setItem("versus.vueJoueur", "Clément"); localStorage.setItem("versus.apercuSaison", "1"); });
    await couper(p); await relancerCoupe(p);
    const k = await p.evaluate(CLES6), src = await p.evaluate(() => SOURCE), T = await tour(p, "joueur-reseau-coupe"), f = fuites(T.tout, 20261215), e = await etat(p), n = await charges();
    ok(!k.sim && k.jour === "2026-12-15" && src === "cache", "6 bis · réseau coupé, joueur avec les clés posées à la main : PAS de date simulée, l'appli reste au vrai jour (copie du téléphone)", Object.assign(k, { src }));
    ok(!f.length && !e.jxs && !e.fa.carte && !e.roi.carte && !e.aw.bandeau && !e.admin, "6 bis · réseau coupé, joueur : aucun mot du futur (saison des jeux, Failles, Roi, Awards), pas de bloc admin", f.slice(0, 4));
    ok(n === 2, "6 bis · réseau coupé, joueur : aucun rechargement en boucle", n);
    ok(!err.length, "6 bis · réseau coupé, joueur : 0 erreur JS", err.slice(0, 3)); await capt(p, "joueur-reseau-coupe"); await ctx.close(); }
  { // le vrai admin a ouvert l'appli (copie « admin » gardée), règle une date simulée, puis le réseau tombe : son aperçu tient
    const { ctx, p, err, charges } = await page(b, { quand: "2026-12-15T10:00:00", session: ADMIN, admin: true });
    await p.evaluate(() => { localStorage.setItem("versus.vueJoueur", "Théo"); localStorage.setItem("versus.dateSim", "2027-12-01"); });
    await couper(p); await relancerCoupe(p);
    const k = await p.evaluate(CLES6), src = await p.evaluate(() => SOURCE), n = await charges();
    ok(k.sim === "2027-12-01" && k.jour === "2027-12-01" && k.ls.includes("versus.dateSim") && src === "cache" && n === 2, "6 bis · réseau coupé, admin (copie « admin » sur le téléphone) : la date simulée (1/12/2027) tient", Object.assign(k, { src, charges: n }));
    ok(!err.length, "6 bis · réseau coupé, admin : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }
  { // aucune copie « admin » sur le téléphone (clés posées avant la première ouverture) : l'admin EN LIGNE retrouve sa date après un seul rechargement
    const { ctx, p, err, charges } = await page(b, { quand: "2026-12-15T10:00:00", session: ADMIN, admin: true, attente: 3000, ls: { "versus.vueJoueur": "Théo", "versus.dateSim": "2027-12-01" } });
    const k = await p.evaluate(CLES6), n = await charges();
    ok(k.sim === "2027-12-01" && k.jour === "2027-12-01" && n === 2, "6 bis · admin sans copie sur le téléphone, en ligne : le serveur dit « admin », la date simulée est posée après un seul rechargement", Object.assign(k, { charges: n }));
    ok(!err.length, "6 bis · admin sans copie : 0 erreur JS", err.slice(0, 3)); await ctx.close(); }

  await b.close();
  console.log(ko ? "\n" + ko + " NON" : "\nTout est OUI"); process.exit(ko ? 1 : 0);
})();
