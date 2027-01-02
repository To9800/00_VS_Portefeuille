/* Versus · 🎲 LE PETIT JEU DU MOIS (Théo, 05/12/2026 : chaque mois de 2027 = 1 grand jeu + la fouille + UN SEUL petit jeu ; remplace la
   formule « fouille + 2 petits jeux » du 04/12 et les « 3 petits jeux de la semaine » du 02/12)
   Chaque mois de 2027 : le grand jeu dès le 1er, UN petit jeu à mécanique neuve du 16 (février : 14) au dernier jour du mois, et la fouille (chasse au
   trésor) dès le 8 (Théo, 01/01/2027 : la fouille et le petit jeu échangés) ; tous ouverts jusqu'à la fin du mois.
   Heure de Paris, tranchée par le SERVEUR (app_scripts/versus/Semaine.js) : un petit jeu ouvre son 1er jour à 0 h et ferme son dernier jour
   à 23 h 59 ; une partie partie avant minuit compte si elle arrive dans les 5 minutes (+ sa durée). Rejouable à l'infini pendant ses jours.
   Points au classement 🎮 des jeux : 5 · 3 · 2 · 1 (comme le grand jeu et la fouille).
   · Ce fichier : le calendrier (SEM_JEUX = { aaaamm: id }, le même que VS_SEM_JEUX du serveur), la carte « 🎲 Le petit jeu du mois »
     (🎮 Jeux › Jouer), la fenêtre du jeu, le jeton de départ, l'envoi, la file hors réseau, le classement en direct.
   · Mai → août 2027 (Théo, 05/12/2026) : les 4 jeux de la réserve (fleches, embuscade, cartes, vif) reviennent HABILLÉS d'un nouveau décor
     (même moteur, mêmes gestes) : 🏹 arcnavi (Pandora), ⚔️ sabrelance (les Étoiles), 🎂 piecemontee (Petit Chef ; 🥕 panier en réserve), 🔦 lueur (le Monde à
     l'envers) ; voir pjHabiller (js/23-pj.js). Les jeux d'origine restent en réserve (hors calendrier).
   · Les jeux eux-mêmes : js/23-pj.js (la base commune, son interface y est décrite) + un fichier par jeu, js/pj/<id>.js, chargé à la demande.
     Le serveur REJOUE chaque partie à partir des gestes, avec le même moteur (le modèle de l'Anneau invisible).
   · Anti-triche (le serveur tranche) : « Jouer » demande un jeton de départ (valable 2 h, une seule fois) et la partie ne part qu'une fois
     le jeton reçu (« ⏳ Départ… ») ; sans réseau, elle se joue quand même en entraînement (dit clairement, rien n'est envoyé). Serveur
     « occupé » = la partie attend et repart toute seule ; une partie qui ne peut pas compter le dit toujours (jamais perdue en silence).
   · Jusqu'à l'ouverture du suivant (le 16), le classement final du petit jeu du mois d'avant reste visible.
   · Avant son ouverture (du 1er au 7) : son nom, son icône et son IMAGE FLOUTÉE (img/pj/<id>.webp, une image fixe faite par
     outils-tests/apercus-pj.js : le fichier du jeu, js/pj/<id>.js, n'est jamais chargé avant son jour) avec « 🔒 ouvre le 16 ».
   · SEM_SURPRISE (réglage unique, le même que VS_SEM_SURPRISE au serveur) : false (Théo, 05/12/2026) : un petit jeu à venir montre son nom, son
     icône et son image floutée ; à true, c'est une SURPRISE (« 🎁 Petit jeu surprise · ouvre le … ») qui ne s'ouvre ni ne se charge avant son 1er jour.
   · Rien n'est visible avant le 1/1/2027, sauf l'aperçu admin (🛠️ Admin › Aperçus › 🎲 Les petits jeux de 2027), qui n'envoie RIEN.
   · Les anciens petits jeux (mécaniques de Noël repeintes) sont rangés, désactivés, dans js/21-petits-jeux.js (réserve, plus chargée).
   Test : outils-tests/tsemaine.js (formule, carte, fenêtre) et outils-tests/tpj-janvier.js (les jeux) */
"use strict";
const SEM_DEBUT = 20270101, SEM_TOL_MIN = 5;
/** le petit jeu de chaque mois : { aaaamm: id } (le même que le serveur, VS_SEM_JEUX ; Théo, 05/12/2026 ; mai → août : les habillages) ; un
    mois sans jeu construit n'a pas de ligne (rien ne s'affiche ce mois-là) */
const SEM_JEUX = { 202701: "marteleurs", 202702: "sortileges", 202703: "tasses", 202704: "pont", 202705: "arcnavi", 202706: "sabrelance", 202707: "piecemontee", 202708: "lueur", 202709: "courants", 202710: "bulle", 202711: "nuque" };
/** ses jours (Théo, 01/01/2027 : la fouille et le petit jeu échangés) : du 16 au dernier jour du mois (31 = le dernier jour) ; février : dès le 14, pour toujours laisser 15 jours, comme la course d'orientation (comme le serveur, VS_SEM_JOURS et vsSemJour1_) */
const SEM_JOURS = [16, 31];
function semJour1(mois) { return Math.min(SEM_JOURS[0], new Date(Math.floor(mois / 100), mois % 100, 0).getDate() - 14); }
/** 🎁 un petit jeu à venir est-il une surprise (ni nom ni icône avant son 1er jour) ? Réglage unique : false (Théo, 05/12/2026 : nom, icône
    et image floutée visibles, « 🔒 ouvre le … »). Le même au serveur (VS_SEM_SURPRISE, Semaine.js). `let` : les tests essaient les deux. */
