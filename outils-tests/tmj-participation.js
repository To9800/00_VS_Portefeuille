/* Test (08/12/2026, règle B du 15/12/2026) · 👥 participation minimum et part plafonnée des 11 grands jeux 2027 (Théo : « deux joueurs ne
   peuvent pas tuer le boss seuls » ; « un seul joueur ne doit pas pouvoir réussir pour tous, pas de boss vaincu trop vite ») :
   un seul joueur sous 10 % peut être retiré (🎚️ Qui compte, 15/12 : et ceux que l'admin a éteints, jamais moins de 3) ; la part COMPTÉE de chacun est plafonnée à
   parPilote × min(125 % ; jour / 8) (Théo, 15/12 : jamais réussi avant le 8, 125 % dès le 10, mois fini = jour 31) ; le boss tombe quand le total compté atteint l'objectif ET que chaque joueur
   qui compte a apporté au moins 10 % de l'objectif.
   Le serveur calcule (vsMjParticipation_, versus/MiniJeux.js) ; l'appli refait le même calcul (participationMJ, js/9-minijeux.js) pour le Baron.
   1. participationMJ / participationTextesMJ : la règle ; avec APP_SCRIPTS=…/app_scripts : EXACTEMENT les mêmes résultats et textes que le serveur ;
   2. la carte d'un grand jeu : la barre de chacun (repère des 10 %, zone pas encore comptée), « 🔒 Il manque le coup de … », « Ta part compte jusqu'à … »
      et la règle ; plus rien une fois réussi ; clair + sombre, 390 px ;
   3. le Baron : 98 par pilote (392 tant qu'un pilote n'a pas couru), le 5 il ne peut pas tomber (part plafonnée à 61), le 25 « 🔒 Il manque le coup de … ».
   Fausses données uniquement (serveur Google intercepté, textes inventés). Lancer : python3 -m http.server 8898 &  puis
   PORT=8898 APP_SCRIPTS=/home/user/app_scripts node outils-tests/tmj-participation.js   (CAPTURES=… pour le dossier des captures) */
require("./cartes.js");   // v24.78 : ce test lit les cartes elles-mêmes, pas les cases
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), vm = require("vm");
const { donnees } = require("./tmj-commun.js");
const PORT = process.env.PORT || 8771, OUT = process.env.CAPTURES || "/tmp/versus-captures/participation"; fs.mkdirSync(OUT, { recursive: true });
const NOMS = ["Théo", "Kévin", "Clément", "Devlin", "Nicolas"];
const ko = [], ok = (c, t, d) => { if (!c) ko.push(t); console.log((c ? "OUI " : "NON ") + t + (c || d === undefined ? "" : "  →  " + JSON.stringify(d).slice(0, 300))); };

/* ---------- 1. la règle, et l'appli = le serveur ---------- */
const src = fs.readFileSync(path.join(__dirname, "..", "js", "9-minijeux.js"), "utf8");
const bout = nom => { const m = src.match(new RegExp("^(function " + nom + "\\(|const " + nom + " =).*$", "m")); if (!m) throw new Error(nom + " introuvable"); return m[0]; };
const A = vm.createContext({}); vm.runInContext(["MJ_PART_PCT", "MJ_PARIS", "aujParisMJ", "MJ_VRAI_MOIS", "MJ_MERITE_ESSAIS", "vraiParMJ", "vraiMoyMJ", "vraiTexteMJ", "plafondMJ", "jourPlafondMJ", "quiCompteMJ", "MJ_QC_VU", "qcSourceMJ", "eteintsMoisMJ", "joueMJ", "participationMJ", "nbPartMJ", "participationTextesMJ"].map(bout).join("\n") + "\n;this.P = participationMJ; this.T = participationTextesMJ;", A);
const { P, T } = A;
/* arbitre (15/12) : le jour du plafond se compte en heure de Paris, comme le serveur : un téléphone à New York le 15/01 à 18 h 30 (= le 16 à 0 h 30 à Paris) est le 16 */
{ const TZ0 = process.env.TZ; process.env.TZ = "America/New_York"; const T0 = Date.UTC(2027, 0, 15, 23, 30), D0 = Date;
  const Faux = class extends D0 { constructor(...a) { if (a.length) super(...a); else super(T0); } static now() { return T0; } };
  const B = vm.createContext({ Date: Faux, Intl }); vm.runInContext(["MJ_PART_PCT", "MJ_PARIS", "aujParisMJ", "MJ_PLAFOND_PCT", "plafondMJ", "jourPlafondMJ"].map(n => n === "MJ_PLAFOND_PCT" ? "" : bout(n)).join("\n") + "\n;this.j = jourPlafondMJ;", B);
  const local = new Faux().getDate(), j16 = B.j(202701), avant = B.j(202702), apres = B.j(202612);
  ok(local === 15 && j16 === 16 && avant === 0 && apres === 31, "jour du plafond en heure de Paris : téléphone à New York le 15/01 à 18 h 30 (le 16 à 0 h 30 à Paris) → jour 16 comme le serveur (et non " + local + ") ; février pas commencé → 0 ; décembre 2026 fini → 31", [local, j16, avant, apres]);
  if (TZ0 === undefined) delete process.env.TZ; else process.env.TZ = TZ0; }
