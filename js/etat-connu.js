/* ============================================================
   Versus · ⚡ LE DERNIER ÉTAT CONNU, TOUT DE SUITE, PARTOUT (Théo, 13/12/2026 : « pour tous les jeux… et pour tout, en fait, toute l'application »)
   Avant : le classement (versus.cache), l'Avent (versus.aventCopie), le classement 🎮 des jeux (versus.jxsCopie) et le concours photo
   (versus.photoEtat) s'affichaient tout de suite avec la dernière copie du téléphone ; le reste attendait le serveur à chaque ouverture
   de l'appli (3 à 17 s chez Google) : « ⏳ … arrive… », « Chargement… ».
   Maintenant, chaque LECTURE de la liste ci-dessous (jamais une écriture) est gardée sur le téléphone quand le serveur répond, et remise
   en place à la prochaine ouverture, AVANT le premier dessin : l'écran s'affiche à l'instant avec ce qu'on savait, puis le serveur met
   à jour derrière (chaque fichier redessine comme quand sa réponse arrive). Rien d'autre ne change : les départs de partie, les votes,
   les envois et l'heure du serveur passent toujours par le serveur, jamais par la copie.
   Règles :
   - seulement ce que le serveur a envoyé à CE joueur (copie marquée à son nom, à l'empreinte de SA clé et à la version de l'appli ; clé oubliée ou
     changée sur l'appareil : toutes les copies sont effacées) ; ce sont des
     scores, des noms, des dates et des votes, JAMAIS un montant (le serveur ne met aucun montant dans ces réponses) ;
   - rien de secret avant l'heure : une copie ne contient que ce que le serveur a déjà montré, et elle est oubliée dès que sa période change
     (le jour pour ce qui change chaque jour, le mois pour les jeux du mois) ou au bout de 3 jours ;
   - jamais en simulation, en aperçu admin ou en « vrai joueur » (rien n'est gardé ni remis) ;
   - téléphone plein : tant pis, rien ne casse (la copie est facultative).
   📸 Concours photo (Théo, 13/12 : « ça met un peu de temps encore pour charger ») : les jours de concours, l'état du concours est demandé au
   serveur en silence juste après l'ouverture de l'appli : la PREMIÈRE ouverture du concours n'attend plus (photoPrecharger, js/photo.js).
   Test : outils-tests/tetat-connu.js (mesures écran par écran, AVANT/APRÈS, téléphone modeste et serveur lent).
   ============================================================ */