let SEM_SURPRISE = false;
/* ⚠️ Pour plus tard, si Théo choisit « surprise » (true) : le nom et l'icône des jeux à venir sont encore dans PJ_CAT (js/23-pj.js) et
   SEM_JEUX, chargés au démarrage (un curieux peut les lire dans le code) ; il faudra les en sortir (ex. catalogue servi par le serveur le jour J). */
const SEM_MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
/** « de janvier », « d'avril », « d'août » (l'élision devant une voyelle) */
const semDuMois = (m) => { const n = SEM_MOIS[m % 100 - 1]; return /^[aeiouéè]/.test(n) ? "d'" + n : "de " + n; };
/* l'horloge : dès le démarrage, l'écart déjà connu avec le serveur (celui de l'Avent, gardé sur l'appareil), puis celui de chaque réponse.
   Relecture (03/12) : un téléphone dont on avance la date ne montre rien. La carte n'apparaît qu'une fois l'heure CONFIRMÉE par le serveur :
   dans cette session (SEM_HEURE), ou, hors connexion / en attendant sa réponse, si le serveur a déjà dit au moins une fois que les petits
   jeux étaient ouverts (versus.semOk, gardé sur l'appareil ; jamais en simulation). */
let SEM_DECAL = typeof AVENT_DECAL === "number" ? AVENT_DECAL : 0, SEM_HEURE = false, SEM_SRV = null, SEM_SRV_T = 0, SEM_ECHEC = false, SEM_FANT_SRV = {}, SEM_FANT_T = {};
function semHeureOk() { if (SEM_HEURE) return true; try { return stock.get("versus.semOk") === "1"; } catch (e) { return false; } }
/** aujourd'hui à Paris (aaaammjj), à l'heure du serveur s'il a répondu ; ms = un autre instant de l'horloge du serveur */
function semNum(ms) {
  const t = new Date(ms === undefined ? Date.now() + SEM_DECAL : ms);
  try { const p = {}; AV_PARIS.formatToParts(t).forEach(x => { p[x.type] = x.value; }); return +p.year * 10000 + +p.month * 100 + +p.day; }
  catch (e) { return t.getFullYear() * 10000 + (t.getMonth() + 1) * 100 + t.getDate(); }
}
/** le petit jeu du mois aaaamm : { mois, cle « aaaamm-1 » (la forme des clés du serveur depuis V139), debut, fin (aaaammjj), jeu (ou null) } */
function semDe(mois) {
  const y = Math.floor(mois / 100), m = mois % 100, dern = new Date(y, m, 0).getDate();
  return { mois, cle: mois + "-1", debut: mois * 100 + semJour1(mois), fin: mois * 100 + Math.min(SEM_JOURS[1], dern), jeu: SEM_JEUX[mois] || null };
}
/** le catalogue d'un petit jeu (nom, ico, unite…) : la base commune (js/23-pj.js), ou un ancien jeu de la réserve s'il a été chargé */
function semDef(id) { return (typeof PJ_CAT !== "undefined" && PJ_CAT[id]) || (typeof SEM_DEFS !== "undefined" && SEM_DEFS[id]) || null; }
function semDeCle(cle) { return semDe(Number(String(cle).split("-")[0])); }
/** 'avenir' (avant son 1er jour), 'ouvert', 'fini' (après son dernier jour et les 5 minutes de tolérance) */
function semEtatDe(S, ms) { const now = ms === undefined ? Date.now() + SEM_DECAL : ms, j = semNum(now), jt = semNum(now - SEM_TOL_MIN * 60000); return j < S.debut ? "avenir" : jt > S.fin ? "fini" : "ouvert"; }
/** les petits jeux à montrer (heure de Paris) ; [] avant le 1/1/2027. Avant le 16, d'abord celui du mois d'avant (fini le dernier jour) :
    son classement final reste visible jusqu'à l'ouverture du suivant ; puis celui du mois ; comme le serveur (vsSemListe_) */
