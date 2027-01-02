/* ============================================================
   Versus · 🏁 BOURSE / 🎮 JEUX : l'interrupteur en haut du Podium (MAQUETTE, 03/12/2026, validée sur le principe par Théo)
   - 🏁 Bourse = le Podium d'aujourd'hui (Course, Stand, Écurie ; Trophées en 2027), sans les grands jeux empilés sur la page Course ;
   - 🎮 Jeux   = tout ce qui est jeu : l'entrée du calendrier de l'Avent, la carte du grand jeu du mois, le petit jeu de la semaine,
                 un raccourci vers la chasse au trésor (qui reste sur la piste), puis 📊 les stats des jeux de Noël ;
   - pastille sur « 🎮 Jeux » quand quelque chose attend (case du jour, petit jeu pas joué, geste du grand jeu du jour) ;
   - le dernier choix est gardé sur l'appareil (versus.podMode).
   📊 Stats calculées EN DIRECT à partir de ce que le serveur envoie déjà pour l'Avent (op « etat » : classements { jeu: [{ nom, score, essais }] }),
   jamais un montant ni une donnée de bourse. Champs facultatifs que le serveur n'envoie PAS encore (affichés seulement s'ils arrivent) :
   classements[jeu][i].depuis (heure du record), .premier (1er score), heures { nom: { tot, totJeu, tard, tardJeu } }, series { nom: n },
   groupe { attrapes: { jeu: n } }, nuit { jeu: { nom, score, h } } (serveur V132).
   👑 UN SEUL roi, AUX POINTS (5·3·2·1 par jeu, à égalité ⭐ puis 2es, 3es, 4es ; courseRoiAvent(true), js/10-avent.js) : le bloc vert « course au roi » du calendrier
      disparaît pour l’admin, sa ligne mène ici. Le serveur (Avent.js, vsAventRoi_) attribue le roi aux points depuis V134 (03/12).
   🎯 Records (📊 Stats = TOI) : une ligne par jeu, à hauteur fixe (« Ton record 106 cadeaux · 🥉 Bien joué », « encore 69 pour 🥈 Très bien » + une fine barre, ma médaille à droite),
      dépliée au toucher (les 3 paliers, une phrase sur les médailles) ; le jeu du jour déplié d’office. Le meneur et les places : dans 🏆 Classement (un mini-podium par jeu).
   📊 Carte « Bientôt dans l'appli » sous le calendrier : drapeau JX_TEASER_TOUS (true, Théo, 12/12/2026) ; elle ne se voit qu'AVANT l'ouverture de 🎮 Jeux (4/12/2026), donc plus jamais aujourd'hui.
   📊 (03/12, Théo : « 1 + 2 c'est parfait ») en haut des Stats : UNE carte « ⭐ Stat du jour » en vedette (règle : jxVedette), puis les autres petites stats
      en tuiles rangées en 3 familles (🏅 Exploits · 🕐 Habitudes · 🎁 La bande), une rangée chacune, 3 visibles et le reste en glissant ; phrase entière au toucher ;
      🦉 record de nuit (serveur V132 : nuit). Plus de « 🎯 Toi face au 1er » (dans chaque ligne de record).
   🧘 (03/12, Théo : « ça saute ») mises à jour bloc par bloc, seulement quand la page est calme ; voir jxPatch plus bas.
   🗂️ (03/12, Théo) 4 sous-onglets : 🎮 Jouer (calendrier, grand jeu du mois, petit jeu de la semaine, trésor) · 🏆 Classement (roi aux points, qui mène chaque jeu :
      un mini-podium 🥇🥈🥉 4e avec les points) · 📊 Stats (tuiles dont 🏃 le plus gros bond du jour, course au roi jour par jour, records et paliers avec une phrase sur les médailles, courbe d'un record)
      · 📜 Archives (les mois figés). Courbes et archives : op « historique » du serveur (app_scripts/versus/Historique.js) ; ancien serveur = « Les courbes arrivent bientôt ».
   ✅ UN SEUL DRAPEAU : JX_ADMIN_SEUL = false, ouvert à tous (Théo, 12/12/2026 : « publie tout pour tout le monde, mais que ça ne s'affiche qu'à la bonne date »).
   🗓️ La date décide seule (JX_POUR_TOUS) : à partir du 4/12/2026, tout le monde ; avant, l'admin seul (hors « vue joueur ») et, pour un joueur, rien
   (aucune classe, aucun bloc, aucun écouteur actif).
   Test : outils-tests/tjeux-onglet.js
   ============================================================ */
const JX_ADMIN_SEUL = false, JX_POUR_TOUS = 20261204;   // ouvert à tous, Théo, 12/12/2026 (la date JX_POUR_TOUS décide seule) · v22.09 (Théo, 04/12 : « dès ce soir ce serait bien d'avoir ouvert Jeux et Vitrine sans le contenu de 2027 ») : à partir du 4/12/2026, tout le monde
const JX_STATS_ADMIN_SEUL = false;   // 📊 Stats : pour tous (false) ; true = l'admin seul (Théo, 04/12 : « pour les stats on attend », ouvert depuis)
function jxStatsOn() { try { return !JX_STATS_ADMIN_SEUL || (roleAdminServeur() && !vueJoueur()); } catch (e) { return false; } }
/** 🥉 Bien joué / 🥈 Très bien / 🥇 Légende, jeu par jeu : LA table à réajuster (Théo, mi-décembre, sur les vrais scores).
 *  M = médiane de 15 parties du robot « moyen » d'outils-tests/tavent-faisable.js (réaction 0,5 s, imprécision ~10 px) sur le vrai parcours (03/12/2026).
 *  Jeux à score : 🥉 ≈ M/2, 🥈 ≈ M, 🥇 ≈ 1,5 × M. Jeux à temps (plus petit = mieux) : 🥉 ≈ 1,5 × M, 🥈 ≈ M, 🥇 ≈ M/1,5. Arrondis à un nombre rond. */
const PALIERS_NOEL = {
  cadeaux: [85, 175, 260],      // M = 173
  renne: [15, 30, 45],          // M = 30
  pile: [8, 16, 24],            // M = 16
  boules: [40, 80, 120],        // M = 81
  memory: [14, 9.5, 6],         // M = 9,3 s (temps)
  cheminees: [25, 50, 80],      // M = 52
  flocons: [75, 150, 220],      // M = 148
  chaussettes: [35, 65, 100],   // M = 65
  bonshommes: [9.5, 6, 4],      // M = 6,2 s (temps)
  guirlande: [3, 6, 9],         // M = 6 (modèle de mémoire, voir le rapport)
  livraison: [20, 35, 55],      // M = 37
  biscuits: [30, 60, 90],       // M = 61
  rennes: [8e5, 15e5, 22e5],    // 🔢 sans fin (14/12/2026) : 8, 15 et 22 manches (simulation : un joueur moyen finit vers la 18e) (score = manches × 100 000 + temps, js/10-avent.js avRenScore)
  luge: [1200, 2400, 3600],     // M = 2 412 m (équilibre du 15/12/2026 : la luge durcit plus tôt, un moyen tient ~1 min 10 ; avant 750 · 1 450 · 2 200, M = 1 456 m)
  gobelets: [2e5, 4e5, 6e5],    // M = 4 manches ; ⏱️ 15/12/2026 : score = manches × 100 000 + temps (comme les rennes) : 2, 4 et 6 manches
  feux: [700, 450, 300]         // M = 458 ms (temps)
};
const JX_PALIERS = [["🥉", "Bien joué"], ["🥈", "Très bien"], ["🥇", "Légende"]];


/** l'interrupteur est-il là ? (le seul endroit qui décide) */
function jxActif() {
  try {
    if (typeof D === "undefined" || !D || !saisonVisible()) return false;
    if (aujNum() < JX_POUR_TOUS && !(roleAdminServeur() && !vueJoueur())) return false;   // 03/12 (Théo) : l'admin la voit même mode admin éteint ; jamais un joueur
    return true;
  } catch (e) { return false; }
}
function jxMode() { try { const m = stock.get("versus.podMode"); return m === "jeux" ? "jeux" : m === "vitrine" && typeof vitOn === "function" && vitOn() ? "vitrine" : "bourse"; } catch (e) { return "bourse"; } }   // v22.07 : + 🗄️ Vitrine
function jxChoisir(m) { try { stock.set("versus.podMode", m); } catch (e) { } }

/* ---------- ce qui attend sur « 🎮 Jeux » ---------- */
function jxSemaineAFaire() {
  try { if (typeof semVisible !== "function" || !semVisible()) return false; const R = semRecords();
    return semSemaines().some(S => S.jeu && semEtatDe(S) === "ouvert" && typeof R[S.cle] !== "number"); } catch (e) { return false; }
}
function jxAFaire() {
  try { return (typeof aventCaseAttend === "function" && aventCaseAttend()) || jxSemaineAFaire() || (typeof mjAFaire === "function" && mjAFaire()) || (typeof vnAFaire === "function" && vnAFaire()) || (typeof awAFaire === "function" && awAFaire()) || (typeof vaAFaire === "function" && vaAFaire()) || (typeof vmAFaire === "function" && vmAFaire()) || (typeof fpeAFaire === "function" && fpeAFaire()) || (typeof oaAFaire === "function" && oaAFaire()); } catch (e) { return false; }   // 🗳️ + le vote de Noël pas encore fait (25-31/12, js/25-vote-noel.js) ; 🏆 + les Versus Awards pas encore votés (25-31/12/2027, js/22-awards.js)
}
function htmlSwitchJeux() {
  const m = jxMode(), b = (id, lib, aria) => '<button type="button" data-jx="' + id + '" aria-pressed="' + (m === id) + '" aria-label="' + aria + '">' + lib + "</button>";
  const nvB = m !== "bourse" && jxNouvBourse();   // ✨ (Théo, 16/12/2026 : « Oui vas-y ») un objet gagné attend dans l'Écurie
  return '<div class="jx-switch" role="group" aria-label="Bourse ou jeux">' + b("bourse", "🏁 Bourse" + (nvB ? '<i class="jx-vnv" aria-hidden="true">✨</i>' : ""), "Bourse : la course, le stand et l'écurie" + (nvB ? " (un nouvel objet t'attend dans l'Écurie)" : "")) +
    b("jeux", '🎮 Jeux<i class="jx-pas" aria-hidden="true"' + (jxAFaire() ? "" : " hidden") + "></i>", "Jeux : calendrier, grands jeux et stats") +
    (typeof vitOn === "function" && vitOn() ? b("vitrine", "🗄️ Vitrine", "Ma vitrine : ce que je montre et tout ce que j'ai gagné") : "") + "</div>";   // ✨ (Théo, 16/12/2026 : « un seul ») : plus de ✨ sur Vitrine, seulement là où se trouve l'objet (🏁 Bourse ou 🎮 Jeux › Butin) : "") + "</div>";
}
/** ✨ des objets gagnés pas encore vus, hors objets des jeux (ceux-là ont leur ✨ dans 🎮 Jeux › Butin) : le point sur « 🏁 Bourse » */
function jxNouvBourse() { try { const q = jxNom(); return !!q && nouveauxEcurie(q).some(k => { const [sl, id] = k.split("."); return familleItem(sl, id) !== "jeux"; }); } catch (e) { return false; } }
function jxMajPastille() {
  try { const p = document.querySelector("#v-trophees .jx-switch .jx-pas"); if (!p) return; const a = jxAFaire(); if (p.hidden === a) p.hidden = !a;
    const b = p.parentNode; if (b) b.setAttribute("aria-label", "Jeux : calendrier, grands jeux et stats" + (a ? " (quelque chose à faire)" : ""));
    const q = document.querySelector("#v-trophees .jx-opas"); if (q) { const v = a && jxOnglet() !== "jouer"; if (q.hidden === v) q.hidden = !v; } } catch (e) { }   // 🗂️ et sur le sous-onglet « 🎮 Jouer » quand on est ailleurs
}

/* ---------- la page « 🎮 Jeux » ---------- */
/** 🗂️ (03/12, Théo) 4 sous-onglets, sur le modèle des onglets de la Bourse (Course, Stand, Écurie) :
 *  🎮 Jouer (le calendrier, le mini-jeu du mois, le petit jeu de la semaine, la chasse au trésor) · 🏆 Classement (le roi aux points, qui mène chaque jeu)
 *  · 📊 Stats (les tuiles, les courbes, les records et paliers) · 📜 Archives (les mois figés). Le choix est gardé sur l'appareil (versus.jxOnglet). */
// v22.06 (Théo, 04/12) : 📜 Archives quitte les onglets (un lien « 📜 Mois passés » en bas du 🏆 Classement) ; à sa place 🎁 Objets, les objets gagnés aux jeux
// 🏆 (Théo, 15/12/2026 : « fusionne les onglets ») : 📊 Stats rejoint 🏆 Classement (un seul écran compétitif, js/37-classement-jeux.js) ; un ancien choix « stats » mène au Classement
const JX_ONGLETS = [["jouer", "🎮", "Jouer"], ["classement", "🏆", "Classement"], ["objets", "🎖️", "Butin"]];   // v22.07 (Théo, 04/12) : « 🎖️ Butin » plutôt qu'« objet »
const JX_ARCHV = { on: false };   // 📜 les mois passés, ouverts depuis le Classement
function jxOnglet() { try { const o = stock.get("versus.jxOnglet"); if (o === "archives") { JX_ARCHV.on = false; jxChoisirOnglet("classement"); return "classement"; }   /* l'ancien onglet 📜 : on rouvre les mois passés */ if (o === "stats") { jxChoisirOnglet("classement"); return "classement"; }   /* l'ancien onglet 📜 : on rouvre les mois passés */ return jxOngletsVus().some(x => x[0] === o) ? o : "jouer"; } catch (e) { return "jouer"; } }
/** les sous-onglets montrés (📊 Stats : l'admin seul tant que JX_STATS_ADMIN_SEUL) */
function jxOngletsVus() { return JX_ONGLETS; }
function jxChoisirOnglet(o) { try { stock.set("versus.jxOnglet", o); } catch (e) { } }
function htmlOngletsJeux() {
  const o = jxOnglet(), pas = jxAFaire() && o !== "jouer";
  return '<div class="pod-tabs jx-tabs" role="group" aria-label="Les jeux">' + jxOngletsVus().map(t => '<button type="button" data-jxo="' + t[0] + '" aria-pressed="' + (o === t[0]) + '"><span aria-hidden="true">' + t[1] + "</span>" + t[2] +
    (t[0] === "jouer" ? '<i class="pastille jx-opas" aria-label="à faire"' + (pas ? "" : " hidden") + "></i>" : "") +
    (t[0] === "objets" && o !== "objets" && jxNouvJeux().length ? '<i class="pastille ecu-nb jx-onv" aria-label="nouvel objet">✨</i>' : "") + "</button>").join("") + "</div>";
}
function htmlPageJeux() {
  return htmlOngletsJeux() + '<section class="cj-zone" aria-label="Les jeux du mois"></section><div class="jx-mj"></div><div class="jx-page">' +
    '<div class="jxf-zone">' + jxHtmlJouer() + "</div>" +   // 🗝️ (Théo, 05/12/2026) la fouille du mois, avec son cadenas jusqu'au 8 ; 🛠️ l'aperçu des jeux de l'admin en simulation
    '<section class="jx-stats" aria-label="Les jeux de Noël">' + htmlJeuxOnglet() + "</section></div>";
}
/** la carte du mini-jeu du mois (2027) : la même que sur la page Course ; rien s'il n'y en a pas ce mois-ci */
function jxPoserMJ() {
  try {
    const z = document.querySelector("#v-trophees .jx-mj"); if (!z) return;
    const C = typeof MJ !== "undefined" && MJ && MJ.courant, P = C && typeof MJ_PEINTRES !== "undefined" && MJ_PEINTRES[C.type];
    if (!C || !P || mjMoisNum() !== C.mois) { z.querySelectorAll(".mj-carte").forEach(x => x.remove()); return; }
    if (z.querySelector(".mj-carte")) return;
    z.insertAdjacentHTML("afterbegin", P.carte(C, C.etat, {})); brancherCarteMJ(z.firstElementChild, C, null);
  } catch (e) { /* jamais bloquant */ }
}

/* ---------- 🗝️ LA FOUILLE DU MOIS sur 🎮 Jeux › Jouer (Théo, 05/12/2026 : « mettre aussi un cadenas le 16, pour dire que ça arrive également ») ----------
   Chaque mois de 2027, dans l'ordre : 🎮 le grand jeu dès le 1er · 🎲 le petit jeu le 16 (avant : carte floutée « 🔒 ouvre le 16 », js/17-semaine.js)
   · 🗝️ la fouille (chasse au trésor) le 8 (Théo, 01/01/2027 : la fouille et le petit jeu échangés). Avant le 8 : une carte VERROUILLÉE (« 🔒 ouvre le 8 ») qui ne dit RIEN de la fouille (ni énigme,
   ni lieu, ni indice : le serveur ne les donne pas avant, VS_TRESOR_JOUR_OUVERTURE = 8, app_scripts/versus/Tresors.js) ; dès le 8 : la carte
   ouverte, qui mène à la piste. Décembre 2026 (tour de chauffe) : ouverte dès le 1er. Pas de fouille après décembre 2027 : pas de carte.
   Le calendrier est dans l'appli (JX_FOUILLE) ; le serveur a le dernier mot (TRESORS.prochain = encore fermée).
   🛠️ Admin (double sécurité apercuAutorise : rôle admin du serveur ET mode admin allumé) :
   · « Vue joueur » à une date : en simulation, rien n'est demandé au serveur ; les 3 jeux du mois sont donc redessinés ici tels qu'un joueur les voit
     ce jour-là, cadenas compris (la carte du petit jeu est celle de js/17-semaine.js ; « ▶ Jouer » ouvre son aperçu, rien n'est envoyé) ;
   · « Tout afficher » : un aperçu des jeux de 2027, mois par mois, tout ouvert, avec les boutons des aperçus existants.
   Test : outils-tests/tjouer-cadenas.js */