const EC_PREFIXE = "versus.ec.", EC_MAX = 3 * 864e5, EC_TAILLE = 200000, EC_CLE = "versus.ecCle";
/** les lectures gardées : action[:op] → période de validité (« jour » : même jour ; « mois » : même mois ; « » : 3 jours) et où la remettre */
const EC_LECTURES = {
  // les votes : une réponse « plus visible » efface la copie, et la copie remise en place si le fichier n'a rien reçu d'autre depuis ;
  // après MON vote, le nouvel état renvoyé par le serveur (r.voteNoel, r.voteAvent, r.awards) remplace la copie
  "voteNoel:etat": { periode: "", vu: r => !!r.visible, apresVote: "voteNoel", semer: r => { if (typeof VNS !== "undefined" && !VNS.srv && r.visible) return (VNS.srv = r); }, oublier: o => { if (typeof VNS !== "undefined" && VNS.srv === o) VNS.srv = null; } },
  "voteAvent:etat": { periode: "", vu: r => !!r.visible, apresVote: "voteAvent", semer: r => { if (typeof VAS !== "undefined" && !VAS.srv && r.visible) return (VAS.srv = r); }, oublier: o => { if (typeof VAS !== "undefined" && VAS.srv === o) VAS.srv = null; } },
  "voteMi:etat": { periode: "", vu: r => !!r.visible, apresVote: "voteMi", semer: r => { const E = typeof VM_ED !== "undefined" && VM_ED[r.ed || 1]; if (E && !E.srv && r.visible) return (E.srv = r); }, oublier: o => { if (typeof VM_ED !== "undefined") Object.values(VM_ED).forEach(E => { if (E.srv === o) E.srv = null; }); } },   // 2 éditions : juin et novembre
  "awards:etat": { periode: "", apresVote: "awards", semer: r => { if (typeof AWS !== "undefined" && !AWS.srv) AWS.srv = r; } },
  // l'historique des jeux grossit d'un mois chaque mois (jusqu'en 2050) : seulement le mois en cours et les 12 derniers (les plus récents d'abord)
  "avent:historique": { periode: "", sansEcrit: true, toutesVersions: true, garder: r => { const c = Object.assign({}, r); if (c.historique && Array.isArray(c.historique.archives)) c.historique = Object.assign({}, c.historique, { archives: c.historique.archives.slice(0, 12) }); return c; },
    semer: r => { if (typeof JX_HISTO === "undefined" || JX_HISTO.h || !r.historique || typeof jxMoisPropre !== "function") return;
    JX_HISTO.h = { courant: jxMoisPropre(r.historique.courant), archives: (Array.isArray(r.historique.archives) ? r.historique.archives : []).map(jxMoisPropre).filter(Boolean) }; JX_HISTO.etat = "ok"; } },
  // le petit jeu : seulement les semaines et leurs classements (l'heure du serveur, « maintenant », n'est jamais reprise d'une copie)
  "semaine:etat": { periode: "mois", semer: r => { if (typeof SEM_SRV === "undefined" || SEM_SRV || !Array.isArray(r.semaines)) return; SEM_SRV = { ok: true, ouvert: r.ouvert, mois: r.mois, aujourdhui: r.aujourdhui, semaines: r.semaines }; } },
  "orientation:etat": { periode: "mois", semer: r => { if (typeof O27 === "undefined" || O27.srv || !Array.isArray(r.courses)) return; O27.srv = { courses: r.courses, aujourdhui: r.aujourdhui }; } },
  // 🪱 le Baron du ver (grand jeu de janvier 2027) : les coups du groupe ; la copie est lue par js/12-ver.js (sans les fantômes, trop lourds)
  "ver:etat": { periode: "mois", garder: r => { const c = Object.assign({}, r); delete c.fantomes; return c; }, semer: () => { } },
  "enquete:etat": { periode: "jour", semer: r => { if (typeof ENQ === "undefined" || ENQ.srv || !Array.isArray(r.enquetes)) return; ENQ.srv = { enquetes: r.enquetes, aujourdhui: r.aujourdhui }; } }
};
/** les parties de la grande question d'ouverture (js/1-base.js, depuisDemarrage) qui sont aussi gardées */
const EC_PARTIES = { voteNoel: "voteNoel:etat", semaine: "semaine:etat", ver: "ver:etat" };
/** l'empreinte de la clé de l'appareil (jamais la clé elle-même ; la même que la mémoire partagée, js/memoire.js) et la version de l'appli */
function ecEmpreinte() { try { if (typeof memEmpreinte === "function") return memEmpreinte(); const c = String(stock.get(CLES.cle) || ""); let h = 7; for (let i = 0; i < c.length; i++) h = (h * 31 + c.charCodeAt(i)) % 1000000007; return String(h); } catch (e) { return ""; } }
function ecVersion() { try { return String(self.VERSUS_VERSION && self.VERSUS_VERSION.app || ""); } catch (e) { return ""; } }
/** efface toutes les copies (versus.ec.* et le concours photo) : clé oubliée ou changée sur cet appareil */
function ecPurger() {
  try { const a = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && (k.indexOf(EC_PREFIXE) === 0 || k === "versus.photoEtat")) a.push(k); } a.forEach(k => { try { localStorage.removeItem(k); } catch (e) { } }); } catch (e) { /* bloqué */ }
}
/** 🔑 appareil partagé (relecture 15/12) : si la clé de l'appareil n'est plus celle des copies, elles partent toutes (jamais le vote ou le jeton d'un autre) */
function ecMemeCle() {
  try { const c = ecEmpreinte(), o = stock.get(EC_CLE); if (o !== c) { ecPurger(); if (stock.get(CLES.cle)) stock.set(EC_CLE, c); else stock.del(EC_CLE); } return !!stock.get(CLES.cle); } catch (e) { return false; }
}
/** peut-on garder / remettre ? (une clé sur l'appareil ; jamais en simulation, en aperçu admin ni en « vrai joueur ») */
function ecPermis() {
  try { return !simulation() && !apercuPose() && !VRAI_JOUEUR && typeof D !== "undefined" && !!D && !!moiVrai() && ecMemeCle(); } catch (e) { return false; }
}
function ecJour() { try { return aujNum(); } catch (e) { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); } }
function ecCle(corps) { const a = String(corps && corps.action || ""), op = String(corps && corps.op || ""); return op ? a + ":" + op : a; }
const EC_SEMES = {};   // ce qui a été remis en place à l'ouverture (cle → l'objet), pour l'oublier si le serveur dit que ce n'est plus à montrer
/* 🕰️ jamais une vieille réponse par-dessus une plus fraîche (relecture 15/12) : pour chaque copie, l'heure d'ENVOI de la question qui l'a donnée ;
   pour chaque jeu, l'heure de mon dernier envoi réussi (vote, partie, coup…) : une réponse demandée avant ne sert plus */