function semSemaines() {
  const j = semNum(); if (j < SEM_DEBUT) return []; const mois = Math.floor(j / 100);
  return [j % 100 < semJour1(mois) ? semDe(mois % 100 === 1 ? mois - 89 : mois - 1) : null, semDe(mois)].filter(S => S && S.jeu && S.debut >= SEM_DEBUT && semDef(S.jeu));
}
/** la carte et les envois : seulement pour de vrai (jamais en simulation de date / vue joueur), dès le 1/1/2027 */
function semVisible() { try { return typeof D !== "undefined" && !!D && !simulation() && semHeureOk() && semNum() >= SEM_DEBUT && semSemaines().length > 0; } catch (e) { return false; } }
/** demander l'état au serveur : en ligne, pour de vrai, et le 1/1/2027 passé d'après l'horloge connue (c'est sa réponse qui confirme l'heure) */
function semPeutCharger() { try { return SOURCE === "api" && typeof D !== "undefined" && !!D && !simulation() && semNum() >= SEM_DEBUT; } catch (e) { return false; } }
function semEnLigne() { try { return SOURCE === "api" && semVisible(); } catch (e) { return false; } }
/** une NOUVELLE partie peut partir : on est entre le 1er et le dernier jour du petit jeu (les 5 min de tolérance servent seulement aux parties déjà parties) ; le serveur revérifie tout */
function semJouable(cle) { const S = semDeCle(cle), j = semNum(); return semVisible() && !!S.jeu && j >= S.debut && j <= S.fin; }
/** « ven. 8 janv. » */
function semJourTxt(j, long) { const d = new Date(Math.floor(j / 10000), Math.floor(j / 100) % 100 - 1, j % 100); return d.toLocaleDateString("fr-FR", long ? { weekday: "long", day: "numeric", month: "long" } : { weekday: "short", day: "numeric", month: "short" }); }
function semJours(S) { return "du " + semJourTxt(S.debut) + " au " + semJourTxt(S.fin); }

/* ---------- Mémoire sur l'appareil (jamais en simulation ni en aperçu) : mes records, mon fantôme, la file des envois ---------- */
function semLire(k) { try { const o = JSON.parse(stock.get(k) || "{}"); return o && typeof o === "object" && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } }
function semRecords() { return semLire("versus.semRecords"); }
const SEM_FANT_HZ = 10, SEM_FANT_MAX = 1800, SEM_VMAX = 4095;
function semTraceCoder(l) { let o = ""; for (const v0 of l) { const v = avBorne(Math.round(v0) || 0, 0, SEM_VMAX); o += AV_B64[v >> 6] + AV_B64[v & 63]; } return o; }
function semTraceLire(t) {
  if (typeof t !== "string" || !t.length || t.length % 2 || t.length > SEM_FANT_MAX * 2 || !/^[A-Za-z0-9_-]+$/.test(t)) return null;
  const o = new Int16Array(t.length / 2); for (let i = 0; i < o.length; i++) o[i] = AV_B64.indexOf(t[2 * i]) * 64 + AV_B64.indexOf(t[2 * i + 1]); return o;
}
async function chargerFantomeSemaine(cle, apres) {
  try { if (!semEnLigne() || Date.now() - (SEM_FANT_T[cle] || 0) < 60000) return; SEM_FANT_T[cle] = Date.now();
    const rep = await posterAdmin({ action: "semaine", op: "etat", fantome: cle }, 15000);
    if (!rep || !rep.ok) { SEM_FANT_T[cle] = Date.now() - 45000; return; }
    recevoirSemaine(rep);
    const f = rep.fantome, tr = f && typeof f.nom === "string" ? (typeof f.c === "string" ? pjCourbeLire_(f.c) : semTraceLire(f.t)) : null;   // 2027 : la courbe de score du 1er (rejouée par le serveur)
    SEM_FANT_SRV[cle] = tr ? { nom: f.nom, s: Number(f.score), tr } : null;
    if (apres) apres();
  } catch (e) { /* sans fantôme du 1er */ }
}
/** la file des parties pas encore arrivées au serveur (réseau coupé ou serveur occupé à l'arrivée) : renvoyées toutes seules, 2 h au plus
    (durée du jeton) ; une partie qui ne peut plus compter laisse un mot sur la carte (jamais perdue en silence) */
function semFileBrute() { try { const l = JSON.parse(stock.get("versus.semFile") || "[]"); return Array.isArray(l) ? l.filter(x => x && x.jeton) : []; } catch (e) { return []; } }
function semFile() { return semFileBrute().filter(x => Date.now() - x.t < 2 * 3600e3); }
function semMettreEnFile(p) { if (!semVisible()) return; const l = semFileBrute().filter(x => x.jeton !== p.jeton); l.push(p); stock.set("versus.semFile", JSON.stringify(l.slice(-5))); }
/** le mot laissé sur la carte quand une partie gardée n'a pas pu compter (effacé à l'ouverture d'un petit jeu) */
function semNoter(t) { try { if (semVisible()) stock.set("versus.semNote", JSON.stringify({ t: Date.now(), txt: t })); } catch (e) { } }
function semNote() { try { const n = JSON.parse(stock.get("versus.semNote") || "null"); return n && typeof n.txt === "string" && Date.now() - n.t < 3 * 864e5 ? n.txt : ""; } catch (e) { return ""; } }
/** un record gardé sur l'appareil que le serveur n'a pas pris : il s'efface (le serveur fait foi) */
function semOublierRecord(cle, sc) {
  const R = semRecords(); if (R[cle] !== sc) return; let moi = ""; try { moi = moiVrai() || ""; } catch (e) { }
  const w = semSrv(cle), x = w && (w.classement || []).find(y => y.nom === moi); if (x) R[cle] = x.score; else delete R[cle];
  if (semVisible()) stock.set("versus.semRecords", JSON.stringify(R)); majVuesSemaine();
}
/** v21.73 (chasseur de failles) : le jeton de départ D'ABORD, la partie ensuite (le serveur note l'heure avant le 1er dixième de seconde de jeu).
    Serveur occupé : un 2e essai 1,5 s après. Pas de réseau (ou pas de réponse) : { ok: false } (la partie se joue en entraînement, et le dit).
    Refus du serveur (petit jeu fini…) : { refus: true, message }. */