const JX_FOUILLE = { debut: 202612, fin: 202712, jour: 8, des: 202701, jours: { 202712: 5 } };   // Théo (08/12/2026) : la fouille de décembre 2027 (le 12e éclat, qui ouvre le coffre de la Coupe) ouvre le 5 (serveur : VS_TRESOR_JOUR_MOIS)
const JX_AP = { mois: 202701 };   // le mois montré par l'aperçu « Tout afficher »
/** aujourd'hui à Paris (aaaammjj), à l'heure du serveur quand elle est connue (la même horloge que le petit jeu) */
function jxJour() { try { return typeof semNum === "function" ? semNum() : aujNum(); } catch (e) { return aujNum(); } }
/** « de janvier », « d'avril » */
function jxDuMois(m) { const n = MOIS_L[m % 100 - 1]; return /^[aeiouéè]/.test(n) ? "d'" + n : "de " + n; }
/** « sam. 16 janv. » ou « samedi 16 janvier » */
function jxJ(j, long) { const d = new Date(Math.floor(j / 10000), Math.floor(j / 100) % 100 - 1, j % 100); return d.toLocaleDateString("fr-FR", long ? { weekday: "long", day: "numeric", month: "long" } : { weekday: "short", day: "numeric", month: "short" }); }
function jxDernier(m) { return new Date(Math.floor(m / 100), m % 100, 0).getDate(); }
/** la fouille du mois aaaamm : { mois, debut, fin (aaaammjj) } ; null pour un mois sans fouille */
function jxFouilleDe(mois) {
  if (!(mois >= JX_FOUILLE.debut && mois <= JX_FOUILLE.fin) || mois % 100 < 1 || mois % 100 > 12) return null;
  return { mois, debut: mois * 100 + (mois >= JX_FOUILLE.des ? JX_FOUILLE.jours[mois] || JX_FOUILLE.jour : 1), fin: mois * 100 + jxDernier(mois) };
}
/** l'admin regarde l'appli comme un joueur (vue joueur, date simulée) ; « Tout afficher » (aperçu de la saison, pour de vrai) */
function jxSimAdmin() { try { return simulation() && apercuAutorise(); } catch (e) { return false; } }
function jxApercuTout() { try { return !simulation() && apercuAutorise() && typeof apercuSaison === "function" && apercuSaison(); } catch (e) { return false; } }
/** ce que montre la zone « 🗝️ » de 🎮 Jouer (sous le grand jeu et le petit jeu) */
function jxHtmlJouer() {
  try {
    const j = jxJour(), mois = Math.floor(j / 100), F = jxFouilleDe(mois), sim = jxSimAdmin();
    const cj = (k, x) => x ? '<div class="cj-k" data-cjc="' + k + '">' + x + "</div>" : "";   // v24.78 : chaque carte sait de quelle case elle est (js/47-cases-jeux.js)
    let h = cj("grand", (typeof fpeHtml === "function" ? fpeHtml() : "") + (sim ? jxHtmlGrandSim(mois) : "")) + (sim ? cj("petit", jxHtmlPetitSim()) : "");   // 🌀 décembre 2027 : la carte des Failles en haut, à la place du grand jeu (js/34-failles-entree.js ; rien tant que FA_JOUEURS est false)
    if (typeof photoCarte2027 === "function") h += cj("photo", photoCarte2027(mois, j));   // 📸 le concours photo du mois (10/12/2026 : du 8 au 15, vote dès le 16 ; js/photo.js)
    if (F && (sim || (typeof tresorsOuverts === "function" && tresorsOuverts()))) h += cj("fouille", jxHtmlFouille(F, j));
    if (typeof coffreCarteJeux === "function") h += coffreCarteJeux(j);   // 🏆 le coffre de la Coupe (décembre 2027, js/28-coffre.js), juste sous la fouille
    if (typeof enqCarte2027 === "function" && mois >= 202701 && mois <= 202712) { h += cj("enquete", enqCarte2027(mois, j)); if (!sim && j >= mois * 100 + ENQ_JOUR && typeof enqCharger === "function") enqCharger(); }   // 🔎 l'enquête du mois (du 12 au dernier jour)
    if (typeof ori27Carte === "function") { const c = ori27Carte(mois, j); h += cj("ori", c); if (c && !sim && j >= ori27Ouvre(mois)) ori27Charger(); }   // 🧭 la course d'orientation du mois (du 16 au dernier jour, 26/12/2026 ; verrouillée avant)
    // 📣 les annonces du 20 déjà parues : déplacées dans 🏆 Classement, juste au-dessus de 📜 Mois passés (v23.10, Théo 12/12/2026)
    if (jxApercuTout()) h += jxHtmlApercu();
    if (!h && typeof htmlSouvenirs27 === "function" && !(typeof MJ !== "undefined" && MJ && MJ.courant)) h = htmlSouvenirs27();   // 🔗 2028 (décision 3) : rien d'ouvert → « Souvenirs 2027 » (js/44-annees.js)
    return h;
  } catch (e) { return ""; }
}
function jxTeteCarte(t, s) { return '<div class="jxf-h"><b>' + t + "</b><small>" + s + "</small></div>"; }
const JX_PTS = " · au classement 🎮 des jeux, le 1er gagne 5 points (2e : 3, 3e : 2, 4e : 1)";
/** 🗝️ la carte de la fouille : verrouillée avant son jour (rien d'autre que son nom et sa date), ouverte ensuite */
function jxHtmlFouille(F, j) {
  let pro = null; try { pro = !simulation() && typeof TRESORS !== "undefined" && TRESORS ? TRESORS.prochain : null; } catch (e) { }
  const avenir = j < F.debut || !!(pro && Number(pro.saison) * 100 + Number(pro.mois) === F.mois), jd = F.debut % 100, nom = "La fouille " + jxDuMois(F.mois);
  const jours = "du " + jxJ(F.debut) + " au " + jxJ(F.fin);
  // 15/12/2026 (Théo) : l'en-tête « 🗝️ La fouille du mois » est retiré, la tuile dit déjà le nom et les dates
  if (avenir) return '<section class="jxf jxf-avenir" aria-label="' + esc(nom + " : ouvre le " + jxJ(F.debut, true)) + '">' +
    '<div class="jxf-l"><span class="jxf-v" aria-hidden="true"><i>🗝️</i><span class="jxf-c">🔒 ouvre le ' + jd + '</span></span><span class="jxf-t"><b><span aria-hidden="true">🗝️</span> ' + esc(nom) + "</b><small>" + esc(jours) +
    '</small><small class="jxf-d">🔒 ouvre le ' + esc(jxJ(F.debut, true)) + ", 0 h · l'énigme arrive ce jour-là</small></span></div></section>";
  let det = "🗝️ Ouverte : l'énigme t'attend sur la piste", ci = "", parti = false;   // parti : recherche déjà lancée (ou en pause), plus de test de la carte
  try { if (!simulation() && TRESORS && Array.isArray(TRESORS.l)) { const t = TRESORS.l.find(x => Number(x.saison) * 100 + Number(x.mois) === F.mois); parti = !!(t && t.lance); if (t && (TRESORS.trouves || []).includes(t.circuit)) { det = "✅ Trouvé ! Ton temps et ton rang sont sur la piste"; ci = t.circuit; } } } catch (e) { }
  const fait = /^✅/.test(det); if (fait) det = "✅ Effectuée · ton temps et ton rang sont sur la piste";   // 15/12/2026 (Théo) : trésor trouvé → la tuile dit juste « effectuée », sans bouton
  /* 15/12/2026 (Théo, A_FAIRE 24) : en 2027, la fouille et son classement vivent ICI (plus sur la Bourse) : la tuile « Effectuée » entière ouvre
     ⏱️ le classement du trésor (ouvrirClassementTresor, js/4-grandprix.js) ; décembre 2026 (la chauffe) aussi, « un aperçu » (Théo, 15/12, 19 h) */
  if (fait && F.mois === 202612 && ci) return '<section class="jxf jxf-ouvert jxf-fait jxf-fouille" aria-label="' + esc(nom) + '">' + '<button type="button" class="jxf-l jxf-cl" data-jxf-cl="' + esc(ci) + '" aria-label="' + esc(nom + " : effectuée. Voir le classement du trésor") + '"><span class="jxf-i" aria-hidden="true">🗝️</span><span class="jxf-t"><b>' + esc(nom) + "</b><small>" + esc(jours) +
    '</small><small class="jxf-d">✅ Effectuée · <u>⏱️ voir le classement du trésor</u></small></span><span class="jxf-fl" aria-hidden="true">›</span></button></section>';
  if (F.mois >= 202701 && typeof jfFiche === "function") return jfFiche({ cl: "jxf-fouille", ico: "🗝️", nom, but: "Trouve le trésor caché sur la carte du mois", img: jfImg(F.mois), det: fait ? "✅ Trésor trouvé" : parti ? "⏸️ Ta recherche est commencée" : "",
    bt: fait ? "" : '<button type="button" class="btn acc jxf-b" data-jxf-piste>🗝️ ' + (parti ? "Reprendre" : "Fouiller") + "</button>", plus: fait || parti || typeof enqEssaiHtml !== "function" ? "" : enqEssaiHtml(F.mois) });
  return '<section class="jxf jxf-ouvert' + (F.mois >= 202701 ? " jxf-fouille" : "") + '" aria-label="' + esc(nom) + '">' + '<div class="jxf-l"><span class="jxf-i" aria-hidden="true">🗝️</span><span class="jxf-t"><b>' + esc(nom) + "</b><small>" + esc(jours) +
    '</small><small class="jxf-d">' + det + '</small></span>' + (fait ? "" : '<button type="button" class="btn acc jxf-b" data-jxf-piste>🗝️ Fouiller</button>') + '</div>' + (fait || parti || typeof enqEssaiHtml !== "function" ? "" : enqEssaiHtml(F.mois)) + '</section>';
}
/** 🛠️ vue joueur simulée : le grand jeu du mois (sa vraie carte vient du serveur, qui n'est jamais appelé en simulation : une carte simple à sa place) */
function jxHtmlGrandSim(mois) {
  if (mois < 202701 || mois > 202712 || typeof ADM_MJ === "undefined" || (typeof MJ_SANS_GRAND !== "undefined" && MJ_SANS_GRAND[mois])) return "";   // 🌀 décembre 2027 : pas de grand jeu
  const G = ADM_MJ[mois % 100 - 1]; if (!G) return "";
  const inc = typeof incursionVisible === "function" && typeof incVoirApercu === "function" && incursionVisible(mois);   // 🌀 la 4e semaine : le jeu ne se lance pas en simulation, le décor se voit dans l'aperçu
  return '<section class="jxf jxf-ouvert jxf-grand">' + jxTeteCarte("🎮 Le grand jeu du mois", esc(MOIS_L[mois % 100 - 1]) + " · tout le mois, du 1er au dernier jour" + JX_PTS) +
    '<div class="jxf-l"><span class="jxf-i" aria-hidden="true">' + G[0] + '</span><span class="jxf-t"><b>Le grand jeu ' + jxDuMois(mois) + (G[3] ? " · " + esc(G[2]) : "") + (typeof incPuce === "function" ? incPuce(mois) : "") + "</b><small>du " + esc(jxJ(mois * 100 + 1)) + " au " + esc(jxJ(mois * 100 + jxDernier(mois))) +
    '</small><small class="jxf-d">▶ ouvert · 👁️ simulation : partie d\'essai, rien n\'est envoyé' + (inc ? " · 🌀 le décor se voit dans l'aperçu" : "") + "</small></span>" +
    (G[3] ? '<button type="button" class="btn acc jxf-b" data-jxap-mj="' + mois + '">▶ Jouer</button>' : "") +
    (inc ? '<button type="button" class="btn acc jxf-b jxf-b-bas" data-jx-incap="' + mois + '">🌀 Voir le décor (quitte la simulation)</button>' : "") + "</div></section>";   // 🐛 17/12/2026 : le bouton sous le texte, toute la largeur (le texte n'est plus écrasé)
}
/** 🛠️ vue joueur simulée : la VRAIE carte du petit jeu (js/17-semaine.js), à la date simulée ; « ▶ Jouer » ouvre son aperçu (rien n'est envoyé) */
function jxHtmlPetitSim() {
  if (typeof htmlCarteSemaine !== "function" || typeof semSemaines !== "function") return "";
  const L = semSemaines(); if (!L.length) return "";
  const t = document.createElement("div"); t.innerHTML = htmlCarteSemaine();
  t.querySelectorAll(".sem-l > li").forEach((li, i) => { const S = L[i]; if (S && li.classList.contains("sem-ouvert") && !li.querySelector("button"))
    li.insertAdjacentHTML("beforeend", '<button type="button" class="btn acc sem-jouer" data-jx-semap="' + esc(S.cle) + '">▶ Jouer</button>'); });
  const f = t.querySelector(".jfi.sem-ouvert"), So = L.find(x => semEtatDe(x) === "ouvert");   // v24.93 : ouvert = la fiche commune (jfFiche)
  if (f && So && !f.querySelector(".btn.acc")) f.querySelector("[data-jf-tab]").insertAdjacentHTML("beforebegin", '<button type="button" class="btn acc sem-jouer" data-jx-semap="' + esc(So.cle) + '">' + semDef(So.jeu).ico + " Jouer</button>");
  return '<div class="jx-semsim">' + t.innerHTML + "</div>";
}
/** 🛠️ « Tout afficher » : les jeux de 2027, mois par mois, tout ouvert (les aperçus existants : rien n'est envoyé) */
function jxHtmlApercu() {
  const m = JX_AP.mois, i = m % 100 - 1, G = typeof ADM_MJ !== "undefined" ? ADM_MJ[i] : null, F = jxFouilleDe(m), dern = jxDernier(m);
  const pj = typeof semApercuJeu === "function" ? semApercuJeu(m) : null, B = pj && typeof semDef === "function" ? semDef(pj) : null;
  const du = a => "du " + a + " au " + dern + " " + MOIS[i], bt = (attr, lib) => '<button type="button" class="btn ghost jxf-b" ' + attr + ">" + lib + "</button>";
  const li = (ico, t, s, b) => '<li><span class="jxf-i" aria-hidden="true">' + ico + '</span><span class="jxf-t"><b>' + t + "</b><small>" + s + "</small></span>" + b + "</li>";
  const mois = Array.from({ length: 12 }, (_, k) => 202701 + k).map(x => '<button type="button" class="chip" data-jxap-mois="' + x + '" aria-pressed="' + (x === m) + '">' + MOIS[x % 100 - 1] + "</button>").join("");
  const sans = typeof MJ_SANS_GRAND !== "undefined" ? MJ_SANS_GRAND[m] : "", apMJ = !sans && G && (typeof apercuVisible !== "function" || apercuVisible("mj" + (i + 1)));
  return '<section class="jxf jxf-ap" aria-label="Aperçu admin des jeux de 2027">' + jxTeteCarte("🛠️ Aperçu admin · les jeux de 2027", "Tout afficher : ici tout est ouvert, sans cadenas, et rien n'est envoyé. Les cadenas, date par date : 🛠️ Admin › 🧰 Outils › 📅 Date par date.") +
    '<div class="chips adm-chips jxf-mois" role="group" aria-label="Mois de 2027">' + mois + '</div><ul class="jxf-ul">' +
    (sans ? li("🌀", "🌀 Pas de grand jeu " + jxDuMois(m) + " : " + esc(sans), "du 1er au 24, à part du classement 🎮 · aperçu : 🛠️ Admin › Aperçus › 🌀", "")
      : li(G ? G[0] : "🎮", "🎮 Le grand jeu " + jxDuMois(m) + (G && G[3] ? " · " + esc(G[2]) : ""), du(1), apMJ ? bt('data-jxap-mj="' + m + '"', "▶ Aperçu") : "")) +
    (typeof photoApercu2027 === "function" && m % 100 !== 12 ? li("📸", "📸 Le concours photo " + jxDuMois(m), du(8) + " · photo jusqu'au 15, vote dès le 16 · exemple inventé", bt('data-ph-apercu27="' + m + '"', "▶ Voir")) : "") +   // 15/12/2026 (Théo) : il manquait ici
    (F ? li("🗝️", "🗝️ La fouille " + jxDuMois(m), du(F.debut % 100), bt("data-jxap-tres", "🗝️ Bac à sable")) : "") +
    li("🔎", "🔎 L'enquête " + jxDuMois(m), du(ENQ_JOUR) + " · exemple : 2 questions inventées", bt("data-jxap-enq", "▶ Exemple")) +
    (B ? li(B.ico, "🎲 Le petit jeu " + jxDuMois(m) + " · " + esc(B.nom), du(semJour1(m)), bt('data-jxap-sem="' + m + '-1"', "▶ Jouer")) : li("🎲", "🎲 Pas de petit jeu " + jxDuMois(m), "aucun n'est encore prévu ce mois-là", "")) +
    (typeof ori27Def === "function" && ori27Def(m) ? li("🧭", "🧭 La course d'orientation " + jxDuMois(m), du(ori27Jour(m)) + " · aperçu : balises d'exemple, vue joueur au " + ori27Jour(m), bt('data-jxap-ori="' + m + '"', "▶ Voir")) : "") +   // 🧭 10/12/2026
    (typeof oaApercu === "function" ? li("🆕", "🆕 La bannière « Ça s'ouvre aujourd'hui »", "en haut de l'appli les jours d'ouverture · un toucher = la suivante · rien n'est noté", bt('data-jxap-ouvre="' + m + '"', "▶ Voir")) : "") + "</ul></section>";   // 🆕 15/12/2026 (js/38-ouvre-auj.js)

}
/** redessine la zone (seulement si elle a changé) ; sel = le bouton à garder sous le doigt */
function jxMajJouer(sel) {
  try { const z = document.querySelector("#v-trophees .jxf-zone"); if (!z) return; const h = jxHtmlJouer(); if (z._h === h) return; z.innerHTML = h; z._h = h;
    if (sel) { const n = z.querySelector(sel); if (n) n.focus({ preventScroll: true }); } } catch (e) { /* jamais bloquant */ }
}
/** 🗝️ « Fouiller » (09/12/2026, Théo) : comme la course d'orientation (oriOuvrirCarte), on remet la page Course sur la carte du trésor du mois
    (🏁 Bourse, manche par défaut, 3D en 📺 Visite), quel que soit l'endroit où le joueur l'avait laissée (🎮 Jeux, 2D, autre manche) : « ▶ Lancer » est là tout de suite */
function jxAllerFouille() {
  let ci = null;
  try { const F = jxFouilleDe(Math.floor(jxJour() / 100)), L = typeof TRESORS !== "undefined" && TRESORS && Array.isArray(TRESORS.l) ? TRESORS.l : [];
    const t = F && L.find(x => Number(x.saison) * 100 + Number(x.mois) === F.mois); ci = t ? t.circuit : null; } catch (x) { }
  try { carteVeilleFouille(); } catch (x) { }   // 🚨 v24.27 : carte pas venue en 30 s → Théo prévenu
  try { FOUILLE_ICI = ci; } catch (x) { }   // 2027 : l'encadré « ▶ Lancer » de la Bourse n'apparaît que pour la fouille ouverte d'ici (js/4-grandprix.js fouilleDansJeux)
  try { preparerCarteGP(Math.floor(jxJour() / 100)); } catch (x) { }
  try { if (typeof vueActive === "function" && vueActive() !== "trophees") allerA("trophees"); else rendreTrophees(); } catch (x) { }
  try { const pi0 = document.getElementById("gp-piste");   // le circuit affiché n'est pas celui du trésor : la 🔥 chauffe (décembre 2026 vu de 2027) l'est peut-être
    if (ci && pi0 && pi0.dataset.circuit !== ci && typeof GP_CHAUFFE !== "undefined" && !GP_CHAUFFE) { GP_CHAUFFE = true; rendreTrophees();
      const pi1 = document.getElementById("gp-piste"); if (!pi1 || pi1.dataset.circuit !== ci) { GP_CHAUFFE = false; rendreTrophees(); } } } catch (x) { }
  try { if (jxSimAdmin() && typeof fouilleSimulee === "function") fouilleSimulee(); } catch (x) { }   // 🛠️ date simulée : une fouille inventée sur la carte du mois
  setTimeout(() => { const p = document.querySelector("#gp-piste"); if (p) p.scrollIntoView({ block: "center", behavior: reduit ? "auto" : "smooth" }); }, 300);
}
function jxClicJouer(e) {
  const b = e.target.closest && e.target.closest("button"); if (!b) return; const d = b.dataset;
  if (d.jxfPiste !== undefined) { jxAllerFouille(); return; }
  if (d.jxfCl || d.jxsTresor) { if (typeof ouvrirClassementTresor === "function") ouvrirClassementTresor(d.jxfCl || d.jxsTresor); return; }   // ⏱️ 2027 : le classement du trésor, depuis 🎮 Jeux (tuile Effectuée, 🏆 Classement)   // 🗝️ la fouille se joue sur la piste, directement en 3D (Visite)
  if (d.enqEssai !== undefined) { if (typeof enqEssai === "function") enqEssai(+d.enqEssai, "fouille"); return; }   // 🗺️ « Tester ma carte », dans la tuile de la fouille (v24.28)
  if (d.jxenq !== undefined) { if (typeof enqOuvrir === "function") enqOuvrir(+d.jxenq); return; }   // 🔎 l'enquête du mois
  if (d.jxori !== undefined) { if (typeof ori27Ouvrir === "function") ori27Ouvrir(+d.jxori); return; }   // 🧭 la course d'orientation du mois
  if (!apercuAutorise()) return;   // 🛠️ tout ce qui suit est réservé à l'admin (double sécurité)
  if (d.jxapOri) { if (typeof allerDateSim === "function") allerDateSim(String(+d.jxapOri).replace(/(\d{4})(\d\d)/, "$1-$2-" + ori27Jour(+d.jxapOri))); return; }   // 🧭 vue joueur au jour d'ouverture (balises d'exemple)
  if (d.jxapOuvre) { if (typeof oaApercu === "function") oaApercu(+d.jxapOuvre); return; }   // 🆕 l'exemple de la bannière « Ça s'ouvre aujourd'hui »
  if (d.jxapEnq !== undefined) { if (typeof enqExemple === "function") enqExemple(); return; }   // 🔎 l'exemple (questions inventées, rien n'est envoyé)
  if (d.jxSemap) { ouvrirSemaine(d.jxSemap, { apercu: true }); return; }
  if (d.jxIncap) { if (typeof incVoirApercu === "function") incVoirApercu(+d.jxIncap); return; }   // 🌀 vue joueur simulée : voir le décor de l'incursion dans l'aperçu
  if (d.jxapMois) { JX_AP.mois = +d.jxapMois; jxMajJouer('[data-jxap-mois="' + d.jxapMois + '"]'); return; }
  if (d.jxapMj) { const m = +d.jxapMj; if (m === 202710 && !(typeof AW_GROS !== "undefined" && AW_GROS[m])) { if (typeof apercuTicket === "function") apercuTicket(); } else if (typeof apercuMJ === "function") apercuMJ(m); return; }   // 🍬 octobre a son grand jeu depuis le 08/12/2026 (sinon, le ticket d'or)
  if (d.jxapSem) { ouvrirSemaine(d.jxapSem, { apercu: true }); return; }
  if (d.jxapTres !== undefined) { jxChoisir("bourse"); try { ETAT.podium = "gp"; GP_ETAPE = null; garder(); } catch (x) { } rendreTrophees(); if (typeof ouvrirApercuTresor === "function") ouvrirApercuTresor(); }
}

/* ---------- 📊 les stats des jeux de Noël ---------- */
function jxNom() { try { return moiVrai() || ""; } catch (e) { return ""; } }
/** les jeux à score dont la case est passée (secret : un jeu à venir reste caché) */
function jxJeuxVus() {
  try { const jd = aventFige() ? 24 : aventJourDec(), caseDe = jeu => +Object.keys(CASES_AVENT).find(n => CASES_AVENT[n].jeu === jeu);
    return (typeof avJeuxClasses === "function" ? avJeuxClasses() : AV_JEUX_CLASSES).filter(jeu => caseDe(jeu) <= jd); } catch (e) { return []; }   // 🆕 une nouvelle case pas encore ouverte à tous reste cachée
}
function jxMedaille(jeu, score) {
  const P = PALIERS_NOEL[jeu], J = JEUX_AVENT[jeu]; if (!P || !J || typeof score !== "number") return -1;
  let k = -1; P.forEach((v, i) => { if (J.bas ? score <= v : score >= v) k = i; }); return k;
}
/** 👑 LE roi de Noël (un seul classement, 03/12 Théo) : 5·3·2·1 par jeu (1er à 4e), puis le plus de ⭐, puis de 2es, 3es, 4es places.
 *  Calculé par la MÊME fonction que la course au roi (courseRoiAvent, js/10-avent.js) : mêmes jeux comptés (cases ouvertes le jour même). */
function jxRoiPoints() { return courseRoiAvent(true); }
/** 🏆 records : les jeux dépliés à la main (jeu → true/false) ; sinon seul le jeu du jour est déplié */
const JX_REC = {};
function jxJeuDuJour() { try { const c = typeof caseAvent === "function" ? caseAvent(aventJour()) : CASES_AVENT[aventJour()]; return c && (c.type === "jeu" || c.type === "orientation") ? c.jeu : ""; } catch (e) { return ""; } }
function jxRecOuvert(jeu) { return typeof JX_REC[jeu] === "boolean" ? JX_REC[jeu] : jeu === jxJeuDuJour(); }
/** la ligne « 👑 Roi de Noël : tu es 3e · voir » du calendrier : la page Jeux, puis le classement du roi */
function jxAllerRoi() {
  try { if (aventRange()) JX27.noel = true; if (jxMode() !== "jeux" || jxOnglet() !== "classement") { jxChoisir("jeux"); jxChoisirOnglet("classement"); rendreTrophees(); }   // 🗂️ le roi vit dans 🏆 Classement
    const r = document.querySelector("#v-trophees .jx-roi"); if (!r) return;
    r.scrollIntoView({ block: "start", behavior: reduit ? "auto" : "smooth" }); const h = r.querySelector("h4"); if (h) h.focus({ preventScroll: true });
    setTimeout(() => { try { const x = document.querySelector("#v-trophees .jx-roi h4"); if (x && document.activeElement === document.body) x.focus({ preventScroll: true }); } catch (e) { /* rien */ } }, 500);   // v25.03 : la page se redessine parfois juste après, le repère clavier se perdait
  } catch (e) { /* jamais bloquant */ }
}
/** 📈 (03/12, Théo) le lien « Voir la course au roi » du classement : le sous-onglet 📊 Stats, puis la courbe du roi */
function jxAllerCourbeRoi() {
  try { const t = document.querySelector('#v-trophees .jx-tabs [data-jxo="classement"]'); jxAllerOnglet("classement", t);
    const g = document.querySelector('#v-trophees [data-jxb="g-roi"]'); if (!g) return;
    g.scrollIntoView({ block: "start", behavior: reduit ? "auto" : "smooth" }); } catch (e) { /* jamais bloquant */ }   // le focus reste sur l'onglet 📊 Stats (la courbe se redessine quand l'historique arrive)
}
function jxProgression(J, x) {
  if (!x || typeof x.premier !== "number" || !isFinite(x.premier) || !x.premier || x.premier === x.score) return null;
  const p = J.bas ? (x.premier - x.score) / x.premier : (x.score - x.premier) / x.premier; return p > 0 ? p : null;
}
/** « 0 pt », « 1 pt », « 7 pts » (relecture jeu-joueur : partout pareil, classement comme courbe) */
function jxPts(v) { return v + " pt" + (v > 1 ? "s" : ""); }
function jxPct(p) { return "+" + Math.round(p * 100) + "\u00a0%"; }
function jxSerieMoi() {
  try { const l = aventOuvertes().slice().sort((a, b) => a - b); let best = 0, cur = 0, prev = -9;
    l.forEach(n => { cur = n === prev + 1 ? cur + 1 : 1; prev = n; best = Math.max(best, cur); }); return best; } catch (e) { return 0; }
}
/** « 6 h 42 · 🎁 » (heure de Paris « hh:mm ») */
function jxHeure(h, jeu) { const m = /^(\d\d):(\d\d)/.exec(h || ""); return m ? +m[1] + " h " + m[2] + (JEUX_AVENT[jeu] ? " · " + JEUX_AVENT[jeu].ico : "") : ""; }
/** 📊 (03/12, Théo : « 1 + 2 c'est parfait ») les petites stats, sans surcharge :
 *  1. UNE carte « ⭐ Stat du jour » en vedette, en haut (la plus croustillante du jour, en grand, avec sa phrase entière ; voir jxVedette) ;
 *  2. les autres en petites tuiles, rangées en 3 familles (une rangée chacune, avec un petit titre ; 3 tuiles visibles, le reste en glissant de côté) :
 *     🏅 Exploits (🏃 bond du jour, 📈 plus belle progression, 🦉 record de nuit) · 🕐 Habitudes (⏱️ ton temps, 🌅 lève-tôt, 🌙 noctambule, 🔥 série, ✋ l'acharné, ⌛ le marathonien en temps dans La bande)
 *     · 🎁 La bande (🎮 parties, 👥 temps de la bande, puis ce que la bande a attrapé, jeu par jeu). Le temps de jeu : voir jxTemps. La vedette n'est jamais répétée dans les tuiles ; une famille vide disparaît.
 *  Une tuile = { k, ico, v (valeur courte), lab (petite étiquette), txt (phrase entière, montrée au toucher), fam, ved: { t, s } (ses deux lignes en vedette),
 *  tous: true si elle est la même pour tout le monde (seules celles-là peuvent passer en vedette) }.
 *  Toutes sont POSITIVES (un exploit, une habitude, ce que la bande a fait ensemble) : aucune ne rabaisse quelqu'un, ni en tuile ni en vedette. */