const EC_ENVOI = {}, EC_ECRIT = {};
/** garde une réponse lue (bonne) du serveur ; depuis = l'heure où la question est partie */
function ecGarder(cle, r, depuis) {
  try { const L = EC_LECTURES[cle]; if (!L || !r || r.ok !== true || !ecPermis()) return;
    depuis = depuis === undefined ? Date.now() : Number(depuis) || 0; const a = cle.split(":")[0];
    if (depuis < (EC_ENVOI[cle] || 0) || depuis < (EC_ECRIT[a] || 0)) return;   // une question plus récente a déjà répondu, ou j'ai joué / voté depuis
    EC_ENVOI[cle] = depuis;
    if (L.vu && !L.vu(r)) { ecOublier(cle); return; }
    const c = L.garder ? L.garder(r) : Object.assign({}, r); delete c.maintenant; delete c.srvMs; delete c.rejoue;   // l'heure du serveur n'est jamais reprise d'une copie
    const txt = JSON.stringify({ t: Date.now(), j: ecJour(), qui: moiVrai(), c: ecEmpreinte(), v: ecVersion(), r: c });
    if (txt.length > EC_TAILLE) { stock.del(EC_PREFIXE + cle); return; }   // trop gros : pas de copie (le téléphone ne se remplit jamais)
    stock.set(EC_PREFIXE + cle, txt); } catch (e) { try { stock.del(EC_PREFIXE + cle); } catch (e2) { } /* téléphone plein : pas de copie, rien ne casse */ }
}
/** la copie n'est plus bonne : effacée de l'appareil, et de l'écran si c'est elle qui y avait été remise */
function ecOublier(cle) { try { const L = EC_LECTURES[cle]; stock.del(EC_PREFIXE + cle); if (EC_SEMES[cle] && L && L.oublier) L.oublier(EC_SEMES[cle]); delete EC_SEMES[cle]; } catch (e) { } }
/** la copie d'une lecture, si elle est encore bonne (même clé, même joueur, même version, même période, moins de 3 jours), sinon null */
function ecLire(cle) {
  try { const L = EC_LECTURES[cle]; if (!L || !ecPermis()) return null;
    const o = JSON.parse(stock.get(EC_PREFIXE + cle) || "null"); if (!o || !o.r || o.r.ok !== true) return null;
    if (o.c !== ecEmpreinte() || o.qui !== moiVrai() || (o.v !== ecVersion() && !L.toutesVersions)) return null;   // ⏱️ 15/12 : les courbes (nettoyées par jxMoisPropre) gardent leur copie d'une version à l'autre
    const age = Date.now() - (Number(o.t) || 0), j = ecJour(); if (!(age >= 0 && age < EC_MAX)) return null;
    if (L.periode === "jour" && o.j !== j) return null;
    if (L.periode === "mois" && Math.floor(o.j / 100) !== Math.floor(j / 100)) return null;
    return o.r; } catch (e) { return null; }
}
/** remet chaque copie à sa place (une fois, avant le premier dessin des fichiers) : seulement là où rien n'est encore arrivé du serveur */
let EC_SEME = false;
function ecSemer() {
  if (EC_SEME || !ecPermis()) return; EC_SEME = true;
  Object.keys(EC_LECTURES).forEach(cle => { const r = ecLire(cle); if (r) try { const o = EC_LECTURES[cle].semer(r); if (o) EC_SEMES[cle] = o; } catch (e) { /* cette copie ne sert pas */ } });
}
/** après un envoi réussi (vote, partie, coup, réponse…) : le nouvel état renvoyé remplace la copie, sinon la copie de ce jeu est effacée (on relira) */
function ecApresEnvoi(corps, r) {
  try { const a = String(corps && corps.action || ""); if (!a || !r || r.ok !== true) return;
    Object.keys(EC_LECTURES).forEach(cle => { const L = EC_LECTURES[cle]; if (cle.split(":")[0] !== a || L.sansEcrit) return;
      const t = Date.now(); EC_ECRIT[a] = t; EC_ENVOI[cle] = 0;
      const neuf = L.apresVote && r[L.apresVote]; if (neuf && typeof neuf === "object") ecGarder(cle, Object.assign({ ok: true }, neuf), t); else ecOublier(cle); }); } catch (e) { /* jamais gênant */ }
}
/* chaque lecture qui répond bien est gardée ; chaque envoi réussi met sa copie à jour (posterAdmin : js/1-base.js) */
if (typeof posterAdmin === "function") posterAdmin = (function (envoyer) {
  return async function (corps) { const t0 = Date.now(), r = await envoyer.apply(this, arguments);
    try { if (lectureApi(corps) || ecCle(corps) === "orientation:etat") ecGarder(ecCle(corps), r, t0); else ecApresEnvoi(corps, r); } catch (e) { /* jamais gênant */ } return r; };
})(posterAdmin);
/* la grande question d'ouverture : l'heure où elle part (ses parties ne passent jamais par-dessus une réponse demandée après) */
let EC_DEM_Q = 0, EC_DEM_DEPUIS = 0, EC_DEM_T = 0;
if (typeof questionDemarrage === "function") questionDemarrage = (function (poser) {
  return async function () { const t0 = Date.now(); EC_DEM_Q = t0; const r = await poser.apply(this, arguments); try { if (DEM_T >= t0) EC_DEM_DEPUIS = t0; } catch (e) { } return r; };
})(questionDemarrage);
/* ses parties sont gardées UNE fois par grande question (un rafraîchissement redistribue les mêmes : jamais une vieille partie par-dessus une copie fraîche) ;
   et, à chaque réponse du classement, le concours photo se prépare (js/photo.js) */