const ap = (o, j) => P(o, NOMS, 98, 202702, j === undefined ? 31 : j);
const c49 = { "Théo": 49, "Kévin": 49, "Clément": 49, "Devlin": 49, "Nicolas": 49 };
ok(ap({}).objectif === 392 && ap({ "Théo": 1 }).objectif === 392 && ap({ "Théo": 1, "Kévin": 1, "Clément": 1, "Devlin": 1 }).objectif === 392 && ap({ "Théo": 1, "Kévin": 1, "Clément": 1, "Devlin": 1, "Nicolas": 1 }).objectif === 392 && ap(c49).objectif === 490 && ap(c49).dispense === "",
  "Baron : 392 tant qu'un pilote n'a pas couru ou est sous 10 % (un seul retiré), 490 quand les 5 ont chacun au moins 10 %");
ok(ap({}, 31).plafond === 122 && ap({}, 10).plafond === 122 && ap({}, 9).plafond === 110 && ap({}, 8).plafond === 98 && ap({}, 7).plafond === 85 && ap({}, 1).plafond === 12 && ap({}, 0).plafond === 0,
  "plafond de la part : 98 × min(125 % ; jour / 8) : 12 le 1er, 85 le 7, 98 le 8, 110 le 9, 122 dès le 10 et une fois le mois fini");
const fort = { "Théo": 200, "Kévin": 200, "Clément": 200, "Devlin": 200, "Nicolas": 200 };
ok(!ap(fort, 7).reussi && ap(fort, 7).total === 425 && ap(fort, 8).reussi && ap(fort, 8).total === 490 && !ap(fort, 1).reussi, "5 pilotes au maximum (200 chacun) : pas avant le 8 (425 / 490 le 7, jamais le 1er), le Baron tombe le 8 pile");
ok(!ap({ "Théo": 200, "Kévin": 49, "Clément": 49, "Devlin": 49, "Nicolas": 49 }).reussi && ap({ "Théo": 200, "Kévin": 49, "Clément": 49, "Devlin": 49, "Nicolas": 49 }).total === 318,
  "1 pilote parfait + 4 au minimum : jamais (122 + 4 × 49 = 318 / 490), même le dernier jour");
ok(!ap({ "Théo": 200, "Kévin": 200, "Clément": 200, "Devlin": 49, "Nicolas": 49 }).reussi && ap({ "Théo": 200, "Kévin": 200, "Clément": 200, "Devlin": 49, "Nicolas": 49 }).total === 464,
  "3 très bons au plafond + 2 au minimum : jamais (3 × 122 + 2 × 49 = 464 / 490)");
ok(!ap({ "Théo": 400, "Kévin": 400 }).reussi && ap({ "Théo": 400, "Kévin": 400 }).manque.map(x => x.nom).join() === "Clément,Devlin", "2 pilotes très forts seuls : jamais (un seul absent retiré, les 2 autres restent comptés)");
ok(!ap({ "Théo": 400, "Kévin": 400, "Clément": 400 }).reussi && ap({ "Théo": 400, "Kévin": 400, "Clément": 400 }).manque.map(x => x.nom).join() === "Devlin", "3 pilotes très forts sur 5 : jamais seuls (Nicolas retiré, Devlin reste compté)");
ok(ap({ "Théo": 98, "Kévin": 98, "Clément": 98, "Devlin": 98 }, 11).reussi && !ap({ "Théo": 98, "Kévin": 98, "Clément": 98, "Devlin": 98 }, 10).reussi && ap({}, 10).objectif === 490 && !ap({}, 10).sans.length && ap({}, 11).objectif === 392, "4 pilotes à 98, le 5e absent : tous comptent jusqu'au 10 (490, personne retiré), le Baron tombe (392) dès le 11");
{ const c5 = { "Théo": 100, "Kévin": 100, "Clément": 100, "Devlin": 100, "Nicolas": 50 }, g = P(c5, NOMS, 98, 202701, 20, [], { acquis: "Nicolas" });
  ok(!P(c5, NOMS, 98, 202701, 20, []).reussi && g.reussi && g.objectif === 392 && T(g, 202701).sans === "🏆 Objectif atteint à 4 pilotes : il reste gagné.", "victoire acquise à 4 (notée par le serveur) : elle reste quand le 5e joue ; sans elle, 450 / 490", g); }
{ const n48 = ap({ "Théo": 200, "Kévin": 200, "Clément": 200, "Devlin": 75, "Nicolas": 48 }), d20 = ap({ "Théo": 200, "Kévin": 200, "Clément": 200, "Devlin": 20, "Nicolas": 90 }), deux = ap({ "Théo": 200, "Kévin": 200, "Clément": 200, "Devlin": 20, "Nicolas": 30 });
  ok(n48.reussi && n48.dispense === "Nicolas" && n48.objectif === 392 && ap({ "Théo": 200, "Kévin": 200, "Clément": 200, "Devlin": 75, "Nicolas": 49 }).reussi && ap({ "Théo": 200, "Kévin": 200, "Clément": 200, "Devlin": 75, "Nicolas": 49 }).objectif === 490 && d20.reussi && d20.dispense === "Devlin" &&
     !deux.reussi && deux.dispense === "Devlin" && deux.manque.map(x => x.nom).join() === "Nicolas",
    "🎚️ un seul pilote sous 10 % est retiré : Nicolas à 48 (sous 49) → objectif à 4 (392), le Baron tombe ; Devlin à 20 retiré ; Devlin 20 + Nicolas 30 : Devlin retiré, Nicolas (30 < 40) bloque", [n48.dispense, d20.dispense, deux.dispense]); }
{ const e1 = P({ "Théo": 98, "Kévin": 98, "Clément": 98, "Devlin": 98, "Nicolas": 98 }, NOMS, 98, 202702, 31, ["Kévin"]), e2 = P({ "Théo": 200, "Kévin": 0, "Clément": 200, "Devlin": 200, "Nicolas": 10 }, NOMS, 98, 202702, 31, ["Kévin", "Devlin"]),
    e3 = P({ "Théo": 200, "Kévin": 200, "Clément": 200, "Devlin": 200, "Nicolas": 200 }, NOMS, 98, 202702, 31, ["Kévin", "Devlin", "Théo"]);
  ok(e1.objectif === 392 && e1.qui.join() === "Théo,Clément,Devlin,Nicolas" && e1.reussi && e1.sans.join() === "Kévin" && e2.qui.length === 3 && e2.objectif === 294 && e2.dispense === "" && e2.manque.map(x => x.nom).join() === "Nicolas" &&
     e3.qui.length === 3 && e3.eteints.join() === "Kévin,Devlin" && e3.qui.indexOf("Théo") >= 0,
    "🎚️ Kévin éteint → objectif à 4 (392) ; 2 éteints → 3 comptent, plus personne retiré sous 10 % (jamais moins de 3) ; un 3e éteint est ignoré", [e1.qui, e2.qui, e3.qui]); }