const JX_FAMILLES = [["exploits", "🏅", "Exploits"], ["habitudes", "🕐", "Habitudes"], ["bande", "🎁", "La bande"], ["jeux", "🎮", "Par jeu"]];   // 🎮 (Théo, 03/12) : une tuile par jeu, les plus récents d'abord
const JX_KPI = { k: "", plus: {} };   // plus : les familles dépliées (« Voir plus »)   // la tuile touchée (sa phrase reste affichée quand les stats se mettent à jour)
const jxFr = n => Number(n).toLocaleString("fr-FR").replace(/\u202f/g, "\u00a0"), jxPl = (n, m) => n + " " + m + (n > 1 ? "s" : "");
/** « 6 h 42 » à partir de « 06:42 » */
function jxHm(h) { return jxHeure(h).replace(/ · .*/, ""); }
/** la force d'un score, comparable d'un jeu à l'autre : le rapport au palier 🥈 du jeu (à l'envers pour les jeux « bas », plus petit = mieux) */
function jxForce(jeu, v) {
  const P = PALIERS_NOEL[jeu], J = JEUX_AVENT[jeu]; if (!P || !J || typeof v !== "number" || !isFinite(v) || v <= 0) return 0;
  return J.bas ? P[1] / v : v / P[1];
}
/** le jour du serveur (aaaammjj, le même pour tout le monde) et sa forme « aaaa-mm-jj » (celle de classements[jeu][i].depuis) */
function jxAuj(S) { const a = Number(S && S.aujourdhui) || aventNum(); return { n: a, d: String(a).replace(/^(\d{4})(\d\d)(\d\d)$/, "$1-$2-$3") }; }
/** l'indice d'« hier soir » dans la courbe des records (le dernier jour avant aujourd'hui), -1 s'il n'y en a pas */
function jxHierSoir(H, S) { if (!H) return -1; const auj = jxAuj(S).n; let iy = -1; H.jours.forEach((j, i) => { if (j < auj) iy = i; }); return iy; }
function jxTuiles(S, C, joues) {
  const T = [], A = j => JEUX_AVENT[j], dans = j => A(j) ? A(j).ico + " " + A(j).nom : "";
  // 🏅 Exploits
  { const b = jxBond(S, C, joues); if (b) T.push(b); }
  { let p = null; joues.forEach(j => C[j].forEach(x => { const v = jxProgression(A(j), x); if (v && (!p || v > p.v)) p = { v, nom: x.nom, jeu: j, x }; }));
    if (p) { const J = A(p.jeu); T.push({ k: "prog", ico: "📈", v: jxPct(p.v), lab: p.nom + " · " + J.ico, fam: "exploits", tous: true,
      txt: "📈 La plus belle progression : " + p.nom + ", de " + avFmt(J, p.x.premier) + " à " + avFmt(J, p.x.score) + " (" + jxPct(p.v) + ") à « " + J.nom + " » " + J.ico + ".",
      ved: { t: p.nom + " : " + jxPct(p.v) + " depuis son 1er score", s: dans(p.jeu) + " : de " + jxCourt(J, p.x.premier) + " à " + avFmt(J, p.x.score) } }); } }
  { const n = jxNuit(S, joues); if (n) { const J = A(n.jeu);
    T.push({ k: "nuit", ico: "🦉", v: "à " + jxHm(n.h), lab: n.nom, fam: "exploits", tous: true, nuit: n,
      txt: "🦉 Record de nuit : " + n.nom + ", " + avFmt(J, n.score) + " à " + jxHm(n.h) + " (« " + J.nom + " » " + J.ico + ", heure de Paris).",
      ved: { t: "Record de nuit : " + n.nom + ", " + avFmt(J, n.score) + " à " + jxHm(n.h), s: dans(n.jeu) + " · entre minuit et 5 h" } }); } }
  // 🕐 Habitudes
  { const H = S.heures && typeof S.heures === "object" ? S.heures : null, hm = h => { const m = /^(\d\d):(\d\d)/.exec(h || ""); return m ? ((+m[1] + 19) % 24) * 60 + +m[2] : null; };   // journée de 5 h à 5 h, comme le serveur (V132)
    if (H) { let tot = null, tard = null;
      Object.keys(H).forEach(n => { const o = H[n] || {}, a = hm(o.tot), b = hm(o.tard); if (a !== null && (!tot || a < tot.v)) tot = { v: a, nom: n, h: o.tot, jeu: o.totJeu }; if (b !== null && (!tard || b > tard.v)) tard = { v: b, nom: n, h: o.tard, jeu: o.tardJeu }; });
      const jeu = x => A(x.jeu) ? " à « " + A(x.jeu).nom + " » " + A(x.jeu).ico : "";
      if (tot) T.push({ k: "tot", ico: "🌅", v: "à " + jxHm(tot.h), lab: tot.nom, fam: "habitudes", tous: true, txt: "🌅 Le lève-tôt : " + tot.nom + ", un record à " + jxHm(tot.h) + jeu(tot) + " (heure de Paris).",
        ved: { t: tot.nom + ", le lève-tôt : un record à " + jxHm(tot.h), s: dans(tot.jeu) || "heure de Paris" } });
      const nuitOk = !!jxNuit(S, joues), dansLaNuit = tard && /^0[0-4]:/.test(tard.h || "");   // (relecture jeu-joueur) 🌙 à 1 h 20 à côté de 🦉 à 1 h 05 : on les confondait → 🌙 seulement s'il n'est pas déjà « la nuit »
      if (tard && !(dansLaNuit && nuitOk)) T.push({ k: "tard", ico: "🌙", v: "à " + jxHm(tard.h), lab: tard.nom, fam: "habitudes", tous: true, txt: "🌙 Le noctambule : " + tard.nom + ", un record à " + jxHm(tard.h) + jeu(tard) + " (heure de Paris).",
        ved: { t: tard.nom + ", le noctambule : un record à " + jxHm(tard.h), s: dans(tard.jeu) || "heure de Paris" } }); } }
  { const se = S.series && typeof S.series === "object" ? Object.keys(S.series).map(n => ({ nom: n, n: Math.floor(Number(S.series[n])) || 0 })).sort((a, b) => b.n - a.n)[0] : null;
    if (se && se.n) T.push({ k: "serie", ico: "🔥", v: jxPl(se.n, "jour"), lab: se.nom, fam: "habitudes", tous: true, txt: "🔥 La plus longue série : " + se.nom + ", " + jxPl(se.n, "jour") + " d'affilée avec la case ouverte le jour même.",
      ved: { t: se.nom + " : " + jxPl(se.n, "jour") + " d'affilée", s: "la case du calendrier ouverte le jour même, sans en rater une" } });
    else { const m = jxSerieMoi(); if (m) T.push({ k: "serie", ico: "🔥", v: jxPl(m, "jour"), lab: "ta série", fam: "habitudes", tous: false, txt: "🔥 Ta série : " + jxPl(m, "jour") + " d'affilée avec la case ouverte le jour même." }); } }   // la mienne : jamais en vedette (pas la même pour tous)
  const TP = jxTemps(S);
  if (TP) { const i = T.findIndex(t => t.fam === "habitudes"); T.splice(i < 0 ? T.length : i, 0, ...[TP.moi].filter(Boolean)); }   // ⏱️ en tête des habitudes (visible sans glisser)
  { let a = null; joues.forEach(j => C[j].forEach(x => { if (x.essais && (!a || x.essais > a.n)) a = { n: x.essais, nom: x.nom, jeu: j }; }));
    if (a) T.push({ k: "acharne", ico: "✋", v: jxPl(a.n, "essai"), lab: a.nom, fam: "exploits", tous: true, txt: "✋ L'acharné : " + a.nom + ", " + jxPl(a.n, "essai") + " à « " + A(a.jeu).nom + " » " + A(a.jeu).ico + ".",
      ved: { t: a.nom + ", l'acharné : " + jxPl(a.n, "essai"), s: dans(a.jeu) } }); }
  // 👑 (Théo, 04/12 : une 4e tuile) le roi des jeux : qui est 1er du plus de jeux (au moins 2 jeux vus ; à égalité, les deux noms, au-delà rien)
  if (joues.length > 1) { const n1 = {}; joues.forEach(j => { const x = (C[j] || [])[0]; if (x && x.nom) n1[x.nom] = (n1[x.nom] || 0) + 1; });
    const L = Object.keys(n1).sort((a, b) => n1[b] - n1[a]), m = L.length ? n1[L[0]] : 0, tete = L.filter(n => n1[n] === m);
    if (m > 1 && tete.length <= 2) { const qui = tete.join(" et "), de = jxPl(m, "jeu").replace(/jeus$/, "jeux");
      T.push({ k: "roi", ico: "👑", v: m + " × 1er", lab: qui, fam: "exploits", tous: true,
        txt: "👑 Le roi des jeux : " + qui + (tete.length > 1 ? ", 1ers chacun de " : ", 1er de ") + de + " sur " + joues.length + ".",
        ved: { t: qui + (tete.length > 1 ? " : 1ers chacun de " : " : 1er de ") + de, s: "sur les " + joues.length + " jeux de Noël déjà ouverts" } }); } }
  // 🎁 La bande
  const parties = joues.reduce((s, j) => s + C[j].reduce((t, x) => t + (x.essais || 0), 0), 0);
  T.push({ k: "parties", ico: "🎮", v: jxFr(parties), lab: "partie" + (parties > 1 ? "s" : ""), fam: "bande", tous: parties > 0, txt: "🎮 La bande a joué " + jxFr(parties) + " partie" + (parties > 1 ? "s" : "") + " en tout, tous jeux confondus.",
    ved: { t: "La bande a joué " + jxFr(parties) + " partie" + (parties > 1 ? "s" : ""), s: "tous jeux confondus, depuis le 1er décembre" } });
  if (TP) [TP.bande, TP.acharne].filter(Boolean).forEach(t => T.push(t));
  // 🥇 (Théo, 04/12) les médailles d'or de la bande : chaque record qui atteint le palier 🥇 de son jeu (un par joueur et par jeu)
  { let o = 0; joues.forEach(j => { const P = PALIERS_NOEL[j], J = A(j); if (!P || !J) return; C[j].forEach(x => { if (typeof x.score === "number" && x.score > 0 && (J.bas ? x.score <= P[2] : x.score >= P[2])) o++; }); });
    if (o) T.push({ k: "or", ico: "🥇", v: jxFr(o), lab: "médaille" + (o > 1 ? "s" : "") + " d'or", fam: "bande", tous: true,
      txt: "🥇 La bande a décroché " + jxFr(o) + " médaille" + (o > 1 ? "s" : "") + " d'or en tout (un record au palier 🥇, par joueur et par jeu).",
      ved: { t: "La bande a décroché " + jxFr(o) + " médaille" + (o > 1 ? "s" : "") + " d'or", s: "un record au palier 🥇, par joueur et par jeu" } }); }   // 👥 le temps de toute la bande puis ⌛ le marathonien, juste après les parties
  // 🎮 Par jeu (Théo, 03/12) : une tuile par jeu, le plus récent d'abord ; ce que la bande a attrapé (chacun à son record), ou le meilleur temps pour un jeu chronométré
  const G = S.groupe && S.groupe.attrapes;
  joues.slice().reverse().forEach(j => { const J = A(j); if (!J) return;
    if (J.bas) { const x = (C[j] || [])[0]; if (x && typeof x.score === "number") T.push({ k: "r-" + j, ico: J.ico, v: avFmt(J, x.score), lab: x.nom, fam: "jeux", tous: true,
      txt: J.ico + " « " + J.nom + " » : le meilleur temps est à " + x.nom + ", " + avFmt(J, x.score) + "." }); return; }
    if (!G || !(Number(G[j]) > 0)) return;
    T.push({ k: "g-" + j, ico: J.ico, v: jxFr(G[j]), lab: J.unite, fam: "jeux", tous: true, txt: J.ico + " La bande, tous ensemble : " + jxFr(G[j]) + " " + J.unite + " à « " + J.nom + " ».",
      ved: { t: "La bande, tous ensemble : " + jxFr(G[j]) + " " + J.unite, s: dans(j) + ", chacun à son record" } }); });
  // 🎯 (Théo, 04/12) du premier coup : le meilleur score fait dès sa toute première partie (mesuré au palier 🥈 de chaque jeu, comme 🦉), le talent plutôt que l'acharnement
  { let b = null; joues.forEach(j => C[j].forEach(x => { const f = jxForce(j, Number(x.premier)); if (f > 0 && (!b || f > b.f)) b = { f, nom: x.nom, jeu: j, v: Number(x.premier) }; }));
    if (b) { const J = A(b.jeu); T.push({ k: "premier", ico: "🎯", v: J.court ? J.court(b.v) : jxCourt(J, b.v), lab: b.nom + " · " + J.ico, fam: "exploits", tous: true,
      txt: "🎯 Du premier coup : " + b.nom + ", " + avFmt(J, b.v) + " dès sa toute première partie à « " + J.nom + " » " + J.ico + ".",
      ved: { t: b.nom + ", du premier coup : " + avFmt(J, b.v), s: dans(b.jeu) + " · dès sa toute première partie" } }); } }
  // 🔁 (Théo, 04/12) le jeu qui accroche : le plus de parties par joueur (en moyenne, parmi ceux qui y ont joué ; au moins 2 jeux vus)
  if (joues.length > 1) { let b = null; joues.forEach(j => { const L = C[j].filter(x => x.essais > 0); if (!L.length) return; const m = L.reduce((t, x) => t + x.essais, 0) / L.length; if (!b || m > b.m) b = { m, jeu: j }; });
    if (b && b.m >= 2) { const J = A(b.jeu), m = Math.round(b.m); T.push({ k: "accroche", ico: J.ico, v: jxPl(m, "partie"), lab: "par joueur", fam: "bande", tous: true,
      txt: "🔁 Le jeu qui accroche : « " + J.nom + " » " + J.ico + ", " + jxPl(m, "partie") + " par joueur en moyenne.",
      ved: { t: "Le jeu qui accroche : " + J.nom, s: J.ico + " " + jxPl(m, "partie") + " par joueur en moyenne" } }); } }
  // (Théo, 04/12) l'ordre dans chaque rangée : les plus parlantes d'abord (4 au plus s'affichent) ; ⌛ le marathonien passe dans 🕐 Habitudes
  T.forEach(t => { if (t.k === "t-acharne") t.fam = "habitudes"; });
  const ORDRE = ["bond", "prog", "premier", "roi", "nuit", "acharne", "t-moi", "tot", "serie", "t-acharne", "tard", "parties", "t-bande", "accroche", "or"], rg = t => { const i = ORDRE.indexOf(t.k); return i < 0 ? 99 : i; };
  return T.map((t, i) => ({ t, i })).sort((a, b) => rg(a.t) - rg(b.t) || a.i - b.i).map(x => x.t);
}
/** ⏱️ une durée en français, à la minute : « 45 min », « 1 h », « 2 h 14 », « moins d'1 min » (espaces insécables) */
function jxDuree(s) {
  const m = Math.round((Number(s) || 0) / 60), N = "\u00a0"; if (m < 1) return "moins" + N + "d'1" + N + "min";
  if (m < 60) return m + N + "min";
  const h = Math.floor(m / 60), r = m % 60; return jxFr(h) + N + "h" + (r ? N + String(r).padStart(2, "0") : "");
}
/** ⏱️ le temps de jeu de l'Avent ce mois-ci (03/12, Théo : 3 tuiles validées), d'après tempsJeuAvent() (js/10-avent.js : mesuré + estimé, + mes parties en attente) :
 *  ⏱️ « Ton temps » (habitudes, le mien : jamais en vedette) · 👥 « La bande » (le temps de tous, « à vous 5 ») · ⌛ « Le marathonien » (le plus de temps, dans La bande).
 *  (Théo, 03/12) le chiffre tout court, même quand une part est estimée (parties d'avant la mesure) : ni « ≈ » ni mention. Jamais un montant : seulement du temps.
 *  Rend { moi, bande, acharne } (chacun une tuile ou null), ou null s'il n'y a aucun temps. */
function jxTemps(S) {
  try {
    if (typeof tempsJeuAvent !== "function") return null;
    const R = tempsJeuAvent(S), app = () => "", note = () => "";   // (Théo, 03/12) plus de « ≈ » ni de mention « estimée » : le chiffre tout court, c'est plus clair
    if (!R || !(R.bande > 0)) return null;
    const noms = {}; [S && S.temps, S && S.tempsEstime].forEach(T => { if (T && typeof T === "object") Object.keys(T).forEach(j => { const J = T[j]; if (JEUX_AVENT[j] && J && typeof J === "object") Object.keys(J).forEach(n => { if (Number(J[n]) > 0) noms[n] = 1; }); }); });
    if (R.moi.total > 0) { const mo = jxNom(); if (mo) noms[mo] = 1; }
    const nb = Object.keys(noms).length, M = R.moi, B = R.bande, A = R.acharne;
    const vous = nb > 1 ? "à vous " + nb : "en tout";
    return {
      moi: M.total > 0 ? { k: "t-moi", ico: "⏱️", v: app(M.estime) + jxDuree(M.total), lab: "ton temps", fam: "habitudes", tous: false,
        txt: "⏱️ Ton temps de jeu ce mois-ci : " + app(M.estime) + jxDuree(M.total) + ", tous jeux de Noël confondus" + note(M.estime) + "." } : null,
      bande: { k: "t-bande", ico: "👥", v: app(R.bandeEstime) + jxDuree(B), lab: vous, fam: "bande", tous: true,
        txt: "👥 La bande a joué " + app(R.bandeEstime) + jxDuree(B) + " " + vous + " ce mois-ci, tous jeux de Noël confondus" + note(R.bandeEstime) + "." },
      acharne: A && A.total > 0 ? { k: "t-acharne", ico: "⌛", v: app(A.estime) + jxDuree(A.total), lab: A.nom, fam: "bande", tous: true,
        txt: "⌛ Le marathonien : " + A.nom + ", " + app(A.estime) + jxDuree(A.total) + " de jeu ce mois-ci" + note(A.estime) + "." } : null };
  } catch (e) { return null; }
}
/** 🦉 le record de nuit (serveur V132 : nuit { jeu: { nom, score, h } }, le meilleur record fait entre 0 h et 4 h 59, heure de Paris, jeu par jeu) :
 *  le plus impressionnant des jeux vus, mesuré au palier 🥈 de chaque jeu (jxForce), puisque les jeux ne se comparent pas entre eux ; à égalité, l'ordre des jeux */
function jxNuit(S, joues) {
  const N = S && S.nuit && typeof S.nuit === "object" ? S.nuit : null; if (!N) return null;
  let b = null;
  joues.forEach(j => { const o = N[j]; if (!o || typeof o.nom !== "string" || !o.nom || !/^\d\d:\d\d/.test(o.h || "")) return;
    const sc = Number(o.score), f = jxForce(j, sc); if (f > 0 && (!b || f > b.f)) b = { jeu: j, nom: o.nom, score: sc, h: o.h, f }; });
  return b;
}
/** 🏃 le plus gros bond du jour (03/12, Théo) : le record qui a le plus progressé AUJOURD'HUI (heure de Paris, jour du serveur), en % de son record d'hier soir.
 *  Choix : un seul jeu et un seul écart, comparable d'un jeu à l'autre (les jeux à temps comptent à l'envers) ; un tout premier score n'est pas un bond.
 *  Hier soir = la courbe du record (historique du serveur) ; aujourd'hui = le classement en direct. Les places gagnées sont dites en plus, dans la phrase. */
function jxBond(S, C, joues) {
  try {
    const H = jxHistoCourant(); if (!H || aventFige()) return null;
    const iy = jxHierSoir(H, S); if (iy < 0) return null;
    let b = null;
    joues.forEach(j => { const J = JEUX_AVENT[j], hs = H.jeux[j] && H.jeux[j].s; if (!hs) return;
      C[j].forEach((x, k) => { const av = hs[x.nom] && hs[x.nom][iy]; if (typeof av !== "number" || !av || av === x.score) return;
        const p = J.bas ? (av - x.score) / av : (x.score - av) / av; if (!(p > 0) || (b && p <= b.p)) return;
        // sa place d'hier soir : à score égal, le premier arrivé devant (le jour où chacun a atteint ce score) ; arrivés le même jour : on ne sait pas, il passe devant
        // (relecture jeu-arbitre : jamais annoncer une place gagnée qui n'a pas eu lieu)
        const depuis = n => { let d = iy; while (d > 0 && hs[n][d - 1] === hs[n][iy]) d--; return d; };
        const r0 = Object.keys(hs).filter(n => n !== x.nom && typeof hs[n][iy] === "number" && ((J.bas ? hs[n][iy] < av : hs[n][iy] > av) || (hs[n][iy] === av && depuis(n) < depuis(x.nom)))).length;
        b = { p, nom: x.nom, jeu: j, av, ap: x.score, de: r0 + 1, a: k + 1 }; }); });
    if (!b) return null;
    const J = JEUX_AVENT[b.jeu], pl = b.de - b.a, place = r => r === 1 ? "1er" : r + "e", places = pl > 0 ? pl + " place" + (pl > 1 ? "s" : "") + " gagnée" + (pl > 1 ? "s" : "") : "";
    return { k: "bond", ico: "🏃", v: jxPct(b.p), lab: b.nom + " · auj.", fam: "exploits", tous: true, bond: b,
      txt: "🏃 Le plus gros bond du jour : " + b.nom + ", de " + avFmt(J, b.av) + " à " + avFmt(J, b.ap) + " (" + jxPct(b.p) + ") à « " + J.nom + " » " + J.ico + (places ? ", " + places + " (" + place(b.de) + " → " + place(b.a) + ")" : "") + ".",
      ved: { t: b.nom + " : record " + jxPct(b.p) + " aujourd'hui", s: J.ico + " " + J.nom + " : de " + jxCourt(J, b.av) + " à " + avFmt(J, b.ap) + (places ? " · " + places : "") } };
  } catch (e) { return null; }
}
/** ⭐ LA STAT DU JOUR (03/12, Théo). Règle simple et déterministe : elle ne dépend QUE de ce que le serveur envoie à tous (jamais du joueur qui regarde,
 *  ni de l'heure de l'appareil, ni du hasard) : le même jour, tout le monde voit la même, et elle ne change dans la journée que si un événement du jour arrive.
 *  1. 🦉 un record battu CETTE NUIT (entre 0 h et 4 h 59 aujourd'hui, heure de Paris : classements[jeu][i].depuis) : « Devlin a battu son record à 1 h 47 cette nuit » ;
 *     s'il y en a plusieurs, le plus fort au palier 🥈 de son jeu (jxForce), à égalité l'ordre des jeux (le plus rare et le plus drôle passe devant) ;
 *  2. 🏃 sinon, le plus gros bond du jour (jxBond) ;
 *  3. 🥇 sinon, un nouveau 1er aujourd'hui : un jeu dont le 1er a fait son record aujourd'hui et ne menait pas hier soir (courbe du record ; un jeu tout neuf compte) ;
 *     s'il y en a plusieurs, le plus fort au palier 🥈 ;
 *  4. à défaut d'événement du jour, une stat du mois qui TOURNE chaque jour : dans l'ordre fixe JX_TOURNE, on part du rang (jour du mois modulo la longueur)
 *     et on prend la première qui existe et qui est la même pour tous (« 🎮 0 partie » et « ta série » ne comptent pas).
 *  Jamais une stat négative : seules des stats positives (exploits, habitudes, ce que la bande a fait) peuvent passer en vedette.
 *  Rend { k, ico, t, s, cache: [clés des tuiles à ne pas répéter] } ou null (rien du tout à montrer). */
