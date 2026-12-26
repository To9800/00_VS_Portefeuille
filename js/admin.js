/* Versus · v21.65 (Théo, 02/12/2026, d'après la maquette validée) · 🛠️ LE BLOC ADMIN, tout en bas des Réglages.
   Avant : l'admin était éparpillé dans 5 rubriques des Réglages et une barre de 9 gros boutons sur le Podium.
   Maintenant, un seul bloc : l'interrupteur Éteint / Allumé et les 3 modes en haut, puis (Théo, 09/12/2026) une ligne de 7 sous-onglets par thème :
   🗓️ Échéancier (js/admin-echeancier.js : l'avenir, ⏩ Voir et 👁️ Aperçu ; tout en bas, replié, 📜 Ce qui s'est passé, js/journal.js) ·
   👁️ Aperçus (toutes les tuiles, rangées par groupes dans l'ordre du calendrier, Théo 10/12/2026 : « bien organisé, avant c'était un peu fourre-tout ») ·
   🎮 Voir comme un joueur (🎮 vrai joueur, ⏩ Voir l'appli au…, date par date) · 🩺 Santé · 🎚️ Qui compte (15/12/2026 : qui compte dans les objectifs communs des grands jeux).
   (Théo, 10/12/2026 : « que tout soit au même endroit, logique » : l'avenir et le passé dans 🗓️ Échéancier, chaque date dans 👁️ Voir comme un joueur.)
   Les tuiles des aperçus et des outils gardent leurs attributs et leurs fonctions : admRanger les range par groupe (ADM_RANGE, ADM_GROUPES).
   Sortis de l'admin le 09/12/2026 : 🔑 codes personnels et clé admin (Réglages › 🔐 Connexion), 📈 indicateurs de risque, 🗄️ Archives.
   SÉCURITÉ : le bloc n'est construit dans la page que si le SERVEUR a donné le rôle admin (roleAdminServeur) ; un joueur n'en a aucune trace
   dans la page, même en forçant l'ouverture des Réglages. Chaque aperçu garde en plus sa double sécurité (apercuAutorise) et sa date
   (apercuVisible : sortie, puis disparition un mois après, js/1-base.js). Les identifiants des boutons de gestion (liaison-*)
   sont ceux d'avant : le code qui les fait marcher (js/7-bilan.js) ne change pas. */
"use strict";
/** les 12 grands jeux de 2027 (octobre : la chaîne de la chocolaterie ; l'aperçu du ticket d'or a son propre bouton) : icône, mois, sous-titre, prêt (jeu construit : 1) ou à venir ; la liste de l'aperçu « Grands jeux » (gjListe, js/9-minijeux.js) */
const ADM_MJ = [["🪱", "Janv.", "le ver", 1], ["🦉", "Févr.", "le hibou", 1], ["🦩", "Mars", "le croquet de la Reine", 1], ["💍", "Avr.", "l'Anneau", 1], ["🪨", "Mai", "les montagnes flottantes", 1],
  ["🚀", "Juin", "l'assaut du croiseur", 1], ["🍳", "Juil.", "le coup de feu", 1], ["🔦", "Août", "la fuite", 1], ["⛵", "Sept.", "la traversée", 1], ["🍬", "Oct.", "la chaîne à bonbons", 1], ["🪝", "Nov.", "le grappin", 1], ["🌀", "Déc.", "simple"]];
/** les aperçus « avant le 1er janvier » : id (APERCUS), attribut du bouton, icône, titre, sous-titre */
const ADM_JANV = [["circuits", "data-bacirc", "🗺️", "Circuits 2027", "les 13 circuits en 2D et en 3D"],
  ["rideau", "data-barideau", "🏁", "La course avant le résultat", "classement caché, course, vainqueur"],
  ["coupe", "data-bacoupe", "🏆", "La Coupe brisée", "exemple inventé"],
  ["coffre", "data-bacoffre", "🗝️", "Le coffre de la Coupe", "la chasse finale de décembre 2027 · exemple inventé, coffre d'exemple sur la Mer de dunes"],
  ["acc", "data-baacc", "🎭", "Les accessoires des 12 univers", "sur vos têtes, mois par mois"]];
const ADM_SANTE = { dernier: "", mouchard: null, releves: null };
const jjmm = t => { const d = new Date(t); return d.getDate() + "/" + (d.getMonth() + 1); };
/** la fin d'un aperçu, lisible : le dernier jour où il est encore proposé */
function finLisible(id) { return jjmm(finApercu(APERCUS[id]) - 864e5); }
function admTuile(attr, ico, titre, sous, fin, extra) {
  return '<button type="button" class="adm-tuile" ' + attr + (extra || "") + "><i aria-hidden=\"true\">" + ico + "</i><span>" + titre + (sous ? "<small>" + sous + "</small>" : "") + "</span>" + (fin || '<em class="fin">›</em>') + "</button>";
}
function admRub(id, ico, titre, sous, corps, badge) {
  return '<details class="adm-rub" id="adm-' + id + '" data-rub="' + id + '"><summary><span class="ico" aria-hidden="true">' + ico + '</span><span class="t"><b>' + titre + "</b><small>" + sous + "</small></span>" +
    (badge ? '<span class="adm-badge" id="adm-badge-' + id + '" hidden></span>' : "") + '</summary><div class="adm-corps" id="adm-corps-' + id + '">' + corps + "</div></details>";
}
/** le squelette du bloc (une seule fois) : les rubriques de gestion gardent leurs champs et leurs résultats d'un affichage à l'autre */
function squeletteAdmin() {
  const sante = '<div id="regl-liaison" class="adm-pile">' +
    admTuile('id="liaison-mouchard"', "🩺", "Santé de l'appli", "erreurs et lenteurs repérées chez chacun", '<em class="fin" id="adm-fin-mouchard">›</em>') +
    admTuile('id="liaison-prets"', "🗺️", "Qui est prêt ?", "la carte 3D testée chez chacun : fluide, lente ou absente") +   // v24.32 (Théo, 23/12/2026) js/7-bilan.js
    admTuile('id="liaison-rangement"', "🧹", "Rangement du serveur", "remplissage, ce qui part dans « Archives », ranger maintenant") +   // 🧹 (05/12/2026, serveur V145) js/journal.js
    admTuile('id="liaison-sante"', "📋", "État des relevés", "photos, relevé prêt, envoi reçu (jusqu'à 2 min). Rien n'affiche de montant.", '<em class="fin" id="adm-fin-releves">›</em>') +
    '<div class="adm-boite"><b>🔗 Relevés automatiques</b><p class="info" id="liaison-etat"></p><div class="btn-row"><button class="btn ghost" type="button" id="liaison-bascule">Activer</button>' +
    '<button class="btn ghost" type="button" id="liaison-import">Importer maintenant</button></div><p class="info">Ce sont eux qui remplissent chaque mois les relevés du classement depuis les fichiers « Portefeuille &amp; Épargne » reliés. Sans eux, chacun devrait saisir son relevé à la main.</p></div>' +
    '<div class="liaison-res" id="liaison-res" aria-live="polite"></div></div>';
  // 🔑 (Théo, 09/12/2026) les codes personnels et la clé d'administration ne sont plus dans l'admin (Réglages › 🔐 Connexion) ; plus de 📈 Indicateurs de risque ni de 🗄️ Archives
  // 🗂️ (Théo, 09/12/2026 : « mieux l'agencer, plusieurs sous-onglets, par thème ») : une ligne de sous-onglets, un panneau par thème (ADM_ONGLETS)
  const pan = (id, html) => { const o = ADM_ONGLETS.find(x => x[0] === id); return '<details class="adm-rub adm-pan" id="adm-' + id + '" data-rub="' + id + '" role="tabpanel" aria-label="' + o[2] + '"><summary><span class="ico" aria-hidden="true">' + o[1] + '</span><span class="t"><b>' + o[2] + "</b><small>" + o[3] + "</small></span></summary>" +
    '<div class="adm-corps" id="adm-corps-' + id + '">' + (html || "") + "</div></details>"; };
  return '<section class="adm" id="regl-adm" aria-labelledby="adm-titre"><div class="adm-h"><h4 id="adm-titre">🛠️ Admin</h4><div class="adm-inter" role="group" aria-label="Mode admin">' +
    '<button type="button" data-admin-on="0">Éteint</button><button type="button" data-admin-on="1">Allumé</button></div></div><div id="adm-modes"></div>' +
    '<div class="adm-onglets" role="tablist" aria-label="Les rubriques de l\'admin">' + ADM_ONGLETS.map(o => '<button type="button" role="tab" data-adm-onglet="' + o[0] + '" aria-controls="adm-' + o[0] + '" aria-selected="false"><i aria-hidden="true">' + o[1] + "</i>" + o[4] +
      (o[0] === "sante" ? '<span class="adm-badge" id="adm-badge-sante" hidden></span>' : "") + "</button>").join("") + "</div>" +
    pan("echeancier", '<div id="ech-zone"><p class="info">⏳ L\'échéancier se prépare…</p></div>' +   // 🗓️ js/admin-echeancier.js (chargé à l'ouverture) : l'avenir
      '<details class="adm-rub" id="adm-annonces" data-rub="annonces"><summary><span class="ico" aria-hidden="true">📣</span><span class="t"><b>Annonces</b><small>l\'annonce du 20, mois par mois : qui l\'a vue et quand</small></span></summary><div class="adm-corps"><div id="ann-adm-zone" class="adm-pile"></div></div></details>' +   // 📣 (10/12/2026) js/35-annonces.js
      '<details class="adm-rub" id="adm-journal" data-rub="journal"><summary><span class="ico" aria-hidden="true">📜</span><span class="t"><b>Ce qui s\'est passé</b><small>courses gagnées, records, rois, mois figés, serveur, archives</small></span></summary><div class="adm-corps"><div id="jn-zone" class="adm-pile"></div></div></details>') +   // 📜 le passé (js/journal.js), replié, tout en bas
    pan("apercus") +   // 👁️ les tuiles des aperçus, par groupe du calendrier
    pan("outils") +   // 🎮 Voir comme un joueur (identifiants d'avant gardés : #adm-outils, #adm-corps-outils)
    pan("sante", '<div id="adm-sante-gest">' + sante + "</div>") +
    pan("quicompte", '<div id="qc-zone" class="adm-pile qc-zone"><p class="info">⏳ Je demande au serveur qui compte…</p></div>') +   // 🎚️ (15/12/2026) qui compte dans les objectifs communs des grands jeux

    '<p class="info adm-note" id="adm-note" hidden></p></section>';
}
/** 🗂️ les sous-onglets : id, icône, titre, sous-titre, nom court sur la ligne d'onglets */
const ADM_ONGLETS = [["echeancier", "🗓️", "Échéancier", "les chantiers, tout ce qui arrive (⏩ Voir, 👁️ Aperçu) et, tout en bas, ce qui s'est passé", "Échéancier"],
  ["apercus", "👁️", "Aperçus", "chaque aperçu, rangé dans l'ordre du calendrier ; rien n'est envoyé", "Aperçus"],
  ["outils", "🎮", "Voir comme un joueur", "vue joueur, voir l'appli au…, date par date", "Voir en joueur"],
  ["sante", "🩺", "Santé", "l'appli, les relevés, le rangement du serveur", "Santé"],
  ["quicompte", "🎚️", "Qui compte", "qui compte dans les objectifs communs", "Qui compte"]];