async function semDemanderJeton(id) {
  for (let i = 0; i < 2; i++) {
    let r = null; try { r = await posterAdmin({ action: "semaine", op: "debut", jeu: id }, 8000); } catch (e) { r = null; }
    if (r && r.ok && r.jeton) return { ok: true, jeton: r.jeton };
    if (r && r.erreur === "occupe" && !i) { await new Promise(z => setTimeout(z, 1500)); continue; }
    if (r && r.erreur && r.erreur !== "reseau" && r.erreur !== "simulation" && r.erreur !== "occupe") return { ok: false, refus: true, message: r.message || "Départ refusé par le serveur." };
    return { ok: false };
  }
  return { ok: false };
}
/** l'envoi d'une partie finie (p = { jeu, score, duree, trace, app : 💻 « o » / 📱 « t », l'appareil de la partie }) ; dire(texte) = le mot sous le score ; apres() une fois acceptée */
async function semEnvoyerPartie(d, p, cle, dire, apres) {
  const corps = Object.assign({ action: "semaine", op: "partie", jeton: d.jeton }, p);
  let rep = null; try { rep = await posterAdmin(corps, 20000); } catch (e) { rep = null; }
  if (rep && rep.ok) { recevoirSemaine(rep); dire("✅ " + (rep.message || "Partie enregistrée.")); if (apres) apres(); return; }
  if (semAttendre(rep)) { semMettreEnFile(Object.assign({ t: Date.now(), cle }, p, { jeton: d.jeton }));   // pas de réseau, ou serveur occupé : elle attend et repart toute seule
    if (rep && rep.erreur === "occupe") { semRelancer(5000); dire("⏳ Le serveur est occupé : ta partie repart toute seule dans un instant."); }
    else dire("📴 Envoi en attente : il repartira tout seul quand le réseau revient."); return; }
  semOublierRecord(cle, p.score); dire("⚠️ " + (rep.message || "Partie refusée par le serveur."));
}
/** réponses qui laissent la partie dans la file : pas de réseau, ou le serveur occupé (verrou) */
const semAttendre = rep => !rep || (!rep.ok && (!rep.erreur || rep.erreur === "reseau" || rep.erreur === "occupe"));
let SEM_ENVOI = false, SEM_RELANCE = 0;
function semRelancer(ms) { clearTimeout(SEM_RELANCE); SEM_RELANCE = setTimeout(() => envoyerFileSemaine(), ms); }
async function envoyerFileSemaine() {
  if (SEM_ENVOI || !semEnLigne()) return;
  const vieux = semFileBrute().filter(x => Date.now() - x.t >= 2 * 3600e3);
  if (vieux.length) { stock.set("versus.semFile", JSON.stringify(semFile())); vieux.forEach(p => semOublierRecord(p.cle, p.score));
    semNoter("📴 Une partie gardée sans réseau n'a pas pu partir à temps (plus de 2 h) : elle ne compte pas."); poserSemaine(); }
  const l = semFile(); if (!l.length) { stock.del("versus.semFile"); return; }
  SEM_ENVOI = true;
  try { for (const p of l) { const rep = await posterAdmin({ action: "semaine", op: "partie", jeu: p.jeu, jeton: p.jeton, score: p.score, duree: p.duree, trace: p.trace, app: p.app === "o" || p.app === "t" ? p.app : "" }, 20000);
      if (semAttendre(rep)) { if (rep && rep.erreur === "occupe") semRelancer(8000); break; }
      stock.set("versus.semFile", JSON.stringify(semFileBrute().filter(x => x.jeton !== p.jeton)));
      if (rep.ok) recevoirSemaine(rep);
      else { semOublierRecord(p.cle, p.score); semNoter("⚠️ Une partie envoyée plus tard n'a pas compté : " + (rep.message || "refusée par le serveur.")); poserSemaine(); } } }
  finally { SEM_ENVOI = false; }
}