const JX_TOURNE = ["nuit", "prog", "serie", "tot", "tard", "acharne", "bande", "parties", "roi", "or", "premier", "accroche"];   // 👑 🥇 (04/12) ajoutés à la fin : l'ordre des autres jours ne bouge pas
function jxVedette(S, C, joues, T) {
  try {
    const A = jxAuj(S), H = jxHistoCourant(), de = t => ({ k: t.k, ico: t.ico, t: t.ved.t, s: t.ved.s, cache: [t.k] });
    // 1 · 🦉 un record battu cette nuit
    if (!aventFige()) { let n = null;
      joues.forEach(j => C[j].forEach(x => { const m = /^(\d{4}-\d\d-\d\d) (\d\d):(\d\d)/.exec(x.depuis || ""); if (!m || m[1] !== A.d || +m[2] >= 5) return;
        const f = jxForce(j, x.score); if (!n || f > n.f) n = { jeu: j, nom: x.nom, score: x.score, h: m[2] + ":" + m[3], f }; }));
      if (n) { const J = JEUX_AVENT[n.jeu], b = T.find(t => t.k === "bond"), nt = T.find(t => t.k === "nuit"), cache = [];
        const memeBond = b && b.bond.nom === n.nom && b.bond.jeu === n.jeu; if (memeBond) cache.push("bond");
        if (nt && nt.nuit.nom === n.nom && nt.nuit.jeu === n.jeu && nt.nuit.score === n.score) cache.push("nuit");
        return { k: "cette-nuit", ico: "🦉", t: n.nom + " a battu son record à " + jxHm(n.h) + " cette nuit", s: J.ico + " " + J.nom + " : " + avFmt(J, n.score) + (memeBond ? " · " + b.v : ""), cache }; } }
    // 2 · 🏃 le plus gros bond du jour
    { const b = T.find(t => t.k === "bond"); if (b) return de(b); }
    // 3 · 🥇 un nouveau 1er aujourd'hui (il faut la courbe du record pour savoir qui menait hier soir)
    if (H && !aventFige()) { const iy = jxHierSoir(H, S); let p = null;
      joues.forEach(j => { const l = C[j], x = l[0]; if (!x || typeof x.depuis !== "string" || x.depuis.slice(0, 10) !== A.d || (l[1] && l[1].score === x.score)) return;
        const J = JEUX_AVENT[j], hs = H.jeux[j] && H.jeux[j].s; let hier = null;
        if (hs && iy >= 0) Object.keys(hs).forEach(nom => { const v = hs[nom][iy]; if (typeof v === "number" && (!hier || (J.bas ? v < hier.v : v > hier.v))) hier = { nom, v }; });
        if (hier && hier.nom === x.nom) return;
        const f = jxForce(j, x.score); if (!p || f > p.f) p = { jeu: j, nom: x.nom, score: x.score, f, neuf: !hier }; });
      if (p) { const J = JEUX_AVENT[p.jeu]; return { k: "premier", ico: "🥇", t: p.nom + " prend la tête aujourd'hui", s: J.ico + " " + J.nom + " : " + avFmt(J, p.score) + (p.neuf ? " · 1er jour de ce jeu" : ""), cache: [] }; } }
    // 4 · une stat du mois, qui tourne chaque jour
    const ok = T.filter(t => t.tous && t.ved), L = JX_TOURNE.length, d0 = A.n % 100;
    for (let i = 0; i < L; i++) { const k = JX_TOURNE[(d0 + i) % L], t = k === "bande" ? ok.find(x => /^g-/.test(x.k)) : ok.find(x => x.k === k); if (t) return de(t); }
    return null;
  } catch (e) { return null; }
}
/** ⭐ la carte en vedette : toujours là (même taille), même en attendant le serveur */
function htmlVedette(V, attente) {
  if (!V) return '<div class="jx-ved vide" data-jxb="vedette"><span class="jx-ved-i" aria-hidden="true">⭐</span><span class="jx-ved-c"><small class="jx-ved-l">Stat du jour</small><b class="jx-ved-t">' + esc(attente || "La stat du jour arrive avec les premières parties.") + '</b><small class="jx-ved-s">&nbsp;</small></span></div>';
  return '<div class="jx-ved" data-jxb="vedette" data-jxv="' + esc(V.k) + '" role="group" aria-label="' + esc("Stat du jour : " + V.t + (V.s ? ". " + V.s : "")) + '"><span class="jx-ved-i" aria-hidden="true">' + V.ico + "</span>" +
    '<span class="jx-ved-c" aria-hidden="true"><small class="jx-ved-l">⭐ Stat du jour</small><b class="jx-ved-t">' + esc(V.t) + '</b><small class="jx-ved-s">' + esc(V.s || "") + "</small></span></div>";
}
/** les 3 familles de tuiles (une rangée chacune) et la phrase entière de la tuile touchée ; att = la place gardée en attendant le serveur (3 rangées vides).
 *  (Théo, 03/12 : « c'est chiant de pas avoir tout d'un coup sans défiler ») plus de glissement de côté : chaque rangée montre TOUTES ses tuiles, plus petites
 *  (5 au plus par rangée) ; au-delà de 5, les 4 premières + une tuile « ➕ N autres » dont la phrase donne le reste. */
const JX_PAR_RANG = 4;   // (Théo, 03/12) 4 tuiles par rangée, plus grandes ; au-delà, « Voir plus » déplie la famille (et « Réduire » la replie)
function htmlTuilesJeux(T, att, plusPartout) {
  // (Théo, 04/12) 4 tuiles au plus par rangée ; seul 🎮 Par jeu a « Voir plus » (les autres familles gardent leurs 4 premières, le reste attend en réserve)
  // 📊 (05/12/2026) plusPartout : les stats 2027 (js/20-saison-jeux.js) ont « Voir plus » dans chaque famille
  const rangs = JX_FAMILLES.map(F => { const tout = T.filter(t => t.fam === F[0]).slice(0, F[0] === "jeux" || plusPartout ? 99 : JX_PAR_RANG), ouv = !!JX_KPI.plus[F[0]];
    return { F, L: ouv ? tout : tout.slice(0, JX_PAR_RANG), n: tout.length, ouv }; });
  const sel = rangs.reduce((a, r) => a || r.L.find(t => t.k === JX_KPI.k), null);
  const fams = rangs.map(({ F, L, n, ouv }) => { if (!L.length && !att) return "";
    const plus = n > JX_PAR_RANG ? '<button type="button" class="jx-kvoir" data-jx-plus="' + F[0] + '" aria-expanded="' + ouv + '">' + (ouv ? "Réduire ▴" : "Voir " + (n - JX_PAR_RANG > 1 ? "les " + (n - JX_PAR_RANG) + " autres" : "l'autre") + " ▾") + "</button>" : "";
    return '<div class="jx-fam" data-jxb="fam-' + F[0] + '"><h5 class="jx-fh"><span aria-hidden="true">' + F[1] + "</span> " + F[2] + plus + "</h5>" +
      '<div class="jx-kpis' + (att ? " jx-kpi-att" : "") + '" role="group" aria-label="' + esc(F[2]) + '">' +
      L.map(t => '<button type="button" class="jx-k" data-jxk="' + esc(t.k) + '" aria-pressed="' + (sel === t) + '" aria-label="' + esc(t.txt) + '"><i aria-hidden="true">' + t.ico + "</i><b>" + esc(t.v) + "</b><small>" + esc(t.lab) + "</small></button>").join("") + "</div></div>"; }).join("");
  return '<div class="jx-kpi" data-jxb="kpi" data-jxp>' + fams + '<p class="jx-kpi-t" data-jxb="kpi-t" aria-live="polite">' + (att ? "&nbsp;" : sel ? esc(sel.txt) : "Touche une tuile pour la phrase entière.") + "</p></div>";
}
/** 🧮 ce que montrent Classement et Stats : les classements de chaque jeu vu (serveur + mon record de l'appareil), ou un texte d'attente */
function jxDonnees() {
  const S = typeof aventVu === "function" ? aventVu() : null, jeux = jxJeuxVus(), moi = jxNom();
  if (!S) return { attente: "⏳ Les scores de la bande arrivent…" };
  if (!jeux.length) return { attente: "Les stats arrivent avec le premier jeu du calendrier." };
  const C = {}; jeux.forEach(j => { const brut = S.classements && Array.isArray(S.classements[j]) ? S.classements[j] : [];   // + les champs facultatifs du serveur (depuis, premier)
    C[j] = classementJeuAvent(j).map(x => { const b = brut.find(z => z && z.nom === x.nom && Number(z.score) === x.score) || {};
      return Object.assign({}, x, typeof b.depuis === "string" ? { depuis: b.depuis } : {}, isFinite(Number(b.premier)) && b.premier !== null && b.premier !== undefined ? { premier: Number(b.premier) } : {}); }); });
  return { S, jeux, moi, C, joues: jeux.filter(j => C[j].length) };
}
/** le contenu du sous-onglet choisi (la section .jx-stats ; vide pour 🎮 Jouer, dont les blocs vivent à côté) */
function htmlJeuxOnglet() {
  const o = jxOnglet();
  if (o === "classement") return JX_ARCHV.on ? '<button type="button" class="jx-retour" data-jx-archv="0">‹ Retour au classement</button>' + htmlArchivesJeux() : (typeof htmlClassementOnglet === "function" ? htmlClassementOnglet() : htmlClassementJeux()) +   /* 🏆 (Théo, 15/12/2026) votes en haut pendant leurs dates, puis le classement compétitif (variante C), js/37-classement-jeux.js */   /* v22.08 : 🎮 la saison 2027 en haut ; en 2027, le roi de Noël est dans 📜 Mois passés */ /* 📜 « Mois passés » retiré (Théo, 15/12/2026 : « tu peux l'enlever carrément ») : chaque mois et Noël 2026 se choisissent dans le sélecteur du classement */ (typeof htmlLienCartesPostales === "function" ? htmlLienCartesPostales() : "");   // 📸 le lien discret vers les cartes postales (avant dans 📊 Stats)
  if (o === "objets") return htmlObjetsJeux();
  return "";
}
function jxTete(t, s) { return '<div class="jx-sh" data-jxb="tete"><b>' + t + "</b><small>" + s + "</small></div>"; }
const JX_NB = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });
function jxNombre(v) { return JX_NB.format(v); }
const JX_REGLES = { v: false };   // les règles du roi dépliées (le « ? »)
/* ---------- 🔁⏱️ (Théo, 06/12/2026) ESSAIS ET TEMPS DE JEU dans les classements des jeux (Noël 2026 et saison 2027) ----------
   · sous chaque nom, une petite ligne grise « 🔁 412 · ⏱️ 3 h 10 » (essais, temps de jeu cumulé) ; une 🔥 au(x) joueur(s) qui a (ont) le plus d'essais (aucune à 0) ;
   · « Qui mène chaque jeu » : la page fermée ne change pas ; toucher un jeu ouvre un petit tiroir (essais et temps de chacun sur CE jeu), retoucher le ferme.
   Données : le serveur (Essais.js : essais et secondes de jeu par jeu et par pilote ; Avent.js op « etat » : classements[].essais, temps, tempsEstime ;
   JeuxSaison.js action « jeux » : stats[aaaamm].jeux[].ess / tps). Jamais un montant : des essais et des durées. Test : outils-tests/tessais-temps.js */
const JX_TIR = {};   // les tiroirs ouverts (clé → true) ; tous fermés à l'ouverture
/** « 🔁 412 · ⏱️ 3 h 10 » ; "" s'il n'y a ni essai ni temps */
function jxEssTps(e, t) { e = Math.floor(Number(e)) || 0; t = Number(t) || 0; return [e > 0 ? "🔁\u00a0" + jxFr(e) : "", t > 0 ? "⏱️\u00a0" + jxDuree(t) : ""].filter(Boolean).join(" · "); }
function htmlEssTps(e, t) { const x = jxEssTps(e, t); return x ? '<small class="jx-et">' + esc(x) + "</small>" : ""; }
/** les noms à 🔥 : le plus d'essais (> 0) ; à égalité, tous les ex aequo */
function jxFeux(E) { const m = Object.keys(E || {}).reduce((a, n) => Math.max(a, Number(E[n]) || 0), 0); return m > 0 ? Object.keys(E).filter(n => (Number(E[n]) || 0) === m) : []; }
const JX_FEU = ' <span class="jx-feu" role="img" aria-label="le plus d\'essais" title="le plus d\'essais">🔥</span>';
/** additionne { nom: v } dans o */
function jxAjoute(o, x) { Object.keys(x || {}).forEach(n => { const v = Number(x[n]); if (isFinite(v) && v > 0) o[n] = (o[n] || 0) + v; }); return o; }
/** le tiroir d'un jeu : chaque joueur (le plus d'essais d'abord), ses essais et son temps sur ce jeu */
function htmlTiroir(cle, ess, tps, moi) {
  const noms = Object.keys(Object.assign({}, ess, tps)).filter(n => (Number(ess[n]) || 0) > 0 || (Number(tps[n]) || 0) > 0)
    .sort((a, b) => (ess[b] || 0) - (ess[a] || 0) || (tps[b] || 0) - (tps[a] || 0) || a.localeCompare(b));
  const L = noms.map(n => '<li' + (n === moi ? ' class="moi"' : "") + '><span class="jx-tn">' + esc(n) + (n === moi ? '<span class="sr"> (toi)</span>' : "") + "</span><small>" + esc(jxEssTps(ess[n], tps[n])) + "</small></li>").join("");
  return '<div class="jx-tir" id="jx-tir-' + esc(cle) + '"><div class="jx-tir-i"><ul class="jx-tl">' + (L || '<li class="jx-vide">Pas encore d\'essai compté.</li>') + "</ul></div></div>";
}
/** un jeu « à tiroir » : le contenu de la ligne tel quel (rien ne change fermé), un bouton invisible par-dessus, le tiroir dessous une fois ouvert */
function htmlJeuTiroir(cle, nom, dedans, ess, tps, moi) {
  const ouv = !!JX_TIR[cle];
  return '<li class="jx-mn jx-tirable' + (ouv ? " ouvert" : "") + '"><button type="button" class="jx-tb" data-jx-tir="' + esc(cle) + '" aria-expanded="' + ouv + '" aria-controls="jx-tir-' + esc(cle) + '" aria-label="' + esc((ouv ? "Fermer" : "Voir") + " les essais et le temps de chacun à « " + nom + " »") + '"></button>' +
    dedans.replace(/<\/span>$/, (ouv ? htmlTiroir(cle, ess || {}, tps || {}, moi) : "") + "</span>") + "</li>";
}
/** un toucher sur un jeu : son tiroir s'ouvre ou se ferme (en douceur, sauf « réduire les animations ») */
function jxTirBasculer(b, refaire) {
  const k = b.dataset.jxTir, ouv = !!JX_TIR[k], fin = () => { if (ouv) delete JX_TIR[k]; else JX_TIR[k] = true; refaire('[data-jx-tir="' + k + '"]'); };
  let calme = reduit; try { calme = calme || document.documentElement.classList.contains("reduit"); } catch (e) { }
  const t = ouv && !calme ? b.parentNode.querySelector(".jx-tir") : null;
  if (t) { t.classList.add("part"); setTimeout(fin, 160); } else fin();
}
/* ---------- 🏆 Classement : le roi aux points, puis qui mène chaque jeu (et la médaille de chacun) ---------- */
function htmlClassementJeux() {
  const X = jxDonnees(), tete = jxTete("🏆 Le classement des jeux de Noël", (aventFige() ? "résultat final" : "en direct") + " · seulement des scores de jeu");
  if (X.attente) return tete + '<p class="jx-vide" data-jxb="att">' + X.attente + "</p>";
  const { C, joues, moi } = X, R = jxRoiPoints(), MED = ["🥇", "🥈", "🥉"], fige = aventFige(), ri = R.findIndex(x => x.nom === moi);
  // 🔁⏱️ essais (tous les jeux de Noël vus, jeux bonus compris) et temps de jeu (mesuré + estimé, comme les tuiles ⏱️) de chacun
  const TJ = jxTempsNoel(X.S), ESS = {}; Object.keys(C).concat(jxBonusVus()).forEach(j => (C[j] || classementJeuAvent(j)).forEach(x => { if (x.essais > 0) ESS[x.nom] = (ESS[x.nom] || 0) + x.essais; }));
  const FEU = jxFeux(ESS);
  const roiF = fige ? aventRoiNoel() || (R[0] && R[0].pts ? R[0].nom : null) : null;
  const roi = '<div class="jx-bloc jx-roi" data-jxb="roi"><div class="jx-rh4"><h4 tabindex="-1">🎅 Le roi des jeux de Noël <small>aux points · ' + (fige ? "résultat final" : "en direct, figé le 24 décembre à 23 h 59") + '</small></h4>' +
    '<button type="button" class="jx-q" data-jx-regles aria-expanded="' + JX_REGLES.v + '" aria-controls="jx-regles" aria-label="Les règles du roi">?</button></div><ol class="jx-l">' +
    R.map((x, k) => '<li class="' + (x.nom === moi ? "moi" : "") + (x.jeux ? "" : " zero") + '"><span class="jx-p">' + (x.jeux ? MED[k] || k + 1 + "e" : "–") + '</span><span class="jx-n">' + esc(x.nom) + (x.nom === moi ? '<span class="sr"> (toi)</span>' : "") + (roiF && x.nom === roiF ? " 🎅" : "") + (FEU.indexOf(x.nom) >= 0 ? JX_FEU : "") + htmlEssTps(ESS[x.nom], TJ.tous[x.nom]) +
      '</span><b class="jx-v">' + jxPts(x.pts) + "</b><small class=\"jx-e\">" + (x.or ? "⭐ " + x.or : "") + "</small></li>").join("") + "</ol>" +
    // ✂️ Théo, 16/12/2026 : plus de ligne « 5·3·2·1 pts par jeu · égalité : … » (la règle reste derrière le « ? » et dans 📖 Règles)
    (jxStatsOn() ? '<button type="button" class="jx-vcourbe" data-jx-courbe>📈 Voir la course au roi, jour par jour <span aria-hidden="true">›</span></button>' : "") +   // 📈 (03/12, Théo) le lien vers la courbe (📊 Stats)

    '<div class="jx-regles" id="jx-regles"' + (JX_REGLES.v ? "" : " hidden") + '><small class="jx-note">Par jeu : 1er 5 pts · 2e 3 · 3e 2 · 4e 1. À égalité : le plus de ⭐, puis de 2es, de 3es, de 4es places, puis le premier arrivé à son dernier record. Seuls les jeux des cases ouvertes le jour même comptent. Les ⭐ (une par 1re place) restent le trophée de vitrine.</small>' +
    '<small class="jx-note">' + esc(fige ? (roiF ? "🎅 " + roiF + " gagne pour toujours : plaque Roi de Noël 2026, houx d'or, la livrée « Roi de Noël »" : "") : AV_ROI) + "</small></div></div>";
  // 🥇 qui mène chaque jeu = LA BAGARRE ENTRE JOUEURS (03/12, Théo) : un mini-podium par jeu, 🥇🥈🥉 4e = des PLACES (pas des paliers), avec les points 5·3·2·1 ;
  //    puis « toi : 5e · 0 pt » si je ne suis pas dans les 4 premiers. Les paliers (🥉 Bien joué…) vivent dans 📊 Stats, plus ici.
  const L = joues.map(j => htmlPodiumJeu(j, C[j], moi, TJ.jeux[j] || {})).join("");
  const mene = '<div class="jx-bloc jx-menent" data-jxb="menent"><h4>🏆 Qui mène chaque jeu <small>les 4 premiers : 5·3·2·1 pts</small></h4><ul class="jx-ml">' + (L || '<li class="jx-vide">Personne n\'a encore joué.</li>') + "</ul></div>";
  return tete + roi + mene;
}
/** un score en court, sans l'unité (« 204 », « 1 450 », « 9,3 s ») : pour les mini-podiums */
function jxCourt(J, v) { return J.fmt ? J.fmt(v) : jxNombre(Math.round(v)); }
/** 🥇 le mini-podium d'un jeu : les 4 premiers (place, nom, score, points), en 2 colonnes ; ma ligne en plus si je n'y suis pas */
function htmlPodiumJeu(jeu, l, moi, tps) {
  const J = JEUX_AVENT[jeu], PL = ["🥇", "🥈", "🥉"], k = moi ? l.findIndex(x => x.nom === moi) : -1;
  const pts = i => (AV_POINTS_ROI[i] || 0) + " pt" + ((AV_POINTS_ROI[i] || 0) > 1 ? "s" : ""), place = i => i ? i + 1 + "e" : "1er";
  const cases = l.slice(0, 4).map((x, i) => '<li class="jx-pc' + (x.nom === moi ? " moi" : "") + '" aria-label="' + esc(place(i) + " : " + x.nom + (x.nom === moi ? " (toi)" : "") + ", " + avFmt(J, x.score) + ", " + pts(i)) + '">' +
    '<span class="jx-pp" aria-hidden="true">' + (PL[i] || i + 1 + "e") + '</span><span class="jx-pn" aria-hidden="true">' + esc(x.nom) + '</span><b class="jx-ps" aria-hidden="true">' + esc(J.court ? J.court(x.score) : jxCourt(J, x.score)) + '</b><small class="jx-pt" aria-hidden="true">' + pts(i) + "</small></li>").join("");
  const toi = moi && k !== 0 && !(k > 0 && k < 4) ? '<p class="jx-ptoi">toi : ' + (k > 0 ? place(k) + " · 0 pt" : "pas encore joué · 0 pt") + "</p>" : "";
  const dedans = '<span class="jx-rt"><span class="jx-rn"><span aria-hidden="true">' + J.ico + " </span>" + esc(J.nom) + '</span><ol class="jx-pod" aria-label="' + esc("Les 4 premiers à « " + J.nom + " »") + '">' + cases + "</ol>" + toi + "</span>";
  if (!tps) return '<li class="jx-mn">' + dedans + "</li>";
  const ess = {}; l.forEach(x => { if (x.essais > 0) ess[x.nom] = x.essais; });   // 🔁⏱️ le tiroir de ce jeu
  return htmlJeuTiroir("n-" + jeu, J.nom, dedans, ess, tps, moi);
}
/** ⏱️ le temps de jeu de Noël de chacun (tempsJeuAvent, js/10-avent.js) : { tous: { nom: s }, jeux: { jeu: { nom: s } } } */
function jxTempsNoel(S) { try { const R = typeof tempsJeuAvent === "function" ? tempsJeuAvent(S) : null; return { tous: (R && R.tous) || {}, jeux: (R && R.jeux) || {} }; } catch (e) { return { tous: {}, jeux: {} }; } }
/** 🌌 les jeux bonus de Noël dont la case est passée (leurs essais comptent dans « 🔁 ») */
function jxBonusVus() { try { const jd = aventFige() ? 24 : aventJourDec(); return Object.keys(JEUX_AVENT).filter(j => JEUX_AVENT[j].bonus && +Object.keys(CASES_AVENT).find(n => CASES_AVENT[n].jeu === j) <= jd); } catch (e) { return []; } }
/** 🏅 une phrase courte sous les paliers, sans nommer personne : « 🥇 Légende : personne · 🥈 Très bien : 2 joueurs · 🥉 Bien joué : 2 joueurs » */
function jxPhraseMedailles(jeu, l) {
  const n = [0, 0, 0]; l.forEach(x => { const k = jxMedaille(jeu, x.score); if (k >= 0) n[k]++; });
  const tot = l.length, M = JX_PALIERS.map(x => x[0]);
  const nomM = i => M[i] + " " + JX_PALIERS[i][1];   // (relecture jeu-joueur) le nom avec l'émoji : « 🥇 Légende »
  if (!n[0] && !n[1] && !n[2]) return "Pas encore de médaille : " + nomM(0) + " à portée !";
  for (let i = 0; i < 3; i++) if (n[i] === tot && tot > 1) return nomM(i) + " : tout le monde" + (i < 2 ? " · " + nomM(2) + " : personne" : " !");
  // (relecture jeu-joueur) du plus haut au plus bas, « joueur(s) » partout : « 🥇 personne · 🥈 2 joueurs · 🥉 1 joueur »
  const parts = []; for (let i = 2; i >= 0; i--) if (n[i]) parts.push(nomM(i) + " : " + n[i] + " joueur" + (n[i] > 1 ? "s" : "")); else if (i === 2) parts.push(nomM(2) + " : personne");
  return parts.join(" · ");
}
/* ---------- 📊 Stats : les tuiles, la course au roi, les records et paliers, la courbe d'un record ---------- */
function htmlStatsNoel() {
  const tete = jxTete("📊 Les stats des jeux de Noël", (aventFige() ? "résultat final" : "en direct") + " · seulement des scores de jeu"), X = jxDonnees();
  // en attendant le serveur : la place des tuiles est déjà prise (même hauteur), rien ne saute quand elles arrivent
  if (X.attente) return tete + htmlVedette(null, X.attente) + htmlTuilesJeux([], true);
  const { S, C, joues, moi } = X;
  const recs = joues.map(j => htmlRecordJeu(j, C[j], moi)).join("");
  const H = jxHistoCourant(), jeuC = jxJeuCourbe(H, joues);
  const T = jxTuiles(S, C, joues), V = jxVedette(S, C, joues, T);   // ⭐ la stat du jour, puis les autres tuiles par famille (la vedette n'y est pas répétée)
  return tete + htmlVedette(V) + htmlTuilesJeux(T.filter(t => !V || V.cache.indexOf(t.k) < 0)) +
    '<div class="jx-bloc jx-graph" data-jxb="g-roi"><h4>📈 La course au roi, jour par jour <small>points cumulés</small></h4>' + htmlCourbeRoi(H, "c") + "</div>" +
    '<div class="jx-bloc jx-recs" data-jxb="recs" data-jxp><h4 data-jxb="rh">🎯 Tes records et paliers <small>touche un jeu pour ses paliers et sa courbe</small></h4>' + recs +
    "</div>" +
    '<div class="jx-bloc jx-graph" data-jxb="g-rec"><h4>🏆 La courbe d\'un record <small>le meilleur score de chacun, jour par jour</small></h4>' + htmlCourbeRecord(H, "c", jeuC, joues) + "</div>";
}
/** 🎯 TOI ET TA PROGRESSION (03/12, Théo) : la ligne repliée d'un jeu parle de moi, jamais du meneur (il est dans 🏆 Classement).
 *  { l1 : « Ton record 106 cadeaux · 🥉 Bien joué », l2 : « encore 69 pour 🥈 Très bien », f : avancée vers le palier suivant (0 à 1), k : ma médaille (-1 = aucune) }
 *  Cas : pas encore joué (« 🥉 dès 85 »), 🥇 Légende atteinte, jeux « bas » (plus petit = mieux : « encore 1,2 s de moins »). */