const t1 = T(ap({ "Théo": 200, "Kévin": 200, "Clément": 200, "Devlin": 40, "Nicolas": 30 }), 202701);
ok(t1.manque === "" && T(ap({ "Théo": 200, "Kévin": 200, "Clément": 200, "Devlin": 20, "Nicolas": 30 }), 202701).manque === "🔒 Il manque le coup de Nicolas : encore 3 %." && t1.regle === "Chacun doit apporter au moins 10 % (à partir du 11, un seul pilote sous 10 % peut être retiré du calcul)." && t1.sans === "🎚️ Objectif compté sans Nicolas (4 pilotes comptés).",
  "texte : « 🔒 Il manque le coup de Nicolas : encore 3 %. » seulement quand le total compté est atteint ; « 🎚️ Objectif compté sans Nicolas (4 pilotes comptés). »", t1);
ok(T(ap({}, 5), 202701).part === "Ta part compte jusqu'à 61 aujourd'hui, 122 dès le 10 (l'objectif ne peut pas être atteint avant le 8)." && T(ap({}, 7), 202701, "le Baron ne peut pas tomber").part === "Ta part compte jusqu'à 85 aujourd'hui, 122 dès le 10 (le Baron ne peut pas tomber avant le 8)." &&
  T(ap({}, 10), 202701).part === "Ta part compte jusqu'à 122 : au-delà, ton score compte encore pour ton classement." && T(P({}, NOMS, 970, 202704, 10), 202704).part === "Ta part compte jusqu'à 1 212 : au-delà, ton score compte encore pour ton classement.",
  "texte de la part : « Ta part compte jusqu'à 61 aujourd'hui, 122 dès le 10 (l'objectif ne peut pas être atteint avant le 8). » (le Baron : « le Baron ne peut pas tomber »), puis « … jusqu'à 122 : au-delà, ton score compte encore pour ton classement. »");
ok(T(ap({ "Théo": 100 }), 202701).manque === "" && T(P({ "Théo": 999 }, NOMS, 120, 202612), 202612).regle === "" && P({ "Théo": 999 }, NOMS, 120, 202612).reussi === true && P({ "Théo": 999 }, NOMS, 120, 202612).total === 999,
  "pas de « il manque » tant que le total n'est pas atteint ; rien avant janvier 2027 (l'ancienne somme, sans plafond)");