/* ---------- Le serveur : l'état du mois (semaines, classements en direct), au plus une fois toutes les 30 s ---------- */
async function chargerSemaine(force) {
  if (!semPeutCharger()) return; const att = typeof force === "number" ? force : force ? 0 : 30000;
  if (Date.now() - SEM_SRV_T < att) return; SEM_SRV_T = Date.now();
  // relecture (03/12) : à l'ouverture, la partie « semaine » de la grande question (js/1-base.js, serveur V129), sinon l'appel seul
  const rep = await (typeof depuisDemarrage === "function" ? depuisDemarrage : (n, f) => f())("semaine", () => posterAdmin({ action: "semaine", op: "etat" }, 15000));
  if (!rep || !rep.ok) { SEM_ECHEC = true; SEM_SRV_T = Date.now() - 20000; majVuesSemaine(); return; }
  SEM_ECHEC = false; recevoirSemaine(rep); envoyerFileSemaine();
}
function recevoirSemaine(rep) {
  if (!rep || !rep.ok) return;
  if (typeof rep.maintenant === "number" && isFinite(rep.maintenant) && !simulation()) { SEM_DECAL = rep.maintenant - Date.now(); SEM_HEURE = true;
    try { if (rep.ouvert === true) stock.set("versus.semOk", "1"); else if (rep.ouvert === false) stock.del("versus.semOk"); } catch (e) { } }
  if (Array.isArray(rep.semaines)) { SEM_SRV = rep; SEM_SRV_T = Date.now();
    let moi = ""; try { moi = moiVrai() || ""; } catch (e) { }
    const R = semRecords(); let ch = false;   // le serveur fait foi : un record perdu sur l'appareil revient
    rep.semaines.forEach(w => { const x = (w.classement || []).find(y => y.nom === moi); if (x && !(R[w.cle] >= x.score)) { R[w.cle] = x.score; ch = true; } });
    if (ch && semVisible()) stock.set("versus.semRecords", JSON.stringify(R)); }
  majVuesSemaine();
}
/** la semaine vue par le serveur (classement, essais, état) ; null s'il n'a pas répondu */
function semSrv(cle) { return SEM_SRV && Array.isArray(SEM_SRV.semaines) ? SEM_SRV.semaines.find(w => w.cle === cle) || null : null; }
/** ⏱️ le départage (Théo, 12/12/2026) : à score égal, le plus rapide passe devant. t = ms de jeu pour atteindre ce score, calculé par le serveur
    en rejouant la partie (versus/Semaine.js, vsSemTempsScore_) ; un score sans t (d'avant le départage, ou pas encore arrivé) passe après.
    Le serveur envoie le classement déjà dans cet ordre (en dernier recours : le premier arrivé) ; le tri ici est stable et garde cet ordre. */
const semOrdreT = (a, b) => { const x = typeof a.t === "number" ? a.t : Infinity, y = typeof b.t === "number" ? b.t : Infinity; return x === y ? 0 : x < y ? -1 : 1; };
/** un temps de jeu lisible : « 45 s », « 1 min 40 » (comme le serveur, vsSemTempsTxt_) ; dixieme : « 1 min 40,3 » (deux temps égaux à la seconde près) */
function semTempsTxt(ms, dixieme) {
  if (dixieme) { const d = Math.round(ms / 100), s = Math.floor(d / 10), v = "," + (d % 10); return s < 60 ? s + v + " s" : Math.floor(s / 60) + " min " + String(s % 60).padStart(2, "0") + v; }
  const s = Math.round(ms / 1000); return s < 60 ? s + " s" : Math.floor(s / 60) + " min " + String(s % 60).padStart(2, "0");
}
/** le classement d'un petit jeu : celui du serveur, avec MON record de l'appareil s'il est meilleur (pas encore arrivé) */
function semClassement(cle) {
  const w = semSrv(cle), l = w && Array.isArray(w.classement) ? w.classement.map(x => Object.assign({}, x)) : []; let moi = ""; try { moi = moiVrai() || ""; } catch (e) { }
  const r = semRecords()[cle]; if (moi && typeof r === "number") { const x = l.find(y => y.nom === moi); const app = typeof appareilJeu === "function" ? appareilJeu() : "";   // mon record de l'appareil : fait sur CET appareil
    if (!x) l.push({ nom: moi, score: r, attente: true, app }); else if (r > x.score) { x.score = r; x.attente = true; x.app = app; delete x.t; } }
  return l.sort((a, b) => b.score - a.score || semOrdreT(a, b));
}