function jxObjectif(jeu, score) {
  const J = JEUX_AVENT[jeu], P = PALIERS_NOEL[jeu], joue = typeof score === "number" && isFinite(score);
  if (!P) return { l1: joue ? "Ton record " + avFmt(J, score) : "Pas encore joué", l2: "", f: 0, k: -1 };
  const k = joue ? jxMedaille(jeu, score) : -1, nx = k + 1, M = JX_PALIERS;
  if (!joue) return { l1: "Pas encore joué", l2: M[0][0] + " " + M[0][1] + (J.bas ? " en " + avFmt(J, P[0]) + " ou moins" : " dès " + avFmt(J, P[0])), f: 0, k };
  const l1 = "Ton record " + avFmt(J, score) + (k >= 0 ? " · " + M[k][0] + " " + M[k][1] : "");
  if (nx > 2) return { l1, l2: M[2][0] + " Légende atteinte !", f: 1, k };
  const but = P[nx], reste = J.bas ? score - but : but - score;
  const f = Math.max(0, Math.min(1, J.bas ? but / score : score / but));
  return { l1, l2: "encore " + (J.reste ? J.reste(score, but) : J.fmt ? J.fmt(reste) + " de moins" : jxNombre(Math.max(1, Math.ceil(reste - 1e-9)))) + " pour " + M[nx][0] + " " + M[nx][1], f, k };
}
/** 🎯 un jeu = une ligne compacte À HAUTEUR FIXE (icône, nom, mon record et ma médaille, ce qu'il me manque + une fine barre, ma médaille à droite) ;
 *  un toucher la déplie : les 3 paliers et une phrase sur les médailles de la bande (sans nommer personne). Toutes les lignes repliées ont la même hauteur
 *  (03/12, Théo : sur Firefox, une ligne qui passait sur 2 lignes donnait plus d'espace au-dessus et en dessous à un jeu qu'à l'autre). */
function htmlRecordJeu(jeu, l, moi) {
  const J = JEUX_AVENT[jeu], P = PALIERS_NOEL[jeu], ouv = jxRecOuvert(jeu), x = moi ? l.find(y => y.nom === moi) : null;
  const O = jxObjectif(jeu, x ? x.score : null), mm = O.k, maMed = mm >= 0 ? JX_PALIERS[mm][0] : "—";
  const ligne = '<button type="button" class="jx-rl" data-jx-rec="' + esc(jeu) + '" aria-expanded="' + ouv + '" aria-controls="jx-rd-' + esc(jeu) + '" aria-label="' + esc(J.nom + " : " + O.l1 + (O.l2 ? " ; " + O.l2 : "") + (ouv ? " (replier)" : " (voir les paliers et la courbe)")) + '">' +
    '<span class="jx-ri" aria-hidden="true">' + J.ico + '</span><span class="jx-rt" aria-hidden="true"><span class="jx-rn">' + esc(J.nom) + '</span><small class="jx-r1">' + esc(O.l1) + "</small>" +
    (P ? '<small class="jx-r2"><i class="jx-bar' + (O.f >= 1 ? " plein" : "") + '"><i style="width:' + Math.round(O.f * 100) + '%"></i></i><span>' + esc(O.l2) + "</span></small>" : "") + "</span>" +
    '<span class="jx-rm' + (mm >= 0 ? "" : " vide") + '" aria-hidden="true">' + maMed + '</span><span class="jx-rf" aria-hidden="true">' + (ouv ? "▴" : "▾") + "</span></button>";
  if (!ouv) return '<div class="jx-rec" data-jxb="rec-' + esc(jeu) + '">' + ligne + "</div>";
  const pal = P ? '<div class="jx-pal" role="list">' + P.map((v, i) => '<span role="listitem" class="jx-pi' + (mm >= i ? " eu" : "") + '">' + JX_PALIERS[i][0] + " " + JX_PALIERS[i][1] + "<b>" + esc(avFmt(J, v)) + "</b></span>").join("") + "</div>" : "";
  const phrase = P ? '<p class="jx-medp">' + esc(jxPhraseMedailles(jeu, l)) + "</p>" : "";
  return '<div class="jx-rec ouvert" data-jxb="rec-' + esc(jeu) + '">' + ligne + '<div class="jx-rdet" id="jx-rd-' + esc(jeu) + '">' + pal + phrase + "</div></div>";
}
/* ---------- 🎁 Objets (Théo, 04/12 : séparer les objets des jeux de ceux de la Bourse) ----------
   Les objets dont l'origine est un jeu (familleItem = "jeux" : grands jeux, calendrier de l'Avent, chasse au trésor) : à toi (bouton « Équiper », qui ouvre
   l'Écurie avec l'objet essayé) puis à gagner (🔒). Mêmes secrets que l'Écurie : on ne montre que ce que l'Écurie montre (idsSlot), ce qu'on a,
   et les souvenirs du calendrier déjà annoncés à tous (plaque Hiver 2026, traînée Flocons, plaque dorée). Toucher une ligne : comment on l'a eu / comment l'avoir. */
const JX_OBJ = { q: "", nouv: null, sous: "coupe", nom: null, tri: "tous" };   // nom : le pilote touché dans le tableau (null = tout le monde) ; tri : tous | a | b | une famille
/** v22.07 · ✨ les objets des jeux gagnés pas encore vus (avec 🗄️ Ma vitrine, même drapeau) */
function jxNouvJeux() { try { if (typeof vitOn !== "function" || !vitOn()) return []; const moi = jxNom(); return moi ? nouveauxEcurie(moi).filter(k => { const [s, id] = k.split("."); return familleItem(s, id) === "jeux"; }) : []; } catch (e) { return []; } }
function jxObjets() {
  const moi = jxNom(), own = moi ? debloques(moi) : new Set(), pub = [].concat(GAINS_SOUVENIR, [GAIN_DORE]), L = [];
  SLOTS.forEach(([slot]) => { let vis = []; try { vis = idsSlot(slot); } catch (e) { }
    Object.keys(ITEMS[slot]).forEach(id => { if (familleItem(slot, id) !== "jeux") return; const a = own.has(slot + "." + id);
      if (!a && (!(vis.includes(id) || pub.some(g => g[0] === slot && g[1] === id) || jxUniquePris(slot, id, moi)) || objetRetire(slot, id))) return;
      L.push({ slot, id, a }); }); });
  jxObjetsFailles(moi, own, L);
  return { moi, L };
}
/** 💎 une Légende des jeux déjà gagnée par un autre pilote : elle reste dans la grille, nette, au nom de son gagnant (Théo, 16/12/2026), au lieu de disparaître */
function jxUniquePris(slot, id, moi) {
  try { if (!origineItem(slot, id).legende) return false; return D.personnes.some(p => p.nom !== moi && debloques(p.nom).has(slot + "." + id)); } catch (e) { return false; }
}
/* 🌀 (Théo, 09/12/2026) les récompenses de l'Avent 2027 (la guerre des Failles) vivent ici, plus dans le calendrier : la couronne fracturée, la plaque et
   la livrée du Roi des Failles, l'étoile des Failles, les 3 objets du monde de décembre, la plaque Invasion 2027 et la livrée Ton double. Seulement quand
   les Failles sont visibles (faButinVisible : FA_JOUEURS, ou l'admin hors « vue joueur ») ; le roi avec son propre verrou (faRoiOuvert). Floues dans
   « 🔒 À gagner » tant qu'elles ne sont pas gagnées. Ce qu'on a gagné reste toujours (déjà dans la liste au-dessus). */
function jxObjetsFailles(moi, own, L) {
  try { if (typeof faButinVisible !== "function" || !faButinVisible()) return;
    const roiOk = typeof faRoiOuvert === "function" && faRoiOuvert(), deja = k => L.some(x => x.slot + "." + x.id === k);
    const objets = [].concat(roiOk ? GAINS_ROI_FA : [], [["casque", "fracture"], ["trainee", "glitch"], ["fond", "portails"]], GAINS_FA_EVTS);
    if (roiOk) L.push({ slot: "fa", id: "couronne", a: typeof roiFailles === "function" && roiFailles(moi), sp: "couronne" });
    objets.forEach(([slot, id]) => { const k = slot + "." + id; if (ITEMS[slot] && ITEMS[slot][id] && !deja(k)) L.push({ slot, id, a: own.has(k) }); });
    const et = typeof etoilesFailles === "function" ? etoilesFailles(moi) : 0;
    L.push({ slot: "fa", id: "etoile", a: et > 0, sp: "etoile", n: et });
  } catch (e) { /* rien de plus */ }
}
/** une récompense des Failles qui n'est pas un objet d'écurie : { nom, cat, img, t, p } */
function jxSpecialFailles(x, moi, eq) {
  if (x.sp === "couronne") { let img = "👑"; try { img = avatar(moi, Object.assign({}, eq, { pilote: "tete", acc: FA_ROI_ACC, vignette: true })); } catch (e) { }
    return { nom: "La couronne fracturée", cat: "Accessoire", img, t: "💎 Légende · 👑 Roi des Failles 2027",
      p: x.a ? "À toi pour toujours : tu as été le Roi des Failles 2027. Un seul roi au monde la porte." : "Le 1er du Roi des Failles au 24 décembre 2027 à 23 h 59 la gagne pour toujours : un seul roi au monde." }; }
  return { nom: "Étoile des Failles" + (x.n > 1 ? " ×" + x.n : ""), cat: "Vitrine", img: '<span class="fa-ag-et">🌠</span>', t: "🌀 La guerre des Failles · une par jeu gagné",
    p: x.a ? "Tu as été 1er de " + x.n + " jeu" + (x.n > 1 ? "x" : "") + " de la guerre des Failles : tes étoiles brillent dans ta vitrine." : "Sois 1er d'un jeu de la guerre des Failles au 24 décembre 2027 à 23 h 59 : une étoile des Failles dans ta vitrine, pour toujours." };
}
function htmlObjetsJeux() { return typeof avecDebloquesMemo === "function" ? avecDebloquesMemo(htmlObjetsJeuxCalc) : htmlObjetsJeuxCalc(); }   // ⚡ debloques() une fois par pilote pendant ce dessin
function htmlObjetsJeuxCalc() {
  const tete = jxTete("🎖️ Ton butin", "objets et trophées des grands jeux, du calendrier et des trésors")   // 🗜️ v23.95 : une seule ligne (Théo, 17/12 : « plus compact »);
  const vit = typeof vitOn === "function" && vitOn();
  const pied = '<p class="jx-onote" data-jxb="obj-note">' + (vit ? "🗄️ Tout ce que tu as gagné, jeux et Bourse, est réuni dans 🗄️ Vitrine (en haut)." : "🏁 Les objets gagnés à la Bourse sont dans 🏁 Bourse › Écurie.") + (aujNum() < 20280101 ? " En 2027, chaque grand jeu apportera les siens ici." : " Ceux des jeux de 2027 restent ici pour toujours.") + "</p>";   // 🔗 2028
  if (JX_OBJ.nouv === null) { JX_OBJ.nouv = jxNouvJeux(); JX_OBJ.vus = false; }   // ✨ montrés pendant cette visite…
  if (!JX_OBJ.vus && JX_OBJ.nouv.length && (!(vit && jxButinOnglets()) || JX_OBJ.sous === "objets")) { JX_OBJ.vus = true; marquerVus(jxNom(), JX_OBJ.nouv); }   // … et vus seulement une fois 🎁 Objets ouvert (Théo, 16/12/2026)
  let X; try { X = jxObjets(); } catch (e) { return tete + '<p class="jx-vide" data-jxb="obj-err">Les objets n\'ont pas pu s\'afficher.</p>' + pied; }
  const { moi, L } = X; if (!moi) return tete + '<p class="jx-vide" data-jxb="obj-moi">Choisis ton pilote pour voir tes objets.</p>' + pied;
  let grille; try { grille = htmlObjetsGrille(L, moi, vit); } catch (e) { grille = '<p class="jx-vide" data-jxb="obj-err">Les objets n\'ont pas pu s\'afficher.</p>'; }
  let tro = "";   // v22.07 (Théo, 04/12) : les trophées des jeux (🗺️ Mondes, 💎 Légendes des jeux) quittent 🏁 Bourse › 🏆 Trophées
  if (vit) { try { const ap = !saisonJouee(), noms = D.personnes.map(p => p.nom); tro = (universVisible() ? '<div class="jx-tro" data-jxb="obj-mondes">' + htmlMondes(ap, noms, moi) + "</div>" : "") + '<div class="jx-tro" data-jxb="obj-legendes">' + htmlLegendes(ap, noms, moi, "jeux") + "</div>"; } catch (e) { tro = ""; } }
  if (vit && jxButinOnglets()) return htmlButinOnglets(tete, L, grille, moi, pied);   // v22.13 : sous-onglets
  return tete + (L.length ? grille : "") + tro + (L.length ? "" : '<p class="jx-vide" data-jxb="obj-vide">🎖️ Pas encore d\'objet des jeux : ils arrivent avec les grands jeux de 2027.</p>') + pied;
}
/* ---------- 🎁 Butin › Objets ORGANISÉ COMME LES SUCCÈS DE LA BOURSE (Théo, 16/12/2026 : « organiser pareil que les succès… tout mettre… en haut,
   si on clique, afficher chaque objet qui a quoi ») : titre « x / N à toi », tableau des pilotes (👆 un nom = ses objets, ✕ Tous), tris avec compteurs
   (Tous · ✅ À toi · 🔒 À gagner · par famille), grille de cases compactes. Les objets montrés sont EXACTEMENT ceux de jxObjets() (mêmes verrous de date
   et de secret qu'avant : idsSlot, faButinVisible, faRoiOuvert, ticketVisible…) ; le tableau ne fait que dire qui, parmi eux, a quoi.
   Vignette FLOUE tant que l'objet n'est pas à toi (.jx-obj.bloque .jx-ov), nette une fois gagné ; un objet secret (objetCache) reste « ??? », jamais flouté.
   Vignettes : le vrai objet en 2D (jxVignettePetite, v23.95), jamais la photo 3D d'une livrée. ---------- */
const JX_OFAM = [["souvenirs", "🎄", "Souvenirs"], ["mondes", "🗺️", "Mondes"], ["failles", "🌀", "Failles"], ["legendes", "💎", "Légendes"], ["autres", "🎁", "Autres"]];
/** la famille d'un objet des jeux, lue de son origine (origineItem, comme texteOrigineItem) : 💎 toute Légende (roi de Noël, roi des Failles, ticket d'or,
 *  Légendes des jeux) ; 🌀 la guerre des Failles (étoile, plaque Invasion, livrée Ton double, objets du monde de décembre une fois les Failles visibles) ;
 *  🗺️ les mondes des grands jeux (objets du monde, plaque du meilleur du mois) ; 🎄 les souvenirs (calendrier de l'Avent, fouille de décembre) */
