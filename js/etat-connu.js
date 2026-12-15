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
   - seulement ce que le serveur a envoyé à CE joueur (copie marquée à son nom ; un autre nom sur l'appareil : copie ignorée) ; ce sont des
     scores, des noms, des dates et des votes, JAMAIS un montant (le serveur ne met aucun montant dans ces réponses) ;
   - rien de secret avant l'heure : une copie ne contient que ce que le serveur a déjà montré, et elle est oubliée dès que sa période change
     (le jour pour ce qui change chaque jour, le mois pour les jeux du mois) ou au bout de 3 jours ;
   - jamais en simulation, en aperçu admin ou en « vrai joueur » (rien n'est gardé ni remis) ;
   - téléphone plein : tant pis, rien ne casse (la copie est facultative).
   📸 Concours photo (Théo, 13/12 : « ça met un peu de temps encore pour charger ») : les jours de concours, l'état du concours est demandé au
   serveur en silence juste après l'ouverture de l'appli : la PREMIÈRE ouverture du concours n'attend plus (photoPrecharger, js/photo.js).
   Test : outils-tests/tetat-connu.js (mesures écran par écran, AVANT/APRÈS, téléphone modeste et serveur lent).
   ============================================================ */
const EC_PREFIXE = "versus.ec.", EC_MAX = 3 * 864e5;
/** les lectures gardées : action[:op] → période de validité (« jour » : même jour ; « mois » : même mois ; « » : 3 jours) et où la remettre */
const EC_LECTURES = {
  // les votes : une réponse « plus visible » efface la copie, et la copie remise en place si le fichier n'a rien reçu d'autre depuis
  "voteNoel:etat": { periode: "", vu: r => !!r.visible, semer: r => { if (typeof VNS !== "undefined" && !VNS.srv && r.visible) return (VNS.srv = r); }, oublier: o => { if (typeof VNS !== "undefined" && VNS.srv === o) VNS.srv = null; } },
  "voteAvent:etat": { periode: "", vu: r => !!r.visible, semer: r => { if (typeof VAS !== "undefined" && !VAS.srv && r.visible) return (VAS.srv = r); }, oublier: o => { if (typeof VAS !== "undefined" && VAS.srv === o) VAS.srv = null; } },
  "awards:etat": { periode: "", semer: r => { if (typeof AWS !== "undefined" && !AWS.srv) AWS.srv = r; } },
  "avent:historique": { periode: "", semer: r => { if (typeof JX_HISTO === "undefined" || JX_HISTO.h || !r.historique || typeof jxMoisPropre !== "function") return;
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
/** peut-on garder / remettre ? (jamais en simulation, en aperçu admin ni en « vrai joueur ») */
function ecPermis() {
  try { return !simulation() && !apercuPose() && !VRAI_JOUEUR && typeof D !== "undefined" && !!D && !!moiVrai(); } catch (e) { return false; }
}
function ecJour() { try { return aujNum(); } catch (e) { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); } }
function ecCle(corps) { const a = String(corps && corps.action || ""), op = String(corps && corps.op || ""); return op ? a + ":" + op : a; }
const EC_SEMES = {};   // ce qui a été remis en place à l'ouverture (cle → l'objet), pour l'oublier si le serveur dit que ce n'est plus à montrer
/** garde une réponse lue (bonne) du serveur */
function ecGarder(cle, r) {
  try { const L = EC_LECTURES[cle]; if (!L || !r || r.ok !== true || !ecPermis()) return;
    if (L.vu && !L.vu(r)) { stock.del(EC_PREFIXE + cle); if (EC_SEMES[cle] && L.oublier) L.oublier(EC_SEMES[cle]); delete EC_SEMES[cle]; return; }
    const c = EC_LECTURES[cle].garder ? EC_LECTURES[cle].garder(r) : Object.assign({}, r); delete c.maintenant; delete c.srvMs; delete c.rejoue;   // l'heure du serveur n'est jamais reprise d'une copie
    stock.set(EC_PREFIXE + cle, JSON.stringify({ t: Date.now(), j: ecJour(), qui: moiVrai(), r: c })); } catch (e) { /* téléphone plein : tant pis */ }
}
/** la copie d'une lecture, si elle est encore bonne (même joueur, même période, moins de 3 jours), sinon null */
function ecLire(cle) {
  try { const L = EC_LECTURES[cle]; if (!L || !ecPermis()) return null;
    const o = JSON.parse(stock.get(EC_PREFIXE + cle) || "null"); if (!o || !o.r || o.r.ok !== true || o.qui !== moiVrai()) return null;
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
/* chaque lecture qui répond bien est gardée (posterAdmin : js/1-base.js) */
if (typeof posterAdmin === "function") posterAdmin = (function (envoyer) {
  return async function (corps) { const r = await envoyer.apply(this, arguments); try { if (lectureApi(corps)) ecGarder(ecCle(corps), r); } catch (e) { /* jamais gênant */ } return r; };
})(posterAdmin);
/* les parties de la grande question d'ouverture, dès qu'elles sont là ; et, à chaque réponse du classement, le concours photo se prépare (js/photo.js) */
if (typeof distribuerDemarrage === "function") distribuerDemarrage = (function (distribuer) {
  return function () { try { if (DEM_PARTS) Object.keys(EC_PARTIES).forEach(n => { const r = DEM_PARTS[n]; if (r && r.ok === true) ecGarder(EC_PARTIES[n], r); }); } catch (e) { /* jamais gênant */ }
    try { if (typeof photoPrecharger === "function") photoPrecharger(); } catch (e) { /* jamais gênant */ }
    return distribuer.apply(this, arguments); };
})(distribuerDemarrage);
/* au chargement : la copie du classement est déjà à l'écran (js/8-eredor-demarrage.js) ; les copies des jeux se remettent en place avant
   le redessin complet de la page (DOMContentLoaded), puis, dès la première réponse du serveur, le concours photo se prépare en silence */
try { ecSemer(); } catch (e) { /* plus tard */ }
try { if (typeof photoPrecharger === "function") photoPrecharger(); } catch (e) { /* jamais bloquant */ }   // 📸 les jours de concours : en même temps que la grande question
document.addEventListener("DOMContentLoaded", () => { try { ecSemer(); } catch (e) { } });