/* ---------- La fenêtre du petit jeu (plein écran ; ✕, « Fermer », toucher à côté ou bouton retour du téléphone pour revenir) ---------- */
let SEM_OV = null;
function htmlClassementSemaine(cle, id, apercu) {
  const B = semDef(id), J = { unite: B.unite }, MED = ["🥇", "🥈", "🥉"], S = semDeCle(cle), w = apercu ? null : semSrv(cle);
  let moi = ""; try { moi = moiVrai() || ""; } catch (e) { }
  const l = apercu ? (B.apercu || (typeof SEM_AP_CLAS !== "undefined" && SEM_AP_CLAS[id]) || []).map(([nom, score], k) => ({ nom, score, essais: 3 + k * 5 })) : semClassement(cle), fini = !apercu && semEtatDe(S) === "fini";
  const tete = '<div class="sem-clas-h"><b>🏆 Classement du petit jeu' + (fini ? " · final" : " · en direct") + "</b><small>" + (apercu ? "exemple inventé" : fini ? "figé le " + semJourTxt(S.fin) + " à 23 h 59" : "rejoue autant que tu veux jusqu'au " + semJourTxt(S.fin) + ", 23 h 59") + "</small></div>";   // ✂️ Théo, 16/12/2026 : plus de « à score égal, le plus rapide passe devant » (📖 Règles › Ce mois-ci › Départages)
  if (!apercu && !w && semEnLigne()) return tete + '<p class="sem-rang">' + (SEM_ECHEC ? "📶 Classement indisponible pour l'instant (réseau ?) : il revient tout seul." : "⏳ Le classement arrive…") + "</p>";
  const i = l.findIndex(x => x.nom === moi);
  const rang = apercu ? "" : '<p class="sem-rang">' + (i >= 0 ? "Ton rang : <b>" + (i ? i + 1 + "e" : "1er") + "</b> sur " + l.length + (i === 0 ? " 👑" : "") : fini ? "Tu n'as pas joué à ce petit jeu." : "Pas encore classé : joue une partie pour entrer au classement !") + "</p>";
  // ⏱️ le temps (« 12 · 1 min 40 ») : seulement quand il départage (un autre a le même score) ; au dixième si la seconde ne suffit pas
  const egal = x => l.some(y => y !== x && y.score === x.score), fin = x => l.some(y => y !== x && y.score === x.score && typeof y.t === "number" && Math.round(y.t / 1000) === Math.round(x.t / 1000));
  const tps = x => typeof x.t === "number" && !x.attente && egal(x) ? ' <small class="sem-tps" style="font-weight:500;color:#FFD9A0" title="temps mis pour atteindre ce score">· ⏱️ ' + esc(semTempsTxt(x.t, fin(x))) + "</small>" : "";
  const L = l.length ? '<ol class="sem-clas-l">' + l.map((x, k) => '<li class="' + (x.nom === moi ? "moi" : "") + '"><span class="pl">' + (MED[k] || k + 1 + "e") + '</span><span class="nm">' + esc(x.nom) + (x.nom === moi ? '<span class="sr"> (toi)</span>' : "") + '</span><b class="sc">' + (typeof htmlAppareil === "function" ? htmlAppareil(x.app) : "") + esc(avFmt(J, x.score)) + tps(x) + (x.attente ? ' <small title="en route vers le serveur">⏳</small>' : "") + "</b>" +
    (x.essais ? '<small class="ess">· ' + esc(texteEssaisAv(x.essais)) + "</small>" : "") + "</li>").join("") + "</ol>"
    : '<p class="sem-vide">Personne n\'a encore de score : sois le premier !</p>';
  return tete + L;   // ✂️ (Théo, 15/12/2026, 23 h 50 : « si c'est trop évident, il faut l'enlever ») plus de ligne « Toi : … » / « Ton rang : … » sous le classement (sa ligne surlignée suffit)
}
/** un petit jeu à venir, sur la carte, quand SEM_SURPRISE est à true : une surprise jusqu'à son 1er jour (ni son nom ni son icône) */
const SEM_SURPRISE_CARTE = { nom: "Petit jeu surprise", ico: "🎁", unite: "points" };
/** 🌫️ l'aperçu flou d'un petit jeu pas encore ouvert : son image fixe (img/pj/<id>.webp, outils-tests/apercus-pj.js), floutée, avec 🔒 et
    « ouvre le 16 » ; sans image (jeu ajouté sans elle), un fond uni : rien ne casse */