function jxObjFamille(x) {
  if (x.sp === "etoile") return "failles"; if (x.sp === "couronne") return "legendes";
  const o = origineItem(x.slot, x.id);
  if (o.legende) return "legendes"; if (o.faEvt) return "failles";
  if (o.monde) return o.monde.univers === "monza" && (x.a || (typeof faButinVisible === "function" && faButinVisible())) ? "failles" : "mondes";   // 🗓️ rien des Failles avant leur date (même règle que texteOrigineItem)
  if (o.mj) return "mondes"; if (o.souvenir) return "souvenirs";
  return "autres";
}
/** 💎 objet unique (un seul gagnant au monde) : toute Légende, et la couronne du Roi des Failles */
function jxObjUnique(x) { if (x.sp) return x.sp === "couronne"; try { return !!origineItem(x.slot, x.id).legende; } catch (e) { return false; } }
/** le mois (aaaamm) où l'objet se gagne, s'il est connu (0 sinon) : sert à mettre ceux du mois en cours en tête de « 🔒 À gagner » */
function jxObjMois(x) {
  if (x.sp) return 202712; const o = origineItem(x.slot, x.id);
  if (o.monde) return 202700 + o.monde.mois; if (o.mj) return +o.mj || 0; if (o.faEvt || o.roiFa) return 202712; if (o.ticket) return 202710;
  if (o.roi || o.chercheur || o.dore || o.souvenir) return 202612; return 0;
}
/** nom possède-t-il l'objet ? (moi : comme avant, x.a ; un autre pilote : debloques, la couronne et l'étoile des Failles par leurs fonctions) */
function jxObjQui(x, nom, moi) {
  if (nom === moi) return !!x.a;
  try { if (x.sp === "couronne") return typeof roiFailles === "function" && roiFailles(nom); if (x.sp === "etoile") return typeof etoilesFailles === "function" && etoilesFailles(nom) > 0;
    return debloques(nom).has(x.slot + "." + x.id); } catch (e) { return false; }
}
function htmlObjetsGrille(L, moi, vit) {
  const noms = D.personnes.map(p => p.nom), eq = equipDe(moi), cat = s => (SLOTS.find(z => z[0] === s) || [, ""])[1];
  if (JX_OBJ.nom && !noms.includes(JX_OBJ.nom)) JX_OBJ.nom = null;
  const cur = Math.floor(aujNum() / 100);
  const P = L.map((x, i) => ({ x, i, k: x.slot + "." + x.id, f: jxObjFamille(x), m: jxObjMois(x), qui: noms.filter(n => jxObjQui(x, n, moi)) }));
  const nb = n => P.filter(o => o.qui.includes(n)).length, N = P.length, mes = nb(moi);
  const fil = JX_OBJ.nom, qui = fil || moi, aLui = o => o.qui.includes(qui), autre = fil && fil !== moi;
  // 👆 le tableau des pilotes (comme les succès) : chacun avec son nombre d'objets des jeux, du plus grand au plus petit ; 📏 17/12/2026 (Théo) : « x/N à toi » dans la légende (une ligne), pastilles fines comme les succès
  const tab = '<div class="ex-tab jx-otab"><small class="ex-leg"><b>' + mes + "/" + N + '</b> à toi · 👆 un nom = ses objets · ● = qui l\'a</small>' + noms.slice().sort((a, b) => nb(b) - nb(a)).map(n => { const c = nb(n);
    return '<button type="button" class="' + (fil === n ? "on" : "") + '" data-jx-onom="' + esc(n) + '" aria-pressed="' + (fil === n) + '" style="--c:' + couleur(n) + '" aria-label="' + esc(n + " : " + c + " objet" + (c > 1 ? "s" : "") + " des jeux. " + (fil === n ? "Toucher pour revoir tout le monde." : "Toucher pour voir ses objets.")) + '"><em>' + esc(n) + "</em> <b>" + c + "</b></button>"; }).join("") + "</div>" +
    (fil ? '<div class="sc-filtre jx-ofil" style="--c:' + couleur(fil) + '" role="status">' + avatar(fil) + "<b>Objets de " + esc(fil) + "</b><small>" + nb(fil) + " / " + N + '</small><button type="button" data-jx-onom="' + esc(fil) + '" aria-label="Revoir les objets de tout le monde">✕ Tous</button></div>' : "");
  // 💎 un objet UNIQUE (une Légende : un seul au monde) déjà gagné par un autre n'est plus « à gagner » : il reste visible, net, au nom de son gagnant (Théo, 16/12/2026)
  P.forEach(o => { o.pris = !!o.qui.length && jxObjUnique(o.x); });
  const prisPour = o => o.pris && !aLui(o);
  // 🔀 3 cases fixes, jamais de rangée qui défile (Théo, 16/12/2026 : « évite au maximum des onglets comme ça ») ; les familles deviennent des titres dans la grille
  if (!["tous", "a", "b"].includes(JX_OBJ.tri)) JX_OBJ.tri = "tous";
  const tri = JX_OBJ.tri, lib = autre ? "à " + fil : "à toi";
  const T = [["tous", "Tous", P, true], ["a", "✅ " + (autre ? "À " + fil : "À toi"), P.filter(aLui), false], ["b", "🔒 À gagner", P.filter(o => !aLui(o) && !prisPour(o)), false]];
  const tris = '<div class="jx-otri" role="group" aria-label="Trier les objets">' + T.map(([id, l, z, ab]) => { const a = z.filter(aLui).length, cpt = ab ? a + "/" + z.length : String(z.length);
    return '<button type="button" data-jx-otri="' + id + '" aria-pressed="' + (tri === id) + '" aria-label="' + esc(l.replace(/^[^ÀT]+/, "") + " : " + (ab ? a + " " + lib + " sur " + z.length : z.length + " objet" + (z.length > 1 ? "s" : ""))) + '"><span>' + esc(l) + "</span><small>" + cpt + "</small></button>"; }).join("") + "</div>";
  // la liste : un pilote touché = ses objets (sauf « À gagner » : ce qui lui manque et qu'il peut encore avoir) ; rangée par famille ; à toi d'abord, puis ceux du mois en cours, puis les autres
  let l = tri === "a" ? P.filter(aLui) : tri === "b" ? P.filter(o => !aLui(o) && !prisPour(o)) : P;   // « Tous » montre toujours tout (relecture jeu-joueur) ; avec un nom touché, ses objets portent ✓
  l = l.slice().sort((p, q) => (q.x.a - p.x.a) || ((q.m === cur) - (p.m === cur)) || p.i - q.i);
  let nCase = 0; JX_VG_ATT.length = 0; jxVgPlus();
  const caseObj = o => { const x = o.x, k = o.k, sp = x.sp ? jxSpecialFailles(x, moi, eq) : null, cache = !sp && !x.a && objetCache(x.slot, x.id), nom = sp ? sp.nom : cache ? "???" : ITEMS[x.slot][x.id];
    const ouv = JX_OBJ.q === k, porte = !sp && eq[x.slot] === x.id, nv = (JX_OBJ.nouv || []).includes(k), c = sp ? sp.cat : cat(x.slot), plq = x.slot === "plaque" && vit;
    let og = { t: "", p: "" }; if (sp) og = sp; else if (ouv) try { og = texteOrigineItem(moi, x.slot, x.id) || og; } catch (e) { }
    const tard = !cache && !sp && !ouv && ++nCase > JX_VG_TOUT_DE_SUITE;   // ⚡ au-delà des premières cases, le dessin arrive juste après l'affichage (jxVgPlus)
    const vg = cache ? '<span class="it-emo">?</span>' : sp ? sp.img : ouv ? jxVignetteGrande(x, moi, eq) : tard ? "" : jxVignettePetite(x, moi, eq);
    if (tard) JX_VG_ATT.push([k, () => jxVignettePetite(x, moi, eq)]);   // 🖼️ v23.95 (Théo, 17/12/2026 : « c'est pas du tout ça qu'on gagne ») : le vrai objet, même fermé
    const pr = !x.a && o.pris, gag = pr ? o.qui.join(", ") : "";
    const etat = x.a ? "à toi" : pr ? "objet unique déjà gagné par " + gag : "à gagner, image floue tant que ce n'est pas gagné";
    const det = ouv ? '<span class="jx-odet"><small class="jx-oorig">' + esc(og.t) + "</small>" + (og.p ? '<small class="jx-op">' + esc(og.p) + "</small>" : "") + (o.qui.length ? '<small class="jx-oqui">' + (o.qui.length === noms.length ? "À tout le monde" : "À " + o.qui.map(esc).join(", ")) + "</small>" : "") + "</span>" : "";
    // 🗜️ (Théo, 16/12/2026 : « ça prend beaucoup de place… le cadenas il sert à rien ») : case fermée = image + nom + catégorie ; 🔒 / ✓ en petit badge dans le coin ;
    // « Équiper / Mettre » seulement une fois la case ouverte ; un objet unique pris : « 🏆 <gagnant> » à la place des pastilles
    const aQui = autre ? aLui(o) : x.a;   // le petit ✓ / 🔒 dit ce que possède le pilote regardé (le flou, lui, reste pour ce qui n'est pas à toi)
    const badge = aQui ? '<i class="jx-obadge jx-obok" aria-hidden="true">✓</i>' : pr ? "" : '<i class="jx-obadge jx-olock" aria-hidden="true">🔒</i>';
    const bout = !ouv ? "" : sp ? (x.a ? '<span class="jx-oeq jx-oporte">✓ À toi</span>' : '<span class="jx-oeq jx-olock" aria-label="à gagner">🔒</span>')
      : x.a ? (porte ? '<span class="jx-oeq jx-oporte">' + (plq ? "✓ Ta plaque" : "✓ Porté") + "</span>" : '<button type="button" class="btn acc jx-oeq" data-jx-equip="' + esc(k) + '" aria-label="' + esc((plq ? "Mettre " : "Équiper ") + nom) + '">' + (plq ? "🏷️ Mettre ma plaque" : "Équiper") + "</button>")
      : "";
    return '<li class="jx-obj jx-oc' + (x.a ? " a-moi" : pr ? " pris" : " bloque") + (ouv ? " ouvert" : "") + '" data-jxb="obj-' + esc(k) + '" data-fam="' + o.f + '"><button type="button" class="jx-ocb" data-jx-obj="' + esc(k) + '" aria-expanded="' + ouv + '" aria-label="' + esc(nom + ", " + c + ", " + etat + (ouv ? "" : ". Toucher pour l'explication")) + '">' +
      '<span class="jx-ov' + (cache ? " cache" : "") + '" aria-hidden="true"' + (tard ? ' data-jx-vg="' + esc(k) + '"' : "") + ">" + vg + '</span><span class="jx-ot" aria-hidden="true">' + (nv ? '<i class="jx-onew">✨ Nouveau</i>' : "") + '<b class="jx-on">' + esc(nom) + '</b><small class="jx-ok">' + esc(c) + "</small>" + (pr ? '<small class="jx-opris">🏆 ' + esc(gag) + "</small>" : o.qui.length ? pastillesPilotes(o.qui) : "") + "</span>" + det + "</button>" + badge +
      (bout ? '<span class="jx-opied">' + bout + "</span>" : "") + "</li>"; };
  const vide = !l.length ? '<p class="vide jx-ovide">' + (fil && tri !== "b" ? esc(fil) + " n'a encore aucun objet ici." : tri === "b" ? (autre ? esc(fil) + " a tout ici !" : "Tout est à toi ici !") : "Rien ici pour l'instant.") + "</p>" : "";
  // 🗂️ une famille = un titre et sa grille (comme les paliers des Succès) ; une famille sans objet ici ne s'affiche pas
  const grilles = JX_OFAM.map(([f, ico, nomF]) => { const z = l.filter(o => o.f === f); if (!z.length) return ""; const zt = P.filter(o => o.f === f);   // le compteur d'une famille compte toujours toute la famille, quel que soit le tri
    const tete = '<h4 class="jx-ofam" data-fam="' + f + '">' + ico + " " + nomF + " <small>" + zt.filter(aLui).length + " / " + zt.length + "</small></h4>";
    if (f !== "mondes") return tete + '<ul class="jx-ogr" data-fam="' + f + '">' + z.map(caseObj).join("") + "</ul>";
    // 🗺️ v24.13 (Théo, 18/12/2026 : « au sein du monde, sous-séparer les mois ») : un sous-titre par mois (« 🏜️ Janvier · Mer de dunes » avec son compteur) ; le nom du monde seulement une fois le mois ouvert ; sans mois connu : « Tous les mois » à la fin
    const mm = o => o.m >= 202701 && o.m <= 202712 ? o.m - 202700 : 0, mois = []; for (let k = 1; k <= 12; k++) if (z.some(o => mm(o) === k)) mois.push(k); if (z.some(o => !mm(o))) mois.push(0);
    return tete + mois.map(k => { const zk = z.filter(o => mm(o) === k), tk = zt.filter(o => mm(o) === k), tr = TROPHEES_MONDES.find(t => t.mois === k), ouvert = k && 202700 + k <= cur;
      const nomM = k ? MOIS_L[k - 1].replace(/^./, c => c.toUpperCase()) : "Tous les mois", th = k && tr && ouvert ? icoMonde(tr) + " " + nomM + " · " + esc(nomMonde(tr)) : (k && !ouvert ? "🔒 " : "") + nomM;
      return '<h5 class="jx-omois" data-mois="' + k + '">' + th + " <small>" + tk.filter(aLui).length + " / " + tk.length + "</small></h5>" + '<ul class="jx-ogr" data-fam="' + f + '">' + zk.map(caseObj).join("") + "</ul>"; }).join(""); }).join("");
  return '<section class="vit jx-objets" data-jxb="obj-grille"><h3 class="vit-h">🎁 Les objets des jeux</h3>' + tab + tris + (vide || grilles) + "</section>";
}
/** la vignette d'une case ouverte : plus grande, toujours en 2D (la plaque émaillée, la voiture dessinée ; jamais la photo 3D) */
function jxVignetteGrande(x, moi, eq) { return jxVignette(x, moi, eq, 9); }
/** 🖼️ v23.95 (Théo, 17/12/2026 : « Hiver 2026 on a un badge jaune… c'est pas du tout ça qu'on gagne ») : la case FERMÉE montre aussi le VRAI objet, comme
 *  l'Écurie (la vraie plaque avec son texte et son style, le vrai casque, la vraie traînée, la voiture à cette livrée…), plus l'icône générique de svgObjet.
 *  Gardée en mémoire par objet et par tenue (⚡ ~50 cases : chaque dessin n'est fait qu'une fois, retrouvé à chaque tri, nom touché ou sous-onglet). */
const JX_VG = new Map();
/** ⚡ v23.95 : les 8 premières cases (le haut de l'écran) sont dessinées tout de suite ; les autres juste après la première image peinte, d'un coup, pour que
 *  l'onglet, un tri ou un nom touché s'affichent sans attendre les ~50 dessins (le flou est en place avant qu'on ait pu faire défiler jusqu'à elles) */
const JX_VG_TOUT_DE_SUITE = 8, JX_VG_ATT = [];
let JX_VG_T = 0;
function jxVgPlus() {
  if (JX_VG_T) return; JX_VG_T = -1;
  const pas = () => {
    JX_VG_T = 0; let n = 0;
    while (JX_VG_ATT.length && n < 60) { const [k, f] = JX_VG_ATT.shift(), el = document.querySelector('.jx-objets [data-jx-vg="' + (window.CSS && CSS.escape ? CSS.escape(k) : k) + '"]');
      if (el && !el.firstChild) { try { el.innerHTML = f(); } catch (e) { } n++; } }
    if (JX_VG_ATT.length) JX_VG_T = setTimeout(pas, 16);
  };
  const apres = () => { JX_VG_T = setTimeout(pas, 30); };   // juste APRÈS la première image peinte (l'onglet s'affiche d'abord)
  if (typeof requestAnimationFrame === "function") requestAnimationFrame(apres); else apres();
}
function jxVignettePetite(x, moi, eq) {
  let k; try { k = x.slot + "." + x.id + "|" + moi + "|" + (typeof STYLE_PLAQUE !== "undefined" ? STYLE_PLAQUE : "") + "|" + JSON.stringify(eq || {}); } catch (e) { return jxVignette(x, moi, eq, 8); }
  let h = JX_VG.get(k); if (h === undefined) { if (JX_VG.size > 300) JX_VG.clear(); h = jxVignette(x, moi, eq, 8); JX_VG.set(k, h); }
  return h;
}
function jxVignette(x, moi, eq, max) { return vignetteObjet(x.slot, x.id, moi, eq, max); }
/* ---------- v22.13 (Théo, 04/12) · 🎖️ BUTIN EN SOUS-ONGLETS, comme 🏆 Trophées : 🏆 Coupe brisée (un jeu : elle quitte 🏁 Bourse › Trophées), 🗺️ Mondes, 🎁 Objets, 💎 Légendes des jeux.
   Seulement en mode admin pour l'instant (Théo valide avant les joueurs). ---------- */