/** 👁️ les groupes de l'onglet Aperçus, dans l'ordre du calendrier : id, titre, période [début, fin] (aaaammjj) ; le groupe en cours est déplié, les autres repliés */
const ADM_GROUPES = [["dec26", "🎄 Décembre 2026", 20261201, 20261231], ["jeux27", "🎮 Jeux 2027", 20270101, 20271130], ["saison27", "🏁 Saison 2027 · course et cérémonies", 20270101, 20271130],
  ["dec27", "🌀 Décembre 2027", 20271201, 20271231], ["futur", "🗺️ 2028 et après", 20280101, 99991231]];
/** où va chaque tuile (par son attribut) : [groupe, rang dans le groupe]. Une tuile inconnue suit la précédente (une tuile ajoutée sous les Failles reste avec elles). */
const ADM_RANGE = { "data-baavent": ["dec26", 0], "data-bavn": ["dec26", 1], "data-baroinoel": ["dec26", 2],
  "data-bamj": ["jeux27", 0], "data-baticket": ["jeux27", 1], "data-basem": ["jeux27", 2], "data-batres": ["jeux27", 3], "data-baenq": ["jeux27", 4], "data-bavm": ["jeux27", 5], "data-bavm2": ["jeux27", 6],
  "data-bacirc": ["saison27", 0], "data-barideau": ["saison27", 1], "data-bacoupe": ["saison27", 2], "data-baacc": ["saison27", 3], "data-baleg": ["saison27", 4], "data-bafusee": ["saison27", 4], "data-baunique": ["saison27", 5], "data-batonan": ["saison27", 6], "data-etape": ["saison27", 9],
  "data-bafailles": ["dec27", 0], "data-bafaessai": ["dec27", 0], "data-baroifa": ["dec27", 1], "data-bacoffre": ["dec27", 2], "data-baaw": ["dec27", 3], "data-bava": ["dec27", 4],
  "data-ba2028": ["futur", 0], "data-ba2029": ["futur", 1], "data-ba2030": ["futur", 2] };