function semFlou(S) {
  return '<span class="sem-flou" aria-hidden="true"><img src="img/pj/' + encodeURIComponent(S.jeu) + '.webp" alt="" decoding="async" onerror="this.remove()">' +
    '<span class="sem-flou-c">🔒 ouvre le ' + (S.debut % 100) + "</span></span>";
}
/** le petit jeu d'un mois que montre l'aperçu admin : celui du calendrier (SEM_JEUX) s'il existe, rien d'autre */
function semApercuJeu(m) { const j = semDe(m).jeu; return j && semDef(j) ? j : null; }
/** ouvre le petit jeu cle (« aaaamm-n ») ; o.apercu = l'aperçu admin (rien n'est envoyé ni gardé) */
function ouvrirSemaine(cle, o) {
  o = o || {}; fermerSemaine();
  const S = semDeCle(cle), id = o.apercu ? semApercuJeu(S.mois) : S.jeu, B = id ? semDef(id) : null; if (!B) return null;
  const pj = typeof PJ_CAT !== "undefined" && !!PJ_CAT[id];
  if (!pj && typeof jeuSemaine !== "function") return null;   // un ancien jeu de la réserve, pas chargé
  if (!o.apercu && (!semVisible() || (SEM_SURPRISE && semEtatDe(S) === "avenir"))) return null;   // 🎁 surprise : un petit jeu à venir ne s'ouvre pas (et ne se charge pas) avant son 1er jour
  if (!o.apercu) try { stock.del("versus.semNote"); } catch (e) { }
  const ov = document.createElement("div"); ov.className = "sem-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", B.nom); ov.dataset.cle = cle;
  let onglets = "";
  if (o.apercu) {
    const mois = SEM_MOIS.map((n, i) => 202701 + i).filter(m => semApercuJeu(m));
    onglets = mois.length > 1 ? '<div class="sem-mois" role="group" aria-label="Mois">' + mois.map(m => '<button type="button" data-sem-tab="' + semDe(m).cle + '" aria-pressed="' + (m === S.mois) + '">' + MOIS[m % 100 - 1] + "</button>").join("") + "</div>" : "";
  }
  const etat = o.apercu ? "" : semEtatDe(S);
  ov.innerHTML = '<div class="sem-carte"><div class="sem-h"><span class="sem-k">🎲 Petit jeu ' + semDuMois(S.mois) + (o.apercu ? " · aperçu" : "") + "</span><small>" + esc(semJours(S)) + (etat === "fini" ? " · fini" : "") + '</small><button type="button" class="sem-x" aria-label="Fermer">✕</button></div>' + onglets +
    '<h3><span aria-hidden="true">' + B.ico + "</span> " + esc(B.nom) + "</h3>" + (B.variante ? '<p class="sem-var">' + esc(B.variante) + "</p>" : "") + '<div class="sem-jeu"></div><div class="sem-clas">' + htmlClassementSemaine(cle, id, o.apercu) + "</div>" +
    '<div class="btn-row"><button class="btn ghost" type="button" data-sem-fermer>Fermer</button></div></div>';
  document.body.appendChild(ov);
  { const t = ov.querySelector('.sem-mois [aria-pressed="true"]'); if (t) t.parentNode.scrollLeft = Math.max(0, t.offsetLeft - t.parentNode.offsetLeft - (t.parentNode.clientWidth - t.offsetWidth) / 2); }   // 05/12 : 8 mois et plus, la rangée défile ; l'onglet choisi reste en vue
  // fluidité (relecture 05/12) : la course du mois se met en pause et la page derrière est retirée de l'affichage (comme le ver, js/12-ver.js) ;
  // tout est remis à la fermeture (fermerSemaine), y compris la position de la page
  try { if (typeof basculerPauseGP === "function" && typeof enPauseGP === "function" && typeof GP_INST !== "undefined" && GP_INST && GP_INST.api && GP_INST.api.enCours() && !enPauseGP()) { basculerPauseGP(true); SEM_PAUSE_GP = enPauseGP(); } } catch (e) { /* jamais bloquant */ }
  SEM_DEFIL = window.scrollY || 0; document.body.classList.add("sem-ouvert");
  const opt = { cle, apercu: !!o.apercu, apres: () => { const z = ov.querySelector(".sem-clas"); if (z) z.innerHTML = htmlClassementSemaine(cle, id, o.apercu); } };
  const inst = pj ? jeuPJ(ov.querySelector(".sem-jeu"), id, opt) : jeuSemaine(ov.querySelector(".sem-jeu"), id, opt);
  ov.jeu = inst; ov.apercu = !!o.apercu; SEM_OV = ov;
  ov.addEventListener("click", e => { if (e.target === ov) fermerSemaine(); const t = e.target.closest && e.target.closest("button"); if (!t) return;
    if (t.classList.contains("sem-x") || t.hasAttribute("data-sem-fermer")) fermerSemaine();
    else if (t.dataset.semTab && o.apercu && apercuAutorise()) ouvrirSemaine(t.dataset.semTab, { apercu: true }); });
  if (!o.apercu) chargerSemaine(8000);
  return ov;
}
let SEM_PAUSE_GP = false, SEM_DEFIL = 0;
function fermerSemaine() {
  const ouvert = document.body.classList.contains("sem-ouvert");
  document.querySelectorAll(".sem-ov").forEach(x => { if (x.jeu) x.jeu.stop(); x.remove(); }); SEM_OV = null;
  if (ouvert) { document.body.classList.remove("sem-ouvert"); try { window.scrollTo(0, SEM_DEFIL); } catch (e) { } }
  if (SEM_PAUSE_GP) { SEM_PAUSE_GP = false; try { if (enPauseGP()) basculerPauseGP(false); } catch (e) { /* */ } }
  poserSemaine();
}
window.fermerSemaine = fermerSemaine;
/** 🛠️ l'aperçu admin des petits jeux de 2027 (double sécurité + date : js/admin.js admLancer) : ceux qui existent, rien n'est envoyé ni gardé */
function apercuSemaine() { if (!apercuAutorise() || !apercuVisible("sem1")) return; ouvrirSemaine("202701-1", { apercu: true }); }
function majVuesSemaine() {
  poserSemaine();
  document.querySelectorAll(".sem-ov").forEach(ov => { if (ov.apercu) return; const z = ov.querySelector(".sem-clas"), S = semDeCle(ov.dataset.cle); if (z && S.jeu) z.innerHTML = htmlClassementSemaine(S.cle, S.jeu, false); });
}