var BUTIN_ONGLETS_POUR_TOUS = true;    // 🎖️ (Théo, 05/12/2026) : les sous-onglets du Butin pour tous les joueurs ; passe à true après son OK sur captures (l'admin les voit déjà)
function jxButinOnglets() { try { return BUTIN_ONGLETS_POUR_TOUS === true || (typeof adminActif === "function" && adminActif() && !vueJoueur()); } catch (e) { return false; } }
const BUTIN_A_VENIR = (ico, txt) => '<p class="jx-vide jx-avenir" data-jxb="obj-avenir">' + ico + " <b>À venir</b>" + (txt ? "<small>" + txt + "</small>" : "") + "</p>";   // un sous-onglet encore vide
const BUTIN_ONGLETS = [["coupe", "🏆", "Coupe brisée"], ["mondes", "🗺️", "Mondes"], ["objets", "🎁", "Objets"], ["legendes", "💎", "Légendes"]];
function htmlCoupeButin() {
  const c = typeof coupeDonnees === "function" ? coupeDonnees() : null, n = c ? c.n || 0 : null;
  return '<section class="vit jx-coupe" data-jxb="obj-coupe"><h3 class="vit-h">🏆 La Coupe brisée <small>12 éclats, un par trésor de circuit · ' + (n === null ? "toute la saison 2027" : n + " / 12 à toi") + "</small></h3>" +
    (c && typeof svgCoupe === "function" ? '<div class="jx-cb-svg">' + svgCoupe(c) + "</div>" : "") +
    (typeof infoQ === "function" && aujNum() >= 20280101 ? infoQ("coupe", "Saison 2027 terminée : tes éclats restent à toi.", "La chasse aux éclats s'est jouée en 2027, un trésor par circuit. Tes éclats et ta Coupe sont à toi pour toujours.") :   // J4 (relecture joueur du 17/12/2026) : plus de chasse dès 2028
    typeof infoQ === "function" ? infoQ("coupe", "Chaque mois, trouve le trésor caché dans le décor du circuit.", "Ce trésor te donne un <b>éclat</b> de la Coupe, gravé d'un signe. Réunis, les signes désignent un dernier endroit… Le classement compte les éclats de chacun, jamais ce qu'ils contiennent.") : "") +
    '<button type="button" class="btn acc jx-cb-go" data-jx-coupe>🏆 Ouvrir la Coupe</button></section>';
}
function htmlButinOnglets(tete, L, grille, moi, pied) {
  const o = BUTIN_ONGLETS.some(z => z[0] === JX_OBJ.sous) ? JX_OBJ.sous : "coupe", ap = !saisonJouee(), noms = D.personnes.map(p => p.nom);
  // ✨ (Théo, 16/12/2026 : « on ne sait pas dans quel onglet il y a des nouveautés ») : le ✨ du Butin se retrouve sur le sous-onglet qui les contient
  const nvSous = id => { if (id === o) return false; try { const nv = JX_OBJ.nouv !== null ? JX_OBJ.nouv : jxNouvJeux(); if (!nv.length) return false;
    if (id === "objets") return !JX_OBJ.vus; return false; } catch (e) { return false; } };
  const nav = '<nav class="vit-tabs jx-butin-tabs" role="tablist" aria-label="Butin">' + BUTIN_ONGLETS.map(([id, ico, lib]) => { const nv = nvSous(id);
    return '<button type="button" role="tab" data-jx-sous="' + id + '" aria-selected="' + (o === id) + '"' + (nv ? ' aria-label="' + esc(lib + " (du nouveau)") + '"' : "") + '><span aria-hidden="true">' + ico + "</span>" + lib + (nv ? '<i class="jx-vnv jx-snv" aria-hidden="true">✨</i>' : "") + "</button>"; }).join("") + "</nav>";
  let corps = "";
  try { corps = o === "coupe" ? htmlCoupeButin()
    : o === "mondes" ? (universVisible() ? '<div class="jx-tro" data-jxb="obj-mondes">' + htmlMondes(ap, noms, moi) + "</div>" : BUTIN_A_VENIR("🗺️", "les mondes se découvrent avec la saison"))
    : o === "legendes" ? '<div class="jx-tro" data-jxb="obj-legendes">' + htmlLegendes(ap, noms, moi, "jeux") + "</div>"
    : (L.length ? grille : BUTIN_A_VENIR("🎁", "les objets se gagnent aux jeux")); }
  catch (e) { corps = '<p class="jx-vide">Cette partie n\'a pas pu s\'afficher.</p>'; }
  return tete + nav + corps + pied;
}
/* ---------- 📜 Archives : les mois figés (Noël 2026 le 25 décembre, puis chaque mois de 2027) ---------- */
const JX_ARCH = {};   // mois dépliés à la main (cle → true/false) ; repliés à chaque ouverture des 📜 Archives (Théo préfère les rubriques repliées)
function htmlArchivesJeux() {
  const tete = jxTete("📜 Les archives des jeux", "chaque mois figé, pour toujours") + (typeof htmlNoelArchive === "function" ? htmlNoelArchive() : "") + (typeof htmlVoteNoelArchive === "function" ? htmlVoteNoelArchive() : "");   // 📊 (05/12/2026) en 2027 : les stats de Noël 2026 ici
  if (JX_HISTO.etat === "" || (JX_HISTO.etat === "attente" && !JX_HISTO.h)) return tete + '<p class="jx-vide jx-arch-vide" data-jxb="att">⏳ Les archives arrivent…</p>';
  if (!JX_HISTO.h && JX_HISTO.etat === "echec") return tete + '<p class="jx-vide jx-arch-vide" data-jxb="err">📶 Les archives n\'ont pas pu se charger pour l\'instant. Reviens un peu plus tard.</p>';   // (relecture jeu-joueur) message neutre si le serveur ne répond pas
  const A = JX_HISTO.h ? JX_HISTO.h.archives : [];
  if (!A.length) return tete + '<p class="jx-vide jx-arch-vide" data-jxb="vide">🎄 Les jeux de Noël seront archivés ici le 25 décembre.</p>';
  return tete + A.map((m, i) => htmlMoisArchive(m, JX_ARCH[m.cle] === true)).join("");
}
function jxJourTexte(j) { const M = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."]; return (j % 100) + " " + M[Math.floor(j / 100) % 100 - 1]; }
/** la fiche d'un jeu archivé qui a sa propre écriture : un jeu de Noël 2026, ou 🔢 « Compte les héros » des Failles 2027 (score codé
 *  manches + temps : jamais montré brut, « 22 manches · 41,3 s ») */
function jxDefJeu(m, jeu) {
  if (m && m.cle === "noel2026") return typeof JEUX_AVENT !== "undefined" && JEUX_AVENT[jeu] || null;
  return typeof FA_DEFS !== "undefined" && FA_DEFS[jeu] && FA_DEFS[jeu].manches ? FA_DEFS[jeu] : null;
}
function jxFmtJeu(m, jeu, v) {
  const J = jxDefJeu(m, jeu);
  return J ? avFmt(J, v) : jxNombre(v);
}
function htmlMoisArchive(m, ouv) {
  const R = m.final && Array.isArray(m.final.roi) ? m.final.roi : [], roi = R[0], MED = ["🥇", "🥈", "🥉"], moi = jxNom();
  const ico = m.cle === "noel2026" ? "🎄" : "📅", id = "jx-ad-" + esc(m.cle), fin = m.jours.length ? m.jours[m.jours.length - 1] : 0;
  const tete = '<button type="button" class="jx-al" data-jx-arch="' + esc(m.cle) + '" aria-expanded="' + ouv + '" aria-controls="' + id + '"><span class="jx-ri" aria-hidden="true">' + ico +
    '</span><span class="jx-rt"><span class="jx-rn">' + esc(m.titre) + "</span><small>" + (roi ? "🎅 " + esc(roi.nom) + " · " + jxPts(roi.pts) : "personne n'a joué") + (fin ? " · figé le " + esc(jxJourTexte(fin)) : "") +
    '</small></span><span class="jx-rf" aria-hidden="true">' + (ouv ? "▴" : "▾") + "</span></button>";
  if (!ouv) return '<div class="jx-bloc jx-arch" data-jxb="arch-' + esc(m.cle) + '">' + tete + "</div>";
  const podium = '<ol class="jx-l">' + R.map((x, k) => '<li class="' + (x.nom === moi ? "moi" : "") + '"><span class="jx-p">' + (MED[k] || k + 1 + "e") + '</span><span class="jx-n">' + esc(x.nom) + (x.nom === moi ? '<span class="sr"> (toi)</span>' : "") + (k === 0 ? " 🎅" : "") +
    '</span><b class="jx-v">' + jxPts(x.pts) + '</b><small class="jx-e">' + (x.or ? "⭐ " + x.or : "") + "</small></li>").join("") + "</ol>";
  const recs = m.final.records.filter(r => m.jeux[r.jeu]).map(r => { const J = m.jeux[r.jeu];
    return '<li><span class="jx-ri" aria-hidden="true">' + esc(J.ico) + '</span><span class="jx-rt"><span class="jx-rn">' + esc(J.nom) + "</span><small>🏆 " + esc(r.nom) + " · " + esc(jxFmtJeu(m, r.jeu, r.score)) + "</small></span></li>"; }).join("");
  const jeux = Object.keys(m.jeux), jeuC = m.jeux[JX_COURBE[m.cle]] ? JX_COURBE[m.cle] : (m.final.records[0] ? m.final.records[0].jeu : jeux[0]);
  return '<div class="jx-bloc jx-arch ouvert" data-jxb="arch-' + esc(m.cle) + '">' + tete + '<div class="jx-adet" id="' + id + '">' +
    '<h5>🎅 Le podium du roi</h5>' + podium + '<h5>🏆 Les records</h5><ul class="jx-ml">' + recs + "</ul>" +
    '<h5>📈 La course au roi, jour par jour</h5>' + htmlCourbeRoi(m, m.cle) + '<h5>🏆 La courbe d\'un record</h5>' + htmlCourbeRecord(m, m.cle, jeuC, jeux) + "</div></div>";
}

/* ---------- 📈 les courbes (SVG fait main, aucune bibliothèque) : données de l'op « historique » (serveur Historique.js) ---------- */
/** l'historique reçu : { h: { courant, archives }, etat: "" (pas demandé) | "attente" | "ok" | "vieux" (ancien serveur, sans historique) | "echec", t } */
const JX_HISTO = { h: null, etat: "", t: 0, en: false, rate: 0, vieuxSrv: false };   // vieuxSrv : le serveur a répondu sans historique (seul cas où l'on arrête de demander)   // rate : échecs d'affilée (attente doublée à chaque fois)
const JX_COURBE = {};   // le jeu de la courbe d'un record, par mois (« c » = le mois en cours)
const JX_GDATA = {};    // les données de chaque courbe dessinée (pour la lecture au toucher)
function jxHistoCourant() {
  if (!JX_HISTO.h) return null; if (JX_HISTO.h.courant) return JX_HISTO.h.courant;
  // (relecture jeu-code-donnees) après le 24/12, Noël 2026 est passé dans les archives : les courbes de 📊 Stats le reprennent de là (résultat final)
  try { if (aventFige()) return JX_HISTO.h.archives.find(m => m.cle === "noel2026") || null; } catch (e) { }
  return null;
}
/** un mois reçu du serveur, nettoyé : seulement des jours (aaaammjj), des noms et des nombres */
function jxMoisPropre(m) {
  if (!m || typeof m !== "object" || typeof m.cle !== "string" || !Array.isArray(m.jours) || !m.jours.length) return null;
  const n = m.jours.length, serie = a => Array.isArray(a) && a.length === n ? a.map(v => typeof v === "number" && isFinite(v) ? v : null) : null;
  const carte = o => { const r = {}; if (o && typeof o === "object") Object.keys(o).forEach(k => { const s = serie(o[k]); if (s) r[k] = s; }); return r; };
  const jeux = {}; Object.keys(m.jeux || {}).forEach(j => { const J = m.jeux[j]; if (J && typeof J === "object") jeux[j] = { nom: String(J.nom || j), ico: String(J.ico || "🎮"), bas: !!J.bas, s: carte(J.s) }; });
  const F = m.final && typeof m.final === "object" ? m.final : {};
  return { cle: m.cle, titre: String(m.titre || m.cle), fige: !!m.fige, jours: m.jours.map(Number), jeux,
    roi: { pts: carte(m.roi && m.roi.pts), rang: carte(m.roi && m.roi.rang) },
    final: { roi: (Array.isArray(F.roi) ? F.roi : []).filter(x => x && typeof x.nom === "string").map(x => ({ nom: x.nom, pts: +x.pts || 0, or: +x.or || 0 })),
      records: (Array.isArray(F.records) ? F.records : []).filter(x => x && typeof x.nom === "string" && typeof x.jeu === "string" && isFinite(+x.score)).map(x => ({ jeu: x.jeu, nom: x.nom, score: +x.score })) } };
}
/** demande l'historique au serveur (seulement pour 📊 Stats et 📜 Archives ; au plus toutes les 2 minutes) */
function jxChargerHisto(force, pre) {   // pre : ⚡ 15/12 préchargement silencieux après l'ouverture (js/etat-connu.js, ecPrechargerHisto), quel que soit l'onglet
  try {
    if (!jxActif() || (!pre && (jxMode() !== "jeux" || jxOnglet() !== "classement")) || JX_HISTO.en) return;
    if (!force && JX_HISTO.vieuxSrv) return;   // ancien serveur : on ne réinsiste pas (une nouvelle ouverture de l'appli redemande) ; hors ligne, on redemande dès que le serveur répond
    // (relecture jeu-code-donnees) en cas d'échec, l'attente double à chaque fois : 20 s, 40 s, 80 s… jusqu'à 10 min, pour ne pas marteler le serveur
    const pause = JX_HISTO.etat === "ok" ? 600000 : Math.min(600000, 20000 * Math.pow(2, JX_HISTO.rate));
    if (!force && Date.now() - JX_HISTO.t < pause) return;
    let enLigne = false; try { enLigne = SOURCE === "api" && !simulation(); } catch (e) { }
    if (!enLigne) { if (pre) return; if (!JX_HISTO.h && JX_HISTO.etat !== "vieux") { JX_HISTO.etat = "vieux"; jxMajStats(); } return; }   // hors ligne : simple affichage, sans bloquer la prochaine demande
    JX_HISTO.en = true; JX_HISTO.t = Date.now(); if (!JX_HISTO.h) JX_HISTO.etat = "attente";
    const rate = () => { if (pre) { JX_HISTO.t = 0; if (!JX_HISTO.h) JX_HISTO.etat = ""; return; } JX_HISTO.rate++; if (!JX_HISTO.h) JX_HISTO.etat = "echec"; };   // préchargement raté : ne compte pas (les Stats redemandent dès leur ouverture)
    posterAdmin({ action: "avent", op: "historique" }).then(rep => {
      if (rep && rep.ok && rep.historique && typeof rep.historique === "object") {
        JX_HISTO.h = { courant: jxMoisPropre(rep.historique.courant), archives: (Array.isArray(rep.historique.archives) ? rep.historique.archives : []).map(jxMoisPropre).filter(Boolean) }; JX_HISTO.etat = "ok"; JX_HISTO.rate = 0; }
      else if (rep && rep.ok) { JX_HISTO.etat = "vieux"; JX_HISTO.vieuxSrv = true; }   // ancien serveur : il répond l'état de l'Avent, sans historique
      else rate();
    }).catch(rate).then(() => { JX_HISTO.en = false; jxMajStats(); });
  } catch (e) { JX_HISTO.en = false; }
}
/** combien de jours ont au moins un score, pour un jeu */
function jxJoursJeu(J) { let n = 0; const S = Object.values(J.s); for (let i = 0; S.length && i < S[0].length; i++) if (S.some(v => typeof v[i] === "number")) n++; return n; }
/** le jeu de la courbe du record : celui choisi (record touché, petit menu), sinon le plus récent qui a au moins 2 jours de scores, sinon le plus récent */
function jxJeuCourbe(H, joues) {
  const ok = j => H && H.jeux[j]; if (ok(JX_COURBE.c)) return JX_COURBE.c;
  const L = (joues || []).filter(ok), deux = L.filter(j => jxJoursJeu(H.jeux[j]) >= 2);
  return deux[deux.length - 1] || L[L.length - 1] || (H ? Object.keys(H.jeux)[0] : "") || "";
}
/** la place d'une courbe pas encore là (même taille que la courbe : rien ne saute à son arrivée) */
function htmlCourbeAttente(t, court) { return court ? '<div class="jx-gatt jx-gcourt"><p class="jx-vide">' + t + "</p></div>" : '<div class="jx-gz jx-gatt"><p class="jx-vide">' + t + '</p></div><ul class="jx-leg"></ul><p class="jx-glu">&nbsp;</p>'; }   // court : « bientôt » (ancien serveur), rien à réserver
function jxCourbeIndispo(H) {
  if (H) return "";
  if (JX_HISTO.etat === "ok") return "📈 Pas de courbe en ce moment : elles reviennent avec les prochains jeux.";   // historique reçu, mais aucun mois en cours
  return JX_HISTO.etat === "vieux" || JX_HISTO.etat === "echec" ? "📈 Les courbes arrivent bientôt." : "⏳ Les courbes arrivent…";
}
/** les courbes de Noël 2026 partent du 2 décembre (Théo, 03/12) : le 1er, les scores ont été remis à zéro (serveur V121), ce jour-là ne compte pas.
 *  Seulement pour DESSINER : le reste (hier soir, bond du jour) garde tous les jours. */
const JX_COURBE_DEBUT = 20261202;
function jxPourCourbe(H) {
  const d = H && H.jours ? H.jours.findIndex(j => j >= JX_COURBE_DEBUT) : -1; if (d <= 0) return H;
  const n = H.jours.length, coupe = o => { const r = {}; Object.keys(o || {}).forEach(k => { r[k] = Array.isArray(o[k]) && o[k].length === n ? o[k].slice(d) : o[k]; }); return r; };
  const jeux = {}; Object.keys(H.jeux || {}).forEach(j => { jeux[j] = Object.assign({}, H.jeux[j], { s: coupe(H.jeux[j].s) }); });
  return Object.assign({}, H, { jours: H.jours.slice(d), jeux, roi: { pts: coupe(H.roi && H.roi.pts), rang: coupe(H.roi && H.roi.rang) } });
}
function htmlCourbeRoi(H, id) {
  const pas = jxCourbeIndispo(H); if (pas) return htmlCourbeAttente(pas, /bientôt|Pas de courbe/.test(pas));
  H = jxPourCourbe(H);
  const S = Object.keys(H.roi.pts).map(nom => ({ nom, v: H.roi.pts[nom] }));
  if (!S.length) return htmlCourbeAttente("Personne n'a encore de point.");
  return htmlCourbes("roi-" + id, H.jours, S, { min0: true, roi: true, fmt: v => v + " pt" + (v > 1 ? "s" : ""), axe: v => String(v) });
}
function htmlCourbeRecord(H, id, jeu, jeux) {
  const pas = jxCourbeIndispo(H); if (pas) return htmlCourbeAttente(pas, /bientôt|Pas de courbe/.test(pas));
  H = jxPourCourbe(H);
  const L = (jeux || []).filter(j => H.jeux[j]); if (!L.length || !H.jeux[jeu]) return htmlCourbeAttente("Aucun record pour l'instant.");
  const J = H.jeux[jeu], S = Object.keys(J.s).map(nom => ({ nom, v: J.s[nom] }));
  const menu = '<label class="jx-gsel"><span>Jeu :</span><select data-jx-gsel="' + esc(id) + '" aria-label="Le jeu de la courbe">' + L.map(j => '<option value="' + esc(j) + '"' + (j === jeu ? " selected" : "") + ">" + esc(H.jeux[j].ico + " " + H.jeux[j].nom) + "</option>").join("") + "</select></label>";
  if (jxJoursJeu(J) < 2) return menu + htmlCourbeAttente("📈 La courbe se dessine dès le 2e jour de jeu.", true);
  return menu + htmlCourbes("rec-" + id, H.jours, S, { bas: J.bas, fmt: v => jxFmtJeu(H, jeu, v), axe: (jxDefJeu(H, jeu) && (jxDefJeu(H, jeu).axe || (jxDefJeu(H, jeu).manches && JEUX_AVENT.rennes.axe))) || jxNombre, note: J.bas ? "plus haut = plus rapide (meilleur)" : "" });
}
/** 🖊️ le dessin : une ligne par joueur (sa couleur de pilote, « toi » plus épais et devant), axe des jours, quelques repères, légende simple ; au toucher, la valeur de chacun ce jour-là */
function jxPasNet(lo, hi) { const brut = (hi - lo) / 3 || 1, p = Math.pow(10, Math.floor(Math.log10(brut))), m = brut / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p; }
function htmlCourbes(id, jours, S, o) {
  const W = 340, H = 170, g = 34, dr = 10, h = 8, b = 20, n = jours.length, moi = jxNom();
  const vals = []; S.forEach(s => s.v.forEach(v => { if (typeof v === "number") vals.push(v); }));
  if (!vals.length) return htmlCourbeAttente("Aucun score pour l'instant.");
  let lo = o.min0 ? 0 : Math.min(...vals), hi = Math.max(...vals); if (hi === lo) { hi += 1; if (!o.min0) lo = Math.max(0, lo - 1); }
  const pas = jxPasNet(lo, hi); lo = Math.floor(lo / pas) * pas; hi = Math.ceil(hi / pas) * pas;
  const X = i => n > 1 ? g + i * (W - g - dr) / (n - 1) : (g + W - dr) / 2, Y = v => { const t = (v - lo) / (hi - lo || 1); return o.bas ? h + t * (H - h - b) : H - b - t * (H - h - b); };
  const coul = nom => { try { return couleur(nom); } catch (e) { return "var(--p0)"; } };
  let grille = ""; for (let v = lo; v <= hi + pas / 2; v += pas) { const y = Y(v).toFixed(1); grille += '<line x1="' + g + '" x2="' + (W - dr) + '" y1="' + y + '" y2="' + y + '" class="jx-gg"/><text x="' + (g - 5) + '" y="' + y + '" class="jx-gt jx-gy">' + esc(o.axe(Math.round(v * 10) / 10)) + "</text>"; }
  const ecart = Math.max(1, Math.ceil(n / Math.floor((W - g - dr) / 30))), ix = [];   // un jour sur « ecart » (30 px au moins entre deux étiquettes)
  if (o.ticks) { o.ticks.forEach(i => { const d = ix.length ? X(i) - X(ix[ix.length - 1]) : 99; if (d >= (ix.length === 1 ? 48 : 30)) ix.push(i); }); }   // 🎮 2027 : les repères choisis (le 1er jeu de chaque mois), 30 px au moins entre deux
  else { for (let i = 0; i < n; i += ecart) ix.push(i); if (n > 1 && ix[ix.length - 1] !== n - 1) { if (X(n - 1) - X(ix[ix.length - 1]) < 30) ix.pop(); ix.push(n - 1); }
    if (ix.length > 1 && X(ix[1]) - X(ix[0]) < 48) ix.splice(1, 1); }   // (relecture jeu-joueur) le 1er repère dit le mois (« 2 déc. ») : place pour lui
  const xCourt = o.xCourt || (i => String(jours[i] % 100)), xLong = o.xLong || (i => jxJourTexte(jours[i]));   // 🎮 2027 : des mois ou des jeux au lieu des jours (par défaut : les jours de Noël)
  const xLire = o.xLire || (i => "Le " + jxJourTexte(jours[i])), xBond = o.xBond || (i => "le " + jxJourTexte(jours[i]));
  const axeX = ix.map((i, k) => '<text x="' + X(i).toFixed(1) + '" y="' + (H - 5) + '" class="jx-gt jx-gxl' + (k ? "" : " jx-gx0") + '">' + esc(k ? xCourt(i) : xLong(i)) + "</text>").join("");
  // 🎮 2027 (Théo, 05/12/2026) : le mois en cours sur fond coloré, marqué « provisoire » (o.prov = l'indice de son 1er point)
  if (typeof o.prov === "number" && o.prov >= 0 && o.prov < n) { const x0 = Math.max(g, n > 1 ? X(o.prov) - (X(1) - X(0)) / 2 : g);
    grille += '<rect class="jx-gprov" x="' + x0.toFixed(1) + '" y="' + h + '" width="' + Math.max(2, W - dr - x0).toFixed(1) + '" height="' + (H - h - b) + '"/><text class="jx-gt jx-gprovt" x="' + (W - dr - 3) + '" y="' + (h + 9) + '">provisoire</text>'; }
  const ordre = S.slice().sort((a, c) => (a.nom === moi) - (c.nom === moi));   // « toi » dessiné en dernier (devant)
  // à égalité, les points finaux se superposent : on les étale un peu à la verticale (5 px), pour les voir tous
  const fins = {}, decal = {}; S.forEach(s => { let f = null; s.v.forEach((v, i) => { if (typeof v === "number") f = i; }); if (f === null) return; const k = f + ":" + s.v[f]; (fins[k] = fins[k] || []).push(s.nom); });
  Object.values(fins).forEach(l => l.forEach((nom, i) => { decal[nom] = (i - (l.length - 1) / 2) * 5; }));
  const lignes = ordre.map(s => { let d = "", fin = null; s.v.forEach((v, i) => { if (typeof v !== "number") return; d += (d ? "L" : "M") + X(i).toFixed(1) + " " + Y(v).toFixed(1); fin = i; });
    if (fin === null) return ""; const m = s.nom === moi;
    return '<g class="jx-gs' + (m ? " moi" : "") + (o.fx && o.fx === s.nom ? " on" : "") + '" data-n="' + esc(s.nom) + '" style="--c:' + coul(s.nom) + '"><path pathLength="1" d="' + d + '"/><circle cx="' + X(fin).toFixed(1) + '" cy="' + (Y(s.v[fin]) + (decal[s.nom] || 0)).toFixed(1) + '" r="' + (m ? 4.5 : 3.5) + '"/></g>'; }).join("");
  const der = s => { for (let i = s.v.length - 1; i >= 0; i--) if (typeof s.v[i] === "number") return s.v[i]; return null; };
  const meilleur = (a, c) => { const x = der(a), y = der(c); if (x === null) return 1; if (y === null) return -1; return o.bas ? x - y : y - x; };
  // 🏆 (Théo, 15/12/2026) avec o.fx (le Classement) : chaque nom de la légende est un bouton qui fait ressortir sa ligne (retoucher : tout le monde)
  const leg = S.slice().sort(meilleur).map(s => { const v = der(s), dedans = '<i style="background:' + coul(s.nom) + '" aria-hidden="true"></i>' + esc(s.nom) + (s.nom === moi ? '<span class="sr"> (toi)</span>' : "") + (v !== null ? " <b>" + esc((o.fmtLeg || o.fmt)(v)) + "</b>" : "");   // o.fmtLeg : la légende courte du Classement (Théo, 15/12/2026)
    return '<li class="' + (s.nom === moi ? "moi" : "") + '">' + (o.fx !== undefined ? '<button type="button" class="jxc-fx" data-jxc-fx="' + esc(s.nom) + '" aria-pressed="' + (o.fx === s.nom) + '" style="--c:' + coul(s.nom) + '">' + dedans + "</button>" : dedans) + "</li>"; }).join("");
  // ⚡ le grand bond (03/12, Théo : « montre-moi pour voir ») : sur la course au roi, LE jour où quelqu'un a gagné le plus de points d'un coup (le 1er arrivé à égalité)
  const finDe = nom => { const s = S.find(x => x.nom === nom); let f = -1; if (s) s.v.forEach((v, i) => { if (typeof v === "number") f = i; }); return f; };
  let gb = null; if (o.roi && JX_GRAND_BOND && o.bond !== false) S.forEach(s => { for (let i = 1; i < n; i++) { const a = s.v[i - 1], c = s.v[i]; if (typeof a === "number" && typeof c === "number" && c - a > 0 && (!gb || c - a > gb.d || (c - a === gb.d && i < gb.i))) gb = { nom: s.nom, i, d: c - a, v: c }; } });
  const bond = gb ? '<g class="jx-gbd" style="--c:' + coul(gb.nom) + '"><circle cx="' + X(gb.i).toFixed(1) + '" cy="' + (Y(gb.v) + (gb.i === finDe(gb.nom) ? decal[gb.nom] || 0 : 0)).toFixed(1) + '" r="6"/><text x="' + X(gb.i).toFixed(1) + '" y="' + Math.max(8, Y(gb.v) - 15).toFixed(1) + '">⚡</text></g>' : "";
  JX_GDATA[id] = { jours, S, fmt: o.fmt, bas: o.bas, X, n, W, roi: !!o.roi, lire: xLire, gb: gb ? { nom: gb.nom, d: gb.d, quand: xBond(gb.i) } : null };
  const resume = S.slice().sort(meilleur).map(s => s.nom + " " + (der(s) !== null ? o.fmt(der(s)) : "—")).join(", ");
  return '<div class="jx-gz"><svg class="jx-svg' + (o.fx ? " fx" : "") + '" data-jxg="' + esc(id) + '" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(o.aria ? o.aria + " ; à la fin : " + resume : "Courbe jour par jour, du " + jxJourTexte(jours[0]) + " au " + jxJourTexte(jours[n - 1]) + " ; dernier jour : " + resume) + '">' +
    '<defs><clipPath id="jx-clip-' + esc(id) + '"><rect class="jx-gclip" x="0" y="0" width="' + W + '" height="' + H + '"/></clipPath></defs>' +
    grille + axeX + '<line class="jx-gx" x1="0" x2="0" y1="' + h + '" y2="' + (H - b) + '" visibility="hidden"/><g class="jx-glig" clip-path="url(#jx-clip-' + esc(id) + ')">' + lignes + bond + "</g></svg></div>" +
    '<ul class="jx-leg">' + leg + '</ul><p class="jx-glu" aria-live="polite"' + (o.lecture === false ? " hidden" : "") + '>' + (o.note ? esc(o.note) + " · " : "") + esc(o.aide || "touche la courbe pour lire un jour") + "</p>" +
    (gb && !o.sansBond ? '<p class="jx-gbt"><span aria-hidden="true">⚡</span> Le grand bond : <b>' + esc(gb.nom) + "</b>, +" + esc(o.fmt(gb.d)) + " " + esc(xBond(gb.i)) + "</p>" : "") +   // ⚡ sous la lecture du jour (qui garde sa place de 2 lignes)
    (o.roi && n > 1 && o.rejouer !== false ? '<button type="button" class="jx-rejouer" data-jx-rejouer="' + esc(id) + '"><span aria-hidden="true">▶️</span> Rejouer la course</button>' : "");
}
/** ⚡ le grand bond sur la courbe du roi : à montrer à Théo avant de le garder (03/12) */
const JX_GRAND_BOND = true;
/** ▶️ REJOUER LA COURSE (03/12, Théo : « c'est toujours fun ») : la course au roi se redessine jour après jour (un rideau qui s'ouvre de gauche à droite),
 *  avec, sous la courbe, qui mène ce jour-là. Environ 0,4 s par jour (6 s au plus). Mouvement réduit demandé : directement le dernier jour.
 *  Un 2e toucher pendant la course l'arrête (tout s'affiche). Rien ne se redessine pendant (JX_GESTE.anim). */
function jxRejouer(id, btn) {
  const D0 = JX_GDATA[id], svg = document.querySelector('svg[data-jxg="' + id + '"]'); if (!D0 || !svg) return;
  const rect = svg.querySelector(".jx-gclip"), z = svg.closest(".jx-gz"), p = z && z.nextElementSibling && z.nextElementSibling.nextElementSibling;
  if (!rect || !p) return;
  const fin = () => { rect.setAttribute("width", D0.W); JX_GESTE.anim = 0; svg.classList.remove("rejoue"); if (btn) { btn.innerHTML = '<span aria-hidden="true">▶️</span> Rejouer la course'; btn.removeAttribute("aria-pressed"); } };
  if (svg._rejoue) { svg._rejoue = 0; fin(); return; }   // 2e toucher : on arrête
  const tete = i => { const l = D0.S.filter(s => typeof s.v[i] === "number" && s.v[i] > 0).sort((a, c) => c.v[i] - a.v[i]); if (!l.length) return "personne n'a encore de point";
    const ex = l.filter(s => s.v[i] === l[0].v[i]); return (ex.length > 1 ? ex.map(s => s.nom).join(" et ") + " à égalité" : "👑 " + l[0].nom + " en tête") + " · " + D0.fmt(l[0].v[i]); };
  if (reduit) { fin(); p.textContent = D0.lire(D0.n - 1) + " : " + tete(D0.n - 1); return; }
  const parJour = Math.min(400, 6000 / D0.n), duree = parJour * D0.n, t0 = performance.now(); let dernier = -1;
  const jeton = svg._rejoue = (svg._jeton = (svg._jeton || 0) + 1); svg.classList.add("rejoue"); JX_GESTE.anim = t0 + duree + 300;
  if (btn) { btn.innerHTML = '<span aria-hidden="true">⏹️</span> Arrêter'; btn.setAttribute("aria-pressed", "true"); }
  const pas = now => {
    if (svg._rejoue !== jeton) return;   // arrêtée ou relancée entre-temps : cette boucle-ci s'efface
    if (!svg.isConnected) { svg._rejoue = 0; JX_GESTE.anim = 0; return; }
    const f = Math.min(1, (now - t0) / duree), i = Math.min(D0.n - 1, Math.floor(f * D0.n));
    rect.setAttribute("width", Math.min(D0.W, D0.X(i) + (D0.n > 1 ? (D0.X(1) - D0.X(0)) * ((f * D0.n) % 1) : 0) + 6).toFixed(1));
    if (i !== dernier) { dernier = i; p.textContent = D0.lire(i) + " : " + tete(i); }
    if (f < 1) requestAnimationFrame(pas); else { svg._rejoue = 0; fin(); p.textContent = D0.lire(D0.n - 1) + " : " + tete(D0.n - 1); }
  };
  rect.setAttribute("width", "0"); requestAnimationFrame(pas);
}
/** au toucher (ou à la souris) : la ligne du jour et les valeurs de chacun, sans rien redessiner */
function jxLireCourbe(svg, e) {
  const D0 = JX_GDATA[svg.dataset.jxg]; if (!D0) return;
  const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) * D0.W / r.width; let i = 0, best = 1e9;
  for (let k = 0; k < D0.n; k++) { const d = Math.abs(D0.X(k) - x); if (d < best) { best = d; i = k; } }
  const l = svg.querySelector(".jx-gx"); l.setAttribute("x1", D0.X(i).toFixed(1)); l.setAttribute("x2", D0.X(i).toFixed(1)); l.setAttribute("visibility", "visible");
  const vs = D0.S.filter(s => typeof s.v[i] === "number").sort((a, c) => D0.bas ? a.v[i] - c.v[i] : c.v[i] - a.v[i]);
  const z = svg.closest(".jx-gz"), lg = z && z.nextElementSibling, p = lg && lg.nextElementSibling;
  if (p) p.textContent = D0.lire(i) + " : " + (vs.length ? vs.map(s => s.nom + " " + D0.fmt(s.v[i])).join(" · ") : "personne encore");
}

/* ---------- 🧘 03/12 (Théo : « des fois ça saute à l'écran ») : ce qui arrive plus tard ne fait plus sauter la page ----------
   - les stats se mettent à jour BLOC PAR BLOC (data-jxb) : seul ce qui a changé est remplacé, le reste ne bouge pas (et le navigateur garde la page en place) ;
   - jamais pendant qu'un doigt touche l'écran ou que la page défile : la mise à jour attend que ce soit calme ;
   - l'interrupteur Bourse / Jeux reste sous le doigt (la page ne remonte plus en haut) ;
   - la ligne « Fais ton portrait » se pose dans le même dessin que la page (avant : retirée puis remise un instant après, 89 px de saut à chaque fois) ;
   - le petit jeu de la semaine (2027), qui arrive après la réponse du serveur, a sa place gardée (hauteur de la dernière fois). */