/** le groupe déplié : celui d'aujourd'hui (heure vraie), sinon le prochain */
function admGroupeEnCours(ids) {
  const d = new Date(maintenantReel()), n = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  const l = ADM_GROUPES.filter(g => ids.includes(g[0])), ici = l.filter(g => g[2] <= n && n <= g[3]);
  return ici.length ? ici.map(g => g[0]) : (l.find(g => g[2] > n) || l[l.length - 1] || [""]).slice(0, 1);
}
/** range les tuiles des aperçus et des outils en groupes repliables : { apercus: html } (les tuiles elles-mêmes ne changent pas : mêmes attributs, mêmes fonctions) */
function admRanger(html) {
  const t = document.createElement("template"); t.innerHTML = html;
  const R = {}; ADM_GROUPES.forEach(g => { R[g[0]] = []; });
  let der = null, etiq = "";
  [...t.content.children].forEach(el => {
    if (el.classList.contains("adm-etiq")) { etiq = el.outerHTML; return; }   // les anciens intertitres : remplacés par les groupes (gardés seulement pour les puces des règles)
    const cle = Object.keys(ADM_RANGE).find(a => el.hasAttribute(a) || el.querySelector("[" + a + "]")), ou = cle ? ADM_RANGE[cle] : der;
    if (!ou) return;
    const tuile = el.classList.contains("adm-tuile");
    R[ou[0]].push({ r: cle ? ou[1] : 9, tuile, h: tuile ? el.outerHTML : etiq + el.outerHTML }); der = ou;
  });
  const pleins = ADM_GROUPES.filter(g => R[g[0]].length).map(g => g[0]), ouverts = admGroupeEnCours(pleins);
  const h = ADM_GROUPES.filter(g => R[g[0]].length).map(g => { const l = R[g[0]].sort((a, b) => a.r - b.r), tu = l.filter(x => x.tuile), au = l.filter(x => !x.tuile);
    return '<details class="adm-groupe" data-groupe="' + g[0] + '"' + (ouverts.includes(g[0]) ? " open" : "") + '><summary><b>' + g[1] + "</b><span>· " + tu.length + " aperçu" + (tu.length > 1 ? "s" : "") + "</span></summary>" +
      (tu.length ? '<div class="adm-ap-grille">' + tu.map(x => x.h).join("") + "</div>" : "") + au.map(x => x.h).join("") + "</details>"; }).join("");
  return { apercus: h || '<p class="info">Rien ici pour l\'instant : tout est déjà sorti. Les prochains aperçus apparaîtront ici.</p>' };
}
/** 👁️ Aperçus : seulement ceux pas encore sortis depuis plus d'un mois (heure vraie) */
function htmlApercus() {
  const mj = ADM_MJ.map((m, i) => [m, i]).filter(([, i]) => apercuVisible("mj" + (i + 1)));
  const janv = ADM_JANV.filter(a => apercuVisible(a[0]));
  const avant = maintenantReel() < new Date(2027, 0, 1).getTime();
  let h = "";
  // 🎮 (Théo, 08/12/2026) un seul bouton : la page plein écran des 12 mois (js/9-minijeux.js, apercuMJ) ; octobre (le ticket d'or) y est aussi
  if (mj.length) { const prets = typeof gjListe === "function" ? gjListe().filter(x => x.pret && x.visible).length : 0;
    h += '<div class="adm-etiq">🎮 Grands jeux 2027</div>' + admTuile('data-bamj="0"', "🎮", "Aperçu · Grands jeux", "les 12 mois en plein écran, comme un joueur le 1<sup>er</sup> du mois ; rien n'est envoyé",
      '<em class="fin">' + prets + " prêt" + (prets > 1 ? "s" : "") + "<small>›</small></em>"); }
  if (apercuVisible("sem1")) h += '<div class="adm-etiq">🎲 Petit jeu du mois</div>' + admTuile('data-basem="1"', "🎲", "Les petits jeux de 2027", "un par mois (dès le 8), ceux qui sont prêts, jouables : rien n'est envoyé",
    '<em class="fin">→ ' + sortieApercu("sem1") + "<small>fin " + finLisible("sem1") + "</small></em>");
  if (apercuVisible("votenoel")) h += '<div class="adm-etiq">🎄 Noël 2026</div>' + admTuile('data-bavn="1"', "🗳️", "Le jeu de Noël préféré", "le vote du 25 au 31 décembre : 19 duels entre les 20 jeux de Noël, puis 🔁 le repêchage ; rien n'est envoyé", '<em class="fin">→ 25/12<small>résultats 1/1</small></em>');
  if (maintenantReel() < new Date(2027, 0, 1).getTime()) h += admTuile('data-baroinoel="1"', "👑", "Cérémonie du Roi de Noël 2026", "ce que voit chaque joueur à sa 1re ouverture à partir du 25/12 : le roi, le podium, et la version « C'est toi ! » ; exemple inventé, rien n'est noté", '<em class="fin">le 25/12<small>›</small></em>');   // 👑 js/43-roi-noel.js
  if (apercuVisible("failles")) h += '<div class="adm-etiq">🌀 Avent 2027</div>' + admTuile('data-bafailles="1"', "🌀", "La guerre des Failles", "le calendrier de décembre 2027 et les jeux déjà construits, jouables : rien n'est envoyé", '<em class="fin">→ ' + sortieApercu("failles") + "<small>fin " + finLisible("failles") + "</small></em>") +
    admTuile('data-bafaessai="1"', "💀", "Essai de la finale du Fléau", "le vrai combat face à 3 robots (débutant, moyen, fort) sur la même partie ; ton avis « trop facile / trop dur » est gardé ; rien d'autre n'est envoyé ni compté", '<em class="fin">essai<small>›</small></em>') +   // 🧪 js/41-fleau-essai.js (chargé à la demande)
    admTuile('data-baroifa="1"', "👑", "Annonce du Roi des Failles 2027", "ce que voit chaque joueur le 25/12/2027 (et la version « C'est toi ! ») ; exemple, rien n'est noté", '<em class="fin">le 25/12/2027<small>›</small></em>');   // js/29-failles.js ; 👑 js/3-podium.js
  if (apercuVisible("cartes2028")) h += '<div class="adm-etiq">🗺️ 2028</div>' + admTuile('data-ba2028="1"', "🗺️", "Cartes 2028 · le modèle", "les cartes 2D des 12 nouveaux univers et leur accessoire de tête ; rien n'est envoyé",
    '<em class="fin">→ ' + sortieApercu("cartes2028") + "</em>");   // 08/12/2026 : js/cartes-2028.js, chargé seulement à l'ouverture
  if (apercuVisible("cartes2028")) h += admTuile('data-ba2029="1"', "🗺️", "Cartes 2029 · les 12 univers", "les cartes 2D de 2029 et leur accessoire de tête (même galerie : choix de l'année en haut) ; rien n'est envoyé", '<em class="fin">→ 2029</em>');   // 09/12/2026 : js/cartes-2029.js
  if (apercuVisible("cartes2028")) h += admTuile('data-ba2030="1"', "🗺️", "Cartes 2030 · les 12 univers", "les cartes 2D de 2030 et leur accessoire de tête (même galerie : choix de l'année en haut) ; rien n'est envoyé", '<em class="fin">→ 2030</em>');   // 09/12/2026 : js/cartes-2030.js
  h += '<div class="adm-etiq">🏆 Fin de saison</div>' + admTuile('data-baaw="1"', "🏆", "Versus Awards 2027", "le vote du 10 au 31 décembre 2027 : le jury des cartes 2D et 3D ; rien n'est envoyé", '<em class="fin">→ 10/12/27<small>résultats 1/1/28</small></em>') +
    admTuile('data-bavm="1"', "🗳️", "Le vote de mi-saison", "du 15 au 30 juin 2027 : ton jeu préféré de janvier à juin, et les 4 rendez-vous du mois ; rien n'est envoyé", '<em class="fin">→ 15/06/27<small>résultats 1/7/27</small></em>') +   // js/46-vote-mi27.js
    admTuile('data-bavm2="1"', "🗳️", "Le 2e vote des jeux", "du 15 au 30 novembre 2027 : la même chose pour les jeux de juillet à novembre ; rien n'est envoyé", '<em class="fin">→ 15/11/27<small>résultats 1/12/27</small></em>') +
    admTuile('data-bava="1"', "🌀", "Le jeu des Failles préféré", "le vote de l'Avent 2027, du 25 au 31 décembre 2027 : 17 duels entre les 18 jeux des Failles ; rien n'est envoyé", '<em class="fin">→ 25/12/27<small>résultats 1/1/28</small></em>') +   // js/32-vote-avent27.js
    admTuile('data-baleg="1"', "✨", "Annonce d'une Légende", "ce que voit chaque joueur quand quelqu'un décroche une Légende (et la version « C'est toi ! ») ; exemple inventé", '<em class="fin">dès la 1<sup>re</sup><small>›</small></em>') +
    admTuile('data-batonan="1"', "🎞️", "« Ton année » du 1er janvier", "tes cartes de l'année (places, points, trophées), comme chaque joueur le 1er janvier ; rien n'est noté", '<em class="fin">le 1/1<small>›</small></em>') +
    admTuile('data-bafusee="1"', "⚔️", "Annonce « Les titres ont bougé ! »", "le 1er, après la course : 🚩 🔥 🚀 qui prend quel titre à qui, ou une petite bannière si personne n'a perdu le sien ; à chaque toucher : 1 vol, 3 vols, bannière (exemples inventés)", '<em class="fin">dès le 1/2/2027<small>›</small></em>');   // ⚔️ js/3-podium.js
  if (janv.length) h += '<div class="adm-etiq">📅 ' + (avant ? "Avant le 1<sup>er</sup> janvier" : "Sortis en janvier") + "</div>" + janv.map(a => admTuile(a[1] + '="1"', a[2], a[3], a[4],
    '<em class="fin">→ ' + sortieApercu(a[0]) + "<small>fin " + finLisible(a[0]) + "</small></em>")).join("");
  return { html: h || '<p class="info">Plus d\'aperçu en cours : tout est sorti. Les prochains apparaîtront ici.</p>', n: (mj.length ? 1 : 0) + janv.length + (apercuVisible("sem1") ? 1 : 0) + (apercuVisible("cartes2028") ? 1 : 0) };
}
/** 👁️ Voir comme un joueur (Théo, 09/12/2026 : « tout tester EXACTEMENT comme un joueur ») : 🎮 vrai joueur ou 👁️ vue joueur, verrous, puis la date */
function htmlOutils() {
  const ds = stock.get("versus.dateSim") || "", auj = maintenantReel(), vrai = admVoirVrai(), ver = sesGet("versus.admVerrous") === "1";
  const dates = [["", "Aujourd'hui"]].concat(DATES_SIM.filter(([d]) => new Date(d + "T23:59:59").getTime() >= auj));
  const L = admVerrousListe();
  return '<div class="adm-boite adm-vj">' + (VRAI_JOUEUR_DISPO ? '<b>Comment veux-tu voir l\'appli ?</b><div class="adm-seg" role="group" aria-label="Comment voir l\'appli">' +
    '<button type="button" data-voir-mode="vrai" aria-pressed="' + vrai + '">🎮 Vrai joueur</button><button type="button" data-voir-mode="simple" aria-pressed="' + !vrai + '">👁️ Vue joueur</button></div>' : "") +
    '<p class="info adm-txt">' + (vrai ? "🎮 <b>Vrai joueur</b> : l'appli oublie que tu es admin (aucun bouton ni raccourci admin, nulle part), exactement comme chez Kévin ou Clément. Un bandeau en haut permet de revenir. Aujourd'hui, tes actions comptent comme celles d'un joueur ; à une autre date, rien n'est envoyé."
      : "👁️ <b>Vue joueur</b> : ton écran de joueur, mais l'admin reste allumé en coulisses. Rien n'est envoyé.") + "</p>" +
    '<div class="jn-voirau adm-voirau"><label for="adm-date">⏩ Voir l\'appli au…</label><input id="adm-date" type="date" value="' + admIsoDemain() + '"><button class="btn ghost" type="button" data-adm-voirau="1">Voir</button></div>' +   // ⏩ (05/12, venu du 📜 journal le 10/12/2026)
    (vrai ? '<label class="adm-coche"><input type="checkbox" data-verrous="1"' + (ver ? " checked" : "") + '> 🔓 <span>Ouvrir les verrous : voir aussi les jeux pas encore publiés, comme un joueur les verra le jour venu</span></label>' +
      '<p class="info adm-txt" id="adm-verrous-liste">' + (L.length ? "Verrous encore fermés (ouverts seulement sur ce téléphone, jusqu'au retour) : " + L.map(n => "<b>" + esc(ADM_VERROUS_NOMS[n] || n) + "</b>").join(", ") + "." : "Tous les jeux sont déjà publiés : aucun verrou fermé.") +
      " Verrous ouverts : rien n'est envoyé au serveur (lui les garde fermés), c'est écrit dans le bandeau du haut.</p>" : "") + "</div>" +
    '<div class="adm-etiq">' + (vrai ? "🎮" : "👁️") + " À la date</div>" + '<div class="chips adm-chips">' + dates.map(([d, l]) => '<button class="chip" type="button" data-dsim="' + d + '" aria-pressed="' + (vueJoueur() && ds === d) + '">' + esc(l) + "</button>").join("") + "</div>" +
    htmlDateParDate();
}
/** ⏩ demain (heure vraie), « aaaa-mm-jj » : la date proposée par « Voir l'appli au… » */
function admIsoDemain() { const d = new Date(maintenantReel() + 864e5); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
/** 🧰 les anciens outils (trésor en bac à sable, enquête, millionnaire, Avent, dates des règles) : rangés dans leurs sous-onglets par admRanger */
function htmlOutilsTuiles() {
  let h = admTuile('data-batres="1"', "🗝️", "Trésor en bac à sable", "sur la page Course, en 📺 Visite, avec un exemple inventé (rien n'est envoyé)") +
    admTuile('data-baenq="1"', "🔎", "Exemple d'enquête", "2 questions inventées (jamais celles du vrai jeu) ; rien n'est compté ni envoyé") +
    admTuile('data-baunique="1"', "👑", "Cérémonie « Unique » du millionnaire", "le coffre royal ; aperçu pour toi seul, rien n'est enregistré ni envoyé") +   // v21.86
    admTuile('data-bajouror="1"', "🤫", "Surprise du premier million (aperçu)", "pour toi seul (retoucher pour arrêter), rien n'est envoyé");   // 15-16/12/2026 · js/8-eredor-demarrage.js
  if (apercuVisible("avent")) h += admTuile('data-baavent="1"', "🎄", "Avent : toutes les cases", "jeux compris ; rien n'est gardé ni envoyé", '<em class="fin">→ ' + sortieApercu("avent") + "</em>");
  if (estAdmin() && typeof etapesJeu === "function") {
    const l = etapesJeu().filter(e => !regleVisible(e.id));
    h += '<div class="adm-etiq">🔒 Dates des nouvelles règles</div>' + (l.length ? '<div class="chips adm-chips">' + l.map(e => '<button class="chip" type="button" data-etape="' + esc(e.id) + '">' + e.ico + " " + esc(e.nom) + " · " + esc(moisEtape(e).replace(/ \d{4}$/, "")) + "</button>").join("") + "</div>"
      : '<p class="info">Toutes les règles sont déjà annoncées.</p>');
  }
  return h;
}
/** 📅 (Théo, 05/12/2026 : « la Vue joueur avec les différentes dates, comme ça je vois à peu près tout ce qui est affiché date par date ») ·
    un mois au choix, puis ses jours clés : 1er (grand jeu), 7 (veille du petit jeu), 8 (petit jeu), 15 (veille de la fouille), 16 (fouille), 20, dernier jour.
    Un toucher = vue joueur à cette date (rien n'est envoyé), ouverte sur 🎮 Jeux › Jouer ; ◀ ▶ (veille, lendemain) et « Revenir au réel » dans le
    bandeau jaune en haut de l'appli (js/8-eredor-demarrage.js, majVueJoueur). Test : outils-tests/tjouer-cadenas.js */
const ADM_JOURS_CLES = [[1, "1er · 🎮 grand jeu"], [7, "7"], [8, "8 · 🎲 petit jeu"], [15, "15"], [16, "16 · 🗝️ fouille"], [20, "20"], [0, "dernier jour"]];
/* 🔗 2028 (17/12/2026) : de décembre 2026 à décembre 2050 ; une année à la fois (◀ année ▶, puis ses 12 mois : jamais une rangée qui défile) */
const ADM_SIM_DEB = 202612, ADM_SIM_FIN = 205012;
function admMoisValide(k) { return k >= ADM_SIM_DEB && k <= ADM_SIM_FIN && k % 100 >= 1 && k % 100 <= 12; }
function admMoisDeLAn(y) { return Array.from({ length: 12 }, (_, i) => y * 100 + i + 1).filter(admMoisValide); }
/** le mois montré : celui touché en dernier (cette session), sinon celui de la date simulée, sinon janvier 2027 */
function admMoisSim() {
  const s = +(sesGet("versus.admMois") || 0); if (admMoisValide(s)) return s;
  const m = /^(\d{4})-(\d\d)/.exec(window.DATE_SIM || ""), k = m ? +m[1] * 100 + +m[2] : 0; return admMoisValide(k) ? k : 202701;
}
function isoJourSim(m, j) { return Math.floor(m / 100) + "-" + String(m % 100).padStart(2, "0") + "-" + String(j).padStart(2, "0"); }
function htmlDateParDate() {
  const m = admMoisSim(), dern = new Date(Math.floor(m / 100), m % 100, 0).getDate(), ds = vueJoueur() ? window.DATE_SIM || "" : "";
  return '<div class="adm-etiq">📅 Date par date · comme un joueur, sur 🎮 Jeux › Jouer</div>' +
    (y => { const av = admMoisValide(m - 100) ? m - 100 : (y - 1) * 100 + 12, ap = admMoisValide(m + 100) ? m + 100 : (y + 1) * 100 + 1;
      return '<div class="chips adm-chips adm-an" role="group" aria-label="L\'année">' + (admMoisValide(av) ? '<button class="chip" type="button" data-dmois="' + av + '" aria-label="Année d\'avant">◀</button>' : "") +
        "<b>" + y + "</b>" + (admMoisValide(ap) ? '<button class="chip" type="button" data-dmois="' + ap + '" aria-label="Année d\'après">▶</button>' : "") + "</div>" +
        '<div class="chips adm-chips" role="group" aria-label="Le mois">' + admMoisDeLAn(y).map(x => '<button class="chip" type="button" data-dmois="' + x + '" aria-pressed="' + (x === m) + '">' + MOIS[x % 100 - 1] + "</button>").join("") + "</div>"; })(Math.floor(m / 100)) +
    '<div class="chips adm-chips adm-jours" role="group" aria-label="Le jour">' + ADM_JOURS_CLES.map(([j, l]) => { const d = isoJourSim(m, j || dern);
      const lib = m >= 202801 ? (j === 1 ? "1er" : String(j || dern)) : l;   // 🔗 2028+ : plus de grand jeu, petit jeu ni fouille : les jours seuls
      return '<button class="chip" type="button" data-djour="' + d + '" aria-pressed="' + (ds === d) + '">' + esc(j ? lib : m >= 202801 ? lib : dern + " · " + l) + "</button>"; }).join("") + "</div>" +
    '<p class="info adm-txt">Un toucher : l\'appli telle qu\'un joueur la voit ce jour-là, cadenas compris ; rien n\'est envoyé. En haut de l\'appli : ◀ ▶ pour la veille et le lendemain, et « Revenir au réel ».</p>';
}
/** vue joueur au jour d (« aaaa-mm-jj »), ouverte sur 🎮 Jeux › Jouer (aussi appelée par ◀ ▶ du bandeau de simulation) */
function allerDateSim(d) {
  if ((typeof vraiJoueurActif === "function" && vraiJoueurActif()) || (adminActif() && admVoirVrai())) { allerVraiJoueur(d); return; }   // 🎮 vrai joueur (◀ ▶ du bandeau compris)
  if (!adminActif() || !apercuAutorise() || !/^\d{4}-\d\d-\d\d$/.test(d)) return;   // double sécurité : un joueur n'a ni ces boutons ni ce pouvoir
  stock.set("versus.apercuSaison", "0"); stock.set("versus.vueJoueur", joueurAdmin()); stock.set("versus.dateSim", d);
  sesSet("versus.admMois", d.slice(0, 4) + d.slice(5, 7));
  try { localStorage.setItem("versus.podMode", "jeux"); localStorage.setItem("versus.jxOnglet", "jouer"); history.replaceState(null, "", location.pathname + location.search + "#trophees"); } catch (e) { /* indisponible */ }
  location.reload();
}
/* ---------- 🎮 Vrai joueur (Théo, 09/12/2026) : le cœur est dans js/1-base.js (masquerAdmin, ouvrirVerrous) ; ici, les boutons ---------- */
/** l'interrupteur du sous-onglet « Voir comme un joueur » : 🎮 vrai joueur (vrai) ou 👁️ vue joueur (simple, celle d'avant) ; gardé pour la session */
/* v23.10 (Théo, 12/12/2026 : « le vrai joueur ne fonctionne pas, la vue joueur oui : autant garder uniquement la vue joueur ») : 🎮 vrai joueur retiré
   des boutons (le code reste, VRAI_JOUEUR_DISPO = true pour le remettre) ; un « vrai joueur » encore ouvert sur ce téléphone garde son bandeau pour revenir. */
const VRAI_JOUEUR_DISPO = false;
function admVoirVrai() { return VRAI_JOUEUR_DISPO && sesGet("versus.admVoirMode") === "vrai"; }
const ADM_VERROUS_NOMS = { FA_JOUEURS: "la guerre des Failles", FA_ROI_JOUEURS: "le Roi des Failles", AW_JOUEURS: "les Versus Awards 2027", LEG_ANN_JOUEURS: "l'annonce d'une Légende",
  VA27_JOUEURS: "le vote de l'Avent 2027", LEG_NOUV_JOUEURS: "les nouvelles Légendes", RACC_ACC_JOUEURS: "les raccourcis Accessoire / Écurie", ACC_PROFIL_JOUEURS: "l'accessoire du profil" };
/** les verrous encore fermés : ceux des fichiers déjà chargés valent false ; ceux des fichiers chargés à la demande (Failles) : d'après la lecture des fichiers */
function admVerrousListe() {
  let lus = null; try { lus = JSON.parse(sessionStorage.getItem("versus.verrousFermes") || "null"); } catch (e) { lus = null; }
  return verrousListe().filter(n => verrouFerme(n) || (Array.isArray(lus) && lus.includes(n) && new Function("return typeof " + n + " === 'undefined'")()));
}
/** relit les fichiers de l'appli (une fois par session) : chaque « let/const NOM_JOUEURS = false » trouvé s'ajoute à la liste, même un verrou ajouté plus tard */
async function admVerrousScanner() {
  try { if (sessionStorage.getItem("versus.verrousFermes")) return; } catch (e) { return; }
  const src = [...document.querySelectorAll("script[src]")].map(s => s.getAttribute("src")).filter(s => /^js\/[^?]+\.js/.test(s)).concat(["js/29-failles.js", "js/30-failles-evts.js"]);
  const tous = new Set(), fermes = new Set();
  await Promise.all([...new Set(src)].map(async f => { try { const t = await (await fetch(f.split("?")[0], { cache: "no-store" })).text();
    for (const m of t.matchAll(/^\s*(?:let|const|var)\s+([A-Z][A-Z0-9_]*_JOUEURS)\s*=\s*(true|false)\s*;/gm)) { tous.add(m[1]); if (m[2] === "false") fermes.add(m[1]); } } catch (e) { /* fichier illisible : la liste connue reste */ } }));
  try { sessionStorage.setItem("versus.verrousListe", JSON.stringify([...tous])); sessionStorage.setItem("versus.verrousFermes", JSON.stringify([...fermes])); } catch (e) { return; }
  const c = document.getElementById("adm-corps-outils"); if (c && admVoirVrai()) c.innerHTML = htmlOutils();
}
/** passe en 🎮 vrai joueur (aujourd'hui si d est vide, sinon au jour d), ouvert sur 🎮 Jeux › Jouer */
function allerVraiJoueur(d) {
  if (!((adminActif() && apercuAutorise()) || (typeof vraiJoueurActif === "function" && vraiJoueurActif()))) return;   // seulement l'admin (rôle donné par le serveur)
  if (d && !/^\d{4}-\d\d-\d\d$/.test(d)) return;
  try { if (!vraiJoueurActif()) { if (sesGet("versus.admVerrous") === "1") sessionStorage.setItem("versus.verrous", "1"); else sessionStorage.removeItem("versus.verrous"); }
    sessionStorage.setItem("versus.vraiJoueur", "1"); sessionStorage.removeItem("versus.adminOn"); } catch (e) { return; }
  stock.del("versus.vueJoueur"); stock.set("versus.apercuSaison", "0");
  if (d) { stock.set("versus.dateSim", d); sesSet("versus.admMois", d.slice(0, 4) + d.slice(5, 7)); } else stock.del("versus.dateSim");
  try { localStorage.setItem("versus.podMode", "jeux"); localStorage.setItem("versus.jxOnglet", "jouer"); history.replaceState(null, "", location.pathname + location.search + "#trophees"); } catch (e) { /* indisponible */ }
  location.reload();
}
/** ↩︎ Revenir à l'admin (bandeau du haut) : l'admin se rallume, on revient sur 👁️ Voir comme un joueur */
function revenirAdmin() {
  try { ["versus.vraiJoueur", "versus.verrous"].forEach(k => sessionStorage.removeItem(k)); sessionStorage.setItem("versus.adminOn", "1"); sessionStorage.setItem("versus.admRouvrir", String(Date.now())); } catch (e) { /* indisponible */ }
  stock.del("versus.dateSim"); stock.del("versus.vueJoueur"); stock.set("versus.apercuSaison", "0");
  location.reload();
}
/* ---------- 🗂️ Les sous-onglets (Théo, 09/12/2026) ---------- */
/** le sous-onglet gardé sur ce téléphone (localStorage), sinon 🗓️ Échéancier */
function admOngletChoisi() { let s = null; try { s = localStorage.getItem("versus.admOnglet"); } catch (e) { s = null; } return s || "echeancier"; }
/** montre le sous-onglet id (s'il est caché : le premier visible) ; toucher = garder le choix */
function admOnglet(id, toucher) {
  const blk = document.getElementById("regl-adm"); if (!blk) return;
  let p = blk.querySelector("#adm-" + id + ".adm-pan"); const voulu = !!p && !p.hidden;
  if (!voulu) p = [...blk.querySelectorAll(".adm-pan")].find(x => !x.hidden); if (!p) return; id = p.dataset.rub;
  blk.querySelectorAll(".adm-pan").forEach(x => { if (x !== p && x.open) x.open = false; });
  if (!p.open) p.open = true;
  blk.querySelectorAll("[data-adm-onglet]").forEach(b => { const s = b.dataset.admOnglet === id; b.setAttribute("aria-selected", String(s)); b.tabIndex = s ? 0 : -1;
    if (s) { const bar = b.parentElement; if (bar && bar.scrollWidth > bar.clientWidth) { const rb = b.getBoundingClientRect(), rr = bar.getBoundingClientRect();   // l'onglet choisi, au milieu de la ligne
      if (rb.width) bar.scrollLeft = Math.max(0, bar.scrollLeft + rb.left - rr.left - (rr.width - rb.width) / 2); } } });
  if (voulu || toucher) try { localStorage.setItem("versus.admOnglet", id); } catch (e) { /* indisponible : on revient sur le premier */ }
  if (id === "apercus" && typeof prechargerApercuMJAdmin === "function") prechargerApercuMJAdmin();   // l'aperçu de janvier est prêt avant d'être ouvert
  if (id === "echeancier") chargerEcheancier();
  if (id === "outils" && admVoirVrai()) admVerrousScanner();
  if (id === "quicompte") qcOuvrir();
}
/** 🗓️ l'échéancier (js/admin-echeancier.js) se charge à la demande : jamais chez un joueur (le bloc admin n'existe pas chez lui) */
function chargerEcheancier() {
  try { if (typeof echOuvrir === "function") { echOuvrir(); return; } if (window.__echCharge) return; window.__echCharge = true;
    const s = document.createElement("script"); s.src = "js/admin-echeancier.js?v=" + encodeURIComponent((self.VERSUS_VERSION || {}).app || "");
    s.onload = () => { try { echOuvrir(); } catch (e) { console.error(e); } };
    s.onerror = () => { window.__echCharge = false; const z = document.getElementById("ech-zone"); if (z) z.innerHTML = '<p class="info">L\'échéancier ne répond pas : vérifie ta connexion et réessaie.</p>'; };
    document.head.appendChild(s); } catch (e) { /* jamais bloquant */ }
}
function htmlModes() {
  if (!adminActif()) return '<p class="info adm-txt">Éteint : tu es un joueur comme les autres. Allumé (jusqu\'à la fermeture de l\'appli) : les modes, les aperçus et les outils. La santé, le journal et l\'échéancier restent toujours là.</p>';
  const m = modeAdmin(), b = (id, lib) => '<button type="button" data-madm="' + id + '" aria-pressed="' + (m === id) + '">' + lib + "</button>";
  const desc = m === "tout" ? "Tout afficher : la saison 2027 simulée, avec nos vrais résultats de 2026. Rien de ce que tu fais ici n'est vu par les autres."
    : m === "joueur" ? "Vue joueur : ce que tu vois en simple joueur, sans tes droits d'admin" + (window.DATE_SIM ? ", au " + new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : ", aujourd'hui") + ". Rien n'est envoyé."
    : "Le réel : ce que tout le monde voit aujourd'hui. Ici, tes actions comptent.";   // la vue joueur se règle seulement dans « 👀 Voir en joueur » (Théo, 11/12 : pas de doublon)
  return '<div class="adm-seg" role="group" aria-label="Ce que je vois">' + (saisonOuverte() ? "" : b("tout", "Tout afficher")) + b("reel", "Le réel") + '</div><p class="info adm-txt">' + esc(desc) + "</p>";
}
/** le badge de 🩺 Santé, sans aucune requête de plus : relevés automatiques coupés, et ce qu'on a déjà lu dans « Santé de l'appli » ou « État des relevés » */
function majBadgeSante() {
  const bd = document.getElementById("adm-badge-sante"); if (!bd) return;
  const coupe = !!(D && D.liaison && !D.liaison.active) ? 1 : 0, vu = ADM_SANTE.mouchard !== null || ADM_SANTE.releves !== null;
  const n = coupe + (ADM_SANTE.mouchard || 0) + (ADM_SANTE.releves || 0);
  bd.hidden = !n && !vu; bd.className = "adm-badge " + (n ? "att" : "ok"); bd.textContent = n ? n + " souci" + (n > 1 ? "s" : "") : "tout va bien";
  const fm = document.getElementById("adm-fin-mouchard"), fr = document.getElementById("adm-fin-releves");
  if (fm) fm.textContent = ADM_SANTE.mouchard === null ? "›" : ADM_SANTE.mouchard + " souci" + (ADM_SANTE.mouchard > 1 ? "s" : "");
  if (fr) fr.textContent = ADM_SANTE.releves === null ? "›" : ADM_SANTE.releves ? ADM_SANTE.releves + " 🔴" : "✅";
}
function lireResultatSante() {
  const r = document.getElementById("liaison-res"); if (!r) return;
  const l = r.querySelectorAll(".sante");
  if (ADM_SANTE.dernier === "mouchard" && r.querySelector(".sante-phrase")) ADM_SANTE.mouchard = r.querySelectorAll("[data-souci]").length;   // 🩺 14/12 : les soucis regroupés pas encore traités (pas les signalements)
  else if (ADM_SANTE.dernier === "releves" && l.length) ADM_SANTE.releves = r.querySelectorAll(".sante.rouge").length;
  majBadgeSante();
}
/** mode : tout afficher, vue joueur ou le réel (l'horloge simulée et la mémoire de session se règlent au rechargement) ; on revient ensuite sur le bloc */
function reglerModeAdmin(m) {
  if (m === "tout") { stock.set("versus.apercuSaison", "1"); stock.del("versus.vueJoueur"); }
  else if (m === "reel") { stock.set("versus.apercuSaison", "0"); stock.del("versus.vueJoueur"); }
  else { stock.set("versus.apercuSaison", "0"); stock.set("versus.vueJoueur", joueurAdmin()); }
  if (m !== "joueur") stock.del("versus.dateSim");
  rechargerSurAdmin();
}
function rechargerSurAdmin() { try { sessionStorage.setItem("versus.admRouvrir", String(Date.now())); } catch (e) { /* indisponible */ } location.reload(); }
/** 🧪 l'essai de la finale du Fléau (admin seul) : son fichier n'est chargé qu'ici, jamais chez un joueur */
function chargerFleauEssai() {
  if (!apercuAutorise()) return; if (typeof fafEssai === "function") { fafEssai(); return; }
  const s = document.createElement("script"); s.src = "js/41-fleau-essai.js?v=" + encodeURIComponent((self.VERSUS_VERSION || {}).app || "");
  s.onload = () => { try { fafEssai(); } catch (e) { console.error(e); } }; s.onerror = () => { try { toast("L'essai ne répond pas : vérifie ta connexion."); } catch (e) { } }; document.head.appendChild(s);
}
/** un aperçu se lance : double sécurité + sa date, puis les Réglages se ferment (le bouton retour du téléphone ferme ensuite l'aperçu) */
function admLancer(id, fn) {
  if (!apercuAutorise() || (id && !apercuVisible(id))) return;
  $("#reglages").hidden = true; fn();
}
/** relecture 02/12 : rubriques repliées à chaque ouverture de l'appli (seulement gardées pendant la session) */
function sesGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
function sesSet(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { } }
function brancherBlocAdmin(blk) {
  // 🗂️ un sous-onglet ouvert à la fois (un panneau = un <details> : l'ouvrir, même depuis un test, choisit son onglet)
  blk.querySelectorAll("details.adm-pan").forEach(d => d.addEventListener("toggle", () => { if (d.open) admOnglet(d.dataset.rub); }));
  const jn = blk.querySelector("#adm-journal");
  jn.addEventListener("toggle", () => { if (!jn.open) return; if (typeof jnOuvrir === "function") jnOuvrir(); });
  const an = blk.querySelector("#adm-annonces");   // 📣 (10/12/2026) qui a vu l'annonce du 20 (js/35-annonces.js)
  if (an) an.addEventListener("toggle", () => { if (an.open && typeof annAdminOuvrir === "function") annAdminOuvrir(); });   // 📜 Ce qui s'est passé (js/journal.js), dans 🗓️ Échéancier
  // ↔️ la ligne d'onglets défile au doigt ; ← → au clavier
  blk.querySelector(".adm-onglets").addEventListener("keydown", ev => {
    if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft") return;
    const l = [...blk.querySelectorAll("[data-adm-onglet]:not([hidden])")], i = l.indexOf(document.activeElement); if (i < 0) return;
    const n = l[(i + (ev.key === "ArrowRight" ? 1 : l.length - 1)) % l.length]; ev.preventDefault(); n.focus(); admOnglet(n.dataset.admOnglet);
  });
  blk.addEventListener("change", ev => { const c = ev.target; if (c && c.dataset && c.dataset.verrous) sesSet("versus.admVerrous", c.checked ? "1" : "0"); });   // 🔓 ouvrir les verrous
  new MutationObserver(lireResultatSante).observe(blk.querySelector("#liaison-res"), { childList: true, subtree: true });
  blk.addEventListener("click", ev => {
    const t = ev.target.closest && ev.target.closest("button"); if (!t || !blk.contains(t)) return;
    const ds = t.dataset;
    if (ds.admOnglet) admOnglet(ds.admOnglet, true);
    else if (ds.voirMode) { if (!adminActif()) return; sesSet("versus.admVoirMode", ds.voirMode); const c = blk.querySelector("#adm-corps-outils"); if (c) c.innerHTML = htmlOutils(); if (ds.voirMode === "vrai") admVerrousScanner(); }
    else if (ds.echVoir) { const x = blk.querySelector(".adm-pan [" + ds.echVoir + "]"); if (x) x.click(); }   // 🗓️ « Voir » de l'échéancier : la tuile de son aperçu
    else if (ds.echSante) { admOnglet("sante", true); const m = blk.querySelector("#liaison-mouchard"); if (m && !m.closest("[hidden]")) m.click(); }
    else if (ds.qcNom) qcRegler(ds.qcNom, ds.qcCompte === "1");   // 🎚️ Qui compte
    else if (t.id === "liaison-mouchard") ADM_SANTE.dernier = "mouchard";
    else if (t.id === "liaison-sante") ADM_SANTE.dernier = "releves";
    else if (t.id === "liaison-prets") ADM_SANTE.dernier = "prets";
    else if (ds.adminOn !== undefined) {
      if ((ds.adminOn === "1") === adminActif()) return;
      try { if (ds.adminOn === "1") sessionStorage.setItem("versus.adminOn", "1"); else sessionStorage.removeItem("versus.adminOn"); } catch (e) { /* indisponible */ }
      ["versus.vueJoueur", "versus.dateSim", "versus.apercuSaison"].forEach(k => stock.del(k)); rechargerSurAdmin();
    }
    else if (ds.madm) reglerModeAdmin(ds.madm);
    else if (ds.dsim !== undefined && admVoirVrai()) allerVraiJoueur(ds.dsim);   // 🎮 vrai joueur, aujourd'hui ou à cette date
    else if (ds.dsim !== undefined) { if (!adminActif()) return; stock.set("versus.apercuSaison", "0"); stock.set("versus.vueJoueur", joueurAdmin()); if (ds.dsim) stock.set("versus.dateSim", ds.dsim); else stock.del("versus.dateSim"); rechargerSurAdmin(); }
    else if (ds.dmois) { if (!adminActif()) return; sesSet("versus.admMois", ds.dmois); const c = blk.querySelector("#adm-corps-outils"); if (c) { c.innerHTML = htmlOutils(); const n = c.querySelector('[data-dmois="' + ds.dmois + '"]'); if (n) n.focus(); } }   // 📅 un autre mois : ses jours clés
    else if (ds.djour) allerDateSim(ds.djour);
    else if (ds.admVoirau) { const v = (blk.querySelector("#adm-date") || {}).value; if (/^\d{4}-\d\d-\d\d$/.test(v || "")) allerDateSim(v); }   // ⏩ Voir l'appli au… (vrai joueur ou vue joueur, selon le choix au-dessus)
    else if (ds.baenq) { if (adminActif() && typeof enqExemple === "function") enqExemple(); }   // 🔎 js/24-enquete.js
    else if (ds.bamj !== undefined) admLancer("", () => apercuMJ(+ds.bamj || 0));   // 🎮 js/9-minijeux.js : la liste des 12 mois (un mois : directement sa carte)
    else if (ds.baticket) admLancer("mj10", apercuTicket);
    else if (ds.bacirc) admLancer("circuits", () => ouvrirCircuits2027());
    else if (ds.ba2028) admLancer("cartes2028", () => ouvrirCartes2028());   // 🗺️ js/4-grandprix.js (le dessin : js/cartes-2028.js)
    else if (ds.ba2029) admLancer("cartes2028", () => ouvrirCartes2028(null, 2029));   // 🗺️ même galerie, année 2029 (js/cartes-2029.js)
    else if (ds.ba2030) admLancer("cartes2028", () => ouvrirCartes2028(null, 2030));   // 🗺️ même galerie, année 2030 (js/cartes-2030.js)
    else if (ds.barideau) admLancer("rideau", apercuRideau);
    else if (ds.bacoupe) admLancer("coupe", apercuCoupe);
    else if (ds.bacoffre) admLancer("coffre", () => { if (typeof apercuCoffre === "function") apercuCoffre(); });   // 🏆 js/28-coffre.js
    else if (ds.baacc) admLancer("acc", apercuAccessoires);
    else if (ds.bavn) admLancer("votenoel", () => ouvrirVoteNoel({ apercu: true }));   // 🗳️ js/25-vote-noel.js
    else if (ds.baaw) admLancer("", () => ouvrirAwards({ apercu: true }));
    else if (ds.bavm2) admLancer("", () => ouvrirVoteMi({ apercu: true, ed: 2 }));
    else if (ds.bavm) admLancer("", () => ouvrirVoteMi({ apercu: true, ed: 1 }));   // 🗳️ js/46-vote-mi27.js
    else if (ds.bava) admLancer("", () => ouvrirVoteAvent({ apercu: true }));   // 🌀 js/32-vote-avent27.js
    else if (ds.batonan) admLancer("", () => { if (typeof apercuTonAnnee === "function") apercuTonAnnee(); });   // 🎞️ js/40-ton-annee.js
    else if (ds.bafusee) admLancer("", () => { if (typeof apercuTitres === "function") apercuTitres(); });   // ⚔️ js/3-podium.js
    else if (ds.baleg) admLancer("", () => { if (typeof apercuAnnonceLegende === "function") apercuAnnonceLegende(false); });   // ✨ js/3-podium.js   // 🏆 js/22-awards.js
    else if (ds.basem) admLancer("sem1", () => { if (typeof apercuSemaine === "function") apercuSemaine(); });   // 🎲 js/17-semaine.js
    else if (ds.baavent) admLancer("avent", () => { if (typeof apercuAvent === "function") apercuAvent(); });
    else if (ds.baroinoel) admLancer("", () => { if (typeof apercuCeremonieRoiNoel === "function") apercuCeremonieRoiNoel(false); });   // 👑 js/43-roi-noel.js
    else if (ds.baroifa) admLancer("", () => { if (typeof apercuAnnonceRoiFailles === "function") apercuAnnonceRoiFailles(false); });   // 👑 js/3-podium.js
    else if (ds.bafailles) admLancer("failles", () => chargerFailles(() => apercuFailles()));
    else if (ds.bafaessai) admLancer("failles", () => chargerFailles(() => chargerFleauEssai()));   // 🧪 l'essai de la finale (js/41-fleau-essai.js, chargé à la demande)   // 🌀 js/29-failles.js (chargé à la demande)
    else if (ds.batres) admLancer("", ouvrirApercuTresor);
    else if (ds.bajouror) admLancer("", () => { if (typeof jourOrApercu === "function") jourOrApercu(); });   // 🌟 js/8-eredor-demarrage.js
    else if (ds.baunique) admLancer("", () => ceremonieUnique({ nom: (premierMillionVrai() || {}).nom || moiVrai() || "Toi", apercu: true }));   // v21.86 · 👑 js/8-eredor-demarrage.js
    else if (ds.etape) $("#reglages").hidden = true;   // la fenêtre de la règle s'ouvre ensuite (js/5-plateau.js, écouteur de la page)
  });
}
/** l'admin a-t-il touché l'écran depuis l'ouverture de la page ? (alors pas de retour automatique aux Réglages) */
let ADM_TOUCHE = false;
try { ["pointerdown", "keydown"].forEach(t => document.addEventListener(t, () => { ADM_TOUCHE = true; }, { capture: true, once: true, passive: true })); } catch (e) { /* jamais bloquant */ }
/** monte, met à jour ou retire le bloc (appelée par afficherTout, js/1-base.js) */
function majBlocAdmin() {
  let blk = document.getElementById("regl-adm");
  if (!roleAdminServeur()) { if (blk) blk.remove(); return; }   // joueur : aucune trace du bloc dans la page
  if (!blk) {
    const t = document.createElement("div"); t.innerHTML = squeletteAdmin(); blk = t.firstElementChild;
    $("#etat-source").before(blk); brancherBlocAdmin(blk);
  }
  const on = adminActif() && apercuAutorise(), gest = gestionAdmin() && SOURCE === "api";
  blk.querySelectorAll("[data-admin-on]").forEach(b => b.setAttribute("aria-pressed", String((b.dataset.adminOn === "1") === adminActif())));
  blk.querySelector("#adm-modes").innerHTML = htmlModes();
  blk.classList.toggle("eteint", !adminActif());
  // 🗂️ ce que chaque sous-onglet montre : les aperçus et outils si l'admin est allumé ; la santé en « Le réel » ; l'échéancier et le journal toujours
  ["apercus", "outils"].forEach(r => { blk.querySelector("#adm-" + r).hidden = !on; });
  ["sante-gest", "quicompte"].forEach(r => { blk.querySelector("#adm-" + r).hidden = !gest; });   // 🎚️ Qui compte : seulement en « Le réel » (ce qu'on y change compte pour de vrai)
  blk.querySelectorAll("[data-adm-onglet]").forEach(b => { b.hidden = blk.querySelector("#adm-" + b.dataset.admOnglet).hidden; });
  const note = blk.querySelector("#adm-note");
  note.hidden = gest; note.textContent = SOURCE !== "api" ? "📴 Hors connexion : la santé revient avec le réseau." : "👁️ Simulation en cours : la santé revient en « Le réel ».";
  if (on) {
    const R = admRanger(htmlApercus().html + htmlOutilsTuiles());   // les tuiles d'avant, rangées par groupe du calendrier (mêmes attributs, mêmes fonctions)
    Object.keys(R).forEach(k => { blk.querySelector("#adm-corps-" + k).innerHTML = R[k]; });
    blk.querySelector("#adm-corps-outils").innerHTML = htmlOutils();
  }
  admOnglet(admOngletChoisi());
  if (typeof echRendre === "function") echRendre();
  if (gest) {
    const pt = document.getElementById("p-taux"), pc = document.getElementById("p-comp");   // 📈 bloc retiré le 09/12/2026 : protégé s'il revient
    if (pt) pt.value = ok(D.marche.tauxSansRisque) ? String(+(D.marche.tauxSansRisque * 100).toFixed(2)).replace(".", ",") : "";
    if (pc) pc.value = (D.marche.dateComparaison || "").slice(0, 7);
    majLiaison();
  }
  majBadgeSante();
  if (typeof majBadgeValider === "function") try { majBadgeValider(); } catch (e) { }   // 🔴 à valider · 🐞 signalements de la semaine (sous-onglets tout juste dessinés)
  // après un changement de mode (allumer/éteindre, revenir à l'admin) : on rouvre TOUT DE SUITE le bloc admin, dès la copie locale affichée
  // (v23.10, Théo 12/12 : « quand j'active le mode admin, ça me renvoie sur un autre onglet ») ; une seule fois par rechargement, et jamais
  // plus tard (10/12 : « ça saute ») : si l'admin a déjà touché l'écran ou est parti ailleurs, on ne le ramène pas de force aux Réglages
  let r = null; try { r = sessionStorage.getItem("versus.admRouvrir"); if (r) sessionStorage.removeItem("versus.admRouvrir"); } catch (e) { /* indisponible */ }
  if (r && Date.now() - (+r || 0) < 15000 && !ADM_TOUCHE) { try { ouvrirReglages("regl-adm"); } catch (e) { /* plus tard : rien */ } }
  if (typeof incOuvrirApres === "function") incOuvrirApres();   // 🌀 « Voir le décor » depuis la vue joueur simulée (js/42-incursions.js)
}
if (typeof D !== "undefined" && D) majBlocAdmin();   // la copie locale s'est affichée avant le chargement de ce fichier
/* 🌀 chargerFailles (les Failles chargées à la demande) : dans js/34-failles-entree.js depuis le 09/12/2026, pour servir aussi aux joueurs */

/* ---------- 🎚️ QUI COMPTE (Théo, 12/12/2026 puis décisions du 15/12/2026, 8 h) ----------
   Une ligne par pilote, un interrupteur 🎮 : éteint = il ne compte plus dans les objectifs communs des grands jeux 2027 (boss, paliers, combat du Fléau),
   à partir du mois où on l'éteint et jusqu'à ce qu'on le rallume ici. Jamais touché : la Bourse, son classement des jeux, les votes, la photo, la fouille,
   le coffre, la Coupe. Il garde le trophée commun s'il a joué au moins une partie. Jamais moins de 3 pilotes qui comptent.
   Le serveur décide (action « quiCompte », admin seulement : QuiCompte.js) ; rien n'est gardé dans l'appli, sauf la liste reçue pour refaire le même calcul. */
let QC_REP = null;
/** « 3/01/2027 » */
function qcDate(d) { d = Number(d) || 0; return (d % 100) + "/" + String(Math.floor(d / 100) % 100).padStart(2, "0") + "/" + Math.floor(d / 10000); }
function qcHtml(q) {
  if (!q || !Array.isArray(q.joueurs)) return '<p class="info">Le serveur ne répond pas : réessaie dans un instant.</p>';
  const comptent = q.joueurs.filter(x => x.compte).length, min = +q.min || 3;
  return '<p class="info qc-intro">Éteint = il ne compte plus dans les <b>objectifs communs des grands jeux</b> (boss, paliers, combat du Fléau) : l\'objectif se recalcule au nombre de pilotes qui comptent. ' +
    "Son classement des jeux, la Bourse, les votes, la photo, la fouille, le coffre et la Coupe ne changent pas. S'il a joué au moins une partie, il garde le trophée commun.</p>" +
    '<ul class="qc-liste" aria-label="Qui compte dans les objectifs communs">' + q.joueurs.map(x => { const bloque = x.compte && comptent <= min;
      return '<li class="qc-l' + (x.compte ? "" : " off") + '"><span class="qc-qui"><span class="nmp" style="--c:' + couleur(x.nom) + '"><i></i>' + esc(x.nom) + "</span>" +
        '<small class="qc-etat">' + (x.compte ? "🎮 compte" + (bloque ? " · 🔒 minimum atteint" : "") : '<b class="qc-pas">⏸️ éteint depuis le ' + esc(qcDate(x.depuis)) + "</b>") + "</small></span>" +
        '<button type="button" class="qc-sw" role="switch" aria-checked="' + x.compte + '" aria-label="' + esc(x.nom) + ' compte dans les objectifs communs" data-qc-nom="' + esc(x.nom) + '" data-qc-compte="' + (x.compte ? "0" : "1") + '"' + (bloque ? " disabled" : "") + '><i aria-hidden="true">🎮</i></button></li>'; }).join("") + "</ul>" +
    '<p class="info qc-note">👥 Toujours au moins ' + min + " pilotes qui comptent" + (comptent <= min ? " : pour en éteindre un autre, rallumes-en un d'abord." : ".") + "<br>🤖 En plus, chaque mois, <b>un seul</b> pilote sous " + (+q.seuil || 10) + " % est retiré tout seul du calcul. Sur la carte du grand jeu : « 🎚️ Objectif compté sans … ».<br>📧 Tant que quelqu'un reste éteint, le mail du lundi te le rappelle.</p>";
}
async function qcOuvrir() {
  const z = document.getElementById("qc-zone"); if (!z || !roleAdminServeur()) return;
  if (QC_REP) z.innerHTML = qcHtml(QC_REP);
  const r = await posterAdmin({ action: "quiCompte" }, 20000);
  if (r && r.ok && r.quiCompte) { QC_REP = r.quiCompte; z.innerHTML = qcHtml(QC_REP); }
  else if (!QC_REP) z.innerHTML = '<p class="info">' + esc((r && r.message) || "Le serveur ne répond pas : réessaie dans un instant.") + "</p>";
}
async function qcRegler(nom, compte) {
  const z = document.getElementById("qc-zone"); if (!z || !gestionAdmin()) return;
  z.querySelectorAll(".qc-sw").forEach(b => { b.disabled = true; });
  const r = await posterAdmin({ action: "quiCompte", op: "regler", nom, compte }, 20000);
  if (r && r.ok && r.quiCompte) {
    QC_REP = r.quiCompte;
    try { const E = {}, H = Array.isArray(QC_REP.hist) ? QC_REP.hist : []; QC_REP.joueurs.forEach(x => { if (!x.compte) E[x.nom] = x.depuis; });
      if (typeof MJ !== "undefined" && MJ) { MJ.quiCompte = E; MJ.quiCompteHist = H; MJ_T = 0; }
      if (typeof MJ_QC_VU !== "undefined" && !simulation()) stock.set(MJ_QC_VU, JSON.stringify({ E, H }));   // le dernier « qui compte » connu (js/9-minijeux.js)
    } catch (e) { /* la carte se mettra à jour au prochain chargement */ }
    toast(compte ? "🎮 " + nom + " compte de nouveau" : "⏸️ " + nom + " ne compte plus dans les objectifs communs");
  } else toast((r && r.message) || "Pas enregistré : réessaie.");
  z.innerHTML = qcHtml(QC_REP);
}