const SRV = process.env.APP_SCRIPTS;
if (SRV) {
  const S = vm.createContext({ PropertiesService: {}, Utilities: {}, SpreadsheetApp: {}, console });
  vm.runInContext(fs.readFileSync(path.join(SRV, "versus", "MiniJeux.js"), "utf8") + "\n;this.f = vsMjParticipation_; this.g = vsMjParticipationTextes_; this.h = vsMjParticipationCommun_;", S);
  let diff = [], n = 0, r = 7;
  const alea = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const ACQ = [undefined, "Nicolas", "Théo"];
  for (const par of [6, 17, 45, 62, 98, 120, 510, 970, 1000]) for (const mois of [202612, 202701, 202801]) for (const jour of [0, 1, 7, 8, 9, 10, 11, 16, 31, 99]) for (let k = 0; k <= 5; k++) for (let e = 0; e < 12; e++) {
    const noms = NOMS.slice(0, k), o = {}; noms.forEach(x => { const u = alea(); o[x] = u < 0.3 ? 0 : Math.floor(alea() * par * (u < 0.6 ? 0.3 : 2)); });
    const fin = e % 2 ? "le Baron ne peut pas tomber" : undefined, et = [undefined, [], ["Kévin"], ["Nicolas", "Théo"], ["Théo", "Kévin", "Clément"], ["Inconnu", "Kévin", "Kévin"]][e % 6];
    const a = JSON.stringify([P(o, noms, par, mois, jour, et, { acquis: ACQ[n % 3] || "" }), T(P(o, noms, par, mois, jour, et, { acquis: ACQ[n % 3] || "" }), mois, fin)]), b = JSON.stringify([S.f(o, noms, par, mois, jour, et, { acquis: ACQ[n % 3] || "" }), S.g(S.f(o, noms, par, mois, jour, et, { acquis: ACQ[n % 3] || "" }), mois, fin)]); n++;
    if (a !== b) diff.push([o, par, mois, jour, a, b]);
  }
  ok(!diff.length, "appli = serveur : participationMJ / participationTextesMJ donnent exactement vsMjParticipation_ / vsMjParticipationTextes_ (" + n + " cas, jours 0 à 31, avec et sans pilotes éteints)", diff.slice(0, 2));
  // la date d'aujourd'hui, quand le jour n'est pas donné : le serveur la prend dans vsMjAujJ_ (VS_MJ_AUJ_J en test), l'appli dans new Date() (date simulée de l'admin comprise)
  vm.runInContext("VS_MJ_AUJ_J = 20280205;", S); const s10 = S.f(fort, NOMS, 98, 202802), s99 = S.f(fort, NOMS, 98, 202612);
  vm.runInContext("VS_MJ_AUJ_J = 20280131;", S); const s0 = S.f(fort, NOMS, 98, 202802);
  ok(s10.plafond === 61 && s10.jour === 5 && s99.plafond === undefined && s0.plafond === 0 && S.f(fort, NOMS, 98, 202611).total === 1000, "serveur : sans jour donné, le jour d'aujourd'hui (le 5 → 61 ; avant le mois → 0)", [s10.plafond, s0.plafond]);
  const C = S.h({ val: 0, objectif: 490 }, S.f({ "Théo": 200, "Kévin": 30 }, NOMS, 98, 202802, 5), 202802);
  ok(Array.isArray(C.parts) && C.parts.length === 5 && C.parts[0].v === 122 && C.parts[0].c === 61 && C.parts[0].ok && !C.parts[1].ok && !C.parts.some(x => x.hors) && C.mini === 49 && C.plafond === 61 && C.plafondMax === 122 && /61 aujourd'hui/.test(C.part) && !C.sans && C.sansTrophee.join() === "Kévin,Clément,Devlin,Nicolas" && C.absents.join() === "Clément,Devlin,Nicolas",
    "serveur : la carte reçoit la part de chacun (score coupé à 122, part comptée 61), le repère des 10 % (49), le plafond du jour, le texte, personne retiré avant le 11 ceux qui n'ont pas joué, et ceux sans leurs 10 % (pas de trophée commun)", C);
} else console.log("   (APP_SCRIPTS non fourni : comparaison avec le serveur sautée)");

/* ---------- 2 et 3. à l'écran ---------- */
const CONTENU = { ico: "🦉", titre: "EXEMPLE jeu", but: "Ton but : EXEMPLE", ensemble: "Ensemble : EXEMPLE", accroche: "Accroche EXEMPLE.", regle: ["Règle EXEMPLE une."], recompense: "EXEMPLE" };
const REC = { trophee: { ico: "🦉", nom: "EXEMPLE" }, titre: "EXEMPLE", objet: null };
const REGLE = "Chacun doit apporter au moins 10 % (un seul pilote sous 10 % peut être retiré du calcul).", SEUL = "👥 Personne ne peut finir seul : la part de chacun est limitée.", MANQUE = "🔒 Il manque le coup de Devlin : encore 3 %.", PART = "Ta part compte jusqu'à 77 aujourd'hui (dès le 10 : EXEMPLE).";
const PARTS = { parts: [{ nom: "Théo", v: 77, c: 50, ok: true }, { nom: "Kévin", v: 60, c: 50, ok: true }, { nom: "Clément", v: 55, c: 50, ok: true }, { nom: "Devlin", v: 20, c: 20, ok: false }, { nom: "Nicolas", v: 0, c: 0, ok: true, hors: true }], mini: 31, plafond: 50, plafondMax: 77 };
const etatCarte = (manque, reussi) => ({ fait: false, jour: 5, ligne: ["EXEMPLE ligne une."], compteurs: [{ ico: "🦉", lib: "EXEMPLE", val: 3 }],
  options: [{ id: "a", ico: "🅰️", lib: "Option A", sous: "effet EXEMPLE" }],
  commun: Object.assign({ ico: "🦉", lib: "Commun EXEMPLE (points)", val: reussi || manque ? 540 : 310, objectif: 540, reussi: !!reussi, paliers: [225, 425, 540], palLib: ["un", "deux", "trophée pour tous"] }, reussi ? {} : Object.assign({ regle: REGLE, part: PART }, PARTS), manque ? { manque: MANQUE } : {}),
  tableau: NOMS.map((n, i) => ({ nom: n, val: 9 - i, txt: (9 - i) + " EXEMPLE" })), scene: {} });