if (typeof distribuerDemarrage === "function") distribuerDemarrage = (function (distribuer) {
  return function () { try { if (DEM_PARTS && DEM_T && DEM_T !== EC_DEM_T && Date.now() - DEM_T < DEM_VIE) { EC_DEM_T = DEM_T;
      // la toute première grande question part avant le chargement de ce fichier (js/8-eredor-demarrage.js) : son heure d'envoi n'est pas connue,
      // elle compte alors comme la plus ancienne (0) : gardée, mais jamais par-dessus une lecture faite depuis ni après mon vote
      const dep = EC_DEM_DEPUIS && EC_DEM_DEPUIS <= DEM_T ? EC_DEM_DEPUIS : 0;
      Object.keys(EC_PARTIES).forEach(n => { const r = DEM_PARTS[n]; if (r && r.ok === true) ecGarder(EC_PARTIES[n], r, dep); }); } } catch (e) { /* jamais gênant */ }
    try { if (typeof photoPrecharger === "function") photoPrecharger(); } catch (e) { /* jamais gênant */ }
    return distribuer.apply(this, arguments); };
})(distribuerDemarrage);
/* 📊 15/12/2026 · 🎮 Jeux › Stats : sa première ouverture attendait la grande question PUIS l'historique des jeux (5,4 s sur un serveur lent).
   Une fois par ouverture de l'appli, 1,5 s après la réponse du classement (jamais pendant la grande question), l'historique est demandé en silence
   si l'appareil n'en a pas de copie de moins de 30 min du jour : il est gardé (copie ci-dessus) et la première ouverture de 📊 Stats est immédiate,
   aujourd'hui comme demain. Seulement quand 🎮 Jeux est ouvert à ce joueur (jxActif) ; jamais en simulation ni en aperçu (ecPermis). */
let EC_HISTO_PRE = false;
function ecPrechargerHisto() {
  try { if (EC_HISTO_PRE || !ecPermis() || SOURCE !== "api" || typeof jxChargerHisto !== "function" || typeof jxActif !== "function" || !jxActif() || (typeof jxStatsOn === "function" && !jxStatsOn())) return;
    const o = JSON.parse(stock.get(EC_PREFIXE + "avent:historique") || "null"); EC_HISTO_PRE = true;
    if (o && o.j === ecJour() && Date.now() - (Number(o.t) || 0) < 30 * 60e3 && ecLire("avent:historique")) return;   // copie fraîche : rien à demander
    jxChargerHisto(false, true); } catch (e) { /* jamais bloquant */ }
}
if (typeof distribuerDemarrage === "function") distribuerDemarrage = (function (distribuer) {
  return function () { const r = distribuer.apply(this, arguments); try { if (!EC_HISTO_PRE) setTimeout(ecPrechargerHisto, 1500); } catch (e) { } return r; };
})(distribuerDemarrage);
/* 🔑 « Oublier la clé » (Réglages) : toutes les copies partent avec elle */
document.addEventListener("click", e => { try { if (e.target && e.target.closest && e.target.closest("#oublier-cle")) { ecPurger(); stock.del(EC_CLE); } } catch (er) { } }, true);
/* au chargement : la copie du classement est déjà à l'écran (js/8-eredor-demarrage.js) ; les copies des jeux se remettent en place avant
   le redessin complet de la page (DOMContentLoaded), puis, dès la première réponse du serveur, le concours photo se prépare en silence */
try { ecSemer(); } catch (e) { /* plus tard */ }
try { if (typeof photoPrecharger === "function") photoPrecharger(); } catch (e) { /* jamais bloquant */ }   // 📸 les jours de concours : en même temps que la grande question
document.addEventListener("DOMContentLoaded", () => { try { ecSemer(); } catch (e) { } });