/** remplace dans z seulement les enfants (même clé data-jxb, dans le même ordre) qui ont changé ; un enfant marqué data-jxp est mis à jour de la même façon à l'intérieur */
function jxPatch(z, html) {
  if (z._h === html) return false;
  const t = document.createElement("template"); t.innerHTML = html;
  jxPatchNoeuds(z, t.content); z._h = html; return true;
}
function jxPatchNoeuds(z, src) {
  const n = [...src.children], o = [...z.children];
  if (n.length !== o.length || n.some((x, i) => !x.dataset.jxb || x.dataset.jxb !== o[i].dataset.jxb)) { z.replaceChildren(...n); return; }
  n.forEach((x, i) => { const y = o[i]; if (y.outerHTML === x.outerHTML) return;
    if (x.dataset.jxp !== undefined && y.cloneNode(false).outerHTML === x.cloneNode(false).outerHTML) jxPatchNoeuds(y, x); else y.replaceWith(x); });
}
/** 🧘 la page est-elle calme (aucun doigt posé, aucun défilement depuis 400 ms) ? sinon on réessaie un peu plus tard */
const JX_GESTE = { doigt: 0, t: 0, on: false, anim: 0 };   // anim : une course rejouée en cours (rien ne se redessine pendant)
function jxEcouterGestes() {
  if (JX_GESTE.on) return; JX_GESTE.on = true;
  const o = { passive: true, capture: true };
  addEventListener("touchstart", e => { JX_GESTE.doigt = e.touches ? e.touches.length : 1; JX_GESTE.t = performance.now(); }, o);
  addEventListener("touchend", e => { JX_GESTE.doigt = e.touches ? e.touches.length : 0; JX_GESTE.t = performance.now(); }, o);
  addEventListener("touchcancel", () => { JX_GESTE.doigt = 0; JX_GESTE.t = performance.now(); }, o);
  addEventListener("scroll", () => { JX_GESTE.t = performance.now(); }, o);
}
function jxQuandCalme(f, n) {
  n = n || 0;
  if (n < 40 && (JX_GESTE.doigt > 0 || performance.now() - JX_GESTE.t < 400 || performance.now() < JX_GESTE.anim)) { clearTimeout(jxQuandCalme._t); jxQuandCalme._t = setTimeout(() => jxQuandCalme(f, n + 1), 250); return; }
  f();
}
/** 🎲 le petit jeu de la semaine (2027) : sa place est gardée tant que le serveur n'a pas confirmé l'heure (hauteur de la dernière fois, sur l'appareil) */
function jxPlaceSemaine() {
  try { const v = document.querySelector("#v-trophees"); if (!v) return; let r = v.querySelector(":scope > .jx-semres"); if (v.classList.contains("cj-on")) { if (r) r.remove(); return; }   /* les cases : aucune place à garder */ const b = v.querySelector(":scope > .sem-bloc");
    if (b && b.offsetHeight) { try { stock.set("versus.jxSemH", String(Math.round(b.offsetHeight))); } catch (e) { } }
    const h = +(stock.get("versus.jxSemH") || 0), attend = jxActif() && jxMode() === "jeux" && !b && h > 0 && typeof SEM_HEURE !== "undefined" && !SEM_HEURE && !SEM_ECHEC && typeof semPeutCharger === "function" && semPeutCharger() && Date.now() - (jxPlaceSemaine.t0 || 0) < 6000;
    if (!attend) { if (r) r.remove(); return; }
    if (!r) { if (!jxPlaceSemaine.t0) { jxPlaceSemaine.t0 = Date.now(); setTimeout(jxPlaceSemaine, 6100); } v.insertAdjacentHTML("beforeend", '<div class="jx-semres" aria-hidden="true"></div>'); r = v.querySelector(":scope > .jx-semres"); }
    r.style.height = h + "px";
  } catch (e) { /* jamais bloquant */ }
}

/* ---------- branchements : par-dessus le Podium (rien ne change si jxActif() est faux) ---------- */
function jxRanger() {
  const v = document.querySelector("#v-trophees"); if (!v) return;
  const on = jxActif() && !!v.querySelector(".jx-switch"), m = jxMode(), o = jxOnglet();
  v.classList.toggle("jx-bourse", on && m !== "jeux"); v.classList.toggle("jx-jeux", on && m === "jeux"); v.classList.toggle("jx-vitrine", on && m === "vitrine");   // la vitrine cache ce qui est des jeux, comme la Bourse
  JX_ONGLETS.forEach(t => v.classList.toggle("jxo-" + t[0], on && m === "jeux" && o === t[0]));   // 🗂️ le sous-onglet : ce qui est à côté de la page (calendrier, mini-jeu, petit jeu de la semaine) ne se montre que dans 🎮 Jouer
  if (on) jxMajPastille();
}
/** 🗂️ passer d'un sous-onglet à l'autre SANS redessiner le Podium : les onglets restent sous le doigt, seul le contenu change */
function jxAllerOnglet(o, b) {
  if (jxOnglet() === o) return;
  const tabs = document.querySelector("#v-trophees .jx-tabs"), y0 = tabs ? tabs.getBoundingClientRect().top : -1;
  jxChoisirOnglet(o); JX_ARCHV.on = false; JX_OBJ.q = ""; JX_OBJ.nouv = null;
  document.querySelectorAll("#v-trophees .jx-tabs [data-jxo]").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.jxo === o)));
  jxRanger();
  const z = document.querySelector("#v-trophees .jx-stats"); if (z) jxPatch(z, htmlJeuxOnglet());
  try { if (tabs && y0 >= 0 && y0 < innerHeight) window.scrollBy(0, tabs.getBoundingClientRect().top - y0); } catch (e) { }
  if (b) try { b.focus({ preventScroll: true }); } catch (e) { }
  jxChargerHisto();
}
/** redessine la section du sous-onglet (bloc par bloc, et seulement quand la page est calme) */
function jxMajStats() {
  try { if (!jxActif() || jxMode() !== "jeux") return;
    jxQuandCalme(() => { try { const z = document.querySelector("#v-trophees .jx-stats"); if (z && jxActif() && jxMode() === "jeux") jxPatch(z, htmlJeuxOnglet()); } catch (e) { } }); } catch (e) { /* jamais bloquant */ }
}
/* ---------- 👉 (Théo, 03/12) glisser à gauche / à droite pour passer au sous-onglet voisin du Podium ----------
   🎮 Jeux : Jouer › Classement › Stats › Butin ; 🏁 Bourse : Course › Stand › Écurie (v22.07 : toutes les rangées, voir jxRangees).
   Jamais sur ce qui se glisse déjà : la piste et les dessins (canvas), une courbe qu'on lit au doigt, un champ, une rangée qui défile de côté, une fenêtre ouverte.
   Un vrai glissement seulement : au moins 60 px, nettement plus de côté que vers le bas, en moins de 0,7 s (sinon c'est qu'on fait défiler la page). */
const JX_GLISSE_NON = "canvas, svg.jx-svg, .nvs, .cg-scene, .gp-outils, input, select, textarea, [contenteditable], .av-ov, .mj-ov, [role=dialog], dialog, [data-pas-glisser]";
/* (Théo, 05/12 : « dans Podium › Bourse, glisser ne fait rien ») · la carte de la course occupait presque tout l'écran et était exclue en entier :
   en 🗺️ 2D dans la page, elle n'a aucun geste à un doigt (seulement toucher un pilote ; zoom et déplacement seulement en plein écran) → on y glisse comme ailleurs.
   La 3D (canvas : un doigt fait tourner la caméra), le plein écran et les boutons de la carte (.gp-outils) restent exclus.
   Et la durée se mesure à l'heure des gestes (e.timeStamp) : pendant que la course s'anime, le téléphone traite le doigt en retard et un glissement rapide
   passait pour « trop lent » (> 0,7 s). */
function jxGlisseNon(c) {
  if (c.closest(JX_GLISSE_NON)) return true;
  const pi = c.closest("#gp-piste, .gp-scene"); if (!pi) return false;
  const p = pi.closest("#gp-piste") || pi; return !p.classList.contains("en2d") || !!p.querySelector("canvas") || (typeof GP_PLEIN !== "undefined" && !!GP_PLEIN);   // 3D, ou carte en plein écran : ses gestes à elle
}
function jxHeureGeste(e) { const t = e && e.timeStamp, n = performance.now(); return t > 0 && t <= n + 50 && n - t < 5000 ? t : n; }   // l'heure du geste (pas celle où la page a pu le lire)
function jxBrancherGlisser() {
  /* v24.12 (Théo, 18/12 : « le slide ne marche plus » sur une Collection vide) : l'écoute est sur toute la page (la zone vide sous un contenu court n'est pas dans #v-trophees) ; seulement quand le Podium est affiché */
  const v = document; if (v._jxg) return; v._jxg = true; let d = null;
  const podiumAffiche = () => { try { const z = document.querySelector("#v-trophees"); return !!z && !z.hidden && VUE_AFFICHEE === "trophees"; } catch (e) { return false; } };
  v.addEventListener("touchstart", e => { d = null;
    try { if (!podiumAffiche() || !jxActif() || !e.touches || e.touches.length !== 1) return; const c = e.target, t = e.touches[0];
      if (!c || !c.closest || jxGlisseNon(c)) return;
      if (c.closest("#toast, nav[aria-label='Navigation'], .tuto, .voile:not([hidden])")) return;
      for (let n = c; n && n !== document.body; n = n.parentElement) if (n.scrollWidth > n.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(n).overflowX)) return;   // elle défile déjà de côté
      d = { x: t.clientX, y: t.clientY, t: jxHeureGeste(e) }; } catch (er) { d = null; } }, { passive: true });
  v.addEventListener("touchcancel", () => { d = null; }, { passive: true });
  v.addEventListener("touchend", e => { if (!d) return; const D0 = d; d = null;
    try { if (e.touches && e.touches.length) return;   // un 2e doigt est resté : c'était un pincement
      const t = e.changedTouches && e.changedTouches[0]; if (!t) return; const dx = t.clientX - D0.x, dy = t.clientY - D0.y;
      if (Math.abs(dx) < 60 || Math.abs(dx) < 2 * Math.abs(dy) || jxHeureGeste(e) - D0.t > 700) return;
      jxGlisserVers(dx < 0 ? 1 : -1); } catch (er) { } }, { passive: true });
}
/** v22.07 (Théo, 04/12 : « le slide avec le doigt pour tous les onglets et sous-onglets ») · les rangées d'onglets, de la plus intérieure à celle du haut :
 *  🏁 Bourse : Trophées (Succès › Gant › Légendes › Titres) › Course · Stand · Écurie · Trophées › 🏁 Bourse · 🎮 Jeux · 🗄️ Vitrine
 *  🎮 Jeux : Jouer · Classement · Stats · Butin › le haut ; 🗄️ Vitrine : Ma vitrine · Collection › le haut.
 *  Au bout d'une rangée, on passe à la voisine du dessus (fin de la Bourse → les Jeux → la Vitrine), et on arrive sur le premier onglet (ou le dernier, en revenant). Pas de tour complet. */
function jxRangees() {
  const m = jxMode(), haut = ".jx-switch [data-jx]";
  return m === "jeux" ? [".jx-butin-tabs [data-jx-sous]", ".jx-tabs [data-jxo]", haut] : m === "vitrine" ? [".mvit .ecu-fil [data-vit-fam]", ".vit-sous [data-vit-sous]", haut] : [".vit-tabs [data-vit], .vit-apart [data-vit]", ".saison .pod-tabs [data-pod]", haut];
}
function jxRangee(v, sel) { return [...v.querySelectorAll(sel)].filter(b => b.offsetParent !== null && !b.disabled); }
function jxActuel(L) { return L.findIndex(b => b.getAttribute("aria-pressed") === "true" || b.getAttribute("aria-selected") === "true"); }
/** sens 1 = l'onglet suivant (doigt vers la gauche), -1 = le précédent ; rend true si l'onglet a changé */
function jxGlisserVers(sens) {
  const v = document.querySelector("#v-trophees"); if (!v || !jxActif()) return false;
  const R = jxRangees(); let fait = -1;
  for (let k = 0; k < R.length; k++) { const L = jxRangee(v, R[k]), i = jxActuel(L); if (i < 0) continue; const n = L[i + sens]; if (!n) continue; n.click(); fait = k; break; }
  if (fait < 0) return false;
  if (fait > 0) {   // une rangée du dessus a changé : on arrive au bout de chaque rangée intérieure (le premier en avançant, le dernier en revenant)
    const R2 = jxRangees(); for (let k = fait === R.length - 1 ? R2.length - 2 : fait - 1; k >= 0; k--) {   /* seulement les rangées à l'intérieur de celle qui a changé */ const L = jxRangee(document.querySelector("#v-trophees"), R2[k]); if (!L.length) continue; const c = sens > 0 ? L[0] : L[L.length - 1]; if (jxActuel(L) !== L.indexOf(c)) c.click(); } }
  const v2 = document.querySelector("#v-trophees"), m = jxMode();
  if (!reduit && v2) { const z = v2.querySelector(m === "jeux" ? ".jx-stats" : ".saison .s-corps"); if (z) { z.classList.remove("jx-glisse-g", "jx-glisse-d"); void z.offsetWidth; z.classList.add(sens > 0 ? "jx-glisse-g" : "jx-glisse-d");
    setTimeout(() => z.classList.remove("jx-glisse-g", "jx-glisse-d"), 260); } }
  return true;
}
function brancherJeux(v) {
  jxEcouterGestes(); jxBrancherGlisser();
  v.querySelectorAll("[data-jx]").forEach(b => b.addEventListener("click", () => { if (jxMode() === b.dataset.jx) return;
    const y0 = b.closest(".jx-switch").getBoundingClientRect().top; jxChoisir(b.dataset.jx); rendreTrophees();
    try { const s = document.querySelector("#v-trophees .jx-switch");   // 🧘 l'interrupteur reste sous le doigt (avant : la page remontait tout en haut)
      if (s && y0 >= 0 && y0 < innerHeight) window.scrollBy(0, s.getBoundingClientRect().top - y0); else window.scrollTo({ top: 0 }); } catch (e) { } }));
  v.querySelectorAll("[data-jxo]").forEach(b => b.addEventListener("click", () => jxAllerOnglet(b.dataset.jxo, b)));
  const z = v.querySelector(".jx-stats");   // un seul écouteur, sur la section, qui reste quand le contenu se redessine
  if (z && !z._jxb) { z._jxb = true;
    const refaire = (sel) => { jxPatch(z, htmlJeuxOnglet()); const n = sel && z.querySelector(sel); if (n) n.focus({ preventScroll: true }); };
    z.addEventListener("click", e => { const b = e.target.closest && e.target.closest("button"); if (!b || !z.contains(b)) return;
      if (b.dataset.jxTir) { jxTirBasculer(b, refaire); return; }   // 🔁⏱️ le tiroir d'un jeu (essais et temps de chacun)
      if (typeof jxsClic === "function") { const q = jxsClic(b); if (q) { refaire(q); return; } }   // 🎮 v22.08 : le classement des jeux de la saison
      if (b.dataset.jxCourbe !== undefined) { jxAllerCourbeRoi(); return; }   // 📈 vers la courbe du roi
      if (b.dataset.jxRejouer) { jxRejouer(b.dataset.jxRejouer, b); return; }   // ▶️ rejouer la course au roi
      if (b.dataset.jxArchv) { JX_ARCHV.on = b.dataset.jxArchv === "1"; if (JX_ARCHV.on) Object.keys(JX_ARCH).forEach(k => delete JX_ARCH[k]); refaire(JX_ARCHV.on ? "[data-jx-archv]" : '[data-jx-archv="1"]'); jxChargerHisto();
        const t = document.querySelector("#v-trophees .jx-tabs"); if (JX_ARCHV.on && t && t.getBoundingClientRect().top < 0) t.scrollIntoView({ block: "start" }); return; }   // 📜 les mois passés
      if (b.dataset.monde) { ouvrirMonde(b.dataset.monde); return; }   // 🗺️ un monde (🎖️ Butin)
      if (b.dataset.jxSous) { JX_OBJ.sous = b.dataset.jxSous; refaire('[data-jx-sous="' + b.dataset.jxSous + '"]'); return; }   // 🎖️ v22.13 : sous-onglet du Butin
      if (b.dataset.jxCoupe !== undefined) { if (typeof coupeDonnees === "function" && coupeDonnees()) { ouvrirCoupe(); return; }   // 🏆 la Coupe brisée (chargée à la demande)
        if (typeof chargerTresors === "function") chargerTresors().then(() => { if (coupeDonnees()) { ouvrirCoupe(); refaire("[data-jx-coupe]"); } else toast("🏆 La Coupe brisée se reconstitue avec les trésors des circuits : rien à montrer pour l'instant."); }).catch(() => toast("Coupe indisponible pour l'instant.")); return; }
      if (b.dataset.jxOnom) { const n = b.dataset.jxOnom; JX_OBJ.nom = JX_OBJ.nom === n ? null : n; JX_OBJ.tri = "tous"; JX_OBJ.q = ""; refaire('[data-jx-onom="' + n.replace(/["\\]/g, "\\$&") + '"]'); return; }   // 👆 🎁 un nom = ses objets (✕ Tous)
      if (b.dataset.jxOtri) { JX_OBJ.tri = b.dataset.jxOtri; JX_OBJ.q = ""; refaire('[data-jx-otri="' + b.dataset.jxOtri + '"]'); return; }   // 🔀 🎁 trier les objets
      if (b.dataset.jxObj) { JX_OBJ.q = JX_OBJ.q === b.dataset.jxObj ? "" : b.dataset.jxObj; refaire('[data-jx-obj="' + b.dataset.jxObj + '"]'); return; }   // 🎁 comment l'avoir
      if (b.dataset.jxEquip) { const [sl, id] = b.dataset.jxEquip.split("."); jxChoisir("bourse"); try { if (filtreEcuActif()) stock.set("versus.ecuFam", "jeux"); } catch (e) { } equiperMaintenant(sl, id); return; }   // 🎁 → l'Écurie, objet essayé
      if (b.dataset.jxRegles !== undefined) { JX_REGLES.v = !JX_REGLES.v; refaire("[data-jx-regles]"); return; }   // 👑 les règles du roi
      if (b.dataset.jxPlus) { const f = b.dataset.jxPlus; JX_KPI.plus[f] = !JX_KPI.plus[f]; refaire('[data-jx-plus="' + f + '"]'); return; }   // 📊 Voir plus / Réduire
      const k = b.dataset.jxk; if (k) { JX_KPI.k = JX_KPI.k === k ? "" : k; refaire('[data-jxk="' + k + '"]'); return; }   // 📊 une tuile : sa phrase entière
      const a = b.dataset.jxArch; if (a) { const l = [...z.querySelectorAll("[data-jx-arch]")].map(x => x.dataset.jxArch), ouv = b.getAttribute("aria-expanded") === "true";
        JX_ARCH[a] = !ouv; refaire('[data-jx-arch="' + a + '"]'); return; }   // 📜 un mois figé
      const jeu = b.dataset.jxRec; if (!jeu) return;
      JX_REC[jeu] = !jxRecOuvert(jeu); if (jxHistoCourant() && jxHistoCourant().jeux[jeu]) JX_COURBE.c = jeu;   // 📉 la courbe du record suit le jeu touché
      refaire('[data-jx-rec="' + jeu + '"]'); });   // seul ce jeu (et sa courbe) change, le reste de la page ne bouge pas
    z.addEventListener("change", e => { const s = e.target; if (!s || !s.dataset || !s.dataset.jxGsel) return; JX_COURBE[s.dataset.jxGsel] = s.value; refaire('[data-jx-gsel="' + s.dataset.jxGsel + '"]'); });
    const lire = e => { const s = e.target.closest && e.target.closest(".jx-svg"); if (s && z.contains(s)) jxLireCourbe(s, e); };
    z.addEventListener("pointerdown", lire); z.addEventListener("pointermove", e => { if (e.pointerType === "mouse" || e.buttons) lire(e); }); }
  const pg = v.querySelector(".jx-page"); if (pg && !pg._jxf) { pg._jxf = true; pg.addEventListener("click", jxClicJouer); }   // 🗝️ la fouille, 🛠️ l'aperçu des jeux (un seul écouteur : la zone se redessine)
}
if (typeof window.blocSaison === "function") { const f0 = window.blocSaison; window.blocSaison = function () {
  if (!jxActif()) return f0.apply(this, arguments);
  const m = jxMode();
  return htmlSwitchJeux() + (m === "jeux" ? htmlPageJeux() : m === "vitrine" ? '<section class="saison jx-vitp"><div class="s-corps">' + htmlVitrinePerso() + "</div></section>" : f0.apply(this, arguments)); }; }
if (typeof window.brancherSaison === "function") { const f0 = window.brancherSaison; window.brancherSaison = function (v) {
  if (!jxActif()) return f0.apply(this, arguments);
  brancherJeux(v);
  if (jxMode() === "bourse") return f0.apply(this, arguments);
  if (jxMode() === "vitrine") { brancherVitrinePerso(v); setTimeout(annoncerNouveauxObjets, 400); return; }   // v22.07 · 🗄️ Ma vitrine
  jxPoserMJ(); if (typeof chargerAvent === "function") chargerAvent(15000); jxChargerHisto();
}; }
if (typeof window.rendreTrophees === "function") { const f0 = window.rendreTrophees; window.rendreTrophees = function () { const r = f0.apply(this, arguments); jxRanger();
  if (jxActif()) { try { const v = document.querySelector("#v-trophees"); if (v && typeof assurerRappelPortrait === "function") assurerRappelPortrait(v); } catch (e) { } jxPlaceSemaine(); }   // 🧘 la ligne « Fais ton portrait » dans le même dessin (plus de saut)
  return r; }; }
if (typeof window.poserMJDOM === "function") { const f0 = window.poserMJDOM; window.poserMJDOM = function () { const r = f0.apply(this, arguments); if (jxActif() && jxMode() === "jeux") jxPoserMJ(); return r; }; }
if (typeof window.poserTresorDOM === "function") { const f0 = window.poserTresorDOM; window.poserTresorDOM = function () { const r = f0.apply(this, arguments); try { if (jxActif() && jxMode() === "jeux") jxMajJouer(); } catch (e) { } return r; }; }   // 🗝️ les trésors sont arrivés : la carte de la fouille se met à jour
/** 📊 (03/12, Théo) la carte « Bientôt dans l'appli », juste sous le calendrier (là où vivent la course au roi et les records) :
 *  posée dans le même dessin que le calendrier (rien ne saute) ; jamais dans la maquette de l'admin (il voit déjà tout) ;
 *  disparaît d'elle-même le jour où 🎮 Jeux s'ouvre à tous (JX_POUR_TOUS = 4/12/2026 : tout le monde a alors les vraies stats).
 *  ✅ JX_TEASER_TOUS = true (Théo, 12/12/2026 : ouvert à tous). Elle n'annonce que « de nouvelles stats » (aucun nom de jeu, de monde ni de règle de 2027) et ne peut
 *  plus s'afficher depuis le 4/12/2026 : elle ne sert qu'à revoir une date passée (date simulée de l'admin). */
const JX_TEASER_TOUS = true;
function jxTeaserPourMoi() { try { return JX_TEASER_TOUS || (roleAdminServeur() && vueJoueur()); } catch (e) { return false; } }
const JX_TEASER ="📊 <b>Bientôt dans l'appli</b> : de nouvelles stats, avec la course au roi jour par jour, les courbes de vos records, votre temps de jeu… et qui est le plus acharné 🔥";
function jxPoserTeaser() {
  try {
    const v = document.querySelector("#v-trophees"); if (!v) return;
    const bl = v.querySelector(":scope > .av-bloc"), t = v.querySelector(":scope > .jx-teaser"), voir = !!bl && !jxActif() && jxTeaserPourMoi();
    if (!voir) { if (t) t.remove(); return; }
    if (t && t.previousElementSibling === bl) return;
    if (t) t.remove();
    bl.insertAdjacentHTML("afterend", '<p class="jx-teaser">' + JX_TEASER + "</p>");
  } catch (e) { /* jamais bloquant */ }
}
if (typeof window.poserAventEntree === "function") { const f0 = window.poserAventEntree; window.poserAventEntree = function () { const r = f0.apply(this, arguments); jxPoserTeaser(); jxApresAvent(); return r; }; }
if (typeof window.poserSemaine === "function") { const f0 = window.poserSemaine; window.poserSemaine = function () { const r = f0.apply(this, arguments); if (jxActif()) { jxMajPastille(); jxPlaceSemaine(); } return r; }; }
/** les scores de l'Avent ont bougé : la pastille, et le sous-onglet si la page Jeux est à l'écran (seuls les blocs qui changent, et quand la page est calme) */
function jxApresAvent() {
  try { if (!jxActif()) return; jxMajPastille(); jxMajStats(); jxChargerHisto(); } catch (e) { /* jamais bloquant */ }
}