const mjEtat = (mois, etat) => ({ ok: true, ouvert: true, aujourdhui: mois * 100 + 5, calendrier: [{ mois, ouvert: true, id: "essai", univers: mois === 202701 ? "silverstone" : "djeddah", ico: "🦉", titre: "EXEMPLE" }],
  courant: etat ? { mois, id: "essai", univers: mois === 202701 ? "silverstone" : "djeddah", type: mois === 202701 ? "ver" : "formulaire", contenu: CONTENU, recompense: REC, etat } : null, finis: [] });
const deg = t => t > 0 ? Math.max(20, Math.round((100 - t) * 5)) : 0;
// Théo 70 (150), Kévin 55 (225), Clément 65 (175), Devlin 93 (35), Nicolas pas couru : le 25, parts comptées 150 + 225 + 175 + 35 = 585 ≥ 500 mais Devlin sous 50 → « il manque »
const COUPS_A = { "Théo": 70, "Kévin": 55, "Clément": 65, "Devlin": 93 };
async function ouvrir(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true, colorScheme: o.sombre ? "dark" : "light" }), p = await ctx.newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.clock.setFixedTime(new Date(o.quand));
  await p.route("https://script.google.com/**", r => { const c = JSON.parse(r.request().postData() || "{}"), rep = x => r.fulfill({ contentType: "application/json", body: JSON.stringify(x) });
    if (c.action === "mj") return rep(c.op === "etat" ? mjEtat(o.mois, o.etat) : { ok: true });
    if (c.action === "ver") return rep({ ...(o.ver || {}), ok: true, ouvert: true, mois: 202701, pvMax: 480, pv: 0, battu: false, mesEssais: 3, coups: NOMS.map(n => ({ nom: n, t: (o.coups || {})[n] || null, d: deg((o.coups || {})[n] || 0), essais: (o.coups || {})[n] ? 2 : 0 })) });
    if (c.action === "tresors") return rep({ ok: true, tresors: [], trouves: [], total: 0 });
    if (["hibou", "croquet", "anneau", "montagnes", "croiseur", "coupdefeu", "fuite", "traversee", "chocolaterie", "grappin"].includes(c.action)) return rep({ ok: true, ouvert: false });
    rep(c.action === "tickets" || c.action === "avent" || c.action === "bug" || c.action === "mouchard" ? { ok: true } : donnees({ role: "perso", nom: "Kévin" }, 202612)); });
  await p.addInitScript(() => { ["versus.tuto1", "versus.bullePortrait", "versus.chauffe1", "versus.chauffeFete", "versus.q3dAffichette", "versus.ecurieTeaser", "versus.saison1", "versus.portraitOu"].forEach(k => localStorage.setItem(k, "1"));
    for (let m = 202701; m <= 202712; m++) { localStorage.setItem("versus.piegeMois." + m, "1"); localStorage.setItem("versus.mjFin." + m, "1"); localStorage.setItem("versus.mjRev." + m, "1"); }
    localStorage.setItem("versus.gpVu.2027", "202712"); localStorage.setItem("versus.baVu.2027", "202712"); localStorage.setItem("versus.exclVus", "[]"); localStorage.setItem("versus.cle", "x"); window.VER_SON_OFF = true; });
  await p.goto("http://localhost:" + PORT + "/index.html"); await p.waitForFunction(() => typeof D !== "undefined" && D && D.personnes, null, { timeout: 15000 }); await p.waitForTimeout(2500);
  await p.evaluate(async () => { document.querySelectorAll(".revel, .tuto, .regles, .ba, .nvs, .ere-voile, .av-ov, .bulle-portrait").forEach(x => x.remove()); stock.set("versus.podMode", "jeux"); ETAT.podium = "gp"; GP_ETAPE = null; garder(); allerA("trophees"); rendreTrophees();
    await new Promise(r => setTimeout(r, 1800)); document.querySelectorAll(".revel, .regles, .tuto, .ba, .mj-rev").forEach(x => x.remove()); });
  return { ctx, p, err };
}
const deborde = sel => `[...document.querySelectorAll(${JSON.stringify(sel)})].filter(x => { const r = x.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).map(x => x.className + "").slice(0, 5)`;
(async () => {
  const b = await chromium.launch();
  for (const sombre of [false, true]) {
    const tag = sombre ? " (sombre)" : " (clair)", sfx = sombre ? "-sombre" : "";
    { const { ctx, p, err } = await ouvrir(b, { quand: "2027-02-05T10:00:00", mois: 202702, etat: etatCarte(true), sombre });
      await p.evaluate(() => document.querySelectorAll(".mj-carte .mj-commun").forEach(d => { d.open = true; })); const c = await p.$(".mj-carte .mj-commun"); const t = c ? await c.innerText() : "";
      ok(t.includes(MANQUE) && t.includes(SEUL) && !t.includes(REGLE) && !t.includes(PART) && !/⏳/.test(t) && /🔒 540 trophée/.test(t) && /✅ 425/.test(t), "carte (relecture joueur, 15/12) : sous les barres, « 🔒 Il manque le coup de … » puis une seule ligne « 👥 Personne ne peut finir seul … » (plus de ⏳ ni de règle longue) ; le palier du trophée reste 🔒" + tag, t);
      const lg = await p.evaluate(() => { const l = document.querySelector(".mj-carte .mj-pb-leg"), h = l && l.querySelector(".mj-hach"), cs = h && getComputedStyle(h); return { t: l ? l.textContent : "", h: !!h, img: cs ? cs.backgroundImage : "", w: h ? Math.round(h.getBoundingClientRect().width) : 0 }; });
      ok(lg.t === "┃ = le minimum de chacun ·  = trop d'avance : comptera les jours suivants (tout dès le 10)" && lg.h && /repeating-linear-gradient/.test(lg.img) && lg.w >= 9, "légende : « ┃ = le minimum de chacun · ▨ = trop d'avance : comptera les jours suivants (tout dès le 10) », le ▨ est un petit carré hachuré comme les barres" + tag, lg);
      const mo = await p.evaluate(() => { const l = document.querySelector(".mj-carte .mj-parts li.moi"); return l ? { n: l.querySelector(".nmp").textContent, fw: getComputedStyle(l.querySelector(".nmp")).fontWeight, bg: getComputedStyle(l).backgroundColor } : null; });
      ok(mo && +mo.fw >= 700 && mo.bg !== "rgba(0, 0, 0, 0)" && mo.bg !== "transparent", "ta ligne est mise en évidence (prénom en gras, fond léger)" + tag, mo);
      const pb = await p.evaluate(() => [...document.querySelectorAll(".mj-carte .mj-parts li")].map(l => ({ t: l.innerText.replace(/\s+/g, " "), w: (l.querySelector(".mj-pb i") || {}).style.width, s: !!l.querySelector(".mj-pb s"), b: (l.querySelector(".mj-pb b") || {}).style.left, h: Math.round(l.getBoundingClientRect().height) })));
      ok(pb.length === 5 && pb[0].w === "100%" && pb[3].w === "26%" && pb.every(x => x.s && x.b === "40.3%" && x.h <= 22) && /Théo ✅/.test(pb[0].t) && /Devlin encore 3 %/.test(pb[3].t) && /Nicolas pas joué : hors calcul/.test(pb[4].t),
        "👥 la barre de chacun : score sur l'échelle du plafond, repère des 10 %, zone pas encore comptée, ✅, « encore N % » ou « pas joué : hors calcul » (le joueur retiré) ; une ligne chacun" + tag, pb);
      if (c) { await c.evaluate(x => x.scrollIntoView({ block: "center" })); await p.waitForTimeout(300); await p.screenshot({ path: OUT + "/carte-il-manque" + sfx + ".png" }); }
      const deb = await p.evaluate(deborde(".mj-carte *")); ok(!err.length && !deb.length, "carte : 0 erreur JS, rien ne déborde à 390 px" + tag, [err, deb]);
      await ctx.close(); }
    { const { ctx, p, err } = await ouvrir(b, { quand: "2027-02-05T10:00:00", mois: 202702, etat: etatCarte(false), sombre });
      await p.evaluate(() => document.querySelectorAll(".mj-carte .mj-commun").forEach(d => { d.open = true; })); const c = await p.$(".mj-carte .mj-commun"), t = c ? await c.innerText() : "";
      ok(t.includes(SEUL) && !t.includes(REGLE) && !t.includes(PART) && !/Il manque/.test(t), "carte : total pas encore atteint : « 👥 Personne ne peut finir seul … », pas de « il manque »" + tag, t);
      ok(await p.evaluate(() => { const c = document.querySelector(".mj-carte .mj-commun"); if (!c) return false; const k = { parts: [{ nom: "Théo", v: 77, c: 77, ok: true }], mini: 31, plafond: 77, plafondMax: 77, objectif: 540 }, h = htmlPartMJ(k); return /┃ = le minimum de chacun \(10 %\)/.test(h) && !/mj-hach/.test(h) && /👥 Au-delà de 77, ton score compte encore pour ton classement\./.test(h); }),
        "dès le 10 (plus de hachures) : légende « ┃ = le minimum de chacun (10 %) » et « 👥 Au-delà de N, ton score compte encore pour ton classement. »" + tag);
      if (c) { await c.evaluate(x => x.scrollIntoView({ block: "center" })); await p.waitForTimeout(300); await p.screenshot({ path: OUT + "/carte-regle" + sfx + ".png" }); }
      ok(!err.length, "0 erreur JS" + tag, err); await ctx.close(); }
    { const { ctx, p, err } = await ouvrir(b, { quand: "2027-02-05T10:00:00", mois: 202702, etat: etatCarte(false, true), sombre });
      const t = await p.evaluate(() => (document.querySelector(".mj-carte .mj-commun") || {}).innerText || "");
      ok(/réussi/.test(t) && !t.includes(REGLE) && !/Il manque/.test(t) && !/Ta part/.test(t) && !(await p.$(".mj-parts")), "carte : objectif réussi : plus de règle, de barres ni de « il manque »" + tag, t); ok(!err.length, "0 erreur JS" + tag, err); await ctx.close(); }
    // v24.87 (Théo, 01/01/2027) : un jeu à points avec les mêmes règles que le Baron : tout compte, personne ne bloque, 🏆 à qui s'est impliqué
    for (const fini of [false, true]) { const parts = [["Théo", 180, 6], ["Kévin", 30, 4], ["Clément", 95, 3], ["Devlin", 22, 14], ["Nicolas", 0, 0]].map(([nom, v, e]) => ({ nom, v, c: v, ok: true, e }));
      const K = { ico: "🎮", lib: "EXEMPLE (points)", val: fini ? 420 : 327, objectif: fini ? 420 : 510, reussi: fini, paliers: fini ? [180, 336, 420] : [220, 410, 510], palLib: ["un", "deux", "trophée pour ceux qui se sont impliqués"], regle: "La récompense : pour ceux qui ont fait la moitié de l'objectif par pilote, ou 10 essais.", part: "Jusqu'au 10, l'objectif est de 102 par pilote. Ensuite, il baisse un peu chaque jour.", sansTrophee: ["Kévin", "Nicolas"], absents: ["Nicolas"], parts, mini: 51, plafond: 1e9, plafondMax: 1e9, vrai: 10, par: 102, meriteEssais: 10 };
      const E0 = etatCarte(false), { ctx, p, err } = await ouvrir(b, { quand: "2027-02-05T10:00:00", mois: 202702, etat: Object.assign({}, E0, { commun: K }), sombre }), c = await p.$(".mj-carte .mj-commun"), t = c ? await c.evaluate(x => { x.open = true; return x.parentNode.innerText; }) : "";
      const htmlRep = ((E, K) => K.parts.map(x => x.nom).filter(n => !K.sansTrophee.includes(n)).sort().join())(E0, K);
      if (!fini) ok(/Récompense méritée : 51 points ou 10 essais/.test(t) && !/encore \d+ 🏆|pas encore joué/.test(t) && htmlRep === "Clément,Devlin,Théo" && /Il reste 183 à gagner, à vous tous\./.test(t) && /Jusqu'au 10, l'objectif est de 102 par pilote/.test(t) && !/10 %|minimum|limitée|Il manque|1000000000|1 000 000 000/.test(t), "jeu à points : ce qu'il reste à gagner ensemble, la récompense (51 points ou 10 essais), aucun classement répété ; 🏆 à Devlin pour ses 14 essais" + tag, t);
      else ok(/réussi/.test(t) && /Récompense méritée : 51 points ou 10 essais/.test(t) && /Pas encore pour toi : atteins 51, ou encore 6 essais\./.test(t), "jeu réussi : Kévin sait ce qu'il lui reste à faire pour la récompense" + tag, t);
      const deb = await p.evaluate(deborde(".mj-carte *")); ok(!err.length && !deb.length, "jeu à points : 0 erreur, rien ne déborde à 390 px" + tag, [err, deb]);
      if (c) { await c.evaluate(x => x.scrollIntoView({ block: "center" })); await p.waitForTimeout(300); await p.screenshot({ path: OUT + "/equipe-" + (fini ? "reussi" : "en-cours") + sfx + ".png" }); }
      await ctx.close(); }
    // v24.84 : les dégâts comptent en entier dès le 1er ; et la difficulté envoyée par le serveur (reglage) passe devant celle de l'appli
    for (const ver of [{ jour: 10, pv: 200, baisse: 3, mini: 150 }, { jour: 8, pv: 150, baisse: 5, mini: 80 }]) { const dur = ver.pv === 200, D1 = { "Kévin": 78.42 }, c = 108, { ctx, p, err } = await ouvrir(b, { quand: "2027-01-01T10:00:00", mois: 202701, sombre, coups: D1, ver: { reglage: ver }, etat: { fait: true, jour: 1, ligne: ["Ton meilleur chrono : 1:18,42 · 108 dégâts au Baron.", "🎯 Objectif du jour : 1:00. Encore 19 s à gagner."],
        compteurs: [{ ico: "⏱️", lib: "ton meilleur", val: "1:18,42" }, { ico: "⚔️", lib: "tes dégâts", val: 108 }, { ico: "👹", lib: "vie du Baron", val: ver.pv * 5 - c }], commun: { ico: "👹", lib: "Faire tomber le Baron", val: c, objectif: ver.pv * 5, reussi: false, mini: ver.pv / 2, plafond: 275, plafondMax: 275, chrono: 1, meriteEssais: 10, sansTrophee: ["Théo", "Clément", "Devlin", "Nicolas"], par: ver.pv, vrai: ver.jour, part: "Jusqu'au " + ver.jour + ", il faut 1:00 de moyenne chacun pour le battre. Ensuite, il faiblit chaque jour.", parts: NOMS.map(n => ({ nom: n, v: n === "Kévin" ? 108 : 0, c: n === "Kévin" ? 108 : 0, ok: n === "Kévin" })), absents: NOMS.filter(n => n !== "Kévin") }, tableau: [], scene: {} } });
      const t = await p.evaluate(() => { const c = document.querySelector("#v-trophees .mj-carte .mj-commun"); c.open = true; ouvrirCoupsBaron(); const o = document.querySelector(".vb-ov"), t = o.innerText; o.remove(); return c.innerText + " " + t; });
      ok(t.replace(/(\d) (?=\d)/g, "$1").includes((ver.pv * 5 - c) + " / " + ver.pv * 5) && t.includes("Jusqu'au " + ver.jour + ", il faut") && !/la part de chacun est limitée|trop d'avance/.test(t) && (!dur || /Récompense méritée : 1:20 ou 10 essais/.test(t) && /Il reste 892 dégâts : 55 s|Il reste 892 dégâts : 0:55 de moyenne pour les 4 qui n'ont pas couru\./.test(t)) && !err.length, "Baron : le serveur règle la difficulté (" + ver.pv + " par pilote, " + "pas avant le " + ver.jour + " → " + (ver.pv * 5 - c) + " / " + ver.pv * 5 + "), plus aucune part limitée à l'écran", [t.slice(0, 1500), err]);
      if (dur && process.env.CAPTURES) { await p.evaluate(() => { const e = document.querySelector("#v-trophees .ver-bloc") || document.querySelector(".mj-carte"); e && e.scrollIntoView({ block: "start" }); window.scrollBy(0, -90); }); await p.waitForTimeout(400); await p.screenshot({ path: require("path").join(process.env.CAPTURES, "baron-ligne-" + (sombre ? "sombre" : "clair") + ".png") }); }
      await ctx.close(); }
    // le Baron, le 25 : 4 × 155 = 620 ; 150 + 225 + 175 + 35 = 585 : il en reste 35
    { const { ctx, p, err } = await ouvrir(b, { quand: "2027-01-25T10:00:00", mois: 202701, etat: { fait: true, jour: 25, ligne: ["EXEMPLE"], compteurs: [], commun: { ico: "👹", lib: "EXEMPLE", val: 500, objectif: 500, reussi: false }, tableau: [], scene: {} }, sombre, coups: COUPS_A });
      await p.waitForSelector(".mj-carte .mj-commun", { timeout: 8000 }).catch(() => null); await p.waitForTimeout(1200);
      const e = await p.evaluate(() => { ouvrirCoupsBaron(); const o = document.querySelector(".vb-ov"), t = o.querySelector(".vb").innerText; o.remove(); return t; });   // v24.76 : le détail est dans la fiche du Baron
      ok(/\b35 \/ 620\b/.test(e) && /1:09 de moyenne chacun/.test(e) && !/Il manque|10 %/.test(e) && /🎚️ Objectif compté sans Nicolas \(4 pilotes comptés\)\.\n🗓️ Il faiblit chaque jour[^\n]*\n🏆 La récompense : pour ceux qui ont fait la moitié de l'objectif par pilote, ou 10 essais\./.test(e) && !/vaincu/.test(e), "Baron (le 25) : 35 / 620, compté sans Nicolas, plus de « il manque le coup de … » ni de 10 %, la règle de la récompense" + tag, e);
      const ent = await p.$(".ver-bloc"); if (ent) { await ent.scrollIntoViewIfNeeded(); await ent.screenshot({ path: OUT + "/baron-il-manque" + sfx + ".png" }); }
      await p.evaluate(() => window.ouvrirCoupsBaron && window.ouvrirCoupsBaron()); await p.waitForTimeout(400);
      const f = await p.$(".vb-fiche"); if (f) await f.screenshot({ path: OUT + "/baron-coups" + sfx + ".png" });
      const deb = await p.evaluate(deborde(".vb-fiche *, .ver-bloc *")); ok(!deb.length, "Baron : rien ne déborde à 390 px" + tag, deb);
      ok(!err.length, "Baron : 0 erreur JS" + tag, err); await ctx.close(); }
    // Devlin à 85 s (75) : le 5, le Baron tient (375 / 1000) ; le 25 il tombe
    for (const [quand, tombe] of [["2027-01-05T10:00:00", false], ["2027-01-25T10:00:00", true]]) { const { ctx, p, err } = await ouvrir(b, { quand, mois: 202701, etat: { fait: true, jour: +quand.slice(8, 10), ligne: ["EXEMPLE"], compteurs: [], commun: { ico: "👹", lib: "EXEMPLE", val: 500, objectif: 500, reussi: tombe }, tableau: [], scene: {} }, sombre, coups: Object.assign({}, COUPS_A, { "Devlin": 85 }) });
      await p.waitForSelector(".mj-carte .mj-commun", { timeout: 8000 }).catch(() => null); await p.waitForTimeout(1200);
      const e = await p.evaluate(() => { ouvrirCoupsBaron(); const o = document.querySelector(".vb-ov"), t = o.querySelector(".vb").innerText; o.remove(); return t; });   // v24.76 : le détail est dans la fiche du Baron
      if (tombe) ok(/vaincu/.test(e) && !/Il manque/.test(e), "Baron (le 25) : Devlin à 75 dégâts (625 ≥ 620) : le Baron est vaincu" + tag, e);
      else { ok(!/vaincu/.test(e) && /\b375 \/ 1000\b/.test(e) && /Jusqu'au 10, il faut 1:00 de moyenne chacun pour le battre\./.test(e), "Baron (le 5) : les mêmes coups comptent en entier : 375 / 1000" + tag, e);
        const ent = await p.$(".ver-bloc"); if (ent) { await ent.scrollIntoViewIfNeeded(); await ent.screenshot({ path: OUT + "/baron-le-5" + sfx + ".png" }); } }
      ok(!err.length, "0 erreur JS" + tag, err); await ctx.close(); }
  }
  await b.close();
  console.log("Captures : " + OUT); console.log(ko.length ? "\n" + ko.length + " NON" : "\nTout est OUI."); process.exit(ko.length ? 1 : 0);
})();