/* ---------- La carte « 🎲 Les petits jeux du mois » (🎮 Jeux › Jouer, juste sous la carte du mini-jeu du mois) ---------- */
function htmlCarteSemaine() {
  const L = semSemaines(), moisTxt = [...new Set(L.map(S => SEM_MOIS[(S.mois % 100) - 1]))].join(" · "), note = semNote(); let moi = ""; try { moi = moiVrai() || ""; } catch (e) { }
  const lignes = L.map(S => {
    const et = semEtatDe(S), B = SEM_SURPRISE && et === "avenir" ? SEM_SURPRISE_CARTE : semDef(S.jeu), w = semSrv(S.cle), l = semClassement(S.cle), i = l.findIndex(x => x.nom === moi), rec = semRecords()[S.cle];   // 🎁 à venir et SEM_SURPRISE : une surprise (ni nom, ni icône, rien de chargé)
    let det = "", act = "", vis = '<span class="sem-i" aria-hidden="true">' + B.ico + "</span>";
    if (et === "avenir") { det = "🔒 ouvre le " + esc(semJourTxt(S.debut, true)) + ", 0 h";
      // 🌫️ Théo (05/12/2026) : avant son ouverture, son image FLOUTÉE (une image fixe, img/pj/<id>.webp : le jeu lui-même n'est pas chargé)
      if (!SEM_SURPRISE) vis = semFlou(S); }
    else if (et === "ouvert") { det = (i >= 0 ? "🏅 Ton record : <b>" + esc(avFmt(B, l[i].score)) + "</b> · <b>" + (i ? i + 1 + "e" : "1er") + "</b> sur " + l.length : typeof rec === "number" ? "🏅 Ton record : <b>" + esc(avFmt(B, rec)) + "</b>" : "Pas encore joué : à toi !") +
        (w && w.mesEssais ? " · " + esc(texteEssaisAv(w.mesEssais)) : "");
      if (semJouable(S.cle)) { act = '<button type="button" class="btn acc sem-jouer" data-sem-jouer="' + S.cle + '">▶ Jouer</button>'; if (typeof pjPrecharger === "function") pjPrecharger(S.jeu); } }
    else { const p = l[0]; det = p ? "🏁 Fini · 🥇 " + esc(p.nom) + (i > 0 ? " · toi " + (i + 1) + "e sur " + l.length : i === 0 ? " (toi !)" : " · tu n'as pas joué") : "🏁 Fini · personne n'a joué"; }
    return '<li class="sem-' + et + '">' + vis + '<span class="sem-t"><b>' + (et === "avenir" && !SEM_SURPRISE ? '<span aria-hidden="true">' + B.ico + "</span> " : "") + esc(B.nom) + "</b><small>" + (S.mois !== Math.floor(semNum() / 100) ? "Le petit jeu " + semDuMois(S.mois) + " · " : "") + esc(semJours(S)) + "</small><small class=\"sem-d\">" + det + "</small></span>" + act + "</li>";
  }).join("");
  const O = L.length === 1 && semEtatDe(L[0]) === "ouvert" ? L[0] : null;   // v24.93 : ouvert = la même fiche que les autres jeux (jfFiche, js/39-par-jeu.js)
  if (O && typeof jfFiche === "function") { const B = semDef(O.jeu); if (typeof pjPrecharger === "function" && semJouable(O.cle)) pjPrecharger(O.jeu);
    return (note ? '<p class="sem-note" role="status">' + esc(note) + "</p>" : "") + jfFiche({ cl: "sem-ouvert", ico: B.ico, nom: B.nom, but: "Le petit jeu " + semDuMois(O.mois) + " · rejoue autant que tu veux", img: "img/pj/" + encodeURIComponent(O.jeu) + ".webp",
      bt: semJouable(O.cle) ? '<button type="button" class="btn acc jxf-b sem-jouer" data-sem-jouer="' + O.cle + '">' + B.ico + " Jouer</button>" : "" }); }
  return '<div class="sem-bh"><b>🎲 Le petit jeu du mois</b><small>' + moisTxt + " · du 16 à la fin du mois (février : dès le 14), rejouable à l'infini · 🎮 5·3·2·1</small></div>" +
    (note ? '<p class="sem-note" role="status">' + esc(note) + "</p>" : "") + "<ul class=\"sem-l\">" + lignes + "</ul>";
}
/** à l'ouverture (js/1-base.js, distribuerDemarrage) : la partie « semaine » de la grande question, prise une fois ; elle confirme l'heure même
    si l'horloge du téléphone retarde (aucune requête de plus : sans partie reçue et avant le 1/1 sur ce téléphone, rien n'est demandé) */
function semDemarrage() {
  if (semPeutCharger()) return chargerSemaine(SEM_SRV_T ? 30000 : 0);
  const r = typeof DEM_PARTS !== "undefined" && DEM_PARTS && DEM_PARTS.semaine;
  if (r && r.ok === true && !simulation() && !DEM_PRIS.semaine && Date.now() - DEM_T < DEM_VIE) { DEM_PRIS.semaine = true; SEM_SRV_T = Date.now(); recevoirSemaine(r); }
}
function poserSemaine() {
  try {
    const v = document.querySelector("#v-trophees"); let el = document.querySelector(".sem-bloc");
    if (!v || !semVisible()) { if (el) el.remove(); if (v && !SEM_HEURE && semPeutCharger()) chargerSemaine(SEM_SRV_T ? 30000 : 0); return; }   // l'heure pas encore confirmée : on la demande (sans rien montrer)
    const mj = document.querySelector(".mj-carte:not(.mj-ap)"), ancre = mj && v.contains(mj) ? mj : null;
    if (!el) { el = document.createElement("div"); el.className = "sem-bloc";
      el.addEventListener("click", e => { const t = e.target.closest && e.target.closest("[data-sem-jouer]"); if (t) ouvrirSemaine(t.dataset.semJouer); }); }
    if (ancre) { if (ancre.nextElementSibling !== el) ancre.after(el); } else if (el.parentNode !== v) v.prepend(el);   // sans carte du mini-jeu du mois à l'écran : en haut du Podium
    const h = htmlCarteSemaine(); if (el._h !== h) { el.innerHTML = h; el._h = h; }
    if (SOURCE === "api") chargerSemaine(SEM_SRV_T ? 30000 : 0);
  } catch (e) { /* jamais bloquant */ }
}
if (typeof window.rendreTrophees === "function") { const f0 = window.rendreTrophees; window.rendreTrophees = function () { const r = f0.apply(this, arguments); poserSemaine(); return r; }; }
if (typeof window.poserMJDOM === "function") { const f0 = window.poserMJDOM; window.poserMJDOM = function () { const r = f0.apply(this, arguments); poserSemaine(); return r; }; }
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && semEnLigne()) { chargerSemaine(60000); envoyerFileSemaine(); } });
window.addEventListener("online", () => { if (semEnLigne()) envoyerFileSemaine(); });
